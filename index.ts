import trainerIcon from './assets/next-trainer.webp?inline'
import { Overview } from './overview'
import { prelude } from './embed'
import { definePlugin, type PluginApi, type InstallRecipe } from '@syncshio/kano-plugin-sdk'

const repo = 'https://github.com/wochenlong/lora-scripts-next'
const install: InstallRecipe = {
  schemaVersion: 1, id: 'next-trainer-main', name: 'Next Trainer + Kohya', pluginId: 'next-trainer',
  version: '0.3.0', kind: 'app',
  platforms: [{ os: 'windows', arch: 'amd64' }, { os: 'linux', arch: 'amd64' }],
  install: {
    steps: [
      { type: 'git.clone', label: '下载 Next Trainer 主程序', params: {
        url: repo + '.git', path: '${installPath}', branch: 'main', depth: 1 } },
      { type: 'python.ensureEnvironment', label: '准备独立 Python 3.10 环境',
        params: { app_path: '${installPath}', version: '3.10.19' } },
      { type: 'pip.installRequirements', label: '安装训练工作台依赖',
        params: { python_path: '${managedPython}', requirements_path: '${installPath}/requirements.txt' } }
    ],
    result: { pythonPath: '${managedPython}', params: { port: 28011 } }
  }
}

const port = 28010
const join = (root: string, sub: string) => root.replace(/[\\/]+$/, '') + '/' + sub
const candidates = (path: string) => ['venv', '.venv', '.kano/venv'].flatMap(dir =>
  ['Scripts/python.exe', 'bin/python'].map(file => ({
    path: join(path, dir + '/' + file), isVenv: true
  })))

async function detect(path: string, api: PluginApi) {
  for (const file of ['gui.py','mikazuki/app/application.py','mikazuki/app/api.py']) {
    if (!(await api.fs.exists(join(path, file)))) return false
  }
  return true
}

export default definePlugin({
  recipes: [install],
  activate(api) {
    api.contribute.slot({
      id: 'trainer-status', slot: 'app:overview:sections', label: '训练工作台',
      icon: 'i-lucide-activity', component: Overview,
      visibleWhen: ({app}) => app?.pluginId === 'next-trainer'
    })
    const lastMode = new Map<string, boolean>()
    const busy = new Set<string>()
    const subscription = api.appLifecycle.on('launch:ready', async ({appId, webUrl}) => {
      if (busy.has(appId) || !api.apps.list().some(a => a.id === appId && a.pluginId === 'next-trainer')) return
      busy.add(appId)
      const key = 'kohya-' + appId
      try {
        const params = api.apps.getParams(appId)
        const embedded = params.kanoEmbed !== false
        if (lastMode.has(appId) && lastMode.get(appId) !== embedded) {
          api.ui.toast.info(embedded ? '已启用 Kano 嵌入模式' : '已切换至原版布局',
            '若仍显示旧页面，请先保存工作，再点击地址栏旁的「刷新 WebUI」。')
        }
        lastMode.set(appId, embedded)
        if (!await api.storage.get(key)) return
        const target = 'http://127.0.0.1:' + Number(params.port ?? port)
        if (!webUrl || new URL(webUrl).origin !== target) throw Error('未确认训练器本机地址')
        const base = target + '/api/engines/kohya/'
        const unpack = (res: {status_code:number,body:string}) => {
          const body = JSON.parse(res.body)
          if (res.status_code !== 200 || body.status !== 'success') throw Error(body.message || '请求失败')
          return body.data
        }
        const {state} = unpack(await api.http.get(base+'status'))
        if (state === 'not_installed') {
          unpack(await api.http.postJson(base+'install', {dry_run:false}))
          api.ui.toast.info('Kohya 安装已提交', '请在训练器的任务页查看进度，完成前请勿关闭服务。')
        } else if (state !== 'ready' && state !== 'installing') {
          throw Error('请在训练器的引擎管理中检查 Kohya 状态')
        }
        await api.storage.delete(key)
      } catch (error) {
        api.ui.toast.warning('Kohya 初始化未完成', String(error))
      } finally { busy.delete(appId) }
    })
    api.onDispose(() => subscription.dispose())
  },
  app: {
    async onInstalled({app,mode,api}) {
      const key = 'kohya-' + app.id
      if (mode === 'install') await api.storage.set(key, true)
      if (mode === 'import') await api.storage.delete(key)
    },
    versionProvider: {
      kind: 'git', defaultBranch: 'main',
      recommendedRemotes: [{ id: 'official', name: 'Next Trainer 官方仓库',
        url: repo + '.git', isDefault: true }],
      presets: [{ id: 'stable', name: '稳定版', branch: 'main', isRecommended: true }],
      getChangelogUrl: () => repo + '/releases'
    },
    icon: trainerIcon,
    color: '#f4b4c7',
    identifiers: [
      { type: 'file', pattern: 'mikazuki/app/application.py', weight: 30 },
      { type: 'git-remote', pattern: 'wochenlong/lora-scripts-next', weight: 30 }
    ],
    detect,
    async discoverImport(path, api) {
      if (!await detect(path,api)) return null
      for (const c of candidates(path)) {
        if (await api.fs.exists(c.path)) return { suggestedName: 'Next Trainer', pythonPath: c.path }
      }
      return { suggestedName: 'Next Trainer' }
    },
    python: { minVersion: '3.10', candidates },
    webview: { urlTemplate:'http://127.0.0.1:{port}', defaultPort: port, portParamId:'port', autoOpen:true },
    launchProvider: {
      entry: { type:'python', script:'gui.py', prelude },
      dependencies: { files: [{ path: 'requirements.txt' }] },
      groups: [{ id:'server', label:'训练服务' }],
      params: [{ id:'port', label:'Web UI 端口', group:'server', type:'number',
        min:1024, max:65535, integer:true, default:port,
        cli:{arg:'--port',format:'value',when:'always'} },
        {id:'kanoEmbed',label:'Kano 嵌入模式',description:'保存配置并重启实例。若仍显示旧页面，请点击地址栏旁的「刷新 WebUI」。',group:'server',type:'boolean',default:true,cli:()=>[]}],
      ownedArgs: ['--host','--no-open-browser','--port-conflict','--skip-prepare-environment','--disable-train-monitor','--disable-tensorboard'],
      bindings: () => ({ args: [
        {arg:'--host',format:'values',values:[{literal:'127.0.0.1'}],when:'always'},
        {arg:'--no-open-browser',format:'flag',when:'always'},
        {arg:'--skip-prepare-environment',format:'flag',when:'always'},
        // Kano may select an auxiliary listener instead of the training UI.
        {arg:'--disable-train-monitor',format:'flag',when:'always'},
        {arg:'--disable-tensorboard',format:'flag',when:'always'},
        {arg:'--port-conflict',format:'values',values:[{literal:'error'}],when:'always'}
      ]}),
      strategy: {requirements:{pythonRuntime:true}},
      getWebViewUrl: params => 'http://127.0.0.1:' + (params.port ?? port)
    }
  }
})

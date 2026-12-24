import plugin from './dist/entry.js'
import assert from 'node:assert/strict'
const app=plugin.app
const fake = (...names)=>({fs:{exists:async path=>names.includes(path)}})
const root='/opt/next trainer'
const linux=fake(...['gui.py','mikazuki/app/application.py','mikazuki/app/api.py','.venv/bin/python'].map(s=>root+'/'+s))
assert.equal((await app.discoverImport(root,linux)).pythonPath,root+'/.venv/bin/python')
assert.equal(await app.discoverImport(root,fake(root+'/gui.py')),null)
const p=app.launchProvider
assert.equal(p.getWebViewUrl({port:30001}),'http://127.0.0.1:30001')

import test from 'node:test'
import { readFileSync } from 'node:fs'
const json = name => JSON.parse(readFileSync(new URL(name, import.meta.url),'utf8'))
test('安装配方与构建产物一致，仅克隆主程序并安装工作台依赖',()=>{
  const recipe=json('next-trainer.kano-recipe.json')
  assert.deepEqual(plugin.recipes,[recipe])
  for(const file of ['package.json','plugin.json']) assert.equal(json(file).version,recipe.version)
  const [git,env,pip]=recipe.install.steps
  assert.deepEqual(recipe.install.steps.map(s=>s.type),['git.clone','python.ensureEnvironment','pip.installRequirements'])
  assert.equal(git.params.url,app.versionProvider.recommendedRemotes[0].url)
  assert.equal(git.params.branch,app.versionProvider.defaultBranch)
  assert.equal(env.params.app_path,git.params.path)
  assert.equal(pip.params.python_path,recipe.install.result.pythonPath)
  assert.equal(pip.params.requirements_path,git.params.path+'/requirements.txt')
  assert.equal(p.dependencies.files[0].path,'requirements.txt')
})
test('Windows 中文路径、尾部反斜杠和已有环境',async()=>{
  const path='D:/训练 项目'
  const files=['gui.py','mikazuki/app/application.py','mikazuki/app/api.py','venv/Scripts/python.exe']
  const result=await app.discoverImport(path+'\\',fake(...files.map(f=>path+'/'+f)))
  assert.equal(result.pythonPath,path+'/venv/Scripts/python.exe')
})

function host(){
  const instance={id:'demo',pluginId:'next-trainer'}
  const data=new Map(), posts=[], warnings=[]
  let ready,dispose
  const reply=data=>({status_code:200,body:JSON.stringify({status:'success',data})})
  const api={
    contribute:{slot(){}},
    apps:{list:()=>[instance],getParams:()=>({port:28011})},
    storage:{get:k=>data.get(k),set:(k,v)=>data.set(k,v),delete:k=>data.delete(k)},
    appLifecycle:{on:(name,fn)=>{assert.equal(name,'launch:ready');ready=fn;return {dispose(){ready=null}}}},
    onDispose:fn=>dispose=fn,
    http:{get:async()=>reply({state:'not_installed'}),postJson:async(...args)=>{posts.push(args);return reply({task_id:'t'})}},
    ui:{toast:{info(){},warning:(...args)=>warnings.push(args)}}
  }
  plugin.activate(api)
  return {api,data,posts,warnings,dispose,install:mode=>app.onInstalled({app:instance,mode,api}),
    launch:(webUrl='http://127.0.0.1:28011/',appId='demo')=>ready({appId,webUrl})}
}
test('仅新装实例触发一次，忽略其他实例和重复事件',async()=>{
  const h=host()
  await h.install('import')
  await h.launch()
  await h.install('apply')
  await h.launch()
  await h.install('install')
  await h.launch(undefined,'other')
  assert.equal(h.posts.length,0)
  await Promise.all([h.launch(),h.launch()])
  await h.launch()
  assert.deepEqual(h.posts,[['http://127.0.0.1:28011/api/engines/kohya/install',{dry_run:false}]])
  assert.equal(h.data.size,0)
  h.dispose()
})
test('地址不符和提交失败保留重试标记',async()=>{
  const h=host()
  await h.install('install')
  await h.launch('http://127.0.0.1:28010/')
  assert.equal(h.posts.length,0)
  h.api.http.postJson=async()=>({status_code:500,body:'{}'})
  await h.launch()
  assert.equal(h.warnings.length,2)
  assert.equal(h.data.size,1)
})
for(const state of ['ready','installing','broken'])test('已有状态 '+state+' 不重复安装',async()=>{
  const h=host()
  await h.install('install')
  h.api.http.get=async()=>({status_code:200,body:JSON.stringify({status:'success',data:{state}})})
  await h.launch()
  assert.equal(h.posts.length,0)
  assert.equal(h.warnings.length,state==='broken'?1:0)
})

test('复用实例 ID 导入时清除旧安装标记',async()=>{
  const h=host()
  await h.install('install')
  await h.install('import')
  await h.launch()
  assert.equal(h.posts.length,0)
  assert.equal(h.data.size,0)
})

test('导入 Kano 创建的托管环境，保留原解释器',async()=>{
  const files=['gui.py','mikazuki/app/application.py','mikazuki/app/api.py','.kano/venv/Scripts/python.exe']
  const result=await app.discoverImport(root,fake(...files.map(f=>root+'/'+f)))
  assert.equal(result.pythonPath,root+'/.kano/venv/Scripts/python.exe')
})

test('嵌入模式仅改变当前启动进程，关闭时沿用 gui.py',()=>{
  assert.deepEqual(p.entry.prelude({params:{kanoEmbed:false}}),['-u'])
  assert.equal(p.entry.script,'gui.py')
  assert.deepEqual(p.params.find(v=>v.id==='kanoEmbed').cli(true),[])
  const args=p.entry.prelude({params:{}})
  assert.deepEqual(args.slice(0,2),['-u','-c'])
  assert.match(args[2],/MIKAZUKI_FRONTEND_DIST/)
  assert.match(args[2],/dataset\/tagger/)
  assert.ok(args[2].length<24000)
})

test('仅为 Next Trainer 注册概览并在停止时释放订阅',()=>{
  let slot,cleanup,disposed=false
  plugin.activate({
    contribute:{slot:value=>slot=value},
    appLifecycle:{on:()=>({dispose(){disposed=true}})},
    onDispose:fn=>cleanup=fn
  })
  assert.equal(slot.slot,'app:overview:sections')
  assert.equal(slot.visibleWhen({}),false)
  assert.equal(slot.visibleWhen({app:{pluginId:'next-trainer'}}),true)
  cleanup()
  assert.ok(disposed)
})

test('仅在同一实例切换布局时提示刷新，不触发引擎安装',async()=>{
  const h=host()
  const messages=[]
  h.api.ui.toast.info=(title,body)=>messages.push([title,body])
  await h.launch()
  await h.launch()
  assert.equal(messages.length,0)
  h.api.apps.getParams=()=>({port:28011,kanoEmbed:false})
  await h.launch()
  await h.launch()
  assert.equal(messages.length,1)
  assert.match(messages[0][1],/刷新 WebUI/)
  assert.equal(h.posts.length,0)
  h.dispose()
})

test('插件默认头像随归档内嵌，无需联网或本机图片路径',()=>{
  const bytes=readFileSync(new URL('./assets/next-trainer.webp',import.meta.url))
  assert.equal(app.icon,'data:image/webp;base64,'+bytes.toString('base64'))
  assert.ok(bytes.length < 32768)
})

test('市场列表与详情使用一致的作者并说明模型训练流程',()=>{
  const pkg=json('package.json')
  const manifest=json('plugin.json')
  assert.equal(pkg.author.name,'windsing')
  assert.equal(manifest.author,pkg.author.name)
  for(const text of [pkg.description,manifest.description]){
    assert.match(text,/Kano.*Next Trainer.*模型训练全流程/)
    assert.match(text,/LoRA/)
  }
})

test('权限和监听配置变化必须重新审查',()=>{
  assert.deepEqual(json('plugin.json').permissions,{
    fs:['read'],git:true,storage:true,http:true,python:true
  })
  const args=p.bindings().args
  assert.deepEqual(args.find(a=>a.arg==='--host').values,[{literal:'127.0.0.1'}])
  assert.deepEqual(args.find(a=>a.arg==='--port-conflict').values,[{literal:'error'}])
  assert.equal(p.entry.script,'gui.py')
  assert.equal(p.entry.type,'python')
})

test('服务地址缺失、端口或来源不符时不查询也不安装',async()=>{
  const h=host()
  let reads=0
  h.api.http.get=async()=>{ reads++; return {status_code:500,body:'{}'} }
  try {
    await h.install('install')
    for(const url of ['', 'http://127.0.0.1:28010/', 'https://127.0.0.1:28011/', 'http://example.invalid:28011/']){
      await h.launch(url)
    }
    assert.equal(reads,0)
    assert.equal(h.posts.length,0)
    assert.equal(h.data.size,1)
  } finally { h.dispose() }
})

test('导入实例不保留首次安装标记，也不查询安装接口',async()=>{
  const h=host()
  let reads=0
  h.api.http.get=async()=>{ reads++; return {status_code:500,body:'{}'} }
  try {
    await h.install('install')
    assert.deepEqual([...h.data],[['kohya-demo',true]])
    await h.install('import')
    await h.launch()
    assert.equal(h.data.size,0)
    assert.equal(reads,0)
    assert.equal(h.posts.length,0)
  } finally { h.dispose() }
})

test('依赖清单覆盖锁文件且没有新增未声明许可的条目',()=>{
  const entries=Object.entries(json('package-lock.json').packages).filter(([path])=>path)
  const rows=readFileSync(new URL('./docs/dependency-licenses.md',import.meta.url),'utf8')
    .split(/\r?\n/).filter(row=>row.startsWith('| ['))
  const expected=entries.map(([path,meta])=>{
    const name=path.split('node_modules/').at(-1)
    if(!meta.license) {
      assert.equal(name,'@syncshio/kano-plugin-sdk')
      assert.equal(meta.version,'1.5.0')
    }
    return '| ['+name+'](https://www.npmjs.com/package/'+name+'/v/'+meta.version+') | '+meta.version+' | '+(meta.license||'待确认')+' |'
  })
  assert.deepEqual(rows.sort(),expected.sort())
})

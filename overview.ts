import { defineComponent, h, onMounted, onBeforeUnmount, ref, type PropType } from 'vue'
import type { AppPluginApi } from '@syncshio/kano-plugin-sdk'

type Task = { id: string; status: string; lane?: string }
type GPU = { vram_used_mb: number; vram_total_mb: number; gpu_load: number }
type Progress = { percent?: number; step?: number; total_steps?: number }
const states: Record<string,string> = {
  ready: '已就绪', installing: '安装中', auditing: '自检中', broken: '需修复', not_installed: '未安装'
}

async function snapshot(api: AppPluginApi, base: string) {
  const get = async <T>(path: string): Promise<T | undefined> => {
    try {
      const response = await api.http.get(base + '/api/' + path)
      if (response.status_code !== 200) return
      const value = JSON.parse(response.body)
      if (value.status === 'success') return value.data
    } catch { return }
  }
  const [queue, resources, engine] = await Promise.all([
    get<{tasks: Task[]}>('tasks'), get<{gpu?: GPU}>('system/resources'),
    get<{state:string}>('engines/kohya/status')
  ])
  const tasks = queue?.tasks ?? []
  const running = tasks.filter(t => t.status === 'RUNNING')
  const current = running.find(t => t.lane !== 'maintenance')
  const metrics = current && await get<{progress?: Progress}>('tasks/' + encodeURIComponent(current.id) + '/metrics')
  const p = metrics?.progress
  const gpu = resources?.gpu
  const waiting = tasks.filter(t => ['CREATED','QUEUED'].includes(t.status)).length
  return [
    ['训练进度', !queue ? '暂不可用' : !current ? '暂无训练' :
      p?.percent != null ? Math.round(p.percent) + '%' : p?.total_steps ? (p.step ?? 0) + ' / ' + p.total_steps : '运行中'],
    ['任务队列', queue ? running.length + ' 运行 · ' + waiting + ' 等待' : '暂不可用'],
    ['GPU 显存', gpu ? (gpu.vram_used_mb / 1024).toFixed(1) + ' / ' + (gpu.vram_total_mb / 1024).toFixed(1) + ' GB' : '暂无数据'],
    ['Kohya', states[engine?.state ?? ''] ?? '暂不可用']
  ]
}

export const Overview = defineComponent({
  props: { api: {type: Object as PropType<AppPluginApi>, required: true} },
  setup(props) {
    const rows = ref<string[][]>([])
    const message = ref('正在读取训练服务…')
    let timer: ReturnType<typeof setTimeout>
    let disposed = false
    async function poll() {
      try {
        const api = props.api
        const runtime = api.app.getRuntime()
        const port = Number(api.app.getParams().port ?? 28010)
        const base = 'http://127.0.0.1:' + port
        if (runtime.status !== 'running' || !runtime.webUrl || new URL(runtime.webUrl).origin !== base) {
          message.value = '启动训练服务后显示任务、显存和引擎状态'
          return
        }
        const result = await snapshot(api, base)
        if (!disposed && api === props.api) {
          rows.value = result
          message.value = ''
        }
      } catch { message.value = '暂时无法读取训练服务' }
      finally { if (!disposed) timer = setTimeout(poll, 8000) }
    }
    onMounted(poll)
    onBeforeUnmount(() => { disposed = true; clearTimeout(timer) })
    return () => message.value ? h('span', {style:{opacity:0.72}},message.value) :
      h('div', {style:{display:'flex',flexWrap:'wrap',alignItems:'center',gap:'14px',padding:'14px 16px',border:'1px solid color-mix(in srgb,currentColor 12%,transparent)',borderRadius:'14px'}}, [
        ...rows.value.map(([label,value]) => h('div',{style:{flex:'1 0 112px'}},[
          h('div',{style:{fontSize:'12px',opacity:0.7,marginBottom:'4px'}},label),
          h('strong',{style:{fontSize:'14px',fontWeight:600}},value)
        ])),
        h('button',{type:'button',style:{border:'1px solid color-mix(in srgb,currentColor 16%,transparent)',borderRadius:'8px',padding:'6px 12px',color:'inherit',background:'color-mix(in srgb,currentColor 5%,transparent)',cursor:'pointer'},
          onClick:()=>props.api.app.switchTab('webview')},'打开工作台')
      ])
  }
})

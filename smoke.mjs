import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

const {default:plugin}=process.argv.includes('--archive')
  ? await import('./.validation/archive/package/dist/entry.js')
  : await import('./dist/entry.js')
const cwd=fileURLToPath(new URL('./.validation/trainer/',import.meta.url))
const config=await plugin.app.discoverImport(cwd,{fs:{exists:existsSync}})
assert.ok(config?.pythonPath,'请先准备 .validation/trainer 和 venv')
const p=plugin.app.launchProvider
const port=39217

const original=process.argv.includes('--original')
const url=p.getWebViewUrl({port,kanoEmbed:!original})
const args=[...p.entry.prelude({params:{kanoEmbed:!original}}),p.entry.script,p.params[0].cli.arg,String(port),
  ...p.bindings().args.flatMap(a=>[a.arg,...(a.values||[]).map(x=>x.literal)])]
const child=spawn(config.pythonPath,args,{cwd,windowsHide:true,stdio:'inherit'})
try {
  let response
  for(let i=0;i<90;i++){
    await wait(1000)
    assert.equal(child.exitCode,null,'训练器提前退出')
    response=await fetch(url,{signal:AbortSignal.timeout(2000)}).catch(()=>null)
    if(response) break
  }
  assert.ok(response?.ok,'首页不可用')
  const html=await response.text()
  assert.match(html,/<html/i)
  assert.equal(html.includes('kano-next'),!original)
  if(process.argv.includes('--ui')) await (await import('./ui-smoke.mjs')).verifyUI(url)
  const base=new URL(url).origin+'/api/engines/kohya/'
  const status=await (await fetch(base+'status')).json()
  console.log('Kohya',status.status,status.data?.state)
  assert.equal(status.status,'success')
  const result=await (await fetch(base+'install',{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({dry_run:true})})).json()
  assert.ok(result.data?.plan,result.message)
  console.log('Kohya dry run OK')
} finally {
  if(child.pid && child.exitCode===null){
    if(process.platform==='win32') spawnSync('taskkill',['/pid',String(child.pid),'/T','/F'],{windowsHide:true})
    else child.kill()
  }
}

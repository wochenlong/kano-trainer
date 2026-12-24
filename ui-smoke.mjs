import assert from 'node:assert/strict'
import { chromium } from './.validation/browser/node_modules/playwright-core/index.mjs'

export async function verifyUI(url) {
  const browser=await chromium.launch({channel:'msedge',headless:true})
  try {
    for(const [width,colorScheme] of [[1140,'light'],[780,'dark'],[390,'light']]){
      const page=await browser.newPage({viewport:{width,height:720},colorScheme})
      page.setDefaultTimeout(8000)
      await page.goto(url)
      await page.locator('.kn-home').waitFor()
      await page.getByText('服务已连接',{exact:true}).waitFor()
      await page.evaluate(()=>document.fonts.ready)
      await page.screenshot({path:'.validation/workspace-'+width+'.png'})
      assert.equal(await page.locator('.kn-grid a').count(),6)
      assert.equal(await page.locator('.home-showcase').isVisible(),false)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
      assert.equal(await page.locator('html.dark').count(),Number(colorScheme==='dark'))
      await page.emulateMedia({colorScheme: colorScheme==='dark'?'light':'dark'})
      await page.waitForFunction(dark=>document.documentElement.classList.contains('dark')===dark,colorScheme!=='dark')
      await page.locator('.kn-home button').click()
      assert.ok(await page.locator('.home-showcase').isVisible())
      await page.waitForFunction(()=>document.querySelector('.home-showcase').getBoundingClientRect().top < innerHeight * 0.55)
      await page.locator('.kn-home button').click()
      await page.waitForFunction(()=>document.querySelector('.kn-banner').getBoundingClientRect().top >= 0)
      assert.equal(await page.locator('.home-showcase').isVisible(),false)
      if(width===1140){
        const links=await page.locator('.kn-grid a').evaluateAll(nodes=>nodes.map(n=>n.href))
        for(const link of links){
          await page.goto(link)
          await page.locator('.app-content > *').first().waitFor()
          const shot = new Map([['/dataset/tagger','tagger'],['/settings/engines','engines'],['/tasks','tasks'],['/training','training']]).get(new URL(link).pathname)
          if (shot) {
            await page.waitForTimeout(800)
            await page.screenshot({path:'.validation/'+shot+'.png'})
          }
          assert.equal(new URL(page.url()).pathname,new URL(link).pathname)
          console.log('OK',link)
        }
      }
      if(width===390){
        await page.route('**/api/system/resources',route=>route.abort())
        await page.reload()
        await page.getByText('状态暂不可用',{exact:true}).waitFor()
        assert.equal(await page.locator('.kn-grid a').count(),6)
      }
      await page.close()
    }
  } finally {await browser.close()}
}

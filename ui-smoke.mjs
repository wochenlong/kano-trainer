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
      await page.screenshot({path:'.validation/workspace-'+width+'.png'})
      assert.equal(await page.locator('.kn-grid a').count(),6)
      assert.equal(await page.locator('.home-showcase').isVisible(),false)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
      assert.equal(await page.locator('html.dark').count(),Number(colorScheme==='dark'))
      await page.emulateMedia({colorScheme: colorScheme==='dark'?'light':'dark'})
      await page.waitForFunction(dark=>document.documentElement.classList.contains('dark')===dark,colorScheme!=='dark')
      await page.locator('.kn-home button').click()
      assert.ok(await page.locator('.home-showcase').isVisible())
      if(width===1140){
        const links=await page.locator('.kn-grid a').evaluateAll(nodes=>nodes.map(n=>n.href))
        for(const link of links){
          await page.goto(link)
          await page.locator('.app-content > *').first().waitFor()
          assert.equal(new URL(page.url()).pathname,new URL(link).pathname)
          console.log('OK',link)
        }
      }
      await page.close()
    }
  } finally {await browser.close()}
}

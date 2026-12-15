import asyncio
from playwright.async_api import async_playwright
B='file:///home/claude/smishra.github.io/library/index.html'; O='/tmp/shots/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs=[]
        pg=await b.new_page(viewport={'width':1200,'height':900})
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await pg.goto(B); await pg.wait_for_timeout(600); await pg.screenshot(path=O+'map.png',full_page=True)
        await pg.click('button.chip:text-is("marketing")'); await pg.wait_for_timeout(300); await pg.click('button.chip:text-is("over time")'); await pg.wait_for_timeout(600)
        print('filter:', await pg.inner_text('.filterline')); await pg.screenshot(path=O+'map-filter.png')
        await pg.goto(B+'#/p/error-management'); await pg.wait_for_timeout(500)
        for i in [2,5]:
            await pg.click(f'.pip >> nth={i}'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=O+'em.png',full_page=True)
        h=await pg.query_selector('.handle circle'); bb=await h.bounding_box()
        await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.mouse.down(); await pg.mouse.move(bb['x']+150,bb['y']+bb['height']/2,steps=6); await pg.mouse.up()
        print('em drag:', await pg.inner_text('.mode'), [await c.inner_text() for c in await pg.query_selector_all('.counter b')])
        await pg.click('.chip >> nth=2'); await pg.wait_for_timeout(500); print('chip from page ->', await pg.evaluate('location.hash'))
        for sid in ['public-goods','inspection-game','hamiltons-rule']:
            await pg.goto(B+'#/p/'+sid); await pg.wait_for_timeout(400)
            if sid!='hamiltons-rule':
                await pg.click('.pip >> nth=6'); await pg.wait_for_timeout(2000)
            await pg.screenshot(path=O+sid+'.png',full_page=True)
        pg2=await b.new_page(viewport={'width':520,'height':900}); pg2.on('pageerror',lambda e:errs.append(str(e)))
        await pg2.goto(B+'#/p/public-goods'); await pg2.wait_for_timeout(500); await pg2.click('.pip >> nth=3'); await pg2.wait_for_timeout(1500)
        await pg2.screenshot(path=O+'narrow.png',full_page=True)
        await pg2.goto(B); await pg2.wait_for_timeout(500); await pg2.screenshot(path=O+'narrow-map.png')
        print('errors', errs); await b.close()
asyncio.run(main())

import asyncio
from playwright.async_api import async_playwright
B='file:///home/claude/smishra.github.io/library/index.html'; O='/tmp/shots/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs=[]
        pg=await b.new_page(viewport={'width':1200,'height':900})
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        for sid in ['error-management','public-goods','inspection-game']:
            await pg.goto(B+'#/p/'+sid); await pg.wait_for_timeout(500)
            n=len(await pg.query_selector_all('.pip')); print(sid,'steps',n,'rule problems',await pg.evaluate('LIB.lastCheck()'))
            for i in range(n):
                await pg.click(f'.pip >> nth={i}'); await pg.wait_for_timeout(1300)
                cap=await pg.inner_text('.caption'); cs=[await c.inner_text() for c in await pg.query_selector_all('.counter b')]
                lev=await pg.evaluate("getComputedStyle(document.querySelector('.lever')).opacity")
                print(f'  {i+1:2} {cs} lever={lev} | {cap}')
                await pg.screenshot(path=f'{O}{sid}-s{i+1}.png')
        print('errors',errs); await b.close()
asyncio.run(main())

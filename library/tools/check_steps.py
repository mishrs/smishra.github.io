# Serves the site locally and drives it in a browser. Needs: pip install playwright && playwright install chromium
import asyncio, functools, http.server, pathlib, tempfile, threading
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2]
O=tempfile.mkdtemp(prefix='shots-')+'/'
def serve():
    h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    h.func.log_message=lambda *a: None
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),h); threading.Thread(target=s.serve_forever,daemon=True).start()
    return f'http://127.0.0.1:{s.server_port}/library/index.html'
B=serve()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        pg=await b.new_page(viewport={'width':1200,'height':900})
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        for sid in sorted(f.stem for f in (ROOT/'library'/'sims').glob('*.js')):
            await pg.goto(B+'#/p/'+sid); await pg.wait_for_timeout(500)
            n=len(await pg.query_selector_all('.pip')); print(sid,'steps',n,'rule problems',await pg.evaluate('LIB.lastCheck()'))
            for i in range(n):
                await pg.click(f'.pip >> nth={i}'); await pg.wait_for_timeout(1300)
                cap=await pg.inner_text('.caption'); cs=[await c.inner_text() for c in await pg.query_selector_all('.counter b')]
                lev=await pg.evaluate("getComputedStyle(document.querySelector('.lever')).opacity")
                print(f'  {i+1:2} {cs} lever={lev} | {cap}')
                await pg.screenshot(path=f'{O}{sid}-s{i+1}.png')
        print('screenshots in',O,'| errors',errs); await b.close()
asyncio.run(main())

"""로그인 없는 새 크롬으로 공개 화면을 찍는다. 저장·신청 같은 요청(POST 등)은 막고 기록한다."""
import asyncio, base64, json, pathlib, subprocess, sys, tempfile, time, urllib.request, websockets
CH = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
READ_RPC = ('/rpc/public_counts', '/rpc/class_alert_counts', '/rpc/published_posts')
class Page:
    def __init__(s, ws): s.ws, s.n, s.wait, s.blocked, s.errors = ws, 0, {}, [], []
    async def pump(s):
        async for m in s.ws:
            d = json.loads(m)
            if 'id' in d:
                f = s.wait.pop(d['id'], None)
                if f and not f.done(): f.set_result(d)
            elif d['method'] == 'Fetch.requestPaused':
                q = d['params']; r = q['request']; ok = r['method'] in ('GET', 'HEAD', 'OPTIONS') or any(x in r['url'] for x in READ_RPC)
                if not ok: s.blocked.append(r['method'] + ' ' + r['url'].split('?')[0])
                asyncio.ensure_future(s.cmd('Fetch.continueRequest' if ok else 'Fetch.failRequest', requestId=q['requestId'], **({} if ok else {'errorReason': 'BlockedByClient'})))
            elif d['method'] == 'Runtime.exceptionThrown': s.errors.append(str(d['params']['exceptionDetails'].get('text'))[:100])
    async def cmd(s, m, **p):
        s.n += 1; i = s.n; f = asyncio.get_running_loop().create_future(); s.wait[i] = f
        await s.ws.send(json.dumps({'id': i, 'method': m, 'params': p})); return (await asyncio.wait_for(f, 40)).get('result', {})
    async def js(s, e):
        r = await s.cmd('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True)
        if 'exceptionDetails' in r: raise RuntimeError(r['exceptionDetails'].get('exception', {}).get('description', '')[:300])
        return r['result'].get('value')
    async def go(s, url, wait=3.5):
        await s.cmd('Page.navigate', url='about:blank'); await s.cmd('Page.navigate', url=url); await asyncio.sleep(wait)
    async def size(s, w=1280, h=800, k=1.5): await s.cmd('Emulation.setDeviceMetricsOverride', width=w, height=h, deviceScaleFactor=k, mobile=False)
    async def shot(s, path):
        r = await s.cmd('Page.captureScreenshot', format='png'); pathlib.Path(path).write_bytes(base64.b64decode(r['data'])); print('저장', pathlib.Path(path).name, len(r['data']) // 1400, 'KB')
async def run(job):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        p = subprocess.Popen([CH, '--headless=new', '--remote-debugging-port=9333', f'--user-data-dir={tmp}', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--lang=ko-KR', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            for _ in range(40):
                try: t = [x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json')) if x['type'] == 'page']; break
                except Exception: time.sleep(.3)
            async with websockets.connect(t[0]['webSocketDebuggerUrl'], max_size=None) as ws:
                g = Page(ws); k = asyncio.ensure_future(g.pump())
                for m in ('Page.enable', 'Runtime.enable'): await g.cmd(m)
                await g.cmd('Fetch.enable', patterns=[{'urlPattern': '*'}]); await g.size()
                await job(g); print('막은 요청', g.blocked or '없음', '| 화면 오류', g.errors or '없음'); k.cancel()
        finally: p.terminate()

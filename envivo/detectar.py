# Revisa si cada creador está en vivo en YouTube y actualiza envivo/live.json
import json, re, os, time, subprocess, urllib.request
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'
def revisar(c):
    req = urllib.request.Request('https://www.youtube.com/channel/%s/live' % c['ch'], headers={'User-Agent': UA, 'Accept-Language': 'es', 'Cookie': 'SOCS=CAI'})
    html = urllib.request.urlopen(req, timeout=20).read().decode('utf-8', 'ignore')
    m = re.search(r'"currentVideoEndpoint":\{.{0,400}?"watchEndpoint":\{"videoId":"([A-Za-z0-9_-]{11})"', html)
    if not m: return {'live': False}
    vivo = re.search(r'"videoViewCountRenderer":\{.{0,300}?"isLive":true', html)
    duenos = set(re.findall(r'"videoOwnerRenderer":\{.{0,1500}?"browseId":"(UC[A-Za-z0-9_-]{22})"', html))
    if vivo and c['ch'] in duenos:
        t = re.search(r'<meta name="title" content="([^"]*)"', html)
        return {'live': True, 'v': m.group(1), 'titulo': (t.group(1) if t else '')[:100]}
    return {'live': False}
def ronda(ruta, creadores):
    try: viejo = json.load(open(ruta))
    except Exception: viejo = {}
    nuevo = {}
    for c in creadores:
        try: nuevo[c['h']] = revisar(c)
        except Exception as e:
            print('error', c['h'], e); nuevo[c['h']] = viejo.get(c['h'], {'live': False})
    if nuevo != viejo:
        json.dump(nuevo, open(ruta, 'w'), ensure_ascii=False)
        return True
    return False
if __name__ == '__main__':
    base = os.path.dirname(os.path.abspath(__file__))
    creadores = json.load(open(os.path.join(base, 'creadores.json')))
    ruta = os.path.join(base, 'live.json')
    vueltas = int(os.environ.get('VUELTAS', '1'))
    for n in range(vueltas):
        if ronda(ruta, creadores):
            print('cambio', open(ruta).read())
            if os.environ.get('GITHUB_ACTIONS'):
                subprocess.run('git add envivo/live.json && git -c user.name="Gift bot" -c user.email="bot@users.noreply.github.com" commit -m "En vivo: estado" && git pull --rebase -q && git push -q', shell=True)
                subprocess.run(['curl', '-s', '-X', 'POST', '-H', 'Authorization: Bearer ' + os.environ.get('GH_TOKEN', ''), 'https://api.github.com/repos/%s/pages/builds' % os.environ.get('REPO', '')])
        if n < vueltas - 1: time.sleep(25)

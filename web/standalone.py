"""Bundle the built web app into one local HTML file, with no server dependency."""
from pathlib import Path
import base64, json, mimetypes, re
root = Path('dist')
def uri(path):
    data = (root/path).read_bytes()
    return 'data:'+mimetypes.guess_type(path)[0]+';base64,'+base64.b64encode(data).decode()
manifest=json.loads((root/'assets/manifest.json').read_text())
manifest['sheets']={k:uri(v) for k,v in manifest['sheets'].items()}
script=next(root.glob('assets/index-*.js')).read_text()
for path in ['hof.png','mill.png','assets/portraits_hd.png','assets/wildlife_hd.png']:
    script=script.replace('./'+path,uri(path))
tracks=json.dumps([uri(str(i)+'.mp3') for i in range(4)])
script,n=re.subn(r'fetch\("\./"\+([\w$]+)\+"\.mp3"\)',lambda m:'fetch('+tracks+'['+m[1]+'])',script)
assert n==1, 'Music fetch missing'
for name in ['fest','flug']:
    script=script.replace('./sonne/'+name+'.webp',uri('sonne/'+name+'.webp'))
script=script.replace('./icons/icon-192.png',uri('icons/icon-192.png'))
script=script.replace('fetch("./assets/manifest.json")','Promise.resolve(new Response('+json.dumps(json.dumps(manifest))+'))')
script=script.replace('fetch("./content/vault.json")','Promise.resolve(new Response('+json.dumps((root/'content/vault.json').read_text())+'))')
script=script.replace('"serviceWorker"in navigator','false').replace('</script','<\\/script')
assert './content/vault.json' not in script and './assets/manifest.json' not in script
style=next(root.glob('assets/index-*.css')).read_text()
style=re.sub(r'url\(\.\./(hof.png|(?:assets|sonne)/[^)]+)\)',lambda m:'url('+uri(m[1])+')',style)
html=re.sub(r'<link[^>]*>|<script[^>]*></script>', '', (root/'index.html').read_text())
Path('Matholia-Hofleben.html').write_text(html.replace('</head>','<style>'+style+'</style></head>').replace('</body>','<script type="module">'+script+'</script></body>'))

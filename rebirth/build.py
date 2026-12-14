from pathlib import Path
import base64
root=Path(__file__).parent
html=(root/'index.html').read_text()
for name in ['world.js','lesson.js']:
    html=html.replace('src="'+name+'">','>'+ (root/name).read_text())
for name in ['garden.webp','actors.webp','beds.webp']:
    html=html.replace(name,'data:image/webp;base64,'+base64.b64encode((root/name).read_bytes()).decode())
(root.parent/'Lindenhain.html').write_text(html)

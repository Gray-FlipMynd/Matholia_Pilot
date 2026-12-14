from pathlib import Path
import base64
root=Path(__file__).parent
html=(root/'index.html').read_text().replace('<script src="offline.js"></script>\n','')
for name in ['world.js','lesson.js','equivalence.js','comparison.js','garland.js','lemonade.js','division.js','festival.js']:
    html=html.replace('src="'+name+'">','>'+ (root/name).read_text())
for name in ['garden.webp','actors.webp','beds.webp','inventory.webp','bark.webp']:
    html=html.replace(name,'data:image/webp;base64,'+base64.b64encode((root/name).read_bytes()).decode())
for font in ['lora.woff2','source-sans.woff2']:
    html=html.replace(font,'data:font/woff2;base64,'+base64.b64encode((root/font).read_bytes()).decode())
html=html.replace('</html>', '<!--\n'+(root/'Font-LICENSES.txt').read_text()+'\n--></html>')
(root.parent/'Lindenhain.html').write_text(html)

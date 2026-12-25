"""Bundle the actual exported GLBs with the game's local Three.js runtime."""
from pathlib import Path
import base64

source = Path(__file__).resolve().parent
out = source.parent
runtime = out.parent / 'BULKER_SUCKER' / 'source'
html = (source / 'viewer.tpl').read_text()
for key, name in [('H','Bulker.glb'),('M','Sucker.glb')]:
    data = base64.b64encode((out / name).read_bytes()).decode('ascii')
    html = html.replace('~' + key + '~', data)
html = html.replace('~THREE~',(runtime / 'three.js').read_text())
html += '\n<!--\n' + (runtime / 'three-license.txt').read_text() + '\n-->\n'
(out / 'Viewer.html').write_text(html)
print('Saved',out / 'Viewer.html')

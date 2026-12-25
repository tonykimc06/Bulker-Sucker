"""Package all three GLBs and the local Three.js runtime in an offline viewer."""
import base64
from pathlib import Path

source = Path(__file__).resolve().parent
assets = source.parent
runtime = assets.parents[1] / 'BULKER_SUCKER' / 'source'
page = (source / 'viewer.tpl').read_text()
for name in ('Cumulus', 'Breeze', 'Puff'):
    data = base64.b64encode((assets / (name + '.glb')).read_bytes()).decode('ascii')
    page = page.replace('~' + name + '~', data)
page = page.replace('~THREE~', (runtime / 'three.js').read_text())
page += '\n<!--\n' + (runtime / 'three-license.txt').read_text() + '\n-->\n'
(assets / 'Viewer.html').write_text(page)

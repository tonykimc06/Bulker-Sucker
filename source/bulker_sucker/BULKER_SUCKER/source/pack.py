from pathlib import Path
import base64,zipfile
root=Path(__file__).resolve().parent
packaged=root.name=='source' and (root.parent/'server.js').exists()
out=root.parent if packaged else root.parent/'outputs'
out.mkdir(exist_ok=True)
def read(f):return (root/f).read_text('utf-8')
def enc(f):return base64.b64encode((root/f).read_bytes()).decode()
html=read('index.tpl')
for k,f in [('SIM','sim.js'),('SHAPES','shapes.js'),('WORDMARKS','wordmarks.js'),('SHOPS','shops.js'),('WORLD','world.js'),('APP','app.js'),('TRAILER','trailer.js'),('THREE','three.js'),('FONT','black.ttf'),('BRAND_WIDE','logo-wide.png'),('BRAND_STACK','logo-stack.png'),('TITLE_ART','home-gym.jpg'),('TITLE_BROW','home-brow.png'),('BRUSH','menu-brush.svg')]:
    html=html.replace('~'+k+'~',enc(f) if f.endswith(('.ttf','.png','.jpg','.svg')) else read(f))
html+='\n<!--\n'+read('three-license.txt')+'\n'+read('black-license.txt')+'\n-->'
game=out/'BULKER_SUCKER.html'
game.write_bytes(html.encode('utf-8'))
print(game,game.stat().st_size)
if packaged:
    (out/'sim.js').write_bytes((root/'sim.js').read_bytes())
server=out if packaged else root
if (server/'server.js').exists():
    with zipfile.ZipFile(out/'BULKER_SUCKER_LAN.zip','w') as z:
        # Fixed timestamps keep the downloadable build identical between repacks.
        def add(path,name):
            z.writestr(zipfile.ZipInfo(str(name)),path.read_bytes(),zipfile.ZIP_DEFLATED,compresslevel=5)
        add(game,game.name)
        for f in ['server.js','rooms.js','sim.js','Start-LAN.cmd','README.txt']:
            add(server/f,f)
        for f in sorted((server/'vendor'/'ws').rglob('*')):
            if f.is_file() and not f.name.startswith('.'):add(f,f.relative_to(server).as_posix())
        if not packaged:
            for f in ['index.tpl','shapes.js','wordmarks.js','shops.js','world.js','app.js','trailer.js','black.ttf','cover.png','home-gym.jpg','home-brow.png','menu-brush.svg','logo-wide.png','logo-stack.png','three.js','black-license.txt','three-license.txt','pack.py','art-prompt.txt','sim.js','rules.cjs']:
                add(root/f,'source/'+f)

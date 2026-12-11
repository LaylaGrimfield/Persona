from PIL import Image
from pathlib import Path
import json
catalog=json.loads(Path('packs/catalog.json').read_text())
count=0
for manifest in catalog['packs']:
 p=json.loads(Path(manifest).read_text())
 for part in p['parts']:
  for view,r in part['views'].items():
   path=Path(r['src'])
   assert path.is_file(),path
   with Image.open(path) as image:
    image.load()
    assert image.format in ('PNG','WEBP'),path
    assert image.size==(r['width'],r['height']),path
    assert 'A' in image.getbands(),path
    assert image.getchannel('A').getextrema()[1]>0,path
   count+=1
print(f'PASS: decoded {count} actual raster assets, dimensions and alpha.')

# Each migrated upper must be pixel-identical to its archived original at original size,
# with a transparent chest cutout in the fixed layer and no variant pixels outside its bounds.
for manifest in catalog['packs']:
 p=json.loads(Path(manifest).read_text())
 for part in p['parts']:
  for r in part['views'].values():
   c=r.get('chestLayers')
   if not c: continue
   def load_layer(v):
    with Image.open(v['src']) as im:
     assert im.size==(v['width'],v['height']) and 'A' in im.getbands(),v['src']
     return im.convert('RGBA')
   fixed=load_layer(c['fixed']); original=load_layer(r)
   def composite(v):
    out=Image.new('RGBA',(p['canvas']['width'],p['canvas']['height']))
    out.alpha_composite(fixed,(r['x'],r['y']))
    out.alpha_composite(load_layer(v),(v['x'],v['y']))
    return out
   target=Image.new('RGBA',(p['canvas']['width'],p['canvas']['height']))
   target.alpha_composite(original,(r['x'],r['y']))
   baseline=composite(c['sizes']['original'])
   assert baseline.tobytes()==target.tobytes(),part['id']+' original split differs'
   from PIL import ImageChops
   for size,v in c['sizes'].items():
    bbox=ImageChops.difference(baseline,composite(v)).convert('RGB').getbbox()
    if size!='original':
     assert bbox is not None,part['id']+' duplicate chest size '+size
     b=c['bounds']; assert bbox[0]>=b['x'] and bbox[1]>=b['y'] and bbox[2]<=b['x']+b['width'] and bbox[3]<=b['y']+b['height'],part['id']+' size affects fixed region'

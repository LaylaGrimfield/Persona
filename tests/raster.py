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

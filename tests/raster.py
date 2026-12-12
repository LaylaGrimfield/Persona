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
    if c.get('mode')=='replace-region-v1':
     garment=fixed.copy();garment.paste(load_layer(v),(v['x']-r['x'],v['y']-r['y']))
     out.alpha_composite(garment,(r['x'],r['y']))
    else:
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

# Shared front footwear mask: preserve source alpha and calibrated appearance.
p=json.loads(Path('packs/atelier-starter/manifest.json').read_text())
shoe=next(a for a in p['parts'] if a['id']=='footwear-dress-shoes')['views']['front']
shade=Image.open(shoe['src']).convert('RGBA')
mask=Image.open(shoe['materials'][0]['mask']).convert('RGBA')
assert shade.size==mask.size==(175,131)
assert shade.getchannel('A').tobytes()==mask.getchannel('A').tobytes()
for colour in ('brown','black'):
 original=Image.open('packs/atelier-starter/assets/footwear-'+colour+'.webp').convert('RGBA')
 assert shade.getchannel('A').tobytes()==original.getchannel('A').tobytes()
 ramps=[tuple(bytes.fromhex(c[1:])) for c in p['palettes']['shoeColor'][colour]['leather']]
 err=weight=0
 for (r,g,b,a), (R,G,B,A) in zip(shade.getdata(),original.getdata()):
  assert r==g==b
  if not a: continue
  t=r/127.5;i=int(t>=1);f=t-i
  rgb=[int(x+(y-x)*f+0.5) for x,y in zip(ramps[i],ramps[i+1])]
  err+=a*sum(abs(x-y) for x,y in zip(rgb,(R,G,B)))
  weight+=3*a
 assert err/weight<4, (colour,err/weight)
print('PASS: shared footwear shade/mask preserves alpha and both archival palettes.')

# Shared eye and iris geometry: disjoint source alpha, material coverage and palette fidelity.
p=json.loads(Path('packs/atelier-starter/manifest.json').read_text())
eye=next(a for a in p['parts'] if a['id']=='eyes-reference-fixed')['views']['front']
iris=next(a for a in p['parts'] if a['id']=='iris-reference')['views']['front']
es=Image.open(eye['src']).convert('RGBA')
rs=Image.open(iris['src']).convert('RGBA')
em=Image.open(eye['materials'][0]['mask']).convert('RGBA')
masks=[Image.open(m['mask']).convert('RGBA') for m in iris['materials']]
assert all(im.size==(91,27) for im in [es,rs,em,*masks])
assert es.getchannel('A').tobytes()==em.getchannel('A').tobytes()
for colour in ('blue','green','brown'):
 source=Image.open('packs/atelier-starter/assets/eyes-'+colour+'.webp').convert('RGBA')
 err=weight=0
 fixedRamp=[tuple(bytes.fromhex(c[1:])) for c in p['palettes']['fixed']['default']['eye-ink-light']]
 irisRamps=[[tuple(bytes.fromhex(c[1:])) for c in p['palettes']['eyeColor'][colour][m['material']]] for m in iris['materials']]
 for E,R,M1,M2,S in zip(es.getdata(),rs.getdata(),masks[0].getdata(),masks[1].getdata(),source.getdata()):
  assert E[0]==E[1]==E[2] and R[0]==R[1]==R[2]
  assert not (E[3] and R[3])
  assert E[3]+R[3]==S[3] and M1[3]+M2[3]==R[3]
  assert not(M1[3] and M2[3])
  if not S[3]: continue
  shade,ramp=(E[0],fixedRamp) if E[3] else (R[0],irisRamps[0 if M1[3] else 1])
  t=shade/127.5;i=int(t>=1);f=t-i
  rgb=[int(x+(y-x)*f+0.5) for x,y in zip(ramp[i],ramp[i+1])]
  err+=S[3]*sum(abs(x-y) for x,y in zip(rgb,S[:3]));weight+=3*S[3]
 assert err/weight<7, (colour,err/weight)
print('PASS: iris split preserves source alpha and three original palettes.')

# Skirt: trim captured blouse/skin only at waistband and hem; retain all other source alpha.
skirt=next(a for a in p['parts'] if a['id']=='lower-reference-skirt')['views']['front']
ss=Image.open(skirt['src']).convert('RGBA');sm=Image.open(skirt['materials'][0]['mask']).convert('RGBA')
assert ss.size==sm.size==(397,477)
assert ss.getchannel('A').tobytes()==sm.getchannel('A').tobytes()
for colour in ('ivory','charcoal','sage'):
 original=Image.open('packs/atelier-starter/assets/lower-'+colour+'.webp').convert('RGBA')
 ramps=[tuple(bytes.fromhex(c[1:])) for c in p['palettes']['bottomColor'][colour]['fabric']]
 err=weight=changed=0
 for i,((r,g,b,a),(R,G,B,A)) in enumerate(zip(ss.getdata(),original.getdata())):
  x,y=i%397,i//397
  assert r==g==b and a<=A
  if a!=A:
   changed+=1
   assert (y<14 and 119<=x<=276) or (y>450 and (176<=x<=190 or 217<=x<=265 or 269<=x<=281)),(x,y)
  if not a: continue
  t=r/127.5;k=int(t>=1);f=t-k
  rgb=[int(v+(w-v)*f+0.5) for v,w in zip(ramps[k],ramps[k+1])]
  err+=a*sum(abs(v-w) for v,w in zip(rgb,(R,G,B)));weight+=3*a
 assert changed==1268
 assert err/weight<3.5,(colour,err/weight)
print('PASS: independent skirt fabric retains source shape outside traced waistband/hem contamination and all three palettes.')

# Regression: skirt hem must overlap both legs, without bridging the genuine gap between them.
under=next(a for a in p['parts'] if a['id']=='leg-underlap-reference')['views']['front']
us=Image.open(under['src']).convert('RGBA');um=Image.open(under['materials'][0]['mask']).convert('RGBA')
assert us.size==um.size==(194,33)
assert us.getchannel('A').tobytes()==um.getchannel('A').tobytes()
assert all(r==g==b for r,g,b,a in us.getdata())
for tone in ('original','warm-tan','deep'):
 body=Image.open('packs/atelier-starter/assets/base-'+tone+'.webp').convert('RGBA')
 out=Image.new('RGBA',(489,1521));out.alpha_composite(us,(148,982));out.alpha_composite(body,(12,90));out.alpha_composite(ss,(45,528))
 for x,y in [(225,995),(230,997),(276,998),(290,999),(315,990),(320,992)]:
  assert out.getpixel((x,y))[3]>=250,(tone,x,y)
 assert out.getpixel((245,1008))[3]==0,'Leg separation must remain transparent'
print('PASS: hem-to-leg overlap is opaque at former gaps for all skin tones; leg separation retained.')

# Verify independent blouse insert masks and protected pixels; original split exact above.
blouse=next(a for a in p['parts'] if a['id']=='upper-reference-blouse')['views']['front']
import hashlib
hashes=set()
for key,z in blouse['chestLayers']['sizes'].items():
 im=Image.open(z['src']).convert('RGBA'); mask=Image.open(z['materials'][0]['mask']).convert('RGBA')
 assert im.size==mask.size==(262,228)
 assert im.getchannel('A').tobytes()==mask.getchannel('A').tobytes()
 assert all(r==g==b for r,g,b,a in im.getdata())
 hashes.add(hashlib.sha256(im.tobytes()).hexdigest())
assert len(hashes)==13
print('PASS: 13 distinct blouse inserts, exact individual mask alpha and fixed garment regions.')

# Flat foundation is complete, not a cutout; replacement rectangle recovers archival art exactly.
cl=blouse['chestLayers']; assert cl['mode']=='replace-region-v1'
flat=Image.open(cl['fixed']['src']).convert('RGBA'); reference=Image.open(blouse['src']).convert('RGBA'); flatmask=Image.open(cl['fixed']['materials'][0]['mask']).convert('RGBA')
assert flat.size==reference.size==flatmask.size==(420,482)
assert flat.getchannel('A').tobytes()==flatmask.getchannel('A').tobytes()
assert all(flat.getpixel((x,y))[3]>=250 for x,y in [(175,145),(210,170),(245,180),(200,230)])
assert flat.tobytes()!=reference.tobytes()
box=(80,70,342,298); rebuilt=flat.copy(); rebuilt.paste(Image.open(cl['sizes']['original']['src']).convert('RGBA'),box[:2]);assert rebuilt.tobytes()==reference.tobytes()
for key,v in cl['sizes'].items():
 layer=Image.open(v['src']).convert('RGBA'); assert layer.size==(262,228)
 candidate=flat.copy();candidate.paste(layer,box[:2]);candidate.paste(reference.crop(box),box[:2]);assert candidate.tobytes()==reference.tobytes()
print('PASS: independent flat garment coverage, exact original replacement and protected pixels.')

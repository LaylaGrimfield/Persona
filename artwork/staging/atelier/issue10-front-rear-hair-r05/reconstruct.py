from pathlib import Path
import argparse, io, hashlib
import numpy as np
from PIL import Image, ImageDraw
import cairosvg
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path('.'));p.add_argument('--output',type=Path,default=Path(__file__).parent);a=p.parse_args();O=a.output;O.mkdir(exist_ok=True,parents=True)
D=a.root/'artwork/staging/atelier'; F=D/'issue10-front-hair-r02'
def load(name,sha):
 b=(F/name).read_bytes();assert hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()==sha;return Image.open(io.BytesIO(b)).convert('RGBA')
rear=load('rear-hair-clean-shade.png','78b8156063e59bb78b6508b214bd6263c5a679ff');front=load('front-hair-clean-shade.png','05994adf803723baa7a493bf9a2843ea861cbfb2')
# Local native coordinates x24,y5. Underpaint is independently drawn, not a scaled source.
# Retain the silhouette of visible outer locks. Central underpaint terminates inside the longest locks.
sil='M 225 12 C 193 2 153 22 130 54 C 105 85 105 122 110 157 C 114 203 107 239 91 272 C 68 309 63 354 74 395 C 81 423 82 443 76 467 C 96 454 111 432 121 412 C 111 444 126 466 149 473 C 145 452 160 426 176 414 C 175 443 190 459 208 470 C 206 450 224 432 235 416 C 239 446 255 463 273 470 C 268 445 284 430 295 409 C 298 436 313 460 338 470 C 324 445 331 421 346 399 C 361 358 358 314 339 275 C 322 237 315 208 319 164 C 329 113 312 71 287 43 C 266 21 245 14 225 12 Z'
svg=[f'''<svg xmlns="http://www.w3.org/2000/svg" width="429" height="488" viewBox="0 0 429 488"><defs><linearGradient id="mass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e5e5e"/><stop offset=".24" stop-color="#777777"/><stop offset=".49" stop-color="#383838"/><stop offset=".73" stop-color="#646464"/><stop offset="1" stop-color="#454545"/></linearGradient><clipPath id="clip"><path d="{sil}"/></clipPath></defs><path d="{sil}" fill="url(#mass)" stroke="#2b2b2b" stroke-width="1.7"/><g clip-path="url(#clip)">''']
# Broad curved ribbons describe the hidden underlayers and hair fall, with finer strand marks.
paths=[('M 169 26 C 103 104 161 180 119 269 C 77 351 131 385 97 457',28),('M 189 16 C 133 98 184 173 144 262 C 109 343 154 384 135 467',23),('M 207 12 C 169 103 211 187 179 270 C 146 340 187 405 164 464',24),('M 225 12 C 197 99 235 179 211 260 C 184 345 224 389 200 468',24),('M 240 17 C 269 95 219 176 249 258 C 279 339 235 398 259 468',26),('M 256 25 C 306 105 257 185 286 260 C 324 347 275 395 298 467',27),('M 277 42 C 330 120 291 189 319 267 C 351 340 310 401 331 460',24)]
for j,(d,w) in enumerate(paths):
 for shade,width,opacity in [(34,w+3,.75),(91+j%3*8,w,.95),(126+j%2*9,w*.51,.65),(162,w*.17,.42),(53,1.1,.7)]:
  svg.append(f'<path d="{d}" fill="none" stroke="rgb({shade},{shade},{shade})" stroke-width="{width}" opacity="{opacity}" stroke-linecap="round"/>')
svg.append('</g></svg>');S=''.join(svg);(O/'rear-underpaint.svg').write_text(S)
under=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=S.encode(),output_width=858,output_height=976))).convert('RGBA').resize(rear.size,Image.Resampling.LANCZOS)
# Preserve every fully opaque original rear pixel; antialiased edge may reveal the new layer beneath.
result=Image.alpha_composite(under,rear); R=np.array(rear); U=np.array(under); A=np.array(result); assert np.array_equal(A[R[:,:,3]==255],R[R[:,:,3]==255]);assert np.all(A[:,:,3]>=R[:,:,3]);assert np.array_equal(A[:,:,0],A[:,:,1]) and np.array_equal(A[:,:,1],A[:,:,2]);
mask=np.zeros_like(A);mask[:,:,:3]=255;mask[:,:,3]=np.rint(U[:,:,3].astype(float)*(255-R[:,:,3])/255).astype('uint8');mask[mask[:,:,3]==0,:3]=0
alpha=np.zeros_like(A);alpha[:,:,:3]=255;alpha[:,:,3]=A[:,:,3];alpha[alpha[:,:,3]==0,:3]=0
for n,im in [('rear-hair-completed-shade.png',result),('rear-hair-completed-alpha.png',Image.fromarray(alpha)),('rear-hair-authored-region.png',Image.fromarray(mask))]:im.save(O/n,optimize=True)
# Author the neck and collar-hidden shoulder transitions behind the head and blouse.
source=a.root/'packs/atelier-starter/assets/base-original.webp'; b=source.read_bytes();assert hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()=='032ed232143f463c1296ef42960c7d36fabff7e3'
necksvg="""<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><defs><linearGradient id="skin" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#969696"/><stop offset=".48" stop-color="#d4d4d4"/><stop offset="1" stop-color="#e9e9e9"/></linearGradient></defs><path d="M 39 5 C 40 22 43 42 39 48 C 34 56 24 61 10 69 L 1 98 L 18 143 L 135 143 L 149 98 L 140 70 C 115 61 105 53 103 43 L 102 5 Z" fill="url(#skin)" stroke="#858585" stroke-width="1.2"/></svg>"""
neck=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=necksvg.encode(),output_width=300,output_height=300))).convert('RGBA').resize((150,150),Image.Resampling.LANCZOS)
original=Image.open(io.BytesIO(b)).convert('RGBA').crop((180-12,205-90,330-12,355-90));orig=np.array(original); grey=np.rint(orig[:,:,:3].astype(float)@np.array([.2126,.7152,.0722])).astype('uint8');orig[:,:,:3]=grey[:,:,None];orig[:5,:,3]=0
# Crop away original jaw/face fragments above the visible lower neck, which the new head covers.
orig[:27,:,3]=0;neck=Image.alpha_composite(neck,Image.fromarray(orig));neck.save(O/'neck-shoulder-shade.png',optimize=True)
# Review standalone and combined using actual native staged head, eye and blouse geometry.
head=D/'issue10-front-head-r03';blouse=D/'issue10-front-blouse-r04'
def bg():return Image.new('RGBA',(489,520),(126,132,136,255))
views=[]
for layer in [rear,result]:
 c=bg();c.alpha_composite(layer,(24,5));views.append(c.convert('RGB'))
c=bg();c.alpha_composite(result,(24,5));c.alpha_composite(neck,(180,205));c.alpha_composite(Image.open(head/'head-shade.png').convert('RGBA'),(170,25));c.alpha_composite(Image.open(head/'eye-structure-shade.png').convert('RGBA'),(170,25));c.alpha_composite(Image.open(a.root/'packs/atelier-starter/assets/eyes-blue.webp').convert('RGBA'),(201,139));c.alpha_composite(Image.open(blouse/'blouse-reconstructed-shade.png').convert('RGBA'),(34,230));c.alpha_composite(front,(24,5));views.append(c.convert('RGB'))
out=Image.new('RGB',(489*3,550),(32,32,32));d=ImageDraw.Draw(out)
for i,(im,label) in enumerate(zip(views,['Original rear cutout','Reconstructed rear layer','Staged combination (diagnostic)'])):out.paste(im,(489*i,30));d.text((489*i+12,8),label,fill='white')
out.save(O/'comparison.jpg',quality=93)
print('New visible pixels:',np.count_nonzero((R[:,:,3]==0)&(A[:,:,3]>0)),'opaque original pixels preserved:',np.count_nonzero(R[:,:,3]==255))
for f in sorted(O.iterdir()):
 if f.is_file():b=f.read_bytes();print(f.name,len(b),hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest())

from pathlib import Path
import argparse, io, hashlib
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt
import cairosvg
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path('.'));p.add_argument('--output',type=Path,default=Path(__file__).parent);p.add_argument('--local',action='store_true');a=p.parse_args();O=a.output;O.mkdir(exist_ok=True,parents=True)
D=a.root/'artwork/staging/atelier'
F=lambda n: a.root/('atelier-'+n[-3:]) if a.local else D/n
r02=F('issue10-front-hair-r02');r03=F('issue10-front-head-r03');r04=F('issue10-front-blouse-r04');r05=F('issue10-front-rear-hair-r05');assets=a.root/('atelier-next' if a.local else 'packs/atelier-starter/assets')
def load(p,sha=None):
 b=p.read_bytes();assert sha is None or hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()==sha,(p,'source changed');return Image.open(io.BytesIO(b)).convert('RGBA')
rear=load(r02/'rear-hair-clean-shade.png','78b8156063e59bb78b6508b214bd6263c5a679ff');prev=load(r05/'rear-hair-completed-shade.png','1b35a13406ae14330d0065d03cd0434b2c44aa3a');front=load(r02/'front-hair-clean-shade.png','05994adf803723baa7a493bf9a2843ea861cbfb2');neck=load(r05/'neck-shoulder-shade.png','9db719c2d1ef52aff519f44fbc9beae5ad625857');head=load(r03/'head-shade.png','12d4ab2fd6f05ae89a1d64d1d1b53766233a7131');eye=load(r03/'eye-structure-shade.png','10b840df59e626a18beefe68e9544577aef86788');blouse=load(r04/'blouse-reconstructed-shade.png','8f4bccf4a37c8b57365c1a72130f8371b4a05db2');iris=load(assets/'eyes-blue.webp','5d86071eef03f03063eaf5b38f8dc0739eb24d06')
svg=(r05/'rear-underpaint.svg').read_bytes();assert hashlib.sha1(f'blob {len(svg)}\0'.encode()+svg).hexdigest()=='f1f79545156685d07f328b7e4be59a9438a8135f';under=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg,output_width=858,output_height=976))).convert('RGBA').resize(rear.size,Image.Resampling.LANCZOS)
R=np.array(rear);U=np.array(under);P=np.array(prev);N=np.array(neck);H=np.array(head)
# Hand-marked nonhair fragments, local coordinates from the isolated source; preserve real outer locks.
mask=Image.new('L',rear.size);d=ImageDraw.Draw(mask)
for poly in [[(188,70),(242,72),(243,95),(208,117),(201,139),(190,139)],[(254,108),(283,110),(283,139),(254,139)],[(151,168),(168,171),(171,192),(151,191)],[(101,298),(133,298),(133,348),(101,348)],[(110,418),(145,418),(145,488),(110,488)],[(294,450),(318,450),(318,488),(294,488)],[(320,315),(332,315),(332,343),(320,343)]]:d.polygon(poly,fill=255)
removed=(np.array(mask)>0)&(R[:,:,3]>0); clean=R.copy();clean[removed]=0
# Internal edges from the original occlusion cut need a gentle blend into the new mass.
# Limit the transition to underlying opaque hair, retaining the original exterior silhouette.
dist=distance_transform_edt(clean[:,:,3]>0); inner=(U[:,:,3]==255)&(clean[:,:,3]>0); weight=np.ones(R.shape[:2]);weight[inner]=np.clip(dist[inner]/6,0,1);clean[:,:,3]=np.rint(clean[:,:,3]*weight).astype('uint8')
new=Image.alpha_composite(under,Image.fromarray(clean));A=np.array(new);protected=(~removed)&(~inner)&(R[:,:,3]==255);assert np.array_equal(A[protected],R[protected]);assert np.array_equal(A[:,:,0],A[:,:,1]) and np.array_equal(A[:,:,1],A[:,:,2]);assert np.all(A[:,:,3][U[:,:,3]==255]==255)
# The neck has a discontinuity at local y=27 (global 232). Match each column's actual lower tone at y=43,
# transitioning into the neck shadow rather than a hard pasted boundary. Keep geometry and all pixels below repair band.
B=N.copy();Y,X=np.indices(N.shape[:2]);lo=12;hi=44; t=np.clip((Y-lo)/(hi-lo),0,1); t=t*t*(3-2*t)
# Reference the authored upper neck tone at local row 8 and the original source neck at row 44.
start=N[8,:,0].astype(float); end=N[44,:,0].astype(float); end=np.where(N[44,:,3]>128,end,start);start=np.where(N[8,:,3]>128,start,end)
v=np.rint(start[None,:]*(1-t)+end[None,:]*t).astype('uint8');region=(Y>=lo)&(Y<hi)&(N[:,:,3]>0);B[region,:3]=np.repeat(v[:,:,None],3,axis=2)[region];assert np.array_equal(B[:,:,3],N[:,:,3]);assert np.array_equal(B[~region],N[~region]);
# Export neutral shade, exact alpha, and explicit removal mask.
alpha=np.zeros_like(A);alpha[:,:,:3]=255;alpha[:,:,3]=A[:,:,3];alpha[alpha[:,:,3]==0,:3]=0
rm=np.zeros_like(R);rm[removed]=[255,255,255,255]
for n,ar in [('rear-hair-refined-shade.png',A),('rear-hair-refined-alpha.png',alpha),('removed-fragments-mask.png',rm),('neck-shoulder-refined-shade.png',B)]:Image.fromarray(ar).save(O/n,optimize=True)
def compose(r,n,withhair=True):
 c=Image.new('RGBA',(489,520),(126,132,136,255))
 if withhair:c.alpha_composite(r,(24,5))
 for im,xy in [(n,(180,205)),(head,(170,25)),(eye,(170,25)),(iris,(201,139)),(blouse,(34,230))]:c.alpha_composite(im,xy)
 if withhair:c.alpha_composite(front,(24,5))
 return c.convert('RGB')
def isolated(im):
 c=Image.new('RGBA',(489,520),(126,132,136,255));c.alpha_composite(im,(24,5));return c.convert('RGB')
views=[isolated(prev),isolated(new),compose(prev,neck),compose(new,Image.fromarray(B)),compose(new,Image.fromarray(B),False)];out=Image.new('RGB',(489*len(views),550),(30,30,30));d=ImageDraw.Draw(out)
for i,(im,label) in enumerate(zip(views,['r05 isolated rear','r06 refined rear','r05 composite','r06 composite','r06 hair off'])):out.paste(im,(489*i,30));d.text((489*i+10,8),label,fill='white')
out.save(O/'comparison.jpg',quality=93)
print('removed pixels',removed.sum(),'protected opaque pixels',protected.sum(),'neck edited',region.sum(),'rear changed',np.count_nonzero(np.any(A!=P,axis=2)))
for f in sorted(O.iterdir()):
 if f.is_file():b=f.read_bytes();print(f.name,len(b),hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest())

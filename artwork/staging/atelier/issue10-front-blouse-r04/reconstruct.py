from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt, binary_dilation
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import spsolve
import hashlib,json
import argparse
parser=argparse.ArgumentParser(description='Rebuild the front blouse shoulder cutouts from pinned Atelier source rasters.')
parser.add_argument('--source',type=Path,default=Path('packs/atelier-starter/assets'))
parser.add_argument('--output',type=Path,default=Path(__file__).parent)
args=parser.parse_args(); P=args.source; O=args.output; O.mkdir(parents=True,exist_ok=True)
im=Image.open(P/'upper-teal.webp').convert('RGBA'); a=np.array(im); H,W=a.shape[:2]; assert (W,H)==(420,482)
assert hashlib.sha1(f'blob {len((P/"upper-teal.webp").read_bytes())}\0'.encode()+(P/'upper-teal.webp').read_bytes()).hexdigest()=='15b2e801c51aa8ce80861a136fb6473e95f235f8'
# Explicit newly authored shoulder silhouettes. Coordinates local to original 420×482 blouse.
# Collar V, outer sleeve contour, arms and lower portion remain outside the repair.
S=4; mask=Image.new('L',(W*S,H*S));d=ImageDraw.Draw(mask)
polys=[[(94,76),(96,66),(104,55),(114,48),(125,43),(137,37),(149,29),(160,21),(174,12),(179,18),(167,37),(153,55),(143,72),(137,87),(141,100),(131,112),(114,120),(102,111),(94,100)],[(252,15),(263,24),(273,32),(284,40),(296,45),(311,46),(323,48),(330,59),(331,77),(331,94),(325,109),(311,118),(303,111),(310,96),(299,77),(286,61),(273,45),(261,36)]]
for poly in polys:d.polygon([(x*S,y*S) for x,y in poly],fill=255)
region=np.array(mask.resize((W,H),Image.Resampling.LANCZOS)); region[region<12]=0
# Fill gaps and the pale matte fringe that follows the original cut. No edit outside the authored polygons.
rgb=a[:,:,:3].astype(float); old=a[:,:,3]; lum=np.rint(rgb@np.array([.2126,.7152,.0722])); saturation=rgb.max(2)-rgb.min(2)
fringe=(lum>130)&(saturation<38)&(region>120)
seed=(region>0)&((old<250)|fringe)
# Remove the dark/bright antialias fringe surrounding the old hair cut; blend within the fabric, not across the silhouette.
unknown=seed | (binary_dilation(seed,iterations=5)&(old>=250)&(binary_dilation(region>120,iterations=3)))
editroi=(region>0)|unknown
# The solved domain includes only pixels of the new shoulder geometry or removed matte fringe.
# Four-neighbour harmonic extension of actual fabric shading; free boundary at newly drawn contour.
domain=(old>=250)| (region>=12); known=(old>=250)&~unknown
# fill via source-constrained Laplacian; preserve all known samples.
yx=np.argwhere(unknown); ids=np.full((H,W),-1,int);ids[unknown]=np.arange(len(yx));mat=lil_matrix((len(yx),len(yx)));rhs=np.zeros((len(yx),3))
for i,(y,x) in enumerate(yx):
 deg=0
 for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
  if not(0<=yy<H and 0<=xx<W and domain[yy,xx]):continue
  if unknown[yy,xx]: mat[i,ids[yy,xx]]=-1;deg+=1
  elif known[yy,xx]:rhs[i]+=rgb[yy,xx];deg+=1
 mat[i,i]=deg+1e-5;rhs[i]+=1e-5*np.array([42,82,91])
for k in range(3):rgb[unknown,k]=spsolve(mat.tocsr(),rhs[:,k])
# Antialiased contour line restricted to new outer edges, derived from existing dark seam tone.
newalpha=np.maximum(old,region); ext=(region>0)&(old<250); dist=distance_transform_edt(newalpha>=128); outline=ext & (dist<2.1); weight=np.clip((2.1-dist)/1.8,0,.8); rgb[outline]=rgb[outline]*(1-weight[outline,None])+np.array([15,34,41])*weight[outline,None]
# Retain original exact pixels where not reconstructed.
changed=unknown | outline; out=a.copy();out[:,:,:3][changed]=np.rint(np.clip(rgb[changed],0,255)).astype('uint8');out[:,:,3]=newalpha
# neutral grayscale shading (common geometry; not final palette calibration).
shade=np.rint(out[:,:,:3].astype(float)@np.array([.2126,.7152,.0722])).astype('uint8'); sh=np.zeros_like(out);sh[:,:,:3]=shade[:,:,None];sh[:,:,3]=newalpha;sh[newalpha==0,:3]=0
alpha=np.full_like(out,255);alpha[:,:,3]=newalpha;alpha[newalpha==0,:3]=0
repair=np.full_like(out,255);repair[:,:,3]=np.where(changed,np.maximum(region,np.where(old>=250,255,0)),0);repair[repair[:,:,3]==0,:3]=0
for n,ar in [('blouse-reconstructed-shade.png',sh),('blouse-reconstructed-alpha.png',alpha),('shoulder-reconstruction-mask.png',repair)]: Image.fromarray(ar,'RGBA').save(O/n,optimize=True)
assert np.array_equal(out[~editroi],a[~editroi]);assert np.all(newalpha>=old);assert np.array_equal(sh[:,:,0],sh[:,:,1]) and np.array_equal(sh[:,:,1],sh[:,:,2]);assert np.array_equal(alpha[:,:,3],sh[:,:,3]);
# diagnostic before/after, no hair, with same original skin crop.
base=Image.open(P/'base-original.webp').convert('RGBA'); views=[]
for v in [im,Image.fromarray(out)]:
 c=Image.new('RGBA',(489,1521),(175,175,175,255)); c.alpha_composite(base,(12,90));c.alpha_composite(v,(34,230)); views.append(c.crop((65,210,424,420)).resize((718,420),Image.Resampling.LANCZOS).convert('RGB'))
preview=Image.new('RGB',(1436,450),(35,35,35));d=ImageDraw.Draw(preview);d.text((12,8),'Original cutout',fill='white');d.text((730,8),'Reconstructed shoulders (diagnostic colour)',fill='white');preview.paste(views[0],(0,30));preview.paste(views[1],(718,30));preview.save(O/'comparison.jpg',quality=94)
print(json.dumps({'new_alpha_pixels':int(np.count_nonzero((old==0)&(newalpha>0))),'changed_rgb_pixels':int(np.count_nonzero(changed)),'alpha_increase_pixels':int(np.count_nonzero(newalpha>old)),'outside_roi_changes':int(np.count_nonzero(out[~editroi]!=a[~editroi])),'files':[(f.name,f.stat().st_size,hashlib.sha1(f'blob {f.stat().st_size}\0'.encode()+f.read_bytes()).hexdigest()) for f in O.glob('*.png')]},indent=2))

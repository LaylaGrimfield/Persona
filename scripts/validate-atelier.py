from pathlib import Path
from PIL import Image, ImageChops
import hashlib, json
ROOT=Path("artwork/templates/atelier/v1")
def load(p): return json.loads(p.read_text())
def blob(p):
    b=p.read_bytes()
    return hashlib.sha1(f"blob {len(b)}\0".encode()+b).hexdigest()
standard=load(ROOT/"standard.json")
assert standard["status"]=="OWNER_APPROVED_MANDATORY"
assert standard["views"]==["front","side","back"]
assert standard["cupSizes"]==["aa",*list("abcdefghijk")]
assert blob(Path(standard["reference"]["path"]))==standard["reference"]["gitBlobSha"],"Approved reference changed"
legacy=load(ROOT/"legacy-assets.json")["assets"]
records=load(ROOT/"registrations.json")
assert records["standardId"]==standard["id"]
assets={}
for r in records["assets"]:
    p=r["path"]; assert p not in assets,p; assets[p]=r
    assert p.startswith("packs/atelier-starter/assets/") and ".." not in Path(p).parts,p
    assert r["role"] in ("alpha","shade","material"),p
    assert r["view"] in standard["views"] and r["slot"] and r["geometryId"],p
    x,y,w,h=(r[k] for k in ("x","y","width","height"))
    assert all(type(v) is int for v in (x,y,w,h)) and min(x,y)>=0 and min(w,h)>0 and x+w<=489 and y+h<=1521,p
    if r["role"]=="material": assert r.get("materialKey"),p
    if "cup" in r: assert r["cup"] in standard["cupSizes"]+["original"],p
    with Image.open(p) as im:
        assert im.format in ("PNG","WEBP") and "A" in im.getbands() and im.size==(w,h),p
        red,green,blue,alpha=im.convert("RGBA").split()
        assert ImageChops.multiply(ImageChops.difference(red,green),alpha.point(lambda x: 255 if x else 0)).getbbox() is None,p
        assert ImageChops.multiply(ImageChops.difference(red,blue),alpha.point(lambda x: 255 if x else 0)).getbbox() is None,p
        assert alpha.getextrema()[1]>0,p
for p in Path("packs/atelier-starter/assets").rglob("*"):
    if not p.is_file(): continue
    name=p.as_posix()
    if name in legacy and blob(p)==legacy[name]: continue
    assert name in assets,"New or changed asset must be registered: "+name
print("PASS: approved reference pinned; registered neutral maps checked; legacy previews exempt.")

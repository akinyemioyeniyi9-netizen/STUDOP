"""First-party P10 decorative asset build. No third-party models, services or data."""
import sys,struct,json,zlib,hashlib
from pathlib import Path
P=lambda fmt,*v:struct.pack("<"+fmt,*v)
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
def pad(x,v=b"\0"):return x+v*((-len(x))%4)
positions=[-12,0,-12,12,0,-12,12,0,12,-12,0,12]
normals=[0,1,0]*4
uvs=[0,0,1,0,1,1,0,1]
indices=[0,2,1,0,3,2]
payload=P("12f",*positions)+P("12f",*normals)+P("8f",*uvs)+P("6H",*indices)
g={"asset":{"version":"2.0","generator":"StudOp first-party P10"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],"meshes":[{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1,"TEXCOORD_0":2},"indices":3,"mode":4}]}],"buffers":[{"byteLength":len(payload)}],"bufferViews":[{"buffer":0,"byteOffset":off,"byteLength":size,"target":target} for off,size,target in [(0,48,34962),(48,48,34962),(96,32,34962),(128,12,34963)]],"accessors":[{"bufferView":0,"componentType":5126,"count":4,"type":"VEC3","min":[-12,0,-12],"max":[12,0,12]},{"bufferView":1,"componentType":5126,"count":4,"type":"VEC3"},{"bufferView":2,"componentType":5126,"count":4,"type":"VEC2"},{"bufferView":3,"componentType":5123,"count":6,"type":"SCALAR"}]}
j=pad(json.dumps(g,separators=(",",":"),sort_keys=True).encode(),b" ");binary=pad(payload)
glb=P("III",0x46546c67,2,12+8+len(j)+8+len(binary))+P("II",len(j),0x4e4f534a)+j+P("II",len(binary),0x004e4942)+binary
# KTX2 RGBA8 linear UNORM, ZLIB scheme 3, basic DFD. Decorative paper finish.
size=64;rgba=bytes(c for y in range(size) for x in range(size) for c in ((225,216,203,255) if ((x//8+y//8)%2)==0 else (232,224,213,255)))
level=zlib.compress(rgba,9)
dfd=P("IIHH",92,0,2,88)+bytes([1,1,1,0])+bytes(4)+bytes([4,0,0,0,0,0,0,0])+b"".join(P("HBB",i*8,7,ch)+bytes(4)+P("II",0,255) for i,ch in enumerate([0,1,2,15]))
assert len(dfd)==92
magic=bytes.fromhex("ab4b5458203230bb0d0a1a0a")
ktx=magic+P("9I",37,1,size,size,0,0,1,1,3)+P("4I2Q",104,len(dfd),0,0,0,0)+P("3Q",104+len(dfd),len(level),len(rgba))+dfd+level
assert len(ktx)<len(rgba)
assets={"p10-floor.glb":glb,"p10-floor.ktx2":ktx}
manifest={"version":"p10-fixture-v1","scope":"first-party decorative floor only; not mathematical geometry","assets":{name:{"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest()} for name,data in assets.items()},"geometry":{"vertices":4,"indices":6,"expandedVertices":6},"texture":{"width":size,"height":size,"rawBytes":len(rgba),"compressedLevelBytes":len(level),"rawSha256":hashlib.sha256(rgba).hexdigest()}}
for name,data in assets.items():(out/name).write_bytes(data)
(out/"p10-assets.json").write_text(json.dumps(manifest,sort_keys=True,separators=(",",":")),encoding="utf8")
print(json.dumps(manifest))

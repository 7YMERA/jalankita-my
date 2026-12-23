import json,struct,sys,io
from PIL import Image
src,dst=sys.argv[1:3]
d=open(src,'rb').read(); jl,_=struct.unpack('<II',d[12:20]); js=json.loads(d[20:20+jl]); o=20+jl+8; binb=d[o:o+struct.unpack('<I',d[20+jl:24+jl])[0]]
imgs={im['bufferView'] for im in js['images']}
parts=[];off=0;newbv=[]
for i,bv in enumerate(js['bufferViews']):
    b=binb[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    if i in imgs:
        im=Image.open(io.BytesIO(b)); im=im.resize((max(1,im.width//2),max(1,im.height//2)),Image.LANCZOS); bo=io.BytesIO(); im.save(bo,'PNG'); b=bo.getvalue()
    pad=(-off)%4; parts.append(b'\0'*pad); off+=pad
    nb=dict(bv); nb['byteOffset']=off; nb['byteLength']=len(b); newbv.append(nb); parts.append(b); off+=len(b)
js['bufferViews']=newbv; nbin=b''.join(parts); nbin+=b'\0'*((-len(nbin))%4); js['buffers'][0]['byteLength']=len(nbin)
j=json.dumps(js,separators=(',',':')).encode(); j+=b' '*((-len(j))%4)
open(dst,'wb').write(b'glTF'+struct.pack('<III',2,12+8+len(j)+8+len(nbin),0)[0:0]+struct.pack('<II',2,12+8+len(j)+8+len(nbin))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(nbin))+b'BIN\0'+nbin)

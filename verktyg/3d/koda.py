# Kodar renderingarna till webbformat. Kör: python koda.py <render-mapp> <public-mapp>
import sys,os
from PIL import Image
U,P=sys.argv[1:3]
os.makedirs(P+'/film',exist_ok=True);os.makedirs(P+'/bilder',exist_ok=True)
def ny(a,b): return os.path.exists(a) and (not os.path.exists(b) or os.path.getmtime(b)<os.path.getmtime(a))
def bild(a,b,q=68,jpg=True):
    if ny(a,b+'.avif'):
        i=Image.open(a).convert('RGB'); i.save(b+'.avif',quality=q,speed=int(os.environ.get('FART','4')))
        if jpg: i.save(b+'.jpg',quality=84,optimize=True,progressive=True)
for f in sorted(os.listdir(U)):
    n,e=os.path.splitext(f)
    if e!='.png': continue
    a=f'{U}/{f}'
    if n[0]+n[1:2] in ('l_','p_') or n[1:4].isdigit(): continue
    if n.startswith('still-'): pass # rumsbilderna används inte på sajten, se rumsbilder/
    else: bild(a,f'{P}/bilder/{n}',jpg=n.startswith('tid-skymning'))
# Filmen: rutorna i tidlista.py packas i fyra filer per format, de 16 första och var tolfte bild först, sedan tätare.
# Varje ruta: nummer (uint16), längd (uint32), AVIF-data. Rörelsen mellan rutorna sparas i <format>-rorelse.bin.
import struct,gzip,io,json,re
import cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
from tidlista import lista
from flode import flode,mitt
FB,FH=96,54; TIDER={}; KV=int(os.environ.get('KVALITET','55'))
def avif(fil):
    b=io.BytesIO(); Image.open(fil).convert('RGB').save(b,'AVIF',quality=KV,speed=int(os.environ.get('FART','4'))); return b.getvalue()
def par(q):
    a,b=(cv2.imread(x) for x in q); f,r=flode(a,b); M=cv2.resize(cv2.medianBlur(mitt(f,r),5),(FB,FH),interpolation=cv2.INTER_AREA)
    sk=max(float(np.abs(M).max()),1e-3); return struct.pack('<f',sk)+np.clip(np.round(M/sk*127)+128,0,255).astype(np.uint8).tobytes()
for f in 'lp':
    L=[(t,f'{U}/{n}.png') for t,n in lista(f)]; L=[x for x in L if os.path.exists(x[1])]; n=len(L)
    TIDER[f]=[round(t,4) for t,_ in L]
    with ThreadPoolExecutor(4) as ex: D=list(ex.map(avif,[x[1] for x in L])); R=list(ex.map(par,[(x[1],y[1]) for x,y in zip(L,L[1:])]))
    # Rörelsen från ruta 0 till ruta 0..7, sedd från respektive ruta (för övergången från dagsljus till kväll)
    noll=cv2.imread(L[0][1]); J=[]
    for _,x in L[:8]:
        M=cv2.resize(cv2.medianBlur(flode(noll,cv2.imread(x))[1],5),(FB,FH),interpolation=cv2.INTER_AREA) if J else np.zeros((FH,FB,2),np.float32)
        sk=max(float(np.abs(M).max()),1e-3); J.append(struct.pack('<f',sk)+np.clip(np.round(M/sk*127)+128,0,255).astype(np.uint8).tobytes())
    open(f'{P}/film/{f}-ljus.bin','wb').write(gzip.compress(b''.join(J),9,mtime=0))
    tagna=set()
    for k,steg in enumerate((12,4,2,1)):
        with open(f'{P}/film/{f}{k}.bin','wb') as ut:
            for i in ([*range(16)] if k==0 else [])+[*range(0,n,steg)]:
                if i in tagna: continue
                tagna.add(i); ut.write(struct.pack('<HI',i,len(D[i]))+D[i])
    open(f'{P}/film/{f}-rorelse.bin','wb').write(gzip.compress(b''.join(R),9,mtime=0)); print(f,n,'rutor',sum(map(len,D))//1000,'kB')
js=os.path.join(P,'film.js')
if os.path.exists(js):
    t=open(js).read(); t=re.sub(r'/\*TIDER\*/.*?/\*SLUT\*/',lambda m:'/*TIDER*/'+json.dumps(TIDER,separators=(',',':'))+'/*SLUT*/',t)
    import hashlib,glob
    h=hashlib.sha1(b''.join(open(x,'rb').read() for x in sorted(glob.glob(P+'/film/*.bin')))).hexdigest()[:8]
    t=re.sub(r"/\*VER\*/.*?/\*SLUT\*/",f"/*VER*/'{h}'/*SLUT*/",t); open(js,'w').write(t)

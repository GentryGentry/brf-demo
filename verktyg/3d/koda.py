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
    if n[0] in 'lp' and n[1:4].isdigit():
        if ny(a,f'{P}/film/{n}.avif'): Image.open(a).convert('RGB').save(f'{P}/film/{n}.avif',quality=62,speed=int(os.environ.get('FART','4')))
    elif n.startswith('still-'): bild(a,f'{P}/bilder/rum-{n[6:]}')
    else: bild(a,f'{P}/bilder/{n}',jpg=n.startswith('tid-skymning'))
# Packar filmen i fyra filer per format: var fjärde bild först, sedan tätare.
# Varje ruta: bildnummer (uint16), längd (uint32), sedan AVIF-data. Slår ihop ~90 anrop till 4.
import struct
TIDER={}
for f in 'lp':
    r=sorted(x for x in os.listdir(P+'/film') if x[0]==f and x[1:4].isdigit() and x.endswith('.avif')); n=len(r)
    if not n: continue
    # Rutornas plats i filmen (0..1), skrivs in i film.js. Rutor med b ligger halvvägs till nästa.
    hel=sum(len(x)==9 for x in r); A={'l':62,'p':36}[f]
    def tid(x):
        i=int(x[1:4])+(.5 if len(x)>9 else 0); return .70*i/(A-1) if i<=A-1 else .78+.22*(i-A+1)/(hel-A)
    r.sort(key=tid); TIDER[f]=[round(tid(x),4) for x in r]
    G=[[],[],[],[]];tagna=set()
    for k,steg in enumerate((8,4,2,1)):
        for i in range(0,n,steg):
            if i not in tagna: tagna.add(i);G[k].append(i)
        if k==0 and n-1 not in tagna: tagna.add(n-1);G[0].append(n-1)
    for k,g in enumerate(G):
        with open(f'{P}/film/{f}{k}.bin','wb') as ut:
            for i in g:
                d=open(f'{P}/film/{r[i]}','rb').read();ut.write(struct.pack('<HI',i,len(d))+d)
    if '--behall' not in sys.argv:
        for x in r: os.remove(f'{P}/film/{x}')
js=os.path.join(P,'film.js')
if os.path.exists(js) and TIDER:
    import re,json
    t=open(js).read(); t=re.sub(r'/\*TIDER\*/.*?/\*SLUT\*/',lambda m:'/*TIDER*/'+json.dumps(TIDER,separators=(',',':'))+'/*SLUT*/',t); open(js,'w').write(t)

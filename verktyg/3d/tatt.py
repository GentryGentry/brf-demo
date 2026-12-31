# Renderar de extra rutorna i tidlista.py. Går att avbryta och starta om.
import os,sys,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scen import *
from film import *
from tidlista import lista
tid('skymning'); U=os.path.abspath('ut'); A=time.time(); N=int(os.environ.get('DEL','0'))
for f,p,w,h in (('l',0,1280,720),('p',1,576,1024)):
    for t,n in lista(f):
        if '_' not in n or os.path.exists(f'{U}/{n}.png'): continue
        stall(t,p,isar,kamera);rendera(f'{U}/../tmpt.png',w,h,14);os.replace(f'{U}/../tmpt.png',f'{U}/{n}.png');print(n,round(time.time()-A),flush=True)
print('KLART',flush=True)

# Extra mellanrutor där fasaden lyfter, annars hackar det. Namn: l034b = halvvägs mellan 034 och 035.
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scen import *
from film import *
tid('skymning'); U=os.path.abspath('ut')
for p,f,n,a,b,w,h in ((0,'l',61,34,45,1280,720),(1,'p',35,18,26,576,1024)):
    for i in range(a,b):
        fil=f'{U}/{f}{i:03}b.png'
        if os.path.exists(fil): continue
        stall(.70*(i+.5)/n,p,isar,kamera);rendera(fil,w,h,14);print(fil,flush=True)
print('KLART')

# Sista bilden i filmen i hög upplösning (visas för den som har stängt av rörelser)
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from scen import *
from film import *
tid('skymning')
for p,n,w,h in ((0,'l',1920,1080),(1,'p',810,1440)): stall(1,p,isar,kamera);rendera(__import__('os').path.abspath(f'ut/inne-{n}.png'),w,h,32)

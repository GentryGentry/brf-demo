
import math
from mathutils import Vector
def mj(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*t*(t*(6*t-15)+10)
def bl(a,b,t): return tuple(p+(q-p)*t for p,q in zip(a,b))
# (tid, pos, mal, lens)
LAND=[(0,(-16.5,-32,2.0),(-8.6,0,8.0),28),(.36,(-7.5,-27,3.2),(-1.2,0,6.6),30),(.70,(-3.5,-31,9.8),(-3.6,0,7.5),32),(.78,(-3.3,-30.6,9.8),(-3.6,0,7.5),32),(1.0,(-4.1,-7.4,5.35),(-4.3,0,4.75),25)]
PORT=[(0,(-9,-33,2.0),(-1.0,0,12.2),25),(.36,(-5,-30,3.2),(-.6,0,7.8),25),(.70,(-6,-31,9.8),(-6.2,0,7.2),30),(.78,(-6,-30.6,9.8),(-6.2,0,7.2),30),(1.0,(-4.1,-7.6,5.35),(-4.3,0,4.75),25)]
def hermite(K,t):
    n=len(K); i=max(k for k in range(n-1) if K[k][0]<=t) if t>0 else 0
    def flat(k): return tuple(K[k][1])+tuple(K[k][2])+(K[k][3],)
    def tan(k):
        if k==0 or k==n-1: return (0,)*7
        a,b=flat(k-1),flat(k+1); return tuple((q-p)/(K[k+1][0]-K[k-1][0]) for p,q in zip(a,b))
    h=K[i+1][0]-K[i][0]; u=(t-K[i][0])/h; p,q,m,o=flat(i),flat(i+1),tan(i),tan(i+1)
    if i==2: m=(0,)*7; o=(0,)*7
    if i==1: o=(0,)*7
    if i==3: m=(0,)*7
    v=[(2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*c+(-2*u**3+3*u*u)*b+(u**3-u*u)*h*d for a,b,c,d in zip(p,q,m,o)]
    return v[:3],v[3:6],v[6]
def stall(t,port,isar,kamera,shift=None):
    isar(mj(.34,.64,t),mj(.52,.72,t)); a,b,c=hermite(PORT if port else LAND,t); kamera(a,b,c)

STILL=dict(
 tvattstuga=(0,0,'r'),styrelsen=(0,1,'r'),dokument=(0,2,'r'),felanmalan=(1,0,'r'),ordningsregler=(2,0,'r'),renovering=(3,0,'r'),kopare=(3,1,'r'),boende=(2,1,'r'),
 nyheter=('skymning',(-3.4,-13.5,1.6),(.7,-6,2.3),34),kontakt=('morgon',(-13,-17,3.2),(-4.5,-6,7.2),42),om=('dag',(17,-27,2.2),(1,0,5.8),27))
def stillbild(n,isar,kamera,tid,RUM):
    d=STILL[n]
    if d[-1]=='r':
        v,i,_=d; cx=sum(RUM[i])/2; z=.45+3*v+v*.55; s=1 if i%2==0 else -1
        tid('skymning'); isar(1,1); kamera((cx+.7*s,-7.0,z+1.5),(cx-.15*s,0,z+1.12),24)
    else: tid(d[0]); isar(0,0); kamera(d[1],d[2],d[3])

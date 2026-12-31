# Filmens rutor: befintliga plus tätare där bilden rör sig fort. Filnamn: l_0.4123.png
import bpy, math
from film import LAND,PORT,hermite,mj
def bas(f):
    a,h=(62,88) if f=='l' else (36,52)
    T=[(.70*i/(a-1),f'{f}{i:03}') for i in range(a)]+[(.78+.22*(i-a+1)/(h-a),f'{f}{i:03}') for i in range(a,h)]
    T+=[(.70*(i+.5)/(a-1),f'{f}{i:03}b') for i in (range(34,45) if f=='l' else range(18,26))]
    return sorted(T)
def rorelse(f,s,t):
    K=LAND if f=='l' else PORT; F=1067 if f=='l' else 853
    (p,_,_),(q,_,_)=hermite(K,s),hermite(K,t); d=lambda c:abs(c[1]+3)
    lyft=26*mj(.34,.64,s); m=(1280 if f=='l' else 1024)*.5*abs(math.log(d(p)/d(q))) if s>=.70 else 0
    if lyft<14.5: m=max(m,F/27*26*(mj(.34,.64,t)-mj(.34,.64,s)))
    return m
def lista(f):
    T=bas(f); ut=list(T); g=17 if f=='l' else 15
    for (s,_),(t,_) in zip(T,T[1:]):
        if s>.699 and t<.80: delar=[.74,.78] if t>.78 else []; ut+=[(x,None) for x in delar]; s=.78
        n=math.ceil(rorelse(f,s,t)/g)
        ut+=[(s+(t-s)*k/n,None) for k in range(1,n)]
    return [(t,n or f'{f}_{t:.4f}') for t,n in sorted(ut,key=lambda x:x[0])]
if __name__=='__main__':
    for f in 'lp': L=lista(f);print(f,len(L),sum('_' in n for _,n in L),max(round(b[0]-a[0],4) for a,b in zip(L,L[1:])))

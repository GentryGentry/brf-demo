
import sys,time,os,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from scen import *
from film import *
from bpy_extras.object_utils import world_to_camera_view
os.makedirs('ut',exist_ok=True);T=time.time()
def go(f,w,h,s):
    if os.path.exists(f): return
    a=time.time();rendera(os.path.abspath('tmp.png'),w,h,s);os.replace(os.path.abspath('tmp.png'),f);print(f,round(time.time()-a),round((time.time()-T)/60,1),flush=True)
FL=[.70*i/61 for i in range(62)]+[.78+.22*(i+1)/26 for i in range(26)]
FP=[.70*i/35 for i in range(36)]+[.78+.22*(i+1)/16 for i in range(16)]
pk={}
for p,(w,h) in ((0,(1280,720)),(1,(576,1024))):
    S.render.resolution_x,S.render.resolution_y=w,h;stall(.70,p,isar,kamera);bpy.context.view_layer.update();pk[p]={}
    for k,d in STILL.items():
        if d[-1]!='r': continue
        cx=sum(RUM[d[1]])/2;z=.45+3*d[0]+.55*d[0];q=[world_to_camera_view(S,cam,Vector(c)) for c in ((RUM[d[1]][0],-5.5,z),(RUM[d[1]][1],-5.5,z+2.6))]
        pk[p][k]=[round(q[0].x,4),round(1-q[1].y,4),round(q[1].x,4),round(1-q[0].y,4)]
json.dump(pk,open('ut/punkter.json','w'))
for h in ('skymning','morgon','dag','natt'):
    tid(h);stall(0,0,isar,kamera);go(f'ut/tid-{h}-l.png',1920,1080,32)
for k in STILL: stillbild(k,isar,kamera,tid,RUM);go(f'ut/still-{k}.png',1600,900,28)
tid('skymning');stall(.70,0,isar,kamera);go('ut/oppet-l.png',1920,1080,32)
for i,t in enumerate(FL): stall(t,0,isar,kamera);go(f'ut/l{i:03}.png',1280,720,14)
for h in ('skymning','morgon','dag','natt'):
    tid(h);stall(0,1,isar,kamera);go(f'ut/tid-{h}-p.png',810,1440,24)
tid('skymning');stall(.70,1,isar,kamera);go('ut/oppet-p.png',810,1440,24)
for i,t in enumerate(FP): stall(t,1,isar,kamera);go(f'ut/p{i:03}.png',576,1024,14)
print('KLART')

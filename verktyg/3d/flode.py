import cv2,numpy as np
def flode(a,b,fin=True):
    g=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in (a,b)]
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(1); d.setVariationalRefinementIterations(5)
    f=d.calc(g[0],g[1],None); r=d.calc(g[1],g[0],None); return f,r
def mitt(f,r,t=.5):
    # flöde definierat i mellanbilden: ungefär medel av framåt och bakåt, förskjutet
    h,w=f.shape[:2]; Y,X=np.mgrid[:h,:w].astype(np.float32)
    F=cv2.remap(f,X-t*f[...,0],Y-t*f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    R=cv2.remap(r,X-(1-t)*r[...,0],Y-(1-t)*r[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return (F-R)/2
def morf(a,b,M,t):
    h,w=a.shape[:2]; M=cv2.resize(M,(w,h),interpolation=cv2.INTER_LINEAR); Y,X=np.mgrid[:h,:w].astype(np.float32)
    A=cv2.remap(a,X-t*M[...,0],Y-t*M[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); B=cv2.remap(b,X+(1-t)*M[...,0],Y+(1-t)*M[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(A,1-t,B,t,0)

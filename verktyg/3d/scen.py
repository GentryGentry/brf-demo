import random
"""Bygger scenen: tegelhus i flerfamiljsformat, inredda rum, gård. Allt i meter."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix
R = random.Random(7)
D = bpy.data
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
MESH = {}

# ------------ material ------------
def mat(name, col, rough=.6, metal=0, build=None, spec=None, emit=None, es=0):
    m = D.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    n = m.node_tree.nodes; b = n.get('Principled BSDF')
    c = [((v/255)/12.92 if v/255 <= .04045 else ((v/255+.055)/1.055)**2.4) for v in bytes.fromhex(col)]
    b.inputs['Base Color'].default_value = (*c, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    if build: build(m, n, m.node_tree.links, b, c)
    return m
def noise_var(scale=3, amt=.25, bump=0, bscale=60, rvar=0):
    def f(m, n, l, b, c):
        tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 6
        l.new(tc.outputs['Object'], no.inputs['Vector'])
        h = n.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (*c, 1)
        mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7
        mr.inputs['To Min'].default_value = 1-amt; mr.inputs['To Max'].default_value = 1+amt
        l.new(no.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], h.inputs['Value']); l.new(h.outputs[0], b.inputs['Base Color'])
        if bump:
            n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = bscale; l.new(tc.outputs['Object'], n2.inputs['Vector'])
            bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .01
            l.new(n2.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
        if rvar:
            m2 = n.new('ShaderNodeMapRange'); m2.inputs['From Min'].default_value = .42; m2.inputs['From Max'].default_value = .6
            m2.inputs['To Min'].default_value = rvar; m2.inputs['To Max'].default_value = b.inputs['Roughness'].default_value
            l.new(no.outputs[0], m2.inputs[0]); l.new(m2.outputs[0], b.inputs['Roughness'])
    return f
def brick(m, n, l, b, c):
    uv = n.new('ShaderNodeUVMap'); br = n.new('ShaderNodeTexBrick'); l.new(uv.outputs[0], br.inputs['Vector'])
    br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = .25; br.inputs['Row Height'].default_value = .075
    br.inputs['Mortar Size'].default_value = .0055; br.inputs['Mortar Smooth'].default_value = .25; br.inputs['Bias'].default_value = -.1
    br.inputs['Color1'].default_value = (.17, .052, .032, 1); br.inputs['Color2'].default_value = (.075, .026, .021, 1); br.inputs['Mortar'].default_value = (.16, .14, .125, 1)
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .55; no.inputs['Detail'].default_value = 8; l.new(uv.outputs[0], no.inputs['Vector'])
    h = n.new('ShaderNodeHueSaturation'); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = .78; mr.inputs['To Max'].default_value = 1.25
    l.new(no.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], h.inputs['Value']); l.new(br.outputs['Color'], h.inputs['Color']); l.new(h.outputs[0], b.inputs['Base Color'])
    n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 90; l.new(uv.outputs[0], n2.inputs['Vector'])
    ad = n.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = -1; l.new(br.outputs['Fac'], ad.inputs[0])
    mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .35; l.new(n2.outputs[0], mu.inputs[0]); l.new(mu.outputs[0], ad.inputs[2])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .7; bp.inputs['Distance'].default_value = .008; l.new(ad.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
def wood(planks=False):
    def f(m, n, l, b, c):
        uv = n.new('ShaderNodeUVMap'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.9, 14, 1); l.new(uv.outputs[0], mp.inputs[0])
        no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.2; no.inputs['Detail'].default_value = 8; l.new(mp.outputs[0], no.inputs['Vector'])
        h = n.new('ShaderNodeHueSaturation'); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = .65; mr.inputs['To Max'].default_value = 1.3
        l.new(no.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], h.inputs['Value']); h.inputs['Color'].default_value = (*c, 1)
        if planks:
            br = n.new('ShaderNodeTexBrick'); l.new(uv.outputs[0], br.inputs['Vector']); br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = 1.9; br.inputs['Row Height'].default_value = .14; br.inputs['Mortar Size'].default_value = .002
            br.inputs['Color1'].default_value = (*c, 1); br.inputs['Color2'].default_value = (*[v*.66 for v in c], 1); br.inputs['Mortar'].default_value = (.02, .012, .008, 1); l.new(br.outputs[0], h.inputs['Color'])
        l.new(h.outputs[0], b.inputs['Base Color'])
    return f
def tile(w=.2, hh=.2, mort=(.5, .5, .48)):
    def f(m, n, l, b, c):
        uv = n.new('ShaderNodeUVMap'); br = n.new('ShaderNodeTexBrick'); l.new(uv.outputs[0], br.inputs['Vector']); br.offset = 0 if w == hh else .5
        for k, v in (('Scale', 1), ('Brick Width', w), ('Row Height', hh), ('Mortar Size', .004)): br.inputs[k].default_value = v
        br.inputs['Color1'].default_value = (*c, 1); br.inputs['Color2'].default_value = (*[v*.93 for v in c], 1); br.inputs['Mortar'].default_value = (*mort, 1); l.new(br.outputs[0], b.inputs['Base Color'])
        bp = n.new('ShaderNodeBump'); bp.invert = True; bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .004; l.new(br.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return f
def glass(m, n, l, b, c):
    out = n.get('Material Output'); t = n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.86, .92, .92, 1); g = n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .02
    fr = n.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.55; mx = n.new('ShaderNodeMixShader'); l.new(fr.outputs[0], mx.inputs[0]); l.new(t.outputs[0], mx.inputs[1]); l.new(g.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
def curtain(m, n, l, b, c):
    out = n.get('Material Output'); d = n.new('ShaderNodeBsdfDiffuse'); t = n.new('ShaderNodeBsdfTranslucent'); d.inputs[0].default_value = t.inputs[0].default_value = (*c, 1); mx = n.new('ShaderNodeMixShader'); l.new(d.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
def leaf(m, n, l, b, c):
    b.inputs['Roughness'].default_value = .5; oi = n.new('ShaderNodeObjectInfo'); h = n.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (*c, 1)
    mr = n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .55; mr.inputs['To Max'].default_value = 1.5; l.new(oi.outputs['Random'], mr.inputs[0]); l.new(mr.outputs[0], h.inputs['Value']); l.new(h.outputs[0], b.inputs['Base Color'])
    t = n.new('ShaderNodeBsdfTranslucent'); l.new(h.outputs[0], t.inputs[0]); mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .35; l.new(b.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n.get('Material Output').inputs[0])
M = dict(
 tegel=mat('tegel', '6b2f22', .85, build=brick), betong=mat('betong', 'a39d94', .75, build=noise_var(2, .15, .25, 40)), puts=mat('puts', 'd8d2c6', .85, build=noise_var(2, .06, .15, 120)),
 brons=mat('brons', '3a2c20', .38, .85), massing=mat('massing', 'b98a3e', .28, 1), svart=mat('svart', '17181a', .45), stal=mat('stal', 'a9adb0', .3, 1), plat=mat('plat', '26282b', .42, .8, build=noise_var(1.2, .15)),
 glas=mat('glas', 'ffffff', .02, build=glass), gardin=mat('gardin', 'e9e1d2', .9, build=curtain), gardin2=mat('gardin2', '8e9a92', .9, build=curtain),
 vagg=mat('vagg', 'e8e2d6', .9), vagg_gron=mat('vagg_gron', '59685c', .9), vagg_bla=mat('vagg_bla', '3f5263', .9), vagg_ler=mat('vagg_ler', 'b98f74', .9), vagg_rok=mat('vagg_rok', '8b8f8c', .9), vagg_ocker=mat('vagg_ocker', 'a8906a', .9),
 ek=mat('ek', 'b58a5c', .42, build=wood(True)), ekm=mat('ekm', 'a87b4c', .45, build=wood()), valnot=mat('valnot', '5b3a26', .4, build=wood()), klinker=mat('klinker', '8f8a82', .35, build=tile(.3, .3, (.12, .12, .11))), kakel=mat('kakel', 'e6e4de', .15, build=tile(.2, .1)),
 vit=mat('vit', 'f0eee9', .35), linne=mat('linne', 'dcd3c3', .95, build=noise_var(5, .08, .3, 250)), ull=mat('ull', '6d6a63', .95, build=noise_var(5, .1, .4, 200)), gron=mat('gron', '3d5445', .92, build=noise_var(5, .1, .4, 200)), rost=mat('rost', '96502f', .92, build=noise_var(5, .1, .4, 200)), bla=mat('bla', '2f4157', .92, build=noise_var(5, .1, .4, 200)), matta=mat('matta', 'b9a98d', 1, build=noise_var(9, .18, .5, 160)),
 blad=mat('blad', '2c4a26', .38), kartong=mat('kartong', 'a97e50', .85, build=noise_var(3, .08)), papper=mat('papper', 'f3efe4', .9), sten=mat('sten', '77736c', .7, build=tile(.6, .3, (.05, .05, .045))), asfalt=mat('asfalt', '34353a', .55, build=noise_var(.45, .2, .35, 90, .08)),
 jord=mat('jord', '29301a', 1, build=noise_var(1.5, .3)), gras=mat('gras', '4a6128', .7, build=leaf), lov=mat('lov', '58702f', .5, build=leaf), hack=mat('hack', '33492a', .5, build=leaf), bark=mat('bark', '5a4c40', .95, build=noise_var(4, .3, .8, 30)),
 lampa=mat('lampa', 'fff1d8', .5, emit=(1, .82, .6), es=14), lampa_svag=mat('lampa_svag', 'fff1d8', .5, emit=(1, .8, .56), es=4.5), skarm=mat('skarm', '20303a', .2, emit=(.35, .55, .75), es=.8),
)
fons = [mat(f'fons{i}', '111111', .3, emit=e, es=s) for i, (e, s) in enumerate([((1, .62, .3), 1.6), ((1, .7, .42), .8), ((.05, .07, .1), .05), ((.05, .07, .1), .05), ((1, .55, .25), 2.2)])]

# ------------ geometri ------------
class Bygg:
    """Samlar lådor och cylindrar per material till ett enda nät."""
    def __init__(s, name, parent=None): s.n, s.p, s.b, s.bev = name, parent, {}, {}
    def _bm(s, m, bev):
        k = (m, bev)
        if k not in s.b: s.b[k] = bmesh.new()
        return s.b[k]
    def box(s, x0, x1, y0, y1, z0, z1, m, bev=0, rot=0):
        bm = s._bm(m, bev); c = Vector(((x0+x1)/2, (y0+y1)/2, (z0+z1)/2))
        mt = Matrix.Translation(c) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Diagonal((x1-x0, y1-y0, z1-z0, 1))
        bmesh.ops.create_cube(bm, size=1, matrix=mt); return s
    def cyl(s, x, y, z0, z1, r, m, r2=None, seg=20, rot=None):
        bm = s._bm(m, 0); mt = Matrix.Translation((x, y, (z0+z1)/2)) if rot is None else rot
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=z1-z0, matrix=mt); return s
    def ror(s, a, b, r, m, seg=8):
        a, b = Vector(a), Vector(b); d = b-a
        bmesh.ops.create_cone(s._bm(m, 0), cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length, matrix=Matrix.Translation((a+b)/2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()); return s
    def klot(s, x, y, z, r, m, sz=1):
        bmesh.ops.create_uvsphere(s._bm(m, 0), u_segments=20, v_segments=12, radius=r, matrix=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((1, 1, sz, 1))); return s
    def klar(s):
        obs = []
        for (m, bev), bm in s.b.items():
            if bev:
                bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=3 if bev > .02 else 1, affect='EDGES', profile=.5)
            bm.normal_update(); uv = bm.loops.layers.uv.new('UVMap')
            for f in bm.faces:
                nx, ny, nz = map(abs, f.normal)
                for lo in f.loops:
                    v = lo.vert.co; lo[uv].uv = (v.x, v.y) if nz > max(nx, ny) else ((v.x, v.z) if ny > nx else (v.y, v.z))
                f.smooth = s.n == 'trad' or bev > .02 or len(f.verts) != 4 and False
            me = D.meshes.new(s.n); bm.to_mesh(me); bm.free(); me.materials.append(M[m] if isinstance(m, str) else m)
            o = D.objects.new(s.n, me); S.collection.objects.link(o); o.parent = s.p; obs.append(o)
        return obs
def tom(name, parent=None, loc=(0, 0, 0)):
    o = D.objects.new(name, None); S.collection.objects.link(o); o.parent = parent; o.location = loc; return o
def ljus(kind, loc, e, col=(1, .72, .45), size=.5, parent=None, rot=(0, 0, 0), sy=None):
    L = D.lights.new('l', kind); L.energy = e; L.color = col
    if kind == 'AREA':
        L.size = size
        if sy: L.shape = 'RECTANGLE'; L.size_y = sy
    else: L.shadow_soft_size = size
    o = D.objects.new('l', L); S.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.parent = parent; return o

H = 3.0; W = 12.6; DJ = 5.5; T = .4; BAY = 2.8; Z0 = .45
hus = tom('hus'); vaning = [tom(f'v{i}', hus, (0, 0, Z0+i*H)) for i in range(4)]; taket = tom('tak', hus, (0, 0, Z0+4*H)); fasad = tom('fasad', hus)
INNELJUS = []; UTELJUS = []

def vagg_hal(b, a0, a1, hal, m, front):
    """Vägg längs x (front/bak) med hål [(x0,x1,z0,z1)]. front=y-läge (y0,y1)."""
    y0, y1 = front; x = a0
    for h0, h1, z0, z1 in sorted(hal):
        b.box(x, h0, y0, y1, 0, H, m); b.box(h0, h1, y0, y1, 0, z0, m) if z0 > 0 else None; b.box(h0, h1, y0, y1, z1, H, m); x = h1
    b.box(x, a1, y0, y1, 0, H, m)
def fonster(b, x0, x1, z0, z1, y, sgn=1, dorr=False):
    f = .055
    for a in ((x0, x0+f, z0, z1), (x1-f, x1, z0, z1), (x0, x1, z0, z0+f), (x0, x1, z1-f, z1), ((x0+x1)/2-.035, (x0+x1)/2+.035, z0, z1)): b.box(a[0], a[1], y, y+.08, a[2], a[3], 'brons')
    b.box(x0+f, x1-f, y+.035, y+.045, z0+f, z1-f, 'glas')
    if not dorr: b.box(x0-.03, x1+.03, y-.36*sgn if sgn > 0 else y, y+.02 if sgn > 0 else y+.4, z0-.04, z0, 'plat')

def bay(i): return -W+BAY*i, -W+BAY*(i+1)
def framfasad(v, par, b):
    y0, y1 = -DJ-T, -DJ; hal = []
    for i in range(9):
        a, c = bay(i); m = (a+c)/2
        if i == 4:
            hal.append((m-.95, m+.95, 0 if v == 0 else .5, 2.55)); continue
        if v == 0: hal.append((m-.85, m+.85, .8, 2.45))
        elif i in (1, 2, 6, 7): hal.append((m-1.0, m+1.0, .06, 2.5))
        else: hal.append((m-.75, m+.75, .55, 2.5))
    z = Z0+v*H; bb = Bygg(f'fas{v}', tom(f'fz{v}', par, (0, 0, z))); vagg_hal(bb, -W-T, W+T, hal, 'tegel', (y0, y1))
    for h in hal:
        if v == 0 and h[0] < 0 < h[1]:
            f = bb; f.box(-.95, -.9, -DJ-.12, -DJ-.04, 0, 2.55, 'brons'); f.box(.9, .95, -DJ-.12, -DJ-.04, 0, 2.55, 'brons'); f.box(-.95, .95, -DJ-.12, -DJ-.04, 2.48, 2.55, 'brons'); f.box(.28, .36, -DJ-.12, -DJ-.04, 0, 2.5, 'brons')
            f.box(-.9, .9, -DJ-.085, -DJ-.075, .02, 2.48, 'glas'); f.box(-.82, -.78, -DJ-.2, -DJ-.12, .7, 1.7, 'massing', .008)
        else: fonster(bb, h[0], h[1], h[2], h[3], -DJ-.12, 1, h[2] < .1)
        # smygar i brons
        bb.box(h[0]-.01, h[0]+.015, y0-.015, -DJ, h[2], h[3], 'brons'); bb.box(h[1]-.015, h[1]+.01, y0-.015, -DJ, h[2], h[3], 'brons'); bb.box(h[0]-.01, h[1]+.01, y0-.015, -DJ, h[3]-.015, h[3]+.01, 'brons')
    bb.box(-W-T-.03, W+T+.03, y0-.03, y1, H-.1, H-.02, 'betong')
    if v:  # balkonger
        for i in (1, 2, 6, 7) if v % 2 else (1, 7, 2, 6):
            a, c = bay(i); a += .15; c -= .15; yb = y0-1.45
            bb.box(a, c, yb, y0, -.14, .02, 'betong', .01)
            for x in [a+.03+k*(c-a-.06)/22 for k in range(23)]: bb.box(x-.007, x+.007, yb+.03, yb+.05, .02, 1.05, 'brons')
            for yy in [yb+.04+k*1.4/11 for k in range(12)]:
                bb.box(a+.02, a+.04, yy-.007, yy+.007, .02, 1.05, 'brons'); bb.box(c-.04, c-.02, yy-.007, yy+.007, .02, 1.05, 'brons')
            bb.box(a, c, yb+.015, yb+.065, 1.05, 1.09, 'brons'); bb.box(a, a+.05, yb, y0, 1.05, 1.09, 'brons'); bb.box(c-.05, c, yb, y0, 1.05, 1.09, 'brons')
            if (i+v) % 2: # bord och stol, kruka
                bb.cyl((a+c)/2+.3, yb+.7, .02, .7, .02, 'svart').cyl((a+c)/2+.3, yb+.7, .7, .73, .3, 'svart'); bb.cyl(a+.35, yb+.4, .02, .42, .16, 'betong', .2); BUSK.append((vag(bb.p), (a+.35, yb+.4, .62), .3))
    bb.klar()
def vag(p): return p
BUSK = []
for v in range(4): framfasad(v, fasad, None)
# sockel, entré med skärmtak och lampor
b = Bygg('sockel', hus); b.box(-W-T-.05, W+T+.05, -DJ-T-.05, DJ+T+.05, -.5, Z0, 'betong'); b.box(-1.7, 1.7, -DJ-T-2.0, -DJ-T, 0, .15, 'sten', .01); b.box(-1.6, 1.6, -DJ-T-1.6, -DJ-T, .15, .3, 'sten', .01); b.box(-1.5, 1.5, -DJ-T-1.2, -DJ-T, .3, .45, 'sten', .01); b.klar()
b = Bygg('entre', fasad); b.box(-1.7, 1.7, -DJ-T-1.5, -DJ-T, Z0+2.72, Z0+2.84, 'brons', .008); b.box(-1.4, 1.4, -DJ-T-1.3, -DJ-T-.2, Z0+2.70, Z0+2.722, 'lampa_svag')
for sx in (-1, 1): b.box(sx*1.28-.06, sx*1.28+.06, -DJ-T-.12, -DJ-T, Z0+1.6, Z0+2.1, 'massing', .01); b.box(sx*1.28-.045, sx*1.28+.045, -DJ-T-.125, -DJ-T-.11, Z0+1.65, Z0+2.05, 'lampa')
b.klar(); UTELJUS.append(ljus('AREA', (0, -DJ-T-.8, Z0+2.65), 90, size=2.4, parent=fasad))
for t, x, y, z, s in (('DEMOVÄGEN 12', 0, -DJ-T-1.42, Z0+2.85, .3),):
    cu = D.curves.new('txt', 'FONT'); cu.body = t; cu.size = s; cu.extrude = .02; cu.align_x = 'CENTER'; o = D.objects.new('txt', cu); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (math.pi/2, 0, 0); o.parent = fasad; cu.materials.append(M['massing'])

# stommen per våning: bjälklag, bak- och sidoväggar, innerväggar
RUM = [(-12.55, -7.0), (-6.88, -1.6), (1.6, 6.88), (7.0, 12.55)]
for v in range(4):
    b = Bygg(f'stom{v}', vaning[v]); b.box(-W-T, W+T, -DJ+.01, DJ+T, -.28, -.02, 'betong')
    for sx in (-1, 1): x0, x1 = sorted((sx*W, sx*(W+T))); b.box(x0, x1, -DJ, DJ+T, -.02, H-.28, 'tegel'); b.box(x0, x1, -DJ, DJ+T, H-.28, H-.03, 'betong') if 0 else None
    b.box(-W, W, 0, .15, -.02, H-.28, 'vagg'); b.box(-W-T, W+T, DJ, DJ+T, -.02, H-.28, 'tegel')
    for x in (-6.94, -1.5, 1.5, 6.94): b.box(x-.06, x+.06, -DJ, 0, -.02, H-.28, 'vagg')
    b.box(-W, W, -DJ, DJ, H-.34, H-.285, 'vit')
    # trapphus
    b.box(-1.44, 1.44, -DJ, 0, -.02, .006, 'klinker')
    if v < 3:
        for k in range(9): b.box(-.1, 1.2, -4.0+k*.27, -3.7+k*.27, .0+k*.165, .17+k*.165, 'betong', .006)
        for k in range(8): b.box(-1.35, -.1, -1.9-k*.27, -1.6-k*.27, 1.45+k*.165, 1.62+k*.165, 'betong', .006)
        b.box(-1.35, 1.2, -1.6, -.3, 1.38, 1.5, 'betong', .006); b.ror((-.1, -4, .95), (-.1, -1.6, 2.4), .022, 'massing'); [b.ror((-.1, -3.9+k*.27, .1+k*.165), (-.1, -3.9+k*.27, 1.0+k*.165), .009, 'svart') for k in range(9)]
    b.klar(); INNELJUS.append(ljus('AREA', (0, -2.8, H-.45), 55, size=1.2, parent=vaning[v], col=(1, .8, .58)))

# ------------ möbler, i rummets koordinater: x 0..bredd, y 0 (framkant)..5.4 (bakvägg) ------------
class Rum(Bygg):
    def __init__(s, v, i, golv='ek', bak='vagg', e=95, lampa='pendel', lx=None):
        x0, x1 = RUM[i]; s.w = x1-x0; e0 = tom(f'rum{v}{i}', vaning[v], (x0, -DJ+.05, 0)); super().__init__(f'r{v}{i}', e0)
        s.box(0, s.w, 0, 5.42, -.02, .005, golv); s.box(0, s.w, 5.425, 5.445, 0, H-.34, bak); s.box(0, s.w, 5.405, 5.43, 0, .09, 'vit')
        lx = s.w/2 if lx is None else lx; s.lx = lx
        INNELJUS.append(ljus('AREA', (lx, 2.6, 2.6), e*.55, size=1.1, parent=e0, col=(1, .87, .72)))
        INNELJUS.append(ljus('POINT', (lx, 2.4, 1.6), e*.3, size=.3, parent=e0, col=(1, .85, .68)))
        if lampa == 'pendel': s.ror((lx, 2.8, 1.95), (lx, 2.8, 2.7), .006, 'svart'); s.cyl(lx, 2.8, 1.72, 1.98, .24, 'massing', .05, 32); s.klot(lx, 2.8, 1.76, .07, 'lampa')
        elif lampa == 'ror': s.box(lx-1.2, lx+1.2, 2.5, 2.6, 2.58, 2.64, 'lampa')
    def pkt(s, x, y, z, e=14): INNELJUS.append(ljus('POINT', (x, y, z), e, size=.08, parent=s.p, col=(1, .76, .5)))
    def golvlampa(s, x, y): s.cyl(x, y, 0, .03, .15, 'svart'); s.ror((x, y, 0), (x, y, 1.45), .012, 'svart'); s.cyl(x, y, 1.42, 1.72, .22, 'lampa_svag', .15, 28); s.pkt(x, y-.35, 1.5, 12)
    def soffa(s, x, y, m='gron', w=2.2):
        s.box(x, x+w, y, y+.9, .14, .42, m, .05); s.box(x, x+w, y+.68, y+.92, .3, .84, m, .07); s.box(x-.03, x+.2, y-.03, y+.9, .13, .62, m, .06); s.box(x+w-.2, x+w+.03, y-.03, y+.9, .13, .62, m, .06)
        for k in range(2): s.box(x+.22+k*(w-.44)/2, x+.2+(k+1)*(w-.44)/2, y-.02, y+.68, .4, .56, m, .055)
        s.box(x+.3, x+.75, y+.46, y+.62, .54, .94, 'linne', .06, .1); s.box(x+w-.72, x+w-.3, y+.46, y+.62, .54, .92, 'rost', .06, -.1)
        for a in (x+.1, x+w-.1): s.cyl(a, y+.1, 0, .15, .02, 'ekm')
    def matta(s, x0, x1, y0, y1, m='matta'): s.box(x0, x1, y0, y1, .004, .022, m, .006)
    def bord(s, x0, x1, y0, y1, h=.74, m='ekm'):
        s.box(x0, x1, y0, y1, h-.035, h, m, .008)
        for a in (x0+.08, x1-.08):
            for c in (y0+.08, y1-.08): s.cyl(a, c, 0, h-.03, .017, m, .026, 12)
    def stol(s, x, y, r=0, m='ekm', sm='linne'):
        d = Vector((math.sin(r), math.cos(r))); q = Vector((d.y, -d.x))
        s.box(x-.21, x+.21, y-.21, y+.21, .43, .475, sm, .015, -r)
        for a, c in ((-1, -1), (-1, 1), (1, -1), (1, 1)):
            t = Vector((x, y))+q*.18*a+d*.18*c; s.cyl(t.x, t.y, 0, .82 if c > 0 else .43, .014, m, seg=10)
        t = Vector((x, y))+d*.19; s.box(t.x-.2, t.x+.2, t.y-.012, t.y+.012, .64, .82, m, .008, -r)
    def bocker(s, x0, x1, y, z):
        x = x0
        while x < x1-.05:
            w = R.uniform(.018, .045); s.box(x, x+w, y, y+.17, z, z+R.uniform(.17, .27), R.choice(['linne', 'rost', 'bla', 'gron', 'papper', 'ull', 'svart', 'kartong'])); x += w+.002
            if R.random() < .06: x += R.uniform(.05, .2)
    def hylla(s, x0, x1, y, h=2.1, n=5, m='ekm', fyll=True):
        s.box(x0, x0+.025, y, y+.3, 0, h, m); s.box(x1-.025, x1, y, y+.3, 0, h, m)
        for k in range(n+1):
            z = .06+k*(h-.09)/n; s.box(x0, x1, y, y+.3, z, z+.025, m)
            if k < n and fyll: s.bocker(x0+.04, x1-.04, y+.08, z+.026)
    def tavla(s, x, z, w, h, m='rost', y=5.39): s.box(x, x+w, y, y+.03, z, z+h, 'svart'); s.box(x+.02, x+w-.02, y-.004, y, z+.02, z+h-.02, 'papper'); s.box(x+.09, x+w-.09, y-.007, y-.003, z+.09, z+h*.55, m); s.klot(x+w*.62, y-.002, z+h*.68, w*.12, 'massing', 1)
    def vaxt(s, x, y, h=1.0, kr='betong'):
        s.cyl(x, y, 0, .32, .13, kr, .18, 40); s.cyl(x, y, .3, .325, .165, 'jord', seg=32); q = random.Random(int(x*100+y*10)); bm = bmesh.new()
        for k in range(7):
            v = k*math.tau/7+q.uniform(-.3, .3); lut = q.uniform(.12, .4); topp = h*q.uniform(.6, 1.05); P0 = Vector((x, y, .32)); ut = Vector((math.cos(v), math.sin(v), 0))
            pk = [P0+ut*(.05+lut*(t/8)**1.7)+Vector((0, 0, topp*t/8)) for t in range(9)]
            for c, d in zip(pk, pk[1:]): s.ror(c, d, .007, 'blad', 6)
            for j in range(3, 9):
                for sida in ((-1, 1) if j < 8 else (0,)):
                    L = q.uniform(.17, .27); w = L*.3; va = v+sida*q.uniform(.7, 1.3)+q.uniform(-.2, .2); fram = Vector((math.cos(va), math.sin(va), 0)); tv = Vector((-fram.y, fram.x, 0)); lyft = q.uniform(.35, .9); rad = []
                    for i in range(7):
                        t = i/6; br = w*math.sin(math.pi*min(1, t*.93+.05))**.8; m = pk[j]+fram*L*t+Vector((0, 0, L*(lyft*t-1.15*t*t))); rad.append([bm.verts.new(m+tv*br*u+Vector((0, 0, abs(u)*br*.35))) for u in (-1, -.5, 0, .5, 1)])
                    for A, B in zip(rad, rad[1:]):
                        for i in range(4): bm.faces.new((A[i], A[i+1], B[i+1], B[i])).smooth = True
        me = D.meshes.new('vaxt'); bm.to_mesh(me); bm.free(); me.materials.append(M['blad']); o = D.objects.new('vaxt', me); S.collection.objects.link(o); o.parent = s.p
    def dorr(s, x): s.box(x-.07, x+.92, 5.39, 5.43, 0, 2.12, 'vit', .006); s.box(x, x+.85, 5.37, 5.395, .01, 2.04, 'vit', .006); [s.box(x+.12, x+.73, 5.36, 5.372, z0, z1, 'vit', .01) for z0, z1 in ((.2, .85), (1.05, 1.88))]; s.ror((x+.07, 5.33, 1.0), (x+.2, 5.33, 1.0), .01, 'massing'); s.cyl(0, 0, 0, .05, .022, 'massing', rot=Matrix.Translation((x+.07, 5.35, 1.0)) @ Matrix.Rotation(math.pi/2, 4, 'X'))
    def kok(s, x0, x1, m='gron'):
        n = max(1, round((x1-x0)/.6)); w = (x1-x0)/n
        for k in range(n):
            a = x0+k*w; s.box(a+.004, a+w-.004, 4.82, 5.4, .1, .86, m, .004); s.box(a+.1, a+w-.1, 4.795, 4.815, .78, .795, 'massing')
            if k not in (1,): s.box(a+.004, a+w-.004, 5.06, 5.4, 1.5, 2.25, m, .004)
        s.box(x0, x1, 4.84, 5.4, 0, .1, 'svart'); s.box(x0-.01, x1+.01, 4.78, 5.41, .86, .9, 'sten', .004); s.box(x0, x1, 5.395, 5.424, .9, 1.5, 'kakel'); s.box(x0+.05, x1-.05, 5.12, 5.16, 1.482, 1.499, 'lampa_svag')
        INNELJUS.append(ljus('AREA', ((x0+x1)/2, 5.15, 1.46), 9, size=x1-x0-.2, sy=.08, parent=s.p))
    def sang(s, x, y, w=1.6, m='linne', t='bla'):
        s.box(x, x+w, y, y+2.05, .05, .32, 'valnot', .02); s.box(x+.02, x+w-.02, y+.02, y+2.02, .3, .52, 'vit', .06); s.box(x-.03, x+w+.03, y-.03, y+1.4, .46, .6, m, .06); s.box(x-.05, x+w+.05, y-.05, y+.65, .5, .63, t, .05); s.box(x-.1, x+w+.1, y+2.05, y+2.13, 0, 1.15, 'valnot', .02)
        for k in range(2): s.box(x+.08+k*w/2, x-.08+(k+1)*w/2, y+1.5, y+1.95, .52, .7, 'vit', .075)
    def bordslampa(s, x, y, z): s.cyl(x, y, z, z+.02, .07, 'massing'); s.ror((x, y, z), (x, y, z+.3), .008, 'massing'); s.cyl(x, y, z+.26, z+.44, .13, 'lampa_svag', .08, 24); s.pkt(x, y-.2, z+.34, 6)
    def ljusinslapp(s): pass
def gardiner(b, v):  # hänger i stommen strax innanför glaset, bakom fasaden
    pass

# Entréplan
r = Rum(0, 0, 'klinker', 'kakel', 130, 'ror')
for k in range(4):
    x = .5+k*.72; r.box(x, x+.62, 4.72, 5.38, .04, .9, 'vit', .015); r.box(x+.02, x+.6, 4.708, 4.722, .76, .88, 'stal'); q = Matrix.Translation((x+.31, 4.71, .42)) @ Matrix.Rotation(math.pi/2, 4, 'X')
    r.cyl(0, 0, 0, .05, .23, 'stal', rot=q, seg=40); r.cyl(0, 0, 0, .06, .18, 'svart', rot=q, seg=40); r.box(x, x+.62, 4.72, 5.38, 1.02, 1.88, 'vit', .015); q2 = Matrix.Translation((x+.31, 4.71, 1.42)) @ Matrix.Rotation(math.pi/2, 4, 'X'); r.cyl(0, 0, 0, .05, .23, 'stal', rot=q2, seg=40); r.cyl(0, 0, 0, .06, .18, 'svart', rot=q2, seg=40)
r.bord(3.7, 5.2, 4.5, 5.2, .9, 'vit'); [r.box(3.85+k*.45, 4.2+k*.45, 4.65, 5.05, .9, 1.0+.06*k, m, .03) for k, m in enumerate(('linne', 'bla', 'rost'))]; r.box(.6, 2.0, 2.2, 2.7, .3, .55, 'linne', .04); r.bord(.5, 2.1, 2.1, 2.8, .32); r.klar()
r = Rum(0, 1, 'ek', 'vagg_gron', 120); r.matta(.8, 4.5, .9, 4.1); r.bord(1.2, 4.1, 1.9, 3.1, .74, 'valnot')
for k in range(4): r.stol(1.6+k*.7, 3.4, 0); r.stol(1.6+k*.7, 1.6, math.pi)
for k in range(4): r.box(1.5+k*.7, 1.71+k*.7, 2.05+.6*(k % 2), 2.35+.6*(k % 2), .741, .747, 'papper')
r.box(1.7, 3.6, 5.36, 5.41, 1.0, 2.05, 'svart', .01); r.box(1.74, 3.56, 5.345, 5.362, 1.04, 2.01, 'skarm'); r.hylla(4.2, 5.1, 5.08); r.vaxt(.45, 4.9, 1.3); r.klar()
r = Rum(0, 2, 'klinker', 'vagg_rok', 110, 'ror'); [(r.box(.3+k*.55, .82+k*.55, 4.75, 5.38, .03, 1.95, 'ull' if k % 3 else 'gron', .008), [r.box(.4+k*.55, .72+k*.55, 4.735, 4.752, .35+j*.46, .37+j*.46, 'massing') for j in range(4)]) for k in range(6)]; r.hylla(3.8, 5.1, 5.05, 2.2, 5, 'svart'); r.bord(1.2, 2.9, 2.2, 3.0, .74); r.stol(2, 3.4, 0); r.bordslampa(1.5, 2.6, .74); [r.box(2.1, 2.45, 2.4, 2.8, .741+.03*k, .768+.03*k, m) for k, m in enumerate(('bla', 'linne', 'rost', 'linne'))]; r.klar()
r = Rum(0, 3, 'klinker', 'vagg', 100, 'ror')
for k in range(5):
    x = .9+k*.85; m = ('rost', 'svart', 'bla', 'gron', 'massing')[k]
    for y in (3.2, 4.25):
        q = Matrix.Translation((x, y, .35)) @ Matrix.Rotation(math.pi/2, 4, 'Y')
        a0 = None
        for j in range(24): t0, t1 = j*math.tau/24, (j+1)*math.tau/24; r.ror((x, y+.34*math.cos(t0), .35+.34*math.sin(t0)), (x, y+.34*math.cos(t1), .35+.34*math.sin(t1)), .016, 'svart', 6)
        for j in range(8): t0 = j*math.tau/8; r.ror((x, y, .35), (x, y+.33*math.cos(t0), .35+.33*math.sin(t0)), .002, 'stal', 4)
    P = lambda y, z: (x, y, z); r.ror(P(4.25, .35), P(3.95, .85), .015, m); r.ror(P(3.78, .3), P(3.95, .9), .016, m); r.ror(P(3.95, .8), P(3.42, .82), .016, m); r.ror(P(3.78, .3), P(3.42, .75), .018, m); r.ror(P(4.25, .35), P(3.78, .3), .013, m); r.ror(P(3.2, .35), P(3.42, .95), .014, m); r.ror((x-.25, 3.4, 1.0), (x+.25, 3.4, 1.0), .012, 'svart'); r.box(x-.07, x+.07, 3.85, 4.1, .9, .95, 'svart', .02)
r.klar()
# 1 trappa
r = Rum(1, 0, 'ek', 'vagg', 105, lx=2.0); r.kok(.9, 5.1, 'gron'); r.box(.12, .82, 4.72, 5.4, 0, 2.05, 'stal', .01); r.box(.45, .47, 4.68, 4.72, .9, 1.7, 'svart'); r.ror((2.9, 5.2, .9), (2.9, 5.2, 1.2), .014, 'massing'); r.ror((2.9, 5.2, 1.2), (2.9, 4.98, 1.2), .014, 'massing'); r.matta(.8, 3.3, 1.3, 3.9, 'ull'); r.bord(1.1, 2.9, 2.2, 3.1); [r.stol(1.55+k*.9, 3.35, 0) or r.stol(1.55+k*.9, 1.95, math.pi) for k in range(2)]; r.klot(2, 2.65, .79, .1, 'linne', .5); r.box(3.7, 4.15, 3.6, 3.85, .02, .24, 'rost', .02); r.box(3.72, 4.13, 3.7, 3.74, .24, .34, 'svart', .01); r.vaxt(5.0, .9, 1.1); r.klar()
r = Rum(1, 1, 'ek', 'vagg_bla', 75, None); r.matta(1.0, 4.3, 1.4, 4.3); r.soffa(1.4, 4.2, 'linne', 2.4); r.bord(1.9, 3.3, 2.6, 3.2, .36, 'valnot'); r.golvlampa(4.4, 4.6); r.tavla(1.8, 1.35, .7, .9); r.tavla(2.65, 1.35, .7, .9, 'gron'); r.vaxt(.55, 4.7, 1.5); r.box(3.95, 4.6, 1.6, 2.3, .02, .4, 'rost', .07, .5); r.klar()
r = Rum(1, 2, 'ek', 'vagg_ler', 75, None); r.sang(1.8, 3.2, 1.6, 'linne', 'rost'); r.matta(1.0, 4.3, 2.0, 4.2, 'linne'); [(r.box(a, a+.45, 4.85, 5.3, 0, .48, 'valnot', .01), r.bordslampa(a+.22, 5.08, .48)) for a in (1.15, 3.6)]; r.box(4.4, 5.2, 3.2, 5.3, 0, 2.25, 'vit', .008); r.klar()
r = Rum(1, 3, 'ek', 'vagg', 90); r.bord(1.0, 2.7, 4.5, 5.2); r.stol(1.85, 4.3, math.pi); r.box(1.4, 2.2, 5.0, 5.03, .85, 1.3, 'svart', .005); r.box(1.42, 2.18, 4.99, 5.0, .87, 1.28, 'skarm'); r.bordslampa(2.45, 4.95, .74); r.hylla(3.1, 5.2, 5.08, 2.2); r.soffa(3.0, 2.3, 'bla', 1.9); r.matta(1.4, 5, 1.2, 3.6, 'ull'); r.klar()
# 2 trappor
r = Rum(2, 0, 'ek', 'vagg_bla', 60, None); r.sang(1.9, 3.2, 1.8, 'linne', 'gron'); r.matta(1, 4.8, 1.9, 4.4); [(r.box(a, a+.45, 4.85, 5.3, 0, .48, 'ekm', .01), r.bordslampa(a+.22, 5.08, .48)) for a in (1.25, 3.95)]; r.tavla(2.35, 1.5, .9, .65); r.box(.15, .85, 1.4, 2.1, .02, .4, 'linne', .08, -.4); r.klar()
r = Rum(2, 1, 'ek', 'vagg_ocker', 85, None); r.hylla(.3, 2.9, 5.08, 2.4, 6, 'valnot'); r.soffa(3.05, 4.2, 'rost', 1.9); r.golvlampa(2.8, 3.8); r.matta(.8, 4.8, 1.4, 4.0); r.bord(3.3, 4.5, 2.7, 3.3, .36, 'valnot'); r.vaxt(.6, 3.9, 1.2); r.klar()
r = Rum(2, 2, 'ek', 'vagg', 100); r.box(.7, 2.3, 4.7, 5.3, .55, 1.2, 'svart', .012); r.box(.7, 2.3, 4.4, 4.72, .62, .74, 'svart', .01); r.box(.78, 2.22, 4.42, 4.6, .74, .757, 'vit'); r.box(.75, .82, 4.45, 5.2, 0, .6, 'svart'); r.box(2.18, 2.25, 4.45, 5.2, 0, .6, 'svart'); r.box(1.15, 1.85, 3.75, 4.1, .42, .5, 'rost', .02); [r.cyl(a, 3.92, 0, .43, .018, 'svart') for a in (1.22, 1.78)]; r.soffa(2.9, 4.2, 'gron', 2.1); r.matta(1, 4.9, 1.3, 3.9, 'linne'); r.tavla(1.0, 1.45, 1.0, .7, 'bla'); r.golvlampa(2.6, 4.9); r.klar()
r = Rum(2, 3, 'ek', 'vagg', 100, lx=2.9); r.kok(.3, 3.9, 'bla'); r.bord(2.0, 3.8, 2.1, 3.0, .74, 'ekm'); [r.stol(2.45+k*.9, 3.25, 0) or r.stol(2.45+k*.9, 1.85, math.pi) for k in range(2)]; r.vaxt(4.9, 4.8, 1.5); r.klar()
# 3 trappor
r = Rum(3, 0, 'ek', 'vagg', 150, 'ror'); r.box(2.6, 5.5, 5.4, 5.426, .092, 2.64, 'vagg_gron'); r.box(.8, 5.0, 2.2, 5.3, .006, .012, 'papper')
for y in (3.6, 4.6): r.ror((2.2, y, 0), (2.35, 4.1, 1.75), .022, 'stal'); r.ror((2.75, y, 0), (2.6, 4.1, 1.75), .022, 'stal'); [r.ror((2.22+.02*k, y+(4.1-y)*k/7, k*.25), (2.73-.02*k, y+(4.1-y)*k/7, k*.25), .014, 'stal') for k in range(1, 7)]
[r.cyl(3.3+k*.35, 3.6+.2*(k % 2), .01, .24, .12, m) for k, m in enumerate(('stal', 'vit', 'stal'))]; r.cyl(3.3, 3.6, .235, .243, .11, 'gron'); r.ror((3.9, 5.1, .1), (3.7, 5.35, 1.7), .012, 'ekm'); r.box(3.55, 3.85, 5.3, 5.38, 1.68, 1.76, 'gron', .02); r.box(.5, 1.6, 4.3, 4.9, 0, .5, 'kartong', .005); r.klar()
r = Rum(3, 1, 'ek', 'vagg', 130); [r.box(*a, 'kartong', .006, rt) for a, rt in (((.8, 1.5, 4.4, 5.0, 0, .5), .1), ((.85, 1.4, 4.45, 4.95, .5, .9), -.1), ((1.7, 2.3, 4.5, 5.0, 0, .45), 0), ((3.6, 4.3, 4.2, 4.8, 0, .55), .3))]; [r.box(*a, 'papper') for a in ((.8, 1.5, 4.66, 4.74, .5, .503),)]; r.vaxt(2.95, 4.75, 1.3); r.dorr(4.15); r.ror((.35, 3.2, .12), (.35, 5.1, .12), .11, 'matta', 24); r.klar()
r = Rum(3, 2, 'ek', 'vagg_gron', 80, None); r.soffa(1.5, 4.2, 'linne', 2.6); r.matta(.9, 4.6, 1.3, 4.2, 'linne'); r.bord(2.1, 3.5, 2.6, 3.2, .36); r.golvlampa(1.0, 4.7); r.tavla(2.2, 1.35, 1.3, .8, 'rost'); r.vaxt(4.8, 4.7, 1.6); r.klar()
r = Rum(3, 3, 'ek', 'vagg_ler', 70, None); r.sang(1.8, 3.2, 1.6, 'linne', 'bla'); r.matta(1, 4.5, 2, 4.2); r.box(3.6, 4.05, 4.85, 5.3, 0, .48, 'valnot', .01); r.bordslampa(3.82, 5.08, .48); r.hylla(4.3, 5.3, 5.08); r.klar()
# Entréhall: anslagstavla och postfack
b = Bygg('hall', vaning[0]); b.box(-1.42, -.35, -.06, 0, 1.0, 1.95, 'valnot', .01); b.box(-1.37, -.4, -.075, -.055, 1.05, 1.9, 'matta'); [b.box(x, x+.2, -.082, -.076, z, z+.27, m) for x, z, m in ((-1.3, 1.55, 'papper'), (-1.02, 1.5, 'massing'), (-.72, 1.56, 'papper'), (-1.25, 1.14, 'papper'), (-.8, 1.12, 'linne'))]; [b.box(.35+.27*k, .6+.27*k, -.22, 0, .75+.2*j, .93+.2*j, 'massing', .006) for k in range(4) for j in range(6)]; b.klar()

# Gardiner sitter på fasaden så att de följer med den
b = Bygg('gardin', fasad)
for v in range(4):
    for i in range(9):
        if i == 4 or (v == 0): continue
        a, c = bay(i); m = (a+c)/2; hw = 1.0 if i in (1, 2, 6, 7) else .75; k = R.random()
        if v == 3 and i < 4: continue
        for sx in (-1, 1):
            vid = hw*R.uniform(.25, .55); n = 9
            for j in range(n):
                x = m+sx*(hw-.02-vid*j/n); b.box(min(x, x-sx*vid/n), max(x, x-sx*vid/n), -DJ+.04+.03*(j % 2), -DJ+.052+.03*(j % 2), Z0+v*H+.05, Z0+v*H+2.58, 'gardin' if k < .7 else 'gardin2')
b.klar()

# Tak: plåttak med skorstenar, takkupor
b = Bygg('tak', taket); b.box(-W-T-.3, W+T+.3, -DJ-T-.3, DJ+T+.3, -.03, .22, 'plat', .01); bm = b._bm('plat', 0)
E, G, Z = W+T+.25, DJ+T+.25, 2.3; vs = [bm.verts.new(c) for c in ((-E, -G, .22), (E, -G, .22), (E, G, .22), (-E, G, .22), (-E+3.2, -1.3, Z), (E-3.2, -1.3, Z), (E-3.2, 1.3, Z), (-E+3.2, 1.3, Z))]
for f in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)): bm.faces.new([vs[i] for i in f])
for k in range(47):
    x = -E+.3+k*(2*E-.6)/46; t = 1 if abs(x) < E-3.2 else (E-abs(x))/3.2; b.ror((x, -G, .23), (x, -G+(G-1.3)*t, .23+(Z-.22)*t), .018, 'plat', 4)
for x in (-7.5, 6.8): b.box(x, x+1.2, .2, 1.1, 1.2, 3.4, 'tegel'); b.box(x-.06, x+1.26, .14, 1.16, 3.4, 3.5, 'plat')
for x in (-7.0, -2.33, 2.33, 7.0): b.box(x-.85, x+.85, -4.3, -2, .6, 2.15, 'plat', .01); b.box(x-.95, x+.95, -4.45, -1.9, 2.15, 2.25, 'plat', .01); b.box(x-.65, x+.65, -4.33, -4.29, .95, 2.0, fons[4 if x in (-7, 2.33) else 2]); b.box(x-.03, x+.03, -4.36, -4.3, .95, 2, 'brons'); b.box(x-.7, x+.7, -4.35, -4.3, .9, .96, 'brons'); b.box(x-.7, x+.7, -4.35, -4.3, 2, 2.06, 'brons')
b.klar()

# ------------ gård ------------
b = Bygg('mark'); b.box(-90, 90, -90, 90, -.6, -.03, 'jord'); b.box(-90, 90, -24, -17.5, -.1, -.0, 'asfalt'); b.box(-90, 90, -17.5, -17.3, -.1, .1, 'betong', .01); b.box(-90, 90, -17.3, -15, -.1, .09, 'sten'); b.box(-1.7, 1.7, -15, -7.9, -.1, .01, 'sten'); b.box(-W-1.2, W+1.2, -8.0, -5.9, -.1, .012, 'sten')
for x in (-3.6, 3.6): b.box(x-.9, x+.9, -10.2, -9.7, .4, .46, 'ekm', .01); b.box(x-.8, x-.7, -10.15, -9.75, 0, .4, 'svart'); b.box(x+.7, x+.8, -10.15, -9.75, 0, .4, 'svart')
for x in (-15.5, 15.5, -30, 30): b.ror((x, -14.4, 0), (x, -14.4, 4.2), .045, 'svart'); b.cyl(x, -14.4, 4.2, 4.28, .3, 'svart', .1, 32); b.cyl(x, -14.4, 4.14, 4.2, .22, 'lampa', seg=32); UTELJUS.append(ljus('POINT', (x, -14.4, 3.95), 260, size=.15))
for x in (-2.0, 2.0): [(b.box(x-.04, x+.04, y-.04, y+.04, 0, .6, 'svart'), b.box(x-.042, x+.042, y-.042, y+.042, .5, .57, 'lampa'), UTELJUS.append(ljus('POINT', (x*1.06, y, .45), 9, size=.05))) for y in (-9, -11, -13)]
b.klar()
def blad(name, m, s, w=.55):
    bm = bmesh.new(); v = [bm.verts.new(c) for c in ((0, 0, 0), (s*w/2, s*.45, s*.1), (0, s, 0), (-s*w/2, s*.45, s*.1))]; bm.faces.new(v); me = D.meshes.new(name); bm.to_mesh(me); me.materials.append(M[m]); return me
def klunga(name, m, s, n, rad):  # liten kvist med blad: ett nät som instansieras
    bm = bmesh.new()
    for _ in range(n):
        d = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized()*rad*R.random()**.5; mt = Matrix.Translation(d) @ Matrix.Rotation(R.uniform(0, 6.3), 4, 'Z') @ Matrix.Rotation(R.uniform(-1.2, 1.2), 4, 'X'); bm.faces.new([bm.verts.new(mt @ Vector(c)) for c in ((0, 0, 0), (s*.28, s*.45, s*.1), (0, s, 0), (-s*.28, s*.45, s*.1))])
    me = D.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(M[m]); return me
LK = [klunga(f'k{i}', 'lov', .13, 42, .42) for i in range(4)]; HK = [klunga(f'h{i}', 'hack', .07, 90, .24) for i in range(3)]; IK = [klunga(f'i{i}', 'hack', .3, 30, .5) for i in range(3)]
def inst(me, loc, s, parent=None):
    o = D.objects.new('i', me); S.collection.objects.link(o); o.location = loc; o.scale = (s,)*3; o.rotation_euler = (R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6)); o.parent = parent; return o
for p, loc, s in BUSK: inst(IK[R.randrange(3)], loc, s*1.25, p); inst(IK[R.randrange(3)], (loc[0], loc[1], loc[2]+s*.4), s, p)
def trad(x, y, h):
    b = Bygg('trad'); tips = []
    def gren(p, d, l, r, n):
        q = p+d*l
        bmesh.ops.create_cone(b._bm('bark', 0), cap_ends=False, segments=16 if n > 2 else 8, radius1=r*(1.25 if n == 5 else 1), radius2=r*.66, depth=l, matrix=Matrix.Translation((p+q)/2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
        if n > 3: b.klot(q.x, q.y, q.z, r*.66, 'bark')
        if n <= 2: tips.append(q); tips.append(p+d*l*.5)
        if n == 0: return
        for _ in range(3 if n > 1 else 2): gren(q, (d+Vector((R.gauss(0, .5), R.gauss(0, .5), R.uniform(-.05, .4)))).normalized(), l*R.uniform(.62, .82), r*.62, n-1)
    gren(Vector((x, y, 0)), Vector((R.uniform(-.05, .05), R.uniform(-.05, .05), 1)).normalized(), h*.3, h*.018, 5); b.klar()
    for t in tips: [inst(LK[R.randrange(4)], t+Vector((R.gauss(0, .16), R.gauss(0, .16), R.gauss(0, .16))), R.uniform(.7, 1.25)) for _ in range(1)]
for x, y, h in ((-16.5, -11, 9), (17, -11.5, 10), (-20, 3, 12), (21, 4, 12), (-28, -11, 10), (30, -10, 10)): trad(x, y, h)
for sx in (-1, 1):
    for k in range(120): inst(HK[k % 3], (sx*(2.6+R.random()*11), -14.6+R.uniform(-.22, .22), R.uniform(.12, .75)), R.uniform(.85, 1.2))
    for k in range(90): inst(HK[k % 3], (sx*(2.6+R.random()*10), -8.35+R.uniform(-.2, .2), R.uniform(.08, .4)), R.uniform(.7, 1.05))
bm = bmesh.new()
for _ in range(60):
    x, y, a, h, w = R.uniform(-.3, .3), R.uniform(-.3, .3), R.uniform(0, 6.3), R.uniform(.04, .1), .004; dx, dy = math.cos(a)*w, math.sin(a)*w; bm.faces.new([bm.verts.new(c) for c in ((x-dx, y-dy, 0), (x+dx, y+dy, 0), (x+dy*6, y-dx*6, h))])
GR = D.meshes.new('gras'); bm.to_mesh(GR); GR.materials.append(M['gras'])
for _ in range(5200):
    x, y = R.uniform(-26, 26), R.uniform(-14.9, -8.1)
    if abs(x) < 1.95: continue
    o = inst(GR, (x, y, -.03), R.uniform(.8, 1.4)); o.rotation_euler = (0, 0, R.uniform(0, 6))
# Grannhus i bakgrunden
def granne(x, y, rot, w, h, m):
    e = tom('g', None, (x, y, 0)); e.rotation_euler = (0, 0, rot); b = Bygg('gr', e); b.box(-w, w, -5, 5, -.5, h*3+.6, m); b.box(-w-.3, w+.3, -5.3, 5.3, h*3+.6, h*3+.9, 'plat')
    for f in range(h):
        for k in range(int(w*2/2.6)):
            cx = -w+1.3+k*2.6; b.box(cx-.7, cx+.7, -5.04, -4.98, f*3+1.4, f*3+3, fons[R.randrange(5)]); b.box(cx-.03, cx+.03, -5.07, -5, f*3+1.4, f*3+3, 'brons'); b.box(cx-.76, cx+.76, -5.08, -5, f*3+1.34, f*3+1.4, 'brons')
    b.klar()
granne(-40, 14, .25, 15, 4, 'puts'); granne(41, 16, -.3, 16, 5, 'tegel'); granne(-6, 42, 0, 26, 5, 'puts'); granne(-52, -8, 1.2, 12, 4, 'tegel'); granne(58, -6, -1.2, 12, 4, 'puts')

# ------------ himmel, kamera, rendering ------------
w = D.worlds.new('w'); S.world = w
try: w.use_nodes = True
except Exception: pass
wn = w.node_tree.nodes; wl = w.node_tree.links; bg = wn.get('Background')
gr = wn.new('ShaderNodeTexCoord'); sep = wn.new('ShaderNodeSeparateXYZ'); ramp = wn.new('ShaderNodeValToRGB'); wl.new(gr.outputs['Generated'], sep.inputs[0]); wl.new(sep.outputs[2], ramp.inputs[0]); 
cl = wn.new('ShaderNodeTexNoise'); cl.inputs['Scale'].default_value = 1.6; cl.inputs['Detail'].default_value = 9; mp = wn.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 5); wl.new(gr.outputs['Generated'], mp.inputs[0]); wl.new(mp.outputs[0], cl.inputs['Vector'])
cr = wn.new('ShaderNodeMapRange'); cr.inputs['From Min'].default_value = .5; cr.inputs['From Max'].default_value = .75; cr.inputs['To Max'].default_value = .55; wl.new(cl.outputs[0], cr.inputs[0]); mix = wn.new('ShaderNodeMix'); mix.data_type = 'RGBA'; wl.new(cr.outputs[0], mix.inputs[0]); wl.new(ramp.outputs[0], mix.inputs[6]); wl.new(mix.outputs[2], bg.inputs[0])
SOL = ljus('SUN', (0, 0, 30), 0, size=.02); SOL.data.angle = .02
E0 = {id(o): o.data.energy for o in INNELJUS+UTELJUS}
EM = {}
def tid(namn):
    # himmel nere, mitt, uppe, moln, himmelsstyrka, sol(energi,färg,rot), inne, ute, exponering
    P = dict(
     morgon=((1.0, .62, .38), (.62, .62, .72), (.2, .34, .62), (1, .75, .6), .9, (9, (1, .74, .5), (1.2, 0, -.8)), .12, .05, .55),
     dag=((.72, .82, .92), (.34, .55, .85), (.12, .27, .62), (1, 1, 1), 1.0, (9, (1, .94, .85), (.85, 0, -.65)), .08, 0, .45),
     skymning=((1.0, .47, .24), (.3, .29, .46), (.05, .1, .26), (.85, .42, .36), .95, (.0, (1, .5, .3), (1.4, 0, 1)), 1, 1.3, .8),
     natt=((.05, .055, .09), (.018, .026, .055), (.006, .01, .026), (.03, .035, .055), .9, (.05, (.6, .75, 1), (.8, 0, .7)), 1.15, 1.3, 1.15))[namn]
    e = ramp.color_ramp.elements
    while len(e) < 3: e.new(.5)
    for el, p, c in zip(e, (.0, .16, .62), P[:3]): el.position = p; el.color = (*c, 1)
    mix.inputs[7].default_value = (*P[3], 1); bg.inputs[1].default_value = P[4]
    SOL.data.energy, SOL.data.color, SOL.rotation_euler = P[5]
    for o in INNELJUS: o.data.energy = E0[id(o)]*P[6]
    for o in UTELJUS: o.data.energy = E0[id(o)]*P[7]
    S.view_settings.exposure = P[8]
    for m in fons+[M['lampa'], M['lampa_svag']]:
        i = m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; EM.setdefault(m.name, i.default_value); i.default_value = EM[m.name]*(1 if P[7] >= 1 else .06)
cam = D.objects.new('kam', D.cameras.new('kam')); S.collection.objects.link(cam); S.camera = cam; cam.data.sensor_width = 36
def kamera(pos, mal, lens, shift=(0, 0)):
    cam.location = pos; cam.rotation_euler = (Vector(mal)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens; cam.data.shift_x, cam.data.shift_y = shift
def isar(lyft, glid):
    """lyft 0..1: fasad och tak åker upp. glid 0..1: våningarna skiljs åt."""
    fasad.location.z = lyft*26; taket.location.z = Z0+4*H+lyft*28
    for i, v in enumerate(vaning): v.location.z = Z0+i*H+glid*i*.55
    hid = lyft > .985
    for o in list(fasad.children_recursive)+list(taket.children_recursive): o.hide_render = hid
S.render.engine = 'CYCLES'; cy = S.cycles; cy.device = 'CPU'; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transparent_max_bounces = 10; cy.transmission_bounces = 2
cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 4; cy.use_light_tree = True; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .06
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.render.image_settings.file_format = 'PNG'; S.render.use_persistent_data = True
def rendera(fil, w, h, spp):
    S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = w, h, 100; cy.samples = spp; S.render.filepath = fil; bpy.ops.render.render(write_still=True)

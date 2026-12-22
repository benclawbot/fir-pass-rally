"""Offline botanical detail pass on the two V5 atlases. No new runtime textures/draws.
Usage: python tools/refine_foliage.py [directory containing original V5 WebPs]
Without a directory it reads the immutable originals from the local git history.
Only local, existing artwork is sampled; new shoots, pinnules and seeds are procedural.
"""
from pathlib import Path
from io import BytesIO
import hashlib, math as M, random, subprocess, sys
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
BASE='4bfd81bdfa6fd67a8cef3b92ed2dfc88b7866ef2'
def source(name):
    if len(sys.argv)>1: return Image.open(Path(sys.argv[1])/name).convert('RGBA')
    return Image.open(BytesIO(subprocess.check_output(['git','show',f'{BASE}:dist/assets/{name}'],cwd=ROOT))).convert('RGBA')
def rgb(c): return tuple(max(0,min(255,round(x))) for x in c[:3])
def pt(o,a,n): return (o[0]+M.cos(a)*n,o[1]+M.sin(a)*n)
def mix(x,y,t): return tuple(i+(j-i)*t for i,j in zip(x,y))
def brighter(c,f,extra=(0,0,0)): return tuple(t*f+d for t,d in zip(c,extra))
def cubic(a,b,c,d,t):
    u=1-t
    return (u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1])

def chart(tile,deck,index):
    a=np.asarray(tile); h,w=a.shape[:2]
    opacity=a[:,:,3].astype(np.float32)/255.
    if opacity.max()<.3: return tile
    col=a[:,:,:3].astype(np.float32)
    l=col[:,:,0]*.25+col[:,:,1]*.59+col[:,:,2]*.16
    # Work inside actual leaves, not across their alpha boundary: sharpen needle
    # partitions and the existing leaf folds without an outline/halo around a branch.
    def smooth(s):
        return gaussian_filter(l*opacity,s,mode='nearest')/np.maximum(.004,gaussian_filter(opacity,s,mode='nearest'))
    leafscale=2.4 if deck=='boughs' else 1.35
    fine=smooth(leafscale*.6); mid=smooth(leafscale*2.3); mass=smooth(leafscale*7.3)
    micro=np.clip((l-fine)*.38+(fine-mid)*.21+(mid-mass)*.12,-17,20)
    green=np.clip((col[:,:,1]-col[:,:,0]*.77-2)/22,0,1)
    light=np.clip((mid-mass)/28,-1.,1.)*green
    col+=micro[:,:,None]*np.array([.92,1.02,.76])+light[:,:,None]*np.array([3.3,1.7,-1.])
    col=np.clip(col,0,255)
    base=Image.fromarray(np.dstack((col.astype('uint8'),a[:,:,3])))
    B=2
    over=Image.new('RGBA',(w*B,h*B))
    d=ImageDraw.Draw(over); r=random.Random(37297+(997 if deck=='forest' else 0)+331*index)
    def coords(p): return [(round(x*B),round(y*B)) for x,y in p]
    def line(p,c,width): d.line(coords(p),fill=rgb(c),width=max(1,round(width*B)))
    def poly(p,c): d.polygon(coords(p),fill=rgb(c))
    def arc(p,q,side,width,c):
        a=M.atan2(q[1]-p[1],q[0]-p[0]);length=M.dist(q,p)
        k=pt(mix(p,q,.56),a+M.pi/2,side*length)
        points=[cubic(p,mix(p,k,.7),mix(k,q,.4),q,m/8) for m in range(9)]
        line(points,c,width)
        return points
    def leaf(p,angle,L,col,side,kind):
        """One dentate, slightly curled leaflet: two differently lit faces,
        central rib and offset secondaries following its bent long axis."""
        width=L*r.uniform(.22,.32) if kind!='willow' else L*r.uniform(.1,.16)
        n=r.randrange(5,9); curve=r.uniform(-.11,.11)*L; skew=r.uniform(-.14,.14)
        axis=(M.cos(angle),M.sin(angle)); normal=(-axis[1],axis[0])
        def loc(x,y):
            disp=(M.sin(M.pi*x)*curve+y)
            return (p[0]+axis[0]*L*x+normal[0]*disp,p[1]+axis[1]*L*x+normal[1]*disp)
        def rad(x,k): return width*(max(0,M.sin(M.pi*x))**.88)*(1+.3*(.47-x))*(1+skew*k)
        for k in [-1,1]:
            edge=[p]
            for j in range(1,n+1):
                t=j/(n+1); edge.append(loc(t,rad(t,k)*k))
                if L>7:
                    t2=min(.99,t+.44/(n+1));edge.append(loc(t2,k*rad(t2,k)*.84))
            edge.append(loc(1,0))
            midrib=[loc(i/8,0) for i in range(9)]
            poly(edge+midrib[::-1],brighter(col,1.07 if k==side else .9))
            if L>9:
                for j in range(1,5):
                    t=j*.145+r.uniform(-.013,.013)
                    line([loc(t,0),loc(t+.09,k*rad(t+.09,k)*.44),loc(t+.20,k*rad(t+.20,k)*.81)],brighter(col,1.13 if k==side else .99,(5,4,0)),max(.36,L*.012))
        if L>6:
            line([loc(j/8,0) for j in range(8)],brighter(col,1.11,(12,10,2)),max(.4,L*.023))
    def sprig(p,heading,length,leafsize,basec,conifer=False):
        end=pt(p,heading,length); q=pt(mix(p,end,.45),heading+M.pi/2,r.uniform(-.10,.10)*length)
        def branch(t):return cubic(p,mix(p,q,.76),mix(q,end,.42),end,t)
        stemcol=mix(basec,(85,70,48),.6)
        line([branch(j/12) for j in range(13)],stemcol,max(.55,length*(.018 if conifer else .027)))
        if conifer:
            rows=max(9,round(length*.36)); offs=r.uniform(0,.12)
            for j in range(rows,0,-1):
                t=j/(rows+2); origin=branch(t); local=leafsize*(1-.57*t)*r.uniform(.76,1.13)
                for k in [-1,1]:
                    angle=heading+k*r.uniform(.59,1.32)+offs
                    tip=pt(origin,angle,local*r.uniform(.67,1.1))
                    line([origin,pt(mix(origin,tip,.55),angle+k*M.pi*.5,local*.085),tip],brighter(basec,r.uniform(.75,1.29),(4,4,0)),max(.44,local*.087))
            return
        count=r.randrange(4,7)
        for j in range(count):
            t=(j+.35)/count
            k=(-1 if (j%2) else 1); origin=branch(t)
            ang=heading+k*r.uniform(.58,1.39)
            petiole=pt(origin,ang,.145*leafsize)
            line([origin,petiole],brighter(stemcol,1.04),max(.42,leafsize*.042))
            tone=brighter(basec,r.uniform(.86,1.21),(5 if t>.6 else 0,3 if t>.6 else 0,0))
            leaf(petiole,ang,leafsize*r.uniform(.80,1.14)*(1-.23*t),tone,k,'willow' if index in (7,9,23,26) else 'birch')
        leaf(branch(.87),heading,leafsize*.59,brighter(basec,1.10),1,'birch')
    kind= index if deck=='boughs' else index//2
    pine=kind<4 if deck=='boughs' else (kind<5 or kind==14)
    fern=kind in ((12,13) if deck=='boughs' else (15,16))
    grass=kind in ((14,15) if deck=='boughs' else (17,18))
    # Do not draw in the deliberately empty final two billboard cells.
    if not (fern or grass):
        # Attach details to a visible twig/crown, by sampling a real nontransparent
        # anchor in an angular annulus. Limit extents to the current chart.
        ys,xs=np.nonzero(opacity>.80)
        cx,cy=np.mean(xs),np.mean(ys)
        if deck=='forest' and kind<=9:
            cy=np.quantile(ys,.57) # ignore isolated trunk below the crown
        sectors=12 if deck=='boughs' else 15
        for j in range(sectors):
            theta=(j+r.uniform(-.25,.25))*M.tau/sectors
            ex=(xs-cx)*M.cos(theta)+(ys-cy)*M.sin(theta)
            perp=np.abs((xs-cx)*M.sin(theta)-(ys-cy)*M.cos(theta))
            ids=np.where((perp<w*.070)&(ex>0))[0]
            if len(ids)<15:continue
            t=np.quantile(ex[ids],r.uniform(.76,.9))
            ids=ids[np.abs(ex[ids]-t)<max(3,w*.015)]
            if not len(ids):continue
            k=int(r.choice(ids));x,y=xs[k],ys[k]; origin=(float(x),float(y))
            heading=theta+r.uniform(-.67,.67)
            if deck=='boughs':
                L=r.uniform(43,76) if pine else r.uniform(40,67); size=r.uniform(10,18) if pine else r.uniform(15,29)
            else:
                L=r.uniform(12,25) if kind<10 else r.uniform(15,30)
                size=r.uniform(3,7.2) if kind<10 else r.uniform(4.6,10)
            tip=pt(origin,heading,L+size+4)
            if not(6<tip[0]<w-6 and 6<tip[1]<h-6):continue
            x0=max(0,x-6);y0=max(0,y-6)
            sample=col[y0:y+7,x0:x+7];mask=opacity[y0:y+7,x0:x+7]>.65
            tone=np.quantile(sample[mask],.55,axis=0) if mask.any() else col[y,x]
            # Local palette stays continuous between evergreen/birch/amber species.
            tone=brighter(tone,r.uniform(1.03,1.21),(6.,7.,1.))
            sprig(origin,heading,L,size,tone,pine)
    else:
        # Additional understory lives in the empty negative space between existing
        # fronds and blades. Root is at smaller atlas Y; screen-upright is +Y.
        ratio=1 if deck=='boughs' else .49
        midx=(.50 if deck=='boughs' else .515)*w
        center=.43*h; warm=(index==13 if deck=='boughs' else kind==16)
        positions=[-.175,-.066,.143] if grass else [-.16,.13]
        for num,offset in enumerate(positions):
            ox=midx+w*(offset+r.uniform(-.03,.03)); oy=center+h*r.uniform(-.027,.018)
            basep=(ox,oy); size=r.uniform(67,94)*ratio
            lean=r.choice([-1,1])*r.uniform(.40,.75)
            angle=M.pi/2+lean
            tip=pt(basep,angle,size*(1.24 if fern else 1.6))
            stalk=(92,82,42) if warm else rgb((63+r.uniform(0,17),83+r.uniform(0,17),44))
            pts=arc(basep,tip,lean*.28,2.0*ratio,stalk)
            if fern:
                # Alternating subdivided pinnules, a different scale than the old fan.
                for j in range(2,17):
                    t=j/18; at=tuple(np.interp(t,np.linspace(0,1,len(pts)),np.array(pts)[:,k]) for k in [0,1])
                    for k in [-1,1]:
                        a0=angle+k*(1.05-.3*t); ln=size*.27*M.sin(M.pi*(t*.85+.06))**.67 *(1-.45*t)*r.uniform(.83,1.15)
                        s=pt(at,a0,ln); line([at,s],brighter(stalk,1.03),(1.15+.8*(1-t))*ratio)
                        for b in range(1,8):
                            u=b/8; origin=mix(at,s,u)
                            for q in [-1,1]:
                                tip0=pt(origin,a0+q*.83,ln*.23*(1-.55*u))
                                poly([origin,pt(mix(origin,tip0,.36),a0+q*1.8,1.7*ratio),tip0],brighter(stalk,r.uniform(.84,1.22),(4,5,-1)))
            else:
                # Layer bent blades and branching seed panicles; not flat polka-dot flowers.
                for k in [-1,1]:
                    start=pts[1 if k==-1 else 2]
                    ang=angle+k*r.uniform(.58,1.1);bl=pt(start,ang,size*r.uniform(.53,.93))
                    poly([start,pt(mix(start,bl,.56),ang+k*1.58,5.0*ratio),bl,pt(mix(start,bl,.5),ang+k*1.58,1.6*ratio)],brighter(stalk,r.uniform(.83,1.19)))
                head=mix(tip,pts[-3],.3)
                for j in range(9):
                    t=j/9;origin=mix(pts[-3],tip,t);k=1 if j%2 else -1
                    branch=pt(origin,angle+k*r.uniform(.65,1.31),size*r.uniform(.13,.26)*(1-.5*t))
                    line([origin,branch],(106,96,57),1.0*ratio)
                    for q in range(3):
                        st=mix(origin,branch,.48+q*.21);ang=angle+k*(.5+r.uniform(-.16,.27));ln=size*r.uniform(.041,.075)
                        seed=pt(st,ang,ln)
                        poly([st,pt(mix(st,seed,.48),ang+1.57,1.4*ratio),seed,pt(mix(st,seed,.48),ang-1.57,.95*ratio)],brighter((143,132,75),r.uniform(.87,1.19)))
    layers=over.resize((w,h),Image.Resampling.LANCZOS)
    base.alpha_composite(layers)
    # Extend painted RGB under new transparent edges so straight-alpha mipmaps stay clean.
    im=np.array(base); ao=np.asarray(layers)[:,:,3]
    if np.any(ao>20):
        near=distance_transform_edt(ao<35,return_indices=True)
        rr,idx=near; target=(rr<=4.2)&(ao<25)&(im[:,:,3]<40)
        im[:,:,:3][target]=im[idx[0][target],idx[1][target],:3]
    return Image.fromarray(im)

def run(stem,cw,ch,cols,rows):
    src=source(stem+'.webp')
    assert src.size==(cw*cols,ch*rows)
    dst=Image.new('RGBA',src.size)
    for j in range(rows):
        for i in range(cols):
            x,y=i*cw,j*ch
            new=chart(src.crop((x,y,x+cw,y+ch)),stem,j*cols+i)
            dst.paste(new,(x,y))
    out=BytesIO();dst.save(out,'WEBP',quality=87,method=5,exact=True)
    data=out.getvalue()
    p=ROOT/'dist/assets'/(stem+'-'+hashlib.sha256(data).hexdigest()[:16]+'.webp')
    p.write_bytes(data);print(p.name,len(data),flush=True)
if __name__=='__main__':
    run('boughs',768,768,4,4)
    run('forest',384,512,8,5)

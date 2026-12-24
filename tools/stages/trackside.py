"""Reference-led stage furniture, batched with the existing 24 m terrain cells.

Decorative geometry has an independent RNG stream. Previous collision points,
surface zones, road samples, preview path and physics must stay bit identical.
"""
import math
import numpy as np

UP=np.array([0.,0.,1.])
CREAM=[.91,.903,.855]
METAL=[.588,.616,.629]
RED=[.86,.094,.061]
WOOD=[.454,.374,.267]
UNIT=[[0,0],[1,0],[1,1],[0,1]]

def spectators_card(s,t,size,azimuth,number,typ,point,qmake,counts):
    # One upright quad per person. World anchor and dimensions travel through
    # the existing terrain layout. Shadow and reflection passes use the same tag.
    winter=typ in ('swe','wal','alp')
    atlas_number=number%8
    u0=(atlas_number+.012)/8;u1=(atlas_number+.988)/8
    if azimuth<0:u0,u1=u1,u0
    v0=(int(winter)+.012)*.5;v1=(int(winter)+.987)*.5
    uv=[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]
    h=size*1.905
    w=h*.225
    p=point(s,t,-.037*h)
    tint=.865+.106*math.sin(s*1.432+t*1.93)
    c=np.array([1.+.115*math.sin(s*5),1+.081*math.cos(s*5),1+.139*math.sin(s*3)])*tint
    mat=qmake(np.asarray([p,p,p,p]),c,30,uv)
    mat[0,:,3:6]=[[-w,0,0],[w,0,0],[w,h,0],[-w,h,0]]
    counts['spectators']+=1
    return mat

def decorate(spec,center,point,quad,box,turbine,flag,buckets,cid,qmake,counts):
    k=spec['typ'];end=spec['length']
    rng=np.random.default_rng(72117+spec['seed'])
    def frame(s):
        h=center(s)[3]
        return np.array([np.cos(h),-np.sin(h),0]),np.array([np.sin(h),np.cos(h),0])
    def side(s,d):
        return math.copysign(center(s)[5]+abs(d),d)
    def pole(s,t,z,h,r=.048,c=METAL):
        box(s,t,r,r,h,c,z)
    def plate(s,t,w,h,z,color,tag,flip=False,angle=0):
        axis,fwd=frame(s)
        x=(axis*math.cos(angle)+fwd*math.sin(angle))*w*.5
        a=point(s,t,z)
        q=h*UP
        quad(s,[a-x,a+x,a+x+q,a-x+q],color,tag,UNIT if not flip else UNIT[1::-1]+UNIT[3:1:-1])
    def chevrons(s,signset):
        # Author a +U-pointing face relative to the route actually on the
        # ground, never a hand-entered left/right flag or the side of the road.
        a,m,b=(center(u) for u in (s-16,s,s+16))
        right=(m[1]-a[1])*(b[0]-m[0])>(m[0]-a[0])*(b[1]-m[1])
        pole(s,signset-.68,-.12,.95,.062)
        pole(s,signset+.68,-.12,.95,.062)
        plate(s,signset,2.07,.61,.574,RED,34,not right,.20 if right else -.20)
        counts['chevrons']+=1
    def delineator(s,t):
        pole(s,t,-.085,1.048,.122,[.859,.851,.796])
        plate(s,t,.127,.235,.627,[.064,.077,.083],40)
        plate(s-.076,t,.08,.212,.645,[.055,.058,.056],40)
        plate(s-.083,t,.061,.125,.702,[.93,.905,.753] if t>0 else [.877,.252,.132],37)
    def ribbon(s0,s1,dist,h,width,tag,color,step=2.8):
        stations=np.linspace(s0,s1,max(2,math.ceil((s1-s0)/step)+1))
        for s,next_s in zip(stations,stations[1:]):
            a=point(s,side(s,dist),h)
            b=point(next_s,side(next_s,dist),h)
            uv=[[s,0],[next_s,0],[next_s,width],[s,width]]
            quad(s,[a,b,b+UP*width,a+UP*width],color,tag,uv)
    def barrier(s0,s1,dist):
        # Galvanised double-wave steel, posts, bolt line and glowing reflectors.
        stations=np.linspace(s0,s1,math.ceil((s1-s0)/3.32)+1)
        scale=math.copysign(1.,dist)
        for i,s in enumerate(stations):
            t=side(s,dist)
            pole(s,t+scale*.064,-.147,.863,.11,[.357,.361,.356])
            if i%4==0:
                plate(s,t,.176,.102,.73,[.954,.823,.516] if t>0 else [.894,.182,.136],37,angle=.8*scale)
            if i==0:continue
            first=stations[i-1]
            a,b=point(first,side(first,dist)),point(s,t)
            ex,ex2=frame(first)[0],frame(s)[0]
            profile=[(0,.361),(-.071,.432),(-.024,.516),(-.071,.596),(0,.68),(.044,.694)]
            for j,((x,z),(u,v)) in enumerate(zip(profile,profile[1:])):
                color=np.array(METAL)*[.64,1.13,.72,1.07,.87][j]
                quad(s,[a+UP*z+ex*x*scale,b+UP*z+ex2*x*scale,b+UP*v+ex2*u*scale,a+UP*v+ex*u*scale],
                     color,31,[[first,z],[s,z],[s,v],[first,v]])
        counts['guardrail metres']+=round(s1-s0)
    def wall(s0,s1,dist,height):
        stations=np.linspace(s0,s1,math.ceil((s1-s0)/1.38)+1)
        sign=math.copysign(1.,dist)
        prev=None
        color=[.536,.503,.425] if k=='sar' else [.384,.36,.33]
        for s in stations:
            a=point(s,side(s,dist),-.181)
            x=frame(s)[0]*sign
            z=height+.15+.08*math.sin(.914*s)+.027*rng.normal()
            cur=[a,a+UP*z+x*.096,a+UP*z+x*.465,a+.6*x]
            if prev:
                for i in range(3):
                    d=[0,z,z+.366,2*z+.366]
                    quad(s,[prev[i],cur[i],cur[i+1],prev[i+1]],color,36,
                         [[old,d[i]],[s,d[i]],[s,d[i+1]],[old,d[i+1]]])
            else:quad(s,cur,color,36,UNIT)
            prev=cur;old=s
        quad(s,cur,color,36,UNIT)
        counts['dry wall metres']+=s1-s0
    def rails(s0,s1,dist):
        for h in (.39,.84):ribbon(s0,s1,dist,h,.116,27,WOOD)
        for s in np.arange(s0,s1+.1,3.21):
            pole(s,side(s,dist),-.17,1.245,.126,WOOD)
    def crowd(s0,s1,sign,offset,lines=3):
        for row in range(lines):
            s=s0+float(rng.uniform(.05,1.2))
            while s<s1:
                t=sign*(offset+.84*row+rng.uniform(-.19,.19))
                if rng.random()>.12:
                    add=spectators_card(s,t,rng.uniform(.87,1.072),rng.normal(),int(rng.integers(7)),k,point,qmake,counts)
                    buckets[int(cid(s))].append(add)
                s+=rng.uniform(.71,1.16)
    def mesh_tape(s0,s1,d,c):
        for s in np.arange(s0,s1,3.):
            pole(s,side(s,d),-.07,1.27,.054,WOOD)
        ribbon(s0,s1,d,.077,1.026,33,c)
        ribbon(s0,s1,d,1.076,.043,20,c)
    def bale(s,t,r):
        p=point(s,t,-.065)
        N=12
        color=np.array([.813,.822,.778])*(.936+.094*rng.random())
        circle=np.asarray([[math.cos(a),math.sin(a),0] for a in np.arange(N+1)*(2*math.pi/N)])
        prev=None
        for h,mul in [(0,.93),(.107,1.),(.35,1.035),(.59,.996),(.97,1.),(1.068,.907),(1.115,.64),(1.122,0)]:
            cur=p+r*mul*circle+UP*h
            if prev is not None:
                for j in range(N):
                    quad(s,[prev[j],prev[j+1],cur[j+1],cur[j]],color,41,
                         [[j/N,old],[ (j+1)/N,old],[(j+1)/N,h],[j/N,h]])
            prev=cur;old=h
        counts['wrapped bales']+=1
    def lookout(s,t):
        # The forestry lookout on the left bank of Micky's Jump has rendered
        # walls, a stone foot, narrow shutters, four roof slopes and a chimney.
        x,y=frame(s)
        origin=point(s,t)
        r=2.06
        def p(i,j,z):return origin+x*i+y*j+UP*z
        def ring(a,z):return [p(i*a,j*a,z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]]
        for h,z,a,b,tag,col in [(-1.55,.47,r+.071,r+.071,36,[.532,.456,.347]),(.47,5.78,r,r,44,[.731,.593,.415]),
                                 (5.76,5.975,2.369,2.368,26,[.311,.223,.158]),(5.975,7.158,2.368,0,24,[.496,.235,.163])]:
            bottom=ring(a,h);top=ring(b,z)
            for i in range(4):
                quad(s,[bottom[i],bottom[i+1],top[i+1],top[i]],col,tag,[[0,0],[a*2,0],[a*2,z-h],[0,z-h]])
        for axis,normal in [(x,-y),(y,x),(x,y),(y,-x)]:
            def window(mid,w,h,z,color,tag,lev):
                center=origin+normal*(r+lev)+axis*mid+UP*z
                a=axis*w*.5
                quad(s,[center-a,center+a,center+a+UP*h,center-a+UP*h],color,tag,[[0,0],[w,0],[w,h],[0,h]])
            for u in (-.88,.88):
                window(u,1.023,1.36,3.33,[.91,.816,.66],26,.025)
                window(u,.84,1.209,3.406,[.145,.219,.227],25,.048)
                window(u,.061,1.216,3.407,[.305,.339,.266],26,.06)
                window(u,.937,.104,3.301,[.599,.471,.342],26,.067)
            window(.41,.87,1.997,.412,[.259,.312,.233],27,.038)
        box(s+.52,t-.94,.408,.356,1.35,[.586,.398,.292],6.103)
        pole(s,t,6.91,1.46,.035)
        counts['fire lookout']+=1
    if k=='fin':
        for a,b in [(117,196),(496,534),(1015,1083),(1173,1210),(1650,1747)]:
            for s in range(a,b,25):
                for sign in [-1,1]:delineator(s,side(s,sign*.57))
        for s,t in [(1199,-6.12),(1200.32,-5.91),(1201.66,-5.59),(1202.93,-5.45),(1207,5.74),(1208.31,5.73),(1209.62,5.84)]:
            bale(s,t,.614)
        chevrons(1207,-5.921)
        rails(529,575,4.59)
        rails(1166,1196,-4.11)
        crowd(548,568,-1,8.194,2)
    if k=='por':
        barrier(740,808,-.719)
        for s,t in [(761,-4.36),(804,4.1)]:
            pole(s,t,-.15,2.077,.061);plate(s-.078,t,.751,.751,1.73,RED,39)
        chevrons(785,-5.147)
        for s,t,h in [(789,37,23.2),(1774,21.76,15.04),(1791,-38,20.2),(1818,31,23.8)]:
            turbine(s,t,h)
        for sign,offset,a,b in [(-1,7.32,1690,1814),(1,7.62,1710,1816)]:
            mesh_tape(a,b,sign*3.57,[.056,.361,.351])
            crowd(a,b,sign,offset,5 if sign<0 else 4)
            for m in range(15,41,5):
                s=1763+m;t=sign*(center(s)[5]+.70)
                pole(s,t,-.087,.56,.066,WOOD)
                plate(s-.11,t,.628,.484,.202,[m,.0,.0],35,angle=sign*.21)
                counts['jump boards']+=1
        for s in (1746,1774,1793):
            flag(s,9.7,None)
    if k=='sar':
        lookout(824.8,-7.68)
        wall(801,879,1.24,.703)
        wall(1481,1523,-1.59,1.782)
        rails(167,219,-3.27)
        rails(184,241,3.37)
        rails(735,799,-2.89)
        crowd(832,858,-1,6.89,2)
        ribbon(835,863,-3.77,.901,.072,32,RED)
        for s in [815,825,834,1483,1501,1511]:
            delineator(s,side(s,-.513))
        chevrons(1507,4.871)
    if k=='alp':
        for start,stop in [(20,163),(218,331),(438,565),(623,811),(897,1085),(1154,1308),(1372,1597),(1706,1904)]:
            barrier(start,stop,-.742)
        for start,stop in [(224,271),(432,483),(689,731),(911,986),(1289,1321),(1493,1535),(1742,1801)]:
            wall(start,stop,1.068,1.46)
        for s in (272,487,714,929,1537,1782):
            for i in range(3):
                delineator(s+8*i,side(s+8*i,-1.012))
        for s in (298,727,1543):
            crowd(s,s+15,1,6.473,3)
            mesh_tape(s,s+16,2.691,RED)
            p=point(s+5,6.73,2.016)
            pole(s+5,6.73,1.58,.54,.084,[.518,.147,.067])
            plate(s+5,6.73,.185,.241,2.052,[1.0,.319,.073],38)
            counts['flares']+=1
        for s in (312,530,742,1005,1470,1820):
            for l in (-1,1):
                plate(s+2.72,13+l*.19,.373,.249,4.105,[1.0,.775,.438],38)
    if k=='swe':
        crowd(967,1033,-1,7.26,4)
        crowd(985,1015,1,6.299,2)
        mesh_tape(965,1034,-3.61,[.888,.232,.067])
        for s in (977,1009,1022):
            flag(s,-8.8,None)
        for s in range(955,1023,12):delineator(s,side(s,1.64))
    if k=='ger':
        for s,_,delta in spec['turns']:
            if s<260:continue
            sign=-1 if delta>0 else 1
            chevrons(s-1,side(s,sign*1.837))
            for j in range(4):
                a=s-20-j*2.051
                t=side(a,sign*.985)
                box(a,t,.542,1.993,.68,CREAM,-.071)
                pole(a,t,.594,.409,.084,RED)
            ribbon(s-15,s+14,sign*3.71,.789,.081,32,RED)
        for s in range(28,end,77):
            delineator(s,side(s,-.61))
    if k=='wal':
        # Narrow timber footbridge alongside the concrete ford. The deck
        # stays level even where the banks fall towards the stream.
        height=max(point(s,-4.91)[2] for s in (829,849))+.355
        def bridge(s,d,z):
            p=point(s,d)
            p[2]=height+z
            return p
        for d in (-5.612,-4.326):
            for s in np.arange(829,850,2.):
                z=point(s,d)[2]
                pole(s,d,-.28,height-z+1.232,.116,WOOD)
                if s==849:continue
                for h,width in [(-.218,.235),(.35,.074),(.876,.115)]:
                    a=bridge(s,d,h);b=bridge(s+2,d,h);u=UP*width
                    quad(s,[a,b,b+u,a+u],WOOD,27,[[0,0],[2,0],[2,width],[0,width]])
        for s in np.arange(829.,849.,.271):
            quad(s,[bridge(s,-5.75,0),bridge(s,-4.189,0),bridge(s+.259,-4.189,0),bridge(s+.259,-5.75,0)],WOOD,27,UNIT)
        for s in (829,835,842,848):
            for sign in (-1,1):
                d=side(s,sign*.372)
                for j in range(6):pole(s,d,j*.27,.27,.079,RED if j%2 else CREAM)
        for d in (1.516,-1.733):
            ribbon(831,847,d,.026,.044,37,[.623,.678,.692])
        mesh_tape(796,866,5.028,[.897,.288,.128])
        crowd(811,858,1,9.352,2)
        rails(590,641,3.05)
        counts['footbridge']=1

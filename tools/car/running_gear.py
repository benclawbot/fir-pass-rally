from studio import *
def running_gear():
    for k,(p,swivel,spin) in wheels.items():
        assembly("08   /   "+spin.name)
        s=-1 if p.x<0 else 1
        bind(k)
        def tyre(name,profile,mat,n=44,end=False):
            return lathe(name,profile,mat,p,(s,0,0),n,end=end)
        tyre("All-terrain casing",[(-.079,.194),(-.10,.214),(-.113,.253),(-.109,.295),(-.096,.325),(-.072,.334),(.072,.334),
             (.096,.325),(.109,.295),(.114,.253),(.109,.233),(.099,.209),(.082,.197)],rubber,56)
        for z,r in [(.114,.256),(.111,.285),(.108,.303),(.107,.224)]:
            tyre("Shoulder bead",[(z-.004,r-.002),(z+.001,r-.001),(z+.001,r+.002),(z-.004,r+.003)],tread)
        # Continuous blocks batched as a single mesh per wheel.
        vertices=[];faces=[]
        for i in range(38):
            for j in (-1,1):
                a=(i+.4*(j==1))*pi/19
                base=len(vertices)
                for r in (.313,.34):
                    for dx,offset in [(0,0),(1,.047),(1,.166),(0,.085)]:
                        x=j*(dx*.103+.004)
                        vertices.append((x,(r-dx*.004)*cos(a+offset),(r-dx*.004)*sin(a+offset)))
                for f in [(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]:
                    faces.append(tuple(base+x for x in (f if j>0 else f[::-1])))
        mesh('Directional lugs',vertices,faces,tread,origin=p)
        tyre('Ventilated disc',[(-.032,.157),(.023,.157),(.027,.151)],rim,36,True)
        tyre('Barrel',[(-.078,.19),(-.061,.21),(.089,.21),(.106,.216),(.11,.214),(.11,.198),(.094,.188),(-.079,.187)],white)
        tyre('Bead rim',[(.105,.205),(.113,.209),(.111,.217),(.103,.219)],chrome)
        for i in range(12):
            a=i*pi/6
            def sample(d,r,ax):
                return p+Vector((s*ax,r*cos(a)-d*sin(a),r*sin(a)+d*cos(a)))
            panel('Forged spoke',[sample(d,r,ax) for d,r,ax in [(-.022,.052,.065),(.022,.052,.065),(.014,.195,.08),(-.014,.195,.08)]],
                (s*.021,0,0),white,.004,1)
        tyre('Hub',[(.042,.07),(.083,.08),(.097,.074),(.101,.063)],white,30,True)
        tyre('Centre lock',[(.098,.038),(.107,.039),(.118,.031)],metal,16,True)
        for i in range(5):
            a=i*pi*.4
            q=p+Vector((.098*s,.053*cos(a),.053*sin(a)))
            beam('Stud',q,q+Vector((s*.017,0,0)),.009,black,6)
        for i in (-1,1):
            for j in range(3):
                a=i*pi/2+.08+j*.08
                q=p+Vector((s*.115,.276*cos(a),.276*sin(a)))
                box('Chalk mark',q,(.002,.012,.026),gold,rotation=(a+pi/2,0,0))
        bind(0)
        # Calipers stay fixed while the rims rotate.
        box('Caliper',p+Vector((s*.031,-.129,.009)),(.047,.067,.137),ruby,.012,segments=2)
        beam('Damper top',p+Vector((-s*.173,0,0)),p+Vector((-s*.231,0,.405)),.048,black)

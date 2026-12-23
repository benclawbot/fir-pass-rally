"""Coachwork, competition equipment, optical assemblies and livery."""
from studio import *

def waist(y):
    return lerp(y,[(-2.16,.945),(-1.87,.977),(-1.38,.962),(-.64,.923),(.1,.907),(.83,.891),(1.19,.881),(1.59,.853),(1.95,.80),(2.115,.741),(2.165,.706)])
def width(y):
    return lerp(y,[(-2.15,.761),(-2.12,.814),(-2.06,.852),(-1.86,.886),(-1.48,.90),(-1.17,.90),(-.72,.865),(-.59,.858),(.53,.858),(.79,.865),(1.155,.902),(1.45,.902),(1.71,.899),(1.955,.872),(2.04,.851),(2.14,.78),(2.165,.723)])
def profile(y,z):
    top=waist(y)
    return width(y)+lerp(z,[(.16,-.043),(.23,-.018),(.31,-.005),(.45,.007),(.49,.01),(.53,.014),(.60,.018),(.705,.013),(top-.066,.002),(top-.026,-.018),(top-.009,-.043),(top,-.093)])
def arch(y):
    dy=abs(abs(y)-1.275)
    return max(.181,.335+sqrt(max(0,.405**2-dy**2)) if dy<=.405 else .335-4.6*(dy-.405))
def sidept(s,y,z,offset=.0):
    return (s*(profile(y,z)+offset),y,z)
def make_shell():
    assembly("02   /   Stamped steel and wheel arches")
    ys=sorted(set([round(y,5) for y in seq(-2.15,2.165,66)]+[round(j*v,5) for j in (-1,1) for v in
           [1.275+.405*cos(a) for a in seq(0,pi,28)]+[.831,.867,1.682,1.72,1.79,2.06,2.12,2.14]]+[2.15]))
    for side in (-1,1):
        rows=[]
        for y in ys:
            t=waist(y)
            rows.append([sidept(side,y,max(arch(y),z)) for z in [.181,.225,.313,.43,.5,.572,.64,t-.153,t-.065,t-.026,t-.009,t]])
        patch('Flared quarters · shell',rows,paint,side>0)
        patch('Pinch weld',[[sidept(side,y,arch(y)),(side*.625,y,arch(y)+.016)] for y in ys],gap,side<0)
        for axle in (-1.275,1.275):
            points=[(axle-.438,.175),(axle-.413,.269)]+[(axle-.405*cos(a),.335+.405*sin(a)) for a in seq(0,pi,36)]+[(axle+.413,.269),(axle+.438,.175)]
            rows=[]
            for y,z in points:
                d=Vector((0,y-axle,max(z-.335,0))).normalized()
                rows.append([Vector(sidept(side,y,z,r))+d*t for t,r in [(-.008,-.036),(0,.005),(.012,.014),(.023,.011),(.047,.001)]])
            patch('Rolled arch lip',rows,paint,side<0)
            patch('Inner arch',[[Vector((side*x,y,z))+Vector((0,0,.025)) for x in (.60,.86)] for y,z in points],rubber)
            panel('Flexible mud flap',[(side*.661,axle-.414,.33),(side*.912,axle-.414,.33),(side*.914,axle-.48,.078),(side*.68,axle-.48,.078)],(0,.014,0),black,.006,2)
            box('Flap stay',(side*.793,axle-.434,.275),(.20,.015,.019),metal,.003,segments=1)
        panel('Rock slider',[(side*.788,-.86,.155),(side*.788,.863,.155),(side*.788,.828,.255),(side*.788,-.823,.254)],(side*.112,0,.0),paint,.021)
        box('Carbon skirt',(side*.815,0,.155),(.19,1.84,.039),carbon,.012,segments=2)
        for path in ([(-1.204,.917),(-1.121,.802),(-.943,.651),(-.826,.5),(-.757,.30),(-.75,.223)],
                     [(-.234,.908),(-.207,.791),(-.185,.506),(-.156,.219)],
                     [(.797,.858),(.795,.742),(.817,.577),(.812,.355),(.804,.219)],
                     [(-.77,.225),(.81,.225)]):
            pts=[]
            for (a,b),(c,d) in zip(path,path[1:]):
                pts.extend(sidept(side,a+(c-a)*u,b+(d-b)*u,.003) for u in seq(0,1,8)[:-1])
            pts.append(sidept(side,*path[-1],.003))
            pipe('Door shut line',pts,.0047,gap)
        for y in (-.808,-.04):
            x=profile(y,.743)
            box('Door grip · recess',(side*(x+.001),y,.754),(.032,.162,.051),ruby,.014)
            box('Door grip · latch',(side*(x+.021),y,.761),(.035,.14,.036),black,.012)
        for a,b in [(-2.08,-1.70),(-.83,.84),(1.70,2.056)]:
            patch('Side clash rail',[[sidept(side,y,z,.009) for z in (.401,.407,.441,.447)] for y in seq(a,b,16)],ruby,side>0)
        # Petrol filler with a recessed rubber edge.
        if side<0:
            pipe('Quick fill', [sidept(side,-1.62+.086*cos(a),.755+.066*sin(a),.003) for a in seq(0,2*pi,30)],.004,black)
    box('Floorpan',(0,0,.31),(1.312,4.2,.241),gap,.08)
    box('Firewall',(0,.90,.614),(1.48,.1,.405),black,.05)
    # Curved trunk and bonnet skins. Cabin is hollow between its bulkheads.
    for a,b,name in [(-2.15,-1.53,'Rear deck'),(.96,2.165,'Bonnet')]:
        def deck(x,y):
            return (x*(width(y)-.093),y,waist(y)+.03*(1-x*x))
        patch(name,[[deck(x,y) for x in seq(-1,1,20)] for y in seq(a,b,16)],paint)
        for s in (-1,1):pipe(name+' edge',[deck(s*.975,y) for y in seq(a,b,22)],.0045,gap)
    for s in (-1,1):
        patch('Sill top',[[(s*(width(y)-.093),y,waist(y)),(s*.712,y,waist(y)-.042)] for y in seq(-1.57,.99,28)],paint)
    box('Parcel shelf',(0,-1.337,.862),(1.572,.596,.141),black,.046)
    box('Dash',(0,.709,.784),(1.604,.632,.235),black,.063)
    for s in (-1,1):
        for i in range(5):
            y=1.195+i*.072
            box('Cooling louvre',(s*.297,y,waist(y)+.027),(.273,.047,.02),gap,.009,(-.105,0,0),2)

# Greenhouse defined by a common beltline, roof rail and shallow double curvature.
def window(h,u,s,gap=0):
    y0=-1.607+u*2.632
    y1=-.837+u*1.175
    y=y0+(y1-y0)*h
    z0=waist(y0)-.009
    z1=1.405+.044*sin(u*pi)-.006*u
    x0=.821-.026*(u*2-1)**2
    x1=.612+.042*sin(pi*u)
    x=x0+(x1-x0)*h+.035*sin(pi*h)
    return (s*(x+gap),y,z0*(1-h)+z1*h+.028*sin(h*pi))
def windshield(h,s,front=False):
    x,y,z=window(h,int(front),1)
    return (s*x,y+(.070 if front else -.059)*(1-s*s),z+(.042+.020*sin(h*pi))*(1-s*s))
def make_cabin():
    assembly("03   /   Pillars, seals and competition glazing")
    for front,name in [(False,'Backlight'),(True,'Windscreen')]:
        for a,b,mat in [(0,.066,black),(.066,.916,glass),(.916,.943,black),(.943,1,paint)]:
            patch(name,[[windshield(h,s,front) for s in seq(-1,1,20)] for h in seq(a,b,10 if mat==glass else 2)],mat,front)
        for s in (-1,1):
            patch('Bonded edge',[[windshield(h,s*v,front) for v in (.948,.974,1)] for h in seq(0,1,12)],black)
            pipe('Glass reveal',[windshield(h,s*.971,front) for h in seq(0,1,12)],.009,black)
        pipe('Lower seal',[windshield(.028,s,front) for s in seq(-1,1,26)],.013,black)
        if not front:
            for h in seq(.12,.88,10):
                pipe('Heater element',[windshield(h,s) for s in seq(-.97,.97,12)],.00085,metal,4)
    for s in (-1,1):
        # The B pillar stays upright despite the very raked A and C posts.
        def bounds(h):
            b=(.510-.035*h)
            return [0,.168-.067*h,.185-.064*h,.265-.077*h,.275-.077*h,b-.017-.018*h,b+.015+.02*h,.95-.033*h,.965-.025*h,1]
        for i,mat in enumerate((paint,black,glass,black,glass,black,glass,black,paint)):
            for a,b,material in [(0,.057,paint),(.057,.093,black if mat!=paint else paint),(.093,.857,mat),(.857,.895,black if mat!=paint else paint),(.895,1,paint)]:
                rows=[]
                for h in seq(a,b,10 if b==.857 else 2):
                    u,v=bounds(h)[i:i+2]
                    rows.append([window(h,t,s) for t in seq(u,v,9 if v-u>.20 else 3)])
                patch('Side light' if material==glass else 'Window frame',rows,material,s<0)
        for h in (.044,.889):
            pipe('Side seal',[window(h,u,s,.002) for u in seq(bounds(h)[1],bounds(h)[8],22)],.009,black)
        pipe('A-post',[window(h,1,s) for h in seq(0,1,16)],.023,paint)
        pipe('C-post',[window(h,0,s) for h in seq(0,1,16)],.028,paint)
        pipe('Cantrail',[window(.97,u,s) for u in seq(0,1,25)],.019,paint)
        pipe('B pillar seam',[window(h,bounds(h)[5]+.008,s,.003) for h in seq(.04,.94,10)],.0055,gap)
        # Mirror pedestals, fairings, rear glass and retaining strip.
        beam('Mirror foot',(s*.81,.742,.942),(s*.964,.738,.994),.038,carbon)
        ellipsoid('Mirror fairing',(s*.995,.751,1.033),(.131,.086,.076),paint)
        ellipsoid('Mirror trim',(s*1.0,.708,1.031),(.125,.052,.072),black)
        ellipsoid('Rear view',(s*1.001,.676,1.032),(.107,.035,.056),chrome)
    def roof(u,t):
        x,y,z=window(1,u,1)
        return (t*x,y+(.070*u-.059*(1-u))*(1-t*t),z+.044*(1-t**4)+.024*sin(u*pi)*(1-t*t))
    patch('Crowned roof',[[roof(u,t) for t in seq(-1,1,24)] for u in seq(0,1,20)],paint)
    for s in (-1,1):pipe('Rain rail',[roof(u,.955*s) for u in seq(0,1,23)],.007,black)
    ellipsoid('Fresh air intake',(0,.138,1.479),(.241,.221,.094),paint)
    box('Roof scoop',(0,.296,1.501),(.35,.056,.081),black,.026)
    beam('Aerial grommet',(.095,-.503,1.45),(.095,-.503,1.507),.028,rubber,16,.016)
    beam('Aerial',(.095,-.503,1.50),(.095,-.595,1.796),.006,black,8,.003)
    beam('Short whip',(-.088,-.495,1.45),(-.088,-.535,1.648),.005,black,8,.0025)
    assembly("04   /   FIA-style cage, seats and crew")
    for s in (-1,1):
        beam('Rear brace',(s*.655,-1.395,.813),(s*.523,-.534,1.319),.026,cage)
        beam('Diagonal brace',(s*.63,-1.218,.815),(-s*.534,-.575,1.31),.022,cage)
        beam('Door bar',(s*.741,-.645,.623),(s*.715,.674,.851),.025,cage)
        pipe('Main hoop',[(s*.69,-.55,.278),(s*.634,-.531,1.227),(s*.595,-.52,1.313),(s*.535,-.52,1.335),(0,-.52,1.35)],.029,cage,10)
        pipe('Forward stay',[(s*.61,-.51,1.301),(s*.572,.301,1.306),(s*.719,.904,.821)],.028,cage,10)
        x=s*.386
        box('Recarving · bucket',(x,-.256,.898),(.494,.187,.75),bucket,.082,(-.139,0,0),4)
        box('Head restraint',(x,-.302,1.106),(.417,.171,.285),black,.066)
        for h in (-1,1):
            box('Head wing',(x+h*.189,-.222,1.124),(.106,.246,.174),bucket,.042)
            beam('Harness webbing',(x+h*.085,-.724,.855),(x+h*.084,-.296,1.006),.027,harness,8)
        ellipsoid('Helmet shell',(x,-.055,1.152),(.139,.151,.152),snow,18,10)
        ellipsoid('Helmet band',(x,-.016,1.155),(.142,.132,.072),ruby,16,8)
    beam('Belt anchorage',(-.632,-.723,.85),(.632,-.723,.85),.026,cage)

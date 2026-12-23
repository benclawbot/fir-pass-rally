"""Aerodynamics, body ends and the No. 7 works graphics."""
from bodywork import *

def cap(s,z,front=False,extra=.0):
    # 's' is width in metres. Rounded corners meet the rear quarter.
    x=abs(s)
    y=lerp(z,[(.158,-2.137),(.214,-2.225),(.291,-2.25),(.411,-2.266),(.487,-2.241),
              (.525,-2.187),(.582,-2.185),(.695,-2.169),(.83,-2.16),(.9,-2.155),(.977,-2.151)])
    if front:y=-2.148-.109*max(0,1-abs(.295-z)*3.)
    curve=.013*(x/.84)**2+.074*(max(0,x-.666)/.2)**2
    if z<.518:curve+=.041*(x/.86)**4
    return (s,(-1 if front else 1)*(y+curve-extra),z)
def fascia(name,x1,x2,z1,z2,material,offset=0,front=False):
    rows=[]
    for z in seq(z1,z2,3):
        rows.append([cap(x,z,front,offset) for x in seq(x1,x2,max(4,int(abs(x2-x1)*20)))])
    return patch(name,rows,material,(x1>x2)!=front)
def lamp_shape(s,inner,outer,lo,hi,material,lift):
    rows=[]
    for h in seq(lo,hi,5):
        a=.325+.118*h
        b=.871-.026*h-.049*h**4
        row=[]
        for k in seq(inner,outer,16):
            z=.596+.249*h+.013*k-.043*h*k**5
            x=s*(a+k*(b-a))
            row.append(cap(x,z,False,lift+.0035*sin(k*pi)))
        rows.append(row)
    return patch('Jewel lamp',rows,material,s<0)
def finish_ends():
    assembly("05   /   Bumper, optics and diffuser")
    for front in (False,True):
        # Recessed body end, then the wraparound, multi-radius bumper.
        rows=[]
        for z,x in [(.164,.789),(.18,.838),(.202,.855),(.273,.874),(.288,.881),(.301,.883),
            (.338,.884),(.398,.885),(.446,.884),(.481,.873),(.501,.856),(.518,.849),
            (.536,.847),(.581,.85),(.665,.851),(.704,.825),(.731,.799)] + ([] if front else
            [(.795,.807),(.867,.778),(.919,.767),(.942,.709),(.949,.668)]):
            row=[]
            for t in seq(-1,1,48):
                q=z+max(0,z-(.689 if front else .907))*.59*(1-t*t)
                row.append(cap(x*t,q,front))
            rows.append(row)
        patch('Valance' if front else 'Boot skin',rows,paint,front)
        for s in (-1,1):
            patch('Bumper return',[[row[0 if s<0 else -1],
                sidept(s,2.033 if front else -2.012,row[0][2],.004)] for row in rows],paint,(s<0)!=front)
            pipe('Bumper split',[cap(x,.52,front,.006) for x in seq(0,s*.849,20)]+
                 [sidept(s,y,.518,.007) for y in seq(2.04 if front else -2.04,1.71 if front else -1.71,9)],.0065,gap)
            for z,height,mat in [(.279,.048,black),(.322,.009,carbon),(.181,.022,carbon)]:
                fascia('Bumper moulding',0,s*.871,z,z+height,mat,.009,front)
                patch('Moulding return',[[cap(s*.871,h,front,.009),
                     sidept(s,2.015 if front else -2.018,h,.012),sidept(s,1.73 if front else -1.73,h,.012)]
                     for h in (z,z+height)],mat)
    # Flush lenses with dark gaskets, layered reflectors, flutes and a pair of round brake cells.
    for s in (-1,1):
        for props in [(0,1,0,1,gap,.011),(.01,.99,.024,.979,dark,.014),(.019,.981,.427,.961,lamp,.017),
                      (.048,.527,.491,.739,reverse,.023),(.551,.912,.482,.72,amber,.022)]:
            lamp_shape(s,*props)
        for i in range(19):
            k=.05+.045*i
            lamp_shape(s,k,k+.0065,.487,.728,metal,.026)
        for i,x in enumerate((.527,.722)):
            pos=Vector(cap(s*x,.666+i*.004,False,.029))
            axis=Vector((s*(.05 if not i else .257),-1,.092)).normalized()
            for r,a,b,m in [(.051,0,.002,dark),(.048,.002,.004,stop),(.035,.004,.006,lamp),(.028,.006,.008,stop)]:
                beam('Brake optic',pos+axis*a,pos+axis*b,r,m,28)
        for h in (.089,.124,.165,.205,.245,.282,.321,.364,.402,.443,.788,.836,.883,.922):
            lamp_shape(s,.054,.919,h,h+.007,dark,.039)
        pipe('Deck lid shut line',[cap(s*x,z,False,.009) for x,z in [(.663,.945),(.51,.878),(.438,.85),(.308,.586),(.302,.569),(.268,.553),(0,.548)]],.005,gap)
        pipe('Quarter shut line',[cap(s*.65,.939,False,.009), (s*.731,-2.10,.946),(s*.746,-1.821,.989),(s*.745,-1.594,.96)],.004,gap)
        fascia('Bumper reflex',.654*s,.811*s,.349,.378,lamp,.012)
        # The air dam, clear headlights, small driving lights and brake ducts.
        fascia('Headlamp seal',s*.312,s*.79,.533,.689,black,.015,True)
        fascia('Headlamp',s*.335,s*.717,.546,.68,head,.023,True)
        fascia('Turn lens',s*.718,s*.776,.546,.682,amber,.026,True)
        fascia('Inlet',s*.568,s*.769,.208,.445,gap,.012,True)
        beam('Driving light', (s*.65,2.18,.331),(s*.65,2.257,.331),.093,carbon,24)
        beam('Driving light optic',(s*.65,2.252,.331),(s*.65,2.268,.331),.082,head,24)
    fascia('Radiator',-.305,.305,.534,.71,gap,.014,True)
    fascia('Intercooler',-.493,.493,.24,.445,black,.016,True)
    for h in seq(.25,.433,7):fascia('Cooler core',-.461,.461,h,h+.007,metal,.021,True)
    # Warm yellow rear registration, twin lamp recess and short boot lip.
    angle=-.098
    box('Plate recess',(0,-2.185,.696),(.53,.023,.176),ruby,.011,(angle,0,0))
    box('Plate gasket',(0,-2.197,.696),(.479,.019,.13),gap,.008,(angle,0,0))
    box('Reflective registration',(0,-2.209,.698),(.46,.01,.117),plate,.004,(angle,0,0))
    typeface('Registration','FP  07  WKS',(0,-2.217,.699),.392,.074,gap,tilt=-angle)
    for s in (-1,1):
        beam('Plate screw',(s*.214,-2.209,.70),(s*.214,-2.221,.70),.006,metal,8)
        box('Number plate lamp',(s*.145,-2.18,.791),(.087,.032,.02),black,.006)
    fascia('Trunk lip',-.439,.439,.804,.827,ruby,.018)
    typeface("Works badge","F I R   P A S S",(0,-2.177,.87),.352,.029,chrome,slant=.15)
    # Single big bore, rolled metal lip and black inner barrel.
    box('Sump guard',(0,-1.309,.183),(1.312,1.465,.095),black,.023)
    lathe('Tailpipe',[(-.31,.07),(-.036,.071),(-.007,.077),(.005,.076),(.01,.073),(.008,.068),(-.089,.063)],
          metal,(-.51,-2.291,.202),(0,-1,-.058),40,end=False)
    beam('Bore',(-.51,-2.175,.208),(-.51,-2.235,.205),.067,gap,32)
    for x in (-.337,-.17,.17,.337,.497):
        panel('Venturi fin',[(x,-2.211,.201),(x,-2.191,.147),(x,-1.856,.104),(x,-1.817,.192)],(.017,0,0),carbon,.005,1)
    pipe('Tow strap',[(.596,-2.193,.224),(.596,-2.254,.19),(.615,-2.281,.147),(.666,-2.255,.178),(.653,-2.197,.214)],.012,harness)
    assembly("06   /   Twin plane rear wing")
    for s in (-1,1):
        box('Wing plinth',(s*.682,-1.947,.988),(.126,.389,.057),ruby,.026,(.024,0,0))
        panel('Flying buttress',[(s*.65,y,z) for y,z in [(-1.741,.988),(-2.13,.973),(-2.165,1.073),(-2.145,1.251),(-2.096,1.274),(-1.986,1.268),(-1.908,1.236)]],
              (s*.072,0,0),paint,.018)
        panel('Wing · tip flash',[(s*.723,y,z) for y,z in [(-1.812,1.033),(-2.081,1.033),(-2.033,1.231),(-1.934,1.213)]],(s*.002,0,0),snow)
        for y,z in ((-2.123,1.211),(-2.122,1.152),(-1.989,1.078)):
            beam('Wing fastener',(s*.711,y,z),(s*.731,y,z),.009,chrome,8)
    for name,start,height,depth,mat in [('Foil',-2.077,1.23,.202,paint),('Lower blade',-2.095,1.054,.174,carbon)]:
        profile2d=[(-.58,.006),(-.57,.02),(-.2,.027),(.34,.017),(.47,.009),(.49,-.009),(.446,-.022),(.17,-.03),(-.23,-.017),(-.58,-.007)]
        patch(name,[[(x,start+y*depth,height+z-.014*(1-(x/.68)**2)-.03*y) for y,z in profile2d] for x in seq(-.692,.692,18)],mat,close=True)
    box('High brake light',(0,-2.204,1.058),(.317,.022,.029),stop,.009)
    box('End fence',(0,-2.195,1.242),(1.32,.015,.032),ruby,.006)
def livery():
    assembly("07   /   Fir Pass competition graphics")
    for s in (-1,1):
        face='left' if s<0 else 'right'
        def strip(name,y1,y2,bottom,top,material,d):
            rows=[]
            for y in seq(y1,y2,max(5,int((y2-y1)*20))):
                v0,v1=bottom(y),top(y)
                if v1<arch(y)+.024:continue
                rows.append([sidept(s,y,z,d) for z in seq(max(v0,arch(y)+.018),v1,4)])
            if len(rows)>1:patch(name,rows,material,s>0)
        belt=lambda y:.791-.032*y
        for h,w,m in [(-.043,.091,snow),(-.063,.016,gold),(-.019,.026,ink)]:
            strip('Speedline',-2.035,.99 if m==gold else (1.131 if m==ink else 1.53),lambda y:belt(y)+h,lambda y:belt(y)+h+w,m,.004 if m==snow else .0065)
        for i in range(4):
            y=-1.638+i*.054
            patch('Slash',[[sidept(s,k,belt(k)+h,.010) for k in (y+h*.56,y+.029+h*.56)] for h in (-.043,.046)],ink)
        strip('Sill flash',-.833,.832,lambda y:.242,lambda y:.334+.028*y,snow,.012)
        strip('Door square',.025,.687,lambda y:.332,lambda y:.813,snow,.013)
        strip('Header',.025,.687,lambda y:.736,lambda y:.821,ink,.016)
        typeface('Door number','7',(s*.891,.358,.546),.242,.34,ink,face,.18)
        typeface('Class','FIR PASS  /  RALLY',(s*.886,.356,.779),.541,.043,snow,face,.085)
        typeface('Works lettering','SUMMIT',(s*.895,-.554,.557),.472,.083,snow,face,.205)
        typeface('Rim supplier','APEX',(s*.908,-1.88,.414),.191,.047,snow,face,.164)
        # Door glass identity. Thin tilted white transfers, visible from the flank.
        typeface('Race ID','07',(s*.788,-.683,1.099),.193,.114,gold,face,.12,.317)
    box('Roof sponsor',(0,-.432,1.492),(.93,.218,.015),ink,.006,(.036,0,0))
    typeface('Roof lettering','FIR PASS',(0,-.434,1.505),.804,.147,snow,'roof',.16,.036)
    typeface('Bumper decal','SUMMIT     /     MOTORSPORT',(0,-2.277,.404),.97,.051,snow,slant=.168)
    for s in (-1,1):
        for i in range(4):
            x=s*(.55+.038*i)
            patch('Bumper chevron',[[cap(x+.56*s*h+t,.405+h,False,.016) for t in (0,.021*s)] for h in (-.03,.031)],snow,s<0)
    # Sun strip, following backlight curvature.
    def strippt(h,t):
        x,y,z=windshield(h,t,False)
        return (x,y-.006,z+.004)
    patch('Rear light strip',[[strippt(h,t) for t in seq(-.955,.955,24)] for h in (.811,.863,.933)],ruby)
    typeface('Window transfer','F I R   P A S S    /    W O R K S',(0,-1.018,1.405),.6,.033,snow,tilt=.994)

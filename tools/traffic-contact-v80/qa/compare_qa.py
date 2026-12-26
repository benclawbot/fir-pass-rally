import json,sys,math
from pathlib import Path
a,b=(json.load(open(x)) for x in sys.argv[1:3]);out={'baselineSHA':a['sha'],'candidateSHA':b['sha'],'gates':[],'direct':[],'integrated':[],'laneRecovery':[],'cpu':b['benchmark']}
def gate(name,value,detail=None):out['gates'].append({"name":name,"pass":bool(value),"detail":detail})
def get(rows,id,mode):return next(x for x in rows if x['id']==id and x['mode']==mode)
for case in (x for x in b['direct'] if x['mode']=='off'):
 old=get(a['direct'],case['id'],'off');pre,post=case['before'],case['after'];d=post['player']['trafficImpact'];p=math.hypot(*case['delta']['momentum'])
 out['direct'].append({'id':case['id'],'oldA':old['after']['player']['vel']*3.6,'newA':post['player']['vel']*3.6,'npcBefore':pre['npc']['speed']*3.6,'npcAfter':post['npc']['speed']*3.6,'A_omega':post['player']['slip'],'B_omega':post['npc']['velocity']['angular'],'momentumError':p,'impulse':d['normalImpulse'] if d else None,'impact':post['npc']['impact'],'npcBrake':post['npc']['brake'],'initialOverlap':case['overlap']['before'],'directMidStepOverlap':case['overlap']['after']})
 if d:
  m1=d['massA'];m2=d['massB'];pa=d['preA'];pb=d['preB'];qa=d['postA'];qb=d['postB'];dp=math.hypot(m1*(qa[0]-pa[0])+m2*(qb[0]-pb[0]),m1*(qa[1]-pa[1])+m2*(qb[1]-pb[1]));gate('actual impulse conservation '+case['id'],dp<1e-6,dp)
 if case['id'] in ('matched-speed-contact','separating','overtake-clean'):
  gate('no false impact '+case['id'],abs(post['player']['vel']-pre['player']['vel'])<1e-8 and abs(post['npc']['speed']-pre['npc']['speed'])<1e-8 and post['player']['impactSerial']==0 and not post['npc']['brake'],post['npc'])
for id,predicate in [('rear-end-slower',lambda x:15<x['after']['player']['vel']<30 and x['after']['npc']['speed']>15),('parked-npc',lambda x:x['after']['player']['vel']>2 and x['after']['npc']['speed']>2),('npc-hits-player',lambda x:x['after']['player']['vel']>2 and x['after']['npc']['speed']<15),('sideswipe',lambda x:abs(x['after']['player']['slip'])>.05 and abs(x['after']['npc']['velocity']['angular'])>.05)]:
 x=get(b['direct'],id,'off');gate('expected two-body response '+id,predicate(x),x['after']['player']['vel'])
for mode in ['off','surface','full']:
 for id in ['matched-speed-contact','separating','overtake-clean']:
  x=get(b['direct'],id,mode);gate('zero damage when no closing '+id+' '+mode,x['after']['damage']['total']==0 and not x['after']['damage']['wrecked'])
for x in b['integrated']:
 t=x['trace'];row={'id':x['id'],'mode':x['mode'],'contactFrame':x['first'],'overlapMax':max(y['overlap'] for y in t),'overlapEnd':t[-1]['overlap'],'impacts':len(x['hits']),'wreckAt':x['wreckAt']}
 if x['hits']:
  h=x['hits'][0];row.update({'A_before':h['before']['player']['vel']*3.6,'A_after':h['after']['player']['vel']*3.6,'B_before':h['before']['npc']['speed']*3.6,'B_after':h['after']['npc']['speed']*3.6,'closing':(h['after']['player']['trafficImpact'] or {}).get('closing')})
 out['integrated'].append(row)
 gate('post-step OBB clearance '+x['id']+' '+x['mode'],row['overlapMax']<=.03,row['overlapMax'])
 if x['id'] in ('safe-overtake','equal-speed'):gate('no phantom moving collision '+x['id']+' '+x['mode'],not x['hits'])
 elif x['id'] in ('rear-end-moving','parked-moving','head-on-moving','side-moving','fast-cross'):gate('actual swept contact '+x['id']+' '+x['mode'],bool(x['hits']))
 if x['mode']!='full':gate('no forced reset '+x['id']+' '+x['mode'],not x['end']['player']['done'] and x['end']['player']['recoveries']==0)
for x in b['laneRecovery']:
 t=x['trace'];y=t[-1];exit=next((v['t'] for v in t if not v['impact']),None)
 out['laneRecovery'].append({'id':x['id'],'exit':exit,'endGap':y['laneGap'],'endHeadingErr':y['headingError'],'endSpeed':y['speed'],'initialSpeed':t[0]['speed'],'minSpeed':min(z['speed'] for z in t),'brakingFrames':sum(bool(z['brake']) for z in t)})
 gate('return to actual road lane '+x['id'],exit is not None and y['laneGap']<.25,{'exit':exit,'gap':y['laneGap']})
 if x['id'] in ('matched-speed-contact','separating'):
  gate('geometry-only correction preserves motion '+x['id'],min(z['speed'] for z in t)>x['start']['npc']['speed']-0.3,{'min':min(z['speed'] for z in t),'initial':x['start']['npc']['speed']})
for x in b['recovers']:
 gate('Full damage genuine repair same world '+x['id'],x.get('repairedAt') is not None and 2.9<=x['repairedAt']-x['wreckAt']<8 and x['worldSame'] and x['trafficSame'] and x['end']['damage']['total']==0,{k:v for k,v in x.items() if k!='end'})
for u,v in zip(a['wrc'],b['wrc']):gate('WRC exact '+u['mode'],u==v)
for u,v in zip(a['barrier'],b['barrier']):gate('static barrier exact '+str(u['s']),u==v)
r0=b['rate'][-1]['last']
for r in b['rate'][:-1]:
 p=r['last']['player'];q=r0['player'];d=max(abs(p[k]-q[k]) for k in ('vel','side','slip','x','z'));gate('input frame-rate invariance '+str(r['hz']),d<1e-5,d)
normal=[]
for u,v in zip(a['noContact'],b['noContact']):
 keys=['x','z','y','heading','vel','side','slip','d','lat','hits','impactSerial','recoveries','clock','t','done','dnf']
 nkeys=['x','z','y','heading','s','speed','brake'];normal.append(all(u['r']['player'][k]==v['r']['player'][k] for k in keys) and all(u['r']['npc'][k]==v['r']['npc'][k] for k in nkeys) and all(u[k]==v[k] for k in ('weather','eye','vp','water')))
gate('No contact driving, NPC pose, weather/cameras unchanged',all(normal),{'matched':sum(normal),'total':len(normal)})
for q in b['direct']:
 if q['id']=='severe-head-on' and q['mode']=='full':gate('high energy true Full wreck',q['after']['damage']['total']==1 and q['after']['damage']['wrecked'])
out['passed']=sum(x['pass'] for x in out['gates']);out['total']=len(out['gates']);out['failures']=[x for x in out['gates'] if not x['pass']]
print(json.dumps(out,indent=2))

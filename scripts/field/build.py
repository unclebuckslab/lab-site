# Builds public/field/*.bin and the two summary files the site quotes. Run by hand when a source changes, with
# the project repos cloned beside each other (paths below), then commit the output:
#   python3 scripts/field/build.py
# Each file: N points as int16 x,y,z (x3000), then N sizes (uint8), then N highlights (uint8). y < -3 hides a point.
# Rules: bridges from finished days only, never named, so the globe can't spoil a game; no home addresses.
import json,math,glob,random,struct
import numpy as np
random.seed(7); rng=np.random.default_rng(7)
D=json.load(open('/home/claude/unclebuckslab/denver/docs/data.json'))
homes={}
for s in D['sales']: homes[(s[13],s[14])]=s      # last sale per home (file is date-ordered)
H=sorted(homes.values(),key=lambda s:s[0]); N=14000
F={}
def out(name,pos,hot,size): F[name]=(np.array(pos,np.float32),np.array(hot,np.float32),np.array(size,np.float32))
# 1 Denver: map plane x,z, height = price
la0=np.mean([s[13] for s in H]); lo0=np.mean([s[14] for s in H]); k=1/0.05
TOP=2000000; print('top10',TOP)
P=[];h=[];z=[];meta=[]
for s in H:
    x=(round(s[14],4)-lo0)*math.cos(math.radians(39.73))*k; y=-(round(s[13],4)-la0)*k
    NW=[n['name'] for n in D['meta']['neighborhoods'] if n['cluster']=='Northwest'] if not P else NW
    P.append((x,min(s[2],4.5e6)/4.5e6*.34,y) if D['meta']['neighborhoods'][s[1]]['name'] not in NW else (0,-9,0)); h.append(1 if s[2]>=TOP else 0); z.append(1)
    meta.append([s[1],round(s[2]/1000),int(s[0][:4])])
pad=N-len(P); P+=[(0,-9,0)]*pad; h+=[0]*pad; z+=[0]*pad
out('denver',P,h,z); print('clusters',{n['name']:n['cluster'] for n in D['meta']['neighborhoods']},'shown',sum(p[1]>-5 for p in P)); print('homes',len(meta),'2026',sum(h),'rows',len(D['sales']))
# land test
G=json.load(open('/home/claude/crossings/site/public/data/countries-110m.geojson'))
from PIL import Image,ImageDraw
W,Hh=2880,1440; im=Image.new('L',(W,Hh)); dr=ImageDraw.Draw(im)
def ring(r):
    # Russia and Fiji cross the date line: unwrap those rings and draw them once on each side of the map
    lon=[c[0] for c in r]; wrap=max(abs(a-b) for a,b in zip(lon,lon[1:]))>180
    for shift in ((0,-360) if wrap else (0,)): dr.polygon([(((c[0]+(360 if wrap and c[0]<0 else 0))+shift+180)/360*W,(90-c[1])/180*Hh) for c in r],fill=255)
for f in G['features']:
    g=f['geometry']
    if not g: continue
    for poly in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']): ring(poly[0])
L=np.array(im)>0
land=lambda lon,lat:L[min(Hh-1,int((90-lat)/180*Hh)),min(W-1,int((lon+180)/360*W))]
B=[]
for f in sorted(glob.glob('/home/claude/crossings/content/batch*.json')): B+=json.load(open(f))
B={b['id']:b for b in B}
LOCK=json.load(open('/home/claude/crossings/content/schedule.lock.json'))['days']
import datetime
DAY=(datetime.date(2026,12,29)-datetime.date(2026,12,8)).days+1
done=[i for d,v in LOCK.items() if int(d)<DAY for i in v]; B=[B[i] for i in done if i in B]; print('finished days',DAY-1,'bridges',len(B))
print('bridges',len(B),'countries',len({b['countryCode'] for b in B}))
def sph(lon,lat,r=1):
    a,b=math.radians(lon),math.radians(lat); return (r*math.cos(b)*math.sin(a),r*math.sin(b),r*math.cos(b)*math.cos(a))
P=[sph(float(b['lon']),float(b['lat']),1.012) for b in B]; h=[1]*len(P); z=[3.2]*len(P)
need=N-len(P); M=need*3
while True:
    pts=[]
    for i in range(M):
        y=1-2*(i+.5)/M; lat=math.degrees(math.asin(y)); lon=(i*137.50776)%360-180
        if lat>-60 and land(lon,lat): pts.append(sph(lon,lat))
    if len(pts)>=need: break
    M=int(M*1.04)
rng.shuffle(pts); P+=[tuple(p) for p in pts[:need]]; h+=[0]*need; z+=[1]*need
out('bridges',P,h,z)
# 3 DorkGraphs r036 tile map, stacked by published bin
C=json.load(open('/home/claude/dorkgraphs/reports/r036/charts/01_real_earnings_map.json'))['chart']['bins']
T="""AK..........ME
..........VTNH
WAIDMTNDMNILWIMINYRIMA
ORNVWYSDIAINOHPANJCT
CAUTCONEMOKYWVVAMDDE
AZNMKSARTNNCSCDC
OKLAMSALGA
HITXFL"""
grid={'AK':(0,0),'ME':(11,0),'VT':(10,1),'NH':(11,1),'WA':(1,2),'ID':(2,2),'MT':(3,2),'ND':(4,2),'MN':(5,2),'IL':(6,2),'WI':(7,2),'MI':(8,2),'NY':(9,2),'RI':(10,2),'MA':(11,2),'OR':(1,3),'NV':(2,3),'WY':(3,3),'SD':(4,3),'IA':(5,3),'IN':(6,3),'OH':(7,3),'PA':(8,3),'NJ':(9,3),'CT':(10,3),'CA':(1,4),'UT':(2,4),'CO':(3,4),'NE':(4,4),'MO':(5,4),'KY':(6,4),'WV':(7,4),'VA':(8,4),'MD':(9,4),'DE':(10,4),'AZ':(2,5),'NM':(3,5),'KS':(4,5),'AR':(5,5),'TN':(6,5),'NC':(7,5),'SC':(8,5),'DC':(9,5),'OK':(4,6),'LA':(5,6),'MS':(6,6),'AL':(7,6),'GA':(8,6),'HI':(0,7),'TX':(4,7),'FL':(9,7)}
P=[];h=[];z=[]; n=6; s=.2
for st,b in C.items():
    c,r=grid[st]; layers=[1,2,4,6,9][b]
    for l in range(layers):
        for i in range(n):
            for j in range(n):
                if l<layers-1 and 0<i<n-1 and 0<j<n-1: continue
                P.append(((c-5.5)*s+(i/(n-1)-.5)*s*.8,l*.05,(r-3.5)*s+(j/(n-1)-.5)*s*.8)); h.append(1 if b>=3 else 0); z.append(1.5)
print('states pts',len(P)); pad=N-len(P); idx=rng.permutation(N)[:pad]
assert pad>=0; P+=[(0,-9,0)]*pad; h+=[0]*pad; z+=[0]*pad
out('dorkgraphs',P,h,z)

# 7 Congress Cards: 535 seats, one column of dots each
seats=[]; rows=[(.52+i*.105) for i in range(10)]; tot=sum(rows); left=535
for i,r in enumerate(rows):
    m=round(535*r/tot) if i<9 else left; left-=m
    for j in range(m): a=math.pi*(j+.5)/m; seats.append((r*math.cos(a),r*math.sin(a),i))
print('seats',len(seats)); P=[];h=[];z=[]
for j,(x,y,i) in enumerate(seats):
    for l in range(26): P.append((x*1.05,l*.0065+i*.03,-y*1.05+.55)); h.append(1 if l>22 else 0); z.append(1.35 if l>22 else .7)
pad=N-len(P); P+=[(0,-9,0)]*pad; h+=[0]*pad; z+=[0]*pad
out('congress',P,h,z)
# shuffle each form with the same order for form 1, own order for the others so dots travel
perm=rng.permutation(N); meta+= [None]*(N-len(meta)); 
import os; O='/home/claude/lab-site/public/field'; os.makedirs(O,exist_ok=True)
for n in F:
    p,h,z=F[n]; o=perm if n=='denver' else rng.permutation(N)
    with open(f'{O}/{n}.bin','wb') as f:
        f.write(np.clip(np.round(p[o]*3000),-32767,32767).astype('<i2').tobytes()); f.write(np.clip(z[o]*50,0,255).astype('u1').tobytes()); f.write((h[o]*255).astype('u1').tobytes())
hoods=[x['name'] for x in D['meta']['neighborhoods']]
yr=D['meta']['latest_recorded'][:4]
# the same numbers the tool opens on: the last 12 calendar months, homes with 3+ bedrooms and 2+ baths
med={}; end=max(x[0] for x in D['sales'])[:7]; y0,m0=map(int,end.split('-')); start=f"{y0 if m0==12 else y0-1}-{1 if m0==12 else m0+1:02d}"
for i,n in enumerate(hoods):
    v=sorted(x[2] for x in D['sales'] if x[1]==i and x[0][:7]>=start and (x[9] or 0)>=3 and (x[10] or 0)>=2); a=sorted(x[2] for x in D['sales'] if x[1]==i and x[0][:4]=='2015'); q=lambda v:v[len(v)//2] if len(v)%2 else (v[len(v)//2-1]+v[len(v)//2])/2
    med[n]={'strip':[round(x/1000) for x in v],'sales':len(v),'median':round(q(v)),'median2015':round(q(a)),'all':sum(1 for x in D['sales'] if x[1]==i)}
json.dump({'year':int(yr),'built':D['meta']['built'][:10],'latest':D['meta']['latest_recorded'][:10],'sales':len(D['sales']),'homes':len({x[12] for x in D['sales']}),'neighborhoods':med},open('/home/claude/lab-site/src/data/denver-summary.json','w'),indent=1)
json.dump({'day':DAY-1,'bridges':len(B),'countries':len({b['countryCode'] for b in B}),'library':299},open('/home/claude/lab-site/src/data/bridges-summary.json','w'))
# hover facts, no addresses: neighborhood, price in thousands, year
json.dump({'hoods':hoods,'homes':[m if m else 0 for m in [meta[i] for i in perm]]},open(O+'/denver-homes.json','w'),separators=(',',':'))
print(json.dumps(med)[:900]); os.system(f'ls -la {O} | tail -9')

# the world in dots, in src/data/world.json's own frame, for the Flight Atlas picture (its trips are made up)
d=''; row=0; la=82.
while la>-56:
    lo=-180+(1.35 if row%2 else 0)
    while lo<180:
        if land(lo,la): d+=f"M{(lo+180)/360*1000:.0f} {(83-la)/139*440:.0f}h0"
        lo+=2.7
    la-=2.35; row+=1
json.dump({'width':1000,'height':440,'d':d},open('/home/claude/lab-site/src/data/dot-world.json','w'))

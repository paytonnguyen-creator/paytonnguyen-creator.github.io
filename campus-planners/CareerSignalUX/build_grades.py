"""Produce course aggregates from public records. No individual or instructor fields exported."""
import csv, re, json, collections, urllib.request, tempfile
from pathlib import Path
sources = {
 'ucla':'https://raw.githubusercontent.com/nathanhleung/uclagrades.com/HEAD/data/grades-241-25s.csv',
 'berk':'https://raw.githubusercontent.com/rskwan/ucb-grade-dists/HEAD/data/sp2015.csv',
 'sb':'https://raw.githubusercontent.com/rtora/UCSB_Grades/HEAD/UCSB%20Grades.csv',
 'sd':'https://raw.githubusercontent.com/neal3560/UCSD-CAPEs-Data-Mining/HEAD/cape.csv',
 **{'raw'+q:'https://anteaterapi.com/v2/rest/grades/raw?year='+('2024' if q=='Fall' else '2025')+'&quarter='+q for q in ['Fall','Winter','Spring']}}
cache=Path(tempfile.gettempdir())/'career-signal-sources'
cache.mkdir(exist_ok=True)
out=Path('public/grades')
out.mkdir(exist_ok=True,parents=True)
def read(name):
    file=cache/name
    if not file.exists():urllib.request.urlretrieve(sources[name],file)
    return file.read_text(encoding='utf-8-sig')
def rows(name):return csv.reader(read(name).splitlines())
points=dict(zip('A+ A A- B+ B B- C+ C C- D+ D D- F'.split(),[4,4,3.7,3.3,3,2.7,2.3,2,1.7,1.3,1,.7,0]))
def norm(x):return ' '.join(x.split())
def under(x):
    m=re.search(r'\d+',x)
    return m and int(m[0])<200
def write(name,data):
    data.sort(key=lambda x:-x['n'])
    assert data and all(0<=x['gpa']<=4 and x['n']>=30 for x in data)
    print(name,len(data),data[0])
    (out/(name+'.json')).write_text(json.dumps(data,separators=(',',':')))
for name in ['ucla','berk','sb','uci']:
    agg=collections.defaultdict(lambda:[0,0,0,0])
    def add(code,g,n):
        if g not in points:return
        a=agg[norm(code)]
        a[0]+=n;a[1]+=n*points[g];a[2]+=n*g.startswith('A');a[3]+=n*(g[0] in 'DF')
    if name=='uci':
        for q in ['Fall','Winter','Spring']:
            seen=set()
            for r in json.loads(read('raw'+q))['data']:
                if r['sectionCode'] in seen:continue
                seen.add(r['sectionCode'])
                if not under(r['courseNumber']):continue
                a=agg[norm(r['department']+' '+r['courseNumber'])]
                A,B,C,D,F=[r['grade'+g+'Count'] for g in 'ABCDF']
                n=A+B+C+D+F
                if n and r['averageGPA'] is not None:
                    a[0]+=n;a[1]+=n*r['averageGPA'];a[2]+=A;a[3]+=D+F
    else:
        for r in rows(name):
            if name=='ucla' and r[0] in ['24F','25W','25S'] and under(r[2]):
                add(r[10].strip()+' '+r[2],r[4].strip(),int(r[5]))
            if name=='berk' and r[12]=='Letter Grade' and under(r[9]):
                add(r[8]+' '+r[9],r[13],int(r[0]))
            if name=='sb' and r[1]=='Undergraduate' and r[0] in ['F21','W22','S22']:
                add(r[2],r[4],int(r[5]))
    write(name,[dict(code=c,n=n,gpa=round(v/n,3),a=round(a*100/n,1),df=round(df*100/n,1)) for c,(n,v,a,df) in agg.items() if n>=30])
sd=collections.defaultdict(list)
for r in rows('sd'):
    c=norm(r[2].split(' - ')[0])
    m=re.search(r'\(([0-4]\.\d+)\)',r[1])
    if r[-1] in ['WI17','SP17','FA17'] and m and under(c) and r[9].replace('.','').isdigit():
        sd[c].append((float(m[1]),float(r[9]),int(r[4])))
write('sd',[dict(code=c,n=sum(z),gpa=round(sum(x)/len(x),3),hours=round(sum(y)/len(y),1),sections=len(x)) for c,items in sd.items() for x,y,z in [list(zip(*items))] if sum(z)>=30])

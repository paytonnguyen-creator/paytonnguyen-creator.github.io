"""Run from the project root. Download the two 2024 NCES files and CIP titles if absent."""
import csv, json, io, zipfile, urllib.request
from collections import Counter, defaultdict
from pathlib import Path
def resource(name,url):
    path=Path(name)
    if not path.exists(): urllib.request.urlretrieve(url,path)
    return path
def rows(name):
    with zipfile.ZipFile(resource(name,'https://nces.ed.gov/ipeds/datacenter/data/'+name)) as z:
        yield from csv.DictReader(io.TextIOWrapper(z.open(z.namelist()[0]),encoding='utf-8-sig',errors='replace'))
states=set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split())
ids={r['UNITID'] for r in rows('HD2024.zip') if r['STABBR'] in states}
titles={r['CIPCode'].strip('="'):r['CIPTitle'].rstrip('.') for r in csv.DictReader(resource('CIPCode2020.csv','https://nces.ed.gov/ipeds/cipcode/Files/CIPCode2020.csv').open(encoding='latin1'))}
national=Counter()
local=defaultdict(Counter)
for r in rows('C2024_A.zip'):
    i,c=r['UNITID'],r['CIPCODE']
    if i in ids and r['MAJORNUM']=='1' and r['AWLEVEL']=='5' and len(c)==7 and c in titles:
        count=int(r['CTOTALT'] or 0)
        national[c[:2]]+=count
        local[i][c]+=count
total=sum(national.values())
out={}
for s in json.load(open('schools.json')):
    x=local[s['id']]
    n=sum(x.values())
    assert n==sum(a['count'] for a in s['programs'])
    if not n:continue
    group=Counter()
    for c,count in x.items():group[c[:2]]+=count
    items=[]
    for k,count in group.most_common():
        if not count:continue
        top=max((c for c in x if c.startswith(k)),key=x.get)
        items.append(dict(field=titles[k].title(),sample=titles[top],count=count,share=100*count/n,baseline=100*national[k]/total,ratio=count*total/n/national[k]))
    out[s['id']]=dict(total=n,areas=items)
Path('strengths.json').write_text(json.dumps(out,indent=1))
print(total,len(out))

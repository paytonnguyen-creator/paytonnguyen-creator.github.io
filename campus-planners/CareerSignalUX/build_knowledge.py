"""Build with the source files listed in README. Run inside CareerSignalUX with the input directory argument."""
import sys,io,zipfile,csv,json,re,html
from pathlib import Path
src=Path(sys.argv[1])
def save(file,d): Path(file+'.json').write_text(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
def clean(t):return ' '.join(html.unescape(re.sub('<[^>]+>',' ',t)).split())
def load(path):return json.loads(Path(path).read_text())
z=zipfile.ZipFile(src/'onet.zip')
def rows(name):
 f=io.TextIOWrapper(z.open('db_30_1_text/'+name+'.txt'),encoding='utf-8-sig')
 reader=csv.reader(f,delimiter='\t')
 next(reader)
 yield from reader
names={r[0]:r[1] for r in rows('Occupation Data')}
codes=set(x['code'] for x in load('evidence.json').values())
jobs={k:dict(title=names[k],tasks=[],tools=[],titles=[],skills=[],knowledge=[],related=[]) for k in sorted(codes)}
for k in ['Skills','Knowledge']:
 for row in rows(k):
  if row[0] in jobs and row[3]=='IM' and row[9]!='Y':jobs[row[0]][k.lower()].append((float(row[4]),row[2]))
for row in rows('Technology Skills'):
 if row[0] in jobs:jobs[row[0]]['tools'].append((row[5]=='Y',row[4]=='Y',row[1]))
for row in rows('Task Statements'):
 if row[0] in jobs:jobs[row[0]]['tasks'].append(row[2])
for row in rows('Sample of Reported Titles'):
 if row[0] in jobs:jobs[row[0]]['titles'].append(row[1])
for row in rows('Related Occupations'):
 if row[0] in jobs and row[1] in names:jobs[row[0]]['related'].append(names[row[1]])
bls=(src/'bls').read_text()
assert 'Employment, 2035' in bls and 'dollars, 2025' in bls
for tr in re.findall(r'<tr\b[^>]*>(.*?)</tr>',bls,re.S):
 cols=[clean(x) for x in re.findall(r'<t[dh]\b[^>]*>(.*?)</t[dh]>',tr,re.S)]
 if len(cols)<15:continue
 for code,v in jobs.items():
  if ('13-1020' if code[:7]=='13-1023' else code[:7])!=cols[1]:continue
  v['market']=dict(name=cols[0],growth=cols[8],annualOpenings=round(float(cols[10].replace(',',''))*1000),wage=int(cols[11].replace(',','')),education=cols[12],experience=cols[13],training=cols[14])
for code,v in jobs.items():
 for k in ['skills','knowledge','tools']:
  v[k]=[x[-1] for x in sorted(v[k],key=lambda x:x[:-1],reverse=True)][:(10000 if k=='tools' else 12)]
 v['related']=v['related'][:6]
 if 'market' not in v: print('missing',code)
print(len(jobs),[sum(len(x[f]) for x in jobs.values()) for f in ('tasks','tools','titles','related','skills','knowledge')])
save('occupations',jobs)
schools=load('schools.json')
data={str(r['id']):{k.split('latest.')[-1]:v for k,v in r.items() if k.startswith('latest.')} for r in load(src/'colleges.json')['results']}
assert set(data)=={x['id'] for x in schools}
save('collegeStats',data)
requirements={}
for c in load('berkeley.json'):
 path=src/'req'/c['id']
 if not path.exists():continue
 page=path.read_text().split('<footer')[0]
 if c['name'].strip() not in clean(page):continue
 topics=[clean(x) for x in re.findall(r'class="req-rule__name"[^>]*>(.*?)</span>',page,re.S)]
 topics=list(dict.fromkeys(x for x in topics if 2<len(x)<85 and 'honors' not in x.lower()))
 lines=[]
 for x in re.findall(r'<p(?: [^>]*)?>(.*?)</p>',page,re.S):
  line=clean(x)
  if not 30<len(line)<350 or re.search(r'\b(honors?|IB|exam|ALEVEL)\b',line,re.I):continue
  if not re.search(r'\b(minor|major|declar\w+|double|overlap|letter grade|prerequisite\w*|clusters?)\b',line,re.I):continue
  if not re.search(r'\b(grade|GPA|declare\w*|declaration|overlap|deadline|units?|cluster|clusters|double|prerequisites?)\b',line,re.I):continue
  if line not in lines:lines.append(line)
 if topics or lines: requirements[c['id']]={'topics':topics[:24],'lines':lines[:8]}
save('requirements',requirements)
print(len(requirements),sum(len(x['lines']) for x in requirements.values()))

import json,subprocess,concurrent.futures as cf,sys,os
D=os.path.dirname(os.path.abspath(__file__))
ip=D+'/tb_index.json'
if not os.path.exists(ip):
    open(ip,'wb').write(subprocess.run(['curl','-s','-m','30','https://raw.githubusercontent.com/thiagobodruk/bible/master/json/index.json'],capture_output=True).stdout)
idx=json.load(open(ip,encoding='utf-8'))
vs=[(l['language'],v['abbreviation'],v['name']) for l in idx for v in l['versions']]
out=D+'/tb_val.json';res=json.load(open(out)) if os.path.exists(out) else {}
todo=[v for v in vs if v[1] not in res][:int(sys.argv[1])]
def chk(v):
    lang,ab,name=v
    try:
        r=subprocess.run(['curl','-s','-m','90','https://raw.githubusercontent.com/thiagobodruk/bible/master/json/%s.json'%ab],capture_output=True,timeout=100)
        j=json.loads(r.stdout.decode('utf-8-sig'))
        nb=len(j);nv=sum(len(c) for b in j for c in b['chapters']);em=sum(1 for b in j for c in b['chapters'] for x in c if not str(x).strip())
        return ab,{'lang':lang,'name':name,'books':nb,'verses':nv,'empty':em,'mb':round(len(r.stdout)/1e6,1)}
    except Exception as e:return ab,{'err':str(e)[:50],'lang':lang,'name':name}
with cf.ThreadPoolExecutor(10) as ex:
    for ab,r in ex.map(chk,todo):res[ab]=r
json.dump(res,open(out,'w'),ensure_ascii=False)
print(len(res),'de',len(vs))

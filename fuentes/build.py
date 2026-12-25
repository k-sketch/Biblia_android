import re,shutil,os,subprocess,sys
MIN='--nomin' not in sys.argv
D=os.path.dirname(os.path.abspath(__file__))
FD='/home/claude/fonts/node_modules/'
IC=FD+'iconoir/icons/regular/';TERSER=FD+'.bin/terser';SW=FD+'swiper/'
def icons(t):
    def r(m):
        svg=open(IC+m.group(1)+'.svg',encoding='utf-8').read().replace('width="24" height="24"','class="ic"')
        return re.sub(r'\s*\n\s*','',svg)
    return re.sub(r'\{\{i:([a-z0-9-]+)\}\}',r,t)
def minify(js):
    if not MIN: return js
    r=subprocess.run([TERSER,'-c','-m'],input=js,capture_output=True,text=True)
    if r.returncode!=0: print('terser error',r.stderr[:400]); return js
    return r.stdout
src=open(D+'/src.html',encoding='utf-8').read()
esc=lambda t:t.replace("\\","\\\\").replace("'","\\'")
sm=esc(open(D+'/smlist.txt',encoding='utf-8').read());tb=esc(open(D+'/tblist.txt',encoding='utf-8').read())
GF_URL='https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;700&family=Lora:wght@400;500;700&family=Atkinson+Hyperlegible:wght@400;700&display=swap'
swcss=''.join(open(SW+p,encoding='utf-8').read() for p in ['swiper.min.css','modules/virtual.min.css','modules/zoom.min.css','modules/effect-fade.min.css','modules/effect-creative.min.css'])
swjs=open('/home/claude/fonts/swiper-custom.js',encoding='utf-8').read().replace('</script>','<\\/script>')
parts=[open(D+'/p%d.js'%i,encoding='utf-8').read() for i in (1,2,3,4)]
def mk(furl,icon):
    app='\n'.join(parts).replace('/*SMLIST*/',sm).replace('/*TBLIST*/',tb).replace('/*FONTURL*/',furl)
    app=icons(app)
    s=src.replace('/*APPJS*/',minify(app)).replace('/*SWCSS*/',swcss).replace('/*SWJS*/',swjs).replace('<!--ICONLINKS-->',icon)
    return icons(s)
out=sys.argv[1] if len(sys.argv)>1 and not sys.argv[1].startswith('--') else '/mnt/user-data/outputs'
web=mk(GF_URL,'')
open(out+'/biblia-v4.html','w',encoding='utf-8').write(web)
apphtml=mk('fonts.css','<link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png"><meta name="theme-color" content="#AED8C5">')
os.makedirs('/home/claude/mibiblia/www',exist_ok=True)
open('/home/claude/mibiblia/www/index.html','w',encoding='utf-8').write(apphtml)
open('/tmp/t4.html','w',encoding='utf-8').write(apphtml)
print('min' if MIN else 'sin minificar',len(web),len(apphtml))

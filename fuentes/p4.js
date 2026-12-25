// ---------- Importar JSON / XML ----------
const fin=(books,name)=>ensureK({id:'u'+Date.now(),name:name.replace(/\.(json|xml)$/i,''),books:books.map(b=>(b.ch=b.ch.map(c=>c&&Array.from(c,x=>x==null?'':x)),b))});
function parseXml(txt,name){const d=new DOMParser().parseFromString(txt,'text/xml');if(d.querySelector('parsererror'))throw new Error('XML inválido');let books=[];
const bb=d.getElementsByTagName('BIBLEBOOK');
if(bb.length){for(const b of bb){const ch=[];for(const c of b.getElementsByTagName('CHAPTER')){const vs=[];for(const v of c.getElementsByTagName('VERS'))vs[+v.getAttribute('vnumber')-1]=v.textContent.trim();ch[+c.getAttribute('cnumber')-1]=vs}
const bn=+b.getAttribute('bnumber');books.push({name:b.getAttribute('bname')||SP[bn-1]||'Libro',k:bn>0&&bn<=66?bn-1:undefined,ch})}}
else{const m=new Map();for(const v of d.getElementsByTagName('verse')){const id=v.getAttribute('osisID'),tx=v.textContent.trim();if(!id||!tx)continue;const[bn,c,n]=id.split(' ')[0].split('.');if(!m.has(bn))m.set(bn,{name:SP[OS.indexOf(bn)]||bn,k:OS.indexOf(bn),ch:[]});const o=m.get(bn);(o.ch[c-1]=o.ch[c-1]||[])[n-1]=tx}books=[...m.values()]}
if(!books.length)throw new Error('no se encontraron libros (se admite Zefania y OSIS)');return fin(books,name)}
const parseMk=j=>j.books.map(b=>{const ch=[];(b.chapters||[]).forEach(c=>{const n=parseInt(String(c.usfm||c.chapter_usfm).split('.').pop());if(!(n>0))return;const vs=ch[n-1]=ch[n-1]||[];(c.items||[]).forEach(it=>{if(it.type!=='verse')return;const v=(it.verse_numbers||[])[0];if(!(v>0))return;const x=(it.lines||[]).join(' ').replace(/\s+/g,' ').trim();vs[v-1]=vs[v-1]?vs[v-1]+' '+x:x})});const u=b.usfm||b.book_usfm;return{name:b.human||b.name,k:US.indexOf(u),ch}}).filter(b=>b.ch.some(c=>c&&c.length));
const parseSm=(j,es)=>j.books.map(b=>{const ch=[];b.chapters.forEach(c=>{ch[c.chapter-1]=[];c.verses.forEach(v=>{ch[c.chapter-1][v.verse-1]=String(v.text||'').trim()})});const k=canonEn(b.name);return{name:es&&k>=0?SP[k]:b.name,k,ch}}).filter(b=>b.ch.some(c=>c&&c.length));
const parseTb=j=>j.map(x=>({name:String(x.name||x.abbrev),ch:x.chapters.map(c=>c.map(String))})).filter(b=>b.ch.some(c=>c&&c.length));
const uClean=s=>s.replace(/<f[\s>][\s\S]*?<\/f>/g,'').replace(/<x[\s>][\s\S]*?<\/x>/g,'').replace(/<s[\s>][\s\S]*?<\/s>/g,'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n)).replace(/\s+/g,' ').trim();
function parseUsfx(t,es){const re=/<book id="([0-9A-Z]{3})"[^>]*>|<c id="(\d+)"[^>]*\/>|<v id="(\d+)[^"]*"[^>]*\/>|<ve\s*\/>|<\/book>/g;let m,k=-1,c=0,v=-1,s0=0;const out=[];
while((m=re.exec(t))){if(v>=0&&k>=0&&c>0){const b=out[k]||(out[k]={k,name:es?SP[k]:EN[k],ch:[]}),ch=b.ch[c-1]||(b.ch[c-1]=[]),tx=uClean(t.slice(s0,m.index));ch[v-1]=ch[v-1]?ch[v-1]+' '+tx:tx}
if(m[1]){k=US.indexOf(m[1]);c=0;v=-1}else if(m[2]){c=+m[2];v=-1}else if(m[3]){v=+m[3];s0=re.lastIndex}else v=-1}
return out.filter(Boolean)}
function parse(txt,name){txt=txt.replace(/^\uFEFF/,'');if(txt.trimStart().startsWith('<'))return /<usfx[\s>]/.test(txt.slice(0,2000))?fin(parseUsfx(txt,true),name):parseXml(txt,name);const j=JSON.parse(txt);let books=[];
if(Array.isArray(j)&&j[0]&&j[0].chapters)books=parseTb(j);
else if(Array.isArray(j)&&j[0]&&'verse' in j[0]){const m=new Map();j.forEach(r=>{const n=r.book||r.book_name||r.name;if(!m.has(n))m.set(n,{name:String(n),ch:[]});const o=m.get(n);(o.ch[r.chapter-1]=o.ch[r.chapter-1]||[])[r.verse-1]=String(r.text)});books=[...m.values()]}
else if(j&&j.books&&j.books[0]&&j.books[0].chapters&&j.books[0].chapters[0]&&j.books[0].chapters[0].items)books=parseMk(j);
else if(j&&j.books&&j.books[0]&&j.books[0].chapters&&j.books[0].chapters[0]&&j.books[0].chapters[0].verses)books=parseSm(j,false);
else throw new Error('formato no reconocido');return fin(books,name)}
function addBible(b){bibles=bibles.filter(x=>x.id!=b.id);bibles.push(b);save(b);saveMeta();fillVs();useBible(bibles.length-1);if(!st('setup'))showWizard()}
$('#imp').onclick=$('#e2').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{addBible(parse(await f.text(),f.name));closeAll()}
catch(x){alert('No se pudo importar ('+x.message+').\nFormatos: JSON [{name, chapters:[[versículos]]}] o [{book, chapter, verse, text}], XML Zefania, OSIS o USFX.')}e.target.value=''};
// ---------- Descargar por internet: primero idioma (lista en vivo), luego traducciones de ese idioma ----------
const SM='https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/',MK='https://raw.githubusercontent.com/mrk214/snapshots/main/',OB='https://raw.githubusercontent.com/seven1m/open-bibles/master/',TB='https://raw.githubusercontent.com/thiagobodruk/bible/master/json/',AO='https://bible.helloao.org';
const SML='/*SMLIST*/';
const TBL='/*TBLIST*/';
const MKL='es___spa___spa/DHH94I_vid_52.json|Biblia Dios Habla Hoy;es___spa___spa/DHHS94_vid_1846.json|Dios habla Hoy Estándar;es___spa___spa/LBLA_vid_89.json|La Biblia de las Américas;es___spa___spa/NBLA_vid_103.json|Nueva Biblia de las Américas;es___spa___spa/NTV_vid_127.json|Nueva Traducción Viviente;es___spa___spa/NVI_vid_128.json|Nueva Versión Internacional;es___spa___spa/RVA2015_vid_1782.json|Reina Valera Actualizada;es___spa___spa/RVC_vid_146.json|Reina Valera Contemporánea;es___spa___spa/RVR1960_vid_149.json|Reina Valera 1960;es___spa___spa/TLAI_vid_178.json|Traducción en Lenguaje Actual Interconfesional;es___spa___spa/TLA_vid_176.json|Traducción en Lenguaje Actual;es___spa___spa_es/NVI_vid_1637.json|Nueva Versión Internacional (Castellano)';
const OBL='spa-vbl.usfx.xml|es|Versión Biblia Libre;spa-bes.usfx.xml|es|La Biblia en Español Sencillo;spa-pddpt.usfx.xml|es|Palabra de Dios para ti;spa-rv1909.usfx.xml|es|Reina Valera 1909;por-arc1911.usfx.xml|pt|Almeida Revista e Corrigida (1911);por-bdl.usfx.xml|pt|Bíblia Desbloqueada Literal;por-blivre.usfx.xml|pt|Bíblia Livre (2018);por-bpm.usfx.xml|pt|Bíblia Portuguesa Mundial;por-onbv.usfx.xml|pt|Open Nova Bíblia Viva (2007);chi-cuv.usfx.xml|zh|Chinese Union Version (tradicional);chi-cuv-simp.usfx.xml|zh|Chinese Union Version (simplificado);lat-clementine.usfx.xml|la|Vulgata Clementina;ron-rccv.usfx.xml|ro|Cornilescu corregida;eng-dra.usfx.xml|en|Douay-Rheims (1899)';
const SRC={sm:'scrollmapper',tb:'thiagobodruk',mk:'mrk214',ob:'seven1m',ao:'HelloAO'};
const LN={en:'inglés',de:'alemán',fr:'francés',pt:'portugués',cs:'checo',ko:'coreano',pl:'polaco',sl:'esloveno',es:'español',sr:'serbio',sq:'albanés',my:'birmano',ceb:'cebuano',lzh:'chino clásico',hr:'croata',da:'danés',eo:'esperanto',fi:'finés',el:'griego',ht:'criollo haitiano',he:'hebreo',hu:'húngaro',ja:'japonés',tlh:'klingon',lv:'letón',ml:'malayalam',mi:'maorí',mg:'malgache',nn:'noruego nynorsk',nb:'noruego bokmål',ru:'ruso',sv:'sueco',tl:'tagalo',th:'tailandés',tpi:'tok pisin',vi:'vietnamita',la:'latín',zh:'chino',it:'italiano',nl:'neerlandés',no:'noruego',ar:'árabe',tr:'turco',uk:'ucraniano',ro:'rumano',id:'indonesio',hi:'hindi',sw:'suajili',grc:'griego antiguo',hbo:'hebreo antiguo',af:'afrikáans',am:'amárico',az:'azerí',bg:'búlgaro',bn:'bengalí',ca:'catalán',cu:'eslavo eclesiástico',et:'estonio',fa:'persa',ga:'irlandés',gu:'guyaratí',is:'islandés',jv:'javanés',ka:'georgiano',kn:'canarés',lt:'lituano',mk:'macedonio',mr:'maratí',ne:'nepalí',pa:'panyabí',ps:'pastún',si:'cingalés',sk:'eslovaco',so:'somalí',sq1:'albanés',ta:'tamil',te:'telugu',ur:'urdu',zu:'zulú',xh:'xhosa'};
const L3={spa:'es',eng:'en',por:'pt',fra:'fr',fre:'fr',deu:'de',ger:'de',ita:'it',rus:'ru',zho:'zh',chi:'zh',jpn:'ja',kor:'ko',ara:'ar',heb:'he',ell:'el',gre:'el',nld:'nl',dut:'nl',tur:'tr',pol:'pl',swe:'sv',ron:'ro',rum:'ro',ukr:'uk',hin:'hi',ind:'id',vie:'vi',tha:'th',ces:'cs',cze:'cs',dan:'da',fin:'fi',hun:'hu',lat:'la',swa:'sw',tgl:'tl'};
let dn;const getDn=()=>{if(dn===undefined){try{dn=new Intl.DisplayNames(['es'],{type:'language'})}catch(e){dn=null}}return dn};
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
function lname(c){c=String(c||'').replace('_','-');let b=c.split('-')[0].toLowerCase();b=L3[b]||b;if(LN[b])return cap1(LN[b]);try{const d=getDn(),n=d&&d.of(c);if(n&&n.toLowerCase()!=c.toLowerCase())return cap1(n)}catch(e){}return cap1(c.toLowerCase())||'Otro'}
let all=[],catDone=false;
function buildCatalog(){if(catDone)return;catDone=true;all=[...SML.split(';').map(s=>{const[a,l,n,m]=s.split('|');return{src:'sm',id:a,name:n,lang:lname(l),code:l,mb:m+' MB'}}),...TBL.split(';').map(s=>{const[a,l,n,m]=s.split('|');return{src:'tb',id:a,name:n,lang:lname(l),code:l,mb:m+' MB'}}),...MKL.split(';').map(s=>{const[p,n]=s.split('|');return{src:'mk',id:p,name:n,lang:lname('es'),code:'es',mb:'7 MB'}}),...OBL.split(';').map(s=>{const[f,l,n]=s.split('|');return{src:'ob',id:f,name:n,lang:lname(l),code:l,mb:'12 MB'}})]}
const mm=$('#mm'),pr=$('#pr');let selLang='',aoState=0;
const msg=(s,bad)=>{mm.textContent=s;mm.style.color=bad?'#c0392b':'var(--mut)'};
function langs(){const f=norm($('#lf').value.trim()),cnt={};all.forEach(t=>cnt[t.lang]=(cnt[t.lang]||0)+1);
const rows=Object.keys(cnt).filter(n=>norm(n).includes(f)).sort((a,b)=>a.localeCompare(b,'es'));
$('#llist').innerHTML=rows.length?rows.map(n=>`<div data-l="${esc(n)}" class="${n==selLang?'cur':''}"><span>${esc(n)}</span><small>${cnt[n]}</small></div>`).join(''):'<div style="cursor:default"><small>Ningún idioma coincide</small></div>'}
function tlist(){const L=$('#tlist');if(!selLang){L.innerHTML='<small>Primero elige un idioma.</small>';return}
L.innerHTML=all.filter(t=>t.lang==selLang).sort((a,b)=>a.name.localeCompare(b.name)||a.src.localeCompare(b.src)).map(t=>`<div class="fl"><span style="flex:1;text-align:left">${esc(t.name)} <small>· ${SRC[t.src]} · ${t.mb}</small></span><button data-i="${all.indexOf(t)}">Descargar</button></div>`).join('')}
$('#llist').onclick=e=>{const d=e.target.closest('[data-l]');if(!d)return;selLang=d.dataset.l;langs();tlist()};
const jf=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);return r.json()};
async function loadAo(){if(aoState)return;aoState=1;try{const j=await jf(AO+'/api/available_translations.json');
all=all.concat((j.translations||[]).map(t=>({src:'ao',id:t.id,name:t.name+(t.englishName&&t.englishName!=t.name?' ('+t.englishName+')':''),lang:lname(t.language),code:String(t.language||'').split('-')[0],mb:'por capítulos'})));langs();if(selLang)tlist();aoState=2}catch(e){aoState=0;msg('No se pudo cargar el catálogo de HelloAO; se muestran las demás fuentes.',1)}}
function openApi(){buildCatalog();closeAll();$('#mdl').classList.add('on');msg('');langs();tlist();loadAo()}
$('#api').onclick=$('#e1').onclick=openApi;$('#mx').onclick=()=>$('#mdl').classList.remove('on');
$('#lf').oninput=langs;
$('#tlist').onclick=e=>{const b=e.target.closest('button');if(b)dl(all[+b.dataset.i])};
let pctBtn=null,curEst=0;const pct=t=>{if(pctBtn)pctBtn.textContent=t};
async function getText(url){const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);const tot=curEst||(+r.headers.get('content-length')||0);if(!r.body||!r.body.getReader||!tot)return r.text();
const rd=r.body.getReader(),parts=[];let got=0;pr.max=tot;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;pr.value=Math.min(got,tot);const q=Math.min(99,Math.round(got/tot*100));msg(`Descargando… ${q}%`);pct(q+'%')}
msg('Procesando…');pct('…');return new Blob(parts).text()}
const aoVerses=d=>{const o=[];for(const it of(d.chapter&&d.chapter.content)||[])if(it.type==='verse')o[it.number-1]=(it.content||[]).map(x=>typeof x==='string'?x:(x&&x.text)||'').join('').replace(/\s+/g,' ').trim();return o};
async function dlAo(t){const bs=(await jf(`${AO}/api/${t.id}/books.json`)).books,es=t.code=='es'||t.code=='spa',books=bs.map(b=>{const k=US.indexOf(b.id);return{name:es&&k>=0?SP[k]:(b.commonName||b.name),k,ch:[]}}),jobs=[];
bs.forEach((b,i)=>{for(let c=1;c<=b.numberOfChapters;c++)jobs.push([i,c])});const total=jobs.length,slug={};let done=0,ok=0;pr.max=total;
const get=async(i,c)=>{for(const s of(slug[i]?[slug[i]]:[bs[i].id,bs[i].commonName||bs[i].name])){try{const r=await fetch(`${AO}/api/${t.id}/${encodeURIComponent(s)}/${c}.json`);if(r.ok){slug[i]=s;return aoVerses(await r.json())}}catch(e){}}return null};
const worker=async()=>{while(jobs.length){const[i,c]=jobs.shift();const v=await get(i,c);if(v&&v.length){books[i].ch[c-1]=Array.from(v,x=>x==null?'':x);ok++}pr.value=++done;msg(`Descargando… ${Math.round(done/total*100)}%`);pct(Math.round(done/total*100)+'%')}};
await Promise.all(Array.from({length:8},worker));if(ok<total*.05)throw new Error('HelloAO no devolvió datos');return books.filter(b=>b.ch.some(c=>c&&c.length))}
async function dl(t){if(!t)return;pctBtn=document.querySelector(`#tlist button[data-i="${all.indexOf(t)}"]`);curEst=t.src=='ao'?0:(parseFloat(t.mb)||0)*1e6;document.querySelectorAll('#tlist button').forEach(b=>b.disabled=true);pct('…');pr.hidden=false;pr.removeAttribute('value');msg('Descargando…');
try{let books;
if(t.src=='ao')books=await dlAo(t);
else if(t.src=='ob')books=parseUsfx(await getText(OB+t.id),true);
else if(t.src=='tb')books=parseTb(JSON.parse((await getText(TB+t.id+'.json')).replace(/^\uFEFF/,'')));
else{const j=JSON.parse(await getText((t.src=='mk'?MK+t.id:SM+t.id+'.json')));books=t.src=='mk'?parseMk(j):parseSm(j,t.code=='es')}
if(!books.length)throw new Error('el archivo no trae texto');
const nb=fin(books,t.name);nb.id=t.src+'-'+t.id;addBible(nb);msg('');$('#mdl').classList.remove('on')}
catch(e){msg('Error: '+(e.message||'sin conexión')+'. Revisa tu internet e inténtalo de nuevo.',1)}
pr.hidden=true;pct('Descargar');pctBtn=null;curEst=0;document.querySelectorAll('#tlist button').forEach(b=>b.disabled=false)}
// ---------- Asistente de configuración (solo la primera vez): una opción debajo de otra ----------
const WZTXT='En el principio creó Dios los cielos y la tierra.';
const mpv=(cl,l1,l2,l3)=>`<div class="mpv ${cl}"><i style="width:${l1}"></i><i style="width:${l2}"></i><i style="width:${l3}"></i></div>`;
const WZ=[
{t:'Elige el tema',s:'Así se verá toda la aplicación.',opts:()=>[['light','Claro','','{{i:sun-light}}',mpv('light','60%','100%','80%')],['dark','Oscuro','','{{i:half-moon}}',mpv('dark','60%','100%','80%')]],cur:()=>document.documentElement.dataset.theme,apply:v=>setTheme(v)},
{t:'Elige la letra',s:'Podrás cambiarla cuando quieras.',opts:()=>Object.keys(FONTS).map(k=>[k,k,'','',`<span class="smp" style="font-family:${FONTS[k]}">${WZTXT}</span>`,1]),cur:()=>st('fnt2')||'Fuente del sistema',apply:v=>setFont(v)},
{t:'Versículos',s:'¿Cómo quieres leerlos?',opts:()=>[['flow','Seguidos','Uno detrás de otro, como un párrafo.','{{i:wrap-text}}',mpv('vs','100%','100%','60%')],['line','Uno por línea','Cada versículo en su propia línea.','{{i:list}}',mpv('vs lines','70%','45%','60%')]],cur:()=>vl,apply:v=>setVl(v)},
{t:'Cómo pasar la hoja',s:'Elige el movimiento que más te guste.',opts:()=>[['slide','Deslizar','Las páginas se deslizan de lado.','{{i:swipe-left-gesture}}',`<div class="pvb slide"><i class="pb2"></i><i class="pa"></i></div>`],['fade','Fundido','Una página se funde con la siguiente.','{{i:eye}}',`<div class="pvb fade"><i class="pb2"></i><i class="pa"></i></div>`],['stack','Apilar','Cada página cubre a la anterior.','{{i:multiple-pages}}',`<div class="pvb stack"><i class="pb2"></i><i class="pa"></i></div>`]],cur:()=>mv,apply:v=>setMv(v)}];
let wzi=0;
function wzRender(){const s=WZ[wzi];if(wzi==1)ensureFontCss();$('#wzt').textContent=s.t;$('#wzs').textContent=s.s;$('#wzb').style.visibility=wzi?'visible':'hidden';
$('#wzd').innerHTML=WZ.map((_,i)=>`<i class="${i==wzi?'on':''}"></i>`).join('');const cu=s.cur(),o=$('#wzo');
o.innerHTML=s.opts().map(([v,l,d,ic,pv,inline])=>`<div class="wo${v==cu?' sel':''}" data-v="${esc(v)}"><div class="wl"><b>${ic}${esc(l)}</b>${d?`<small>${esc(d)}</small>`:''}${inline?pv:''}</div>${inline?'':`<div class="wp">${pv}</div>`}<i class="ck"></i></div>`).join('')}
$('#wzo').onclick=e=>{const w=e.target.closest('.wo');if(!w)return;const s=WZ[wzi];s.apply(w.dataset.v);$('#wzo').querySelectorAll('.wo').forEach(x=>x.classList.toggle('sel',x==w));
setTimeout(()=>{if(wzi<WZ.length-1){wzi++;wzRender()}else wzFinish()},430)};
$('#wzb').onclick=()=>{if(wzi>0){wzi--;wzRender()}};
function wzFinish(){$('#wz').classList.remove('on');st('setup','1');relayout(true)}
function showWizard(){closeAll();wzi=0;wzRender();$('#wz').classList.add('on')}
// ---------- Abrir una Biblia y arrancar ----------
async function useBible(i){let b=bibles[i];if(!b)return;if(!b.books){const full=await getBible(b.id);if(!full){bibles.splice(i,1);saveMeta();fillVs();return}b=bibles[i]=full}
bible=ensureK(b);idx=null;kmap={};bk().forEach((x,j)=>{if(x.k>=0)kmap[x.k]=j});bstack=[];$('#backb').style.display='none';$('#vs').value=i;document.body.classList.remove('nob');$('#empty').style.display='none';
try{marks=JSON.parse(st('mk|'+bible.id)||'{}')}catch(e){marks={}}
let bi=bk().findIndex((_,k)=>hasCh(k)),tg=null;try{const p=JSON.parse(st('pos_'+bible.id));if(p&&bk()[p.b]&&hasCh(p.b)){bi=p.b;tg={c:p.c,v:p.v}}}catch(e){}
await ensureBook(bi);if(tg&&!(bk()[bi].ch&&bk()[bi].ch[tg.c]))tg=null;
rebuild(bi,tg);st('last',bible.id);bible.full=bk().every(x=>x.ch);if(!bible.full)setTimeout(()=>loadAllBooks(),700);if(bible.legacy){bible.legacy=false;setTimeout(()=>save(bible),2500)}}
(async()=>{setTheme(st('th')=='dark'?'dark':'light');setAlign(ta);setVl(vl);setOrd(ord);setMv(mv);await setFont(st('fnt2')||'Fuente del sistema');zv();
let m=[];try{m=JSON.parse(st('bmeta')||'[]')}catch(e){}
if(m.length)bibles=m;else{bibles=await loadAllMeta();saveMeta()}
fillVs();if(!bibles.length){$('#boot')&&$('#boot').remove();$('#empty').style.display='flex';return}
const li=bibles.findIndex(b=>b.id==st('last'));useBible(li>=0?li:bibles.length-1)})();

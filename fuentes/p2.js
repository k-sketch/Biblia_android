// ---------- Estado ----------
let bibles=[],bible=null,sw=null,B_=0,cur=0,segs=[],idx=null,cols=1,wide=false,fz=+st('fz')||1,cvc={c:0,v:0},hlk=null,bstack=[],kmap={},lastSz='',marks={},touching=0,growing=0,rbGen=0;
let ta=st('ta')||'justify',ord=st('ord')||'bib',vl=st('vl')||'flow',mv=st('mv')||'slide';if(!['slide','fade','stack'].includes(mv))mv='slide';
const swEl=$('#sw'),swc=$('#swc'),res=$('#res'),pop=$('#pop');
const S={fs:18,fam:'serif',align:'justify',vl:'flow',pw:300,ph:400,cols:1,ink:'#222',hd:'#a97800',red:'#a02424',paper:'#fffdf8',mut:'#888',line:'#ddd',cvbg:'#f0eadf',marks:null};
const bk=()=>bible.books;
const chs=b=>{const r=[],ch=bk()[b].ch;if(ch)ch.forEach((v,i)=>{if(v&&v.length)r.push(i)});return r};
const hasCh=b=>{const x=bk()[b];return x.has!=null?x.has:chs(b).length>0};
const order=()=>{const l=bk().map((_,i)=>i).filter(hasCh);return ord=='alpha'?l.sort((a,b)=>norm(bk()[a].name).localeCompare(norm(bk()[b].name),'es')):l};
const nbk=(b,d)=>{b+=d;while(b>=0&&b<bk().length&&!hasCh(b))b+=d;return b>=0&&b<bk().length?b:-1};
// ---------- Almacenamiento: IndexedDB por libros + lista ligera en localStorage ----------
const db=new Promise(r=>{try{const q=indexedDB.open('biblias',2);q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('b'))d.createObjectStore('b',{keyPath:'id'});if(!d.objectStoreNames.contains('bk'))d.createObjectStore('bk')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
const idbDone=tx=>new Promise(r=>{tx.oncomplete=r;tx.onerror=r;tx.onabort=r});
async function save(b){try{const d=await db;if(!d)return;const tx=d.transaction(['b','bk'],'readwrite'),sb=tx.objectStore('b'),sk=tx.objectStore('bk');
sb.put({id:b.id,name:b.name,split:1,books:b.books.map(x=>({name:x.name,k:x.k,has:!!x.has}))});b.books.forEach((x,i)=>{if(x.ch)sk.put(x.ch,b.id+'|'+i)});await idbDone(tx)}catch(e){}}
async function delDb(id){try{const d=await db;if(!d)return;const tx=d.transaction(['b','bk'],'readwrite');tx.objectStore('b').delete(id);tx.objectStore('bk').delete(IDBKeyRange.bound(id+'|',id+'|\uffff'));await idbDone(tx)}catch(e){}}
async function getBible(id){try{const d=await db;if(!d)return null;const m=await new Promise(r=>{const q=d.transaction('b').objectStore('b').get(id);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});if(!m)return null;
if(m.split)return{id:m.id,name:m.name,split:1,books:m.books.map(x=>({name:x.name,k:x.k,has:x.has,ch:null}))};m.legacy=true;return m}catch(e){return null}}
function ensureBook(i,b){b=b||bible;const x=b&&b.books[i];if(!x||x.ch)return Promise.resolve();if(x._p)return x._p;
return x._p=(async()=>{const d=await db;let ch=null;if(d)ch=await new Promise(r=>{const q=d.transaction('bk').objectStore('bk').get(b.id+'|'+i);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});x.ch=ch||[];x._p=null})()}
async function loadAllBooks(){const b=bible;if(!b||b.full)return;for(let i=0;i<b.books.length;i+=8){await Promise.all(b.books.slice(i,i+8).map((_,k)=>ensureBook(i+k,b)))}b.full=true}
async function loadAllMeta(){try{const d=await db;if(!d)return[];return await new Promise(r=>{const q=d.transaction('b').objectStore('b').getAll();q.onsuccess=()=>r(q.result.map(x=>({id:x.id,name:x.name})));q.onerror=()=>r([])})}catch(e){return[]}}
const saveMeta=()=>st('bmeta',JSON.stringify(bibles.map(b=>({id:b.id,name:b.name}))));
// ---------- Visor: una lectura continua por toda la Biblia (páginas de varios libros seguidos) ----------
const total=()=>segs.length?segs[segs.length-1].off+segs[segs.length-1].n:0;
const segOf=gi=>segs.find(s=>gi>=s.off&&gi<s.off+s.n)||null;
function pageAt(gi){const s=segOf(gi);return s?{s,pg:s.T.pages[gi-s.off],i:gi-s.off}:null}
function gIdx(b,c,v){const s=segs.find(x=>x.b==b);if(!s)return -1;const ci=s.T.cinfo[c];if(!ci)return -1;return s.off+ci.start+(v==null?0:Math.min(ci.n-1,ci.vp[v]||0))}
const css=()=>getComputedStyle(document.documentElement);
function colors(){const g=n=>css().getPropertyValue(n).trim();Object.assign(S,{fam:g('--font'),ink:g('--ink'),hd:g('--hd'),red:g('--red'),paper:g('--paper'),mut:g('--mut'),line:g('--line'),cvbg:g('--cvbg')})}
function sizes(){const aw=swEl.clientWidth,ah=swEl.clientHeight;wide=aw>=700&&aw/ah>1.25;cols=wide?2:1;document.documentElement.dataset.w=cols;
const pw=aw,ph=ah;colors();Object.assign(S,{pw,ph,cols,align:ta,vl,bname:bible.name,marks,fs:Math.max(15,Math.min(30,pw/(wide?46:21),ph/(wide?27:29)))*fz});lastSz=aw+'x'+ah}
const hlObj=()=>hlk?{k:hlk,w:hlW}:null;
const scaleFor=()=>Math.max(1,Math.min((window.devicePixelRatio||1)*1.4,Math.sqrt(3e6/(S.pw*S.ph)),3));
function paintCanvas(c){const sl=c.closest('.swiper-slide');if(!sl)return;const i=+sl.dataset.swiperSlideIndex,p=pageAt(i);if(!p)return;const sc=scaleFor();c.width=Math.round(S.pw*sc);c.height=Math.round(S.ph*sc);c.__d=i;paintPage(p.s.T,S,c.getContext('2d'),p.i,sc,hlObj())}
function paintAll(force){if(!sw)return;swc.querySelectorAll('canvas').forEach(c=>{const sl=c.closest('.swiper-slide');if(!force&&sl&&c.__d===+sl.dataset.swiperSlideIndex)return;paintCanvas(c)})}
const slideHtml=i=>`<div class="swiper-slide"><div class="swiper-zoom-container"><canvas></canvas></div></div>`;
function destroyViewer(){try{sw&&sw.destroy(true,true)}catch(e){}sw=null;swc.innerHTML='<div class="swiper-wrapper"></div>'}
const EFF={slide:{},fade:{effect:'fade',fadeEffect:{crossFade:true}},stack:{effect:'creative',creativeEffect:{limitProgress:1,prev:{shadow:true,translate:['-22%',0,-1],scale:.94,opacity:.55},next:{translate:['100%',0,0]}}}};
function createViewer(start){swc.innerHTML='<div class="swiper-wrapper"></div>';
sw=new Swiper(swc,Object.assign({initialSlide:start,speed:mv=='fade'?380:320,resistanceRatio:.6,threshold:6,longSwipesRatio:.22,touchStartPreventDefault:false,
virtual:{enabled:true,slides:new Array(total()).fill(1),renderSlide:slideHtml,addSlidesBefore:1,addSlidesAfter:2},zoom:{maxRatio:3,minRatio:1}},EFF[mv]));
sw.on('virtualUpdate',()=>paintAll());
sw.on('slideChange',()=>{cur=sw.activeIndex;sync();paintAll();edgeCheck()});
sw.on('slideChangeTransitionStart',()=>{if(uiOverlap()&&!panelOpen())document.body.classList.add('ui-hide')});
sw.on('touchStart',()=>touching=1);sw.on('touchEnd',()=>touching=0);
sw.on('zoomChange',(s,scale)=>{$('#zr').style.display=scale>1.02?'':'none'});
cur=start;paintAll()}
async function rebuild(b,tg,keepZoom){if(!bible)return;const my=++rbGen;await ensureBook(b);if(my!=rbGen)return;const z=keepZoom&&sw&&sw.zoom?sw.zoom.scale:1;
destroyViewer();sizes();const T=typeset(b,S);segs=[{b,off:0,n:T.pages.length,T}];
let start=Math.min(1,T.pages.length-1);if(tg&&tg.c!=null){const g=gIdx(b,tg.c,tg.v);if(g>=0)start=g}else if(tg&&tg.title)start=0;
createViewer(start);sync();if(tg&&tg.hl&&tg.v!=null)setTimeout(()=>showHl(tg.c,tg.v),500);zv();uiShow();
const bt=$('#boot');if(bt)bt.remove();if(z>1.02)setTimeout(()=>{if(sw&&sw.zoom)sw.zoom.in(z)},60);
setTimeout(()=>{growAfter();growBefore()},500)}
async function growAfter(){if(!sw||growing)return;const last=segs[segs.length-1],nb=nbk(last.b,1);if(nb<0)return;growing=1;const my=rbGen;await ensureBook(nb);if(my!=rbGen||!sw){growing=0;return}
const T=typeset(nb,S),n=T.pages.length;segs.push({b:nb,off:total(),n,T});sw.virtual.appendSlide(new Array(n).fill(1));growing=0}
async function growBefore(){if(!sw||growing)return;const first=segs[0],nb=nbk(first.b,-1);if(nb<0)return;if(touching||sw.animating){setTimeout(growBefore,250);return}growing=1;const my=rbGen;await ensureBook(nb);if(my!=rbGen||!sw){growing=0;return}
if(touching||sw.animating){growing=0;setTimeout(growBefore,250);return}
const T=typeset(nb,S),n=T.pages.length;segs.forEach(s=>s.off+=n);segs.unshift({b:nb,off:0,n,T});sw.virtual.prependSlide(new Array(n).fill(1));growing=0}
function edgeCheck(){if(cur<8)growBefore();if(total()-cur<10)growAfter()}
// ---------- Posición actual, historial y subrayados ----------
let svT=0,hT=0;
function sync(){const p=pageAt(cur);if(!p)return;B_=p.s.b;let pg=p.pg;if(pg.t!='C')pg=p.s.T.pages[1]||pg;if(pg.t!='C')return;
cvc={c:pg.c,v:pg.v0};$('#bkb').textContent=bk()[B_].name;$('#chb').textContent=pg.c+1;$('#vsb').textContent=pg.v0+1;
clearTimeout(svT);const id=bible.id,bi=B_,c=pg.c,v=pg.v0;svT=setTimeout(()=>st('pos_'+id,JSON.stringify({b:bi,c,v})),400);
clearTimeout(hT);hT=setTimeout(()=>recHist(id,bi,c,v),5000)}
function recHist(id,b,c,v){if(!bible||bible.id!=id)return;let l=[];try{l=JSON.parse(st('hs|'+id)||'[]')}catch(e){}const f=l[0];if(f&&f.b==b&&f.c==c){f.v=v;f.t=Date.now()}else l.unshift({b,c,v,t:Date.now()});st('hs|'+id,JSON.stringify(l.slice(0,80)))}
const mkKey=(b,c,v)=>b+'.'+c+'.'+v;
const saveMarks=()=>st('mk|'+bible.id,JSON.stringify(marks));
function setMark(b,c,v,patch){const k=mkKey(b,c,v),m=Object.assign({},marks[k],patch);if(!m.c&&!m.n)delete marks[k];else{m.t=Date.now();marks[k]=m}saveMarks();S.marks=marks;paintAll(true)}
// Resaltado de navegación: aparece completo y luego se borra de izquierda a derecha
let hlW=0,hlTimer=0,hlRaf=0;
const hlRefresh=()=>paintAll(true);
function cancelHl(){clearTimeout(hlTimer);cancelAnimationFrame(hlRaf);const had=!!hlk;hlk=null;hlW=0;if(had)hlRefresh()}
function holdHl(c,v){clearTimeout(hlTimer);cancelAnimationFrame(hlRaf);hlk=c+'.'+v;hlW=0;hlRefresh()}
function showHl(c,v){holdHl(c,v);hlTimer=setTimeout(()=>{const t0=performance.now(),D=1200;let last=0;const step=t=>{const p=clamp((t-t0)/D,0,1);if(t-last>40||p==1){last=t;hlW=p;if(p<1)hlRefresh()}if(p<1)hlRaf=requestAnimationFrame(step);else{hlk=null;hlW=0;hlRefresh()}};hlRaf=requestAnimationFrame(step)},2800)}
async function goTo(b,c,v){if(!bible||!bk()[b])return;await ensureBook(b);if(!bk()[b].ch[c])return;cancelHl();const gi=segs.find(s=>s.b==b)?gIdx(b,c,v):-1;
if(!sw||gi<0){rebuild(b,{c,v,hl:v!=null});return}const far=Math.abs(gi-cur)>4;sw.slideTo(gi,far?0:350);if(v!=null)setTimeout(()=>showHl(c,v),far?250:620)}
function jump(b,c,v){bstack.push({b:B_,c:cvc.c,v:cvc.v});$('#backb').style.display='';goTo(b,c,v)}
$('#backb').onclick=()=>{closeAll();const h=bstack.pop();if(!bstack.length)$('#backb').style.display='none';if(h)goTo(h.b,h.c,h.v)};
// ---------- Barras flotantes: si tapan el texto se ocultan solas; un toque en el centro las muestra ----------
let uiT=0;
const panelOpen=()=>!bible||$('#set').classList.contains('on')||$('#xr').classList.contains('on')||$('#hp').classList.contains('on')||$('#vm').classList.contains('on')||pop.style.display==='block'||res.style.display==='block'||$('#topbar').classList.contains('open')||$('#mdl').classList.contains('on')||$('#wz').classList.contains('on');
const uiOverlap=()=>S.fs*1.2<64||S.fs*2.5<76;
function uiShow(){document.body.classList.remove('ui-hide');clearTimeout(uiT);if(uiOverlap())uiT=setTimeout(uiTick,3600)}
function uiTick(){if(panelOpen()){uiT=setTimeout(uiTick,2000);return}document.body.classList.add('ui-hide')}
function uiToggle(){if(document.body.classList.contains('ui-hide'))uiShow();else if(!panelOpen())document.body.classList.add('ui-hide')}
// Toques en la página: bordes pasan de hoja, centro muestra/oculta barras; pulsación larga abre el menú del versículo
let pd=null,lpT=0,lpAt=0;
const zoomed=()=>sw&&sw.zoom&&sw.zoom.scale>1.02;
swEl.addEventListener('pointerdown',e=>{closeAll();pd={x:e.clientX,y:e.clientY,t:performance.now(),m:0};clearTimeout(lpT);if(!zoomed())lpT=setTimeout(()=>{if(pd&&!pd.m){pd.lp=1;lpAt=performance.now();verseAt(pd.x,pd.y)}},480)});
swEl.addEventListener('pointermove',e=>{if(pd&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>9){pd.m=1;clearTimeout(lpT)}});
swEl.addEventListener('pointerup',e=>{clearTimeout(lpT);const p=pd;pd=null;if(!p||p.m||p.lp||zoomed()||!sw||performance.now()-p.t>420)return;const r=swEl.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(x<.22)sw.slidePrev();else if(x>.78)sw.slideNext();else uiToggle()});
swEl.addEventListener('pointercancel',()=>{clearTimeout(lpT);pd=null});
swEl.addEventListener('contextmenu',e=>e.preventDefault());
function verseAt(cx,cy){const el=document.elementFromPoint(cx,cy),c=el&&el.closest?el.closest('canvas'):null;if(!c)return;const sl=c.closest('.swiper-slide');if(!sl)return;const r=c.getBoundingClientRect(),p=pageAt(+sl.dataset.swiperSlideIndex);if(!p)return;
const v=tsHit(p.pg,S,(cx-r.left)/r.width*S.pw,(cy-r.top)/r.height*S.ph);if(v>=0){if(navigator.vibrate)navigator.vibrate(12);openVm(p.s.b,p.pg.c,v)}}
const zv=()=>{const e=$('#zv');if(e)e.textContent=Math.round(fz*100)+'%'};
let lt;const relayout=force=>{clearTimeout(lt);lt=setTimeout(()=>{if(!bible||!sw)return;swEl.style.opacity=0;setTimeout(()=>{rebuild(B_,{c:cvc.c,v:cvc.v},true);requestAnimationFrame(()=>swEl.style.opacity=1)},170)},force?60:250)};
addEventListener('resize',()=>{const ae=document.activeElement;if(ae&&(ae.tagName=='INPUT'||ae.tagName=='SELECT'||ae.tagName=='TEXTAREA'))return;if(swEl.clientWidth+'x'+swEl.clientHeight!=lastSz)relayout()});
addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||!sw)return;if(e.key=='ArrowRight')sw.slideNext();if(e.key=='ArrowLeft')sw.slidePrev()});

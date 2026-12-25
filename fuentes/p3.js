// ---------- Paneles ----------
function closeAll(keep){if(keep!='set')$('#set').classList.remove('on');if(keep!='pop')closePop();if(keep!='xr')$('#xr').classList.remove('on');if(keep!='hp')$('#hp').classList.remove('on');if(keep!='vm')closeVm();
if(keep!='res'){res.style.display='none';if(document.activeElement===$('#q'))$('#q').blur();$('#topbar').classList.remove('open');$('#q').value=''}}
function openSearch(){closeAll('res');$('#topbar').classList.add('open');setTimeout(()=>$('#q').focus(),30)}
$('#sb').onclick=e=>{e.stopPropagation();if($('#topbar').classList.contains('open'))closeAll();else openSearch()};
$('#q').addEventListener('keydown',e=>{if(e.key=='Escape')closeAll()});
document.addEventListener('click',e=>{if(performance.now()-lpAt<700)return;if(!e.target.closest('#set,#topbar,#res,#pop,#botbar,#xr,#hp,#vm,#mdl'))closeAll()});
// Selectores flotantes (libro / capítulo / versículo) con lista pequeña
let popFor=null;
function showPop(h,w,btn,above){pop.innerHTML=h;pop.style.width=w+'px';const r=btn.getBoundingClientRect();pop.style.left=clamp(r.left+r.width/2-w/2,8,innerWidth-w-8)+'px';pop.style.bottom=above?(innerHeight-r.top+6)+'px':'';pop.style.display='block';const c=pop.querySelector('.cur');if(c)c.scrollIntoView({block:'center'})}
function openPop(kind,btn){if(!bible)return;closeAll('pop');if(popFor==kind){closePop();return}popFor=kind;document.querySelectorAll('#botbar .pill').forEach(x=>x.classList.toggle('on',x==btn));let h,w=270;
if(kind=='b'){w=230;h=order().map(i=>`<div class="it${i==B_?' cur':''}" data-bk="${i}">${esc(bk()[i].name)}</div>`).join('')}
else if(kind=='c')h='<div class="g">'+chs(B_).map(c=>`<span data-c="${c}" class="${c==cvc.c?'cur':''}">${c+1}</span>`).join('')+'</div>';
else h='<div class="g">'+Array.from({length:bk()[B_].ch[cvc.c].length},(_,v)=>`<span data-v="${v}" class="${v==cvc.v?'cur':''}">${v+1}</span>`).join('')+'</div>';
showPop(h,w,btn,false)}
function closePop(){popFor=null;pop.style.display='none';pop.style.bottom='';document.querySelectorAll('#botbar .pill').forEach(x=>x.classList.remove('on'))}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=e=>{e.stopPropagation();openPop(b.dataset.p,b)});
pop.onclick=e=>{const t=e.target.closest('[data-bk],[data-c],[data-v],[data-xb],[data-xv]');if(!t)return;const d=t.dataset;
if(d.xb!=null){xrF.b=d.xb;closePop();paintXr();return}if(d.xv!=null){xrF.v=d.xv;closePop();paintXr();return}
if(d.bk!=null){const b=+d.bk;ensureBook(b).then(()=>goTo(b,chs(b)[0]))}else if(d.c!=null)goTo(B_,+d.c);else goTo(B_,cvc.c,+d.v);closeAll()};
// ---------- Ajustes ----------
const SYS="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
const FONTS={'Fuente del sistema':SYS,'EB Garamond':"'EB Garamond',Georgia,serif",'Lora':"'Lora',Georgia,serif",'Atkinson Hyperlegible':"'Atkinson Hyperlegible',system-ui,sans-serif",'Georgia':"Georgia,serif"};
$('#fsel').innerHTML=Object.keys(FONTS).map(f=>`<option>${f}</option>`).join('');
const FONT_URL='/*FONTURL*/';
function ensureFontCss(){if(!document.getElementById('fcss')){const l=document.createElement('link');l.id='fcss';l.rel='stylesheet';l.href=FONT_URL;document.head.appendChild(l)}}
async function setFont(f,re){if(!FONTS[f])f='Fuente del sistema';$('#fsel').value=f;document.documentElement.style.setProperty('--font',FONTS[f]);st('fnt2',f);if(f!='Fuente del sistema'){ensureFontCss();try{await Promise.all([400,500,700].map(w=>document.fonts.load(w+' 16px '+FONTS[f].split(',')[0])))}catch(e){}}if(re)relayout()}
function setTheme(t,re){document.documentElement.dataset.theme=t;st('th',t);$('#thl').classList.toggle('pri',t=='light');$('#thd').classList.toggle('pri',t=='dark');if(re&&sw){colors();paintAll(true)}}
function setAlign(a,re){ta=a;st('ta',a);[['tj','justify'],['tl','left'],['tc','center']].forEach(([i,v])=>$('#'+i).classList.toggle('pri',v==a));if(re)relayout()}
function setVl(m,re){vl=m;st('vl',m);$('#vf').classList.toggle('pri',m!='line');$('#vlb').classList.toggle('pri',m=='line');if(re)relayout()}
function setOrd(o){ord=o;st('ord',o);$('#ob').classList.toggle('pri',o=='bib');$('#oa').classList.toggle('pri',o=='alpha')}
function setMv(m,re){mv=m;st('mv',m);$('#mvs').classList.toggle('pri',m=='slide');$('#mvf').classList.toggle('pri',m=='fade');$('#mvk').classList.toggle('pri',m=='stack');if(re)relayout(true)}
const zoom=d=>{fz=clamp(+(fz+d).toFixed(2),.7,2.4);st('fz',fz);zv();relayout()};
$('#fsel').onchange=e=>setFont(e.target.value,1);
$('#thl').onclick=()=>setTheme('light',1);$('#thd').onclick=()=>setTheme('dark',1);
$('#fm').onclick=()=>zoom(-.1);$('#fp').onclick=()=>zoom(.1);
$('#tl').onclick=()=>setAlign('left',1);$('#tc').onclick=()=>setAlign('center',1);$('#tj').onclick=()=>setAlign('justify',1);
$('#vf').onclick=()=>setVl('flow',1);$('#vlb').onclick=()=>setVl('line',1);
$('#mvs').onclick=()=>setMv('slide',1);$('#mvf').onclick=()=>setMv('fade',1);$('#mvk').onclick=()=>setMv('stack',1);
$('#ob').onclick=()=>setOrd('bib');$('#oa').onclick=()=>setOrd('alpha');
$('#gear').onclick=e=>{e.stopPropagation();const on=$('#set').classList.contains('on');closeAll('set');$('#set').classList.toggle('on',!on)};
$('#zr').onclick=()=>{if(sw&&sw.zoom)sw.zoom.out()};
function purgeKeys(id){try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&(k.indexOf('lay|'+id+'|')==0||k=='mk|'+id||k=='hs|'+id||k=='pos_'+id))localStorage.removeItem(k)}}catch(e){}}
$('#del').onclick=async()=>{if(!bible)return;if(!confirm('¿Eliminar «'+bible.name+'» de este dispositivo?'))return;const id=bible.id;bibles=bibles.filter(b=>b.id!=id);await delDb(id);saveMeta();purgeKeys(id);bible=null;rbGen++;destroyViewer();$('#set').classList.remove('on');fillVs();
if(bibles.length)useBible(bibles.length-1);else{document.body.classList.add('nob');$('#empty').style.display='flex';['#bkb','#chb','#vsb'].forEach(s=>$(s).textContent='')}};
function fillVs(){$('#vs').innerHTML=bibles.map((b,i)=>`<option value="${i}">${esc(b.name)}</option>`).join('')}
$('#vs').onchange=e=>useBible(+e.target.value);
document.addEventListener('gesturestart',e=>e.preventDefault());
try{if(Math.min(screen.width,screen.height)<480&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('portrait').catch(()=>{})}catch(e){}
// ---------- Búsqueda con autocompletado ----------
let qt;
$('#q').oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>search(),120)};
$('#q').onfocus=()=>closeAll('res');
$('#q').onkeydown=e=>{if(e.key=='Enter'){const f=res.querySelector('[data-b]');if(f)f.click()}};
function textSearch(t){if(!idx){idx=[];bk().forEach((bo,b)=>bo.ch.forEach((ch,c)=>ch&&ch.forEach((x,v)=>x&&idx.push([b,c,v,norm(x)]))))}
const ts=norm(t).split(/\s+/);let n=0,h='';for(const[b,c,v,x]of idx){if(ts.every(w=>x.includes(w))){n++;if(n<=60)h+=`<div data-b="${b}" data-c="${c}" data-v="${v}"><b>${esc(bk()[b].name)} ${c+1}:${v+1}</b> ${esc(bk()[b].ch[c][v].slice(0,140))}</div>`}}
return h?(h+(n>60?`<div>${n} coincidencias; se muestran 60.</div>`:'')):'<div>Sin resultados</div>'}
function search(forceText){const t=$('#q').value.trim();if(!t||!bible){res.style.display='none';return}
if(!bible.full){res.innerHTML='<div><small>Preparando búsqueda…</small></div>';res.style.display='block';loadAllBooks().then(()=>search(forceText));return}let h='';
const nb=order().map(i=>[i,norm(bk()[i].name).replace(/\s+/g,'')]),nt=norm(t).replace(/\s+/g,'');
const m=t.match(/^((?:\d\s*)?[^\d:.,]+?)\s*(\d+)(?:\s*[:.,]\s*(\d+))?$/);
if(!forceText&&m){const n=norm(m[1]).replace(/\s+/g,''),f=nb.find(([i,x])=>x.startsWith(n))||(n.length>2&&nb.find(([i,x])=>x.includes(n)));
if(f){const b=f[0],c=+m[2]-1,v=m[3]?+m[3]-1:null;if(bk()[b].ch[c]&&(v==null||bk()[b].ch[c][v]))h=`<div data-b="${b}" data-c="${c}" data-v="${v==null?'':v}"><b>Ir a ${esc(bk()[b].name)} ${c+1}${v!=null?':'+(v+1):''}</b></div>`}}
if(!h&&!forceText){const wd=i=>norm(bk()[i].name).replace(/\./g,' ').split(/\s+/).filter(Boolean);let ms=nb.filter(([i,x])=>x.startsWith(nt));ms=ms.concat(nb.filter(([i,x])=>!x.startsWith(nt)&&wd(i).some(w=>w.length>1&&w.startsWith(nt))));if(!ms.length&&nt.length>2)ms=nb.filter(([i,x])=>x.includes(nt));
if(ms.length){h=ms.slice(0,8).map(([i])=>`<div class="sg" data-b="${i}" data-c="${chs(i)[0]}" data-v="" data-fill="1"><b>${esc(bk()[i].name)}</b><span class="ac" data-ac="${i}" title="Autocompletar">{{i:arrow-up-left}}</span></div>`).join('');
const ex=ms.find(([i,x])=>x==nt);if(ex)h+=`<div class="chips">${chs(ex[0]).map(c=>`<span data-ch="${c}" data-b="${ex[0]}">${c+1}</span>`).join('')}</div>`;
h+=`<div data-txt="1">Buscar «${esc(t)}» en todo el texto</div>`}}
if(!h)h=textSearch(t);res.innerHTML=h;res.style.display='block'}
res.onclick=e=>{const ac=e.target.closest('[data-ac]');if(ac){e.stopPropagation();$('#q').value=bk()[+ac.dataset.ac].name+' ';search();$('#q').focus();return}const x=e.target.closest('[data-txt]');if(x){res.innerHTML=textSearch($('#q').value.trim());return}
const ch=e.target.closest('[data-ch]');if(ch){jump(+ch.dataset.b,+ch.dataset.ch);closeAll();return}
const d=e.target.closest('[data-b]');if(!d)return;jump(+d.dataset.b,+d.dataset.c,d.dataset.v===''?null:+d.dataset.v);
if(d.dataset.fill){$('#q').value=bk()[+d.dataset.b].name+' ';search()}else closeAll()};
// ---------- Conexiones (referencias cruzadas de OpenBible.info) con filtros en listas pequeñas ----------
const xc={};let xrBk=-1,xrRows=[],xrF={b:'',v:''};
const refLbl=(b,c,v,ec,ev)=>`${bk()[b].name} ${c}:${v}${ec?'-'+(ec!=c?ec+':':'')+ev:''}`;
async function openXr(){if(!bible)return;const k=bk()[B_].k,box=$('#xr');closeAll('xr');box.classList.add('on');await loadAllBooks();xrF={b:'',v:''};
$('#xrt').textContent=`Conexiones · ${bk()[B_].name} ${cvc.c+1}`;const L=$('#xrl');
if(k<0){L.innerHTML='<div class="r"><small>Este libro no tiene referencias cruzadas.</small></div>';xrRows=[];paintXr();return}
if(!xc[k]){L.innerHTML='<div class="r"><small>Cargando…</small></div>';try{const r=await fetch('xref/'+k+'.json');if(!r.ok)throw 0;xc[k]=await r.json()}catch(e){L.innerHTML='<div class="r"><small>Las conexiones están disponibles en la app instalada (Android), donde los datos vienen incluidos.</small></div>';return}}
const cd=xc[k][cvc.c+1]||{},rows=[];xrBk=B_;
Object.keys(cd).map(Number).sort((a,b)=>a-b).forEach(v=>cd[v].forEach(r=>{const tb=kmap[r[0]];if(tb!=null&&bk()[tb].ch[r[1]-1]&&bk()[tb].ch[r[1]-1][r[2]-1])rows.push({v,tb,tc:r[1],tv:r[2],ec:r[3],ev:r[4]})}));
xrRows=rows;paintXr()}
function paintXr(){let r=xrRows.filter(x=>(xrF.b===''||x.tb==+xrF.b)&&(xrF.v===''||x.v==+xrF.v));const n=r.length;r=r.slice(0,200);
$('#xrbb').textContent=xrF.b===''?'Todos los libros':bk()[+xrF.b].name;$('#xrvb').textContent=xrF.v===''?'Todos los versículos':'Versículo '+xrF.v;
$('#xrl').innerHTML=n?r.map(x=>`<div class="r" data-i="${xrRows.indexOf(x)}"><small>${esc(bk()[xrBk].name)} ${cvc.c+1}:${x.v} →</small><b>${esc(refLbl(x.tb,x.tc,x.tv,x.ec,x.ev))}</b><i>${esc((bk()[x.tb].ch[x.tc-1][x.tv-1]||'').slice(0,110))}</i></div>`).join('')+(n>200?`<div class="r"><small>${n} conexiones; se muestran 200.</small></div>`:''):'<div class="r"><small>Este capítulo no tiene conexiones.</small></div>'}
function openXrPop(kind,btn){if(popFor==kind){closePop();return}closePop();popFor=kind;let h,w;
if(kind=='xb'){w=240;const cnt={};xrRows.forEach(r=>cnt[r.tb]=(cnt[r.tb]||0)+1);h=`<div class="it${xrF.b===''?' cur':''}" data-xb="">Todos los libros (${xrRows.length})</div>`+Object.keys(cnt).map(Number).sort((a,b)=>cnt[b]-cnt[a]).map(b=>`<div class="it${xrF.b==b?' cur':''}" data-xb="${b}">${esc(bk()[b].name)} (${cnt[b]})</div>`).join('')}
else{w=270;const vs=[...new Set(xrRows.map(r=>r.v))];h=`<div class="it${xrF.v===''?' cur':''}" data-xv="">Todos los versículos</div><div class="g">`+vs.map(v=>`<span data-xv="${v}" class="${xrF.v==v?'cur':''}">${v}</span>`).join('')+'</div>'}
showPop(h,w,btn,true)}
$('#xrbb').onclick=e=>{e.stopPropagation();openXrPop('xb',e.currentTarget)};$('#xrvb').onclick=e=>{e.stopPropagation();openXrPop('xv',e.currentTarget)};
$('#xrl').onclick=e=>{const t=e.target.closest('[data-i]');if(!t)return;const x=xrRows[+t.dataset.i];jump(x.tb,x.tc-1,x.tv-1);closeAll()};
$('#xrb').onclick=e=>{e.stopPropagation();$('#xr').classList.contains('on')?closeAll():openXr()};$('#xrx').onclick=()=>closeAll();
// ---------- Historial de lectura y marcas ----------
let hpTab=0;
const rel=t=>{const d=(Date.now()-t)/1000;if(d<60)return 'ahora';if(d<3600)return 'hace '+Math.floor(d/60)+' min';if(d<86400)return 'hace '+Math.floor(d/3600)+' h';if(d<172800)return 'ayer';return new Date(t).toLocaleDateString('es')};
const getHs=()=>{try{return JSON.parse(st('hs|'+bible.id)||'[]')}catch(e){return[]}};
function openHp(tab){if(!bible)return;if($('#hp').classList.contains('on')&&tab==null){closeAll();return}closeAll('hp');if(tab!=null)hpTab=tab;$('#hp').classList.add('on');paintHp()}
async function paintHp(){const L=$('#hpl');$('#hpt1').classList.toggle('on',hpTab==0);$('#hpt2').classList.toggle('on',hpTab==1);$('#hpc').style.display=hpTab==0?'':'none';
if(hpTab==0){const l=getHs();L.innerHTML=l.length?l.map((x,i)=>bk()[x.b]?`<div class="r hr" data-b="${x.b}" data-c="${x.c}" data-v="${x.v}"><div><b>${esc(bk()[x.b].name)} ${x.c+1}:${x.v+1}</b><small>${rel(x.t)}</small></div><span class="rx" data-del="${i}" title="Quitar">{{i:xmark}}</span></div>`:'').join(''):'<div class="r"><small>Aún no hay historial: aparecerá lo que vayas leyendo.</small></div>';return}
const ks=Object.keys(marks).sort((a,b)=>marks[b].t-marks[a].t);for(const k of ks)await ensureBook(+k.split('.')[0]);
L.innerHTML=ks.length?ks.map(k=>{const[b,c,v]=k.split('.').map(Number),m=marks[k],tx=(bk()[b].ch&&bk()[b].ch[c]&&bk()[b].ch[c][v])||'';return `<div class="r" data-b="${b}" data-c="${c}" data-v="${v}"><b><span class="dot" style="background:${MC[m.c]||'var(--mut)'}"></span>${esc(bk()[b].name)} ${c+1}:${v+1}</b><i>${esc(tx.slice(0,110))}</i>${m.n?`<em>${esc(m.n.slice(0,160))}</em>`:''}</div>`}).join(''):'<div class="r"><small>Aún no hay subrayados ni notas. Mantén pulsado un versículo para marcarlo.</small></div>'}
$('#hpl').onclick=e=>{const dx=e.target.closest('[data-del]');if(dx){e.stopPropagation();const l=getHs();l.splice(+dx.dataset.del,1);st('hs|'+bible.id,JSON.stringify(l));paintHp();return}
const r=e.target.closest('[data-b]');if(!r)return;jump(+r.dataset.b,+r.dataset.c,+r.dataset.v);closeAll()};
$('#hpc').onclick=()=>{if(!bible||!getHs().length)return;if(confirm('¿Borrar todo el historial de lectura?')){st('hs|'+bible.id,'[]');paintHp()}};
$('#hpt1').onclick=()=>{hpTab=0;paintHp()};$('#hpt2').onclick=()=>{hpTab=1;paintHp()};$('#hpx').onclick=()=>closeAll();
$('#hsb').onclick=e=>{e.stopPropagation();openHp()};
// ---------- Menú del versículo: subrayado de colores, nota y copiar ----------
let vmSel=null;
const vmVerse=()=>vmSel&&bk()[vmSel.b].ch[vmSel.c][vmSel.v]||'';
function vmColors(cc){document.querySelectorAll('#vmc .cc').forEach(x=>x.classList.toggle('sel',x.dataset.k==cc))}
function openVm(b,c,v){closeAll('vm');vmSel={b,c,v};const m=marks[mkKey(b,c,v)]||{};holdHl(c,v);$('#vmt').textContent=`${bk()[b].name} ${c+1}:${v+1}`;$('#vms').textContent=vmVerse().slice(0,170);$('#vmn').value=m.n||'';vmColors(m.c);$('#vm').classList.add('on')}
function closeVm(){const sel=vmSel;if(!sel)return;vmSel=null;const k=mkKey(sel.b,sel.c,sel.v),old=(marks[k]||{}).n||'',n=$('#vmn').value.trim();if(n!==old)setMark(sel.b,sel.c,sel.v,{n:n||undefined});$('#vm').classList.remove('on');cancelHl()}
$('#vmc').onclick=e=>{const x=e.target.closest('.cc');if(!x||!vmSel)return;const k=x.dataset.k,c0=(marks[mkKey(vmSel.b,vmSel.c,vmSel.v)]||{}).c,nv=(k==='x'||k===c0)?undefined:k;setMark(vmSel.b,vmSel.c,vmSel.v,{c:nv});vmColors(nv)};
$('#vmsave').onclick=()=>closeAll();
$('#vmdel').onclick=()=>{if(!vmSel)return;$('#vmn').value='';setMark(vmSel.b,vmSel.c,vmSel.v,{n:undefined})};
$('#vmcopy').onclick=()=>{if(!vmSel)return;const t=`«${vmVerse()}» — ${bk()[vmSel.b].name} ${vmSel.c+1}:${vmSel.v+1}`;try{navigator.clipboard.writeText(t)}catch(e){}$('#vmcopy').classList.add('pri');setTimeout(()=>$('#vmcopy').classList.remove('pri'),900)};
$('#vmx').onclick=()=>closeAll();

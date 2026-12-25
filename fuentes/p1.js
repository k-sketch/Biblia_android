const $=s=>document.querySelector(s);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const SP='Génesis,Éxodo,Levítico,Números,Deuteronomio,Josué,Jueces,Rut,1 Samuel,2 Samuel,1 Reyes,2 Reyes,1 Crónicas,2 Crónicas,Esdras,Nehemías,Ester,Job,Salmos,Proverbios,Eclesiastés,Cantares,Isaías,Jeremías,Lamentaciones,Ezequiel,Daniel,Oseas,Joel,Amós,Abdías,Jonás,Miqueas,Nahúm,Habacuc,Sofonías,Hageo,Zacarías,Malaquías,Mateo,Marcos,Lucas,Juan,Hechos,Romanos,1 Corintios,2 Corintios,Gálatas,Efesios,Filipenses,Colosenses,1 Tesalonicenses,2 Tesalonicenses,1 Timoteo,2 Timoteo,Tito,Filemón,Hebreos,Santiago,1 Pedro,2 Pedro,1 Juan,2 Juan,3 Juan,Judas,Apocalipsis'.split(',');
const OS='Gen,Exod,Lev,Num,Deut,Josh,Judg,Ruth,1Sam,2Sam,1Kgs,2Kgs,1Chr,2Chr,Ezra,Neh,Esth,Job,Ps,Prov,Eccl,Song,Isa,Jer,Lam,Ezek,Dan,Hos,Joel,Amos,Obad,Jonah,Mic,Nah,Hab,Zeph,Hag,Zech,Mal,Matt,Mark,Luke,John,Acts,Rom,1Cor,2Cor,Gal,Eph,Phil,Col,1Thess,2Thess,1Tim,2Tim,Titus,Phlm,Heb,Jas,1Pet,2Pet,1John,2John,3John,Jude,Rev'.split(',');
const US='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const EN='Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalms,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation'.split(',');
const ENN=EN.map(x=>x.toLowerCase());
const canonEn=n=>ENN.indexOf(n.toLowerCase().replace(/^iii /,'3 ').replace(/^ii /,'2 ').replace(/^i /,'1 ').replace(/ of john$/,'').replace('song of songs','song of solomon'));
function ensureK(b){b.books.forEach((x,i)=>{if(x.k==null){let k=canonEn(x.name);if(k<0){const n=norm(x.name);k=SP.findIndex(s=>norm(s)==n)}if(k<0&&(b.books.length==66||b.books.length==39))k=i;if(k<0&&b.books.length==27)k=39+i;x.k=k}if(x.has==null&&x.ch)x.has=x.ch.some(c=>c&&c.length)});return b}
// ---------- Compositor de páginas (canvas): una o dos columnas por página ----------
const MC={y:'#f2c94c',g:'#5fbf6e',b:'#5aa7e8',p:'#ee6f9a',v:'#a97ae0'};
const TS={ctx:document.createElement('canvas').getContext('2d'),wc:new Map(),key:''};
function tsM(S){const fs=S.fs,padX=Math.round(fs*1.3),gap=Math.round(fs*1.8),cols=S.cols,colW=(S.pw-2*padX-(cols-1)*gap)/cols,lh=Math.round(fs*1.5),padT=Math.round(fs*1.2),padB=Math.round(fs*2.5);return{lh,padX,padT,padB,gap,cols,colW,cap:Math.max(3,Math.floor((S.ph-padT-padB)/lh))}}
function tsWidth(S,txt,bold){const k=(bold?'b|':'n|')+txt;let w=TS.wc.get(k);if(w==null){TS.ctx.font=bold?`700 ${S.fs*.62}px ${S.fam}`:`400 ${S.fs}px ${S.fam}`;w=TS.ctx.measureText(txt).width;TS.wc.set(k,w)}return w}
// Compone un capítulo: reparte sus versículos en líneas y páginas
function tsChapter(bkx,c,S){const M=tsM(S),cw=M.colW,spW=tsWidth(S,' ',false),vs=bkx.ch[c],L=[];let line={t:[],w:0};
const flush=last=>{if(line.t.length){line.last=last;L.push(line)}line={t:[],w:0}};
for(let v=0;v<vs.length;v++){const txt=vs[v];if(!txt)continue;if(S.vl=='line'&&line.t.length)flush(true);
const words=txt.split(/\s+/).filter(Boolean);
words.forEach((wd,i)=>{const tok={s:wd,v,w:tsWidth(S,wd,false)};if(i==0){tok.num=String(v+1);tok.nw=tsWidth(S,tok.num,true)+S.fs*.1;tok.w+=tok.nw}
while(tok.w>cw&&tok.s.length>2){let cut=tok.s.length-1,piece=tok.s.slice(0,cut);while(cut>1&&tsWidth(S,piece,false)+(tok.nw||0)>cw){cut--;piece=tok.s.slice(0,cut)}
const head={s:piece,v,w:tsWidth(S,piece,false)+(tok.nw||0),num:tok.num,nw:tok.nw,glue:1};if(line.t.length&&line.w+spW+head.w>cw)flush(false);line.t.push(head);line.w+=head.w+(line.t.length>1?spW:0);flush(false);tok.s=tok.s.slice(cut);tok.w=tsWidth(S,tok.s,false);delete tok.num;delete tok.nw}
const need=(line.t.length?spW:0)+tok.w;if(line.w+need>cw&&line.t.length)flush(false);line.w+=(line.t.length?spW:0)+tok.w;line.t.push(tok)})}
flush(true);
L.forEach(l=>{const n=l.t.length,sum=l.t.reduce((a,t)=>a+t.w,0),base=sum+spW*(n-1);let x=M.padX,gap=spW;
if(S.align=='center')x=M.padX+(cw-base)/2;else if(S.align=='justify'&&!l.last&&n>1&&base>cw*.6)gap=spW+(cw-base)/(n-1);
l.t.forEach(t=>{t.x=x;x+=t.w+(t.glue?0:gap)})});
const pg=[],vp=[];let p=0,i=0;
while(i<L.length||p==0){const room=(M.cap-(p==0?2:0))+(M.cols-1)*M.cap,ls=L.slice(i,i+room);i+=room;
let v0=1e9,v1=-1;ls.forEach(l=>l.t.forEach(t=>{if(t.v<v0)v0=t.v;if(t.v>v1)v1=t.v;if(t.num!=null&&vp[t.v]==null)vp[t.v]=p}));
if(v1<0){v0=0;v1=0}
pg.push({lines:ls,v0,v1});p++;if(i>=L.length)break}
return{pg,vp}}
const tsHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)};
// Reparte un libro en páginas (portada + capítulos). La paginación se guarda en caché: al volver a abrirlo solo se componen las páginas que se ven
function typeset(b,S){const key=S.fam+'|'+S.fs;if(TS.key!=key){TS.wc.clear();TS.key=key}
const bkx=bible.books[b],cl=[];bkx.ch.forEach((v,i)=>{if(v&&v.length)cl.push(i)});
const sig=tsHash([S.pw,S.ph,Math.round(S.fs*100),S.fam,S.align,S.vl,S.cols].join('|')),ckey='lay|'+bible.id+'|'+b+'|'+sig,pre='lay|'+bible.id+'|';
let cache=null;try{cache=JSON.parse(localStorage.getItem(ckey))}catch(e){}
if(cache&&(!cache.n||cache.n.length!=cl.length))cache=null;
const pages=[{t:'T',name:bkx.name,n:cl.length,b}],cinfo={},T={pages,cinfo,done:{},b};
const store={n:[],vp:[],v0:[],v1:[]};
cl.forEach((c,j)=>{
if(cache){const n=cache.n[j],v0s=cache.v0[j],v1s=cache.v1[j];cinfo[c]={start:pages.length,n,vp:cache.vp[j]};for(let p=0;p<n;p++)pages.push({t:'C',b,c,p,lines:null,v0:v0s[p],v1:v1s[p],name:bkx.name});return}
const r=tsChapter(bkx,c,S),n=r.pg.length;T.done[c]=1;
cinfo[c]={start:pages.length,n,vp:r.vp};r.pg.forEach((x,p)=>pages.push({t:'C',b,c,p,lines:x.lines,v0:x.v0,v1:x.v1,name:bkx.name}));
store.n.push(n);store.vp.push(r.vp);store.v0.push(r.pg.map(x=>x.v0));store.v1.push(r.pg.map(x=>x.v1))});
if(!cache){try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&k.indexOf(pre+b+'|')==0&&k!==ckey)localStorage.removeItem(k)}localStorage.setItem(ckey,JSON.stringify(store))}catch(e){}}
T.cached=!!cache;
// compone un capítulo bajo demanda (cuando se dibuja una de sus páginas)
T.fill=c=>{if(T.done[c])return;T.done[c]=1;const r=tsChapter(bkx,c,S),ci=cinfo[c];
if(r.pg.length!=ci.n){try{localStorage.removeItem(ckey)}catch(e){}T.stale=true;return}
r.pg.forEach((x,p)=>{const pg=pages[ci.start+p];if(pg)pg.lines=x.lines})};
return T}
// Qué versículo hay en un punto de la página (x,y en coordenadas de página); -1 si no hay texto
function tsHit(pg,S,x,y){if(!pg||pg.t!='C'||!pg.lines)return -1;const M=tsM(S),col=M.cols==2&&x>S.pw/2?1:0,y0=M.padT+(pg.p==0?M.lh*2:0),room1=M.cap-(pg.p==0?2:0),ri=Math.floor((y-(col==0?y0:M.padT))/M.lh);if(ri<0)return -1;
const li=col==0?ri:room1+ri,l=pg.lines[li];if(!l||(col==0&&ri>=room1))return -1;const lx=x-col*(M.colW+M.gap);let best=null,bd=1e9;l.t.forEach(t=>{const d=lx<t.x?t.x-lx:(lx>t.x+t.w?lx-t.x-t.w:0);if(d<bd){bd=d;best=t}});return best&&bd<M.colW*.5?best.v:-1}
// Portada de cada libro: minimalista y con los colores del tema
function drawCover(ctx,pg,S){const W=S.pw,H=S.ph,fs=S.fs;ctx.fillStyle=S.cvbg;ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='alphabetic';
const m=Math.round(Math.min(W,H)*.06);ctx.strokeStyle=S.mut;ctx.globalAlpha=.35;ctx.lineWidth=1;ctx.strokeRect(m+.5,m+.5,W-2*m-1,H-2*m-1);ctx.globalAlpha=1;
let px=fs*2.2;const fit=()=>{ctx.font=`500 ${px}px ${S.fam}`;return ctx.measureText(pg.name).width};while(fit()>W*.7&&px>fs)px-=1;
ctx.fillStyle=S.ink;ctx.fillText(pg.name,W/2,H*.43);ctx.fillStyle=S.hd;ctx.fillRect(W/2-fs*1.4,H*.43+fs*.85,fs*2.8,2);
ctx.fillStyle=S.mut;ctx.font=`400 ${fs*.9}px ${S.fam}`;ctx.fillText(S.bname||'',W/2,H*.43+fs*2.4);
ctx.globalAlpha=.8;ctx.font=`italic 400 ${fs*.8}px ${S.fam}`;ctx.fillText(pg.n+(pg.n==1?' capítulo':' capítulos'),W/2,H*.43+fs*3.6);ctx.globalAlpha=1}
// Dibuja una página (sc = escala del lienzo, hl = resaltado de navegación {k,w}, S.marks = subrayados y notas)
function drawPage(ctx,pg,S,sc,hl){const M=tsM(S),fs=S.fs,W=S.pw,H=S.ph;ctx.save();ctx.scale(sc,sc);
if(pg.t=='T'){drawCover(ctx,pg,S);ctx.restore();return}
ctx.fillStyle=S.paper;ctx.fillRect(0,0,W,H);ctx.textBaseline='alphabetic';
if(!pg.lines){ctx.restore();return}
ctx.textAlign='left';const y0=M.padT+(pg.p==0?M.lh*2:0),room1=M.cap-(pg.p==0?2:0);
if(pg.p==0){ctx.fillStyle=S.hd;ctx.font=`700 ${fs*1.05}px ${S.fam}`;ctx.fillText((pg.name+' · Capítulo '+(pg.c+1)).toUpperCase(),M.padX,M.padT+M.lh*.8);ctx.fillStyle=S.line;ctx.fillRect(M.padX,M.padT+M.lh*1.15,M.colW,1)}
if(M.cols==2){ctx.fillStyle=S.line;ctx.fillRect(W/2-.5,M.padT,1,M.cap*M.lh)}
const pos=i=>{const col=i<room1?0:1,row=col?i-room1:i;return{ox:col*(M.colW+M.gap),y:(col?M.padT:y0)+row*M.lh}};
const hk=hl&&hl.k?hl.k.split('.'):null,hv=hk&&hk[0]==String(pg.c)?+hk[1]:-1;
if(hv>=0){ctx.save();ctx.beginPath();ctx.rect((hl.w||0)*W,0,W,H);ctx.clip();ctx.fillStyle='rgba(255,208,64,.55)';
pg.lines.forEach((l,i)=>{const{ox,y}=pos(i);let a=null;l.t.forEach((t,j)=>{if(t.v==hv){if(a==null)a=t.x;const n=l.t[j+1];if(!(n&&n.v==hv)){ctx.fillRect(ox+a-2,y+M.lh*.1,t.x+t.w-a+4,M.lh*.82);a=null}}})});ctx.restore()}
pg.lines.forEach((l,i)=>{const{ox,y}=pos(i),by=y+M.lh*.72;
l.t.forEach(t=>{let x=ox+t.x;if(t.num!=null){ctx.fillStyle=S.hd;ctx.font=`700 ${fs*.62}px ${S.fam}`;ctx.fillText(t.num,x,by-fs*.34);x+=t.nw}
ctx.fillStyle=S.ink;ctx.font=`400 ${fs}px ${S.fam}`;ctx.fillText(t.s,x,by)})});
// subrayados de colores y marca de nota
const mk=S.marks;if(mk)pg.lines.forEach((l,i)=>{const{ox,y}=pos(i);let a=null,cv=null;l.t.forEach((t,j)=>{const m=mk[pg.b+'.'+pg.c+'.'+t.v],n=l.t[j+1],same=n&&n.v==t.v;
if(m&&m.c){if(a==null){a=t.x;cv=m.c}if(!same){ctx.fillStyle=MC[cv]||MC.y;ctx.fillRect(ox+a,y+M.lh*.86,t.x+t.w-a,2.5);a=null}}else a=null;
if(m&&m.n&&t.num!=null){const s=fs*.42,nx=ox+t.x+t.nw,ny=y+fs*.04;ctx.fillStyle=MC[m.c]||S.hd;ctx.fillRect(nx,ny,s,s*.8);ctx.fillStyle=S.paper;ctx.fillRect(nx+s*.18,ny+s*.2,s*.64,1);ctx.fillRect(nx+s*.18,ny+s*.45,s*.4,1)}})});
ctx.fillStyle=S.mut;ctx.font=`400 ${fs*.7}px ${S.fam}`;ctx.textAlign='right';ctx.fillText(pg.name+' '+(pg.c+1)+' · '+(pg.v0==pg.v1?(pg.v0+1):(pg.v0+1)+'–'+(pg.v1+1)),W-M.padX,H-fs*.95);ctx.restore()}
// Dibuja una página llenando antes lo que falte del capítulo
function paintPage(T,S,ctx,i,sc,hl){const pg=T.pages[i];if(!pg)return;if(pg.t=='C'&&!pg.lines){T.fill(pg.c);if(T.stale&&!T.sr){T.sr=1;setTimeout(()=>{if(typeof rebuild=='function'&&bible)rebuild(B_,{c:cvc.c,v:cvc.v})},30)}}drawPage(ctx,pg,S,sc,hl)}

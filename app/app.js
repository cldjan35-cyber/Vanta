{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const de=(n,d=1)=>Number(n).toLocaleString('de-DE',{maximumFractionDigits:d});
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:null};
const ACC='#2ef2c4',HI='#ff5d6c',LO='#ffb547';
const I={home:'<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',track:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',health:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',book:'<path d="M5 4h10a4 4 0 014 4v12H9a4 4 0 01-4-4z"/><path d="M5 16a4 4 0 014-4h10"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',back:'<path d="M15 5l-7 7 7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',bell:'<path d="M6 16v-5a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 004 0"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',scale:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 10a4 4 0 018 0M12 10l1.6-2.2"/>',dumb:'<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'};
const ic=(k,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const chev='<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>';
const pad=n=>String(n).padStart(2,'0');
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>isoD(new Date());
const nowHM=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const addMin=(hm,m)=>{const[h,mi]=hm.split(':').map(Number),t=(h*60+mi+m)%1440;return pad(Math.floor(t/60))+':'+pad(t%60)};
const minDiff=(a,b)=>{const f=x=>{const[h,m]=x.split(':').map(Number);return h*60+m};return f(a)-f(b)};
const fD=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';
const fDs=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.':'';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const WD='SoMoDiMiDoFrSa',dayTxt=d=>d.length===7?'täglich':[1,2,3,4,5,6,0].filter(x=>d.includes(x)).map(x=>WD.substr(x*2,2)).join(', ');

const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),isInst=()=>!!(navigator.standalone||matchMedia('(display-mode: standalone)').matches);
/* ---------- Speicher (nur auf diesem Gerät) ---------- */
const KEY='vanta_athlete_v1';
const blank=()=>({profile:null,intakes:[],done:{},log:[],weights:[],bp:[],diary:[],labs:[],events:[],prs:[],plans:[],workouts:[],active:null,ci:{},settings:{notif:false},demo:false});
let D=blank();
try{const r=localStorage.getItem(KEY);if(r)D=Object.assign(blank(),JSON.parse(r))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){toast('Speichern fehlgeschlagen – Speicher voll?')}}
function addLog(text,sub){D.log.unshift({ts:new Date().toISOString(),text,sub});D.log=D.log.slice(0,400)}

/* ---------- Laborwerte-Katalog (Standardwerte, Referenz bitte vom eigenen Labor übernehmen) ---------- */
const MK=[
 ['Blutbild','hkt','Hämatokrit','%',40,50,'Anteil der roten Blutkörperchen am Blutvolumen. Wird u. a. vom Flüssigkeitshaushalt beeinflusst.'],
 ['Blutbild','hb','Hämoglobin','g/dl',13.5,17.5,'Roter Blutfarbstoff, transportiert Sauerstoff.'],
 ['Blutbild','leuko','Leukozyten','/nl',4,10,'Weiße Blutkörperchen, Teil des Immunsystems. Steigen z. B. bei Infekten.'],
 ['Blutbild','fer','Ferritin','ng/ml',30,400,'Speicherform von Eisen. Spiegelt die Eisenreserven wider, steigt aber auch bei Entzündungen.'],
 ['Lipide','chol','Gesamtcholesterin','mg/dl',null,200,'Summe der Cholesterin-Transportformen. Wird meist zusammen mit LDL und HDL bewertet.'],
 ['Lipide','ldl','LDL-Cholesterin','mg/dl',null,116,'Cholesterin-Transportform, die bei dauerhaft erhöhten Werten mit mehr Gefäßablagerungen verbunden ist. Zielwerte hängen vom persönlichen Gesamtrisiko ab.'],
 ['Lipide','hdl','HDL-Cholesterin','mg/dl',40,null,'Cholesterin-Transportform, die Cholesterin aus dem Gewebe zurück zur Leber bringt.'],
 ['Lipide','tg','Triglyceride','mg/dl',null,150,'Blutfette, stark abhängig von der letzten Mahlzeit. Aussagekräftig vor allem nüchtern.'],
 ['Leber','alt','GPT (ALT)','U/l',null,50,'Enzym vor allem aus Leberzellen. Kann auch nach sehr intensivem Krafttraining vorübergehend steigen.'],
 ['Leber','ast','GOT (AST)','U/l',null,50,'Enzym aus Leber und Muskulatur. Steigt nach intensivem Training häufig zusammen mit der CK.'],
 ['Leber','ggt','Gamma-GT','U/l',null,60,'Leber- und Gallenwegsenzym, reagiert u. a. auf Alkohol und Medikamente.'],
 ['Muskel','ck','Kreatinkinase (CK)','U/l',null,190,'Muskelenzym. Steigt nach intensivem Training oft deutlich an. Vor einer Kontrolle wird häufig eine Trainingspause von einigen Tagen empfohlen.'],
 ['Niere','krea','Kreatinin','mg/dl',.7,1.3,'Abbauprodukt aus dem Muskelstoffwechsel, dient zur Abschätzung der Nierenfunktion. Viel Muskelmasse und Kreatin-Einnahme können den Wert erhöhen.'],
 ['Niere','egfr','eGFR','ml/min',90,null,'Aus Kreatinin geschätzte Filterleistung der Nieren. Bei sehr muskulösen Menschen kann die Schätzung zu niedrig ausfallen.'],
 ['Niere','hs','Harnsäure','mg/dl',3.4,7,'Abbauprodukt aus dem Purinstoffwechsel, beeinflusst durch Ernährung und Flüssigkeit.'],
 ['Stoffwechsel','hba1c','HbA1c','%',4,5.6,'Langzeit-Blutzuckerwert der letzten etwa 8–12 Wochen.'],
 ['Stoffwechsel','glu','Nüchternblutzucker','mg/dl',70,99,'Blutzucker nach mindestens 8 Stunden ohne Nahrung.'],
 ['Hormone','tsh','TSH','mU/l',.4,4,'Steuerhormon der Schilddrüse.'],
 ['Hormone','tt','Testosteron gesamt','ng/dl',264,916,'Wichtigstes männliches Sexualhormon, schwankt im Tagesverlauf (morgens am höchsten). Referenzbereiche unterscheiden sich stark nach Geschlecht und Labor.'],
 ['Hormone','ft','Freies Testosteron','pg/ml',46,224,'Anteil des Testosterons, der nicht an Eiweiße gebunden ist und direkt wirken kann. Wird gemessen oder aus Gesamt-Testosteron, SHBG und Albumin berechnet. Einheit und Referenzbereich unterscheiden sich stark je nach Labor (z. B. pg/ml, pmol/l oder ng/dl), deshalb immer die Angaben vom eigenen Befund übernehmen.'],
 ['Hormone','shbg','SHBG','nmol/l',18,54,'Transporteiweiß, das Sexualhormone im Blut bindet. Bestimmt mit, wie viel Testosteron frei verfügbar ist. Verändert sich u. a. mit Alter, Schilddrüse, Leber und Körpergewicht.'],
 ['Vitamine','vd','Vitamin D (25-OH)','ng/ml',30,100,'Speicherform von Vitamin D, abhängig von Sonnenlicht und Jahreszeit.'],
 ['Vitamine','b12','Vitamin B12','pg/ml',200,900,'Wichtig für Blutbildung und Nerven.'],
 ['Entzündung','crp','CRP','mg/l',null,5,'Entzündungsmarker, steigt bei Infekten oder nach starker Belastung.']
].map(([g,k,n,u,lo,hi,info])=>({g,k,n,u,lo,hi,info}));
const mk=k=>MK.find(m=>m.k===k);
const st=(m,x)=>m.lo!=null&&x<m.lo?'low':m.hi!=null&&x>m.hi?'high':'ok';
const stTxt={high:'über Ref.',low:'unter Ref.',ok:'im Bereich'};
const refTxt=m=>m.lo!=null&&m.hi!=null?`${de(m.lo,2)}–${de(m.hi,2)}`:m.lo!=null?`> ${de(m.lo,2)}`:m.hi!=null?`< ${de(m.hi,2)}`:'–';
const labsSorted=()=>[...D.labs].sort((a,b)=>a.d<b.d?-1:1);
function latest(){const map={};for(const r of labsSorted())for(const v of r.vals)map[v.k]={...v,d:r.d};return Object.values(map)}
const hist=k=>labsSorted().map(r=>({d:r.d,...r.vals.find(v=>v.k===k)})).filter(x=>x.v!=null);
const flagged=()=>latest().filter(m=>st(m,m.v)!=='ok');

/* ---------- Zustand ---------- */
const S={per:30,v:'home',tt:'intake',ht:'labs',ob:0,obC:{age18:false,terms:false},goals:[],ym:null,sel:today(),push:null,q:''};
{const d=new Date();S.ym=[d.getFullYear(),d.getMonth()]}

/* ---------- Diagramme ---------- */
let CH={},cid=0;
function chart(cfg,cls=''){if(cfg.s[0].v.length<2)return `<p class="note" style="padding:18px 0">Noch zu wenig Daten für einen Verlauf (mind. 2 Einträge).</p>`;const k='c'+(++cid);CH[k]=cfg;return `<div class="chart ${cls}" data-c="${k}" role="img" aria-label="Verlaufsdiagramm"></div>`}
function smooth(p){let d=`M${p[0][0]},${p[0][1]}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=` C${b[0]+(c[0]-a[0])/6},${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6},${c[1]-(e[1]-b[1])/6} ${c[0]},${c[1]}`}return d}
function draw(el){
 const c=CH[el.dataset.c];if(!c)return;const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;
 const mini=el.classList.contains('mini'),n=c.s[0].v.length;
 const pl=mini?2:8,pr=mini?2:8,pt=mini?4:28,pb=mini?4:22;
 const all=c.s.flatMap(s=>s.v);let lo=Math.min(...all),hi=Math.max(...all);
 if(c.ref){if(c.ref[0]!=null)lo=Math.min(lo,c.ref[0]);if(c.ref[1]!=null)hi=Math.max(hi,c.ref[1])}
 const pd=(hi-lo)*.18||1;lo-=pd;hi+=pd;
 const X=i=>pl+(n<2?.5:i/(n-1))*(W-pl-pr),Y=v=>pt+(1-(v-lo)/(hi-lo))*(H-pt-pb);
 const gid='g'+el.dataset.c,c0=c.s[0].col||ACC;
 let s=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}" stop-opacity=".26"/><stop offset="1" stop-color="${c0}" stop-opacity="0"/></linearGradient></defs>`;
 if(c.ref){const y1=Y(c.ref[1]??hi),y2=Y(c.ref[0]??lo);s+=`<rect x="${pl}" y="${y1}" width="${W-pl-pr}" height="${Math.max(0,y2-y1)}" fill="${ACC}" opacity=".06"/>`;for(const r of c.ref)if(r!=null)s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(r)}" y2="${Y(r)}" stroke="${ACC}" stroke-opacity=".35" stroke-dasharray="3 4"/>`}
 c.s.forEach((sr,si)=>{const P=sr.v.map((v,i)=>[X(i),Y(v)]),col=sr.col||ACC,d=smooth(P);
  if(si===0)s+=`<path d="${d} L${P[n-1][0]},${H-pb} L${P[0][0]},${H-pb}Z" fill="url(#${gid})"/>`;
  s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="${mini?1.6:2.2}" stroke-linecap="round"/>`;
  if(!mini&&n<=20)P.forEach((p,i)=>{const k=c.ref?st({lo:c.ref[0],hi:c.ref[1]},sr.v[i]):'ok';s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="${k==='high'?HI:k==='low'?LO:col}" stroke="#121517" stroke-width="1.5"/>`})});
 if(!mini){const i=el._i??n-1,x=X(i);s+=`<line x1="${x}" x2="${x}" y1="${pt-4}" y2="${H-pb}" stroke="#fff" stroke-opacity=".18"/>`;
  c.s.forEach(sr=>s+=`<circle cx="${x}" cy="${Y(sr.v[i])}" r="5" fill="none" stroke="${sr.col||ACC}" stroke-width="2"/>`);
  const txt=`${c.x[i]} · ${c.s.map(sr=>de(sr.v[i],2)).join(' / ')} ${c.u||''}`,anc=x<W*.3?'start':x>W*.7?'end':'middle';
  s+=`<text x="${x}" y="14" fill="#eef3f2" font-size="12" font-weight="600" text-anchor="${anc}">${esc(txt)}</text>`;
  const lbl=[0,n-1];if(W>320&&n>4)lbl.splice(1,0,Math.floor((n-1)/2));
  lbl.forEach((j,k)=>s+=`<text x="${X(j)}" y="${H-5}" fill="#5c676c" font-size="10" text-anchor="${k===0?'start':k===lbl.length-1?'end':'middle'}">${esc(c.x[j])}</text>`)}
 el.innerHTML=s+'</svg>';
}
const ro=new ResizeObserver(es=>es.forEach(e=>draw(e.target)));
function drawAll(){$$('.chart').forEach(el=>{if(el._b)return draw(el);el._b=1;ro.observe(el);if(!el.classList.contains('mini')){const f=e=>{const c=CH[el.dataset.c],r=el.getBoundingClientRect(),n=c.s[0].v.length;el._i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left-8)/(r.width-16)*(n-1))));draw(el)};el.addEventListener('pointerdown',f);el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)f(e)})}draw(el)})}

/* ---------- UI-Helfer ---------- */
let tT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),2400)}
function sheet(h){$('#sheet').innerHTML='<div class="grab"></div>'+h;document.body.classList.add('open');$('#sheet').scrollTop=0;setTimeout(drawAll,30)}
function close(){document.body.classList.remove('open')}
const tagSt=(m,x)=>{const k=st(m,x);return `<span class="tag st-${k}">${stTxt[k]}</span>`};
function rangeBar(m,x){const lo=m.lo??0,hi=m.hi??(m.lo||1)*1.8,min=Math.min(lo*.6,x*.9),max=Math.max(hi*1.3,x*1.08),p=v=>((v-min)/(max-min)*100).toFixed(1),k=st(m,x);
 return `<div class="rb"><div class="rg" style="left:${m.lo!=null?p(m.lo):0}%;right:${m.hi!=null?100-p(m.hi):0}%"></div><div class="pt" style="left:${p(x)}%;background:${k==='high'?HI:k==='low'?LO:ACC}"></div></div>`}
const head=(t,sub,back)=>`<div class="hd">${back?`<button class="ic" data-a="go" data-v="${back}" aria-label="Zurück">${ic('back')}</button>`:''}<div class="grow"><div class="hello">${sub||''}</div><h1>${t}</h1></div>${D.demo?'<span class="demo">Beispieldaten</span>':''}</div>`;
const scale=(g,l,v)=>`<div class="field"><span>${l}</span><div class="pick" data-g="${g}">${[1,2,3,4,5].map(i=>`<button class="${i===v?'on':''}" data-a="pick" data-v="${i}" aria-label="${l} ${i} von 5">${i}</button>`).join('')}</div><div class="cap"><span>${g==='stress'?'wenig':'schlecht'}</span><span>${g==='stress'?'viel':'sehr gut'}</span></div></div>`;
const pickVal=g=>{const b=document.querySelector(`.pick[data-g="${g}"] button.on`);return b?+b.dataset.v:null};

/* ---------- Erinnerungen ---------- */
function doses(){const td=today(),wd=new Date().getDay();
 return D.intakes.filter(x=>x.from<=td&&(!x.to||x.to>=td)&&x.rem&&x.rem.on&&x.rem.d.includes(wd)).flatMap(x=>x.rem.t.map(t=>{const k=td+'|'+x.id+'|'+t;return{x,t,k,s:D.done[k]||''}})).sort((a,b)=>a.t<b.t?-1:1)}
const ALLD=[0,1,2,3,4,5,6];
const ckS=()=>D.settings.ck||null;
const lastWeighD=()=>D.weights.reduce((a,w)=>w.d>a?w.d:a,'');
function isWeighDay(d){const C=ckS();if(!C||!C.weigh.on)return false;const W=C.weigh;if(W.freq==='weekly')return new Date(d+'T12:00:00').getDay()===W.wd;if(W.freq==='2d'){const l=lastWeighD();if(!l||l>=d)return !l||l===d;return Math.round((Date.parse(d)-Date.parse(l))/864e5)>=2}return true}
function ckState(k){const td=today(),c=(D.ci[td]||{})[k]||'';if(k==='day'&&D.diary.some(x=>x.d===td))return 'done';if(k==='weigh'&&D.weights.some(w=>w.d===td))return 'done';return c}
function ckDue(k){const C=ckS();if(!C||!C[k].on)return false;if(k==='weigh'&&!isWeighDay(today()))return false;const s=ckState(k);if(s==='done'||s==='skip')return false;const at=s.startsWith('snz:')?s.slice(4):C[k].t;return nowHM()>=at}
const dueAt=d=>d.s.startsWith('snz:')?d.s.slice(4):d.t;
function doseRow(d){const done=d.s==='done',late=!done&&dueAt(d)<=nowHM();
 return `<div class="dose ${done?'dn':''}"><div class="tm" style="color:${done?'var(--dim)':late?LO:'var(--ink)'}">${d.t}</div><div class="grow"><div class="t">${esc(d.x.n)}</div><div class="s">${esc(amtTxt(d.x))}${d.x.rem.meal!=='egal'?' · '+esc(d.x.rem.meal):''}${d.s.startsWith('snz:')?' · erneut um '+d.s.slice(4):late?' · fällig':''}</div></div>${done?`<button class="tag st-ok" style="cursor:pointer" data-a="undo" data-v="${esc(d.k)}" aria-label="Rückgängig">✓ Erledigt</button>`:`${d.s?'':`<button class="btn sm" data-a="snz" data-v="${esc(d.k)}">Später</button>`}<button class="btn sm pri" data-a="done" data-v="${esc(d.k)}">Erledigt</button>`}</div>`}
const amtTxt=x=>x.amt?`${x.amt} ${x.unit}`:'Menge nicht angegeben';
const notified=new Set();
let ckSeen='';async function checkReminders(){const now=nowHM();{const k=(ckDue('day')?'d':'')+(ckDue('weigh')?'w':'');if(k!==ckSeen){ckSeen=k;if(k&&S.v==='home'&&!document.body.classList.contains('open')&&!document.activeElement.matches('input,textarea'))render()}}for(const d of doses()){if(d.s==='done')continue;const due=dueAt(d),df=minDiff(now,due),key=d.k+'@'+due;
 if(df>=0&&df<=10&&!notified.has(key)){notified.add(key);S.push=d.k;if(!document.body.classList.contains('open'))render();
  if(D.settings.notif&&'Notification' in window&&Notification.permission==='granted'){try{const reg=await navigator.serviceWorker?.getRegistration();const body=`${amtTxt(d.x)}${d.x.rem.meal!=='egal'?' · '+d.x.rem.meal:''}`;if(reg)reg.showNotification('Erinnerung: '+d.x.n,{body,tag:key,icon:'icon-192.png',badge:'icon-192.png'});else new Notification('Erinnerung: '+d.x.n,{body})}catch(e){}}}}}
setInterval(checkReminders,20000);
function ics(){const map={0:'SU',1:'MO',2:'TU',3:'WE',4:'TH',5:'FR',6:'SA'},td=today().replace(/-/g,''),st=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 let o='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Vanta//DE\r\nCALSCALE:GREGORIAN\r\n';
 D.intakes.filter(x=>!x.to&&x.rem&&x.rem.on).forEach(x=>x.rem.t.forEach(t=>{o+=`BEGIN:VEVENT\r\nUID:${x.id}-${t.replace(':','')}@vanta\r\nDTSTAMP:${st}\r\nDTSTART:${td}T${t.replace(':','')}00\r\nDURATION:PT5M\r\nRRULE:FREQ=WEEKLY;BYDAY=${x.rem.d.map(d=>map[d]).join(',')}\r\nSUMMARY:${x.n.replace(/[,;]/g,' ')} (${amtTxt(x).replace(/[,;]/g,' ')})\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${x.n.replace(/[,;]/g,' ')}\r\nTRIGGER:PT0M\r\nEND:VALARM\r\nEND:VEVENT\r\n`}));
 return o+'END:VCALENDAR\r\n'}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}

/* ---------- Push über Server (Erinnerungen auch bei geschlossener App) ---------- */
const PUSH_URL='https://icdnbtyninsgbapyiznh.supabase.co/functions/v1/push-sync',VAPID='BHOPQO6zE-qkcyukWuhrOFjI70Ggls8exhg9qA5-6W1XBd256mcnm5E9Y07NOFJT7c6OFpVlaQCMWaaZSzVrclA';
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
function remPayload(){const td=today(),out=[];
 D.intakes.filter(x=>x.from<=td&&(!x.to||x.to>=td)&&x.rem&&x.rem.on).forEach(x=>x.rem.t.forEach(t=>out.push({id:x.id+'_'+t,name:x.n,body:amtTxt(x)+(x.rem.meal!=='egal'?' · '+x.rem.meal:''),time:t,days:x.rem.d})));
 Object.entries(D.done).forEach(([k,v])=>{if(!v.startsWith('snz:')||!k.startsWith(td))return;const[,id,t]=k.split('|'),x=D.intakes.find(i=>i.id===id);if(!x)return;const at=new Date(td+'T'+v.slice(4)+':00');if(at>new Date())out.push({id:'snz_'+id+'_'+t,name:x.n,body:'Später-Erinnerung · '+amtTxt(x),time:v.slice(4),days:[],once_at:at.toISOString()})});
 const C=ckS();if(C){
  if(C.day.on){const st=ckState('day');out.push({id:'ck_day',name:'Wie war dein Tag?',body:'Kurz antippen: Energie, Stimmung, Schlaf',time:C.day.t,days:ALLD,skip:st?[td]:[]});if(st.startsWith('snz:')){const at=new Date(td+'T'+st.slice(4)+':00');if(at>new Date())out.push({id:'ck_day_snz',name:'Wie war dein Tag?',body:'Kurz antippen: Energie, Stimmung, Schlaf',time:st.slice(4),days:[],once_at:at.toISOString()})}}
  if(C.weigh.on){const st=ckState('weigh'),r={id:'ck_weigh',name:'Schon gewogen?',body:'Gewicht kurz eintragen oder auf später verschieben',time:C.weigh.t,days:C.weigh.freq==='weekly'?[C.weigh.wd]:ALLD,skip:st?[td]:[]};if(C.weigh.freq==='2d'){const l=lastWeighD();r.every=2;r.anchor=l&&l<td?l:td;if(l===td)r.anchor=td}out.push(r);
   if(st.startsWith('snz:')){const at=new Date(td+'T'+st.slice(4)+':00');if(at>new Date())out.push({id:'ck_weigh_snz',name:'Schon gewogen?',body:'Gewicht kurz eintragen',time:st.slice(4),days:[],once_at:at.toISOString()})}}}
 return out}
let syncT;function pushSync(action){const P=D.settings.push;if(!P||!P.on)return Promise.resolve();clearTimeout(syncT);
 const run=()=>fetch(PUSH_URL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,device_id:P.id,secret:P.secret,tz:Intl.DateTimeFormat().resolvedOptions().timeZone,subscription:P.sub,reminders:remPayload()})}).then(r=>r.json()).catch(()=>({error:'offline'}));
 if(action)return run();return new Promise(res=>{syncT=setTimeout(()=>run().then(res),600)})}
async function pushEnable(){
 if(!pushOk()){toast(isIOS()&&!isInst()?'Erst über „Zum Home-Bildschirm“ installieren, dann hier aktivieren':'Dieses Gerät unterstützt keine Push-Nachrichten');return}
 const perm=await Notification.requestPermission();if(perm!=='granted'){toast('Nicht erlaubt. Änderbar in den iPhone-Einstellungen → Mitteilungen → Vanta');return}
 try{const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)});
  const P=D.settings.push||{id:crypto.randomUUID(),secret:[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('')};
  Object.assign(P,{on:true,sub:sub.toJSON()});D.settings.push=P;save();
  const r=await pushSync('test');if(r&&r.ok){toast('Aktiv! Gleich kommt eine Test-Benachrichtigung');}else{toast('Server nicht erreichbar, bitte später nochmal');}
 }catch(e){toast('Aktivieren fehlgeschlagen: '+(e.message||e))}render()}
async function pushDisable(){const P=D.settings.push;if(P){await pushSync('delete').catch(()=>{});P.on=false;save()}try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe()}catch(e){}toast('Benachrichtigungen aus');render()}

/* ---------- Training ---------- */
const EXLIB=['Bankdrücken','Schrägbankdrücken','Kurzhantel-Bankdrücken','Butterfly','Dips','Schulterdrücken','Seitheben','Trizepsdrücken am Kabel','French Press','Klimmzüge','Latziehen','Rudern mit Langhantel','Kabelrudern','Face Pulls','Bizepscurls','Hammercurls','Kniebeuge','Beinpresse','Rumänisches Kreuzheben','Kreuzheben','Beinstrecker','Beinbeuger','Ausfallschritte','Hip Thrust','Wadenheben','Crunches','Plank'];
const TPLS={'Push':[['Bankdrücken',3,'6-8'],['Schrägbankdrücken',3,'8-10'],['Schulterdrücken',3,'8-10'],['Seitheben',3,'12-15'],['Trizepsdrücken am Kabel',3,'10-12']],'Pull':[['Klimmzüge',3,'6-10'],['Rudern mit Langhantel',3,'8-10'],['Latziehen',3,'10-12'],['Face Pulls',3,'12-15'],['Bizepscurls',3,'10-12']],'Beine':[['Kniebeuge',3,'5-8'],['Rumänisches Kreuzheben',3,'8-10'],['Beinpresse',3,'10-12'],['Beinbeuger',3,'10-12'],['Wadenheben',3,'12-15']],'Ganzkörper':[['Kniebeuge',3,'6-8'],['Bankdrücken',3,'6-8'],['Rudern mit Langhantel',3,'8-10'],['Schulterdrücken',2,'8-10'],['Bizepscurls',2,'10-12']]};
const score=s=>s.w>0?s.w*(1+s.r/30):s.r*.01;
const wSorted=()=>[...D.workouts].sort((a,b)=>(a.d+(a.ts||''))<(b.d+(b.ts||''))?-1:1);
function exHist(n,excl){return wSorted().filter(w=>w.id!==excl).map(w=>{const e=w.ex.find(x=>x.n===n);if(!e)return null;const ss=e.sets.filter(x=>x.r>0);if(!ss.length)return null;const best=ss.reduce((a,x)=>score(x)>score(a)?x:a,ss[0]);return{d:w.d,id:w.id,sets:ss,best,sc:score(best),vol:ss.reduce((a,x)=>a+(x.w||0)*x.r,0)}}).filter(Boolean)}
const bestScore=(n,excl)=>Math.max(0,...exHist(n,excl).map(h=>h.sc));
const setTxt=s=>`${s.w?de(s.w)+' kg × ':''}${s.r}`;
const wVol=w=>w.ex.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+(x.w||0)*(x.r||0),0),0);
const wSets=w=>w.ex.reduce((a,e)=>a+e.sets.filter(x=>x.r>0).length,0);
const wkStart=d=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()-(x.getDay()+6)%7);return isoD(x)};
const tons=v=>v>=1000?de(v/1000,1)+' t':de(v,0)+' kg';
function phFor(i,j){const e=D.active.ex[i],L=exHist(e.n,D.active.id).pop();const p=L&&(L.sets[j]||L.sets[L.sets.length-1]);return{w:p?p.w:null,r:p?p.r:num((e.target||'').split(/[-–]/)[0])}}
function vTraining(){const ws=wSorted(),tw=wkStart(today()),lw=isoD(new Date(Date.parse(tw+'T12:00:00')-7*864e5)),W1=ws.filter(w=>w.d>=tw),W0=ws.filter(w=>w.d>=lw&&w.d<tw);
 const v1=W1.reduce((a,w)=>a+wVol(w),0),v0=W0.reduce((a,w)=>a+wVol(w),0),pr1=W1.reduce((a,w)=>a+(w.prs||0),0);
 const exN=[...new Set(ws.slice().reverse().flatMap(w=>w.ex.map(e=>e.n)))];
 const lastOf=id=>{const l=ws.filter(w=>w.planId===id).pop();return l?'zuletzt '+fDs(l.d):'noch nie'};
 let h=head('Training','Dein Trainingstagebuch');
 if(D.active)h+=`<div class="card info row" data-a="go" data-v="workout" style="cursor:pointer"><div class="av">${ic('dumb',18)}</div><div class="grow"><div class="t">Training läuft: ${esc(D.active.name)}</div><div class="s">Tippen zum Weitermachen</div></div><button class="btn sm pri">Weiter</button></div>`;
 h+=`<div class="sec"><h2>Training starten</h2><button class="link" data-a="editPlan" data-v="new">+ Plan</button></div>`;
 if(D.plans.length)h+=`<div class="tiles" id="tStart">${D.plans.map(p=>`<button class="tile" data-a="startWo" data-v="${p.id}">${ic('dumb',22)}<span><b>${esc(p.name)}</b><span class="s" style="display:block">${p.ex.length} Übungen · ${lastOf(p.id)}</span></span></button>`).join('')}<button class="tile" data-a="startWo" data-v="free" style="color:var(--mute)">${ic('plus',22)}<span><b>Freies Training</b><span class="s" style="display:block">ohne Plan</span></span></button></div>
  <div style="margin-top:8px">${D.plans.map(p=>`<button class="chip" data-a="editPlan" data-v="${p.id}" style="margin-bottom:6px">${esc(p.name)} bearbeiten</button>`).join('')}</div>`;
 else h+=`<div class="card" id="tStart"><p style="font-size:14px">Leg deinen Trainingsplan an, also die Übungen, die du immer machst. Oder nimm eine Vorlage und passe sie an:</p><div style="margin-top:12px">${Object.keys(TPLS).map(k=>`<button class="chip" data-a="editPlan" data-v="tpl:${k}">${k}</button>`).join('')}</div><div class="row" style="margin-top:4px;gap:8px"><button class="btn sm pri" data-a="editPlan" data-v="new">Eigenen Plan erstellen</button><button class="btn sm" data-a="startWo" data-v="free">Ohne Plan starten</button></div></div>`;
 if(ws.length)h+=`<div class="sec"><h2>Diese Woche</h2><span class="s">ab ${fDs(tw)}</span></div><div class="card"><div class="row" style="align-items:flex-start"><div class="grow"><div class="s">Trainings</div><div class="v">${W1.length}${W0.length?` <small class="s">Vorwoche ${W0.length}</small>`:''}</div></div><div class="grow"><div class="s">Volumen</div><div class="v">${tons(v1)}</div>${v0?`<div class="s" style="color:${v1>=v0?ACC:LO}">${v1>=v0?'▲':'▼'} ${de(Math.abs(v1-v0)/v0*100,0)} % zur Vorwoche</div>`:''}</div><div><div class="s">Rekorde</div><div class="v">${pr1}</div></div></div></div>`;
 if(exN.length)h+=`<div class="sec"><h2>Steigerung pro Übung</h2></div><div class="card">${exN.map(n=>{const H=exHist(n),a=H[H.length-1],b=H[H.length-2];let tr='',col='var(--mute)';if(a&&b){const dw=(a.best.w||0)-(b.best.w||0),dr=a.best.r-b.best.r;if(a.sc>b.sc+.01){col=ACC;tr='▲ '+(dw>0?'+'+de(dw)+' kg':dr>0?'+'+dr+' Wdh':'besser')}else if(a.sc<b.sc-.01){col=LO;tr='▼ weniger'}else tr='= gleich'}return `<div class="li" data-a="exSheet" data-v="${esc(n)}"><div class="grow"><div class="t">${esc(n)}</div><div class="s">Bester Satz zuletzt: ${a?setTxt(a.best):'–'}</div></div><span class="s" style="color:${col};white-space:nowrap">${tr}</span></div>`}).join('')}</div>`;
 if(ws.length)h+=`<div class="sec"><h2>Verlauf</h2></div><div class="card">${ws.slice().reverse().slice(0,15).map(w=>`<div class="li" data-a="woSheet" data-v="${w.id}"><div class="av">${ic('dumb',18)}</div><div class="grow"><div class="t">${esc(w.name)}</div><div class="s">${fD(w.d)} · ${wSets(w)} Sätze · ${tons(wVol(w))}${w.prs?` · ${w.prs} Rekord${w.prs>1?'e':''}`:''}</div></div></div>`).join('')}</div>`;
 return h}
function vWorkout(){const W=D.active;if(!W){S.v='training';return vTraining()}
 const mins=Math.max(0,Math.round((Date.now()-Date.parse(W.ts))/60000));
 return `<div class="hd"><button class="ic" data-a="go" data-v="training" aria-label="Zurück">${ic('back')}</button><div class="grow"><div class="hello">Training läuft · <span id="woT">${mins} min</span></div><h1>${esc(W.name)}</h1></div></div>
 ${W.ex.length?'':'<div class="card note">Noch keine Übung. Füge unten deine erste Übung hinzu.</div>'}
 ${W.ex.map((e,i)=>{const L=exHist(e.n,W.id).pop(),best=bestScore(e.n,W.id);return `<div class="card"><div class="row"><div class="grow"><div class="t" style="font-size:16px">${esc(e.n)}</div><div class="s">${L?'Letztes Mal ('+fDs(L.d)+'): '+L.sets.map(setTxt).join(' · '):e.target?'Ziel: '+esc(e.target)+' Wdh · erstes Mal':'Erstes Mal'}</div></div><button class="ic" data-a="exMenu" data-v="${i}" aria-label="Übung bearbeiten" style="width:36px;height:36px;color:var(--mute)">•••</button></div>
 <div class="sh"><span>Satz</span><span>kg</span><span>Wdh</span><span></span></div>${e.sets.map((x,j)=>{const ph=phFor(i,j),pr=x.done&&x.r>0&&best>0&&score(x)>best;return `<div class="sr ${x.done?'dn':''}"><span class="si">${j+1}</span><input data-set="${i}.${j}.w" inputmode="decimal" value="${x.w??''}" placeholder="${ph.w!=null?de(ph.w):'kg'}" aria-label="Gewicht Satz ${j+1}"><input data-set="${i}.${j}.r" inputmode="numeric" value="${x.r??''}" placeholder="${ph.r??'Wdh'}" aria-label="Wiederholungen Satz ${j+1}"><button class="ck ${x.done?'on':''} ${pr?'pr':''}" data-a="setDone" data-v="${i}.${j}" aria-label="Satz ${j+1} erledigt">${pr?'PR':'✓'}</button></div>`}).join('')}
 <button class="link" data-a="addSet" data-v="${i}" style="margin-top:6px">+ Satz</button></div>`}).join('')}
 <button class="btn block" data-a="addEx">${ic('plus',16)} Übung hinzufügen</button>
 <label class="field" style="margin-top:16px"><span>Notiz zum Training</span><textarea data-wnote placeholder="z. B. Schulter leicht gezwickt">${esc(W.note||'')}</textarea></label>
 <button class="btn pri block" data-a="finishWo">Training beenden</button>
 <button class="btn block" style="margin-top:8px;background:none;border:0;color:var(--hi)" data-a="cancelWo">Training verwerfen</button>
 <p class="note" style="margin:10px 4px">Tipp: Graue Zahlen sind von letztem Mal. ✓ übernimmt sie, wenn du nichts änderst.</p>`}
const planRow=e=>`<div class="pr-row card" style="background:var(--card2);padding:10px;margin-bottom:8px"><div class="row" style="gap:8px"><input class="pn" list="exl" value="${esc(e?e.n:'')}" placeholder="Übung" style="flex:1"><button class="btn sm" data-a="prDel" aria-label="Übung entfernen">✕</button></div><div class="row" style="gap:8px;margin-top:8px"><label class="grow"><span class="s">Sätze</span><input class="ps" inputmode="numeric" value="${e?e.sets:3}"></label><label class="grow"><span class="s">Wiederholungen</span><input class="pw" value="${esc(e?e.reps:'8-10')}" placeholder="8-10"></label></div></div>`;
const exList=`<datalist id="exl">${EXLIB.map(x=>`<option>${x}</option>`).join('')}</datalist>`;
function editPlan(id){let p;if(id==='new')p={id:'new',name:'',ex:[]};else if(id.startsWith('tpl:')){const k=id.slice(4);p={id:'new',name:k,ex:TPLS[k].map(([n,sets,reps])=>({n,sets,reps}))}}else p=D.plans.find(x=>x.id===id);if(!p)return;
 sheet(`<h2>${p.id==='new'?'Neuer Trainingsplan':'Plan bearbeiten'}</h2><label class="field" style="margin-top:14px"><span>Name</span><input id="plN" value="${esc(p.name)}" placeholder="z. B. Push, Oberkörper A"></label>
 <div class="field"><span>Übungen in der Reihenfolge, wie du sie machst</span><div id="pRows">${(p.ex.length?p.ex:[null]).map(planRow).join('')}</div></div>${exList}
 <button class="btn block" data-a="prAdd" style="margin-bottom:10px">${ic('plus',16)} Übung</button><button class="btn pri block" data-a="savePlan" data-v="${p.id}">Plan speichern</button>
 ${p.id!=='new'?`<button class="btn danger block" style="margin-top:8px" data-a="delPlan" data-v="${p.id}">Plan löschen</button>`:''}`)}
function startWo(id){if(D.active){S.v='workout';render();return}const p=D.plans.find(x=>x.id===id);
 D.active={id:uid(),ts:new Date().toISOString(),name:p?p.name:'Freies Training',planId:p?p.id:null,note:'',ex:p?p.ex.map(e=>({n:e.n,target:e.reps,sets:Array.from({length:Math.max(1,Math.min(10,e.sets||3))},()=>({}))})):[]};
 save();S.v='workout';close();render();document.getElementById('sc').scrollTop=0;if(!p)A.addEx()}
function exSheet(n){const H=exHist(n);if(!H.length)return;const b=H.reduce((a,x)=>x.sc>a.sc?x:a,H[0]),bw=H.every(h=>!h.best.w);
 sheet(`<div class="lbl">Übung</div><h2>${esc(n)}</h2><div class="row" style="margin-top:12px"><div class="grow"><div class="s">Bester Satz</div><div class="v">${setTxt(b.best)}</div><div class="s">${fD(b.d)}</div></div>${bw?'':`<div><div class="s">Geschätztes Maximum (1 Wdh)</div><div class="v">${de(b.sc,1)} kg</div></div>`}</div>
 <div class="lbl" style="margin-top:14px">${bw?'Wiederholungen (bester Satz)':'Geschätztes Maximum pro Training'}</div>${chart({x:H.map(h=>fDs(h.d)),s:[{v:H.map(h=>bw?h.best.r:+h.sc.toFixed(1))}],u:bw?'Wdh':'kg'},'tall')}
 <table style="margin-top:8px"><tbody>${H.slice().reverse().map(h=>`<tr><td>${fDs(h.d)}</td><td>${h.sets.map(setTxt).join(' · ')}</td></tr>`).join('')}</tbody></table>
 <p class="note" style="margin-top:10px">Das geschätzte Maximum wird aus Gewicht und Wiederholungen berechnet (Epley-Formel) und dient nur dem Vergleich.</p>`)}
function woSheet(id){const w=D.workouts.find(x=>x.id===id);if(!w)return;
 sheet(`<div class="lbl">${fD(w.d)}${w.dur?' · '+w.dur+' min':''}</div><h2>${esc(w.name)}</h2><div class="s" style="margin-top:4px">${wSets(w)} Sätze · ${tons(wVol(w))} Volumen</div>
 ${w.ex.map(e=>`<div class="li" style="cursor:default"><div class="grow"><div class="t">${esc(e.n)}</div><div class="s">${e.sets.filter(x=>x.r>0).map(setTxt).join(' · ')}</div></div></div>`).join('')}
 ${w.note?`<p class="note" style="margin-top:10px">${esc(w.note)}</p>`:''}<button class="btn danger block" style="margin-top:14px" data-a="delWo" data-v="${w.id}">Training löschen</button>`)}
setInterval(()=>{const t=document.getElementById('woT');if(t&&D.active)t.textContent=Math.max(0,Math.round((Date.now()-Date.parse(D.active.ts))/60000))+' min'},30000);
document.addEventListener('input',e=>{const t=e.target;if(!D.active)return;if(t.dataset.set){const[i,j,f]=t.dataset.set.split('.'),x=D.active.ex[+i]&&D.active.ex[+i].sets[+j];if(!x)return;x[f]=num(t.value);if(x.done&&!(x.r>0))x.done=false;save()}else if('wnote' in t.dataset){D.active.note=t.value;save()}});

/* ---------- App-Tour ---------- */
const TOUR=[
 {v:'home',sel:'.fab',tap:1,t:'Schnell erfassen',x:'Über den Plus-Button erfasst du alles mit zwei Fingertipps. Tippe jetzt drauf.'},
 {sel:'#sheet .tiles',t:'Was willst du eintragen?',x:'Training, Einnahme, Gewicht, Blutdruck, Tagebuch oder Blutwerte. Einfach antippen, wenn du es brauchst.',close:1},
 {v:'home',sel:'nav.tabs [data-v=training]',tap:1,t:'Training',x:'Hier ist dein Trainingstagebuch. Tippe auf „Training“.'},
 {v:'training',sel:'#tStart',t:'Plan anlegen & starten',x:'Leg deinen Plan mit deinen festen Übungen an oder nimm eine Vorlage. Beim Training siehst du in grau, was du letztes Mal geschafft hast. Ein Tipp auf ✓ übernimmt die Werte, neue Rekorde werden automatisch erkannt.'},
 {v:'training',sel:'nav.tabs [data-v=tracker]',tap:1,t:'Tracker',x:'Weiter geht’s zu deinen Einnahmen. Tippe auf „Tracker“.'},
 {v:'tracker',tt:'intake',sel:'#sc .btn.pri[data-a=editIntake]',t:'Einnahmen & Erinnerungen',x:'Hier legst du Supplements oder Medikamente an: Name, Menge, Form und Uhrzeit. Zur Uhrzeit wirst du erinnert und hakst sie auf dem Home-Screen ab. Mit dem Schalter pausierst du eine Erinnerung.'},
 {v:'tracker',tt:'intake',sel:'[data-a=tt][data-v=stats]',tap:1,t:'Rückblick',x:'Wie zuverlässig warst du, wie hast du dich gesteigert? Tippe auf „Rückblick“.'},
 {v:'tracker',tt:'stats',sel:'#perSeg',t:'Dein Verlauf',x:'Wähle 7 Tage bis 12 Monate. Du siehst, wie viel Prozent deiner Einnahmen du abgehakt hast, deine Trainings pro Woche und deine Steigerung pro Übung.'},
 {v:'tracker',sel:'nav.tabs [data-v=health]',tap:1,t:'Health',x:'Jetzt zu Blutwerten und Tagebuch. Tippe auf „Health“.'},
 {v:'health',sel:'#hSeg',t:'Blutwerte, Tagebuch, Wissen',x:'Unter Blutwerte trägst du deine Befunde ein und siehst den Verlauf mit dem Referenzbereich deines Labors. Im Tagebuch erfasst du Befinden und Blutdruck. Unter Wissen ist jeder Wert einfach erklärt.'},
 {v:'health',sel:'nav.tabs [data-v=profile]',tap:1,t:'Profil',x:'Zum Schluss die Einstellungen. Tippe auf „Profil“.'},
 {v:'profile',sel:'#pushCard',t:'Push-Benachrichtigungen',x:'Schalte das ein, damit Erinnerungen auch bei geschlossener App kommen.'},
 {v:'profile',sel:'#ckCard',t:'Tägliche Check-ins',x:'Auf Wunsch fragt dich die App abends, wie dein Tag war, und morgens, ob du dich schon gewogen hast: täglich, alle 2 Tage oder wöchentlich.'},
 {v:'profile',sel:'[data-a=export]',t:'Backup',x:'Deine Daten liegen nur auf deinem Handy. Mach ab und zu ein Backup, vor allem vor einem Handywechsel.'},
 {v:'profile',sel:null,t:'Fertig!',x:'Du kennst jetzt alles Wichtige. Die Tour findest du jederzeit wieder unter Profil → Hilfe & Tour.',end:1}
];
const TOPICS=[['Schnell erfassen',[0,1]],['Training',[2,3]],['Einnahmen & Erinnerungen',[4,5]],['Rückblick',[4,6,7]],['Blutwerte & Tagebuch',[8,9]],['Einstellungen & Backup',[10,11,12,13]]];
let T=null;
function tourStart(list){close();T={st:[...list],i:0};tourShow()}
function tourEnd(){T=null;const o=$('#tour');if(o)o.remove()}
function tourShow(){const st=TOUR[T.st[T.i]];if(!st)return tourEnd();
 let need=false;if(st.v&&!st.tap&&S.v!==st.v){S.v=st.v;need=true}if(st.v&&st.tap&&!st.sel.startsWith('nav')&&S.v!==st.v){S.v=st.v;need=true}
 if(st.tt&&S.tt!==st.tt){S.tt=st.tt;need=true}if(st.v==='health'&&S.ht!=='labs'&&st.sel==='#hSeg'){}
 if(need)render();setTimeout(tourPlace,need?380:120)}
function tourPlace(){if(!T)return;const st=TOUR[T.st[T.i]],el=st.sel&&document.querySelector(st.sel);
 if(st.sel&&!el){T.i++;return tourShow()}
 if(el){const sc=el.closest('.scroller')||el.closest('.sheet');if(sc){const r=el.getBoundingClientRect(),sr=sc.getBoundingClientRect();if(r.top<sr.top+60||r.bottom>sr.bottom-110)sc.scrollTop+=r.top-sr.top-(sr.height-r.height)/2}}
 setTimeout(()=>{if(!T)return;let o=$('#tour');if(!o){o=document.createElement('div');o.id='tour';document.body.appendChild(o)}
  const W=innerWidth,H=innerHeight,pad=8;let r=el?el.getBoundingClientRect():{left:W/2,top:H/2,right:W/2,bottom:H/2,width:0,height:0};
  const x1=Math.max(0,r.left-pad),y1=Math.max(0,r.top-pad),x2=Math.min(W,r.right+pad),y2=Math.min(H,r.bottom+pad);
  const below=el?(r.top+r.bottom)/2<H*.5:false,n=T.i+1,tot=T.st.length;
  o.innerHTML=`<div class="tsh" style="left:0;top:0;width:100%;height:${y1}px"></div><div class="tsh" style="left:0;top:${y2}px;width:100%;bottom:0"></div><div class="tsh" style="left:0;top:${y1}px;width:${x1}px;height:${y2-y1}px"></div><div class="tsh" style="left:${x2}px;top:${y1}px;right:0;height:${y2-y1}px"></div>
  ${el?`<div class="tring" style="left:${x1}px;top:${y1}px;width:${x2-x1}px;height:${y2-y1}px"></div>${st.tap?'':`<div class="tblock" style="left:${x1}px;top:${y1}px;width:${x2-x1}px;height:${y2-y1}px"></div>`}`:''}
  <div class="tbub" role="dialog" aria-live="polite" style="${el?(below?`top:${y2+14}px`:`bottom:${H-y1+14}px`):'top:50%;transform:translate(-50%,-50%)'}"><div class="row"><span class="s grow">${n} / ${tot}</span><button class="link" data-t="x" style="color:var(--mute)">Beenden</button></div>
  <h3 style="margin:6px 0 6px">${st.t}</h3><p style="font-size:14px;color:#c9d2d0">${st.x}</p>
  <div class="row" style="margin-top:14px;gap:8px">${T.i>0&&!st.end?`<button class="btn sm" data-t="b">Zurück</button>`:''}<span class="grow"></span>${st.tap?`<span class="s" style="color:var(--acc)">Tippe auf die leuchtende Stelle</span>`:`<button class="btn sm pri" data-t="n">${st.end?'Los geht’s':'Weiter'}</button>`}</div></div>`},el?260:0)}
function tourNext(){if(!T)return;const st=TOUR[T.st[T.i]];if(st.close)close();if(st.end){tourEnd();S.v='home';render();return}T.i++;if(T.i>=T.st.length){tourEnd();toast('Thema erklärt ✓');return}tourShow()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b&&T){e.preventDefault();e.stopPropagation();const k=b.dataset.t;if(k==='x'){close();tourEnd()}else if(k==='n')tourNext();else if(k==='b'){let j=T.i-1;while(j>0&&TOUR[T.st[j]].tap&&TOUR[T.st[j]].sel==='#sheet .tiles')j--;T.i=Math.max(0,j);if(TOUR[T.st[T.i]].tap&&TOUR[T.st[T.i]].sel==='.fab')close();tourShow()}return}
 if(!T)return;const st=TOUR[T.st[T.i]];if(st&&st.tap){const el=document.querySelector(st.sel);if(el&&el.contains(e.target)){const o=$('#tour');if(o)o.innerHTML='';setTimeout(tourNext,60)}}},true);
addEventListener('resize',()=>{if(T)tourPlace()});

/* ---------- Ansichten ---------- */
function stat(l,v,u,d,cfg,a){return `<div class="card" data-a="${a}" style="cursor:pointer"><div class="lbl">${l}</div><div class="num">${v}<small>${u}</small></div><div class="delta">${d}</div>${cfg&&cfg.s[0].v.length>1?chart(cfg,'mini'):''}</div>`}
function upcoming(){const td=today();return D.events.filter(e=>e.d>=td).sort((a,b)=>(a.d+a.time)<(b.d+b.time)?-1:1)}
const EVT={doc:['Arzttermin','#7aa7ff'],lab:['Blutuntersuchung',HI],bp:['Messung',LO],note:['Erinnerung','#b8a6ff']};
const secH=(t,r='')=>`<div class="sec"><h2>${t}</h2>${r?`<span class="s">${r}</span>`:''}</div>`;
function vHome(){
 const h=new Date().getHours(),gr=h<11?'Guten Morgen':h<18?'Hallo':'Guten Abend',nm=D.profile.name?', '+esc(D.profile.name):'';
 const empty=!D.intakes.length&&!D.labs.length&&!D.bp.length&&!D.diary.length&&!D.plans.length&&!D.workouts.length;
 const W=[...D.weights].sort((a,b)=>a.d<b.d?-1:1),lw=W[W.length-1],ref=W.filter(w=>lw&&w.d<=isoD(new Date(Date.now()-28*864e5))).pop()||W[0];
 const B=[...D.bp].sort((a,b)=>a.ts<b.ts?-1:1),lb=B[B.length-1],Dy=[...D.diary].sort((a,b)=>a.d<b.d?-1:1).slice(-7);
 const avg=k=>{const x=Dy.map(d=>d[k]).filter(v=>v);return x.length?x.reduce((a,b)=>a+b)/x.length:null};
 const DS=doses(),dn=DS.filter(d=>d.s==='done').length,F=flagged(),U=upcoming().slice(0,3);
 let h1=head(gr+nm,new Date().toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'}));
 if(ckDue('weigh')||ckDue('day'))h1+=secH('Tages-Check-in','offen');
 if(ckDue('weigh')){const l=[...D.weights].sort((a,b)=>a.d<b.d?-1:1).pop();h1+=`<div class="card info"><div class="row"><h3 class="grow">Schon gewogen?</h3><button class="link" data-a="ckSet" data-v="weigh|skip" style="color:var(--mute)">Heute nicht</button></div><div class="s" style="margin-top:2px">${l?'Zuletzt '+de(l.v)+' kg am '+fDs(l.d):'Morgens nach dem Aufstehen ist am genauesten'}</div>
  <div class="row" style="gap:8px;margin-top:12px"><input id="ckW" inputmode="decimal" placeholder="${l?de(l.v):'85,0'}" style="flex:1" aria-label="Gewicht in kg"><span class="s">kg</span><button class="btn pri" data-a="ckWeigh">Speichern</button></div>
  <button class="btn sm block" style="margin-top:8px" data-a="ckSet" data-v="weigh|snz">Später (in 1 Stunde)</button></div>`}
 if(ckDue('day'))h1+=`<div class="card info"><div class="row"><h3 class="grow">Wie war dein Tag?</h3><button class="link" data-a="ckSet" data-v="day|skip" style="color:var(--mute)">Heute nicht</button></div><p class="s" style="margin:2px 0 12px">Einfach antippen, dauert 5 Sekunden.</p>
  ${scale('energy','Energie',null)}${scale('mood','Stimmung',null)}${scale('sleep','Schlaf letzte Nacht',null)}
  <div class="field"><span>Beschwerden? (optional)</span>${['Kopfschmerzen','Wassereinlagerungen','Gelenkschmerzen','Schlafprobleme'].map(x=>`<button class="chip" data-a="tog" data-sym="${x}">${x}</button>`).join('')}</div>
  <div class="row" style="gap:8px"><button class="btn sm grow" data-a="ckSet" data-v="day|snz">Später</button><button class="btn pri grow" data-a="ckDay">Speichern</button></div></div>`;
 if(empty)h1+=`<div class="card info"><h2>Willkommen bei Vanta</h2><p class="note" style="margin:6px 0 14px;font-size:14px">Starte mit deinem ersten Eintrag. Alles bleibt auf deinem Handy.</p>
  <div class="tiles">${[['editIntake','new','Einnahme + Erinnerung','bell'],['goTraining','','Trainingsplan','dumb'],['addLab','','Blutwerte','file'],['logWeight','','Gewicht','scale']].map(([a,v,l,i])=>`<button class="tile" data-a="${a}" data-v="${v}">${ic(i,22)}<b>${l}</b></button>`).join('')}</div>
  <button class="btn block" style="margin-top:12px" data-a="demo">Erst mal mit Beispieldaten ausprobieren</button></div>`;
 {const ios=isIOS(),inst=isInst();
 if(ios&&!inst&&!D.settings.iosHint)h1+=`<div class="card info"><div class="row"><h3 class="grow">Als App installieren</h3><button class="link" data-a="iosX" aria-label="Ausblenden" style="color:var(--mute)">✕</button></div><p class="note" style="margin:6px 0 10px;font-size:14px">Damit Vanta wie eine echte App im Vollbild startet und deine Daten sicher bleiben:</p><div style="font-size:14px;line-height:1.9">1. In <b>Safari</b> unten auf <b>Teilen</b> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg> tippen<br>2. <b>„Zum Home-Bildschirm“</b> wählen<br>3. Vanta ab jetzt über das neue Symbol öffnen</div><p class="note" style="margin-top:8px">Einträge aus Safari werden nicht automatisch übernommen. Zum Mitnehmen: Profil → Backup exportieren und in der App importieren.</p></div>`;}
 if(DS.length)h1+=secH('Einnahmeplan · heute',DS.length-dn?'noch '+(DS.length-dn)+' offen':'alles erledigt ✓')+`<div class="card"><div class="row"><span class="lbl grow">Fortschritt</span><span class="s">${dn} von ${DS.length} erledigt</span></div><div class="meter" style="margin:8px 0 6px"><i style="width:${dn/DS.length*100}%"></i></div>${DS.map(doseRow).join('')}</div>`;
 else if(!empty)h1+=secH('Einnahmeplan · heute')+`<div class="card row" data-a="editIntake" data-v="new" style="cursor:pointer"><div class="av">${ic('bell',18)}</div><div class="grow"><div class="t">Keine Erinnerungen für heute</div><div class="s">Einnahme anlegen und Uhrzeit festlegen</div></div></div>`;
 if(D.active)h1+=secH('Laufende Trainingseinheit')+`<div class="card info row" data-a="go" data-v="workout" style="cursor:pointer"><div class="av">${ic('dumb',18)}</div><div class="grow"><div class="t" style="font-size:17px">${esc(D.active.name)}</div><div class="s">Tippen zum Weitermachen</div></div><button class="btn sm pri">Weiter</button></div>`;
 else if(D.plans.length){const ws=wSorted(),nx=[...D.plans].sort((a,b)=>{const la=(ws.filter(w=>w.planId===a.id).pop()||{d:''}).d,lb=(ws.filter(w=>w.planId===b.id).pop()||{d:''}).d;return la<lb?-1:1})[0],lw=ws[ws.length-1];
  h1+=secH('Nächste Trainingseinheit')+`<div class="card row"><div class="av">${ic('dumb',18)}</div><div class="grow"><div class="t" style="font-size:18px;font-weight:600">${esc(nx.name)}</div><div class="s">${nx.ex.length} Übungen${lw?' · zuletzt: '+esc(lw.name)+' am '+fDs(lw.d):''}</div></div><button class="btn sm pri" data-a="startWo" data-v="${nx.id}">Starten</button></div>`}
 if(!empty||D.weights.length)h1+=secH('Körper- & Vitalwerte')+`<div class="g2">${stat('Körpergewicht',lw?de(lw.v):'–','kg',lw?(ref&&ref!==lw?`${lw.v-ref.v>0?'+':''}${de(lw.v-ref.v)} kg seit ${fDs(ref.d)}`:'am '+fDs(lw.d)):'Tippen zum Eintragen',{x:W.map(w=>fDs(w.d)),s:[{v:W.slice(-12).map(w=>w.v)}]},'logWeight')}
  ${stat('Blutdruck (RR)',lb?lb.sys+'/'+lb.dia:'–','',lb?'mmHg · '+fDs(lb.ts.slice(0,10)):'Tippen zum Eintragen',{x:[],s:[{v:B.slice(-12).map(b=>b.sys)}]},'logBp')}
  ${stat('Ruhepuls (HF)',lb&&lb.hr?lb.hr:'–','bpm',lb&&lb.hr?'zuletzt gemessen':'Tippen zum Eintragen',{x:[],s:[{v:B.filter(b=>b.hr).slice(-12).map(b=>b.hr),col:'#7aa7ff'}]},'logBp')}
  ${stat('Befinden',avg('energy')?de(avg('energy')):'–','/5',avg('energy')?'Ø Energielevel 7 Tage':'Tippen zum Eintragen',{x:[],s:[{v:Dy.map(d=>d.energy||3),col:'#b8a6ff'}]},'diary')}</div>`;
  if(F.length)h1+=secH('Laborwerte')+`<div class="card warn row" data-a="go" data-v="health" style="cursor:pointer"><div class="grow"><div class="lbl">Gesundheitshinweis</div><p style="margin-top:4px">${F.length} ${F.length===1?'Blutwert liegt':'Blutwerte liegen'} außerhalb des Referenzbereichs. Bitte ärztlich einordnen lassen.</p></div></div>`;
 if(!empty){const A7=adhOf(rangeDays(7)),t7=wSorted().filter(w=>w.d>=rangeDays(7)[0]).length;if(A7.n||D.workouts.length)h1+=secH('Wochenbilanz','letzte 7 Tage')+`<div class="card" data-a="openStats" style="cursor:pointer">${A7.n?`<div class="row"><span class="grow t">Einnahmetreue (Adhärenz)</span><span class="v">${A7.pct} %</span></div><div class="meter" style="margin:8px 0 14px"><i style="width:${A7.pct}%;background:${A7.pct>=80?ACC:A7.pct>=50?'#1f8f74':LO}"></i></div>`:''}${D.workouts.length?`<div class="row"><span class="grow t">Trainingseinheiten</span><span class="v">${t7}</span></div>`:''}<div class="s" style="margin-top:10px;color:var(--acc)">Vollständigen Rückblick öffnen ›</div></div>`}
 U.length&&0;
 if(U.length)h1+=`<div class="sec"><h2>Anstehende Termine</h2></div><div class="card">${U.map(e=>`<div class="li" data-a="openDay" data-v="${e.d}"><div class="dot" style="background:${EVT[e.type][1]}"></div><div class="grow"><div class="t">${esc(e.title)}</div><div class="s">${fD(e.d)}${e.time?' · '+e.time:''}</div></div></div>`).join('')}</div>`;
 return h1;
}
function vIntake(){const td=today(),act=D.intakes.filter(x=>!x.to||x.to>=td),end=D.intakes.filter(x=>x.to&&x.to<td);
 return `<button class="btn pri block" data-a="editIntake" data-v="new">${ic('plus',18)} Neue Einnahme</button>
 ${act.length?`<div class="sec"><h2>Aktiv</h2><span class="s">Schalter = Erinnerung</span></div>`:''}
 ${act.map(x=>{const r=x.rem;return `<div class="card" style="margin-bottom:10px"><div class="row"><div class="grow" data-a="editIntake" data-v="${x.id}" style="cursor:pointer"><div class="t">${esc(x.n)}</div><div class="s">${esc(amtTxt(x))} · ${esc(x.form)}</div><div class="s" style="display:flex;align-items:center;gap:6px;margin-top:6px;color:${r&&r.on?'var(--acc)':'var(--dim)'}">${ic('bell',14)} ${r&&r.t.length?(r.on?'':'Pausiert · ')+r.t.join(', ')+' · '+dayTxt(r.d):'Keine Erinnerung'}</div></div><button class="sw ${r&&r.on?'on':''}" data-a="remTog" data-v="${x.id}" aria-label="Erinnerung für ${esc(x.n)}" aria-pressed="${!!(r&&r.on)}"></button></div></div>`}).join('')}
 ${!D.intakes.length?'<div class="card note" style="margin-top:12px">Noch keine Einnahmen. Lege Supplements oder Medikamente an und stell eine Erinnerung ein.</div>':''}
 ${end.length?`<details class="card"><summary><span class="grow t">Beendet (${end.length})</span>${chev}</summary><div style="margin-top:10px">${end.map(x=>`<div class="li" data-a="editIntake" data-v="${x.id}"><div class="grow"><div class="t">${esc(x.n)}</div><div class="s">${esc(amtTxt(x))} · bis ${fD(x.to)}</div></div></div>`).join('')}</div></details>`:''}
 ${D.log.length?`<details class="card"><summary><span class="grow t">Verlauf</span>${chev}</summary><div style="margin-top:10px">${D.log.slice(0,40).map(l=>`<div class="li" style="cursor:default"><div class="grow"><div class="t">${esc(l.text)}</div><div class="s">${esc(l.sub)}</div></div><span class="s">${fDs(l.ts.slice(0,10))} ${l.ts.slice(11,16)}</span></div>`).join('')}</div></details>`:''}
 <p class="note" style="margin:8px 4px">Reine Dokumentation. Vanta gibt keine Empfehlungen zu Einnahmen, Mengen oder Kombinationen.</p>`}
function vPerf(){const W=[...D.weights].sort((a,b)=>a.d<b.d?-1:1),lw=W[W.length-1];
 const per=(a,b)=>{const x=W.filter(w=>w.d>a&&w.d<=b);return x.length?x.reduce((s,w)=>s+w.v,0)/x.length:null};
 const d30=isoD(new Date(Date.now()-30*864e5)),d60=isoD(new Date(Date.now()-60*864e5)),p1=per(d60,d30),p2=per(d30,today()),K=W.filter(w=>w.kfa);
 return `<div class="card"><div class="row"><div class="grow"><div class="lbl">Körpergewicht</div><div class="num">${lw?de(lw.v):'–'}<small>kg</small></div></div><button class="btn sm" data-a="logWeight">${ic('plus',16)} Eintragen</button></div>${chart({x:W.map(w=>fDs(w.d)),s:[{v:W.map(w=>w.v)}],u:'kg'},'tall')}</div>
 ${p1&&p2?`<div class="card"><div class="lbl">Letzte 30 Tage vs. davor</div><div class="row" style="margin-top:8px"><div class="grow"><div class="s">Ø davor</div><div class="v">${de(p1)} kg</div></div><div class="grow"><div class="s">Ø letzte 30 Tage</div><div class="v">${de(p2)} kg</div></div><div><div class="s">Differenz</div><div class="v">${p2-p1>0?'+':''}${de(p2-p1)} kg</div></div></div></div>`:''}
 ${K.length>1?`<div class="card"><div class="lbl">Körperfett</div>${chart({x:K.map(w=>fDs(w.d)),s:[{v:K.map(w=>w.kfa),col:'#b8a6ff'}],u:'%'})}</div>`:''}
 <div class="sec"><h2>Persönliche Rekorde</h2><button class="link" data-a="addPr">+ Rekord</button></div>
 <div class="card">${D.prs.length?[...D.prs].sort((a,b)=>a.d<b.d?1:-1).map(p=>`<div class="li" data-a="delPr" data-v="${p.id}"><div class="grow"><div class="t">${esc(p.n)}</div><div class="s">${fD(p.d)}</div></div><div class="v">${de(p.v)} kg${p.reps>1?' × '+p.reps:''}</div></div>`).join(''):'<p class="note">Noch keine Rekorde. Trag deine besten Sätze ein, z. B. Kniebeuge 140 kg × 5.</p>'}</div>
 ${W.length?`<details class="card"><summary><span class="grow t">Alle Gewichtseinträge (${W.length})</span>${chev}</summary><div style="margin-top:10px">${[...W].reverse().map(w=>`<div class="li" data-a="delW" data-v="${w.d}"><div class="grow"><div class="t">${de(w.v)} kg${w.kfa?` · ${de(w.kfa)} % KFA`:''}</div><div class="s">${fD(w.d)}</div></div>${ic('trash',16)}</div>`).join('')}</div></details>`:''}`}
function vCal(){const[y,m]=S.ym,f=new Date(y,m,1),off=(f.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),td=today();let h='';
 for(let i=0;i<off;i++)h+='<div class="d x"></div>';
 for(let d=1;d<=days;d++){const k=y+'-'+pad(m+1)+'-'+pad(d),dots=[];D.events.filter(e=>e.d===k).forEach(e=>dots.push(EVT[e.type][1]));if(Object.keys(D.done).some(x=>x.startsWith(k)&&D.done[x]==='done'))dots.push(ACC);if(D.bp.some(b=>b.ts.startsWith(k))||D.diary.some(x=>x.d===k))dots.push(LO);
  h+=`<button class="d ${k===td?'today':''} ${k===S.sel?'sel':''}" data-a="day" data-v="${k}">${d}<span class="ds">${[...new Set(dots)].slice(0,3).map(c=>`<i style="background:${c}"></i>`).join('')}</span></button>`}
 const k=S.sel,ev=D.events.filter(e=>e.d===k).sort((a,b)=>a.time<b.time?-1:1),dn=Object.keys(D.done).filter(x=>x.startsWith(k)&&D.done[x]==='done').map(x=>{const[,id,t]=x.split('|'),it=D.intakes.find(i=>i.id===id);return it?[t,it.n]:null}).filter(Boolean),bp=D.bp.filter(b=>b.ts.startsWith(k));
 return `<div class="card"><div class="row" style="margin-bottom:12px"><button class="ic" data-a="mon" data-v="-1" aria-label="Vorheriger Monat">${ic('back',18)}</button><h3 class="grow" style="text-align:center">${f.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</h3><button class="ic" data-a="mon" data-v="1" aria-label="Nächster Monat" style="transform:scaleX(-1)">${ic('back',18)}</button></div>
 <div class="cal">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<div class="h">${d}</div>`).join('')}${h}</div>
 <div class="legend"><span><i style="background:#7aa7ff"></i>Arzt</span><span><i style="background:${HI}"></i>Blutuntersuchung</span><span><i style="background:${ACC}"></i>Einnahme erledigt</span><span><i style="background:${LO}"></i>Messung / Tagebuch</span></div></div>
 <div class="sec"><h2>${fD(k)}</h2><button class="link" data-a="addEvent">+ Termin</button></div>
 <div class="card">${ev.map(e=>`<div class="li" data-a="delEvent" data-v="${e.id}"><div class="dot" style="background:${EVT[e.type][1]}"></div><div class="grow"><div class="t">${esc(e.title)}</div><div class="s">${EVT[e.type][0]}${e.time?' · '+e.time:''}</div></div>${ic('trash',16)}</div>`).join('')}
 ${dn.map(([t,n])=>`<div class="li" style="cursor:default"><div class="dot"></div><div class="grow"><div class="t">${esc(n)}</div><div class="s">Einnahme erledigt · ${t}</div></div></div>`).join('')}
 ${bp.map(b=>`<div class="li" style="cursor:default"><div class="dot" style="background:${LO}"></div><div class="grow"><div class="t">Blutdruck ${b.sys}/${b.dia}${b.hr?' · Puls '+b.hr:''}</div><div class="s">${b.ts.slice(11,16)}</div></div></div>`).join('')}
 ${!ev.length&&!dn.length&&!bp.length?'<p class="note">Keine Einträge an diesem Tag.</p>':''}</div>`}
function dayAdh(d){const wd=new Date(d+'T12:00:00').getDay();let n=0,k=0;const per={};
 const td=today(),hm=nowHM();D.intakes.forEach(x=>{const st=x.created&&x.created>x.from?x.created:x.from;if(!x.rem||!x.rem.on||st>d||(x.to&&x.to<d)||!x.rem.d.includes(wd))return;x.rem.t.forEach(t=>{if(d===td&&t>hm&&D.done[d+'|'+x.id+'|'+t]!=='done')return;n++;const ok=D.done[d+'|'+x.id+'|'+t]==='done';if(ok)k++;(per[x.id]=per[x.id]||[0,0])[0]++;if(ok)per[x.id][1]++})});return{n,k,per}}
function rangeDays(n,off=0){const out=[];for(let i=n-1+off;i>=off;i--)out.push(isoD(new Date(Date.now()-i*864e5)));return out}
function adhOf(days){let n=0,k=0;const per={};days.forEach(d=>{const a=dayAdh(d);n+=a.n;k+=a.k;for(const id in a.per){(per[id]=per[id]||[0,0]);per[id][0]+=a.per[id][0];per[id][1]+=a.per[id][1]}});return{n,k,pct:n?Math.round(k/n*100):null,per}}
function vStats(){const P=S.per,days=rangeDays(P),prev=rangeDays(P,P),A=adhOf(days),A0=adhOf(prev),from=days[0];
 const cmp=(a,b,unit,good)=>a==null||b==null?'':(()=>{const d=a-b;if(Math.abs(d)<.05)return `<div class="s">= wie im Zeitraum davor</div>`;const up=d>0;return `<div class="s" style="color:${(good==='up'?up:!up)?ACC:LO}">${up?'▲':'▼'} ${de(Math.abs(d),1)}${unit} zum Zeitraum davor</div>`})();
 const col=a=>a.n===0?'#1a1f22':a.k===a.n?ACC:a.k===0?'#4d2228':a.k/a.n>=.5?'#1f8f74':'#8a5a1a';
 const hd=rangeDays(Math.min(Math.max(P,28),91)),off=(new Date(hd[0]+'T12:00:00').getDay()+6)%7;
 const ws=wSorted(),WP=ws.filter(w=>w.d>=from),WP0=ws.filter(w=>w.d>=prev[0]&&w.d<from);
 const weeks=[];for(let i=Math.min(12,Math.ceil(P/7))-1;i>=0;i--){const st=wkStart(isoD(new Date(Date.now()-i*7*864e5))),en=isoD(new Date(Date.parse(st+'T12:00:00')+6*864e5));const L=ws.filter(w=>w.d>=st&&w.d<=en);weeks.push({st,n:L.length})}
 const mx=Math.max(1,...weeks.map(w=>w.n));
 const exN=[...new Set(WP.flatMap(w=>w.ex.map(e=>e.n)))].map(n=>{const H=exHist(n).filter(h=>h.d>=from);return H.length>1?{n,a:H[0],b:H[H.length-1]}:null}).filter(Boolean).sort((x,y)=>(y.b.sc-y.a.sc)-(x.b.sc-x.a.sc));
 const Wt=[...D.weights].sort((a,b)=>a.d<b.d?-1:1).filter(w=>w.d>=from),B=D.bp.filter(b=>b.ts.slice(0,10)>=from),B0=D.bp.filter(b=>b.ts.slice(0,10)>=prev[0]&&b.ts.slice(0,10)<from),avg=(L,k)=>L.length?L.reduce((a,x)=>a+x[k],0)/L.length:null;
 const Dy=D.diary.filter(d=>d.d>=from&&d.energy),Dy0=D.diary.filter(d=>d.d>=prev[0]&&d.d<from&&d.energy);
 return `<div class="seg" id="perSeg" style="margin-top:0">${[[7,'7 Tage'],[30,'30 Tage'],[90,'3 Monate'],[365,'12 Monate']].map(([k,l])=>`<button class="${P===k?'on':''}" data-a="per" data-v="${k}">${l}</button>`).join('')}</div>
 <div class="card"><div class="lbl">Einnahmen abgehakt</div>${A.n?`<div class="num" style="margin-top:4px">${A.pct}<small>%</small></div><div class="s">${A.k} von ${A.n} Erinnerungen erledigt</div>${cmp(A.pct,A0.pct,' %','up')}
  <div class="hm" style="margin-top:14px">${['M','D','M','D','F','S','S'].map(x=>`<span class="hh">${x}</span>`).join('')}${'<i class="e"></i>'.repeat(off)}${hd.map(d=>{const a=dayAdh(d);return `<i style="background:${col(a)}" title="${fD(d)}: ${a.n?a.k+'/'+a.n:'keine'}"></i>`}).join('')}</div>
  ${P>=90?`<p class="s" style="margin-top:6px">Kalender: letzte ${hd.length} Tage</p><div class="bars" style="margin-top:12px;height:100px">${(()=>{const M={};days.forEach(d=>{const a=dayAdh(d),k=d.slice(0,7);(M[k]=M[k]||[0,0]);M[k][0]+=a.n;M[k][1]+=a.k});return Object.entries(M).filter(([,v])=>v[0]).slice(-12).map(([k,v])=>{const pc=Math.round(v[1]/v[0]*100);return `<div class="bc"><div class="bv">${pc}%</div><div class="bb" style="height:${pc*.6+2}px;background:${pc>=80?ACC:pc>=50?'#1f8f74':LO}"></div><div class="bl">${['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'][+k.slice(5)-1]}</div></div>`}).join('')})()}</div><p class="s" style="margin-top:6px">Pro Monat</p>`:''}
  <div class="legend"><span><i style="background:${ACC}"></i>alles</span><span><i style="background:#1f8f74"></i>mind. die Hälfte</span><span><i style="background:#8a5a1a"></i>weniger</span><span><i style="background:#4d2228"></i>nichts</span></div>
  <div style="margin-top:6px">${Object.entries(A.per).map(([id,[n,k]])=>{const x=D.intakes.find(i=>i.id===id);if(!x)return '';const pc=Math.round(k/n*100);return `<div style="margin-top:12px"><div class="row"><span class="grow t">${esc(x.n)}</span><span class="s">${pc} % · ${k}/${n}</span></div><div class="meter" style="margin-top:6px"><i style="width:${pc}%;background:${pc>=80?ACC:pc>=50?'#1f8f74':LO}"></i></div></div>`}).join('')}</div>`
  :'<p class="note" style="margin-top:6px">Noch keine Erinnerungen in diesem Zeitraum. Leg bei deinen Einnahmen Uhrzeiten fest und hake sie ab.</p>'}</div>
 <div class="card"><div class="lbl">Training</div>${ws.length?`<div class="row" style="margin-top:4px;align-items:flex-start"><div class="grow"><div class="num">${WP.length}<small>Trainings</small></div>${cmp(WP.length,WP0.length,'','up')}</div><div><div class="s">Volumen</div><div class="v">${tons(WP.reduce((a,w)=>a+wVol(w),0))}</div></div></div>
  <div class="bars" style="margin-top:14px">${weeks.map(w=>`<div class="bc"><div class="bv">${w.n||''}</div><div class="bb" style="height:${w.n/mx*70+2}px;background:${w.n?ACC:'#1f2528'}"></div><div class="bl">${fDs(w.st)}</div></div>`).join('')}</div><p class="s" style="margin-top:6px">Trainings pro Woche</p>`
  :'<p class="note" style="margin-top:6px">Noch keine Trainings. Leg im Bereich Training deinen Plan an.</p>'}</div>
 ${exN.length?`<div class="card"><div class="lbl">Steigerung im Zeitraum</div>${exN.slice(0,8).map(e=>{const d=e.b.sc-e.a.sc,dw=(e.b.best.w||0)-(e.a.best.w||0);return `<div class="li" data-a="exSheet" data-v="${esc(e.n)}"><div class="grow"><div class="t">${esc(e.n)}</div><div class="s">${setTxt(e.a.best)} → ${setTxt(e.b.best)}</div></div><span style="white-space:nowrap;color:${d>.01?ACC:d<-.01?LO:'var(--mute)'}">${d>.01?'▲ '+(dw>0?'+'+de(dw)+' kg':'besser'):d<-.01?'▼':'='}</span></div>`}).join('')}</div>`:''}
 <div class="card"><div class="lbl">Körper & Gesundheit</div>
  <div class="li" style="cursor:default"><div class="grow"><div class="t">Gewicht</div><div class="s">${Wt.length>1?`${de(Wt[0].v)} → ${de(Wt[Wt.length-1].v)} kg`:'zu wenig Einträge'}</div></div><span class="v">${Wt.length>1?(Wt[Wt.length-1].v-Wt[0].v>0?'+':'')+de(Wt[Wt.length-1].v-Wt[0].v)+' kg':''}</span></div>
  <div class="li" style="cursor:default"><div class="grow"><div class="t">Ø Blutdruck</div><div class="s">${B.length?B.length+' Messungen':'keine Messungen'}</div>${cmp(avg(B,'sys'),avg(B0,'sys'),' mmHg','down')}</div><span class="v">${B.length?Math.round(avg(B,'sys'))+'/'+Math.round(avg(B,'dia')):''}</span></div>
  <div class="li" style="cursor:default"><div class="grow"><div class="t">Ø Energie</div><div class="s">${Dy.length?Dy.length+' Tagebuch-Einträge':'keine Einträge'}</div>${cmp(avg(Dy,'energy'),avg(Dy0,'energy'),'','up')}</div><span class="v">${Dy.length?de(avg(Dy,'energy'))+' / 5':''}</span></div></div>`}
function vTracker(){const seg=`<div class="seg">${[['intake','Einnahmen'],['perf','Fortschritt'],['cal','Kalender'],['stats','Rückblick']].map(([k,l])=>`<button class="${S.tt===k?'on':''}" data-a="tt" data-v="${k}">${l}</button>`).join('')}</div>`;
 return head('Tracker','Dokumentation')+seg+(S.tt==='intake'?vIntake():S.tt==='perf'?vPerf():S.tt==='stats'?vStats():vCal())}
function markerRow(m){return `<div class="mk" data-a="marker" data-v="${m.k}"><div class="row"><div class="grow"><div class="t">${esc(m.n)}</div><div class="s">Ref. ${refTxt(m)} ${esc(m.u)} · ${fDs(m.d)}</div></div><div style="text-align:right"><div class="v">${de(m.v,2)} <small class="s">${esc(m.u)}</small></div>${tagSt(m,m.v)}</div></div>${rangeBar(m,m.v)}</div>`}
function vLabs(){const L=latest(),F=L.filter(m=>st(m,m.v)!=='ok'),R=labsSorted().reverse();
 if(!R.length)return `<div class="card info"><h2>Noch keine Blutwerte</h2><p class="note" style="margin:6px 0 14px;font-size:14px">Trag die Werte von deinem Laborbefund ein. Übernimm dabei am besten auch die Referenzbereiche deines Labors.</p><button class="btn pri block" data-a="addLab">${ic('plus',18)} Befund eintragen</button></div>`;
 const groups=[...new Set(L.map(m=>(mk(m.k)||{g:'Eigene Werte'}).g))];
 return `<div class="card"><div class="row"><div class="grow"><div class="lbl">Letzter Befund · ${fD(R[0].d)}</div><div class="num" style="font-size:24px;margin-top:2px">${L.length-F.length} von ${L.length}<small>Werten im Bereich</small></div></div><button class="btn sm pri" data-a="addLab">${ic('plus',16)} Befund</button></div></div>
 ${F.length?`<div class="sec"><h2>Auffällig</h2><span class="s">tippen für Details</span></div><div class="card warn">${F.map(markerRow).join('')}<p class="note" style="margin-top:12px">Ein Wert außerhalb der Referenz ist keine Diagnose, aber ein Anlass für ein Arztgespräch.</p></div>`:''}
 <div class="sec"><h2>Alle Werte</h2></div>
 ${groups.map(g=>{const G=L.filter(m=>(mk(m.k)||{g:'Eigene Werte'}).g===g),n=G.filter(m=>st(m,m.v)!=='ok').length;return `<details class="card"><summary><span class="grow t">${g}</span><span class="s">${G.length}${n?` · <span style="color:${HI}">${n} auffällig</span>`:''}</span>${chev}</summary><div style="margin-top:14px">${G.map(markerRow).join('')}</div></details>`}).join('')}
 <div class="sec"><h2>Befunde</h2></div><div class="card">${R.map(r=>`<div class="li" data-a="report" data-v="${r.id}"><div class="av">${ic('file',18)}</div><div class="grow"><div class="t">${fD(r.d)}${r.lab?' · '+esc(r.lab):''}</div><div class="s">${r.vals.length} Werte</div></div></div>`).join('')}</div>`}
function vDiary(){const td=D.diary.find(x=>x.d===today())||{},B=[...D.bp].sort((a,b)=>a.ts<b.ts?-1:1),Dy=[...D.diary].sort((a,b)=>a.d<b.d?-1:1),sy=Dy.filter(d=>d.sym&&d.sym.length).reverse().slice(0,8);
 return `<div class="card"><h2>Wie geht's dir heute?</h2><p class="note" style="margin:2px 0 14px">${td.d?'Heute schon erfasst, du kannst es anpassen.':'Dauert 20 Sekunden.'}</p>
 ${scale('sleep','Schlaf',td.sleep)}${scale('energy','Energie',td.energy)}${scale('mood','Stimmung',td.mood)}
 <div class="field"><span>Beschwerden heute?</span>${['Kopfschmerzen','Wassereinlagerungen','Hautveränderungen','Gelenkschmerzen','Übelkeit','Schlafprobleme'].map(s=>`<button class="chip ${td.sym&&td.sym.includes(s)?'on':''}" data-a="tog" data-sym="${s}">${s}</button>`).join('')}</div>
 <details style="margin-bottom:14px" ${td.stress||td.note?'open':''}><summary class="link">${ic('plus',14)} Mehr erfassen (Stress, Libido, Notiz)</summary><div style="margin-top:14px">${scale('stress','Stress',td.stress)}${scale('libido','Libido',td.libido)}<label class="field"><span>Notiz / sonstige Symptome</span><textarea id="dNote" placeholder="Optional">${esc(td.note||'')}</textarea></label></div></details>
 <button class="btn pri block" data-a="saveDiary">${td.d?'Aktualisieren':'Speichern'}</button></div>
 <div class="card"><div class="row"><div class="lbl grow">Blutdruck</div><button class="btn sm" data-a="logBp">${ic('plus',16)} Messen</button></div>${chart({x:B.map(b=>fDs(b.ts.slice(0,10))),s:[{v:B.map(b=>b.sys)},{v:B.map(b=>b.dia),col:'#7aa7ff'}],u:'mmHg'},'tall')}
 ${B.length>1?`<div class="legend"><span><i style="background:${ACC}"></i>oberer Wert</span><span><i style="background:#7aa7ff"></i>unterer Wert</span></div>`:''}</div>
 <div class="card"><div class="lbl">Energie & Stimmung</div>${chart({x:Dy.map(d=>fDs(d.d)),s:[{v:Dy.map(d=>d.energy||3),col:LO},{v:Dy.map(d=>d.mood||3),col:'#b8a6ff'}]})}${Dy.length>1?`<div class="legend"><span><i style="background:${LO}"></i>Energie</span><span><i style="background:#b8a6ff"></i>Stimmung</span></div>`:''}</div>
 ${sy.length?`<div class="sec"><h2>Beschwerden</h2></div><div class="card">${sy.map(d=>`<div class="li" style="cursor:default"><div class="grow"><div class="t">${esc(d.sym.join(', '))}</div>${d.note?`<div class="s">${esc(d.note)}</div>`:''}</div><span class="s">${fDs(d.d)}</span></div>`).join('')}</div>`:''}
 <p class="note" style="margin:8px 4px">Zeitliche Zusammenhänge mit Einnahmen sind kein Beweis für eine Ursache.</p>`}
function vHealth(){const seg=`<div class="seg" id="hSeg">${[['labs','Blutwerte'],['diary','Tagebuch'],['info','Wissen']].map(([k,l])=>`<button class="${S.ht===k?'on':''}" data-a="ht" data-v="${k}">${l}</button>`).join('')}</div>`;
 return head('Health','Blutwerte, Tagebuch & Wissen')+seg+(S.ht==='labs'?vLabs():S.ht==='diary'?vDiary():vInfo())}
function vInfo(){const q=S.q.toLowerCase(),L=MK.filter(m=>!q||m.n.toLowerCase().includes(q)||m.g.toLowerCase().includes(q)),mine=new Set(latest().map(m=>m.k));
 return `<div class="card warn"><div class="lbl">Wann sofort Hilfe holen?</div><p style="margin-top:6px;font-size:14px">Bei Brustschmerzen, Atemnot, Lähmungen, plötzlichen Seh- oder Sprachstörungen oder Bewusstlosigkeit: <b>Notruf 112</b>. Bei nicht akuten Beschwerden außerhalb der Sprechzeiten: <b>116 117</b> (ärztlicher Bereitschaftsdienst).</p></div>
 <div class="card"><h3>Was ist ein Referenzbereich?</h3><p class="note" style="margin-top:6px;font-size:14px">Der Bereich, in dem die Werte der meisten gesunden Menschen liegen. Er unterscheidet sich je nach Labor, Messmethode, Alter und Geschlecht. Deshalb immer den Bereich von deinem Befund verwenden. Ein Wert knapp außerhalb kann harmlos sein (z. B. nach hartem Training), sollte aber ärztlich eingeordnet werden.</p></div>
 <input id="q" placeholder="Wert suchen, z. B. Ferritin" value="${esc(S.q)}" style="margin:6px 0 12px">
 ${L.map(m=>`<details class="card"><summary><span class="grow"><span class="t">${esc(m.n)}</span><span class="s"> · ${m.g}</span></span>${mine.has(m.k)?'<span class="tag st-ok">deiner</span>':''}${chev}</summary><p style="margin-top:10px;font-size:14px">${esc(m.info)}</p><p class="note" style="margin-top:6px">Typischer Bereich: ${refTxt(m)} ${m.u} (laborabhängig)</p>${mine.has(m.k)?`<button class="link" style="margin-top:8px" data-a="marker" data-v="${m.k}">Meinen Verlauf ansehen</button>`:''}</details>`).join('')||'<p class="note">Nichts gefunden.</p>'}
 <p class="note" style="margin:8px 4px">Allgemeine Informationen, keine medizinische Beratung.</p>`}
function vProfile(){const p=D.profile,nOk='Notification' in window;
 return head('Profil','Einstellungen & Daten')+`<div class="card row" data-a="editProfile" style="cursor:pointer"><div class="av" style="width:56px;height:56px;font-size:18px">${esc((p.name||'?').slice(0,2).toUpperCase())}</div><div class="grow"><h2>${esc(p.name||'Ohne Namen')}</h2><div class="s">${[p.age&&p.age+' Jahre',p.height&&p.height+' cm',p.goals&&p.goals.join(', ')].filter(Boolean).join(' · ')||'Profil ergänzen'}</div></div></div>
 <div class="sec"><h2>Erinnerungen</h2></div>
 <div class="card" id="pushCard"><div class="row" style="padding:4px 0"><div class="grow"><div class="t">Push-Benachrichtigungen</div><div class="s">${D.settings.push&&D.settings.push.on?'Aktiv · kommen auch bei geschlossener App':isIOS()&&!isInst()?'Erst über „Zum Home-Bildschirm“ installieren':'Erinnerungen auch bei geschlossener App'}</div></div><button class="sw ${D.settings.push&&D.settings.push.on?'on':''}" data-a="pushTog" aria-label="Push-Benachrichtigungen"></button></div>
 ${D.settings.push&&D.settings.push.on?`<div class="li" data-a="pushTest"><div class="av">${ic('bell',18)}</div><div class="grow"><div class="t">Test-Benachrichtigung senden</div><div class="s">Zum Ausprobieren: App danach ruhig schließen</div></div></div>`:''}
 <div class="li" data-a="ics"><div class="av">${ic('cal',18)}</div><div class="grow"><div class="t">Zusätzlich in Handy-Kalender übernehmen</div><div class="s">Optional, als Backup</div></div></div></div>
 <div class="sec"><h2>Tägliche Check-ins</h2></div>
 <div class="card" id="ckCard">${(()=>{const C=ckS()||{day:{on:false,t:'21:00'},weigh:{on:false,t:'08:00',freq:'daily',wd:1}};return `
  <div class="row" style="padding:4px 0"><div class="grow"><div class="t">„Wie war dein Tag?“</div><div class="s">Energie, Stimmung, Schlaf kurz antippen</div></div><button class="sw ${C.day.on?'on':''}" data-a="ckTog" data-v="day" aria-label="Tagesfrage an oder aus"></button></div>
  ${C.day.on?`<div class="row" style="gap:10px;margin:6px 0 12px"><span class="s">Uhrzeit</span><input type="time" data-ck="day.t" value="${C.day.t}" style="flex:1"></div>`:''}
  <div class="row" style="padding:12px 0 4px;border-top:1px solid var(--line)"><div class="grow"><div class="t">„Schon gewogen?“</div><div class="s">Gewicht eintragen, später oder heute nicht</div></div><button class="sw ${C.weigh.on?'on':''}" data-a="ckTog" data-v="weigh" aria-label="Wiege-Frage an oder aus"></button></div>
  ${C.weigh.on?`<div class="seg" style="margin:8px 0">${[['daily','Täglich'],['2d','Alle 2 Tage'],['weekly','Wöchentlich']].map(([k,l])=>`<button class="${C.weigh.freq===k?'on':''}" data-a="ckFreq" data-v="${k}">${l}</button>`).join('')}</div>
   ${C.weigh.freq==='weekly'?`<div style="margin-bottom:8px">${[1,2,3,4,5,6,0].map(d=>`<button class="chip ${C.weigh.wd===d?'on':''}" data-a="ckWd" data-v="${d}" style="min-width:38px;justify-content:center;padding:0 6px;margin-right:3px">${WD.substr(d*2,2)}</button>`).join('')}</div>`:''}
   <div class="row" style="gap:10px;margin-bottom:6px"><span class="s">Uhrzeit</span><input type="time" data-ck="weigh.t" value="${C.weigh.t}" style="flex:1"></div>`:''}
  ${(C.day.on||C.weigh.on)&&!(D.settings.push&&D.settings.push.on)?`<p class="note" style="margin-top:8px">Damit die Fragen auch bei geschlossener App kommen, oben Push-Benachrichtigungen einschalten. Sonst erscheinen sie nur beim Öffnen der App.</p>`:''}`})()}</div>
 <div class="sec"><h2>Hilfe & Tour</h2></div>
 <div class="card"><button class="btn pri block" data-a="tourAll">App-Tour starten</button><p class="s" style="margin:12px 0 8px">Oder nur ein Thema:</p>${TOPICS.map(([l],i)=>`<button class="chip" data-a="tourTopic" data-v="${i}">${l}</button>`).join('')}</div>
 <div class="sec"><h2>Daten</h2></div>
 <div class="card"><div class="li" data-a="reportPdf"><div class="av">${ic('file',18)}</div><div class="grow"><div class="t">Gesundheitsbericht für den Arzt</div><div class="s">Drucken oder als PDF speichern</div></div></div>
 <div class="li" data-a="export"><div class="grow"><div class="t">Backup exportieren</div><div class="s">Alle Daten als Datei sichern</div></div></div>
 <label class="li" for="imp"><div class="grow"><div class="t">Backup importieren</div><div class="s">Ersetzt die aktuellen Daten</div></div></label><input type="file" id="imp" accept="application/json,.json" hidden>
 ${D.demo?`<div class="li" data-a="clearDemo"><div class="grow"><div class="t">Beispieldaten entfernen</div><div class="s">Startet mit leerer App</div></div></div>`:''}
 <div class="li" data-a="wipe"><div class="grow"><div class="t" style="color:var(--hi)">Alle Daten löschen</div></div></div></div>
 <div class="card info" style="margin-top:12px"><div class="lbl">Testversion</div><p class="note" style="margin-top:6px;font-size:13px">Deine Daten werden nur auf diesem Gerät gespeichert, es gibt kein Konto. Nur wenn du Push-Benachrichtigungen aktivierst, liegen deine Erinnerungen (Name, Menge, Uhrzeit, Tage) zusätzlich auf einem Server in Frankfurt, damit sie pünktlich kommen. Wenn du den Browserverlauf löschst oder das Handy wechselst, sind sie weg, also ab und zu ein Backup machen. Vanta stellt keine Diagnosen und ersetzt keine ärztliche Beratung. Nur für Erwachsene.</p></div>
 <p class="note" style="text-align:center;margin:14px 0">Vanta Athlete · Testversion 0.1</p>`}
function onboarding(){const s=S.ob,pr=`<div class="prog">${[0,1,2].map(i=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div>`;let b='',btn='';
 if(s===0){b=`<div class="hero"><svg viewBox="0 0 400 230" preserveAspectRatio="none"><rect x="0" y="80" width="400" height="70" fill="#2ef2c4" opacity=".06"/><line x1="0" x2="400" y1="80" y2="80" stroke="#2ef2c4" stroke-opacity=".3" stroke-dasharray="4 5"/><line x1="0" x2="400" y1="150" y2="150" stroke="#2ef2c4" stroke-opacity=".3" stroke-dasharray="4 5"/><path d="M0 170 C60 160 90 120 140 125 S220 90 260 110 S340 70 400 60" fill="none" stroke="#2ef2c4" stroke-width="3"/><path d="M0 190 C70 185 110 170 160 172 S260 150 300 160 S360 140 400 138" fill="none" stroke="#7aa7ff" stroke-width="2" opacity=".7"/><circle cx="260" cy="110" r="6" fill="#2ef2c4"/><circle cx="260" cy="110" r="14" fill="#2ef2c4" opacity=".15"/></svg></div>
 <h1>Deine Gesundheit und dein Training im Blick.</h1><p class="note" style="font-size:15px">Einnahmen mit Erinnerung, Blutwerte, Blutdruck, Tagebuch und Fortschritt, an einem Ort. Deine Daten bleiben auf deinem Handy.</p>${isIOS()&&!isInst()?`<div class="card info" style="margin-top:18px"><h3>iPhone: erst installieren</h3><p class="note" style="margin-top:6px;font-size:14px">Tippe unten in Safari auf <b>Teilen</b> → <b>„Zum Home-Bildschirm“</b> und starte Vanta dann über das neue Symbol. Einträge, die du hier in Safari machst, werden nicht in die installierte App übernommen.</p></div>`:''}`;btn=isIOS()&&!isInst()?`<button class="btn block" data-a="ob">Trotzdem im Browser starten</button>`:`<button class="btn pri block" data-a="ob">Los geht's</button>`}
 if(s===1){const c=S.obC;b=`<h1>Kurz zur Sicherheit</h1><p class="note" style="margin-bottom:16px">Gesundheitsdaten sind besonders geschützt. Deshalb bleiben sie bei dir.</p>
 ${[['age18','Ich bin mindestens 18 Jahre alt','Pflicht'],['terms','Ich weiß: Das ist eine Testversion, keine Diagnose und kein Ersatz für ärztliche Beratung. Meine Daten werden nur auf diesem Gerät gespeichert.','Pflicht']].map(([k,t,x])=>`<label class="check"><input type="checkbox" data-a="obC" data-v="${k}" ${c[k]?'checked':''}><span><b>${t}</b><small>${x}</small></span></label>`).join('')}`;btn=`<button class="btn pri block" data-a="ob" ${c.age18&&c.terms?'':'disabled'}>Weiter</button>`}
 if(s===2){b=`<h1>Über dich</h1><p class="note" style="margin-bottom:16px">Alles optional, du kannst es später ändern.</p>
 <label class="field"><span>Vorname</span><input id="oN" autocomplete="given-name" placeholder="z. B. Max"></label>
 <div class="f2"><label class="field"><span>Alter</span><input id="oA" inputmode="numeric" placeholder="29"></label><label class="field"><span>Geschlecht</span><select id="oS"><option>Keine Angabe</option><option>Männlich</option><option>Weiblich</option><option>Divers</option></select></label><label class="field"><span>Größe (cm)</span><input id="oH" inputmode="numeric" placeholder="182"></label><label class="field"><span>Gewicht (kg)</span><input id="oW" inputmode="decimal" placeholder="85,0"></label></div>
 <div class="field"><span>Deine Ziele</span>${['Muskelaufbau','Kraft','Fettabbau','Wettkampf','Gesundheit im Blick'].map(g=>`<button class="chip ${S.goals.includes(g)?'on':''}" data-a="goal" data-v="${g}">${g}</button>`).join('')}</div>`;btn=`<button class="btn pri block" data-a="obDone">Fertig</button>`}
 return `<div class="ob">${pr}<div class="body fade">${b}</div><div style="padding-top:14px">${btn}</div></div>`}
function app(){const V={home:vHome,training:vTraining,workout:vWorkout,tracker:vTracker,health:vHealth,profile:vProfile},v=S.v in V?S.v:(S.v='home');
 const pd=S.push&&doses().find(d=>d.k===S.push&&d.s!=='done');
 const push=pd?`<div class="push" role="alert"><div class="av" style="width:36px;height:36px">${ic('bell',18)}</div><div class="grow"><div class="s">Vanta · Erinnerung</div><div class="t">${esc(pd.x.n)} · ${pd.t}</div><div class="s">${esc(amtTxt(pd.x))}${pd.x.rem.meal!=='egal'?' · '+esc(pd.x.rem.meal):''}</div><div class="row" style="margin-top:10px;gap:8px"><button class="btn sm" data-a="snz" data-v="${esc(pd.k)}">Später</button><button class="btn sm pri" data-a="done" data-v="${esc(pd.k)}">Erledigt</button></div></div><button class="link" data-a="pushX" aria-label="Schließen" style="color:var(--mute);align-self:flex-start">✕</button></div>`:'';
 const fab=['home','tracker','health','training'].includes(v)?`<button class="fab" data-a="quick" aria-label="Schnell erfassen">${ic('plus',26)}</button>`:'';
 return `<div class="scroller" id="sc"><div class="fade">${V[v]()}</div></div>${fab}${push}<nav class="tabs">${[['home','Home','home'],['training','Training','dumb'],['tracker','Tracker','track'],['health','Health','health'],['profile','Profil','user']].map(([k,l,i])=>`<button class="${v===k||(k==='training'&&v==='workout')?'on':''}" data-a="go" data-v="${k}">${ic(i,22)}<span>${l}</span></button>`).join('')}</nav>`}
let lastKey='';
function render(){const sc=$('#sc'),key=S.v+S.tt+S.ht,top=sc?sc.scrollTop:0;CH={};cid=0;
 $('#app').innerHTML=D.profile?app():onboarding();
 const n=$('#sc');if(n&&key===lastKey)n.scrollTop=top;lastKey=key;drawAll();
 const q=$('#q');if(q)q.oninput=()=>{S.q=q.value;const p=q.selectionStart;render();const n2=$('#q');n2.focus();n2.setSelectionRange(p,p)};
 const im=$('#imp');if(im)im.onchange=()=>{const f=im.files[0];if(!f)return;f.text().then(t=>{try{const o=JSON.parse(t);if(!o||typeof o!=='object'||!('intakes' in o))throw 0;D=Object.assign(blank(),o);save();toast('Backup importiert');render()}catch(e){toast('Datei ist kein gültiges Vanta-Backup')}})};
}

/* ---------- Formulare ---------- */
const tChip=t=>`<span class="chip on" data-t="${t}">${t}<button class="x" data-a="rtDel" aria-label="${t} entfernen">✕</button></span>`;
const UNITS=['g','mg','µg','IE','ml','Stück','Tropfen','Kapsel'];
function editIntake(id){const nw=id==='new',x=nw?{n:'',amt:'',unit:'g',c:'Supplement',form:'Oral',from:today(),to:'',note:''}:D.intakes.find(i=>i.id===id);if(!x)return;
 const r=x.rem||{on:true,t:['08:00'],d:[0,1,2,3,4,5,6],meal:'egal'};
 sheet(`<h2>${nw?'Neue Einnahme':esc(x.n)}</h2><p class="note" style="margin:4px 0 14px">Du trägst selbst ein, was du dokumentieren willst.</p>
 <label class="field"><span>Name</span><input id="iN" value="${esc(x.n)}" placeholder="z. B. Magnesium"></label>
 <div class="f2"><label class="field"><span>Menge</span><input id="iA" value="${esc(x.amt)}" inputmode="decimal" placeholder="z. B. 300"></label><label class="field"><span>Einheit</span><select id="iU">${UNITS.map(u=>`<option ${u===x.unit?'selected':''}>${u}</option>`).join('')}</select></label></div>
 <div class="field"><span>Form</span><div>${['Oral','Injektion','Topisch','Inhalativ','Sonstige'].map(o=>`<button class="chip fchip ${o===(x.form||'Oral')?'on':''}" data-a="pickForm" data-v="${o}">${o==='Injektion'?'Injektion / Spritze':o==='Topisch'?'Topisch (Creme/Gel)':o}</button>`).join('')}</div></div>
 <div class="card" style="background:var(--card2)"><div class="row"><b class="grow" style="display:flex;align-items:center;gap:8px">${ic('bell',18)} Erinnerung</b><button class="sw ${r.on?'on':''}" id="rOn" data-a="swTog" aria-label="Erinnerung an oder aus"></button></div>
 <div id="rBox" style="opacity:${r.on?1:.4};margin-top:12px"><div class="field"><span>Uhrzeiten</span><div id="rT">${r.t.map(tChip).join('')}</div><div class="row" style="gap:8px"><input type="time" id="rNew" value="20:00" style="flex:1"><button class="btn sm" data-a="rtAdd">+ Uhrzeit</button></div></div>
 <div class="field"><span>Tage</span><div>${[1,2,3,4,5,6,0].map(d=>`<button class="chip day ${r.d.includes(d)?'on':''}" data-a="tog" data-day="${d}" style="min-width:38px;justify-content:center;padding:0 6px;margin-right:3px">${WD.substr(d*2,2)}</button>`).join('')}</div></div>
 <label class="field" style="margin:0"><span>Hinweis</span><select id="rMeal">${['egal','vor dem Essen','zum Essen','nach dem Essen'].map(o=>`<option ${o===r.meal?'selected':''}>${o}</option>`).join('')}</select></label></div></div>
 <details style="margin:4px 0 16px"><summary class="link">Weitere Angaben (Kategorie, Zeitraum, Notiz)</summary><div style="margin-top:12px">
 <div class="f2"><label class="field"><span>Kategorie</span><select id="iC">${['Supplement','Medikament','Sonstiges'].map(o=>`<option ${o===x.c?'selected':''}>${o}</option>`).join('')}</select></label>
 <label class="field"><span>Beginn</span><input type="date" id="iD" value="${x.from}"></label><label class="field"><span>Ende (optional)</span><input type="date" id="iE" value="${x.to||''}"></label></div>
 <label class="field"><span>Notiz</span><textarea id="iNo">${esc(x.note)}</textarea></label></div></details>
 <button class="btn pri block" data-a="saveIntake" data-v="${id}">Speichern</button>
 ${!nw?`<button class="btn block" style="margin-top:8px" data-a="endIntake" data-v="${id}">Einnahme beenden</button><button class="btn danger block" style="margin-top:8px" data-a="delIntake" data-v="${id}">Löschen</button>`:''}
 <p class="note" style="margin-top:12px">Reine Dokumentation, keine Empfehlungen.</p>`)}
let labRows=0;
function labRow(k){const i=labRows++,m=mk(k)||{u:'',lo:'',hi:''};return `<div class="card lr" style="background:var(--card2);padding:12px;margin-bottom:8px" data-i="${i}"><div class="row" style="gap:8px"><select class="lk" data-i="${i}" style="flex:1">${MK.map(x=>`<option value="${x.k}" ${x.k===k?'selected':''}>${x.n}</option>`).join('')}<option value="custom" ${k==='custom'?'selected':''}>Anderer Wert…</option></select><button class="btn sm" data-a="lrDel" aria-label="Zeile entfernen">✕</button></div>
 <input class="lc" placeholder="Name des Werts" style="margin-top:8px;${k==='custom'?'':'display:none'}">
 <div class="row" style="gap:8px;margin-top:8px"><input class="lv" inputmode="decimal" placeholder="Wert" style="flex:1.2"><input class="lu" value="${esc(m.u)}" placeholder="Einheit" style="flex:1"></div>
 <div class="row" style="gap:8px;margin-top:8px"><span class="s" style="flex:none">Ref.</span><input class="llo" inputmode="decimal" value="${m.lo??''}" placeholder="von"><span class="s">–</span><input class="lhi" inputmode="decimal" value="${m.hi??''}" placeholder="bis"></div></div>`}
function bindLabRows(){$$('.lk').forEach(s=>s.onchange=()=>{const c=s.closest('.lr'),m=mk(s.value);c.querySelector('.lc').style.display=s.value==='custom'?'':'none';if(m){c.querySelector('.lu').value=m.u;c.querySelector('.llo').value=m.lo??'';c.querySelector('.lhi').value=m.hi??''}})}
function markerSheet(k){const H=hist(k),last=H[H.length-1],m={...(mk(k)||{n:last.n,g:'Eigene Werte',info:''}),...last};
 sheet(`<div class="lbl">${esc(m.g)}</div><h2>${esc(m.n)}</h2>
 <div class="row" style="margin-top:12px"><div class="num">${de(m.v,2)}<small>${esc(m.u)}</small></div>${tagSt(m,m.v)}</div><div class="s">Referenz deines Labors: ${refTxt(m)} ${esc(m.u)} · ${fD(m.d)}</div>
 ${chart({x:H.map(h=>fDs(h.d)),s:[{v:H.map(h=>h.v)}],ref:[m.lo,m.hi],u:m.u},'tall')}
 <table style="margin-top:8px"><tbody>${[...H].reverse().map(h=>`<tr><td>${fD(h.d)}</td><td class="r">${de(h.v,2)} ${esc(h.u)}</td><td class="r">${tagSt(h,h.v)}</td></tr>`).join('')}</tbody></table>
 ${m.info?`<div class="card" style="margin-top:14px"><div class="lbl">Was bedeutet das?</div><p style="margin-top:6px;font-size:14px">${esc(m.info)}</p></div>`:''}
 <p class="note" style="margin-top:10px">Keine Diagnose. Werte außerhalb der Referenz bitte ärztlich einordnen lassen.</p>`)}
function reportHTML(){const p=D.profile,L=latest(),F=L.filter(m=>st(m,m.v)!=='ok'),td=today(),B=[...D.bp].sort((a,b)=>a.ts<b.ts?1:-1).slice(0,10),W=[...D.weights].sort((a,b)=>a.d<b.d?1:-1).slice(0,6),sy=D.diary.filter(d=>d.sym&&d.sym.length).sort((a,b)=>a.d<b.d?1:-1).slice(0,10);
 const row=(a,b,cl='')=>`<div class="rl"><span>${a}</span><span class="${cl}">${b}</span></div>`;
 return `<h3>Gesundheitsbericht${p.name?' · '+esc(p.name):''}</h3><p style="margin:2px 0 12px;color:#555">Erstellt am ${fD(td)} mit Vanta (Testversion) · selbst dokumentierte Daten${p.age?' · '+p.age+' Jahre':''}${p.height?' · '+p.height+' cm':''}</p>
 <b>Laborwerte (letzter Stand)</b>${L.length?L.map(m=>row(`${esc(m.n)} <span style="color:#777">(${fD(m.d)})</span>`,`${de(m.v,2)} ${esc(m.u)} · Ref. ${refTxt(m)}`,st(m,m.v)!=='ok'?'h':'')).join(''):row('Keine','')}
 <b style="display:block;margin-top:12px">Aktuelle Einnahmen (dokumentiert)</b>${D.intakes.filter(x=>!x.to||x.to>=td).map(x=>row(esc(x.n),`${esc(amtTxt(x))} · ${esc(x.form)}${x.rem&&x.rem.on?' · '+x.rem.t.join(', '):''} · seit ${fD(x.from)}`)).join('')||row('Keine','')}
 <b style="display:block;margin-top:12px">Blutdruck (letzte Messungen)</b>${B.map(b=>row(fD(b.ts.slice(0,10))+' '+b.ts.slice(11,16),`${b.sys}/${b.dia} mmHg${b.hr?' · Puls '+b.hr:''}`)).join('')||row('Keine','')}
 <b style="display:block;margin-top:12px">Gewicht</b>${W.map(w=>row(fD(w.d),de(w.v)+' kg')).join('')||row('Keine','')}
 <b style="display:block;margin-top:12px">Dokumentierte Beschwerden</b>${sy.map(d=>row(fD(d.d),esc(d.sym.join(', '))+(d.note?' – '+esc(d.note):''))).join('')||row('Keine','')}
 ${F.length?`<p style="margin-top:12px"><b>Fragen fürs Gespräch:</b> Wie sind ${F.map(m=>esc(m.n)).join(', ')} einzuordnen? Ist eine Kontrolle sinnvoll?</p>`:''}`}
function demo(){const d0=new Date(),dd=n=>isoD(new Date(d0-n*864e5)),r=()=>Math.random();
 D.intakes=[{id:'k1',n:'Kreatin-Monohydrat',amt:'5',unit:'g',c:'Supplement',form:'Oral',from:dd(120),to:'',note:'Mit Wasser',rem:{on:true,t:['08:00'],d:[0,1,2,3,4,5,6],meal:'nach dem Essen'}},
 {id:'k2',n:'Vitamin D3',amt:'2000',unit:'IE',c:'Supplement',form:'Oral',from:dd(60),to:'',note:'',rem:{on:true,t:['08:00'],d:[0,1,2,3,4,5,6],meal:'zum Essen'}},
 {id:'k3',n:'Omega-3',amt:'2',unit:'g',c:'Supplement',form:'Oral',from:dd(200),to:'',note:'',rem:{on:true,t:['19:00'],d:[0,1,2,3,4,5,6],meal:'zum Essen'}},
 {id:'k4',n:'Magnesium',amt:'300',unit:'mg',c:'Supplement',form:'Oral',from:dd(150),to:dd(40),note:'',rem:{on:false,t:['21:00'],d:[0,1,2,3,4,5,6],meal:'egal'}}];
 D.weights=Array.from({length:12},(_,i)=>({d:dd(77-i*7),v:+(86.2+i*.27+(r()-.5)*.4).toFixed(1),kfa:+(15.8-i*.06).toFixed(1)}));
 D.bp=Array.from({length:14},(_,i)=>({ts:dd(26-i*2)+'T07:40:00',sys:Math.round(124+r()*8),dia:Math.round(79+r()*5),hr:Math.round(60+r()*5)}));
 D.diary=Array.from({length:14},(_,i)=>({d:dd(13-i),sleep:3+Math.round(r()*2),energy:3+Math.round(r()*2),mood:3+Math.round(r()*2),sym:i===10?['Kopfschmerzen']:i===4?['Schlafprobleme']:[],note:''}));
 const L=(k,v,u)=>{const m=mk(k);return{k,n:m.n,u:u||m.u,v,lo:m.lo,hi:m.hi}};
 D.labs=[{id:'l1',d:dd(100),lab:'Beispiel-Labor',vals:[L('hkt',45),L('hb',15.3),L('fer',72),L('ldl',124),L('hdl',52),L('tg',110),L('alt',38),L('ast',41),L('ck',520),L('krea',1.12),L('egfr',93),L('hba1c',5.3),L('vd',22)]},
 {id:'l2',d:dd(13),lab:'Beispiel-Labor',vals:[L('hkt',46.2),L('hb',15.6),L('fer',64),L('ldl',138),L('hdl',49),L('tg',121),L('alt',56),L('ast',62),L('ck',890),L('krea',1.24),L('egfr',88),L('hba1c',5.3),L('vd',31)]}];
 D.events=[{id:'e1',d:dd(-6),time:'09:30',type:'doc',title:'Hausarzt · Befundbesprechung'},{id:'e2',d:dd(-60),time:'08:00',type:'lab',title:'Kontrolle Blutbild & Leberwerte'}];
 D.prs=[{id:'p1',n:'Kniebeuge',v:160,reps:5,d:dd(3)},{id:'p2',n:'Bankdrücken',v:120,reps:3,d:dd(10)},{id:'p3',n:'Kreuzheben',v:200,reps:3,d:dd(20)}];
 D.plans=['Push','Pull','Beine'].map((k,i)=>({id:'pl'+i,name:k,ex:TPLS[k].map(([n,sets,reps])=>({n,sets,reps}))}));
 const base={'Bankdrücken':100,'Schrägbankdrücken':80,'Schulterdrücken':60,'Seitheben':12,'Trizepsdrücken am Kabel':30,'Klimmzüge':0,'Rudern mit Langhantel':80,'Latziehen':70,'Face Pulls':25,'Bizepscurls':16,'Kniebeuge':140,'Rumänisches Kreuzheben':110,'Beinpresse':200,'Beinbeuger':45,'Wadenheben':80};
 D.workouts=[];for(let k=0;k<9;k++){const p=D.plans[k%3],wk=Math.floor(k/3),day=26-k*3;D.workouts.push({id:'w'+k,d:dd(day),ts:dd(day)+'T18:00:00',dur:55+Math.round(r()*20),name:p.name,planId:p.id,note:'',prs:0,ex:p.ex.map(e=>{const bw=base[e.n],w=bw?bw+wk*2.5:0,rp=num(e.reps.split('-')[1]||e.reps)||8;return{n:e.n,sets:Array.from({length:e.sets},(_,j)=>({w,r:Math.max(3,rp-j-(wk===0?1:0))}))}})})}
 D.workouts.reverse();
 D.intakes.forEach(x=>x.created=dd(75));D.done={};for(let i=1;i<=75;i++){const d=dd(i),wd=new Date(d+'T12:00:00').getDay();D.intakes.forEach(x=>{if(!x.rem||x.from>d||(x.to&&x.to<d))return;x.rem.t.forEach(t=>{if(x.rem.d.includes(wd)&&r()<(x.id==='k3'?.7:.9))D.done[d+'|'+x.id+'|'+t]='done'})})}
 D.log=[];D.demo=true;D.active=null;save()}

/* ---------- Aktionen ---------- */
const A={
 go:v=>{S.v=v;close();render();$('#sc').scrollTop=0},tt:v=>{S.tt=v;render()},per:v=>{S.per=+v;render()},ht:v=>{S.ht=v;render()},close,
 tog:(v,el)=>el.classList.toggle('on'),
 pick:(v,el)=>el.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el)),
 ob:()=>{S.ob++;render()},obC:(v,el)=>{S.obC[v]=el.checked;render()},
 goal:(v,el)=>{S.goals.includes(v)?S.goals.splice(S.goals.indexOf(v),1):S.goals.push(v);el.classList.toggle('on')},
 obDone:()=>{const w=num($('#oW').value);D.profile={name:$('#oN').value.trim(),age:num($('#oA').value),sex:$('#oS').value,height:num($('#oH').value),goals:[...S.goals],created:new Date().toISOString()};if(w&&w>30&&w<300)D.weights.push({d:today(),v:w});save();render();setTimeout(()=>sheet(`<h2>Kurze Tour durch die App?</h2><p style="margin:8px 0 16px;color:var(--mute)">Ca. 1 Minute. Wir zeigen dir, wo du was findest, und du tippst selbst mit. Du kannst sie jederzeit unter Profil → Hilfe & Tour wiederholen.</p><button class="btn pri block" data-a="tourAll">Ja, zeig mir alles</button><button class="btn block" style="margin-top:8px" data-a="close">Später</button>`),300)},
 iosX:()=>{D.settings.iosHint=true;save();render()},
 demo:()=>{const st=D.settings;demo();D.settings=st;save();pushSync();toast('Beispieldaten geladen');render()},
 clearDemo:()=>{const p=D.profile,st=D.settings;D=blank();D.profile=p;D.settings=st;pushSync();save();toast('Beispieldaten entfernt');render()},
 quick:()=>sheet(`<h2>Was möchtest du erfassen?</h2><div class="tiles" style="margin-top:16px">${[['goTraining','','Training','dumb'],['editIntake','new','Einnahme','bell'],['logWeight','','Gewicht','scale'],['logBp','','Blutdruck & Puls','health'],['diary','',"Wie geht's dir?",'user'],['addLab','','Blutwerte','file']].map(([a,v,l,i])=>`<button class="tile" data-a="${a}" data-v="${v}">${ic(i,24)}<b>${l}</b></button>`).join('')}</div>`),
 openStats:()=>{S.v='tracker';S.tt='stats';render()},
 goTraining:()=>{close();S.v=D.active?'workout':'training';render()},
 editPlan:v=>editPlan(v),startWo:v=>startWo(v),exSheet:v=>exSheet(v),woSheet:v=>woSheet(v),
 prAdd:()=>$('#pRows').insertAdjacentHTML('beforeend',planRow(null)),prDel:(v,el)=>el.closest('.pr-row').remove(),
 savePlan:v=>{const name=$('#plN').value.trim(),ex=$$('.pr-row').map(r=>({n:r.querySelector('.pn').value.trim(),sets:Math.max(1,Math.min(10,num(r.querySelector('.ps').value)||3)),reps:r.querySelector('.pw').value.trim()})).filter(e=>e.n);
  if(!name){toast('Bitte einen Namen eingeben');return}if(!ex.length){toast('Bitte mindestens eine Übung eintragen');return}
  if(v==='new')D.plans.push({id:uid(),name,ex});else Object.assign(D.plans.find(p=>p.id===v),{name,ex});save();close();toast('Plan gespeichert');S.v='training';render()},
 delPlan:v=>{if(!confirmTwice('pl'+v,'Nochmal tippen zum Löschen'))return;D.plans=D.plans.filter(p=>p.id!==v);save();close();render()},
 addSet:v=>{const e=D.active.ex[+v],l=e.sets[e.sets.length-1]||{};e.sets.push({w:l.w??null,r:l.r??null});save();render()},
 setDone:v=>{const[i,j]=v.split('.').map(Number),x=D.active.ex[i].sets[j];if(x.done){x.done=false;save();render();return}
  const ph=phFor(i,j);if(x.w==null&&ph.w!=null)x.w=ph.w;if(x.r==null&&ph.r!=null)x.r=ph.r;if(!(x.r>0)){toast('Bitte Wiederholungen eintragen');return}
  x.done=true;const b=bestScore(D.active.ex[i].n,D.active.id);save();render();if(b>0&&score(x)>b)toast('Neuer Rekord bei '+D.active.ex[i].n+'!')},
 addEx:()=>sheet(`<h2>Übung hinzufügen</h2><div class="row" style="gap:8px;margin-top:14px"><input id="exN" list="exl" placeholder="Name der Übung" style="flex:1"><button class="btn pri" data-a="addExOk">Hinzufügen</button></div>${exList}
  <div style="margin-top:14px">${[...new Set([...wSorted().reverse().flatMap(w=>w.ex.map(e=>e.n)),...EXLIB])].filter(n=>!D.active.ex.some(e=>e.n===n)).slice(0,24).map(n=>`<button class="chip" data-a="addExOk" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>`),
 addExOk:v=>{const n=(v||$('#exN').value||'').trim();if(!n){toast('Bitte einen Namen eingeben');return}const L=exHist(n).pop(),k=L?L.sets.length:3;D.active.ex.push({n,target:'',sets:Array.from({length:k},()=>({}))});save();close();render();const sc=$('#sc');sc.scrollTop=sc.scrollHeight},
 exMenu:v=>{const e=D.active.ex[+v];sheet(`<h2>${esc(e.n)}</h2><div style="margin-top:12px"><button class="btn block" data-a="exUp" data-v="${v}" style="margin-bottom:8px">Nach oben verschieben</button><button class="btn block" data-a="setDel" data-v="${v}" style="margin-bottom:8px">Letzten Satz entfernen</button>${exHist(e.n,D.active.id).length?`<button class="btn block" data-a="exSheet" data-v="${esc(e.n)}" style="margin-bottom:8px">Verlauf ansehen</button>`:''}<button class="btn danger block" data-a="exDel" data-v="${v}">Übung entfernen</button></div>`)},
 exUp:v=>{const i=+v;if(i>0){const a=D.active.ex;[a[i-1],a[i]]=[a[i],a[i-1]];save()}close();render()},
 setDel:v=>{const e=D.active.ex[+v];if(e.sets.length>1)e.sets.pop();save();close();render()},
 exDel:v=>{D.active.ex.splice(+v,1);save();close();render()},
 cancelWo:()=>{if(!confirmTwice('cw','Nochmal tippen: Training verwerfen'))return;D.active=null;save();S.v='training';render()},
 finishWo:()=>{const W=D.active,ex=W.ex.map(e=>({n:e.n,sets:e.sets.filter(x=>x.r>0&&(x.done||x.w!=null)).map(x=>({w:x.w||0,r:x.r}))})).filter(e=>e.sets.length);
  if(!ex.length){toast('Noch kein Satz eingetragen. Tippe bei einem Satz auf ✓');return}
  const cmp=ex.map(e=>{const H=exHist(e.n,W.id),prev=H[H.length-1],b=Math.max(0,...H.map(h=>h.sc)),best=e.sets.reduce((a,x)=>score(x)>score(a)?x:a,e.sets[0]);return{n:e.n,best,prev,pr:b>0&&score(best)>b,up:prev?score(best)-prev.sc:0}});
  const w={id:W.id,d:today(),ts:W.ts,dur:Math.max(1,Math.round((Date.now()-Date.parse(W.ts))/60000)),name:W.name,planId:W.planId,note:W.note,ex,prs:cmp.filter(c=>c.pr).length};
  D.workouts.push(w);D.active=null;addLog('Training: '+w.name,wSets(w)+' Sätze · '+tons(wVol(w)));save();S.v='training';render();
  sheet(`<div class="lbl">Training gespeichert</div><h2>Stark, ${esc(D.profile.name||'gut gemacht')}!</h2><div class="g3" style="margin-top:14px"><div class="card"><div class="s">Dauer</div><div class="v">${w.dur} min</div></div><div class="card"><div class="s">Sätze</div><div class="v">${wSets(w)}</div></div><div class="card"><div class="s">Volumen</div><div class="v">${tons(wVol(w))}</div></div></div>
  <div class="sec" style="margin-left:0"><h3>Im Vergleich zu letztem Mal</h3></div>${cmp.map(c=>`<div class="li" style="cursor:default"><div class="grow"><div class="t">${esc(c.n)}${c.pr?' <span class="tag st-ok">Rekord</span>':''}</div><div class="s">Bester Satz: ${setTxt(c.best)}${c.prev?' · letztes Mal '+setTxt(c.prev.best):''}</div></div><span style="color:${!c.prev?'var(--mute)':c.up>.01?ACC:c.up<-.01?LO:'var(--mute)'};white-space:nowrap">${!c.prev?'neu':c.up>.01?'▲':c.up<-.01?'▼':'='}</span></div>`).join('')}
  <button class="btn pri block" style="margin-top:14px" data-a="close">Fertig</button>`)},
 delWo:v=>{if(!confirmTwice('wo'+v,'Nochmal tippen zum Löschen'))return;D.workouts=D.workouts.filter(w=>w.id!==v);save();close();render()},
 diary:()=>{close();S.v='health';S.ht='diary';render()},
 editIntake:v=>editIntake(v||'new'),
 rtAdd:()=>{const t=$('#rNew').value;if(!t||document.querySelector(`#rT [data-t="${t}"]`))return;$('#rT').insertAdjacentHTML('beforeend',tChip(t))},
 rtDel:(v,el)=>el.parentElement.remove(),
 swTog:(v,el)=>{el.classList.toggle('on');$('#rBox').style.opacity=el.classList.contains('on')?1:.4},
 tourAll:()=>tourStart(TOUR.map((_,i)=>i)),tourTopic:v=>{const[l,L]=TOPICS[+v];tourStart(L)},
 ckTog:v=>{const C=D.settings.ck=D.settings.ck||{day:{on:false,t:'21:00'},weigh:{on:false,t:'08:00',freq:'daily',wd:1}};C[v].on=!C[v].on;save();pushSync();toast(C[v].on?(v==='day'?'Tagesfrage an · '+C.day.t:'Wiege-Frage an · '+C.weigh.t):'Ausgeschaltet');render()},
 ckFreq:v=>{D.settings.ck.weigh.freq=v;save();pushSync();render()},
 ckWd:v=>{D.settings.ck.weigh.wd=+v;save();pushSync();render()},
 ckSet:v=>{const[k,a]=v.split('|'),td=today();D.ci[td]=D.ci[td]||{};D.ci[td][k]=a==='snz'?'snz:'+addMin(nowHM(),60):'skip';save();pushSync();toast(a==='snz'?'Ich frag in 1 Stunde nochmal':'Alles klar, heute nicht mehr');render()},
 ckWeigh:()=>{const v=num($('#ckW').value);if(!(v>30&&v<300)){toast('Bitte ein gültiges Gewicht eingeben');return}const td=today();D.weights=D.weights.filter(w=>w.d!==td);D.weights.push({d:td,v});(D.ci[td]=D.ci[td]||{}).weigh='done';addLog('Gewicht '+de(v)+' kg',fD(td));save();pushSync();toast('Gespeichert');render()},
 ckDay:()=>{const e={d:today(),sleep:pickVal('sleep'),energy:pickVal('energy'),mood:pickVal('mood'),sym:$$('[data-sym].on').map(b=>b.dataset.sym),note:''};if(!e.sleep&&!e.energy&&!e.mood&&!e.sym.length){toast('Tippe mindestens einen Wert an');return}
  const old=D.diary.find(x=>x.d===e.d);D.diary=D.diary.filter(x=>x.d!==e.d);D.diary.push(Object.assign(old||{},e));(D.ci[e.d]=D.ci[e.d]||{}).day='done';save();pushSync();toast('Danke, gespeichert');render()},
 pickForm:(v,el)=>$$('.fchip').forEach(b=>b.classList.toggle('on',b===el)),
 saveIntake:v=>{const n=$('#iN').value.trim();if(!n){toast('Bitte einen Namen eingeben');return}
  const on=$('#rOn').classList.contains('on'),t=$$('#rT [data-t]').map(e=>e.dataset.t).sort(),d=$$('.chip.day.on').map(e=>+e.dataset.day);
  if(on&&(!t.length||!d.length)){toast('Bitte Uhrzeit und Tage wählen');return}
  const f={n,amt:$('#iA').value.trim(),unit:$('#iU').value,c:$('#iC').value,form:(document.querySelector('.fchip.on')||{dataset:{v:'Oral'}}).dataset.v,from:$('#iD').value||today(),to:$('#iE').value||'',note:$('#iNo').value.trim(),rem:{on,t,d,meal:$('#rMeal').value}};
  if(v==='new'){D.intakes.unshift({id:uid(),created:today(),...f});addLog(n,amtTxt(f)+' · angelegt')}else Object.assign(D.intakes.find(i=>i.id===v),f);
  save();close();toast(on?'Gespeichert · Erinnerung '+t.join(', '):'Gespeichert');render();checkReminders();pushSync()},
 endIntake:v=>{const x=D.intakes.find(i=>i.id===v);const y=new Date(Date.now()-864e5);x.to=isoD(y);if(x.rem)x.rem.on=false;save();close();toast('Einnahme beendet');render();pushSync()},
 delIntake:v=>{if(!confirmTwice('del'+v,'Nochmal tippen zum Löschen'))return;D.intakes=D.intakes.filter(i=>i.id!==v);save();close();toast('Gelöscht');render();pushSync()},
 remTog:v=>{const x=D.intakes.find(i=>i.id===v);if(!x.rem||!x.rem.t.length){editIntake(v);return}x.rem.on=!x.rem.on;save();toast(x.rem.on?'Erinnerung an: '+x.rem.t.join(', '):'Erinnerung pausiert');render();pushSync()},
 done:v=>{const id=v.split('|')[1],x=D.intakes.find(i=>i.id===id);D.done[v]='done';S.push=null;addLog(x.n,amtTxt(x)+' · '+x.form+' · erledigt');save();toast(x.n+' abgehakt');render()},
 undo:v=>{delete D.done[v];save();render()},
 snz:v=>{D.done[v]='snz:'+addMin(nowHM(),30);S.push=null;save();toast('Erinnere dich in 30 Minuten');render();pushSync()},
 pushX:()=>{S.push=null;render()},
 logWeight:()=>sheet(`<h2>Gewicht eintragen</h2><div class="f2" style="margin-top:14px"><label class="field"><span>Gewicht (kg)</span><input id="wv" inputmode="decimal" placeholder="85,0"></label><label class="field"><span>Körperfett % (optional)</span><input id="wk" inputmode="decimal" placeholder="15"></label></div><label class="field"><span>Datum</span><input type="date" id="wd" value="${today()}"></label><button class="btn pri block" data-a="saveW">Speichern</button>`),
 saveW:()=>{const v=num($('#wv').value),k=num($('#wk').value),d=$('#wd').value||today();if(!(v>30&&v<300)){toast('Bitte ein gültiges Gewicht eingeben');return}D.weights=D.weights.filter(w=>w.d!==d);D.weights.push({d,v,...(k&&k>2&&k<70?{kfa:k}:{})});addLog('Gewicht '+de(v)+' kg',fD(d));save();pushSync();close();toast('Gespeichert');render()},
 delW:v=>{if(!confirmTwice('w'+v,'Nochmal tippen zum Löschen'))return;D.weights=D.weights.filter(w=>w.d!==v);save();render()},
 logBp:()=>sheet(`<h2>Blutdruck & Puls</h2><p class="note" style="margin:4px 0 14px">Am besten sitzend, nach 5 Minuten Ruhe, am Oberarm.</p><div class="f2"><label class="field"><span>Oberer Wert</span><input id="bS" inputmode="numeric" placeholder="128"></label><label class="field"><span>Unterer Wert</span><input id="bD" inputmode="numeric" placeholder="82"></label></div><label class="field"><span>Puls (optional)</span><input id="bH" inputmode="numeric" placeholder="63"></label><button class="btn pri block" data-a="saveBp">Speichern</button>`),
 saveBp:()=>{const a=num($('#bS').value),b=num($('#bD').value),h=num($('#bH').value);if(!(a>60&&a<260&&b>30&&b<160)){toast('Bitte beide Werte eingeben');return}
  const ts=new Date(),iso=isoD(ts)+'T'+pad(ts.getHours())+':'+pad(ts.getMinutes())+':00';D.bp.push({ts:iso,sys:a,dia:b,...(h&&h>25&&h<230?{hr:h}:{})});addLog(`Blutdruck ${a}/${b} mmHg`,h?'Puls '+h:'');save();
  if(a>=180||b>=110){sheet(`<div class="card warn"><div class="lbl">Sehr hoher Blutdruck</div><p style="margin-top:6px">Werte ab 180/110 mmHg sollten zeitnah ärztlich abgeklärt werden. Bei Brustschmerz, Atemnot, Seh- oder Sprachstörungen sofort <b>112</b> anrufen. Sonst: Hausarzt oder <b>116 117</b>.</p></div><button class="btn block" data-a="close">Verstanden</button>`);render();return}
  close();toast(a>=140||b>=90?'Gespeichert · Wert erhöht, im Blick behalten':'Gespeichert');render()},
 saveDiary:()=>{const e={d:today(),sleep:pickVal('sleep'),energy:pickVal('energy'),mood:pickVal('mood'),stress:pickVal('stress'),libido:pickVal('libido'),sym:$$('[data-sym].on').map(b=>b.dataset.sym),note:($('#dNote')||{}).value?.trim()||''};
  if(!e.sleep&&!e.energy&&!e.mood&&!e.sym.length&&!e.note){toast('Wähle mindestens einen Wert');return}D.diary=D.diary.filter(x=>x.d!==e.d);D.diary.push(e);save();pushSync();toast('Tagebuch gespeichert');render()},
 addLab:()=>{labRows=0;sheet(`<h2>Blutwerte eintragen</h2><p class="note" style="margin:4px 0 14px">Übertrag die Werte von deinem Befund. Die Referenz ist vorausgefüllt, bitte mit dem Bereich deines Labors abgleichen.</p>
  <div class="f2"><label class="field"><span>Datum der Blutabnahme</span><input type="date" id="lD" value="${today()}"></label><label class="field"><span>Labor / Praxis (optional)</span><input id="lL" placeholder="z. B. Hausarzt"></label></div>
  <div id="lRows">${['hkt','ldl','hdl','alt','krea','vd'].map(labRow).join('')}</div>
  <div class="row" style="gap:8px;margin-bottom:10px"><button class="btn grow" data-a="lrAdd">${ic('plus',16)} Wert aus Liste</button><button class="btn grow" data-a="lrCustom">${ic('plus',16)} Eigener Wert</button></div>
  <button class="btn pri block" data-a="saveLab">Prüfen & speichern</button><p class="note" style="margin-top:10px">Leere Zeilen werden ignoriert.</p>`);bindLabRows()},
 lrCustom:()=>{$('#lRows').insertAdjacentHTML('beforeend',labRow('custom'));bindLabRows()},
 lrAdd:()=>{$('#lRows').insertAdjacentHTML('beforeend',labRow('tg'));bindLabRows()},
 lrDel:(v,el)=>el.closest('.lr').remove(),
 saveLab:()=>{const vals=[];let bad=false;$$('.lr').forEach(c=>{const k=c.querySelector('.lk').value,v=num(c.querySelector('.lv').value);if(v==null)return;const m=mk(k),n=k==='custom'?c.querySelector('.lc').value.trim():m.n;if(!n){bad=true;return}
   vals.push({k:k==='custom'?'c_'+n.toLowerCase().replace(/\W+/g,'_'):k,n,u:c.querySelector('.lu').value.trim(),v,lo:num(c.querySelector('.llo').value),hi:num(c.querySelector('.lhi').value)})});
  if(bad){toast('Bitte Namen für eigene Werte eingeben');return}if(!vals.length){toast('Bitte mindestens einen Wert eintragen');return}
  const d=$('#lD').value||today(),lab=$('#lL').value.trim();
  sheet(`<h2>Bitte prüfen</h2><p class="note" style="margin:4px 0 12px">Stimmen die Werte mit deinem Befund vom ${fD(d)} überein?</p><table><tbody>${vals.map(x=>`<tr><td>${esc(x.n)}</td><td class="r">${de(x.v,2)} ${esc(x.u)}</td><td class="r s">${refTxt(x)}</td><td class="r">${tagSt(x,x.v)}</td></tr>`).join('')}</tbody></table>
  <button class="btn pri block" style="margin-top:14px" data-a="confirmLab">Ja, speichern</button><button class="btn block" style="margin-top:8px" data-a="addLab">Neu eingeben</button>`);S.pendingLab={id:uid(),d,lab,vals}},
 confirmLab:()=>{D.labs.push(S.pendingLab);addLog('Blutwerte eingetragen',S.pendingLab.vals.length+' Werte · '+fD(S.pendingLab.d));save();close();S.v='health';S.ht='labs';toast('Befund gespeichert');render()},
 report:v=>{const r=D.labs.find(x=>x.id===v);sheet(`<h2>Befund ${fD(r.d)}</h2><div class="s">${esc(r.lab||'')}</div><table style="margin-top:10px"><tbody>${r.vals.map(x=>`<tr><td>${esc(x.n)}</td><td class="r">${de(x.v,2)} ${esc(x.u)}</td><td class="r">${tagSt(x,x.v)}</td></tr>`).join('')}</tbody></table><button class="btn danger block" style="margin-top:14px" data-a="delLab" data-v="${v}">Befund löschen</button>`)},
 delLab:v=>{if(!confirmTwice('l'+v,'Nochmal tippen zum Löschen'))return;D.labs=D.labs.filter(x=>x.id!==v);save();close();render()},
 marker:v=>markerSheet(v),
 addEvent:()=>sheet(`<h2>Termin oder Erinnerung</h2><label class="field" style="margin-top:14px"><span>Art</span><select id="eT">${Object.entries(EVT).map(([k,[l]])=>`<option value="${k}">${l}</option>`).join('')}</select></label><div class="f2"><label class="field"><span>Datum</span><input type="date" id="eD" value="${S.sel<today()?today():S.sel}"></label><label class="field"><span>Uhrzeit</span><input type="time" id="eH"></label></div><label class="field"><span>Titel</span><input id="eN" placeholder="z. B. Hausarzt"></label><button class="btn pri block" data-a="saveEvent">Hinzufügen</button>`),
 saveEvent:()=>{const d=$('#eD').value,type=$('#eT').value;if(!d){toast('Bitte Datum wählen');return}D.events.push({id:uid(),d,time:$('#eH').value,type,title:$('#eN').value.trim()||EVT[type][0]});save();S.sel=d;S.ym=[+d.slice(0,4),+d.slice(5,7)-1];close();toast('Termin eingetragen');render()},
 delEvent:v=>{if(!confirmTwice('e'+v,'Nochmal tippen zum Löschen'))return;D.events=D.events.filter(e=>e.id!==v);save();render()},
 openDay:v=>{S.v='tracker';S.tt='cal';S.sel=v;S.ym=[+v.slice(0,4),+v.slice(5,7)-1];render()},
 day:v=>{S.sel=v;render()},mon:v=>{let[y,m]=S.ym;m+= +v;if(m<0){m=11;y--}if(m>11){m=0;y++}S.ym=[y,m];render()},
 addPr:()=>sheet(`<h2>Rekord eintragen</h2><label class="field" style="margin-top:14px"><span>Übung</span><input id="pN" list="exl" placeholder="z. B. Kniebeuge"><datalist id="exl"><option>Kniebeuge</option><option>Bankdrücken</option><option>Kreuzheben</option><option>Schulterdrücken</option><option>Klimmzüge</option></datalist></label><div class="f2"><label class="field"><span>Gewicht (kg)</span><input id="pV" inputmode="decimal"></label><label class="field"><span>Wiederholungen</span><input id="pR" inputmode="numeric" value="1"></label></div><label class="field"><span>Datum</span><input type="date" id="pD" value="${today()}"></label><button class="btn pri block" data-a="savePr">Speichern</button>`),
 savePr:()=>{const n=$('#pN').value.trim(),v=num($('#pV').value);if(!n||!v){toast('Bitte Übung und Gewicht eingeben');return}D.prs.push({id:uid(),n,v,reps:num($('#pR').value)||1,d:$('#pD').value||today()});addLog('Rekord '+n,de(v)+' kg');save();close();toast('Stark!');render()},
 delPr:v=>{if(!confirmTwice('p'+v,'Nochmal tippen zum Löschen'))return;D.prs=D.prs.filter(p=>p.id!==v);save();render()},
 editProfile:()=>{const p=D.profile;sheet(`<h2>Profil</h2><label class="field" style="margin-top:14px"><span>Vorname</span><input id="pfN" value="${esc(p.name||'')}"></label><div class="f2"><label class="field"><span>Alter</span><input id="pfA" inputmode="numeric" value="${p.age||''}"></label><label class="field"><span>Größe (cm)</span><input id="pfH" inputmode="numeric" value="${p.height||''}"></label></div><button class="btn pri block" data-a="saveProfile">Speichern</button>`)},
 saveProfile:()=>{Object.assign(D.profile,{name:$('#pfN').value.trim(),age:num($('#pfA').value),height:num($('#pfH').value)});save();close();render()},
 pushTog:()=>{D.settings.push&&D.settings.push.on?pushDisable():pushEnable()},
 pushTest:async()=>{const r=await pushSync('test');toast(r&&r.ok?'Test gesendet':'Test fehlgeschlagen, bitte Push neu aktivieren')},
 notif:async(v,el)=>{if(!('Notification' in window)){toast('Dein Browser unterstützt keine Benachrichtigungen. Nutze den Kalender-Export.');return}
  if(D.settings.notif&&Notification.permission==='granted'){D.settings.notif=false;save();render();return}
  try{const p=await Notification.requestPermission();D.settings.notif=p==='granted';save();toast(p==='granted'?'Benachrichtigungen an':'Nicht erlaubt. In den Handy-Einstellungen änderbar.');render()}catch(e){toast('Nicht möglich')}},
 ics:()=>{if(!D.intakes.some(x=>!x.to&&x.rem&&x.rem.on)){toast('Keine aktiven Erinnerungen');return}download('vanta-erinnerungen.ics',ics(),'text/calendar');toast('Datei öffnen und zum Kalender hinzufügen')},
 export:()=>{download('vanta-backup-'+today()+'.json',JSON.stringify(D),'application/json');toast('Backup gespeichert')},
 wipe:()=>{if(!confirmTwice('wipe','Nochmal tippen: ALLE Daten löschen'))return;if(D.settings.push&&D.settings.push.on)pushSync('delete');D=blank();save();S.v='home';S.ob=0;S.obC={age18:false,terms:false};S.goals=[];toast('Alle Daten gelöscht');render()},
 reportPdf:()=>{$('#print').innerHTML=reportHTML();sheet(`<div class="row"><h2 class="grow">Gesundheitsbericht</h2></div><p class="note" style="margin:4px 0 14px">Zum Ausdrucken oder als PDF speichern (im Druckdialog „Als PDF sichern“).</p><div class="rep">${reportHTML()}</div><button class="btn pri block" style="margin-top:14px" data-a="print">Drucken / PDF</button>`)},
 print:()=>{close();setTimeout(()=>window.print(),300)}
};
const pend={};function confirmTwice(k,msg){if(pend[k]&&Date.now()-pend[k]<3000){delete pend[k];return true}pend[k]=Date.now();toast(msg);return false}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;if(el.tagName==='BUTTON')e.preventDefault();const f=A[el.dataset.a];if(f)f(el.dataset.v,el,e)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.ck&&/^\d{2}:\d{2}$/.test(t.value)){const[k,f]=t.dataset.ck.split('.');D.settings.ck[k][f]=t.value;save();pushSync();toast('Uhrzeit gespeichert: '+t.value)}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();checkReminders();pushSync()}});
render();setTimeout(checkReminders,1200);
if('serviceWorker' in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.update();document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update()})}).catch(()=>{});let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(rl||!navigator.serviceWorker.controller)return;rl=true;location.reload()})}
}

/* ---------- constants ---------- */
const PROV={BC:"British Columbia",AB:"Alberta",SK:"Saskatchewan",MB:"Manitoba",ON:"Ontario",QC:"Quebec",NB:"New Brunswick",NS:"Nova Scotia",PE:"Prince Edward Island",NL:"Newfoundland and Labrador"};
const REGIONS=Object.values(PROV);
const FIRM_TYPES={big4:"Big 4",mid:"Mid-tier",smp:"Small & medium",bank:"Banks & finance",invest:"Investing (VC, PE, funds)",consult:"Consulting",corp:"Corporations",body:"Professional bodies",uni:"Universities",club:"Student clubs"};
const EVENT_TYPES=["Coffee chat","Info session","Networking night","Panel","Seminar / talk","Workshop","Career fair","Webinar","Case competition","Conference","Corporate tour","Alumni event","Mentorship","Pitch event"];

const DAY=864e5;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- state ---------- */
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem("mu_"+k))??d}catch{return d}};
const S={
  regions:load("regions",[]),firmTypes:load("firmTypes",[]),eventTypes:load("eventTypes",[]),
  virtual:load("virtual",true),saved:load("saved",{}),alerts:load("alerts",[]),notes:load("notes",[]),
  mine:load("mine",[]),seen:load("seen",[]),reminded:load("reminded",[]),onboarded:load("onboarded",false),
  notify:load("notify",{push:false}),quiet:load("quiet",{on:false,from:22,to:7}),
  uni:load("uni",""),year:load("year",""),city:load("city",""),program:load("program",""),cats:load("cats",[]),follow:load("follow",[]),snap:load("snap",null),jobs:load("jobs",[])
};
if(S.mine.some(e=>e.sample)){ // test events made by the old demo button
  const bad=S.mine.filter(e=>e.sample).map(e=>e.id);S.mine=S.mine.filter(e=>!e.sample);S.notes=S.notes.filter(n=>!bad.includes(n.eventId));for(const id of bad)delete S.saved[id];
}
const save=()=>{for(const k in S)localStorage.setItem("mu_"+k,JSON.stringify(S[k]))};
let ui={tab:"discover",sec:"events",job:{who:"",s:"",p:"",q:"",wide:false},q:"",ftype:"",etype:"",fmt:"",when:"any",sort:"",view:"list",month:new Date(),day:null,wide:false,closed:false,f:{},dir:{g:"company",s:"",p:"",q:""}};

/* ---------- search ---------- */
// Company, school and club names count as one phrase, so "u of t" and "ey" find the right host. Other words match from their first letter
const NAMES=Object.keys(BYNAME).sort((a,b)=>b.length-a.length),SKIP=new Set("a an and at event events for from in near of on the with".split(" "));
let parsed={};
function parseQ(q){
  if(parsed.q===q)return parsed;
  let s=" "+norm(q)+" ";const names=[];
  for(const n of NAMES)if(s.includes(" "+n+" ")){names.push(n);s=s.replace(" "+n+" ","  ")}
  let words=s.split(" ").filter(Boolean);const main=words.filter(w=>!SKIP.has(w));if(main.length||names.length)words=main;
  return parsed={q,names,words:words.map(w=>w.length<3?" "+w+" ":" "+(w.length>4&&/[^s]s$/.test(w)?w.slice(0,-1):w))};
}
function found(x,q){const p=parseQ(q),h=" "+x.hay+" ";return p.names.every(n=>x.hosts.includes(BYNAME[n])||h.includes(" "+n+" "))&&p.words.every(w=>h.includes(w))}
const BIG4=["c:deloitte","c:ey","c:kpmg","c:pwc"],BIG="big 4 big four big4";

/* ---------- real events (from events.js) ---------- */
// Turns a wall-clock time in a given time zone into a timestamp
function zoned(wall,tz){
  const g=Date.parse(wall+":00Z");
  const off=t=>{const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(t).map(x=>[x.type,x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-t};
  return g-off(g-off(g));
}
function enrich(e){const x={...e,uni:uniOf(e),hosts:hostsOf(e)};x.catList=catsOf(x);x.hay=norm([e.title,e.org,e.city,e.venue,e.type,e.desc,FIRM_TYPES[e.orgType],e.orgType==="big4"?BIG:"",e.format==="virtual"?"virtual online":"",...(e.regions||[e.region]),...x.catList,...x.hosts.flatMap(k=>[BYKEY[k].name,...BYKEY[k].alias])].join(" "));return x}
const REAL=EVENTS.map(e=>enrich({...e,regions:e.prov.map(p=>PROV[p]),
  start:zoned(e.allDay?e.from+"T09:00":e.from,e.tz),end:zoned(e.allDay?e.to+"T23:59":e.to,e.tz),
  deadline:e.deadline?zoned(e.deadline.length>10?e.deadline:e.deadline+"T23:59",e.tz):null}));
const all=()=>[...REAL,...S.mine.map(enrich)];
const upcoming=key=>all().filter(e=>e.end>Date.now()&&e.hosts.includes(key)).sort((a,b)=>a.start-b.start);

/* ---------- helpers ---------- */
const col=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return`hsl(${h} 45% 38%)`};
// Short letter codes for the icons, never the same for two names: "University of Waterloo" is WAT, "Ontario Tech University" OT
const STOPW=new Set("of the and de du des la le les d l at for university universite school college society association inc ltd llp".split(" ")),CODES={},TAKEN=new Set();
function codeFor(n){
  const plain=n.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/['’.]/g,""),words=plain.split(/[^A-Za-z0-9&]+/).filter(w=>w&&w!=="&"),sig=words.filter(w=>!STOPW.has(w.toLowerCase())),w=sig.length?sig:words.length?words:["X"];
  const acr=x=>/^[A-Z0-9]{2,}$/.test(x)||/[a-z][A-Z]/.test(x),U=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,"");
  const c=w.length===1?[acr(w[0])?U(w[0]).slice(0,4):U(w[0]).slice(0,3),U(w[0][0]+w[0].slice(2,4))]:[U(w.map(x=>acr(x)?x:x[0]).join("")).slice(0,4),U(w[0].slice(0,2)+w[1][0]),U(w[0][0]+w[1].slice(0,2)),U(w[0].slice(0,3)),U(w.map(x=>x[0]).join("")).slice(0,3)];
  for(const x of c)if(x&&!TAKEN.has(x))return x;
  for(let i=2;;i++)if(!TAKEN.has(U(c[0]).slice(0,2)+i))return U(c[0]).slice(0,2)+i;
}
const ini=n=>{if(!CODES[n]){CODES[n]=codeFor(n);TAKEN.add(CODES[n])}return CODES[n]};
// Shorter names pick first, so "CIBC" keeps CIBC and "CIBC Capital Markets" gets another code
[...DIR.map(d=>d.name),...REAL.map(e=>e.org)].sort((a,b)=>a.split(" ").length-b.split(" ").length).forEach(ini);
const avatar=n=>{const c=ini(n);return`<div class="av${c.length>3?" s":""}" style="background:${col(n)}" aria-hidden="true">${esc(c)}</div>`};
const fmtD=(t,tz)=>new Date(t).toLocaleDateString("en-CA",{weekday:"short",month:"short",day:"numeric",timeZone:tz});
const fmtT=(t,tz)=>new Date(t).toLocaleTimeString("en-CA",{hour:"numeric",minute:"2-digit",timeZone:tz});
const zone=e=>e.tz?" "+({"America/Toronto":"ET","America/Vancouver":"PT","America/Edmonton":"MT","America/Winnipeg":"CT","America/Halifax":"AT"}[e.tz]||""):"";
const when=e=>e.allDay?fmtD(e.start,e.tz)+(e.from!==e.to?" – "+fmtD(e.end,e.tz):""):fmtD(e.start,e.tz)+", "+fmtT(e.start,e.tz)+zone(e);
const regs=e=>e.regions||[e.region];
const places=(city,p,all="All provinces")=>{const cs=(city||"").split(" and ");return cs.length>1&&cs.length===p.length?cs.map((c,i)=>c+", "+PROV[p[i]]).join(" and "):[city,p.length===10?all:p.map(x=>PROV[x]).join(", ")].filter(Boolean).join(", ")};
const area=e=>regs(e).length===10?"All provinces":regs(e).join(", ");
const place=e=>e.format==="virtual"?"💻 Virtual · "+area(e):"📍 "+[e.city,e.city&&regs(e).length<10?regs(e)[0]:area(e)].filter(Boolean).join(", ")+(e.format==="hybrid"?" + online":"");
function dayLabel(t){const a=new Date();a.setHours(0,0,0,0);const d=Math.floor((t-a)/DAY);return d===0?"Today":d===1?"Tomorrow":d<7?"This week":new Date(t).toLocaleDateString("en-CA",{month:"long",year:"numeric"})}
function inRegion(e,regions,virt){if(!regions.length)return true;return regs(e).some(r=>regions.includes(r))||(virt&&e.format!=="in_person")}
function matches(r,e){
  if(r.regions.length&&!(regs(e).some(x=>r.regions.includes(x))||(r.virtual&&e.format!=="in_person")))return false;
  if(r.firmTypes.length&&!r.firmTypes.includes(e.orgType))return false;
  if(r.eventTypes.length&&!r.eventTypes.includes(e.type))return false;
  if(r.cats?.length&&!r.cats.some(c=>e.catList.includes(c)))return false;
  if(r.keyword&&!found(e,r.keyword))return false;
  return true;
}
const F_OPEN={yes:"Confirmed open to me",everyone:"Open to everyone",students:"Open to students at any university",mine:"Events at my university",hide:"Hide events I can't attend",restricted:"Restricted, members or invitation",unclear:"Eligibility not stated"};
const canGo=e=>eligibility(e,S.uni,S.year)!=="no",hiding=()=>!ui.closed&&!ui.f.open&&!!(S.uni||S.year);
function filtered(wide=ui.wide,closed=!hiding()){
  const now=Date.now(),f=ui.f;let ev=all().filter(e=>e.end>now);
  if(!wide){ // the visitor's own provinces and interests
    if(!f.prov)ev=ev.filter(e=>inRegion(e,S.regions,S.virtual));
    if(S.firmTypes.length&&!ui.ftype)ev=ev.filter(e=>S.firmTypes.includes(e.orgType));
    if(S.eventTypes.length&&!ui.etype)ev=ev.filter(e=>S.eventTypes.includes(e.type));
  }
  if(ui.ftype&&ui.ftype!=="all")ev=ev.filter(e=>e.orgType===ui.ftype);
  if(ui.etype&&ui.etype!=="all")ev=ev.filter(e=>e.type===ui.etype);
  if(ui.fmt)ev=ev.filter(e=>ui.fmt==="virtual"?e.format!=="in_person":e.format!=="virtual");
  if(ui.when==="week")ev=ev.filter(e=>e.start<now+7*DAY);
  if(ui.when==="month")ev=ev.filter(e=>e.start<now+30*DAY);
  if(f.cat)ev=ev.filter(e=>e.catList.includes(f.cat));
  if(f.prov)ev=ev.filter(e=>regs(e).includes(f.prov));
  if(f.city)ev=ev.filter(e=>e.city===f.city);
  if(f.host)ev=ev.filter(e=>e.hosts.includes(f.host));
  if(f.cost)ev=ev.filter(e=>e.cost===f.cost);
  if(f.dl)ev=ev.filter(e=>f.dl==="open"?!e.deadline||e.deadline>now:e.deadline>now&&e.deadline<now+f.dl*DAY);
  if(f.open){const el=e=>eligibility(e,S.uni,S.year),o=e=>e.open||"unclear";
    ev=ev.filter(e=>f.open==="yes"?el(e)==="yes":f.open==="mine"?S.uni&&e.uni===S.uni:f.open==="hide"?el(e)!=="no":f.open==="restricted"?["university","program","group","members","invited","participating"].includes(o(e)):o(e)===f.open)}
  if(!closed)ev=ev.filter(canGo);
  if(ui.q){const q=norm(ui.q); // a city name means the place, so "montreal" does not bring up every Bank of Montreal event
    if(all().some(e=>e.city&&norm(e.city)===q))ev=ev.filter(e=>norm([e.city,e.title,e.org].join(" ")).includes(q));
    else if(q)ev=ev.filter(e=>found(e,ui.q))}
  if(ui.sort){const r=e=>dlRank(e);return ev.sort((a,b)=>r(a)-r(b)||(r(a)?a.start-b.start:a.deadline-b.deadline))}
  return ev.sort((a,b)=>a.start-b.start);
}
const dlRank=e=>!e.deadline?1:e.deadline>Date.now()?0:2;
// What is narrowing the list, in words
function filterNames(){const f=ui.f;return[ui.q&&`“${ui.q}”`,ui.ftype&&ui.ftype!=="all"&&FIRM_TYPES[ui.ftype],ui.etype&&ui.etype!=="all"&&ui.etype,ui.fmt&&(ui.fmt==="virtual"?"Virtual":"In person"),f.cat,f.prov,f.city,f.host&&BYKEY[f.host].name,f.open&&F_OPEN[f.open],f.cost&&(f.cost==="free"?"Free":"Paid"),f.dl&&"Registration deadline"].filter(Boolean)}
const filterNote=()=>{const n=filterNames();return n.length?`<div class="banner"><div>Showing only: ${n.map(esc).join(" · ")}</div><button class="chip" data-act="clearall">Clear filters</button></div>`:""};
// Firms and schools the visitor is looking for that have nothing listed
function missingHTML(){
  let k=[];
  if(ui.q){const p=parseQ(ui.q);k=p.names.map(n=>BYNAME[n]);if(!k.length&&norm(ui.q).length>2&&!filtered(true).length){k=DIR.filter(d=>found(d,ui.q)).map(d=>d.key);if(k.length>3)k=[]}}
  else if(ui.ftype==="big4")k=BIG4;
  k=[...new Set(k)].filter(x=>!upcoming(x).length);
  return k.length?`<div class="banner"><div>No events listed right now from ${k.map(x=>esc(BYKEY[x].name)).join(", ")}. Open a profile for official pages.</div>${k.map(x=>`<button class="chip" data-org="${x}">${esc(BYKEY[x].name)} ›</button>`).join(" ")}</div>`:"";
}
/* A few suggestions from the visitor's university, province, interests and follows */
function recommended(){
  if(!(S.uni||S.regions.length||S.cats.length||S.follow.length))return[];
  const now=Date.now(),score=e=>{const el=eligibility(e,S.uni,S.year);if(el==="no"||(e.uni&&e.uni!==S.uni&&el!=="yes")||(e.deadline&&e.deadline<now)||/^CANCELLED/.test(e.title))return 0;
    const near=S.regions.length&&regs(e).length<10&&regs(e).some(r=>S.regions.includes(r)),liked=[...new Set([...S.cats,S.program])].filter(c=>e.catList.includes(c)).length+(S.eventTypes.includes(e.type)?1:0)+(S.firmTypes.includes(e.orgType)?1:0);
    const reach=near||e.format!=="in_person"||(S.uni&&e.uni===S.uni)||!S.regions.length;if(!reach)return 0;
    return(S.uni&&e.uni===S.uni?5:0)+(e.hosts.some(k=>S.follow.includes(k))?5:0)+(near?3:0)+(S.city&&e.city===S.city?2:0)+Math.min(liked,3)*2+(el==="yes"?2:0)};
  const best=all().filter(e=>e.end>now&&!S.saved[e.id]).map(e=>[score(e),e]).filter(x=>x[0]>1).sort((a,b)=>b[0]-a[0]||a[1].start-b[1].start),out=[];
  for(const [,e] of best)if(out.length<3&&!out.some(x=>x.title===e.title||x.org===e.org))out.push(e);
  return out;
}
function toast(m){$("#toast")?.remove();const t=document.createElement("div");t.id="toast";t.textContent=m;t.setAttribute("role","status");t.style.cssText="position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#14202b;color:#fff;padding:10px 16px;border-radius:99px;z-index:20;font-size:14px";document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}

/* ---------- notifications ---------- */
function inQuiet(){if(!S.quiet.on)return false;const h=new Date().getHours(),{from,to}=S.quiet;return from>to?(h>=from||h<to):(h>=from&&h<to)}
function notify(title,body,eventId,ruleName){
  S.notes.unshift({id:Date.now()+Math.random(),title,body,eventId,rule:ruleName,at:Date.now(),read:false});
  S.notes=S.notes.slice(0,100);save();
  if(S.notify.push&&"Notification"in window&&Notification.permission==="granted"&&!inQuiet()){
    const plain=()=>{try{new Notification(title,{body})}catch{}},sw=navigator.serviceWorker?.getRegistration();sw?sw.then(r=>r?.active?r.showNotification(title,{body,tag:String(eventId)}):plain()).catch(plain):plain();
  }
}
function runAlerts(events){
  const hits=[];
  for(const e of events){const r=S.alerts.find(a=>a.active&&matches(a,e)),k=e.hosts.find(k=>S.follow.includes(k));
    if(r||k)hits.push([e,r?r.name:"Following "+BYKEY[k].name])}
  if(hits.length>5)notify("🆕 "+hits.length+" new events match your alerts",hits.slice(0,3).map(h=>h[0].org+": "+h[0].title).join(" · ")+" and more","","New events");
  else for(const [e,name] of hits)notify("🆕 "+e.org+" · "+e.type,`${e.title} · ${when(e)} · ${e.format==="virtual"?"Virtual":area(e)}`,e.id,name);
  return hits.length;
}
function checkNew(){
  const now=all(),ids=now.map(e=>e.id);
  if(S.seen.length||S.alerts.length||S.follow.length){const fresh=now.filter(e=>!e.sample&&!S.seen.includes(e.id)&&e.end>Date.now()&&canGo(e));if(fresh.length)runAlerts(fresh)}
  S.seen=ids;
  // tell the visitor when an event they saved, or a host they follow, changes
  const sig=e=>[e.title,e.from,e.to,e.deadline||"",e.city,e.venue].join("|"),snap=Object.fromEntries(REAL.map(e=>[e.id,sig(e)]));
  if(S.snap)for(const e of REAL)if(S.snap[e.id]&&S.snap[e.id]!==snap[e.id]&&e.end>Date.now()&&(S.saved[e.id]||e.hosts.some(k=>S.follow.includes(k))))
    notify(/^CANCELLED/.test(e.title)?"❌ Cancelled: "+e.title.replace(/^CANCELLED:?\s*/,""):"✏️ Details changed: "+e.title,`${e.org} · ${when(e)}. Check the event page.`,e.id,"Event update");
  S.snap=snap;save();
}
function checkReminders(){
  const now=Date.now();
  for(const [id,st] of Object.entries(S.saved)){
    const e=all().find(x=>x.id===id);if(!e)continue;
    const dl=e.deadline-now;if(e.deadline&&dl>0&&dl<=3*DAY&&!S.reminded.includes(id+"dl")){S.reminded.push(id+"dl");notify("⏳ Registration closing: "+e.title,`${e.org} · register by ${fmtD(e.deadline,e.tz)}`,e.id,"Deadline")}
    const left=e.start-now;if(left<=0)continue;
    const k=left<=2*3600e3?"2h":left<=DAY?"1d":left<=7*DAY?"7d":null;
    if(!k||S.reminded.includes(id+k))continue;
    S.reminded.push(id+k);
    notify("⏰ Reminder: "+e.title,`${e.org} · ${when(e)}`,e.id,"Reminder");
  }
  save();
}

/* ---------- calendar export ---------- */
/* Calendar files. Your phone's calendar then reminds you, even when buildAbridge is closed */
const icz=t=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,""),icx=s=>String(s).replace(/[\\;,]/g,m=>"\\"+m).replace(/\n/g,"\\n"),icd=d=>d.slice(0,10).replace(/-/g,""),nextDay=d=>new Date(Date.parse(d.slice(0,10))+DAY).toISOString().slice(0,10).replace(/-/g,"");
const alarm=(when,text)=>["BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+icx(text),"TRIGGER:"+when,"END:VALARM"];
function vevent(e){
  const out=["BEGIN:VEVENT","UID:"+e.id+"@meetup","DTSTAMP:"+icz(Date.now()),...(e.allDay?["DTSTART;VALUE=DATE:"+icd(e.from),"DTEND;VALUE=DATE:"+nextDay(e.to)]:["DTSTART:"+icz(e.start),"DTEND:"+icz(e.end)]),"SUMMARY:"+icx(e.org+": "+e.title),
   "LOCATION:"+icx([e.venue,e.format==="virtual"?"":e.city,e.format==="virtual"?"":area(e)].filter(Boolean).join(", ")),"DESCRIPTION:"+icx(e.desc+(e.url&&e.url!=="#"?"\nRegister: "+e.url:"")),
   ...alarm("-P1D",e.title),...(e.allDay?[]:alarm("-PT2H",e.title)),"END:VEVENT"];
  if(e.deadline&&e.deadline>Date.now()){const d=e.from&&e.deadline.toString?new Date(e.deadline).toLocaleDateString("en-CA",{timeZone:e.tz||undefined}):"";
    out.push("BEGIN:VEVENT","UID:"+e.id+"-signup@meetup","DTSTAMP:"+icz(Date.now()),"DTSTART;VALUE=DATE:"+icd(d),"DTEND;VALUE=DATE:"+nextDay(d),"SUMMARY:"+icx("Sign-up closes: "+e.org+": "+e.title),"DESCRIPTION:"+icx("Last day to register. "+(e.url||"")),...alarm("-P2D","Sign-up closes soon: "+e.title),"END:VEVENT")}
  return out}
function vprog(p){return p.windows.filter(w=>w.till&&w.till>Date.now()).flatMap(w=>{const d=new Date(w.till).toLocaleDateString("en-CA",{timeZone:p.tz});
  return["BEGIN:VEVENT","UID:"+p.id+"-"+icd(d)+"@meetup","DTSTAMP:"+icz(Date.now()),"DTSTART;VALUE=DATE:"+icd(d),"DTEND;VALUE=DATE:"+nextDay(d),"SUMMARY:"+icx("Applications close: "+p.o.name+": "+p.title),"DESCRIPTION:"+icx(w.what+"\n"+p.url),...alarm("-P3D","Applications close soon: "+p.title),"END:VEVENT"]})}
const ical=lines=>["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//buildAbridge//EN",...lines,"END:VCALENDAR"].join("\r\n");
const ics=e=>ical(vevent(e));
function saveFile(text,name){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/calendar"}));a.download=name;a.click()}
const dl=e=>saveFile(ics(e),e.title.replace(/\W+/g,"_")+".ics");
function dlSaved(){const ev=all().filter(e=>S.saved[e.id]&&e.end>Date.now()),pr=PROGS.filter(p=>S.jobs.includes(p.id)),lines=[...ev.flatMap(vevent),...pr.flatMap(vprog)];
  if(!lines.length){toast("Nothing upcoming to add yet");return}saveFile(ical(lines),"buildAbridge_saved.ics");toast("Open the file to add it to your calendar")}
/* ---------- rendering ---------- */
function card(e){
  const st=S.saved[e.id],el=eligibility(e,S.uni,S.year);const soon=e.deadline-Date.now()<3*DAY&&e.deadline>Date.now();const isNew=Date.now()-e.posted<2*DAY;
  return`<div class="card">${avatar(e.org)}
  <div class="b" data-open="${e.id}" role="button" tabindex="0"><h3>${esc(e.title)}</h3>
  <div class="meta">${esc(e.org)} · ${esc(when(e))}</div>
  <div class="meta">${esc(place(e))}</div>${e.deadline>Date.now()&&!soon?`<div class="meta">✍️ Sign up by ${esc(fmtD(e.deadline,e.tz))}</div>`:""}
  <span class="badge">${esc(e.type)}</span>${el==="no"?`<span class="badge r">${e.uni&&e.uni!==S.uni?"Only for "+esc(BYKEY[e.uni].name)+" students":"Not open to your year"}</span>`:e.open==="university"||e.open==="program"||e.open==="group"||e.open==="participating"?`<span class="badge g">${OPEN[e.open]}</span>`:e.open?`<span class="badge">${OPEN[e.open]}</span>`:""}${e.cost==="free"?'<span class="badge">Free</span>':""}${isNew?'<span class="badge w">New</span>':""}${soon?'<span class="badge w">Sign up by '+esc(fmtD(e.deadline,e.tz))+'</span>':""}${e.deadline&&e.deadline<Date.now()?'<span class="badge w">Registration closed</span>':""}${e.food?'<span class="badge">🍕 Food</span>':""}</div>
  <button class="save" data-save="${e.id}" aria-label="${st?"Unsave":"Save"} ${esc(e.org)}: ${esc(e.title)}">${st?"★":"☆"}</button></div>`;
}
function listHTML(ev){
  if(!ev.length)return`<div class="empty"><div style="font-size:40px">🔍</div><p>Nothing matches yet.</p>${filterNames().length||ui.when!=="any"?'<button class="btn" data-act="clearall">Clear filters</button> ':""}<button class="btn alt" data-act="newalert">Create an alert</button></div>`;
  let out="",last="";
  for(const e of ev){const l=ui.sort?["Sign-up closing first","No sign-up deadline given","Sign-up closed"][dlRank(e)]:dayLabel(e.start);if(l!==last){out+=`<div class="day">${l}</div>`;last=l}out+=card(e)}
  return out;
}
const SOURCES=rows(SOURCE_ROWS).map(r=>({name:r[0],url:r[1],provs:r[2]==="ALL"?null:r[2].split(",").map(p=>PROV[p]),how:r[3]}));
function moreHTML(){
  const links=SOURCES.filter(s=>!s.provs||!S.regions.length||s.provs.some(p=>S.regions.includes(p)));
  return`<details class="card"><summary><b>Check ${links.length} official pages for more</b></summary>${links.map(s=>`<div style="padding:8px 0"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ↗</a></div>`).join("")}</details>`;
}
// A drop-down menu. The first choice is the normal one, and the menu is outlined when another is picked
const drop=(key,label,list,cur)=>`<select class="${cur===list[0][0]?"":"on"}" data-pick="${key}" aria-label="${label}">${list.map(([v,l])=>`<option value="${esc(v)}" ${cur===v?"selected":""}>${esc(l)}</option>`).join("")}</select>`;

const active=()=>Object.values(ui.f).filter(Boolean).length+(ui.etype&&ui.etype!=="all"?1:0);
function renderBar(){
  const b=$("#bar");
  if(ui.tab!=="discover"){b.innerHTML="";return}
  const seg=`<div class="seg" role="group" aria-label="Section">${[["events","Events"],["coop","Co-op"],["intern","Internships"]].map(([k,l])=>`<button data-sec="${k}" aria-pressed="${ui.sec===k}" class="${ui.sec===k?"on":""}">${l}</button>`).join("")}</div>`;
  if(ui.sec!=="events"){const j=ui.job;
    b.innerHTML=seg+`<div style="display:flex;gap:8px;margin:8px 0 2px"><input id="jq" type="search" placeholder="Firm, school or city" value="${esc(j.q)}" aria-label="Search co-op and internships"><select data-jp="1" aria-label="Province" style="width:auto;max-width:45%">${opts(Object.entries(PROV),j.p,S.regions.length?"My provinces":"All provinces")}</select></div>
    <div class="drops">${drop("jw","Employers or schools",[["","All listings"],["emp","Employers"],["school","Schools"]],j.who)}${j.who==="school"?"":drop("js","Industry",[["","All industries"],...Object.entries(SECTORS).filter(([k])=>PROGS.some(p=>inSec(p)&&p.o.sectors?.includes(k)))],j.s)}</div>`;
    $("#jq").oninput=e=>{j.q=e.target.value;$("#plist").innerHTML=progList()};press();return}
  const n=active();
  b.innerHTML=seg+`<div style="display:flex;gap:8px;margin:8px 0 2px"><input id="q" type="search" placeholder="Firm, school or city" value="${esc(ui.q)}" aria-label="Search events"><button class="chip ${n?"on":""}" data-act="filters" style="white-space:nowrap">Filters${n?" ("+n+")":""}</button></div>
  <div class="drops">${drop("ft","Host",[...(S.firmTypes.length?[["","My firms"],["all","All hosts"]]:[["","All hosts"]]),...Object.entries(FIRM_TYPES)],ui.ftype)}
  ${drop("wh","Date",[["any","Any date"],["week","Next 7 days"],["month","Next 30 days"]],ui.when)}${drop("fm","Format",[["","Any format"],["virtual","Virtual"],["in","In person"]],ui.fmt)}${drop("so","Order",[["","Soonest first"],["1","Sign-up closing first"]],ui.sort)}</div>`;
  const q=$("#q");q.oninput=()=>{ui.q=q.value;renderMain(true)};
}
/* ---------- keyboard and screen reader help ---------- */
const TOGGLES=["reg","fty","ety","cat","afr","aff","afe","afc","toggle"];
const press=()=>{for(const b of document.querySelectorAll("button.chip"))if(TOGGLES.some(k=>k in b.dataset))b.setAttribute("aria-pressed",b.classList.contains("on"))};
// Redrawing replaces the button that was pressed, so remember it and go back to it
const spot=()=>{const a=document.activeElement;if(!a||a===document.body||a.tagName==="INPUT")return null;if(a.id)return"#"+a.id;const d=Object.entries(a.dataset);return d.length?a.tagName.toLowerCase()+d.map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join(""):null};
const opts=(list,cur,first)=>`<option value="">${first}</option>`+list.map(([v,l])=>`<option value="${esc(v)}" ${String(cur)===String(v)?"selected":""}>${esc(l)}</option>`).join("");
function filterSheet(){
  const f=ui.f,live=all().filter(e=>e.end>Date.now()),uniq=a=>[...new Set(a)].filter(Boolean).sort((x,y)=>x.localeCompare(y)),hosts=[...new Set(live.flatMap(e=>e.hosts))].map(k=>[k,BYKEY[k].name]).sort((a,b)=>a[1].localeCompare(b[1]));
  const sel=(k,label,list,first)=>`<label for="f-${k}">${label}</label><select id="f-${k}" data-f="${k}">${opts(list,f[k]||"",first)}</select>`;
  modal(`<button class="chip" data-close="1">✕ Close</button><h2>Filters</h2>
  ${sel("cat","Category",CATEGORIES.map(c=>[c,c+" ("+live.filter(e=>e.catList.includes(c)).length+")"]),"Any category")}
  <label for="f-type">Event type</label><select id="f-type" data-ftype="1">${S.eventTypes.length?opts([["all","All types"],...EVENT_TYPES.map(t=>[t,t])],ui.etype,"My types"):opts(EVENT_TYPES.map(t=>[t,t]),ui.etype,"Any type")}</select>
  ${sel("prov","Province",REGIONS.map(r=>[r,r]),"My provinces")}
  ${sel("city","City",uniq(live.map(e=>e.city)).map(c=>[c,c]),"Any city")}
  ${sel("host","Company, university or organization",hosts,"Anyone")}
  ${sel("open","Who can attend",Object.entries(F_OPEN),"Anyone")}
  ${S.uni?"":'<p class="meta">Set your university in Profile to see which events you can attend.</p>'}
  ${sel("cost","Price",[["free","Free"],["paid","Paid"]],"Any, including not stated")}
  ${sel("dl","Registration deadline",[["open","Not closed yet"],["7","Closes within 7 days"],["14","Closes within 14 days"]],"Any")}
  <div class="row"><button class="btn alt" data-act="clearf">Clear</button><button class="btn" data-close="1" id="fgo">Show ${filtered().length} events</button></div>`);
}
function renderMain(keepBar){
  const m=$("#app"),at=spot();let h="";
  $("#loc").textContent=S.regions.length?"📍 "+S.regions.join(", "):"📍 All of Canada";
  if(ui.tab==="discover"&&ui.sec!=="events")h=progsHTML();
  if(ui.tab==="discover"&&ui.sec==="events"){
    const ev=filtered(),more=ui.wide?0:filtered(true).length-ev.length,hid=hiding()?filtered(ui.wide,true).length-ev.length:0,rec=!ui.q&&!active()&&!ui.ftype&&!ui.fmt&&!ui.sort&&ui.when==="any"?recommended():[];
    if(rec.length)h+=`<div class="day">Suggested for you</div>${rec.map(card).join("")}<hr>`;
    h+=`<div class="meta" style="margin-bottom:4px">${ev.length} upcoming event${ev.length===1?"":"s"}</div>`;
    h+=`<div class="meta">Real events, checked ${CHECKED}. Always confirm on the host's page. buildAbridge is independent and not affiliated with the hosts.</div>`;
    h+=missingHTML();
    h+=listHTML(ev);
    if(more>0)h+=`<button class="btn alt" data-act="wide" style="width:100%">Show ${more} more outside your provinces and interests</button>`;
    if(ui.wide&&(S.regions.length||S.firmTypes.length||S.eventTypes.length))h+=`<button class="btn alt" data-act="narrow" style="width:100%">Back to my provinces and interests</button>`;
    if(hid>0)h+=`<button class="btn alt" data-act="closed" style="width:100%">Show ${hid} event${hid===1?"":"s"} your school or year can't attend</button>`;
    if(ui.closed&&(S.uni||S.year))h+=`<button class="btn alt" data-act="open" style="width:100%">Hide events my school or year can't attend</button>`;
    h+=moreHTML();
  }
  if(ui.tab==="directory")h=dirHTML();
  if(ui.tab==="calendar")h=calHTML();
  if(ui.tab==="alerts")h=alertsHTML();
  if(ui.tab==="saved")h=savedHTML();
  if(ui.tab==="profile")h=profileHTML();
  m.innerHTML=h;
  const unread=S.notes.filter(n=>!n.read).length;
  $("#nav").innerHTML=[["discover","🔎","Discover"],["directory","🏛️","Directory"],["calendar","📅","Calendar"],["alerts","🔔","Alerts"],["saved","⭐","Saved"],["profile","👤","Profile"]]
   .map(([k,i,l])=>`<button data-tab="${k}" class="${ui.tab===k?"on":""}" ${ui.tab===k?'aria-current="page"':""}><span>${i}</span>${l}${k==="alerts"&&unread?`<b class="dot">${unread}</b>`:""}</button>`).join("");
  if(!keepBar)renderBar();
  const dq=$("#dq");if(dq)dq.oninput=()=>{ui.dir.q=dq.value;$("#dlist").innerHTML=dirList()};
  press();if(at&&document.activeElement===document.body)$(at)?.focus({preventScroll:true});
}

/* ---------- co-op and internships (from programs.js) ---------- */
const TERMS={W:"Winter (Jan–Apr)",S:"Summer (May–Aug)",F:"Fall (Sep–Dec)"};
const PTZ={BC:"America/Vancouver",AB:"America/Edmonton",SK:"America/Regina",MB:"America/Winnipeg",NB:"America/Halifax",NS:"America/Halifax",PE:"America/Halifax",NL:"America/St_Johns"};
const PROGS=PROGRAM_LIST.map(p=>{const o=BYKEY[p.org],tz=(p.school&&PTZ[o.provs[0]])||"America/Toronto",at=(d,t)=>d?zoned(d.length>10?d:d+t,tz):null;
  return{...p,o,tz,hosts:[p.org],provs:p.prov||(p.school?o.provs:null),windows:(p.windows||[]).map(w=>({...w,from:at(w.opens,"T00:00"),till:at(w.closes,"T23:59")})),
    hay:norm([p.title,o.name,...o.alias,p.city||o.city,p.desc,p.kind==="intern"?"":"co-op coop",p.kind==="coop"?"":"internship",BIG4.includes(p.org)?BIG:"",...(p.prov||o.provs).map(x=>PROV[x]),...(o.sectors||[]).map(x=>SECTORS[x])].join(" "))}});
const progsOf=key=>PROGS.filter(p=>p.org===key);
const MEET=["Coffee chat","Networking night","Career fair","Corporate tour","Mentorship","Alumni event"];
const DOES={accounting:"Accounting firm: audit, tax and advisory services for businesses and people.",bank:"Bank: accounts, loans, wealth management and other financial services.",ib:"Investment banking: helps companies raise money and buy or sell businesses.",vc:"Venture capital: invests in young, fast-growing companies.",pe:"Private equity: buys stakes in established companies and works to grow them.",am:"Asset management: invests money for pension plans, funds and other clients.",consulting:"Consulting: advises organizations on strategy, operations and technology.",corporate:"Company with its own finance and accounting teams."};
// The application window that matters now: the first that has not closed. One with only an opening date counts until 30 days after it
const windowOf=p=>p.windows.find(w=>(w.till||w.from+30*DAY)>Date.now());
function progState(p){const now=Date.now(),w=windowOf(p);if(!w)return{rank:3,at:0};
  if(w.from&&w.from>now)return{rank:1,at:w.from,w,tag:"Opens "+fmtD(w.from,p.tz)};
  return w.till?{rank:0,at:w.till,w,tag:(w.from?"Open, closes ":"Closes ")+fmtD(w.till,p.tz),soon:w.till-now<14*DAY}:{rank:2,at:w.from,w,tag:"Posting since "+fmtD(w.from,p.tz)}}
const progWhere=p=>p.provs?places(p.city||(p.school?p.o.city:""),p.provs,"Across Canada"):"Location not given, see the official page";
const KIND={coop:"Co-op",intern:"Internship",both:"Co-op and internship"};
function progCard(p){const s=progState(p),on=S.jobs.includes(p.id);
  return`<div class="card">${avatar(p.o.name)}
  <div class="b" data-prog="${p.id}" role="button" tabindex="0"><h3>${esc(p.title)}</h3><div class="meta">${esc(p.o.name)}</div><div class="meta">📍 ${esc(progWhere(p))}</div>${!s.tag&&p.when?`<div class="meta">🗓️ ${esc(p.when)}</div>`:""}
  <span class="badge">${KIND[p.kind]}</span>${s.tag?`<span class="badge ${s.soon?"w":""}">${esc(s.tag)}</span>`:""}${p.school?S.uni===p.org?'<span class="badge">Your school</span>':`<span class="badge g">Only for ${esc(p.o.name)} students</span>`:""}</div>
  <button class="save" data-job="${p.id}" aria-label="${on?"Unsave":"Save"} ${esc(p.o.name)}: ${esc(p.title)}">${on?"★":"☆"}</button></div>`}
const inSec=p=>p.kind==="both"||p.kind===ui.sec;
function progItems(wide){const j=ui.job,mine=S.regions.map(r=>Object.keys(PROV).find(k=>PROV[k]===r));
  return PROGS.filter(p=>inSec(p)&&(!j.who||(j.who==="school")===!!p.school)&&(!j.s||p.o.sectors?.includes(j.s))&&found(p,j.q)
    &&(j.p?!p.provs||p.provs.includes(j.p):wide||!mine.length||!p.provs||p.org===S.uni||p.provs.some(x=>mine.includes(x))))
   .sort((a,b)=>{const x=progState(a),y=progState(b);return(b.org===S.uni)-(a.org===S.uni)||x.rank-y.rank||x.at-y.at||a.o.name.localeCompare(b.o.name)})}
function progList(){const j=ui.job,l=progItems(j.wide),more=j.wide||j.p?0:progItems(true).length-l.length,emp=l.filter(p=>!p.school),sch=l.filter(p=>p.school),part=(t,n,a)=>a.length?`<div class="day">${t} (${a.length})</div>${n?`<div class="meta">${n}</div>`:""}${a.map(progCard).join("")}`:"";
  const own=sch.filter(p=>p.org===S.uni),rest=sch.filter(p=>p.org!==S.uni);
  const have=new Set(PROGS.filter(inSec).map(p=>p.org)),pv=j.p,others=DIR.filter(d=>(d.group==="company"?d.careers:d.group==="university"&&d.career)&&!have.has(d.key)&&(!j.who||(j.who==="school")===(d.group==="university"))&&(!j.s||d.sectors?.includes(j.s))&&(!pv||d.group==="company"||d.provs.includes(pv))&&found(d,j.q)).sort((a,b)=>a.name.localeCompare(b.name));
  return(l.length?part("Your school","",own)+part("Employers","",emp)+part(own.length?"Other schools":"Schools","A school's program is only for its own students.",rest):`<div class="empty">Nothing matches. Try another province or clear the search.</div>`)
   +(more>0?`<button class="btn alt" data-act="jobwide" style="width:100%">Show ${more} more outside your provinces</button>`:"")+(j.wide&&S.regions.length&&!j.p?'<button class="btn alt" data-act="jobnarrow" style="width:100%">Back to my provinces</button>':"")
   +(others.length?`<details class="card"><summary><b>Check ${others.length} more careers page${others.length===1?"":"s"}</b></summary><p class="meta">Official pages of other companies and schools in the Directory. We have not confirmed that they offer ${ui.sec==="coop"?"co-ops":"internships"}.</p>${others.map(d=>`<div style="padding:8px 0"><a href="${esc(d.careers||d.career)}" target="_blank" rel="noopener noreferrer">${esc(d.name)} ↗</a></div>`).join("")}</details>`:"")}
function progsHTML(){const co=ui.sec==="coop";
  return`<p class="meta">${co?"Co-op alternates study terms with work terms, usually through your school's co-op office.":"Internships are fixed-length jobs, often in the summer, that you usually apply for directly."} Checked ${PROGRAMS_CHECKED}. Always confirm on the official page.</p><div id="plist">${progList()}</div>`}
function progDetail(id){const p=PROGS.find(x=>x.id===id),s=progState(p),on=S.jobs.includes(id),none='<span class="meta">Not stated by the host</span>',row=(l,v)=>`<div class="kv"><span>${l}</span><div>${v}</div></div>`,left=p.windows.filter(w=>(w.till||w.from+30*DAY)>Date.now()),same=progsOf(p.org).filter(x=>x.id!==id),ev=upcoming(p.org).slice(0,3);
  return`<div style="display:flex;gap:12px;align-items:center;margin:12px 0">${avatar(p.o.name)}<div><h2 style="margin:0">${esc(p.title)}</h2><div class="meta">${esc(p.o.name)}</div></div></div>
  <span class="badge">${KIND[p.kind]}</span>${s.tag?`<span class="badge ${s.soon?"w":""}">${esc(s.tag)}</span>`:""}<p>${esc(p.desc)}</p>
  ${row("Apply",left.map(w=>`<b>${[w.from&&(w.from>Date.now()?"Opens ":"Opened ")+fmtD(w.from,p.tz),w.till&&"closes "+fmtD(w.till,p.tz)+(w.closes.length>10?", "+fmtT(w.till,p.tz):"")].filter(Boolean).join(", ").replace(/^c/,"C")}</b><br>${esc(w.what)}`).concat(p.when?[esc(p.when)]:[]).join("<br><br>")||none)}
  ${row("Work terms",p.terms?p.terms.map(t=>TERMS[t]).join("<br>"):none)}
  ${row("Length",p.length?esc(p.length):none)}
  ${row("Where",esc(progWhere(p)))}
  ${row("Who",p.school?`Only for ${esc(p.o.name)} students${S.uni===p.org?'<br><b class="yes">This is your school.</b>':S.uni?'<br><b class="no">Your profile lists a different school.</b>':""}`:"Check the page for who can apply")}
  ${row("Profile",`<button class="chip" data-org="${p.org}">${esc(p.o.name)} ›</button>`)}
  ${row("Last checked",`${PROGRAMS_CHECKED} on <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(p.url).hostname.replace("www.",""))}</a>`)}
  <div class="row"><a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${p.link==="jobs"?"See open jobs ↗":"Official page ↗"}</a><button class="btn alt" data-job="${id}">${on?"★ Saved":"☆ Save"}</button></div>
  <div class="row"><button class="btn alt" data-pshare="${id}">Share</button></div>
  ${same.length?`<h2>More from ${esc(p.o.name)}</h2>${same.map(progCard).join("")}`:""}${ev.length?`<h2>Meet them first</h2>${ev.map(card).join("")}`:""}`}
function checkJobs(){const now=Date.now();
  for(const p of PROGS.filter(p=>S.jobs.includes(p.id)))for(const w of p.windows){
    const once=(k,t,b)=>{const id="job:"+p.id+":"+(w.closes||w.opens)+k;if(!S.reminded.includes(id)){S.reminded.push(id);notify(t,b,"prog:"+p.id,"Co-op and internships")}};
    if(w.from&&w.from<=now&&now<w.from+14*DAY&&(!w.till||w.till>now))once("o","📬 Applications are open: "+p.o.name,p.title+" · "+w.what);
    if(w.till&&w.till>now&&w.till-now<=7*DAY)once("c","⏳ Applications closing: "+p.o.name,`${p.title} · closes ${fmtD(w.till,p.tz)}`)}
  save()}

/* ---------- directory ---------- */
const GROUPS={company:"Companies",university:"Universities",org:"Associations",club:"Student clubs",follow:"★ Following"};
const kindOf=d=>d.group==="company"?d.sectors.map(s=>SECTORS[s]).join(", "):d.group==="university"?(d.school||"University or college"):[KINDS[d.kind],d.field].filter(Boolean).join(" · ");
const whereOf=d=>places(d.city,d.provs);
for(const d of DIR){d.hosts=[d.key];d.hay=norm([d.name,...d.alias,kindOf(d),whereOf(d),d.uni?BYKEY[d.uni].name:"",BIG4.includes(d.key)?BIG:""].join(" "))}
const orgCard=d=>{const n=upcoming(d.key).length,on=S.follow.includes(d.key);return`<div class="card">${avatar(d.name)}<div class="b" data-org="${d.key}" role="button" tabindex="0"><h3>${esc(d.name)}</h3><div class="meta">${esc(kindOf(d))}</div><div class="meta">📍 ${esc(whereOf(d))}</div>${n?`<span class="badge">${n} upcoming event${n===1?"":"s"}</span>`:""}</div><button class="save" data-follow="${d.key}" aria-label="${on?"Unfollow":"Follow"} ${esc(d.name)}">${on?"★":"☆"}</button></div>`};
const myProv=()=>S.regions.map(r=>Object.keys(PROV).find(k=>PROV[k]===r));
function dirItems(){
  const d=ui.dir;
  return DIR.filter(x=>d.g==="follow"?S.follow.includes(x.key):x.group===d.g)
   .filter(x=>(!d.s||x.sectors?.includes(d.s))&&(d.p==="all"?true:d.p?x.provs.includes(d.p):!myProv().length||x.group==="company"||x.provs.some(p=>myProv().includes(p)))&&found(x,d.q))
   .sort((a,b)=>a.name.localeCompare(b.name));
}
const dirList=()=>{const l=dirItems();return`<div class="meta">${l.length} listed</div>`+(l.length?l.map(orgCard).join(""):`<div class="empty">${ui.dir.g==="follow"&&!S.follow.length?"Tap ☆ on a company, university or club to follow it. New events from it will show in Alerts.":"Nothing matches."}</div>`)};
function dirHTML(){
  const d=ui.dir;
  return`<input id="dq" type="search" placeholder="Search the directory" aria-label="Search the directory" value="${esc(d.q)}">
  <div class="drops">${drop("dg","Type",Object.entries(GROUPS),d.g)}${d.g==="company"?drop("ds","Industry",[["","All industries"],...Object.entries(SECTORS)],d.s):""}
  <select data-dp="1" aria-label="Province">${S.regions.length?opts([["all","All provinces"],...Object.entries(PROV)],d.p,"My provinces"):opts(Object.entries(PROV),d.p,"All provinces")}</select></div>
  ${d.g==="company"&&S.regions.length&&!d.p?'<p class="meta">Companies are listed by head office, so all of them show here. Most hire across Canada.</p>':""}
  <p class="meta">This is a growing list, not every organization in Canada. Being listed does not mean an event is planned, or that the organization is linked to buildAbridge.</p><div id="dlist">${dirList()}</div>`;
}
const link=(u,t)=>u?`<a class="chip" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`:"";
function orgPage(key){
  const d=BYKEY[key];if(!d)return"";const ev=upcoming(key),past=all().filter(e=>e.end<=Date.now()&&e.hosts.includes(key)).sort((a,b)=>b.start-a.start).slice(0,5),on=S.follow.includes(key),clubs=DIR.filter(x=>x.uni===key);
  return`<div style="display:flex;gap:12px;align-items:center;margin:12px 0">${avatar(d.name)}<div><h2 style="margin:0">${esc(d.name)}</h2><div class="meta">${esc(kindOf(d))}<br>📍 ${esc(whereOf(d))}</div></div></div>
  ${d.group==="company"?`<p>${(d.sectors||[]).map(s=>esc(DOES[s]||"")).filter(Boolean).join(" ")}</p>`:""}
  <p class="meta">On buildAbridge: ${ev.length} upcoming event${ev.length===1?"":"s"}${d.group==="company"||progsOf(key).length?` · ${progsOf(key).length} co-op or internship listing${progsOf(key).length===1?"":"s"}`:""}</p>
  ${d.uni?`<p>Based at <button class="chip" data-org="${d.uni}">${esc(BYKEY[d.uni].name)}</button></p>`:""}
  <div class="row"><button class="btn ${on?"alt":""}" data-follow="${key}">${on?"★ Following":"☆ Follow for new events"}</button></div>
  <h2>Official pages</h2><div class="chips">${link(d.site,"Website")}${link(d.schoolUrl!==d.site?d.schoolUrl:"","Business school")}${link(d.career,"Career centre")}${link(d.careers,"Careers and students")}${link(d.events,"Events")}${link("https://www.linkedin.com/search/results/all/?keywords="+encodeURIComponent(d.name),"Search LinkedIn")}</div>
  <h2>Upcoming events (${ev.length})</h2>${ev.length?ev.map(card).join(""):'<p class="meta">No confirmed upcoming events right now. Check the official pages above, or follow to hear about new ones.</p>'}
  ${progsOf(key).length?`<h2>Co-op and internships</h2>${progsOf(key).map(progCard).join("")}`:""}
  ${d.group==="university"?`<h2>Student clubs (${clubs.length})</h2>${clubs.length?clubs.map(orgCard).join(""):'<p class="meta">No clubs confirmed yet for this school.</p>'}`:""}
  ${past.length?`<h2>Past events</h2>${past.map(card).join("")}`:""}`;
}
function calHTML(){
  const d=new Date(ui.month.getFullYear(),ui.month.getMonth(),1);
  const wh=ui.when;ui.when="any";const ev=filtered(),more=ui.wide?0:filtered(true).length-ev.length;ui.when=wh; // the calendar has its own dates
  const own=S.regions.length||S.firmTypes.length||S.eventTypes.length,key=t=>new Date(t).toDateString();
  const by={};ev.forEach(e=>(by[e.allDay?new Date(e.from+"T00:00").toDateString():e.tz?new Date(new Date(e.start).toLocaleDateString("en-CA",{timeZone:e.tz})+"T00:00").toDateString():key(e.start)]??=[]).push(e));
  let g=["S","M","T","W","T","F","S"].map(x=>`<div class="h">${x}</div>`).join("");
  for(let i=0;i<d.getDay();i++)g+="<div></div>";
  const n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  for(let i=1;i<=n;i++){const x=new Date(d.getFullYear(),d.getMonth(),i);const k=x.toDateString();
    const c=by[k]?.length||0;
    g+=`<button data-day="${k}" class="${c?"has":""} ${ui.day===k?"sel":""} ${k===new Date().toDateString()?"today":""}" aria-pressed="${ui.day===k}" aria-label="${x.toLocaleDateString("en-CA",{month:"long",day:"numeric"})}, ${c||"no"} event${c===1?"":"s"}">${i}</button>`}
  const sel=ui.day?by[ui.day]||[]:[];
  return`<div class="row" style="align-items:center"><button class="btn alt" data-mo="-1" aria-label="Previous month">‹</button><h2 style="text-align:center;margin:0;flex:3">${d.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</h2><button class="btn alt" data-mo="1" aria-label="Next month">›</button></div>
  ${filterNote()}<div class="grid">${g}</div>
  ${more>0?`<p class="meta">Based on the provinces and interests in your Profile.</p><button class="btn alt" data-act="wide" style="width:100%">Show ${more} more event${more===1?"":"s"}</button>`:ui.wide&&own?'<button class="btn alt" data-act="narrow" style="width:100%">Back to my provinces and interests</button>':""}
  ${ui.day?`<h2>${esc(ui.day)}</h2>${sel.length?sel.map(card).join(""):'<p class="meta">No events this day.</p>'}`:'<p class="meta">Tap a day with a dot to see its events.</p>'}`;
}
function alertsHTML(){
  const un=S.notes.filter(n=>!n.read).length;
  return`<div class="row"><button class="btn" data-act="newalert">＋ New alert</button><button class="btn alt" data-act="markread">Mark all read</button></div>
  <p class="meta">Alerts are checked only while buildAbridge is open, so open it about once a week. You also get updates about saved events and anyone you follow in the Directory.</p>
  <h2>Your alerts</h2>
  ${S.alerts.length?S.alerts.map((a,i)=>`<div class="card"><div class="b" style="cursor:default"><h3>${esc(a.name)}</h3><div class="meta">${esc([a.regions.join(", ")||"Any province",a.firmTypes.map(f=>FIRM_TYPES[f]).join(", ")||"Any firm",a.eventTypes.join(", ")||"Any type",(a.cats||[]).join(", "),a.keyword?"“"+a.keyword+"”":""].filter(Boolean).join(" · "))}</div></div>
   <div style="display:flex;flex-direction:column;gap:4px"><button class="chip ${a.active?"on":""}" data-toggle="${i}">${a.active?"On":"Off"}</button><button class="chip" data-del="${i}">Delete</button></div></div>`).join(""):'<div class="empty">No alerts yet. Create one to see new matching events here each time you open buildAbridge.</div>'}
  <h2>Notifications ${un?`(${un} new)`:""}</h2>
  ${S.notes.length?S.notes.map(n=>`<div class="card n ${n.read?"read":""}"><div class="b" data-open="${n.eventId}" role="button" tabindex="0"><h3>${esc(n.title)}</h3><div class="meta">${esc(n.body)}</div><div class="meta">${new Date(n.at).toLocaleString()} · ${esc(n.rule||"")}</div></div></div>`).join(""):'<div class="empty">Nothing yet.</div>'}`;
}
const REMIND="Reminders inside buildAbridge only show while it is open. Tap 📅 Add all to my calendar and your phone or computer calendar will remind you a day before each event and two days before each sign-up deadline, even when buildAbridge is closed. Tap it again after you save more.";
function savedHTML(){
  const ids=Object.keys(S.saved);const ev=all().filter(e=>ids.includes(e.id)).sort((a,b)=>a.start-b.start);
  const up=ev.filter(e=>e.end>Date.now()),past=ev.filter(e=>e.end<=Date.now());
  return`${up.length||S.jobs.length?`<div class="row"><button class="btn" data-act="icsall">📅 Add all to my calendar</button></div>`:""}<h2>Upcoming</h2>${up.length?up.map(card).join("")+`<p class="meta">${REMIND}</p>`:`<div class="empty">Tap ☆ on any event to save it.<br>${REMIND}</div>`}
  <h2>Co-op and internships</h2>${S.jobs.length?PROGS.filter(p=>S.jobs.includes(p.id)).map(progCard).join(""):'<div class="empty">Tap ☆ on a co-op or internship to save it. If the host gives dates, buildAbridge tells you when applications open or are about to close, the next time you have it open.</div>'}
  ${past.length?`<h2>Past</h2>${past.map(card).join("")}`:""}`;
}
const PROGRAMS=["Accounting","Finance","Economics","Entrepreneurship","Business","Other"];
const aboutHTML=()=>`<label for="set-uni">University or college</label><select id="set-uni" data-set="uni">${opts(UNIS.map(u=>[u.key,u.name]),S.uni,"Not set")}</select>
  <label for="set-year">Year of study</label><select id="set-year" data-set="year">${opts([[1,"First"],[2,"Second"],[3,"Third"],[4,"Fourth or later"],[5,"Graduate student"],[6,"Recent graduate"]],S.year,"Not set")}</select>`;
function profileHTML(){
  return`<h2>Provinces</h2><div class="chips">${REGIONS.map(r=>`<button class="chip ${S.regions.includes(r)?"on":""}" data-reg="${r}">${r}</button>`).join("")}</div>
  <label><input type="checkbox" id="virt" ${S.virtual?"checked":""} style="width:auto"> Include virtual and hybrid events from other provinces</label>
  <h2>About you</h2><p class="meta">Used to show which events you can attend and to suggest events. It stays on this device.</p>${aboutHTML()}
  <label for="set-city">City</label><select id="set-city" data-set="city">${opts([...new Set(DIR.map(d=>d.city).filter(c=>c&&!c.includes(" and ")))].sort((a,b)=>a.localeCompare(b)).map(c=>[c,c]),S.city,"Not set")}</select>
  <label for="set-program">Program</label><select id="set-program" data-set="program">${opts(PROGRAMS.map(p=>[p,p]),S.program,"Not set")}</select>
  <h2>Interests</h2><div class="meta">Topics (used for suggestions, nothing is hidden)</div><div class="chips">${CATEGORIES.map(c=>`<button class="chip ${S.cats.includes(c)?"on":""}" data-cat="${c}">${c}</button>`).join("")}</div>
  <div class="meta">Hosts</div><div class="chips">${Object.entries(FIRM_TYPES).map(([k,v])=>`<button class="chip ${S.firmTypes.includes(k)?"on":""}" data-fty="${k}">${v}</button>`).join("")}</div>
  <div class="meta">Event types</div><div class="chips">${EVENT_TYPES.map(t=>`<button class="chip ${S.eventTypes.includes(t)?"on":""}" data-ety="${t}">${t}</button>`).join("")}</div>
  <h2>Notifications</h2><p class="meta">Alerts are checked only while buildAbridge is open. For reminders when it is closed, save events and tap 📅 Add all to my calendar under Saved.</p>
  <div class="row"><button class="btn alt" data-act="askpush">${S.notify.push?"✅ Browser notifications on":"Enable browser notifications"}</button></div>
  <label><input type="checkbox" id="quiet" ${S.quiet.on?"checked":""} style="width:auto"> Quiet hours (${S.quiet.from}:00–${S.quiet.to}:00)</label>
  <h2>Post an event</h2><p class="meta">Know about an event? Add it here and your matching alerts will fire. For now it is only visible on this device.</p>
  <button class="btn" data-act="submit">＋ Submit an event</button>
  <h2>Data</h2><div class="row"><button class="btn alt" data-act="reset">Reset all my data</button></div>
  <p class="meta">Everything is stored on this device only.</p>`;
}

/* ---------- modals ---------- */
let opener=null;
const behind=on=>{for(const x of document.querySelectorAll("header,main,nav"))x.inert=on};
function modal(html){
  const was=!!$(".sheet"),at=spot();if(!was)opener=at;
  $("#modal").innerHTML=`<div class="modal" data-close="1"><div class="sheet" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>`;dress(was?at:null)}
// Names the window for screen readers and moves the keyboard into it
function dress(at){const s=$(".sheet"),h=s.querySelector("h2");if(h)s.setAttribute("aria-label",h.textContent);press();behind(true);((at&&$("#modal "+at))||s).focus({preventScroll:true})}
const stack=[];
const closeM=()=>{
  if(!$(".modal"))return;
  const setup=!S.onboarded&&$('[data-act="obnext"]');$("#modal").innerHTML="";behind(false);stack.length=0;
  if(setup){S.onboarded=true;save();renderMain()}
  if(opener)$(opener)?.focus({preventScroll:true});opener=null;if(location.hash)history.replaceState(null,"",location.pathname+location.search)};
// Event and profile pages open on top of each other, each with its own link
function go(kind,id){if(kind==="event"?!all().some(e=>e.id===id):kind==="job"?!PROGS.some(p=>p.id===id):!BYKEY[id])return;stack.push([kind,id]);draw()}
function draw(){const [kind,id]=stack[stack.length-1];
  modal(`<div style="display:flex;gap:8px">${stack.length>1?'<button class="chip" data-back="1">‹ Back</button>':""}<button class="chip" data-close="1">✕ Close</button></div>${kind==="event"?detail(id):kind==="job"?progDetail(id):orgPage(id)}`);
  history.replaceState(null,"","#"+kind+"="+id)}
function fromHash(){const m=/^#(event|org|job)=(.+)$/.exec(location.hash);if(m){stack.length=0;go(m[1],decodeURIComponent(m[2]))}}
function detail(id){
  const e=all().find(x=>x.id===id),st=S.saved[id],el=eligibility(e,S.uni,S.year);
  const same=all().filter(x=>x.org===e.org&&x.id!==e.id&&x.end>Date.now()).slice(0,2),row=(l,v)=>`<div class="kv"><span>${l}</span><div>${v}</div></div>`,none='<span class="meta">Not stated by the host</span>',emp=e.hosts.filter(k=>BYKEY[k].group==="company"),names=emp.map(k=>BYKEY[k].name).join(", "),jobs=emp.filter(k=>progsOf(k).length);
  return`<div style="display:flex;gap:12px;align-items:center;margin:12px 0">${avatar(e.org)}<div><h2 style="margin:0">${esc(e.title)}</h2><div class="meta">${esc(e.org)}</div></div></div>
  <span class="badge">${esc(e.type)}</span>${e.prov?"":'<span class="badge">Added by you</span>'}${e.food?'<span class="badge">🍕 Food</span>':""}
  <p>${esc(e.desc)}</p>
  ${row("When",`<b>${esc(when(e))}${e.allDay?"":" – "+fmtT(e.end,e.tz)+zone(e)}</b>${e.allDay?" (see the event page for times)":""}`)}
  ${row("Format",e.format==="virtual"?"Virtual":e.format==="hybrid"?"Hybrid: in person or online":"In person")}
  ${row("Where",esc(place(e))+(e.format==="virtual"?"":"<br>"+esc(e.venue)))}
  ${row("Who can attend",`${OPEN[e.open||"unclear"]}${e.who?"<br>"+esc(e.who):""}${el==="no"?'<br><b class="no">This looks closed to you, based on your profile.</b>':el==="yes"?'<br><b class="yes">You should be able to attend.</b>':"<br>Check with the host before you sign up."}`)}
  ${row("Register by",e.deadline?(e.deadline<Date.now()?"Closed ":"")+fmtD(e.deadline,e.tz):none)}
  ${row("Price",e.cost==="free"?"Free":e.cost==="paid"?"Paid, see details":none)}
  ${row("Meet professionals",MEET.includes(e.type)?"Yes, this is a "+esc(e.type.toLowerCase())+(emp.length?" with "+esc(names):""):emp.length?"Yes, with people from "+esc(names):none)}
  ${jobs.length?row("Co-op and internships",jobs.map(k=>`<button class="chip" data-org="${k}">${esc(BYKEY[k].name)}: ${progsOf(k).length} listing${progsOf(k).length===1?"":"s"} ›</button>`).join(" ")):""}
  ${row("Topics",e.catList.map(esc).join(", ")||none)}
  ${row("Hosts and guests",e.hosts.map(k=>`<button class="chip" data-org="${k}">${esc(BYKEY[k].name)} ›</button>`).join(" ")||esc(e.org))}
  ${e.prov?row("Last checked",`${esc(e.checked||CHECKED)} on <a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(e.url).hostname.replace("www.",""))}</a>`):""}
  <p class="meta">Always confirm details on the host's official page.</p>
  <div class="row">${e.url&&e.url!=="#"?`<a class="btn" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${e.link==="details"?"How to sign up ↗":"Register ↗"}</a>`:`<button class="btn" disabled>No registration link</button>`}
  <button class="btn alt" data-save="${e.id}" data-keep="1">${st?"★ Saved":"☆ Save"}</button></div>
  <div class="row"><button class="btn alt" data-ics="${e.id}">📅 Add to calendar</button><button class="btn alt" data-share="${e.id}">Share</button></div>${e.prov?"":`<div class="row"><button class="btn alt" data-rm="${e.id}">Remove this event</button></div>`}
  ${same.length?`<h2>More from ${esc(e.org)}</h2>${same.map(card).join("")}`:""}`;
}
function alertForm(prefill={}){
  const f={regions:[...S.regions],firmTypes:[...S.firmTypes],eventTypes:[...S.eventTypes],cats:[],...prefill};
  window._af=f;
  const draw=()=>{const at=spot();$(".sheet").innerHTML=`<button class="chip" data-close="1">✕ Close</button><h2>New alert</h2>
  <p class="meta">New matching events show under Alerts when you open buildAbridge. Leave a group empty for "any".</p>
  <label for="an">Name</label><input id="an" placeholder="e.g. Big 4 coffee chats in Ontario" value="${esc(f.name||"")}">
  <div class="lab">Provinces</div><div class="chips" role="group" aria-label="Provinces">${REGIONS.map(r=>`<button class="chip ${f.regions.includes(r)?"on":""}" data-afr="${r}">${r}</button>`).join("")}</div>
  <div class="lab">Firm types</div><div class="chips" role="group" aria-label="Firm types">${Object.entries(FIRM_TYPES).map(([k,v])=>`<button class="chip ${f.firmTypes.includes(k)?"on":""}" data-aff="${k}">${v}</button>`).join("")}</div>
  <div class="lab">Event types</div><div class="chips" role="group" aria-label="Event types">${EVENT_TYPES.map(t=>`<button class="chip ${f.eventTypes.includes(t)?"on":""}" data-afe="${t}">${t}</button>`).join("")}</div>
  <div class="lab">Topics</div><div class="chips" role="group" aria-label="Topics">${CATEGORIES.map(c=>`<button class="chip ${f.cats.includes(c)?"on":""}" data-afc="${c}">${c}</button>`).join("")}</div>
  <label for="ak">Keyword (optional): a company, university, city or topic</label><input id="ak" placeholder="e.g. CPA, audit, tax" value="${esc(f.keyword||"")}">
  <label><input type="checkbox" id="av" ${f.virtual!==false?"checked":""} style="width:auto"> Include virtual events</label>
  <div class="row"><button class="btn" data-act="savealert">Save alert</button></div>`;dress(at)};
  modal("");draw();window._afdraw=draw;
}
function submitForm(){
  modal(`<button class="chip" data-close="1">✕ Close</button><h2>Submit an event</h2>
  <label for="sf-t">Title</label><input id="sf-t"><label for="sf-o">Host (firm / organisation)</label><input id="sf-o" list="orgs"><datalist id="orgs">${DIR.map(d=>`<option>${esc(d.name)}</option>`).join("")}</datalist>
  <label for="sf-ft">Firm type</label><select id="sf-ft">${Object.entries(FIRM_TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select>
  <label for="sf-et">Event type</label><select id="sf-et">${EVENT_TYPES.map(t=>`<option>${t}</option>`).join("")}</select>
  <label for="sf-r">Province</label><select id="sf-r">${REGIONS.map(r=>`<option>${r}</option>`).join("")}</select>
  <label for="sf-f">Format</label><select id="sf-f"><option value="in_person">In person</option><option value="virtual">Virtual</option><option value="hybrid">Hybrid</option></select>
  <label for="sf-s">Start (your local time)</label><input id="sf-s" type="datetime-local"><label for="sf-d">Duration (minutes)</label><input id="sf-d" type="number" value="60">
  <label for="sf-v">Venue (optional)</label><input id="sf-v"><label for="sf-u">Registration link (https://…)</label><input id="sf-u" type="url">
  <label for="sf-x">Description</label><textarea id="sf-x" rows="3"></textarea>
  <div class="row"><button class="btn" data-act="dosubmit">Post event</button></div>`);
}
function onboarding(step=1){
  const steps={
   1:`<h2>Which provinces? 📍</h2><p class="meta">Pick one or more. You can change this anytime.</p><div class="chips">${REGIONS.map(r=>`<button class="chip ${S.regions.includes(r)?"on":""}" data-reg="${r}" data-ob="1">${r}</button>`).join("")}</div>
     <label><input type="checkbox" id="virt" ${S.virtual?"checked":""} style="width:auto"> Include virtual events from other provinces</label>${aboutHTML()}`,
   2:`<h2>What are you into? 🎯</h2><p class="meta">Discover will show only what you pick here. Skip to see everything.</p><div class="meta">Firms</div><div class="chips">${Object.entries(FIRM_TYPES).map(([k,v])=>`<button class="chip ${S.firmTypes.includes(k)?"on":""}" data-fty="${k}" data-ob="2">${v}</button>`).join("")}</div>
     <div class="meta">Events</div><div class="chips">${EVENT_TYPES.map(t=>`<button class="chip ${S.eventTypes.includes(t)?"on":""}" data-ety="${t}" data-ob="2">${t}</button>`).join("")}</div>`,
   3:`<h2>Stay up to date 🔔</h2><p>We'll set up an alert from your choices. New matching events will show under Alerts.</p>
     <p><b>buildAbridge can't reach you while it's closed.</b> Open it about once a week, and use 📅 Add to calendar on events you plan to attend.</p>
     <button class="btn alt" data-act="obpush">Also show pop-ups while it's open</button>`
  };
  modal(`<div class="meta">Step ${step} of 3</div>${steps[step]}<div class="row"><button class="btn alt" data-act="obskip">Skip</button><button class="btn" data-act="obnext" data-step="${step}">${step===3?"Done":"Next"}</button></div>`);
}

/* ---------- events ---------- */
document.addEventListener("click",async ev=>{
  const t=ev.target.closest("button,[data-open],[data-prog],[data-org],[data-day],[data-close],a,[data-tab]");if(!t)return;
  const d=t.dataset;
  if(d.close&&(t.tagName==="BUTTON"||ev.target===t)){closeM();return}
  if(d.tab){ui.tab=d.tab;if(d.tab==="alerts"){}window.scrollTo(0,0);renderMain();return}
  if(d.back){stack.pop();draw();return}
  if(d.sec){ui.sec=d.sec;ui.job={who:"",s:"",p:ui.job.p,q:ui.job.q,wide:false};window.scrollTo(0,0);renderMain();return}
  if(d.prog){go("job",d.prog);return}
  if(d.open?.startsWith("prog:")){go("job",d.open.slice(5));return}
  if(d.job){const i=S.jobs.indexOf(d.job);if(i<0){S.jobs.push(d.job);toast("Saved ⭐")}else S.jobs.splice(i,1);save();checkJobs();if(stack.length)draw();renderMain(true);return}
  if(d.pshare){const p=PROGS.find(x=>x.id===d.pshare),txt=`${p.o.name}: ${p.title} ${location.origin+location.pathname}#job=${p.id}`;
    if(navigator.share)navigator.share({title:p.title,text:txt}).catch(()=>{});else{navigator.clipboard?.writeText(txt);toast("Copied to clipboard")}return}
  if(d.open!==undefined){if(d.open)go("event",d.open);else{ui.tab="discover";ui.wide=true;renderMain()}return}
  if(d.org){go("org",d.org);return}
  if(d.follow){const i=S.follow.indexOf(d.follow);if(i<0){S.follow.push(d.follow);toast("Following ⭐")}else S.follow.splice(i,1);save();if(stack.length)draw();renderMain(true);return}
  if(d.save){ev.stopPropagation();const id=d.save;if(S.saved[id])delete S.saved[id];else{S.saved[id]="saved";toast("Saved ⭐ Find it under Saved")}save();checkReminders();if(d.keep)draw();renderMain(true);return}
  if(d.ics){dl(all().find(e=>e.id===d.ics));return}
  if(d.share){const e=all().find(x=>x.id===d.share);const txt=`${e.org}: ${e.title} – ${when(e)}${e.prov?" "+location.origin+location.pathname+"#event="+e.id:e.url&&e.url!=="#"?" "+e.url:""}`;
    if(navigator.share)navigator.share({title:e.title,text:txt}).catch(()=>{});else{navigator.clipboard?.writeText(txt);toast("Copied to clipboard")}return}
  if(d.rm){if(confirm("Remove this event from this device?")){S.mine=S.mine.filter(e=>e.id!==d.rm);delete S.saved[d.rm];S.notes=S.notes.filter(n=>n.eventId!==d.rm);save();closeM();renderMain();toast("Event removed")}return}
  if(d.day){ui.day=d.day;renderMain();return}
  if(d.mo){ui.month=new Date(ui.month.getFullYear(),ui.month.getMonth()+ +d.mo,1);ui.day=null;renderMain();return}
  const tog=(arr,v)=>{const i=arr.indexOf(v);i<0?arr.push(v):arr.splice(i,1)};
  if(d.reg){tog(S.regions,d.reg);save();d.ob?onboarding(1):renderMain();return}
  if(d.fty){tog(S.firmTypes,d.fty);save();d.ob?onboarding(2):renderMain();return}
  if(d.ety){tog(S.eventTypes,d.ety);save();d.ob?onboarding(2):renderMain();return}
  if(d.cat){tog(S.cats,d.cat);save();renderMain();return}
  if(d.afc){tog(_af.cats,d.afc);syncAF();_afdraw();return}
  if(d.afr){tog(_af.regions,d.afr);syncAF();_afdraw();return}
  if(d.aff){tog(_af.firmTypes,d.aff);syncAF();_afdraw();return}
  if(d.afe){tog(_af.eventTypes,d.afe);syncAF();_afdraw();return}
  if(d.toggle!==undefined){S.alerts[+d.toggle].active=!S.alerts[+d.toggle].active;save();renderMain();return}
  if(d.del!==undefined){S.alerts.splice(+d.del,1);save();renderMain();return}
  switch(d.act){
   case"filters":filterSheet();break;
   case"icsall":dlSaved();break;
   case"clearall":Object.assign(ui,{q:"",ftype:"",etype:"",fmt:"",when:"any",f:{}});renderMain();break;
   case"clearf":ui.f={};ui.etype="";filterSheet();renderMain();break;
   case"jobwide":ui.job.wide=true;renderMain(true);break;
   case"jobnarrow":ui.job.wide=false;window.scrollTo(0,0);renderMain(true);break;
   case"wide":ui.wide=true;renderMain(true);break;
   case"closed":ui.closed=true;renderMain(true);break;
   case"open":ui.closed=false;window.scrollTo(0,0);renderMain(true);break;
   case"narrow":ui.wide=false;window.scrollTo(0,0);renderMain(true);break;
   case"newalert":alertForm();break;
   case"savealert":{syncAF();const f=_af;
     if(!f.regions.length&&!f.firmTypes.length&&!f.eventTypes.length&&!f.cats.length&&!f.keyword&&!confirm("This alert matches every event. Continue?"))break;
     S.alerts.push({name:f.name||"My alert",regions:f.regions,firmTypes:f.firmTypes,eventTypes:f.eventTypes,cats:f.cats,keyword:f.keyword||"",virtual:f.virtual!==false,active:true});
     S.seen=all().map(e=>e.id);save();closeM();ui.tab="alerts";renderMain();toast("Alert created 🔔");break}
   case"markread":S.notes.forEach(n=>n.read=true);save();renderMain();break;

   case"askpush":
     if(!("Notification"in window)){toast("Not supported in this browser");break}
     {const p=await Notification.requestPermission();S.notify.push=p==="granted";save();renderMain();toast(p==="granted"?"Notifications on":"Permission denied")}break;
   case"submit":submitForm();break;
   case"dosubmit":{
     const v=i=>$("#"+i).value.trim();if(!v("sf-t")||!v("sf-o")||!v("sf-s")){toast("Title, host and start are required");break}
     let url=v("sf-u");if(url&&!/^https?:\/\//i.test(url)){toast("Link must start with https://");break}
     const s=new Date(v("sf-s")).getTime();if(!(s>Date.now())){toast("Start must be in the future");break}
     const e={id:"u"+Date.now(),sample:false,org:v("sf-o"),orgType:$("#sf-ft").value,title:v("sf-t"),type:$("#sf-et").value,region:$("#sf-r").value,format:$("#sf-f").value,start:s,end:s+(+v("sf-d")||60)*6e4,venue:v("sf-v")||"See registration page",desc:v("sf-x")||"No description provided.",food:false,deadline:null,url,posted:Date.now()};
     S.mine.push(e);S.seen.push(e.id);save();const n=runAlerts([enrich(e)]);closeM();toast(n?"Posted. "+n+" alert(s) matched":"Event posted");ui.tab="discover";renderMain();break}
   case"reset":if(confirm("Delete all saved data on this device?")){localStorage.clear();location.reload()}break;
   case"obskip":S.onboarded=true;save();closeM();renderMain();break;
   case"obpush":
     if("Notification"in window){const p=await Notification.requestPermission();S.notify.push=p==="granted";save();toast(p==="granted"?"Notifications on":"You can enable later in Profile")}break;
   case"obnext":{const st=+d.step;
     if(st<3){onboarding(st+1);break}
     S.onboarded=true;
     if(S.regions.length||S.firmTypes.length||S.eventTypes.length)S.alerts.push({name:"My interests",regions:[...S.regions],firmTypes:[...S.firmTypes],eventTypes:[...S.eventTypes],keyword:"",virtual:S.virtual,active:true});
     S.seen=all().map(e=>e.id);save();closeM();renderMain();toast("You're all set 🎉");break}
  }
});
function syncAF(){const n=$("#an"),k=$("#ak"),v=$("#av");if(n)_af.name=n.value;if(k)_af.keyword=k.value;if(v)_af.virtual=v.checked}
document.addEventListener("change",e=>{
  const d=e.target.dataset;
  if(d.pick){const v=e.target.value;({ft(){ui.ftype=v},wh(){ui.when=v},fm(){ui.fmt=v},so(){ui.sort=v},jw(){ui.job.who=v;if(v==="school")ui.job.s=""},js(){ui.job.s=v},dg(){ui.dir={g:v,s:"",p:ui.dir.p,q:ui.dir.q}},ds(){ui.dir.s=v}})[d.pick]();renderMain();return}
  if(d.set){S[d.set]=e.target.value;save();if(ui.tab==="profile"&&!$(".modal"))renderMain()}
  if(d.f||d.ftype){d.f?ui.f[d.f]=e.target.value:ui.etype=e.target.value;renderMain();$("#fgo").textContent="Show "+filtered().length+" events"}
  if(d.jp){ui.job.p=e.target.value;$("#plist").innerHTML=progList()}
  if(d.dp){ui.dir.p=e.target.value;renderMain()}
  if(e.target.id==="virt"){S.virtual=e.target.checked;save();if(ui.tab==="profile")renderMain()}
  if(e.target.id==="quiet"){S.quiet.on=e.target.checked;save()}
});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-open],[data-org],[data-prog]")){e.preventDefault();e.target.click()}if(e.key==="Escape")closeM()});

/* ---------- boot ---------- */
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
if(load("data",1)<2){ // move data saved by the first version (cities, sample events) to provinces
  const M={Toronto:"Ontario",Vancouver:"British Columbia"},fix=a=>[...new Set(a.map(r=>M[r]||r).filter(r=>REGIONS.includes(r)))];
  S.regions=fix(S.regions);
  S.alerts=S.alerts.map(a=>{const r=fix(a.regions);return{...a,regions:r,active:a.active&&(r.length>0||!a.regions.length)}});
  S.mine=S.mine.filter(e=>!e.sample).map(e=>({...e,region:M[e.region]||e.region}));
  const ids=all().map(e=>e.id);
  for(const id in S.saved)if(!ids.includes(id))delete S.saved[id];
  S.notes=S.notes.filter(n=>ids.includes(n.eventId)||String(n.eventId).startsWith("prog:"));S.seen=ids;save();
  localStorage.setItem("mu_data","2");
}
checkNew();checkReminders();checkJobs();renderMain();
addEventListener("hashchange",fromHash);
if(/^#(event|org|job)=/.test(location.hash))fromHash();else if(!S.onboarded)onboarding(1);
setInterval(()=>{checkNew();checkReminders();checkJobs();const u=S.notes.filter(n=>!n.read).length;if(ui.tab==="alerts")renderMain()},60000);

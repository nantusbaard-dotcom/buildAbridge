/* Turns the company, university and organization lists into linked profiles,
   and works out who each event is open to. Loaded before app.js. */
const SECTORS={accounting:"Accounting",bank:"Banking",ib:"Investment banking",vc:"Venture capital",pe:"Private equity",am:"Asset management",consulting:"Consulting",corporate:"Corporations"};
const KINDS={body:"Professional body",assoc:"Industry association",hub:"Startup or business hub",club:"Student club"};
const CATEGORIES=["Accounting","Finance","Investment Banking","Venture Capital","Private Equity","Asset Management","Banking","Consulting","Entrepreneurship","Business","Economics","Corporate Finance","Career Development","Professional Networking","University Seminars","Conferences","Recruiting and Internships"];
/* Who can attend. "unclear" is used whenever the host's page does not say. */
const OPEN={
  everyone:"Open to everyone",
  students:"Open to students at any university",
  participating:"Open to students at certain schools",
  university:"Only for one university's students",
  program:"Only for certain programs or years",
  group:"Only for a specific group",
  members:"Members only",
  invited:"By invitation or selection",
  unclear:"Eligibility not stated"
};
const rows=t=>t.trim().split("\n").map(l=>l.split("|").map(x=>x.trim()));
const alt=x=>x?x.split(";").map(y=>y.trim()).filter(Boolean):[];
const DIR=[
  ...rows(COMPANY_ROWS).map(r=>({key:"c:"+r[0],group:"company",name:r[1],alias:alt(r[2]),sectors:r[3].split("+"),city:r[4],provs:r[5].split(","),site:r[6],careers:r[7]})),
  ...rows(UNIVERSITY_ROWS).map(r=>({key:"u:"+r[0],group:"university",name:r[1],alias:alt(r[2]),city:r[3],provs:[r[4]],site:r[5],school:r[6],schoolUrl:r[7],career:r[8],events:r[9]})),
  ...rows(ORGANIZATION_ROWS).map(r=>({key:"o:"+r[0],group:r[3]==="club"?"club":"org",name:r[1],alias:alt(r[2]),kind:r[3],field:r[4],city:r[5],provs:r[6]==="ALL"?["BC","AB","SK","MB","ON","QC","NB","NS","PE","NL"]:r[6].split(","),uni:r[7]?"u:"+r[7]:"",site:r[8],events:r[9]}))
];
const BYKEY=Object.fromEntries(DIR.map(d=>[d.key,d]));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const BYNAME={};
// Full names win over short forms, so an abbreviation can never take over another profile's name
for(const d of DIR)BYNAME[norm(d.name)]??=d.key;
for(const d of DIR)for(const a of d.alias)BYNAME[norm(a)]??=d.key;
const UNIS=DIR.filter(d=>d.group==="university").sort((a,b)=>a.name.localeCompare(b.name));

/* The university named in brackets at the end of a title */
function uniOf(e){
  const m=/\(([^()]+)\)\s*$/.exec(e.title||"");if(!m)return"";
  const n=norm(m[1]);if(BYNAME[n]?.startsWith("u:"))return BYNAME[n];
  return UNIS.find(u=>n.startsWith(norm(u.name)+" "))?.key||""; // a campus, such as "University of Toronto Scarborough"
}
function hostsOf(e){
  const org=e.org||"",keys=[BYNAME[norm(org)],...org.split(/\s+&\s+/).map(x=>BYNAME[norm(x)])];
  if(/^University of Waterloo SAF$/.test(org))keys.push("u:waterloo");
  const u=uniOf(e);keys.push(u,...(e.guests||[]));
  for(const k of [...keys])if(BYKEY[k]?.uni)keys.push(BYKEY[k].uni);
  return[...new Set(keys.filter(k=>BYKEY[k]))];
}
function catsOf(e){
  if(e.cats)return e.cats;
  const sec=new Set(e.hosts.flatMap(k=>BYKEY[k].sectors||[])),t=(e.title+" "+e.org+" "+e.desc+" "+e.hosts.filter(k=>k[0]==="o").map(k=>BYKEY[k].field).join(" ")).toLowerCase(),c=new Set(),has=r=>r.test(t);
  if(sec.has("accounting")||has(/\bcpas?\b|account|audit|\btax\b|fiscalit/))c.add("Accounting");
  if(has(/financ|\bcfa\b|invest|bank|capital market/))c.add("Finance");
  if(sec.has("bank"))c.add("Banking");
  if(has(/investment bank|capital markets/)||(sec.has("ib")&&!sec.has("bank")))c.add("Investment Banking");
  if(has(/venture capital/))c.add("Venture Capital");
  if(has(/private equity|private capital/))c.add("Private Equity");
  if(has(/asset (management|allocation)|investment professionals|portfolio|emerging markets|global asset/))c.add("Asset Management");
  if(has(/consulting/)&&!sec.has("accounting"))c.add("Consulting");
  if(has(/startup|entrepreneur|owning a business/))c.add("Entrepreneurship");
  if(has(/econom/))c.add("Economics");
  if(e.type==="Case competition"||has(/business/))c.add("Business");
  if(["Workshop","Webinar","Mentorship"].includes(e.type)||has(/resume|interview|career/))c.add("Career Development");
  if(["Networking night","Coffee chat","Career fair","Alumni event"].includes(e.type)||has(/networking/))c.add("Professional Networking");
  if(e.type==="Seminar / talk"&&e.uni)c.add("University Seminars");
  if(e.type==="Conference"||has(/conference|symposium/))c.add("Conferences");
  if(["Career fair","Coffee chat","Info session","Corporate tour"].includes(e.type)||has(/recruit|intern\b|internship/))c.add("Recruiting and Internships");
  return[...c];
}
/* "yes" only when the host says so; "no" only when the host clearly limits it; otherwise "check" */
function eligibility(e,uni,year){
  const o=e.open||"unclear";
  if(e.years&&year&&!e.years.includes(+year))return"no";
  if(o==="everyone"||o==="students")return"yes";
  if(o==="university"&&uni)return e.uni===uni?"yes":"no";
  if(o==="program"&&uni&&e.uni&&e.uni!==uni)return"no";
  return"check";
}

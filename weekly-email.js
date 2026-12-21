/* Writes the weekly summary that GitHub posts as an issue and emails to the project's owner and followers.
   Run by .github/workflows/weekly-email.yml:  node weekly-email.js <older copy folder or ""> <output folder> <owner> */

// Provinces to list first, for example ["NS","NB"]. This file is public. Leave it empty to treat all of Canada the same
const PROVINCES_FIRST = [];

const SITE = "https://nantusbaard-dotcom.github.io/buildAbridge/";
const DAYS_AHEAD = 14, MOST = 15;
const PROVINCE = {BC:"British Columbia",AB:"Alberta",SK:"Saskatchewan",MB:"Manitoba",ON:"Ontario",QC:"Quebec",NB:"New Brunswick",NS:"Nova Scotia",PE:"Prince Edward Island",NL:"Newfoundland and Labrador"};

const day = s => s.slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const nice = d => new Date(day(d) + "T12:00:00Z").toLocaleDateString("en-CA", {weekday:"short", month:"short", day:"numeric", timeZone:"UTC"});
// Keeps odd characters from turning into formatting, and @ from notifying a stranger
const safe = s => String(s).replace(/([\\\[\]*_`<>|#~])/g, "\\$1").replace(/@/g, "@\u200b");
const many = (n, one) => n + " " + one + (n === 1 ? "" : "s");

function buildEmail(today, now, old, names, owner) {
  const until = addDays(today, DAYS_AHEAD), soon = d => d && day(d) >= today && day(d) <= until;
  const mine = p => PROVINCES_FIRST.length && (p || []).some(x => PROVINCES_FIRST.includes(x)) ? 0 : 1;
  const order = (a, b) => mine(a.prov) - mine(b.prov) || (a.on < b.on ? -1 : a.on > b.on ? 1 : 0);
  const where = e => e.format === "virtual" ? "Online" : [e.city, e.prov.length > 3 ? "" : e.prov.map(p => PROVINCE[p]).join(", ")].filter(Boolean).join(", ");
  const eLink = e => `[${safe(e.org)}: ${safe(e.title)}](${SITE}#event=${e.id})`;
  const pLink = p => `[${safe(names[p.org] || p.org)}: ${safe(p.title)}](${SITE}#job=${p.id})`;
  const off = e => /^CANCELLED/.test(e.title);
  const events = now.events.filter(e => day(e.to || e.from) >= today), live = events.filter(e => !off(e));

  const closing = [
    ...live.filter(e => soon(e.deadline)).map(e => ({on: day(e.deadline), prov: e.prov, text: `${eLink(e)}, event on ${nice(e.from)}`})),
    ...now.programs.flatMap(p => (p.windows || []).filter(w => soon(w.closes)).map(w => ({on: day(w.closes), prov: p.prov, text: `${pLink(p)}, ${safe(w.what)}${p.school ? " (that school's students only)" : ""}`})))
  ].sort(order);
  const opening = now.programs.flatMap(p => (p.windows || []).filter(w => soon(w.opens)).map(w => ({on: day(w.opens), prov: p.prov, text: `${pLink(p)}, ${safe(w.what)}${p.school ? " (that school's students only)" : ""}`}))).sort(order);
  const coming = live.filter(e => soon(e.from)).map(e => ({on: day(e.from), prov: e.prov, text: `${eLink(e)}, ${safe(where(e))}`})).sort(order);

  let fresh = [], changed = [];
  if (old && old.events) {
    const was = Object.fromEntries(old.events.map(e => [e.id, e]));
    fresh.push(...live.filter(e => !was[e.id]).map(e => ({on: day(e.from), prov: e.prov, text: `${eLink(e)}, ${safe(where(e))}`})).sort(order));
    for (const e of events) { const o = was[e.id]; if (!o) continue;
      const what = off(e) && !off(o) ? ["cancelled or postponed"] : [e.from !== o.from && "new date or time", (e.city !== o.city || e.venue !== o.venue) && "new place", e.deadline !== o.deadline && (e.deadline ? "sign-up now closes " + nice(e.deadline) : "sign-up deadline removed")].filter(Boolean);
      if (what.length) changed.push({on: day(e.from), prov: e.prov, text: `${eLink(e)}: ${what.join(", ")}`}); }
    changed.sort(order);
  }
  let newProgs = [];
  if (old && old.programs) {
    const had = Object.fromEntries(old.programs.map(p => [p.id, p])), dates = p => JSON.stringify((p.windows || []).map(w => [w.opens, w.closes]));
    newProgs = now.programs.filter(p => !had[p.id]);
    for (const p of now.programs) if (had[p.id]) { const next = (p.windows || []).filter(w => day(w.closes || w.opens) >= today);
      if (next.length && dates(p) !== dates(had[p.id])) changed.push({on: "", prov: p.prov, text: `${pLink(p)}: application dates updated`}); }
  }

  const list = (title, items, dated) => items.length ? [`## ${title}`, ...items.slice(0, MOST).map(x => `- ${dated && x.on ? `**${nice(x.on)}:** ` : ""}${x.text}`), ...(items.length > MOST ? [`- and ${items.length - MOST} more on [buildAbridge](${SITE})`] : []), ""] : [];
  const parts = [
    ...list(`Closing in the next ${DAYS_AHEAD} days`, closing, true),
    ...list("Applications opening soon", opening, true),
    ...list("New events", fresh, true),
    ...list("New co-ops and internships", newProgs.map(p => ({text: pLink(p)})), false),
    ...list("Changed or cancelled", changed, false),
    ...list(`Events in the next ${DAYS_AHEAD} days`, coming, true)
  ];
  const added = fresh.length + newProgs.length;
  const title = "buildAbridge, " + nice(today) + ": " + ([closing.length && many(closing.length, "deadline") + " soon", added && added + " new", changed.length && changed.length + " changed"].filter(Boolean).join(", ") || (coming.length ? many(coming.length, "event") + " coming up" : "nothing new"));
  const body = [owner ? `Hi @${owner}, here is your weekly update.` : "Here is the weekly update.", "",
    ...(parts.length ? parts : ["Nothing new, and no deadlines or events in the next two weeks.", ""]),
    "---", `[Open buildAbridge](${SITE}) · Events checked ${now.checked}. Co-ops and internships checked ${now.progChecked}. Always confirm on the official page.`].join("\n");
  return {title, body};
}

if (typeof process !== "undefined" && process.argv) {
  const fs = require("fs"), path = require("path"), [oldDir, outDir, owner] = process.argv.slice(2);
  const read = (dir, file, want) => { const f = path.join(dir, file); return fs.existsSync(f) && fs.statSync(f).size ? new Function(fs.readFileSync(f, "utf8") + "\nreturn " + want + ";")() : null; };
  const get = dir => { const e = read(dir, "events.js", "{events: EVENTS, checked: CHECKED}"), p = read(dir, "programs.js", "{programs: PROGRAM_LIST, progChecked: PROGRAMS_CHECKED}"); return {...e, ...p}; };
  const names = {};
  for (const [file, k] of [["companies.js", "c:"], ["universities.js", "u:"]]) for (const l of fs.readFileSync(path.join(__dirname, file), "utf8").split("\n")) { const m = /^([a-z0-9-]+)\|([^|]+)\|/.exec(l); if (m) names[k + m[1]] = m[2]; }
  const now = get(__dirname);
  if (!now.events || !now.programs) throw new Error("The event or program list could not be read");
  const today = new Intl.DateTimeFormat("en-CA", {timeZone: "America/Halifax", year: "numeric", month: "2-digit", day: "2-digit"}).format(new Date());
  const mail = buildEmail(today, now, oldDir ? get(oldDir) : null, names, owner);
  fs.writeFileSync(path.join(outDir, "title.txt"), mail.title);
  fs.writeFileSync(path.join(outDir, "body.md"), mail.body);
  console.log(mail.title + "\n\n" + mail.body);
}

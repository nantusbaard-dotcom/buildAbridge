// Checks events.js for mistakes. Run from this folder with Windows' built-in script host:
//   cscript //nologo //E:JScript check-events.js events.js [older-copy.js]
// or with Node: node check-events.js events.js [older-copy.js]
// With an older copy, it also lists added events and fails if any were lost.
var NODE = typeof WScript === "undefined";
var ARGS = [];
if (NODE) ARGS = process.argv.slice(2);
else for (var a = 0; a < WScript.Arguments.length; a++) ARGS.push(WScript.Arguments(a));
function say(s) { if (NODE) console.log(s); else WScript.Echo(s); }
function read(p) {
  if (NODE) return require("fs").readFileSync(p, "utf8");
  var s = new ActiveXObject("ADODB.Stream");
  s.Type = 2; s.Charset = "utf-8"; s.Open(); s.LoadFromFile(p);
  var t = s.ReadText(); s.Close(); return t;
}
function parse(p) {
  return new Function(read(p).replace(/^const /gm, "var ") + "\nreturn {events: EVENTS, checked: CHECKED};")();
}
function set(list) { var o = {}; for (var i = 0; i < list.length; i++) o[list[i]] = 1; return o; }
var PROV = set(["BC","AB","SK","MB","ON","QC","NB","NS","PE","NL"]);
var TYPES = set(["Coffee chat","Info session","Networking night","Panel","Seminar / talk","Workshop","Career fair","Webinar","Case competition","Conference","Corporate tour","Alumni event","Mentorship","Pitch event"]);
var FIRMS = set(["big4","mid","smp","bank","invest","consult","corp","body","uni","club"]);
var OPENS = set(["everyone","students","participating","university","program","group","members","invited"]);
var ZONES = set(["America/Toronto","America/Vancouver","America/Edmonton","America/Winnipeg","America/Halifax"]);
var TEXT = ["id","org","title","venue","desc","from","to","url"];
var DAY = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, TIME = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d$/;
var problems = [], ids = {}, twins = {}, code = 0;
try {
  var data = parse(ARGS[0]), ev = data.events, i, j;
  for (i = 0; i < ev.length; i++) {
    var e = ev[i], bad = [];
    if (!e) { problems.push("entry " + i + ": empty (stray comma?)"); continue; }
    for (j = 0; j < TEXT.length; j++) if (typeof e[TEXT[j]] !== "string" || !e[TEXT[j]]) bad.push("missing " + TEXT[j]);
    if (typeof e.city !== "string") bad.push("missing city (use \"\" when virtual)");
    if (!/^[a-z0-9-]+$/.test(e.id)) bad.push("id must be lowercase letters, digits and dashes");
    if (ids["_" + e.id]) bad.push("duplicate id"); ids["_" + e.id] = 1;
    if (!e.prov || !e.prov.length) bad.push("no province"); else for (j = 0; j < e.prov.length; j++) if (!PROV[e.prov[j]]) bad.push("bad province " + e.prov[j]);
    if (!TYPES[e.type]) bad.push("bad type " + e.type);
    if (!FIRMS[e.orgType]) bad.push("bad orgType " + e.orgType);
    if (!ZONES[e.tz]) bad.push("bad tz " + e.tz);
    if (!/^(in_person|virtual|hybrid)$/.test(e.format)) bad.push("bad format " + e.format);
    if (!/^(register|details)$/.test(e.link)) bad.push("bad link " + e.link);
    if (!/^https:\/\/[^\s"<>]+$/.test(e.url)) bad.push("bad url");
    if (e.open && !OPENS[e.open]) bad.push("bad open " + e.open);
    if (e.open === "university" && !/\([^()]+\)$/.test(e.title)) bad.push("open is university, but the title has no university in brackets");
    if (e.cost && !/^(free|paid)$/.test(e.cost)) bad.push("bad cost " + e.cost);
    if (e.guests) for (j = 0; j < e.guests.length; j++) if (!/^[cuo]:[a-z0-9-]+$/.test(e.guests[j])) bad.push("bad guests " + e.guests[j]);
    var twin = "_" + [e.org, e.title, e.from].join("|").toLowerCase();
    if (twins[twin]) bad.push("same event as " + twins[twin]); twins[twin] = e.id;
    var re = e.allDay ? DAY : TIME;
    if (!re.test(e.from) || !re.test(e.to)) bad.push("bad from/to format");
    else if (e.allDay ? e.to < e.from : e.to <= e.from) bad.push("ends before it starts");
    if (e.deadline && !DAY.test(e.deadline) && !TIME.test(e.deadline)) bad.push("bad deadline format");
    else if (e.deadline && e.deadline.substr(0, 10) > e.to.substr(0, 10)) bad.push("deadline after event");
    if (bad.length) problems.push((e.id || "entry " + i) + ": " + bad.join("; "));
  }
  say(ev.length + " events, list dated " + data.checked);
  if (ARGS.length > 1) {
    var old = parse(ARGS[1]).events, had = {};
    for (i = 0; i < old.length; i++) { had["_" + old[i].id] = 1; if (!ids["_" + old[i].id]) problems.push("lost event " + old[i].id); }
    for (i = 0; i < ev.length; i++) if (ev[i] && !had["_" + ev[i].id]) say("added: " + ev[i].id);
  }
} catch (x) { problems.push("could not read the list: " + (x.message || x)); }
for (var k = 0; k < problems.length; k++) say("PROBLEM " + problems[k]);
if (problems.length) code = 1; else say("OK");
if (NODE) process.exit(code); else WScript.Quit(code);

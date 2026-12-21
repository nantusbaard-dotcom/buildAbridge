// Checks programs.js (co-op and internships) for mistakes. Run from this folder:
//   node check-programs.js programs.js [older-copy.js]
//   cscript //nologo //E:JScript check-programs.js programs.js [older-copy.js]
var NODE = typeof WScript === "undefined", ARGS = [];
if (NODE) ARGS = process.argv.slice(2);
else for (var a = 0; a < WScript.Arguments.length; a++) ARGS.push(WScript.Arguments(a));
function say(s) { if (NODE) console.log(s); else WScript.Echo(s); }
function read(p) {
  if (NODE) return require("fs").readFileSync(p, "utf8");
  var s = new ActiveXObject("ADODB.Stream");
  s.Type = 2; s.Charset = "utf-8"; s.Open(); s.LoadFromFile(p);
  var t = s.ReadText(); s.Close(); return t;
}
function parse(p) { return new Function(read(p).replace(/^const /gm, "var ") + "\nreturn {list: PROGRAM_LIST, checked: PROGRAMS_CHECKED};")(); }
function set(list) { var o = {}; for (var i = 0; i < list.length; i++) o[list[i]] = 1; return o; }
function keys(file, prefix, into) {
  var lines = read(file).split("\n");
  for (var i = 0; i < lines.length; i++) { var m = /^([a-z0-9-]+)\|/.exec(lines[i]); if (m) into[prefix + m[1]] = 1; }
}
var PROV = set(["BC","AB","SK","MB","ON","QC","NB","NS","PE","NL"]);
var FIELDS = set(["id","org","kind","school","title","prov","city","terms","length","windows","when","desc","url","link"]);
var DATE = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])(T([01]\d|2[0-3]):[0-5]\d)?$/;
var problems = [], ids = {}, twins = {}, orgs = {}, i, j, k;
try {
  keys("companies.js", "c:", orgs); keys("universities.js", "u:", orgs);
  var data = parse(ARGS[0]), list = data.list;
  for (i = 0; i < list.length; i++) {
    var p = list[i], bad = [];
    if (!p) { problems.push("entry " + i + ": empty (stray comma?)"); continue; }
    for (k in p) if (!FIELDS[k]) bad.push("unknown field " + k);
    if (!/^[a-z0-9-]+$/.test(p.id || "")) bad.push("bad id");
    if (ids["_" + p.id]) bad.push("duplicate id"); ids["_" + p.id] = 1;
    if (!orgs[p.org]) bad.push("no profile " + p.org);
    if (!/^(coop|intern|both)$/.test(p.kind)) bad.push("bad kind");
    if (p.school && !/^u:/.test(p.org)) bad.push("school is only for university entries");
    if (!p.title) bad.push("missing title");
    if (!p.desc) bad.push("missing desc");
    if (!/^https:\/\/[^\s"<>]+$/.test(p.url || "")) bad.push("bad url");
    if (!/^(jobs|details)$/.test(p.link)) bad.push("bad link");
    if (p.prov) for (j = 0; j < p.prov.length; j++) if (!PROV[p.prov[j]]) bad.push("bad province " + p.prov[j]);
    if (p.terms) for (j = 0; j < p.terms.length; j++) if (!/^[WSF]$/.test(p.terms[j])) bad.push("bad term " + p.terms[j]);
    if (p.windows) for (j = 0; j < p.windows.length; j++) {
      var w = p.windows[j];
      if (!w.opens && !w.closes) bad.push("window with no date");
      if (w.opens && !DATE.test(w.opens)) bad.push("bad opens date");
      if (w.closes && !DATE.test(w.closes)) bad.push("bad closes date");
      if (w.opens && w.closes && w.closes < w.opens) bad.push("closes before it opens");
      if (!w.what) bad.push("window needs what");
    }
    var twin = "_" + (p.org + "|" + p.title).toLowerCase();
    if (twins[twin]) bad.push("same as " + twins[twin]); twins[twin] = p.id;
    if (bad.length) problems.push((p.id || "entry " + i) + ": " + bad.join("; "));
  }
  say(list.length + " programs, list dated " + data.checked);
  if (ARGS.length > 1) {
    var old = parse(ARGS[1]).list, had = {};
    for (i = 0; i < old.length; i++) { had["_" + old[i].id] = 1; if (!ids["_" + old[i].id]) problems.push("lost program " + old[i].id); }
    for (i = 0; i < list.length; i++) if (list[i] && !had["_" + list[i].id]) say("added: " + list[i].id);
  }
} catch (x) { problems.push("could not read the list: " + (x.message || x)); }
for (i = 0; i < problems.length; i++) say("PROBLEM " + problems[i]);
if (!problems.length) say("OK");
if (NODE) process.exit(problems.length ? 1 : 0); else WScript.Quit(problems.length ? 1 : 0);

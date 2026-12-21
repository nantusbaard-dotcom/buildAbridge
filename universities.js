/* University and college directory. One line per school:
   id | name | other names (;) | city | province | website | business school or faculty | its page | career centre page | event calendar
   Leave a column empty when no official page has been confirmed. Never guess an address. */
const UNIVERSITY_ROWS = `
dal|Dalhousie University|Dal|Halifax|NS|https://www.dal.ca/|Rowe School of Business, Faculty of Management|https://www.dal.ca/faculty/management.html|https://www.dal.ca/faculty/management/student-experience.html|https://www.dal.ca/faculty/management/news-events/events.html
smu|Saint Mary's University|SMU|Halifax|NS|https://www.smu.ca/|Sobey School of Business|https://www.smu.ca/sobey/|https://www.smu.ca/cel/|
acadia|Acadia University||Wolfville|NS|https://www2.acadiau.ca/|F.C. Manning School of Business|https://business.acadiau.ca/||
msvu|Mount Saint Vincent University|MSVU|Halifax|NS|https://www.msvu.ca/|Department of Business and Tourism|||https://www.msvu.ca/events/
stfx|St. Francis Xavier University|StFX|Antigonish|NS|https://www.stfx.ca/|Gerald Schwartz School of Business|||
cbu|Cape Breton University|CBU|Sydney|NS|https://www.cbu.ca/|Shannon School of Business|https://www.cbu.ca/academics/shannon-school-of-business/||https://www.cbu.ca/events/
unb|University of New Brunswick|UNB|Fredericton and Saint John|NB|https://www.unb.ca/|Faculty of Management (Fredericton) and Faculty of Business (Saint John)|https://www.unb.ca/fredericton/management/|https://www.unb.ca/fredericton/studentservices/careers/|https://www.unb.ca/event-calendar/
stu|St. Thomas University|STU|Fredericton|NB|https://www.stu.ca/||||
mta|Mount Allison University||Sackville|NB|https://mta.ca/|Ron Joyce Centre for Business Studies|||
moncton|Université de Moncton||Moncton|NB|https://www.umoncton.ca/|Faculté d'administration|https://www.umoncton.ca/umcm-administration/||
upei|University of Prince Edward Island|UPEI|Charlottetown|PE|https://www.upei.ca/|McDougall Faculty of Business|https://www.upei.ca/business||https://calendar.upei.ca/
mun|Memorial University of Newfoundland|Memorial University;MUN|St. John's|NL|https://www.mun.ca/|Faculty of Business Administration|https://www.mun.ca/business/|https://www.mun.ca/student/career/|
mcgill|McGill University|McGill|Montréal|QC|https://www.mcgill.ca/|Desautels Faculty of Management|https://www.mcgill.ca/desautels/|https://www.mcgill.ca/caps/|https://www.mcgill.ca/desautels/events/calendar/upcoming
concordia|Concordia University|Concordia|Montréal|QC|https://www.concordia.ca/|John Molson School of Business|https://www.concordia.ca/jmsb.html||https://www.concordia.ca/events.html
udem|Université de Montréal|UdeM|Montréal|QC|https://www.umontreal.ca/||||https://calendrier.umontreal.ca/
hec|HEC Montréal|HEC|Montréal|QC|https://www.hec.ca/en/|HEC Montréal is itself a business school|https://www.hec.ca/en/|https://www.hec.ca/en/career-management-services|https://www.hec.ca/en/events
laval|Université Laval|ULaval|Québec City|QC|https://www.ulaval.ca/en|Faculté des sciences de l'administration (FSA ULaval)|https://www.fsa.ulaval.ca/|https://www.sdp.ulaval.ca/emplois-stages/|https://www.fsa.ulaval.ca/evenements/
sherbrooke|Université de Sherbrooke|UdeS|Sherbrooke|QC|https://www.usherbrooke.ca/|École de gestion|https://www.usherbrooke.ca/ecole-gestion/||
uqam|Université du Québec à Montréal|UQAM|Montréal|QC|https://uqam.ca/|École des sciences de la gestion (ESG UQAM)|https://esg.uqam.ca/||https://evenements.uqam.ca/
bishops|Bishop's University|Bishop's|Sherbrooke|QC|https://www.ubishops.ca/|Williams School of Business|https://www.ubishops.ca/academic-programs/williams-school-of-business/||
waterloo|University of Waterloo|Waterloo;UW|Waterloo|ON|https://uwaterloo.ca/|School of Accounting and Finance|https://uwaterloo.ca/school-of-accounting-and-finance/|https://uwaterloo.ca/career-development/|https://uwaterloo.ca/school-of-accounting-and-finance/events
toronto|University of Toronto|U of T;UofT|Toronto|ON|https://www.utoronto.ca/|Rotman Commerce|https://rotmancommerce.utoronto.ca/|https://studentlife.utoronto.ca/department/career-exploration-education/|
queens|Queen's University|Queen's|Kingston|ON|https://www.queensu.ca/|Smith School of Business|https://smith.queensu.ca/|https://careers.queensu.ca/|https://www.queensu.ca/eventscalendar/
western|Western University|Western;UWO|London|ON|https://www.uwo.ca/|Ivey Business School; DAN Department of Management|https://www.ivey.uwo.ca/|https://connect.uwo.ca/events/EventList.htm|https://www.uwo.ca/events/index.html
laurier|Wilfrid Laurier University|Laurier;WLU|Waterloo|ON|https://www.wlu.ca/|Lazaridis School of Business and Economics|https://www.wlu.ca/academics/faculties/lazaridis-school-of-business-and-economics/index.html||
guelph|University of Guelph|Guelph|Guelph|ON|https://www.uoguelph.ca/|Gordon S. Lang School of Business and Economics|https://www.uoguelph.ca/lang/|https://www.uoguelph.ca/lang/business-career-development-centre|https://www.uoguelph.ca/lang/events
mcmaster|McMaster University|McMaster|Hamilton|ON|https://www.mcmaster.ca/|DeGroote School of Business|https://degroote.mcmaster.ca/|https://studentsuccess.mcmaster.ca/|https://degroote.mcmaster.ca/events/
york|York University|York|Toronto|ON|https://www.yorku.ca/|Schulich School of Business; School of Administrative Studies|https://schulich.yorku.ca/|https://www.yorku.ca/career-ready/|https://events.yorku.ca/
tmu|Toronto Metropolitan University|TMU;Ryerson|Toronto|ON|https://www.torontomu.ca/|Ted Rogers School of Management|https://www.torontomu.ca/tedrogersschool/|https://www.torontomu.ca/trsm-careers/|https://www.torontomu.ca/calendar/
ottawa|University of Ottawa|uOttawa|Ottawa|ON|https://www.uottawa.ca/en|Telfer School of Management|https://telfer.uottawa.ca/en/|https://telfer.uottawa.ca/en/career-centre/|https://telfer.uottawa.ca/en/events/
carleton|Carleton University|Carleton|Ottawa|ON|https://carleton.ca/|Sprott School of Business|https://sprott.carleton.ca/|https://carleton.ca/career/|https://sprott.carleton.ca/events/
brock|Brock University|Brock|St. Catharines|ON|https://brocku.ca/|Goodman School of Business|https://brocku.ca/goodman/|https://brocku.ca/ccee/|https://experiencebu.brocku.ca/events
windsor|University of Windsor|UWindsor|Windsor|ON|https://www.uwindsor.ca/|Odette School of Business|https://www.uwindsor.ca/odette/|https://www.uwindsor.ca/career-development-experiential/|
ontariotech|Ontario Tech University||Oshawa|ON|https://ontariotechu.ca/|Faculty of Business and Information Technology|https://businessandit.ontariotechu.ca/||https://events.ontariotechu.ca/
trent|Trent University|Trent|Peterborough|ON|https://www.trentu.ca/|School of Business|https://www.trentu.ca/business/|https://www.trentu.ca/careers/|https://www.trentu.ca/events/
unfc|University of Niagara Falls Canada|UNF|Niagara Falls|ON|https://unfc.ca/||||
lakehead|Lakehead University|Lakehead|Thunder Bay|ON|https://www.lakeheadu.ca/|Faculty of Business Administration|https://www.lakeheadu.ca/programs/departments/business||
laurentian-u|Laurentian University||Sudbury|ON|https://laurentian.ca/||||
nipissing|Nipissing University||North Bay|ON|https://www.nipissingu.ca/||||
seneca|Seneca Polytechnic|Seneca|Toronto|ON|https://www.senecapolytechnic.ca/||||
humber|Humber Polytechnic|Humber|Toronto|ON|https://humber.ca/||||
sheridan|Sheridan College|Sheridan|Oakville|ON|https://www.sheridancollege.ca/|Pilon School of Business|||
manitoba|University of Manitoba|U of M|Winnipeg|MB|https://umanitoba.ca/|Asper School of Business|https://umanitoba.ca/asper/|https://umanitoba.ca/career-services/|https://eventscalendar.umanitoba.ca/
winnipeg|University of Winnipeg||Winnipeg|MB|https://www.uwinnipeg.ca/|Faculty of Business and Economics||https://www.uwinnipeg.ca/career-services/|
brandon|Brandon University||Brandon|MB|https://www.brandonu.ca/||||https://events.brandonu.ca/
saskatchewan|University of Saskatchewan|USask|Saskatoon|SK|https://www.usask.ca/|Edwards School of Business|https://www.edwards.usask.ca/||
regina|University of Regina||Regina|SK|https://www.uregina.ca/|Hill and Levene Schools of Business|https://www.uregina.ca/business/||
alberta|University of Alberta|U of A|Edmonton|AB|https://www.ualberta.ca/en/index.html|Alberta School of Business|https://www.ualberta.ca/en/business/index.html|https://www.ualberta.ca/en/business/careers/index.html|https://www.ualberta.ca/en/business/events/index.html
calgary|University of Calgary|UCalgary|Calgary|AB|https://www.ucalgary.ca/|Haskayne School of Business|https://haskayne.ucalgary.ca/|https://ucalgary.ca/career-personal-development|https://events.ucalgary.ca/
mru|Mount Royal University|MRU|Calgary|AB|https://www.mtroyal.ca/|Faculty of Business and Communication Studies|||
macewan|MacEwan University|MacEwan|Edmonton|AB|https://www.macewan.ca/|School of Business|||https://www.macewan.ca/campus-life/events/index.html
lethbridge|University of Lethbridge|ULeth|Lethbridge|AB|https://www.ulethbridge.ca/|Dhillon School of Business|https://www.ulethbridge.ca/dhillon||https://www.ulethbridge.ca/events
athabasca|Athabasca University||Athabasca|AB|https://www.athabascau.ca/|Faculty of Business|https://www.athabascau.ca/business/index.html||
nait|NAIT||Edmonton|AB|https://www.nait.ca/|JR Shaw School of Business|||
sait|SAIT||Calgary|AB|https://www.sait.ca/|School of Business|||
ubc|University of British Columbia|UBC|Vancouver and Kelowna|BC|https://www.ubc.ca/|UBC Sauder School of Business|https://www.sauder.ubc.ca/|https://students.ubc.ca/career|https://events.ubc.ca/
sfu|Simon Fraser University|SFU|Burnaby|BC|https://www.sfu.ca/|Beedie School of Business|https://www.sfu.ca/beedie.html|https://www.sfu.ca/beedie/student-experience/career-management-centre.html|https://www.sfu.ca/beedie/news/events.html
uvic|University of Victoria|UVic|Victoria|BC|https://www.uvic.ca/|Peter B. Gustavson School of Business|https://www.uvic.ca/gustavson/|https://www.uvic.ca/career-services/|https://events.uvic.ca/
unbc|University of Northern British Columbia|UNBC|Prince George|BC|https://www.unbc.ca/|School of Business|||
tru|Thompson Rivers University|TRU|Kamloops|BC|https://www.tru.ca/|Bob Gaglardi School of Business and Economics|https://www.tru.ca/business.html||
viu|Vancouver Island University|VIU|Nanaimo|BC|https://www.viu.ca/|Faculty of Management|https://management.viu.ca/||https://events.viu.ca/
capilano|Capilano University|CapU|North Vancouver|BC|https://www.capilanou.ca/||||
kpu|Kwantlen Polytechnic University|KPU|Surrey|BC|https://www.kpu.ca/|Melville School of Business|https://www.kpu.ca/business||
ufv|University of the Fraser Valley|UFV|Abbotsford|BC|https://www.ufv.ca/|School of Business|https://www.ufv.ca/business/||
ecu|Emily Carr University|Emily Carr University of Art + Design|Vancouver|BC|https://www.ecuad.ca/||||
bcit|British Columbia Institute of Technology|BCIT|Burnaby|BC|https://www.bcit.ca/|School of Business + Media|https://www.bcit.ca/business-media/||
langara|Langara College|Langara|Vancouver|BC|https://langara.ca/|School of Management|||
`;

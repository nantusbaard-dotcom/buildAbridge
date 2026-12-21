/* Company directory. One line per company:
   id | name | other names (;) | sectors (+) | head office or main Canadian office | province | website | careers or student page
   Sectors: accounting bank ib vc pe am consulting corporate
   Leave the last column empty when no official page has been confirmed. Never guess an address. */
const COMPANY_ROWS = `
deloitte|Deloitte|Monitor Deloitte;Deloitte Canada|accounting+consulting|Toronto|ON|https://www.deloitte.com/ca/en.html|https://www.deloitte.com/ca/en/careers/explore-your-fit/students/campus-programs-and-events.html
pwc|PwC|PwC Canada;PwC Advisory;PricewaterhouseCoopers|accounting+consulting|Toronto|ON|https://www.pwc.com/ca/en.html|https://jobs-ca.pwc.com/ca/en/events
kpmg|KPMG|KPMG Advisory;KPMG Canada|accounting+consulting|Toronto|ON|https://kpmg.com/ca/en/home.html|https://kpmg.com/ca/en/careers/students.html
ey|EY|Ernst & Young;EY Canada|accounting+consulting|Toronto|ON|https://www.ey.com/en_ca|https://www.ey.com/en_ca/careers
bdo|BDO Canada|BDO|accounting|Toronto|ON|https://www.bdo.ca/|https://www.bdo.ca/careers/students/campus-calendar
doane-gt|Doane Grant Thornton|Grant Thornton|accounting|Toronto|ON|https://www.doanegrantthornton.ca/|https://www.doanegrantthornton.ca/careers/
mnp|MNP||accounting|Calgary|AB|https://www.mnp.ca/en|https://www.mnp.ca/en/careers
rsm|RSM Canada|RSM|accounting|Toronto|ON|https://rsmcanada.com/|https://rsmcanada.com/careers.html
crowe-mackay|Crowe MacKay||accounting|Vancouver|BC|https://www.crowe.com/ca/crowemackay|https://www.crowe.com/ca/crowemackay/careers
crowe-bgk|Crowe BGK||accounting|Montréal|QC|https://www.crowe.com/ca/crowebgk|
baker-tilly|Baker Tilly Canada|Baker Tilly|accounting|Toronto|ON|https://www.bakertilly.ca/|https://www.bakertilly.ca/careers
rcgt|Raymond Chabot Grant Thornton|RCGT|accounting|Montréal|QC|https://www.rcgt.com/en/|https://www.rcgt.com/en/careers/
smythe|Smythe LLP|Smythe|accounting|Vancouver|BC|https://smythecpa.com/|https://smythecpa.com/careers/
davidson|Davidson & Company||accounting|Vancouver|BC|https://www.davidson-co.com/|https://www.davidson-co.com/careers/
welch|Welch LLP|Welch|accounting|Ottawa|ON|https://welchllp.com/|https://welchllp.com/careers/
krp|Kingston Ross Pasnak|KRP|accounting|Edmonton|AB|https://www.krpgroup.com/|https://www.krpgroup.com/working-with-krp/students
segal|Segal GCSE|Segal|accounting|Toronto|ON|https://segalgcse.com/|https://segalgcse.com/about/careers/
ggfl|GGFL||accounting|Ottawa|ON|https://www.ggfl.ca/|https://www.ggfl.ca/careers/
mowbrey-gil|Mowbrey Gil||accounting|Edmonton|AB|https://www.mowbreygil.com/|
dntw|DNTW||accounting|Markham|ON|https://www.dntw.com/|https://dntw.com/our-team/careers/
dmcl|DMCL|Dale Matheson Carr-Hilton LaBonte|accounting|Vancouver|BC|https://www.dmcl.ca/|https://www.dmcl.ca/careers/
djb|Durward Jones Barkwell|DJB|accounting|St. Catharines|ON|https://www.djb.com/|https://www.djb.com/careers/
manning-elliott|Manning Elliott||accounting|Vancouver|BC|https://www.manningelliott.com/|https://www.manningelliott.com/careers/
fuller-landau|Fuller Landau||accounting|Toronto and Montréal|ON,QC|https://fullerllp.com/|https://fullerllp.com/careers/
richter|Richter||accounting+consulting|Montréal|QC|https://www.richter.ca/|https://www.richter.ca/careers/
zeifmans|Zeifmans||accounting|Toronto|ON|https://zeifmans.ca/|https://www.zeifmans.ca/career/
virtus|Virtus Group||accounting|Saskatoon|SK|https://www.virtusgroup.ca/|https://careers.virtusgroup.ca/
noseworthy|Noseworthy Chapman||accounting|St. John's|NL|https://noseworthychapman.ca/|https://noseworthychapman.ca/?page_id=134
teed-saunders|Teed Saunders Doyle||accounting|Saint John|NB|https://teedsaundersdoyle.com/|https://teedsaundersdoyle.com/careers/
kpp|Kenway Mack Slusarchuk Stewart|KMSS|accounting|Calgary|AB|https://www.kmss.ca/|https://www.kmss.ca/careers/
rbc|RBC|Royal Bank of Canada|bank|Toronto|ON|https://www.rbc.com/|https://jobs.rbc.com/ca/en
td|TD|TD Bank;TD Bank Group|bank|Toronto|ON|https://www.td.com/ca/en/personal-banking|https://careers.td.com/
bmo|BMO|Bank of Montreal|bank|Toronto|ON|https://www.bmo.com/|https://jobs.bmo.com/ca/en/student-events
scotiabank|Scotiabank|Bank of Nova Scotia|bank|Toronto|ON|https://www.scotiabank.com/ca/en/personal.html|https://www.scotiabank.com/careers/en/careers.html
cibc|CIBC||bank|Toronto|ON|https://www.cibc.com/en/personal-banking.html|https://www.cibc.com/en/about-cibc/careers.html
nbc|National Bank of Canada|National Bank|bank|Montréal|QC|https://www.nbc.ca/|https://emplois.bnc.ca/en_CA/careers/studentsandintership
desjardins|Desjardins|Desjardins Capital Markets|bank+ib|Lévis|QC|https://www.desjardins.com/en.html|https://www.desjardins.com/en/careers.html
atb|ATB Financial|ATB|bank|Edmonton|AB|https://www.atb.com/|https://www.atb.com/company/careers/
laurentian|Laurentian Bank||bank|Montréal|QC|https://www.laurentianbank.ca/en|https://www.laurentianbank.ca/en/about-us/careers
cwb|Canadian Western Bank|CWB|bank|Edmonton|AB|https://www.cwbank.com/|
vancity|Vancity||bank|Vancouver|BC|https://www.vancity.com/|
jpmorgan|JPMorgan Chase|J.P. Morgan|bank+ib|Toronto|ON|https://www.jpmorganchase.com/|https://www.jpmorganchase.com/careers/explore-opportunities/students-and-graduates
goldman|Goldman Sachs||bank+ib|Toronto|ON|https://www.goldmansachs.com/|https://www.goldmansachs.com/careers/students
morgan-stanley|Morgan Stanley||bank+ib|Toronto|ON|https://www.morganstanley.com/|https://www.morganstanley.com/people-opportunities/students-graduates
bofa|Bank of America|BofA|bank+ib|Toronto|ON|https://www.bankofamerica.com/|https://careers.bankofamerica.com/en-us/students/campus-experience
citi|Citi|Citigroup|bank+ib|Toronto|ON|https://www.citigroup.com/|https://jobs.citi.com/
hsbc|HSBC||bank|Toronto|ON|https://www.hsbc.com/|https://www.hsbc.com/careers/students-and-graduates
bnp|BNP Paribas||bank+ib|Montréal|QC|https://www.bnpparibas.ca/en/|https://www.bnpparibas.ca/en/students-and-young-graduates/
deutsche|Deutsche Bank||bank+ib|Toronto|ON|https://www.db.com/|https://careers.db.com/students-graduates/
ubs|UBS||bank+ib|Toronto|ON|https://www.ubs.com/ca/en.html|https://www.ubs.com/global/en/careers/early-careers.html
barclays|Barclays||bank+ib|Toronto|ON|https://home.barclays/|https://search.jobs.barclays/grads-interns
rbccm|RBC Capital Markets||ib|Toronto|ON|https://www.rbccm.com/en/|https://www.rbccm.com/en/careers.page
td-securities|TD Securities||ib|Toronto|ON|https://www.tdsecurities.com/ca/en|https://www.tdsecurities.com/ca/en/careers
bmocm|BMO Capital Markets||ib|Toronto|ON|https://capitalmarkets.bmo.com/en/|https://jobs.bmo.com/ca/en/student-events
scotia-gbm|Scotiabank Global Banking and Markets||ib|Toronto|ON|https://www.gbm.scotiabank.com/en.html|https://www.scotiabank.com/careers/en/careers.html
cibccm|CIBC Capital Markets||ib|Toronto|ON|https://cibccm.com/en/|https://www.cibc.com/en/about-cibc/careers.html
nbf|National Bank Capital Markets|National Bank Financial|ib|Montréal|QC|https://www.nbc.ca/en/capitalmarkets.html|https://www.nbc.ca/en/capitalmarkets/campus-recruiting.html
canaccord|Canaccord Genuity||ib|Vancouver|BC|https://www.canaccordgenuity.com/|https://www.canaccordgenuity.com/careers/
stifel|Stifel Canada|Stifel|ib|Toronto|ON|https://www.stifel.com/|https://www.stifel.com/careers
raymond-james|Raymond James|Raymond James Ltd.|ib|Vancouver|BC|https://www.raymondjames.ca/|https://www.raymondjames.ca/careers
jefferies|Jefferies||ib|Toronto|ON|https://www.jefferies.com/|https://www.jefferies.com/careers/students-and-graduates/
evercore|Evercore||ib|Toronto|ON|https://www.evercore.com/|https://www.evercore.com/careers/students-graduates/
lazard|Lazard||ib|Toronto|ON|https://www.lazard.com/|https://www.lazard.com/careers/
moelis|Moelis & Company|Moelis|ib||ON|https://www.moelis.com/|https://www.moelis.com/careers/
houlihan|Houlihan Lokey||ib||ON|https://hl.com/|https://hl.com/careers/
omers-ventures|OMERS Ventures||vc|Toronto|ON|https://www.omersventures.com/|
georgian|Georgian|Georgian Partners|vc|Toronto|ON|https://georgian.io/|https://georgian.io/careers/
inovia|Inovia Capital|iNovia|vc|Montréal|QC|https://www.inovia.vc/|
real-ventures|Real Ventures||vc|Montréal|QC|https://realventures.com/|
version-one|Version One Ventures||vc|Vancouver|BC|https://versionone.vc/|
bdc|BDC Capital|BDC;Business Development Bank of Canada|vc+bank|Montréal|QC|https://www.bdc.ca/en/bdc-capital|https://www.bdc.ca/en/careers
mars-iaf|MaRS Investment Accelerator Fund|MaRS IAF;IAF|vc|Toronto|ON|https://marsiaf.com/|
panache|Panache Ventures||vc|Montréal|QC|https://www.panache.vc/|https://luma.com/panacheventures
golden|Golden Ventures||vc|Toronto|ON|https://www.golden.ventures/|https://www.golden.ventures/events
whitecap|Whitecap Venture Partners||vc|Toronto|ON|https://www.whitecapvp.com/|
relay|Relay Ventures||vc|Toronto|ON|https://relay.vc/|
radical|Radical Ventures||vc|Toronto|ON|https://radical.vc/|https://radical.getro.com/jobs
graphite|Graphite Ventures||vc|Toronto|ON|https://graphitevc.com/|
brightspark|Brightspark Ventures||vc|Montréal|QC|https://www.brightspark.com/|https://careers.brightspark.com/
standup|StandUp Ventures||vc|Toronto|ON|https://standupvc.com/|
portage|Portage|Portag3|vc|Toronto|ON|https://portageinvest.com/|
celtic-house|Celtic House||vc|Ottawa|ON|https://www.celtic.vc/|
garage|Garage Capital||vc|Waterloo|ON|https://garage.vc/|
sandpiper|Sandpiper Ventures||vc|Halifax|NS|https://sandpiper.vc/|
district|District Ventures|District Ventures Capital|vc|Calgary|AB|https://districtventurescapital.com/|
mcrock|McRock Capital||vc|Toronto|ON|https://www.mcrockcapital.com/|
onex|Onex||pe|Toronto|ON|https://www.onex.com/|https://www.onex.com/careers
brookfield|Brookfield|Brookfield Asset Management|pe+am|Toronto|ON|https://www.brookfield.com/|https://www.brookfield.com/careers
cppib|CPP Investments|CPPIB|pe+am|Toronto|ON|https://www.cppinvestments.com/|https://www.cppinvestments.com/careers/students/
psp|PSP Investments||pe+am|Montréal|QC|https://www.investpsp.com/en/|https://www.investpsp.com/en/work/careers/
otpp|Ontario Teachers' Pension Plan|OTPP|pe+am|Toronto|ON|https://www.otpp.com/en-ca/|https://www.otpp.com/en-ca/careers/
cdpq|CDPQ|La Caisse|pe+am|Montréal|QC|https://www.lacaisse.com/en|https://www.lacaisse.com/en/careers
aimco|AIMCo|Alberta Investment Management Corporation|pe+am|Edmonton|AB|https://www.aimco.ca/|https://www.aimco.ca/careers
fiera|Fiera Capital||am|Montréal|QC|https://www.fieracapital.com/en|https://careers.fieracapital.com/
northleaf|Northleaf Capital Partners||pe|Toronto|ON|https://www.northleafcapital.com/|https://www.northleafcapital.com/careers
torquest|TorQuest Partners||pe|Toronto|ON|https://torquest.com/|
novacap|Novacap||pe|Montréal|QC|https://novacapcorp.com/|https://novacapcorp.com/careers
clairvest|Clairvest||pe|Toronto|ON|https://www.clairvest.com/|https://www.clairvest.com/careers/
searchlight|Searchlight Capital Partners||pe|Toronto|ON|https://www.searchlightcap.com/|https://searchlightcap.com/careers/
birch-hill|Birch Hill Equity Partners||pe|Toronto|ON|https://www.birchhillequity.com/|https://www.birchhillequity.com/grow-your-career/
sagard|Sagard||pe+vc|Montréal and Toronto|QC,ON|https://www.sagard.com/|https://www.sagard.com/careers/
kensington|Kensington Capital Partners||pe+vc|Toronto|ON|https://kcpl.ca/|
fidelity|Fidelity Canada|Fidelity Investments Canada|am|Toronto|ON|https://www.fidelity.ca/|https://careers.fidelity.ca/
vanguard|Vanguard Canada|Vanguard|am|Toronto|ON|https://www.vanguard.ca/|https://www.vanguard.ca/en/careers
blackrock|BlackRock||am|Toronto|ON|https://www.blackrock.com/ca|https://careers.blackrock.com/early-careers/
mackenzie|Mackenzie Investments||am|Toronto|ON|https://www.mackenzieinvestments.com/|https://www.mackenzieinvestments.com/en/careers
ci|CI Financial||am|Toronto|ON|https://www.cifinancial.com/|https://www.cifinancial.com/ci-financial/ca/en/about-us/careers.html
agf|AGF Investments|AGF|am|Toronto|ON|https://www.agf.com/|https://www.agf.com/corporate/careers/index.jsp
franklin|Franklin Templeton||am|Toronto|ON|https://www.franklintempleton.ca/|https://careers.franklintempleton.com/us/en
manulife-im|Manulife Investment Management|Manulife|am|Toronto|ON|https://www.manulifeim.com/|https://careers.manulife.com/global/en/students
bmogam|BMO Global Asset Management||am|Toronto|ON|https://www.bmogam.com/ca-en/|
rbcgam|RBC Global Asset Management||am|Toronto|ON|https://www.rbcgam.com/en/ca/|
tdam|TD Asset Management||am|Toronto|ON|https://www.td.com/ca/en/asset-management|
cibcam|CIBC Asset Management||am|Toronto|ON|https://www.cibc.com/en/gam.html|
canada-life|Canada Life||am+corporate|Winnipeg|MB|https://www.canadalife.com/|
sun-life|Sun Life||am+corporate|Toronto|ON|https://www.sunlife.ca/en/|
addenda|Addenda Capital||am|Montréal|QC|https://addendacapital.com/en-ca|https://addendacapital.com/en/careers
burgundy|Burgundy Asset Management||am|Toronto|ON|https://www.burgundyasset.com/|https://www.burgundyasset.com/careers/
mawer|Mawer Investment Management|Mawer|am|Calgary|AB|https://www.mawer.com/|https://www.mawer.com/careers
ig|IG Wealth Management|Investors Group|am|Winnipeg|MB|https://www.ig.ca/en|https://www.ig.ca/en/careers
bci|BCI|British Columbia Investment Management Corporation|am+pe|Victoria|BC|https://www.bci.ca/|https://www.bci.ca/careers/
accenture|Accenture||consulting|Toronto|ON|https://www.accenture.com/ca-en|https://www.accenture.com/ca-en/careers
mckinsey|McKinsey & Company|McKinsey|consulting|Toronto|ON|https://www.mckinsey.com/ca/overview|https://www.mckinsey.com/careers/students
bcg|Boston Consulting Group|BCG|consulting|Toronto|ON|https://www.bcg.com/|https://careers.bcg.com/
bain|Bain & Company|Bain|consulting|Toronto|ON|https://www.bain.com/|https://www.bain.com/careers/work-with-us/students/
kearney|Kearney||consulting|Toronto|ON|https://www.kearney.com/|https://www.kearney.com/careers
oliver-wyman|Oliver Wyman||consulting|Toronto|ON|https://www.oliverwyman.com/|https://www.oliverwyman.com/careers.html
strategyand|Strategy&||consulting|Toronto|ON|https://www.strategyand.pwc.com/|https://www.strategyand.pwc.com/gx/en/join-us.html
ey-parthenon|EY-Parthenon||consulting|Toronto|ON|https://www.ey.com/en_ca/services/strategy|
alvarez|Alvarez & Marsal||consulting|Toronto|ON|https://www.alvarezandmarsal.com/|https://www.alvarezandmarsal.com/careers
kroll|Kroll||consulting|Toronto|ON|https://www.kroll.com/|https://careers.kroll.com/en
fti|FTI Consulting||consulting|Toronto|ON|https://www.fticonsulting.com/|https://www.fticonsulting.com/careers
ibm|IBM Consulting|IBM|consulting+corporate|Markham|ON|https://www.ibm.com/consulting|https://www.ibm.com/careers
cgi|CGI||consulting+corporate|Montréal|QC|https://www.cgi.com/canada/en-ca|https://www.cgi.com/canada/en-ca/startmycareer
capgemini|Capgemini||consulting|Toronto|ON|https://www.capgemini.com/ca-en/|https://www.capgemini.com/ca-en/careers/
shopify|Shopify||corporate|Ottawa|ON|https://www.shopify.com/ca|https://www.shopify.com/careers
amazon|Amazon Canada|Amazon|corporate|Vancouver and Toronto|BC,ON|https://www.aboutamazon.ca/|https://atoz.amazon/en-us/jobs/career-programs/university/internships
microsoft|Microsoft Canada|Microsoft|corporate|Toronto|ON|https://www.microsoft.com/en-ca|https://careers.microsoft.com/v2/global/en/students
google|Google Canada|Google|corporate|Toronto|ON|https://about.google/|https://www.google.com/about/careers/applications/students/
salesforce|Salesforce||corporate|Toronto|ON|https://www.salesforce.com/ca/|https://www.salesforce.com/company/careers/university-recruiting/
bell|Bell|BCE|corporate|Montréal|QC|https://www.bce.ca/|https://jobs.bell.ca/
rogers|Rogers||corporate|Toronto|ON|https://about.rogers.com/|https://jobs.rogers.com/content/Students/
telus|TELUS||corporate|Vancouver|BC|https://www.telus.com/en/about|https://careers.telus.com/
fairfax|Fairfax Financial||corporate|Toronto|ON|https://www.fairfax.ca/|
loblaw|Loblaw||corporate|Brampton|ON|https://www.loblaw.ca/|https://careers.loblaw.ca/
canadian-tire|Canadian Tire||corporate|Toronto|ON|https://corp.canadiantire.ca/|https://corp.canadiantire.ca/English/careers/default.aspx
suncor|Suncor||corporate|Calgary|AB|https://www.suncor.com/en-ca|https://www.suncor.com/en-ca/careers
nutrien|Nutrien||corporate|Saskatoon|SK|https://www.nutrien.com/|https://www.nutrien.com/careers
irving|Irving Oil||corporate|Saint John|NB|https://www.irvingoil.com/en-CA|https://www.irvingoil.com/en-CA/careers/students-new-grads
emera|Emera||corporate|Halifax|NS|https://www.emera.com/|https://www.emera.com/careers
intact|Intact Financial|Intact|corporate|Toronto|ON|https://www.intactfc.com/|https://careers.intactfc.com/ca/en/students
`;

/* Professional associations and student clubs. One line per organization:
   id | name | other names (;) | kind | field | city | province(s, comma separated, or ALL) | university id (from universities.js) | website | event page
   kind: body (professional body), assoc (industry association), hub (accelerator or business group), club (student club)
   Leave a column empty when no official page has been confirmed. Never guess an address. */
const ORGANIZATION_ROWS = `
cpa-canada|CPA Canada||body|Accounting|Toronto|ALL||https://www.cpacanada.ca/|
cpa-bc|CPA British Columbia|CPABC|body|Accounting|Vancouver|BC||https://www.bccpa.ca/|https://www.bccpa.ca/become-a-cpa/events/
cpa-ab|CPA Alberta||body|Accounting|Edmonton|AB||https://www.cpaalberta.ca/|https://www.cpaalberta.ca/Become-a-CPA/Events
cpa-sk|CPA Saskatchewan||body|Accounting|Regina|SK||https://www.cpask.ca/|
cpa-mb|CPA Manitoba||body|Accounting|Winnipeg|MB||https://www.cpamb.ca/|
cpa-on|CPA Ontario||body|Accounting|Toronto|ON||https://www.cpaontario.ca/|https://www.cpaontario.ca/become-a-cpa/post-secondary-student
cpa-qc|CPA Quebec|Ordre des CPA du Québec|body|Accounting|Montréal|QC||https://cpaquebec.ca/|
cpa-atl|CPA Atlantic School|CPA Atlantic|body|Accounting|Halifax|NB,NS,PE,NL||https://cpaatlantic.ca/|https://cpaatlantic.ca/information-sessions/
cpa-ns|CPA Nova Scotia||body|Accounting|Halifax|NS||https://www.cpans.ca/|
cpa-nb|CPA New Brunswick||body|Accounting|Saint John|NB||https://www.cpanewbrunswick.ca/|
cpa-pe|CPA PEI|CPA Prince Edward Island|body|Accounting|Charlottetown|PE||https://www.cpapei.ca/|
cpa-nl|CPA Newfoundland and Labrador||body|Accounting|St. John's|NL||https://www.cpanl.ca/|
cfa-institute|CFA Institute||body|Investing||ALL||https://www.cfainstitute.org/|
cfa-canada|CFA Societies Canada||body|Investing|Toronto|ALL||https://cfacanada.org/|https://cfacanada.org/events/
cfa-toronto|CFA Society Toronto||body|Investing|Toronto|ON||https://cfatoronto.ca/|https://cfatoronto.ca/programming/upcoming-events/
cfa-van|CFA Society Vancouver||body|Investing|Vancouver|BC||https://www.cfasociety.org/vancouver/home|https://www.cfasociety.org/vancouver/upcoming-events
cfa-cgy|CFA Society Calgary||body|Investing|Calgary|AB||https://www.cfasociety.org/calgary/home|https://www.cfasociety.org/calgary/events/calendar
cfa-mtl|CFA Montréal|CFA Society Montréal|body|Investing|Montréal|QC||https://cfamontreal.org/en/|https://cfamontreal.org/en/events/
cfa-atl|CFA Society Atlantic Canada||body|Investing|Halifax|NB,NS,PE,NL||https://www.cfasociety.org/atlanticcanada/home|https://www.cfasociety.org/atlanticcanada/society-events/upcoming-events
cfa-wpg|CFA Society Winnipeg||body|Investing|Winnipeg|MB||https://www.cfasociety.org/winnipeg/home|https://cfasociety.org/winnipeg/society-events/upcoming-events
fei|Financial Executives International Canada|FEI Canada|assoc|Corporate finance|Toronto|ALL||https://www.feicanada.org/|
acg-tor|ACG Toronto|Association for Corporate Growth|assoc|Mergers and acquisitions|Toronto|ON||https://www.acg.org/toronto|https://www.acg.org/toronto/events
csi|Canadian Securities Institute|CSI|body|Financial services training|Toronto|ALL||https://www.csi.ca/en|
fp-canada|FP Canada||body|Financial planning|Toronto|ALL||https://www.fpcanada.ca/|
cvca|Canadian Venture Capital and Private Equity Association|CVCA|assoc|Venture capital and private equity|Toronto|ALL||https://www.cvca.ca/|https://www.cvca.ca/events/
vcaa|Venture Capital Association of Alberta|VCAA|assoc|Venture capital|Calgary|AB||https://www.vcaa.ca/|
caasa|Canadian Association of Alternative Strategies & Assets|CAASA|assoc|Alternative investments|Toronto|ALL||https://caasa.ca/|https://caasa.ca/events/
naco|National Angel Capital Organization|NACO|assoc|Angel investing|Toronto|ALL||https://nacocanada.com/|
wcm|Women in Capital Markets|WCM;VersaFi|assoc|Capital markets|Toronto|ALL||https://versafi.ca/|
mars|MaRS Discovery District|MaRS|hub|Startups|Toronto|ON||https://www.marsdd.com/|https://www.marsdd.com/events/
communitech|Communitech||hub|Startups|Waterloo|ON||https://communitech.ca/|https://communitech.ca/events
dmz|DMZ||hub|Startups|Toronto|ON|tmu|https://dmz.torontomu.ca/|
volta|Volta||hub|Startups|Halifax|NS||https://voltaeffect.com/|https://voltaeffect.com/events/
cdl|Creative Destruction Lab|CDL|hub|Startups|Toronto|ALL||https://creativedestructionlab.com/|
halifax-partnership|Halifax Partnership||hub|Economic development|Halifax|NS||https://halifaxpartnership.com/|
halifax-chamber|Halifax Chamber of Commerce||hub|Business community|Halifax|NS||https://halifaxchamber.com/|https://halifaxchamber.com/events/
bot-toronto|Toronto Region Board of Trade||hub|Business community|Toronto|ON||https://bot.com/|https://bot.com/Events
van-bot|Greater Vancouver Board of Trade||hub|Business community|Vancouver|BC||https://www.boardoftrade.com/|https://www.boardoftrade.com/events
cabs|Canadian Association of Business Students|CABS|assoc|Business students||ALL||https://cabsonline.ca/|https://cabsonline.ca/jdcc
jdcwest|JDC West||assoc|Case competitions||BC,AB,SK,MB||https://www.jdcwest.org/|https://www.jdcwest.org/competition/
dcs|Dalhousie Commerce Society|DCS|club|Business|Halifax|NS|dal|https://www.dalcomm.ca/|
ssbcs|Sobey Commerce Society|Sobey School of Business Commerce Society;SSBCS|club|Business|Halifax|NS|smu|https://www.ssbcs.org/|
sobey-acc|Sobey Accounting Society||club|Accounting|Halifax|NS|smu|https://www.smu.ca/sobey/studentresources/getinvolved/societies/|
venture-grade|Venture Grade||club|Venture capital|Halifax|NS|smu|https://www.smu.ca/sobey/studentresources/getinvolved/societies/|
impact-fund|Impact Fund||club|Investing|Halifax|NS|smu|https://www.smu.ca/sobey/studentresources/getinvolved/societies/|
unb-finance|UNB Finance Club||club|Finance|Fredericton|NB|unb|https://www.unb.ca/fredericton/business/cfs/finance.html|
mus|Management Undergraduate Society|MUS|club|Business|Montréal|QC|mcgill|https://www.musmcgill.com/|https://www.musmcgill.com/clubs
mic|McGill Investment Club|MIC|club|Investing|Montréal|QC|mcgill|https://www.mcgillinvestmentclub.ca/|
mcgill-vc|McGill Venture Capital Club||club|Venture capital|Montréal|QC|mcgill|https://mcgillvc.ca/|
das|Desautels Accounting Society|DAS|club|Accounting|Montréal|QC|mcgill|https://www.musmcgill.com/clubs|
casa|Commerce and Administration Students' Association|CASA JMSB|club|Business|Montréal|QC|concordia|https://www.casajmsb.ca/|
fisa|Finance and Investment Students' Association|FISA|club|Finance|Montréal|QC|concordia|https://www.fisajmsb.ca/|
jmas|John Molson Accounting Society|JMAS|club|Accounting|Montréal|QC|concordia|https://jmas.ca/|
jmis|John Molson Investment Society|JMIS|club|Investing|Montréal|QC|concordia|https://www.jmis.ca/|
jmcc|John Molson Competition Committee|JMCC|club|Case competitions|Montréal|QC|concordia|https://www.wecompete.ca/|
rcas|Rotman Commerce Accounting Society|RCAS|club|Accounting|Toronto|ON|toronto|https://rcasuoft.com/|
rcfa|Rotman Commerce Finance Association|RCFA|club|Finance|Toronto|ON|toronto|https://rcfauoft.com/|
rcfintech|Rotman Commerce FinTech Association||club|FinTech|Toronto|ON|toronto|https://rcfintech.ca/about-us/|
qaa|Queen's Accounting Association|QAA|club|Accounting|Kingston|ON|queens|https://smith.queensu.ca/recruiting/meet-our-talent/student-clubs.php|
qca|Queen's Consulting Association||club|Consulting|Kingston|ON|queens|https://smith.queensu.ca/recruiting/meet-our-talent/student-clubs.php|
qpcg|Queen's Private Capital Group||club|Private equity|Kingston|ON|queens|https://smith.queensu.ca/recruiting/meet-our-talent/student-clubs.php|
guelph-asa|Accounting Students' Association (Guelph)|ASA Guelph|club|Accounting|Guelph|ON|guelph|https://accountingstudentsassociation.squarespace.com/|https://accountingstudentsassociation.squarespace.com/crack-the-case
otaa|Ontario Tech Accounting Association|OTAA|club|Accounting|Oshawa|ON|ontariotech|https://businessandit.ontariotechu.ca/undergraduate/academic-support/get-involved/otaa.php|
otfa|Ontario Tech Finance Association|OTFA|club|Finance|Oshawa|ON|ontariotech|https://businessandit.ontariotechu.ca/undergraduate/academic-support/get-involved/otfa.php|
ace-edwards|Accounting Club of Edwards||club|Accounting|Saskatoon|SK|saskatchewan|https://www.edwardsbss.com/clubs|
fss-edwards|Finance Students' Society (Edwards)||club|Finance|Saskatoon|SK|saskatchewan|https://www.edwardsbss.com/clubs|
ebss|Edwards Business Students' Society|EBSS|club|Business|Saskatoon|SK|saskatchewan|https://www.edwardsbss.com/|
bsa-ab|Business Students' Association (Alberta)|BSA|club|Business|Edmonton|AB|alberta|https://www.bsavoice.ca/|
uaac|U of A Accounting Club|UAAC|club|Accounting|Edmonton|AB|alberta|https://www.uaaclub.com/|
bfa-ab|Business Finance Association (Alberta)||club|Finance|Edmonton|AB|alberta|https://campus.hellorubric.com/?s=11758|
vcpe-ab|Venture Capital & Private Equity Club (Alberta)||club|Venture capital|Edmonton|AB|alberta|https://campus.hellorubric.com/?s=11948|
hcus|Haskayne Commerce Undergraduate Society|CUS Haskayne|club|Business|Calgary|AB|calgary|https://www.haskaynecus.ca/|https://www.haskaynecus.ca/haskayne-clubs/
hfc|Haskayne Finance Club|HFC|club|Finance|Calgary|AB|calgary|https://haskaynefinanceclub.ca/|
ucalgary-asa|Accounting Students Association (Calgary)|ASA UCalgary|club|Accounting|Calgary|AB|calgary|https://www.haskaynecus.ca/haskayne-clubs/|
ucca|University of Calgary Consulting Association|UCCA|club|Consulting|Calgary|AB|calgary|https://ucalgaryconsulting.ca/|
bissett-asa|Bissett Accounting Students' Society||club|Accounting|Calgary|AB|mru|https://clubs.samru.ca/club/bissett-accounting-students-society/|
ubc-dap|UBC DAP Student Club||club|Accounting|Vancouver|BC|ubc|https://blogs.ubc.ca/myubcdap/|https://blogs.ubc.ca/myubcdap/category/events/
ubc-cus|Commerce Undergraduate Society (UBC)|CUS|club|Business|Vancouver|BC|ubc|https://www.cus.ca/|
scmc|Sauder Capital Markets Challenge|SCMC|club|Capital markets|Vancouver|BC|ubc|https://www.scmc-ubc.ca/|https://www.scmc-ubc.ca/2027-challenge
sfu-asa|SFU Accounting Student Association|ASA SFU|club|Accounting|Burnaby|BC|sfu|https://www.sfu.ca/beedie/student-experience/undergraduate/office-of-student-experience/undergraduate-student-organizations.html|
sfu-finsa|SFU Finance Student Association|FINSA|club|Finance|Burnaby|BC|sfu|https://www.sfu.ca/beedie/student-experience/undergraduate/office-of-student-experience/undergraduate-student-organizations.html|
sfic|Simon Fraser Investment Club|SFIC|club|Investing|Burnaby|BC|sfu|https://sfic.ca/|
sfu-bass|SFU Business Administration Student Society|BASS|club|Business|Burnaby|BC|sfu|https://www.beediebass.com/|
`;

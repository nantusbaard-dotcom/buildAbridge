/* Official pages checked for events. One line per page:
   name | address | provinces (comma separated, or ALL) | how it can be read
   how: page  = the events are in the page itself
        data  = the events are in JSON inside the page's HTML
        browser = the list is loaded by script, so it needs a browser
        blocked = the site refuses automated reading, so a person must open it. Do not work around this */
const SOURCE_ROWS = `
CPA British Columbia events|https://www.bccpa.ca/become-a-cpa/events/|BC|browser
CPA Alberta student events|https://www.cpaalberta.ca/Become-a-CPA/Events|AB|page
CPA Saskatchewan|https://www.cpask.ca/|SK|page
CPA Manitoba|https://www.cpamb.ca/|MB|page
CPA Ontario student page|https://www.cpaontario.ca/become-a-cpa/post-secondary-student|ON|blocked
CPA Atlantic information sessions|https://cpaatlantic.ca/information-sessions/|NB,NS,PE,NL|page
CPA Atlantic networking nights|https://cpaatlantic.ca/cpa-professional-panel-networking-nights/|NB,NS,PE,NL|page
CFA Montréal events|https://cfamontreal.org/en/events/|QC|page
CFA Society Toronto events|https://cfatoronto.ca/programming/upcoming-events/|ON|page
CFA Society Vancouver events|https://www.cfasociety.org/vancouver/society-events/upcoming-events|BC|browser
CFA Society Calgary events|https://www.cfasociety.org/calgary/events/calendar|AB|browser
CFA Society Winnipeg events|https://cfasociety.org/winnipeg/society-events/upcoming-events|MB|browser
CFA Society Atlantic Canada events|https://www.cfasociety.org/atlanticcanada/society-events/upcoming-events|NB,NS,PE,NL|browser
Dalhousie Faculty of Management events|https://www.dal.ca/faculty/management/news-events/events.html|NS|page
Saint Mary's business career fair|https://www.smu.ca/cel/business-future-career-fair.html|NS|page
Volta startup events (Halifax)|https://voltaeffect.com/events/|NS|browser
Halifax Chamber of Commerce events|https://halifaxchamber.com/events/|NS|page
Waterloo School of Accounting and Finance events|https://uwaterloo.ca/school-of-accounting-and-finance/events|ON|page
Western University career events|https://connect.uwo.ca/events/EventList.htm|ON|blocked
Carleton Sprott School of Business events|https://sprott.carleton.ca/events/|ON|page
Rotman Commerce Accounting Society|https://rcasuoft.com/|ON|page
McGill Desautels events|https://www.mcgill.ca/desautels/events/calendar/upcoming|QC|page
HEC Montréal events|https://www.hec.ca/en/events|QC|page
Alberta School of Business events|https://www.ualberta.ca/en/business/events/index.html|AB|blocked
SFU Beedie events|https://www.sfu.ca/beedie/news/events.html|BC|browser
PwC Canada student events|https://jobs-ca.pwc.com/ca/en/events|ALL|data
BMO student events|https://jobs.bmo.com/ca/en/student-events|ALL|browser
BDO Canada campus calendar|https://www.bdo.ca/careers/students/campus-calendar|ALL|blocked
Deloitte Canada campus events|https://www.deloitte.com/ca/en/careers/explore-your-fit/students/campus-programs-and-events.html|ALL|page
KPMG Ace the Case|https://kpmg.com/ca/en/careers/students/student-programs/kpmg-ace-the-case.html|ALL|page
Venture capital and private equity events (CVCA)|https://www.cvca.ca/events/|ALL|page
`;

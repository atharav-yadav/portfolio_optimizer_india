/* Additional coverage from issuer earnings releases / SEC filings, checked 18 Dec 2026.
   Native-currency figures stay native. SEC standardized facts are parent-company data. */
const ADDED_COMPANIES=[
 ['oracle','Oracle Cloud','Cloud','Oracle Cloud Infrastructure (OCI); listed parent Oracle Corporation','ORCL','NYSE','NYSE:ORCL'],
 ['googlecloud','Google Cloud','Cloud','Google Cloud segment (GCP, Workspace and other cloud services); listed parent Alphabet Class A','GOOGL','Nasdaq','NASDAQ:GOOGL'],
 ['sharonai','Sharon AI','Cloud','Australian GPU neocloud and AI factories','SHAZ','Nasdaq','NASDAQ:SHAZ'],
 ['micron','Micron Technology','Memory','HBM, DRAM, NAND and NOR memory','MU','Nasdaq','NASDAQ:MU'],
 ['skhynix','SK hynix','Memory','HBM, DRAM, NAND and enterprise SSD','000660','KRX','KRX:000660'],
 ['samsung','Samsung Electronics','Memory','HBM, DRAM, NAND and SSD; diversified electronics parent','005930','KRX','KRX:005930'],
 ['sandisk','Sandisk','Memory','NAND flash and SSD storage','SNDK','Nasdaq','NASDAQ:SNDK'],
 ['kioxia','Kioxia Holdings','Memory','NAND flash memory and SSD storage','285A','Tokyo','TSE:285A']
];
for(const [id,name,type,desc,ticker,exchange] of ADDED_COMPANIES){CO.push([id,name,type,desc]);CODE[id]=[ticker,exchange]}
const MARKET_DEFS=[
 ['coreweave','CRWV','CoreWeave','NASDAQ'],['nebius','NBIS','Nebius','NASDAQ'],['iren','IREN','IREN','NASDAQ'],['anthropic','ANT','Anthropic','NASDAQ'],['spacex','SPCX','SpaceX','NASDAQ'],['aws','AMZN','Amazon','NASDAQ'],
 ['oracle','ORCL','Oracle Corp.','NYSE'],['googlecloud','GOOGL','Alphabet (Class A)','NASDAQ'],['sharonai','SHAZ','Sharon AI','NASDAQ'],['micron','MU','Micron Technology','NASDAQ'],['sandisk','SNDK','Sandisk','NASDAQ']
];
const MARKET_LINKS={...Object.fromEntries(MARKET_DEFS.map(([id,s,,ex])=>[id,ex+'-'+s])),zhipu:'HKEX-2513',minimax:'HKEX-100',elice:'KRX-0158S0',skhynix:'KRX-000660',samsung:'KRX-005930',kioxia:'TSE-285A'};
Object.assign(S,{
 oracleq:['Oracle · Q2 FY27 release','https://investor.oracle.com/investor-news/news-details/2026/Oracle-announces-Strong-Q2-Results-beating-revenue-guidance-by-nearly-1-billion/default.aspx'],
 oracley:['Oracle · FY26 release','https://investor.oracle.com/investor-news/news-details/2026/Oracle-Announces-Record-Q4-and-FY-2026-Results-Driven-by-Cloud-Infrastructure--Cloud-Applications/default.aspx'],
 googleq:['Alphabet · Q3 2026 earnings call','https://abc.xyz/investor/events/event-details/2026/2026-Q3-Earnings-Call-2026-Ujou16CTw9/default.aspx'],
 googley:['Alphabet · 2025 Form 10-K','https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/goog-20251231.htm'],
 googleq4:['Alphabet · Q4 2025 results','https://www.sec.gov/Archives/edgar/data/1652044/000165204426000012/googexhibit991q42025.htm'],
 sharonq:['Sharon AI · Q3 2026 SEC prospectus','https://www.sec.gov/Archives/edgar/data/2068385/000149315226054223/form424b3.htm'],
 sharoni:['Sharon AI · earnings release filed with SEC','https://www.sec.gov/Archives/edgar/data/2068385/000149315226054222/form424b3.htm'],
 sharony:['Sharon AI · FY2025 SEC prospectus','https://www.sec.gov/Archives/edgar/data/2068385/000149315226038494/form424b3.htm'],
 micronq:['Micron · Q1 FY27 release','https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Results-for-the-First-Quarter-of-Fiscal-2027/default.aspx'],
 microny:['Micron · FY26 release','https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx'],
 hynixq:['SK hynix · Q3 2026 release','https://news.skhynix.com/en/q3-2026-business-results/'],
 hynixy:['SK hynix · FY2025 results','https://news.skhynix.com/en/sk-hynix-announces-fy25-financial-results/'],
 samsungq:['Samsung · Q3 2026 results','https://news.samsung.com/global/samsung-electronics-announces-third-quarter-2026-results'],
 samsungy:['Samsung · FY2025 results','https://news.samsung.com/global/samsung-electronics-announces-fourth-quarter-and-fy-2025-results'],
 sandiskq:['Sandisk · Q1 FY27 results','https://investor.sandisk.com/news-releases/news-release-details/sandisk-reports-fiscal-first-quarter-2027-financial-results'],
 sandisky:['Sandisk · FY26 results','https://www.sandisk.com/company/newsroom/press-releases/2026/2026-08-05-sandisk-reports-fiscal-fourth-quarter-2026-financial-results'],
 kioxiaq:['Kioxia · Q2 FY26 presentation','https://docs.publicnow.com/viewDoc?filename=247691%5CEXT%5C5A8FFFF3959285755D8708102822DD1609246019_3FF6259E20F95ACDBC6EE146E0E3910F3E19DC78.PDF#page=9'],
 kioxiay:['Kioxia · FY2025 annual securities report','https://www.kioxia-holdings.com/content/dam/kioxia-hd/en-jp/ir/library/securities/asset/Annual-Securities-Report-FY2025-EN.pdf#page=86']
});
/* Each row: company, annual/quarterly, exact period, end, native currency, reported
   revenue (billions), revenue scope, operating income (billions), operating scope,
   net income (billions), source. Never compare native currency amounts across currency. */
const FISCAL_REVENUE=[
 ['oracle','annual','FY2026','2026-05-31','USD',18.1,'OCI (IaaS)',null,'',null,'oracley'],
 ['oracle','quarterly','Q4 FY2026','2026-05-31','USD',5.8,'OCI (IaaS)',null,'',null,'oracley'],
 ['oracle','quarterly','Q2 FY2027','2026-11-30','USD',10,'OCI (IaaS)',null,'',null,'oracleq'],
 ['googlecloud','annual','FY2024','2024-12-31','USD',43.229,'Google Cloud segment',6.112,'Google Cloud segment',null,'googley'],
 ['googlecloud','annual','FY2025','2025-12-31','USD',58.705,'Google Cloud segment',13.910,'Google Cloud segment',null,'googley'],
 ['googlecloud','quarterly','Q4 2025','2025-12-31','USD',17.7,'Google Cloud segment',null,'',null,'googleq4'],
 ['googlecloud','quarterly','Q3 2026','2026-09-30','USD',30.7,'Google Cloud segment',11.1,'Google Cloud segment',null,'googleq'],
 ['sharonai','annual','FY2024','2024-12-31','USD',.000438292,'Consolidated',null,'',null,'sharony'],
 ['sharonai','annual','FY2025','2025-12-31','USD',.001566631,'Consolidated',null,'',null,'sharony'],
 ['sharonai','quarterly','Q3 2025','2025-09-30','USD',.000506747,'Consolidated',-.001578502,'Consolidated',null,'sharonq'],
 ['sharonai','quarterly','Q3 2026','2026-09-30','USD',.009930669,'Consolidated',-.037461270,'Consolidated',null,'sharonq'],
 ['micron','annual','FY2025','2025-08-28','USD',37.378,'Consolidated',9.770,'GAAP',8.539,'microny'],
 ['micron','annual','FY2026','2026-09-03','USD',133.188,'Consolidated',99.340,'GAAP',84.969,'microny'],
 ['micron','quarterly','Q1 FY2026','2025-11-27','USD',13.64,'Consolidated',6.136,'GAAP',5.24,'micronq'],
 ['micron','quarterly','Q4 FY2026','2026-09-03','USD',54.23,'Consolidated',43.751,'GAAP',37.701,'micronq'],
 ['micron','quarterly','Q1 FY2027','2026-12-03','USD',63.61,'Consolidated',52.763,'GAAP',47.211,'micronq'],
 ['skhynix','annual','FY2024','2024-12-31','KRW',66193,'Consolidated',23467.3,'K-IFRS',null,'hynixy'],
 ['skhynix','annual','FY2025','2025-12-31','KRW',97146.7,'Consolidated',47206.3,'K-IFRS',42947.9,'hynixy'],
 ['skhynix','quarterly','Q3 2025','2025-09-30','KRW',24448.9,'Consolidated',11383.4,'K-IFRS',12597.5,'hynixq'],
 ['skhynix','quarterly','Q2 2026','2026-06-30','KRW',79318.7,'Consolidated',60542.6,'K-IFRS',93922.6,'hynixq'],
 ['skhynix','quarterly','Q3 2026','2026-09-30','KRW',104615.5,'Consolidated',83333.8,'K-IFRS',39775.6,'hynixq'],
 ['samsung','annual','FY2025','2025-12-31','KRW',333600,'Consolidated (includes non-memory)',43600,'Consolidated',null,'samsungy'],
 ['samsung','quarterly','Q4 2025','2025-12-31','KRW',93800,'Consolidated (includes non-memory)',20100,'Consolidated',null,'samsungy'],
 ['samsung','quarterly','Q3 2026','2026-09-30','KRW',195300,'Consolidated (includes non-memory)',107400,'Consolidated',null,'samsungq'],
 ['sandisk','annual','FY2026','2026-07-03','USD',20.25,'Consolidated',null,'',11.43,'sandisky'],
 ['sandisk','quarterly','Q4 FY2026','2026-07-03','USD',8.97,'Consolidated',null,'',6.90,'sandisky'],
 ['sandisk','quarterly','Q1 FY2027','2026-10-02','USD',11,'Consolidated',null,'',8.1,'sandiskq'],
 ['kioxia','annual','FY2025','2026-03-31','JPY',2337.6,'Consolidated',870.4,'IFRS',554.5,'kioxiay'],
 ['kioxia','quarterly','Q1 FY2026','2026-06-30','JPY',1767.1,'Consolidated',null,'',null,'kioxiaq'],
 ['kioxia','quarterly','Q2 FY2026','2026-09-30','JPY',2480,'Consolidated',null,'',null,'kioxiaq']
];
function nativeMoney(value,currency){
 if(!Number.isFinite(value))return '—';
 const abs=Math.abs(value),sign=value<0?'−':'',fmt=(x,d=2)=>x.toLocaleString('en-US',{maximumFractionDigits:d});
 if(currency==='USD')return sign+'$'+(abs>=1000?fmt(abs/1000)+'T':abs>=1?fmt(abs)+'B':fmt(abs*1000)+'M');
 return sign+currency+' '+(abs>=1000?fmt(abs/1000)+'T':fmt(abs)+'B');
}
const fiscalRows=(id,period)=>FISCAL_REVENUE.filter(r=>r[0]===id&&r[1]===period).sort((a,b)=>a[3].localeCompare(b[3]));
for(const [id,_,period,end,currency,rev,scope,op,opscope,net,src] of FISCAL_REVENUE){
 for(const [cat,metric,value,note] of [['Revenue','Revenue · '+scope,rev,scope+'; period ended '+end],['Profit','Operating '+(op<0?'loss':'income')+' · '+opscope,op,opscope+'; period ended '+end],['Profit','Net income',net,'Consolidated; period ended '+end]]){
  if(Number.isFinite(value))D.push([id,cat,metric,period,nativeMoney(value,currency),currency==='USD'?value:null,C,note,src]);
 }
}
D.push(
 ['oracle','Revenue','Total cloud revenue (IaaS + SaaS)','Q2 FY2027','$14.3B',14.3,C,'Combined cloud services, not OCI alone','oracleq'],
 ['oracle','Revenue','Total cloud revenue (IaaS + SaaS)','FY2026','$34.0B',34,C,'Combined cloud services','oracley'],
 ['oracle','Demand','Remaining performance obligations','Q2 FY2027','$638B',638,C,'Oracle consolidated RPO, not recognized revenue','oracleq'],
 ['oracle','Profit','GAAP operating income (parent)','Q2 FY2027','$7.4B',7.4,C,'Oracle consolidated operating income, not OCI segment profit','oracleq'],
 ['oracle','Revenue','Consolidated Oracle revenue','Q2 FY2027','$22.1B',22.1,C,'Parent includes non-cloud operations','oracleq'],
 ['oracle','Revenue','Consolidated Oracle revenue','FY2026','$67.4B',67.4,C,'Parent includes non-cloud operations','oracley'],
 ['googlecloud','Demand','Google Cloud backlog','Q3 2026','$561B',561,C,'Backlog, not revenue','googleq'],
 ['googlecloud','Capex','Alphabet consolidated capex','Q3 2026','$51.4B',51.4,C,'Parent-wide capex, not cloud-only','googleq'],
 ['googlecloud','Capex','Alphabet consolidated capex','FY2025','$91.4B',91.4,C,'Parent-wide capex, not cloud-only','googley'],
 ['sharonai','Demand','Total contract value','Q3 2026','about $9.6B',9.6,C,'Over 5.5 years, not recognized revenue','sharoni'],
 ['sharonai','Revenue','Reported ARR','Q3 2026','$50M',.05,C,'Run-rate, not quarterly recognized revenue','sharoni'],
 ['sharonai','Power','Expected total capacity','2027','212 MW',.212,P,'Expected capacity across Australia and New Zealand','sharoni'],
 ['micron','Capex','Net capital expenditure','FY2026','$27.37B',27.37,C,'Fiscal year ended 3 Sep 2026','microny'],
 ['skhynix','Memory products','HBM4 production','Q3 2026','HBM4 ramp',null,C,'Company expects HBM4 shipments and revenue to overtake HBM3E in Q4','hynixq'],
 ['samsung','Revenue','Device Solutions division revenue','Q3 2026','KRW 147.1T',null,C,'DS includes foundry and system LSI, not memory-only','samsungq'],
 ['samsung','Profit','Device Solutions operating profit','Q3 2026','KRW 106.5T',null,C,'DS includes foundry and system LSI, not memory-only','samsungq'],
 ['samsung','Memory products','HBM4 and server SSDs','Q3 2026','Sales expansion',null,C,'Company reported expanding HBM4 sales and addressing server SSD demand','samsungq'],
 ['sandisk','Memory products','Flash business focus','Q1 FY2027','NAND / SSD',null,C,'Storage business; see quarterly disclosure','sandiskq'],
 ['kioxia','Profit','Non-GAAP operating profit','Q2 FY2026','JPY 1.99T',null,C,'Non-GAAP, not comparable with IFRS operating profit','kioxiaq']
);
const COVERAGE_IR={oracle:'https://investor.oracle.com/',googlecloud:'https://abc.xyz/investor/',sharonai:'https://sharonai.com/investors/',micron:'https://investors.micron.com/',skhynix:'https://www.skhynix.com/',samsung:'https://www.samsung.com/global/ir/',sandisk:'https://investor.sandisk.com/',kioxia:'https://www.kioxia-holdings.com/en-jp/ir/news.html'};
const COVERAGE_PRODUCTS={micron:['HBM','DRAM','NAND','NOR'],skhynix:['HBM','DRAM','NAND','SSD'],samsung:['HBM','DRAM','NAND','SSD'],sandisk:['NAND','SSD'],kioxia:['NAND','SSD']};

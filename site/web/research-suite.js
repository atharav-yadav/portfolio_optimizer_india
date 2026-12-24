/* Free research suite: SEC, industry, quantitative research, local analyst, cloud sync. */
(()=>{
 const M=NeoResearchMath,fin=Number.isFinite,defs=MARKET_DEFS;
 const ids=defs.map(x=>x[0]),name=id=>byId[id]?.[1]||id,sym=id=>defs.find(x=>x[0]===id)?.[1]||CODE[id]?.[0]||id;
 const f=(v,d=2)=>fin(v)?Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d}):'—';
 const dol=v=>fin(v)?(v<0?'−':'')+'$'+f(Math.abs(v)):'—',bill=v=>fin(v)?dol(v/1e9)+'B':'—',pct=v=>fin(v)?f(v)+'%':'—',mul=v=>fin(v)?f(v)+'×':'—';
 const dt=t=>fin(t)&&t>0?new Date(t).toLocaleString():'Not fetched',today=()=>new Date().toISOString().slice(0,10);
 const arr=k=>{const r=saved(k,[]);return Array.isArray(r)?r:[]},obj=k=>{const r=saved(k,{});return r&&typeof r==='object'&&!Array.isArray(r)?r:{}};
 const safeLink=(u,t)=>{try{const p=new URL(u);if(p.protocol==='https:')return '<a href="'+esc(p.href)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+'</a>'}catch{}return esc(t||'Source not provided')};
 const select=(id,all=false)=>(all?CO.map(c=>[c[0],CODE[c[0]][0],c[1]]):defs).map(([k,s,n])=>'<option value="'+k+'" '+(k===id?'selected':'')+'>'+esc(s+' · '+n)+'</option>').join('');
 const panel=(h,b,side='')=>'<section class="panel market-panel"><div class="ph"><h2>'+h+'</h2>'+side+'</div><div class="pb">'+b+'</div></section>';
 const table=(h,rows)=>'<div class="scroll"><table class="research-suite-table"><thead><tr>'+h.map((x,i)=>'<th class="'+(i?'n':'')+'">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>'<td class="'+(i?'n':'')+'">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const blank=t=>'<div class="empty">'+esc(t)+'</div>',note=t=>'<div class="note">'+esc(t)+'</div>',stat=(l,v,s='')=>'<div class="stat"><span>'+l+'</span><b>'+v+'</b><span>'+s+'</span></div>';
 const update=(id,html)=>{const el=document.getElementById(id);if(el)el.innerHTML=html};
 const loadBtn=(id,txt)=>'<button type="button" id="'+id+'">'+txt+'</button>';
 const nonUS=['skhynix','samsung','kioxia'];
 const companyOptions=select('coreweave'), market=()=>window.neoMarketView?.()||{fields:{},values:{},positions:[]};
 let secId='coreweave',period='annual',statement='income',secData={},secErrors={},secBusy={},earnings=null,earnStatus='Connect Finnhub to load earnings',historyId='coreweave',industryCat='Power',industryCompany='',modelTokenIn=1,modelTokenOut=1;
 let quantId='coreweave',qInputs={revenue:10,growth:25,margin:15,wacc:12,terminal:3,debt:2,shares:.2},rankWeights={pe:1,ps:1,change:1,risk:0},analystId='coreweave',question='',transcript='',priorTranscript='',analystOutput='',draftTitle='',bg=null,bgStatus='No background check loaded',cloud=null,cloudStatus='Cloud not checked',syncBusy=false,autoSync=!!saved('sync-enabled',false),lastSynced=saved('sync-baseline',''),syncRevision=saved('sync-revision',0);
 const pageDefs={industry:['AI Intelligence','Capacity, utilisation, capex, funding and model pricing with source dates.'],quant:['Quant Lab','DCF sensitivity, reverse DCF, portfolio risk and transparent ranking.'],analyst:['Research Analyst','Local evidence search, transcript analysis, research reports and daily brief.'],hub:['Data Hub','Private cloud sync, exports and unattended update status.']};
 for(const [id,[title,desc]] of Object.entries(pageDefs)){TABS.push([id,({industry:'AI Intel',quant:'Quant',analyst:'Analyst',hub:'Data Hub'})[id]]);titles[id]=[title,desc]}
 const originalRender=render;
 const sourcePages=new Set(Object.keys(pageDefs));
 function open(section){st.sec=section;history.replaceState(null,'','#'+section);render()}
 window.neoQuantFinancials=()=>Object.fromEntries(ids.map(id=>[id,{annual:secData[id]?.annual||[],error:secErrors[id]||null,busy:!!secBusy[id]}]));
 window.neoQuantLoadGrowth=async()=>{for(const id of ids){await fetchSec(id);window.neoQuantRefresh?.()}};
 function filingLink(cik,accn){if(!cik||!/^\d{10}-\d{2}-\d{6}$/.test(accn||''))return '';const dir=accn.replace(/-/g,'');return 'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+dir+'/'+accn+'-index.html'}
 const income=[['revenue','Revenue'],['cost','Cost of revenue'],['gross','Gross profit'],['operating','Operating income'],['pretax','Pretax income'],['tax','Income taxes'],['net','Net income'],['eps','Diluted EPS ($)']];
 const balance=[['assets','Total assets'],['liabilities','Total liabilities'],['equity','Equity'],['cash','Cash equivalents'],['currentAssets','Current assets'],['currentLiabilities','Current liabilities'],['debt','Reported long-term debt*']];
 const cash=[['ocf','Operating cash flow'],['capex','Capital expenditures'],['fcf','FCF (OCF − capex)'],['investing','Investing cash flow'],['financing','Financing cash flow']];
 async function fetchSec(id,force=false){
  if(!ids.includes(id))return;
  if(secBusy[id]||(!force&&secData[id]?.fetchedAt&&Date.now()-secData[id].fetchedAt<21600000))return;
  secBusy[id]=true;delete secErrors[id];refreshResearch();
  try{const res=await fetch('/api/sec?company='+encodeURIComponent(id),{cache:'no-store'}),j=await res.json().catch(()=>{throw Error('SEC endpoint unavailable in this build. Use the filing links below.')});if(!res.ok)throw Error(j.error||'SEC unavailable');secData[id]=j}
  catch(e){secErrors[id]=e.message||'SEC unavailable'}finally{secBusy[id]=false;refreshResearch()}
 }
 function issuerSnapshot(id,mode){
  const list=fiscalRows(id,mode);
  if(!list.length)return '';
  return '<h3 class="quote-subhead">Issuer-reported '+mode+' observations</h3>'+table(['Period / end','Revenue','Operating income','Net income','Source'],list.map(r=>[esc(r[2])+'<span class="sub">'+esc(r[3])+'</span>',nativeMoney(r[5],r[4])+'<span class="sub">'+esc(r[6])+'</span>',nativeMoney(r[7],r[4])+(r[8]?'<span class="sub">'+esc(r[8])+'</span>':''),nativeMoney(r[9],r[4]),safeLink(S[r[10]][1],S[r[10]][0])]))+note('Dated issuer snapshot; native currency and business scope retained. Not a full standardized financial statement and not automatically updated.');
 }
 function financialOutput(){
  if(nonUS.includes(secId))return note('This company reports outside US SEC EDGAR. Annual and quarterly company-reported income observations are available below; full balance sheet and cash flow are not automatically supplied on the free plan.')+(statement==='income'?issuerSnapshot(secId,period):blank('No standardized '+statement+' statement. See the company investor relations link below.'));
  const s=secData[secId],status=secBusy[secId]?'Loading SEC filings…':secErrors[secId]||s?.status||'Load filings for this company.';
  const rows=s?.[period]||[],list=statement==='income'?income:statement==='balance'?balance:cash;
  const body=rows.length?table(['Reported USD billions',...rows.map(r=>esc(r.end))],list.map(([k,l])=>[l,...rows.map(r=>{
   const v=r.fields[k],source=r.sources?.[k]||r.sources?.debtTotal||r.sources?.debtNoncurrent,link=source&&filingLink(s.cik,source.accn);
   return (k==='eps'?dol(v):bill(v))+(link?'<span class="sub">'+safeLink(link,source.filed)+'</span>':'');
  })])):blank('No matching USD standardized facts. Use the filing links; data is never fabricated.');
  const latest=rows.at(-1),metrics=latest?M.financialMetrics(rows,rows.length-1):{};
  const kpis='<div class="market-kpis">'+stat('Operating margin',pct(metrics.operatingMargin),latest?.end||'')+stat('Annual revenue growth',pct(metrics.growth),'Comparable FY periods only')+stat('Debt / equity',mul(metrics.debtEquity),'Reported debt proxy')+stat('ROIC estimate',pct(metrics.roic),'Annual NOPAT / avg. invested capital')+'</div>';
  const metricsRows=[['Revenue growth','growth',pct],['Gross margin','grossMargin',pct],['Operating margin','operatingMargin',pct],['Net margin','netMargin',pct],['FCF margin','fcfMargin',pct],['Debt/equity','debtEquity',mul],['Current ratio','currentRatio',mul],['ROIC proxy','roic',pct]];
  const issuerScope=secId==='oracle'?'Statements and valuation are Oracle Corporation consolidated, not OCI segment-only.':secId==='googlecloud'?'Statements and valuation are Alphabet consolidated, not Google Cloud segment-only. Class A quote; share-count basis may differ.':'';
  return (issuerScope?note(issuerScope):'')+'<div class="market-status-line"><span>'+esc(status)+'</span><span class="m">'+(s?.fetchedAt?'Fetched '+esc(dt(s.fetchedAt)):'SEC public data · no key')+'</span>'+safeLink(s?.cik?'https://www.sec.gov/edgar/browse/?CIK='+Number(s.cik):'https://www.sec.gov/edgar/search/', 'SEC EDGAR')+'</div>'+kpis+body+(rows.length?'<h3 class="quote-subhead">Profitability and balance-sheet ratios</h3>'+table(['Ratio',...rows.map(r=>esc(r.end))],metricsRows.map(([l,k,formatter])=>[l,...rows.map((_,i)=>formatter(M.financialMetrics(rows,i)[k]))])):'')+
  (statement==='income'?issuerSnapshot(secId,period):'')+note('Annual and standalone quarter facts only; some cash-flow quarters are reported YTD and therefore omitted. *Debt uses available long-term debt tags, may exclude other debt/leases. ROIC estimates NOPAT using reported effective tax rate and average equity + reported debt − cash, when comparable annual data exist. Verify each filing.');
 }
 function filingsOutput(){if(nonUS.includes(secId))return safeLink(COVERAGE_IR[secId],name(secId)+' investor relations')+'<div class="m">Official results and financial reports.</div>';const s=secData[secId];return s?.filings?.length?table(['Form','Filed','Period','Source'],s.filings.map(r=>[esc(r.form),esc(r.date||'—'),esc(r.period||'—'),safeLink(r.url,'Read SEC filing')])):blank(secBusy[secId]?'Loading filings…':'No filing list loaded.')+safeLink('https://www.sec.gov/edgar/search/','Search SEC EDGAR')}
 function earningsOutput(){
  const e=earnings, symbol=sym(secId).toUpperCase();
  const upcoming=(e?.upcoming||[]).filter(r=>String(r.symbol).toUpperCase()===symbol);
  const history=(e?.history||[]).filter(r=>String(r.symbol).toUpperCase()===symbol);
  return '<div class="m">'+esc(earnStatus)+(e?.fetchedAt?' · '+esc(dt(e.fetchedAt)):'')+'</div><h3 class="quote-subhead">Upcoming earnings · next 30 days</h3>'+(upcoming.length?table(['Symbol','Date','Session','Adj. EPS est.','Revenue est.'],upcoming.map(r=>[esc(r.symbol),esc(r.date),esc(r.hour||'—'),dol(r.epsEstimate),bill(r.revenueEstimate)])):blank('No upcoming events returned for this company.'))+'<h3 class="quote-subhead">Historical EPS surprises</h3>'+(history.length?table(['Symbol','Period','Actual','Estimate','Surprise','Surprise %'],history.map(r=>[esc(r.symbol),esc(r.period),dol(r.actual),dol(r.estimate),dol(r.surprise),pct(r.surprisePercent)])):blank('No EPS surprise data returned for this company.'))+'<div class="m">Finnhub free-tier coverage varies. Calendar EPS and revenue may be adjusted/non-GAAP.</div>';
 }

 function valuationHistory(){
  const h=obj('valuation-history')[historyId]||[];return h.length?table(['Observed','Provider quote time','Market cap','P/E','P/S','P/B','P/FCF','EV/EBITDA'],h.slice(-60).reverse().map(x=>[esc(dt(x.at)),esc(dt(x.time*1000)),fin(x.marketCap)?bill(x.marketCap*1e6):'—',...['pe','ps','pb','pfcf','evEbitda'].map(k=>mul(x[k]))])):blank('History starts when a quote and fundamentals are received. No synthetic backfill.');
 }
 const companySection=(title,body)=>'<section class="company-financial-block"><div class="ph"><h2>'+esc(title)+'</h2></div><div class="pb">'+body+'</div></section>';
 const selectedProfile=()=>['lab','cloud','memory'].includes(st.sec)?st.sel[st.sec]:null;
 window.neoCompanyFinancials=(id,mode)=>{
  secId=historyId=id;
  period=mode==='quarterly'?'quarterly':'annual';
  if(!ids.includes(id)&&!nonUS.includes(id)){
   return companySection('Financial statements',blank('Standardized statements are not available for this company through the connected data providers. See the sourced financial record above.')+(COVERAGE_IR[id]?safeLink(COVERAGE_IR[id],'Investor relations'):''));
  }
  const annualQuarterly='<div class="period-control"><span class="m">Statement period</span><div class="period-switch" role="group" aria-label="Financial statement period">'+['annual','quarterly'].map(k=>'<button type="button" data-sec-period="'+k+'" aria-pressed="'+(period===k)+'">'+(k==='annual'?'Annual':'Quarterly')+'</button>').join('')+'</div></div>';
  const controls='<div class="market-formhead">'+annualQuarterly+'<label>Statement<select id="sec-statement">'+[['income','Income statement'],['balance','Balance sheet'],['cash','Cash flow']].map(([k,l])=>'<option value="'+k+'" '+(statement===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+(ids.includes(id)?loadBtn('sec-load','Load / refresh filings'):'')+loadBtn('sec-csv','Export statement CSV')+'</div>';
  return companySection('Financial statements · '+(nonUS.includes(id)?'Issuer reports':'SEC EDGAR'),controls+'<div id="sec-output">'+financialOutput()+'</div>')+
   companySection('Recent filings','<div id="filing-output">'+filingsOutput()+'</div>')+
   (ids.includes(id)?companySection('Earnings calendar and surprises','<div id="earn-output">'+earningsOutput()+'</div>')+
   companySection('Historical valuation observations',loadBtn('history-export','Export history CSV')+'<div id="value-history">'+valuationHistory()+'</div><div class="m">Recorded at the time of each quote/calculation; ratios can change with new or manually updated fundamentals. Not reconstructed historical ratios.</div>'):'');
 };

 const categories=['Power','Capex','Funding','Valuation','GPU capacity','GPU utilisation','Construction','Demand','Memory products'];
 function industryRows(){
  const inherited=D.filter(r=>categories.includes(r[1])).map(r=>({id:r[0],category:r[1],metric:r[2],date:r[3],value:r[4],source:S[r[8]]?.[1],label:S[r[8]]?.[0]||'Source',note:r[7],confidence:r[6]+(ADDED_COMPANIES.some(x=>x[0]===r[0])?' · issuer disclosure':' · inherited'),key:null}));
  return [...arr('industry-observations'),...inherited].filter(r=>(!industryCat||r.category===industryCat)&&(!industryCompany||r.id===industryCompany));
 }
 function industryOutput(){const r=industryRows();return (r.length?table(['Company','Metric / category','Period','Value','Evidence','Actions'],r.map(x=>[esc(name(x.id)),esc(x.metric)+'<span class="sub">'+esc(x.category)+'</span>',esc(x.date),esc(x.value),safeLink(x.source,x.label||'Source')+'<span class="sub">'+esc(x.confidence||'Manual')+' · '+esc(x.note||'')+'</span>',x.key?'<button data-delete-industry="'+esc(x.key)+'">Remove</button>':'—'])):blank('No sourced observations for this filter. Add a verified observation below.'))}
 const priceSources=[['OpenAI','https://openai.com/api/pricing/'],['Anthropic','https://www.anthropic.com/pricing'],['DeepSeek','https://api-docs.deepseek.com/quick_start/pricing/'],['Google Gemini','https://ai.google.dev/gemini-api/docs/pricing'],['Mistral','https://mistral.ai/pricing'],['Cohere','https://cohere.com/pricing']];
 function modelOutput(){const prices=arr('model-prices');return (prices.length?table(['Provider / model','Input $/M','Output $/M','Scenario cost','Date / source','Action'],prices.map(p=>[esc(p.provider+' · '+p.model),dol(p.input),dol(p.output),dol(p.input*modelTokenIn+p.output*modelTokenOut),esc(p.date)+' · '+safeLink(p.source,'Pricing page'),'<button data-delete-model="'+esc(p.key)+'">Remove</button>'])):blank('Enter current prices from the official pricing pages. No unverified or API-purchased prices are prefilled.'))+'<div class="m">Official pricing references: '+priceSources.map(([n,u])=>safeLink(u,n)).join(' · ')+'</div>'}
 function industryPage(){return panel('Industry intelligence tracker','<div class="market-formhead"><label>Metric<select id="industry-cat"><option value="">All metrics</option>'+categories.map(k=>'<option '+(k===industryCat?'selected':'')+'>'+k+'</option>').join('')+'</select></label><label>Company<select id="industry-company"><option value="">All companies</option>'+CO.map(c=>'<option value="'+c[0]+'" '+(industryCompany===c[0]?'selected':'')+'>'+esc(c[1])+'</option>').join('')+'</select></label>'+loadBtn('industry-export','Export observations')+'<button data-tab="infrastructure">Data-centre directory</button></div><div id="industry-rows">'+industryOutput()+'</div>'+note('Power, GPU counts, utilisation, contractual capacity, guidance and funding estimates differ in scope. Keep source and reporting date with every observation. Existing figures are inherited historical research, not newly verified.')+
  '<form id="industry-form" method="post"><h3 class="quote-subhead">Record a sourced capacity, funding or pricing observation</h3><div class="fields"><label>Company<select name="company">'+select('coreweave',true)+'</select></label><label>Category<select name="category">'+categories.map(k=>'<option>'+k+'</option>').join('')+'</select></label><label>Metric / definition<input name="metric" maxlength="120" required placeholder="e.g. deployed H100 equivalent"></label><label>Observed value and unit<input name="value" maxlength="100" required placeholder="e.g. 12,000 GPU"></label><label>As-of date<input name="date" type="date" required value="'+today()+'"></label><label>Source URL (HTTPS)<input name="source" type="url" required placeholder="https://…"></label><label>Scope / caveat<input name="note" maxlength="300"></label></div><button class="action" type="submit">Save observation</button><span id="industry-msg" class="m"></span></form>')+
 panel('AI model pricing benchmark','<div class="fields"><label>Input tokens (millions)<input id="model-in" type="number" min="0" step="any" value="'+modelTokenIn+'"></label><label>Output tokens (millions)<input id="model-out" type="number" min="0" step="any" value="'+modelTokenOut+'"></label></div><div id="model-rows">'+modelOutput()+'</div><form id="model-form" method="post"><div class="fields"><label>Provider<input name="provider" maxlength="60" required></label><label>Model / pricing tier<input name="model" maxlength="100" required></label><label>USD input / million tokens<input name="input" type="number" min="0" step="any" required></label><label>USD output / million tokens<input name="output" type="number" min="0" step="any" required></label><label>As-of date<input name="date" type="date" value="'+today()+'" required></label><label>Official pricing URL<input name="source" type="url" required></label></div><button type="submit" class="action">Add model pricing</button></form><div class="m">This compares publicly posted prices only; it does not call or purchase any AI API. Use like-for-like cache and service tiers.</div>')}
 function qArgs(){return {revenue:qInputs.revenue,growth:qInputs.growth/100,margin:qInputs.margin/100,wacc:qInputs.wacc/100,terminal:qInputs.terminal/100,debt:qInputs.debt,shares:qInputs.shares}}
 function quantOutput(){
  const input=qArgs(),v=M.dcf(input),q=apiQuote(quantId),reverse=M.reverse(input,q?.price);
  if(!v)return note('Enter valid inputs: positive revenue and shares, WACC above terminal growth, growth above −100%.');
  const scenario=(g,m)=>M.dcf({...input,growth:Math.max(-.95,input.growth+g),margin:input.margin+m});
  const scenarios=[['Bear',scenario(-.10,-.05)],['Base',v],['Bull',scenario(.10,.05)]];
  const waccs=[-2,-1,0,1,2].map(x=>input.wacc+x/100),growths=[-1,-.5,0,.5,1].map(x=>input.terminal+x/100);
  return '<div class="market-kpis">'+stat('Equity value',dol(v.equity)+'B','Hypothetical')+stat('Value / share',dol(v.price),'USD')+stat('Latest quote',dol(q?.price),q?quoteTime(q.time):'Finnhub required')+stat('Reverse DCF growth',fin(reverse)?pct(reverse*100):'—','Required constant revenue CAGR')+'</div><h3 class="quote-subhead">Bear / base / bull</h3>'+table(['Scenario','Equity value ($B)','Value per share'],scenarios.map(([l,r])=>[l,dol(r?.equity),dol(r?.price)]))+'<h3 class="quote-subhead">Sensitivity · equity value per share</h3>'+table(['WACC / terminal g',...growths.map(x=>pct(x*100))],waccs.map(w=>[pct(w*100),...growths.map(g=>dol(M.dcf({...input,wacc:w,terminal:g})?.price))]))+'<h3 class="quote-subhead">Five-year forecast ($B)</h3>'+table(['Year','Revenue','FCF','Present value'],v.flows.map(r=>[r.year,dol(r.revenue),dol(r.fcf),dol(r.pv)]))+note('Scenario assumptions are hypothetical. Five-year cash flows use constant growth and FCF margin; terminal value uses a perpetuity. Reverse DCF solves for revenue growth with all other assumptions fixed, not a forecast.');
 }
 function riskOutput(){
  const h=obj('price-history'),returns=Object.fromEntries(ids.map(id=>[id,M.dailyReturns(h[id]||[])]));
  const p=market().positions,weights=p.reduce((a,x)=>{const q=apiQuote(x.id);if(q)a[x.id]=(a[x.id]||0)+x.qty*q.price;return a},{}),sum=Object.values(weights).reduce((a,b)=>a+b,0);
  const coverage=ids.map(id=>[sym(id),returns[id].length,fin(M.volatility(returns[id].map(x=>x.r)))?pct(M.volatility(returns[id].map(x=>x.r))*100):'—',sum&&weights[id]?pct(weights[id]/sum*100):'—']);
  return table(['Stock','Return observations','Observed return volatility','Current priced weight'],coverage)+'<h3 class="quote-subhead">Return correlation · matching observation intervals</h3>'+table(['Stock',...ids.map(sym)],ids.map(id=>[sym(id),...ids.map(other=>{const c=M.corr(returns[id],returns[other]);return f(c.value,2)+'<span class="sub">n='+c.n+'</span>'})]))+
  note('Uses the most recent locally recorded quote per UTC date, not official daily closes. Compare only matching return intervals; minimum five observations. Volatility is per observed interval, not annualised. Missing quotes and insufficient history are shown as unavailable. Portfolio weights cover priced holdings only.');
 }
 function rankingOutput(){const values=market().values,h=obj('price-history');const rows=ids.map(id=>({id,pe:values[id]?.pe,ps:values[id]?.ps,change:apiQuote(id)?.changePercent,risk:M.volatility(M.dailyReturns(h[id]||[]).map(x=>x.r))}));const ranked=M.ranking(rows,rankWeights);
 return ranked.length?table(['Rank','Company','Relative score','P/E','P/S','Daily change'],ranked.map((r,i)=>{const x=rows.find(x=>x.id===r.id);return [i+1,esc(sym(r.id)),f(r.score,1),mul(x.pe),mul(x.ps),pct(x.change)]}))+note('Percentile ranks among complete rows only; lower P/E, P/S and risk rank higher, higher daily change ranks higher. Weights are user-defined, not a buy/sell recommendation.'):blank('No stocks have all positively weighted inputs. Set a missing metric weight to zero or connect/load the data.');
 }
 function quantPage(){return panel('Advanced DCF and reverse valuation','<div class="market-formhead"><label>Company for quote comparison<select id="quant-id">'+select(quantId)+'</select></label>'+loadBtn('quant-fill','Use available SEC / API inputs')+'</div><div class="fields">'+[['revenue','Starting revenue ($B)'],['growth','Revenue growth (%)'],['margin','FCF margin (%)'],['wacc','WACC (%)'],['terminal','Terminal growth (%)'],['debt','Net debt ($B)'],['shares','Shares outstanding (billions)']].map(([k,l])=>'<label>'+l+'<input data-quant="'+k+'" type="number" step="any" value="'+qInputs[k]+'"></label>').join('')+'</div><div id="quant-results">'+quantOutput()+'</div>')+panel('Portfolio risk & correlations','<div id="quant-risk">'+riskOutput()+'</div>')+panel('Custom stock ranking','<div class="fields">'+[['pe','P/E weight (lower better)'],['ps','P/S weight (lower better)'],['change','Day change weight (higher better)'],['risk','Observed risk weight (lower better)']].map(([k,l])=>'<label>'+l+'<input data-rank="'+k+'" type="number" min="0" step="1" value="'+rankWeights[k]+'"></label>').join('')+'</div><div id="rank-results">'+rankingOutput()+'</div>')}
 function observations(id){return pts(id).map(r=>({metric:r[2],value:r[4],date:r[3],note:r[7],source:S[r[8]]?.[1]}))}
 function evidenceReport(id,q){
  const query=q.toLowerCase(),terms=query.split(/\W+/).filter(x=>x.length>3),obs=observations(id),matched=terms.length?obs.filter(r=>terms.some(t=>(r.metric+' '+r.note+' '+r.value).toLowerCase().includes(t))):obs;
  const live=apiQuote(id),v=market().values[id],s=secData[id],annual=s?.annual?.at(-1);
  const lines=['# '+name(id)+' — research evidence','Generated '+new Date().toLocaleString(),'','Question: '+(q||'Company overview'),'','## Current market data',live?'Finnhub quote: '+dol(live.price)+'; change '+pct(live.changePercent)+'; provider time '+quoteTime(live.time):'No connected quote.'];
  if(v)lines.push('Market cap: '+(fin(v.marketCap)?bill(v.marketCap*1e6):'Unavailable')+'; P/E '+mul(v.pe)+'; P/S '+mul(v.ps));
  if(annual)lines.push('SEC financial period '+annual.end+': revenue '+bill(annual.fields.revenue)+', operating income '+bill(annual.fields.operating)+', FCF '+bill(annual.fields.fcf)+'. SEC source: https://www.sec.gov/edgar/browse/?CIK='+Number(s.cik));
  lines.push('','## Matching historical observations');
  for(const row of matched.slice(0,20))lines.push('- '+row.metric+': '+row.value+' ('+row.date+'). '+(row.note||'')+' Source: '+(row.source||'unavailable'));
  if(!matched.length)lines.push('No matching research observations. Try revenue, funding, capex, power, loss or valuation; load SEC filings for actual data.');
  lines.push('','## Research questions / risks','- Check whether the revenue, valuation, capacity and profit measures are comparable across periods.','- Verify financing, dilution, capital intensity, and source recency in primary filings.','- Validate assumptions before forming an investment thesis.','','Local rules-based evidence retrieval. Historical observations inherited and not independently verified. Not a recommendation.');
  return lines.join('\n');
 }
 const topics={Revenue:/revenue|sales|arr|bookings|backlog/i,Profitability:/margin|profit|loss|ebitda|earnings/i,Capex:/capital expenditure|capex|data cent[er]+|gpu|power|capacity/i,Financing:/debt|equity|liquidity|cash|funding/i,Guidance:/guidance|outlook|forecast|expect|project|target/i,Risk:/risk|constraint|challenge|competition|delay/i};
 function transcriptAnalysis(){
  const sentences=t=>t.split(/(?<=[.!?])\s+|\n+/).map(x=>x.trim()).filter(x=>x.length>15).slice(0,2500);
  const now=sentences(transcript),prior=sentences(priorTranscript);
  if(!now.length)return 'Paste a current transcript or earnings excerpt first. Text stays in your browser.';
  const out=['# Earnings text analysis (extractive)','Selected company: '+name(analystId),'Current sentences analysed: '+now.length+(prior.length?', previous: '+prior.length:''),''];
  for(const [label,re] of Object.entries(topics)){
   const a=now.filter(s=>re.test(s)),b=prior.filter(s=>re.test(s));
   out.push('## '+label+' — '+a.length+' matching sentences'+(prior.length?' (previous '+b.length+')':''));
   const sample=a.filter(x=>/\d/.test(x)).slice(0,3);for(const x of (sample.length?sample:a.slice(0,2)))out.push('- '+x.slice(0,380));
   if(!a.length)out.push('- No matches.');
  }
  out.push('','Counts are keyword matches, not semantic conclusions; compare original passages. No paid model or external text transmission.');return out.join('\n');
 }
 function briefText(){
  const lines=['# Neo daily research brief','Prepared '+new Date().toLocaleString(),'','## Latest market quotes'];
  const quotes=bg?.quotes?.length?bg.quotes:ids.map(id=>apiQuote(id)).filter(Boolean);
  for(const r of quotes)lines.push('- '+r.symbol+': '+dol(r.price)+' ('+pct(r.changePercent)+'); '+quoteTime(r.time));
  if(!quotes.length)lines.push('No quotes received.');
  lines.push('','## Upcoming earnings');for(const r of earnings?.upcoming||[])lines.push('- '+r.symbol+' '+r.date+' '+(r.hour||'')+' · EPS estimate '+dol(r.epsEstimate));
  lines.push('','## SEC filings');for(const r of bg?.filings||[])lines.push('- '+r.symbol+' '+r.form+' · '+r.date+' '+r.url);if(!bg?.filings?.length)lines.push('No recent filings returned by the latest background check.');
  lines.push('','## Recent price alerts');for(const r of bg?.triggered||[])lines.push('- '+r.symbol+' '+dol(r.price)+' '+(r.direction==='above'?'≥':'≤')+' '+dol(r.target));
  lines.push('','Sources: Finnhub, public SEC EDGAR. Quote times are provider timestamps; changes may refer to last close.');return lines.join('\n');
 }
 function resultArea(){return '<textarea id="analyst-result" class="analyst-output" aria-label="Editable research output" placeholder="Research output appears here…">'+esc(analystOutput)+'</textarea><div class="market-actions">'+loadBtn('analyst-copy','Copy output')+loadBtn('analyst-export','Download Markdown')+loadBtn('analyst-save','Save research draft')+'<span id="analyst-msg" class="m"></span></div>'}
 function draftList(){const d=arr('research-drafts');return d.length?table(['Saved draft','Date','Actions'],d.slice().reverse().map(x=>[esc(x.title),esc(dt(x.at)),'<button data-load-draft="'+esc(x.key)+'">Open</button> <button data-delete-draft="'+esc(x.key)+'">Remove</button>'])):blank('No saved reports.')}
 function analystPage(){return panel('Research analyst · local evidence assistant','<div class="market-formhead"><label>Company<select id="analyst-id">'+select(analystId,true)+'</select></label>'+loadBtn('analyst-report','Generate research memo')+loadBtn('analyst-brief','Generate daily briefing')+'</div><label class="research-label">Ask about the selected company<input id="analyst-question" value="'+esc(question)+'" placeholder="e.g. What is CoreWeave’s capex guidance?"></label><div class="market-actions">'+loadBtn('analyst-ask','Find relevant evidence')+loadBtn('analyst-sec','Load SEC evidence')+'</div><div class="m">Rules-based retrieval and report drafting; not a generative AI model. No paid API is required. The memo includes source links and flags information gaps.</div>')+panel('Earnings transcript and reported changes','<div class="two-fields"><label>Current earnings transcript / excerpt<textarea id="transcript-current" maxlength="100000" placeholder="Paste public earnings text">'+esc(transcript)+'</textarea></label><label>Previous transcript (optional)<textarea id="transcript-prior" maxlength="100000" placeholder="Paste prior earnings text">'+esc(priorTranscript)+'</textarea></label></div><div class="market-actions">'+loadBtn('analyst-transcript','Extract key topics & numeric statements')+'</div>')+panel('Research output','<div id="analyst-output">'+resultArea()+'</div>')+panel('Saved research drafts','<div id="draft-list">'+draftList()+'</div>')}
 const SYNC_KEYS=['watch','notes','portfolio-positions','price-alerts','price-alert-log','manual-fundamentals','industry-observations','model-prices','research-drafts','valuation-history','portfolio-history'];
 function localPayload(){const d={};for(const k of SYNC_KEYS){const defaultVal=['notes','manual-fundamentals','valuation-history'].includes(k)?{}:[];d[k]=saved(k,defaultVal)}return d}
 const canon=d=>JSON.stringify(Object.fromEntries(SYNC_KEYS.map(k=>[k,d?.[k]??(['notes','manual-fundamentals','valuation-history'].includes(k)?{}:[])])));
 function applyCloud(data,revision){
  if(!data)return;for(const k of SYNC_KEYS)if(Object.hasOwn(data,k))persist(k,data[k]);
  watch=arr('watch').filter(id=>byId[id]);notes=obj('notes');window.neoReloadMarketLocal?.();syncRevision=revision;lastSynced=canon(localPayload());persist('sync-revision',syncRevision);persist('sync-baseline',lastSynced);refreshResearch();
 }
 async function checkCloud(){
  if(syncBusy)return;syncBusy=true;cloudStatus='Checking signed-in cloud storage…';refreshResearch();
  try{const res=await fetch('/api/cloud-sync',{cache:'no-store'}),j=await res.json();if(!res.ok)throw Error(j.error||'Cloud unavailable');cloud=j;cloudStatus=j.revision?'Cloud revision '+j.revision+' · '+dt(j.updatedAt):'No cloud workspace yet. Upload local data to start.'}
  catch(e){cloudStatus=e.message}finally{syncBusy=false;refreshResearch()}
 }
 async function pushCloud(auto=false){
  if(syncBusy)return;syncBusy=true;cloudStatus='Saving private cloud workspace…';refreshResearch();
  try{
   const p=localPayload(),snapshot=canon(p);
   const base=auto?syncRevision:(cloud?.revision??syncRevision);
   const res=await fetch('/api/cloud-sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:base,data:p})}),j=await res.json();if(!res.ok)throw Error(j.error||'Sync unavailable');
   syncRevision=j.revision;cloud={...j,data:p};lastSynced=snapshot;persist('sync-revision',syncRevision);persist('sync-baseline',lastSynced);cloudStatus='Synced revision '+j.revision+' · '+dt(j.updatedAt);
  }catch(e){cloudStatus=e.message;if(auto){autoSync=false;persist('sync-enabled',false)}}
  finally{syncBusy=false;refreshResearch()}
 }
 async function autoCycle(){
  if(!autoSync||syncBusy||document.hidden)return;
  // Automatically pull only when there are no local unsynced edits. Never overwrite concurrent changes.
  try{const res=await fetch('/api/cloud-sync',{cache:'no-store'}),j=await res.json();if(!res.ok)throw Error(j.error||'Cloud unavailable');cloud=j;
   const changed=canon(localPayload())!==lastSynced;
   if(j.revision!==syncRevision){
    if(changed){autoSync=false;persist('sync-enabled',false);cloudStatus='Conflict: both local and cloud changed. Use the explicit upload/download controls.';refreshResearch();return}
    applyCloud(j.data,j.revision);cloudStatus='Cloud changes downloaded · revision '+j.revision;refreshResearch();
   }else if(changed)await pushCloud(true);
  }catch(e){cloudStatus=e.message;refreshResearch()}
 }
 function cloudOutput(){
  const n=cloud?.revision??'—';return '<div class="market-status-line"><span>'+esc(cloudStatus)+'</span><span class="m">Cloud revision '+n+' · Local baseline '+syncRevision+'</span></div><div class="market-actions">'+loadBtn('cloud-check','Check cloud')+loadBtn('cloud-push','Upload local workspace')+loadBtn('cloud-pull','Download cloud workspace')+'<label class="checkline"><input id="cloud-auto" type="checkbox" '+(autoSync?'checked':'')+'> Auto-sync while open (30 seconds)</label></div>'+note('Upload replaces the saved cloud workspace at the checked revision; Download replaces the browser workspace. Export a backup first when resolving conflicts. Auto-sync stops on conflicting edits. API keys are never included. Holdings and watchlists are private to your signed-in account. To monitor price alerts in the background, save alerts to cloud via upload/auto-sync.');
 }
 async function loadBackground(run=false){
  bgStatus=run?'Checking market and recent filings…':'Loading background status…';refreshResearch();
  try{const r=await fetch('/api/background',{method:run?'POST':'GET',cache:'no-store'}),j=await r.json();if(!r.ok)throw Error(j.error||'Background unavailable');bg=j;bgStatus=j.updatedAt?'Last check '+dt(j.updatedAt):'No unattended check has run yet.';if(run&&autoSync)autoCycle()}
  catch(e){bgStatus=e.message}finally{refreshResearch()}
 }
 function bgOutput(){
  return '<div class="market-status-line"><span>'+esc(bgStatus)+'</span><span class="m">'+(bg?.quoteCount??0)+' quotes · '+(bg?.filings?.length??0)+' recent filings · '+(bg?.triggered?.length??0)+' triggered alerts in latest check</span></div><div class="market-actions">'+loadBtn('background-read','Read latest check')+loadBtn('background-run','Run check now')+loadBtn('background-brief','Open research brief')+'</div>'+((bg?.triggered||[]).length?table(['Alert','Price','Target','Quote time'],bg.triggered.map(a=>[esc(a.symbol||a.id),dol(a.price),dol(a.target),esc(dt(a.time*1000))])):'')+note('Hourly background checks use the hosted Finnhub secret. They evaluate cloud-synced alerts only, are not exchange streaming, and update the shared brief. The scheduler must be configured; a saved check timestamp proves actual execution.');
 }
 function hubPage(){return panel('Private workspace sync','<div id="cloud-output">'+cloudOutput()+'</div>')+panel('Scheduled research and background alerts','<div id="bg-output">'+bgOutput()+'</div>')+panel('Research exports and backups','<div class="market-actions">'+loadBtn('export-json','Download workspace JSON')+loadBtn('export-portfolio','Portfolio CSV (Excel)')+loadBtn('export-watch','Watchlist CSV (Excel)')+loadBtn('export-alerts','Alerts CSV (Excel)')+loadBtn('export-prices','Recorded quotes CSV (Excel)')+'</div><div class="m">CSV files open in Excel or Sheets. Exports include source inputs and local records, never your API key. SEC statements and valuation history can be exported directly from company profiles; industry observations from AI Intel.</div>')+panel('Free data and refresh policy','<div class="note">Finnhub server secret is managed through private hosting settings. Quotes refresh once per minute while open; fundamentals and earnings every six hours; SEC on request with six-hour cache. No paid market data, model, transcript or broker API. Background scheduler frequency is shown by its saved schedule in ChatGPT.</div>')}
 const views={industry:industryPage,quant:quantPage,analyst:analystPage,hub:hubPage};
 function refreshResearch(){
  if(selectedProfile()===secId&&(ids.includes(secId)||nonUS.includes(secId))){update('sec-output',financialOutput());update('filing-output',filingsOutput());update('earn-output',earningsOutput());update('value-history',valuationHistory())}
  if(st.sec==='industry'){update('industry-rows',industryOutput());update('model-rows',modelOutput())}
  if(st.sec==='quant'){update('quant-results',quantOutput());update('quant-risk',riskOutput());update('rank-results',rankingOutput())}
  if(st.sec==='analyst')update('draft-list',draftList());
  if(st.sec==='hub'){update('cloud-output',cloudOutput());update('bg-output',bgOutput())}
 }
 render=function(){
  if(!sourcePages.has(st.sec)){originalRender();const id=selectedProfile();if(id&&ids.includes(id)&&!secData[id]&&!secBusy[id]&&!secErrors[id])fetchSec(id);return}
  const names={lab:'AI Labs',cloud:'Cloud & Compute',memory:'Memory',compare:'Compare',data:'Data Explorer',valuation:'Valuation',infrastructure:'Infrastructure',workspace:'Workspace'};
  $('#tabs').innerHTML=TABS.map(t=>'<button data-tab="'+t[0]+'" aria-pressed="'+(st.sec===t[0])+'">'+esc(names[t[0]]||t[1])+'</button>').join('');
  const t=pageDefs[st.sec];$('#headline').innerHTML='<h2>'+t[0]+'</h2><p>'+t[1]+'</p>';$('#view').innerHTML=views[st.sec]();
  $('.snapshot-label').innerHTML='<span>RESEARCH TOOLS</span><small>Source-aware · free data</small>';
  if(st.sec==='hub'&&!cloud&&!syncBusy&&cloudStatus==='Cloud not checked'){checkCloud();loadBackground()}
 };
 window.neoEarnings=(data,status)=>{earnings=data;earnStatus=status;refreshResearch()};
 window.neoResearchUpdate=()=>{
  const h=obj('valuation-history'),v=market().values,before=JSON.stringify(h);
  for(const id of ids){const q=apiQuote(id),r=v[id];if(!q||!r||!Object.values(r).some(x=>fin(x)))continue;
   let a=Array.isArray(h[id])?h[id]:[],obs={time:q.time,...r},prev=a.at(-1);
   if(!prev||Object.keys(obs).some(k=>obs[k]!==prev[k])){a.push({...obs,at:Date.now()});h[id]=a.slice(-300)}
  }
  if(JSON.stringify(h)!==before)persist('valuation-history',h);refreshResearch();
 };
 function csvEscape(v){let x=String(v??'');if(/^[=+\-@\t\r]/.test(x)&&!/^[-+]?\d+(\.\d+)?$/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'}
 function download(filename,content,type='text/csv;charset=utf-8'){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const csv=(filename,rows)=>download(filename,rows.map(r=>r.map(csvEscape).join(',')).join('\n'));
 function exportHistory(){csv(sym(historyId)+'-valuation-history.csv',[['Observed','Quote time','Market cap USD M','P/E','P/S','P/B','P/FCF','EV/EBITDA'],...(obj('valuation-history')[historyId]||[]).map(r=>[dt(r.at),dt(r.time*1000),r.marketCap,r.pe,r.ps,r.pb,r.pfcf,r.evEbitda])])}
 function analystResult(t){analystOutput=t;update('analyst-output',resultArea());$('#analyst-output')?.scrollIntoView({behavior:'smooth',block:'nearest'})}
 function https(s){try{return new URL(s).protocol==='https:'}catch{return false}}
 const uid=()=>crypto.randomUUID();
 document.addEventListener('change',e=>{const a=e.target,id=a.id;
  if(id==='sec-statement'){statement=a.value;refreshResearch()}
  if(id==='industry-cat'){industryCat=a.value;refreshResearch()}
  if(id==='industry-company'){industryCompany=a.value;refreshResearch()}
  if(id==='quant-id'){quantId=a.value;refreshResearch()}
  if(id==='analyst-id'){analystId=a.value}
  if(id==='cloud-auto'){if(a.checked&&cloud?.revision===syncRevision&&lastSynced===canon(localPayload())){autoSync=true;persist('sync-enabled',true);cloudStatus='Auto-sync enabled'}else if(a.checked){cloudStatus='Upload or download to establish a synced baseline first';a.checked=false}else{autoSync=false;persist('sync-enabled',false);cloudStatus='Auto-sync paused'}refreshResearch()}
 });
 document.addEventListener('input',e=>{const a=e.target,id=a.id;
  if(id==='model-in'||id==='model-out'){const v=a.valueAsNumber;if(!fin(v)||v<0)return;if(id==='model-in')modelTokenIn=v;else modelTokenOut=v;update('model-rows',modelOutput())}
  if(a.dataset.quant){qInputs[a.dataset.quant]=a.valueAsNumber;update('quant-results',quantOutput())}
  if(a.dataset.rank){rankWeights[a.dataset.rank]=a.valueAsNumber;update('rank-results',rankingOutput())}
  if(id==='analyst-question')question=a.value;
  if(id==='transcript-current')transcript=a.value;
  if(id==='transcript-prior')priorTranscript=a.value;
  if(id==='analyst-result')analystOutput=a.value;
 });
 document.addEventListener('submit',e=>{
  const form=e.target,id=form.getAttribute('id');if(!['industry-form','model-form'].includes(id))return;e.preventDefault();if(!form.reportValidity())return;
  const data=new FormData(form),get=k=>String(data.get(k)||'').trim();
  if(!https(get('source'))){alert('Enter an HTTPS source URL.');return}
  if(id==='industry-form'){const a=arr('industry-observations');a.unshift({key:uid(),id:get('company'),category:get('category'),metric:get('metric'),value:get('value'),date:get('date'),source:get('source'),note:get('note'),confidence:'Manual sourced observation'});persist('industry-observations',a);form.reset();refreshResearch();$('#industry-msg').textContent='Observation saved'}
  if(id==='model-form'){const input=Number(get('input')),output=Number(get('output'));if(!fin(input)||!fin(output)||input<0||output<0)return;const a=arr('model-prices');a.push({key:uid(),provider:get('provider'),model:get('model'),input,output,date:get('date'),source:get('source')});persist('model-prices',a);form.reset();refreshResearch()}
 });
 document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const id=b.id;
  if(b.dataset.secPeriod&&selectedProfile()&&['annual','quarterly'].includes(b.dataset.secPeriod)){st.periods[st.sec]=b.dataset.secPeriod;st.ch='';render();return}
  if(id==='sec-load')fetchSec(secId,true);
  if(id==='sec-csv'){if(nonUS.includes(secId)){const r=statement==='income'?fiscalRows(secId,period):[];csv(sym(secId)+'-'+period+'-'+statement+'.csv',[['Period','End','Currency','Revenue billions','Revenue scope','Operating income billions','Operating scope','Net income billions','Source'],...r.map(x=>[x[2],x[3],x[4],x[5],x[6],x[7],x[8],x[9],S[x[10]][1]])]);return}const r=secData[secId]?.[period]||[];csv(sym(secId)+'-'+period+'-'+statement+'.csv',[['Metric',...r.map(x=>x.end)],...(statement==='income'?income:statement==='balance'?balance:cash).map(([k,l])=>[l,...r.map(x=>x.fields[k])])])}
  if(id==='history-export')exportHistory();
  if(id==='industry-export')csv('neo-ai-industry.csv',[['Company','Category','Metric','Date','Value','Source','Scope'],...industryRows().map(r=>[name(r.id),r.category,r.metric,r.date,r.value,r.source,r.note])]);
  if(b.dataset.deleteIndustry){persist('industry-observations',arr('industry-observations').filter(r=>r.key!==b.dataset.deleteIndustry));refreshResearch()}
  if(b.dataset.deleteModel){persist('model-prices',arr('model-prices').filter(r=>r.key!==b.dataset.deleteModel));refreshResearch()}
  if(id==='quant-fill'){
   const r=secData[quantId]?.annual?.at(-1)?.fields,fields=market().fields[quantId]||{};
   if(fin(r?.revenue)&&r.revenue>0)qInputs.revenue=r.revenue/1e9;
   if(fin(r?.fcf)&&r.revenue>0)qInputs.margin=r.fcf/r.revenue*100;
   if(fin(r?.debt)&&fin(r?.cash))qInputs.debt=(r.debt-r.cash)/1e9;
   if(fin(fields.sharesM)&&fields.sharesM>0)qInputs.shares=fields.sharesM/1000;
   render();if(!r){fetchSec(quantId);alert('Loading SEC facts. Click again when the financial data has loaded. Existing assumptions are retained for missing values.')}
  }
  if(id==='analyst-ask')analystResult(evidenceReport(analystId,question));
  if(id==='analyst-report')analystResult(evidenceReport(analystId,''));
  if(id==='analyst-transcript')analystResult(transcriptAnalysis());
  if(id==='analyst-sec'&&ids.includes(analystId)){await fetchSec(analystId,true);analystResult(evidenceReport(analystId,question))}
  if(id==='analyst-brief'){await loadBackground();analystResult(briefText())}
  if(id==='analyst-copy'){try{await navigator.clipboard.writeText(analystOutput);$('#analyst-msg').textContent='Copied'}catch{$('#analyst-result').select();$('#analyst-msg').textContent='Select and copy manually'}}
  if(id==='analyst-export')download('neo-research-report.md',analystOutput,'text/markdown');
  if(id==='analyst-save'){if(!analystOutput.trim())return;const a=arr('research-drafts');a.push({key:uid(),title:analystOutput.split('\n')[0].replace(/^#+\s*/, '').slice(0,100),at:Date.now(),text:analystOutput.slice(0,100000)});persist('research-drafts',a.slice(-25));refreshResearch();$('#analyst-msg').textContent='Saved'}
  if(b.dataset.loadDraft){const r=arr('research-drafts').find(x=>x.key===b.dataset.loadDraft);if(r)analystResult(r.text)}
  if(b.dataset.deleteDraft){persist('research-drafts',arr('research-drafts').filter(x=>x.key!==b.dataset.deleteDraft));refreshResearch()}
  if(id==='cloud-check')checkCloud();
  if(id==='cloud-push'){if(!cloud){await checkCloud();if(!cloud)return}if(cloud.revision>0&&!confirm('Upload will replace the current saved cloud workspace at its checked revision. Continue?'))return;pushCloud()}
  if(id==='cloud-pull'){if(!cloud){await checkCloud();if(!cloud)return}if(!cloud.data){cloudStatus='No cloud data to download';refreshResearch();return}if(confirm('Replace local workspace with the checked cloud revision? Export local backup first if needed.')){applyCloud(cloud.data,cloud.revision);cloudStatus='Cloud workspace downloaded';refreshResearch()}}
  if(id==='background-read')loadBackground();
  if(id==='background-run')loadBackground(true);
  if(id==='background-brief'){await loadBackground();analystOutput=briefText();open('analyst')}
  if(id==='export-json')download('neo-workspace-backup.json',JSON.stringify({...localPayload(),'price-history':obj('price-history')},null,2),'application/json');
  if(id==='export-portfolio')csv('neo-portfolio.csv',[['Company','Shares','Avg cost USD','Latest quote USD','Market value USD'],...market().positions.map(p=>[sym(p.id),p.qty,p.cost,apiQuote(p.id)?.price,apiQuote(p.id)?p.qty*apiQuote(p.id).price:null])]);
  if(id==='export-watch')csv('neo-watchlist.csv',[['Company','Ticker'],...arr('watch').map(id=>[name(id),sym(id)])]);
  if(id==='export-alerts')csv('neo-alerts.csv',[['Company','Direction','Target','Enabled','Triggered'],...arr('price-alerts').map(a=>[sym(a.id),a.direction,a.target,a.enabled,a.fired])]);
  if(id==='export-prices')csv('neo-recorded-quotes.csv',[['Ticker','Quote time','Price USD'],...Object.entries(obj('price-history')).flatMap(([id,points])=>(Array.isArray(points)?points:[]).map(p=>[sym(id),dt(p.t),p.v]))]);
 });
 setInterval(autoCycle,30000);
 if(autoSync)autoCycle();
 setInterval(()=>{if(selectedProfile()&&ids.includes(selectedProfile())&&!document.hidden)fetchSec(selectedProfile())},21600000);
 const hash=location.hash.slice(1);if(sourcePages.has(hash))st.sec=hash;render();
})();

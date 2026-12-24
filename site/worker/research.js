/* Free SEC and Finnhub research endpoints. Compiled into the single Worker. */
const knownCik={coreweave:'0001769628',nebius:'0001513845',iren:'0001878848',aws:'0001018724',spacex:'0001181412',oracle:'0001341439',googlecloud:'0001652044',sharonai:'0002068385',micron:'0000723125',sandisk:'0002023554'};
const issuerNames={coreweave:/coreweave/i,nebius:/nebius|yandex/i,iren:/iren|iris energy/i,aws:/amazon/i,anthropic:/anthropic/i,spacex:/space exploration|spacex/i,oracle:/oracle/i,googlecloud:/alphabet/i,sharonai:/sharon.?ai/i,micron:/micron technology/i,sandisk:/sandisk/i};
const SEC_TAGS={
 revenue:['RevenueFromContractWithCustomerExcludingAssessedTax','Revenues','SalesRevenueNet','Revenue'],
 cost:['CostOfRevenue','CostOfGoodsAndServicesSold','CostOfSales'],
 gross:['GrossProfit'],operating:['OperatingIncomeLoss','ProfitLossFromOperatingActivities'],
 pretax:['IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest','ProfitLossBeforeTax'],
 tax:['IncomeTaxExpenseBenefit','IncomeTaxExpenseContinuingOperations'],
 net:['NetIncomeLoss','ProfitLoss','ProfitLossAttributableToOwnersOfParent'],
 eps:['EarningsPerShareDiluted','DilutedEarningsLossPerShare'],
 assets:['Assets'],liabilities:['Liabilities'],equity:['StockholdersEquity','EquityAttributableToOwnersOfParent','Equity'],
 cash:['CashAndCashEquivalentsAtCarryingValue','CashAndCashEquivalents'],
 currentAssets:['AssetsCurrent','CurrentAssets'],currentLiabilities:['LiabilitiesCurrent','CurrentLiabilities'],
 debtTotal:['LongTermDebtAndFinanceLeaseObligations','LongTermDebt'],
 debtCurrent:['LongTermDebtAndFinanceLeaseObligationsCurrent','LongTermDebtCurrent','ShortTermBorrowings'],
 debtNoncurrent:['LongTermDebtAndFinanceLeaseObligationsNoncurrent','LongTermDebtNoncurrent','NoncurrentBorrowings'],
 ocf:['NetCashProvidedByUsedInOperatingActivities','CashFlowsFromUsedInOperatingActivities'],
 capex:['PaymentsToAcquirePropertyPlantAndEquipment','PurchaseOfPropertyPlantAndEquipment'],
 investing:['NetCashProvidedByUsedInInvestingActivities','CashFlowsFromUsedInInvestingActivities'],
 financing:['NetCashProvidedByUsedInFinancingActivities','CashFlowsFromUsedInFinancingActivities']
};
const secInstant=new Set(['assets','liabilities','equity','cash','currentAssets','currentLiabilities','debtTotal','debtCurrent','debtNoncurrent']);
const secDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
const secDur=f=>secDate(f.start)&&secDate(f.end)?(Date.parse(f.end)-Date.parse(f.start))/86400000+1:0;
const validForm=f=>/^(10-[KQ]|20-F|40-F|6-K)(\/A)?$/.test(f||'');
function secValues(raw,key){
 let out=[];const unit=key==='eps'?'USD/shares':'USD';
 for(const [rank,tag] of SEC_TAGS[key].entries())for(const [taxonomy,items] of Object.entries(raw.facts||{})){
  if(!['us-gaap','ifrs-full'].includes(taxonomy))continue;
  for(const f of items?.[tag]?.units?.[unit]||[])if(secDate(f.end)&&secDate(f.filed)&&num(f.val)!==null&&validForm(f.form))out.push({...f,rank,tag});
 }
 return out;
}
function makeStatements(raw,period){
 const all=Object.fromEntries(Object.keys(SEC_TAGS).map(k=>[k,secValues(raw,k)]));
 const annual=period==='annual',durationOK=f=>annual?secDur(f)>=320&&secDur(f)<=395:secDur(f)>=65&&secDur(f)<=115;
 // Select reported duration periods; never infer standalone quarters from YTD amounts.
 const periods=new Map();
 for(const k of ['revenue','operating','net','ocf','eps'])for(const f of all[k])if(durationOK(f)){
  const old=periods.get(f.end);if(!old||f.filed>old.filed)periods.set(f.end,{end:f.end,start:f.start,filed:f.filed});
 }
 const items=[...periods.values()].sort((a,b)=>b.end.localeCompare(a.end)).slice(0,annual?6:12).reverse();
 return items.map(p=>{
  const fields={},sources={};
  for(const k of Object.keys(SEC_TAGS)){
   const candidates=all[k].filter(f=>f.end===p.end&&(secInstant.has(k)?!f.start:durationOK(f)&&Math.abs(Date.parse(f.start)-Date.parse(p.start))<=5*86400000));
   candidates.sort((a,b)=>a.rank-b.rank||b.filed.localeCompare(a.filed));
   const f=candidates[0];fields[k]=f?f.val:null;
   if(f)sources[k]={tag:f.tag,filed:f.filed,accn:f.accn,form:f.form};
  }
  // Debt components require both values. Long-term debt total may omit other borrowings.
  fields.debt=fields.debtTotal??(fields.debtCurrent!==null&&fields.debtNoncurrent!==null?fields.debtCurrent+fields.debtNoncurrent:null);
  fields.fcf=fields.ocf!==null&&fields.capex!==null?fields.ocf-Math.abs(fields.capex):null;
  return {...p,fields,sources};
 });
}
const secMemo=new Map(),secPending=new Map();
async function publicCached(id,origin,ctx,ttl,loader){
 const now=Date.now(),hit=secMemo.get(id);if(hit&&now-hit.at<ttl)return hit.data;
 if(secPending.has(id))return secPending.get(id);
 const task=(async()=>{
  const cache=globalThis.caches?.default,key=new Request(origin+'/__neo_public_cache/'+encodeURIComponent(id));
  try{const cached=await cache?.match(key);if(cached){const j=await cached.json();if(now-j.at<ttl)return j.data}}catch{}
  const data=await loader(),record={at:Date.now(),data};if(secMemo.size>40)secMemo.delete(secMemo.keys().next().value);secMemo.set(id,record);
  if(cache){const p=cache.put(key,new Response(JSON.stringify(record),{headers:{'Cache-Control':'public, max-age='+Math.round(ttl/1000),'Content-Type':'application/json'}})).catch(()=>{});if(ctx?.waitUntil)ctx.waitUntil(p);else await p}
  return data;
 })();
 secPending.set(id,task);try{return await task}finally{secPending.delete(id)}
}
async function secGet(url,env){
 const contact=typeof env.SEC_CONTACT_EMAIL==='string'&&env.SEC_CONTACT_EMAIL.includes('@')?' '+env.SEC_CONTACT_EMAIL:'';
 const r=await fetch(url,{headers:{'User-Agent':'Neo Research Desk'+contact,'Accept':'application/json'},signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('SEC returned '+r.status);
 return r.json();
}
async function secCompany(id,origin,env,ctx){
 const symbol=SYMBOLS.find(s=>s[0]===id)?.[1];if(!symbol)throw Error('Unsupported company');
 return publicCached('sec-v1-'+id,origin,ctx,6*3600000,async()=>{
  let cik=knownCik[id];
  // Confirm a ticker-to-company match using the SEC's own mapping where no pinned CIK exists.
  if(!cik){
   const map=await publicCached('cik-map',origin,ctx,86400000,async()=>{
    const raw=await secGet('https://www.sec.gov/files/company_tickers.json',env);
    return Object.values(raw).filter(r=>SYMBOLS.some(s=>s[1]===r.ticker)).map(r=>({ticker:r.ticker,cik_str:r.cik_str,title:r.title}));
   });
   const found=map.find(x=>x.ticker===symbol&&issuerNames[id].test(x.title));if(!found)return {symbol,status:'SEC ticker mapping unavailable',annual:[],quarterly:[],filings:[]};cik=String(found.cik_str).padStart(10,'0');
  }
  const outcomes=await Promise.allSettled([secGet('https://data.sec.gov/api/xbrl/companyfacts/CIK'+cik+'.json',env),secGet('https://data.sec.gov/submissions/CIK'+cik+'.json',env)]);
  const raw=outcomes[0].status==='fulfilled'?outcomes[0].value:null,sub=outcomes[1].status==='fulfilled'?outcomes[1].value:null;
  const name=raw?.entityName||sub?.name||'';
  if(name&&!issuerNames[id].test(name))return {symbol,status:'Issuer identity did not match; data withheld',annual:[],quarterly:[],filings:[]};
  if(!raw&&!sub)throw Error('SEC endpoints unavailable; use filing links');
  const rec=sub?.filings?.recent,filings=[];
  for(let i=0;i<Math.min(rec?.form?.length||0,100);i++){
   const form=rec.form[i],acc=rec.accessionNumber[i],doc=rec.primaryDocument[i];
   if(!/^(10-[KQ]|20-F|40-F|6-K|8-K|S-1|F-1)(\/A)?$/.test(form)||!/^\d{10}-\d{2}-\d{6}$/.test(acc)||!/^[-a-zA-Z0-9_./]+$/.test(doc)||doc.includes('..'))continue;
   filings.push({form,date:rec.filingDate[i],period:rec.reportDate[i],accn:acc,url:'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+acc.replace(/-/g,'')+'/'+doc});if(filings.length>=20)break;
  }
  return {source:'SEC EDGAR',symbol,cik,name,fetchedAt:Date.now(),status:raw?'Available USD standardized facts':'Financial facts unavailable; filings only',annual:raw?makeStatements(raw,'annual'):[],quarterly:raw?makeStatements(raw,'quarterly'):[],filings};
 });
}
async function loadEarnings(key,origin,ctx){
 const hash=await digest(key);
 return publicCached('earnings-v2-'+hash,origin,ctx,6*3600000,async()=>{
  const get=async(path)=>{try{const r=await fetch('https://finnhub.io/api/v1/'+path,{headers:{'X-Finnhub-Token':key,'Accept':'application/json'},signal:AbortSignal.timeout(8000)});if(!r.ok)return {error:'Provider '+r.status};return {data:await r.json()}}catch{return {error:'Provider unavailable'}}};
  const from=new Date().toISOString().slice(0,10),to=new Date(Date.now()+30*86400000).toISOString().slice(0,10);
  const [up,...hist]=await Promise.all([get('calendar/earnings?from='+from+'&to='+to),...SYMBOLS.map(([,symbol])=>get('stock/earnings?symbol='+symbol+'&limit=4'))]);
  const allowed=SYMBOLS.map(x=>x[1]);
  const history=hist.flatMap((x,i)=>Array.isArray(x.data)?x.data.slice(0,4).map(r=>({symbol:SYMBOLS[i][1],period:String(r.period||''),actual:num(r.actual),estimate:num(r.estimate),surprise:num(r.surprise),surprisePercent:num(r.surprisePercent)})):[]);
  const upcoming=(Array.isArray(up.data?.earningsCalendar)?up.data.earningsCalendar:[]).filter(r=>allowed.includes(r.symbol)).map(r=>({symbol:r.symbol,date:String(r.date||''),hour:String(r.hour||''),epsEstimate:num(r.epsEstimate),revenueEstimate:num(r.revenueEstimate)}));
  return {source:'Finnhub',fetchedAt:Date.now(),history,upcoming,errors:[up.error,...hist.map(x=>x.error)].filter(Boolean)};
 });
}
const CLOUD_KEYS=['watch','notes','portfolio-positions','price-alerts','price-alert-log','manual-fundamentals','industry-observations','model-prices','research-drafts','valuation-history','price-history','portfolio-history'];
async function cloudRoute(request,env){
 const uid=request.headers.get('oai-authenticated-user-id');if(!uid)return json({error:'Sign in to sync your private research data'},401);
 if(!env.DB)return json({error:'Cloud storage unavailable'},503);
 if(request.method==='GET'){
  const row=await env.DB.prepare('SELECT revision,payload,updated_at FROM research_cloud WHERE user_id=?').bind(uid).first();
  return json(row?{revision:row.revision,data:JSON.parse(row.payload),updatedAt:row.updated_at}:{revision:0,data:null,updatedAt:0});
 }
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 const origin=request.headers.get('Origin');if(origin&&origin!==new URL(request.url).origin)return json({error:'Cross-site request rejected'},403);
 if(request.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Cross-site request rejected'},403);
 const text=await request.text();if(text.length>900000)return json({error:'Sync data exceeds 900KB; export a backup and trim history'},413);
 let input;try{input=JSON.parse(text)}catch{return json({error:'Invalid JSON'},400)}
 if(!input||!Number.isSafeInteger(input.revision)||input.revision<0||!input.data||Array.isArray(input.data)||typeof input.data!=='object')return json({error:'Invalid sync payload'},400);
 const filtered=Object.create(null);for(const k of CLOUD_KEYS)if(Object.hasOwn(input.data,k))filtered[k]=input.data[k];
 const payload=JSON.stringify(filtered),now=Date.now();let out;
 if(input.revision===0)out=await env.DB.prepare('INSERT OR IGNORE INTO research_cloud(user_id,revision,payload,updated_at) VALUES(?,1,?,?)').bind(uid,payload,now).run();
 else out=await env.DB.prepare('UPDATE research_cloud SET revision=revision+1,payload=?,updated_at=? WHERE user_id=? AND revision=?').bind(payload,now,uid,input.revision).run();
 if(!out.meta?.changes)return json({error:'Another device changed your cloud data. Download it or export your local backup before saving again.',code:'SYNC_CONFLICT'},409);
 return json({revision:input.revision+1,updatedAt:now});
}
async function researchRoute(request,env,ctx,url){
 if(url.pathname==='/api/cloud-sync')return cloudRoute(request,env);
 if(url.pathname==='/api/background')return backgroundRoute(request,env,ctx,url);
 if(url.pathname==='/api/sec'){
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  const id=url.searchParams.get('company');if(!SYMBOLS.some(s=>s[0]===id))return json({error:'Unsupported SEC company'},400);
  try{return json(await secCompany(id,url.origin,env,ctx))}catch(e){return json({error:String(e?.message||'SEC temporarily unavailable').slice(0,140),source:'SEC EDGAR',retry:true},503)}
 }
 if(url.pathname==='/api/earnings'){
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  const origin=request.headers.get('Origin');if((origin&&origin!==url.origin)||request.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Cross-site request rejected'},403);
  const key=(request.headers.get('X-Neo-Quote-Key')||env.FINNHUB_API_KEY||'').trim();if(!/^[A-Za-z0-9_-]{12,128}$/.test(key))return json({error:'Connect Finnhub first'},428);
  try{return json(await loadEarnings(key,url.origin,ctx))}catch{return json({error:'Earnings unavailable'},503)}
 }
 return null;
}
async function backgroundRoute(request,env,ctx,url){
 if(!env.DB)return json({error:'Cloud storage unavailable'},503);
 if(request.method==='GET'){
  const row=await env.DB.prepare('SELECT payload,updated_at FROM research_digest WHERE id=?').bind('latest').first();
  return json(row?{...JSON.parse(row.payload),updatedAt:row.updated_at}:{updatedAt:0,quotes:[],filings:[],triggered:[]});
 }
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 const origin=request.headers.get('Origin');if((origin&&origin!==url.origin)||request.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Cross-site request rejected'},403);
 // This shared updater is deployed owner-private. Dispatch authorizes both the owner and the Site service token.
 const key=(env.FINNHUB_API_KEY||'').trim();if(!key)return json({error:'Private Finnhub secret required for unattended quotes'},428);
 const now=Date.now(),last=await env.DB.prepare('SELECT payload,updated_at FROM research_digest WHERE id=?').bind('latest').first();
 if(last&&now-last.updated_at<300000)return json({...JSON.parse(last.payload),updatedAt:last.updated_at,cached:true});
 const batchResult=await batch(key,url.origin,ctx,'quotes'),quotes=batchResult.quotes.filter(q=>num(q.price)>0);
 const prior=last?JSON.parse(last.payload):{},triggered=[],filings=[];
 // Only alerts that the signed-in owner has synced to cloud are eligible for this check.
 const users=await env.DB.prepare('SELECT user_id,revision,payload FROM research_cloud').all();
 for(const row of users.results||[]){
  let d;try{d=JSON.parse(row.payload)}catch{continue}
  const alerts=Array.isArray(d['price-alerts'])?d['price-alerts']:[],events=Array.isArray(d['price-alert-log'])?d['price-alert-log']:[];
  const hits=[];
  for(const a of alerts){const q=quotes.find(q=>q.id===a.id);if(!q||!a.enabled||a.fired||!Number.isFinite(a.target)||a.target<=0)continue;
   if((a.direction==='above'&&q.price>=a.target)||(a.direction==='below'&&q.price<=a.target)){
    const hit={id:a.id,target:a.target,direction:a.direction,price:q.price,time:q.time,at:now};a.fired=true;hits.push(hit);events.push(hit);
   }
  }
  if(hits.length){d['price-alert-log']=events.slice(-100);const out=await env.DB.prepare('UPDATE research_cloud SET revision=revision+1,payload=?,updated_at=? WHERE user_id=? AND revision=?').bind(JSON.stringify(d),now,row.user_id,row.revision).run();if(out.meta?.changes)triggered.push(...hits.map(h=>({...h,symbol:SYMBOLS.find(s=>s[0]===h.id)?.[1]})))}
 }
 // Public filing checks at most once per day. Use the parsed, cached SEC result. No content invented.
 let filingAt=prior.filingAt||0;
 if(now-filingAt>=86400000){
  for(let i=0;i<SYMBOLS.length;i+=2){
   await Promise.all(SYMBOLS.slice(i,i+2).map(async ([id])=>{try{const s=await secCompany(id,url.origin,env,ctx);for(const f of s.filings||[])if(Date.parse(f.date)>=now-7*86400000)filings.push({symbol:s.symbol,...f})}catch{}}));
   if(i+2<SYMBOLS.length)await new Promise(resolve=>setTimeout(resolve,500));
  }
  filingAt=now;
 }else filings.push(...(prior.filings||[]));
 const digestData={quoteFetchedAt:batchResult.fetchedAt,quoteCount:quotes.length,quotes,filings,filingAt,triggered,errors:batchResult.quotes.filter(q=>q.error).map(q=>({symbol:q.symbol,error:q.error}))};
 await env.DB.prepare('INSERT INTO research_digest(id,payload,updated_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at').bind('latest',JSON.stringify(digestData),now).run();
 return json({...digestData,updatedAt:now});
}

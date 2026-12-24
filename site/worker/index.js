/* Plain Worker ESM. Embedded frontend files are generated at build time. */
/*__RESEARCH__*/
const assets = /*__ASSET_MAP__*/ {};
const SYMBOLS = [
 ['coreweave','CRWV'],['nebius','NBIS'],['iren','IREN'],
 ['anthropic','ANT'],['spacex','SPCX'],['aws','AMZN'],
 ['oracle','ORCL'],['googlecloud','GOOGL'],['sharonai','SHAZ'],['micron','MU'],['sandisk','SNDK']
];
const ttl = 60 * 1000;
const memo = new Map(), pending = new Map();
const json=(data,status=200)=>new Response(JSON.stringify(data),{
 status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});
const num=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
async function fetchQuote(id,symbol,key){
 try{
  const resp=await fetch('https://finnhub.io/api/v1/quote?symbol='+encodeURIComponent(symbol), {
   headers:{'X-Finnhub-Token':key,'Accept':'application/json'},
   signal:AbortSignal.timeout(8000)
  });
  if(resp.status===401||resp.status===403)return {id,symbol,error:'not authorized'};
  if(resp.status===429)return {id,symbol,error:'rate limited'};
  if(!resp.ok)return {id,symbol,error:'provider unavailable'};
  const raw=await resp.json();
  const price=num(raw.c),time=num(raw.t);
  if(price===null||price<=0||time===null||time<=0)return {id,symbol,error:'quote unavailable'};
  return {id,symbol,price,time,change:num(raw.d),changePercent:num(raw.dp),previousClose:num(raw.pc),open:num(raw.o),high:num(raw.h),low:num(raw.l),currency:'USD'};
 }catch{return {id,symbol,error:'provider unavailable'}}
}
async function digest(key){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));return Array.from(new Uint8Array(b)).map(n=>n.toString(16).padStart(2,'0')).join('')}
const fundamentalTTL=6*60*60*1000;
async function fetchFundamental(id,symbol,key){
 const fetchPart=async(path)=>{
  try{
   const resp=await fetch('https://finnhub.io/api/v1/'+path,{headers:{'X-Finnhub-Token':key,'Accept':'application/json'},signal:AbortSignal.timeout(8000)});
   if(resp.status===429)return {error:'rate limited'};
   if(resp.status===401||resp.status===403)return {error:'not authorized'};
   if(!resp.ok)return {error:'provider unavailable'};
   return {data:await resp.json()};
  }catch{return {error:'provider unavailable'}}
 };
 const [p,m]=await Promise.all([fetchPart('stock/profile2?symbol='+symbol),fetchPart('stock/metric?symbol='+symbol+'&metric=all')]);
 // Profile2 shareOutstanding is expressed in millions and is a share count, not currency.
 // Per-share financials are used only when profile reporting currency is USD.
 const prof=p.data||{}, metric=m.data?.metric||{};
 const matched=prof.ticker===symbol,usd=matched&&prof.currency==='USD';
 const positive=v=>num(v)>0?v:null;
 const sharesM=matched?positive(prof.shareOutstanding):null;
 const fields=usd&&m.data?.symbol===symbol?metric:{};
 const vals={sharesM,eps:num(fields.epsTTM),salesPerShare:num(fields.revenuePerShareTTM),bookPerShare:num(fields.bookValuePerShareQuarterly),fcfPerShare:num(fields.fcfPerShareTTM)};
 return {id,symbol,...vals,currency:usd?'USD':null,profileError:p.error||(!sharesM?'shares unavailable':null),metricError:m.error||(!Object.values(vals).slice(1).some(v=>v!==null)?'per-share fundamentals unavailable':null)};
}
async function batch(key,origin,ctx,kind){
 const hash='coverage-v2/'+kind+'/'+await digest(key),now=Date.now(),isFund=kind==='fundamentals';
 const lifetime=isFund?fundamentalTTL:ttl;
 const fresh=v=>now-v.fetchedAt<(v.retrySeconds?v.retrySeconds*1000:lifetime);
 const hit=memo.get(hash);if(hit&&fresh(hit))return hit;
 if(pending.has(hash))return pending.get(hash);
 const task=(async()=>{
  const cache=globalThis.caches?.default,cacheKey=new Request(origin+'/__private_data_cache/'+hash);
  try{const cached=await cache?.match(cacheKey);if(cached){const v=await cached.json();if(fresh(v))return v}}catch{}
  const rows=await Promise.all(SYMBOLS.map(([id,symbol])=>isFund?fetchFundamental(id,symbol,key):fetchQuote(id,symbol,key)));
  const hadError=isFund&&rows.some(r=>[r.profileError,r.metricError].some(e=>['rate limited','provider unavailable'].includes(e)));
  const result={source:'Finnhub',fetchedAt:Date.now(),refreshSeconds:lifetime/1000,...(isFund?{fundamentals:rows,retrySeconds:hadError?900:undefined}:{quotes:rows})};
  if(memo.size>=32)memo.delete(memo.keys().next().value);memo.set(hash,result);
  if(cache){
   const put=cache.put(cacheKey,new Response(JSON.stringify(result),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age='+ (result.retrySeconds||lifetime/1000)}})).catch(()=>{});
   if(ctx?.waitUntil)ctx.waitUntil(put);else await put;
  }
  return result;
 })();
 pending.set(hash,task);try{return await task}finally{pending.delete(hash)}
}
export default {async fetch(request,env={},ctx){
 const url=new URL(request.url);
 if(['/api/cloud-sync','/api/sec','/api/earnings','/api/background'].includes(url.pathname)){try{return await researchRoute(request,env,ctx,url)}catch{return json({error:'Research service temporarily unavailable'},503)}}
 if(['/api/quotes','/api/fundamentals'].includes(url.pathname)){
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  const suppliedOrigin=request.headers.get('Origin');
  if((suppliedOrigin&&suppliedOrigin!==url.origin)||request.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Cross-site requests not allowed'},403);
  const key=(request.headers.get('X-Neo-Quote-Key')||env.FINNHUB_API_KEY||'').trim();
  if(!key)return json({error:'API key needed',code:'KEY_REQUIRED'},428);
  if(!/^[A-Za-z0-9_-]{12,128}$/.test(key))return json({error:'Invalid key format',code:'INVALID_KEY'},400);
  const isFund=url.pathname==='/api/fundamentals';
  const result=await batch(key,url.origin,ctx,isFund?'fundamentals':'quotes');
  if(isFund){
   const rows=result.fundamentals;
   if(rows.every(r=>r.profileError==='not authorized'&&r.metricError==='not authorized'))return json({error:'Fundamentals not authorized',code:'KEY_REJECTED'},401);
   return json(result);
  }
  const valid=result.quotes.some(q=>q.price>0);
  if(!valid&&result.quotes.every(q=>q.error==='not authorized'))return json({error:'Key rejected by Finnhub or plan has no quote access',code:'KEY_REJECTED'},401);
  if(!valid&&result.quotes.some(q=>q.error==='rate limited'))return json({error:'Finnhub free request limit reached; try later',code:'RATE_LIMIT'},429);
  return json(result);
 }
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
 if(url.pathname==='/simulator'||url.pathname==='/macro')return Response.redirect(url.origin+url.pathname+'/',302);
 const path=url.pathname==='/'?'/index.html':url.pathname==='/simulator/'?'/simulator/index.html':url.pathname==='/macro/'?'/macro/index.html':url.pathname;
 const asset=assets[path];if(!asset)return new Response('Not found',{status:404});
 return new Response(request.method==='HEAD'?null:asset.text,{headers:{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; frame-src 'self' https://www.tradingview-widget.com; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'"}});
}};

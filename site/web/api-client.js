(()=>{
 const $=s=>document.querySelector(s),panel=$('#api-panel'),toggle=$('#api-panel-toggle'),status=$('#api-status'),form=$('#api-key-form'),input=$('#api-key'),connect=$('#api-connect'),refresh=$('#api-refresh'),disconnect=$('#api-disconnect'),setup=$('#api-setup'),body=$('#api-quotes'),update=$('#api-update');
 const defs=MARKET_DEFS;
 let sessionKey='',active=false,usesSecret=false,busy=false,lastAttempt=0,interval=null,backoff=60000,controller=null,seq=0,fundController=null,fundNext=0,fundSeq=0,earnNext=0,earnController=null,earnSeq=0;
 function showPanel(show){panel.hidden=!show;toggle.setAttribute('aria-expanded',String(show));toggle.textContent=active?'API quotes':'Connect API'}
 function draw(rows=[]){const dict=Object.fromEntries(rows.map(r=>[r.id,r]));body.replaceChildren(...defs.map(([id,symbol])=>{
  const q=dict[id],tr=document.createElement('tr');const valid=q&&Number.isFinite(q.price)&&q.price>0;
  const td=(text,cls='')=>{const el=document.createElement('td');el.textContent=text;el.className=cls;return el};
  const name=td('');const b=document.createElement('button');b.className='tk';b.type='button';b.dataset.co=id;b.textContent=symbol;name.append(b);
  const pct=valid&&Number.isFinite(q.changePercent)?q.changePercent:null;
  tr.append(name,td(valid?'$'+q.price.toFixed(2):'—','n'),td(pct===null?'—':(pct>0?'+':'')+pct.toFixed(2)+'%','n '+(pct===null?'m':pct>=0?'up':'down')),td(valid?new Date(q.time*1000).toLocaleString():'—'),td(valid?'Provider quote':q?.error||'Not connected','m'));return tr
 }))}
 function reset(message){earnSeq++;earnController?.abort();earnController=null;earnNext=0;window.neoEarnings?.(null,'Connect Finnhub to load earnings');fundSeq++;fundController?.abort();fundController=null;fundNext=0;window.neoFundamentals?.([],0,'Connect API to load company fundamentals');seq++;controller?.abort();controller=null;sessionKey='';active=false;usesSecret=false;busy=false;clearInterval(interval);interval=null;status.textContent=message;setup.hidden=false;connect.disabled=false;disconnect.hidden=true;refresh.disabled=true;toggle.textContent='Connect API';update.textContent='Refreshes once per minute while this page is visible. Free coverage: US only.';draw();setProviderQuotes([])}
 async function requestFundamentals(headers){
  if(fundController||Date.now()<fundNext)return;
  const current=++fundSeq;fundController=new AbortController();fundNext=Date.now()+900000;
  window.neoFundamentalStatus?.('Fetching company profiles and fundamentals…');
  try{
   const resp=await fetch('/api/fundamentals',{method:'POST',headers,cache:'no-store',signal:fundController.signal});
   const data=await resp.json();if(current!==fundSeq)return;
   if(!resp.ok){window.neoFundamentalStatus?.(data.error||'Fundamentals unavailable');return}
   fundNext=Date.now()+1000*(data.retrySeconds||data.refreshSeconds||21600);
   window.neoFundamentals?.(data.fundamentals||[],data.fetchedAt,'Finnhub fundamentals received');
  }catch{if(current===fundSeq)window.neoFundamentalStatus?.('Fundamentals unavailable; dated inputs remain usable')}
  finally{if(current===fundSeq)fundController=null}
 }
 async function requestEarnings(headers){
  if(earnController||Date.now()<earnNext)return;
  const current=++earnSeq;earnController=new AbortController();earnNext=Date.now()+900000;
  try{const response=await fetch('/api/earnings',{method:'POST',headers,cache:'no-store',signal:earnController.signal}),data=await response.json();if(current!==earnSeq)return;
   if(!response.ok){window.neoEarnings?.(null,data.error||'Earnings unavailable');return}
   earnNext=Date.now()+(data.errors?.length?900000:21600000);window.neoEarnings?.(data,'Finnhub earnings data');
  }catch{if(current===earnSeq)window.neoEarnings?.(null,'Earnings unavailable')}
  finally{if(current===earnSeq)earnController=null}
 }
 async function requestQuotes({probe=false}={}){
  if(busy)return;
  busy=true;const current=++seq;lastAttempt=Date.now();connect.disabled=true;refresh.disabled=true;
  if(!probe)status.textContent='Fetching Finnhub quotes…';
  const headers={'Accept':'application/json'};if(sessionKey)headers['X-Neo-Quote-Key']=sessionKey;
  controller=new AbortController();
  try{
   const resp=await fetch('/api/quotes',{method:'POST',headers,cache:'no-store',signal:controller.signal});
   const data=await resp.json();if(current!==seq)return;
   if(resp.status===428){reset('Not connected · free key required');return}
   if(resp.status===400||resp.status===401){reset(data.error||'Key rejected');showPanel(true);return}
   if(resp.status===429){window.neoQuoteStatus?.(null,'Quote limit reached; last received prices retained');backoff=120000;status.textContent=active?'Rate limit reached · retrying after two minutes':'Rate limit reached · try again after two minutes';if(!active){sessionKey='';setup.hidden=false;}return}
   if(!resp.ok)throw Error('Quote API unavailable');
   active=true;usesSecret=!sessionKey;backoff=60000;setup.hidden=true;disconnect.hidden=false;toggle.textContent='API quotes';const rows=data.quotes||[];const count=rows.filter(q=>Number.isFinite(q.price)&&q.price>0).length;
   status.textContent=count?count+' / '+defs.length+' US quotes received · Finnhub':'No quotes returned by provider';
   update.textContent='Fetched '+new Date(data.fetchedAt).toLocaleString()+' · 1-min refresh · '+(usesSecret?'server key':'session key');
   draw(rows);setProviderQuotes(rows);window.neoQuoteStatus?.(data.fetchedAt);if(count){requestFundamentals(headers);requestEarnings(headers)}
   if(!interval)interval=setInterval(()=>{if(active&&!document.hidden&&Date.now()-lastAttempt>=backoff)requestQuotes()},5000);
  }catch(e){if(current!==seq)return;if(!probe){status.textContent='Quote API unavailable · TradingView fallback remains';window.neoQuoteStatus?.(null,'Connection interrupted; last received prices retained')};if(!active)sessionKey='';}
  finally{if(current===seq){busy=false;connect.disabled=false;refresh.disabled=!active;controller=null}}
 }
 draw();toggle.addEventListener('click',()=>showPanel(panel.hidden));form.addEventListener('submit',e=>{e.preventDefault();const key=input.value.trim();input.value='';if(!key)return;sessionKey=key;lastAttempt=0;requestQuotes()});
 refresh.addEventListener('click',()=>{if(active&&Date.now()-lastAttempt>=backoff)requestQuotes();else if(active)status.textContent='Refresh limited to once per minute (two minutes after a rate limit)'});
 disconnect.addEventListener('click',()=>reset('Disconnected · TradingView fallback remains'));
 document.addEventListener('visibilitychange',()=>{if(active&&!document.hidden&&Date.now()-lastAttempt>=backoff)requestQuotes()});
 requestQuotes({probe:true});
})();

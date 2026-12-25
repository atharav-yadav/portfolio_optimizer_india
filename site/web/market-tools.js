/* Market tools use explicitly dated, manually recorded prices and fundamentals. */
(()=>{
 const defs=MARKET_DEFS;
 const ids=defs.map(x=>x[0]),validId=id=>ids.includes(id),sym=id=>defs.find(d=>d[0]===id)?.[1]||id;
 // Chart coverage follows all existing provider links, including non-US listings.
 // Manual price entry and portfolio calculations still use the existing US universe.
 // The six international widgets were checked in-browser: TradingView
 // publishes their charts on its own site but does not allow these embeds.
 const externalOnlyCharts=new Set(['zhipu','minimax','elice','skhynix','samsung','kioxia']);
 const chartDefs=Object.entries(MARKET_LINKS).map(([id,slug])=>{
  const [exchange,...parts]=slug.split('-'),ticker=parts.join('-'),us=defs.find(d=>d[0]===id);
  return {id,slug,exchange,ticker,name:us?.[2]||byId[id]?.[1]||ticker,symbol:exchange+':'+ticker,embedded:!externalOnlyCharts.has(id)};
 });
 const chartRanges=Object.create(null);
 const validChart=id=>chartDefs.some(d=>d.id===id);

 const math=NeoMath, finite=math.finite, positive=math.positive;
 const fmt=(v,n=2)=>finite(v)?v.toLocaleString('en-US',{maximumFractionDigits:n,minimumFractionDigits:n}):'—';
 const usd=v=>finite(v)?(v<0?'−':'')+'$'+fmt(Math.abs(v)):'—';
 const signed=v=>finite(v)?(v>0?'+':'')+fmt(v)+'%':'—';
 const mult=v=>finite(v)?fmt(v)+'×':'—';
 const capfmt=v=>finite(v)?(Math.abs(v)>=1000000?usd(v/1000000)+'T':Math.abs(v)>=1000?usd(v/1000)+'B':usd(v)+'M'):'—';
 const color=v=>finite(v)?v>0?'up':v<0?'down':'m':'m';
 const datetime=t=>finite(t)&&t>0?new Date(t).toLocaleString():'—';
 const dateonly=t=>new Date(t).toLocaleDateString();
 const mkid=()=>crypto.randomUUID();
 const arr=(key)=>{const x=saved(key,[]);return Array.isArray(x)?x:[]};
 const obj=(key)=>{const x=saved(key,{});return x&&typeof x==='object'&&!Array.isArray(x)?x:{}};
 let manual=obj('manual-fundamentals'),historyData=obj('price-history'),positions=arr('portfolio-positions').filter(x=>x&&validId(x.id)&&positive(x.qty)&&positive(x.cost)&&typeof x.key==='string'&&/^[a-f0-9-]+$/.test(x.key)),portfolioHistory=arr('portfolio-history'),alerts=arr('price-alerts').filter(x=>x&&validId(x.id)&&positive(x.target)&&typeof x.key==='string'&&/^[a-f0-9-]+$/.test(x.key)),alertLog=arr('price-alert-log');
 let storageWarning='',chartId='',editId='coreweave',compareIds=[...ids],compMetric='marketCap',screenSort='marketCap',sortDir=-1,screenQuery='',screenChange='',screenMinCap='',screenMaxPE='',screenMaxPS='',screenHideMissing=false;
 const pages={live:['Market inputs','Recorded price × reported shares, trailing valuation multiples and peer comparisons.'],charts:['Stock Charts','Scroll through every covered listed company, one chart at a time.'],portfolio:['Portfolio','Track your own long holdings and mark-to-market performance.'],screener:['Stock Screener','Filter the eleven tracked US equities using recorded prices and calculated metrics.'],alerts:['Price Alerts','Set target prices; check thresholds when you record a price.']};
 const isMarket=()=>Object.hasOwn(pages,st.sec);
 Object.entries(pages).forEach(([k,v])=>{TABS.push([k,({live:'Market inputs',charts:'Charts',portfolio:'Portfolio',screener:'Screener',alerts:'Alerts'})[k]]);titles[k]=v});
 const save=(k,v)=>{if(!persist(k,v)){storageWarning='Browser storage unavailable. Changes are in memory only.';return false}return true};
 const sel=(selected)=>defs.map(([id,s,n])=>'<option value="'+id+'" '+(selected===id?'selected':'')+'>'+s+' · '+n+'</option>').join('');
 const panel=(title,body,side='')=>'<section class="panel market-panel"><div class="ph"><h2>'+title+'</h2>'+side+'</div><div class="pb">'+body+'</div></section>';
 const empty=msg=>'<div class="empty">'+msg+'</div>';
 const stat=(label,value,meta='',cls='')=>'<div class="stat"><span>'+label+'</span><b class="'+cls+'">'+value+'</b><span>'+meta+'</span></div>';
 const rowtable=(heads,rows)=>'<div class="scroll"><table class="market-table"><thead><tr>'+heads.map((h,i)=>'<th'+(i?' class="n"':'')+'>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
 const status=()=>'<div class="market-status-line"><span class="'+(Object.keys(recordedQuotes).length?'up':'m')+'">'+Object.keys(recordedQuotes).length+' / '+defs.length+' manually priced</span><span class="m">Dated manual prices and source-backed financial inputs; not live market data.</span><button type="button" data-open-inputs>Record prices / inputs</button></div>'+(storageWarning?'<div class="note">'+esc(storageWarning)+'</div>':'');
 const sourceLabel=(id,k)=>finite(manual[id]?.fields?.[k])?'Manual · '+(manual[id].asOf||'date missing'):'Unavailable';
 const fieldsFor=id=>Object.assign({},manual[id]?.fields||{});
 const valueFor=id=>math.valuation(recordedQuote(id)?.price,fieldsFor(id));
 window.neoMarketView=()=>({fields:Object.fromEntries(ids.map(id=>[id,fieldsFor(id)])),values:Object.fromEntries(ids.map(id=>[id,valueFor(id)])),positions:positions.map(x=>({...x}))});
 window.neoReloadMarketLocal=()=>{manual=obj('manual-fundamentals');historyData=obj('price-history');positions=arr('portfolio-positions').filter(x=>x&&validId(x.id)&&positive(x.qty)&&positive(x.cost)&&typeof x.key==='string'&&/^[a-f0-9-]+$/.test(x.key));portfolioHistory=arr('portfolio-history');alerts=arr('price-alerts').filter(x=>x&&validId(x.id)&&positive(x.target)&&typeof x.key==='string'&&/^[a-f0-9-]+$/.test(x.key));alertLog=arr('price-alert-log');reloadPrices();};
 const codeButton=id=>'<button class="tk" data-co="'+id+'">'+esc(sym(id))+'</button>';
 const mkCell=(val,sub='')=>'<td class="n">'+val+(sub?'<span class="sub">'+esc(sub)+'</span>':'')+'</td>';
 const fieldDefs=[['sharesM','Shares outstanding (millions)',true],['eps','Diluted EPS TTM ($/share)',false],['salesPerShare','Revenue TTM ($/share)',true],['bookPerShare','Book value, latest quarter ($/share)',false],['fcfPerShare','FCF TTM ($/share)',false],['netDebtM','Net debt ($M; debt minus cash)',false],['ebitdaM','EBITDA TTM ($M)',false]];
 const valuationCols=[['marketCap','Market cap',capfmt],['pe','P/E',mult],['ps','P/S',mult],['pb','P/B',mult],['pfcf','P/FCF',mult],['evEbitda','EV/EBITDA',mult]];
 function fundEditor(){
  const x=manual[editId]||{},f=x.fields||{},q=x.quote||{},today=new Date().toISOString().slice(0,10);
  return '<form method="post" id="fund-form"><div class="market-formhead"><label>Company<select id="fund-id">'+sel(editId)+'</select></label><span class="m">Use a verified closing price and dated financial inputs. Blank fields remain unavailable.</span></div><h3 class="quote-subhead">Recorded price (USD)</h3><div class="fields"><label>Closing price ($)<input name="price" type="number" min="0.000001" step="any" value="'+(positive(q.price)?q.price:'')+'"></label><label>Price date<input name="quoteDate" type="date" max="'+today+'" value="'+esc(q.date||'')+'"></label><label>Previous close ($) · optional<input name="previousClose" type="number" min="0.000001" step="any" value="'+(positive(q.previousClose)?q.previousClose:'')+'"></label><label class="wide">Price source<input name="quoteSource" maxlength="300" value="'+esc(q.source||'')+'" placeholder="e.g. exchange closing price or TradingView"></label></div><h3 class="quote-subhead">Financial inputs</h3><div class="fields">'+fieldDefs.map(([k,l,pos])=>'<label>'+l+'<input name="'+k+'" type="number" step="any" '+(pos?'min="0.000001"':'')+' placeholder="Not available" value="'+(finite(f[k])?f[k]:'')+'"></label>').join('')+'<label>Reporting / as-of date<input name="asOf" type="date" max="'+today+'" value="'+esc(x.asOf||'')+'"></label><label class="wide">Source (filing / report / URL)<input name="source" maxlength="300" value="'+esc(x.source||'')+'" placeholder="e.g. latest 10-Q, outstanding share count"></label></div><div class="market-actions"><button class="action" type="submit">Save inputs</button><button type="button" data-clear-fund>Clear inputs</button><span id="fund-message" class="m" role="status"></span></div></form>';
 }

 function valuationTable(){
  return rowtable(['Company','Quote','Shares (M)','Market cap','P/E','P/S','P/B','P/FCF','EV/EBITDA','Inputs'],defs.map(([id,s,name])=>{
   const q=recordedQuote(id),f=fieldsFor(id),v=valueFor(id),manualCount=Object.keys(manual[id]?.fields||{}).length;
   return '<tr><td>'+codeButton(id)+'<span class="sub">'+name+'</span></td>'+mkCell(usd(q?.price),q?quoteTime(q.time)+' · manual':'No recorded price')+mkCell(fmt(f.sharesM,2),sourceLabel(id,'sharesM'))+valuationCols.map(([k,l,format])=>mkCell(format(v[k]))).join('')+'<td class="n"><button data-edit-fund="'+id+'" type="button">'+(manualCount||q?'Edit inputs':'Add inputs')+'</button><span class="sub">'+esc(manualCount+' financial field(s)')+'</span></td></tr>';
  }));
 }
 function comparison(){
  const metric=valuationCols.find(c=>c[0]===compMetric)||valuationCols[0];
  const data=defs.filter(d=>compareIds.includes(d[0])).map(d=>({id:d[0],value:valueFor(d[0])[metric[0]]})).filter(d=>positive(d.value)).sort((a,b)=>b.value-a.value),max=data[0]?.value||1;
  const missing=defs.filter(d=>compareIds.includes(d[0])&&!data.some(x=>x.id===d[0]));
  return '<div class="comp-bars">'+(data.map(r=>'<div class="hb"><span>'+codeButton(r.id)+'</span><span><i style="width:'+r.value/max*100+'%"></i></span><b>'+metric[2](r.value)+'</b></div>').join('')||empty('No comparable positive values yet. Record prices and financial inputs.'))+'</div>'+(missing.length?'<div class="m">Unavailable: '+missing.map(d=>d[1]).join(', ')+'</div>':'')+'<div class="m">Same metric, same units. Reporting periods and business models may still differ.</div>';
 }
 function live(){
  return panel('Recorded market capitalization & valuation multiples','<div id="neo-market-status">'+status()+'</div><div id="neo-val-table">'+valuationTable()+'</div><div class="note">Market cap = recorded price × shares outstanding. P/E, P/S, P/B and P/FCF = quote ÷ corresponding per-share fundamentals. EV/EBITDA = (market cap + net debt) ÷ TTM EBITDA; provide net debt and EBITDA manually. Negative/zero denominators and missing data are excluded. Enter USD per-share fundamentals only. Shares and per-share figures may be stale or on different share bases.</div>')+
   panel('Valuation comparison','<div class="market-formhead"><label>Metric<select id="compare-metric">'+valuationCols.map(([k,l])=>'<option value="'+k+'" '+(compMetric===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label><div class="compare-checks">'+defs.map(([id,s])=>'<label><input type="checkbox" data-compare-id="'+id+'" '+(compareIds.includes(id)?'checked':'')+'> '+s+'</label>').join('')+'</div></div><div id="neo-live-compare">'+comparison()+'</div>')+
   panel('Fundamental inputs and sources','<div id="fund-editor">'+fundEditor()+'</div><div id="fund-detail">'+fundDetail()+'</div>');
 }
 function fundDetail(){
  const f=fieldsFor(editId);
  return rowtable(['Input','Value','Source'],fieldDefs.map(([k,l])=>'<tr><td>'+l+'</td>'+mkCell(fmt(f[k],4))+mkCell(esc(sourceLabel(editId,k)),finite(manual[editId]?.fields?.[k])?manual[editId].source:'')+'</tr>'));
 }
 function seriesChart(data,fmtY){
  data=data.filter(p=>finite(p.t)&&finite(p.v)).sort((a,b)=>a.t-b.t);
  if(data.length<2)return empty(data.length===1?'One observation saved. A second distinct quote time is needed to draw a line.':'No price observations yet. Enter a dated price to start recording.');
  const W=760,H=250,L=12,R=100,T=20,B=38, min=Math.min(...data.map(p=>p.v)),max=Math.max(...data.map(p=>p.v)),pad=(max-min)*.12||Math.max(Math.abs(max)*.02,1),lo=min-pad,hi=max+pad,span=data.at(-1).t-data[0].t||1;
  const xx=t=>L+(W-L-R)*(t-data[0].t)/span, yy=v=>T+(H-T-B)*(hi-v)/(hi-lo);
  const path=data.map(p=>xx(p.t).toFixed(2)+','+yy(p.v).toFixed(2)).join(' ');
  let grid='';for(let i=0;i<5;i++){let v=lo+(hi-lo)*i/4,y=yy(v);grid+='<line x1="'+L+'" y1="'+y+'" x2="'+(W-R)+'" y2="'+y+'" stroke="var(--line)" stroke-dasharray="3 3"/><text x="'+(W-R+7)+'" y="'+(y+4)+'">'+esc(fmtY(v))+'</text>'}
  const labels=[data[0].t,data[Math.floor(data.length/2)].t,data.at(-1).t].filter((t,i,a)=>a.indexOf(t)===i);
  const dots=data.length<=100?data.map(p=>'<circle cx="'+xx(p.t)+'" cy="'+yy(p.v)+'" r="3" fill="var(--amber)"><title>'+esc(datetime(p.t)+' : '+fmtY(p.v))+'</title></circle>').join(''):'';
  return '<svg class="neo-series" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Recorded series from '+esc(datetime(data[0].t))+' to '+esc(datetime(data.at(-1).t))+'">'+grid+'<polyline points="'+path+'" fill="none" stroke="var(--amber)" stroke-width="2.5" stroke-linejoin="round"/>'+dots+labels.map((t,i)=>'<text x="'+xx(t)+'" y="'+(H-8)+'" text-anchor="'+(i===0?'start':i===labels.length-1?'end':'middle')+'">'+esc(new Date(t).toLocaleDateString()+' '+new Date(t).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}))+'</text>').join('')+'</svg>';
 }
 function chartObserved(id){
  let points=Array.isArray(historyData[id])?historyData[id]:[];
  const range=chartRanges[id]||'all',until=points.at(-1)?.t||Date.now();
  if(range!=='all')points=points.filter(p=>p.t>=until-Number(range)*86400000);
  return seriesChart(points,usd)+'<div class="m">'+points.length+' unique recorded price dates · locally recorded, not full historical candles</div>'+(points.length?rowtable(['Quote time','Price'],points.slice(-5).reverse().map(p=>'<tr><td>'+esc(datetime(p.t))+'</td>'+mkCell(usd(p.v))+'</tr>')):'');
 }
 function chartWidget(d,index){
  if(!d.embedded)return '<div class="chart-provider-fallback"><span class="m">TradingView does not permit this exchange’s chart in embedded widgets.</span><a class="chart-external" target="_blank" rel="noopener noreferrer" href="https://www.tradingview.com/symbols/'+esc(d.slug)+'/">View '+esc(d.name)+' chart on TradingView</a></div>';
  const config={symbols:[[d.ticker,d.symbol+'|1D']],dateRanges:['1d|1','1m|30','3m|60','12m|1D','60m|1W','all|1M'],colorTheme:'dark',locale:'en',chartType:'area',autosize:true,width:'100%',height:'100%',showVolume:true,hideMarketStatus:false,isTransparent:false};
  const url='https://www.tradingview-widget.com/embed-widget/symbol-overview/?locale=en#'+encodeURIComponent(JSON.stringify(config));
  return '<iframe class="stock-chart-frame" title="'+esc(d.name+' ('+d.symbol+') historical stock chart by TradingView')+'" loading="'+(index===0?'eager':'lazy')+'" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" src="'+esc(url)+'"></iframe>';
 }
 function chartSummary(id){const q=recordedQuote(id);return '<div class="result-grid">'+stat('Recorded closing price',usd(q?.price),q?quoteTime(q.time):'Enter a price')+stat('Day change',signed(q?.changePercent),'vs. entered previous close',color(q?.changePercent))+stat('Previous close',usd(q?.previousClose),'Manual input')+'</div>'}
 const rangeOptions=[['all','All recorded'],['1','Latest day'],['7','Latest 7 days'],['30','Latest 30 days']];
 function recordedChart(d){
  if(!validId(d.id))return '';
  const range=chartRanges[d.id]||'all';
  return '<details class="chart-recorded"><summary>Recorded price history</summary><div class="chart-recorded-body"><div id="neo-chart-summary-'+d.id+'">'+chartSummary(d.id)+'</div><div class="market-formhead"><label>Range<select data-chart-range="'+d.id+'" aria-label="'+esc(d.name)+' recorded price range">'+rangeOptions.map(([k,l])=>'<option value="'+k+'" '+(range===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label><button type="button" data-open-inputs="'+d.id+'">Record prices / inputs</button></div><div id="neo-chart-observed-'+d.id+'">'+chartObserved(d.id)+'</div></div></details>';
 }
 function chartCard(d,index){
  return '<section class="panel market-panel chart-card" id="chart-'+d.id+'" aria-label="'+esc(d.name)+' stock chart"><div class="ph chart-card-head"><div><h2>'+esc(d.name)+'</h2><span class="m chart-exchange">'+esc(d.symbol)+'</span></div><div class="market-actions"><button type="button" data-co="'+d.id+'">Company profile</button><a target="_blank" rel="noopener noreferrer" href="https://www.tradingview.com/symbols/'+esc(d.slug)+'/">Open full chart</a></div></div><div class="pb">'+chartWidget(d,index)+recordedChart(d)+'</div></section>';
 }
 function chartsPage(){
  const options='<option value="">Choose company…</option>'+chartDefs.map(d=>'<option value="'+d.id+'" '+(d.id===chartId?'selected':'')+'>'+esc(d.ticker+' · '+d.name)+'</option>').join('');
  return panel('All company charts','<div class="market-formhead chart-gallery-controls"><div><strong>'+chartDefs.length+' listed companies</strong><div class="m">TradingView · exchange-delayed or last close. Some international charts must be opened on TradingView. Private companies have no public stock chart.</div></div><label>Jump to company<select id="chart-id">'+options+'</select></label></div>')+'<div id="chart-gallery" class="chart-gallery">'+chartDefs.map(chartCard).join('')+'</div>';
 }
 function jumpToChart(id){
  if(!validChart(id))return;
  chartId=id;
  const chooser=$('#chart-id');if(chooser)chooser.value=id;
  document.getElementById('chart-'+id)?.scrollIntoView({behavior:'instant',block:'start'});
 }
 function portfolioOutput(){
  const p=math.portfolio(positions,recordedQuotes);
  const summary='<div class="market-kpis">'+stat('Total cost basis',usd(p.cost),'USD · entered purchases')+stat('Market value',usd(p.value),p.complete?'All positions priced':p.priced+' / '+positions.length+' priced')+stat('Unrealized P/L',usd(p.pl),signed(p.returnPct),color(p.pl))+stat('Day P/L',usd(p.day),'vs. previous close',color(p.day))+'</div>';
  const rows=p.rows.map(r=>'<tr><td>'+codeButton(r.id)+'</td>'+mkCell(fmt(r.qty,4))+mkCell(usd(r.cost))+mkCell(usd(r.price),r.time?quoteTime(r.time):'No quote')+mkCell(usd(r.market))+mkCell('<span class="'+color(r.pl)+'">'+usd(r.pl)+'</span>')+mkCell('<span class="'+color(r.returnPct)+'">'+signed(r.returnPct)+'</span>')+mkCell(usd(r.dayPL))+'<td class="n"><button data-position-edit="'+r.key+'">Edit</button> <button data-position-remove="'+r.key+'">Remove</button></td></tr>');
  const alloc=p.complete&&p.value>0?'<div class="allocation">'+p.rows.map(r=>'<div class="hb"><span>'+sym(r.id)+'</span><span><i style="width:'+r.market/p.value*100+'%"></i></span><b>'+fmt(r.market/p.value*100,1)+'%</b></div>').join('')+'</div>':empty('Add holdings and record prices to see allocation.');
  return summary+(positions.length?rowtable(['Stock','Shares','Avg. cost','Quote','Value','Unrealized P/L','Return','Day P/L','Actions'],rows):empty('No holdings. Add your first position using the form.'))+'<h3 class="quote-subhead">Portfolio allocation by holding</h3>'+alloc;
 }
 function portfolioChart(){return seriesChart(portfolioHistory,usd)+'<div class="m">Recorded mark-to-market value with the current holdings; resets when holdings change. No deposits, dividends, trading fees, realized P/L or time-weighted return modeled.</div>'}
 function portfolioPage(){return panel('Portfolio performance','<div id="neo-market-status">'+status()+'</div><div id="neo-portfolio">'+portfolioOutput()+'</div>')+panel('Add or edit position','<form method="post" id="position-form"><div class="fields"><label>Stock<select name="company">'+sel('coreweave')+'</select></label><label>Shares<input name="qty" type="number" min="0.000001" step="any" required placeholder="10"></label><label>Average purchase cost ($/share)<input name="cost" type="number" min="0.000001" step="any" required placeholder="50"></label></div><input type="hidden" name="key"><div class="market-actions"><button class="action" type="submit">Save position</button><button type="reset">Clear form</button><span id="portfolio-message" class="m" role="status"></span></div></form><p class="m">Paper tracking only; positions are stored in this browser. Long holdings, USD, cost basis without fees. Missing quotes make totals unavailable rather than zero.</p>')+panel('Recorded portfolio value','<div id="neo-portfolio-chart">'+portfolioChart()+'</div>')}
 function screenOutput(){
  const q=screenQuery.trim().toLowerCase();
  const min=screenMinCap===''?null:Number(screenMinCap)*1000,pe=screenMaxPE===''?null:Number(screenMaxPE),ps=screenMaxPS===''?null:Number(screenMaxPS);
  if([min,pe,ps].some(n=>n!==null&&(!finite(n)||n<0)))return empty('Enter non-negative numeric filter values.');
  const rows=defs.map(([id,s,n])=>({id,s,n,q:recordedQuote(id),...valueFor(id)})).filter(r=>(!q||(r.n+' '+r.s).toLowerCase().includes(q))&&(!screenHideMissing||!!r.q)&&(!screenChange||(finite(r.q?.changePercent)&&(screenChange==='up'?r.q.changePercent>0:r.q.changePercent<0)))&&(min===null||(finite(r.marketCap)&&r.marketCap>=min))&&(pe===null||(finite(r.pe)&&r.pe<=pe))&&(ps===null||(finite(r.ps)&&r.ps<=ps)));
  const key=r=>screenSort==='price'?r.q?.price:screenSort==='change'?r.q?.changePercent:screenSort==='symbol'?r.s:r[screenSort];
  rows.sort((a,b)=>{const x=key(a),y=key(b);if(x==null)return y==null?0:1;if(y==null)return -1;return (typeof x==='string'?x.localeCompare(y):x-y)*sortDir});
  const sort=(k,l)=>'<button data-screen-sort="'+k+'">'+l+(screenSort===k?(sortDir===1?' ↑':' ↓'):'')+'</button>';
  return '<div class="m">'+rows.length+' / '+defs.length+' tracked stocks · missing metrics excluded by numeric filters</div>'+rowtable([sort('symbol','Company'),sort('price','Quote'),sort('change','Day change'),sort('marketCap','Market cap'),sort('pe','P/E'),sort('ps','P/S'),sort('pb','P/B'),sort('pfcf','P/FCF'),sort('evEbitda','EV/EBITDA')],rows.map(r=>'<tr><td>'+codeButton(r.id)+'<span class="sub">'+r.n+'</span></td>'+mkCell(usd(r.q?.price))+mkCell('<span class="'+color(r.q?.changePercent)+'">'+signed(r.q?.changePercent)+'</span>')+valuationCols.map(([k,l,format])=>mkCell(format(r[k]))).join('')+'</tr>'))+(!rows.length?empty('No stocks match. Clear filters or record prices.'): '');
 }
 function screenerPage(){return panel('US equity screener','<div id="neo-market-status">'+status()+'</div><div class="fields screen-fields"><label>Company or ticker<input id="screen-query" type="search" value="'+esc(screenQuery)+'" placeholder="Search"></label><label>Daily movement<select id="screen-change"><option value="">Any</option><option value="up" '+(screenChange==='up'?'selected':'')+'>Gainers</option><option value="down" '+(screenChange==='down'?'selected':'')+'>Decliners</option></select></label><label>Min market cap ($B)<input id="screen-cap" type="number" min="0" step="any" value="'+esc(screenMinCap)+'"></label><label>Max P/E<input id="screen-pe" type="number" min="0" step="any" value="'+esc(screenMaxPE)+'"></label><label>Max P/S<input id="screen-ps" type="number" min="0" step="any" value="'+esc(screenMaxPS)+'"></label></div><div class="market-actions"><label class="checkline"><input id="screen-quoted" type="checkbox" '+(screenHideMissing?'checked':'')+'> Only stocks with recorded prices</label><button data-screen-reset>Clear filters</button></div><div id="neo-screen">'+screenOutput()+'</div><div class="m">Coverage is the desk’s eleven tracked US equities, not every listed stock. Multiples use the same input sources as Market inputs.</div>')}
 function alertsOutput(){
  const rows=alerts.map(a=>{const q=recordedQuote(a.id);return '<tr><td>'+codeButton(a.id)+'</td>'+mkCell(a.direction==='above'?'At or above':'At or below')+mkCell(usd(a.target))+mkCell(usd(q?.price),q?quoteTime(q.time):'No quote')+mkCell(a.enabled?(a.fired?'<span class="up">Triggered</span>':'Armed'):'Paused')+'<td class="n"><button data-alert-toggle="'+a.key+'">'+(a.enabled?'Pause':'Resume')+'</button> <button data-alert-rearm="'+a.key+'">Re-arm</button> <button data-alert-remove="'+a.key+'">Remove</button></td></tr>'});
  return (alerts.length?rowtable(['Stock','Condition','Target','Quote','Status','Actions'],rows):empty('No alerts set. Create a target price below.'))+'<h3 class="quote-subhead">Alert history</h3>'+(alertLog.length?rowtable(['Triggered','Stock','Condition','Quote','Price date / timestamp'],alertLog.slice().reverse().slice(0,30).map(a=>'<tr><td>'+esc(datetime(a.at))+'</td>'+mkCell(esc(sym(a.id)))+mkCell((a.direction==='above'?'≥ ':'≤ ')+usd(a.target))+mkCell(usd(a.price))+mkCell(esc(datetime(a.time*1000)))+'</tr>')):empty('No alerts have triggered.'));
 }
 function alertsPage(){return panel('Price alerts','<div id="neo-market-status">'+status()+'</div><div class="note">Checks the threshold when a dated price is manually recorded, fires once, and can be re-armed. No real-time or background monitoring.</div><form method="post" id="alert-form"><div class="fields"><label>Stock<select name="company">'+sel('coreweave')+'</select></label><label>Condition<select name="direction"><option value="above">At or above</option><option value="below">At or below</option></select></label><label>Target price ($)<input name="target" type="number" min="0.000001" step="any" required placeholder="100"></label></div><div class="market-actions"><button class="action" type="submit">Create alert</button><span class="m" id="alert-message" role="status"></span></div></form><div id="neo-alerts">'+alertsOutput()+'</div>')}
 const views={live,charts:chartsPage,portfolio:portfolioPage,screener:screenerPage,alerts:alertsPage};
 const origRender=render;
 function profileValuation(){
  if(!['lab','cloud','memory'].includes(st.sec))return;
  const id=st.sel[st.sec];if(!validId(id))return;
  const q=recordedQuote(id),v=valueFor(id),host=$('#quote .quote-top');if(!host)return;
  let el=$('#company-valuation');
  if(!el){el=document.createElement('div');el.id='company-valuation';el.className='recorded-company-price';host.after(el)}
  el.innerHTML='<span class="m">CALCULATED VALUATION · '+(q?'DATED MANUAL PRICE':'NO RECORDED PRICE')+'</span><div class="mini-valuation">'+valuationCols.map(([key,label,format])=>'<span>'+label+' <strong>'+format(v[key])+'</strong></span>').join('')+'</div><div class="m">'+(q?esc(quoteTime(q.time))+' · Manually recorded; multiples use entered per-share fundamentals.':'Record a dated price and financial inputs to calculate market cap and multiples. Historical research remains below.')+'</div><div class="market-actions"><button type="button" data-chart-link="'+id+'">Stock chart</button><button type="button" data-open-inputs="'+id+'">Record prices / inputs</button></div>';
 }
 render=function(){
  if(!isMarket()){origRender();profileValuation();return}
  renderNavigation();
  $('#headline').innerHTML='<h2>'+pages[st.sec][0]+'</h2><p>'+pages[st.sec][1]+'</p>';$('#view').innerHTML=views[st.sec]();
  syncBadge();
 };
 function syncBadge(){const e=$('.snapshot-label');if(e)e.innerHTML=st.sec==='charts'?'<span>TRADINGVIEW CHARTS</span><small>Provider data · exchange-delayed</small>':isMarket()?'<span>MARKET TOOLS</span><small>Dated manual prices · USD</small>':'<span>HISTORICAL DATA</span><small>Research figures below are historical</small>'}
 const oldRender=render;render=function(){oldRender();syncBadge()};
 const update=(id,html)=>{const el=document.getElementById(id);if(el)el.innerHTML=html};
 function refreshOutputs(){
  profileValuation();
  if(st.sec==='live'){update('neo-val-table',valuationTable());update('neo-live-compare',comparison());update('fund-detail',fundDetail())}
  if(st.sec==='charts')for(const id of ids){update('neo-chart-summary-'+id,chartSummary(id));update('neo-chart-observed-'+id,chartObserved(id))}
  if(st.sec==='portfolio'){update('neo-portfolio',portfolioOutput());update('neo-portfolio-chart',portfolioChart())}
  if(st.sec==='screener')update('neo-screen',screenOutput());
  if(st.sec==='alerts')update('neo-alerts',alertsOutput());
  update('neo-market-status',status());
 }
 function popup(text){const el=$('#neo-alert-toast');if(el){el.textContent=text;el.hidden=false}}
 const toast=document.createElement('button');toast.type='button';toast.id='neo-alert-toast';toast.className='neo-alert-toast';toast.setAttribute('aria-live','polite');toast.hidden=true;document.body.append(toast);toast.addEventListener('click',()=>{toast.hidden=true;st.sec='alerts';history.replaceState(null,'','#alerts');render()});
 function evaluateAlerts(id){
  let changed=false;
  for(const a of alerts){if(a.id!==id)continue;const q=recordedQuote(a.id);if(a.enabled&&!a.fired&&math.alertMet(a.direction,a.target,q?.price)){a.fired=true;changed=true;alertLog.push({id:a.id,target:a.target,direction:a.direction,price:q.price,time:q.time,at:Date.now()});popup('PRICE ALERT · '+sym(a.id)+' '+usd(q.price)+' '+(a.direction==='above'?'≥':'≤')+' '+usd(a.target)+' · click to view')}}
  if(changed){alertLog=alertLog.slice(-100);save('price-alerts',alerts);save('price-alert-log',alertLog)}
 }
 function recordPortfolio(){
  const p=math.portfolio(positions,recordedQuotes);if(!p.complete)return;
  const t=Math.max(...p.rows.map(r=>r.time))*1000;
  if(!finite(t)||t<=0)return;
  const prior=portfolioHistory.findIndex(r=>r.t===t);
  if(prior>=0)portfolioHistory[prior]={t,v:p.value};else portfolioHistory.push({t,v:p.value});
  portfolioHistory=portfolioHistory.sort((a,b)=>a.t-b.t).slice(-1000);save('portfolio-history',portfolioHistory);
 }
 const priorQuotes=setRecordedQuotes;
 setRecordedQuotes=function(rows,changedId){
  priorQuotes(rows);
  for(const q of rows){if(q.id!==changedId||!validId(q.id)||!positive(q.price)||!positive(q.time))continue;let p=Array.isArray(historyData[q.id])?historyData[q.id]:[];const t=q.time*1000,idx=p.findIndex(r=>r.t===t);if(idx>=0)p[idx]={t,v:q.price};else p.push({t,v:q.price});historyData[q.id]=p.sort((a,b)=>a.t-b.t).slice(-1000)}
  if(rows.some(q=>q.id===changedId&&positive(q.price))){save('price-history',historyData);recordPortfolio();evaluateAlerts(changedId)}
  
  refreshOutputs();window.neoResearchUpdate?.();
 };
 function savedPrices(){
  return Object.entries(manual).flatMap(([id,x])=>{const q=x?.quote;
   if(!validId(id)||!positive(q?.price)||!/^\d{4}-\d{2}-\d{2}$/.test(q.date||'')||q.date>new Date().toISOString().slice(0,10)||!q.source)return [];
   const time=Date.parse(q.date+'T00:00:00Z')/1000,previousClose=positive(q.previousClose)?q.previousClose:null;
   if(!positive(time))return [];
   return [{id,symbol:sym(id),price:q.price,time,previousClose,change:previousClose?q.price-previousClose:null,changePercent:previousClose?(q.price/previousClose-1)*100:null,currency:'USD',source:q.source}];
  });
 }
 function reloadPrices(changedId=null){if(changedId)setRecordedQuotes(savedPrices(),changedId);else priorQuotes(savedPrices())}
 function changePortfolio(){portfolioHistory=[];save('portfolio-positions',positions);save('portfolio-history',portfolioHistory);recordPortfolio();refreshOutputs()}
 function activate(sec){st.sec=sec;history.replaceState(null,'','#'+sec);render()}
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-open-inputs')){if(validId(b.dataset.openInputs))editId=b.dataset.openInputs;if(st.sec!=='live')activate('live');else{update('fund-editor',fundEditor());update('fund-detail',fundDetail())}$('#fund-editor')?.scrollIntoView({behavior:'smooth'});return}
  if(b.dataset.chartLink&&validChart(b.dataset.chartLink)){chartId=b.dataset.chartLink;activate('charts');jumpToChart(chartId);return}
  if(b.dataset.editFund){editId=b.dataset.editFund;update('fund-editor',fundEditor());update('fund-detail',fundDetail());$('#fund-editor')?.scrollIntoView({behavior:'smooth'});return}
  if(b.hasAttribute('data-clear-fund')){delete manual[editId];save('manual-fundamentals',manual);reloadPrices();update('fund-editor',fundEditor());refreshOutputs();return}
  if(b.dataset.positionEdit){const p=positions.find(x=>x.key===b.dataset.positionEdit),f=$('#position-form');if(p&&f){f.elements.company.value=p.id;for(const k of ['qty','cost','key'])f.elements[k].value=p[k];f.scrollIntoView({behavior:'smooth'})}return}
  if(b.dataset.positionRemove){positions=positions.filter(x=>x.key!==b.dataset.positionRemove);changePortfolio();return}
  if(b.dataset.screenSort){sortDir=screenSort===b.dataset.screenSort?-sortDir:-1;screenSort=b.dataset.screenSort;update('neo-screen',screenOutput());return}
  if(b.hasAttribute('data-screen-reset')){screenQuery=screenChange=screenMinCap=screenMaxPE=screenMaxPS='';screenHideMissing=false;render();return}
  for(const k of ['alertToggle','alertRearm','alertRemove'])if(b.dataset[k]){
   const a=alerts.find(x=>x.key===b.dataset[k]);if(!a)return;
   if(k==='alertRemove')alerts=alerts.filter(x=>x!==a);else if(k==='alertToggle')a.enabled=!a.enabled;else{a.fired=false;a.enabled=true}
   save('price-alerts',alerts);refreshOutputs();return
  }
 });
 document.addEventListener('change',e=>{
  const x=e.target;
  if(x.id==='fund-id'){editId=x.value;update('fund-editor',fundEditor());update('fund-detail',fundDetail())}
  if(x.id==='compare-metric'){compMetric=x.value;update('neo-live-compare',comparison())}
  if(x.dataset.compareId){compareIds=x.checked?[...new Set([...compareIds,x.dataset.compareId])]:compareIds.filter(id=>id!==x.dataset.compareId);update('neo-live-compare',comparison())}
  if(x.id==='chart-id'){if(validChart(x.value))jumpToChart(x.value);else chartId=''}
  if(validId(x.dataset.chartRange)&&rangeOptions.some(([k])=>k===x.value)){const id=x.dataset.chartRange;chartRanges[id]=x.value;update('neo-chart-observed-'+id,chartObserved(id))}
 });
 document.addEventListener('input',e=>{const x=e.target;switch(x.id){case 'screen-query':screenQuery=x.value;break;case 'screen-change':screenChange=x.value;break;case 'screen-cap':screenMinCap=x.value;break;case 'screen-pe':screenMaxPE=x.value;break;case 'screen-ps':screenMaxPS=x.value;break;case 'screen-quoted':screenHideMissing=x.checked;break;default:return}update('neo-screen',screenOutput())});
 document.addEventListener('reset',e=>{if(e.target.id==='position-form')e.target.elements.key.value=''});
 document.addEventListener('submit',e=>{
  const f=e.target,formId=f.getAttribute('id');if(!['fund-form','position-form','alert-form'].includes(formId))return;e.preventDefault();if(!f.reportValidity())return;
  const data=new FormData(f),get=k=>String(data.get(k)||'').trim();
  if(formId==='fund-form'){
   const fields={};for(const [k,l,pos] of fieldDefs){if(get(k)!==''){const v=Number(get(k));if(!finite(v)||(pos&&v<=0)){$('#fund-message').textContent='Invalid '+l;return}fields[k]=v}}
   const asOf=get('asOf'),source=get('source'),today=new Date().toISOString().slice(0,10);
   if(Object.keys(fields).length&&(!asOf||asOf>today||!source)){$('#fund-message').textContent='Enter a valid reporting date and source for the financial inputs.';return}
   let quote=null;
   if(get('price')||get('quoteDate')||get('previousClose')||get('quoteSource')){
    const price=Number(get('price')),date=get('quoteDate'),previousClose=get('previousClose')?Number(get('previousClose')):null,quoteSource=get('quoteSource');
    if(!positive(price)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>today||!positive(Date.parse(date+'T00:00:00Z'))||!quoteSource||(previousClose!==null&&!positive(previousClose))){$('#fund-message').textContent='Enter a positive closing price, non-future date and source.';return}
    quote={price,date,previousClose,source:quoteSource};
   }
   if(Object.keys(fields).length||quote)manual[editId]={fields,asOf,source,...(quote?{quote}:{})};else delete manual[editId];
   save('manual-fundamentals',manual);reloadPrices(quote?editId:null);refreshOutputs();window.neoResearchUpdate?.();$('#fund-message').textContent='Saved · '+(storageWarning||'local browser');return
  }
  if(formId==='position-form'){
   const qty=Number(get('qty')),cost=Number(get('cost')),id=get('company'),key=get('key')||mkid();
   if(!validId(id)||!positive(qty)||!positive(cost)||!finite(qty*cost))return;
   const p={id,qty,cost,key};positions=positions.some(x=>x.key===key)?positions.map(x=>x.key===key?p:x):[...positions,p];changePortfolio();f.reset();f.elements.key.value='';$('#portfolio-message').textContent='Position saved · performance history reset for changed holdings';return
  }
  if(f.id==='alert-form'){
   const id=get('company'),direction=get('direction'),target=Number(get('target'));if(!validId(id)||!['above','below'].includes(direction)||!positive(target))return;
   alerts.push({id,direction,target,key:mkid(),enabled:true,fired:false});save('price-alerts',alerts);f.reset();refreshOutputs();$('#alert-message').textContent='Alert armed · checked when you record a price';
  }
 });
 reloadPrices();
 // Initial route was processed before these tabs were registered.
 const hash=resolveNavTab(location.hash.slice(1));if(Object.hasOwn(pages,hash))st.sec=hash;render();
})();

const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const recordedQuotes=Object.create(null);
const recordedQuote=id=>recordedQuotes[id];
const quoteTime=t=>new Date(t*1000).toISOString().slice(0,10);
function setRecordedQuotes(quotes){for(const id of Object.keys(recordedQuotes))delete recordedQuotes[id];for(const q of quotes){if(q&&q.id&&Number.isFinite(q.price)&&q.price>0&&Number.isFinite(q.time)&&q.time>0)recordedQuotes[q.id]=q}if(["lab","cloud","memory"].includes(st.sec))render()}
const byId=Object.fromEntries(CO.map(c=>[c[0],c]));
const SITEID={crwv:"coreweave",nbis:"nebius",spacex:"spacex",iren:"iren",aws:"aws",elice:"elice"};
const sites=Object.entries(SITES).flatMap(([k,a])=>a.map(s=>({...s,co:SITEID[k]})));
const inSec=(c,s)=>s==="lab"?c[2]==="Lab":s==="memory"?c[2]==="Memory":c[2]!=="Lab"&&c[2]!=="Memory";
const pts=id=>D.filter(d=>d[0]===id);
const find=(id,re)=>pts(id).find(d=>re.test(d[2]));
const tag=b=>`<span class="tag ${b===E||b===P?"w":""}">${b}</span>`;
const ext=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const pct=v=>v==null?"":`<span class="${v>=0?"up":"down"}">${v>=0?"▲":"▼"} ${Math.abs(v).toFixed(1)}%</span>`;
const money=v=>v==null?"–":v>=1000?"$"+(v/1000).toFixed(2)+"T":v>=1?"$"+(+v.toFixed(v>=100?0:1))+"B":"$"+Math.round(v*1000)+"M";
const st={sec:"lab",sel:{lab:"anthropic",cloud:"coreweave",memory:"micron"},periods:{lab:"overview",cloud:"quarterly",memory:"quarterly"},product:"",ch:"",sort:{k:"run",d:-1},q:"",fsec:"",cat:"",metric:0};
/* board values */
/* revenue shown when there is no true run-rate: value, what it is */
const ALT={nscale:[.141,"H1 26 half-year"],minimax:[.117,"H1 26 half-year"],lambda:[1.5,"FY26 expected"],fluidstack:[.66,"2026 projection"],together:[1.15,"Bookings"]};
const RUN=id=>{if(ARR[id]){const a=ARR[id].at(-1);return[a[2],`Run-rate, ${MON[a[1]-1]} ${String(a[0]).slice(2)}`,true]}if(QREV[id])return[+(QREV[id][1].at(-1)*4).toFixed(2),"Q3 x4",true];return ALT[id]?[...ALT[id],false]:[null,"",false]};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const VAL=id=>{if(Q[id])return[null,Q[id][2],"Market cap"];const d=pts(id).find(x=>x[1]==="Valuation");return d?[d[5],d[4],/target|sought|consider|talks|pre-money|weighed/i.test(d[2]+d[7])?"Proposed or pre-money":"Valuation"]:[null,"–",""]};
const capNum=id=>{if(Q[id]){const s=Q[id][2];return parseFloat(s.slice(1))*(s.includes("T")?1000:1)}return VAL(id)[0]};
const series=id=>QREV[id]?QREV[id][1]:ARR[id]?ARR[id].map(p=>p[2]):[];
function spark(a){const v=a.filter(x=>x!=null);if(v.length<2)return'<span class="m">–</span>';const mx=Math.max(...v),mn=Math.min(...v),r=mx-mn||1;
 const p=v.map((x,i)=>`${(i/(v.length-1)*60).toFixed(1)},${(18-(x-mn)/r*16).toFixed(1)}`).join(" ");
 return`<svg viewBox="0 0 60 20" style="width:60px;height:20px" aria-hidden="true"><polyline points="${p}" fill="none" stroke="${v.at(-1)>=v[0]?"var(--up)":"var(--down)"}" stroke-width="1.5"/></svg>`}
/* Separate reported fiscal periods from run-rate/snapshot measures. Four complete
   inherited calendar quarters may form a labeled derived calendar-year aggregate. */
const periodMode=()=>st.periods[st.sec]||'overview';
const periodName=m=>({overview:'Overview',annual:'Annual',quarterly:'Quarterly'})[m];
const periodButtons=()=>'<div class="period-switch" role="group" aria-label="Revenue reporting period">'+['overview','annual','quarterly'].map(m=>'<button type="button" data-research-period="'+m+'" aria-pressed="'+(periodMode()===m)+'">'+periodName(m)+'</button>').join('')+'</div>';
const periodIs=(label,mode)=>mode==='quarterly'?/\bQ[1-4]\b/i.test(label):/^(?:FY\s*)?20\d{2}$/i.test(label.trim());
const financialObs=(id,mode)=>pts(id).filter(d=>['Revenue','Profit','Capex'].includes(d[1])&&periodIs(d[3],mode)&&!['Projection','Headline only'].includes(d[6])&&!/run.rate|annualis|annualiz|\barr\b|guidance|target|projection|expected|bookings/i.test(d[2]));
function periodSeries(id,mode){
 const custom=fiscalRows(id,mode);
 if(custom.length)return custom.map(x=>({label:x[2],currency:x[4],value:x[5],scope:x[6],source:x[10],note:'Reported by issuer; period ended '+x[3]}));
 const q=QREV[id],r=REV[id];
 if(q){
  if(mode==='quarterly')return QTR.flatMap((label,i)=>Number.isFinite(q[1][i])?[{label,currency:'USD',value:q[1][i],scope:q[0],note:'Inherited historical series'}]:[]);
  const years=[...new Set(QTR.map(x=>x.slice(-2)))];
  return years.flatMap(y=>{const v=QTR.map((l,i)=>[l,q[1][i]]).filter(([l])=>l.endsWith(y));return v.length===4&&v.every(x=>Number.isFinite(x[1]))?[{label:'CY20'+y,currency:'USD',value:v.reduce((a,x)=>a+x[1],0),scope:q[0],note:'Derived sum of four inherited calendar quarters; not a reported fiscal-year result'}]:[]});
 }
 if(r&&mode==='quarterly')return r[0].flatMap((l,i)=>periodIs(l,'quarterly')&&Number.isFinite(r[1][i])?[{label:l,currency:'USD',value:r[1][i],scope:'Revenue',note:r[2]}]:[]);
 const obs=financialObs(id,mode).filter(d=>d[1]==='Revenue'&&Number.isFinite(d[5])&&/revenue/i.test(d[2])&&!/growth/i.test(d[2]));
 return obs.map(d=>({label:d[3],currency:'USD',value:d[5],scope:d[2],source:d[8],note:d[6]+' · '+d[7]})).sort((a,b)=>(Number(a.label.match(/20\d{2}/)?.[0]||0)-Number(b.label.match(/20\d{2}/)?.[0]||0))||(Number(a.label.match(/Q([1-4])/i)?.[1]||0)-Number(b.label.match(/Q([1-4])/i)?.[1]||0)));
}
function profileRevenue(id){
 const mode=periodMode(),added=ADDED_COMPANIES.some(c=>c[0]===id);
 if(mode==='overview'&&!added){const r=RUN(id);return{display:money(r[0]),label:r[1],sort:r[0],series:series(id)}}
 const list=periodSeries(id,mode==='overview'?'quarterly':mode),last=list.at(-1);
 return last?{display:nativeMoney(last.value,last.currency),label:last.label+' · '+last.scope+(last.note?.startsWith('Derived')?' · derived':/estimate/i.test(last.note)?' · estimate':''),sort:last.currency==='USD'?last.value:null,series:list.map(x=>x.value)}:{display:'—',label:'No matching period collected',sort:null,series:[]};
}
function periodChartData(id,mode){
 const x=periodSeries(id,mode);if(!x.length)return null;
 const scope=x.at(-1).scope;
 // Only chart a consistent currency/scope; preserve exact periods rather than filling gaps.
 const rows=x.filter(r=>r.currency===x.at(-1).currency&&r.scope===scope);
 return {rows,labels:rows.map(r=>r.label),values:rows.map(r=>r.value),format:v=>rows[0].currency==='USD'?nativeMoney(v,'USD'):(rows[0].currency==='KRW'?'₩':'¥')+(Math.abs(v)>=1000?(v/1000).toFixed(1)+'T':v.toFixed(0)+'B'),note:scope+' · '+[...new Set(rows.map(r=>r.note))].join(' · ')};
}
function reportedPeriodPanel(id,mode){
 const overview=mode==='overview';
 const obs=overview?pts(id).filter(d=>['Revenue','Profit','Capex','Funding','Valuation'].includes(d[1])):financialObs(id,mode);
 const header='<div class="ph"><h2>Financial record · '+esc(periodName(mode))+'</h2><span class="m">Sourced observations</span></div>';
 const tableHead='<div class="scroll"><table class="period-table"><thead><tr><th>Period / metric</th><th class="n">Value</th><th>Source</th></tr></thead><tbody>';
 const rows=obs.map(d=>'<tr><td>'+esc(d[3])+'<span class="sub">'+esc(d[2])+'</span></td><td class="n">'+esc(d[4])+'<span class="sub">'+esc(d[6])+'</span></td><td>'+ext(S[d[8]][1],esc(S[d[8]][0]))+'<span class="sub">'+esc(d[7])+'</span></td></tr>').join('');
 const seriesRows=overview?'':periodSeries(id,mode).map(r=>'<tr><td>'+esc(r.label)+'<span class="sub">'+esc(r.scope)+'</span></td><td class="n">'+esc(nativeMoney(r.value,r.currency))+'</td><td>'+(r.source&&S[r.source]?ext(S[r.source][1],esc(S[r.source][0])):'')+'<span class="sub">'+esc(r.note||'')+'</span></td></tr>').join('');
 const explanation=overview?'Dated revenue, profit, capex, funding and valuation observations. Run-rate and financing valuations are not fiscal revenue or live market capitalization.':'Annual means a completed fiscal year or explicitly labeled calendar-year sum, not run-rate or quarter × 4. Quarterly means a discrete quarter. Source labels distinguish estimates, filings and issuer statements.';
 return '<section class="period-financial">'+header+'<div class="pb">'+(rows||seriesRows?tableHead+seriesRows+rows+'</tbody></table></div>':'<div class="empty">No matching figures collected. Missing values are not estimated.</div>')+'<div class="chart-note">'+explanation+'</div>'+(COVERAGE_IR[id]?'<div class="m">'+ext(COVERAGE_IR[id],'Investor relations')+'</div>':'')+'</div></section>';
}
function board(){const list=CO.filter(c=>inSec(c,st.sec)&&(!st.product||st.sec!=="memory"||COVERAGE_PRODUCTS[c[0]]?.includes(st.product)));const k=st.sort.k;
 const key={name:c=>c[1],px:c=>recordedQuote(c[0])?.price??Q[c[0]]?.[0],chg:c=>recordedQuote(c[0])?.changePercent??Q[c[0]]?.[1],run:c=>profileRevenue(c[0]).sort,val:c=>capNum(c[0])}[k];
 list.sort((a,b)=>{const x=key(a),y=key(b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return-1;return(typeof x==="string"?x.localeCompare(y):x-y)*st.sort.d});
 const th=(k,l,n)=>`<th class="${n?"n":""}"><button data-sort="${k}">${l}${st.sort.k===k?(st.sort.d>0?" ↑":" ↓"):""}</button></th>`;
 return`<section class="panel"><div class="ph"><h2>${st.sec==="lab"?"Neo Lab":st.sec==="memory"?"Memory":"Neo Cloud"} board</h2><span class="m">${list.length} companies</span></div><div class="board-period"><span class="m">Reporting period</span>${periodButtons()}</div>${st.sec==="memory"?'<div class="memory-filter"><label>Product <select id="memory-product"><option value="">All memory products</option>'+["HBM","DRAM","NAND","SSD","NOR"].map(x=>'<option '+(st.product===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><span class="m">Native currencies · revenue sort USD only</span></div>':""}<div class="scroll"><table style="min-width:520px"><thead><tr>${th("name","Company")}${th("px","Price / snapshot",1)}${th("run",periodMode()==="overview"?"Revenue":periodName(periodMode())+" revenue",1)}${th("val","Value",1)}<th>Trend</th></tr></thead><tbody>${list.map(c=>{const id=c[0],q=Q[id],aq=recordedQuote(id),r=profileRevenue(id),v=VAL(id);return`<tr data-co="${id}" aria-selected="${st.sel[st.sec]===id}"><td><button class="tk">${CODE[id][0]}</button><span class="sub">${c[1]}${c[2]==="Benchmark"?" (benchmark)":""}</span></td><td class="n">${aq?`$${aq.price.toFixed(2)}<span class="sub">${pct(aq.changePercent)} · Manual</span><span class="sub">${esc(quoteTime(aq.time))}</span>`:q?`$${q[0].toFixed(2)}<span class="sub">${pct(q[1])} · Snapshot</span>`:`<span class="m">${CODE[id][1]}</span>`}</td><td class="n">${r.display}<span class="sub">${esc(r.label)}</span></td><td class="n">${v[1].replace(/ \(.*\)/,"").replace(/^(about|over|up to) /,"~")}<span class="sub">${v[2]}</span></td><td>${spark(r.series)}</td></tr>`}).join("")}</tbody></table></div></section>`}
function chart(labels,vals,type,fmt){const W=560,H=210,L=52,B=24,T=16;const v=vals.filter(x=>x!=null);if(!v.length)return"";const mx=Math.max(...v)*1.12;
 const y=x=>T+(H-T-B)*(1-x/mx),n=labels.length,step=(W-L-8)/n,x=i=>L+step*(i+.5);
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${labels.map((l,i)=>vals[i]==null?"":l+" "+fmt(vals[i])).join(", ")}">`;
 for(let g=0;g<=4;g++){const t=mx*g/4;s+=`<line x1="${L}" x2="${W-8}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${L-6}" y="${y(t)+4}" text-anchor="end">${fmt(t)}</text>`}
 if(type==="bar")vals.forEach((a,i)=>{if(a!=null)s+=`<rect x="${x(i)-step*.3}" y="${y(a)}" width="${step*.6}" height="${y(0)-y(a)}" fill="var(--amber)"><title>${labels[i]}: ${fmt(a)}</title></rect>`});
 else{const p=vals.map((a,i)=>a==null?null:[x(i),y(a)]).filter(Boolean);s+=`<path d="M${p[0][0]} ${y(0)} ${p.map(q=>"L"+q.join(" ")).join(" ")} L${p.at(-1)[0]} ${y(0)}Z" fill="var(--amber)" opacity=".13"/><polyline points="${p.join(" ")}" fill="none" stroke="var(--amber)" stroke-width="2"/>`;vals.forEach((a,i)=>{if(a!=null)s+=`<circle cx="${x(i)}" cy="${y(a)}" r="3.5" fill="var(--amber)"><title>${labels[i]}: ${fmt(a)}</title></circle>`})}
 const skip=Math.ceil(n/7);labels.forEach((l,i)=>{if((n-1-i)%skip===0)s+=`<text x="${x(i)}" y="${H-7}" text-anchor="middle">${l}</text>`});
 const last=vals.reduce((a,v,i)=>v==null?a:i,0);s+=`<text x="${x(last)}" y="${y(vals[last])-8}" text-anchor="middle" style="fill:var(--fg)">${fmt(vals[last])}</text>`;
 return s+"</svg>"}
function arrData(id){
 if(ARR[id]){const a=ARR[id],from=mi(a[0][0],a[0][1]),to=mi(a.at(-1)[0],a.at(-1)[1]),l=[],v=[];for(let m=from;m<=to;m++){l.push(MON[m%12]+" "+String(Math.floor(m/12)).slice(2));const p=a.find(p=>mi(p[0],p[1])===m);v.push(p?p[2]:null)}return[l,v,"Annualised revenue at the months reported. Methods differ between companies and sources."]}
 if(CARR[id])return CARR[id];
 if(QREV[id])return[QTR,QREV[id][1].map(x=>x==null?null:+(x*4).toFixed(3)),"No reported ARR. Calculated as quarterly revenue x 4."];
 return null}
function charts(id){const a=arrData(id),r=QREV[id]?[QTR,QREV[id][1],QREV[id][0]+" by calendar quarter."]:REV[id];
 const block=(title,d,type)=>`<div><b class="am">${title}</b>${d?chart(d[0],d[1],type,money)+`<span class="m">${d[2]}</span>`:'<div class="m">No figure collected.</div>'}</div>`;
 return block("ARR",a,"line")+block("Revenue",r,"bar")+(PWR[id]?`<div><b class="am">Power</b>${chart(QTR,PWR[id][1],"line",v=>+v.toFixed(1)+" GW")}<span class="m">${PWR[id][0]}.</span></div>`:"")}
function quote(){const id=st.sel[st.sec],c=byId[id],q=Q[id],r=RUN(id),v=VAL(id),s=sites.filter(x=>x.co===id),k=Object.keys(SITEID).find(k=>SITEID[k]===id),rt=k&&RATINGS[k],p=pts(id);
 const stat=(l,v,n)=>`<div class="stat"><span>${l}</span><b>${v}</b>${n?`<span>${n}</span>`:""}</div>`;
 const head=q?`<div><span class="big">$${q[0].toFixed(2)}</span> ${pct(q[1])}<div class="m">${q[5]}, 2026. ${ext(q[7],q[6])}</div></div>`:`<div><span class="big">${money(r[0])}</span> <span class="m">${r[1]||"revenue not collected"}</span></div>`;
 const tiles=[];if(q){tiles.push(stat("Market cap",q[2]),stat("52-week range",`$${q[3]} – $${q[4]}`,"As of 4 to 11 Dec"))}else tiles.push(stat(v[2]||"Valuation",v[1]));
 tiles.push(stat("Revenue",money(r[0]),r[1]),stat("Listing",CODE[id][1]));
 const seen=new Set(["Revenue","Valuation"]);p.forEach(d=>{if(!seen.has(d[1])){seen.add(d[1]);tiles.push(stat(d[2],d[4],d[3]))}});
 return`<section class="panel" id="quote"><div class="ph"><h2>${CODE[id][0]} · ${c[1]}</h2><span class="m">${c[3]}</span></div><div class="pb">${head}${q?`<div style="height:6px;background:var(--line);position:relative" aria-hidden="true"><i style="position:absolute;top:-2px;height:10px;width:3px;background:var(--amber);left:${Math.max(0,Math.min(99,(q[0]-q[3])/(q[4]-q[3])*100))}%"></i></div>`:""}${charts(id)}<div class="tiles">${tiles.join("")}</div>
 ${rt?`<div><b class="am">Credit: ${GRADE[rt.grade]}</b> ${rt.rows.map(x=>`${x.agency} ${x.rating}`).join(" · ")}<div class="m">${rt.note}</div></div>`:""}
 <div><b class="am">All data points (${p.length})</b>${p.map(d=>`<div class="feed"><div>${d[2]} <span class="m">· ${d[3]}</span></div><b class="mono">${d[4]}</b><div class="m">${d[7]} ${ext(S[d[8]][1],S[d[8]][0])}</div><div>${tag(d[6])}</div></div>`).join("")}</div>
 ${s.length?`<div><b class="am">Data centre sites (${s.length})</b><div class="m">As checked on 22 October 2026.</div>${s.map(x=>`<div class="feed"><div>${x.n} <span class="m">· ${x.loc}</span><div class="m">${x.stt} ${ext(x.src[1],x.src[0])}</div></div><div class="mono">${x.cap}<div><span class="tag">${STATUS[x.st]}</span></div></div></div>`).join("")}</div>`:""}</div></section>`}
function section(){const list=CO.filter(c=>inSec(c,st.sec));
 const top=list.map(c=>[c,...RUN(c[0])]).filter(x=>x[3]).sort((a,b)=>b[1]-a[1])[0];
 const listed=list.filter(c=>MARKET_LINKS[c[0]]);
 const cell=(l,v,n)=>`<div class="stat"><span>${l}</span><b>${v}</b><span>${n}</span></div>`;
 const extra=st.sec==="lab"?cell("Public listings",listed.map(c=>CODE[c[0]][0]).join(" "),"Others private or not priced"):st.sec==="memory"?cell("Coverage","HBM / DRAM / NAND","Includes flash storage and SSD"):cell("Power reported, CoreWeave","1.7 GW","Active, 30 Sep 2026");
 return`<div class="tiles">${cell("Companies tracked",list.length,st.sec==="lab"?"AI model labs":st.sec==="memory"?"Semiconductor memory and storage":"GPU clouds and hyperscalers")}${st.sec==="memory"||periodMode()!=="overview"?cell("Reporting period",periodName(periodMode()),"Actual or explicitly labeled estimates") :cell("Largest run-rate",money(top?.[1]),top?.[0]?.[1]||"Not collected")}${extra}${cell("Data points",D.filter(d=>list.some(c=>c[0]===d[0])).length,"Each with a source")}</div><div class="cols">${board()}${quote()}</div>`}
const MET=[["Run-rate revenue, Neo Lab",()=>CO.filter(c=>c[2]==="Lab").map(c=>[c,RUN(c[0])[2]?RUN(c[0])[0]:null,RUN(c[0])[1]]),money],
["Run-rate revenue, Neo Cloud (mostly Q3 x4)",()=>CO.filter(c=>c[2]==="Cloud").map(c=>[c,RUN(c[0])[2]?RUN(c[0])[0]:null,RUN(c[0])[1]]),money],
["Market cap or valuation (includes proposed)",()=>CO.map(c=>[c,capNum(c[0]),VAL(c[0])[2]]),money],
["Power, GW (not like for like)",()=>CO.map(c=>{const d=pts(c[0]).find(x=>x[1]==="Power");return[c,d?.[5],d?.[2]]}),v=>v+" GW"]];
function compare(){const m=MET[st.metric],r=m[1]().filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]),mx=r[0]?.[1]||1;
 return`<section class="panel"><div class="ph"><h2>Compare</h2><select id="metric" aria-label="Measure">${MET.map((x,i)=>`<option value="${i}" ${i===st.metric?"selected":""}>${x[0]}</option>`).join("")}</select></div><div class="pb"><div>${r.map(x=>`<div class="hb"><span>${x[0][1]}<div class="m">${x[2]||""}</div></span><span><i style="width:${x[1]/mx*100}%"></i></span><b>${m[2](x[1])}</b></div>`).join("")}</div><span class="m">Linear scale. Companies with no figure are left out. AWS is excluded from the run-rate views.</span></div></section>`}
const rows=()=>{const w=st.q.toLowerCase().split(/\s+/).filter(Boolean);return D.filter(d=>{const c=byId[d[0]],t=[c[1],CODE[d[0]][0],d[1],d[2],d[3],d[4],d[6],d[7]].join(" ").toLowerCase();return w.every(x=>t.includes(x))&&(!st.fsec||inSec(c,st.fsec))&&(!st.cat||d[1]===st.cat)})};
function fill(){const r=rows();$("#n").textContent=r.length+" of "+D.length;$("#tbl").innerHTML=`<table style="min-width:760px"><thead><tr><th>Company</th><th>Data point</th><th>Period</th><th class="n">Value</th><th>Confidence</th><th>Note</th><th>Source</th></tr></thead><tbody>${r.map(d=>`<tr data-co="${d[0]}"><td><button class="tk">${CODE[d[0]][0]}</button></td><td>${d[2]}<span class="sub">${d[1]}</span></td><td>${d[3]}</td><td class="n">${d[4]}</td><td>${tag(d[6])}</td><td>${d[7]}</td><td>${ext(S[d[8]][1],S[d[8]][0])}</td></tr>`).join("")||'<tr><td colspan="7">Nothing matches. Try another word or clear a filter.</td></tr>'}</tbody></table>`}
function dataView(){const o=(v,l,c)=>`<option value="${v}" ${v===c?"selected":""}>${l}</option>`;
 return`<section class="panel"><div class="ph"><h2>All data <span id="n" class="m"></span></h2><button id="copy">Copy as CSV</button></div><div class="pb"><div class="seg"><input id="q" type="search" placeholder="Search: power, valuation, net loss" aria-label="Search data" value="${esc(st.q)}"><select id="fsec" aria-label="Section">${o("","All sections",st.fsec)}${o("lab","Neo Lab",st.fsec)}${o("cloud","Neo Cloud",st.fsec)}${o("memory","Memory",st.fsec)}</select><select id="cat" aria-label="Category">${o("","All categories",st.cat)}${[...new Set(D.map(d=>d[1]))].sort().map(c=>o(c,c,st.cat)).join("")}</select></div><div class="scroll" id="tbl"></div></div></section>
 <section class="panel"><div class="ph"><h2>Known gaps</h2></div><div class="pb"><ul><li>Original research share prices are snapshots; Manual dated prices are separate. TradingView charts and external quote links are available; no automated raw-price feed.</li><li>Anthropic filing figures come from third-party summaries. Check them on SEC EDGAR.</li><li>Older history carried from two earlier trackers was not re-checked.</li><li>Not covered: more labs and clouds, GPU hourly prices, headcount and most chip counts.</li></ul></div></section>`}
const TABS=[["lab","Neo Lab"],["cloud","Neo Cloud"],["memory","Memory"],["compare","Compare"],["data","All data"]];
// Preserve existing research routes and group related tools under main sections.
const NAV_GROUPS=[
 {id:'ai',label:'AI',nav:'#ai-tabs',last:'lab',sections:[['lab','AI Labs'],['cloud','Compute & Cloud'],['memory','Memory'],['infrastructure','Infrastructure'],['industry','AI Intel']]},
 {id:'my-stock',label:'My Stock',nav:'#stock-tabs',last:'portfolio',sections:[['portfolio','Portfolio'],['screener','Screener'],['alerts','Alerts']]}
];
const groupFor=key=>NAV_GROUPS.find(g=>g.sections.some(([id])=>key===id));
const resolveNavTab=key=>NAV_GROUPS.find(g=>g.id===key)?.last||key;
function renderNavigation(){
 const active=groupFor(st.sec);
 if(active)active.last=st.sec;
 const names={compare:'Compare',data:'Data Explorer',valuation:'Valuation',workspace:'Workspace'};
 const primary=[...NAV_GROUPS.filter(g=>g.sections.some(([id])=>TABS.some(t=>t[0]===id))).map(g=>[g.id,g.label]),...TABS.filter(([id])=>!groupFor(id))];
 const button=([id,label],pressed)=>'<button type="button" data-tab="'+id+'" aria-pressed="'+pressed+'">'+esc(names[id]||label)+'</button>';
 const top=$('#tabs');
 const primaryHtml=primary.map(t=>button(t,t[0]===(active?.id||st.sec))).join('');
 if(top.innerHTML!==primaryHtml)top.innerHTML=primaryHtml;
 for(const g of NAV_GROUPS){
  const sub=$(g.nav);if(!sub)continue;
  sub.hidden=active!==g;
  const subHtml=g.sections.filter(([id])=>TABS.some(t=>t[0]===id)).map(t=>button(t,st.sec===t[0])).join('');
  if(sub.innerHTML!==subHtml)sub.innerHTML=subHtml;
 }
}
function render(){renderNavigation();
 $("#view").innerHTML=st.sec==="compare"?compare():st.sec==="data"?dataView():section();if(st.sec==="data")fill()}
function open_(id){st.sec=byId[id][2]==="Lab"?"lab":byId[id][2]==="Memory"?"memory":"cloud";st.sel[st.sec]=id;if(st.sec==='memory'&&st.product&&!COVERAGE_PRODUCTS[id]?.includes(st.product))st.product='';st.ch="";render();history.replaceState(null,"","#"+st.sec);if(innerWidth<1080)$("#quote").scrollIntoView({behavior:"smooth"})}
/* Only public-market listings belong in the tape; never fabricate missing quotes. */
const tape=$("#tape"),tapeToggle=$("#tape-toggle");
const tapeListed=id=>byId[id]&&["Nasdaq","NYSE","Hong Kong","KOSDAQ","KRX","Tokyo"].includes(CODE[id]?.[1]);
const tapeIds=[...Object.keys(Q).filter(tapeListed),...CO.map(c=>c[0]).filter(id=>!Q[id]&&tapeListed(id))];
const tapeStatus=id=>CODE[id][1];
const tapeItems=tapeIds.map(id=>{
 const q=Q[id],name=byId[id][1],code=CODE[id][0];
 return `<button type="button" data-co="${id}" title="${esc(name)} · ${esc(q?q[5]+' (historical snapshot)':CODE[id][1]+' · No stock quote available')}"><b class="am">${esc(code)}</b><span class="${q?"":"tape-unavailable"}">${q?'$'+q[0].toFixed(2):'—'}</span>${q?pct(q[1]):'<span class="m tape-no-quote">No quote</span>'}<span class="m">${esc(q?q[5].split(/,| close/)[0]:tapeStatus(id))}</span></button>`;
}).join("");
tape.innerHTML=`<div class="tape-run">${tapeItems}</div>${`<div class="tape-run tape-repeat" aria-hidden="true">${tapeItems}</div>`.repeat(2)}`;
const tapeRun=tape.querySelector(".tape-run");
tape.querySelectorAll(".tape-repeat button").forEach(b=>{b.tabIndex=-1;b.addEventListener("mousedown",e=>e.preventDefault())});
const tapeMotion=matchMedia("(prefers-reduced-motion: reduce)");
let tapePaused=tapeMotion.matches,tapeHover=false,tapeFocus=false,tapeAt=0,tapePosition=0;
function tapeSetPaused(paused){
 tapePaused=paused;tapeToggle.textContent=paused?"▶":"Ⅱ";
 tapeToggle.setAttribute("aria-label",paused?"Play market ticker":"Pause market ticker");
 tapeToggle.title=paused?"Play market ticker":"Pause market ticker";
 tape.classList.toggle("tape-paused",paused);
}
tapeSetPaused(tapePaused);
tapeToggle.addEventListener("click",()=>tapeSetPaused(!tapePaused));
tapeMotion.addEventListener("change",e=>tapeSetPaused(e.matches));
tape.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")tapeHover=true});
tape.addEventListener("pointerleave",()=>{tapeHover=false});
tape.addEventListener("focusin",()=>{tapeFocus=true});
tape.addEventListener("focusout",e=>{if(!tape.contains(e.relatedTarget))tapeFocus=false});
tape.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")tapeSetPaused(true)});
function tapeFrame(now){
 const dt=Math.min(now-(tapeAt||now),40);tapeAt=now;
 if(!tapePaused&&!tapeHover&&!tapeFocus&&!document.hidden){
  const width=tapeRun.getBoundingClientRect().width;
  if(width>0){
   if(Math.abs(tape.scrollLeft-tapePosition)>1)tapePosition=tape.scrollLeft;
   tapePosition=(tapePosition+dt*.055)%width;
   tape.scrollLeft=tapePosition;
  }
 }else tapePosition=tape.scrollLeft;
 requestAnimationFrame(tapeFrame);
}
requestAnimationFrame(tapeFrame);
$("#names").innerHTML=CO.map(c=>`<option value="${c[1]}">${CODE[c[0]][0]}</option>`).join("");
/* Additional research tools. Financial observations are inherited from the original snapshot; no source verification is implied. */
const saved = (key,fallback)=>{try{return JSON.parse(localStorage.getItem('neo-v2:'+key))??fallback}catch{return fallback}};
const persist=(key,value)=>{try{localStorage.setItem('neo-v2:'+key,JSON.stringify(value));return true}catch{return false}};
let watch=saved('watch',[]).filter(id=>byId[id]),notes=saved('notes',{}),infraFilter='',infraStatus='';
const titles={memory:['Memory & Storage','Track memory manufacturers, HBM, DRAM, NAND and SSD markets.'],lab:['Neo Labs','Research AI model developers, revenue, funding and valuations.'],cloud:['Neo Cloud','Track GPU cloud businesses, capital intensity and capacity.'],compare:['Company Comparison','Compare comparable measures with transparent definitions.'],data:['Research Data','Search, inspect and export the underlying observations.'],valuation:['Valuation Lab','Model hypothetical enterprise values using free cash flow assumptions.'],infrastructure:['Infrastructure','Explore the data-centre footprint by operator and development status.'],workspace:['My Workspace','Save companies and keep research notes in this browser.']};
TABS.push(['valuation','Valuation Lab'],['infrastructure','Infrastructure'],['workspace','My Workspace']);
const _quote=quote;
quote=function(){const id=st.sel[st.sec];return _quote().replace('<span class="m">'+byId[id][3]+'</span>','<span class="m">'+byId[id][3]+'</span><button class="star" data-watch="'+id+'" aria-label="Toggle watchlist">'+(watch.includes(id)?'★ Saved':'☆ Watch')+'</button>')};
const _board=board;
board=function(){return _board().replace('<th>Trend</th>','<th>Revenue trend</th>').replace('>Revenue','>Revenue measure')};
const _charts=charts;
charts=function(id){return _charts(id).replace('>ARR</b>','>'+(ARR[id]?'Revenue run-rate':CARR[id]?'Reported ARR':'Annualized revenue estimate')+'</b>')};
const _dataView=dataView;
dataView=function(){return '<div class="note">Original observations are inherited; new company coverage is sourced from dated disclosures. Treat all observations as historical research inputs, not live market data.</div>'+_dataView().replace('Copy as CSV','Copy CSV').replace('<button id="copy">Copy CSV</button>','<div class="toolbar"><button id="copy">Copy CSV</button><button id="download-csv">Download CSV</button></div>')};
const narrowMET=[
['Annualized revenue observations • Labs',()=>CO.filter(c=>c[2]==='Lab'&&ARR[c[0]]).map(c=>[c,RUN(c[0])[0],RUN(c[0])[1]]),money],
['Latest quarterly revenue × 4 • Cloud',()=>CO.filter(c=>c[2]==='Cloud'&&QREV[c[0]]).map(c=>[c,QREV[c[0]][1].at(-1)*4,QREV[c[0]][0]+' · Q3 × 4']),money],
['Market capitalization • Listed snapshots',()=>CO.filter(c=>Q[c[0]]).map(c=>[c,capNum(c[0]),'Market cap · snapshot']),money],
['Non-market-cap valuations • Reported or proposed',()=>CO.filter(c=>!Q[c[0]]).map(c=>[c,capNum(c[0]),VAL(c[0])[2]]),money],
...['Active power','Contracted power','Nameplate compute','Secured grid power'].map(prefix=>[prefix+' (GW)',()=>CO.map(c=>{const d=pts(c[0]).find(x=>x[1]==='Power'&&x[2].toLowerCase().startsWith(prefix.toLowerCase()));return[c,d?.[5],d?.[2]]}),v=>v+' GW'])
];
MET.splice(0,MET.length,...narrowMET);
for(const [kind,label] of [['annual','Annual'],['quarterly','Quarterly']])for(const currency of ['USD','KRW','JPY'])MET.push([label+' revenue observations · '+currency,()=>CO.map(c=>{const a=periodSeries(c[0],kind).at(-1);return[c,a?.currency===currency?a.value:null,a?a.label+' · '+a.scope+' · '+a.note:'']}),v=>nativeMoney(v,currency)]);
const _compare=compare;
compare=function(){return _compare().replace('Linear scale. Companies with no figure are left out. AWS is excluded from the run-rate views.','Linear scale. Missing observations are excluded. Each metric has its own definition; even within a measure, dates and reporting scope can vary.');};
const card=(label,value,sub='')=>'<div class="stat"><span>'+label+'</span><b>'+value+'</b><span>'+sub+'</span></div>';
const num=(v)=>Number.isFinite(v)?'$'+v.toLocaleString(undefined,{maximumFractionDigits:2})+'B':'—';
function valuation(){return '<section class="panel"><div class="ph"><h2>Five-year discounted cash flow</h2><span class="tag w">Hypothetical assumptions</span></div><div class="pb"><div class="note">This is a scenario calculator, not a recommendation or price target. Inputs are editable assumptions in USD billions, not verified company forecasts.</div><div class="fields"><label>Starting annual revenue ($B)<input id="v-revenue" type="number" value="10" min="0" step="0.1"></label><label>Annual revenue growth (%)<input id="v-growth" type="number" value="25" min="-99" step="1"></label><label>Free cash flow margin (%)<input id="v-margin" type="number" value="15" min="-100" max="100" step="1"></label><label>Discount rate / WACC (%)<input id="v-wacc" type="number" value="12" min="0.1" step="0.1"></label><label>Terminal growth (%)<input id="v-terminal" type="number" value="3" min="-99" step="0.1"></label><label>Net debt ($B, negative = net cash)<input id="v-debt" type="number" value="2" step="0.1"></label></div><div id="v-output" aria-live="polite"></div></div></section>'}
function dcf(revenue,growth,margin,wacc,terminal,debt){let flows=[],pv=0;for(let y=1;y<=5;y++){const r=revenue*(1+growth)**y,f=r*margin;flows.push([r,f]);pv+=f/(1+wacc)**y}const tv=flows[4][1]*(1+terminal)/(wacc-terminal)/(1+wacc)**5;return {flows,ev:pv+tv,equity:pv+tv-debt,tv,pv}}
function calc(){const el=$('#v-output');if(!el)return;const keys=['revenue','growth','margin','wacc','terminal','debt'],inputs=keys.map(k=>$('#v-'+k));let [r,g,m,w,t,d]=inputs.map(x=>x.valueAsNumber);if(inputs.some(x=>!x.checkValidity())||![r,g,m,w,t,d].every(Number.isFinite)||w<=t){el.innerHTML='<div class="note">Enter valid numeric assumptions. WACC must be greater than terminal growth.</div>';return}g/=100;m/=100;w/=100;t/=100;const a=dcf(r,g,m,w,t,d);const bear=dcf(r,Math.max(-.99,g-.1),m-.05,w,t,d),bull=dcf(r,g+.1,m+.05,w,t,d);el.innerHTML='<div class="result-grid">'+card('Enterprise value',num(a.ev),'Present value of operating cash flows')+card('Equity value',num(a.equity),'Enterprise value less net debt')+card('Terminal value (PV)',num(a.tv),'Discounted perpetuity')+'</div><div class="panel" style="margin-top:14px"><div class="ph"><h2>Scenario equity value</h2></div><div class="pb"><div class="result-grid">'+card('Bear',num(bear.equity),'Growth −10 pp (floor −99%); margin −5 pp')+card('Base',num(a.equity),'Your assumptions')+card('Bull',num(bull.equity),'Growth +10 pp; margin +5 pp')+'</div><div class="scroll"><table><thead><tr><th>Forecast ($B)</th>'+a.flows.map((_,i)=>'<th class="n">Year '+(i+1)+'</th>').join('')+'</tr></thead><tbody><tr><td>Revenue</td>'+a.flows.map(f=>'<td class="n">'+num(f[0])+'</td>').join('')+'</tr><tr><td>Free cash flow</td>'+a.flows.map(f=>'<td class="n">'+num(f[1])+'</td>').join('')+'</tr></tbody></table></div></div></div>'}
function infra(){const list=sites.filter(s=>(!infraFilter||s.co===infraFilter)&&(!infraStatus||s.st===infraStatus));return '<section class="panel"><div class="ph"><h2>Data-centre directory · '+list.length+' sites</h2><div class="toolbar"><select id="infra-company"><option value="">All operators</option>'+Object.values(SITEID).map(id=>'<option value="'+id+'" '+(infraFilter===id?'selected':'')+'>'+byId[id][1]+'</option>').join('')+'</select><select id="infra-status"><option value="">All statuses</option>'+Object.entries(STATUS).map(([k,v])=>'<option value="'+k+'" '+(infraStatus===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div></div><div class="pb"><div class="note">Capacity definitions differ across operators. Site values and status are historical observations, not verified live capacity.</div><div class="site-grid">'+(list.map(s=>'<article class="site"><span class="tag">'+esc(STATUS[s.st]||s.st)+'</span><h3>'+esc(s.n)+'</h3><p class="m">'+esc(byId[s.co]?.[1]||'')+' · '+esc(s.loc)+'</p><div class="capacity">'+esc(s.cap||'Not reported')+'</div><p>'+esc(s.stt||'')+'</p><p>'+esc(s.gpus||'')+'</p><p>'+esc(s.note||'')+'</p>'+ext(s.src[1],s.src[0])+'</article>').join('')||'<div class="empty">No matching sites.</div>')+'</div></div></section>'}
function workspace(){return '<section class="panel"><div class="ph"><h2>Watchlist · '+watch.length+(watch.length===1?' company':' companies')+'</h2><select id="add-watch"><option value="">Add company…</option>'+CO.filter(c=>!watch.includes(c[0])).map(c=>'<option value="'+c[0]+'">'+c[1]+'</option>').join('')+'</select></div><div class="pb">'+(watch.map(id=>'<div class="watch-row"><button class="tk" data-co="'+id+'">'+byId[id][1]+'</button><span class="m">'+CODE[id][1]+'</span><button data-watch="'+id+'">Remove</button></div>').join('')||'<div class="empty">Add a company here or use Watch on a company profile.</div>')+'</div></section><section class="panel"><div class="ph"><h2>Research notebook</h2><span id="note-status" class="m">Stored locally</span></div><div class="pb"><textarea id="research-note" class="research-note" placeholder="Write your investment thesis, questions, or source checks...">'+esc(notes.general||'')+'</textarea><button id="save-note" class="action">Save notes</button></div></section>'}
render=function(){ renderNavigation();const tt=titles[st.sec]||titles.lab;$('#headline').innerHTML='<h2>'+tt[0]+'</h2><p>'+tt[1]+'</p>';$('#view').innerHTML=st.sec==='compare'?compare():st.sec==='data'?dataView():st.sec==='valuation'?valuation():st.sec==='infrastructure'?infra():st.sec==='workspace'?workspace():section();if(st.sec==='data')fill();if(st.sec==='valuation')calc()};
document.addEventListener('click',e=>{const w=e.target.closest('[data-watch]');if(w){e.stopImmediatePropagation();let id=w.dataset.watch;watch=watch.includes(id)?watch.filter(x=>x!==id):[...watch,id];persist('watch',watch);render();return}if(e.target.id==='save-note'){notes.general=$('#research-note').value;$('#note-status').textContent=persist('notes',notes)?'Saved in this browser':'Storage unavailable';}if(e.target.id==='download-csv'){const csv=[['Company','Category','Metric','Period','Value','Confidence','Note','Source'],...rows().map(x=>[byId[x[0]][1],x[1],x[2],x[3],x[4],x[6],x[7],S[x[8]][1]])].map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='neo-research-data.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}},true);
document.addEventListener('input',e=>{if(e.target.id.startsWith('v-'))calc()});
document.addEventListener('change',e=>{if(e.target.id==='infra-company'){infraFilter=e.target.value;render()}else if(e.target.id==='infra-status'){infraStatus=e.target.value;render()}else if(e.target.id==='add-watch'&&e.target.value){watch=[...new Set([...watch,e.target.value])];persist('watch',watch);render()}});


document.addEventListener("click",e=>{const t=e.target.closest("[data-tab],[data-ch],[data-sort],[data-co],#copy");if(!t||e.target.closest("a"))return;const d=t.dataset;
 if(d.tab){st.sec=resolveNavTab(d.tab);st.ch="";history.replaceState(null,"","#"+st.sec);render()}
 else if(d.ch){st.ch=d.ch;render()}
 else if(d.sort){st.sort={k:d.sort,d:st.sort.k===d.sort?-st.sort.d:d.sort==="name"?1:-1};render()}
 else if(d.co)open_(d.co);
 else{const csv=[["Company","Category","Data point","Period","Value","Confidence","Note","Source"],...rows().map(x=>[byId[x[0]][1],x[1],x[2],x[3],x[4],x[6],x[7],S[x[8]][1]])].map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(",")).join("\n");
  const fail=()=>{const a=document.createElement("textarea");a.value=csv;a.rows=8;a.style.width="100%";$("#tbl").before(a);a.select()};
  try{navigator.clipboard.writeText(csv).then(()=>t.textContent="Copied",fail)}catch(x){fail()}}});
document.addEventListener("input",e=>{const i=e.target.id;if(i==="metric"){st.metric=+e.target.value;render()}else if(["q","fsec","cat"].includes(i)){st[i]=e.target.value;fill()}});
$("#cmd").addEventListener("keydown",e=>{if(e.key!=="Enter")return;const w=e.target.value.trim().toLowerCase();if(!w)return;const c=CO.find(c=>c[1].toLowerCase()===w||CODE[c[0]][0].toLowerCase()===w)||CO.find(c=>(c[1]+" "+CODE[c[0]][0]).toLowerCase().includes(w));if(c){e.target.value="";open_(c[0])}else{e.target.value="";e.target.placeholder="No match. Try CoreWeave or OPENAI"}});
addEventListener("keydown",e=>{if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$("#cmd").focus()}});

/* NEO terminal visual system: dark theme only. */
const terminalBoard=board;
board=function(){return terminalBoard().replace('<section class="panel">','<section class="panel board-panel">').replace('Neo Lab board','AI LABS / COMPANY SCREEN').replace('Neo Cloud board','CLOUD / COMPANY SCREEN').replace('Memory board','MEMORY / COMPANY SCREEN').replace('</section>','<div class="board-foot">Select a company to inspect its financial history. Revenue measures may have different scopes.</div></section>')};
const terminalSection=section;
section=function(){return terminalSection().replace('<div class="tiles">','<div class="overview">')};
function chartVisual(labels,vals,type,fmt){
const W=600,H=225,L=14,R=71,T=17,B=31; const v=vals.filter(x=>x!=null);if(!v.length)return '';
const mx=Math.max(...v)*1.13||1,n=labels.length,step=(W-L-R)/Math.max(n,1),x=i=>L+step*(i+.5),y=a=>T+(H-B-T)*(1-a/mx);
const dots=vals.map((a,i)=>a==null?null:[x(i),y(a),i]).filter(Boolean);
let g='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(labels.map((l,i)=>vals[i]==null?'':l+' '+fmt(vals[i])).filter(Boolean).join(', '))+'"><defs><linearGradient id="neo-gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent)" stop-opacity=".25"/><stop offset="100%" stop-color="var(--accent)" stop-opacity=".015"/></linearGradient></defs>';
for(let i=0;i<5;i++){let a=mx*i/4;g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(a)+'" y2="'+y(a)+'" stroke="var(--chart-grid)" stroke-dasharray="3 4"/><text x="'+(W-R+9)+'" y="'+(y(a)+4)+'">'+fmt(a)+'</text>'}
if(type==='bar'){dots.forEach(([a,b,i])=>{g+='<rect x="'+(a-step*.29)+'" y="'+b+'" width="'+(step*.58)+'" height="'+(y(0)-b)+'" fill="var(--accent)" opacity=".85"><title>'+esc(labels[i]+': '+fmt(vals[i]))+'</title></rect>'})}
else{const p=dots.map(a=>a[0]+','+a[1]).join(' ');g+='<path d="M'+dots[0][0]+' '+y(0)+' L'+p.replace(/ /g,' L')+' L'+dots.at(-1)[0]+' '+y(0)+'Z" fill="url(#neo-gradient)"/><polyline points="'+p+'" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';dots.forEach(([a,b,i])=>{g+='<circle cx="'+a+'" cy="'+b+'" r="3.6" stroke="var(--accent)" fill="var(--panel)" stroke-width="1.8"><title>'+esc(labels[i]+': '+fmt(vals[i]))+'</title></circle>'})}
const skip=Math.max(1,Math.ceil(n/6));labels.forEach((l,i)=>{if((n-1-i)%skip===0)g+='<text x="'+x(i)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(l)+'</text>'});
let [px,py,i]=dots.at(-1);g+='<line x1="'+px+'" y1="'+py+'" x2="'+(W-R)+'" y2="'+py+'" stroke="var(--accent)" stroke-dasharray="3 3"/><rect x="'+(W-R+3)+'" y="'+(py-10)+'" width="66" height="20" rx="2" fill="var(--accent)"/><text x="'+(W-R+36)+'" y="'+(py+4)+'" text-anchor="middle" style="fill:#181a1d;font-weight:600">'+fmt(vals[i])+'</text></svg>';return g}
quote=function(){const id=st.sel[st.sec],c=byId[id],q=Q[id],r=RUN(id),v=VAL(id),s=sites.filter(x=>x.co===id),k=Object.keys(SITEID).find(k=>SITEID[k]===id),rt=k&&RATINGS[k],p=pts(id);
const mode=periodMode(),display=profileRevenue(id),added=ADDED_COMPANIES.some(x=>x[0]===id);
const chosenPeriod=mode==='overview'?(added?'quarterly':null):mode,periodChart=chosenPeriod?periodChartData(id,chosenPeriod):null;
const a=arrData(id),rev=QREV[id]?[QTR,QREV[id][1],QREV[id][0]+' by calendar quarter.']:REV[id];
const options=(chosenPeriod?(periodChart?[['period',periodName(chosenPeriod)+' revenue',[periodChart.labels,periodChart.values,periodChart.note],'bar',periodChart.format]]:[]):[['arr',ARR[id]?'Run-rate':CARR[id]?'ARR':'Annualized',a,'line',money],['rev','Revenue',rev,'bar',money],['power','Power',PWR[id]?[QTR,PWR[id][1],PWR[id][0]]:null,'line',v=>+v.toFixed(1)+' GW']]).filter(o=>o[2]&&o[2][1].some(x=>x!=null));
const chosen=options.find(o=>o[0]===st.ch)||options[0];
let metrics=q?[card('Market cap',q[2],esc(q[5])+' · historical snapshot'),card(mode==='overview'?'Revenue measure':periodName(mode)+' revenue',display.display,esc(display.label)),card('52-week range','$'+q[3]+' – $'+q[4],'Historical range')]:[card(v[2]||'Valuation',v[1],v[2]?'Dated valuation observation':'Not available'),card(mode==='overview'?'Revenue measure':periodName(mode)+' revenue',display.display,esc(display.label)),card('Listing',CODE[id][1],c[2])];
const seen=new Set(['Revenue','Valuation']);const metricPoints=chosenPeriod?financialObs(id,chosenPeriod).filter(d=>d[3]===periodChart?.rows.at(-1)?.label):p;metricPoints.forEach(d=>{if(!seen.has(d[1])){seen.add(d[1]);metrics.push(card(d[2],d[4],d[3]))}});
const head='<div class="quote-top"><div><div class="quote-code">'+CODE[id][0]+' <span class="tag">'+CODE[id][1]+'</span></div><h2>'+esc(c[1])+'</h2><div class="quote-desc">'+esc(c[3])+'</div></div><button class="watch-btn" data-watch="'+id+'" aria-label="Toggle watchlist">'+(watch.includes(id)?'★ Saved':'☆ Watch')+'</button></div>';
const marketLinks=MARKET_LINKS;
const aq=recordedQuote(id);
const recordedPrice=aq?'<div class="recorded-company-price"><span class="m">MANUALLY RECORDED PRICE</span><div><b class="mono">$'+aq.price.toFixed(2)+'</b> '+pct(aq.changePercent)+'</div><span class="m">'+esc(quoteTime(aq.time))+' · User-entered closing price, not live</span></div>':'';
const currentQuote=marketLinks[id]?'<div class="current-quote-link">'+ext('https://www.tradingview.com/symbols/'+marketLinks[id]+'/','View latest market quote')+' <span class="m">· Provider data, may be delayed</span></div>':'';
const price=q?'<div class="quote-price"><span class="quote-value">$'+q[0].toFixed(2)+'</span><div class="change">'+pct(q[1])+'<div class="context">Snapshot price change</div></div><div class="source">'+esc(q[5])+', 2026<br>'+ext(q[7],q[6])+'</div></div>':'<div class="quote-price"><span class="quote-value">'+display.display+'</span><span class="context">'+esc(display.label||'Revenue not reported')+'</span></div>';
const chartHtml=chosen?'<div class="chart-shell"><div class="chart-head"><h3>'+esc(chosen[1])+' history</h3><div class="chart-tabs">'+options.map(o=>'<button data-ch="'+o[0]+'" aria-pressed="'+(o===chosen)+'">'+esc(o[1])+'</button>').join('')+'</div></div><div class="chart-graphic">'+chartVisual(chosen[2][0],chosen[2][1],chosen[3],chosen[4])+'</div><div class="chart-note">'+esc(chosen[2][2]||'Historical observations; gaps are not interpolated data.')+'</div></div>':'<div class="chart-shell"><div class="empty">No time-series observations available.</div></div>';
return '<section class="panel" id="quote">'+head+recordedPrice+price+currentQuote+(COVERAGE_PRODUCTS[id]?'<div class="profile-products">'+COVERAGE_PRODUCTS[id].map(x=>'<span class="tag">'+esc(x)+'</span>').join('')+'</div>':'')+'<div class="profile-period"><span class="m">Reporting period</span>'+periodButtons()+'</div>'+chartHtml+'<div class="quote-metrics">'+metrics.join('')+'</div>'+reportedPeriodPanel(id,mode)+(window.neoCompanyFinancials?.(id,mode)||'')+'<div class="quote-details">'+(rt?'<div><h3 class="quote-subhead">CREDIT PROFILE</h3>'+GRADE[rt.grade]+' · '+rt.rows.map(x=>x.agency+' '+x.rating).join(' · ')+'<div class="chart-note">'+esc(rt.note)+'</div></div>':'')+'<div><h3 class="quote-subhead">SOURCE OBSERVATIONS · '+p.length+'</h3>'+p.map(d=>'<div class="feed"><div>'+esc(d[2])+' <span class="m">· '+esc(d[3])+'</span></div><b class="mono">'+esc(d[4])+'</b><div class="m">'+esc(d[7])+' '+ext(S[d[8]][1],S[d[8]][0])+'</div><div>'+tag(d[6])+'</div></div>').join('')+'</div>'+(s.length?'<div><h3 class="quote-subhead">DATA CENTRE SITES · '+s.length+'</h3>'+s.map(x=>'<div class="feed"><div>'+esc(x.n)+' <span class="m">· '+esc(x.loc)+'</span><div class="m">'+esc(x.stt)+' '+ext(x.src[1],x.src[0])+'</div></div><div class="mono">'+esc(x.cap)+'<div>'+tag(STATUS[x.st])+'</div></div></div>').join('')+'</div>':'')+'</div></section>'};
const terminalRender=render;render=function(){terminalRender();const heading={lab:'AI Labs',cloud:'Compute & Cloud',memory:'Memory & Storage',compare:'Company Comparison',data:'Data Explorer',valuation:'Valuation Lab',infrastructure:'Infrastructure',workspace:'My Workspace'};$('#headline h2').textContent=heading[st.sec]||'AI Labs'};


/* Arrange real research sections in normal page flow, using both columns. */
const flowRender=render;
function panelSection(title,label,klass){
 const el=document.createElement('section');el.className='panel research-evidence '+klass;
 const heading=document.createElement('div');heading.className='ph';
 const h=document.createElement('h2');h.textContent=title;
 const count=document.createElement('span');count.className='m';count.textContent=label;
 heading.append(h,count);
 const body=document.createElement('div');body.className='pb';
 el.append(heading,body);return {el,body,count}
}
function addContextChart(column,id){
 if(periodMode()!=='overview'||ADDED_COMPANIES.some(x=>x[0]===id))return null;
 const qrev=QREV[id]?[QTR,QREV[id][1],QREV[id][0]+' by calendar quarter.']:REV[id];
 const arr=arrData(id),power=PWR[id]?[QTR,PWR[id][1],PWR[id][0]]:null;
 const choices=[['rev','Quarterly revenue',qrev,'bar',money],['arr',ARR[id]?'Run-rate revenue':CARR[id]?'Reported ARR':'Annualized revenue estimate',arr,'line',money],['power','Power capacity',power,'line',v=>+v.toFixed(1)+' GW']].filter(o=>o[2]&&o[2][1].some(x=>x!=null));
 const selected=st.ch||$('#quote .chart-tabs button[aria-pressed=true]')?.dataset.ch;
 const context=choices.find(o=>o[0]!==selected);
 if(!context)return null;
 const el=document.createElement('section');el.className='panel supplemental-chart';
 el.innerHTML='<div class="ph"><h2>'+esc(context[1])+'</h2><span class="m">Historical series</span></div><div class="chart-shell"><div class="chart-graphic">'+chartVisual(context[2][0],context[2][1],context[3],context[4])+'</div><div class="chart-note">'+esc(context[2][2]||'Historical observations.')+'</div></div>';
 column.append(el);return el
}

function addSectorContext(column,availableHeight){
 if(periodMode()!=='overview'||st.sec==='memory')return null;
  const lab=st.sec==='lab';
  const peers=CO.filter(c=>c[2]===(lab?'Lab':'Cloud')&&(lab?ARR[c[0]]:QREV[c[0]]))
    .map(c=>[c,lab?RUN(c[0])[0]:QREV[c[0]][1].at(-1)*4]).filter(x=>Number.isFinite(x[1])).sort((a,b)=>b[1]-a[1]);
  const sample=peers.slice(0,Math.min(6,Math.max(3,Math.floor((availableHeight-100)/40))));
  if(sample.length<3)return;
  const cap=sample[0][1],panel=panelSection(lab?'AI LABS · REVENUE CONTEXT':'CLOUD · REVENUE CONTEXT',lab?'Run-rate observations':'Quarterly revenue × 4','sector-context');
  panel.body.innerHTML=sample.map(([c,v])=>'<div class="hb"><button class="tk" data-co="'+c[0]+'">'+esc(c[1])+'</button><span><i style="width:'+Math.max(1,v/cap*100)+'%"></i></span><b>'+money(v)+'</b></div>').join('')+'<div class="chart-note">Historical observations from the existing comparison data. Dates and reporting scope may differ.</div>';
  column.append(panel.el);return panel.el
}
function arrangeResearch(){
 const cols=$('.cols'),boardEl=cols?.querySelector('.board-panel'),profile=cols?.querySelector('#quote');if(!boardEl||!profile)return;
 const id=st.sel[st.sec],details=profile.querySelector('.quote-details'),parts=Array.from(details?.children||[]);
 const sources=parts.find(x=>x.querySelector('h3')?.textContent.startsWith('SOURCE OBSERVATIONS'));
 const sitePart=parts.find(x=>x.querySelector('h3')?.textContent.startsWith('DATA CENTRE SITES'));
 const sourceRows=Array.from(sources?.querySelectorAll('.feed')||[]),siteRows=Array.from(sitePart?.querySelectorAll('.feed')||[]);
 sources?.remove();sitePart?.remove();if(details&&!details.children.length)details.remove();
 const left=document.createElement('div'),right=document.createElement('div');left.className='research-column research-left';right.className='research-column research-right';
 cols.append(left,right);left.append(boardEl);right.append(profile);
 if(siteRows.length){const sitesPanel=panelSection(byId[id][1]+' · DATA CENTRE SITES',siteRows.length+' sites','infrastructure-profile');siteRows.forEach(row=>sitesPanel.body.append(row));left.append(sitesPanel.el)}
 const desktop=innerWidth>=1080;
 if(!sourceRows.length)return;
 const sourceTitle=byId[id][1]+' · SOURCE OBSERVATIONS';
 const sourcePanel=panelSection(sourceTitle,sourceRows.length+' observations','source-profile');
 sourceRows.forEach(r=>sourcePanel.body.append(r));right.append(sourcePanel.el);
 if(!desktop)return;
 // Where the directory makes the left stack taller, show an available
 // complementary historical series on the right (never invented content).
 const height=x=>x.getBoundingClientRect().height;
 if(height(left)-height(right)>175&&siteRows.length){const extra=addContextChart(right,id);if(extra)right.insertBefore(extra,sourcePanel.el)}
 const gap=height(right)-height(left);
 if(gap>145&&sourceRows.length>=2){
   // Allocate the earliest portion of source observations to the shorter
   // column, keeping each observation intact and maintaining source links.
   let best=0,bestGap=Math.abs(gap),sum=0;
   const rowHeights=sourceRows.map(row=>height(row));
   const overhead=height(sourcePanel.el)-rowHeights.reduce((a,b)=>a+b,0);
   for(let n=1;n<=sourceRows.length;n++){
     sum+=rowHeights[n-1];const added=sum+overhead+12,removed=n===sourceRows.length?height(sourcePanel.el)+12:sum;
     const discrepancy=Math.abs(gap-added-removed);
     if(discrepancy<bestGap-25){best=n;bestGap=discrepancy}
   }
   if(best===sourceRows.length){left.append(sourcePanel.el)}
   else if(best>0){const leftSource=panelSection(sourceTitle,best+' observations','source-profile');sourceRows.slice(0,best).forEach(r=>leftSource.body.append(r));left.append(leftSource.el);sourcePanel.count.textContent=(sourceRows.length-best)+' observations'}
 }
 const remainder=height(left)-height(right);if(remainder>270){const context=addSectorContext(right,remainder);if(context&&Math.abs(height(left)-height(right))>=remainder)context.remove()}
}
render=function(){flowRender();arrangeResearch()};
let desktopFlow=innerWidth>=1080;
window.addEventListener('resize',()=>{const next=innerWidth>=1080;if(next!==desktopFlow){desktopFlow=next;if(['lab','cloud','memory'].includes(st.sec))render()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-research-period]');if(!b)return;const mode=b.dataset.researchPeriod;if(!['overview','annual','quarterly'].includes(mode)||!Object.hasOwn(st.periods,st.sec))return;st.periods[st.sec]=mode;st.ch="";render()});
document.addEventListener('change',e=>{if(e.target.id==='memory-product'){st.product=e.target.value;const selected=CO.find(c=>c[2]==='Memory'&&(!st.product||COVERAGE_PRODUCTS[c[0]]?.includes(st.product)));if(selected&&st.product&&!COVERAGE_PRODUCTS[st.sel.memory]?.includes(st.product))st.sel.memory=selected[0];render()}});
const route=()=>{const h=location.hash.slice(1);if(h==='fundamentals'){st.sec='lab';history.replaceState(null,'','#lab')}else {const section=resolveNavTab(h);if(TABS.some(t=>t[0]===section))st.sec=section}render()};addEventListener("hashchange",route);route();

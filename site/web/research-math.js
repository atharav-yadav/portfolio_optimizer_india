((root)=>{
 const ok=v=>typeof v==='number'&&Number.isFinite(v),positive=v=>ok(v)&&v>0,ratio=(a,b)=>ok(a)&&positive(b)?a/b:null;
 function financialMetrics(rows,i){
  const a=rows[i]?.fields||{},b=rows[i-1]?.fields||{},prev=rows[i-1];
  const days=prev?(Date.parse(rows[i].end)-Date.parse(prev.end))/86400000:0;
  let annual=rows[i]?.start?(Date.parse(rows[i].end)-Date.parse(rows[i].start))/86400000>300:false;
  const capital=f=>[f.equity,f.debt,f.cash].every(ok)?f.equity+f.debt-f.cash:null;
  const ic1=capital(a),ic0=capital(b),rate=ratio(a.tax,a.pretax);
  const roic=annual&&days>=320&&days<=395&&positive(ic1)&&positive(ic0)&&ok(rate)&&rate>=0&&rate<=1&&ok(a.operating)?100*a.operating*(1-rate)/((ic1+ic0)/2):null;
  const pct=(a,b)=>{const r=ratio(a,b);return r===null?null:r*100};
  return {growth:days>=320&&days<=395&&positive(b.revenue)&&ok(a.revenue)?100*(a.revenue/b.revenue-1):null,operatingMargin:pct(a.operating,a.revenue),grossMargin:pct(a.gross,a.revenue),netMargin:pct(a.net,a.revenue),fcfMargin:pct(a.fcf,a.revenue),debtEquity:ratio(a.debt,a.equity),currentRatio:ratio(a.currentAssets,a.currentLiabilities),roic};
 }
 function dcf({revenue,growth,margin,wacc,terminal,debt,shares}){
  if(![revenue,growth,margin,wacc,terminal,debt,shares].every(ok)||!positive(revenue)||growth<=-1||wacc<=0||terminal<=-1||terminal>=wacc||!positive(shares))return null;
  let pv=0,flows=[],r=revenue;
  for(let i=1;i<=5;i++){r*=1+growth;const f=r*margin,disc=f/(1+wacc)**i;pv+=disc;flows.push({year:i,revenue:r,fcf:f,pv:disc})}
  const terminalPV=flows.at(-1).fcf*(1+terminal)/(wacc-terminal)/(1+wacc)**5,ev=pv+terminalPV,equity=ev-debt,price=equity/shares;
  return [price,ev,equity,terminalPV].every(ok)?{price,ev,equity,terminalPV,flows}:null;
 }
 function reverse(args,target){
  if(!positive(target)||args.margin<=0)return null;let l=-.95,h=5;
  const f=g=>dcf({...args,growth:g})?.price;
  if(!ok(f(l))||!ok(f(h))||target<f(l)||target>f(h))return null;
  for(let i=0;i<70;i++){const m=(l+h)/2;if(f(m)>target)h=m;else l=m}return (l+h)/2;
 }
 function dailyReturns(points){
  const byDate=new Map();
  for(const p of points||[])if(ok(p.t)&&positive(p.v)){const date=new Date(p.t).toISOString().slice(0,10),old=byDate.get(date);if(!old||p.t>=old.t)byDate.set(date,p)}
  const values=[...byDate.entries()].sort((a,b)=>a[0].localeCompare(b[0])),r=[];
  for(let i=1;i<values.length;i++){const [d,p]=values[i],[before,prev]=values[i-1],days=(Date.parse(d)-Date.parse(before))/86400000;if(days>=1&&days<=4)r.push({date:d,prevDate:before,r:p.v/prev.v-1})}
  return r;
 }
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 function volatility(a){if(a.length<5)return null;const m=mean(a);return Math.sqrt(a.reduce((s,r)=>s+(r-m)**2,0)/(a.length-1))}
 function corr(a,b){
  const m=new Map(b.map(r=>[r.prevDate+'|'+r.date,r.r])),pairs=a.filter(r=>m.has(r.prevDate+'|'+r.date)).map(r=>[r.r,m.get(r.prevDate+'|'+r.date)]);
  if(pairs.length<5)return {value:null,n:pairs.length};
  const x=pairs.map(v=>v[0]),y=pairs.map(v=>v[1]),mx=mean(x),my=mean(y),xx=x.reduce((s,v)=>s+(v-mx)**2,0),yy=y.reduce((s,v)=>s+(v-my)**2,0);
  return {value:xx>0&&yy>0?Math.max(-1,Math.min(1,pairs.reduce((s,[x,y])=>s+(x-mx)*(y-my),0)/Math.sqrt(xx*yy))):null,n:pairs.length};
 }
 function ranking(rows,weights){
  const metrics=Object.entries(weights).filter(([,w])=>positive(w)),total=metrics.reduce((s,[,w])=>s+w,0);
  if(!total)return [];
  const valid=rows.filter(r=>metrics.every(([k])=>ok(r[k]))),scores=valid.map(r=>({id:r.id,score:0}));
  for(const [k,w] of metrics){const ascending=k==='pe'||k==='ps'||k==='risk';
   for(const row of valid){const n=valid.length-1;const others=valid.filter(r=>r.id!==row.id);const points=n===0?0.5:others.reduce((s,r)=>s+(r[k]===row[k]?0.5:(ascending?r[k]>row[k]:r[k]<row[k])?1:0),0)/n;scores.find(r=>r.id===row.id).score+=points*w/total*100}
  }
  return scores.sort((a,b)=>b.score-a.score);
 }
 root.NeoResearchMath={financialMetrics,dcf,reverse,dailyReturns,volatility,corr,ranking};
})(globalThis);

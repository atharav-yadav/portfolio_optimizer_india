/* Shared, testable arithmetic. Values in USD, shares and company totals in millions. */
((root)=>{
 const finite=x=>typeof x==='number'&&Number.isFinite(x);
 const positive=x=>finite(x)&&x>0;
 const div=(x,y)=>positive(x)&&positive(y)&&Number.isFinite(x/y)?x/y:null;
 const cap=(price,shares)=>positive(price)&&positive(shares)&&finite(price*shares)?price*shares:null;
 function valuation(price,fields){
  const marketCap=cap(price,fields.sharesM);
  const enterpriseValue=finite(marketCap)&&finite(fields.netDebtM)&&finite(marketCap+fields.netDebtM)?marketCap+fields.netDebtM:null;
  return {marketCap,pe:div(price,fields.eps),ps:div(price,fields.salesPerShare),pb:div(price,fields.bookPerShare),pfcf:div(price,fields.fcfPerShare),enterpriseValue,evEbitda:div(enterpriseValue,fields.ebitdaM)};
 }
 function portfolio(positions,quotes){
  let cost=0,value=0,day=0,priced=0,dayPriced=0;
  const rows=positions.map(p=>{
   const q=quotes[p.id],basis=p.qty*p.cost;
   const valid=positive(q?.price),market=valid?p.qty*q.price:null;
   const pl=valid?market-basis:null,dayPL=valid&&positive(q.previousClose)?p.qty*(q.price-q.previousClose):null;
   cost+=basis;if(valid){priced++;value+=market}if(finite(dayPL)){dayPriced++;day+=dayPL}
   return {...p,basis,market,pl,returnPct:finite(pl)&&positive(basis)?pl/basis*100:null,dayPL,price:valid?q.price:null,time:valid?q.time:null};
  });
  const complete=positions.length>0&&priced===positions.length;
  return {rows,cost,value:complete?value:null,partialValue:priced?value:null,priced,day:positions.length&&dayPriced===positions.length?day:null,pl:complete?value-cost:null,returnPct:complete&&positive(cost)?(value-cost)/cost*100:null,complete};
 }
 function alertMet(direction,threshold,price){return positive(price)&&positive(threshold)&&(direction==='above'?price>=threshold:direction==='below'?price<=threshold:false)}
 root.NeoMath={finite,positive,valuation,portfolio,alertMet};
})(globalThis);

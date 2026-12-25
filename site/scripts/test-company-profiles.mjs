import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

// Exercise real profile rendering and provider callbacks without a browser or network.
// DOM geometry and visual appearance are intentionally outside this unit test.
const elements=new Map(),listeners=new Map(),storage=new Map();
const node=()=>({innerHTML:'',textContent:'',classList:{toggle(){}},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},addEventListener(){},scrollIntoView(){}});
const get=key=>{if(!elements.has(key))elements.set(key,node());return elements.get(key)};
const document={createElement:node,body:{append(){}},querySelector:s=>s==='.cols'?null:get(s),getElementById:id=>get('#'+id),hidden:false,addEventListener:(kind,fn)=>{const a=listeners.get(kind)||[];a.push(fn);listeners.set(kind,a)}};
const ctx=vm.createContext({document,console,URL,Date,Number,Response,innerWidth:1440,location:{hash:''},history:{replaceState(_a,_b,hash){ctx.location.hash=hash}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},matchMedia:()=>({matches:true,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},setInterval(){},fetch:async path=>{
 const id=new URL(path,'https://desk.example').searchParams.get('company'),revenue=id==='anthropic'?123e9:456e9;
 return Response.json({status:'Test SEC facts',annual:[{end:'2025-12-31',fields:{revenue}}],quarterly:[{end:'2026-03-31',fields:{revenue:revenue/10}}],filings:[],fetchedAt:Date.now()});
}});
ctx.window=ctx;
const evaluate=code=>vm.runInContext(code,ctx);
for(const file of ['data.js','coverage-data.js','app.js','research-math.js','research-suite.js']){
 evaluate(await readFile('web/'+file,'utf8'));
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
await settle();
assert(!evaluate("TABS.some(t=>t[0]==='fundamentals')"));
assert.match(get('#view').innerHTML,/Financial record · Overview/);
assert.match(get('#view').innerHTML,/Market cap/);
assert.match(get('#view').innerHTML,/Anthropic/);
assert.match(get('#sec-output').innerHTML,/123.00B/);
assert.doesNotMatch(get('#view').innerHTML,/Earnings calendar and surprises/);
evaluate("st.periods.lab='quarterly';render()");
assert.match(get('#view').innerHTML,/Financial record · Quarterly/);
assert.match(get('#view').innerHTML,/12.30B/);
evaluate("open_('openai')");
assert.match(get('#view').innerHTML,/Standardized statements are not available for this company/);
assert.doesNotMatch(get('#view').innerHTML,/id="sec-output"/);
evaluate("open_('coreweave')");
await settle();
assert.match(get('#sec-output').innerHTML,/45.60B/);
evaluate("open_('skhynix')");
assert.match(get('#view').innerHTML,/outside US SEC EDGAR/);
assert.match(get('#view').innerHTML,/Issuer-reported quarterly observations/);
// Every covered company renders an in-profile record with no old navigation action.
for(const id of evaluate('CO.map(c=>c[0])')){
 evaluate('open_('+JSON.stringify(id)+')');
 const html=get('#view').innerHTML;
 assert.match(html,/Financial record · /,id);
 assert.doesNotMatch(html,/data-open-financials/,id);
}
await settle();
evaluate("st.sec='lab';render()");
const mainNav=()=>get('#tabs').innerHTML;
const aiNav=()=>get('#ai-tabs').innerHTML;
const buttonPattern=(id,pressed)=>new RegExp('data-tab="'+id+'" aria-pressed="'+pressed+'"');
const clickTab=id=>{
 const target={dataset:{tab:id},id:'',closest:selector=>selector.includes('[data-tab]')?target:null};
 for(const listener of listeners.get('click')||[])listener({target,stopImmediatePropagation(){}});
};
assert.match(mainNav(),buttonPattern('ai',true));
for(const id of ['lab','cloud','memory','infrastructure','industry']){
 assert.doesNotMatch(mainNav(),new RegExp('data-tab="'+id+'"'));
 assert.match(aiNav(),new RegExp('data-tab="'+id+'"'));
}
assert.equal(get('#ai-tabs').hidden,false);
assert.match(aiNav(),buttonPattern('lab',true));
clickTab('cloud');
assert.equal(evaluate('st.sec'),'cloud');
assert.match(aiNav(),buttonPattern('cloud',true));
clickTab('memory');
assert.match(aiNav(),buttonPattern('memory',true));
clickTab('infrastructure');
assert.match(get('#view').innerHTML,/Data-centre directory/);
assert.match(aiNav(),buttonPattern('infrastructure',true));
clickTab('industry');
assert.match(get('#view').innerHTML,/Industry intelligence tracker/);
assert.match(get('#view').innerHTML,/AI model pricing benchmark/);
assert.match(aiNav(),buttonPattern('industry',true));
assert.match(mainNav(),buttonPattern('ai',true));
clickTab('workspace');
assert.equal(get('#ai-tabs').hidden,true);
assert.match(mainNav(),buttonPattern('ai',false));
clickTab('ai');
assert.equal(evaluate('st.sec'),'industry');
assert.equal(get('#ai-tabs').hidden,false);
evaluate("location.hash='#lab';route()");
await settle();
assert.match(aiNav(),buttonPattern('lab',true));

// Register real market pages after the financial profile tests. A direct link
// to My Stock must resolve safely even before the market script is loaded.
evaluate("location.hash='#my-stock';route()");
assert.equal(evaluate('st.sec'),'lab');
for(const file of ['market-math.js','market-tools.js'])evaluate(await readFile('web/'+file,'utf8'));
const stockNav=()=>get('#stock-tabs').innerHTML;
assert.equal(evaluate('st.sec'),'portfolio');
assert.match(mainNav(),buttonPattern('my-stock',true));
assert.equal(get('#stock-tabs').hidden,false);
assert.equal(get('#ai-tabs').hidden,true);
for(const id of ['portfolio','screener','alerts']){
 assert.doesNotMatch(mainNav(),new RegExp('data-tab="'+id+'"'));
 assert.match(stockNav(),new RegExp('data-tab="'+id+'"'));
}
assert.match(get('#view').innerHTML,/Portfolio performance/);
assert.match(stockNav(),buttonPattern('portfolio',true));
clickTab('screener');
assert.match(get('#view').innerHTML,/US equity screener/);
assert.match(stockNav(),buttonPattern('screener',true));
clickTab('alerts');
assert.match(get('#view').innerHTML,/Price alerts/);
assert.match(stockNav(),buttonPattern('alerts',true));
clickTab('ai');
assert.match(mainNav(),buttonPattern('ai',true));
assert.equal(get('#stock-tabs').hidden,true);
assert.equal(get('#ai-tabs').hidden,false);
clickTab('my-stock');
assert.equal(evaluate('st.sec'),'alerts');
assert.match(stockNav(),buttonPattern('alerts',true));
clickTab('charts');
assert.equal(get('#ai-tabs').hidden,true);
assert.equal(get('#stock-tabs').hidden,true);
assert.match(mainNav(),buttonPattern('charts',true));
const charts=get('#view').innerHTML,links=evaluate('Object.entries(MARKET_LINKS)');
const frames=[...charts.matchAll(/<iframe class="stock-chart-frame"[^>]+>/g)];
const embedded=evaluate('MARKET_DEFS.map(d=>d[0])');
assert.equal(links.length,17);
assert.equal(frames.length,embedded.length);
assert.equal((charts.match(/class="chart-provider-fallback"/g)||[]).length,links.length-embedded.length);
let frameIndex=0;
for(const [id,slug] of links){
 assert.ok(charts.includes('id="chart-'+id+'"'),id);
 assert.ok(charts.includes('https://www.tradingview.com/symbols/'+slug+'/'),id);
 if(!embedded.includes(id))continue;
 const frame=frames[frameIndex][0];
 assert.ok(frame.includes('loading="'+(frameIndex===0?'eager':'lazy')+'"'),id);
 const config=JSON.parse(decodeURIComponent(frame.match(/src="[^"#]+#([^"]+)"/)[1]));
 assert.equal(config.symbols[0][1],slug.replace('-',':')+'|1D',id);
 frameIndex++;
}
assert.equal((charts.match(/<details class="chart-recorded">/g)||[]).length,evaluate('MARKET_DEFS.length'));
let jumped=false;get('#chart-micron').scrollIntoView=()=>{jumped=true};
for(const listener of listeners.get('change')||[])listener({target:{id:'chart-id',value:'micron',dataset:{}}});
assert.equal(jumped,true);
assert.equal(get('#view').innerHTML,charts,'Jump must not replace or filter the chart gallery');
evaluate("location.hash='#portfolio';route()");
assert.match(mainNav(),buttonPattern('my-stock',true));
assert.match(stockNav(),buttonPattern('portfolio',true));

console.log('Company profile tests passed: all companies, full listed-company chart gallery, AI and My Stock navigation, tab removal, dated records, annual/quarterly SEC data, company isolation and issuer reports.');

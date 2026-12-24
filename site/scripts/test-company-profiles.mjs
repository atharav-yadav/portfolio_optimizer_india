import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

// Exercise real profile rendering and provider callbacks without a browser or network.
// DOM geometry and visual appearance are intentionally outside this unit test.
const elements=new Map(),listeners=new Map(),storage=new Map();
const node=()=>({innerHTML:'',textContent:'',classList:{toggle(){}},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},addEventListener(){},scrollIntoView(){}});
const get=key=>{if(!elements.has(key))elements.set(key,node());return elements.get(key)};
const document={querySelector:s=>s==='.cols'?null:get(s),getElementById:id=>get('#'+id),hidden:false,addEventListener:(kind,fn)=>{const a=listeners.get(kind)||[];a.push(fn);listeners.set(kind,a)}};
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
evaluate("window.neoEarnings({upcoming:[{symbol:'ANT',date:'2026-12-30'},{symbol:'CRWV',date:'2026-12-31'}],history:[{symbol:'ANT',period:'2026-09-30',actual:2},{symbol:'CRWV',period:'2026-09-30',actual:3}]},'Mock')");
assert.match(get('#earn-output').innerHTML,/ANT/);
assert.doesNotMatch(get('#earn-output').innerHTML,/CRWV/);
evaluate("st.periods.lab='quarterly';render()");
assert.match(get('#view').innerHTML,/Financial record · Quarterly/);
assert.match(get('#view').innerHTML,/12.30B/);
evaluate("open_('openai')");
assert.match(get('#view').innerHTML,/Standardized statements are not available for this company/);
assert.doesNotMatch(get('#view').innerHTML,/id="sec-output"/);
evaluate("open_('coreweave')");
await settle();
assert.match(get('#sec-output').innerHTML,/45.60B/);
assert.match(get('#earn-output').innerHTML,/CRWV/);
assert.doesNotMatch(get('#earn-output').innerHTML,/ANT/);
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
console.log('Company profile tests passed: all companies, tab removal, dated records, annual/quarterly SEC data, earnings isolation and issuer reports.');

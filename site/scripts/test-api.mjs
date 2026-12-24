import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
const origin='https://desk.example';
let calls=0;
globalThis.fetch=async()=>{calls++;throw Error('Unexpected external request')};
const req=(path,opts)=>worker.fetch(new Request(origin+path,opts));
const html=await (await req('/')).text();
assert.match(html,/Market WATCH/i);
assert.match(html,/tradingview/i);
assert.doesNotMatch(html,/id="api-key"|Connect API|api-client\.js/i);
for(const path of ['/api/quotes','/api/fundamentals','/api/earnings']){
 assert.equal((await req(path)).status,404);
 assert.equal((await req(path,{method:'POST'})).status,404);
}
assert.equal((await req('/api-client.js')).status,404);
assert.equal((await req('/market-tools.js')).status,200);
assert.equal(calls,0);
console.log('Market API removal tests passed: no connect controls, retired routes and client script unavailable, no external calls.');

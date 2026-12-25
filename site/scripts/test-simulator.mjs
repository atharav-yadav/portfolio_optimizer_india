import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
const origin='https://desk.example';
const get=(path,init)=>worker.fetch(new Request(origin+path,init));
const main=await get('/');assert.equal(main.status,200);assert.match(await main.text(),/shock-simulator\.js/);assert.match(main.headers.get('content-security-policy'),/frame-src 'self'/);
const nav=await get('/shock-simulator.js');assert.equal(nav.status,200);const navJs=await nav.text();assert.match(navJs,/Supply Chain Shock/);assert.match(navJs,/Macro Monitor/);assert.match(navJs,/Back to Research Desk/);
const redirect=await get('/simulator');assert.equal(redirect.status,302);assert.equal(redirect.headers.get('location'),origin+'/simulator/');
const simDataIncluded=(await get('/simulator/data/dataset.json')).status===200;
const strict=existsSync('.openai/require-tool-data')||process.argv.includes('--require-tool-data');
if(strict)assert.equal(simDataIncluded,true,'Private simulator dataset must be deployed');
const sim=await get('/simulator/');assert.equal(sim.status,200);const html=await sim.text();assert.match(html,/Supply Chain Shock Simulator/);assert.doesNotMatch(html,/data-pplx-inline-edit/);assert.match(html,/Back to Research Desk/);
if(simDataIncluded){
for(const match of html.matchAll(/(?:src|href)="\.\/([^"#]+)"/g)){const path='/simulator/'+match[1];const asset=await get(path);assert.equal(asset.status,200,path);assert.ok((await asset.text()).length>0,path);}
const excel=await get('/simulator/assets/excel-CmTnl_nc.js');assert.equal(excel.status,200);assert.match(excel.headers.get('content-type'),/javascript/);
const data=await get('/simulator/data/dataset.json?v=1');assert.equal(data.status,200);assert.match(data.headers.get('content-type'),/application\/json/);const dataset=await data.json();assert.deepEqual(dataset.scenarios.map(s=>s.id),['taiwan_strait','semi_tariff','hbm_shortage','red_sea','rare_earth_ban']);assert.equal(dataset.as_of.built.slice(0,10),'2026-12-23');assert.deepEqual(dataset,JSON.parse(await readFile('web/simulator/data/dataset.json','utf8')));
assert.equal((await get('/simulator/no-such-asset')).status,404);
assert.equal((await get('/simulator/',{method:'HEAD'})).status,200);
console.log('Simulator route, bundled assets, five scenarios, exact dataset preservation and isolation tests passed.');
}else{assert.match(html,/private research dataset is not included/);console.log('Simulator public-data fallback passed.');}

const macro=await get('/macro/');assert.equal(macro.status,200);const macroHtml=await macro.text();assert.match(macroHtml,/Back to Research Desk/);assert.doesNotMatch(macroHtml,/data-pplx-inline-edit/);for(const m of macroHtml.matchAll(/(?:src|href)="\.\/([^"#]+)"/g))assert.equal((await get('/macro/'+m[1])).status,200,m[1]);const macroData=await get('/macro/data/macro-data.json');if(strict)assert.equal(macroData.status,200,'Private macro dataset must be deployed');if(macroData.status===200){const md=await macroData.json();assert.deepEqual(Object.keys(md),['banks','market','policy']);}else{assert.equal(macroData.status,404);assert.match(macroHtml,/private research dataset is not included/);}assert.equal((await get('/macro/source/Macro_Monitor_Refresh_Guide.md')).status,200);assert.equal((await get('/macro/assets/exportWorkbook-Cj81qtdC.js')).status,200);assert.equal((await get('/tool-return.js')).status,200);assert.equal((await get('/quant-screen.js')).status,200);console.log('Macro Monitor source-dated data, export assets, return navigation and Quant Screen assets passed.');

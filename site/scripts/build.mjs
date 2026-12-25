import {existsSync} from 'node:fs';
import {readFile,writeFile,mkdir,rm,copyFile,cp,readdir} from 'node:fs/promises';
const types={'index.html':'text/html; charset=utf-8','app.js':'application/javascript; charset=utf-8','data.js':'application/javascript; charset=utf-8','coverage-data.js':'application/javascript; charset=utf-8','market-feed.js':'application/javascript; charset=utf-8','market-tools.js':'application/javascript; charset=utf-8','research-math.js':'application/javascript; charset=utf-8','research-suite.js':'application/javascript; charset=utf-8','market-math.js':'application/javascript; charset=utf-8','styles.css':'text/css; charset=utf-8','shock-simulator.js':'application/javascript; charset=utf-8','quant-screen.js':'application/javascript; charset=utf-8','tool-return.js':'application/javascript; charset=utf-8','valuation-models.js':'application/javascript; charset=utf-8','valuation-lab.js':'application/javascript; charset=utf-8'};
const assets={};for(const [name,type] of Object.entries(types))assets['/'+name]={text:await readFile('web/'+name,'utf8'),type};
const simulatorTypes={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/markdown; charset=utf-8'};
async function addSimulator(dir){for(const entry of await readdir('web/'+dir,{withFileTypes:true})){const file=dir+'/'+entry.name;if(entry.isDirectory())await addSimulator(file);else{const type=simulatorTypes[entry.name.slice(entry.name.lastIndexOf('.'))];if(!type)throw new Error('Unsupported simulator asset: '+file);assets['/'+file]={text:await readFile('web/'+file,'utf8'),type};}}}
await addSimulator('simulator');
await addSimulator('macro');
// Only private deployments include the authorized research snapshots.
 // A private checkout carries a marker so missing or corrupt data fails the build
 // instead of silently replacing working tools with unavailable-data pages.
const requireToolData=process.argv.includes('--require-tool-data')||existsSync('.openai/require-tool-data');
for(const [dir,data,name] of [['simulator','dataset.json','Supply Chain Shock Simulator'],['macro','macro-data.json','Macro Monitor']]){
  const key='/'+dir+'/data/'+data;
  if(requireToolData&&!assets[key])throw new Error('Private research data required for '+name+': web'+key+'. Restore the authorized snapshot before deploying.');
  if(assets[key]){
    let snapshot;try{snapshot=JSON.parse(assets[key].text)}catch{throw new Error('Invalid research snapshot for '+name)}
    const compatible=dir==='simulator'?snapshot&&Array.isArray(snapshot.scenarios)&&snapshot.scenarios.length>0&&snapshot.as_of&&Array.isArray(snapshot.analogs):snapshot&&['banks','market','policy'].every(k=>snapshot[k]&&typeof snapshot[k]==='object'&&Object.keys(snapshot[k]).length>0);
    if(!compatible)throw new Error('Incompatible research snapshot for '+name);
  }
  if(!assets['/'+dir+'/data/'+data]){
    assets['/'+dir+'/index.html']={type:'text/html; charset=utf-8',text:`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title><link rel="stylesheet" href="/styles.css"></head><body><main style="max-width:760px;margin:40px auto;padding:24px"><h1>${name}</h1><p>The private research dataset is not included in this public source distribution.</p><p>To enable this module, supply an authorized compatible local copy at <code>web/${dir}/data/${data}</code> and rebuild. An authorized private deployment requires the original snapshot.</p><a href="/#lab">Back to Research Desk</a></main></body></html>`};
  }
}

const research=await readFile('worker/research.js','utf8');
const code=(await readFile('worker/index.js','utf8')).replace('/*__RESEARCH__*/',()=>research).replace('/*__ASSET_MAP__*/ {}',()=>JSON.stringify(assets));
await rm('dist',{recursive:true,force:true});await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});await writeFile('dist/server/index.js',code);await copyFile('.openai/hosting.json','dist/.openai/hosting.json');

await cp('drizzle','dist/drizzle',{recursive:true});

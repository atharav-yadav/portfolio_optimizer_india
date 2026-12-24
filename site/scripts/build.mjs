import {readFile,writeFile,mkdir,rm,copyFile,cp} from 'node:fs/promises';
const types={'index.html':'text/html; charset=utf-8','app.js':'application/javascript; charset=utf-8','data.js':'application/javascript; charset=utf-8','coverage-data.js':'application/javascript; charset=utf-8','market-feed.js':'application/javascript; charset=utf-8','api-client.js':'application/javascript; charset=utf-8','market-tools.js':'application/javascript; charset=utf-8','research-math.js':'application/javascript; charset=utf-8','research-suite.js':'application/javascript; charset=utf-8','market-math.js':'application/javascript; charset=utf-8','styles.css':'text/css; charset=utf-8'};
const assets={};for(const [name,type] of Object.entries(types))assets['/'+name]={text:await readFile('web/'+name,'utf8'),type};
const research=await readFile('worker/research.js','utf8');
const code=(await readFile('worker/index.js','utf8')).replace('/*__RESEARCH__*/',()=>research).replace('/*__ASSET_MAP__*/ {}',()=>JSON.stringify(assets));
await rm('dist',{recursive:true,force:true});await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});await writeFile('dist/server/index.js',code);await copyFile('.openai/hosting.json','dist/.openai/hosting.json');

await cp('drizzle','dist/drizzle',{recursive:true});

// Local development adapter for the same Worker build. Never part of deployment.
import {createServer} from 'node:http';
import worker from '../dist/server/index.js';
import {localDB} from './local-db.mjs';
const arg=(name)=>{const i=process.argv.indexOf(name);return i>=0?process.argv[i+1]:undefined};
const port=Number(arg('--port')||process.env.PORT||4173);
const host=arg('--host')||'127.0.0.1';
createServer(async(req,res)=>{
 try{
  const url='http://'+(req.headers.host||'localhost:'+port)+req.url;
  const headers=new Headers();for(const [k,v] of Object.entries(req.headers)){if(Array.isArray(v))v.forEach(x=>headers.append(k,x));else if(v!=null)headers.set(k,v)}
  headers.set('oai-authenticated-user-id','local-preview-user');
  const parts=[];for await(const chunk of req)parts.push(chunk);const body=Buffer.concat(parts);
  const r=await worker.fetch(new Request(url,{method:req.method,headers,...(body.length&&req.method!=='GET'&&req.method!=='HEAD'?{body}:{})}),{DB:localDB,SEC_CONTACT_EMAIL:process.env.SEC_CONTACT_EMAIL||''});
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 }catch{res.writeHead(500);res.end('Local preview request failed')}
}).listen(port,host,()=>console.log('Neo local Worker preview ready'));

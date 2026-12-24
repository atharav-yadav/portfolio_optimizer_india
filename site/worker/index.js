/* Plain Worker ESM. Embedded frontend files are generated at build time. */
/*__RESEARCH__*/
const assets = /*__ASSET_MAP__*/ {};
const SYMBOLS = [
 ['coreweave','CRWV'],['nebius','NBIS'],['iren','IREN'],
 ['anthropic','ANT'],['spacex','SPCX'],['aws','AMZN'],
 ['oracle','ORCL'],['googlecloud','GOOGL'],['sharonai','SHAZ'],['micron','MU'],['sandisk','SNDK']
];
const json=(data,status=200)=>new Response(JSON.stringify(data),{
 status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});
const num=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
export default {async fetch(request,env={},ctx){
 const url=new URL(request.url);
 if(['/api/cloud-sync','/api/sec','/api/background'].includes(url.pathname)){try{return await researchRoute(request,env,ctx,url)}catch{return json({error:'Research service temporarily unavailable'},503)}}
 if(url.pathname.startsWith('/api/'))return json({error:'Not found'},404);
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
 if(url.pathname==='/simulator'||url.pathname==='/macro')return Response.redirect(url.origin+url.pathname+'/',302);
 const path=url.pathname==='/'?'/index.html':url.pathname==='/simulator/'?'/simulator/index.html':url.pathname==='/macro/'?'/macro/index.html':url.pathname;
 const asset=assets[path];if(!asset)return new Response('Not found',{status:404});
 return new Response(request.method==='HEAD'?null:asset.text,{headers:{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; frame-src 'self' https://www.tradingview-widget.com; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'"}});
}};

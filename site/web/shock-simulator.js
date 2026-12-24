/* Embedded research tools use their own bundled datasets. The parent keeps the frame alive while the section is selected. */
(()=>{
 // Keep market inputs accessible from company profiles without adding a separate main tab.
 const hidden=new Set(['hub','compare','data']);for(let i=TABS.length-1;i>=0;i--)if(hidden.has(TABS[i][0])||TABS[i][0]==='live')TABS.splice(i,1);
 const pages={shock:{label:'Supply Chain Shock',title:'Supply Chain Shock Simulator',desc:'Supply disruption scenarios, company exposure, network propagation and historical analogs.',date:'23 Dec 2026',url:'/simulator/'},macro:{label:'Macro Monitor',title:'The Macro Monitor',desc:'Central banks, market conditions and policy intelligence from the supplied research snapshot.',date:'24 Dec 2026',url:'/macro/'}};
 for(const [id,p] of Object.entries(pages)){TABS.push([id,p.label]);titles[id]=[p.title,p.desc]}
 const previous=render;let lastDesk='lab';
 function returnDesk(){st.sec=TABS.some(x=>x[0]===lastDesk)&&!pages[lastDesk]?lastDesk:'lab';history.replaceState(null,'','#'+st.sec);render();window.scrollTo(0,0)}
 window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='neo-tool-return'&&e.source===$('#neo-tool-frame')?.contentWindow&&pages[st.sec])returnDesk()});
 document.addEventListener('click',e=>{if(e.target.closest('[data-return-from-tool]'))returnDesk()});
 render=function(){
  if(hidden.has(st.sec)){st.sec='lab';history.replaceState(null,'','#lab')}
  const p=pages[st.sec];if(!p){lastDesk=st.sec;previous();return}
  const names={lab:'AI Labs',cloud:'Cloud & Compute',memory:'Memory',compare:'Compare',data:'Data Explorer',valuation:'Valuation',infrastructure:'Infrastructure',workspace:'Workspace'};
  $('#tabs').innerHTML=TABS.map(([key,label])=>`<button data-tab="${key}" aria-pressed="${key===st.sec}">${names[key]||label}</button>`).join('');
  $('#headline').innerHTML=`<h2>${p.title}</h2><p>${p.desc}</p>`;
  $('.snapshot-label').innerHTML=`<span>RESEARCH SNAPSHOT</span><small>Dataset · ${p.date}</small>`;
  if($('#neo-tool-frame')?.getAttribute('src')!==p.url)$('#view').innerHTML=`<section class="panel shock-panel"><div class="ph shock-toolbar"><button class="tool-back" type="button" data-return-from-tool>Back to Research Desk</button><span class="m">Source-dated data · Not live market forecasts</span><a class="shock-open" href="${p.url}">Open full screen</a></div><iframe id="neo-tool-frame" title="${p.title}" src="${p.url}" sandbox="allow-scripts allow-same-origin allow-downloads allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" allow="fullscreen"></iframe></section>`;
 };
 const h=location.hash.slice(1);if(pages[h])st.sec=h;if(hidden.has(h)){st.sec='lab';history.replaceState(null,'','#lab')}render();
})();

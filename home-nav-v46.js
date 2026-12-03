(()=>{
  'use strict';
  const go = sel => document.querySelector(sel)?.scrollIntoView({behavior:'smooth', block:'start'});
  function openTool(id){
    if(window.BodhWorkspaceV46 && typeof window.BodhWorkspaceV46.open==='function'){
      window.BodhWorkspaceV46.open(id);
    }
    if(location.hash !== '#'+id){ history.replaceState(null,'','#'+id); }
    go('#workspace');
    setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth', block:'start'}),80);
  }
  document.addEventListener('click', e=>{
    const opener = e.target.closest('[data-open-tool]');
    if(opener){ e.preventDefault(); openTool(opener.dataset.openTool); return; }
    const back = e.target.closest('[data-history-back]');
    if(back){ e.preventDefault(); if(history.length>1) history.back(); else go('#home'); }
  });
})();

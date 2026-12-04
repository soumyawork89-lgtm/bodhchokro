/* Route-based workspace. Keep old module IDs, direct links and existing event handlers. */
(()=>{'use strict';
const $=id=>document.getElementById(id), links=[...document.querySelectorAll('.module-card[data-module]')], groups=[...document.querySelectorAll('[data-category-panel]')];
const ids=links.map(x=>x.dataset.module), panelFor=id=>id==='semantic-lab'?'lab':id, panelIds=[...new Set(ids.map(panelFor))], cats=groups.map(g=>g.dataset.categoryPanel), titles={morphology:'Morphology Analyzer',syntax:'Syntactic Analyzer',semantics:'Semantic Analyzer',pragmatics:'Semanto-Pragmatic Analyzer'}, infos={'explore':'Explore the language world','about':'About the project','sources-v39':'Research foundations','copyright-policy-v44':'Copyright & attribution','developer-v39':'Contact'};
const catFor=id=>links.find(x=>x.dataset.module===id)?.closest('[data-category-panel]')?.dataset.categoryPanel;
let route='home'; const marker='bodh46RouteDepth';
function readHash(){try{return decodeURIComponent(location.hash.slice(1))||'home';}catch{return 'home';}}
function normalize(r){if(r==='modules'||r==='workspace')return 'category-morphology'; if(r==='home'||ids.includes(r)||Object.hasOwn(infos,r)||cats.includes(r.replace(/^category-/,''))&&r.startsWith('category-'))return r;const e=$(r);if(e){const p=e.closest('main > section, footer');if(p&&Object.hasOwn(infos,p.id))return p.id;if(p&&ids.includes(p.id))return p.id;}return 'home';}
function voice(){const v=$('voiceV34'),dock=$('bc-voice-dock');if(v&&dock&&v.parentElement!==dock){dock.append(v);const h=v.querySelector('h3');if(h)h.textContent='Voice commands';}}
function render(r){const previous=route;route=normalize(r);const tool=ids.includes(route),cat=tool?catFor(route):route.startsWith('category-')?route.slice(9):null;
 $('home').hidden=route!=='home';$('modules').hidden=!cat||tool;$('bc-route-nav').hidden=route==='home'||route==='explore'||tool;
 $('bc53-toolnav').hidden=!tool;document.body.classList.toggle('bc53-tool-active',tool);
 if(previous!==route){$('bc53-settings').open=false;$('bc-voice-dock').open=false;}
 if(tool){const back=$('bc53-back');back.href='#category-'+cat;back.textContent='← All '+({morphology:'morphology',syntax:'syntax',semantics:'semantic',pragmatics:'pragmatics'}[cat]||'')+' tools';}
 for(const id of panelIds){const p=$(id);if(p){const on=tool&&id===panelFor(route);p.hidden=!on;p.classList.toggle('active',on);}}
 for(const id of Object.keys(infos)){const p=$(id);if(p)p.hidden=id!==route;}
 for(const g of groups)g.hidden=tool||g.dataset.categoryPanel!==cat;
 for(const a of links){if(a.dataset.module===route)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
 $('bc-route-title').textContent=cat?titles[cat]:'';
 $('bc-crumb').textContent=tool?titles[cat]+' / '+links.find(a=>a.dataset.module===route).querySelector('.module-en').textContent:cat?titles[cat]:infos[route]||'';
 $('bc-page-jump').value=cat?'category-'+cat:route;
 $('bc-tool-switch').hidden=true;$('bc-voice-dock').hidden=!tool;$('bc-workspace-toolbar').hidden=!tool;
 const back=$('bc-category-back');back.href=tool?'#category-'+cat:'#home';back.textContent=tool?'← All tools':'← Home';
 if(tool){const sel=$('bc-tool-select');sel.replaceChildren(...links.filter(a=>catFor(a.dataset.module)===cat).map(a=>new Option(a.querySelector('.module-en').textContent,a.dataset.module)));sel.value=route;$('bc-all-tools').href='#category-'+cat;}
 if(route==='semantic-lab'||route==='lab'){
 const semantic=route==='semantic-lab',mode=$('labMode'),heading=$('labHeadingV49');
 heading.textContent=semantic?'Semantic Lab Analysis':'Utterance & Pragmatics Lab';
 if(previous!==route){mode.value=semantic?'parse':'utterance';mode.dispatchEvent(new Event('change',{bubbles:true}));}
 const syncMode=()=>{const single=!['compare','inference'].includes(mode.value);const wrap=$('labBWrap'),b=$('labB');wrap.hidden=single;wrap.style.display=single?'none':'';b.disabled=single;b.required=!single;};syncMode();
 const missing=[['shared engine',window.BodhCoreV49?.parse],['semantic parser',window.BodhSemV44?.parse],['utterance analyser',window.BodhUtteranceV46?.analyze]].filter(x=>typeof x[1]!=='function').map(x=>x[0]);
 if(missing.length){$('labStatusV46').textContent='Required module unavailable: '+missing.join(', ')+'. Upload all v49 and prerequisite scripts, then refresh.';}
 }
 voice();document.body.dataset.route=route;
}
function scrollTop(){window.scrollTo({top:0,left:0,behavior:'instant'});}
function go(r){const n=normalize(r);if(n!==route||location.hash&&readHash()!==n){const depth=Number(history.state?.[marker]||0);history.pushState({[marker]:depth+1},'', '#'+n);}render(n);scrollTop();}
function sync(){render(readHash());scrollTop();}
if(history.state?.[marker]===undefined)history.replaceState({...(history.state||{}),[marker]:0},'');
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const target=a.getAttribute('href').slice(1);if(!target)return;const n=normalize(target);if(n==='home'&&target!=='home'&&target!=='workspace'&&target!=='modules')return;e.preventDefault();go(target);if(n!==target&&$(target)&&target!=='modules')$(target).scrollIntoView({block:'start'});});
$('bc-tool-select').addEventListener('change',e=>go(e.target.value));$('bc-page-jump').addEventListener('change',e=>go(e.target.value));$('bc-go-back').addEventListener('click',()=>{if(Number(history.state?.[marker]||0)>0)history.back();else go(ids.includes(route)?'category-'+catFor(route):'home');});
window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);window.BodhWorkspaceV46={open:go};render(readHash());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',voice,{once:true});else voice();
})();

/* Route-based workspace. Keep old module IDs, direct links and existing event handlers. */
(()=>{'use strict';
const $=id=>document.getElementById(id), links=[...document.querySelectorAll('.module-card[data-module]')], tabs=[...document.querySelectorAll('[role=tab][data-category]')], groups=[...document.querySelectorAll('[data-category-panel]')];
const ids=links.map(x=>x.dataset.module), cats=tabs.map(t=>t.dataset.category), titles={morphology:'Morphology Analyzer',syntax:'Syntactic Analyzer',semantics:'Semantic Analyzer',pragmatics:'Semanto-Pragmatic Analyzer'}, infos={'about':'About the project','sources-v39':'Research foundations','copyright-policy-v44':'Copyright & attribution','developer-v39':'Contact'};
const catFor=id=>links.find(x=>x.dataset.module===id)?.closest('[data-category-panel]')?.dataset.categoryPanel;
let route='home'; const marker='bodh46RouteDepth';
function readHash(){try{return decodeURIComponent(location.hash.slice(1))||'home';}catch{return 'home';}}
function normalize(r){if(r==='modules'||r==='workspace')return 'category-morphology'; if(r==='home'||ids.includes(r)||Object.hasOwn(infos,r)||cats.includes(r.replace(/^category-/,''))&&r.startsWith('category-'))return r;const e=$(r);if(e){const p=e.closest('main > section, footer');if(p&&Object.hasOwn(infos,p.id))return p.id;if(p&&ids.includes(p.id))return p.id;}return 'home';}
function voice(){const v=$('voiceV34'),dock=$('bc-voice-dock');if(v&&dock&&v.parentElement!==dock){dock.append(v);const h=v.querySelector('h3');if(h)h.textContent='Voice commands';}}
function render(r){route=normalize(r);const tool=ids.includes(route),cat=tool?catFor(route):route.startsWith('category-')?route.slice(9):null;
 $('home').hidden=route!=='home';$('modules').hidden=!cat;$('bc-route-nav').hidden=route==='home';
 for(const id of ids){const p=$(id);if(p){p.hidden=id!==route;p.classList.toggle('active',id===route);}}
 for(const id of Object.keys(infos)){const p=$(id);if(p)p.hidden=id!==route;}
 for(const g of groups)g.hidden=tool||g.dataset.categoryPanel!==cat;
 for(const t of tabs){const on=t.dataset.category===cat;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;}
 for(const a of links){if(a.dataset.module===route)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
 $('bc-route-title').textContent=cat?titles[cat]:'';
 $('bc-crumb').textContent=tool?titles[cat]+' / '+links.find(a=>a.dataset.module===route).querySelector('.module-en').textContent:cat?titles[cat]:infos[route]||'';
 $('bc-page-jump').value=cat?'category-'+cat:route;
 $('bc-tool-switch').hidden=!tool;$('bc-voice-dock').hidden=!tool;document.querySelector('.bs-toolbar').hidden=!tool;
 const back=$('bc-category-back');back.href=tool?'#category-'+cat:'#home';back.textContent=tool?'← All tools':'← Home';
 if(tool){const sel=$('bc-tool-select');sel.replaceChildren(...links.filter(a=>catFor(a.dataset.module)===cat).map(a=>new Option(a.querySelector('.module-en').textContent,a.dataset.module)));sel.value=route;$('bc-all-tools').href='#category-'+cat;}
 voice();document.body.dataset.route=route;
}
function scrollTop(){window.scrollTo({top:0,left:0,behavior:'instant'});}
function go(r){const n=normalize(r);if(n!==route||location.hash&&readHash()!==n){const depth=Number(history.state?.[marker]||0);history.pushState({[marker]:depth+1},'', '#'+n);}render(n);scrollTop();}
function sync(){render(readHash());scrollTop();}
if(history.state?.[marker]===undefined)history.replaceState({...(history.state||{}),[marker]:0},'');
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const target=a.getAttribute('href').slice(1);if(!target)return;const n=normalize(target);if(n==='home'&&target!=='home'&&target!=='workspace'&&target!=='modules')return;e.preventDefault();go(target);if(n!==target&&$(target)&&target!=='modules')$(target).scrollIntoView({block:'start'});});
for(const t of tabs){t.addEventListener('click',()=>go('category-'+t.dataset.category));t.addEventListener('keydown',e=>{const i=tabs.indexOf(t),n=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;if(n>=0){e.preventDefault();go('category-'+tabs[n].dataset.category);tabs[n].focus();}});}
$('bc-tool-select').addEventListener('change',e=>go(e.target.value));$('bc-page-jump').addEventListener('change',e=>go(e.target.value));$('bc-go-back').addEventListener('click',()=>{if(Number(history.state?.[marker]||0)>0)history.back();else go(ids.includes(route)?'category-'+catFor(route):'home');});
window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);window.BodhWorkspaceV46={open:go};render(readHash());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',voice,{once:true});else voice();
})();

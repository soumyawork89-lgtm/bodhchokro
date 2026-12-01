'use strict';
const $=id=>document.getElementById(id), data=window.BODHSUTRA_DATA;
const norm=s=>String(s??'').normalize('NFC').replace(/[\u200c\u200d\ufeff]/g,'').trim().replace(/\s+/g,' ');
if (!data || !Array.isArray(data.inventory) || !Array.isArray(data.senses)) {
  $('morphStatus').textContent = 'Database could not be loaded. Ensure lexicon.js is uploaded alongside index.html and refresh the page.';
  $('search').addEventListener('submit', e => e.preventDefault());
  $('search').querySelector('button').disabled = true;
} else {
const hidden=new Set((data.deletedLemmas||[]).map(norm)), hiddenIds=new Set(data.deletedIds||[]);
const inventory=data.inventory.filter(x=>!hidden.has(norm(x.lemma))), senses=data.senses.filter(x=>!hidden.has(norm(x.lemma))&&!hiddenIds.has(x.id));
const lemmaMap=new Map(inventory.map(x=>[norm(x.lemma),x.lemma])); for(const s of senses)if(!lemmaMap.has(norm(s.lemma)))lemmaMap.set(norm(s.lemma),s.lemma);
const semMap=new Map(); for(const s of senses){const k=norm(s.lemma);if(!semMap.has(k))semMap.set(k,[]);semMap.get(k).push(s)}
const morph=new Map(); let morphCount=0, morphState='loading', lastQuery='';
const tense={sb:['সাধারণ বর্তমান','Simple present'],gb:['ঘটমান বর্তমান','Present progressive'],pb:['পুরাঘটিত বর্তমান','Present perfect'],bo:['বর্তমান অনুজ্ঞা','Present imperative'],so:['সাধারণ অতীত','Simple past'],no:['নিত্যবৃত্ত অতীত','Habitual past'],go:['ঘটমান অতীত','Past progressive'],po:['পুরাঘটিত অতীত','Past perfect'],sv:['সাধারণ ভবিষ্যৎ','Simple future'],gv:['ঘটমান ভবিষ্যৎ','Future progressive'],vo:['ভবিষ্যৎ অনুজ্ঞা','Future imperative']};
const person={am:'আমি / আমরা · First person',ap:'আপনি / আপনারা · Second person honorific',tm:'তুমি / তোমরা · Second person familiar',tu:'তুই / তোরা · Second person intimate',ae:'সে · Third person non-honorific',in:'তিনি · Third person honorific',er:'তারা · Third person non-honorific plural',eR:'তাঁরা · Third person honorific plural'};
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function field(parent,label,value){if(value===null||value===undefined||value===''||(Array.isArray(value)&&!value.length))return;const n=el('div',undefined,'field');n.append(el('small',label),el('div',Array.isArray(value)?value.join(' · '):String(value)));parent.append(n)}
function formula(parent,label,value){if(!value)return;const n=el('div',undefined,'formula');n.append(el('small',label));for(const part of String(value).split(/(e_[cb])/g)){if(/^e_[cb]$/.test(part)){n.append(document.createTextNode('e'),el('sub',part[2]))}else n.append(document.createTextNode(part))}parent.append(n)}
function button(word){const b=el('button',word,'chip');b.type='button';b.addEventListener('click',()=>{$('query').value=word;analyze(word);$('analyzer').scrollIntoView()});return b}
function repoURL(){const m=location.hostname.match(/^(.+)\.github\.io$/);const repo=location.pathname.split('/').filter(Boolean)[0];if(m&&repo)return `https://github.com/${encodeURIComponent(m[1])}/${encodeURIComponent(repo)}`;return null}
function issueURL(query){const repo=repoURL();if(!repo)return null;const p=new URLSearchParams({title:'Verb suggestion: '+query,body:'Observed form: '+query+'\nProposed dictionary lemma:\nRoot:\nMeaning:\nExample:\nSource / notes:\n'});return repo+'/issues/new?'+p}
function parseCSV(text){const rows=[];let row=[],f='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"'&&f==='')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}if(q)throw Error('Unclosed CSV quote');if(f||row.length){row.push(f);rows.push(row)}return rows}
function indexCSV(text){const rows=parseCSV(text.replace(/^\uFEFF/,''));const h=rows.shift()?.map(x=>x.trim());const keys=['word','parent_word','tense','person','negation'];if(!h||!keys.every(k=>h.includes(k)))throw Error('Invalid morphology CSV headers');const ix=keys.map(k=>h.indexOf(k));const map=new Map();let count=0;for(const row of rows){if(row.every(x=>!x.trim()))continue;if(row.length!==h.length)throw Error('Invalid morphology row');const [surface,lemma,t,p,n]=ix.map(i=>row[i].trim());if(!surface||!lemma||hidden.has(norm(lemma)))continue;const key=norm(surface);if(!map.has(key))map.set(key,[]);map.get(key).push({surface,lemma,t,p,n});count++}if(!count)throw Error('No morphology records');return {map,count}}
async function loadMorph(){
  const failures=[];
  let indexed=null;
  const embedded=window.BODHSUTRA_MORPH_CSV;
  if(typeof embedded==='string'){
    try{indexed=indexCSV(embedded)}catch(e){failures.push('Embedded CSV: '+e.message)}
  }
  if(!indexed){
    for(const path of ['./verbs.csv','./data/verbs.csv']){
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),15000);
      try{
        const r=await fetch(path,{cache:'no-cache',signal:controller.signal});
        if(!r.ok)throw Error('HTTP '+r.status);
        indexed=indexCSV(await r.text());
        break;
      }catch(e){failures.push(path+': '+e.message)}finally{clearTimeout(timer)}
    }
  }
  if(!indexed){
    morphState='unavailable';$('forms').textContent='Unavailable';
    $('morphStatus').textContent='Morphology could not load. '+failures.join(' | ')+'. Upload the validated verbs.csv alongside index.html.';
    if(lastQuery)analyze(lastQuery);return;
  }
  const {map,count}=indexed;
  for(const [k,v] of map){morph.set(k,v);for(const h of v){const key=norm(h.lemma);if(!lemmaMap.has(key))lemmaMap.set(key,h.lemma)}}
  $('lemmas').textContent=lemmaMap.size.toLocaleString();morphCount=count;morphState='ready';$('forms').textContent=count.toLocaleString();$('morphStatus').textContent='Morphology loaded: '+count.toLocaleString()+' records (bundled source data).';if(lastQuery)analyze(lastQuery);
}

function geometry(parent,s){if(!s.geometryType)return;const h=el('h4','Conceptual geometry · '+s.geometryType.replaceAll('_',' '));parent.append(h);const d=el('div',undefined,'diagram');const node=(a,b)=>{const n=el('div',a,'node');if(b)n.append(el('small',b));return n};const arrow=()=>el('span','→','arrow');if(s.geometryType==='CAUSE_EVENT'&&s.baseLemma){d.append(node('Causing event','Causer (x)'),arrow(),node('CAUSE'),arrow(),node('Base event',s.baseLemma));const roles=(s.argumentStructure||[]).slice(1);for(let i=0;i<roles.length;i++)d.append(node(roles[i],'Variable '+('yzw'[i])))}else if(['SOURCE_PATH_GOAL','MOTION_VECTOR','UPWARD_PATH','DOWNWARD_PATH'].includes(s.geometryType)){d.append(node('Source'),arrow(),node('Path'),arrow(),node('Goal'))}else if(s.geometryType==='TRANSFER'){d.append(node('Source / giver'),arrow(),node('Theme'),arrow(),node('Recipient / goal'))}else if(s.geometryType==='STATE_CHANGE'){d.append(node('Initial state'),arrow(),node('Change'),arrow(),node('Result state'))}else{d.append(node('Predicate',s.lemma));for(const role of (s.argumentStructure||[]))d.append(node(role))}parent.append(d,el('p','Schematic illustration of the stored analysis, not a spatial measurement.','muted'))}
function showSense(parent,s){const card=el('article',undefined,'result');card.append(el('span',s.status==='specified'?'Specified causative analysis':'Curated project record','tag'),el('h3',s.lemma+(s.sense?' · '+s.sense:'')));const grid=el('div',undefined,'fields');for(const [label,key] of [['Root / ধাতু','root'],['English meaning','englishGloss'],['বাংলা অর্থ','banglaDefinition'],['Base verb','baseLemma'],['Base valency','baseValency'],['Transitivity','transitivity'],['Valency','valency'],['Thematic roles','argumentStructure'],['Syntactic frame','syntacticFrame'],['Case pattern','casePattern'],['Aktionsart','aktionsart'],['Telicity','telicity'],['Dynamicity','dynamicity'],['Durativity','durativity']])field(grid,label,s[key]);card.append(grid);formula(card,'Lambda semantics',s.lambda);formula(card,'Neo-Davidsonian event semantics',s.eventSemantics);geometry(card,s);field(card,'বাংলা উদাহরণ',s.exampleBn);field(card,'English example',s.exampleEn);field(card,'Notes',s.notes);field(card,'Source',s.source);parent.append(card)}
// Display filter only: do not classify or remove lexical entries by suffix.
function isSuggestionEligible(k){return !norm(k).endsWith('ানো')&&!(semMap.get(k)||[]).some(s=>s.baseLemma||s.status==='specified'||/causative/i.test(s.sense||''));}
function suggest(parent,q){const n=el('div',undefined,'notice');n.append(el('strong','Suggest a correction or new verb'),el('p','An unknown surface form is not necessarily a new lemma. Supply the proposed dictionary lemma and supporting example. A maintainer must approve any change.'));const url=issueURL(q);if(url){const a=el('a','Open suggestion on GitHub','button');a.href=url;a.target='_blank';a.rel='noopener';n.append(a)}else n.append(el('p','Suggestion link becomes available when hosted on a GitHub Pages project site.','muted'));parent.append(n)}
function analyze(input){const q=norm(input);if(!q)return;lastQuery=q;const out=$('results');out.replaceChildren();// Exact dictionary lemmas take priority over homographic finite forms.
const exactLemma=lemmaMap.has(q);
const hits=exactLemma?[]:(morph.get(q)||[]);
const keys=exactLemma?new Set([q]):new Set(hits.map(h=>norm(h.lemma)));if(!keys.size){out.append(el('h3',morphState==='ready'?'No exact entry found':'No exact lemma found'),el('p',morphState==='ready'?'No matching form or lemma in the currently loaded data.':'The complete morphology database is not available yet.'));const partial=[...lemmaMap].filter(([k])=>k.includes(q)&&isSuggestionEligible(k)).slice(0,12);if(partial.length){const b=el('div',undefined,'examples');for(const [,v] of partial)b.append(button(v));out.append(b)}suggest(out,q);return}out.append(el('h3','Morphological analysis · '+input));if(hits.length){const unique=new Set();for(const h of hits){const key=JSON.stringify([norm(h.lemma),h.t,h.p,h.n]);if(unique.has(key))continue;unique.add(key);const c=el('div',undefined,'result'),g=el('div',undefined,'fields');field(g,'Surface form',h.surface);field(g,'Lemma',h.lemma);field(g,'Tense / aspect / mood',tense[h.t]?.join(' · ')||h.t);field(g,'Person',person[h.p]||h.p);field(g,'Polarity',h.n==='1'?'Negative':h.n==='0'?'Non-negative':h.n||'Not specified');c.append(g);out.append(c)}}else {const c=el('div',undefined,'result'),g=el('div',undefined,'fields');field(g,'Input',input);field(g,'Lemma',lemmaMap.get(q)||input);field(g,'Form type','Dictionary lemma / মূল ক্রিয়া');c.append(g,el('p','No finite tense or person assigned to a dictionary lemma.','muted'));out.append(c)}out.append(el('h3','Semantic analysis'));for(const k of keys){const records=semMap.get(k)||[];if(records.length)for(const s of records)showSense(out,s);else{const c=el('div',undefined,'notice');c.append(el('strong',lemmaMap.get(k)||hits.find(h=>norm(h.lemma)===k)?.lemma||k),el('p','Semantic analysis not yet curated. Valency, roles and formal meaning are left unspecified.'));out.append(c)}}suggest(out,q)}
$('lemmas').textContent=inventory.length.toLocaleString();$('senses').textContent=senses.length.toLocaleString();$('search').addEventListener('submit',e=>{e.preventDefault();analyze($('query').value)});const repo=repoURL();if(repo){const a=el('a','View suggestions and corrections');a.href=repo+'/issues';$('issueLink').append(a)}loadMorph();

}

'use strict';
const $=id=>document.getElementById(id), data=window.BODHSUTRA_DATA;
const norm=s=>String(s??'').normalize('NFC').replace(/[\u200c\u200d\ufeff]/g,'').trim().replace(/\s+/g,' ');
if (!data || !Array.isArray(data.inventory) || !Array.isArray(data.senses)) {
  $('morphStatus').textContent = 'Database could not be loaded. Ensure lexicon.js is uploaded alongside index.html and refresh the page.';
  $('search').addEventListener('submit', e => e.preventDefault());
  $('search').querySelector('button').disabled = true;
} else {
const hidden=new Set((data.deletedLemmas||[]).map(norm)), hiddenIds=new Set(data.deletedIds||[]);
const inventory=data.inventory.filter(x=>!hidden.has(norm(x.lemma))), senses=data.senses.filter(x=>!hidden.has(norm(x.lemma))&&!hiddenIds.has(x.id)&&x.status!=='phase3_draft');
const lemmaMap=new Map(inventory.map(x=>[norm(x.lemma),x.lemma])); for(const s of senses)if(!lemmaMap.has(norm(s.lemma)))lemmaMap.set(norm(s.lemma),s.lemma);
const semMap=new Map(); for(const s of senses){const k=norm(s.lemma);if(!semMap.has(k))semMap.set(k,[]);semMap.get(k).push(s)}
const morph=new Map(), lemmaStats=new Map(), lemmaRows=new Map(); let morphCount=0, morphState='loading', lastQuery='';
window.BodhVerbLookup=Object.freeze({paradigm(word){return (lemmaRows.get(norm(word))||[]).map(h=>({surface:h.surface,lemma:h.lemma,tam:tense[h.t]?.[1]||h.t,person:h.p,polarity:polarityLabel(h.n)}));},baseLinks(word){return senses.filter(s=>norm(s.lemma)===norm(word)&&s.baseLemma).map(s=>({lemma:s.baseLemma,sense:s.sense,id:s.id}));},causatives(word){return senses.filter(s=>norm(s.baseLemma)===norm(word)).map(s=>({lemma:s.lemma,sense:s.sense,id:s.id}));},lemmas(){return [...lemmaMap.keys()];},semanticFrames(word){return (semMap.get(norm(word))||[]).map(s=>({id:s.id,lemma:s.lemma,sense:s.sense,roles:s.argumentStructure,graph:semanticGraph(s),casePattern:s.casePattern,syntacticFrame:s.syntacticFrame,semanticClass:s.semanticClass}));},multiwordFrames(word){const k=norm(word);return [...(sequenceMap.get(k)||[]).map(e=>({kind:'Sequence',record:e.record,graph:e.graph})),...(complexMap.get(k)||[]).map(e=>({kind:'Complex predicate',record:e.record,graph:e.graph}))];},lookup(word){const k=norm(word);return {lemma:lemmaMap.has(k)?lemmaMap.get(k):null,forms:(morph.get(k)||[]).map(h=>({lemma:h.lemma,tam:tense[h.t]?.[1]||h.t,person:person[h.p]||h.p,polarity:polarityLabel(h.n)})),state:morphState};}});
const tense={sb:['সাধারণ বর্তমান','Simple present'],gb:['ঘটমান বর্তমান','Present progressive'],pb:['পুরাঘটিত বর্তমান','Present perfect'],bo:['বর্তমান অনুজ্ঞা','Present imperative'],so:['সাধারণ অতীত','Simple past'],no:['নিত্যবৃত্ত অতীত','Habitual past'],go:['ঘটমান অতীত','Past progressive'],po:['পুরাঘটিত অতীত','Past perfect'],sv:['সাধারণ ভবিষ্যৎ','Simple future'],gv:['ঘটমান ভবিষ্যৎ','Future progressive'],vo:['ভবিষ্যৎ অনুজ্ঞা','Future imperative']};
const person={am:'আমি / আমরা · First person',ap:'আপনি / আপনারা · Second person honorific',tm:'তুমি / তোমরা · Second person familiar',tu:'তুই / তোরা · Second person intimate',ae:'সে · Third person non-honorific',in:'তিনি · Third person honorific',er:'তারা · Third person non-honorific plural',eR:'তাঁরা · Third person honorific plural'};
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function field(parent,label,value){if(value===null||value===undefined||value===''||(Array.isArray(value)&&!value.length))return;const n=el('div',undefined,'field');n.append(el('small',label),el('div',Array.isArray(value)?value.join(' · '):String(value)));parent.append(n)}
function formula(parent,label,value){if(!value)return;const n=el('div',undefined,'formula');n.append(el('small','Legacy / stored representation (not v44 type-checked): '+label));for(const part of String(value).split(/([esp]_[A-Za-z0-9]+)/g)){if(/^[esp]_[A-Za-z0-9]+$/.test(part)){n.append(document.createTextNode(part[0]),el('sub',part.slice(2)))}else n.append(document.createTextNode(part))}parent.append(n)}
function button(word){const b=el('button',word,'chip');b.type='button';b.addEventListener('click',()=>{$('query').value=word;analyze(word);$('analyzer').scrollIntoView()});return b}
function repoURL(){const m=location.hostname.match(/^(.+)\.github\.io$/);const repo=location.pathname.split('/').filter(Boolean)[0];if(m&&repo)return `https://github.com/${encodeURIComponent(m[1])}/${encodeURIComponent(repo)}`;return null}
function issueURL(query){const repo=repoURL();if(!repo)return null;const p=new URLSearchParams({title:'Verb suggestion: '+query,body:'Observed form: '+query+'\nProposed dictionary lemma:\nRoot:\nMeaning:\nExample:\nSource / notes:\n'});return repo+'/issues/new?'+p}
function parseCSV(text){const rows=[];let row=[],f='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"'&&f==='')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}if(q)throw Error('Unclosed CSV quote');if(f||row.length){row.push(f);rows.push(row)}return rows}
function indexCSV(text){let rows=parseCSV(text.replace(/^\uFEFF/,''));if(rows[0]?.length===1&&rows[0][0]==='word,parent_word,tense,person,negation'){if(!rows.every(r=>r.length===1||r.every(x=>!x.trim())))throw Error('Mixed morphology CSV formats');rows=rows.filter(r=>r.some(x=>x.trim())).map(r=>parseCSV(r[0])[0]);}const h=rows.shift()?.map(x=>x.trim());const keys=['word','parent_word','tense','person','negation'];if(!h||!keys.every(k=>h.includes(k)))throw Error('Invalid morphology CSV headers');const ix=keys.map(k=>h.indexOf(k));if(window.BodhLinguisticV61)rows=window.BodhLinguisticV61.correct(rows);const map=new Map();let count=0;for(const row of rows){if(row.every(x=>!x.trim()))continue;if(row.length!==h.length)throw Error('Invalid morphology row');const [surface,lemma,t,p,n]=ix.map(i=>row[i].trim());if(!surface||!lemma||hidden.has(norm(lemma)))continue;const key=norm(surface);if(!map.has(key))map.set(key,[]);map.get(key).push({surface,lemma,t,p,n});count++}if(!count)throw Error('No morphology records');return {map,count}}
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
  for(const [k,v] of map){morph.set(k,v);for(const h of v){const key=norm(h.lemma);if(!lemmaMap.has(key))lemmaMap.set(key,h.lemma);if(!lemmaStats.has(key))lemmaStats.set(key,{forms:new Set(),rows:0,tams:new Set()});const st=lemmaStats.get(key);st.forms.add(k);st.rows++;st.tams.add(h.t);if(!lemmaRows.has(key))lemmaRows.set(key,[]);lemmaRows.get(key).push(h)}}
  $('lemmas').textContent=lemmaMap.size.toLocaleString();morphCount=count;morphState='ready';$('forms').textContent=count.toLocaleString();$('morphStatus').textContent='Verb morphology ready.';if(lastQuery)analyze(lastQuery);
}

function geometry(parent,s){if(!s.geometryType)return;const h=el('h4','Conceptual geometry · '+s.geometryType.replaceAll('_',' '));parent.append(h);const d=el('div',undefined,'diagram');const node=(a,b)=>{const n=el('div',a,'node');if(b)n.append(el('small',b));return n};const arrow=()=>el('span','→','arrow');if(s.geometryType==='CAUSE_EVENT'&&s.baseLemma){d.append(node('Causing event','Causer (x)'),arrow(),node('CAUSE'),arrow(),node('Base event',s.baseLemma));const roles=(s.argumentStructure||[]).slice(1);for(let i=0;i<roles.length;i++)d.append(node(roles[i],'Variable '+('yzw'[i])))}else if(['SOURCE_PATH_GOAL','MOTION_VECTOR','UPWARD_PATH','DOWNWARD_PATH'].includes(s.geometryType)){d.append(node('Source'),arrow(),node('Path'),arrow(),node('Goal'))}else if(s.geometryType==='TRANSFER'){d.append(node('Source / giver'),arrow(),node('Theme'),arrow(),node('Recipient / goal'))}else if(s.geometryType==='STATE_CHANGE'){d.append(node('Initial state'),arrow(),node('Change'),arrow(),node('Result state'))}else{d.append(node('Predicate',s.lemma));for(const role of (s.argumentStructure||[]))d.append(node(role))}parent.append(d,el('p','Schematic illustration of the stored analysis, not a spatial measurement.','muted'))}

// Phase III: conservative structural projection of the stored expression, not semantic inference.
function semanticGraph(s){
 const raw=String(s.eventSemantics||'').trim(); if(!raw)return null;
 const head=raw.match(/^((?:∃\s*[A-Za-z][A-Za-z0-9_]*\s*)+)\[([\s\S]*)\]$/);
 const quantified=head?[...head[1].matchAll(/∃\s*([A-Za-z][A-Za-z0-9_]*)/g)].map(m=>m[1]):[];
 const lambdaVars=[...String(s.lambda||'').matchAll(/λ\s*([A-Za-z][A-Za-z0-9_]*)\s*\./g)].map(m=>m[1]);
 function splitTop(t,sep){let depth=0,start=0,out=[];for(let i=0;i<t.length;i++){const c=t[i];if(c==='(')depth++;if(c===')')depth--;if(depth<0)throw Error('Unbalanced term');if(c===sep&&depth===0){out.push(t.slice(start,i).trim());start=i+1}}if(depth!==0)throw Error('Unbalanced term');out.push(t.slice(start).trim());return out}
 try{const atoms=splitTop(head?head[2]:raw,'∧').map(t=>{const m=t.match(/^([A-Za-z][A-Za-z0-9_]*)\((.*)\)$/);if(!m)throw Error('Unsupported atom');const args=splitTop(m[2],',');if(!args.length||args.some(a=>!a))throw Error('Empty argument');return {predicate:m[1],arguments:args}});
 const nodes=new Map(),edges=[];function node(id,label,type){if(!nodes.has(id))nodes.set(id,{id,label,type});return id}
 function term(t){const type=quantified.includes(t)?'quantified':lambdaVars.includes(t)?'lambda_parameter':/^[A-Za-z][A-Za-z0-9_]*$/.test(t)?'unbound_parameter':'structured_term';return node('term:'+t,t,type)}
 for(const a of atoms){if(a.arguments.length===1&&quantified.includes(a.arguments[0])){const e=term(a.arguments[0]);const p=node('predicate:'+a.predicate,a.predicate,'predicate');edges.push({from:e,relation:'predicate',to:p})}else if(a.arguments.length===2&&quantified.includes(a.arguments[0]))edges.push({from:term(a.arguments[0]),relation:a.predicate,to:term(a.arguments[1])});else{const p=node('atom:'+atoms.indexOf(a),a.predicate,'relation');a.arguments.forEach((v,i)=>edges.push({from:p,relation:'arg'+(i+1),to:term(v)}))}}
 return {schema:'bodhsutra.semantic-graph.v1',sense_id:s.id,lemma:s.lemma,source:s.source||null,status:s.status||null,stored_expression:raw,lambda_parameters:lambdaVars,existential_variables:quantified,atoms,nodes:[...nodes.values()],edges,unbound_parameters:[...nodes.values()].filter(n=>n.type==='unbound_parameter').map(n=>n.label),stored_valency:s.valency??null,stored_roles:s.argumentStructure||[],semantic_class:s.semanticClass||null,interpretation:'Structural projection of stored formula; no automatic entailment or validation.'};}catch(e){return {schema:'bodhsutra.semantic-graph.v1',sense_id:s.id,lemma:s.lemma,stored_expression:raw,error:e.message}}
}
function renderGraph(parent,s){const g=semanticGraph(s);if(!g)return;const d=el('details',undefined,'phase2-details phase3-graph');d.open=true;d.append(el('summary','Structured semantic graph · '+s.id));if(g.error){d.append(el('p','Graph unavailable: '+g.error,'muted'));parent.append(d);return}
 const names=new Map(g.nodes.map(n=>[n.id,n.label]));const wrap=el('div',undefined,'p3edges');for(const e of g.edges){const row=el('div',undefined,'p3edge');row.append(el('span',names.get(e.from),'p3node'),el('span','— '+e.relation+' →','p3relation'),el('span',names.get(e.to),'p3node'));wrap.append(row)}d.append(wrap);const fields=el('div',undefined,'fields');field(fields,'Quantified variables',g.existential_variables);field(fields,'Lambda parameters',g.lambda_parameters);field(fields,'Stored predicate relations',g.atoms.length);field(fields,'Graph nodes',g.nodes.length);field(fields,'Graph edges',g.edges.length);d.append(fields);if(g.unbound_parameters.length)d.append(el('p','Unbound parameters in stored expression: '+g.unbound_parameters.join(', ')+'. These are retained as written; scope requires review.','muted'));d.append(el('p','Graph is a direct projection of the stored expression. It does not resolve contextual senses or assert new entailments.','muted'));
 const b=el('button','Download sense and semantic graph (JSON)','phase2-export');b.type='button';b.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({sense:s,graph:g},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='BodhSutra-'+s.id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});d.append(b);parent.append(d)}

function showSense(parent,s){const card=el('article',undefined,'result');card.append(el('span',s.status==='specified'?'Specified causative analysis':s.status==='phase3_approved'?'Maintainer-approved annotation':'Curated project record','tag'),el('h3',s.lemma+(s.sense?' · '+s.sense:'')));const grid=el('div',undefined,'fields');for(const [label,key] of [['Root / ধাতু','root'],['Semantic class','semanticClass'],['English meaning','englishGloss'],['বাংলা অর্থ','banglaDefinition'],['Base verb','baseLemma'],['Base valency','baseValency'],['Transitivity','transitivity'],['Valency','valency'],['Thematic roles','argumentStructure'],['Syntactic frame','syntacticFrame'],['Case pattern','casePattern'],['Aktionsart','aktionsart'],['Telicity','telicity'],['Dynamicity','dynamicity'],['Durativity','durativity']])field(grid,label,s[key]);card.append(grid);window.BodhUnifiedUIV44?.lexRender(card,s.lemma);formula(card,'Lambda semantics',s.lambda);formula(card,'Neo-Davidsonian event semantics',s.eventSemantics);renderGraph(card,s);geometry(card,s);field(card,'বাংলা উদাহরণ',s.exampleBn);field(card,'English example',s.exampleEn);field(card,'Notes',s.notes);field(card,'Source',s.source);parent.append(card)}
// Display filter only: do not classify or remove lexical entries by suffix.
function isSuggestionEligible(k){return !norm(k).endsWith('ানো')&&!(semMap.get(k)||[]).some(s=>s.baseLemma||s.status==='specified'||/causative/i.test(s.sense||''));}
function suggest(parent,q){parent.dataset.bs41Input=q;}

// Optional, maintainer-reviewed extension data; old lexicon.js remains compatible.
const profiles=new Map((Array.isArray(data.profiles)?data.profiles:[]).filter(p=>p&&typeof p.lemma==='string'&&!hidden.has(norm(p.lemma))).map(p=>[norm(p.lemma),p]));
const family=new Map(), familyBases=new Map();
function addLink(a,b){const base=norm(a),derived=norm(b);if(!base||!derived||base===derived||hidden.has(base)||hidden.has(derived))return;if(!family.has(base))family.set(base,new Map());family.get(base).set(derived,b);if(!familyBases.has(derived))familyBases.set(derived,new Map());familyBases.get(derived).set(base,a)}
for(const s of senses)if(s.baseLemma)addLink(s.baseLemma,s.lemma);
for(const [k,p] of profiles)if(p.source&&Array.isArray(p.derivatives))for(const b of p.derivatives)if(typeof b==='string')addLink(p.lemma,b);
const missing='— Not yet annotated';
function listText(x){return Array.isArray(x)?x.filter(v=>typeof v==='string'&&v.trim()).join(' · '):typeof x==='string'?x.trim():''}
function uniqueText(a){return [...new Set(a.filter(Boolean))].join(' · ')}
function profileSection(parent,num,title){const box=el('section',undefined,'result');box.append(el('h4',title));parent.append(box);return box}
function validFrequency(f){return f&&typeof f.corpus==='string'&&f.corpus.trim()&&typeof f.source==='string'&&f.source.trim()&&Number.isSafeInteger(f.tokenCount)&&f.tokenCount>=0&&Number.isSafeInteger(f.corpusTokens)&&f.corpusTokens>0&&f.tokenCount<=f.corpusTokens}
function polarityLabel(n){return n==='1'?'Negative':n==='0'?'Non-negative':n||'Not specified'}
function signature(h){return JSON.stringify([norm(h.surface),norm(h.lemma),h.t,h.p,h.n])}
function distinctRows(rows){return [...new Map(rows.map(h=>[signature(h),h])).values()]}
function ambiguityProfile(k){
 const st=lemmaStats.get(k);let multi=0,cross=0,within=0;
 for(const w of st?.forms||[]){const rows=distinctRows(morph.get(w)||[]);const lemmas=new Set(rows.map(h=>norm(h.lemma)));if(rows.length>1)multi++;if(lemmas.size>1)cross++;else if(rows.length>1)within++}
 const own=distinctRows(morph.get(k)||[]);const other=new Set(own.map(h=>norm(h.lemma)).filter(x=>x!==k));
 return {total:st?.forms.size||0,multi,cross,within,otherLemmaCount:other.size};
}
function selectControl(label,items,container){const wrapper=el('label',label,'phase2-filter');const select=el('select');for(const [value,text] of items){const o=el('option',text);o.value=value;select.append(o)}wrapper.append(select);container.append(wrapper);return select}
function downloadProfile(lemma,rows,metrics,recordedRoots,derived,bases,p){
 const payload={lemma,source:'BodhSutra morphology CSV and lexical annotations',normalization:'NFC; zero-width characters removed; whitespace normalized',morphology_records:rows.length,unique_analyses:distinctRows(rows).length,recorded_roots:recordedRoots,reviewed_formation:p.formationPattern||null,reviewed_segmentation:p.morphologicalStructure||null,reviewed_stem:p.source?p.stem||null:null,reviewed_morphemes:p.source&&Array.isArray(p.morphemes)?p.morphemes:[],recorded_base_lemmas:bases,recorded_derivatives:derived,ambiguity:metrics,paradigm:distinctRows(rows).map(h=>({surface:h.surface,lemma:h.lemma,tam_code:h.t,tam:tense[h.t]?.[1]||h.t,person_code:h.p,person:person[h.p]||h.p,polarity:polarityLabel(h.n)}))};
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='BodhSutra-'+lemma+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function showParadigm(parent,k,leadingText='',multiword=false){
 const rows=distinctRows(lemmaRows.get(k)||[]), rawCount=lemmaRows.get(k)?.length||0;
 if(!rows.length){parent.append(el('p','No inflection records are available for this lemma.','muted'));return}
 const d=el('details',undefined,'phase2-details');d.append(el('summary',(multiword?'Full construction conjugation':'Full inflectional paradigm')+' · '+rows.length+' distinct analyses'));if(multiword)d.open=true;
 const filters=el('div',undefined,'phase2-filters');const tams=[...new Set(rows.map(h=>h.t))].sort((a,b)=>Object.keys(tense).indexOf(a)-Object.keys(tense).indexOf(b));
 const t=selectControl('Tense / aspect / mood',[['','All categories'],...tams.map(x=>[x,tense[x]?.[1]||x])],filters);
 const p=selectControl('Person',[['','All persons'],...Object.keys(person).filter(x=>rows.some(h=>h.p===x)).map(x=>[x,person[x]])],filters);
 const n=selectControl('Polarity',[['','All polarities'],...[...new Set(rows.map(h=>h.n))].filter(Boolean).map(x=>[x,polarityLabel(x)])],filters);
 const status=el('p',undefined,'muted'), scroller=el('div',undefined,'phase2-table-wrap'),table=el('table',undefined,'phase2-table'),head=el('thead'),tr=el('tr');for(const label of ['Surface form','TAM','Person','Polarity'])tr.append(el('th',label));head.append(tr);const body=el('tbody');table.append(head,body);scroller.append(table);d.append(filters,status,scroller);parent.append(d);
 function render(){const filtered=rows.filter(h=>(!t.value||h.t===t.value)&&(!p.value||h.p===p.value)&&(!n.value||h.n===n.value));body.replaceChildren();for(const h of filtered){const row=el('tr');for(const x of [leadingText+h.surface,tense[h.t]?.[1]||h.t,person[h.p]||h.p,polarityLabel(h.n)])row.append(el('td',x));body.append(row)}status.textContent=filtered.length+' / '+rows.length+' distinct analyses shown'+(multiword?'.':'; '+rawCount+' source records in this lemma.')}
 for(const x of [t,p,n])x.addEventListener('change',render);render();
}
function lexicalProfile(parent,k){
 const ss=semMap.get(k)||[], p=profiles.get(k)||{}, lemma=lemmaMap.get(k)||k, st=lemmaStats.get(k), rows=lemmaRows.get(k)||[];
 const wrap=el('article',undefined,'result');wrap.append(el('h3','Morphological & lexical profile · '+lemma),el('p','Database-derived counts and recorded linguistic analyses. Unreviewed analyses are not inferred.','muted'));
 const roots=[...new Set([...ss.map(s=>s.root),p.source?p.root:null].filter(Boolean))], bases=[...(familyBases.get(k)?.values()||[])], derived=[...(family.get(k)?.values()||[])];
 let b=profileSection(wrap,'01','Formation and morphological structure / গঠনপ্রণালী');
 field(b,'Recorded root',roots.join(' · ')||'— No root annotation recorded');field(b,'Reviewed stem',p.source?listText(p.stem):'');
 field(b,'Reviewed formation',listText(p.formationPattern)||(ss.some(s=>s.baseLemma)?'Recorded causative relationship to '+uniqueText(ss.map(s=>s.baseLemma)):'— Formation annotation pending'));
 const morphemes=p.source&&Array.isArray(p.morphemes)?p.morphemes.filter(x=>typeof x==='string'&&x.trim()):[];field(b,'Reviewed morpheme segmentation',morphemes.length?morphemes.join(' + '):listText(p.morphologicalStructure)||'— Segmentation annotation pending');if(morphemes.length)field(b,'Recorded morpheme count',morphemes.length);
 const pieces=roots.map(r=>norm(r.replace(/[-–—]+$/,''))).filter(r=>r&&k.startsWith(r)&&k!==r).map(r=>r+' + '+(/^[\u09be-\u09cd\u09d7]/.test(k.slice(r.length))?'◌':'')+k.slice(r.length));
 if(pieces.length)field(b,'Literal root + remaining characters (orthographic only)',uniqueText(pieces));
 b=profileSection(wrap,'02','Inflectional paradigm / ক্রিয়ারূপ');
 if(morphState==='ready'){
  field(b,'Distinct recorded surface forms',st?.forms.size||0);field(b,'Morphological records',st?.rows||0);field(b,'Distinct morphological analyses',distinctRows(rows).length);field(b,'Recorded TAM categories',st?.tams.size||0);field(b,'Recorded person categories',new Set(rows.map(h=>h.p)).size);field(b,'Recorded polarity categories',new Set(rows.map(h=>h.n)).size);
  showParadigm(b,k);
 }else field(b,'Inflectional data','Unavailable until morphology loads');
 b=profileSection(wrap,'03','Lexical generativity / শব্দগঠনক্ষমতা');
 if(bases.length)field(b,'Recorded base verb',bases);field(b,'Explicit derived verbs',derived.length?derived:'— No derivational links recorded');
 field(b,'Recorded outgoing derivational links',derived.length);field(b,'Other reviewed lexical relations',listText(p.lexicalRelations));
 if(bases.length||derived.length){const g=el('div',undefined,'diagram');const node=(a,label)=>{const n=el('div',a,'node');n.append(el('small','Legacy / stored representation (not v44 type-checked): '+label));return n};for(const base of bases)g.append(node(base,'Base'),el('span','→','arrow'));g.append(node(lemma,'Selected lemma'));for(const d of derived)g.append(el('span','→','arrow'),node(d,'Recorded derivative'));b.append(g)}
 b.append(el('p','Recorded links do not measure productive derivation. No suffix-only causative classification.','muted'));
 b=profileSection(wrap,'04','Morphological ambiguity / রূপতাত্ত্বিক দ্ব্যর্থতা');
 const metrics=morphState==='ready'?ambiguityProfile(k):null;
 if(metrics){field(b,'Surface forms with multiple distinct analyses',metrics.multi+' / '+metrics.total);field(b,'Within-lemma feature ambiguity (only one candidate lemma globally)',metrics.within);field(b,'Cross-lemma ambiguity',metrics.cross);if(metrics.total)field(b,'Ambiguity proportion',(100*metrics.multi/metrics.total).toFixed(1)+'%');field(b,'Other lemmas sharing the exact dictionary spelling as an inflected form',metrics.otherLemmaCount);b.append(el('p','These are database ambiguity counts, not corpus probabilities. Exact dictionary lookup retains its own analysis.','muted'))}else field(b,'Ambiguity counts','Unavailable');
 // Keep populated extension fields, but do not display empty corpus/synonym modules.
 const frames=uniqueText(ss.map(s=>s.syntacticFrame)),cases=uniqueText(ss.map(s=>s.casePattern)),extraDist=listText(p.distributionPatterns);
 if(frames||cases||extraDist||(validFrequency(p.frequency)&&p.corpusFrames?.length)){
  b=profileSection(wrap,'05','Distribution patterns / বণ্টনগত ধরন');field(b,'Stored syntactic frames',frames);field(b,'Stored case patterns',cases);field(b,'Additional reviewed distribution',extraDist);
  if(validFrequency(p.frequency)&&Array.isArray(p.corpusFrames)&&p.corpusFrames.length){for(const x of p.corpusFrames)if(x&&typeof x.frame==='string'&&Number.isSafeInteger(x.count)&&x.count>0)field(b,x.frame,x.count.toLocaleString()+' tokens');b.append(el('p','Observed direct-dependent UD signatures: '+p.frequency.corpus,'muted'))}
 }
 if(ss.length){b=profileSection(wrap,'06','Recorded senses and labels / অর্থ ও শ্রেণি');field(b,'Number of stored semantic entries',ss.length);for(const s of ss){field(b,s.id,s.sense||s.englishGloss||s.lemma);field(b,'Recorded synonyms · '+s.id,listText(s.synonyms))}field(b,'Stored transitivity',uniqueText(ss.map(s=>s.transitivity)));field(b,'Stored event classes',uniqueText(ss.map(s=>s.aktionsart)));field(b,'Additional labels',uniqueText([listText(p.labels),...ss.map(s=>listText(s.labels))]));b.append(el('p','Recorded senses are not an exhaustive count of polysemy.','muted'))}else if(listText(p.labels)){b=profileSection(wrap,'06','Linguistic labels');field(b,'Labels',listText(p.labels))}
 if(validFrequency(p.frequency)){b=profileSection(wrap,'07','Usage frequency / ব্যবহার-হার');const f=p.frequency;field(b,'Corpus',f.corpus);field(b,'Matched lemma tokens',f.tokenCount.toLocaleString());field(b,'Corpus word tokens',f.corpusTokens.toLocaleString());field(b,'Tokens per million',(f.tokenCount*1e6/f.corpusTokens).toFixed(2));field(b,'Counting method',f.method||'Maintainer-supplied count');field(b,'Corpus source',f.source)}
 field(wrap,'Profile annotation source',p.source);
 if(metrics){const exp=el('button','Download this morphological profile (JSON)','phase2-export');exp.type='button';exp.addEventListener('click',()=>downloadProfile(lemma,rows,metrics,roots,derived,bases,p));wrap.append(exp)}
 parent.append(wrap);
}

// Final-head inflection of registered constructions, not unrestricted sentence parsing.
function multiwordHead(r,isSequence){
 const citation=norm(r.complex_predicate), i=citation.lastIndexOf(' ');if(i<0)return null;
 const head=citation.slice(i+1), leadingText=citation.slice(0,i+1);let main='';
 if(isSequence){const match=String(r.notes||'').match(/Final independent (?:lexical )?predicate:\s*([^.]*)\./);main=norm(match?.[1]||'');if(!main||!citation.endsWith(' '+main))main='';}
 return {citation,head,leadingText,main,preceding:main?citation.slice(0,citation.length-main.length).trim():''};
}
// Match recorded verbal material at word boundaries, including multi-token TAM forms.
// Prefer a citation lemma over a homographic inflection at the same boundary.
function verbalSuffixCandidates(q, includeHomographs=false){
 if(morphState!=='ready'||!q.includes(' '))return [];
 const groups=[];
 for(let i=q.indexOf(' ');i>=0;i=q.indexOf(' ',i+1)){
  const material=q.slice(0,i+1), surface=q.slice(i+1);
  if(!material.trim()||!surface)continue;
  const entries=new Map();
  if(lemmaRows.has(surface))entries.set(surface,{head:surface,citation:material+surface,material,surface,hits:[],isLemma:true});
  if(!entries.size||includeHomographs)for(const h of distinctRows(morph.get(surface)||[])){
   const head=norm(h.lemma);if(!entries.has(head))entries.set(head,{head,citation:material+head,material,surface,hits:[],isLemma:false});if(!entries.get(head).isLemma)entries.get(head).hits.push(h);
  }
  const found=[...entries.values()].filter(c=>!hidden.has(c.head)&&!hidden.has(norm(c.citation)));
  if(found.length)groups.push(found);
 }
 return groups;
}
function findMultiwordInflections(q){
 const matches=new Map();
 for(const candidates of verbalSuffixCandidates(q))for(const c of candidates){
  if(c.isLemma)continue;
  for(const [map,isSequence] of [[complexMap,false],[sequenceMap,true]])for(const entry of map.get(norm(c.citation))||[]){
   const key=(isSequence?'seq:':'cp:')+entry.record.sense_id;
   if(!matches.has(key))matches.set(key,{entry,isSequence,hits:[]});matches.get(key).hits.push(...c.hits);
  }
 }
 return [...matches.values()];
}
// Open construction rule: any nonempty preceding material + a recorded verbal head.
// POS may be supplied by the user; the morphology CSV itself does not tag nouns/adjectives.
function productiveCandidates(q,mode='auto'){
 if(hidden.has(q)||!q.includes(' '))return [];
 if(mode==='auto'&&(lemmaMap.has(q)||morph.has(q)))return [];
 return verbalSuffixCandidates(q,mode!=='auto');
}

// Conditional object composition with existing reviewed lexical frames, distinct from light-verb selection.
function objectSemanticCandidates(component,head){
 const G=window.BodhGrammar, ns=G?.nominalAnalyze(component)||[];const n=ns.find(r=>r.known&&r.category==='Noun candidate'&&r.features?.kind==='entity');if(!n)return [];
 const out=[];for(const sense of semMap.get(norm(head))||[]){const g=semanticGraph(sense);if(!g||g.error||g.unbound_parameters.length||g.nodes.some(x=>x.type==='structured_term'))continue;
 const lv=g.lambda_parameters;if(!lv.length||new Set(lv).size!==lv.length||lv.length!==Number(sense.valency))continue;
 const targets=g.atoms.filter(t=>['Theme','Patient','Stimulus'].includes(t.predicate)&&t.arguments.length===2&&lv.includes(t.arguments[1]));const slots=[...new Set(targets.map(t=>t.arguments[1]))];if(slots.length!==1)continue;const slot=slots[0];if(g.atoms.some(t=>['Agent','Actor','Experiencer','Causer','Recipient'].includes(t.predicate)&&t.arguments[1]===slot))continue;
 const remain=lv.filter(v=>v!==slot), ex=[...g.existential_variables,slot], atoms=[...g.atoms,{predicate:'N['+n.base+']',arguments:[slot]}];if(n.cardinality===1)atoms.push({predicate:'ATOM',arguments:[slot]});
 // Bare/marked noun reference and quantifier scope remain unresolved. Illustrate existential object closure only for bare, unmarked nouns.
 if(n.case!=='Unmarked'||n.classifier||n.numeral||n.postposition)continue;
 const ev=ex.map(v=>'∃'+v).join('')+'['+atoms.map(t=>t.predicate+'('+t.arguments.join(',')+')').join(' ∧ ')+']';
 const variables=[...lv.map(id=>({id,type:'individual',binding:id===slot?'existential':'lambda'})),...g.existential_variables.map(id=>({id,type:'stored quantified variable',binding:'existential'}))];
 const roles=remain.map(v=>g.atoms.filter(a=>a.arguments[1]===v&&g.existential_variables.includes(a.arguments[0])).map(a=>a.predicate).join('/')||v);
 out.push({schema:'bodhsutra.generated-semantics.v1',status:'rule_generated_candidate',component,head,operator:'OBJECT_COMPOSITION',kind:'Ordinary object + verb',conditional:true,valency:remain.length,roles,variables,atoms,eventSemantics:ev,lambda:remain.map(v=>'λ'+v+'.').join('')+ev,note:'Illustrative existential closure of the object slot '+slot+' in stored sense '+sense.id+'. Bare-noun number, definiteness, scope and contextual compatibility are unresolved; this is not light-verb composition.',sourceSense:sense.id,valencyNote:'Remaining unsaturated lambda slots, not new lexical valency'});
 }return out;
}
function showGeneratedSemantics(parent,c,mode){const G=window.BodhGrammar;if(!G)return;const component=c.material.trim();const assumed=$('nominalSemanticClass')?.value||'';const candidate=G.compose(component,c.head,mode,assumed);let generated=candidate?[candidate]:mode==='adjv'?[]:objectSemanticCandidates(component,c.head);if(!generated.length)return;
 for(const g of generated){const section=el('section',undefined,'result generated-semantic');section.append(el('h4','Productive semantic composition · '+c.citation),el('span','Rule-generated candidate · not a reviewed lexical entry','tag'));const grid=el('div',undefined,'fields');field(grid,'Construction',g.kind);field(grid,'Operator',g.operator);field(grid,'Semantic argument slots',g.valency);field(grid,'Valency interpretation',g.valencyNote||'Selected construction reading');field(grid,'Thematic relations',g.roles);field(grid,'Case-sensitive reading',g.casePattern);field(grid,'Case evidence',g.caseEvidence);field(grid,'Source lexical sense',g.sourceSense);field(grid,'Assumptions',g.note);section.append(grid);formula(section,'Lambda semantics',g.lambda);formula(section,'Neo-Davidsonian event semantics',g.eventSemantics);
 const d=el('details',undefined,'phase2-details phase3-graph');d.open=true;d.append(el('summary','Generated typed semantic graph'));const vs=el('div',undefined,'cp-variables');for(const v of g.variables)vs.append(el('span',v.id+' · '+v.type+' · '+v.binding,'p3node'));d.append(vs);for(const t of g.atoms){const row=el('div',undefined,'cp-atom');row.append(el('strong',t.predicate));t.arguments.forEach((v,i)=>row.append(el('span','arg '+(i+1)+': '+v,'p3node')));d.append(row);}const b=el('button','Download generated semantic graph (JSON)','phase2-export');b.type='button';b.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(g,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='BodhSutra-generated-semantics.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};d.append(b);window.BodhPredicateV41?.render(section,c.citation,{generated:g});section.append(d,el('p','A compositional hypothesis, not corpus evidence or a maintainer-approved annotation. No new database record is published.','muted'));parent.append(section);}
}

function showProductiveMultiword(out,q,mode='auto'){
 const groups=productiveCandidates(q,mode);if(!groups.length)return false;
 const candidates=groups[0];
 out.append(el('h3','Productive multiword conjugation · '+q));
 function renderCandidate(parent,c){
  const section=el('section',undefined,'result');section.append(el('h4',c.citation),el('span','Conjugation','tag'));
  const grid=el('div',undefined,'fields');field(grid,'Input',q);field(grid,mode==='nv'?'Nominal component (user-selected)':mode==='adjv'?'Adjectival component (user-selected)':'Pre-verbal constituent(s) / পূর্ববর্তী পদসমূহ',c.material.trim());field(grid,'Conjugating verbal head / ক্রিয়ারূপ',lemmaMap.get(c.head)||c.head);field(grid,'Citation-form candidate',c.citation);field(grid,'Input form type',c.isLemma?'Dictionary lemma of the verbal head':'Recorded inflected verbal material');section.append(grid);
  if(c.hits.length){const d=el('div',undefined,'fields');for(const h of distinctRows(c.hits)){const g=el('div',undefined,'result');field(g,'Matched form',c.material+h.surface);field(g,'Tense / aspect / mood',tense[h.t]?.[1]||h.t);field(g,'Person',person[h.p]||h.p);field(g,'Polarity',polarityLabel(h.n));d.append(g)}section.append(d)}
  showParadigm(section,c.head,c.material,true);
  field(section,'Morphology source','BengaliAI/bengaliAnalyzer · recorded verb forms');parent.append(section);if(mode==='auto'&&window.BodhPredicateV41?.analyze(c.citation)){window.BodhPredicateV41.render(section,c.citation);}else{const before=parent.children.length;showGeneratedSemantics(parent,c,mode);if(parent.children.length===before)window.BodhPredicateV41?.render(section,c.citation);}
 }
 // Prefer the longest attested verbal span. Preserve alternate segmentations rather than discard them.
 renderCandidate(out,candidates[0]);
 const alternatives=[...candidates.slice(1),...groups.slice(1).flat()];
 if(alternatives.length){const d=el('details',undefined,'phase2-details');d.append(el('summary','Other possible verbal-head analyses ('+alternatives.length+')'),el('p','The surface string allows more than one head or boundary; context is needed to choose.','muted'));for(const c of alternatives)renderCandidate(d,c);out.append(d)}
 out.append(el('p','Agreement and contextual acceptability may vary.','muted'));

 return true;
}
function showMultiwordConjugation(parent,r,isSequence,hits=[]){
 const meta=multiwordHead(r,isSequence);if(!meta)return;
 const section=el('section',undefined,'result');section.append(el('h4','Conjugation · finite verbal head'));
 const grid=el('div',undefined,'fields');field(grid,'Citation form',meta.citation);
 if(isSequence){field(grid,'Main predicate / প্রধান ক্রিয়া',meta.main||'Not separately annotated');field(grid,'Preceding non-finite predicate(s) / অসমাপিকা ক্রিয়া' ,meta.preceding);}
 field(grid,'Conjugating verb / সমাপিকা ক্রিয়া',meta.head);
 section.append(grid);
 if(hits.length){const d=el('div',undefined,'fields');for(const h of distinctRows(hits)){const g=el('div',undefined,'result');field(g,'Matched form',meta.leadingText+h.surface);field(g,'Tense / aspect / mood',tense[h.t]?.[1]||h.t);field(g,'Person',person[h.p]||h.p);field(g,'Polarity',polarityLabel(h.n));d.append(g)}section.append(d)}
 if(morphState==='loading')section.append(el('p','Morphology is loading.','muted'));
 else if(morphState!=='ready')section.append(el('p','Morphology database unavailable.','muted'));
 else if(!lemmaRows.has(meta.head))section.append(el('p','No exact conjugation paradigm recorded for '+meta.head+'. Reviewed mapping or additional morphology data needed.','muted'));
 else showParadigm(section,meta.head,meta.leadingText,true);
 section.append(el('p','The lexical event graph does not automatically assert the tense, polarity, modality or truth of an inflected sentence.','muted'));parent.append(section);
}

function analyze(input){try{return analyzeLegacy(input);}finally{if(norm(input))window.BodhVerbFocusV635?.render($('results'),norm(input));}}
function analyzeLegacy(input){const q=norm(input);if(!q)return;lastQuery=q;const out=$('results');out.replaceChildren();const mode=$('constructionMode')?.value||'auto';
if(mode!=='auto'&&q.includes(' ')){
 if(morphState==='loading'){out.append(el('p','Morphology is loading.'));return;}
 if(showProductiveMultiword(out,q,mode)){suggest(out,q);return;}
 out.append(el('p','No recorded final verbal head with a conjugation paradigm was found. Check the verb spelling or select Automatic for lexical lookup.','notice'));suggest(out,q);return;
}
if(complexMap.has(q)||sequenceMap.has(q)){if(complexMap.has(q))showComplexResults(out,complexMap.get(q));if(sequenceMap.has(q))showComplexResults(out,sequenceMap.get(q),true);suggest(out,q);return;}
if(q.includes(' ')&&morphState==='loading'&&!window.BodhPredicateV41?.analyze(q)){out.append(el('p','Morphology is loading.'));return;}
const mw=findMultiwordInflections(q);if(mw.length){out.append(el('h3','Multiword morphological analysis · '+q));for(const m of mw)showComplexResults(out,[m.entry],m.isSequence,m.hits);if(mw.length>1)out.append(el('p','Multiple registered interpretations match this input. Context is required to select one.','muted'));suggest(out,q);return;}
if(showProductiveMultiword(out,q,mode)){if(complexState==='loading'||sequenceState==='loading')out.append(el('p','Semantic databases are still loading; conjugation is available independently.','muted'));suggest(out,q);return;}
if(window.BodhPredicateV41?.analyze(q)){window.BodhPredicateV41.render(out,q);suggest(out,q);return;}
// Exact dictionary lemmas take priority over homographic finite forms.
const exactLemma=lemmaMap.has(q);
const hits=exactLemma?[]:(morph.get(q)||[]);
const keys=exactLemma?new Set([q]):new Set(hits.map(h=>norm(h.lemma)));if(!keys.size){out.append(el('h3',morphState==='ready'?'No exact entry found':'No exact lemma found'),el('p',morphState==='ready'?'No matching form or lemma in the currently loaded data.':'The complete morphology database is not available yet.'));const partial=[...lemmaMap].filter(([k])=>k.includes(q)&&isSuggestionEligible(k)).slice(0,12);if(partial.length){const b=el('div',undefined,'examples');for(const [,v] of partial)b.append(button(v));out.append(b)}suggest(out,q);return}out.append(el('h3','Morphological analysis · '+input));if(hits.length){const unique=new Set();for(const h of hits){const key=JSON.stringify([norm(h.lemma),h.t,h.p,h.n]);if(unique.has(key))continue;unique.add(key);const c=el('div',undefined,'result'),g=el('div',undefined,'fields');field(g,'Surface form',h.surface);field(g,'Lemma',h.lemma);field(g,'Tense / aspect / mood',tense[h.t]?.join(' · ')||h.t);field(g,'Person',person[h.p]||h.p);field(g,'Polarity',h.n==='1'?'Negative':h.n==='0'?'Non-negative':h.n||'Not specified');c.append(g);out.append(c)}}else {const c=el('div',undefined,'result'),g=el('div',undefined,'fields');field(g,'Input',input);field(g,'Lemma',lemmaMap.get(q)||input);field(g,'Form type','Dictionary lemma / মূল ক্রিয়া');c.append(g,el('p','No finite tense or person assigned to a dictionary lemma.','muted'));out.append(c)}out.append(el('h3','Semantic analysis'));for(const k of keys){const records=semMap.get(k)||[];if(records.length)for(const s of records)showSense(out,s);else{const c=el('div',undefined,'notice');c.append(el('strong',lemmaMap.get(k)||hits.find(h=>norm(h.lemma)===k)?.lemma||k),el('p','Semantic analysis not yet curated. Valency, roles and formal meaning are left unspecified.'));out.append(c)}}for(const k of keys){lexicalProfile(out,k);window.BodhVerbNet?.renderLemma(out,k);}suggest(out,q)}

const CP_HEADERS = ["predicate_id", "complex_predicate", "predicate_type", "lexical_component", "lexical_verb", "light_or_vector_verb", "formation_pattern", "english_gloss", "semantic_operator", "base_valency", "derived_valency", "thematic_relations", "event_modification", "lambda_representation", "neo_davidsonian_representation", "semantic_geometry", "entailment", "example_bn", "example_en", "source", "source_url", "source_locator", "source_license", "attestation_status", "annotation_status", "usage_frequency", "notes", "original_notes", "original_semantic_operator", "semantic_analysis_source", "sense_id", "selected_sense", "aktionsart", "syntactic_frame", "transitivity", "example_status", "graph_json", "base_valency_status", "scope_note"];
function readComplexCSV(text){
 const rows=parseCSV(text.replace(/^\uFEFF/,''));const h=rows.shift();if(!h||new Set(h).size!==h.length||!CP_HEADERS.every(k=>h.includes(k)))throw Error('Invalid complex-predicate CSV headers');
 const result=[];const ids=new Set();for(const row of rows){if(row.every(x=>!x.trim()))continue;if(row.length!==h.length)throw Error('Invalid complex-predicate CSV row');const r=Object.fromEntries(h.map((k,i)=>[k,row[i]]));if(!r.sense_id||ids.has(r.sense_id))throw Error('Missing or duplicate sense ID: '+r.sense_id);ids.add(r.sense_id);result.push(r)}return result;
}
function validateComplex(r){
 for(const k of ['predicate_id','sense_id','complex_predicate','selected_sense','predicate_type','semantic_operator','derived_valency','thematic_relations','lambda_representation','neo_davidsonian_representation','graph_json','annotation_status'])if(!String(r[k]||'').trim())throw Error('Missing '+k+' ('+r.sense_id+')');
 const g=JSON.parse(r.graph_json);if(g.schema!=='bodhsutra.complex-semantic-graph.v1'||g.predicate_id!==r.predicate_id||!Array.isArray(g.variables)||!Array.isArray(g.atoms))throw Error('Invalid graph: '+r.sense_id);
 const ids=new Set(g.variables.map(v=>v.id));if(ids.size!==g.variables.length||g.variables.some(v=>!v.id||!v.type||!['lambda','existential'].includes(v.binding)))throw Error('Invalid variable declaration: '+r.sense_id);
 if(!g.atoms.length||g.atoms.some(t=>!t.predicate||!Array.isArray(t.arguments)||!t.arguments.length||t.arguments.some(v=>!ids.has(v))))throw Error('Invalid atom arguments: '+r.sense_id);
 const compact=t=>String(t).replace(/\s/g,'');const n=Number(r.derived_valency),vars=[...r.lambda_representation.matchAll(/λ\s*([A-Za-z][A-Za-z0-9_]*)\s*\./g)].map(m=>m[1]);
 const declared=g.variables.filter(v=>v.binding==='lambda').map(v=>v.id);if(!Number.isInteger(n)||n<0||n!==vars.length||declared.length!==vars.length||vars.some(v=>!declared.includes(v))||r.thematic_relations.split(';').filter(t=>t.trim()).length!==n)throw Error('Valency/role/variable mismatch: '+r.sense_id);
 const body=r.neo_davidsonian_representation.match(/^((?:∃\s*[A-Za-z][A-Za-z0-9_]*\s*)+)\[([\s\S]*)\]$/);if(!body||compact(body[2])!==compact(g.atoms.map(t=>t.predicate+'('+t.arguments.join(',')+')').join('∧')))throw Error('Graph/formula mismatch: '+r.sense_id);
 const ex=[...body[1].matchAll(/∃\s*([A-Za-z][A-Za-z0-9_]*)/g)].map(m=>m[1]);const eg=g.variables.filter(v=>v.binding==='existential').map(v=>v.id);if(ex.length!==eg.length||ex.some(v=>!eg.includes(v)))throw Error('Existential variable mismatch: '+r.sense_id);
 if(compact(r.lambda_representation)!==compact(vars.map(v=>'λ'+v+'.').join('')+r.neo_davidsonian_representation))throw Error('Lambda/event formula mismatch: '+r.sense_id);
 return g;
}

const complexMap=new Map();let complexState='loading';
async function loadComplex(){try{
 const embedded=window.BODHSUTRA_COMPLEX_CSV;let raw=embedded;
 if(typeof raw!=='string'){const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),15000);try{const r=await fetch('./complex_predicates.csv',{cache:'no-cache',signal:ctl.signal});if(!r.ok)throw Error('HTTP '+r.status);raw=await r.text()}finally{clearTimeout(timer)}}
 const rows=readComplexCSV(raw);const accepted=rows.filter(r=>r.annotation_status==='maintainer_approved'&&!hidden.has(norm(r.complex_predicate))&&!hiddenIds.has(r.sense_id));
 const temp=new Map();for(const r of accepted){let graph;try{graph=validateComplex(r)}catch(error){console.warn('BodhSutra: invalid approved semantic record omitted',r.sense_id,error.message);continue;}const k=norm(r.complex_predicate);if(!temp.has(k))temp.set(k,[]);temp.get(k).push({record:r,graph})}complexMap.clear();for(const [k,v] of temp)complexMap.set(k,v);
 complexState='ready';$('complexCount').textContent=[...temp.values()].reduce((n,r)=>n+r.length,0).toLocaleString();$('complexStatus').textContent=temp.size?'Complex-predicate analysis ready.':'Complex-predicate search ready. No approved entries have been published yet.';
 }catch(e){complexState='unavailable';$('complexCount').textContent='Unavailable';$('complexStatus').textContent='Complex-predicate dataset unavailable: '+e.message+'. Simple-verb search remains available.'}if(lastQuery)analyze(lastQuery);
}
const sequenceMap=new Map();let sequenceState='loading';
async function loadSequence(){try{
 const embedded=window.BODHSUTRA_SEQUENCE_CSV;let raw=embedded;
 if(typeof raw!=='string'){const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),15000);try{const r=await fetch('./sequence_verbs.csv',{cache:'no-cache',signal:ctl.signal});if(!r.ok)throw Error('HTTP '+r.status);raw=await r.text()}finally{clearTimeout(timer)}}
 const rows=readComplexCSV(raw);const accepted=rows.filter(r=>r.annotation_status==='maintainer_approved'&&!hidden.has(norm(r.complex_predicate))&&!hiddenIds.has(r.sense_id));
 const temp=new Map();for(const r of accepted){let graph;try{graph=validateComplex(r)}catch(error){console.warn('BodhSutra: invalid approved semantic record omitted',r.sense_id,error.message);continue;}const k=norm(r.complex_predicate);if(!temp.has(k))temp.set(k,[]);temp.get(k).push({record:r,graph})}sequenceMap.clear();for(const [k,v] of temp)sequenceMap.set(k,v);
 sequenceState='ready';$('sequenceCount').textContent=[...temp.values()].reduce((n,r)=>n+r.length,0).toLocaleString();$('sequenceStatus').textContent=temp.size?'Multi-event analysis ready.':'Verb-sequence search ready. No approved entries have been published yet.';
 }catch(e){sequenceState='unavailable';$('sequenceCount').textContent='Unavailable';$('sequenceStatus').textContent='Verb-sequence dataset unavailable: '+e.message+'. Simple-verb search remains available.'}if(lastQuery)analyze(lastQuery);
}
function cpDownload(r,g){const blob=new Blob([JSON.stringify({schema:'bodhsutra.complex-sense.v1',record:r,graph:g},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='BodhSutra-'+r.sense_id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function showComplexResults(out,entries,isSequence=false,hits=[]){out.append(el('h3',(isSequence?'Multi-event verb construction · ':'Complex predicate · ')+entries[0].record.complex_predicate),el('p','Registered citation form or final-head inflection. Contextual sentence analysis is not provided.','muted'));
 for(const {record:r,graph:g} of entries){const c=el('article',undefined,'result');c.append(el('span','Maintainer-approved project annotation · not independent gold standard','tag'),el('h3',r.complex_predicate+' · '+r.selected_sense));const grid=el('div',undefined,'fields');for(const [label,key] of [['Predicate type','predicate_type'],['English meaning','english_gloss'],['Lexical component','lexical_component'],['Lexical verb','lexical_verb'],['Light / vector verb','light_or_vector_verb'],['Formation pattern','formation_pattern'],['Semantic operator','semantic_operator'],['Base valency','base_valency'],['Base valency status','base_valency_status'],[isSequence?'Distinct participant slots':'Semantic valency','derived_valency'],['Thematic roles','thematic_relations'],['Transitivity','transitivity'],['Syntactic frame','syntactic_frame'],['Aktionsart','aktionsart'],['Event modification','event_modification']])field(grid,label,r[key]);c.append(grid);showMultiwordConjugation(c,r,isSequence,hits);
 if(r.lexical_verb&&lemmaMap.has(norm(r.lexical_verb))){const l=el('div',undefined,'examples');l.append(button(r.lexical_verb));c.append(el('p','Explore the base lexical verb:','muted'),l)}
 window.BodhUnifiedUIV44?.lexRender(c,r.complex_predicate);formula(c,'Lambda semantics',r.lambda_representation);formula(c,'Neo-Davidsonian event semantics',r.neo_davidsonian_representation);field(c,'Semantic geometry',r.semantic_geometry);
 const d=el('details',undefined,'phase2-details phase3-graph');d.open=true;d.append(el('summary','Typed semantic graph · '+r.sense_id));const vars=el('div',undefined,'cp-variables');for(const v of g.variables)vars.append(el('span',v.id+' · '+v.type+' · '+v.binding,'p3node'));d.append(vars);const byId=new Map(g.variables.map(v=>[v.id,v]));for(const t of g.atoms){const row=el('div',undefined,'cp-atom');row.append(el('strong',t.predicate));t.arguments.forEach((v,i)=>row.append(el('span','arg '+(i+1)+': '+v+' ('+byId.get(v).type+')','p3node')));d.append(row)}d.append(el('p','Typed predicate–argument graph of the stored formula. Proposition nodes do not assert embedded event occurrence.','muted'));const dl=el('button','Download semantic sense and graph (JSON)','phase2-export');dl.type='button';dl.onclick=()=>cpDownload(r,g);d.append(dl);c.append(d);
 field(c,'Entailment conditions',r.entailment);field(c,'Scope note',r.scope_note);field(c,'বাংলা উদাহরণ',r.example_bn);field(c,'English example',r.example_en);field(c,'Example status',r.example_status);if(!r.example_bn||!r.lambda_representation||!r.neo_davidsonian_representation)window.BodhPredicateV41?.render(c,r.complex_predicate,{exampleOnly:!!r.lambda_representation&&!!r.neo_davidsonian_representation,skipExample:!!r.example_bn});field(c,'Attestation status',r.attestation_status);field(c,'Lexical source',r.source);field(c,'Source locator',r.source_locator);field(c,'Source licence',r.source_license);field(c,'Semantic analysis source',r.semantic_analysis_source);field(c,'Notes',r.notes);if(/^https?:\/\//.test(r.source_url)){const p=el('p',undefined,'cp-source'),link=el('a','Open lexical source');link.href=r.source_url;link.target='_blank';link.rel='noopener noreferrer';p.append(link);c.append(p)}out.append(c)}
}

$('lemmas').textContent=lemmaMap.size.toLocaleString();$('senses').textContent=senses.length.toLocaleString();$('search').addEventListener('submit',e=>{e.preventDefault();analyze($('query').value)});$('constructionMode')?.addEventListener('change',()=>{if(norm($('query').value))analyze($('query').value)});$('nominalSemanticClass')?.addEventListener('change',()=>{if(norm($('query').value))analyze($('query').value)});const repo=repoURL();if(repo){const a=el('a','View suggestions and corrections');a.href=repo+'/issues';$('issueLink').append(a)}loadMorph();loadComplex();loadSequence();

}

/* BodhSutra v33: additive POS upgrade. Load directly after pos-v31.js. */
(function(global){'use strict';
const previous=global.BodhPOS;
if(!previous?.tag||previous.version===33){return;}
const norm=global.BodhGrammar?.norm || (s=>String(s??'').normalize('NFC').replace(/[\u200c\u200d\ufeff]/g,'').trim());
const baseTag=previous.tag;
const fineNames={...previous.fineNames,"V?":"Possible verb; finiteness unknown"};
Object.assign(fineNames, {
  VCOND: 'Conditional converb / participle',
  VGER: 'Verbal noun / nominalised verb',
  'VBD-HAB': 'Finite habitual past'
});
const nfIndex = new Map();
// Manually specified paradigms: lemma|perfective|infinitive|conditional.
const nfParadigms = `দেখা|দেখে|দেখতে|দেখলে
করা|করে|করতে|করলে
খাওয়া|খেয়ে|খেতে|খেলে
যাওয়া|গিয়ে|যেতে|গেলে
আসা|এসে|আসতে|এলে
লেখা|লিখে|লিখতে|লিখলে
পড়া|পড়ে|পড়তে|পড়লে
বলা|বলে|বলতে|বললে
দেওয়া|দিয়ে|দিতে|দিলে
নেওয়া|নিয়ে|নিতে|নিলে
হওয়া|হয়ে|হতে|হলে
পাওয়া|পেয়ে|পেতে|পেলে
থাকা|থেকে|থাকতে|থাকলে
রাখা|রেখে|রাখতে|রাখলে
বোঝা|বুঝে|বুঝতে|বুঝলে
শোনা|শুনে|শুনতে|শুনলে
ধোয়া|ধুয়ে|ধুতে|ধুলে
শোওয়া|শুয়ে|শুতে|শুলে
ওঠা|উঠে|উঠতে|উঠলে
বসা|বসে|বসতে|বসলে
হাঁটা|হেঁটে|হাঁটতে|হাঁটলে
চলা|চলে|চলতে|চললে
কাটা|কেটে|কাটতে|কাটলে
হাসা|হেসে|হাসতে|হাসলে
কাঁদা|কেঁদে|কাঁদতে|কাঁদলে
ঘুমানো|ঘুমিয়ে|ঘুমাতে|ঘুমালে
ধরা|ধরে|ধরতে|ধরলে
ফেলা|ফেলে|ফেলতে|ফেললে
চাওয়া|চেয়ে|চাইতে|চাইলে
পারা|পেরে|পারতে|পারলে
লাগা|লেগে|লাগতে|লাগলে
খোলা|খুলে|খুলতে|খুললে
ডাকা|ডেকে|ডাকতে|ডাকলে
বাঁচা|বেঁচে|বাঁচতে|বাঁচলে
শেখা|শিখে|শিখতে|শিখলে
জানা|জেনে|জানতে|জানলে
ভাবা|ভেবে|ভাবতে|ভাবলে
ফেরা|ফিরে|ফিরতে|ফিরলে
কেনা|কিনে|কিনতে|কিনলে
বেচা|বেচে|বেচতে|বেচলে
মারা|মেরে|মারতে|মারলে
খোঁজা|খুঁজে|খুঁজতে|খুঁজলে
ভাঙা|ভেঙে|ভাঙতে|ভাঙলে`;
function nfAdd(w, lemma, kind) {
  w=norm(w); lemma=norm(lemma);
  if (!nfIndex.has(w)) nfIndex.set(w, []);
  if (!nfIndex.get(w).some(x=>x.lemma===lemma&&x.kind===kind))
    nfIndex.get(w).push({lemma,kind});
}
for (const line of nfParadigms.split('\n')) {
  const [lemma,p,i,c]=line.split('|');
  nfAdd(p,lemma,'VBN'); nfAdd(i,lemma,'VINF');
  nfAdd(c,lemma,'VCOND'); nfAdd(lemma,lemma,'VGER');
}
nfAdd('শোয়া','শোয়া','VGER');
const nfSet=s=>new Set(s.split('|').map(norm));
const nfClause=nfSet('যে|যদি|যদিও|কারণ|কিন্তু|অথচ|এবং|অথবা|যেহেতু');
const nfParticle=nfSet('না|নি|তো|কি|নাকি|বটে');
const nfNominalCue=nfSet('ভালো|ভাল|খারাপ|উচিত|নিষেধ|দরকার|প্রয়োজন|সহজ|কঠিন|অভ্যাস|বন্ধ|শুরু|শেষ');
const nfSimultaneous=nfSet('হাঁটতে|চলতে|যেতে|ফিরতে|দৌড়াতে|কাঁদতে|হাসতে');
const nfAdpositions=nfSet('থেকে|দিয়ে|চেয়ে|করে|বলে');
const nfFiniteExtra=nfSet('গেল|গেলাম|গেলে|গেলেন|এল|এলো|এলাম|এলেন|চায়|চাই|চাও|পারে|পারল|পারবে|লাগল|লাগে|থাকল|থাকে|ফেলল|ফেলে|নিল|নেয়|দিল|দেয়|খেল|খায়|করল|করে|দেখল|দেখে|গাইল|লিখল|বলল|পড়ল|হবে|হয়|হল|হলো|আছে|ছিল|লাগবে');
const nfPresentHomographs=nfSet('দেখে|করে|পড়ে|লিখে|বলে|ধরে|ফেলে|থাকে|চলে|বসে|উঠে|বেচে|মারে|পারে|কাটে|বাঁচে|হাসে|শোনে|জানে');
const nfPastMarkers=nfSet('আগে|একসময়|সেকালে|ছোটবেলায়|প্রতিদিন');
const nfSecond=nfSet('তুমি|তোমরা');
const nfVerbPos=x=>x==='VERB'||x==='AUX';
const nfBoundary=w=>!w||/^[।.!?;:]$/u.test(w);
function nfForms(w,lookup){return lookup?.(w)?.forms||[];}
function nfTAM(f){return String(f.tam||'').toLowerCase();}
function nfFiniteTags(forms){
  const out=new Set();
  for(const f of forms){const t=nfTAM(f),p=String(f.person||'');
    if(/non.?finite|participle|infinitive|verbal noun|converb/.test(t))continue;
    if(t.includes('habitual past'))out.add('VBD-HAB');
    else if(t.includes('imperative'))out.add('VBI');
    else if(t.includes('future'))out.add('VBF');
    else if(t.includes('past'))out.add('VBD');
    else if(t.includes('present'))out.add(/third person/i.test(p)?'VBZ':/first person|second person/i.test(p)?'VBP':'VFIN');
  }return [...out];
}
function nfCandidates(w,lookup){
  const out=[...(nfIndex.get(w)||[])];
  const add=(lemma,kind)=>{lemma=norm(lemma);if(lemma&&!out.some(x=>x.lemma===lemma&&x.kind===kind))out.push({lemma,kind});};
  // Expand only from recorded verb morphology, not suffixes on unknown words.
  for(const f of nfForms(w,lookup)){
    const t=nfTAM(f),p=String(f.person||'');
    if(/infinitive/.test(t))add(f.lemma,'VINF');
    else if(/conditional/.test(t))add(f.lemma,'VCOND');
    else if(/perfective.*(converb|participle)/.test(t))add(f.lemma,'VBN');
    else if(/imperfective.*(converb|participle)/.test(t))add(f.lemma,'VINF');
    if(w.endsWith('তে')&&t.includes('habitual past')&&/second person/i.test(p))add(f.lemma,'VINF');
    if(w.endsWith('লে')&&t.includes('past')&&!t.includes('habitual')&&/second person/i.test(p))add(f.lemma,'VCOND');
    if(w.endsWith('ে')&&!w.endsWith('তে')&&!w.endsWith('লে')&&/simple present/.test(t)&&/third person/i.test(p))add(f.lemma,'VBN');
  }
  const l=lookup?.(w)?.lemma;if(l&&norm(l)===w)add(l,'VGER');
  return out;
}
function baseTagV40(input,lookup=global.BodhVerbLookup?.lookup){
  const rows=baseTag(input,lookup).map(r=>{
    if(r.pos!=='X'||!global.BodhOpenGrammar?.lexicalEvidence)return r;
    const evidence=global.BodhOpenGrammar.lexicalEvidence(r.token),map={N:'NOUN',ADJ:'ADJ',PRON:'PRON',ADV:'ADV'};
    const tags=[...new Set(evidence.readings.map(x=>map[x.pos]).filter(Boolean))];
    if(!tags.length)return r;
    if(evidence.provisional)return {...r,candidates:[...(r.candidates||[]),...tags.map(pos=>({pos,lemma:r.token,evidence:'Provisional lexical POS; inferred from source form family',features:'Requires contextual verification'}))],status:'Unresolved; provisional lexical candidate'};
    const fineMap={NOUN:'NN',ADJ:'JJ',PRON:'PRP',ADV:'RB'};
    return {...r,pos:tags.length===1?tags[0]:'AMBIG',lemma:tags.length===1?r.token:'',lemmaCandidates:[r.token],candidates:tags.map(pos=>({pos,lemma:r.token,evidence:'v33 expanded lexical inventory',features:'Lexical candidate; context not resolved'})),finePOS:tags.length===1?fineMap[tags[0]]:null,fineCandidates:tags.map(t=>fineMap[t]),fineStatus:'Lexical candidate (v33)',status:'Lexical candidate'};
  }), ws=rows.map(r=>norm(r.token));
  const all=ws.map(w=>nfCandidates(w,lookup));
  const isFinite=(j)=>{
    if(j<0||j>=rows.length)return false;
    const r=rows[j],w=ws[j];
    if(['ADP','PART','CCONJ','SCONJ'].includes(r.pos))return false;
    return nfFiniteTags(nfForms(w,lookup)).length>0||nfFiniteExtra.has(w)||
      (r.fineCandidates||[]).some(t=>/^(VB[DPZFI]|VFIN|MD|AUX-COP|AUX-PASS|VBD-LV)$/.test(t));
  };
  return rows.map((r,i)=>{
    const w=ws[i], prev=ws[i-1]||'', next=ws[i+1]||'', cs=all[i];
    if(!cs.length||r.operator||['PUNCT','SYM','PRON','DET','NUM','PART','CCONJ','SCONJ'].includes(r.pos))return r;
    // Do not override established adpositions (e.g. বাড়ি থেকে, কলম দিয়ে).
    if(r.pos==='ADP')return r;
    let start=i;while(start>0&&!nfBoundary(ws[start-1])&&!nfClause.has(ws[start-1]))start--;
    let end=i+1;while(end<ws.length&&!nfBoundary(ws[end])&&!nfClause.has(ws[end]))end++;
    const left=ws.slice(start,i), right=ws.slice(i+1,end);
    const later=Array.from({length:end-i-1},(_,k)=>k+i+1).filter(isFinite);
    const head=later.at(-1);const terminal=right.every(x=>nfParticle.has(x));
    const forms=nfForms(w,lookup), readings=new Set(), proposals=[];
    for(const c of cs){
      const finite=nfFiniteTags(forms.filter(f=>norm(f.lemma)===c.lemma));
      if(c.kind==='VBN'){
        // Existing morphology is authoritative for finite/converb homography.
        readings.add('VBN');for(const t of finite)readings.add(t);
        if(!finite.length&&nfPresentHomographs.has(w))readings.add('VBZ');
        if(head!==undefined)proposals.push({...c,tag:'VBN',fn:'Perfective converb; sequential or compound predicate',head,reason:'Later finite predicate in the same clause'});
        else if(terminal&&left.length&&finite.length)proposals.push({...c,tag:finite.length===1?finite[0]:null,fn:'Finite predicate candidate',reason:'Clause-final position'});
        else if(terminal&&left.length&&nfPresentHomographs.has(w))proposals.push({...c,tag:'VBZ',fn:'Finite present predicate candidate',reason:'Clause-final position; supplementary lexical evidence'});
        else if(!finite.length&&!nfPresentHomographs.has(w)&&!nfAdpositions.has(w))proposals.push({...c,tag:'VBN',fn:'Perfective converb',reason:'Recorded non-finite paradigm; no finite analysis found'});
      }else if(c.kind==='VINF'){
        readings.add('VINF');readings.add('VBG');for(const t of finite)readings.add(t);
        if(finite.includes('VBD-HAB')||nfIndex.has(w))readings.add('VBD-HAB');
        if(prev===w||next===w)proposals.push({...c,tag:'VBG',fn:'Reduplicated simultaneous / imperfective participle',head,reason:'Repeated non-finite form'});
        else if(terminal&&left.some(x=>nfSecond.has(x))&&(finite.includes('VBD-HAB')||nfIndex.has(w)))proposals.push({...c,tag:'VBD-HAB',fn:'Finite habitual past',reason:left.some(x=>nfPastMarkers.has(x))?'Second-person subject and habitual context':'Second-person subject and clause-final form'});
        else if(head!==undefined){
          const adjacent=later[0]===i+1||right.slice(0,later[0]-i-1).every(x=>nfParticle.has(x));
          if(adjacent)proposals.push({...c,tag:'VINF',fn:'Infinitival complement or purpose construction',head,reason:'Following finite verbal predicate'});
          else if(nfSimultaneous.has(w))proposals.push({...c,tag:'VBG',fn:'Possible simultaneous / imperfective adjunct',head,reason:'Intervening words before a later finite predicate; ambiguous with infinitive'});
        }
      }else if(c.kind==='VCOND'){
        readings.add('VCOND');readings.add('VBD');for(const t of finite)readings.add(t);
        if(head!==undefined)proposals.push({...c,tag:'VCOND',fn:'Conditional subordinate predicate',head,reason:'Conditional form followed by a finite consequent'});
        else if(terminal&&left.some(x=>nfSecond.has(x)))proposals.push({...c,tag:'VBD',fn:'Finite second-person past',reason:'Second-person subject and clause-final position'});
      }else if(c.kind==='VGER'){
        readings.add('VGER');readings.add('VB');
        if(nfNominalCue.has(next))proposals.push({...c,tag:'VGER',fn:'Nominalised verbal expression',reason:'Nominal or evaluative predicate follows'});
      }
    }
    if(!proposals.length){
      // Leave established noun/adjective readings intact unless contextual evidence supports a verb.
      if(!nfVerbPos(r.pos)&&r.pos!=='AMBIG'&&r.pos!=='X')return r;
      if(cs.every(c=>c.kind==='VGER'))return r;
      const alternatives=[...new Set([...readings,...(r.fineCandidates||[]).filter(t=>t!=='X'&&t!=='VFIN')])];
      const tags=alternatives.length?alternatives:['X'];
      const candidates=[...(r.candidates||[])];
      for(const c of cs)if(!candidates.some(x=>x.pos==='VERB'&&norm(x.lemma)===c.lemma))candidates.push({pos:'VERB',lemma:c.lemma,features:'Non-finite paradigm candidate',evidence:'BodhSutra v33'});
      const lemmas=[...new Set(cs.map(c=>c.lemma))];
      const verbalOnly=candidates.every(x=>x.pos==='VERB');
      return {...r,pos:verbalOnly?'VERB':r.pos==='X'?'AMBIG':r.pos,lemma:r.lemma||(verbalOnly&&lemmas.length===1?lemmas[0]:''),lemmaCandidates:verbalOnly?lemmas:r.lemmaCandidates,candidates,finePOS:tags.length===1?tags[0]:null,fineCandidates:tags,fineStatus:'Unresolved morphological candidates',nonfiniteAlternatives:[...readings]};
    }
    const tags=[...new Set(proposals.map(p=>p.tag).filter(Boolean))];
    const lemmas=[...new Set(proposals.map(p=>p.lemma))];
    if(tags.length!==1||lemmas.length!==1)return {...r,finePOS:null,fineCandidates:[...new Set([...readings,...(r.fineCandidates||[])])],fineStatus:'Ambiguous verbal analysis'};
    const p=proposals.find(x=>x.tag===tags[0]), t=tags[0];
    // Prefer, rather than assert, the contextual reading; retain alternatives in JSON and features.
    const nonfinite=['VBN','VBG','VINF','VCOND','VGER'].includes(t);
    const alternatives=[...readings].filter(x=>x!==t);
    const pos=t==='VGER'?'NOUN':'VERB';
    const feature=`Finiteness=${nonfinite?'Non-finite':'Finite'}; Form=${t}; ${p.fn}`+(alternatives.length?'; Alternatives='+alternatives.join(' / '):'');
    const selected={pos,lemma:p.lemma,features:feature,evidence:p.reason};
    return {...r,pos,lemma:p.lemma,lemmaCandidates:[p.lemma],candidates:[selected,...(r.candidates||[]).filter(c=>c.pos!==pos||norm(c.lemma)!==p.lemma)],finePOS:t,fineCandidates:[t],morphPOS:t,fineStatus:'Contextual preference (rule-based)',status:'Context preference',reason:p.reason,syntacticFunction:p.fn,finiteness:nonfinite?'Non-finite':'Finite',verbForm:t,headIndex:p.head===undefined?null:p.head+1,nonfiniteAlternatives:alternatives};
  });
}

const negativeForms=new Map(Object.entries({"পারিনি": "পারা", "পারোনি": "পারা", "পারেনি": "পারা", "পারেননি": "পারা", "পারিসনি": "পারা", "খাইনি": "খাওয়া", "খাওনি": "খাওয়া", "খায়নি": "খাওয়া", "খাননি": "খাওয়া", "খাসনি": "খাওয়া", "যাইনি": "যাওয়া", "যাওনি": "যাওয়া", "যায়নি": "যাওয়া", "যাননি": "যাওয়া", "যাসনি": "যাওয়া"}).map(([w,l])=>[norm(w),norm(l)]));global.BodhNegFormsV49=negativeForms;
const alignedForms=new Map();
for(const [lemma,finite,inf,cvb,cond] of [
 ['জ্বলা','জ্বলে জ্বলি জ্বলছ জ্বলছে জ্বলছি জ্বলছিল জ্বলল জ্বললো জ্বলবে জ্বলব জ্বলেছে জ্বলেছিল','জ্বলতে','জ্বলে','জ্বললে'],
 ['জ্বালানো','জ্বালাই জ্বালাও জ্বালায় জ্বালাল জ্বালালো জ্বালালাম জ্বালাচ্ছে জ্বালাচ্ছি জ্বালাবে জ্বালিয়েছে','জ্বালাতে','জ্বালিয়ে','জ্বালালে'],
 ['চাওয়া','চাই চাও চায় চান চাইল চাইলাম চাইবে চেয়েছে চেয়েছিল','চাইতে','চেয়ে','চাইলে'],
 ['খোলা','খুলল খুললাম খুলবে খুলেছি খুলেছে খুলছে','খুলতে','খুলে','খুললে'],
 ['পারা','পারি পারো পারে পারেন পারবে পারব পারল পারলাম পেরেছে','পারতে','পেরে','পারলে']]){
 for(const w of finite.split(' '))alignedForms.set(norm(w),{lemma:norm(lemma),fine:'VFIN'});
 for(const [w,fine] of [[inf,'VINF'],[cvb,'VBN'],[cond,'VCOND']])if(!alignedForms.has(norm(w)))alignedForms.set(norm(w),{lemma:norm(lemma),fine});
}
function tag(input,lookup=global.BodhVerbLookup?.lookup){const result=baseTagV40(input,lookup);const annotated=global.BodhPredicatesV40?.annotate(result)||result;return annotated.map((r,i)=>{const w=norm(r.token),entry=alignedForms.get(w),later=annotated.slice(i+1).filter(x=>x.pos!=='PUNCT'),hasLaterVerb=later.some(x=>['VERB','AUX'].includes(x.pos)||alignedForms.has(norm(x.token)));if(entry&&r.pos!=='PROPN'&&(!['VINF','VBN','VCOND'].includes(entry.fine)||hasLaterVerb||r.finePOS===entry.fine)){let fine=entry.fine;if(w===norm('জ্বলে')&&hasLaterVerb)fine='VBN';if(w===norm('চেয়ে')&&later.some(x=>x.pos==='ADJ'))fine=r.finePOS||fine;if(fine==='VFIN'&&r.pos==='VERB'&&r.finePOS&&!['VBN','VINF','VCOND','VGER','VBG','X'].includes(r.finePOS))fine=r.finePOS;r={...r,pos:'VERB',lemma:entry.lemma,lemmaCandidates:[entry.lemma],finePOS:fine,fineCandidates:[fine],finiteness:/^V(?:INF|BN|COND|BG|GER)$/.test(fine)?'Non-finite':'Finite',candidates:[{pos:'VERB',lemma:entry.lemma,features:fine,evidence:'v50 curated paradigm'},...(r.candidates||[])],status:'Contextual verbal candidate'};}if(['গো','রে'].map(norm).includes(w)){r={...r,pos:'PART',lemma:w,finePOS:'PART',fineCandidates:['PART'],candidates:[{pos:'PART',lemma:w,features:'Interpersonal / address particle',evidence:'v50 contextual particle inventory'}],status:'Interpersonal particle candidate'};}if(negativeForms.has(w)){const lemma=negativeForms.get(w);r={...r,pos:'VERB',finePOS:'VBD',lemma,lemmaCandidates:[lemma],status:'Negative perfect candidate',reason:'Recorded common verbal form + negative perfect নি'};}if(['কেউ','কিছু','কাউকে','কেউই','কিছুই','কাউকেই'].map(norm).includes(w)){const base=w.endsWith('ই')?w.slice(0,-1):w;r={...r,pos:'PRON',finePOS:'PRP',lemma:base,lemmaCandidates:[base],status:'Indefinite pronoun candidate'};}if(r.pos==='VERB'&&w.startsWith('কিন')&&(r.lemmaCandidates||[]).map(norm).includes(norm('কেনা'))&&(r.lemmaCandidates||[]).every(l=>[norm('কিনা'),norm('কেনা')].includes(norm(l)))){r={...r,lemma:norm('কেনা'),status:'Standard Bengali lemma preference; recorded alternatives retained',reason:'কিন- is a recorded stem alternant of কেনা in the selected verbal reading'};}const correction=global.BodhLinguisticV61?.finite.get(w);if(correction&&!global.BodhLinguisticV61.ambiguous.has(w)&&r.pos!=='PROPN'&&(['VERB','AUX','X','AMBIG'].includes(r.pos))&&(!later.length||later.every(x=>['PART','ADV'].includes(x.pos)))){r={...r,pos:'VERB',lemma:correction.lemma,lemmaCandidates:[...new Set([correction.lemma,...(r.lemmaCandidates||[])].filter(Boolean))],finePOS:correction.fine,fineCandidates:[correction.fine],finiteness:'Finite',status:'v61 standard verbal lemma candidate',candidates:[{pos:'VERB',lemma:correction.lemma,evidence:'v61 curated finite paradigm'},...(r.candidates||[])]};}const a=global.BodhClassifierV48?.analyze(r.token,r);if(!a)return r;const fine=a.hostPOS==='NUM'?'CD':a.number==='Plural'?'NNS':'NN';const features='Classifier='+a.classifier+' ('+a.tag+'); Number='+a.number+(a.cardinality!==null?'; Cardinality='+a.cardinality:'')+(a.caseMarker?'; Case='+a.case:'');return {...r,pos:a.hostPOS,lemma:a.lemma,lemmaCandidates:[a.lemma],finePOS:fine,fineCandidates:[fine],morphPOS:a.segments.map(s=>s.tag).join('+'),morphemes:a.segments,classifierAnalysis:a,candidates:[{pos:a.hostPOS,lemma:a.lemma,features,evidence:'Shared v48 classifier segmentation'},...(r.candidates||[]).filter(c=>c.pos!==a.hostPOS)],status:'Classifier analysis candidate',reason:features};});}
// Retain the v31 API, including discourse and হলো analysis. Consumers using the global API get v33.
global.BodhPOS=Object.freeze({...previous,tag,fineNames,version:48});
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const el=(name,value,cls)=>{const node=document.createElement(name);if(value!==undefined)node.textContent=String(value);if(cls)node.className=cls;return node;};
function render(input){
  const target=$('posResults');if(!target)return;
  const rows=global.BodhPOS.tag(input);target.replaceChildren();if(!rows.length)return;
  target.append(el('h3','v63.4 · Part-of-speech analysis / পদ বিশ্লেষণ'));
  if(global.BodhVerbLookup?.state==='loading'||global.BodhVerbLookup?.lookup?.('করা')?.state==='loading')target.append(el('p','Verbal morphology is still loading. Tag again when ready.','muted'));
  const wrap=el('div',undefined,'phase2-table-wrap'),table=el('table',undefined,'phase2-table'),head=el('thead'),header=el('tr'),body=el('tbody');
  for(const s of ['Token','Fine-grained POS','Broad POS','NER (BIO)','Morphological POS','Finiteness','Syntactic / semantic function','Base / lemma','Morpheme tags','Grammatical features / alternatives'])header.append(el('th',s));head.append(header);table.append(head);
  for(const r of rows){const tr=el('tr'),cs=r.candidates||[],relevant=r.pos==='AMBIG'?cs:cs.filter(c=>c.pos===r.pos),tags=r.fineCandidates||[],selected=r.pos==='AMBIG'?'Ambiguous: '+[...new Set(cs.map(c=>c.pos))].join(' / '):r.pos+' · '+(previous.names?.[r.pos]||'');const bases=r.lemma||[...new Set(relevant.map(c=>c.lemma))].join(' / ');const other=cs.filter(c=>c.pos!==r.pos);const features=[...relevant.map(c=>c.pos+(c.features?': '+c.features:'')),r.reason&&'Selection: '+r.reason,other.length&&r.pos!=='AMBIG'?'Other candidates: '+other.map(c=>c.pos+' '+c.lemma).join(' / '):'',r.nonfiniteAlternatives?.length?'Other verbal readings: '+r.nonfiniteAlternatives.join(' / '):''].filter(Boolean).join(' | ');
    const fin=r.finiteness||(/^(VBN|VBG|VINF|VCOND|VGER)$/.test(r.finePOS||'')?'Non-finite':/^(VBD|VBP|VBZ|VBF|VBI|VFIN|VBD-HAB|VBD-LV|AUX-COP|AUX-PASS|MD)$/.test(r.finePOS||'')?'Finite':'—');
    for(const val of [r.token,tags.map(t=>t+' · '+(fineNames[t]||'')).join(' / ')+(r.probabilistic&&r.pos!=='AMBIG'&&r.pos!=='X'?' (provisional)':''),selected,(r.namedEntity?.type==='AMBIG'?'O · ambiguous':r.nerTag||'O'),r.morphPOS||r.finePOS||'—',fin,r.operator||r.syntacticFunction||'—',bases||'—',r.morphemes?.map(m=>m.surface+' / '+m.tag).join(' + ')||'—',features||'—'])tr.append(el('td',val));body.append(tr);
  }table.append(body);wrap.append(table);target.append(wrap);global.BodhNERUIV50?.summary(target,global.BodhCoreV50?.ner(input));
  target.append(el('p','VBN: perfective converb; VINF: infinitive; VBG: imperfective / simultaneous participle; VCOND: conditional converb; VGER: verbal noun; VBD-HAB: habitual past. Contextual readings are rule-based candidates, not guaranteed classifications.','muted'));
  const b=el('button','Download POS analysis (JSON)','phase2-export');b.type='button';b.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({schema:'bodhchokro.pos.v50',input,rows,ner:global.BodhCoreV50?.ner(input)},null,2)],{type:'application/json'}));const a=el('a');a.href=u;a.download='BodhChokro-POS-v50.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);};target.append(b);
}
// v31's own renderer uses a closed-over tag function. Render again after its existing handler.
$('posSearch')?.addEventListener('submit',e=>{e.preventDefault();render($('posQuery')?.value||'');});
for(const formId of ['search','nominalSearch']){const form=$(formId);if(!form)continue;for(const b of form.querySelectorAll('button')){if(b.textContent.includes('POS tagging / পদ বিশ্লেষণ'))b.addEventListener('click',()=>{const q=$('posQuery')?.value||'';if(q.trim())render(q);});}}
})(typeof window!=='undefined'?window:globalThis);

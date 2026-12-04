/* v63.1: weighted empirical suffix backoff + explicit grammatical/context evidence.
   Scores are normalized model estimates, not calibrated correctness probabilities. */
(function(g){'use strict';const D=g.BODH_WORKBOOKS_V63,R=g.BODH_REPOSITORY_V63,A=g.BodhOpenGrammar,P=g.BodhPOS;if(!D||!R||!A||!P)return;
const N=w=>String(w??'').normalize('NFC').replace(/[\u200c\u200d\ufeff]/g,'').trim(),valid=w=>/^[\u0985-\u09b9][\u0980-\u09ff]{0,95}$/u.test(w);
const index=new Map();for(const r of D.records){if(!index.has(r.word))index.set(r.word,[]);index.get(r.word).push(r);}
const cats=['NOUN','PROPN','VERB','ADJ','ADV','PRON','DET','NUM','ADP','CCONJ','SCONJ','PART','INTJ','AUX'];const gm={NOUN:'N',ADJ:'ADJ',ADV:'ADV',VERB:'V',PRON:'PRON'},rev={N:'NOUN',ADJ:'ADJ',ADV:'ADV',V:'VERB',PRON:'PRON'};const tags=w=>[...new Set((index.get(N(w))||[]).flatMap(r=>r.tags))];
// Existing repository is augmented without modifying the earlier source archive.
const by=new Map(R.entries.map(r=>[r[0],r]));R.sources.W='Three owner-supplied workbooks; draft lexical annotations (see credits)';let added=0;for(const [w,rr] of index){if(!valid(w))continue;let row=by.get(w);if(!row){row=[w,'W',[]];R.entries.push(row);by.set(w,row);added++;}else if(!row[1].includes('W'))row[1]+='W';}
// Conservative promotion: one category agreed across all workbook labels, explicit POS500 evidence,
// no disagreement with existing non-provisional grammar. Draft 5000-only entries remain soft evidence.
const typed=[];for(const [w,rr] of index){const t=tags(w),e=A.lexicalEvidence(w),old=[...new Set((e.readings||[]).filter(x=>x.sem!=='unspecified'&&!e.provisional).map(x=>x.pos))];if(!valid(w)||t.length!==1||!gm[t[0]]||!rr.some(r=>r.sheet==='POS_Tagged_Words')||old.length)continue;typed.push({word:w,pos:gm[t[0]],sem:'lexical-category-only',source:'Owner workbook POS_Tagged_Words; candidate; no independent validation'});const row=by.get(w);if(!row[2].includes(gm[t[0]]))row[2].push(gm[t[0]]);R.seed.push([w,[gm[t[0]]]]);}
A.ingestExtra({entries:typed});
// v63.4: small hand-curated ordinary-use noun supplement, separate from supplied workbook labels.
const reviewedNouns=new Set('পতাকা বালতি ছাতা জানালা দরজা চামচ থালা গামলা বাটি কলসি কড়াই হাঁড়ি পেয়ালা বোতল বালিশ তোয়ালে বিছানা চাদর মশারি আলমারি সিঁড়ি বারান্দা ছাদ দেয়াল মেঝে রুমাল জামা পায়জামা মোজা জুতো স্যান্ডেল চশমা আয়না চিরুনি সাবান দড়ি ঝুড়ি তালা চাবি হাতুড়ি কাঁচি বেলচা কোদাল কুড়াল খুন্তি বঁটি ফানুস লণ্ঠন মশাল মোমবাতি মানচিত্র ডাকটিকিট'.split(' ').map(N));
const reviewed=w=>reviewedNouns.has(N(w))&&!tags(w).some(t=>t!=='NOUN')&&!A.lexicalEvidence(w).readings?.some(r=>!['N'].includes(r.pos));
const reviewedEntries=[...reviewedNouns].filter(reviewed).map(word=>({word,pos:'N',sem:'lexical-category-only',source:'BodhChokro v63.4 manually curated ordinary-use noun supplement'}));
A.ingestExtra({entries:reviewedEntries});R.sources.P='BodhChokro v63.4 manually curated ordinary-use noun supplement';
for(const {word} of reviewedEntries){let r=by.get(word);if(!r){r=[word,'P',['N']];R.entries.push(r);by.set(word,r);}else{if(!r[1].includes('P'))r[1]+='P';if(!r[2].includes('N'))r[2].push('N');}R.seed.push([word,['N']]);}

function train(rows){const prior=Object.fromEntries(cats.map(c=>[c,0])), suffix=new Map();let total=0;for(const [w,ts0] of rows){const ts=ts0.filter(t=>cats.includes(t));if(!ts.length||!valid(w))continue;total++;const a=Array.from(w);for(const c of ts)prior[c]+=1/ts.length;for(let k=1;k<=Math.min(5,a.length-1);k++){const f=a.slice(-k).join('');if(!suffix.has(f))suffix.set(f,{n:0,c:{}});const x=suffix.get(f);x.n++;for(const c of ts)x.c[c]=(x.c[c]||0)+1/ts.length;}}
function predict(word){const a=Array.from(N(word));let p=Object.fromEntries(cats.map(c=>[c,(prior[c]+1)/(total+cats.length)]));const features=[];for(let k=1;k<=Math.min(5,a.length-1);k++){const f=a.slice(-k).join(''),x=suffix.get(f);if(!x)continue;const lambda=x.n/(x.n+12);p=Object.fromEntries(cats.map(c=>[c,(1-lambda)*p[c]+lambda*(x.c[c]||0)/x.n]));features.push({suffix:f,examples:x.n});}return {p,features};}return {predict,total,features:suffix.size};}
const model=train(D.training.map(([w,ts])=>[w,g.BodhGrammar?.closedClass?.(w)?[g.BodhGrammar.closedClass(w).pos]:ts])), intensifiers=new Set('ভীষণ প্রচণ্ড দারুণ ভয়ানক মারাত্মক সাংঘাতিক খুব অতি অত্যন্ত বেশ একেবারে সবচেয়ে অধিক কম'.split(' ').map(N));
const fine={NOUN:'NN',PROPN:'NNP',ADJ:'JJ',ADV:'RB',VERB:'VFIN',PRON:'PRP',DET:'DET',NUM:'CD',ADP:'ADP',PART:'PART',CCONJ:'CC',SCONJ:'SCONJ',INTJ:'INTJ',AUX:'AUX'};
let oldTag=P.tag;
function rank(word,context={},row=null){const w=N(word);if(!valid(w))return {word:w,status:'unsupported input',candidates:[],evidence:[]};const fixed=g.BodhGrammar?.closedClass?.(w);if(fixed)return {word:w,status:'Rule-constrained closed-class category',candidates:[{pos:fixed.pos,probability:1}],evidence:[fixed.label,'Ordinary-use lexical constraint; not a statistical estimate'],selected:fixed.pos,ruleConstrained:true,calibrated:false};if(reviewed(w))return {word:w,status:'Curated ordinary-use noun',candidates:[{pos:'NOUN',probability:1}],evidence:['Manually curated lexical category; not a statistical estimate'],selected:'NOUN',ruleConstrained:true,calibrated:false};const {p,features}=model.predict(w), explicit=tags(w).filter(t=>cats.includes(t)), proofs=(g.BodhRepositoryV63?.infer(w)||[]).map(x=>rev[x.pos]).filter(Boolean), evidence=features.map(f=>`Suffix ${f.suffix}: ${f.examples} training forms`);let weights={...p};const boost=(t,f)=>{if(t in weights)weights[t]*=f;};
if(explicit.length){for(const c of cats)if(explicit.includes(c))boost(c,18);else boost(c,.18);evidence.push('Workbook category candidates: '+explicit.join(' / '));}
if(proofs.length){for(const c of new Set(proofs))boost(c,12);evidence.push('Category-constrained reconstructed rule: '+[...new Set(proofs)].join(' / '));}
const previous=context.previous||{},next=context.next||{};let contextual=false;
if(intensifiers.has(N(previous.token))){boost('ADJ',6);boost('ADV',2);contextual=true;evidence.push('Degree modifier before potential gradable property');}
if(next.pos==='NOUN'||next.pos==='PROPN'){boost('ADJ',3);boost('NOUN',1.3);contextual=true;evidence.push('Prenominal position (adjectival or nominal modifier)');}
if(next.pos==='ADJ'){boost('ADV',3);contextual=true;evidence.push('Before adjective: degree/adverbial reading possible');}
if(['DET','NUM','ADJ'].includes(previous.pos)){boost('NOUN',2.5);boost('ADJ',1.4);contextual=true;evidence.push('After determiner/numeral/adjective: nominal or property reading');}
if(['VERB','AUX'].includes(next.pos)){boost('NOUN',1.5);boost('ADV',1.5);contextual=true;evidence.push('Before predicate: argument or adverbial reading');}
// Statistical ranking only within supported categories when evidence exists.
const oldEvidence=(row?.candidates||[]).filter(c=>c.pos!=='X'&&c.lemma&&!c.probability).map(c=>c.pos);
const lexEvidence=A.lexicalEvidence(w),lexCats=lexEvidence.provisional?[]:(lexEvidence.readings||[]).map(x=>rev[x.pos]).filter(Boolean);
const allowed=new Set([...explicit,...proofs,...oldEvidence,...lexCats].filter(c=>cats.includes(c)));
if(allowed.size){for(const c of cats)if(!allowed.has(c))weights[c]=0;evidence.push('Restricted to supported category alternatives: '+[...allowed].join(' / '));}
else for(const c of cats)if(!['NOUN','ADJ','ADV','VERB'].includes(c))weights[c]=0;
let sum=Object.values(weights).reduce((a,b)=>a+b,0);const candidates=Object.entries(weights).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(([pos,v])=>({pos,probability:v/sum}));const top=candidates[0],margin=top?top.probability-(candidates[1]?.probability||0):0;
return {word:w,status:explicit.length?'Workbook-supported candidate ranking':proofs.length?'Rule-supported candidate ranking':'Unknown word: statistical hypothesis',candidates,evidence,explicit,proofs,contextual,selected:top&&(proofs.includes(top.pos)||explicit.length===1&&explicit[0]===top.pos||contextual&&top.probability>=.80&&margin>=.35&&['ADJ','ADV','NOUN'].includes(top.pos))?top.pos:null,calibrated:false};}
function lookup(w){return (index.get(N(w))||[]).map(x=>({...x}));}
function tag(q,...args){const rows=oldTag.call(this,q,...args);return rows.map((r,i)=>{const w=N(r.token),next=rows[i+1]||{},previous=rows[i-1]||{};const fixed=g.BodhGrammar?.closedClass?.(w);if(fixed){const {probabilistic,verbFeatures,classifierAnalysis,...rest}=r;return {...rest,pos:fixed.pos,lemma:w,lemmaCandidates:[w],finePOS:fixed.fine,fineCandidates:[fixed.fine],morphPOS:fixed.fine,finiteness:null,syntacticFunction:fixed.label,candidates:[{pos:fixed.pos,lemma:w,features:fixed.label,evidence:'Reviewed closed-class constraint'}],reason:fixed.label+' · grammatical constraint (not a statistical guess)',status:'Rule-constrained category'};}if(!valid(w)||['PUNCT','SYM','PROPN'].includes(r.pos))return r;
if(reviewed(w)&&!['VERB','AUX'].includes(r.pos)&&!(r.candidates||[]).some(c=>c.pos!=='NOUN'&&c.lemma&&c.pos!=='X')){const {probabilistic,verbFeatures,...rest}=r;return {...rest,pos:'NOUN',lemma:w,lemmaCandidates:[w],finePOS:'NN',fineCandidates:['NN'],morphPOS:'NN',finiteness:null,candidates:[{pos:'NOUN',lemma:w,evidence:'v63.4 curated ordinary-use noun'}],status:'Lexically supported',reason:'Curated noun category'};}
// v63 degree modifier repair: property evidence rather than a fixed list of temperature phrases.
if(intensifiers.has(w)&&next.pos==='ADJ'&&r.pos!=='ADV'){return {...r,pos:'ADV',lemma:w,finePOS:'RB',fineCandidates:['RB'],reason:'Degree modifier of contextual adjective',candidates:[{pos:'ADV',lemma:w,features:'Degree modifier'},...(r.candidates||[])],status:'Contextual candidate'};}
if(!['X','AMBIG'].includes(r.pos))return r;const result=rank(w,{previous,next},r);if(!result.candidates.length)return r;const old=(r.candidates||[]).filter(x=>x.pos!=='X'&&x.lemma);const best=result.candidates.slice(0,4);const supported=new Set([...old.map(x=>x.pos),...(result.explicit||[]),...(result.proofs||[])]);const cs=[...old];
// Only lexical or reconstructed-rule candidates enter grammatical alternatives. No suffix-only VFIN.
for(const c of best){if(!supported.has(c.pos)||cs.some(x=>x.pos===c.pos))continue;cs.push({pos:c.pos,lemma:null,evidence:'Workbook or reconstructed rule category candidate'});}
const selected=result.selected&&(!old.length||old.some(x=>x.pos===result.selected)||r.pos==='X')?result.selected:null;
const safeFine=c=>c==='VERB'?'V?':fine[c]||c;
const actualFine=old.length?(r.fineCandidates||[]).filter(x=>x!=='X'):[];
const candidatesFine=[...new Set([...actualFine,...cs.filter(c=>!old.some(o=>o.pos===c.pos)).map(c=>safeFine(c.pos))])];
const hypotheses=best.map(x=>x.pos+' '+(x.probability*100).toFixed(1)+'%').join(' / ');
const chosenFine=selected?(old.some(c=>c.pos===selected)&&old.every(c=>c.pos===selected)&&actualFine.length===1?actualFine[0]:safeFine(selected)):null;
return {...r,pos:selected|| (cs.length?'AMBIG':'X'),lemma:selected?(old.find(x=>x.pos===selected)?.lemma||null):null,finePOS:chosenFine,fineCandidates:selected?[chosenFine]:candidatesFine.length?candidatesFine:['X'],candidates:cs,status:result.status,reason:'Estimated ranking (not verified POS): '+hypotheses+(selected?' · provisional selection':' · unresolved selection'),probabilistic:result};});}

function install(){const current=g.BodhPOS;oldTag=current.tag;g.BodhPOS=Object.freeze({...current,tag});}g.BodhProbabilityV63={lookup,rank,train,model,install,status:()=>({rows:D.records.length,expressions:index.size,training:model.total,features:model.features,added,promoted:typed.length}),tags};
})(globalThis);

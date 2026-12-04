/* Bengali POS candidate tagging with existing morphological and lexical resources. */
(function(global){'use strict';
const G=global.BodhGrammar;if(!G)return;
const norm=G.norm;
const lex=new Map();
function add(words,tag){for(const w of words.split('|')){const k=norm(w);if(!lex.has(k))lex.set(k,new Set());lex.get(k).add(tag);}}
add('সৌম্য|রাম|শ্যাম|রাহুল|কলকাতা|বাংলাদেশ|ভারত|পশ্চিমবঙ্গ|ঢাকা|বাংলা','PROPN');
add('খুব|অত্যন্ত|আরও|সবচেয়ে|আজ|কাল|গতকাল|আগামীকাল|এখন|তখন|এখানে|সেখানে|কখনও|কখনো|আবার|প্রায়|শুধু|হঠাৎ|ধীরে|তাড়াতাড়ি|অবশ্যই|ইতিমধ্যে|একসঙ্গে|বেশি|কম','ADV');
add('এই|ওই|সেই|একই|প্রত্যেক|প্রতি|কোনো|কোনও|সব|সমস্ত|সকল','DET');
add('এবং|ও|আর|কিন্তু|অথবা|বা|তবে','CCONJ');
add('যদি|যদিও|যেহেতু|যাতে|যেন|কারণ|যে','SCONJ');
add('যে','DET');
add('না|নি|তো|ই|ও|কি|হি|বটে|বটেই|বৈকি|যে|আর|বা|নাকি|বুঝি|আবার|যেন|তা|গো|রে|হে|গে|দিকি|কিনা','PART');
add('হয়তো|বোধহয়|সম্ভবত|নিশ্চয়|নিশ্চয়ই|অবশ্য|অবশ্যই|আসলে|সত্যিই|এমনকি|কেবল|মাত্র','ADV');
add('বরং|অথচ|তবু|তবুও|তাহলে|তাই|যাইহোক','CCONJ');
add('আচ্ছা|হুঁ|আরে|ছিঃ|হায়|ওরে|ওগো|ইশ','INTJ');
add('হ্যাঁ|আহা|ওহ|উফ|বাহ','INTJ');
add('কে|কি|কী|যে|যিনি|যারা|এটি|ওটি|সেটি|এটা|ওটা|সেটা|কেউ|কিছু|কার|কাকে|কাদের|কাহার|কাহাকে|কোনটি|কোনটা|যার|যাদের','PRON');
add('কোন|কী|কত','DET');
add('কোথা|কোথায়|কোথেকে|কখন|কেন|কীভাবে|কেমন করে|কতক্ষণ','ADV');
add('কোথায়|কখন|কেন|কীভাবে|যেখানে|যখন','ADV');
add('খেয়ে|গিয়ে|এসে|উঠে|বসে|দেখে|লিখে|পড়ে|করে|ধুয়ে|কেটে|হেসে|কেঁদে|ঘুমিয়ে|বলে|নিয়ে|দিয়ে|রেখে|হয়ে|চলে|থেকে|শুয়ে|করতে|খেতে|যেতে|আসতে|বলতে|দেখতে|পড়তে|লিখতে|হাঁটতে','VERB');
const nonfinite=new Map(Object.entries({'খেয়ে':'খাওয়া','গিয়ে':'যাওয়া','এসে':'আসা','উঠে':'ওঠা','বসে':'বসা','দেখে':'দেখা','লিখে':'লেখা','পড়ে':'পড়া','করে':'করা','ধুয়ে':'ধোয়া','কেটে':'কাটা','হেসে':'হাসা','কেঁদে':'কাঁদা','ঘুমিয়ে':'ঘুমানো','বলে':'বলা','নিয়ে':'নেওয়া','দিয়ে':'দেওয়া','রেখে':'রাখা','হয়ে':'হওয়া','চলে':'চলা','থেকে':'থাকা','শুয়ে':'শোয়া','করতে':'করা','খেতে':'খাওয়া','যেতে':'যাওয়া','আসতে':'আসা','বলতে':'বলা','দেখতে':'দেখা','পড়তে':'পড়া','লিখতে':'লেখা','হাঁটতে':'হাঁটা'}).map(([a,b])=>[norm(a),norm(b)]));
// Supplementary, manually specified common lexical candidates (not corpus-trained).
add('কথা|সময়|দিন|রাত|সকাল|বিকেল|সন্ধ্যা|রাস্তা|শহর|গ্রাম|দেশ|মাঠ|নদী|পাহাড়|সমুদ্র|বাজার|দোকান|খাবার|বিস্কুট|মাংস|সবজি|চা|কফি|টাকা|নাম|গান|গল্প|কবিতা|ভাষা|শব্দ|বাক্য|সমস্যা|উদাহরণ|হাত|পা|চোখ|মুখ|মাথা|শরীর|মন|আকাশ|সূর্য|চাঁদ|বই|লেখা|পড়া|দেখা','NOUN');
add('ও|এ|সে|ওরা|এরা|উনি|ইনি|উঁনি|ওঁরা|এঁরা|নিজে|নিজের|নিজেকে|একে|ওকে|এদের|ওদের|কার|কাকে|কোনটি|কোনটা','PRON');
add('কোন|কী|কত|ও|এ|সে','DET');
add('আর|আজকাল|প্রতিদিন|সবসময়|মাঝে মাঝে|সঙ্গে সঙ্গে|হয়তো|সত্যি|বেশ|অনেক|একটু|দূরে|আস্তে|জোরে','ADV');
add('ভাল|চমৎকার|অসাধারণ|সাধারণ|বিশেষ|প্রধান|প্রিয়|সত্য|মিথ্যা|বাঙালি','ADJ');
add('আগে|পরে|কাছে|ভেতরে|বাইরে|সামনে|পিছনে|পেছনে|উপরে|নিচে','ADV');
add('আছে|নেই|ছিল|ছিলাম|ছিলে|ছিলেন|থাকবে|আছেন|আছ|আছি|আছিস|হল|হলো|হলাম|হলেন|হলে|এল|এলো|এলাম|এলে|এলেন','VERB');
add('নাম','NOUN');
const extraVerb=new Map(Object.entries({'আছে':'থাকা','নেই':'থাকা','ছিল':'থাকা','ছিলাম':'থাকা','ছিলে':'থাকা','ছিলেন':'থাকা','থাকবে':'থাকা','আছেন':'থাকা','আছ':'থাকা','আছি':'থাকা','আছিস':'থাকা','হল':'হওয়া','হলো':'হওয়া','হলাম':'হওয়া','হলেন':'হওয়া','হলে':'হওয়া','এল':'আসা','এলো':'আসা','এলাম':'আসা','এলে':'আসা','এলেন':'আসা'}).map(([a,b])=>[norm(a),norm(b)]));
const names={NOUN:'বিশেষ্য',PROPN:'নামবাচক বিশেষ্য',PRON:'সর্বনাম',ADJ:'বিশেষণ',VERB:'ক্রিয়া',AUX:'সহায়ক ক্রিয়া',NUM:'সংখ্যাবাচক',ADV:'ক্রিয়াবিশেষণ',ADP:'অনুসর্গ',DET:'নির্ধারক',CCONJ:'সমন্বয়ী সংযোজক',SCONJ:'অধীনতাসূচক সংযোজক',PART:'অব্যয় / কণা',INTJ:'আবেগসূচক',PUNCT:'যতিচিহ্ন',X:'অনির্ধারিত',SYM:'প্রতীক',CLF:'Classifier',PL:'Plural marker',CASE:'Case marker'};
// Tokenise orthographic words without splitting Bengali combining signs. Fused morphology is a feature, not a separate word token.
function tokenize(text){return String(text).normalize('NFC').match(/[\p{L}\p{M}\p{N}\u200c\u200d]+|[^\s]/gu)||[];}
// Position-sensitive না: retain polarity, speech-act and modal analyses separately.
function naAnalysis(input,lookup=global.BodhVerbLookup?.lookup){
 const ts=tokenize(input), ws=ts.map(norm), out=[];
 const punct=w=>/^\p{P}+$/u.test(w), boundary=w=>/^[।.!?;]$/u.test(w||''), isNa=w=>w===norm('না');
 const verb=w=>lookup?.(w)?.forms||[], imperative=w=>verb(w).some(f=>/imperative/i.test(f.tam))||['এসো','আসো','যাও','করো','বলো','শোনো','খাও','দেখো','পড়ো','দাও','নাও','থাকো','আসুন','করুন','বলুন','যান','এস','কর','বল','যা','আয়'].map(norm).includes(w);
 const finite=w=>verb(w).some(f=>!/non.?finite|participle|infinitive|verbal noun/i.test(f.tam));
 const second=w=>['তুমি','তোমরা','তুই','তোরা','আপনি','আপনারা'].map(norm).includes(w);
 const link=w=>['কিন্তু','যদি','তবে','যে','অথচ','অথবা','যদিও'].map(norm).includes(w);
 for(let i=0;i<ws.length;i++){if(!isNa(ws[i]))continue;let a=i-1,b=i+1;while(a>=0&&punct(ws[a])&&!boundary(ws[a]))a--;while(b<ws.length&&punct(ws[b])&&!boundary(ws[b]))b++;
 const prev=a>=0&&!boundary(ws[a])?ws[a]:'', next=b<ws.length&&!boundary(ws[b])?ws[b]:'';let end=i+1;while(end<ws.length&&!boundary(ws[end])&&!link(ws[end]))end++;const following=ws.slice(i+1,end).filter(w=>!punct(w));const laterNa=following.includes(norm('না'));const request=following.some(imperative);const postverbal=finite(prev)||imperative(prev);const terminal=!next||link(next);const tag=ws[i-1]===',';let r={index:i+1,position:ws.slice(0,i+1).filter(w=>!punct(w)).length,host:prev||'Unresolved',negates:false,alternatives:[]};
 if(!prev){r={...r,reading:'response',kind:'Negative response / discourse initiation',scope:'Speech act',category:'Response particle'};}
 else if(['কি','কী'].map(norm).includes(prev)||next===norm('কি')){r={...r,reading:'alternative',kind:'Polar alternative / interrogative marker',scope:'Question / alternatives',category:'Discourse particle'};}
 else if(terminal&&tag){r={...r,reading:'tag',kind:'Confirmation / tag candidate',scope:'Speech act',category:'Discourse particle',alternatives:['Negation']};}
 else if(terminal){r={...r,reading:'negative',kind:'Negation (clause-final)',scope:'Predicate / clause polarity',category:'Negative particle',negates:true,alternatives:imperative(prev)?['Appeal / polite request (prosody-dependent)']:[],note:'Clause-final negative reading is preferred; imperative + না may also express an appeal depending on prosody.'};}
 else if(postverbal){r={...r,reading:'negative',kind:'Postverbal negation candidate',scope:'Preceding predicate / local clause',category:'Negative particle',negates:true,alternatives:['Discourse / tag reading in context']};}
 else if(second(prev)&&request){r={...r,reading:'polite',kind:'Politeness / interpersonal mitigation',scope:'Directive speech act',category:'Discourse particle',alternatives:['Discourse emphasis / appeal'],note:laterNa?'A later না has its own polarity scope; this medial particle does not negate the event.':'Politeness reading preferred in a second-person directive; prosody may alter it.'};}
 else {r={...r,reading:'cautious',kind:'Cautious speaker modality / apprehensive candidate',scope:'Following proposition',category:'Modal discourse particle',alternatives:['Discourse emphasis','Constituent negation (context-dependent)'],note:'Medial না may signal caution or apprehension; the modal interpretation is not fixed without context.'};}
 out.push(r);
 }return out;
}
function coarseTag(input,lookup=global.BodhVerbLookup?.lookup){const tokens=tokenize(input), na=new Map(naAnalysis(input,lookup).map(x=>[x.index,x]));return tokens.map((token,i)=>{
 const w=norm(token),prev=norm(tokens[i-1]||''),next=norm(tokens[i+1]||'');const cand=new Map();
 const put=(pos,lemma,features='',evidence='Lexical candidate')=>{lemma=norm(lemma);const key=pos+'|'+lemma;if(!cand.has(key))cand.set(key,{pos,lemma,features,evidence});};
 if(/^\p{P}+$/u.test(w))put('PUNCT',w,'','Punctuation');
 else if(/^\p{S}+$/u.test(w))put('SYM',w,'','Symbol');
 else {
  const nc=G.numeralCL(w);const n=G.number(w);
  if(nc)put('NUM',nc.n,`Cardinality=${nc.count}; classifier=${nc.c.s}; numeral surface=${nc.surface}`,'Numeral–classifier');
  else if(n!==null||/^[০-৯0-9]+$/.test(w))put('NUM',w,n!==null?'Cardinality='+n:'','Numeral');
  const p=G.pronouns.get(w);if(p)put('PRON',p[0],p[1],'Pronoun paradigm');
  if(G.adjs.has(w))put('ADJ',w,G.adjs.get(w).kind,'Adjective lexicon');
  const knownN=G.nominalAnalyze(w).filter(r=>r.known&&r.category!=='Pronoun');
  for(const r of knownN){const proper=lex.get(r.base)?.has('PROPN');put(proper?'PROPN':'NOUN',r.base,[r.number,r.classifierForm&&'Classifier='+r.classifierForm,r.numberMarker&&'Number marker='+r.numberMarker,'Surface case='+r.caseDisplay+'; বিভক্তি='+r.caseMarker].filter(Boolean).join('; '),'Nominal lexicon / morphology');}
  if(G.postpositions.some(p=>p.s===w))put('ADP',w,'','Postposition lexicon');
  for(const pos of lex.get(w)||[]){if(pos==='VERB'&&nonfinite.has(w))put(pos,nonfinite.get(w),'Non-finite candidate','Recorded construction form');else if(pos==='VERB'&&extraVerb.has(w))put(pos,extraVerb.get(w),'Recorded supplementary finite-form candidate','Supplementary verb inventory');else if(pos!=='VERB')put(pos,w,'','Function-word / lexical inventory');}
  const v=lookup?.(w);if(w===norm('এসো')&&!v?.forms?.length)put('VERB',norm('আসা'),'Present imperative; second person familiar','Supplementary standard form');if(v?.lemma)put('VERB',v.lemma,'Citation form','Verb inventory');
  if(v?.forms?.length){const groups=new Map();for(const f of v.forms){const l=norm(f.lemma);if(!groups.has(l))groups.set(l,new Set());groups.get(l).add(f.tam);}for(const [lemma,tams] of groups){const k='VERB|'+lemma;if(cand.has(k)){const c=cand.get(k);c.features=[c.features,...tams].filter(Boolean).join('; ');c.evidence='Verb inventory / morphology';}else put('VERB',lemma,[...tams].join('; '),'Recorded inflection');}}
  // Prefer a compatible reading only when there is explicit local evidence. Otherwise keep candidates equally unresolved.
 }
 const protectedClass=G.closedClass?.(w);if(protectedClass){cand.clear();put(protectedClass.pos,w,protectedClass.label,'Reviewed closed-class grammatical constraint');}
 const candidates=[...cand.values()];let preferred=null, preferredPOS=null, reason='';
 const choose=(pos,why)=>{const cs=candidates.filter(c=>c.pos===pos);if(!cs.length)return false;preferredPOS=pos;preferred=cs.length===1?cs[0]:null;reason=why;return true;};
 const has=(pos)=>candidates.some(c=>c.pos===pos);
 const cats=x=>new Set(lex.get(x)||[]);
 const nounLike=x=>!!x&&(G.nouns.has(x)||G.pronouns.has(x)||cats(x).has('NOUN')||cats(x).has('PROPN')||G.nominalAnalyze(x).some(r=>r.known));
 const nominal=x=>!!x&&(nounLike(x)||cats(x).has('PRON'));
 const adjLike=x=>G.adjs.has(x)||cats(x).has('ADJ');
 const detLike=x=>cats(x).has('DET');
 const verbForms=x=>lookup?.(x)?.forms||[];
 const verbLike=x=>!!x&&(nonfinite.has(x)||extraVerb.has(x)||verbForms(x).length>0);
 const finiteLike=x=>!!x&&(extraVerb.has(x)||verbForms(x).some(f=>!nonfinite.has(x)||!/habitual past/i.test(f.tam)));
 const boundary=x=>!x||/^[।.!?;]$/u.test(x);
 const terminal=boundary(next)||(['না','নি','তো','কি','নাকি','বটে'].map(norm).includes(next)&&boundary(norm(tokens[i+2]||'')));
 const numeral=x=>!!x&&(G.numeralCL(x)||G.number(x)!==null);
 const is=(...items)=>items.map(norm).includes(w);
 const prevIs=(...items)=>items.map(norm).includes(prev);
 const nextIs=(...items)=>items.map(norm).includes(next);
 const nr=na.get(i+1);
 if(nr&&has('PART')){const c=candidates.find(c=>c.pos==='PART');c.features=nr.kind+'; scope='+nr.scope;c.evidence='Position-sensitive particle rule';choose('PART','Position-sensitive particle rule');}
 else if(is('কে','কার','কাকে','কাদের','কাহার','কাহাকে','কোনটি','কোনটা','যার','যাদের'))choose('PRON','Interrogative pronoun candidate');
 else if(is('কোন','কত','কী')&&nounLike(next))choose('DET','Interrogative nominal modifier');
 else if(is('কোথা','কোথায়','কোথেকে','কখন','কেন','কীভাবে','কতক্ষণ'))choose('ADV','Interrogative adverb');
 else if(G.pronouns.has(w))choose('PRON','Recorded personal pronoun');
 else if(is('কি','কী')){
  if(is('কি')&&(boundary(next)||finiteLike(prev)||nominal(prev)||verbLike(next)))choose('PART','Polar-question candidate');
  else if(is('কী')&&nounLike(next))choose('DET','Interrogative nominal modifier');
  else if(is('কী'))choose('PRON','Interrogative content candidate');
 }
 else if(is('ও','এ','সে')){
  if(is('ও')&&nominal(prev)&&nominal(next))choose('CCONJ','Coordination between nominal candidates');
  else if((nounLike(next)||adjLike(next)&&nounLike(norm(tokens[i+2]||'')))&&!(boundary(prev)&&verbLike(norm(tokens[i+2]||''))))choose('DET','Demonstrative before nominal');
  else if(verbLike(next)||boundary(prev)&&!nounLike(next)&&!adjLike(next))choose('PRON','Independent demonstrative candidate');
  else if(is('ও')&&terminal)choose('PART','Postposed discourse particle candidate');
 }
 else if(is('যে')){
  if(finiteLike(prev)&&!boundary(next))choose('SCONJ','Possible clausal complementizer');
  else if(nounLike(next))choose('DET','Relative nominal modifier');
  else if(boundary(prev)&&!boundary(next))choose('PRON','Relative pronoun candidate');
  else if(terminal)choose('PART','Clause-final discourse particle candidate');
 }
 else if(is('আর','বা')){
  if(nominal(prev)&&nominal(next))choose('CCONJ','Coordination candidate');
  else if(is('আর')&&(verbLike(next)||adjLike(next)))choose('ADV','Adverbial continuation candidate');
  else if(terminal)choose('PART','Clause-final discourse candidate');
 }
 if(!preferredPOS){
  if(has('ADP')&&is('দিয়ে')&&['কলম','পেন্সিল','চাবি','ছুরি','কাঁচি','হাতুড়ি','কাঠি','লাঠি','চামচ','ব্রাশ'].map(norm).includes(prev)&&verbLike(next))choose('ADP','Instrumental postposition candidate');
  else if(has('ADP')&&nominal(prev)&&!terminal&&!(nonfinite.has(w)&&verbLike(next)&&!G.pronouns.has(prev)&&!is('থেকে')))choose('ADP','Nominal complement of postposition');
  else if(has('VERB')&&nonfinite.has(w)&&verbLike(next)&&!has('ADP'))choose('VERB','Non-finite verb before verbal predicate');
  else if(has('ADJ')&&nounLike(next))choose('ADJ','Prenominal modifier');
  else if(has('ADJ')&&(prevIs('খুব','অত্যন্ত','আরও','সবচেয়ে','বেশ')||nextIs('হয়','হল','হলো','হবে','ছিল','আছে')))choose('ADJ','Degree modification or predicative property');
  else if((has('NOUN')||has('PROPN'))&&(numeral(prev)||detLike(prev)||adjLike(prev)))choose(has('PROPN')?'PROPN':'NOUN','Nominal phrase context');
  else if((has('NOUN')||has('PROPN'))&&nextIs('ও','এবং','আর','বা','অথবা')&&nominal(norm(tokens[i+2]||'')))choose(has('PROPN')?'PROPN':'NOUN','Nominal coordination context');
  else if((has('NOUN')||has('PROPN'))&&verbLike(next)&&!nonfinite.has(w))choose(has('PROPN')?'PROPN':'NOUN','Nominal before verbal predicate');
  else if(has('VERB')&&terminal&&i>0&&finiteLike(w)&&!has('ADJ')&&!has('ADP'))choose('VERB','Clause-final finite verb candidate');
  else if(has('ADV')&&verbLike(next)&&!has('ADP')&&!has('NOUN'))choose('ADV','Adverb before verbal predicate');
 }
 const tags=new Set(candidates.map(c=>c.pos));
 if(!preferredPOS&&tags.size===1)choose(candidates[0].pos,'All analyses agree on POS');
 if(preferredPOS==='VERB'&&!preferred){const cs=candidates.filter(c=>c.pos==='VERB');const citation=cs.filter(c=>norm(c.lemma)===w);if(citation.length===1&&tokens.length===1){preferred=citation[0];reason='Exact citation-form preference';}}
 const lemmaCandidates=candidates.filter(c=>c.pos===preferredPOS).map(c=>c.lemma);
 return {token,index:i+1,particleAnalysis:nr||undefined,pos:preferredPOS||(candidates.length?'AMBIG':'X'),lemma:preferred?.lemma||'',lemmaCandidates:[...new Set(lemmaCandidates)],candidates,reason,status:preferredPOS?(candidates.length===1?'Supported candidate':tags.size===1?'POS resolved; lemma may be ambiguous':'Context preference'):(candidates.length?'Ambiguous':'Unknown')};
 });}
// Penn-inspired Bengali fine tags, independent of the stable broad POS API.
const fineNames={"AUX-COP":"Identificational copula","AUX-PASS":"Passive auxiliary candidate","VBD-LV":"Past light verb",NN:'Common noun (unmarked number / mass)',NNS:'Plural common noun',NNP:'Proper noun',NNPS:'Plural proper noun',PRP:'Personal / other pronoun', 'PRP$':'Genitive pronoun (not necessarily possessive)',VB:'Citation / base verb',VBD:'Finite past',VBG:'Simultaneous / imperfective non-finite',VBN:'Perfective converb (not English past participle)',VBP:'First/second-person present',VBZ:'Third-person present (any number)',MD:'Modal verb in context',JJ:'Adjective',JJR:'Comparative adjective phrase',JJS:'Superlative adjective phrase',RB:'Adverb',RBR:'Comparative degree adverb',RBS:'Superlative degree adverb',DT:'Determiner',CC:'Coordinator',IN:'Postposition / subordinator',RP:'Particle',SYM:'Symbol',UH:'Interjection',WDT:'Interrogative determiner',WP:'Interrogative / relative pronoun','WP$':'Genitive interrogative pronoun',WRB:'Interrogative / relative adverb',CD:'Numeral',PUNCT:'Punctuation',X:'Unknown',VBF:'Finite future (Bengali extension)',VBI:'Imperative (Bengali extension)',VINF:'Infinitive (Bengali extension)',VFIN:'Finite verb; person or tense unresolved',CLF:'Classifier',PL:'Plural marker',CASE:'Case marker'};
const setOf=s=>new Set(s.split('|').map(norm));
const gen=setOf('আমার|আমাদের|তোমার|তোমাদের|তোর|তোদের|আপনার|আপনাদের|তার|তাদের|তাঁর|তাঁদের|ওর|ওদের|এর|এদের|নিজের|যার|যাদের');
const whGen=setOf('কার|কাদের|কাহার|যার|যাদের'),whPron=setOf('কে|কাকে|কাহাকে|কি|কী|কোনটি|কোনটা|যে|যিনি|যারা'),whAdv=setOf('কোথা|কোথায়|কোথেকে|কখন|কেন|কীভাবে|কতক্ষণ|যেখানে|যখন|যেভাবে'),whDet=setOf('কোন|কী|কত|যে');
const compar=setOf('আরও|অধিক|বেশি|কম'),superl=setOf('সবচেয়ে|সর্বাধিক|সর্বনিম্ন');
const modalLemmas=setOf('পারা|হওয়া|লাগা');
const supplementalPast=setOf('হল|হলো|হলাম|হলে|হলেন|এল|এলো|এলাম|এলে|এলেন|ছিল|ছিলাম|ছিলে|ছিলেন');
const supplementalPresent=new Map(Object.entries({'আছি':'VBP','আছ':'VBP','আছিস':'VBP','আছে':'VBZ','আছেন':'VBP/VBZ','নেই':'VFIN'}).map(([a,b])=>[norm(a),b]));
function subjectPerson(rows,i){for(let j=i-1;j>=Math.max(0,i-5);j--){if(rows[j].pos==='PUNCT'||rows[j].pos==='VERB')break;const w=norm(rows[j].token);if(setOf('আমি|আমরা').has(w))return 'first';if(setOf('তুমি|তোমরা|তুই|তোরা|আপনি|আপনারা').has(w))return 'second';if(setOf('সে|তারা|তিনি|তাঁরা|ওরা|এরা|উনি|ইনি').has(w)||rows[j].pos==='PROPN')return 'third';}return '';}
function fineFor(c,rows,i,lookup){const r=rows[i],w=norm(r.token),prev=norm(rows[i-1]?.token||''),next=norm(rows[i+1]?.token||''), f=c.features||'';const before=rows[i-1],after=rows[i+1];
 switch(c.pos){
 case 'NOUN':case 'PROPN':{const analyses=G.nominalAnalyze(w).filter(a=>a.known&&norm(a.base)===norm(c.lemma));const plural=analyses.some(a=>/^plural$/i.test(a.number)||/plural/i.test(a.markerType||''));return [c.pos==='NOUN'?(plural?'NNS':'NN'):(plural?'NNPS':'NNP')];}
 case 'PRON':return [whGen.has(w)?'WP$':whPron.has(w)?'WP':gen.has(w)||/Genitive/i.test(f)?'PRP$':'PRP'];
 case 'DET':return [whDet.has(w)?'WDT':'DT'];
 case 'ADV':return [whAdv.has(w)?'WRB':superl.has(w)?'RBS':compar.has(w)&&(w===norm('আরও')||after?.pos==='ADJ'||prev===norm('থেকে')||prev===norm('চেয়ে'))?'RBR':'RB'];
 case 'ADJ':return [superl.has(prev)?'JJS':compar.has(prev)?'JJR':'JJ'];
 case 'VERB':case 'AUX':{
 const forms=(lookup?.(w)?.forms||[]).filter(x=>norm(x.lemma)===norm(c.lemma));
 const nonfinBefore=nonfinite.has(prev)&&prev.endsWith('তে');
 if(nonfinBefore&&modalLemmas.has(norm(c.lemma))&&(norm(c.lemma)===norm('পারা')||norm(c.lemma)===norm('লাগা')||/^(হয়|হবে|হল|হলো)$/.test(w)))return ['MD'];
 if(w===norm(c.lemma)&&rows.filter(x=>x.pos!=='PUNCT').length===1)return ['VB'];
 if(nonfinite.has(w)&&norm(nonfinite.get(w))===norm(c.lemma)){
 if(w.endsWith('তে')&&(next===w||prev===w))return ['VBG'];
 if(after&&['VERB','AUX'].includes(after.pos))return [w.endsWith('তে')?'VINF':'VBN'];
 if(!forms.length)return [w.endsWith('তে')?'VINF':'VBN'];
 }
 if(w===norm(c.lemma)&&/Citation form/.test(f)&&!forms.length)return ['VB'];
 const p=subjectPerson(rows,i), fs=p&&forms.some(x=>x.person.toLowerCase().includes(p+' person'))?forms.filter(x=>x.person.toLowerCase().includes(p+' person')):forms;
 const tags=new Set();for(const a of fs){const t=a.tam.toLowerCase();if(t.includes('imperative'))tags.add('VBI');else if(t.includes('future'))tags.add('VBF');else if(t.includes('past'))tags.add('VBD');else if(t.includes('present')){if(/third person/i.test(a.person))tags.add('VBZ');else if(/first person|second person/i.test(a.person))tags.add('VBP');else tags.add('VFIN');}}
 if(!tags.size){if(supplementalPast.has(w))tags.add('VBD');else if(supplementalPresent.has(w)){for(const q of supplementalPresent.get(w).split('/'))tags.add(q);}else if(/imperative/i.test(f))tags.add('VBI');else if(/Citation form/.test(f))tags.add('VB');else tags.add('VFIN');}
 return [...tags];}
 default:return [{CCONJ:'CC',SCONJ:'IN',ADP:'IN',PART:'RP',INTJ:'UH',NUM:'CD',SYM:'SYM',PUNCT:'PUNCT',CLF:'CLF',PL:'PL',CASE:'CASE'}[c.pos]||'X'];
 }}
// Shared contextual resolver: only finite simple-past হলো / হল in explicitly supported constructions.
function resolveHolo(input,lookup=global.BodhVerbLookup?.lookup){
 const tokens=tokenize(input), ws=tokens.map(norm);const out=[];
 const word=x=>!!x&&!/^[\p{P}\p{S}]+$/u.test(x);
 for(let i=0;i<ws.length;i++){
  if(!['হল','হলো'].map(norm).includes(ws[i]))continue;
  let start=i;while(start>0&&word(ws[start-1]))start--;
  let end=i+1;while(end<ws.length&&word(ws[end]))end++;
  const left=ws.slice(start,i), right=ws.slice(i+1,end), prev=left.at(-1)||'', first=left[0]||'';
  const g=G.pronouns.get(first)?.[1]==='Genitive'||G.nominalAnalyze(first).some(n=>n.known&&n.case==='Genitive');
  const kind=G.nouns.get(prev)?.kind;const head='হওয়া';
  let r={index:i+1,lemma:norm(head),morphPOS:'VBD',tam:'Simple past',pos:'VERB',finePOS:'VBD',operator:null,syntacticFunction:'Unresolved finite predicate',formula:null,note:'Multiple senses of হওয়া; lexical and constructional context required.'};
  const set=(o)=>Object.assign(r,o);
  // Genitive modifying নাম is a possessor, not an Experiencer.
  if(prev===norm('নাম')&&left.length>=1&&right.length&&right.length<=3&&!right.some(w=>lookup?.(w)?.forms?.length&& !lex.get(w)?.has('PROPN'))){
   set({pos:'AUX',finePOS:'AUX-COP',operator:'IDENTIFICATION',syntacticFunction:'Identificational copula',subject:left.join(' '),content:right.join(' '),formula:'λy.λx.[NAME(x) = y]',note:'Selected naming reading; x denotes the name bearer, y the name value. Genitive modifies নাম; no event of becoming or happening is asserted.'});
  }else if(g&&left.length>=2&&['psychological','desire'].includes(kind)){
   const desire=kind==='desire';const content=[...left.slice(1,-1),...right].join(' ');
   set({finePOS:'VBD-LV',operator:desire?'HAPPEN–DESIRE':'HAPPEN–PSYCHOLOGICAL',syntacticFunction:'Occurrence light verb',subject:first,content:content||null,nominal:prev,formula:desire?'λp.λx.∃e∃s[HAPPEN(e,s) ∧ DESIRE(s) ∧ Experiencer(s,x) ∧ Content(s,p)]':`λx.∃e∃s[HAPPEN(e,s) ∧ STATE[${prev}](s) ∧ Experiencer(s,x)]`,note:desire?'Genitive Experiencer; preposed or postposed desired proposition is not asserted as actual.':'Genitive Experiencer with psychological nominal; occurrence reading.'});
  }else if(!right.length&&left.length>=2&&G.adjs.has(prev)&&!g){
   set({finePOS:'VBD-LV',operator:'BECOME',syntacticFunction:'Change-of-state light verb',subject:left.slice(0,-1).join(' '),content:prev,formula:`λx.∃e∃s[BECOME(e,s) ∧ PROPERTY[${prev}](s) ∧ Theme(e,x) ∧ Holder(s,x)]`,note:'Selected change-of-state reading.'});
  }else if(!right.length&&kind==='event'){
   set({operator:'HAPPEN',syntacticFunction:'Lexical occurrence verb',subject:prev,formula:`∃e[EVENT[${prev}](e) ∧ OCCUR(e)]`,note:'Event-denoting nominal; occurrence interpretation.'});
  }else if(!right.length&&['করা','লেখা','বলা','দেখা','পড়া','দেওয়া','নেওয়া','খাওয়া'].map(norm).includes(prev)&&left.length>=2){
   set({pos:'AUX',finePOS:'AUX-PASS',operator:'PASSIVE',syntacticFunction:'Passive auxiliary candidate',subject:left.slice(0,-1).join(' '),content:prev,formula:null,note:'Possible passive construction; agent suppression and lexical argument structure require resolution.'});
  }
  if(/\?|？/u.test(input)||ws.includes(norm('না'))){r.formula=null;r.note+=' Question/negation scope unresolved; no affirmative formula asserted.';}
  out.push(r);
 }return out;
}

function tag(input,lookup=global.BodhVerbLookup?.lookup){const rows=coarseTag(input,lookup), holo=new Map(resolveHolo(input,lookup).map(x=>[x.index,x]));return rows.map((r,i)=>{const h=holo.get(r.index);if(h){const selected={pos:h.pos,lemma:h.lemma,features:h.tam+"; "+h.syntacticFunction,evidence:h.note};return {...r,...h,candidates:[selected,...r.candidates.filter(c=>c.pos!==h.pos||c.lemma!==h.lemma)],lemmaCandidates:[h.lemma],fineCandidates:[h.finePOS],fineStatus:"Contextual function candidate",reason:h.note,status:"Context preference"};}const relevant=r.pos==='AMBIG'?r.candidates:r.candidates.filter(c=>c.pos===r.pos);const active=r.lemma?relevant.filter(c=>c.lemma===r.lemma):relevant;const tags=[...new Set((active.length?active:relevant).flatMap(c=>fineFor(c,rows,i,lookup)))];if(!tags.length)tags.push('X');return {...r,finePOS:tags.length===1?tags[0]:null,fineCandidates:tags,fineStatus:tags.length===1?'Single fine-tag candidate':'Multiple fine-tag candidates'};});}
global.BodhPOS=Object.freeze({tag,tokenize,names,naAnalysis,fineNames,resolveHolo});
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id), el=(name,value,cls)=>{const node=document.createElement(name);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node;};
function render(target,input,compact=false){target.replaceChildren();const rows=tag(input);if(!rows.length)return;const h=el('h3','Part-of-speech analysis / পদ বিশ্লেষণ');target.append(h);
 if(global.BodhVerbLookup?.state==='loading'||global.BodhVerbLookup?.lookup('করা').state==='loading')target.append(el('p','Verbal morphology is still loading. Run tagging again when ready.','muted'));
 const wrap=el('div',undefined,'phase2-table-wrap'),table=el('table',undefined,'phase2-table'),head=el('thead'),header=el('tr');for(const s of ['Token','Fine-grained POS','Broad POS','Morphological POS','Syntactic / semantic function','Base / lemma','Grammatical features'])header.append(el('th',s));head.append(header);table.append(head);const body=el('tbody');
 for(const r of rows){const tr=el('tr');const tags=[...new Set(r.candidates.map(c=>c.pos))];const selected=r.pos==='AMBIG'?'Ambiguous: '+tags.join(' / '):r.pos+' · '+(names[r.pos]||'');const relevant=r.pos==='AMBIG'?r.candidates:r.candidates.filter(c=>c.pos===r.pos);const bases=r.lemma||[...new Set(relevant.map(c=>c.lemma))].join(' / ');const alternatives=r.candidates.filter(c=>c.pos!==r.pos);const features=[...relevant.map(c=>c.pos+(c.features?': '+c.features:'')),r.reason&&'Selection: '+r.reason, r.pos!=='AMBIG'&&alternatives.length?'Other candidates: '+alternatives.map(c=>c.pos+' '+c.lemma).join(' / '):''].filter(Boolean).join(' | ');for(const val of [r.token,r.fineCandidates.map(t=>t+' · '+(fineNames[t]||'')).join(' / '),selected,r.morphPOS||r.finePOS||'—',r.operator||r.syntacticFunction||'—',bases||'—',features||'—'])tr.append(el('td',val));body.append(tr);}table.append(body);wrap.append(table);target.append(wrap);target.append(el('p','Fine-grained labels are Penn-inspired Bengali adaptations. VBN = perfective converb; VBG = simultaneous/imperfective non-finite; VBF = future; VBI = imperative; VINF = infinitive; VFIN = unresolved finite form. Broad POS remains available for other modules.','muted'));
 target.append(el('p','POS candidates: '+rows.filter(r=>r.pos!=='X').length+'/'+rows.length+' tokens · '+rows.filter(r=>r.status==='Ambiguous').length+' ambiguous · '+rows.filter(r=>r.pos==='X').length+' unknown.','muted'));
 if(!compact){const b=el('button','Download POS analysis (JSON)','phase2-export');b.type='button';b.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({schema:'bodhsutra.pos.v2',input,rows},null,2)],{type:'application/json'}));const a=el('a');a.href=u;a.download='BodhSutra-POS.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);};target.append(b);}
}
$('posSearch')?.addEventListener('submit',e=>{e.preventDefault();render($('posResults'),$('posQuery').value);});
// Integrated access in the other analyzers, without adding a second large result panel automatically.
for(const [formId,queryId] of [['search','query'],['nominalSearch','nominalQuery']]){const f=$(formId);if(!f)continue;const b=el('button','POS tagging / পদ বিশ্লেষণ','chip');b.type='button';b.style.marginTop='10px';b.onclick=()=>{const q=$(queryId).value.trim();if(!q)return;$('posQuery').value=q;render($('posResults'),q);$('pos').scrollIntoView({behavior:'smooth'});};f.append(b);}
})(typeof window!=='undefined'?window:globalThis);

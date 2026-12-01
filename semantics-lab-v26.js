/* Experimental symbolic semantic laboratory. Candidate interpretations, not gold annotations. */
(function(global){'use strict';
const G=global.BodhGrammar, V=global.BodhVerbLookup, S=global.BodhSentence, P=global.BodhPOS;if(!G||!V||!S||!P)return;
const N=G.norm, uniq=a=>[...new Set(a)], lex=xs=>new Set(xs.split('|').map(N));
const pron={আমি:'am',আমরা:'am',তুমি:'tm',তোমরা:'tm',তুই:'tu',তোরা:'tu',আপনি:'ap',আপনারা:'ap',সে:'ae',তিনি:'in',তারা:'er',তাঁরা:'eR'};
const pdesc={am:'First person',tm:'Second person familiar',tu:'Second person intimate',ap:'Second person honorific',ae:'Third person non-honorific',in:'Third person honorific',er:'Third person non-honorific plural',eR:'Third person honorific plural'};
const words=s=>N(s).split(/\s+/).map(w=>w.replace(/^[।!?.,;:…“”"'()]+|[।!?.,;:…“”"'()]+$/gu,'')).filter(Boolean);
const clauses=lex('যদি|তবে|যদিও|যখন|যেহেতু|কিন্তু|অথবা|এবং|যাতে|যেন|কারণ');
const interrog=lex('কি|কী|কে|কেন|কখন|কোথায়|কেমন|কত|কোন');
// Descriptive inventory: core particles, clitics, and related discourse expressions.
// Candidates are not categorical speaker-commitment judgments.
const inventoryRows=[
 ['তো','Core discourse particle','Topic / contrast / discourse expectation / emphasis','আমি তো যাব।'],
 ['যে','Core discourse particle','Discourse emphasis / mirativity; complementiser or relative marker','সে যে এসেছে!'],
 ['আর','Core discourse particle','Additivity / continuation / discontinuation; coordination','সে আর আসবে না।'],
 ['না','Core discourse / polarity particle','Negation / politeness / cautious modality / confirmation / response','তুমি না কাল এসো না।'],
 ['বা','Core discourse particle','Disjunction / rhetorical alternatives / focus','আমি বা কী বলব?'],
 ['কি','Question particle','Polar question / alternative question','তুমি কি যাবে?'],
 ['কী','Interrogative / expressive','Wh-expression / exclamative degree; not identical to কি','কী সুন্দর!'],
 ['নাকি','Core discourse particle','Reportative / question / disjunction','সে নাকি আসবে।'],
 ['বুঝি','Core discourse particle','Conjecture / inference; lexical verb homograph','সে বুঝি এসেছে।'],
 ['বটে','Core discourse particle','Acknowledgment / concession / emphasis','ভালো বটে, কিন্তু দাম বেশি।'],
 ['বটেই','Core discourse particle','Emphatic affirmation / concession','সে যাবে তো বটেই।'],
 ['বৈকি','Core discourse particle','Affirmation / emphatic agreement','যাব বৈকি।'],
 ['আবার','Core discourse particle','Repetition / counterexpectation / rhetorical emphasis','সে আবার কী বলল?'],
 ['যেন','Core discourse particle','Optative / appearance / comparison / subordination','সে যেন আসতে পারে।'],
 ['তা','Core discourse particle','Discourse transition / response; demonstrative homograph','তা, তুমি যাবে?'],
 ['গো','Address particle','Vocative / affection / appeal','শোনো গো।'],
 ['রে','Address particle','Vocative / familiarity / affect','কী হল রে?'],
 ['হে','Address particle','Vocative / address','হে বন্ধু, শোনো।'],
 ['গে','Colloquial particle','Dismissal / permission / exhortation candidate','যাক গে।'],
 ['দেখি','Discourse use of verb','Request / invitation / discourse management; lexical verb','বলো দেখি।'],
 ['দিকি','Colloquial particle','Request / exhortation','বলো দিকি।'],
 ['কিনা','Question / discourse construction','Embedded polar alternative / explanation candidate','সে যাবে কিনা জানি না।'],
 ['ই','Focus clitic','Focus / emphasis; possible exclusivity','আমিই যাব।'],
 ['ও','Focus clitic','Additive focus; independent conjunction / demonstrative','আমিও যাব।'],
 ['টা','Nominal marker / expressive candidate','Normally classifier; affective force only with contextual evidence','লোকটা এসেছে।'],
 ['হি','Literary particle','Emphasis (restricted register)','সে হি জানে।'],
 ['হয়তো','Epistemic adverb','Possibility','সে হয়তো আসবে।'],
 ['বোধহয়','Epistemic adverb','Conjecture / probability','সে বোধহয় আসবে।'],
 ['সম্ভবত','Epistemic adverb','Probability','সে সম্ভবত আসবে।'],
 ['নিশ্চয়','Epistemic adverb','Epistemic confidence / inference','সে নিশ্চয় আসবে।'],
 ['নিশ্চয়ই','Epistemic adverb','Emphatic epistemic confidence','সে নিশ্চয়ই আসবে।'],
 ['অবশ্য','Discourse adverb','Concession / qualification','অবশ্য সে আসতে পারে।'],
 ['অবশ্যই','Epistemic / modal adverb','Strong affirmation / necessity candidate','সে অবশ্যই আসবে।'],
 ['আসলে','Discourse adverb','Explanation / correction','আসলে আমি জানি না।'],
 ['সত্যিই','Discourse adverb','Emphatic confirmation','সে সত্যিই এসেছে।'],
 ['এমনকি','Focus expression','Scalar additive focus','এমনকি সেও এল।'],
 ['শুধু','Focus expression','Restriction','শুধু সে এল।'],
 ['কেবল','Focus expression','Restriction','কেবল সে এল।'],
 ['মাত্র','Focus expression','Restriction / minimisation; measure homograph','এক দিন মাত্র।'],
 ['পর্যন্ত','Focus / adposition','Scalar inclusion or spatial/temporal endpoint','সে পর্যন্ত এল।'],
 ['বরং','Discourse connective','Correction / preference','বরং তুমি যাও।'],
 ['কিন্তু','Discourse connective','Contrast / adversative; emphasis candidate','তুমি কিন্তু যাবে।'],
 ['তবে','Discourse connective','Contrast / qualification / condition','তবে তুমি যাও।'],
 ['তাহলে','Discourse connective','Consequence / conditional transition','তাহলে আমি যাব।'],
 ['তাই','Discourse connective','Consequence / anaphoric focus','তাই আমি গেলাম।'],
 ['অথচ','Discourse connective','Counterexpectation / contrast','অথচ সে এল না।'],
 ['তবু','Discourse connective','Concession','তবু সে এল।'],
 ['তবুও','Discourse connective','Concession','তবুও সে এল।'],
 ['যাইহোক','Discourse connective','Topic transition','যাইহোক, আমি যাব।'],
 ['মানে','Discourse repair / lexical homograph','Reformulation / hesitation; lexical verb or noun','মানে, আমি যাব না।'],
 ['আচ্ছা','Response / discourse marker','Acknowledgment / transition / question','আচ্ছা, তুমি যাবে?'],
 ['হ্যাঁ','Response marker','Affirmation / acknowledgment','হ্যাঁ, যাব।'],
 ['হুঁ','Response marker','Acknowledgment / hesitation','হুঁ, বুঝলাম।'],
 ['আরে','Interjection','Surprise / address / objection','আরে, তুমি!'],
 ['ওহ','Interjection','Realisation / affect','ওহ, তাই!'],
 ['আহা','Interjection','Affect / sympathy / admiration','আহা, কী সুন্দর!'],
 ['উফ','Interjection','Exasperation / pain','উফ, কী গরম!'],
 ['বাহ','Interjection','Admiration / evaluation','বাহ, দারুণ!'],
 ['ছিঃ','Interjection','Disapproval','ছিঃ, এমন কথা!'],
 ['হায়','Interjection','Lament','হায়, কী হল!'],
 ['ওরে','Interjection / address','Address / affect','ওরে, শোন!'],
 ['ওগো','Interjection / address','Address / affect','ওগো, শোনো।'],
 ['ইশ','Interjection','Regret / desire / surprise','ইশ, যদি পারতাম!']
];
const inv=new Map(inventoryRows.map(([m,category,kind,example])=>[N(m),{marker:N(m),category,kind,example}]));
const prMap=new Map([...inv].map(([m,r])=>[m,[r.kind,'Context-dependent candidate.']]));
const simpleModal=lex('হয়তো|বোধহয়|সম্ভবত|নাকি');
const exactKnown=w=>G.adjs.has(w)||G.pronouns.has(w)||G.nominalAnalyze(w).some(r=>r.known&&r.base===w&&r.case==='Unmarked')||!!V.lookup(w).lemma;
function knownHost(w){if(!w)return false;return exactKnown(w)||G.nominalAnalyze(w).some(r=>r.known)||!!V.lookup(w).forms?.length||G.number(w)!==null||!!G.numeralCL(w);}
function pragmatics(input){const a=[],ws=words(input),question=/[?？]/u.test(input),exclam=/!/u.test(input),na=P.naAnalysis(input),neg=na.some(x=>x.negates)||ws.some(w=>V.lookup(w).forms?.some(f=>f.polarity==='Negative'));const add=(m,i,extra={})=>{const r=inv.get(N(m));if(!r)return;a.push({surface:ws[i],marker:r.marker,position:i+1,category:r.category,kind:r.kind,host:'Unresolved',scope:'Unresolved',commitment:'Not determined from marker alone',note:'Context / prosody may change the interpretation.',...extra});};
 for(let i=0;i<ws.length;i++){const w=ws[i],prev=ws[i-1]||'',next=ws[i+1]||'',last=i===ws.length-1;
  if(inv.has(w)){
   let e={};
   if(w===N('না')){const r=na.find(x=>x.position===i+1);if(r)e={...r,note:(r.note||'Context and prosody may alter the reading.')+(r.alternatives.length?' Alternatives: '+r.alternatives.join(' / '):'')};}
   else if(w===N('তো'))e={host:prev||'Unresolved',scope:prev?'Left constituent / discourse proposition':'Discourse proposition',kind:'Topic / contrast / discourse expectation; emphasis',note:'Direct commitment is a contextual inference, not fixed by তো.'};
   else if(w===N('যে')){const v=prev&&V.lookup(prev).forms?.some(f=>[N('বলা'),N('জানা'),N('শোনা'),N('ভাবা'),N('দেখা')].includes(N(f.lemma)));e=v?{category:'Complementiser candidate',kind:'Reported / embedded clause introduction',host:prev,scope:'Following clause',note:'Do not classify every যে as a discourse particle.'}:i===0?{kind:'Relative / complementiser / discourse opening candidate',scope:'Following constituent'}:{kind:'Discourse emphasis / mirativity or complementiser candidate',host:prev,scope:'Left constituent / proposition'};}
   else if(w===N('আর'))e={kind:neg?'Discontinuative / no-longer candidate; coordination still possible':'Additive / continuation / coordination candidate',scope:neg?'Negated proposition / temporal continuation':'Following constituent / discourse',host:prev||'Unresolved',note:'Prior occurrence and speaker commitment are not automatically entailed.'};
   else if(w===N('কি'))e={kind:'Polar question / alternative candidate',host:prev||'Unresolved',scope:'Question',commitment:'Question does not assert the proposition'};
   else if(w===N('কী'))e={kind:exclam?'Exclamative / degree candidate':'Wh-expression / degree candidate',scope:'Following constituent / question'};
   else if(w===N('নাকি'))e={kind:question?'Reportative / alternative question candidate':'Reportative / disjunction candidate',scope:'Proposition / alternatives',commitment:'Direct commitment not established',note:'Information source or disjunctive use depends on context.'};
   else if(w===N('বুঝি')||w===N('দেখি')){if(last&&['আমি','আমরা'].map(N).includes(ws[0]))e={category:'Lexical verb / discourse candidate',kind:'Lexical verb reading possible; discourse reading unresolved',scope:'Unresolved'};else e={host:prev||'Unresolved',scope:w===N('বুঝি')?'Proposition':'Speech act',commitment:w===N('বুঝি')?'Conjectural reading possible':'Not determined'};}
   else if(w===N('ও'))e={kind:i===0?'Demonstrative / pronoun / address candidate':'Conjunction or additive candidate',category:'Independent form (ambiguous)',scope:'Unresolved'};
   else if(w===N('বা'))e={host:prev||'Unresolved',scope:'Alternatives / coordination',kind:question?'Rhetorical alternatives / disjunction candidate':'Disjunction / focus candidate'};
   else if(w===N('পর্যন্ত'))e={host:prev||'Unresolved',scope:'Left constituent',note:'Endpoint and scalar focus readings must be distinguished.'};
   else if(['গো','রে','হে','গে','দিকি'].map(N).includes(w))e={host:prev||next||'Unresolved',scope:'Address / speech act'};
   else if(simpleModal.has(w)||inv.get(w).category.startsWith('Epistemic'))e={scope:'Proposition',commitment:'Epistemically qualified / modal; degree context-dependent'};
   else if(inv.get(w).category.includes('Focus'))e={host:next||prev||'Unresolved',scope:'Local constituent / alternatives'};
   else if(inv.get(w).category.includes('Interjection')||inv.get(w).category.includes('Response'))e={scope:'Speech act / discourse'};
   else e={host:prev||next||'Unresolved',scope:'Discourse / proposition candidate'};
   add(w,i,e);continue;
  }
  // Attached emphasis: explicit boundary, or a verified lexical/morphological host.
  // Do not mechanically strip the last letter of বই, মাটি, করি, চাই, etc.
  const m=w.match(/^(.+?)[-–](ই|ও)$/u)||w.match(/^(.+?)(ই|ও)$/u);
  if(m){const base=N(m[1]),explicit=/[-–]/u.test(w),known=knownHost(base);const fullKnown=knownHost(w);if(explicit||(known&&!fullKnown)){add(m[2],i,{base,host:base,scope:'Host constituent / focus alternatives',kind:m[2]===N('ই')?'Emphasis / focus; exclusivity is conditional':'Additive focus; alternatives required',note:known?'Host recognised; exact focus scope and presupposition require context.':'Explicit clitic boundary; host not verified.'});}else if(known&&fullKnown){add(m[2],i,{base,host:base,scope:'Unresolved',kind:'Possible focus clitic or lexical/inflected form',note:'Both full form and host are recognised; do not force segmentation.',ambiguous:true});}}
 }
 // Preserve component analyses; annotate multi-marker configurations independently.
 const combos=[['তো','বটেই','Emphatic acknowledgment / concession'],['তো','বটে','Acknowledgment / concession'],['কি','না','Polar alternative / embedded question'],['না','কি','Alternative / confirmation candidate'],['ই','বা','Rhetorical focus / alternatives'],['ও','কি','Additive or scalar question'],['তো','না','Discourse expectation under negation / confirmation'],['আর','না','Discontinuation / prohibition candidate']];
 for(let i=0;i<ws.length-1;i++){const left=ws[i],right=ws[i+1];for(const [x,y,kind] of combos){const lp=a.find(p=>p.position===i+1&&p.marker===N(x));if((left===N(x)||lp)&&right===N(y)){a.push({surface:left+' '+right,marker:N(x+' '+y),position:i+1,category:'Multi-marker configuration',kind,host:lp?.host||ws[i-1]||'Unresolved',scope:'Combined discourse / question scope candidate',commitment:'Context-dependent',note:'Composition of markers; not a fixed lexical sense.'});}}}
 return a.sort((x,y)=>x.position-y.position);}
const nf=new Map(Object.entries({'হাসতে':'হাসা','যেতে':'যাওয়া','আসতে':'আসা','খেতে':'খাওয়া','পড়তে':'পড়া','লিখতে':'লেখা','করতে':'করা','বলতে':'বলা','দেখতে':'দেখা','ঘুমাতে':'ঘুমানো','বসতে':'বসা','উঠতে':'ওঠা','হাঁটতে':'হাঁটা','খেলতে':'খেলা','দৌড়াতে':'দৌড়ানো','দিতে':'দেওয়া','নিতে':'নেওয়া','আনতে':'আনা','শুনতে':'শোনা','শিখতে':'শেখা','কাঁদতে':'কাঁদা','গাইতে':'গাওয়া','হেসে':'হাসা','খেয়ে':'খাওয়া','পড়ে':'পড়া','লিখে':'লেখা','করে':'করা','দেখে':'দেখা','গিয়ে':'যাওয়া','এসে':'আসা','বলে':'বলা','ঘুমিয়ে':'ঘুমানো','বসে':'বসা','উঠে':'ওঠা','দিয়ে':'দেওয়া','নিয়ে':'নেওয়া','যাওয়ার':'যাওয়া','আসার':'আসা','হাসার':'হাসা','খাওয়ার':'খাওয়া','পড়ার':'পড়া','লেখার':'লেখা','করার':'করা','বলার':'বলা','দেখার':'দেখা'}).map(([a,b])=>[N(a),N(b)]));
const past=lex('Simple past|Present perfect|Past perfect');
function forms(surface,subject){let hits=V.lookup(surface).forms||[];if(!hits.length&&['হল','হলো'].map(N).includes(N(surface)))hits=[{lemma:N('হওয়া'),tam:'Simple past',person:'Third person non-honorific',polarity:'Non-negative'}];hits=hits.filter(h=>!h.tam.includes('imperative'));const pc=pron[subject];if(pc)hits=hits.filter(h=>h.person.includes(pdesc[pc])&&(pc!=='ae'||!h.person.includes('plural')));return hits;}
const place=lex('বাড়ি|স্কুল|কলকাতা|দিল্লি|ঢাকা|বাজার|অফিস|ঘরে|বাড়িতে|দেশে|শহরে|গ্রামে');
const modal=simpleModal;
const normalizedSubject=s=>N(s);
function eventProfile(input){const w=words(input), notes=[], out={input,subject:null,lemma:null,outerLemma:null,operator:'Unresolved',realisation:'Unresolved',polarity:null,tam:null,material:[],pragmatics:pragmatics(input),notes,controlled:false,headAlternatives:[],eventKey:null};
 if(out.pragmatics.some(p=>p.reading==='cautious'))out.realisation='Cautious modality; event occurrence not established';
 if(V.lookup('করা').state!=='ready'){notes.push('Morphology has not finished loading.');return out;}
 if(!w.length||w.length>100||/[!?।][\s]*\S/u.test(N(input).replace(/[!?।]+$/u,''))){notes.push('Use one sentence, at most 100 words.');return out;}
 if(/\?/u.test(input)||w.some(x=>interrog.has(x))||w.some(x=>clauses.has(x))){notes.push('Question, coordination or conditional scope is unresolved.');return out;}
 if(w.includes(N('যে'))){const i=w.indexOf(N('যে'));const left=w.slice(0,i), right=w.slice(i+1);const outer=forms(left.at(-1)||'',left[0]);const lm=uniq(outer.map(x=>N(x.lemma)));if(lm.length===1&&[N('বলা'),N('জানা')].includes(lm[0])&&right.length){const child=eventProfile(right.join(' '));out.operator=lm[0]===N('জানা')?'Factive knowledge candidate':'Reported content';out.outerLemma=lm[0];out.subject=child.subject;out.lemma=child.lemma;out.material=child.material;out.eventKey=child.eventKey;out.tam=child.tam;out.polarity=child.polarity;out.realisation=out.operator==='Reported content'?'Reported; not independently entailed':'Presupposed on factive reading';out.notes.push('Embedded subject reference and projection are context-dependent; no categorical entailment is returned.');return out;}notes.push('Complementiser/discourse-particle ambiguity is unresolved.');return out;}
 // Recognise independent particles, without treating them as truth-conditional operators by default.
 const hasModal=w.some(x=>modal.has(x))||out.pragmatics.some(x=>x.reading==='cautious');const medial=out.pragmatics.filter(x=>['polite','cautious'].includes(x.reading));let a=w.filter((x,i)=>!simpleModal.has(x)&&x!==N('তো')&&!medial.some(p=>p.position===i+1));if(out.pragmatics.some(x=>x.base&&!x.ambiguous))a=a.map(x=>out.pragmatics.find(p=>p.surface===x&&p.base&&!p.ambiguous)?.base||x);
 let neg=false;if(a.at(-1)===N('না')&&out.pragmatics.some(p=>p.position===w.length&&p.negates)){neg=true;a.pop();}if(out.pragmatics.some(p=>p.reading==='polite')){out.notes.push('Politeness marker in directive; speech-act scope does not establish event occurrence.');out.realisation='Directive; event occurrence not established';out.polarity=neg?'Negative directive candidate':null;return out;}if(a.length<2){notes.push('A finite predicate and explicit subject are required for event inference.');return out;}
 const subject=a[0], known=G.nominalAnalyze(subject).find(r=>r.known&&r.case==='Unmarked');if(!pron[subject]&&!known){const gen=G.nominalAnalyze(subject).find(r=>r.known&&r.case==='Genitive');const h0=forms(a.at(-1),'');if(gen&&a.at(-2)===N('ইচ্ছে')&&h0.some(f=>N(f.lemma)===N('হওয়া'))){const content=a.slice(1,-2),last=content.at(-1);out.subject=gen.base;out.outerLemma=N('হওয়া');out.lemma=nf.get(last)||null;out.material=content.slice(0,-1);out.operator='HAPPEN–DESIRE';out.realisation='Desire occurrence; embedded event not entailed';out.notes.push('Genitive Experiencer; desired content is intensional.');out.tam=uniq(h0.map(f=>f.tam)).length===1?h0[0].tam:null;out.polarity=neg?'Negative':null;if(out.lemma)out.eventKey=JSON.stringify([out.subject,out.lemma,out.material]);return out;}notes.push('Explicit unmarked subject could not be verified.');return out;}out.subject=normalizedSubject(subject);
 let h=null;for(let i=1;i<a.length;i++){const text=a.slice(i).join(' ');let hs=forms(text,subject);if(hs.length){h={start:i,text,hs};break;}}if(!h){notes.push('No recorded finite head.');return out;}
 let candidates=uniq(h.hs.map(x=>N(x.lemma)));out.headAlternatives=candidates;
 // A narrowly scoped motion reading; retain the source ambiguity in the output.
 if(candidates.length>1&&candidates.includes(N('যাওয়া'))&&a.slice(1,h.start).some(x=>place.has(x))){candidates=[N('যাওয়া')];notes.push('Motion reading selected from a place-denoting complement; other recorded head readings are retained.');}
 if(candidates.length!==1){notes.push('Multiple recorded verb lemmas; select an unambiguous form or context.');return out;}
 const root=candidates[0], hs=h.hs.filter(x=>N(x.lemma)===root), ts=uniq(hs.map(x=>x.tam)), ps=uniq(hs.map(x=>x.polarity));out.outerLemma=root;out.tam=ts.length===1?ts[0]:null;out.polarity=neg?'Negative':ps.length===1?ps[0]:null;out.lemma=root;let material=a.slice(1,h.start), op='Base event';
 if(ts.length!==1||ps.length!==1||neg&&ps[0]==='Negative'){notes.push('Tense or polarity is ambiguous.');return out;}
 const isNeg=out.polarity==='Negative', prev=material.at(-1), prev2=material.at(-2), n1=nf.get(prev), n2=nf.get(prev2);
 if(root===N('চাওয়া')&&n1&&prev.endsWith('তে')){op='Desire';out.lemma=n1;material.pop();}
 else if(root===N('পারা')&&n1&&prev.endsWith('তে')){op='Ability / successful realisation';out.lemma=n1;material.pop();}
 else if(root===N('করা')&&prev===N('চেষ্টা')&&n2&&(prev2.endsWith('তে')||prev2.endsWith('র'))){op='Attempt';out.lemma=n2;material.splice(-2);}
 else if(root===N('ফেলা')&&n1&&!prev.endsWith('তে')&&!prev.endsWith('র')){op='Completive candidate';out.lemma=n1;material.pop();}
 else if(V.baseLinks(root).length){op='Recorded causative candidate';notes.push('Recorded base link: '+uniq(V.baseLinks(root).map(x=>x.lemma)).join(' / ')+'. Causee and base-event identity are not inferred automatically.');}
 else if(material.some(x=>nf.has(x))){notes.push('Unresolved non-finite predicate or multi-event sequence.');return out;}
 // Do not project event identity through other lexical or causative predicates.
 out.material=material;out.operator=op;out.eventKey=JSON.stringify([out.subject,out.lemma,material]);
 if(material.some(x=>V.lookup(x).forms.some(f=>f.tam==='Simple past')&&!G.nominalAnalyze(x).some(n=>n.known))){notes.push('Possible additional finite predicate.');return out;}
 if(out.pragmatics.some(p=>!['তো','ই','ও'].includes(p.marker||p.surface)&&!(p.reading==='negative'&&p.position===w.length&&!p.alternatives.length))&&!hasModal){notes.push('Discourse scope is unresolved.');return out;}
 if(hasModal){out.realisation='Possible / reported, not established';return out;}
 if(op==='Desire'||op==='Attempt'){out.realisation='Embedded event not entailed';return out;}
 if(!past.has(out.tam)){out.realisation=out.tam.includes('future')?'Future, not past occurrence':'Non-completed or temporally unresolved';return out;}
 if(op==='Ability / successful realisation'){out.realisation=isNeg?'Failure candidate; contextual reading required':'Successful realisation candidate';notes.push('Ability readings are context-sensitive; no categorical event inference from this operator.');return out;}
 if(op==='Recorded causative candidate'){out.realisation='Causative reading candidate';return out;}
 if(op==='Completive candidate'){out.realisation=isNeg?'Negated completive; base-event scope unresolved':'Completion candidate';notes.push('Vector-verb interpretation requires lexical and contextual validation.');return out;}
 // A controlled literal-clause comparison, not general NLI: no quantifier or scope reasoning.
 if(material.some(x=>['সব','প্রত্যেক','কেউ','কোনো','কোনও','একটাও','কখনও','কখনো','শুধু','মাত্র'].map(N).includes(x))||out.pragmatics.some(p=>!(p.reading==='negative'&&p.position===w.length&&!p.alternatives.length))){notes.push('Quantifier, focus or discourse scope prevents categorical inference.');return out;}
 out.controlled=true;out.realisation=isNeg?'Negated event':'Asserted event';return out;
}
function inference(p,h){const a=eventProfile(p),b=eventProfile(h);let verdict='Unresolved',reason='A supported, comparable interpretation is required.';
 if(a.eventKey&&b.eventKey&&a.eventKey===b.eventKey&&b.operator==='Base event'&&!b.pragmatics.some(p=>p.reading!=='negative'||p.alternatives.length)){if(a.controlled&&b.controlled&&a.tam===b.tam){verdict=a.polarity===b.polarity?'Entailed (controlled reading)':'Contradicted (controlled reading)';reason='Same explicit subject, verb lemma, complement string and tense; assumes the same event/time and lexical reading.';}
 else if(['Desire','HAPPEN–DESIRE','Attempt','Reported content','Factive knowledge candidate','Ability / successful realisation','Completive candidate'].includes(a.operator)||a.realisation.includes('not established')||a.realisation.includes('Future')){verdict='Not established';reason=a.realisation+'. The hypothesis is not licensed as a categorical event assertion.';}}
 return {premise:a,hypothesis:b,verdict,reason};}
function scopedGraph(a){if(!a.lemma||a.operator==='Unresolved')return null;const nodes=[{id:'event',label:a.lemma,type:'event candidate'},{id:'subject',label:a.subject||'Unresolved subject',type:'participant'}],edges=[{from:'event',to:'subject',relation:'subject candidate'}];const embedded=['Desire','HAPPEN–DESIRE','Attempt','Ability / successful realisation','Completive candidate','Reported content','Factive knowledge candidate'].includes(a.operator);if(embedded||a.operator==='Recorded causative candidate'){nodes.push({id:'operator',label:a.operator,type:'operator candidate'});edges.push({from:'operator',to:'event',relation:embedded?'embedded content / event candidate':'derived predicate'});}if(a.pragmatics?.some(p=>p.reading==='cautious')){nodes.push({id:'modal',label:'CAUTIOUS SPEAKER MODALITY',type:'pragmatic scope candidate'});edges.push({from:'modal',to:embedded?'operator':'event',relation:'qualified speaker commitment'});}if(a.polarity==='Negative'){nodes.push({id:'neg',label:'NEGATION',type:'scope candidate'});edges.push({from:'neg',to:embedded?'operator':'event',relation:'scope candidate'});}if(a.material.length){nodes.push({id:'material',label:a.material.join(' '),type:'unresolved complement material'});edges.push({from:'event',to:'material',relation:'surface complement candidate'});}return {nodes,edges,realisation:a.realisation,note:'Scope and participant links are candidates; embedded event occurrence is not asserted by the graph.'};}
function parserProfile(input){try{const r=S.parse(input);const a=r.analyses.length===1?r.analyses[0]:null;const roles=a&&a.bindings.every(b=>b.phrase)?a.bindings.map(b=>b.role+':'+N(r.phrases.find(p=>p.id===b.phrase)?.text)).sort():null;return {status:r.status,frame:a?.frame.id||null,predicate:a?.frame.atoms.map(x=>x.predicate)||null,roles,reference:r.phrases.filter(p=>p.nominal).map(p=>[p.nominal.base,p.nominal.classifier||'',p.nominal.cardinality??null,p.nominal.case||'']).sort((x,y)=>JSON.stringify(x).localeCompare(JSON.stringify(y))),warnings:r.warnings,formula:a?.formula?.text||null};}catch(e){return {status:'partial',frame:null,predicate:null,roles:null,reference:null,warnings:[e.message],formula:null};}}
function comparison(x,y){const a=eventProfile(x),b=eventProfile(y),p=parserProfile(x),q=parserProfile(y);const dimensions=[['Lexical predicate',a.lemma,b.lemma],['Semantic operator',a.operator==='Unresolved'?null:a.operator,b.operator==='Unresolved'?null:b.operator],['Frame',p.frame,q.frame],['Role bindings',p.roles,q.roles],['Nominal features',p.reference?.length?p.reference:null,q.reference?.length?q.reference:null],['Tense / aspect',a.tam,b.tam],['Polarity',a.polarity,b.polarity],['Discourse markers',a.pragmatics.map(t=>t.marker||t.surface),b.pragmatics.map(t=>t.marker||t.surface)]];const changes=dimensions.map(([label,left,right])=>({label,left,right,changed:left===null||right===null?null:JSON.stringify(left)!==JSON.stringify(right)}));const comparable=changes.filter(c=>c.changed!==null);const core=changes.slice(0,4).every(c=>c.changed!==null);return {schema:'bodhsutra.transformation.v1',left:a,right:b,leftGraph:scopedGraph(a),rightGraph:scopedGraph(b),leftSyntax:p,rightSyntax:q,changes,distance:core&&!a.pragmatics.length&&!b.pragmatics.length?comparable.filter(c=>c.changed).length/comparable.length:null,coverage:comparable.length,total:changes.length,method:'Unweighted categorical mismatch over comparable features; not a validated semantic similarity measure. Missing values excluded; no score when core frame or role features are missing or discourse scope is unresolved.'};}
function generate({subject,complement,lemma,person,tam,polarity,causer,causee}){if(V.lookup('করা').state!=='ready')return {error:'Morphology is loading.',forms:[]};const base=N(lemma), rows=V.paradigm(base), selected=uniq(rows.filter(r=>r.person===person&&r.tam===tam&&r.polarity===polarity).map(r=>r.surface));const knownPerson=pron[N(subject)];if(knownPerson&&knownPerson!==person)return {error:'Subject and selected person do not match.',forms:[]};const join=(...parts)=>parts.map(N).filter(Boolean).join(' ')+'।';const result={schema:'bodhsutra.generation.v1',lemma:base,forms:selected.map(f=>join(subject,complement,f)),causativeCandidates:[],note:'Surface realisation candidates from recorded paradigms; complement choice and sentence acceptability are not guaranteed.'};if(causer&&causee){for(const c of V.causatives(base)){const forms=uniq(V.paradigm(c.lemma).filter(r=>r.person===person&&r.tam===tam&&r.polarity===polarity).map(r=>r.surface));const cp=pron[N(causer)];if(!cp||cp===person)result.causativeCandidates.push({lemma:c.lemma,sense:c.sense,forms:forms.map(f=>join(causer,causee,complement,f))});}}return result;}
global.BodhLab=Object.freeze({eventProfile,pragmatics,inference,comparison,generate,scopedGraph,particleInventory:()=>inventoryRows.map(([marker,category,kind,example])=>({marker,category,kind,example}))});
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id), el=(tag,t,cls)=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;if(cls)x.className=cls;return x;};const text=v=>v===null||v===undefined?'Unresolved':Array.isArray(v)?v.length?v.map(x=>typeof x==='object'?JSON.stringify(x):x).join(' · '):'None':String(v);
function table(headers,rows){const wrap=el('div',undefined,'phase2-table-wrap'),t=el('table',undefined,'phase2-table'),head=el('thead'),tr=el('tr');headers.forEach(h=>tr.append(el('th',h)));head.append(tr);t.append(head);const body=el('tbody');for(const row of rows){const r=el('tr');row.forEach(v=>r.append(el('td',text(v))));body.append(r);}t.append(body);wrap.append(t);return wrap;}
function profile(a){const c=el('article',undefined,'result');c.append(el('h3',a.input),table(['Feature','Analysis'],[['Subject',a.subject],['Event lemma',a.lemma],['Finite head lemma',a.outerLemma],['Operator',a.operator],['Tense / aspect',a.tam],['Polarity',a.polarity],['Event realisation',a.realisation],['Complement material',a.material],['Recorded lemma candidates',a.headAlternatives]]));for(const n of a.notes)c.append(el('p',n,'muted'));const g=scopedGraph(a);if(g){const d=el('details',undefined,'phase2-details');d.append(el('summary','Event and scope graph'),el('p',g.realisation,'muted'));for(const e of g.edges){const row=el('div',undefined,'cp-atom');row.append(el('span',g.nodes.find(n=>n.id===e.from).label,'p3node'),el('strong',e.relation+' →'),el('span',g.nodes.find(n=>n.id===e.to).label,'p3node'));d.append(row);}d.append(el('p',g.note,'muted'));c.append(d);}return c;}
function exportBtn(obj){const b=el('button','Download analysis (JSON)','phase2-export');b.type='button';b.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'})),a=el('a');a.href=u;a.download='BodhSutra-semantic-lab.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);};return b;}
function renderPrag(a,out){const p=a.pragmatics;out.append(el('h3','Discourse particles, focus and speaker commitment'));if(p.length)out.append(table(['Marker / token','Category','Host / scope candidate','Function candidate','Commitment','Interpretation boundary'],p.map(x=>[x.surface+(x.base?' = '+x.base+' + '+x.marker:''),x.category,x.host+' · '+x.scope,x.kind,x.commitment,x.note])));else out.append(el('p','No supported overt discourse marker detected. Absence does not establish direct speaker commitment. Plain final না is handled as polarity; a discourse reading can require prosody.','muted'));}
const catalog=$('particleCatalog');if(catalog){catalog.append(table(['Marker','Category','Potential function','Illustrative example'],inventoryRows));}
const form=$('labCompare');form?.addEventListener('submit',e=>{e.preventDefault();const out=$('labResults'),a=$('labA').value,b=$('labB').value,mode=$('labMode').value;out.replaceChildren();try{if(mode==='pragmatics'){const p=eventProfile(a);out.append(profile(p));renderPrag(p,out);out.append(exportBtn(p));return;}if(mode==='inference'){const r=inference(a,b);out.append(el('h3',r.verdict),el('p',r.reason),profile(r.premise),profile(r.hypothesis),exportBtn(r));return;}const r=comparison(a,b);out.append(el('h3','Grammatical–semantic transformation'),profile(r.left),profile(r.right),table(['Dimension','Sentence A','Sentence B','Difference'],r.changes.map(c=>[c.label,c.left,c.right,c.changed===null?'Unresolved':c.changed?'Changed':'Same'])));out.append(el('h3',r.distance===null?'Distance unavailable':'Feature mismatch: '+r.distance.toFixed(3)),el('p',r.coverage+' of '+r.total+' dimensions comparable. '+r.method,'muted'));if(r.leftSyntax.formula||r.rightSyntax.formula){out.append(el('h4','Existing sentence-frame representations'),el('p',r.leftSyntax.formula||'A: unresolved','formula'),el('p',r.rightSyntax.formula||'B: unresolved','formula'));}renderPrag(r.left,out);renderPrag(r.right,out);out.append(exportBtn(r));}catch(err){out.append(el('p','Analysis unavailable: '+err.message));}});
$('labMode')?.addEventListener('change',()=>{$('labBWrap').hidden=$('labMode').value==='pragmatics';$('labB').required=$('labMode').value!=='pragmatics';});
$('labGenerate')?.addEventListener('submit',e=>{e.preventDefault();const out=$('labGenResults');out.replaceChildren();try{const r=generate({subject:$('labSubject').value,complement:$('labComplement').value,lemma:$('labLemma').value,person:$('labPerson').value,tam:$('labTAM').value,polarity:$('labPolarity').value,causer:$('labCauser').value,causee:$('labCausee').value});if(r.error){out.append(el('p',r.error));return;}out.append(el('h3','Generated surface candidates'),el('p',r.note,'muted'));if(!r.forms.length)out.append(el('p','No exact recorded form for these features.'));for(const f of r.forms)out.append(el('p',f,'formula'));for(const c of r.causativeCandidates){out.append(el('h4','Recorded causative link · '+c.lemma),el('p',c.sense||''));for(const f of c.forms)out.append(el('p',f,'formula'));}out.append(exportBtn(r));}catch(err){out.append(el('p','Generation unavailable: '+err.message));}});
})(typeof window!=='undefined'?window:globalThis);

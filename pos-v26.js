/* Bengali POS candidate tagging with existing morphological and lexical resources. */
(function(global){'use strict';
const G=global.BodhGrammar;if(!G)return;
const norm=G.norm;
const lex=new Map();
function add(words,tag){for(const w of words.split('|')){const k=norm(w);if(!lex.has(k))lex.set(k,new Set());lex.get(k).add(tag);}}
add('রাম|শ্যাম|রাহুল|কলকাতা|বাংলাদেশ|ভারত|পশ্চিমবঙ্গ|ঢাকা|বাংলা','PROPN');
add('খুব|অত্যন্ত|আরও|সবচেয়ে|আজ|কাল|গতকাল|আগামীকাল|এখন|তখন|এখানে|সেখানে|কখনও|কখনো|আবার|প্রায়|শুধু|হঠাৎ|ধীরে|তাড়াতাড়ি|অবশ্যই|ইতিমধ্যে|একসঙ্গে|বেশি|কম','ADV');
add('এই|ওই|সেই|একই|প্রত্যেক|প্রতি|কোনো|কোনও|সব|সমস্ত|সকল','DET');
add('এবং|ও|আর|কিন্তু|অথবা|বা|তবে','CCONJ');
add('যদি|যদিও|যেহেতু|যাতে|যেন|কারণ|যে','SCONJ');
add('না|নি|তো|ই|ও|কি|হি|বটে|বটেই|বৈকি|যে|আর|বা|নাকি|বুঝি|আবার|যেন|তা|গো|রে|হে|গে|দিকি|কিনা','PART');
add('হয়তো|বোধহয়|সম্ভবত|নিশ্চয়|নিশ্চয়ই|অবশ্য|অবশ্যই|আসলে|সত্যিই|এমনকি|কেবল|মাত্র','ADV');
add('বরং|অথচ|তবু|তবুও|তাহলে|তাই|যাইহোক','CCONJ');
add('আচ্ছা|হুঁ|আরে|ছিঃ|হায়|ওরে|ওগো|ইশ','INTJ');
add('হ্যাঁ|আহা|ওহ|উফ|বাহ','INTJ');
add('কে|কি|কী|যে|যিনি|যারা|এটি|ওটি|সেটি|এটা|ওটা|সেটা|কেউ|কিছু','PRON');
add('কোথায়|কখন|কেন|কীভাবে|যেখানে|যখন','ADV');
add('খেয়ে|গিয়ে|এসে|উঠে|বসে|দেখে|লিখে|পড়ে|করে|ধুয়ে|কেটে|হেসে|কেঁদে|ঘুমিয়ে|বলে|নিয়ে|দিয়ে|রেখে|হয়ে|চলে|থেকে|শুয়ে|করতে|খেতে|যেতে|আসতে|বলতে|দেখতে|পড়তে|লিখতে|হাঁটতে','VERB');
const nonfinite=new Map(Object.entries({'খেয়ে':'খাওয়া','গিয়ে':'যাওয়া','এসে':'আসা','উঠে':'ওঠা','বসে':'বসা','দেখে':'দেখা','লিখে':'লেখা','পড়ে':'পড়া','করে':'করা','ধুয়ে':'ধোয়া','কেটে':'কাটা','হেসে':'হাসা','কেঁদে':'কাঁদা','ঘুমিয়ে':'ঘুমানো','বলে':'বলা','নিয়ে':'নেওয়া','দিয়ে':'দেওয়া','রেখে':'রাখা','হয়ে':'হওয়া','চলে':'চলা','থেকে':'থাকা','শুয়ে':'শোয়া','করতে':'করা','খেতে':'খাওয়া','যেতে':'যাওয়া','আসতে':'আসা','বলতে':'বলা','দেখতে':'দেখা','পড়তে':'পড়া','লিখতে':'লেখা','হাঁটতে':'হাঁটা'}).map(([a,b])=>[norm(a),norm(b)]));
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
 const prev=a>=0&&!boundary(ws[a])?ws[a]:'', next=b<ws.length&&!boundary(ws[b])?ws[b]:'';let end=i+1;while(end<ws.length&&!boundary(ws[end])&&!link(ws[end]))end++;const following=ws.slice(i+1,end).filter(w=>!punct(w));const laterNa=following.includes(norm('না'));const request=following.some(imperative);const postverbal=finite(prev)||imperative(prev);const terminal=!next||link(next);const tag=ws[i-1]===',';let r={index:i+1,position:ws.slice(0,i+1).filter(w=>!punct(w)).length,host:prev||'Unresolved',negates:false,alternatives:[],commitment:'Not determined from marker alone'};
 if(!prev){r={...r,reading:'response',kind:'Negative response / discourse initiation',scope:'Speech act',category:'Response particle'};}
 else if(['কি','কী'].map(norm).includes(prev)||next===norm('কি')){r={...r,reading:'alternative',kind:'Polar alternative / interrogative marker',scope:'Question / alternatives',category:'Discourse particle'};}
 else if(terminal&&tag){r={...r,reading:'tag',kind:'Confirmation / tag candidate',scope:'Speech act',category:'Discourse particle',alternatives:['Negation']};}
 else if(terminal){r={...r,reading:'negative',kind:'Negation (clause-final)',scope:'Predicate / clause polarity',category:'Negative particle',negates:true,alternatives:imperative(prev)?['Appeal / polite request (prosody-dependent)']:[],note:'Clause-final negative reading is preferred; imperative + না may also express an appeal depending on prosody.'};}
 else if(postverbal){r={...r,reading:'negative',kind:'Postverbal negation candidate',scope:'Preceding predicate / local clause',category:'Negative particle',negates:true,alternatives:['Discourse / tag reading in context']};}
 else if(second(prev)&&request){r={...r,reading:'polite',kind:'Politeness / interpersonal mitigation',scope:'Directive speech act',category:'Discourse particle',alternatives:['Discourse emphasis / appeal'],note:laterNa?'A later না has its own polarity scope; this medial particle does not negate the event.':'Politeness reading preferred in a second-person directive; prosody may alter it.'};}
 else {r={...r,reading:'cautious',kind:'Cautious speaker modality / apprehensive candidate',scope:'Following proposition',category:'Modal discourse particle',commitment:'Speaker commitment qualified; actuality not independently established',alternatives:['Discourse emphasis','Constituent negation (context-dependent)'],note:'Medial না may signal caution, apprehension or qualified commitment; the modal interpretation is not fixed without context.'};}
 out.push(r);
 }return out;
}
function tag(input,lookup=global.BodhVerbLookup?.lookup){const tokens=tokenize(input), na=new Map(naAnalysis(input,lookup).map(x=>[x.index,x]));return tokens.map((token,i)=>{
 const w=norm(token),prev=norm(tokens[i-1]||''),next=norm(tokens[i+1]||'');const cand=new Map();
 const put=(pos,lemma,features='',evidence='Lexical candidate')=>{const key=pos+'|'+lemma;if(!cand.has(key))cand.set(key,{pos,lemma,features,evidence});};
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
  for(const pos of lex.get(w)||[]){if(pos==='VERB'&&nonfinite.has(w))put(pos,nonfinite.get(w),'Non-finite candidate','Recorded construction form');else if(pos!=='VERB')put(pos,w,'','Function-word / lexical inventory');}
  const v=lookup?.(w);if(w===norm('এসো')&&!v?.forms?.length)put('VERB',norm('আসা'),'Present imperative; second person familiar','Supplementary standard form');if(v?.lemma)put('VERB',v.lemma,'Citation form','Verb inventory');
  if(v?.forms?.length){const groups=new Map();for(const f of v.forms){if(!groups.has(f.lemma))groups.set(f.lemma,new Set());groups.get(f.lemma).add(f.tam);}for(const [lemma,tams] of groups){const k='VERB|'+lemma;if(cand.has(k)){const c=cand.get(k);c.features=[c.features,...tams].filter(Boolean).join('; ');c.evidence='Verb inventory / morphology';}else put('VERB',lemma,[...tams].join('; '),'Recorded inflection');}}
  // Prefer a compatible reading only when there is explicit local evidence. Otherwise keep candidates equally unresolved.
 }
 const candidates=[...cand.values()];let preferred=null;
 if(candidates.length===1)preferred=candidates[0];
 else if(candidates.length){const tags=new Set(candidates.map(c=>c.pos));if(tags.size===1&&candidates.length===1)preferred=candidates[0];
  else if(['খুব','অত্যন্ত','আরও','সবচেয়ে'].map(norm).includes(prev)){const a=candidates.filter(c=>c.pos==='ADJ');if(a.length===1)preferred=a[0];}
  else if(G.numeralCL(prev)||G.number(prev)!==null){const a=candidates.filter(c=>c.pos==='NOUN'||c.pos==='PROPN');if(a.length===1)preferred=a[0];}
 }
 const nr=na.get(i+1);if(nr){const c=candidates.find(c=>c.pos==='PART');if(c){c.features=nr.kind+'; scope='+nr.scope;c.evidence='Position-sensitive particle rule';preferred=c;}}
 return {token,index:i+1,particleAnalysis:nr||undefined,pos:preferred?.pos||(candidates.length?'AMBIG':'X'),lemma:preferred?.lemma||'',candidates,status:preferred?(candidates.length===1?'Supported candidate':'Context preference'):(candidates.length?'Ambiguous':'Unknown')};
 });}
global.BodhPOS=Object.freeze({tag,tokenize,names,naAnalysis});
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id), el=(name,value,cls)=>{const node=document.createElement(name);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node;};
function render(target,input,compact=false){target.replaceChildren();const rows=tag(input);if(!rows.length)return;const h=el('h3','Part-of-speech analysis / পদ বিশ্লেষণ');target.append(h);
 if(global.BodhVerbLookup?.state==='loading'||global.BodhVerbLookup?.lookup('করা').state==='loading')target.append(el('p','Verbal morphology is still loading. Run tagging again when ready.','muted'));
 const wrap=el('div',undefined,'phase2-table-wrap'),table=el('table',undefined,'phase2-table'),head=el('thead'),header=el('tr');for(const s of ['Token','POS','Base / lemma','Grammatical features'])header.append(el('th',s));head.append(header);table.append(head);const body=el('tbody');
 for(const r of rows){const tr=el('tr');const tags=[...new Set(r.candidates.map(c=>c.pos))];const selected=r.pos==='AMBIG'?'Ambiguous: '+tags.join(' / '):r.pos+' · '+(names[r.pos]||'');const bases=[...new Set(r.candidates.map(c=>c.lemma))].join(' / ');const features=r.candidates.map(c=>c.pos+(c.features?': '+c.features:'')).join(' | ');for(const val of [r.token,selected,bases||'—',features||'—'])tr.append(el('td',val));body.append(tr);}table.append(body);wrap.append(table);target.append(wrap);
 target.append(el('p','POS candidates: '+rows.filter(r=>r.pos!=='X').length+'/'+rows.length+' tokens · '+rows.filter(r=>r.status==='Ambiguous').length+' ambiguous · '+rows.filter(r=>r.pos==='X').length+' unknown.','muted'));
 if(!compact){const b=el('button','Download POS analysis (JSON)','phase2-export');b.type='button';b.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({schema:'bodhsutra.pos.v1',input,rows},null,2)],{type:'application/json'}));const a=el('a');a.href=u;a.download='BodhSutra-POS.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);};target.append(b);}
}
$('posSearch')?.addEventListener('submit',e=>{e.preventDefault();render($('posResults'),$('posQuery').value);});
// Integrated access in the other analyzers, without adding a second large result panel automatically.
for(const [formId,queryId] of [['search','query'],['nominalSearch','nominalQuery']]){const f=$(formId);if(!f)continue;const b=el('button','POS tagging / পদ বিশ্লেষণ','chip');b.type='button';b.style.marginTop='10px';b.onclick=()=>{const q=$(queryId).value.trim();if(!q)return;$('posQuery').value=q;render($('posResults'),q);$('pos').scrollIntoView({behavior:'smooth'});};f.append(b);}
})(typeof window!=='undefined'?window:globalThis);

/* BodhSutra v34: evidence-ranked samasa taxonomy. User-supplied classification; candidates are not gold data. */
(function(g){'use strict';
const n=s=>String(s??'').normalize('NFC').replace(/[\u200c\u200d\ufeff]/g,'').replace(/[‐‑‒–—−]/g,'-').replace(/\s+/g,' ').trim();
const key=s=>n(s).replace(/[-\s]/g,'');
const tax={ 'দ্বন্দ্ব':['মিলনার্থক','বিরোধার্থক','বিপরীতার্থক','একশেষ','অলুক'], 'কর্মধারয়':['সাধারণ','মধ্যপদলোপী','উপমান','উপমিত','রূপক'], 'তৎপুরুষ':['কর্ম (দ্বিতীয়া)','করণ (তৃতীয়া)','নিমিত্ত (চতুর্থী)','অপাদান (পঞ্চমী)','সম্বন্ধ (ষষ্ঠী)','অধিকরণ (সপ্তমী)','নঞ্'], 'বহুব্রীহি':['সমানাধিকরণ','ব্যাধিকরণ','ব্যতিহার','নঞ্','সংখ্যাবাচক'], 'দ্বিগু':['সমাহার'], 'অব্যয়ীভাব':['সামীপ্য','অভাব','যোগ্যতা','পর্যন্ত','বীপ্সা','অনুসরণ'], 'নিত্য':['বিশেষ'], 'বাক্যাশ্রয়ী':['বাক্যাংশ']};
const normTax=Object.fromEntries(Object.entries(tax).map(([k,v])=>[n(k),v.map(n)]));
const data=new Map();
function add(words,parts,type,sub,exp,rel,head,rule,score=12,note='প্রদত্ত শ্রেণিবিন্যাসের দৃষ্টান্ত; বিশেষ পাঠ') {for(const w of words.split('|')){const k=key(w);const row={parts:parts.map(n),type:n(type),sub:n(sub),exp:n(exp),relation:rel,head:n(head||parts.at(-1)),method:'lexical/construction evidence',rule,score,note};if(!data.has(k))data.set(k,[]);data.get(k).push(row);}}
const D='দ্বন্দ্ব',K='কর্মধারয়',T='তৎপুরুষ',B='বহুব্রীহি',G='দ্বিগু',A='অব্যয়ীভাব';
const pair=(a,b,sub='মিলনার্থক')=>{add(a+b+'|'+b+a,[a,b],D,sub,a+' ও '+b,'Coordination','উভয় পদ','S34-D');};
for(const [a,b] of [['মা','বাবা'],['দাদু','দিদা'],['দাদা','দিদি'],['মামা','মামি'],['মামা','মামী'],['কাকা','কাকি'],['কাকা','কাকিমা'],['জেঠু','জেঠিমা'],['পিসি','পিসেমশাই'],['মাসি','মেসো'],['ঠাকুরদা','ঠাকুমা'],['ভাই','বোন'],['ছেলে','মেয়ে'],['স্বামী','স্ত্রী'],['পিতা','মাতা'],['চা','বিস্কুট'],['হাত','পা'],['কলম','খাতা'],['ভাত','ডাল'],['দুধ','ভাত'],['লাউ','কুমড়া'],['চোখ','মুখ'],['কাগজ','কলম'],['ফল','ফুল']])pair(a,b);
for(const [a,b] of [['আয়','ব্যয়'],['সুখ','দুঃখ'],['জন্ম','মৃত্যু'],['আলো','অন্ধকার'],['দিন','রাত'],['লাভ','ক্ষতি'],['ভালো','মন্দ'],['সত্য','মিথ্যা'],['গরম','ঠান্ডা'],['পাপ','পুণ্য']])pair(a,b,'বিপরীতার্থক');
for(const [a,b] of [['দা','কুমড়া'],['দা','কুমড়ো'],['শত্রু','মিত্র'],['সাপে','নেউলে']])pair(a,b,'বিরোধার্থক');
for(const [a,b] of [['হাতে','কলমে'],['দুধে','ভাতে'],['সুখে','দুঃখে'],['ঘরে','বাইরে']])pair(a,b,'অলুক');
add('আমরা',['আমি','অন্য ব্যক্তি(বর্গ)'],D,'একশেষ','আমি ও অন্যেরা (প্রসঙ্গভেদে তুমি/সে)','Pronoun number; traditional analysis','উভয় পদ','S34-D4',11,'প্রচলিত ব্যাকরণে একশেষ; আধুনিক বিশ্লেষণে বহুবচন সর্বনাম।');
add('তোমরা',['তুমি','অন্য ব্যক্তি(বর্গ)'],D,'একশেষ','তুমি ও অন্যেরা','Traditional pronoun analysis','উভয় পদ','S34-D4',11);
function entries(type,rows){for(const [w,a,b,s,e,r,h,score,note] of rows)add(w,[a,b],type,s,e,r,h,'S34-'+type,score??12,note);}
entries(K,[['কাঁচামিঠা','কাঁচা','মিঠা','সাধারণ','যা কাঁচা তাই মিঠা','Co-predication'],['স্মৃতিসৌধ','স্মৃতি','সৌধ','মধ্যপদলোপী','স্মৃতি রক্ষার্থে সৌধ','Elliptical modifier'],['তুষারশুভ্র','তুষার','শুভ্র','উপমান','তুষারের ন্যায় শুভ্র','Comparison'],['মুখচন্দ্র','মুখ','চন্দ্র','উপমিত','মুখ চন্দ্রের ন্যায়','Comparison','মুখ'],['মনমাঝি','মন','মাঝি','রূপক','মন রূপ মাঝি','Metaphor'],['মহর্ষি','মহা','ঋষি','সাধারণ','মহান যে ঋষি','Attribute'],['নীলকণ্ঠ','নীল','কণ্ঠ','সাধারণ','নীল যে কণ্ঠ','Attribute','কণ্ঠ',10],['নীলপদ্ম','নীল','পদ্ম','সাধারণ','নীল যে পদ্ম','Attribute']]);
entries(T,[['রথদেখা','রথ','দেখা','কর্ম (দ্বিতীয়া)','রথকে দেখা','Object'],['ঢেঁকিছাঁটা','ঢেঁকি','ছাঁটা','করণ (তৃতীয়া)','ঢেঁকি দ্বারা ছাঁটা','Instrument'],['গুরুদক্ষিণা','গুরু','দক্ষিণা','নিমিত্ত (চতুর্থী)','গুরুর নিমিত্ত দক্ষিণা','Purpose/recipient'],['গাছপাকা','গাছ','পাকা','অপাদান (পঞ্চমী)','গাছ থেকে পাকা','Source (proposed reading)','পাকা',10,'প্রদত্ত শ্রেণিবিন্যাসে অপাদান পাঠ; বাস্তব অর্থে গাছে পাকা পাঠটি বেশি স্বাভাবিক।'],['গাছপাকা','গাছ','পাকা','অধিকরণ (সপ্তমী)','গাছে পাকা','Location','পাকা',12],['অকালমৃত্যু','অকাল','মৃত্যু','অধিকরণ (সপ্তমী)','অকালে মৃত্যু','Time'],['মামাবাড়ি','মামা','বাড়ি','সম্বন্ধ (ষষ্ঠী)','মামার বাড়ি','Kinship/association'],['রাজপুত্র','রাজা','পুত্র','সম্বন্ধ (ষষ্ঠী)','রাজার পুত্র','Kinship'],['অজানা','অ','জানা','নঞ্','নয় জানা','Negation'],['দেবালয়','দেব','আলয়','সম্বন্ধ (ষষ্ঠী)','দেবের আলয়','Association'],['বিদ্যালয়','বিদ্যা','আলয়','সম্বন্ধ (ষষ্ঠী)','বিদ্যার আলয়','Association'],['বনবাস','বন','বাস','অধিকরণ (সপ্তমী)','বনে বাস','Location'],['পদচ্যুত','পদ','চ্যুত','অপাদান (পঞ্চমী)','পদ থেকে চ্যুত','Source'],['শোকাহত','শোক','আহত','করণ (তৃতীয়া)','শোক দ্বারা আহত','Cause']]);
entries(B,[['পীতাম্বর','পীত','অম্বর','সমানাধিকরণ','পীত অম্বর যার','External possessor','বহিঃস্থ সত্তা'],['আশীবিষ','আশী','বিষ','ব্যাধিকরণ','আশীতে বিষ যার','External possessor','বহিঃস্থ সত্তা'],['হাতাহাতি','হাত','হাত','ব্যতিহার','হাতে হাতে যে লড়াই','Reciprocal event','পারস্পরিক ক্রিয়া'],['বেতার','বে','তার','নঞ্','নেই তার যার','External possessor','বহিঃস্থ সত্তা'],['সেতার','সে (তিন)','তার','সংখ্যাবাচক','তিন তার যার','External possessor','বহিঃস্থ সত্তা',12,'ঐতিহাসিক ঋণশব্দ; বাংলা সমাসের প্রচলিত অর্থভিত্তিক পাঠ, উৎপাদনশীল নিয়ম নয়।'],['দশানন','দশ','আনন','সংখ্যাবাচক','দশ আনন যার','External possessor','বহিঃস্থ সত্তা'],['নীলকণ্ঠ','নীল','কণ্ঠ','সমানাধিকরণ','নীল কণ্ঠ যার','External possessor','বহিঃস্থ সত্তা',10],['চক্রপাণি','চক্র','পাণি','ব্যাধিকরণ','চক্র পাণিতে যার','External possessor','বহিঃস্থ সত্তা']]);
entries(G,[['ত্রিফলা','ত্রি','ফল','সমাহার','তিন ফলের সমাহার','Collection','সমাহার'],['শতাব্দী','শত','অব্দ','সমাহার','শত অব্দের সমাহার','Collection','সমাহার'],['পঞ্চবটী','পঞ্চ','বট','সমাহার','পাঁচ বটের সমাহার','Collection','সমাহার']]);
entries(A,[['উপনদী','উপ','নদী','সামীপ্য','নদীর সমীপে','Proximity','উপ',12,'প্রদত্ত প্রচলিত শ্রেণি; উপসর্গজাত বিশ্লেষণও সম্ভব।'],['দুর্ভিক্ষ','দুর্','ভিক্ষা','অভাব','ভিক্ষার অভাব','Lack','দুর্'],['অনুকূল','অনু','কূল','যোগ্যতা','কূলের যোগ্য','Suitability','অনু',12,'প্রদত্ত প্রচলিত ব্যাসবাক্য; ঐতিহাসিক/আধুনিক ব্যাখ্যা পৃথক হতে পারে।'],['আমরণ','আ','মরণ','পর্যন্ত','মরণ পর্যন্ত','Limit','আ'],['আজীবন','আ','জীবন','পর্যন্ত','জীবন পর্যন্ত','Limit','আ'],['প্রতিদিন','প্রতি','দিন','বীপ্সা','দিন দিন / প্রত্যেক দিন','Distribution','প্রতি'],['যথাশক্তি','যথা','শক্তি','অনুসরণ','শক্তি অনুযায়ী','Conformity','যথা']]);
entries('নিত্য',[['গ্রামান্তর','গ্রাম','অন্তর','বিশেষ','অন্য গ্রাম','Lexicalized paraphrase'],['দর্শনমাত্র','দর্শন','মাত্র','বিশেষ','কেবল দর্শন','Lexicalized paraphrase']]);
entries('বাক্যাশ্রয়ী',[['সবুজ বাঁচাও কমিটি','সবুজ বাঁচাও','কমিটি','বাক্যাংশ','সবুজ বাঁচানোর উদ্দেশ্যে গঠিত কমিটি','Phrase-based compound']]);
const kin=new Set('মা বাবা পিতা মাতা দাদু দিদা দাদা দিদি মামা মামি মামী কাকা কাকি কাকিমা জেঠু জেঠা জেঠিমা পিসি পিসেমশাই মাসি মেসো ঠাকুরদা ঠাকুমা ভাই বোন ছেলে মেয়ে স্বামী স্ত্রী নাতি নাতনি নাতনী চাচা চাচি খালা খালু ফুফু ফুফা আব্বা আম্মা'.split(' ').map(n));
const kinHeads=new Set('বাড়ি ঘর পুত্র কন্যা সন্তান ছেলে মেয়ে ভাই বোন'.split(' ').map(n));
const comparison=new Set('তুষার চন্দ্র চাঁদ সিংহ বজ্র মেঘ কুসুম ফুল'.split(' ').map(n));
const qualities=new Set('শুভ্র সাদা কঠিন কোমল কালো উজ্জ্বল নীল শীতল'.split(' ').map(n));
const body=new Set('কণ্ঠ মুখ আনন বাহু হাত পা চক্ষু নয়ন মস্তক শির অম্বর বস্ত্র তার'.split(' ').map(n));
const times=new Set('দিন রাত মাস বছর ক্ষণ সপ্তাহ বেলা যুগ মুহূর্ত'.split(' ').map(n));
const heads=new Set('বোধ আলয় মন্দির নাম মূল্য অধিকার ভাষা রাজ্য বাড়ি ঘর পুত্র কন্যা সন্তান'.split(' ').map(n));
const groupKey=new Map();for(const [id,words] of [['food','চা বিস্কুট ভাত ডাল দুধ রুটি তরকারি মাছ মাংস ফল'],['tools','কলম খাতা কাগজ পেন্সিল দোয়াত'],['body','হাত পা চোখ মুখ কান নাক গলা'],['nature','নদী সাগর পাহাড় বন মাঠ বিল খাল'],['kin',[...kin].join(' ')]])for(const w of words.split(' '))groupKey.set(n(w),id);
function gen(w){return /[ািীুূেৈোৌ]$/u.test(w)?w+'র':/[ইউ]$/u.test(w)?w+'য়ের':w+'ের';}
function analyze(input,context='',env={}){const w=n(input),k=key(w),c=n(context),out=[];if(!w||w.length>150||!/^[\u0980-\u09ff\s-]+$/u.test(w))return [];
 const emit=(r)=>out.push({...r,word:w});
 const exact=data.get(k);if(exact){for(const r of exact){const v={...r,parts:[...r.parts]};if(v.type===n(D)&&v.parts.length===2&&key(v.parts[1]+v.parts[0])===k&&key(v.parts[0]+v.parts[1])!==k){v.parts.reverse();v.exp=v.parts.join(' ও ');}if(k===key('নীলকণ্ঠ')){if(/পাখি|শিব|দেবতা/.test(c)&&v.type===n(B))v.score+=3;if(/গলা|কণ্ঠস্বর|দাগ/.test(c)&&v.type===n(K))v.score+=3;}emit(v);}return out.sort((a,b)=>b.score-a.score);}
 const lookup=env.lookup||(()=>[]), has=(x,p)=>lookup(x).some(z=>z.pos===p), sem=(x,s)=>lookup(x).some(z=>z.sem===s), known=x=>kin.has(x)||groupKey.has(x)||lookup(x).length||env.known?.(x);
 const pairs=new Map();const put=(a,b,method)=>{a=n(a);b=n(b);if(a&&b&&known(a)&&known(b))pairs.set(a+'|'+b,{a,b,method});};
 const sep=w.split(/[- ]+/);if(sep.length>2&&sep.every(x=>known(x))&&sep.every(x=>groupKey.get(x)&&groupKey.get(x)===groupKey.get(sep[0]))){emit({parts:sep,type:n(D),sub:'মিলনার্থক',exp:sep.slice(0,-1).join(', ')+' ও '+sep.at(-1),relation:'Coordination',head:'সব পদ',method:'explicit multi-part',rule:'S34-Dmulti',score:10});return out;}
 if(sep.length===2)put(...sep,'explicit separator');if(sep.length===1){for(let i=1;i<w.length;i++){if(/\p{M}/u.test(w[i])||w[i-1]==='্')continue;put(w.slice(0,i),w.slice(i),'direct split');}for(const z of env.splits?.(w)||[])put(z.a,z.b,z.method);}
 for(const {a,b,method} of pairs.values()){
 const push=(type,sub,exp,relation,score,head=b)=>emit({parts:[a,b],type:n(type),sub:n(sub),exp:n(exp),relation,head,method,score,rule:'S34-P',note:'উৎপাদনশীল নিয়মের সম্ভাব্য পাঠ'});
 if(a!==b&&kin.has(a)&&kin.has(b)&&!kinHeads.has(b))push(D,'মিলনার্থক',a+' ও '+b,'Kinship coordination',10,'উভয় পদ');
 else if(a!==b&&groupKey.has(a)&&groupKey.get(a)===groupKey.get(b)&&(!kin.has(a)||!kinHeads.has(b)||sep.length===2))push(D,'মিলনার্থক',a+' ও '+b,'Shared semantic domain; coordination candidate',sep.length===2?10:8,'উভয় পদ');
 if(comparison.has(a)&&qualities.has(b))push(K,'উপমান',gen(a)+' ন্যায় '+b,'Shared quality',9);
 if(has(a,'ADJ')&&has(b,'N')){push(K,'সাধারণ',a+' যে '+b,'Attribute',8);if(body.has(b))push(B,'সমানাধিকরণ',a+' '+b+' যার','External possessor',/পাখি|দেবতা|ব্যক্তি/.test(c)?10:7,'বহিঃস্থ সত্তা');}
 const num=env.nums?.get(a);if(num&&body.has(b))push(B,'সংখ্যাবাচক',num+' '+b+' যার','External possessor',9,'বহিঃস্থ সত্তা');
 else if(num&&['ফল','বট','ভুবন','লোক','অব্দ','বছর','যুগ','মাস','বেদ','নদী'].map(n).includes(b))push(G,'সমাহার',num+' '+gen(b)+' সমাহার','Collection candidate',9,'সমাহার');
 if(a===n('যথা'))push(A,'অনুসরণ',b+' অনুযায়ী','Conformity',9,a);if(a===n('প্রতি')&&times.has(b))push(A,'বীপ্সা','প্রত্যেক '+b,'Distribution',9,a);
 if((a==='অ'||a==='অন')&&(has(b,'ADJ')||has(b,'V')))push(T,'নঞ্','নয় '+b,'Negation candidate',7);
 if((has(a,'N')||kin.has(a))&&heads.has(b)&&!(kin.has(a)&&kin.has(b)&&sep.length===2))push(T,'সম্বন্ধ (ষষ্ঠী)',gen(a)+' '+b,'Genitive association candidate',8);
 if(has(a,'N')&&['পান','ভোজন','আহার','দর্শন','দেখা','শ্রবণ','রক্ষা','পালন'].map(n).includes(b))push(T,'কর্ম (দ্বিতীয়া)',a+' '+b,'Object of action',8);
 if(has(a,'N')&&['আহত','হত','দগ্ধ','গঠিত','নির্মিত','ছাঁটা'].map(n).includes(b))push(T,'করণ (তৃতীয়া)',a+' দ্বারা '+b,'Cause/instrument',8);
 if(has(a,'N')&&['চ্যুত','মুক্ত','ত্যক্ত','হীন'].map(n).includes(b))push(T,'অপাদান (পঞ্চমী)',a+' থেকে '+b,'Separation',8);
 if((sem(a,'place')||sem(a,'time'))&&['বাস','গমন','যাত্রা','অবস্থান','মৃত্যু'].map(n).includes(b))push(T,'অধিকরণ (সপ্তমী)',a+'ে '+b,'Location/time',8);
 }
 return out.sort((a,b)=>b.score-a.score);}
const api={analyze,taxonomy:normTax,normalize:n,kin:[...kin],knownExample:w=>data.has(key(w))};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.BodhSamasV34=api;
})(typeof globalThis!=='undefined'?globalThis:this);

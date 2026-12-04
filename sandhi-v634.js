/* v63.4: reversible, lexical-class constrained sandhi extensions. */
(function(g){'use strict';const A=g.BodhOpenGrammar;if(!A)return;const N=s=>String(s??'').normalize('NFC').replace(/[\u200c\u200d\ufeff]/g,'').trim(),old=A.sandhi,join=A.joinSandhi;
const set=s=>new Set(s.split(' ').map(N));
const nasal=set('কট খ্যা গীত গ্রহণ গ্রহ ঘাত যোগ হার বাদ লাপ শয় সার যম রক্ষণ বরণ গঠন কলন গণনা খণ্ড জ্ঞা হতি লাগ্ন লিপি যোজন শোধন শোধ বর্ধন বেদনা স্থাপন স্থিতি স্থান স্থা যোজক যোজিত যুক্ত হৃত ক্ষেপ ক্ষিপ্ত স্কার স্কৃত');
nasal.delete(N('স্কার'));nasal.delete(N('স্কৃত'));
const right=set('যোগ রথ রম হর ভাব বন লাভ গতি ধার্য ময় মোহন বর জাত বৃদ্ধি নিধি ধি দেশ জন্ম গত গামী মুখ লোক বাস দোষ বল কলঙ্ক কর চিন্তা চয় তেজ কণ্টক ফল ধন বন্ধু জন রূপ রক্ষা কার্য গমন গ্রহণ জ্ঞান আঘাত আগত আগমন অন্তর ঈশ ইন্দ্র ইষ্ট ঈক্ষা উক্ত উদয়');
const sStem=set('মনঃ তপঃ যশঃ অধঃ শিরঃ তেজঃ সরঃ সদ্যঃ বয়ঃ পয়ঃ বক্ষঃ ছন্দঃ রজঃ');
const rStem=set('পুনঃ অন্তঃ প্রাতঃ');const iuStem=set('নিঃ দুঃ বহিঃ আবিঃ চতুঃ');
const voiced=/^[গঘঙজঝঞডঢণদধনবভমযয়রলহ]/u, vowel=/^[অ-ঔ]/u;
const rules=[];function rule(id,type,desc,lefts,rights,fn){rules.push({id,type,desc,lefts,rights,fn});}
const V='স্বরসন্ধি',C='ব্যঞ্জনসন্ধি (অনুস্বার)',H='বিসর্গসন্ধি';
rule('V634-N01',C,'ম্ + ব্যঞ্জন → ং + ব্যঞ্জন',set('সম্'),nasal,(a,b)=>/^[কখগঘযয়রলবশষসহজ]/u.test(b)?a.slice(0,-2)+'ং'+b:null);
rule('V634-H01',H,'স্-জাত অঃ + ঘোষ ব্যঞ্জন → ও',sStem,right,(a,b)=>voiced.test(b)?a.slice(0,-1)+'ো'+b:null);
rule('V634-H02',H,'র্-জাত অঃ + ঘোষ ব্যঞ্জন → র্',rStem,right,(a,b)=>voiced.test(b)&&!b.startsWith('র')?a.slice(0,-1)+'র্'+b:null);
const vm={অ:'',আ:'া',ই:'ি',ঈ:'ী',উ:'ু',ঊ:'ূ',ঋ:'ৃ',এ:'ে',ঐ:'ৈ',ও:'ো',ঔ:'ৌ'};
rule('V634-H03',H,'ইঃ/উঃ + ঘোষ ব্যঞ্জন বা স্বর → র্/র',iuStem,right,(a,b)=>voiced.test(b)&&!b.startsWith('র')?a.slice(0,-1)+'র্'+b:vowel.test(b)?a.slice(0,-1)+'র'+vm[b[0]]+b.slice(1):null);
rule('V634-H04',H,'নিঃ/দুঃ + ক/খ/প/ফ → ষ্; চ/ছ → শ্; ত/থ → স্',set('নিঃ দুঃ'),right,(a,b)=>{const z=/^[কখপফ]/.test(b)?'ষ্':/^[চছ]/.test(b)?'শ্':/^[তথ]/.test(b)?'স্':null;return z?a.slice(0,-1)+z+b:null;});
rule('V634-V01',V,'ই/ঈ + ই/ঈ → ঈ',set('গিরি পরি অভি অতি অধি প্রতি মুনি কবি হরি'),set('ঈশ ঈক্ষা ইন্দ্র ইষ্ট ঈশ্বর'),(a,b)=>/[িী]$/u.test(a)&&/^[ইঈ]/u.test(b)?a.slice(0,-1)+'ী'+b.slice(1):null);
// v63.5: orthographic visarga retention in established formations. A valid split need not change spelling.
const retained={'নিঃ':'শ্বাস শব্দ শঙ্ক শর্ত শেষ সংশয় সংকোচ সঙ্গ সন্তান সন্দেহ স্ব স্পৃহ ফল','দুঃ':'সহ সাধ্য সাহস সময় স্বপ্ন স্থ শাসন খ','প্রাতঃ':'কাল স্নান স্মরণ','অন্তঃ':'স্থ পুর','বহিঃ':'স্থ প্রকাশ','চতুঃ':'সীমা সূত্র'};
for(const [a,bs] of Object.entries(retained))rule('V635-H05',H,'বিসর্গ বজায় থাকে (reviewed lexical environment)',set(a),set(bs),(a,b)=>a+b);
const exact=[['নিঃ','শ্বাস','নিশ্বাস','বিসর্গসন্ধি','প্রচলিত বিকল্প রূপ: নিশ্বাস'],['সম্','কার','সংস্কার','ব্যঞ্জনসন্ধি','বিশেষ রূপ: স্-আগম'],['সম্','কৃত','সংস্কৃত','ব্যঞ্জনসন্ধি','বিশেষ রূপ: স্-আগম']];
function record(a,b,w,r){return {word:N(w),parts:[a,b],split:a+' + '+b,type:r.type,rule:r.id+' · '+r.desc,change:r.desc,method:'Reviewed constituent classes + reversible boundary rule; candidate, not corpus attestation',roundTrip:true,score:19,evidence:[3,3]};}
const byWord=new Map(),byPair=new Map();function push(r){const w=r.word,p=r.parts.join('|');if(!byWord.has(w))byWord.set(w,[]);if(!byPair.has(p))byPair.set(p,[]);byWord.get(w).push(r);byPair.get(p).push(r);}
for(const r of rules)for(const a of r.lefts)for(const b of r.rights){const w=r.fn(a,b);if(w&&(r.id==='V635-H05'||N(w)!==N(a+b)))push(record(a,b,w,r));}
for(const [a,b,w,type,desc] of exact)push(record(N(a),N(b),w,{type,id:'V634-X',desc}));
function merge(a,b){const map=new Map();for(const r of [...a,...b]){const k=r.parts?.map(N).join('|')+'|'+N(r.word);if(!map.has(k))map.set(k,r);}return [...map.values()];}
A.sandhi=w=>merge(old(w)||[],byWord.get(N(w))||[]);A.joinSandhi=(a,b)=>merge(join(a,b)||[],byPair.get([N(a),N(b)].join('|'))||[]);
g.BodhSandhiV634={rules:rules.map(({id,type,desc})=>({id,type,desc})),generated:byWord.size,analyses:w=>byWord.get(N(w))||[],suggest:w=>N(w)===N('গিরিশ')?'If you intended the standard sandhi form গিরীশ, use গিরি + ঈশ → গিরীশ. গিরিশ may be a name/spelling variant; exact reconstruction does not match.':null};
})(globalThis);

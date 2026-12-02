'use strict';
const assert=require('node:assert/strict');const A=require('./grammar-v34.js'),S=require('./samas-v34.js'),P=require('./syntax-v34.js'),V=require('./voice-v34.js'),I=require('./sentence-inventory-v34.js');const data=require('./sentences-v34.json');let count=0;function check(name,fn){assert.ok(fn(),name);count++;console.log('PASS '+name);}
const examples=[
 ['দাদু-দিদা','দ্বন্দ্ব','মিলনার্থক'],['দাদুদিদা','দ্বন্দ্ব','মিলনার্থক'],['দাদু দিদা','দ্বন্দ্ব','মিলনার্থক'],['মামা-মামি','দ্বন্দ্ব','মিলনার্থক'],['মামামামি','দ্বন্দ্ব','মিলনার্থক'],['মামা মামী','দ্বন্দ্ব','মিলনার্থক'],['বাবা মা','দ্বন্দ্ব','মিলনার্থক'],['খালা-খালু','দ্বন্দ্ব','মিলনার্থক'],['চা-বিস্কুট','দ্বন্দ্ব','মিলনার্থক'],['দা-কুমড়া','দ্বন্দ্ব','বিরোধার্থক'],['আয়-ব্যয়','দ্বন্দ্ব','বিপরীতার্থক'],['আমরা','দ্বন্দ্ব','একশেষ'],['হাতে-কলমে','দ্বন্দ্ব','অলুক'],['কাঁচামিঠা','কর্মধারয়','সাধারণ'],['স্মৃতিসৌধ','কর্মধারয়','মধ্যপদলোপী'],['তুষারশুভ্র','কর্মধারয়','উপমান'],['মুখচন্দ্র','কর্মধারয়','উপমিত'],['মনমাঝি','কর্মধারয়','রূপক'],['রথদেখা','তৎপুরুষ','কর্ম'],['ঢেঁকিছাঁটা','তৎপুরুষ','করণ'],['গুরুদক্ষিণা','তৎপুরুষ','নিমিত্ত'],['গাছপাকা','তৎপুরুষ','অধিকরণ'],['মামাবাড়ি','তৎপুরুষ','সম্বন্ধ'],['অকালমৃত্যু','তৎপুরুষ','অধিকরণ'],['অজানা','তৎপুরুষ','নঞ্'],['পীতাম্বর','বহুব্রীহি','সমানাধিকরণ'],['আশীবিষ','বহুব্রীহি','ব্যাধিকরণ'],['হাতাহাতি','বহুব্রীহি','ব্যতিহার'],['বেতার','বহুব্রীহি','নঞ্'],['সেতার','বহুব্রীহি','সংখ্যাবাচক'],['ত্রিফলা','দ্বিগু','সমাহার'],['শতাব্দী','দ্বিগু','সমাহার'],['পঞ্চবটী','দ্বিগু','সমাহার'],['উপনদী','অব্যয়ীভাব','সামীপ্য'],['দুর্ভিক্ষ','অব্যয়ীভাব','অভাব'],['অনুকূল','অব্যয়ীভাব','যোগ্যতা'],['আমরণ','অব্যয়ীভাব','পর্যন্ত'],['প্রতিদিন','অব্যয়ীভাব','বীপ্সা'],['গ্রামান্তর','নিত্য','বিশেষ'],['দর্শনমাত্র','নিত্য','বিশেষ'],['সবুজ বাঁচাও কমিটি','বাক্যাশ্রয়ী','বাক্যাংশ']];
for(const [w,t,s] of examples)check(w,()=>{const r=A.samas(w)[0];return r&&r.type.normalize('NFC')===t.normalize('NFC')&&r.sub.normalize('NFC').startsWith(s.normalize('NFC'));});
check('গাছপাকা alternative retained',()=>A.samas('গাছপাকা').some(x=>x.sub.startsWith('অপাদান')));
check('নীলকণ্ঠ contextual external possessor',()=>A.samas('নীলকণ্ঠ','নীলকণ্ঠ পাখি উড়ে গেল।')[0].type==='বহুব্রীহি');
check('unknown no forced samasa',()=>A.samas('ঝপঘড়ক').length===0);
check('productive kinship not explicit lexical pair',()=>A.samas('চাচা-ফুফু')[0].type==='দ্বন্দ্ব');
check('productive nested compound',()=>A.samas('মানবিকতাবোধ').some(x=>x.type==='তৎপুরুষ'));
check('5,500 base inventory retained',()=>A.resourceStatus().inventoryEntries===5500);
check('derivation retained',()=>A.prottoy('মানবিকতা').some(x=>x.suffix==='তা'));
check('inflection retained',()=>A.analyzeWord('মানবিকতাবোধের').analyses.some(x=>x.kind==='inflection'));
check('inventory unique',()=>I.create(data).size===10000);
check('50 construction groups',()=>I.create(data).groups().length===50);
check('voice compound route',()=>V.interpret('রাজপুত্রের সমাস নির্ণয় করো','posQuery').target==='compoundQuery'&&V.interpret('রাজপুত্রের সমাস নির্ণয় করো','posQuery').value==='রাজপুত্র');
check('voice derivation route',()=>V.interpret('সামাজিকতার প্রত্যয় নির্ণয় করো','posQuery').value==='সামাজিকতা');
check('voice literal dictation',()=>V.interpret('সে বই পড়ে বাড়ি গেল।','posQuery').action==='dictate');
const parse=P.parse('রাম বই পড়ল।',{tokens:[{token:'রাম',pos:'PROPN'},{token:'বই',pos:'NOUN'},{token:'পড়ল',pos:'VERB',finePOS:'VBD'}],karak:[{word:'রাম',type:'কর্তৃ'},{word:'বই',type:'কর্ম'}]});
check('bounded full-span phrase tree',()=>parse.trees.length>0&&parse.trees[0].cat==='TP');
const osv=P.parse('বইটি রাম পড়েছে।',{tokens:[{token:'বইটি',pos:'NOUN'},{token:'রাম',pos:'PROPN'},{token:'পড়েছে',pos:'VERB'}],karak:[{word:'রাম',type:'কর্তৃ'},{word:'বইটি',type:'কর্ম'}]});
check('OSV movement hypothesis',()=>osv.movements.some(m=>m.type.includes('scrambling')));
console.log(`${count} functional assertions passed. Not a corpus accuracy estimate.`);

/* Textbook-informed surface projection, not a full transformational derivation.
   Preserves selected chart tree for the semantic engine. */
(function(g){'use strict';
const N=(category,children=[],word,more={})=>({category,children,...(word?{word}:{}),...more});
const label=t=>t.category;const ch=t=>t.children||[];const surface=t=>t.word||ch(t).map(surface).filter(Boolean).join(' ');
const heads={NP:'N',VP:'V',PP:'P',AP:'A',AdvP:'Adv',DP:'D',CP:'C',NegP:'Neg',PrtP:'Prt',IntP:'Int',FocP:'Foc',PolP:'Pol',RespP:'Resp',CondP:'Cond',NFP:'V'};
const H=(cat,t)=>N(cat+'⁰',[],t.word,{sourceIndex:t.index,lemma:t.lemma,form:t.form});const bar=(cat,a)=>N(cat+'′',a);const phrase=(cat,a)=>N(cat+'P',a);
const abstract=(cat,desc)=>N(cat+'⁰',[],desc,{abstract:true});
function build(t,s){if(!t)return N('Unresolved');const c=t.category,a=ch(t);
 function p(t){const c=t.category,a=ch(t);
 if(t.word){const clf=g.BodhClassifierV48?.analyze(t.word);if(clf&&['N','Num','D'].includes(c)){const b=H(clf.hostPOS==='NUM'?'Num':'N',{word:clf.base,index:t.index});const k=H('Cl',{word:clf.classifier,index:t.index});let x=clf.hostPOS==='NUM'?phrase('Num',[bar('Num',[b,phrase('Cl',[bar('Cl',[k])])])]):phrase('Cl',[bar('Cl',[phrase('N',[bar('N',[b])]),k])]);if(clf.caseMarker)x=phrase('K',[bar('K',[x,H('K',{word:clf.caseMarker,index:t.index})])]);return x;}
 return H(({Pron:'D',VN:'V',VC:'V',NV:'N',Q:'Int',Neg:'Neg'})[c]||c.replace(/⁰$/u,''),t);}
 if(c==='TP'){
   if(a.length===1&&['TP','PrtP','IntP','RespP','FocP'].includes(a[0].category))return p(a[0]);
   if(a.length===2&&a[1].category==='TP')return N('TP',[p(a[0]),p(a[1])],null,{unresolvedAdjunction:true});
   const subj=a.length===2&&['NP','DP'].includes(a[0].category)?p(a[0]):null;let pred=subj?a[1]:a.length===1?a[0]:null;
   if(!pred)return N('TP',a.map(p),null,{unresolved:true});
   let core=p(pred);if(['NP','DP','AP','PP'].includes(pred.category))core=phrase('Pred',[bar('Pred',[core,abstract('Pred','∅')])]);
   const fin=[];function f(x){if(x.category==='TP'||x.category==='CP'||x.category==='NFP'||x.category==='CondP')return;if(x.category==='V'&&x.word)fin.push(x);ch(x).forEach(f);}f(pred);
   let feat='TAM on finite V'; if(fin.length===1){const v=fin[0],cl=(s.clauses||[]).find(z=>z.head===v.word);try{const tam=g.BodhTamV46?.infer(v.word,cl||{},v.lemma,null,false);if(tam?.tense&&tam.tense!=='unspecified')feat=[tam.tense,tam.aspect,tam.person].filter(x=>x&&x!=='unspecified').join(' · ')||feat;}catch{}}
   if(core.category==='PredP')feat='zero copula candidate';return phrase('T',[...(subj?[subj]:[]),bar('T',[core,abstract('T',feat)])]);
 }
 if(c==='NegP'){const spec=a.find(x=>x.category==='Spec-NegP'),b=a.find(x=>x.category==='Neg′');if(b){const h=ch(b).find(x=>x.category.startsWith('Neg⁰')),body=ch(b).find(x=>x!==h);if(h&&body){const neg=h.word||surface(h)||'∅';const host=p(body);if(spec&&host.category==='TP'&&ch(host).length===1&&ch(host)[0].category==='T′'){const [vp,th]=ch(ch(host)[0]);if(vp&&th)return phrase('T',[bar('T',[phrase('Neg',[N('Spec-NegP',[N('Neg',[],surface(spec))]),bar('Neg',[vp,N('Neg⁰',[],neg)])]),th])]);}return phrase('Neg',[...(spec?[N('Spec-NegP',[N('Neg',[],surface(spec))])]:[]),bar('Neg',[host,N('Neg⁰',[],neg)])]);}}const head=a.find(x=>x.category.startsWith('Neg⁰'));if(head)return phrase('Neg',[bar('Neg',a.map(x=>x===head?N('Neg⁰',[],surface(head)):p(x)))]);return N(c,a.map(p),null,{unresolved:true});}
 if(c==='DP'&&a.length===2&&a.some(x=>x.category==='Num')&&a.some(x=>x.category==='NP')){const n=a.find(x=>x.category==='Num'),nom=a.find(x=>x.category==='NP'),cn=g.BodhClassifierV48?.analyze(n.word);if(cn){const num=H('Num',{word:cn.base,index:n.index}),cl=H('Cl',{word:cn.classifier,index:n.index}),np=p(nom);let inner=phrase('Num',[bar('Num',[num,phrase('Cl',[bar('Cl',a[0]===n?[cl,np]:[cl])])])]);return a[0]===n?phrase('D',[bar('D',[abstract('D','∅'),inner])]):phrase('D',[np,bar('D',[abstract('D','∅'),inner])]);}}
 if(c==='NP'&&a.length===1&&a[0].word&&g.BodhClassifierV48?.analyze(a[0].word))return p(a[0]);
 if(c==='DP'&&a.length===1&&a[0].category==='Pron')return phrase('D',[bar('D',[p(a[0])])]);
 if(a.length===1&&a[0].category===c)return p(a[0]);
 if(a.length===1&&['PrtP','IntP','FocP','RespP','PolP','NegP'].includes(a[0].category))return p(a[0]);
 if(c==='NFP'||c==='CondP'){
   // A non-finite projection preserves its internal verbal constituency. No automatic PRO/copies.
   function vb(x){const z=ch(x);if(x.category===c&&!x.word){if(z.length===1)return vb(z[0]);if(z.length===2&&z[1].category===c)return bar('V',[p(z[0]),vb(z[1])]);return bar('V',z.map(y=>y.category===c?vb(y):p(y)));}return p(x);}
   const body=vb(t);return phrase('T',[bar('T',[phrase('V',[body.category==='V′'?body:bar('V',[body])]),abstract('T',c==='CondP'?'[conditional]':'[−finite]')])]);
 }
 if(c==='AdvP'&&['ইচ্ছে করে','ইচ্ছা করে'].includes(surface(t)))return phrase('Adv',[bar('Adv',[N('Adv⁰',[],surface(t),{lexicalizedConstruction:true})])]);
 if(c==='VP'||c==='NP'||c==='AP'||c==='AdvP'){
   const h=heads[c];if(a.length===1){if(a[0].category===h&&ch(a[0]).length){const x=ch(a[0]);return phrase(h,[bar(h,[N(h+'⁰',[],surface(a[0]),{complexHead:true})])]);}return phrase(h,[bar(h,[p(a[0])])]);}
   if(a.length===2){const i=a.findIndex(x=>x.category===c);if(i!==-1){const same=p(a[i]),other=p(a[1-i]);if(same.category===c&&ch(same).length===1&&ch(same)[0].category===h+'′'){const old=ch(same)[0];const simple=ch(old).length===1&&ch(old)[0].category===h+'⁰';const mod=['AdvP','AP','PP'].includes(a[1-i].category);const inside=simple&&!mod?ch(old)[0]:old;return phrase(h,[bar(h,i===0?[inside,other]:[other,inside])]);}}}
   return phrase(h,[bar(h,a.map(p))]);
 }
 if(c==='CP'||c==='PP'||['PrtP','FocP','IntP','PolP','RespP'].includes(c)){const h=heads[c];const out=a.map(p);if(c==='CP'&&!a.some(x=>x.category==='C'))out.unshift(abstract('C','∅'));return phrase(h,[bar(h,out)]);}
 if(c==='DP'){if(a.some(x=>x.category==='D'))return phrase('D',[bar('D',a.map(p))]);return phrase('D',[bar('D',[abstract('D','∅'),...a.map(p)])]);}
 return N(c,a.map(p),null,{unresolved:true});
 }
 return p(t);
}
function enrich(s){if(!s.trees?.length)return s;return {...s,projectedTrees:s.trees.map(t=>build(t,s)),projectionNotes:['Surface-oriented X-bar view of the selected chart candidates. Abstract T heads encode features already realised on the verb; they are not extra spoken morphemes.','Classifier projections are simplified; postnominal orders are not proof of NP movement. Non-finite subjects, vP/VoiceP, movement chains and clause-edge features are not inserted without supporting evidence.','The original selected chart tree and semantic argument record remain available. This view does not establish a full transformational derivation.']};}
g.BodhProjectionV50={build,enrich};const old=g.BodhSyntaxV42;if(old){g.BodhSyntaxV42=g.BodhSyntaxV40=Object.freeze({...old,parse:q=>{const r=old.parse(q);return {...r,sentences:r.sentences.map(enrich)};}});}
})(globalThis);

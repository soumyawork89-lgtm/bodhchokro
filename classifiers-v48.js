/* Shared Bengali classifier layer; surface-token POS is retained separately. */
(function(g){'use strict';
const N=s=>String(s??'').normalize('NFC').replace(/[\u200c\u200d\ufeff]/g,'').trim();
const marks=['গুলো','গুলি','গুলা','খানা','খানি','গাছা','গাছি','জন','টা','টি','টো','টে'].map(N), plural=new Set(['গুলো','গুলি','গুলা'].map(N));
const cases=[['কে','OBJ','Accusative / Dative'],['তে','LOC','Locative'],['র','GEN','Genitive'],['','', 'Unmarked']];
const count=w=>{w=N(w);if(w==='দু')return 2;return g.BodhGrammar?.number(w)??null;};
function knownN(w){const G=g.BodhGrammar;if(G?.nouns?.has(w))return true;const l=g.BodhOpenGrammar?.lexicalEvidence?.(w);return !!l?.readings?.some(x=>x.pos==='N'&&!l.provisional);}
function knownWhole(w){return g.BodhGrammar?.nouns?.has(w)||g.BodhGrammar?.adjs?.has(w);}
function analyze(w,row){w=N(w);if(!w)return null;for(const [end,gloss,caseName] of cases){if(end&&!w.endsWith(end))continue;const stem=end?w.slice(0,-end.length):w;for(const c of marks){if(!stem.endsWith(c)||stem===c)continue;const base=stem.slice(0,-c.length), n=count(base), isNum=n!==null&&!plural.has(c), isPlural=plural.has(c);if(!isNum&&!knownN(base)&&!(row?.pos==='NOUN'&&N(row.lemma)===base))continue;
if(!isNum&&(row&&['VERB','AUX'].includes(row.pos)||knownWhole(stem)))continue;
const tag=isPlural?'CLF.PL':'CLF', pos=isNum?'NUM':'NOUN';return {word:w,base,lemma:isNum&&base==='দু'?'দুই':base,hostPOS:pos,classifier:c,tag,cardinality:isNum?n:null,number:isNum?(n===1?'Singular':'Plural'):isPlural?'Plural':'Singular',caseMarker:end,case:caseName,kind:isNum?'numeral-classifier':isPlural?'plural nominal classifier':'nominal classifier',segments:[{surface:base,pos:isNum?'NUM':'NOUN',tag:isNum?'CD':'NN'}, {surface:c,pos:'CLF',tag},...(end?[{surface:end,pos:'CASE',tag:'CASE',gloss}]:[])]};}}
return null;}
g.BodhClassifierV48={analyze,count,marks};})(globalThis);

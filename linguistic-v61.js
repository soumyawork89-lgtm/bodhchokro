/* v61: curated common-form corrections. Retain unrelated source rows; these are project annotations, not gold corpus. */
(()=>{'use strict';const N=s=>String(s??'').normalize('NFC').trim();const rows=[];const table=[
 ['আসা','এলাম','এলে','এল এলো','এলেন','আসব','আসবে','আসবেন'],
 ['শোনা','শুনলাম','শুনলে','শুনল শুনলো','শুনলেন','শুনব','শুনবে','শুনবেন'],
 ['লেখা','লিখলাম','লিখলে','লিখল লিখলো','লিখলেন','লিখব','লিখবে','লিখবেন'],
 ['খাওয়া','খেলাম','খেলে','খেল খেলো','খেলেন','খাব','খাবে','খাবেন'],
 ['যাওয়া','গেলাম','গেলে','গেল গেলো','গেলেন','যাব','যাবে','যাবেন'],
 ['দেখা','দেখলাম','দেখলে','দেখল দেখলো','দেখলেন','দেখব','দেখবে','দেখবেন'],
 ['কেনা','কিনলাম','কিনলে','কিনল কিনলো','কিনলেন','কিনব','কিনবে','কিনবেন'],
 ['পড়া','পড়লাম','পড়লে','পড়ল পড়লো','পড়লেন','পড়ব','পড়বে','পড়বেন'],
 ['খোলা','খুললাম','খুললে','খুলল খুললো','খুললেন','খুলব','খুলবে','খুলবেন']];
const person=[['am'],['tm'],['ae','er'],['ap','in','eR'],['am'],['tm','ae','er'],['ap','in','eR']];
for(const [lemma,...forms] of table)forms.forEach((group,i)=>group.split(' ').forEach(w=>person[i].forEach(p=>rows.push([N(w),N(lemma),i<4?'so':'sv',p,'0']))));
const finite=new Map(rows.map(r=>[r[0],{lemma:r[1],fine:r[2]==='so'?'VBD':'VBF'}]));
// -লে forms may also be conditional, and খেল may be an imperative of খেলা; do not force these without context.
const ambiguous=new Set(['এলে','শুনলে','লিখলে','খেলে','গেলে','দেখলে','কিনলে','পড়লে','খুললে','খেলো'].map(N));
function correct(input){const out=[],seen=new Set();const add=r=>{const k=r.map(N).join('|');if(!seen.has(k)){out.push(r);seen.add(k)}};for(const r of input){if(r.length!==5){out.push(r);continue;}const [w,l]=r.map(N),f=finite.get(w);if(f&&((f.lemma==='শোনা'&&['শানা','শুনা'].includes(l))||(f.lemma==='আসা'&&l==='এলা')||(f.lemma==='লেখা'&&l==='লিখা')||(f.lemma==='কেনা'&&l==='কিনা')))continue;add(r);}rows.forEach(add);return out;}
window.BodhLinguisticV61={correct,finite,ambiguous,entries:[['সরল','ADJ','quality'],['নির্ভুল','ADJ','quality'],['স্থল','N','place'],['ছায়া','N','other'],['গণ','N','group'],['ঈশ','N','person'],['আশয়','N','abstract'],['মহা','ADJ','quality']].map(([word,pos,sem])=>({word,pos,sem,source:'v61 curated lexical annotation; requires independent review'}))};})();
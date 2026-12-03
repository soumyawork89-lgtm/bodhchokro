/* BodhSutra v34 sentence inventory. Constructed examples, not a gold corpus. */
(function(root){
  'use strict';
  const norm = s => String(s??'').normalize('NFC').replace(/[\u200c\u200d]/g,'').replace(/\s+/g,' ').trim().replace(/[।?! .]+$/u,'');
  function create(rows){
    if(!Array.isArray(rows)) throw new TypeError('Expected sentence inventory array');
    const byID=new Map(),byText=new Map(),byGroup=new Map();
    for(const item of rows){
      if(!item.id || !item.sentence || !item.construction || byID.has(item.id) || byText.has(norm(item.sentence))) throw new Error('Invalid or duplicate inventory entry');
      const r=Object.freeze({...item}); byID.set(r.id,r);byText.set(norm(r.sentence),r);
      if(!byGroup.has(r.construction))byGroup.set(r.construction,[]);byGroup.get(r.construction).push(r);
    }
    const all=Array.from(byID.values());
    function search(query='',options={}){
      const q=norm(query).toLowerCase(), group=options.construction, split=options.split, register=options.register;
      const offset=Math.max(0,Math.trunc(Number(options.offset)||0));
      const limit=Math.max(1,Math.min(1000,Math.trunc(Number(options.limit)||50)));
      const matches=(group?(byGroup.get(group)||[]):all).filter(r=>(!split||r.split===split)&&(!register||r.register===register)&&(!q||[r.sentence,r.id,r.construction,r.construction_bn,r.traditional_candidate,r.generative_hypothesis].some(v=>norm(v).toLowerCase().includes(q))));
      return {total:matches.length,rows:matches.slice(offset,offset+limit)};
    }
    return Object.freeze({size:all.length, get:id=>byID.get(id)||null, exact:sentence=>byText.get(norm(sentence))||null,
      groups:()=>Array.from(byGroup,([id,items])=>({id,label:items[0].construction_bn,count:items.length})),search,
      sample:(group)=>{const a=group?(byGroup.get(group)||[]):all;return a.length?a[Math.floor(Math.random()*a.length)]:null;}});
  }
  const script=typeof document!=='undefined'?document.currentScript:null;
  const relative=name=>{try{return script?.src?new URL(name,script.src).href:name;}catch{return name;}};
  const url=relative('sentences-v34.json'),url44=relative('sentences-v44.json');
  let pending=null;
  function load(){if(!pending)pending=Promise.all([url,url44].map(u=>fetch(u).then(r=>{if(!r.ok)throw new Error('Inventory HTTP '+r.status);return r.json();}))).then(([a,b])=>create([...a,...b])).catch(e=>{pending=null;throw e;});return pending;}
  const api=Object.freeze({version:'44',normalize:norm,create,load});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BODHSUTRA_SENTENCE_INVENTORY=api;
})(typeof globalThis!=='undefined'?globalThis:this);

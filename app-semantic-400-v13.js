'use strict';
const $=id=>document.getElementById(id), data=window.BODHSUTRA_DATA;
const norm=s=>String(s??'').normalize('NFC').replace(/[\u200c\u200d\ufeff]/g,'').trim().replace(/\s+/g,' ');
if (!data || !Array.isArray(data.inventory) || !Array.isArray(data.senses)) {
  $('morphStatus').textContent = 'Database could not be loaded. Ensure lexicon.js is uploaded alongside index.html and refresh the page.';
  $('search').addEventListener('submit', e => e.preventDefault());
  $('search').querySelector('button').disabled = true;
} else {
const hidden=new Set((data.deletedLemmas||[]).map(norm)), hiddenIds=new Set(data.deletedIds||[]);
const inventory=data.inventory.filter(x=>!hidden.has(norm(x.lemma))), senses=data.senses.filter(x=>!hidden.has(norm(x.lemma))&&!hiddenIds.has(x.id)&&x.status!=='phase3_draft');
const lemmaMap=new Map(inventory.map(x=>[norm(x.lemma),x.lemma])); for(const s of senses)if(!lemmaMap.has(norm(s.lemma)))lemmaMap.set(norm(s.lemma),s.lemma);
const semMap=new Map(); for(const s of senses){const k=norm(s.lemma);if(!semMap.has(k))semMap.set(k,[]);semMap.get(k).push(s)}
const morph=new Map(), lemmaStats=new Map(), lemmaRows=new Map(); let morphCount=0, morphState='loading', lastQuery='';
const tense={sb:['সাধারণ বর্তমান','Simple present'],gb:['ঘটমান বর্তমান','Present progressive'],pb:['পুরাঘটিত বর্তমান','Present perfect'],bo:['বর্তমান অনুজ্ঞা','Present imperative'],so:['সাধারণ অতীত','Simple past'],no:['নিত্যবৃত্ত অতীত','Habitual past'],go:['ঘটমান অতীত','Past progressive'],po:['পুরাঘটিত অতীত','Past perfect'],sv:['সাধারণ ভবিষ্যৎ','Simple future'],gv:['ঘটমান ভবিষ্যৎ','Future progressive'],vo:['ভবিষ্যৎ অনুজ্ঞা','Future imperative']};
const person={am:'আমি / আমরা · First person',ap:'আপনি / আপনারা · Second person honorific',tm:'তুমি / তোমরা · Second person familiar',tu:'তুই / তোরা · Second person intimate',ae:'সে · Third person non-honorific',in:'তিনি · Third person honorific',er:'তারা · Third person non-honorific plural',eR:'তাঁরা · Third person honorific plural'};
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function field(parent,label,value){if(value===null||value===undefined||value===''||(Array.isArray(value)&&!value.length))return;const n=el('div',undefined,'field');n.append(el('small',label),el('div',Array.isArray(value)?value.join(' · '):String(value)));parent.append(n)}
function formula(parent,label,value){if(!value)return;const n=el('div',undefined,'formula');n.append(el('small',label));for(const part of String(value).split(/([esp]_[A-Za-z0-9]+)/g)){if(/^[esp]_[A-Za-z0-9]+$/.test(part)){n.append(document.createTextNode(part[0]),el('sub',part.slice(2)))}else n.append(document.createTextNode(part))}parent.append(n)}
function button(word){const b=el('button',word,'chip');b.type='button';b.addEventListener('click',()=>{$('query').value=word;analyze(word);$('analyzer').scrollIntoView()});return b}
function repoURL(){const m=location.hostname.match(/^(.+)\.github\.io$/);const repo=location.pathname.split('/').filter(Boolean)[0];if(m&&repo)return `https://github.com/${encodeURIComponent(m[1])}/${encodeURIComponent(repo)}`;return null}
function issueURL(query){const repo=repoURL();if(!repo)return null;const p=new URLSearchParams({title:'Verb suggestion: '+query,body:'Observed form: '+query+'\nProposed dictionary lemma:\nRoot:\nMeaning:\nExample:\nSource / notes:\n'});return repo+'/issues/new?'+p}
function parseCSV(text){const rows=[];let row=[],f='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"'&&f==='')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}if(q)throw Error('Unclosed CSV quote');if(f||row.length){row.push(f);rows.push(row)}return rows}
function indexCSV(text){const rows=parseCSV(text.replace(/^\uFEFF/,''));const h=rows.shift()?.map(x=>x.trim());const keys=['word','parent_word','tense','person','negation'];if(!h||!keys.every(k=>h.includes(k)))throw Error('Invalid morphology CSV headers');const ix=keys.map(k=>h.indexOf(k));const map=new Map();let count=0;for(const row of rows){if(row.every(x=>!x.trim()))continue;if(row.length!==h.length)throw Error('Invalid morphology row');const [surface,lemma,t,p,n]=ix.map(i=>row[i].trim());if(!surface||!lemma||hidden.has(norm(lemma)))continue;const key=norm(surface);if(!map.has(key))map.set(key,[]);map.get(key).push({surface,lemma,t,p,n});count++}if(!count)throw Error('No morphology records');return {map,count}}
async function loadMorph(){
  const failures=[];
  let indexed=null;
  const embedded=window.BODHSUTRA_MORPH_CSV;
  if(typeof embedded==='string'){
    try{indexed=indexCSV(embedded)}catch(e){failures.push('Embedded CSV: '+e.message)}
  }
  if(!indexed){
    for(const path of ['./verbs.csv','./data/verbs.csv']){
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),15000);
      try{
        const r=await fetch(path,{cache:'no-cache',signal:controller.signal});
        if(!r.ok)throw Error('HTTP '+r.status);
        indexed=indexCSV(await r.text());
        break;
      }catch(e){failures.push(path+': '+e.message)}finally{clearTimeout(timer)}
    }
  }
  if(!indexed){
    morphState='unavailable';$('forms').textContent='Unavailable';
    $('morphStatus').textContent='Morphology could not load. '+failures.join(' | ')+'. Upload the validated verbs.csv alongside index.html.';
    if(lastQuery)analyze(lastQuery);return;
  }
  const {map,count}=indexed;
  for(const [k,v] of map){morph.set(k,v);for(const h of v){const key=norm(h.lemma);if(!lemmaMap.has(key))lemmaMap.set(key,h.lemma);if(!lemmaStats.has(key))lemmaStats.set(key,{forms:new Set(),rows:0,tams:new Set()});const st=lemmaStats.get(key);st.forms.add(k);st.rows++;st.tams.add(h.t);if(!lemmaRows.has(key))lemmaRows.set(key,[]);lemmaRows.get(key).push(h)}}
  $('lemmas').textContent=lemmaMap.size.toLocaleString();morphCount=count;morphState='ready';$('forms').textContent=count.toLocaleString();$('morphStatus').textContent='Morphology loaded: '+count.toLocaleString()+' records (bundled source data).';if(lastQuery)analyze(lastQuery);
}

function geometry(parent,s){if(!s.geometryType)return;const h=el('h4','Conceptual geometry · '+s.geometryType.replaceAll('_',' '));parent.append(h);const d=el('div',undefined,'diagram');const node=(a,b)=>{const n=el('div',a,'node');if(b)n.append(el('small',b));return n};const arrow=()=>el('span','→','arrow');if(s.geometryType==='CAUSE_EVENT'&&s.baseLemma){d.append(node('Causing event','Causer (x)'),arrow(),node('CAUSE'),arrow(),node('Base event',s.baseLemma));const roles=(s.argumentStructure||[]).slice(1);for(let i=0;i<roles.length;i++)d.append(node(roles[i],'Variable '+('yzw'[i])))}else if(['SOURCE_PATH_GOAL','MOTION_VECTOR','UPWARD_PATH','DOWNWARD_PATH'].includes(s.geometryType)){d.append(node('Source'),arrow(),node('Path'),arrow(),node('Goal'))}else if(s.geometryType==='TRANSFER'){d.append(node('Source / giver'),arrow(),node('Theme'),arrow(),node('Recipient / goal'))}else if(s.geometryType==='STATE_CHANGE'){d.append(node('Initial state'),arrow(),node('Change'),arrow(),node('Result state'))}else{d.append(node('Predicate',s.lemma));for(const role of (s.argumentStructure||[]))d.append(node(role))}parent.append(d,el('p','Schematic illustration of the stored analysis, not a spatial measurement.','muted'))}

// Phase III: conservative structural projection of the stored expression, not semantic inference.
function semanticGraph(s){
 const raw=String(s.eventSemantics||'').trim(); if(!raw)return null;
 const head=raw.match(/^((?:∃\s*[A-Za-z][A-Za-z0-9_]*\s*)+)\[([\s\S]*)\]$/);
 const quantified=head?[...head[1].matchAll(/∃\s*([A-Za-z][A-Za-z0-9_]*)/g)].map(m=>m[1]):[];
 const lambdaVars=[...String(s.lambda||'').matchAll(/λ\s*([A-Za-z][A-Za-z0-9_]*)\s*\./g)].map(m=>m[1]);
 function splitTop(t,sep){let depth=0,start=0,out=[];for(let i=0;i<t.length;i++){const c=t[i];if(c==='(')depth++;if(c===')')depth--;if(depth<0)throw Error('Unbalanced term');if(c===sep&&depth===0){out.push(t.slice(start,i).trim());start=i+1}}if(depth!==0)throw Error('Unbalanced term');out.push(t.slice(start).trim());return out}
 try{const atoms=splitTop(head?head[2]:raw,'∧').map(t=>{const m=t.match(/^([A-Za-z][A-Za-z0-9_]*)\((.*)\)$/);if(!m)throw Error('Unsupported atom');const args=splitTop(m[2],',');if(!args.length||args.some(a=>!a))throw Error('Empty argument');return {predicate:m[1],arguments:args}});
 const nodes=new Map(),edges=[];function node(id,label,type){if(!nodes.has(id))nodes.set(id,{id,label,type});return id}
 function term(t){const type=quantified.includes(t)?'quantified':lambdaVars.includes(t)?'lambda_parameter':/^[A-Za-z][A-Za-z0-9_]*$/.test(t)?'unbound_parameter':'structured_term';return node('term:'+t,t,type)}
 for(const a of atoms){if(a.arguments.length===1&&quantified.includes(a.arguments[0])){const e=term(a.arguments[0]);const p=node('predicate:'+a.predicate,a.predicate,'predicate');edges.push({from:e,relation:'predicate',to:p})}else if(a.arguments.length===2&&quantified.includes(a.arguments[0]))edges.push({from:term(a.arguments[0]),relation:a.predicate,to:term(a.arguments[1])});else{const p=node('atom:'+atoms.indexOf(a),a.predicate,'relation');a.arguments.forEach((v,i)=>edges.push({from:p,relation:'arg'+(i+1),to:term(v)}))}}
 return {schema:'bodhsutra.semantic-graph.v1',sense_id:s.id,lemma:s.lemma,source:s.source||null,status:s.status||null,stored_expression:raw,lambda_parameters:lambdaVars,existential_variables:quantified,atoms,nodes:[...nodes.values()],edges,unbound_parameters:[...nodes.values()].filter(n=>n.type==='unbound_parameter').map(n=>n.label),stored_valency:s.valency??null,stored_roles:s.argumentStructure||[],semantic_class:s.semanticClass||null,interpretation:'Structural projection of stored formula; no automatic entailment or validation.'};}catch(e){return {schema:'bodhsutra.semantic-graph.v1',sense_id:s.id,lemma:s.lemma,stored_expression:raw,error:e.message}}
}
function renderGraph(parent,s){const g=semanticGraph(s);if(!g)return;const d=el('details',undefined,'phase2-details phase3-graph');d.open=true;d.append(el('summary','Structured semantic graph · '+s.id));if(g.error){d.append(el('p','Graph unavailable: '+g.error,'muted'));parent.append(d);return}
 const names=new Map(g.nodes.map(n=>[n.id,n.label]));const wrap=el('div',undefined,'p3edges');for(const e of g.edges){const row=el('div',undefined,'p3edge');row.append(el('span',names.get(e.from),'p3node'),el('span','— '+e.relation+' →','p3relation'),el('span',names.get(e.to),'p3node'));wrap.append(row)}d.append(wrap);const fields=el('div',undefined,'fields');field(fields,'Quantified variables',g.existential_variables);field(fields,'Lambda parameters',g.lambda_parameters);field(fields,'Stored predicate relations',g.atoms.length);field(fields,'Graph nodes',g.nodes.length);field(fields,'Graph edges',g.edges.length);d.append(fields);if(g.unbound_parameters.length)d.append(el('p','Unbound parameters in stored expression: '+g.unbound_parameters.join(', ')+'. These are retained as written; scope requires review.','muted'));d.append(el('p','Graph is a direct projection of the stored expression. It does not resolve contextual senses or assert new entailments.','muted'));
 const b=el('button','Download sense and semantic graph (JSON)','phase2-export');b.type='button';b.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({sense:s,graph:g},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='BodhSutra-'+s.id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});d.append(b);parent.append(d)}

// Phase III-B: operational glossary for the project's formula notation.
// Relation definitions are project conventions; they do not certify linguistic correctness.
const SEM_REL=Object.freeze({
Ground:["Event × Entity/Location","{1} is the reference entity or location with respect to which event {0} is specified."],
 Standard:["Situation × Entity/Value","{1} is the comparison standard in situation {0}."],

 Target:['Event × Entity/Location','{1} is the entity or location towards which attention or action in {0} is directed.'],
 Instrument:['Event × Entity','{1} is the instrument used in event {0}.'],

 Agent:['Event × Entity','{1} is the agent performing or controlling event {0}.'],
 Actor:['Event × Entity','{1} is the actor participating in event {0}; intentional agency is not automatically asserted.'],
 Experiencer:['Event/State × Entity','{1} experiences the situation {0}.'],
 Theme:['Situation × Entity/Event/Content','{1} is the theme of {0}, such as the entity moved, located, perceived or otherwise involved.'],
 Patient:['Event × Entity','{1} is affected by event {0}.'],
 Stimulus:['Event/State × Entity','{1} is the stimulus of the perception or psychological experience {0}.'],
 Causer:['Event × Entity','{1} initiates or brings about the causing event {0}.'],
 Causee:['Event × Entity','{1} is the participant caused to undergo or perform the embedded situation by {0}.'],
 Cause:['Event × Entity/Situation','{1} is the cause associated with event {0}; this is a participant relation, distinct from CAUSE between events.'],
 CAUSE:['Event × Event','Event {0} causes event {1}.'],
 BECOME:['Event × State','Event {0} represents a transition into state {1}.'],
 HAPPEN:['Event × Situation','Event {0} represents the occurrence of situation {1}. It does not itself encode a change of state.'],
 RESULT:['Event × State','State {1} is represented as a result of event {0}.'],
 Result:['Event × State/Condition','{1} is the result condition associated with event {0}.'],
 ResultState:['Event × State/Condition','{1} specifies the result state or condition of event {0}.'],
 State:['Event × State','{1} is the state associated with event {0}.'],
 Holder:['State × Entity','{1} bears or holds state {0}.'],
 Content:['Event/State × Proposition/Entity','{1} is the content of the attitude, thought or communication {0}. This relation alone does not assert that the content is true or actual.'],
 IntendedActor:['Proposition × Entity','{1} is the intended actor in the situation represented by proposition {0}; no actual performance is asserted.'],
 Beneficiary:['Event × Entity','{1} is the participant for whose benefit event {0} occurs, in the selected sense.'],
 Recipient:['Event × Entity','{1} is the receiver or intended receiver associated with transfer event {0}.'],
 Speaker:['Event × Entity','{1} is the speaker in communication event {0}.'],
 Addressee:['Event × Entity','{1} is the addressee of communication event {0}.'],
 Source:['Event × Entity/Location','{1} is the origin of movement or transfer in event {0}.'],
 Goal:['Event × Entity/Location','{1} is the endpoint or intended endpoint of event {0}, as specified by the selected sense.'],
 Location:['Event/State × Location','{1} is the location of situation {0}.'],
 BEGIN:['Event × Event','Event {0} marks the beginning of the situation {1}; completion is not asserted.'],
 END:['Event × Event','Event {0} marks the ending of the situation {1}; successful culmination is not necessarily asserted.'],
 CULMINATED:['Event','Event {0} has reached the relevant endpoint in the selected reading.'],
 CONTINUED:['Event','Event {0} continues over an interval.'],
 ONSET:['Event','Event {0} marks the onset of the activity or state in the selected reading.'],
 PERSIST:['State','State {0} persists over a relevant interval.'],
 EXTENDED_ACTIVITY:['Event','Event {0} is represented as an extended activity.'],
 require_time:['Situation/Proposition × Duration','Situation {0} requires duration {1}.'],
 know:['Entity × Proposition/Content','{0} knows content {1}.'],
 understand:['Entity × Proposition/Content','{0} understands content {1}.'],
 want:['Entity × Proposition/Content','{0} wants content {1}; its actual occurrence is not entailed.'],
 love:['Entity × Entity','{0} loves {1}.'],
 think:['Entity × Proposition/Content','{0} thinks content {1}.'],
});
const SEM_GLOSS=Object.freeze({
"accept":"the selected sense of accept","apply":"the selected sense of apply","be_angry":"the selected sense of be angry","be_annoyed":"the selected sense of be annoyed","be_attached":"the selected sense of be attached","be_cheated":"the selected sense of be cheated","be_exhausted":"the selected sense of be exhausted","be_intoxicated_or_excited":"the selected sense of be intoxicated or excited","be_obtained":"the selected sense of be obtained","be_settled":"the selected sense of be settled","bear_fruit":"the selected sense of bear fruit","become_entangled":"the selected sense of become entangled","bend_down":"the selected sense of bend down","bloom":"the selected sense of bloom","boil":"the selected sense of boil","burn":"the selected sense of burn","burst":"the selected sense of burst","buy":"the selected sense of buy","call":"the selected sense of call","call_out":"the selected sense of call out","collapse":"the selected sense of collapse","come_into_contact":"the selected sense of come into contact","come_off":"the selected sense of come off","cool_down":"the selected sense of cool down","cough":"the selected sense of cough","count":"the selected sense of count","cover":"the selected sense of cover","crush":"the selected sense of crush","cry":"the selected sense of cry","cut":"the selected sense of cut","dance":"the selected sense of dance","descend":"the selected sense of descend","dip":"the selected sense of dip","do":"the selected sense of do","doze":"the selected sense of doze","draw":"the selected sense of draw","eat":"the selected sense of eat","endure":"the selected sense of endure","enter":"the selected sense of enter","fall_off":"the selected sense of fall off","fight":"the selected sense of fight","fill_up":"the selected sense of fill up","flow":"the selected sense of flow","fly":"the selected sense of fly","forget":"the selected sense of forget","get_angry":"the selected sense of get angry","get_wet":"the selected sense of get wet","give":"the selected sense of give","go_out":"the selected sense of go out","graze":"the selected sense of graze","grind":"the selected sense of grind","hang":"the selected sense of hang","hear":"the selected sense of hear","hold":"the selected sense of hold","increase":"the selected sense of increase","irrigate":"the selected sense of irrigate","know":"the selected sense of know","last":"the selected sense of last","lay_out":"the selected sense of lay out","lean":"the selected sense of lean","learn":"the selected sense of learn","lick":"the selected sense of lick","lie_down":"the selected sense of lie down","match":"the selected sense of match","measure":"the selected sense of measure","melt":"the selected sense of melt","mix":"the selected sense of mix","mount":"the selected sense of mount","move":"the selected sense of move","move_aside":"the selected sense of move aside","move_away":"the selected sense of move away","nurture":"the selected sense of nurture","open":"the selected sense of open","overflow":"the selected sense of overflow","plant":"the selected sense of plant","play":"the selected sense of play","plough":"the selected sense of plough","pluck":"the selected sense of pluck","press":"the selected sense of press","print":"the selected sense of print","pull":"the selected sense of pull","push":"the selected sense of push","recognize":"the selected sense of recognize","release":"the selected sense of release","return":"the selected sense of return","rise":"the selected sense of rise","roll":"the selected sense of roll","rot":"the selected sense of rot","rub":"the selected sense of rub","run":"the selected sense of run","say":"the selected sense of say","scrape":"the selected sense of scrape","search":"the selected sense of search","sell":"the selected sense of sell","shake_off":"the selected sense of shake off","shave":"the selected sense of shave","sing":"the selected sense of sing","sink":"the selected sense of sink","snatch":"the selected sense of snatch","spread_as_a_rumour":"the selected sense of spread as a rumour","stop":"the selected sense of stop","strain":"the selected sense of strain","subside":"the selected sense of subside","surge":"the selected sense of surge","survive":"the selected sense of survive","swallow":"the selected sense of swallow","sway":"the selected sense of sway","swell_up":"the selected sense of swell up","take":"the selected sense of take","tear":"the selected sense of tear","think":"the selected sense of think","tie":"the selected sense of tie","toil":"the selected sense of toil","touch":"the selected sense of touch","tremble":"the selected sense of tremble","trim":"the selected sense of trim","turn":"the selected sense of turn","turn_over":"the selected sense of turn over","understand":"the selected sense of understand","wake_up":"the selected sense of wake up","warm_by_heat":"the selected sense of warm by heat","wash":"the selected sense of wash","wash_clothes":"the selected sense of wash clothes","wear":"the selected sense of wear","weave":"the selected sense of weave","win":"the selected sense of win","wipe":"the selected sense of wipe","write":"the selected sense of write",

 guard:"guard",
 restrain:"restrain",
 overflow:"overflow",
 uproot:"uproot",
 provoke:"provoke",
 avoid:"avoid",
 turn_over:"turn over",
 rub:"rub",
 tighten:"tighten",
 cough:"cough",
 snatch:"snatch",
 wrinkle:"wrinkle",
 gather:"gather",
 chop:"chop",
 come_off:"come off",
 toil:"toil",
 scratch:"scratch",
 drive_away:"drive away",
 get_angry:"get angry",
 play:"play",
 sprout:"sprout",
 string:"string",
 roll_up:"roll up",
 roll:"roll",
 rummage:"rummage",
 become_flustered:"become flustered",
 enclose:"enclose",
 mash:"mash",
 graze:"graze",
 plough:"plough",
 scrape:"scrape",
 press:"press",
 operate:"operate",
 mount:"mount",
 trim:"trim",
 print:"print",
 release:"release",
 sprinkle:"sprinkle",
 strain:"strain",
 spread:"spread",
 chant:"chant",
 win:"win",
 supply:"supply",
 ignite:"ignite",
 wrap:"wrap",
 leap:"leap",
 shake_off:"shake off",
 doze:"doze",
 hang:"hang",
 sway:"sway",
 hang_up:"hang up",
 last:"last",
 be_cheated:"be cheated",
 deceive:"deceive",
 prevent:"prevent",
 peck:"peck",
 submerge:"submerge",
 pour:"pour",
 look:"look",
 chase_away:"chase away",
 slap:"slap",
 suppress:"suppress",
 swing:"swing",
 rebuke:"rebuke",
 wash:"wash",
 lower:"lower",
 stir:"stir",
 wring:"wring",
 extinguish:"extinguish",
 wear:"wear",
 spread_out:"spread out",
 keep_animal:"keep animal",
 discard:"discard",
 boil:"boil",
 change:"change",
 play_instrument:"play instrument",
 make:"make",
 fill:"fill",
 fry:"fry",
 apply:"apply",
 obey:"obey",
 mix:"mix",
 wipe:"wipe",
 plant:"plant",
 manage:"manage",
 lose:"lose",

 accumulate:'accumulation',accumulated:'being accumulated',advise:'advising',affection:'affection',angry:'anger',announce:'announcing',answer:'answering',apologise:'apologising',arrange:'arranging',arranged:'being arranged',aside:'being set aside',ask:'asking',asleep:'being asleep',attach:'attaching',bathe:'bathing',be_angry:'being angry',become:'a change of state',believe:'belief',bite:'biting',bloom:'blooming',break:'breaking',break_inchoative:'undergoing breakage',broken:'being broken',bring:'bringing',build:'building',built:'being built',burn:'burning',burn_up:'burning up',burst:'being burst',buy:'buying',calculate:'calculating',calm:'being calm',call:'calling',catch:'catching',change_of_state:'a change of state',chew:'chewing',clean:'being clean',cold:'being cold',come:'coming',complain:'complaining',cook:'cooking',cover:'covering',covered:'being covered',criticise:'criticising',cry:'crying',cut:'cutting',cut_off:'cutting off',dance:'dancing',dead:'being dead',decide:'deciding',demand:'demanding',depict:'depicting',descend:'descending',desire:'desire',detest:'detestation',determined:'being determined',die:'dying',discuss:'discussing',do:'doing',do_action:'an action described in propositional content',donate:'donating',done:'being done',draw:'drawing',dry:'being dry',dry_state:'being dry',eat:'eating',erase:'erasing',erased:'being erased',examine:'examining',experience:'experiencing',explain:'explaining',express_opinion:'expressing an opinion',extinguished:'being extinguished',fall:'falling',fall_off:'falling off',fear:'fear',feel:'feeling',feel_hurt:'feeling hurt',feel_joy:'feeling joy',feel_shame:'feeling shame',find:'finding',finish:'finishing',flee:'fleeing',float:'floating',fly:'flying',forget:'forgetting',get:'getting or receiving',get_wet:'getting wet',give:'giving',go:'going',happen:'occurrence of a situation',hard:'being hard',healthy:'being healthy',hear:'hearing',help:'helping',hidden:'being hidden',hide:'hiding',hit:'hitting',hold:'holding',hope:'hope',hot:'being hot',ill:'being ill',imagine:'imagining',increase:'increasing',infer:'inferring',inform:'informing',inspect:'inspecting',investigate:'investigating',invite:'inviting',jump:'jumping',kill:'killing',labour:'labouring',larger_than_before:'being larger than before',laugh:'laughing',learn:'learning',learn_fact:'learning a fact',lick:'licking',lift:'lifting',liquid:'being liquid',listen:'listening',lively:'being lively',lost:'being lost',make_lively:'making lively',measure:'measuring',melt:'melting',melted:'being melted',merge:'merging',move_aside:'moving aside',move_away:'moving away',name:'naming',obtain_action:'obtaining an action in propositional content',obtain_permission:'obtaining permission',open:'opening',open_inchoative:'undergoing opening',order:'ordering',organise:'organising',organised:'being organised',plan:'planning',practise:'practising',praise:'praising',presentable:'being presentable',promise:'promising',pull:'pulling',push:'pushing',put:'putting',read:'reading',realise:'realising',recognize:'recognising',recorded:'being recorded',red:'being red',repair:'repairing',request:'requesting',rest:'resting',return:'returning',rise:'rising',roam:'roaming',roar:'roaring',rot:'rotting',rotten:'being rotten',run:'running',say:'saying',search:'searching',search_for:'searching for',see:'seeing',select:'selecting',sell:'selling',send:'sending',shout:'shouting',show:'showing',sing:'singing',sit:'sitting',sleep:'sleeping',smaller_than_before:'being smaller than before',soft:'being soft',solid:'being solid',split_open:'splitting open',stand:'standing',stay:'staying',stop:'stopping',stopped:'being stopped',straight:'being straight',study:'studying',suffer:'suffering',survive:'surviving',suspect:'suspicion',swallow:'swallowing',take:'taking',tear:'tearing',tell:'telling',think:'thinking',think_about:'thinking about',tie:'tying',tied:'being tied',touch:'touching',tremble:'trembling',trust:'trust',try:'trying',understand:'understanding',use:'using',vividly_depicted:'being vividly depicted',wait:'waiting',wake:'waking',wake_up:'waking up',walk:'walking',wander:'wandering',wish:'a wish',work:'working',worried:'being worried',worship:'worshipping',write:'writing'
});
const SEM_TYPES={event:'Event',state:'State',participant:'Entity / participant',proposition:'Proposition',event_argument:'Event argument'};
// Conservative type checks only for explicitly typed graph variables and selected relations.
const SEM_TYPE_RULES={Agent:[['event'],['participant']],Actor:[['event'],['participant']],Experiencer:[['event','state'],['participant']],Patient:[['event'],['participant']],Stimulus:[['event','state'],['participant']],Causer:[['event'],['participant']],Causee:[['event'],['participant']],CAUSE:[['event'],['event','event_argument']],BECOME:[['event'],['state']],HAPPEN:[['event'],['event','state','event_argument']],RESULT:[['event'],['state']],Holder:[['state'],['participant']],Content:[['event','state'],['participant','proposition']],IntendedActor:[['proposition'],['participant']],Beneficiary:[['event'],['participant']],Recipient:[['event'],['participant']],BEGIN:[['event'],['event','event_argument']],END:[['event'],['event','event_argument']],CULMINATED:[['event']],CONTINUED:[['event']],ONSET:[['event']],PERSIST:[['state']]};
const owns=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
function semParse(raw){
 const text=String(raw||'').trim();if(!text)return null;
 let body=text;const lambda=[],exists=[];let m;
 while((m=body.match(/^λ\s*([A-Za-z][A-Za-z0-9_]*)\s*\.\s*/))){lambda.push(m[1]);body=body.slice(m[0].length)}
 while((m=body.match(/^∃\s*([A-Za-z][A-Za-z0-9_]*)\s*/))){exists.push(m[1]);body=body.slice(m[0].length)}
 if(body.startsWith('[')&&body.endsWith(']'))body=body.slice(1,-1);
 function split(t,sep){let depth=0,start=0,parts=[];for(let i=0;i<t.length;i++){if(t[i]==='(')depth++;if(t[i]===')')depth--;if(depth<0)throw Error('Unbalanced parentheses');if(t[i]===sep&&depth===0){parts.push(t.slice(start,i).trim());start=i+1}}if(depth!==0)throw Error('Unbalanced parentheses');parts.push(t.slice(start).trim());return parts}
 function atom(t){const match=t.match(/^([A-Za-z][A-Za-z0-9_]*)\(([\s\S]*)\)$/);if(!match)throw Error('Unsupported formula fragment: '+t);const args=split(match[2],',');if(args.some(x=>!x))throw Error('Empty argument');return {predicate:match[1],arguments:args}}
 try{const atoms=split(body,'∧').map(atom), all=[];function walk(a){all.push(a);for(const arg of a.arguments)if(arg.includes('('))walk(atom(arg))}atoms.forEach(walk);return {lambda,exists,atoms:all}}catch(e){return {lambda,exists,atoms:[],error:e.message}}
}
function semDefinition(a,types,bound){const p=a.predicate,args=a.arguments;
 if(bound.includes(p))return {signature:'Predicate parameter application',definition:`The bound predicate parameter ${p} is applied to ${args.join(', ')}. Its lexical meaning is not fixed in this formula.`,kind:'parameter'};
 // Some lexical predicates have both unary event and binary direct readings.
 if(owns(SEM_REL,p)&&!(args.length===1&&['think','understand','know','want','love'].includes(p))){const [signature,template]=SEM_REL[p];const needed=[...template.matchAll(/\{(\d+)\}/g)].map(m=>+m[1]);if(Math.max(...needed)>=args.length||args.length!==signature.split(' × ').length)return {signature,definition:'Argument count differs from the glossary convention; review the stored formula.',kind:'review'};return {signature,definition:template.replace(/\{(\d+)\}/g,(_,i)=>args[+i]),kind:'relation'}}
 const key=p.toLowerCase();if(args.length===1&&owns(SEM_GLOSS,key)){const type=types.get(args[0]);return {signature:(type||'Situation / entity (context-dependent)')+' → truth value',definition:`${p}(${args[0]}) identifies ${args[0]} with ${SEM_GLOSS[key]} in the stored representation.`,kind:'lexical'}}
 return {signature:'Not yet specified',definition:'No approved glossary definition is recorded for this predicate and arity. The stored expression is retained without guessing its meaning.',kind:'review'};
}
function explainSemantics(parent,lambda,event,graph){
 const l=semParse(lambda),e=semParse(event);if(!l&&!e)return;
 const d=el('details',undefined,'phase2-details sem-explain');d.open=true;d.append(el('summary','Meaning of the formal expressions / অর্থতাত্ত্বিক ব্যাখ্যা'));
 d.append(el('p','λ binds an argument parameter; ∃ introduces an existentially quantified variable; ∧ joins jointly asserted conditions in the displayed formula. Definitions follow BodhSutra’s working semantic conventions.','muted'));
 const types=new Map((graph?.variables||[]).map(v=>[v.id,SEM_TYPES[v.type]||v.type]));
 const explicit=new Set(types.keys());const recordedTypes=new Map((graph?.variables||[]).map(v=>[v.id,v.type]));const lambdaVars=[...(l?.lambda||[])];const vars=new Map();const uses=new Map();
 function add(v,b){if(!vars.has(v))vars.set(v,new Set());vars.get(v).add(b)}
 function use(v,label){if(!uses.has(v))uses.set(v,new Set());uses.get(v).add(label)}
 const allAtoms=new Map();for(const [name,parsed] of [['Lambda',l],['Event semantics',e]]){if(!parsed)continue;for(const v of parsed.lambda)add(v,name+': λ-bound');for(const v of parsed.exists)add(v,name+': ∃-bound');if(parsed.error){d.append(el('p',name+': '+parsed.error+'; explanation may be incomplete.','muted'));continue;}for(const a of parsed.atoms){const k=a.predicate+'('+a.arguments.join(',')+')';if(!allAtoms.has(k))allAtoms.set(k,{a,where:new Set()});allAtoms.get(k).where.add(name);for(let i=0;i<a.arguments.length;i++){const v=a.arguments[i];if(!/^[A-Za-z][A-Za-z0-9_]*$/.test(v))continue;const bound=parsed.lambda.includes(v)||parsed.exists.includes(v);add(v,bound?name+': bound':lambdaVars.includes(v)&&name==='Event semantics'?'Event semantics: parameter from λ expression':name+': not bound in this expression');use(v,a.predicate+' · argument '+(i+1))}if(lambdaVars.includes(a.predicate))use(a.predicate,'Predicate parameter applied to '+a.arguments.join(', '))}}
 // For simple-verb records, these are notation-based hints, not validated semantic types.
 for(const [v,b] of vars){if(types.has(v))continue;let t='';if(/^e(?:_[A-Za-z0-9]+)?$/.test(v))t='Event';else if(v==='s')t=[...uses.get(v)||[]].some(x=>x.startsWith('Source ·'))?'Origin / source':'State (context-dependent)';else if(v==='p')t='Content / proposition (context-dependent)';else if(v==='P')t='Predicate parameter';else if(v==='d')t='Duration';else if(v==='l'||v==='g')t='Location / endpoint';else if(/^[xyzw]$/.test(v))t='Participant (context-dependent)';if(t)types.set(v,t)}
 function table(headers,rows){const wrap=el('div',undefined,'phase2-table-wrap sem-table-wrap'),t=el('table',undefined,'phase2-table sem-table'),head=el('thead'),hr=el('tr'),body=el('tbody');headers.forEach(h=>{const th=el('th',h);th.scope='col';hr.append(th)});head.append(hr);for(const row of rows){const tr=el('tr');for(const cell of row)tr.append(el('td',cell));body.append(tr)}t.append(head,body);wrap.append(t);return wrap}
 if(vars.size){d.append(el('h4','Variable definitions'));d.append(table(['Variable','Type / interpretation','Binding and use'],[...vars].map(([v,b])=>[v,(types.get(v)||'Not specified')+(explicit.has(v)?' (recorded)':types.has(v)?' (notation-based hint)':''),[...b,...uses.get(v)||[]].join(' · ')])));}
 if(allAtoms.size){d.append(el('h4','Semantic predicate and relation definitions'));d.append(table(['Expression','Argument type(s)','Interpretation'],[...allAtoms].map(([k,{a,where}])=>{const def=semDefinition(a,types,lambdaVars);return [k+' · '+[...where].join(' / '),def.signature,def.definition]})));}
 if(recordedTypes.size){let checked=0;const issues=[];for(const [key,{a}] of allAtoms){if(!owns(SEM_TYPE_RULES,a.predicate))continue;const rule=SEM_TYPE_RULES[a.predicate];if(a.arguments.length!==rule.length||!a.arguments.every(v=>recordedTypes.has(v)))continue;checked++;a.arguments.forEach((v,i)=>{if(!rule[i].includes(recordedTypes.get(v)))issues.push(key+': '+v+' has recorded type '+recordedTypes.get(v)+'; expected '+rule[i].join(' or '))})}if(checked)d.append(el('p',issues.length?'Selected relation type checks: '+issues.join('; '):'Selected relation type checks: '+checked+' typed expressions match the working signatures. This is not full semantic validation.','muted'))}
 if([...allAtoms.values()].some(({a})=>a.predicate==='Content'||['want','DESIRE','BELIEVE','TRY','IntendedActor'].includes(a.predicate)))d.append(el('p','Scope note: a proposition or intended action is not automatically asserted as an actual event. Consult the selected sense and its entailment conditions.','muted'));
 d.append(el('p','The glossary explains stored notation; it does not change formulas, resolve inconsistencies, or prove entailments. Types for simple verbs are hints unless explicitly recorded.','muted'));parent.append(d);
}

function showSense(parent,s){const card=el('article',undefined,'result');card.append(el('span',s.status==='specified'?'Specified causative analysis':s.status==='phase3_approved'?'Maintainer-approved annotation':'Curated project record','tag'),el('h3',s.lemma+(s.sense?' · '+s.sense:'')));const grid=el('div',undefined,'fields');for(const [label,key] of [['Root / ধাতু','root'],['Semantic class','semanticClass'],['English meaning','englishGloss'],['বাংলা অর্থ','banglaDefinition'],['Base verb','baseLemma'],['Base valency','baseValency'],['Transitivity','transitivity'],['Valency','valency'],['Thematic roles','argumentStructure'],['Syntactic frame','syntacticFrame'],['Case pattern','casePattern'],['Aktionsart','aktionsart'],['Telicity','telicity'],['Dynamicity','dynamicity'],['Durativity','durativity']])field(grid,label,s[key]);card.append(grid);formula(card,'Lambda semantics',s.lambda);formula(card,'Neo-Davidsonian event semantics',s.eventSemantics);explainSemantics(card,s.lambda,s.eventSemantics);renderGraph(card,s);geometry(card,s);field(card,'বাংলা উদাহরণ',s.exampleBn);field(card,'English example',s.exampleEn);field(card,'Notes',s.notes);field(card,'Source',s.source);parent.append(card)}
// Display filter only: do not classify or remove lexical entries by suffix.
function isSuggestionEligible(k){return !norm(k).endsWith('ানো')&&!(semMap.get(k)||[]).some(s=>s.baseLemma||s.status==='specified'||/causative/i.test(s.sense||''));}
function suggest(parent,q){const n=el('div',undefined,'notice');n.append(el('strong','Suggest a correction or new verb'),el('p','An unknown surface form is not necessarily a new lemma. Supply the proposed dictionary lemma and supporting example. A maintainer must approve any change.'));const url=issueURL(q);if(url){const a=el('a','Open suggestion on GitHub','button');a.href=url;a.target='_blank';a.rel='noopener';n.append(a)}else n.append(el('p','Suggestion link becomes available when hosted on a GitHub Pages project site.','muted'));parent.append(n)}

// Optional, maintainer-reviewed extension data; old lexicon.js remains compatible.
const profiles=new Map((Array.isArray(data.profiles)?data.profiles:[]).filter(p=>p&&typeof p.lemma==='string'&&!hidden.has(norm(p.lemma))).map(p=>[norm(p.lemma),p]));
const family=new Map(), familyBases=new Map();
function addLink(a,b){const base=norm(a),derived=norm(b);if(!base||!derived||base===derived||hidden.has(base)||hidden.has(derived))return;if(!family.has(base))family.set(base,new Map());family.get(base).set(derived,b);if(!familyBases.has(derived))familyBases.set(derived,new Map());familyBases.get(derived).set(base,a)}
for(const s of senses)if(s.baseLemma)addLink(s.baseLemma,s.lemma);
for(const [k,p] of profiles)if(p.source&&Array.isArray(p.derivatives))for(const b of p.derivatives)if(typeof b==='string')addLink(p.lemma,b);
const missing='— Not yet annotated';
function listText(x){return Array.isArray(x)?x.filter(v=>typeof v==='string'&&v.trim()).join(' · '):typeof x==='string'?x.trim():''}
function uniqueText(a){return [...new Set(a.filter(Boolean))].join(' · ')}
function profileSection(parent,num,title){const box=el('section',undefined,'result');box.append(el('h4',num+' / '+title));parent.append(box);return box}
function validFrequency(f){return f&&typeof f.corpus==='string'&&f.corpus.trim()&&typeof f.source==='string'&&f.source.trim()&&Number.isSafeInteger(f.tokenCount)&&f.tokenCount>=0&&Number.isSafeInteger(f.corpusTokens)&&f.corpusTokens>0&&f.tokenCount<=f.corpusTokens}
function polarityLabel(n){return n==='1'?'Negative':n==='0'?'Non-negative':n||'Not specified'}
function signature(h){return JSON.stringify([norm(h.surface),norm(h.lemma),h.t,h.p,h.n])}
function distinctRows(rows){return [...new Map(rows.map(h=>[signature(h),h])).values()]}
function ambiguityProfile(k){
 const st=lemmaStats.get(k);let multi=0,cross=0,within=0;
 for(const w of st?.forms||[]){const rows=distinctRows(morph.get(w)||[]);const lemmas=new Set(rows.map(h=>norm(h.lemma)));if(rows.length>1)multi++;if(lemmas.size>1)cross++;else if(rows.length>1)within++}
 const own=distinctRows(morph.get(k)||[]);const other=new Set(own.map(h=>norm(h.lemma)).filter(x=>x!==k));
 return {total:st?.forms.size||0,multi,cross,within,otherLemmaCount:other.size};
}
function selectControl(label,items,container){const wrapper=el('label',label,'phase2-filter');const select=el('select');for(const [value,text] of items){const o=el('option',text);o.value=value;select.append(o)}wrapper.append(select);container.append(wrapper);return select}
function downloadProfile(lemma,rows,metrics,recordedRoots,derived,bases,p){
 const payload={lemma,source:'BodhSutra morphology CSV and lexical annotations',normalization:'NFC; zero-width characters removed; whitespace normalized',morphology_records:rows.length,unique_analyses:distinctRows(rows).length,recorded_roots:recordedRoots,reviewed_formation:p.formationPattern||null,reviewed_segmentation:p.morphologicalStructure||null,reviewed_stem:p.source?p.stem||null:null,reviewed_morphemes:p.source&&Array.isArray(p.morphemes)?p.morphemes:[],recorded_base_lemmas:bases,recorded_derivatives:derived,ambiguity:metrics,paradigm:distinctRows(rows).map(h=>({surface:h.surface,lemma:h.lemma,tam_code:h.t,tam:tense[h.t]?.[1]||h.t,person_code:h.p,person:person[h.p]||h.p,polarity:polarityLabel(h.n)}))};
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='BodhSutra-'+lemma+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function showParadigm(parent,k){
 const rows=distinctRows(lemmaRows.get(k)||[]), rawCount=lemmaRows.get(k)?.length||0;
 if(!rows.length){parent.append(el('p','No inflection records are available for this lemma.','muted'));return}
 const d=el('details',undefined,'phase2-details');d.append(el('summary','Full inflectional paradigm · '+rows.length+' distinct analyses'));
 const filters=el('div',undefined,'phase2-filters');const tams=[...new Set(rows.map(h=>h.t))].sort((a,b)=>Object.keys(tense).indexOf(a)-Object.keys(tense).indexOf(b));
 const t=selectControl('Tense / aspect / mood',[['','All categories'],...tams.map(x=>[x,tense[x]?.[1]||x])],filters);
 const p=selectControl('Person',[['','All persons'],...Object.keys(person).filter(x=>rows.some(h=>h.p===x)).map(x=>[x,person[x]])],filters);
 const n=selectControl('Polarity',[['','All polarities'],...[...new Set(rows.map(h=>h.n))].filter(Boolean).map(x=>[x,polarityLabel(x)])],filters);
 const status=el('p',undefined,'muted'), scroller=el('div',undefined,'phase2-table-wrap'),table=el('table',undefined,'phase2-table'),head=el('thead'),tr=el('tr');for(const label of ['Surface form','TAM','Person','Polarity'])tr.append(el('th',label));head.append(tr);const body=el('tbody');table.append(head,body);scroller.append(table);d.append(filters,status,scroller);parent.append(d);
 function render(){const filtered=rows.filter(h=>(!t.value||h.t===t.value)&&(!p.value||h.p===p.value)&&(!n.value||h.n===n.value));body.replaceChildren();for(const h of filtered){const row=el('tr');for(const x of [h.surface,tense[h.t]?.[1]||h.t,person[h.p]||h.p,polarityLabel(h.n)])row.append(el('td',x));body.append(row)}status.textContent=filtered.length+' / '+rows.length+' distinct analyses shown; '+rawCount+' source records in this lemma.'}
 for(const x of [t,p,n])x.addEventListener('change',render);render();
}
function lexicalProfile(parent,k){
 const ss=semMap.get(k)||[], p=profiles.get(k)||{}, lemma=lemmaMap.get(k)||k, st=lemmaStats.get(k), rows=lemmaRows.get(k)||[];
 const wrap=el('article',undefined,'result');wrap.append(el('h3','Morphological & lexical profile · '+lemma),el('p','Database-derived counts and recorded linguistic analyses. Unreviewed analyses are not inferred.','muted'));
 const roots=[...new Set([...ss.map(s=>s.root),p.source?p.root:null].filter(Boolean))], bases=[...(familyBases.get(k)?.values()||[])], derived=[...(family.get(k)?.values()||[])];
 let b=profileSection(wrap,'01','Formation and morphological structure / গঠনপ্রণালী');
 field(b,'Recorded root',roots.join(' · ')||'— No root annotation recorded');field(b,'Reviewed stem',p.source?listText(p.stem):'');
 field(b,'Reviewed formation',listText(p.formationPattern)||(ss.some(s=>s.baseLemma)?'Recorded causative relationship to '+uniqueText(ss.map(s=>s.baseLemma)):'— Formation annotation pending'));
 const morphemes=p.source&&Array.isArray(p.morphemes)?p.morphemes.filter(x=>typeof x==='string'&&x.trim()):[];field(b,'Reviewed morpheme segmentation',morphemes.length?morphemes.join(' + '):listText(p.morphologicalStructure)||'— Segmentation annotation pending');if(morphemes.length)field(b,'Recorded morpheme count',morphemes.length);
 const pieces=roots.map(r=>norm(r.replace(/[-–—]+$/,''))).filter(r=>r&&k.startsWith(r)&&k!==r).map(r=>r+' + '+(/^[\u09be-\u09cd\u09d7]/.test(k.slice(r.length))?'◌':'')+k.slice(r.length));
 if(pieces.length)field(b,'Literal root + remaining characters (orthographic only)',uniqueText(pieces));
 b=profileSection(wrap,'02','Inflectional paradigm / ক্রিয়ারূপ');
 if(morphState==='ready'){
  field(b,'Distinct recorded surface forms',st?.forms.size||0);field(b,'Morphological records',st?.rows||0);field(b,'Distinct morphological analyses',distinctRows(rows).length);field(b,'Recorded TAM categories',st?.tams.size||0);field(b,'Recorded person categories',new Set(rows.map(h=>h.p)).size);field(b,'Recorded polarity categories',new Set(rows.map(h=>h.n)).size);
  showParadigm(b,k);
 }else field(b,'Inflectional data','Unavailable until morphology loads');
 b=profileSection(wrap,'03','Lexical generativity / শব্দগঠনক্ষমতা');
 if(bases.length)field(b,'Recorded base verb',bases);field(b,'Explicit derived verbs',derived.length?derived:'— No derivational links recorded');
 field(b,'Recorded outgoing derivational links',derived.length);field(b,'Other reviewed lexical relations',listText(p.lexicalRelations));
 if(bases.length||derived.length){const g=el('div',undefined,'diagram');const node=(a,label)=>{const n=el('div',a,'node');n.append(el('small',label));return n};for(const base of bases)g.append(node(base,'Base'),el('span','→','arrow'));g.append(node(lemma,'Selected lemma'));for(const d of derived)g.append(el('span','→','arrow'),node(d,'Recorded derivative'));b.append(g)}
 b.append(el('p','Recorded links do not measure productive derivation. No suffix-only causative classification.','muted'));
 b=profileSection(wrap,'04','Morphological ambiguity / রূপতাত্ত্বিক দ্ব্যর্থতা');
 const metrics=morphState==='ready'?ambiguityProfile(k):null;
 if(metrics){field(b,'Surface forms with multiple distinct analyses',metrics.multi+' / '+metrics.total);field(b,'Within-lemma feature ambiguity (only one candidate lemma globally)',metrics.within);field(b,'Cross-lemma ambiguity',metrics.cross);if(metrics.total)field(b,'Ambiguity proportion',(100*metrics.multi/metrics.total).toFixed(1)+'%');field(b,'Other lemmas sharing the exact dictionary spelling as an inflected form',metrics.otherLemmaCount);b.append(el('p','These are database ambiguity counts, not corpus probabilities. Exact dictionary lookup retains its own analysis.','muted'))}else field(b,'Ambiguity counts','Unavailable');
 // Keep populated extension fields, but do not display empty corpus/synonym modules.
 const frames=uniqueText(ss.map(s=>s.syntacticFrame)),cases=uniqueText(ss.map(s=>s.casePattern)),extraDist=listText(p.distributionPatterns);
 if(frames||cases||extraDist||(validFrequency(p.frequency)&&p.corpusFrames?.length)){
  b=profileSection(wrap,'05','Distribution patterns / বণ্টনগত ধরন');field(b,'Stored syntactic frames',frames);field(b,'Stored case patterns',cases);field(b,'Additional reviewed distribution',extraDist);
  if(validFrequency(p.frequency)&&Array.isArray(p.corpusFrames)&&p.corpusFrames.length){for(const x of p.corpusFrames)if(x&&typeof x.frame==='string'&&Number.isSafeInteger(x.count)&&x.count>0)field(b,x.frame,x.count.toLocaleString()+' tokens');b.append(el('p','Observed direct-dependent UD signatures: '+p.frequency.corpus,'muted'))}
 }
 if(ss.length){b=profileSection(wrap,'06','Recorded senses and labels / অর্থ ও শ্রেণি');field(b,'Number of stored semantic entries',ss.length);for(const s of ss){field(b,s.id,s.sense||s.englishGloss||s.lemma);field(b,'Recorded synonyms · '+s.id,listText(s.synonyms))}field(b,'Stored transitivity',uniqueText(ss.map(s=>s.transitivity)));field(b,'Stored event classes',uniqueText(ss.map(s=>s.aktionsart)));field(b,'Additional labels',uniqueText([listText(p.labels),...ss.map(s=>listText(s.labels))]));b.append(el('p','Recorded senses are not an exhaustive count of polysemy.','muted'))}else if(listText(p.labels)){b=profileSection(wrap,'06','Linguistic labels');field(b,'Labels',listText(p.labels))}
 if(validFrequency(p.frequency)){b=profileSection(wrap,'07','Usage frequency / ব্যবহার-হার');const f=p.frequency;field(b,'Corpus',f.corpus);field(b,'Matched lemma tokens',f.tokenCount.toLocaleString());field(b,'Corpus word tokens',f.corpusTokens.toLocaleString());field(b,'Tokens per million',(f.tokenCount*1e6/f.corpusTokens).toFixed(2));field(b,'Counting method',f.method||'Maintainer-supplied count');field(b,'Corpus source',f.source)}
 field(wrap,'Profile annotation source',p.source);
 if(metrics){const exp=el('button','Download this morphological profile (JSON)','phase2-export');exp.type='button';exp.addEventListener('click',()=>downloadProfile(lemma,rows,metrics,roots,derived,bases,p));wrap.append(exp)}
 parent.append(wrap);
}

function analyze(input){const q=norm(input);if(!q)return;lastQuery=q;const out=$('results');out.replaceChildren();if(complexMap.has(q)){showComplexResults(out,complexMap.get(q));suggest(out,q);return;}if(q.includes(' ')&&complexState==='loading'){out.append(el('p','Complex-predicate data are loading.'));return;}// Exact dictionary lemmas take priority over homographic finite forms.
const exactLemma=lemmaMap.has(q);
const hits=exactLemma?[]:(morph.get(q)||[]);
const keys=exactLemma?new Set([q]):new Set(hits.map(h=>norm(h.lemma)));if(!keys.size){out.append(el('h3',morphState==='ready'?'No exact entry found':'No exact lemma found'),el('p',morphState==='ready'?'No matching form or lemma in the currently loaded data.':'The complete morphology database is not available yet.'));const partial=[...lemmaMap].filter(([k])=>k.includes(q)&&isSuggestionEligible(k)).slice(0,12);if(partial.length){const b=el('div',undefined,'examples');for(const [,v] of partial)b.append(button(v));out.append(b)}suggest(out,q);return}out.append(el('h3','Morphological analysis · '+input));if(hits.length){const unique=new Set();for(const h of hits){const key=JSON.stringify([norm(h.lemma),h.t,h.p,h.n]);if(unique.has(key))continue;unique.add(key);const c=el('div',undefined,'result'),g=el('div',undefined,'fields');field(g,'Surface form',h.surface);field(g,'Lemma',h.lemma);field(g,'Tense / aspect / mood',tense[h.t]?.join(' · ')||h.t);field(g,'Person',person[h.p]||h.p);field(g,'Polarity',h.n==='1'?'Negative':h.n==='0'?'Non-negative':h.n||'Not specified');c.append(g);out.append(c)}}else {const c=el('div',undefined,'result'),g=el('div',undefined,'fields');field(g,'Input',input);field(g,'Lemma',lemmaMap.get(q)||input);field(g,'Form type','Dictionary lemma / মূল ক্রিয়া');c.append(g,el('p','No finite tense or person assigned to a dictionary lemma.','muted'));out.append(c)}out.append(el('h3','Semantic analysis'));for(const k of keys){const records=semMap.get(k)||[];if(records.length)for(const s of records)showSense(out,s);else{const c=el('div',undefined,'notice');c.append(el('strong',lemmaMap.get(k)||hits.find(h=>norm(h.lemma)===k)?.lemma||k),el('p','Semantic analysis not yet curated. Valency, roles and formal meaning are left unspecified.'));out.append(c)}}for(const k of keys)lexicalProfile(out,k);suggest(out,q)}

const CP_HEADERS = ["predicate_id", "complex_predicate", "predicate_type", "lexical_component", "lexical_verb", "light_or_vector_verb", "formation_pattern", "english_gloss", "semantic_operator", "base_valency", "derived_valency", "thematic_relations", "event_modification", "lambda_representation", "neo_davidsonian_representation", "semantic_geometry", "entailment", "example_bn", "example_en", "source", "source_url", "source_locator", "source_license", "attestation_status", "annotation_status", "usage_frequency", "notes", "original_notes", "original_semantic_operator", "semantic_analysis_source", "sense_id", "selected_sense", "aktionsart", "syntactic_frame", "transitivity", "example_status", "graph_json", "base_valency_status", "scope_note"];
function readComplexCSV(text){
 const rows=parseCSV(text.replace(/^\uFEFF/,''));const h=rows.shift();if(!h||new Set(h).size!==h.length||!CP_HEADERS.every(k=>h.includes(k)))throw Error('Invalid complex-predicate CSV headers');
 const result=[];const ids=new Set();for(const row of rows){if(row.every(x=>!x.trim()))continue;if(row.length!==h.length)throw Error('Invalid complex-predicate CSV row');const r=Object.fromEntries(h.map((k,i)=>[k,row[i]]));if(!r.sense_id||ids.has(r.sense_id))throw Error('Missing or duplicate sense ID: '+r.sense_id);ids.add(r.sense_id);result.push(r)}return result;
}
function validateComplex(r){
 for(const k of ['predicate_id','sense_id','complex_predicate','selected_sense','predicate_type','semantic_operator','derived_valency','thematic_relations','lambda_representation','neo_davidsonian_representation','graph_json','annotation_status'])if(!String(r[k]||'').trim())throw Error('Missing '+k+' ('+r.sense_id+')');
 const g=JSON.parse(r.graph_json);if(g.schema!=='bodhsutra.complex-semantic-graph.v1'||g.predicate_id!==r.predicate_id||!Array.isArray(g.variables)||!Array.isArray(g.atoms))throw Error('Invalid graph: '+r.sense_id);
 const ids=new Set(g.variables.map(v=>v.id));if(ids.size!==g.variables.length||g.variables.some(v=>!v.id||!v.type||!['lambda','existential'].includes(v.binding)))throw Error('Invalid variable declaration: '+r.sense_id);
 if(!g.atoms.length||g.atoms.some(t=>!t.predicate||!Array.isArray(t.arguments)||!t.arguments.length||t.arguments.some(v=>!ids.has(v))))throw Error('Invalid atom arguments: '+r.sense_id);
 const compact=t=>String(t).replace(/\s/g,'');const n=Number(r.derived_valency),vars=[...r.lambda_representation.matchAll(/λ\s*([A-Za-z][A-Za-z0-9_]*)\s*\./g)].map(m=>m[1]);
 const declared=g.variables.filter(v=>v.binding==='lambda').map(v=>v.id);if(!Number.isInteger(n)||n<0||n!==vars.length||declared.length!==vars.length||vars.some(v=>!declared.includes(v))||r.thematic_relations.split(';').filter(t=>t.trim()).length!==n)throw Error('Valency/role/variable mismatch: '+r.sense_id);
 const body=r.neo_davidsonian_representation.match(/^((?:∃\s*[A-Za-z][A-Za-z0-9_]*\s*)+)\[([\s\S]*)\]$/);if(!body||compact(body[2])!==compact(g.atoms.map(t=>t.predicate+'('+t.arguments.join(',')+')').join('∧')))throw Error('Graph/formula mismatch: '+r.sense_id);
 const ex=[...body[1].matchAll(/∃\s*([A-Za-z][A-Za-z0-9_]*)/g)].map(m=>m[1]);const eg=g.variables.filter(v=>v.binding==='existential').map(v=>v.id);if(ex.length!==eg.length||ex.some(v=>!eg.includes(v)))throw Error('Existential variable mismatch: '+r.sense_id);
 if(compact(r.lambda_representation)!==compact(vars.map(v=>'λ'+v+'.').join('')+r.neo_davidsonian_representation))throw Error('Lambda/event formula mismatch: '+r.sense_id);
 return g;
}

const complexMap=new Map();let complexState='loading';
async function loadComplex(){try{
 const embedded=window.BODHSUTRA_COMPLEX_CSV;let raw=embedded;
 if(typeof raw!=='string'){const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),15000);try{const r=await fetch('./complex_predicates.csv',{cache:'no-cache',signal:ctl.signal});if(!r.ok)throw Error('HTTP '+r.status);raw=await r.text()}finally{clearTimeout(timer)}}
 const rows=readComplexCSV(raw);const accepted=rows.filter(r=>r.annotation_status==='maintainer_approved'&&!hidden.has(norm(r.complex_predicate))&&!hiddenIds.has(r.sense_id));
 const temp=new Map();for(const r of accepted){const graph=validateComplex(r);const k=norm(r.complex_predicate);if(!temp.has(k))temp.set(k,[]);temp.get(k).push({record:r,graph})}complexMap.clear();for(const [k,v] of temp)complexMap.set(k,v);
 complexState='ready';$('complexCount').textContent=accepted.length.toLocaleString();$('complexStatus').textContent=accepted.length?'Complex predicates loaded: '+accepted.length+' published senses. Search exact citation forms.':'Complex-predicate search ready. No approved entries have been published yet.';
 }catch(e){complexState='unavailable';$('complexCount').textContent='Unavailable';$('complexStatus').textContent='Complex-predicate dataset unavailable: '+e.message+'. Simple-verb search remains available.'}if(lastQuery)analyze(lastQuery);
}
function cpDownload(r,g){const blob=new Blob([JSON.stringify({schema:'bodhsutra.complex-sense.v1',record:r,graph:g},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='BodhSutra-'+r.sense_id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function showComplexResults(out,entries){out.append(el('h3','Complex predicate · '+entries[0].record.complex_predicate),el('p','Exact citation-form lookup. No automatic finite-form or contextual sense analysis.','muted'));
 for(const {record:r,graph:g} of entries){const c=el('article',undefined,'result');c.append(el('span','Maintainer-approved project annotation · not independent gold standard','tag'),el('h3',r.complex_predicate+' · '+r.selected_sense));const grid=el('div',undefined,'fields');for(const [label,key] of [['Predicate type','predicate_type'],['English meaning','english_gloss'],['Lexical component','lexical_component'],['Lexical verb','lexical_verb'],['Light / vector verb','light_or_vector_verb'],['Formation pattern','formation_pattern'],['Semantic operator','semantic_operator'],['Base valency','base_valency'],['Base valency status','base_valency_status'],['Semantic valency','derived_valency'],['Thematic roles','thematic_relations'],['Transitivity','transitivity'],['Syntactic frame','syntactic_frame'],['Aktionsart','aktionsart'],['Event modification','event_modification']])field(grid,label,r[key]);c.append(grid);
 if(r.lexical_verb&&lemmaMap.has(norm(r.lexical_verb))){const l=el('div',undefined,'examples');l.append(button(r.lexical_verb));c.append(el('p','Explore the base lexical verb:','muted'),l)}
 formula(c,'Lambda semantics',r.lambda_representation);formula(c,'Neo-Davidsonian event semantics',r.neo_davidsonian_representation);explainSemantics(c,r.lambda_representation,r.neo_davidsonian_representation,g);field(c,'Semantic geometry',r.semantic_geometry);
 const d=el('details',undefined,'phase2-details phase3-graph');d.open=true;d.append(el('summary','Typed semantic graph · '+r.sense_id));const vars=el('div',undefined,'cp-variables');for(const v of g.variables)vars.append(el('span',v.id+' · '+v.type+' · '+v.binding,'p3node'));d.append(vars);const byId=new Map(g.variables.map(v=>[v.id,v]));for(const t of g.atoms){const row=el('div',undefined,'cp-atom');row.append(el('strong',t.predicate));t.arguments.forEach((v,i)=>row.append(el('span','arg '+(i+1)+': '+v+' ('+byId.get(v).type+')','p3node')));d.append(row)}d.append(el('p','Typed predicate–argument graph of the stored formula. Proposition nodes do not assert embedded event occurrence.','muted'));const dl=el('button','Download complex-predicate sense and graph (JSON)','phase2-export');dl.type='button';dl.onclick=()=>cpDownload(r,g);d.append(dl);c.append(d);
 field(c,'Entailment conditions',r.entailment);field(c,'Scope note',r.scope_note);field(c,'বাংলা উদাহরণ',r.example_bn);field(c,'English example',r.example_en);field(c,'Example status',r.example_status);field(c,'Attestation status',r.attestation_status);field(c,'Lexical source',r.source);field(c,'Source locator',r.source_locator);field(c,'Source licence',r.source_license);field(c,'Semantic analysis source',r.semantic_analysis_source);field(c,'Notes',r.notes);if(/^https?:\/\//.test(r.source_url)){const p=el('p',undefined,'cp-source'),link=el('a','Open lexical source');link.href=r.source_url;link.target='_blank';link.rel='noopener noreferrer';p.append(link);c.append(p)}out.append(c)}
}

$('lemmas').textContent=lemmaMap.size.toLocaleString();$('senses').textContent=senses.length.toLocaleString();$('search').addEventListener('submit',e=>{e.preventDefault();analyze($('query').value)});const repo=repoURL();if(repo){const a=el('a','View suggestions and corrections');a.href=repo+'/issues';$('issueLink').append(a)}loadMorph();loadComplex();

}

const {randomUUID}=require('node:crypto');
const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();

// ponytail: conservative phrase grammar; use the model for paraphrases, keep unmatched sentences visible.
function extractLocal(email){
 const intents=[];
 const add=(type,match,from,to)=>{if(match)intents.push({type,from:from??null,to:to??null,evidence:match[0]});};
 const sentences=[];let start=0,quoted=false;
 for(let n=0;n<email.length;n++){if(/["“”]/.test(email[n]))quoted=!quoted;if(/[.!?]/.test(email[n])&&!quoted){sentences.push(email.slice(start,n+1));start=n+1;}}
 if(start<email.length)sentences.push(email.slice(start));
 for(const sentence of sentences){
  if(/\b(do not|don't|unchanged|keep (?:the )?.*unchanged)\b/i.test(sentence)){
   add('preserve',[sentence.trim()],null,sentence.trim());continue;
  }
  let m=sentence.match(/(?:from|change|increase|reduce)\s+(\d+(?:\.\d+)?\s*(?:g|kg))\s+to\s+(\d+(?:\.\d+)?\s*(?:g|kg))/i);
  add('net_weight',m,m?.[1],m?.[2]);
  m=sentence.match(/oil\s+is\s+now\s+([^,.]+?)(?=,|\s+and|\.|$)/i);add('oil',m,null,m?.[1]);
  m=sentence.match(/replac(?:e|ing)\s+(?:the\s+)?([^,.]+?)\s+with\s+([^,.]+)/i);
  if(m&&!/line|copy|marketing|^it$/i.test(m[1])&&!/new copy/i.test(m[2]))add('ingredient',m,m[1],m[2]);
  m=sentence.match(/(?:new copy|replace.*?with)\s*[“"']([^”"']+)[”"']/i);
  if(m){const old=sentence.match(/(?:remove|replace).*?[“"']([^”"']+)[”"']/i);add('marketing',[sentence.trim()],old?.[1],m[1]);}
  else {m=sentence.match(/remove\s+(?:the\s+)?line\s*[“"']([^”"']+)[”"']/i);add('marketing',m,m?.[1],'Remove');}
  if(/barcode/i.test(sentence)&&/(?:leave|keep).*?(?:empty|blank)/i.test(sentence))add('barcode',[sentence.trim()],null,'Remove old barcode; leave blank pending GS1');
  if(!intents.some(i=>sentence.includes(i.evidence)) && /\b(change|replace|remove|update|add|move|switch|increase|reduce)\b/i.test(sentence))add('unmapped',[sentence.trim()],null,null);
 }
 return intents;
}
function validateIntents(items,email){
 const accepted=[],warnings=[];
 for(const i of Array.isArray(items)?items:[]){
  if(!i||typeof i.evidence!=='string'||!i.evidence.trim()||!email.includes(i.evidence)) {warnings.push('Discarded an intent without an exact email evidence quote.');continue;}
  if(!['net_weight','oil','ingredient','marketing','barcode','preserve','unmapped'].includes(i.type)){warnings.push('Unknown model intent needs manual review.');i.type='unmapped';}
  for(const key of ['from','to'])if(i[key]!=null&&typeof i[key]!=='string')i[key]=null;
  if(i.to && !['barcode','preserve'].includes(i.type)&&i.to!=='Remove'&&!norm(email).includes(norm(i.to))){warnings.push('A proposed value was absent from the email; held for review.');i.to=null;}
  accepted.push(i);
 }
 return {intents:accepted,warnings};
}
function buildBrief(email,intents,artwork,spec){
 const rows=[],questions=[],preserve=[];
 const patterns={net_weight:/\d\s*(?:g|kg)\b/i,oil:/oil|rapeseed|sunflower/i,ingredient:/ingredients?|honey|syrup/i,marketing:/tapping|swishing|crunch/i,barcode:/barcode|\bUPC\b|\b\d\s+\d{5}\s+\d{5}/i,nutrition:/nutrition|serving|calories/i,claims:/vegan|added.*sugar|certif|organic/i};
 function find(doc,type,from){
  const lines=doc?.lines||[];
  const compact=s=>norm(s).replace(/\s/g,'');
  const exact=[];
  if(from){for(let n=1;n<=6&&!exact.length;n++){for(let i=0;i+n<=lines.length;i++){const window=lines.slice(i,i+n);if(window.some(l=>l.page!==lines[i].page))continue;if(compact(window.map(l=>l.text).join(' ')).includes(compact(from))){exact.push(...window);i+=n-1;}}}}

  return (exact.length?exact:lines.filter(l=>patterns[type]?.test(l.text))).slice(0,10).map(l=>({...l,documentId:doc.id,documentName:doc.name}));
 }
 function row(type,title,intent,derived=false){
  const evidence=find(artwork,type,intent.from),specEvidence=find(spec,type,intent.from);
  const id=randomUUID();const newValue=derived?'Await approved replacement / retain decision':intent.to||'Needs clarification';
  const r={id,type,title,current:evidence.map(x=>x.text).join(' | ')||'Not located in uploaded artwork',newValue,
   location:evidence.length?[...new Set(evidence.map(x=>'Page '+(x.page||'?')))].join(', '):'Locate manually',
   reason:derived?'Potential consequence of the requested change; owner approval required.':'Explicit request from the product email.',
   emailEvidence:intent.evidence,emailOffset:email.indexOf(intent.evidence)+1,evidence,specEvidence,derived,
   origin:derived?'dependency rule':intent.origin||'extractor',status:'pending',reviewNote:'',history:[],needsLocation:!evidence.length};
  if(intent.from&&!evidence.some(x=>norm(x.text).replace(/\s/g,'').includes(norm(intent.from).replace(/\s/g,''))))r.reason+=' Requested old value was not found verbatim; inspect possible source conflict.';
  rows.push(r);return id;
 }
 for(const i of intents){
  if(i.type==='preserve'){preserve.push(i.evidence);continue;}
  const names={net_weight:'Net weight',oil:'Oil ingredient',ingredient:'Ingredient replacement',marketing:'Marketing copy',barcode:'Barcode hold',unmapped:'Unmapped request'};
  const id=row(i.type,names[i.type]||'Change',i);
  if(['ingredient','oil'].includes(i.type))questions.push({id:randomUUID(),rowIds:[id],title:'Confirm final ingredient wording, proportions and order',answer:'',owner:'Product / formulation',source:''});
  if(!i.to||rows.at(-1).needsLocation)questions.push({id:randomUUID(),rowIds:[id],title:'Resolve missing replacement or artwork location: '+names[i.type],answer:'',owner:'Brand / artwork',source:''});
 }
 const recipe=intents.find(i=>['ingredient','oil'].includes(i.type));const weight=intents.find(i=>i.type==='net_weight');
 if(recipe||weight){const id=row('nutrition','Nutrition and serving information',recipe||weight,true);questions.push({id:randomUUID(),rowIds:[id],title:'Provide approved nutrition/serving details or a documented decision to retain them',answer:'',owner:'Nutrition owner',source:''});}
 if(recipe){const id=row('claims','Claims and certification review',recipe,true);questions.push({id:randomUUID(),rowIds:[id],title:'Confirm which claims/certifications remain valid after the recipe change',answer:'',owner:'Claims owner',source:''});}
 preserve.push('Preserve unrelated brand identity, product name, graphics, and copy unless explicitly authorized.','Do not invent nutrition values, ingredient percentages or barcode identifiers.');
 return {rows,questions,preserve,warnings:!rows.length?['No change rows were generated. Review the email or add a change manually.']:[]};
}
function blockers(project){return [
 ...(project.dirty?['Sources changed. Re-run analysis before finalizing.']:[]),
 ...(!project.rows?.length?['No change rows exist.']:[]),
 ...(project.rows||[]).filter(r=>!['accepted','rejected'].includes(r.status)).map(r=>'Review: '+r.title),
 ...(project.rows||[]).filter(r=>r.status==='accepted'&&(!r.newValue?.trim()||!r.location?.trim()||/Needs clarification|Await approved|Not located|Locate manually/i.test(r.newValue+' '+r.location))).map(r=>'Confirm instruction and location: '+r.title),
 ...(project.questions||[]).filter(q=>q.rowIds.some(id=>project.rows?.some(r=>r.id===id&&r.status!=='rejected'))&&(!q.answer?.trim()||!q.source?.trim()||!q.owner?.trim())).map(q=>'Resolve: '+q.title)
];}
module.exports={extractLocal,validateIntents,buildBrief,blockers};

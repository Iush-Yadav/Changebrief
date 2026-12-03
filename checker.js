const {randomUUID}=require('node:crypto');
const compact=v=>String(v||'').toLowerCase().replace(/\s+/g,'');
const demoRules=[
 {id:'COPY-01',title:'Nutrition panel title',type:'required_text',text:'Nutrition Facts',source:'Demo company rulebook §1 — required nutrition heading'},
 {id:'COPY-02',title:'Storage instruction',type:'required_text',text:'Store in a cool, dry place',source:'Demo company rulebook §2 — storage copy'},
 {id:'SPEC-01',title:'Sodium matches product specification',type:'spec_value',text:'Sodium',cell:'B52',source:'Demo company rulebook §3 — approved nutrient copy must match specification'},
 {id:'CLAIM-01',title:'Honey and vegan claim conflict',type:'conflict',text:'Honey',other:'Vegans',source:'Demo company rulebook §4 — ingredient/claim conflicts require owner review'},
 {id:'PRINT-01',title:'Remove dieline guide copy before release',type:'prohibited_text',text:'Art orientation',source:'Demo company rulebook §5 — release artwork excludes technical guides'},
 {id:'VISUAL-01',title:'Confirm font size and certification artwork',type:'manual',source:'Demo company rulebook §6 — check minimum font sizes and approved logo assets in native artwork'}
];
function validateRules(rules){
 if(!Array.isArray(rules)||!rules.length||rules.length>40)throw Error('Supply 1–40 rules.');
 const seen=new Set();
 for(const r of rules){if(!r||!['required_text','prohibited_text','spec_value','conflict','manual'].includes(r.type)||typeof r.id!=='string'||!r.id.trim()||seen.has(r.id)||typeof r.title!=='string'||!r.title.trim()||typeof r.source!=='string'||!r.source.trim())throw Error('Each rule needs a unique ID, title, supported type, and source.');seen.add(r.id);
 if(r.type!=='manual'&&(typeof r.text!=='string'||!r.text.trim()))throw Error(r.id+': add text to locate.');
 if(r.type==='conflict'&&(typeof r.other!=='string'||!r.other.trim()))throw Error(r.id+': add the conflicting phrase in other.');
 if(r.type==='spec_value'&&(typeof r.cell!=='string'||!/^\$?[A-Z]+\$?\d+$/.test(r.cell)))throw Error(r.id+': add a valid specification cell, such as B52.');
 }
 return rules;
}
function evidence(doc,text){
 if(!doc||!text)return [];
 const lines=doc.lines,found=[];
 for(let n=1;n<=5&&!found.length;n++)for(let i=0;i+n<=lines.length;i++){
  const segment=lines.slice(i,i+n);if(segment.some(l=>l.page!==lines[i].page))continue;
  if(compact(segment.map(l=>l.text).join('')).includes(compact(text))){found.push(...segment);i+=n-1;}
 }
 return found.slice(0,12).map(l=>({...l,documentId:doc.id,documentName:doc.name}));
}
function checkArtwork(art,spec,rules){
 validateRules(rules);
 return rules.map(rule=>{
  const hits=evidence(art,rule.text),f={id:randomUUID(),ruleId:rule.id,title:rule.title,ruleSource:rule.source,type:rule.type,status:'review',explanation:'',expected:rule.text||'',evidence:hits,specEvidence:[],decision:'open',note:'',aiExplanation:null};
  if(rule.type==='required_text'){f.status=hits.length?'pass':'review';f.explanation=hits.length?'Required wording is present in extracted artwork text.':'Required wording was not found in extracted text. Check the rendered artwork before declaring it missing; vector or image copy may not extract.';}
  if(rule.type==='prohibited_text'){f.status=hits.length?'fail':'pass';f.explanation=hits.length?'The prohibited wording appears in the artwork under this rule.':'No prohibited wording was found in searchable text. Image/vector coverage still needs visual review.';}
  if(rule.type==='conflict'){const other=evidence(art,rule.other);f.evidence.push(...other);f.expected=`Resolve ${rule.text} / ${rule.other}`;f.status=hits.length&&other.length?'review':hits.length||other.length?'review':'pass';f.explanation=hits.length&&other.length?'Both phrases are present. The owner must resolve the possible claim/ingredient conflict.':hits.length||other.length?'Only one phrase was extracted. Check visual claims before clearing this rule.':'Neither conflict phrase was found in searchable text.';}
  if(rule.type==='spec_value'){
   const cell=rule.cell.replace(/\$/g,''), candidates=spec?.lines.filter(l=>l.text.split(' | ').some(v=>v.startsWith(cell+'=')))||[];
   f.specEvidence=candidates.map(l=>({...l,documentId:spec.id,documentName:spec.name}));
   if(candidates.length!==1){f.explanation='A unique specification cell could not be resolved. Supply the specification or use an unambiguous cell.';return f;}
   const expected=candidates[0].text.split(' | ').find(v=>v.startsWith(cell+'=')).slice(cell.length+1).trim();f.expected=expected;
   if(!hits.length){f.explanation='The artwork label was not found. Locate it visually before comparing.';return f;}
   const mass=/\b\d+(?:\.\d+)?\s*(?:mcg|mg|kg|g)\b/gi;
   let values=hits.map(l=>l.text).join(' ').match(mass)||[];
   // PDF labels and adjacent values can be separate text blocks. Only join a unique,
   // tightly aligned value on the right; other layouts stay human-review findings.
   if(!values.length&&hits.length===1&&hits[0].box){
    const label=hits[0],b=label.box,height=b[3]-b[1],center=(b[1]+b[3])/2;
    const adjacent=art.lines.filter(l=>l.page===label.page&&l.box&&l.box[0]>=b[2]&&l.box[0]-b[2]<=height*3&&Math.abs((l.box[1]+l.box[3])/2-center)<=height*.3&&/^\d+(?:\.\d+)?\s*(?:mcg|mg|kg|g)$/i.test(l.text.trim()));
    if(adjacent.length===1){f.evidence.push({...adjacent[0],documentId:art.id,documentName:art.name});values=[adjacent[0].text];}
   }
   if(values.length!==1){f.explanation='The label does not have a single unambiguous mass value in the extracted line. Compare it manually with '+cell+'.';return f;}
   f.actual=values[0];f.status=compact(f.actual)===compact(expected)?'pass':'fail';f.explanation=`Artwork reads ${f.actual}; specification ${cell} reads ${expected}. `+(f.status==='pass'?'The literal values match.':'The literal values disagree. Confirm which source is approved.');
  }
  if(rule.type==='manual'){f.explanation='Requires human inspection of the native artwork. Extracted text cannot establish font compliance or logo authorization.';f.expected='Record owner verification';}
  return f;
 });
}
module.exports={demoRules,validateRules,checkArtwork};

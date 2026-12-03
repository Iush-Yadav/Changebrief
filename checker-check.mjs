import assert from 'node:assert/strict';
import checker from './checker.js';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:4173';
async function req(route,body){const r=await fetch(base+route,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,value:await r.json()};}
const sample=(await req('/api/sample',{})).value,rules=(await req('/api/rules')).value;
const check=await req('/api/check',{artworkId:sample.artwork.id,specId:sample.spec.id,rules});assert.equal(check.status,200);assert.equal(check.value.findings.length,6);
const byID=Object.fromEntries(check.value.findings.map(f=>[f.ruleId,f]));
assert.equal(byID['COPY-01'].status,'pass');assert.equal(byID['SPEC-01'].status,'fail');assert.match(byID['SPEC-01'].actual,/23\s*mg/);assert.match(byID['SPEC-01'].expected,/25\s*mg/);assert.ok(byID['SPEC-01'].evidence[0].box);assert.ok(byID['SPEC-01'].specEvidence[0].text.includes('B52='));assert.equal(byID['VISUAL-01'].status,'review');
assert.equal((await req('/api/check',{artworkId:sample.artwork.id,rules:[rules[0],rules[0]]})).status,400);
const missing=checker.checkArtwork(sample.artwork,null,[rules[2]])[0];assert.equal(missing.status,'review');
const nearby={id:'nearby',name:'layout.pdf',lines:[{id:'a',text:'Sodium',page:1,box:[0,0,40,10]},{id:'b',text:'23mg',page:1,box:[42,20,62,30]}]};assert.equal(checker.checkArtwork(nearby,sample.spec,[rules[2]])[0].status,'review','a nearby different row must not be linked');
const empty={id:'empty',name:'scan.pdf',lines:[]};assert.equal(checker.checkArtwork(empty,null,[rules[0]])[0].status,'review','text absence cannot establish visual absence');
const p={id:'checker-workflow',title:'Artwork checks verification',email:'',artworkId:sample.artwork.id,specId:sample.spec.id,rows:[],questions:[],preserve:[],events:[],checks:check.value,checkRules:rules};
p.checks.findings[0].decision='disputed';p.checks.findings[0].note='Owner reviewing evidence';await req('/api/projects',p);
const exported=await req('/api/check-export?id='+p.id);assert.equal(exported.value.stale,false);assert.equal(exported.value.findings[0].decision,'disputed');assert.equal(exported.value.findings[0].status,'pass');
p.checkRules=structuredClone(rules);p.checkRules[0].text='New required copy';await req('/api/projects',p);assert.equal((await req('/api/check-export?id='+p.id)).value.stale,true);
const stale=await req('/api/explain-finding',{projectId:p.id,findingId:p.checks.findings[0].id});assert.equal(stale.status,400);assert.match(stale.value.error,/stale/);
console.log('PASS: six artwork checks, actual 23 mg vs 25 mg sodium mismatch, PDF/cell evidence, missing evidence/manual review, invalid rulebook, persistent review notes, export and stale-rule rejection.');

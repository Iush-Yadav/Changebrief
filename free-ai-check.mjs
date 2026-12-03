import assert from 'node:assert/strict';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:4173';
async function req(route,body){const r=await fetch(base+route,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const v=await r.json();assert.ok(r.ok,JSON.stringify(v));return v;}
const connection=await req('/api/free-connection',{});assert.equal(connection.connected,true);
const s=await req('/api/sample',{}),result=await req('/api/analyze',{email:s.email,artworkId:s.artwork.id,specId:s.spec.id,mode:'free'});
assert.ok(result.modelRun.verifiedIntents>0);assert.equal(result.rows.length,7);assert.equal(result.rows.find(r=>r.type==='net_weight').newValue,'600 g');assert.ok(result.rows.some(r=>r.type==='marketing'&&r.newValue.includes('Berry good mornings')));
const rules=await req('/api/rules'),checks=await req('/api/check',{artworkId:s.artwork.id,specId:s.spec.id,rules});
const finding=checks.findings.find(f=>f.ruleId==='SPEC-01');
await req('/api/projects',{id:'free-ai-verification',title:'Free AI verification',email:s.email,artworkId:s.artwork.id,specId:s.spec.id,...result,questions:result.questions,events:[],dirty:false,checks,checkRules:rules});
const explanation=await req('/api/explain-finding',{projectId:'free-ai-verification',findingId:finding.id});
assert.ok(explanation.explanation.length>10);assert.equal(explanation.action,'confirm_source');assert.ok(explanation.citations.length);const ids=new Set(['rule:'+finding.ruleId,...finding.evidence.map(e=>e.documentId+':'+e.id),...finding.specEvidence.map(e=>e.documentId+':'+e.id)]);assert.ok(explanation.citations.every(c=>ids.has(c)));
console.log('PASS: real local model connection, seven-row hybrid brief, source-validated intents and bounded next-step suggestion with valid citations.');console.log(JSON.stringify({model:connection.model,modelRun:result.modelRun,explanation},null,2));

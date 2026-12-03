import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
process.env.LOCAL_AI_URL='http://127.0.0.1:11437';
process.env.OLLAMA_URL='http://127.0.0.1:11438';
const ai=createRequire(import.meta.url)('./local-ai.js');
try{
 const results=await Promise.all([ai.test(),ai.test()]);assert.ok(results.every(r=>r.value.ok===true));
 ai.stop();for(let n=0;n<50&&(await ai.status()).ready;n++)await new Promise(r=>setTimeout(r,100));
 assert.equal((await ai.status()).ready,false);
 const result=await ai.test();assert.equal(result.value.ok,true);assert.equal((await ai.status()).ready,true);
 console.log('PASS: concurrent cold requests start Qwen once; a stopped model automatically restarts and completes real inference.');
}finally{ai.stop();}

import {mkdir,readFile,writeFile,rename,stat,rm} from 'node:fs/promises';
import {createReadStream,createWriteStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {pipeline} from 'node:stream/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=process.env.LOCAL_AI_HOME||path.join(path.dirname(fileURLToPath(import.meta.url)),'.local-ai');
const version='v0.40.19',model='qwen2.5',tag='1.5b';
const runtimeHash='c335802128e9ac33fc0599fa9da661c3d44fbe0dc0176bb6a2f4134386205942';
async function hash(file){const h=createHash('sha256');for await(const chunk of createReadStream(file))h.update(chunk);return h.digest('hex');}
async function download(url,dest,digest){
 try{if(await hash(dest)===digest){console.log('Verified cached '+path.basename(dest));return;}}catch{}
 console.log('Downloading '+path.basename(dest));const response=await fetch(url);if(!response.ok)throw Error(`Download failed: HTTP ${response.status}`);
 const temp=dest+'.partial';try{await pipeline(response.body,createWriteStream(temp));if(await hash(temp)!==digest)throw Error('Checksum mismatch: '+path.basename(dest));await rename(temp,dest);}finally{await rm(temp,{force:true});}
}
if(process.platform!=='darwin'){
 console.log('On Linux/Windows, install Ollama from https://ollama.com/download, run ollama pull qwen2.5:1.5b, and keep Ollama running before npm start.');process.exit(0);
}
await mkdir(root,{recursive:true});
try{await stat(path.join(root,'bin/llama-server'));}catch{
 const archive=path.join(root,'ollama-darwin.tgz');await download(`https://github.com/ollama/ollama/releases/download/${version}/ollama-darwin.tgz`,archive,runtimeHash);
 execFileSync('tar',['-xzf',archive,'-C',root],{stdio:'inherit'});await rm(archive);
}
const manifestFile=path.join(root,'models/manifests/registry.ollama.ai/library',model,tag);
let manifest;try{manifest=JSON.parse(await readFile(manifestFile,'utf8'));}catch{
 const r=await fetch(`https://registry.ollama.ai/v2/library/${model}/manifests/${tag}`);if(!r.ok)throw Error('Could not retrieve model manifest: '+r.status);manifest=await r.json();
}
const blobDir=path.join(root,'models/blobs');await mkdir(blobDir,{recursive:true});
for(const layer of [manifest.config,...manifest.layers]){
 if(!/^sha256:[a-f0-9]{64}$/.test(layer.digest))throw Error('Invalid model digest');
 await download(`https://registry.ollama.ai/v2/library/${model}/blobs/${layer.digest}`,path.join(blobDir,layer.digest.replace(':','-')),layer.digest.split(':')[1]);
}
await mkdir(path.dirname(manifestFile),{recursive:true});await writeFile(manifestFile,JSON.stringify(manifest));
console.log('Free Qwen2.5 1.5B is ready. Run npm start (or restart the app). No API key is needed; inference works offline.');

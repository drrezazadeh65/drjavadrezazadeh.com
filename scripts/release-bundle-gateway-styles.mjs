/* Reduce request fan-out of the language gateway only. Source CSS stays intact. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const names=['gateway','gateway-premium-v52','gateway-jrei-products'];
export function bundleGatewayStyles(directory){
 const root=path.resolve(directory),file=path.join(root,'index.html'),dir=path.join(root,'assets/css');
 const original=fs.readFileSync(file,'utf8');
 const tags=[...original.matchAll(/<link\b[^>]*>/gi)].filter(m=>/\brel="stylesheet"/i.test(m[0]));
 const selected=names.map(name=>{
  const matches=tags.filter(m=>m[0].includes('/assets/css/'+name+'.css')||m[0].includes('./assets/css/'+name+'.css'));
  if(matches.length!==1)throw Error('Unexpected gateway stylesheet inventory: '+name);
  const tag=matches[0];
  if(!/^<link\s+rel="stylesheet"\s+href="(?:\.\/|\/)?assets\/css\/[a-z0-9-]+\.css(?:\?[^"]*)?"\s*>$/i.test(tag[0]))throw Error('Unsupported gateway style attributes');
  return tag;
 });
 const first=selected[0].index,last=selected.at(-1).index+selected.at(-1)[0].length;
 const block=original.slice(first,last);
 if(selected.some((m,i)=>i&&m.index<=selected[i-1].index)||block.replace(/<link\b[^>]*>/gi,'').trim()||[...block.matchAll(/<link\b[^>]*>/gi)].length!==names.length)throw Error('Gateway stylesheet cascade is not contiguous');
 const body=names.map(name=>{
  const css=fs.readFileSync(path.join(dir,name+'.css'),'utf8');
  if(/@(?:import|charset)\b/i.test(css))throw Error('Unsupported gateway stylesheet directive: '+name);
  return css+'\n';
 }).join('\n');
 const digest=crypto.createHash('sha256').update(body).digest('hex').slice(0,12);
 const alias='gateway-core.'+digest+'.css',destination=path.join(dir,alias);
 if(fs.existsSync(destination)&&fs.readFileSync(destination,'utf8')!==body)throw Error('Immutable gateway CSS collision');
 if(!fs.existsSync(destination))fs.writeFileSync(destination,body,{flag:'wx'});
 const next=original.slice(0,first)+'<link rel="stylesheet" href="/assets/css/'+alias+'">'+original.slice(last);
 if(next.slice(next.indexOf('</head>'))!==original.slice(original.indexOf('</head>')))throw Error('Gateway body changed');
 fs.writeFileSync(file,next,'utf8');
 return {alias,sourceFiles:names.length,reducedRequests:names.length-1,bytes:Buffer.byteLength(body)};
}

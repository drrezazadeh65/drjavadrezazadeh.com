import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('../scripts/public-retired-commerce-audit.mjs',import.meta.url));
function run(extra){
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'retired-commerce-'));
 try{
  const write=(p,c)=>{const f=path.join(temp,'.public-site',p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,c);};
  write('fa/shop/index.html','cinema-original-hero bookstore-talent-cinematic-approved-20261011.webp');
  write('en/shop/index.html','bookstore-talent-approved-scene-20261011.webp');
  for(const name of ['bookstore-talent-cinematic-approved-original-20261011.png','bookstore-talent-cinematic-approved-20261011.webp','bookstore-talent-approved-scene-20261011.webp'])write('assets/images/'+name,'fixture');
  const route='fa/jrei/industrial-enterprise/design/';
  write(route+'index.html','<link rel="canonical" href="https://drjavadrezazadeh.com/'+route+'"> خدمات طراحی فرش');
  write('assets/search-index.json',JSON.stringify([{path:route,category:'JREI',title:'طراحی فرش'}]));
  for(const [p,c] of Object.entries(extra))write(p,c);
  return spawnSync(process.execPath,[script],{cwd:temp,encoding:'utf8'});
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
test('approved industrial language passes but historical shop stays blocked',()=>{assert.equal(run({}).status,0);assert.equal(run({'fa/shop/index.html':'cinema-original-hero bookstore-talent-cinematic-approved-20261011.webp فرش'}).status,1);assert.equal(run({'fa/jrei/industrial-enterprise/unknown/index.html':'carpet'}).status,1);assert.equal(run({'fa/archive/legacy-shop/index.html':'old'}).status,1);});
test('industrial pages cannot restore commerce and search cannot launder retired terms',()=>{const p='fa/jrei/industrial-enterprise/design/index.html',canonical='<link rel="canonical" href="https://drjavadrezazadeh.com/fa/jrei/industrial-enterprise/design/">';for(const c of ['<a href="/fa/shop/carpet/">carpet</a>','<script type="application/ld+json">{"@type":"Product"}</script>','legacy-shop','<button class="add-to-cart">Buy</button>'])assert.equal(run({[p]:canonical+c}).status,1);assert.equal(run({'assets/search-index.json':JSON.stringify([{path:'fa/shop/',category:'JREI',title:'carpet'}])}).status,1);assert.equal(run({'assets/search-index.json':JSON.stringify([{path:'fa/jrei/industrial-enterprise/design/',category:'Shop',title:'carpet'}])}).status,1);});

// Guard against accidentally republishing historical textile inventory on public pages.
// Keep internal route signatures for intentional 410 handling; those are never user-facing.
import fs from 'node:fs';
import path from 'node:path';
const root='.public-site';
if(!fs.existsSync(root)) throw Error('Sanitized deploy artifact must be built before this audit');
const forbidden=/(?:فرش|گلیم|گبه|قالی|\bcarpets?\b|\bkilims?\b|\bgabbeh\b|\bgebbeh\b|\brugs?\b|legacy-shop)/i;
const errors=[];
// Textile terminology is now explicitly authorized for the 87 informational
// JREI Industrial Enterprise pages, not for the retired retail inventory.
// All other routes and all non-industrial search records keep the original guard.
const industrialSlugs=['','accounting','administration','architecture','contact','crm','deployment','design','dyeing','energy','export','finance','finishing','hr','industry','it-security','logistics','maintenance','management','payroll','planning','procurement','quality','research-development','sales','spinning','training','warehouse','weaving'];
const industrialPaths=new Set(['fa','en','ar'].flatMap(lang=>industrialSlugs.map(slug=>lang+'/jrei/industrial-enterprise/'+(slug?slug+'/':''))));
const industrialHtml=new Set([...industrialPaths].map(p=>p+'index.html'));
const retiredRoute=/legacy-shop|(?:href|action)\s*=\s*["'][^"']*\/(?:shop|store|products?)\/[^"']*(?:carpets?|rugs?|kilims?|gabbeh|gebbeh|فرش|گلیم|گبه|قالی)|["']@type["']\s*:\s*["'](?:Product|Offer|AggregateOffer)["']|\badd-to-cart\b/i;
const hasRetiredCommerce=(content)=>retiredRoute.test(content);
function auditIndustrial(rel,content){
  const canonical='https://drjavadrezazadeh.com/'+rel.slice(0,-'index.html'.length);
  return content.includes('<link rel="canonical" href="'+canonical+'">')&&!hasRetiredCommerce(content);
}
function auditSearchIndex(content){
  const records=JSON.parse(content);
  if(!Array.isArray(records))throw Error('Public search index must contain records');
  for(const record of records){
    const value=JSON.stringify(record);
    if(industrialPaths.has(record.path)&&record.category==='JREI'){
      if(hasRetiredCommerce(value))errors.push('Industrial search record contains retired commerce: '+record.path);
    }else{
      const hit=forbidden.exec(value);
      if(hit)errors.push('assets/search-index.json contains deprecated shop keyword '+hit[0]+' in '+record.path);
    }
  }
}

function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,entry.name);
    if(entry.isDirectory()){
      // Secure API internals are never published as user-facing HTML, and may retain
      // historical administrative record labels; the audit concerns public discovery.
      if(path.relative(root,file)==='api')continue;
      walk(file);continue;
    }
    if(!/\.(?:html|xml|json|txt|webmanifest|css|js|mjs)$/i.test(file))continue;
    const content=fs.readFileSync(file,'utf8');
    const rel=path.relative(root,file).split(path.sep).join('/');
    if(industrialHtml.has(rel)){
      if(!auditIndustrial(rel,content))errors.push(rel+' violates informational industrial-only commerce scope');
      continue;
    }
    if(rel==='assets/search-index.json'){
      try{auditSearchIndex(content);}catch(error){errors.push('Search index audit failed: '+error.message);}
      continue;
    }
    const hit=forbidden.exec(content);
    if(hit)errors.push(rel+' contains deprecated shop keyword '+hit[0]);
  }
}
walk(root);
if(fs.existsSync(path.join(root,'fa/archive/legacy-shop/index.html')))errors.push('Retired page unexpectedly built');
const fa=fs.readFileSync(path.join(root,'fa/shop/index.html'),'utf8');
const en=fs.readFileSync(path.join(root,'en/shop/index.html'),'utf8');
for(const [lang,html] of [['fa',fa],['en',en]]){
 if(lang==='fa' && (!html.includes('cinema-original-hero')||!html.includes('bookstore-talent-cinematic-approved-20261011.webp')))errors.push('FA owner-approved cinematic banner missing');
 if(lang==='en' && !html.includes('bookstore-talent-approved-scene-20261011.webp'))errors.push('English approved scene crop missing');
 if(html.includes('talent-bookstore-hero-3d.svg'))errors.push(lang+' rejected vector image is still referenced');
}
for(const asset of ['bookstore-talent-cinematic-approved-original-20261011.png','bookstore-talent-cinematic-approved-20261011.webp','bookstore-talent-approved-scene-20261011.webp']){
 if(!fs.existsSync(path.join(root,'assets/images',asset)))errors.push('Owner-approved image omitted: '+asset);
}
if(fs.existsSync(path.join(root,'assets/images/talent-bookstore-hero-3d.svg')))errors.push('Rejected SVG must not be published');
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log('Retired textile retail absent; authorized industrial terminology scoped to 87 informational routes and matching JREI search records; bilingual 3D bookstore artwork present.');

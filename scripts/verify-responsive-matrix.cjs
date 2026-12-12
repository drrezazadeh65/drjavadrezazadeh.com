const fs=require('node:fs'),path=require('node:path');
const [artifact,evidence]=process.argv.slice(2);
if(!artifact||!evidence||process.env.MATRIX_RESULT!=='success')throw Error('Responsive browser matrix did not fully succeed');
const sha=process.env.GITHUB_SHA;
if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('Missing immutable release SHA');
const files=(root)=>fs.readdirSync(root,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(root,e.name)):[path.join(root,e.name)]);
const expected=files(artifact).filter(f=>f.endsWith('.html')).map(f=>path.relative(artifact,f).replaceAll(path.sep,'/')).filter(p=>p!=='yandex_24a6d171a0af5df0.html').map(p=>p==='index.html'?'/':p.endsWith('/index.html')?'/'+p.slice(0,-10):'/'+p).sort();
if(expected.length<200||new Set(expected).size!==expected.length)throw Error('Invalid release inventory');
const rows=files(evidence).filter(f=>/[/\\]observations[/\\](chromium|firefox|webkit)-[a-f0-9]+\.json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(f,'utf8')));
const maps=Object.fromEntries(['chromium','firefox','webkit'].map(b=>[b,new Map()]));
const labels=['small-foldable','mobile-320-short','mobile-320','mobile-360','mobile-390','mobile-430','landscape-mobile','small-tablet-600','tablet-768','tablet-820','tablet-landscape-1024','laptop-1280','laptop','desktop-1440','wide-breakpoint-before','wide-breakpoint-at','wide-very-short','wide-short','full-hd','qhd','ultrawide','ultrawide-short','ultrawide-3440','superwide','4k','5k','8k'];
for(const r of rows){
 const m=maps[r.browser];
 if(!m||r.sourceSha!==sha||!expected.includes(r.route)||m.has(r.route)||r.scope!==(r.browser==='chromium'?'all':'sample')||!r.complete||r.expected!==labels.length||r.observations?.length!==labels.length)throw Error('Invalid or incomplete route evidence: '+r.route);
 for(let i=0;i<labels.length;i++){const v=r.observations[i];if(v.label!==labels[i]||v.passed!==true||!Number.isFinite(v.width)||v.htmlWidth>v.width+1||v.bodyWidth>v.width+1)throw Error('Invalid viewport evidence: '+r.route+' '+labels[i]);}
 const rotations=[[390,844],[1920,720],[320,568]];
 if(!Array.isArray(r.reflows)||r.reflows.length!==rotations.length)throw Error('Missing dynamic reflow evidence: '+r.route);
 for(let i=0;i<rotations.length;i++){
  const v=r.reflows[i], [width,height]=rotations[i];
  if(v.width!==width||v.height!==height||v.passed!==true||!Number.isFinite(v.htmlWidth)||!Number.isFinite(v.bodyWidth)||v.htmlWidth>width+1||v.bodyWidth>width+1)throw Error('Invalid reflow evidence: '+r.route+' '+width);
 }
 m.set(r.route,r);
}
if(maps.chromium.size!==expected.length||expected.some(r=>!maps.chromium.has(r)))throw Error('Missing Chromium route coverage');
const sample=[...maps.firefox.keys()].sort();
if(sample.length<40||JSON.stringify(sample)!==JSON.stringify([...maps.webkit.keys()].sort()))throw Error('Missing matched cross-browser sample coverage');
for(const lang of ['fa','en','ar'])if(!sample.includes('/'+lang+'/jrei/industrial-enterprise/'))throw Error('Missing industrial cross-browser homepage: '+lang);
for(const r of ['/educational-philosophy/','/en/educational-philosophy/','/fa/akhbar/','/en/news-insights/','/fa/customer-dashboard/','/fa/services/checkout/','/fa/jrei/seo/','/ar/jrei-academic/','/en/forge/','/fa/payments/usdt/','/journal/'])if(!sample.includes(r))throw Error('Required cross-browser route missing: '+r);
const result={sourceSha:sha,fullChromiumRoutes:expected.length,crossBrowserRoutesPerEngine:sample.length,viewports:labels.length,totalMeasuredCases:rows.length*labels.length,dynamicReflowCases:rows.length*3,scope:'local sanitized release HTML; unauthenticated private shells only; not a live device or authenticated business-flow certification'};
fs.writeFileSync('responsive-matrix-result.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'### Verified full responsive coverage\n\`\`\`json\n'+JSON.stringify(result,null,2)+'\n\`\`\`\n');

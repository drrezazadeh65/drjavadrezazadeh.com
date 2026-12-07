const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(process.env.SITE_ARTIFACT_ROOT||process.cwd());
const base=process.env.SITE_BASE_URL||'http://127.0.0.1:4173';
// Keep the certification inventory aligned with the sanitized public release artifact.
// Internal document templates are tested by the dedicated Identity OS suite.
const ignore=new Set(['.git','node_modules','identity','.public-site','tests','test-results','.github','scripts','docs','platform','foundation','database','migrations','edge','payment-api','work','proposals']);
const html=[];

function walk(dir){
  for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
    if(ignore.has(ent.name)) continue;
    const full=path.join(dir,ent.name);
    if(ent.isDirectory()) walk(full);
    else if(ent.isFile()&&ent.name.endsWith('.html')) html.push(path.relative(root,full).replaceAll(path.sep,'/'));
  }
}
walk(root);

function routeFor(rel){
  if(rel==='index.html') return '/';
  if(rel.endsWith('/index.html')) return '/'+rel.slice(0,-'index.html'.length);
  return '/'+rel;
}

const routes=html.filter(rel=>rel!=='yandex_24a6d171a0af5df0.html').map(routeFor).sort();
const viewports=[
 ['small-foldable',280,653],['mobile-320-short',320,568],['mobile-320',320,800],
 ['mobile-360',360,640],['mobile-390',390,844],['mobile-430',430,932],
 ['landscape-mobile',844,390],['small-tablet-600',600,960],
 ['tablet-768',768,1024],['tablet-820',820,1180],['tablet-landscape-1024',1024,768],
 ['laptop-1280',1280,720],['laptop',1366,768],['desktop-1440',1440,900],
 ['wide-breakpoint-before',1499,900],['wide-breakpoint-at',1500,900],
 ['wide-very-short',1920,540],['wide-short',1920,720],['full-hd',1920,1080],
 ['qhd',2560,1440],['ultrawide',2560,1080],['ultrawide-short',3440,720],
 ['ultrawide-3440',3440,1440],['superwide',5120,1440],
 ['4k',3840,2160],['5k',5120,2880],['8k',7680,4320]
];
const sampleRequired=[
 '/', '/fa/', '/en/', '/ar/', '/fa/akhbar/', '/en/news-insights/',
 '/fa/shop/', '/en/shop/', '/fa/services/', '/en/services/', '/ar/services/',
 '/fa/login/', '/en/login/', '/fa/customer-dashboard/', '/fa/app/admin/',
 '/en/account/admin/', '/fa/services/checkout/', '/fa/payments/usdt/', '/en/payments/usdt/', '/ar/payments/usdt/',
 '/fa/bahar/', '/en/bahar/', '/fa/rcas/', '/en/rcas/', '/journal/',
 '/fa/app/engine-status/', '/fa/exams/', '/en/exams/',
 '/fa/jrei/', '/en/jrei/', '/ar/jrei/',
 ...['fa','en','ar'].flatMap(l=>['forge/','jrei-academic/','jrei/seo/','jrei/catalog/architecture/','jrei/pricing/','jrei/order/','jrei/industrial-enterprise/'].map(p=>'/'+l+'/'+p))
];
const sample=new Set(sampleRequired);
for(const route of sampleRequired)if(!routes.includes(route))throw Error('Representative route missing: '+route);
for(const prefix of ['/fa/akhbar/','/en/news-insights/']){
 const article=routes.find(r=>r.startsWith(prefix)&&r!==prefix);
 if(article)sample.add(article);
}
const scope=process.env.JR_RESPONSIVE_SCOPE||'all';
if(!['all','sample'].includes(scope))throw Error('Unknown responsive scope');
const selected=scope==='sample'?routes.filter(r=>sample.has(r)):routes;
const evidenceDir=process.env.JR_RESPONSIVE_EVIDENCE_DIR;
const crypto=require('node:crypto');

test.describe.configure({mode:'parallel'});
test.use({serviceWorkers:'block'});

for(const route of selected){
  test('responsive certification '+route,async({page:fixturePage,request,browser,browserName},testInfo)=>{
    test.setTimeout(330000);
    const observations=[];
    let page=fixturePage, isolatedContext=null;
    const pendingFetches=new Map();
    const pageErrors=[];
    try{
    const http=await request.get(base+route,{maxRedirects:0});
    expect(http.status(),route+' HTTP status').toBeLessThan(400);

    const origin=new URL(base).origin;
    // The release artifact is static. Use one deterministic route handler so
    // root API calls, canonical redirects and local assets cannot bypass the
    // certification boundary or reach the live website.
    const isSiteHost=url=>url.hostname==='drjavadrezazadeh.com'||url.hostname.endsWith('.drjavadrezazadeh.com');
    const isSiteApiUrl=url=>url.pathname.startsWith('/api/')&&(url.origin===origin||isSiteHost(url));
    const configurePage=async currentPage=>{
    await currentPage.route('**/*',async interception=>{
      const req=interception.request();
      const target=new URL(req.url());
      const cors={'content-type':'application/json; charset=utf-8','cache-control':'no-store',
        'access-control-allow-origin':origin,'access-control-allow-credentials':'true',
        'access-control-allow-methods':'GET,POST,PUT,PATCH,DELETE,OPTIONS',
        'access-control-allow-headers':'Content-Type, X-CSRF-Token'};
      if(isSiteApiUrl(target)){
        if(req.method()==='OPTIONS')return interception.fulfill({status:204,headers:cors,body:''});
        if(target.pathname==='/api/news/v1/rss'){
          const rss='<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Static certification feed</title><description>No live news feed is loaded during responsive certification.</description></channel></rss>';
          return interception.fulfill({status:200,headers:{...cors,'content-type':'application/rss+xml; charset=utf-8'},body:rss});
        }
        if(target.pathname==='/api/news/v1/calendar')return interception.fulfill({status:200,headers:cors,
          body:JSON.stringify({ok:false,available:false,events:[]})});

        if(target.pathname==='/api/rates/usdt-irt')return interception.fulfill({status:200,headers:cors,
          body:JSON.stringify({ok:false,available:false,error:'STATIC_RESPONSIVE_CERTIFICATION_RATE_UNAVAILABLE'})});
        if(target.pathname==='/api/publishing/offer')return interception.fulfill({status:200,headers:cors,
          body:JSON.stringify({ok:false,available:false,checkoutEnabled:false})});
        if(target.pathname==='/api/commerce/health')return interception.fulfill({status:200,headers:cors,
          body:JSON.stringify({ok:false,available:false,mode:'STATIC_CERTIFICATION'})});
        // All other endpoints fail closed with empty collections and no
        // checkout, booking, publishing or authenticated capability.
        return interception.fulfill({status:200,headers:cors,body:JSON.stringify({
          ok:false,available:false,enabled:false,authenticated:false,checkoutEnabled:false,
          canCheckout:false,canBook:false,items:[],results:[],events:[],slots:[],
          orders:[],contributions:[],capabilities:[],exams:[],catalog:[],
          error:'STATIC_RESPONSIVE_CERTIFICATION_API_UNAVAILABLE'
        })});
      }
      if((target.origin===origin||isSiteHost(target))&&target.pathname==='/assets/data/analytics-config.json'){
        return interception.fulfill({status:200,
          headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'},
          body:JSON.stringify({enabled:false,provider:'DISABLED'})});
      }
      if(req.isNavigationRequest()&&req.frame()===currentPage.mainFrame()&&isSiteHost(target)){
        if(!routes.includes(target.pathname))return interception.abort('blockedbyclient');
        return interception.fulfill({status:302,headers:{location:origin+target.pathname+target.search+target.hash}});
      }
      // Resolve same-site absolute assets against this exact release artifact.
      if(isSiteHost(target)&&target.origin!==origin){
        return interception.continue({url:origin+target.pathname+target.search+target.hash});
      }
      return interception.continue();
    });
    currentPage.on('request',request=>{
      if(!['fetch','xhr'].includes(request.resourceType()))return;
      try{
        const url=new URL(request.url());
        if(url.origin===origin||isSiteApiUrl(url)){
          pendingFetches.set(request,{method:request.method(),url:url.href,type:request.resourceType()});
        }
      }catch{}
    });
    currentPage.on('requestfinished',request=>pendingFetches.delete(request));
    currentPage.on('requestfailed',request=>pendingFetches.delete(request));
    currentPage.on('response',response=>{
      try{
        const url=new URL(response.url());
        if(['/api/commerce/history','/api/student-support/my-contributions','/api/publishing/author/overview','/api/publishing/author/onboarding'].includes(url.pathname)&&isSiteApiUrl(url)){
          console.log('[STATIC_API_RESPONSE]',response.status(),url.pathname);
        }
      }catch{}
    });
    currentPage.on('pageerror',err=>pageErrors.push(String(err.message||err)));
    currentPage.on('crash',()=>pageErrors.push('Browser page crashed'));
    };
    // Two WebKit failures moved between unrelated routes and viewport sizes,
    // with no pending same-site requests. Isolate each cold navigation in a
    // fresh context; this reduces renderer state carried between 27 reloads.
    // No failed navigation, layout assertion or viewport may be skipped.
    if(browserName==='webkit')await fixturePage.close();
    else await configurePage(page);
    for(const [label,width,height] of viewports){
      if(browserName==='webkit'){
        if(isolatedContext)await isolatedContext.close();
        isolatedContext=await browser.newContext({serviceWorkers:'block',viewport:{width,height}});
        page=await isolatedContext.newPage();
        await configurePage(page);
      }
      await page.setViewportSize({width,height});
      try{
        const navigation=await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:10000});
        if(navigation)expect(navigation.status(),route+' rendered HTML navigation status').toBeLessThan(400);
      }catch(error){
        const message=String(error?.message||error);
        if(!/ERR_ABORTED|interrupted by another navigation/i.test(message)) {
          const outstanding=[...pendingFetches.values()].map(item=>item.method+' '+item.url+' ['+item.type+']');
          console.error('[RESPONSIVE_NAVIGATION_FAILURE]',JSON.stringify({browser:browserName,route,label,width,height,pendingFetches:outstanding,message}));
          throw error;
        }
        await page.waitForLoadState('domcontentloaded',{timeout:5000}).catch(()=>{});
      }
      // Wait for the inputs to layout, not unrelated remote images, analytics,
      // widgets or the global load event. Missing local CSS must fail certification.
      await page.waitForFunction(()=>document.readyState!=='loading'&&
        [...document.querySelectorAll('link[rel~="stylesheet"]')].every(link=>{
          if(link.disabled||link.relList.contains('alternate')||(link.media&&!matchMedia(link.media).matches))return true;
          const url=new URL(link.href,location.href);
          return url.origin!==location.origin||Boolean(link.sheet);
        }),{},{timeout:12000});
      // Do not navigate away while WebKit still has same-origin fetch/XHR work in flight.
      // This avoids treating an intentionally unavailable test API as a cross-navigation page error.
      try{
        await expect.poll(()=>pendingFetches.size,{timeout:5000}).toBe(0);
      }catch(error){
        const outstanding=[...pendingFetches.values()].map(item=>item.method+' '+item.url+' ['+item.type+']');
        throw new Error(route+' '+label+' unfinished same-site fetch/XHR: '+outstanding.join(' | ')+String.fromCharCode(10)+error.message);
      }
      // The Persian/Arabic JREI font affects the measured shell. Verify the
      // actual local face, with a bounded wait; never accept a missing face.
      if(await page.locator('html[lang="fa"] body[data-jrei-public-centre],html[lang="ar"] body[data-jrei-public-centre],html[lang="fa"] body[data-jrei-launch],html[lang="ar"] body[data-jrei-launch]').count()){
        const loaded=await page.evaluate(async()=>{
          const face='700 20px "JREI Persian"';
          const faces=await document.fonts.load(face,'هوش مصنوعی');
          return faces.length>0&&faces.every(f=>f.status==='loaded')&&document.fonts.check(face,'هوش مصنوعی');
        });
        expect(loaded,route+' '+label+' local Persian font').toBe(true);
      }
      await page.waitForTimeout(140);

      // Some public routes legitimately redirect on first load. Retry only
      // a navigation-destroyed JS context, then perform the same strict checks.
      // Never treat a failed image/overflow assertion as a retryable success.
      let result,transient;
      for(let attempt=0;attempt<3;attempt++){
        try{
          result=await page.evaluate(()=>{
            const html=document.documentElement;
            const body=document.body;
            const viewport=window.innerWidth;
            const brokenImages=[...document.images]
              .filter(img=>img.complete&&img.naturalWidth===0)
              .map(img=>img.currentSrc||img.src||'(unknown)');
            return {
              viewport,
              htmlWidth:html.scrollWidth,
              bodyWidth:body?body.scrollWidth:0,
              brokenImages,
              revision:getComputedStyle(html).getPropertyValue('--jr-adaptive-layout-revision').trim(),
              adaptiveStylesheet:(()=>{const link=document.querySelector('link[href*="jr-adaptive-layout-v1.css"]');const sheet=link?.sheet;let rules=[];try{if(sheet)rules=[...sheet.cssRules].filter(r=>r.selectorText===':root').map(r=>r.style.getPropertyValue('--jr-adaptive-layout-revision'))}catch(error){rules=['CSSOM_BLOCKED: '+String(error)]}return {linkFound:!!link,href:link?.href||null,rel:link?.rel||null,media:link?.media||null,disabled:link?.disabled??null,sheetFound:!!sheet,sheetHref:sheet?.href||null,rootRules:rules,styleSheets:[...document.styleSheets].map(s=>s.href||'inline').slice(-12)}})(),
              adaptiveWidth:(()=>{const el=document.querySelector('body.public-home-page main,body.public-content-page .article-shell,body.public-content-page .authority-shell,body.jr-ar-public main.jr-ar-wrap,body[data-jrei-public-centre] main > .wrap,body.academic .hero .wrap,body.forge .hero .wrap,body.seo .hero .wrap,body.customer-dashboard .cd-shell,body.public-gateway-page .gateway-shell,body .book-store-shell,body .journal-main,body .foundation-main,body:has(#engine-control-dashboard) main.shell,body:has(#bahar-plan) > .wrap,body:has(main.shell .panels .panel) main.shell');return el?el.getBoundingClientRect().width:0;})()
            };
          });
          break;
        }catch(error){
          transient=error;
          if(!/Execution context was destroyed|navigation/i.test(String(error))||attempt===2)
            throw error;
          await page.waitForLoadState('domcontentloaded',{timeout:5000}).catch(()=>{});
          await page.waitForTimeout(120);
        }
      }
      if(!result)throw transient||new Error('responsive_document_not_stable');
      expect(new URL(page.url()).origin,route+' must certify the local release, not production').toBe(origin);

      expect(result.htmlWidth,route+' '+label+' html horizontal overflow').toBeLessThanOrEqual(result.viewport+1);
      expect(result.bodyWidth,route+' '+label+' body horizontal overflow').toBeLessThanOrEqual(result.viewport+1);
      if(width>=1500&&result.adaptiveWidth>0)expect(result.adaptiveWidth,route+' '+label+' usable shell width').toBeGreaterThanOrEqual(width*.8);
      expect(result.brokenImages,route+' '+label+' broken image(s)').toEqual([]);
      // Owner stylesheet bundles may inline this exact marker. Check computed
      // CSS, not just a link tag; this verifies the actual active layer.
      if(result.revision!=='6'&&route.includes('/jrei/catalog/api/')){
        let response={status:'not_checked'};
        try{response=await page.evaluate(async()=>{const link=document.querySelector('link[href*="jr-adaptive-layout-v1.css"]');if(!link)return {linkFound:false};const r=await fetch(link.href,{cache:'no-store'});const text=await r.text();return {linkFound:true,status:r.status,contentType:r.headers.get('content-type'),prefix:text.slice(0,180)}})}catch(error){response={error:String(error)}}
        console.log('JR_ADAPTIVE_DIAGNOSTIC '+route+' '+JSON.stringify({style:result.adaptiveStylesheet,fetch:response}));
      }
      expect(result.revision,route+' '+label+' loaded adaptive stylesheet').toBe('6');
      observations.push({label,width,height,htmlWidth:result.htmlWidth,bodyWidth:result.bodyWidth,adaptiveWidth:result.adaptiveWidth,passed:true});

    }
    expect(pageErrors,route+' client page errors').toEqual([]);
    // Rotate/reflow the same loaded document without refreshing.
    await page.setViewportSize({width:390,height:844});
    await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1,{},{timeout:5000});
    await page.setViewportSize({width:1920,height:720});
    await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1,{},{timeout:5000});
    await page.setViewportSize({width:320,height:568});
    await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1,{},{timeout:5000});
    }finally{
      if(isolatedContext)await isolatedContext.close();
      if(evidenceDir){
        fs.mkdirSync(evidenceDir,{recursive:true});
        const name=browserName+'-'+crypto.createHash('sha256').update(route).digest('hex').slice(0,24)+'.json';
        fs.writeFileSync(path.join(evidenceDir,name),JSON.stringify({sourceSha:process.env.GITHUB_SHA||null,route,browser:browserName,scope,observations,complete:observations.length===viewports.length,expected:viewports.length})+'\n');
      }
    }
  });
}

test('full-route inventory is substantial',async()=>{
  expect(routes.length).toBeGreaterThanOrEqual(200);
  console.log('Certified route inventory:',selected.length,'HTML routes ×',viewports.length,'viewports; scope',scope);
});

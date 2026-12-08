const {test,expect}=require('@playwright/test');
const base=process.env.SITE_BASE_URL||'http://127.0.0.1:4173';
const langs=['fa','en','ar'];
const slugs=['','accounting','administration','architecture','contact','crm','deployment','design','dyeing','energy','export','finance','finishing','hr','industry','it-security','logistics','maintenance','management','payroll','planning','procurement','quality','research-development','sales','spinning','training','warehouse','weaving'];
const home=l=>'/'+l+'/jrei/industrial-enterprise/';
test.use({serviceWorkers:'block'});
test.describe.configure({mode:'parallel'});
for(const l of langs){
 for(const slug of slugs){
  const route=home(l)+(slug?slug+'/':'');
  test('industrial page '+route,async({page})=>{
   test.setTimeout(90000);
   const failures=[];
   page.on('pageerror',e=>failures.push(e.message));
   await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==new URL(base).origin)return r.abort();if(u.pathname.startsWith('/api/'))return r.fulfill({status:200,contentType:'application/json',body:'{"ok":false}'});return r.continue();});
   const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});
   expect(response.status()).toBe(200);
   await expect(page.locator('h1')).toHaveCount(1);
   await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://drjavadrezazadeh.com'+route);
   await expect(page.locator('a.skip-link[href="#main"]')).toHaveCount(1);
   for(const w of [320,390,768,1440]){
    await page.setViewportSize({width:w,height:900});
    await page.evaluate(()=>document.fonts.ready);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
    expect(overflow,route+' at '+w).toBe(false);
   }
   for(const img of await page.locator('.industrial-art img').all()){
    await img.scrollIntoViewIfNeeded();
    const decoded=await img.evaluate(async x=>{await x.decode();const bitmap=await createImageBitmap(await (await fetch(x.currentSrc)).blob());return {width:bitmap.width,height:bitmap.height};});
    expect([768,1120,1672]).toContain(decoded.width);
    expect(decoded.height).toBe(Math.round(decoded.width*941/1672));
   }
   expect(failures).toEqual([]);
  });
 }
 for(const width of [390,1440])test('factory map click targets '+l+' '+width,async({page})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width,height:900});
  const route=home(l);await page.goto(base+route);
  await expect(page.locator('.art-hotspot')).toHaveCount(12);
  await expect(page.locator('.map-grid .node')).toHaveCount(24);
  const links=await page.locator('.art-hotspot').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
  for(let i=0;i<links.length;i++){
   await page.goto(base+route);
   await page.locator('.art-hotspot').nth(i).click({timeout:8000});
   await expect(page).toHaveURL(base+links[i]);
  }
 });
}

for(const l of langs)for(const [width,height] of [[390,844],[1440,900],[1749,864]])test('industrial hero first-view '+l+' '+width,async({page},testInfo)=>{
 await page.setViewportSize({width,height});
 await page.goto(base+home(l),{waitUntil:'domcontentloaded'});
 const hero=page.locator('.industrial-hero'), image=hero.locator('.industrial-art img'), title=hero.locator('h1');
 await expect(hero).toHaveCount(1);await expect(image).toBeVisible();await image.evaluate(x=>x.decode());
 await page.evaluate(()=>document.fonts.ready);
 const bounds=await hero.evaluate(el=>{const box=x=>{const r=x.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right}};return {hero:box(el),image:box(el.querySelector('.industrial-art img')),copy:box(el.querySelector('.industrial-hero-copy')),title:box(el.querySelector('h1')),viewport:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth+2}});
 expect(bounds.overflow).toBe(false);
 expect(bounds.image.y).toBeLessThan(height-100);
 expect(bounds.title.y).toBeLessThan(height/2);
 if(width>=1000){expect(bounds.image.width).toBeGreaterThan(width*.42);expect(bounds.image.bottom).toBeLessThan(height);expect(bounds.title.width).toBeLessThan(width*.46);expect(bounds.image.x>=bounds.copy.right-1||bounds.copy.x>=bounds.image.right-1).toBe(true);}
 await page.screenshot({path:testInfo.outputPath('industrial-hero-'+l+'-'+width+'.png'),animations:'disabled'});
 await expect(hero.locator('.art-hotspot')).toHaveCount(12);
});

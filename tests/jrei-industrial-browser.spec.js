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

const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'block'});
const base='http://127.0.0.1:4173';
const root='/fa/jrei/industrial-enterprise/';
const cases=[
 ['weaving','oee','OEE (%): ۷۱٫۲۵'],
 ['spinning','waste','ضایعات (%): ۲'],
 ['spinning','yarn','Denier: ۱۸۰'],
 ['spinning','twist','تاب در متر: ۸۰۰'],
 ['design','grid','مساحت (متر مربع): ۶'],
 ['energy','energy','kWh/kg: ۳']
];
for(const [slug,id,expected] of cases){
 for(const width of [320,1440]){
  test(id+' local calculator '+width,async({page})=>{
   await page.setViewportSize({width,height:900});
   const writes=[];
   page.on('request',r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method()))writes.push(r.url());});
   await page.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
   const response=await page.goto(base+root+slug+'/',{waitUntil:'load'});
   expect(response.status()).toBe(200);
   const box=page.locator('[data-jrei-calc="'+id+'"]');
   const button=box.locator('button[type="button"]');
   const output=box.locator('output');
   await expect(box).toHaveCount(1);
   await expect(button).toBeEnabled();
   await expect(box.locator('form')).toHaveCount(0);
   await button.focus();
   await page.keyboard.press('Enter');
   await expect(output).toContainText(expected);
   const field=box.locator('input[data-value]').first();
   await field.fill('-1');
   await button.click();
   await expect(output).toContainText('ورودی‌ها نامعتبر');
   expect(await page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth))).toBeLessThanOrEqual(width+1);
   expect(writes).toEqual([]);
   expect(page.url()).toBe(base+root+slug+'/');
  });
 }
}

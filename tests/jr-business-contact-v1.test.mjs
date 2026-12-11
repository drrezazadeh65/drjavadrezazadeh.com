import test from 'node:test';
import assert from 'node:assert/strict';
import {businessHref,isContactEligible,contactMarkup,BUSINESS_NUMBER} from '../scripts/jr-business-contact-v1.mjs';
const origin='https://drjavadrezazadeh.com';
function fixture(p,robots='index,follow'){return '<html lang="fa"><head><meta name="robots" content="'+robots+'"><link rel="canonical" href="'+origin+p+'"></head><body><main></main></body></html>';}
test('approved public business number and contextual multilingual link',()=>{assert.equal(BUSINESS_NUMBER,'989132641068');for(const lang of ['fa','en','ar']){const p='/'+lang+'/jrei/';const u=new URL(businessHref(lang,p));assert.equal(u.origin,'https://wa.me');assert.equal(u.pathname,'/'+BUSINESS_NUMBER);assert.ok(u.searchParams.get('text').includes(origin+p));assert.match(contactMarkup(lang,p),/data-jr-business-contact="v1"/);assert.doesNotMatch(contactMarkup(lang,p),/<script|<iframe|<form/i);}});
test('private and nonindexable routes are excluded, public editorial dashboard stays eligible',()=>{for(const p of ['/fa/login/','/en/account/','/ar/checkout/','/fa/golden-talent/assessment/'])assert.equal(isContactEligible(p,fixture(p),new Set([origin+p])),false);assert.equal(isContactEligible('/fa/',fixture('/fa/','noindex,follow'),new Set([origin+'/fa/'])),false);assert.equal(isContactEligible('/fa/',fixture('/fa/'),new Set()),false);assert.equal(isContactEligible('/journal/dashboard/',fixture('/journal/dashboard/'),new Set([origin+'/journal/dashboard/'])),true);assert.equal(isContactEligible('/',fixture('/'),new Set([origin+'/'])),true);});

import {invoiceRequestEligible,invoiceRequestMarkup} from '../scripts/jr-usdt-invoice-enquiries.mjs';
test('USDT manual invoice enquiry covers commerce and support without pretending payment is enabled',()=>{
 for(const route of ['/fa/support-talented-students/','/en/shop/','/ar/books/','/fa/services/academic_consult_60/','/ar/jrei/catalog/agents/','/en/forge/']){
  assert.equal(invoiceRequestEligible(route,fixture(route),new Set([origin+route])),true);
  const markup=invoiceRequestMarkup(route);
  assert.match(markup,/data-jr-usdt-invoice-enquiry="v1"/);
  assert.match(markup,/https:\/\/wa\.me\/989132641068/);
  assert.doesNotMatch(markup,/<form|<script|0x[a-f0-9]{40}/i);
 }
 for(const route of ['/journal/','/fa/app/admin/','/en/account/','/fa/shop/payment-result/','/fa/golden-talent/assessment/','/en/shop/customer-policy/']){
  assert.equal(invoiceRequestEligible(route,fixture(route),new Set([origin+route])),false);
 }
 assert.equal(invoiceRequestEligible('/en/shop/checkout/',fixture('/en/shop/checkout/','noindex,follow').replace('lang="fa"','lang="en"'),new Set()),true);
 assert.equal(invoiceRequestEligible('/fa/services/',fixture('/fa/services/','noindex,follow'),new Set([origin+'/fa/services/'])),false);
 for(const lang of ['fa','en']){const route='/'+lang+'/support-talented-students/';assert.equal(invoiceRequestEligible(route,fixture(route,'noindex,follow').replace('lang="fa"','lang="'+lang+'"'),new Set()),true);}
});

test('one icon-only WhatsApp launcher, accessible without displaying the number',()=>{for(const lang of ['fa','en','ar']){const markup=contactMarkup(lang,'/'+lang+'/jrei/');assert.equal((markup.match(/<a\b/g)||[]).length,1);assert.match(markup,/data-jr-business-float="v1"/);assert.match(markup,/<a[^>]+aria-label="[^"]+"/);assert.match(markup,/<svg[^>]*aria-hidden="true"/);assert.doesNotMatch(markup,/<bdi|<span|<p>|\+98\s|>\s*989132641068\s*</);}});

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {auditPublicRelease} from '../scripts/jr-business-contact-v1.mjs';
test('public audit retains the exact official seal exception and rejects other unsized images',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'jr-audit-'));
 try{
  const page=path.join(root,'index.html');
  fs.writeFileSync(path.join(root,'sitemap-core.xml'),'<urlset><url><loc>'+origin+'/</loc></url></urlset>');
  const seal='https://trustseal.enamad.ir/logo.aspx?id=8075712&Code=sealMJydDpzqNid1Ty82Y90Ef6SZLah1';
  const img=src=>'<img src="'+src+'" alt="Example">';
  const source=fixture('/').replace('<main></main>','<main><h1>Example</h1>'+img(seal)+img('/local.png')+img(seal+'-unapproved')+'</main>');
  fs.writeFileSync(page,source);
  const r=auditPublicRelease(root,[page]);
  assert.equal(r.issueCounts.official_seal_dimensions_review,1);
  // issueCounts counts affected page records; detail counts affected images.
  assert.equal(r.issueCounts.image_dimensions_review,1);
  assert.equal(r.issues.find(x=>x.kind==='image_dimensions_review'&&x.page==='/')?.detail,2);
  assert.equal(r.issues.find(x=>x.kind==='official_seal_dimensions_review'&&x.page==='/')?.detail,1);
  assert.equal(r.htmlRoutes,1);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

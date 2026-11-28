// Public presentation metadata: project only canonical, sitemap-listed public pages.
import fs from 'node:fs';
import path from 'node:path';
const origin='https://drjavadrezazadeh.com';
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const decode=v=>String(v).replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&#39;',"'");
const attrs=t=>Object.fromEntries([...t.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1].toLowerCase(),m[2]??m[3]]));
// Exact reviewed descriptions from the 2026-11-26 release audit. Preserve
// canonical content, schema, qualification and original authoring sources.
const reviewedDescriptions={
  "/ar/jrei/": "JREI منظومة ذكاء اصطناعي إيرانية التطوير بمبادرة الدكتور جواد رضازاده يزدلي؛ معمارية معيارية وحلول متخصصة وأسعار تجارية مقترحة.",
  "/en/exams/konkur/": "Evidence-led preparation for national undergraduate entrance examinations. Verify subjects, weightings and conditions against authoritative sources for the specified year.",
  "/en/jrei/": "JREI is an Iranian-developed AI ecosystem initiated by Dr. Javad Rezazadeh Yazdeli, with modular specialist solutions, a commercial catalogue and proposed pricing.",
  "/en/shop/authors/mehrab-mirkarimi/": "Meet Seyyed Mehrab Mirkarimi, who reports first place in the 2026 ELT MA entrance exam, and explore his 997-page, 36-year question and explanatory answer collection.",
  "/fa/jrei/": "JREI اکوسیستم هوش مصنوعی توسعه‌یافته در ایران به ابتکار دکتر جواد رضازاده یزدلی؛ معماری ماژولار، راهکارهای تخصصی و کاتالوگ تعرفه‌های تجاری پیشنهادی.",
  "/fa/shop/authors/mehrab-mirkarimi/": "معرفی سید محراب میرکریمی، رتبه نخست کنکور ارشد آموزش زبان انگلیسی ۱۴۰۵ طبق رزومه مؤلف؛ مجموعه ۹۹۷ صفحه‌ای سؤالات و پاسخ تشریحی ۳۶ سال آزمون و حمایت از استعدادهای کم‌بضاعت.",
  "/journal/fa/aims-scope/": "دامنه علمی JHELA: پژوهش نظری، تجربی و روش‌شناختی در آموزش، با تأکید بر کیفیت شواهد، مسئله روشن و سهم قابل دفاع در دانش آموزشی.",
  "/journal/fa/author-guidelines/": "راهنمای نویسندگان JHELA؛ مقالات علمی و مکاتبات تحریریه به انگلیسی خواهد بود. پذیرش رسمی مقاله و دستورالعمل قطعی هنوز اعلام نشده است.",
  "/journal/fa/call-for-reviewers/": "دعوت از اعضای هیئت علمی و پژوهشگران برای اعلام علاقه‌مندی به داوری در آموزش، سنجش، تربیت معلم و آموزش زبان؛ فراخوان مربوط به مرحله تأسیس JHELA است.",
  "/journal/fa/contact/": "ارتباط با JHELA برای پیشنهاد علمی و همکاری در مرحله تأسیس؛ تا آغاز رسمی پذیرش، مقاله یا مدارک حساس برای انتشار ارسال نکنید.",
  "/journal/fa/dashboard/": "درگاه عمومی جامعه علمی JHELA برای آشنایی با فرصت‌های همکاری؛ پرونده خصوصی نویسنده جداگانه است و داوری رسمی هنوز تأیید عملیاتی نشده است.",
  "/journal/fa/editorial-board/": "JHELA در مرحله شکل‌دهی هیئت تحریریه بین‌المللی با تأکید بر کیفیت علمی و انصاف تصمیم‌هاست؛ نام اعضای تأییدنشده منتشر نمی‌شود.",
  "/journal/fa/ethics/": "چارچوب اخلاق پژوهش JHELA: صداقت علمی، استقلال تصمیم‌ها، احترام به مشارکت‌کنندگان و اصلاحات قابل پیگیری؛ بدون ادعای اعتبارسنجی رسمی.",
  "/journal/fa/founding-collaborators/": "دعوت JHELA از پژوهشگران ایرانی و بین‌المللی برای همکاری در تدوین رویه‌های علمی و توسعه شبکه داوری و تحریریه در مرحله تأسیس.",
  "/journal/fa/peer-review/": "سیاست پیشنهادی داوری دوسوناشناس JHELA برای مقالات پژوهشی؛ اجرای رسمی پس از راه‌اندازی سامانه امن نشر آغاز خواهد شد."
};
const sealBoxes=new Map([['/',58],['/fa/',58],['/en/',58],['/fa/shop/',110]]);
export function applyReviewedPresentation(p,html){
 const d=reviewedDescriptions[p];
 if(d){
  const old=html.match(/<meta name="description" content="([^"]*)">/);
  if(!old)throw Error('Reviewed description missing '+p);
  if(old[1].length>200){
   html=html.replace(old[0],()=>'<meta name="description" content="'+esc(d)+'">');
   for(const key of ['og:description','twitter:description']){
    const tag=html.match(new RegExp('<meta (?:property|name)="'+key+'" content="([^"]*)">'));
    if(tag&&tag[1]===old[1])html=html.replace(tag[0],()=>tag[0].replace(old[1],esc(d)));
   }
  }
 }
 const size=sealBoxes.get(p);
 if(size)html=html.replace(/<img\b[^>]*src=['"]https:\/\/trustseal\.enamad\.ir\/logo\.aspx[^>]*>/gi,tag=>{
  if(/\bwidth=|\bheight=/.test(tag))return tag;
  tag=tag.replace(/<img\b/,'<img width="'+size+'" height="'+size+'"');
  return /style=['"]/.test(tag)?tag.replace(/style=(['"])/,(_,q)=>'style='+q+'object-fit:contain;'):tag.replace(/>$/,' style="object-fit:contain">');
 });
 return html;
}

// The catalogue already exposes proposed rates and quote conditions. Preserve
// the unique, human-authored scope sentence; add only a verified commercial
// context to genuinely short snippets. No length requirement is a ranking rule.
const quoteContext={
 fa:{proof:'درخواست پیش‌فاکتور',qualification:'تعرفه‌های عرضه پیشنهادی',suffix:' تعرفه‌های پیشنهادی و شرایط درخواست پیش‌فاکتور JREI را بررسی کنید.'},
 en:{proof:'Request a quotation',qualification:'Proposed launch rates',suffix:' Explore JREI’s proposed pricing and quotation conditions.'},
 ar:{proof:'طلب عرض سعر',qualification:'أسعار إطلاق مقترحة',suffix:' اطّلع على الأسعار المقترحة وشروط طلب عرض سعر من JREI.'}
};
export function improveCatalogueSnippet(p,html){
 const route=p.match(/^\/(fa|en|ar)\/jrei\/catalog\/([a-z-]+)\/$/);
 if(!route||route[2]==='news'||!html.includes('data-jrei-public-centre="v1"'))return html;
 const c=quoteContext[route[1]],main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||'';
 if(!main.includes(c.proof)||!main.includes(c.qualification))return html;
 const head=html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0];
 if(!head)return html;
 const original=head.match(/<meta name="description" content="([^"]*)">/);
 if(!original)return html;
 const current=decode(original[1]).trim();
 if(!current||Array.from(current).length>=110||!decode(main).includes(current))return html;
 const description=current.replace(/[.!؟。]+$/u,'')+'.'+c.suffix;
 if(Array.from(description).length>180)return html;
 let revised=head.replace(original[0],()=>'<meta name="description" content="'+esc(description)+'">');
 for(const key of ['og:description','twitter:description']){
  const tag=revised.match(new RegExp('<meta (?:property|name)="'+key+'" content="([^"]*)">'));
  if(tag&&decode(tag[1])===current)revised=revised.replace(tag[0],()=>tag[0].replace(tag[1],esc(description)));
 }
 // Only synchronize the WebPage node for this exact canonical page.
 revised=revised.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,(all,open,body,close)=>{
  let parsed;try{parsed=JSON.parse(body);}catch{return all;}
  const nodes=Array.isArray(parsed['@graph'])?parsed['@graph']:[parsed];
  let changed=false;
  for(const node of nodes)if(node?.['@type']==='WebPage'&&node.url===origin+p&&node.description===current){
   node.description=description;changed=true;
  }
  return changed?open+JSON.stringify(parsed).replaceAll('<','\\u003c')+close:all;
 });
 return html.replace(head,()=>revised);
}


const reviewedShortDescriptions={
  "/ar/academic-engagements/": "المشاركات الأكاديمية للدكتور جواد رضازاده يزدلي: المؤتمرات والعروض العلمية والتحكيم والتطوير المهني في اللسانيات التطبيقية وتعليم اللغة والتقويم.",
  "/ar/books/": "تعرّف إلى المجموعات الشعرية الفارسية المنشورة ومشروعات الكتب التربوية والأدبية للدكتور جواد رضازاده يزدلي، مع بيانات الطبعات وISBN المتاحة.",
  "/ar/contact/": "قنوات التواصل الرسمية مع الدكتور جواد رضازاده يزدلي للاستفسارات العلمية والاستشارات والتعاون؛ البريد الإلكتروني وواتساب للأعمال للاستفسارات الأولية.",
  "/ar/educational-philosophy/": "الرؤية التربوية للدكتور جواد رضازاده يزدلي من كتاب كشف المسار الذهبي للموهبة: معنى التعلم وبناء الشخصية والعلاقة بين المعرفة والنمو الإنساني.",
  "/ar/golden-talent/methodology/": "منهجية المسار الذهبي للموهبة: التقرير الذاتي والأداء والسجل والملاحظة والسياق، مع تعدد الأدلة وعدم اليقين والمراجعة المستمرة دون تصنيف من اختبار واحد.",
  "/ar/language-education/": "تعليم الإنجليزية في إطار اللسانيات التطبيقية: تقويم المواد والمناهج والمفردات واللغة الأكاديمية والتكنولوجيا، مع مراعاة خبرة المتعلم والسياق.",
  "/ar/publications/": "السجل العلمي للدكتور جواد رضازاده يزدلي، بما فيه دراسات تعليم الإنجليزية والمواد والتقويم، مع بيانات الدوريات ومعرفات DOI وروابط الهوية العلمية المتاحة.",
  "/ar/services/": "دليل الخدمات التعليمية والأكاديمية والمهنية للدكتور جواد رضازاده يزدلي: الاستشارات والبحث والتحرير والإرشاد وتنمية المعلمين، مع بيان النطاق والحدود.",
  "/ar/services/konkur_month/": "برنامج استشاري شهري لامتحان القبول الجامعي الإيراني: خطة ملائمة لوضع الطالب ومراجعة التقدم، مع تحديد جلسات المتابعة وشروط الحجز قبل التأكيد.",
  "/ar/teaching/": "خبرة الدكتور جواد رضازاده يزدلي في التدريس الجامعي للغة الإنجليزية واللسانيات التطبيقية والتقويم ومنهجية البحث والمناهج وتطوير المواد التعليمية.",
  "/en/shop/customer-policy/": "Review customer terms for physical books and professional services, including free book shipping, delivery estimates, cancellation, refunds and support.",
  "/en/shop/purchase-guide/": "Learn how to choose books and specialist services, verify payment through the official checkout, arrange free printed-book shipping and track your order.",
  "/fa/danesh-amoozan/": "درگاه دانش‌آموزان در اکوسیستم Golden Talent؛ آشنایی با شروع رایگان RCAS، مسیرهای مشاوره، ارزیابی و گزارش حرفه‌ای و برنامه‌ریزی رشد در BAHAR.",
  "/fa/shop/customer-policy/": "شرایط رسمی خرید کتاب و خدمات مشاوره: ارسال رایگان کتاب چاپی، زمان تقریبی تحویل، حقوق مشتری، لغو خدمات، بازپرداخت و پیگیری سفارش از مسیر رسمی.",
  "/fa/shop/purchase-guide/": "راهنمای خرید کتاب و خدمات تخصصی و VIP؛ بررسی دامنه و مبلغ، تأیید پرداخت بانکی، ارسال رایگان کتاب‌های چاپی و پیگیری سفارش با شناسه و ایمیل رسمی.",
  "/fa/vip/": "شش بسته اختصاصی مشاوره و راهبری تحصیلی، پژوهشی و سازمانی؛ بررسی دامنه، گزارش حرفه‌ای، بازبینی محدود، تعرفه‌های پیشنهادی و تفاوت با خدمات استاندارد.",
  "/journal/aims-scope/": "Explore JHELA’s scholarly scope in education, learning and assessment, including language education, teacher development, talent and educational technology.",
  "/journal/author-guidelines/": "JHELA’s founding author guidance for English-language manuscripts: research problems, literature, transparent methods, interpretation, limitations and implications.",
  "/journal/call-for-reviewers/": "JHELA invites qualified education researchers to express interest in its founding reviewer network, with scholarly fit, independence and conflicts reviewed before appointment.",
  "/journal/editorial-board/": "Explore JHELA’s founding editorial leadership, independent handling of conflicts and principles for appointing qualified editors through explicit acceptance.",
  "/journal/ethics/": "JHELA’s developing publication ethics framework addresses research integrity, authorship, conflicts of interest, participant protection and responsible AI use.",
  "/journal/fees/": "Review JHELA’s founding publication fee policy, including no submission fee, inaugural-issue waivers and the distinction between acceptance and future publication fees.",
  "/journal/founding-collaborators/": "JHELA invites academics to express interest in founding editorial and methodological collaboration, with scholarly fit, independence and explicit appointment.",
  "/journal/peer-review/": "JHELA’s planned double-anonymised external peer review includes editorial screening, qualified reviewers, methodological fit and independent conflict handling.",
  "/journal/reviewer-registration/": "Explore JHELA’s founding reviewer registration criteria, including explicit consent, documented expertise, manuscript matching and clear limits on public roles."
};
const reviewedShortTitles={
"/en/jrei/":"JREI | Iranian AI Solutions and Specialist Platforms",
"/en/my-path/":"Six Student Questions | Study and University Guidance",
"/en/rcas/":"RCAS | Free Reflective Educational Activity",
"/en/shop/authors/mehrab-mirkarimi/":"Mehrab Mirkarimi | 36-Year ELT MA Exam Collection",
"/en/shop/collectibles/websters-third-1981/":"Webster’s Third New International Dictionary | 2 Volumes",
"/fa/services/konkur_month/":"مشاوره کنکور یک‌ماهه | دکتر جواد رضازاده یزدلی",
"/fa/shop/authors/mehrab-mirkarimi/":"سید محراب میرکریمی | ۳۶ سال سؤالات کنکور ارشد آموزش زبان",

  "/en/books/how-languages-are-learned/": "How Languages Are Learned — Persian Edition (In Press)",
  "/fa/ketab-ha/how-languages-are-learned/": "چگونه زبان‌ها آموخته می‌شوند | در دست انتشار",
  "/journal/dashboard/": "JHELA Scholarly Dashboard | Authors and Reviewers",
  "/journal/roadmap/": "JHELA Roadmap | Scholarly Publishing and Indexing",
  "/en/services/golden_talent_premium/": "Golden Talent: Assessment, Parent Session and Pathway",
  "/ar/services/golden_talent_premium/": "Golden Talent: مراجعة شاملة وجلسة الوالدين وتقرير المسار",
  "/fa/services/golden_talent_premium/": "Golden Talent: ارزیابی جامع، جلسه والدین و گزارش مسیر"
};
// Reviewed routes are sourced from the actual release audit artifact.
// Never truncate substantive terms or change a news page. The optional
// author suffix may be removed from long secondary page titles; the
// visible H1, author identity, canonical and existing schema remain intact.
export function improveReviewedSnippet(p,html){
 if(/\/(?:akhbar|news-insights|news)\/|\/catalog\/news\//i.test(p))return html;
 const head=html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0];
 if(!head)return html;
 let next=head;
 const d=reviewedShortDescriptions[p];
 const desc=head.match(/<meta name="description" content="([^"]*)">/);
 if(d&&desc&&Array.from(decode(desc[1])).length<110){
  next=next.replace(desc[0],()=>'<meta name="description" content="'+esc(d)+'">');
  for(const k of ['og:description','twitter:description']){
   const tag=next.match(new RegExp('<meta (?:property|name)="'+k+'" content="([^"]*)">'));
   if(tag&&decode(tag[1])===decode(desc[1]))next=next.replace(tag[0],()=>tag[0].replace(tag[1],esc(d)));
  }
 }
 const title=head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
 if(title&&Array.from(decode(title[1])).length>60){
  const source=decode(title[1]).trim();
  let replacement=reviewedShortTitles[p];
  if(!replacement&&/^\/(?:fa|en|ar)\/.+\/$/.test(p)){
   const shortened=source.replace(/\s*\|\s*(?:Dr\.? Javad Rezazadeh Yazdeli|دکتر جواد رضازاده یزدلی|الدكتور جواد رضازاده يزدلي)$/u,'').trim();
   if(shortened!==source&&Array.from(shortened).length>=20&&Array.from(shortened).length<=60)replacement=shortened;
  }
  if(replacement){
   next=next.replace(title[0],()=>'<title>'+esc(replacement)+'</title>');
   for(const k of ['og:title','twitter:title']){
    const tag=next.match(new RegExp('<meta (?:property|name)="'+k+'" content="([^"]*)">'));
    if(tag&&decode(tag[1])===source)next=next.replace(tag[0],()=>tag[0].replace(tag[1],esc(replacement)));
   }
  }
 }
 return html.replace(head,()=>next);
}


// Localize editorial related-link text from the actual, verified destination
// H1. Preserve URLs and markup; never infer a translation from another locale.
export function localizeCatalogueRelatedLinks(out,p,html){
 const scope=p.match(/^\/(fa|en|ar)\/jrei\/catalog\/([a-z-]+)\/$/);
 if(!scope||scope[2]==='news'||!html.includes('data-jrei-public-centre="v1"'))return html;
 const lang=scope[1];
 const targetLabel=(route)=>{
  const safe=route.match(/^\/(fa|en|ar)\/(?:jrei\/catalog\/[a-z-]+|about)\/$/);
  if(!safe||safe[1]!==lang)return null;
  const file=path.join(out,route.slice(1),'index.html');
  if(!fs.existsSync(file))return null;
  const source=fs.readFileSync(file,'utf8');
  const head=source.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]||'';
  const canonical=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0])).find(m=>m.rel==='canonical')?.href;
  const robots=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0])).find(m=>m.name==='robots')?.content||'';
  if(canonical!==origin+route||/\bnoindex\b/i.test(robots))return null;
  if(attrs(source.match(/<html\b[^>]*>/i)?.[0]||'').lang!==lang)return null;
  const h1=[...source.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if(h1.length!==1)return null;
  const label=decode(h1[0][1].replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();
  return label&&label.length<=120?label:null;
 };
 return html.replace(/<aside\b[^>]*class="jr-related-links"[^>]*>[\s\S]*?<\/aside>/gi,aside=>aside.replace(/(<a\b[^>]*>)([^<]+)(<\/a>)/gi,(all,open,body,close)=>{
  const a=attrs(open),href=a.href||'';
  if(lang==='ar'&&href==='/fa/darbare-man/'&&a.hreflang==='fa'&&targetLabel('/ar/about/')){
   return open.replace('href="/fa/darbare-man/"','href="/ar/about/"').replace('hreflang="fa"','hreflang="ar"')+'السيرة العلمية'+close;
  }
  if(!href.startsWith('/'+lang+'/jrei/catalog/'))return all;
  const label=targetLabel(href);
  return label?open+esc(label)+close:all;
 }));
}

export function projectPublicPresentation(out,files){
 const maps=['sitemap-core.xml','sitemap-fa.xml','sitemap-en.xml','sitemap-ar.xml','sitemap-jrei.xml','sitemap-news.xml','sitemap-services.xml','journal/sitemap.xml'];
 const urls=new Set(maps.flatMap(f=>[...fs.readFileSync(path.join(out,f),'utf8').matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m=>m[1].trim())));
 const image=origin+'/assets/images/javad-rezazadeh-yazdeli-portrait-2026.webp';
 if(!fs.existsSync(path.join(out,'assets/images/javad-rezazadeh-yazdeli-portrait-2026.webp')))throw Error('Missing approved site identity image');
 let enhanced=0;
 for(const file of files){
  const rel=path.relative(out,file).replaceAll(path.sep,'/'),p=rel==='index.html'?'/':'/'+rel.replace(/index\.html$/,'');
  if(!urls.has(origin+p))continue;
  let html=fs.readFileSync(file,'utf8');
  let head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1]||'';
  let metas=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0]));
  const meta=(key,val)=>metas.find(m=>m[key]===val)?.content;
  if(/\bnoindex\b/i.test(meta('name','robots')||''))continue;
  const canon=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0])).find(m=>m.rel==='canonical')?.href;
  if(canon!==origin+p)continue;
  const reviewed=improveReviewedSnippet(p,improveCatalogueSnippet(p,applyReviewedPresentation(p,html)));
  if(reviewed!==html){html=reviewed;fs.writeFileSync(file,html,'utf8');
   head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1]||'';
   metas=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0]));
  }
  const title=head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim(),desc=meta('name','description');
  if(!title||!desc)continue;
  let tags='';
  for(const [k,v] of Object.entries({'og:type':'website','og:title':decode(title),'og:description':decode(desc),'og:url':canon,'og:image':image})){
   if(!meta('property',k))tags+='<meta property="'+k+'" content="'+esc(v)+'">';
  }
  if(!meta('name','twitter:card'))tags+='<meta name="twitter:card" content="summary">';
  if(!/<script\b[^>]*type=["']application\/ld\+json["']/i.test(head)){
   const l=attrs(html.match(/<html\b[^>]*>/i)?.[0]||'').lang;
   if(l&&['fa','en','ar'].includes(l)){
    const schema={"@context":"https://schema.org","@type":"WebPage","@id":canon+"#webpage",url:canon,name:decode(title),description:decode(desc),inLanguage:l,isPartOf:{"@id":origin+"/#website"}};
    tags+='<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>';
   }
  }
  if(/^\/(?:fa|en|ar)\/jrei(?:\/|$)/.test(p)&&html.includes('data-jrei-public-centre=')){
   const language=attrs(html.match(/<html\b[^>]*>/i)?.[0]||'').lang;
   const label={fa:'پرش به محتوای اصلی',en:'Skip to main content',ar:'انتقل إلى المحتوى الرئيسي'}[language];
   if(label)html=html.replace(/(<a\b[^>]*class="skip"[^>]*href="#main"[^>]*>)[\s\S]*?(<\/a>)/i,(_,a,z)=>a+label+z);
   fs.writeFileSync(file,html,'utf8');
  }
  const localized=localizeCatalogueRelatedLinks(out,p,html);
  if(localized!==html){html=localized;fs.writeFileSync(file,html,'utf8');}
  if(tags){html=html.replace(/<\/head\s*>/i,m=>tags+m);fs.writeFileSync(file,html,'utf8');enhanced++;}
 }
 return enhanced;
}

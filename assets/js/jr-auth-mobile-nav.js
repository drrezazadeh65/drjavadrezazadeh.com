/* Bilingual account navigation for login, registration and recovery routes. */
(()=>{'use strict';
const raw=location.pathname.replace(/index\.html$/,'');
const prefix='/drjavadrezazadeh.com/';
const path=raw.includes(prefix)?'/'+raw.split(prefix)[1]:raw;
const isFa=path.startsWith('/fa/');
const auth=/^\/(?:fa\/(?:login|register|bazyabi-hesab)|en\/(?:login|register|recover)|login|register|recover)\/$/.test(path);
if(!auth)return;
let nav=document.querySelector('.app-dock');
if(!nav){nav=document.createElement('nav');nav.className='app-dock';document.body.appendChild(nav);}
if(nav.dataset.jrAuthDockReady==='1')return;
const toggle=nav.querySelector('[data-nav-toggle]');
const icons={
home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M9 20v-6h6v6"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/>',
star:'<path d="m12 3 2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9z"/>',
news:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
book:'<path d="M4 5.5c3-1 5.5-.6 8 1v13c-2.5-1.6-5-2-8-1z"/><path d="M20 5.5c-3-1-5.5-.6-8 1v13c2.5-1.6 5-2 8-1z"/>',
user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-4 3-6 7-6s6.3 2 7 6"/>'
};
const tabs=isFa?[
['/fa/','خانه','home'],['/fa/moshavere-tahsili/','مشاوره','chat'],
['/fa/golden-talent/','Golden Talent','star'],['/fa/akhbar/','مطالب','news'],
['/fa/login/','حساب','user']
]:[
['/en/','Home','home'],['/en/about/','About','user'],
['/en/golden-talent/','Golden Talent','star'],['/en/research/','Research','book'],
['/en/login/','Account','user']
];
nav.querySelectorAll('a').forEach(a=>a.remove());
for(const [href,label,icon] of tabs){
const a=document.createElement('a');a.href=href;
a.innerHTML='<svg class="app-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[icon]+'</svg><span>'+label+'</span>';
if(icon==='user'&&href===(isFa?'/fa/login/':'/en/login/')){
a.classList.add('is-active');a.setAttribute('aria-current','page');a.dataset.jrNavGroup='account';
}
nav.insertBefore(a,toggle||null);
}
nav.setAttribute('aria-label',isFa?'منوی حساب کاربری':'Account navigation');
nav.dataset.jrAuthDockReady='1';
const sheet=document.querySelector('#mobile-app-menu .app-sheet-grid');
if(sheet&&!sheet.querySelector('[data-jr-auth-account]')){
const a=document.createElement('a');a.href=isFa?'/fa/login/':'/en/login/';
a.dataset.jrAuthAccount='1';a.innerHTML='<b>'+(isFa?'حساب مشتری':'Account')+'</b>';sheet.appendChild(a);
}
})();
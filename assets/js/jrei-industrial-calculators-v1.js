/* Local-only educational calculations. No network or storage. */
(function(){
'use strict';
const positive=n=>Number.isFinite(n)&&n>0;
const nonnegative=n=>Number.isFinite(n)&&n>=0;
const checked=n=>{if(!Number.isFinite(n))throw new RangeError('invalid');return n;};
const calc={
 oee:([planned,run,ideal,total,good])=>{if(![planned,run,ideal,total].every(positive)||!nonnegative(good)||run>planned||good>total||ideal*total>run)throw new RangeError('invalid');return [100*run/planned,100*ideal*total/run,100*good/total,100*ideal*good/planned];},
 waste:([input,waste])=>{if(!positive(input)||!nonnegative(waste)||waste>input)throw new RangeError('invalid');return [100*waste/input];},
 yarn:([value,unit])=>{if(!positive(value)||![0,1,2,3,4].includes(unit))throw new RangeError('invalid');const tex=[value,value/10,value/9,1000/value,590.541/value][unit];return [tex,10*tex,9*tex,1000/tex,590.541/tex];},
 twist:([turns,cm])=>{if(!nonnegative(turns)||!positive(cm))throw new RangeError('invalid');return [100*turns/cm,2.54*turns/cm];},
 grid:([width,length,cols,rows])=>{if(![width,length,cols,rows].every(positive))throw new RangeError('invalid');const x=width/100*cols,y=length/100*rows;return [width*length/10000,x,y,x*y];},
 energy:([kwh,kg])=>{if(!nonnegative(kwh)||!positive(kg))throw new RangeError('invalid');return [kwh/kg];}
};
if(typeof module==='object'&&module.exports){module.exports=calc;return;}
const format=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:4});
for(const form of document.querySelectorAll('form[data-jrei-calc]')){
 const out=form.querySelector('output');
 if(!out||!Object.hasOwn(calc,form.dataset.jreiCalc))continue;
 form.querySelector('button[type="submit"]').disabled=false;
 form.addEventListener('input',()=>{out.textContent='برای محاسبه، دکمه را بزنید.';});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const values=Array.from(form.querySelectorAll('[data-value]'),el=>{if(el.value.trim()==='')throw new RangeError('empty');return Number(el.value);});
   const result=calc[form.dataset.jreiCalc](values).map(checked);
   const labels=JSON.parse(form.dataset.labels);
   out.textContent=result.map((v,i)=>labels[i]+': '+format.format(v)).join(' | ');
  }catch(_){out.textContent='ورودی‌ها نامعتبر یا ناسازگارند؛ واحدها و حدود را بررسی کنید.';}
 });
}
})();

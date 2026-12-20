if(document.documentElement.hasAttribute('data-hub')){
 const homeLink=document.createElement('a')
 homeLink.href='/'
 homeLink.textContent='برگشت به خانه'
 homeLink.style.cssText='color:inherit;text-decoration:none;font-size:12px;padding:8px;white-space:nowrap'
 const attach=()=>{const el=document.querySelector('.brand');if(el&&!el.contains(homeLink))el.append(homeLink)}
 new MutationObserver(attach).observe(document.getElementById('head'),{childList:true})
}
const $=id=>document.getElementById(id), I=k=>icons[k], fa=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const J=jalaali, key=d=>{let {jy,jm,jd}=J.toJalaali(d);return jy*10000+jm*100+jd}
let today=key(new Date());const year=k=>Math.floor(k/10000),month=k=>Math.floor(k/100)%100
const months='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' '),cats=['کاری','شخصی','سلامتی','یادگیری'],themes=['آفتاب','جنگل','شب']
function date(k){let {gy,gm,gd}=J.toGregorian(year(k),month(k),k%100);return new Date(gy,gm-1,gd,12)}
function shift(k,n){let d=date(k);d.setDate(d.getDate()+n);return key(d)}
function fmt(k){return fa(k%100+' '+months[month(k)-1]+' '+year(k))}

const seq=n=>Array.from({length:n},(_,i)=>i), days=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'],wd=k=>(date(k).getDay()+1)%7
const pages=['نمای کلی','کارهای من','تقویم','پروژه‌ها','تمرکز','دفتر روزانه','گزارش‌ها'],symbols=['layout-dashboard','square-check-big','calendar-days','folders','timer','notebook-pen','chart-no-axes-column']
const colors=['#80adff','#ffad72','#c5a0ff','#53e0bb','#ff89ab'],statuses=['برای انجام','در حال انجام','انجام‌شده'],priorities=['عادی','متوسط','مهم']
function blank(){return {projects:[],tasks:[],notes:{},sessions:[],clock:{length:25,left:1500,end:0}}}
function loadPersonal(){
 try{
   const stored=localStorage.getItem('planner1')
   if(stored)return JSON.parse(stored)
   return JSON.parse(localStorage.getItem('orbit2'))?.spaces?.[0] ?? blank()
 }catch{return blank()}
}
let db=loadPersonal(),page=0,day=today,yr=year(today),project=-2,filter=-1,board=false,scope=0,monthFilter=0,chartSpan=7,query='',sort=0
let timeout
function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').hidden=true,3000)}
function localSave(){try{localStorage.planner1=JSON.stringify(db)}catch{toast('مرورگر اجازه ذخیره‌سازی نمی‌دهد')}}
const B=(fn,label='',icon='',cls='',hint=label)=>`<button type="button" class="${cls}" onclick="${fn}" aria-label="${hint}" title="${hint}">${icon?I(icon):''}${label}</button>`
const modal=$('modal'),row=(a,b='')=>`<div class="row">${a}${b}</div>`,flex=(...args)=>`<div class="flex">${args.join('')}</div>`
function pop(title,content){modal.className='';modal.removeAttribute('style');modal.innerHTML=row(`<h2>${title}</h2>`,B('modal.close()','','x','','بستن'))+content;if(!modal.open)modal.showModal()}
function menu(){document.body.classList.toggle(innerWidth<901?'open':'compact')}
const dot=p=>`<i class="dot" style="background:${colors[db.projects[p]?.c]||'#a3a8b7'}"></i>`
const byDay=k=>db.tasks.filter(t=>t.k===k),done=a=>a.filter(t=>t.status===2),pending=a=>a.filter(t=>t.status!==2)
const minutes=k=>db.sessions.filter(s=>s.k===k).reduce((a,s)=>a+s.min,0),empty=(s='کاری ثبت نشده')=>`<div class="empty">${s}</div>`
const opts=(a,v,start=0)=>a.map((x,i)=>`<option value="${i+start}" ${i+start===v?'selected':''}>${esc(x)}</option>`).join('')
function go(n,k=today,p=-2){page=n;day=k;project=p;filter=-1;scope=0;query='';yr=year(k);monthFilter=0;document.body.classList.remove('open');modal.close();render();scrollTo(0,0)}

const brand=`<div class="brand"><svg width="37" height="37" viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="2.8"><circle cx="21" cy="21" r="13"/><ellipse cx="21" cy="21" rx="21" ry="7" transform="rotate(-35 21 21)"/><circle fill="#ff6478" stroke="none" cx="30" cy="11" r="4.3"/></svg>پلنر</div>`
function render(){
document.body.dataset.page=page
$('side').innerHTML=pages.map((x,i)=>B('go('+i+')',`<span>${x}</span>`,symbols[i],page===i?'current':'',x)).join('')
$('head').innerHTML=row(flex(B('launcher()','','grip','glass','همه گزینه‌ها'),brand,page?'<b>'+pages[page]+'</b>':''),flex(B('searchBox()','','search','glass','جستجو'),B('alerts()','','bell','glass','سررسیدها'),B('settings()','','settings-2','glass','تنظیمات')))
$('view').innerHTML=[dashboard,tasks,calendar,projects,focusPage,journal,reports][page]()
tick()
}
function launcher(){
let actions=pages.map((s,i)=>B('go('+i+')',s,symbols[i],page===i?'active':'')).join('')
pop('فضای کار',`<div class="launcher">${actions}${B('edit()','کار جدید','plus')}${B('settings()','تنظیمات','settings-2')}</div>`)
place($('head').querySelector('button'))
}
function place(el){
modal.classList.add('floating')
if(innerWidth<640)return
let r=el.getBoundingClientRect(),w=modal.offsetWidth,h=modal.offsetHeight
modal.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+(r.width-w)/2))+'px'
modal.style.top=Math.max(12,Math.min(innerHeight-h-12,r.bottom+h+12<innerHeight?r.bottom+9:r.top-h-9))+'px'
}
function previewDay(k,el){
let a=byDay(k)
pop(days[wd(k)]+'، '+fmt(k),`<p>${fa(done(a).length+' از '+a.length)} کار انجام شده</p><div class="launcher choices">${B('edit(null,'+k+')','کار جدید','plus','accent')}${B('go(2,'+k+')','برنامه روز','calendar-days')}${B('go(5,'+k+')','دفتر روزانه','notebook-pen')}${B('go(0,'+k+')','نمای کلی','layout-dashboard')}</div>`)
place(el)
}
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
function showWeek(n){day=shift(day,n*7);render()}
function dashboard(){
let list=byDay(day),start=shift(day,-wd(day)),n=done(list).length
return `<div class="sky"><div><time id="wall" dir="ltr"></time>${B('monthPicker(this)',days[wd(day)]+'، '+fmt(day),'chevron-down','date')}</div></div>
<div class="week">${B('showWeek(-1)','','chevron-right','','هفته قبل')}${seq(7).map(i=>daySquare(shift(start,i),true)).join('')}${B('showWeek(1)','','chevron-left','','هفته بعد')}</div>
<div class="split"><section>${row(flex('<h2>'+(day===today?'کارهای امروز':'کارهای '+days[wd(day)])+'</h2>',`<span class="pill">${fa(n+' از '+list.length)}</span>`),flex(B('go(2,day)','','calendar-days','glass','برنامه روز'),B('edit()','کار جدید','plus','primary')))}
<div class="daily">${rows([...pending(list),...done(list)].slice(0,6))}</div>${row(B('go(1,day);scope=1;render()','همه کارهای روز','arrow-left','link'),B('go(5,day)','مرور روز','notebook-pen','link'))}</section>
<section class="insights">${timerCard()}${graph()}</section></div>`
}
function daySquare(k,week=false){
let a=byDay(k)
return `<button title="${fmt(k)}" class="square ${k===today?'today':''} ${k===day?'chosen':''}" onclick="previewDay(${k},this)" aria-label="${fmt(k)}">${week?'<small>'+days[wd(k)]+'</small>':''}<b>${fa(k%100)}</b><div>${[...new Set(a.map(t=>t.p))].slice(0,3).map(dot).join('')}</div></button>`
}
let pickMonth
function monthPicker(el,k=day){
pickMonth=k
pop(months[month(k)-1]+' '+fa(year(k)),`<div class="cal picker">${monthGrid(k,true)}</div>${row(B('changePick(-1)','','chevron-right','','ماه قبل'),B('go(0)','امروز'),B('changePick(1)','','chevron-left','','ماه بعد'))}`)
place(el)
}
function changePick(n){let a=pickMonth-pickMonth%100+1;monthPicker(document.querySelector('.date'),shift(a,n<0?-1:31))}
function monthGrid(k,compact=false){
let first=k-k%100+1
return days.map(x=>'<small>'+x.slice(0,1)+'</small>').join('')+'<span></span>'.repeat(wd(first))+seq(J.jalaaliMonthLength(year(k),month(k))).map(i=>compact?B('go(0,'+(first+i)+')',fa(i+1),'',first+i===day?'active':''):daySquare(first+i)).join('')
}
function calendar(){return heading('تقویم',days[wd(day)]+'، '+fmt(day))+`<div class="grid"><section class="card">${row('<h2>'+months[month(day)-1]+' '+fa(year(day))+'</h2>',controls('slide'))}<div class="cal">${monthGrid(day)}</div></section><section class="card">${row('<h2>'+fmt(day)+'</h2>',B('go(5,day)','دفتر روزانه','arrow-left','link'))}${timeline(byDay(day))}${byDay(day).filter(t=>!t.time).map(t=>B('edit('+db.tasks.indexOf(t)+')',esc(t.title))).join('')}</section></div>`}
function timerCard(){return `<section class="timer">${row(flex(I('timer'),'<h2>تمرکز</h2>'),B('go(4)','','arrow-up-left','','صفحه تمرکز'))}${row('<div class="digits" id="digits" dir="ltr"></div>',flex(B('play()','','','start','شروع یا توقف'),B('resetClock()','','rotate-ccw','reset','از نو')))}<small>امروز ${fa(minutes(today))} دقیقه تمرکز</small></section>`}

function heading(title,sub,buttons=B('edit()','کار جدید','plus','primary')){return row(`<div><h1>${esc(title)}</h1><p>${sub}</p></div>`,buttons)}
function graph(){
let nums=seq(chartSpan).map(i=>done(byDay(shift(today,-i))).length),max=Math.max(...nums,1)
return `<section class="card chart">${row('<h2>عملکرد من</h2>',B('chartSpan=chartSpan===7?14:7;render()',fa(chartSpan)+' روز اخیر','calendar-range','outline'))}
<div class="metric"><strong>${fa(nums.reduce((a,b)=>a+b))}</strong> کار انجام‌شده</div>
<div class="bars">${nums.map((n,i)=>`<button onclick="go(2,${shift(today,-i)})" title="${fmt(shift(today,-i))} · ${fa(n)} کار"><div><i style="height:${100*n/max}%"></i></div><small>${chartSpan===7?(i?days[wd(shift(today,-i))]:'امروز'):fa(shift(today,-i)%100)}</small></button>`).join('')}</div></section>`
}
function timeline(list){
return '<div class="timeline">'+list.filter(t=>t.time).sort((a,b)=>a.time.localeCompare(b.time)).map(t=>`<button onclick="edit(${db.tasks.indexOf(t)})"><time>${fa(t.time)}</time><span style="--c:${colors[db.projects[t.p]?.c]||'#677284'}"><b>${esc(t.title)}</b><small>${fa(t.duration)} دقیقه</small></span></button>`).join('')+'</div>'+(list.some(t=>t.time)?'':empty('برنامه زمان‌دار نداری'))
}
function rows(list,full=false){return list.map(t=>{
let i=db.tasks.indexOf(t)
return `<div class="task s${t.status}">${B('toggle('+i+')','',t.status===2?'check':'','check','تغییر وضعیت')}<button class="title" onclick="edit(${i})">${esc(t.title)}${full?'<small>'+fmt(t.k)+' · '+statuses[t.status]+'</small>':''}</button><span class="tag">${dot(t.p)}${esc(db.projects[t.p]?.name||'عمومی')}</span><span class="flag f${t.priority}" title="${priorities[t.priority]}">${I('flag')}</span><time>${fa(t.time||'—')}</time>${B('edit('+i+')','','ellipsis','','جزئیات')}</div>`}).join('')||empty()}
function toggle(i){if(modal.open)modal.close();let t=db.tasks[i];t.status=t.status===2?0:2;save();render()}


const select=(items,n,fn,start=0)=>`<select onchange="${fn}=+this.value;render()">${opts(items,n,start)}</select>`
function tasks(){
let list=db.tasks.filter(t=>(project===-2||project===t.p)&&(filter<0||filter===t.status)&&[true,t.k===day,t.k<today&&t.status!==2,t.k>today,t.priority===2][scope]).sort((a,b)=>sort?b.priority-a.priority:(a.status===2)-(b.status===2)||(a.status===2?b.k-a.k:a.k-b.k)||a.time.localeCompare(b.time))
return heading(db.projects[project]?.name||pages[1],fa(list.length)+' کار · '+fa(pending(list).length)+' باز')+`<div class="tools">${select(['همه پروژه‌ها','عمومی',...db.projects.map(x=>x.name)],project,'project',-2)}${select(['همه تاریخ‌ها',day===today?'امروز':fmt(day),'عقب‌افتاده','آینده','مهم'],scope,'scope')}${select(['همه وضعیت‌ها',...statuses],filter,'filter',-1)}${select(['ترتیب تاریخ','ترتیب اولویت'],sort,'sort')}${B('board=!board;render()',board?'فهرست':'برد',board?'list':'columns-3','outline')}</div>`+(board?`<div class="three">${statuses.map((x,j)=>`<section class="card"><h2>${x}</h2>${list.filter(t=>t.status===j).map(t=>`<div class="tile">${dot(t.p)} ${esc(t.title)}<small>${fmt(t.k)} · ${priorities[t.priority]}</small>${row(B('edit('+db.tasks.indexOf(t)+')','','pencil','','ویرایش'),B('advance('+db.tasks.indexOf(t)+')',statuses[(j+1)%3],'arrow-left','link'))}</div>`).join('')}</section>`).join('')}</div>`:`<section class="card">${rows(list,true)}</section>`)
}
function advance(i){let t=db.tasks[i];t.status=(t.status+1)%3;save();render()}
function fields(x,html){return `<label>${x}${html}</label>`}
function form(content,submit,del=''){
pop(submit.title||'جزئیات',`<form id="form">${content}${row('<button class="primary">ذخیره</button>',del?B(del,'حذف','trash-2','danger'):'')}</form>`)
$('form').onsubmit=e=>{e.preventDefault();if(submit(new FormData(e.target))===false)return;finish()}
}
function finish(){modal.close();save();render()}
function removeItem(i){if(confirm('این کار حذف شود؟')){db.tasks.splice(i,1);finish()}}
function edit(i,k=day){
let t=db.tasks[i]||{k:k,title:'',detail:'',status:0,priority:0,p:Math.max(-1,project),time:'',duration:30}
let submit=f=>{
let [y,m,d]=f.get('date').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).split('/').map(Number)
if(!J.isValidJalaaliDate(y,m,d)||y<1200||y>1600){modal.querySelector('[name=date]').setCustomValidity('تاریخ شمسی معتبر وارد کن');modal.querySelector('[name=date]').reportValidity();return false}
let x={k:y*10000+m*100+d,title:f.get('title').trim(),p:+f.get('p'),time:f.get('time'),duration:+f.get('duration'),priority:+f.get('priority'),status:+f.get('status'),detail:f.get('detail')}
if(i==null)db.tasks.push(x);else db.tasks[i]=x
}
submit.title=i==null?'کار جدید':'ویرایش کار'
form(fields('عنوان',`<input name="title" autofocus required pattern=".*\\S.*" maxlength="140" value="${esc(t.title)}">`)+flex(fields('پروژه',`<select name="p">${opts(['عمومی',...db.projects.map(p=>p.name)],t.p,-1)}</select>`),fields('تاریخ شمسی',`<input name="date" oninput="this.setCustomValidity('')" dir="ltr" required pattern="[0-9۰-۹]{4}/[0-9۰-۹]{1,2}/[0-9۰-۹]{1,2}" value="${year(t.k)}/${month(t.k)}/${t.k%100}">`))+flex(fields('ساعت',`<input type="time" name="time" value="${t.time}">`),fields('مدت به دقیقه',`<input name="duration" type="number" min="1" max="1440" required value="${t.duration}">`))+flex(fields('وضعیت',`<select name="status">${opts(statuses,t.status)}</select>`),fields('اولویت',`<select name="priority">${opts(priorities,t.priority)}</select>`))+fields('توضیحات',`<textarea name="detail">${esc(t.detail)}</textarea>`),submit,i==null?'':'removeItem('+i+')')
}
function projectEdit(i){
let p=db.projects[i]||{name:'',c:db.projects.length%5}
let submit=f=>{let x={name:f.get('name').trim(),c:+f.get('color')};if(i==null)db.projects.push(x);else db.projects[i]=x}
submit.title=i==null?'پروژه جدید':'ویرایش پروژه'
form(fields('نام پروژه',`<input autofocus name="name" required pattern=".*\\S.*" maxlength="40" value="${esc(p.name)}">`)+fields('رنگ',`<select name="color">${opts(['آبی','نارنجی','بنفش','سبز','صورتی'],p.c)}</select>`),submit,i==null?'':'dropProject('+i+')')
}
function dropProject(i){if(confirm('پروژه حذف شود؟ کارهای آن به عمومی منتقل می‌شوند.')){db.projects.splice(i,1);db.tasks.forEach(t=>{if(t.p===i)t.p=-1;else if(t.p>i)t.p--});project=-2;finish()}}
function projects(){return heading('پروژه‌ها',fa(db.projects.length)+' پروژه',B('projectEdit()','پروژه جدید','plus','primary'))+'<div class="three">'+db.projects.map((p,i)=>{
let a=db.tasks.filter(t=>t.p===i),n=done(a).length
return `<section class="card">${row(flex(dot(i),'<h2>'+esc(p.name)+'</h2>'),B('projectEdit('+i+')','','ellipsis','','ویرایش پروژه'))}<p>${fa(n+' از '+a.length)} کار انجام‌شده</p><div class="progress"><i style="width:${100*n/(a.length||1)}%;background:${colors[p.c]}"></i></div>${pending(a).slice(0,3).map(t=>B('edit('+db.tasks.indexOf(t)+')',esc(t.title),'','title')).join('')}${B('go(1,today,'+i+')','همه کارها','arrow-left','link')}</section>`}).join('')+'</div>'}
function controls(fn){return flex(B(fn+'(-1)','','chevron-right','outline','قبلی'),B('day=today;yr=year(today);monthFilter=0;render()','امروز','','outline'),B(fn+'(1)','','chevron-left','outline','بعدی'))}
function move(n){day=shift(day,n);render()}
function slide(n){day=shift(day-day%100+1,n<0?-1:31);day=day-day%100+1;render()}
function journal(){let list=byDay(day);return heading('دفتر روزانه',fmt(day),controls('move'))+`<div class="grid"><section class="card"><h2>مرور روز</h2><textarea class="note" oninput="db.notes[day]=this.value;save()" placeholder="امروز چه چیزی پیش رفت؟ فردا از کجا شروع می‌کنی؟">${esc(db.notes[day]||'')}</textarea><small>ذخیره خودکار</small></section><section class="card short"><h2>${fa(done(list).length)} کار انجام‌شده</h2>${rows(done(list))}<h2>باقی‌مانده</h2>${rows(pending(list))}${pending(list).length?B('carry()','انتقال باقی‌مانده به فردا','arrow-left','outline'):''}</section></div>`}
function carry(){if(confirm('کارهای باز به روز بعد منتقل شوند؟')){pending(byDay(day)).forEach(t=>t.k=shift(day,1));finish()}}
function resetClock(n=db.clock.length){db.clock={length:n,left:n*60,end:0};save();tick()}
function play(){let c=db.clock;if(c.end){c.left=Math.max(1,Math.ceil((c.end-Date.now())/1000));c.end=0}else c.end=Date.now()+c.left*1000;save();tick()}
function tick(){
let current=key(new Date());if(current!==today&&!modal.open){if(day===today)day=current;today=current;render();return}
let c=db.clock,v=c.end?Math.ceil((c.end-Date.now())/1000):c.left
if(v<=0){db.sessions.push({k:key(new Date(c.end)),min:c.length});resetClock();toast('جلسه تمرکز ثبت شد');render();return}
let text=[Math.floor(v/60),v%60].map(n=>String(n).padStart(2,'0')).join(':')

if($('wall'))$('wall').textContent=new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});if($('digits')){$('digits').textContent=text;let b=document.querySelector('.start');if(b.dataset.run!=String(!!c.end)){b.innerHTML=I(c.end?'pause':'play')+(c.end?'مکث':'شروع تمرکز');b.dataset.run=!!c.end}}
}
function focusPage(){return heading('تمرکز','مدت جلسه را قبل از شروع انتخاب کن',flex(...[15,25,50].map(n=>B('resetClock('+n+')',fa(n)+' دقیقه','',db.clock.length===n?'active':'outline'))))+`<div class="grid">${timerCard()}<section class="card"><h2>جلسه‌های اخیر</h2>${db.sessions.slice(-7).reverse().map(s=>row(fmt(s.k),'<b>'+fa(s.min)+' دقیقه</b>')).join('')||empty('هنوز جلسه‌ای ثبت نشده')}</section></div>`}
function changeYear(n){yr+=n;monthFilter=0;render()}
function reports(){
let a=db.tasks.filter(t=>year(t.k)===yr),nums=months.map((_,i)=>done(a).filter(t=>month(t.k)===i+1).length),list=done(a).filter(t=>!monthFilter||month(t.k)===monthFilter).sort((a,b)=>b.k-a.k)
return heading('گزارش سال '+fa(yr),'بر اساس تاریخ برنامه‌ریزی کارها',controls('changeYear'))+`<div class="three">${['انجام‌شده','کار باز','دقیقه تمرکز'].map((x,i)=>`<div class="card metric"><strong>${fa([done(a).length,pending(a).length,db.sessions.filter(s=>year(s.k)===yr).reduce((a,s)=>a+s.min,0)][i])}</strong> ${x}</div>`).join('')}</div><section class="card">${row('<h2>عملکرد ماهانه</h2>',B('annualDownload()','گزارش سال','download','outline'))}<div class="bars annual">${nums.map((n,i)=>`<button class="${monthFilter===i+1?'active':''}" onclick="monthFilter=${i+1};render()">${fa(n)}<div><i style="height:${100*n/Math.max(1,...nums)}%"></i></div><small>${months[i]}</small></button>`).join('')}</div></section><section class="card">${row('<h2>کارهای انجام‌شده</h2>',select(['کل سال',...months],monthFilter,'monthFilter'))}${rows(list,true)}</section>`
}
function download(name,text){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function annualDownload(){download(yr+'.txt','\ufeff'+[...new Set([...db.tasks.map(t=>t.k),...Object.keys(db.notes).map(Number),...db.sessions.map(s=>s.k)])].filter(k=>year(k)===yr).sort().map(k=>[fmt(k),fa(minutes(k))+' دقیقه تمرکز',...byDay(k).map(t=>statuses[t.status]+' · '+t.title+' · '+(db.projects[t.p]?.name||'عمومی')),db.notes[k]||''].join('\n')).join('\n\n'))}
function alerts(){pop('سررسیدها','<h3>عقب‌افتاده</h3>'+rows(pending(db.tasks).filter(t=>t.k<today),true)+'<h3>امروز</h3>'+rows(pending(byDay(today)),true))}
function searchBox(){pop('جستجو در کارها و دفتر روزانه','<input autofocus oninput="findItems(this.value)" placeholder="عبارت جستجو"><div id="results"></div>')}
function findItems(q){$('results').innerHTML=q?Object.keys(db.notes).filter(k=>db.notes[k].includes(q)).map(k=>B('go(5,'+Number(k)+')',fmt(+k),'notebook-pen')).join('')+rows(db.tasks.filter(t=>(t.title+t.detail).includes(q)),true):''}
function settings(){pop('تنظیمات و داده‌ها',accountTools()+B('download(\'planner.json\',JSON.stringify(db))','خروجی اطلاعات شخصی','download')+'<p>برای جستجو از Ctrl + K استفاده کن.</p>')}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchBox()}})
const hosted=document.documentElement.hasAttribute('data-server')
const authHeaders={'X-App':'Planner','Content-Type':'application/json'}
let version=0,unsent=null,busy=false,failed=false,ready=false
function save(){
 if(!ready)return
 if(!hosted){localSave();return}
 unsent=JSON.stringify(db)
 if(!busy&&!failed)flush()
}
function syncAlert(text,conflict){
 const warning=$('syncWarning')
 warning.hidden=false
 warning.innerHTML=text+B('exportUnsaved()','خروجی JSON')+(conflict?B('location.reload()','بارگذاری دوباره'):B('retrySync()','تلاش دوباره'))
}
function exportUnsaved(){download('Planner-unsaved.json',JSON.stringify(db))}
function retrySync(){failed=false;flush()}
async function flush(){
 if(busy)return
 busy=true
 try{
  while(unsent!==null){
   const snapshot=unsent
   const response=await fetch('./api/state',{method:'PUT',headers:authHeaders,body:'{"version":'+version+',"data":'+snapshot+'}'})
   if(!response.ok){
    failed=true
    syncAlert(response.status===409?'نسخه جدیدتری روی سرور هست. قبل از بازخوانی، تغییرات خودت را دانلود کن.':response.status===401?'نشست تمام شده. تغییرات را دانلود کن و دوباره وارد شو.':'ذخیره انجام نشد.',[401,409].includes(response.status))
    break
   }
   version=(await response.json()).version
   if(snapshot===unsent)unsent=null
   $('syncWarning').hidden=true
  }
 }catch{failed=true;syncAlert('ارتباط با سرور قطع شد.',false)}
 finally{busy=false}
}
function accountTools(){
 return hosted?'<p>داده‌ها روی سرور شخصی ذخیره می‌شوند.</p>'+B('logout()','خروج از حساب','arrow-left','outline'):'<p>داده‌ها فقط در این مرورگر ذخیره می‌شوند.</p>'
}
async function logout(){
 if(unsent!==null){alert('ابتدا تغییرات را ذخیره کن');return}
 const res=await fetch('./api/logout',{method:'POST',headers:authHeaders})
 if(res.ok)location.replace('/')
}
async function boot(){
 if(hosted){
  try{
   const r=await fetch('./api/state')
   if(r.status===401){location.reload();return}
   if(!r.ok)throw Error()
   let s=await r.json()
   version=s.version
   if(s.data)db=s.data
   else if(JSON.stringify(db)!==JSON.stringify(blank())&&confirm('اطلاعات قبلی همین مرورگر به سرور شخصی منتقل شود؟')){
    unsent=JSON.stringify(db);await flush()
   }else db=blank()
  }catch{$('view').textContent='خواندن اطلاعات سرور ممکن نشد. صفحه را دوباره بارگذاری کن.';return}
 }
 ready=true
 setInterval(tick,500);render();
}
document.body.insertAdjacentHTML('beforeend','<section hidden id="syncWarning" style="position:fixed;top:8px;left:5%;right:5%;background:#602333;padding:12px;border-radius:12px;z-index:99"></section>')
window.addEventListener('beforeunload',event=>{if(unsent!==null){event.preventDefault();event.returnValue=''}})
window.addEventListener('pageshow',e=>{if(hosted&&!document.documentElement.hasAttribute('data-hub')&&e.persisted&&unsent===null)location.reload()})
boot()

if(document.documentElement.hasAttribute('data-hub')){
 window.hubBusy=()=>!ready||busy||unsent!==null||modal.open
 window.hubSync=async revision=>{
   const canSync=()=>!window.hubBusy()&&!document.activeElement?.matches('textarea,input,select')
   if(!canSync()||revision<=version)return
   const response=await fetch('./api/state',{cache:'no-store'})
   if(!response.ok)return
   const next=await response.json()
   if(!canSync()||next.version<=version||!next.data)return
   db=next.data
   version=next.version
   render()
 }
}

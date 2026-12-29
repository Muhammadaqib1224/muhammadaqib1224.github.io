{
// menu on phones
const menu=document.querySelector('.menu'),links=document.getElementById('links');
const show=on=>{links.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)};
menu.onclick=()=>show(!links.classList.contains('open'));
links.onclick=e=>{if(e.target.closest('a'))show(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){show(false);menu.focus()}});

// mark the section on screen in the top bar
const here=new Map([...links.querySelectorAll('a[href^="#"]')].map(a=>[a.hash.slice(1),a]));
const seen=new IntersectionObserver(list=>{for(const x of list)if(x.isIntersecting){for(const a of here.values())a.removeAttribute('aria-current');here.get(x.target.id)?.setAttribute('aria-current','true')}},{rootMargin:'-40% 0px -55% 0px'});
document.querySelectorAll('main > section').forEach(s=>seen.observe(s));

// choose a kind of activity
const pick=document.getElementById('pick');
if(pick){
const rows=[...document.querySelectorAll('.acts li')],years=[...document.querySelectorAll('.year')],count=document.getElementById('count');
const choose=k=>{
for(const b of pick.children)b.setAttribute('aria-pressed',b.dataset.k===k);
let n=0;for(const r of rows){r.hidden=!!k&&r.dataset.k!==k;n+=!r.hidden}
for(const y of years)y.hidden=!y.querySelector('li:not([hidden])');
count.textContent=n+(n===1?' activity':' activities')+', newest first'};
pick.onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.k)};
}

// gallery: one photo, large, with its words
const shots=[...document.querySelectorAll('.set .wall a')];
if(shots.length){
const info=JSON.parse(document.getElementById('info').textContent),d=document.createElement('dialog'),icon=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
d.className='light';d.setAttribute('aria-label','Photo');
d.innerHTML=`<figure><img alt=""><figcaption aria-live="polite"></figcaption></figure><button type="button" class="prev" aria-label="Previous photo">${icon('M15 4l-8 8 8 8')}</button><button type="button" class="next" aria-label="Next photo">${icon('M9 4l8 8-8 8')}</button><button type="button" class="shut" aria-label="Close">${icon('M5 5l14 14M19 5L5 19')}</button>`;
document.body.append(d);
const im=d.querySelector('img'),cap=d.querySelector('figcaption'),N=shots.length;let at=0,pushed=false;
const see=i=>{const me=at=(i+N)%N,a=shots[me],t=a.querySelector('img'),[title,date,part]=info[a.dataset.n],full=new Image();
im.src=t.currentSrc||t.src;im.alt=t.alt;full.onload=()=>{if(at===me)im.src=full.src};full.src=a.href;
const b=document.createElement('b');b.textContent=a.querySelector('span').textContent;
cap.replaceChildren(b,...[title+(date?', '+date:''),part].map(x=>{const s=document.createElement('span');s.textContent=x;return s}));
for(const k of[1,-1])new Image().src=shots[(me+k+N)%N].href};
const url=()=>'#photo-'+shots[at].dataset.n,note=(how,u)=>{try{history[how](null,'',u)}catch{}};
const go=k=>{see(at+k);note('replaceState',url())};
const shut=()=>{if(pushed){pushed=false;history.back()}else note('replaceState','#'+shots[at].closest('.set').id);d.close();shots[at].scrollIntoView({block:'nearest',behavior:'instant'});shots[at].focus({preventScroll:true})};
document.querySelectorAll('.set .wall').forEach(w=>w.onclick=e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();see(shots.indexOf(a));pushed=true;note('pushState',url());d.showModal()});
d.querySelector('.prev').onclick=()=>go(-1);d.querySelector('.next').onclick=im.onclick=()=>go(1);d.querySelector('.shut').onclick=shut;
d.oncancel=e=>{e.preventDefault();shut()};
d.onkeydown=e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)};
let x0=null,y0=0;
d.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
d.addEventListener('touchend',e=>{if(x0===null)return;const x=e.changedTouches[0].clientX-x0,y=e.changedTouches[0].clientY-y0;if(Math.abs(x)>50&&Math.abs(x)>1.5*Math.abs(y))go(x<0?1:-1)},{passive:true});
// an address such as #photo-190 or #event-lqas25 opens that photo
const open=()=>{const [,kind,id]=/^#(photo|event)-(\w+)$/.exec(location.hash)||[],i=kind?shots.findIndex(a=>(kind==='photo'?a.dataset.n:a.dataset.e)===id):-1;
if(i<0){if(d.open){pushed=false;d.close()}return}
shots[i].scrollIntoView({block:'center',behavior:'instant'});see(i);if(!d.open)d.showModal()};
addEventListener('popstate',()=>{if(d.open&&!/^#photo-/.test(location.hash)){pushed=false;d.close()}});
addEventListener('hashchange',open);open()}
}

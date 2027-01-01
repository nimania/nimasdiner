// The owner's desk (/pending/): pick a finished text and read it from a teleprompter. Nothing is sent anywhere.
(()=>{
 const $=s=>document.querySelector(s),texts=JSON.parse($('#texts').textContent),tp=$('#tp'),stage=$('#stage'),col=$('#col'),fa=n=>Number(n).toLocaleString('fa-IR',{useGrouping:false});
 const paste=$('#paste');
 const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('pending:'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('pending:'+k,JSON.stringify(v))}catch{}};
 const set=Object.assign({wpm:130,size:matchMedia('(max-width:700px)').matches?34:52,width:1000,mirror:false},load('set',{}));
 let cur=null,run=false,last=0,pos=0,idle=0,count=0,timer=0,lock=null;
 const pasted=()=>{const ps=paste.value.replace(/\r/g,'').split(/\n\s*\n/).map(p=>p.replace(/\s*\n\s*/g,' ').trim()).filter(Boolean);return ps.length?{slug:'matn',title:'متن شما',paragraphs:ps}:null};
 paste.value=load('paste','');paste.oninput=()=>{save('paste',paste.value);save('at:matn',0)};$('#readPaste').onclick=e=>{if(!paste.value.trim()){e.preventDefault();paste.focus()}};
 const range=()=>Math.max(1,col.offsetHeight),speed=()=>range()*set.wpm/Math.max(1,cur.words)/60;
 const clock=s=>{s=Math.max(0,Math.round(s));return fa(Math.floor(s/60))+':'+fa(s%60).padStart(2,'۰')};
 const limit=()=>stage.scrollHeight-stage.clientHeight;
 function status(){const done=Math.min(1,stage.scrollTop/range());const all=cur.words/set.wpm*60;$('#left').textContent=clock((1-done)*all);$('#hl').textContent=clock((1-done)*all);$('#hg').textContent=clock(done*all);$('#hp').textContent=fa(Math.round(done*100))+'٪';$('#bar').style.width=done*100+'%'}
 function apply(){const keep=cur?stage.scrollTop/range():0;tp.style.setProperty('--size',set.size+'px');tp.style.setProperty('--width',set.width+'px');col.classList.toggle('mirror',set.mirror);$('#hud').classList.toggle('mirror',set.mirror);$('#mirror').setAttribute('aria-pressed',set.mirror);
  for(const k of ['wpm','size','width']){$('#'+k).value=set[k];$('#'+k+'V').textContent=fa(set[k])}
  save('set',set);if(cur){stage.scrollTop=pos=keep*range();status()}}
 function controls(show){tp.classList.toggle('quiet',!show);clearTimeout(idle);if(show&&run)idle=setTimeout(()=>controls(false),2200)}
 async function awake(on){try{if(on&&navigator.wakeLock)lock=await navigator.wakeLock.request('screen');else{await lock?.release();lock=null}}catch{}}
 function stop(){run=false;clearInterval(timer);count=0;$('#count').textContent='';$('#play').textContent='شروع';awake(false);controls(true);if(cur)save('at:'+cur.slug,stage.scrollTop/range())}
 function go(){count=0;$('#count').textContent='';run=true;pos=stage.scrollTop;last=performance.now();awake(true);controls(false);requestAnimationFrame(tick)}
 function start(){if(run||count)return stop();if(stage.scrollTop>=limit()-2)stage.scrollTop=0;$('#play').textContent='توقف';
  if(stage.scrollTop>range()*.01)return go();
  count=3;$('#count').textContent=fa(count);controls(false);timer=setInterval(()=>{if(--count>0)$('#count').textContent=fa(count);else{clearInterval(timer);go()}},1000)}
 function tick(t){if(!run)return;const d=Math.min(.1,(t-last)/1000);last=t;if(Math.abs(stage.scrollTop-pos)>3)pos=stage.scrollTop;pos+=speed()*d;stage.scrollTop=pos;status();if(pos>=limit())return stop();requestAnimationFrame(tick)}
 function jump(dir){const line=stage.scrollTop+stage.clientHeight*.28,ps=[...col.children],tops=ps.map(p=>p.offsetTop),i=tops.reduce((a,y,n)=>y<=line+4?n:a,0),n=Math.min(ps.length-1,Math.max(0,i+dir));stage.scrollTop=pos=Math.max(0,tops[n]-stage.clientHeight*.28);status()}
 function open(slug){if(cur)stop();cur=slug==='matn'?pasted():texts.find(x=>x.slug===slug);if(!cur)return close();const at=load('at:'+slug,0);cur.words=cur.paragraphs.join(' ').split(/\s+/).length;
  col.replaceChildren(...cur.paragraphs.map(t=>{const p=document.createElement('p');p.textContent=t;return p}));$('#name').textContent=cur.title;document.body.classList.add('reading');tp.hidden=false;apply();
  stop();stage.focus();document.fonts.ready.then(()=>{if(cur?.slug===slug&&!run){stage.scrollTop=pos=at>.99?0:at*range();status();save('at:'+slug,at)}})}
 function close(){if(cur)stop();cur=null;tp.hidden=true;document.body.classList.remove('reading');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
 const route=()=>{const s=decodeURIComponent(location.hash.slice(1));s&&s!=='sujeh'?open(s):close()};
 const full=()=>document.fullscreenElement?document.exitFullscreen().catch(()=>{}):document.documentElement.requestFullscreen?.().catch(()=>{});
 const step=(k,d)=>{const i=$('#'+k);set[k]=Math.min(+i.max,Math.max(+i.min,set[k]+d));apply();controls(true)};
 const restart=()=>{stop();stage.scrollTop=pos=0;status();save('at:'+cur.slug,0)};
 for(const k of ['wpm','size','width'])$('#'+k).oninput=e=>{set[k]=+e.target.value;apply();controls(true)};
 $('#play').onclick=start;$('#again').onclick=restart;$('#full').onclick=full;$('#mirror').onclick=()=>{set.mirror=!set.mirror;apply()};$('#back').onclick=()=>{location.hash='';};
 stage.onclick=start;stage.onscroll=()=>{if(cur&&!run)status()};tp.onmousemove=()=>controls(true);tp.addEventListener('focusin',e=>{if(e.target!==stage)controls(true)});addEventListener('resize',()=>cur&&apply());addEventListener('hashchange',route);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)stop()});
 addEventListener('keydown',e=>{if(!cur||e.ctrlKey||e.metaKey||e.altKey)return;const onControl=e.target.closest?.('button,input');if(onControl&&[' ','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  const f={' ':start,ArrowUp:()=>step('wpm',5),ArrowDown:()=>step('wpm',-5),'+':()=>step('size',2),'=':()=>step('size',2),'-':()=>step('size',-2),ArrowLeft:()=>jump(1),PageDown:()=>jump(1),ArrowRight:()=>jump(-1),PageUp:()=>jump(-1),Home:restart,f:full,F:full,m:()=>$('#mirror').click(),M:()=>$('#mirror').click(),Escape:()=>{if(!document.fullscreenElement)location.hash=''}}[e.key];
  if(f){e.preventDefault();f()}});
 document.querySelectorAll('[data-ask]').forEach(a=>a.addEventListener('click',()=>{navigator.clipboard?.writeText(a.dataset.ask).then(()=>{(a.closest('[data-topic]')?.querySelector('.why')||$('#asked')).textContent='Claude در صفحهٔ تازه باز شد. اگر پیام خودش در کادر نیامده بود، همان‌جا بچسبانید؛ متنش کپی شده است.'},()=>{})}));
 // Topics: «فعلاً نه» hides one in this browser only; outdated ones disappear by date.
 const T=[...document.querySelectorAll('[data-topic]')],un=$('#unskip'),today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Tehran'});
 const topics=()=>{const no=load('skip',[]);let n=0,k=0;T.forEach(t=>{const old=t.dataset.until<today,out=no.includes(t.dataset.topic);t.hidden=old||out;n+=!t.hidden;k+=out&&!old});$('#notopic').hidden=n>0;un.hidden=!k};
 T.forEach(t=>t.querySelector('.skip').onclick=()=>{save('skip',[...new Set([...load('skip',[]),t.dataset.topic])]);topics()});un.onclick=()=>{save('skip',[]);topics()};topics();
 route();
})();

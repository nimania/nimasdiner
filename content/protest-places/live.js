// «میدان زنده»: one place, many years. Every dot is ten people; state depends only on time T, so it can be scrubbed.
function livePlace(root,d,onOpen){
 const q=s=>root.querySelector(s),cv=q('canvas'),rg=q('input[type=range]'),pb=q('[data-play]'),E=d.events,P=d.plan;
 const fa=v=>String(v).replace(/\d/g,x=>'۰۱۲۳۴۵۶۷۸۹'[x]),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ez=v=>1-Math.pow(1-cl(v),3);
 let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 // timeline
 const SEG=[];let end=0;const add=(k,i,len)=>{SEG.push({k,i,a:end,b:end+=len})};
 E.forEach((e,i)=>{add('hold',i,e.crowd?3.8:e.long?3.4:2.4);const n=E[i+1];if(n)add('move',i,i===d.silence?6:cl((n.year-e.year)*.07,.7,1.3))});add('last',E.length-1,7);
 // standing room, nearest to the gate first
 const inP=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
 const near=(x,y,l,w)=>{for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[c,e]=l[i],L=(c-a)**2+(e-b)**2,t=cl(((x-a)*(c-a)+(y-b)*(e-b))/L);if(Math.hypot(x-a-t*(c-a),y-b-t*(e-b))<w/2)return true}return false};
 const R=[],[X0,Y0,VW,VH]=P.box,g=P.step;
 for(let y=Y0-20,r=0;y<Y0+VH+20;y+=g*.87,r++)for(let x=X0-20+(r%2)*g/2;x<X0+VW+20;x+=g){const jx=x+(rnd()-.5)*1.6,jy=y+(rnd()-.5)*1.6;let s=inP(jx,jy,P.square)?-1:-2;if(s<-1)P.streets.forEach((t,k)=>{if(s<-1&&near(jx,jy,t.line,t.width-6))s=k});if(s>-2){const k=s<0?Math.floor(rnd()*P.streets.length):s,l=P.streets[k].line,o=(rnd()-.5)*(P.streets[k].width-10);R.push({x:jx,y:jy,k:Math.hypot(jx-P.gate[0],jy-P.gate[1])+rnd()*26,s:[l[0][0]+o,l[0][1]+o],m:s<0?[l[l.length-1][0]+o*.6,l[l.length-1][1]+o*.6]:null,w:rnd()})}}
 R.sort((a,b)=>a.k-b.k);
 const at=(o,p)=>{if(p>=1)return[o.x,o.y];if(!o.m)return[o.s[0]+(o.x-o.s[0])*p,o.s[1]+(o.y-o.s[1])*p];return p<.62?[o.s[0]+(o.m[0]-o.s[0])*p/.62,o.s[1]+(o.m[1]-o.s[1])*p/.62]:[o.m[0]+(o.x-o.m[0])*(p-.62)/.38,o.m[1]+(o.y-o.m[1])*(p-.62)/.38]};
 let W=0,H=0,S=1,x=null;const px=v=>(v-X0)*S,py=v=>(v-Y0)*S;
 function fit(){const D=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=W*VH/VW;S=W/VW;cv.width=Math.round(W*D);cv.height=Math.round(H*D);x=cv.getContext('2d');x.setTransform(D,0,0,D,0,0)}
 const path=p=>{x.beginPath();p.forEach((v,i)=>x[i?'lineTo':'moveTo'](px(v[0]),py(v[1])));x.closePath()};
 const line=(l,w,c)=>{x.beginPath();l.forEach((v,i)=>x[i?'lineTo':'moveTo'](px(v[0]),py(v[1])));x.lineWidth=w*S;x.strokeStyle=c;x.lineJoin=x.lineCap='round';x.stroke()};
 function label(t,p,c,z=13){x.font='600 '+Math.max(12,z*Math.min(1.1,S+.25))+'px Vazirmatn,Tahoma,sans-serif';x.textAlign='center';x.fillStyle=c;x.direction='rtl';x.fillText(t,px(p[0]),py(p[1]))}
 function crowd(lo,hi,u,out,col){const n=Math.min(R.length,Math.round(hi/10)),a=Math.round(lo/10),z=Math.max(1.7,3*S);
  for(const solid of[1,0]){x.fillStyle=col||'#ffc95c';x.globalAlpha=(solid?1:.42)*(1-ez(out));for(let i=solid?0:a;i<(solid?Math.min(a,n):n);i++){const o=R[i],p=ez((u-o.w*.9)/1.9);if(p<=0)continue;const v=at(o,p);x.fillRect(px(v[0])-z/2,py(v[1])-z/2,z,z)}}x.globalAlpha=1}
 function unknown(u,out){const n=70;x.save();x.globalAlpha=.9*cl(u/.8)*(1-ez(out));x.setLineDash([5,6]);x.lineWidth=2;x.strokeStyle='#ffc95c';x.beginPath();x.ellipse(px(P.gate[0]-n),py(P.gate[1]+45),62*S,46*S,0,0,7);x.stroke();x.restore()}
 const on=(b,y,T,s)=>b.lit.some(([p,r])=>{const v=s.k==='move'?s.i+(T-s.a)/(s.b-s.a)*.999:s.i;return v>=p&&v<r});
 function draw(T){
  if(!x||cv.clientWidth!==W)fit();const s=SEG.find(v=>T<v.b)||SEG[SEG.length-1],e=E[s.i],u=T-s.a,f=(T-s.a)/(s.b-s.a);
  x.fillStyle='#131416';x.fillRect(0,0,W,H);
  for(const t of P.streets)line(t.line,t.width,'#26282c');path(P.square);x.fillStyle='#26282c';x.fill();
  for(const b of P.buildings){if(b.from!==undefined&&s.i<b.from)continue;const l=on(b,0,T,s);if(l){x.shadowColor='#ffd98a';x.shadowBlur=26*S}path(b.shape);x.fillStyle=l?'#d9b872':'#1e2023';x.fill();x.shadowBlur=0;x.lineWidth=1.2;x.strokeStyle=l?'#ffe5ae':'#4a4d54';x.stroke();label(b.name,b.at,l?'#1b1508':'#8f939a')}
  for(const t of P.streets)if(t.name)label(t.name,t.at,'#8f939a',12);
  if(s.k==='last'){let n=0;const G=d.eras;const tot=E.map((v,i)=>[v,i]).filter(v=>v[0].crowd&&v[0].crowd[0]);const z=Math.max(1.7,3*S);for(const[v]of tot){const c=G.find(r=>v.year<=r[0])[1],m=Math.round(v.crowd[0]/10);x.fillStyle=c;for(let j=0;j<m&&n<R.length;j++,n++){const o=R[n],p=ez((u-o.w*.9)/1.9);if(p<=0)continue;const w=at(o,p);x.fillRect(px(w[0])-z/2,py(w[1])-z/2,z,z)}}}
  else{const out=s.k==='move'?cl(u/.6):0,uu=s.k==='move'?9:u;if(e.crowd)crowd(e.crowd[0],e.crowd[1],uu,out);else if(e.kind==='street')unknown(uu,out);
   if(s.k==='hold'){if(e.fx==='flash'&&!calm){x.fillStyle='rgba(255,244,220,'+.6*Math.max(0,1-u/1.1)+')';x.fillRect(0,0,W,H)}
    if(e.fx==='fire'){const b=P.buildings[0].at,r=(90+8*Math.sin(u*5))*S,gr=x.createRadialGradient(px(b[0]),py(b[1]),0,px(b[0]),py(b[1]),r);gr.addColorStop(0,'rgba(255,120,40,.75)');gr.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=gr;x.fillRect(0,0,W,H)}
    if(e.kind==='armed'&&!e.fx){x.strokeStyle='rgba(255,255,255,'+(1-f)+')';x.lineWidth=2;x.beginPath();x.arc(px(P.gate[0]+12),py(P.gate[1]),(12+f*70)*S,0,7);x.stroke()}
    if(e.fx==='mark'){x.fillStyle='#fff';x.beginPath();x.arc(px(P.center[0]),py(P.center[1]),6*S+1,0,7);x.fill()}}}
  words(s,e,f)}
 let last='';
 function words(s,e,f){const n=E[s.i+1],y=s.k==='move'?Math.round(e.year+(n.year-e.year)*f):e.year,k=s.k+s.i;
  q('[data-year]').textContent=s.k==='last'?fa(E[0].year)+(d.places?' تا '+fa(E[d.deathAt].year):' تا امروز'):fa(y);q('[data-year]').classList.toggle('sm',s.k==='last');
  if(k!==last&&!(s.k==='move'&&s.i!==d.silence)){last=k;const t=s.k==='last'?d.closing:s.k==='move'?d.quiet:[e.title,e.say||''],c=s.k==='hold'?(e.crowd?e.crowd[2]:e.kind==='street'?'تعداد جمعیت معلوم نیست.':''):s.k==='last'?d.sum:'';
   q('[data-title]').textContent=t[0];q('[data-say]').textContent=t[1];q('[data-count]').textContent=c;const o=q('[data-open]');o.hidden=s.k!=='hold';o.dataset.open=s.i}
  if(document.activeElement!==rg||run)rg.value=T/end*1000;rg.setAttribute('aria-valuetext','سال '+fa(y))}
 let F='';const ok=i=>!F||E[i].kind===F,skip=t=>{for(;;){const s=SEG.find(v=>t<v.b);if(!s||s.k==='last'||ok(s.i))return t;t=s.b+1e-6}};
 let T=calm?end:0,run=false,raf=0,t0=0,touched=false;
 const btn=()=>{pb.textContent=run?'توقف':T>=end-.01?'پخش دوباره':T>0?'ادامهٔ پخش':'پخش'};
 const tick=n=>{raf=0;if(!run)return;T=Math.min(end-.001,skip(T+Math.min(.1,(n-t0)/1000)));t0=n;draw(T);if(T>=end-.01){run=false;T=end;btn();return}raf=requestAnimationFrame(tick)};
 const play=()=>{if(T>=end-.01)T=skip(0);run=true;btn();t0=performance.now();raf=raf||requestAnimationFrame(tick)},stop=()=>{run=false;btn()};
 const go=t=>{T=cl(t,0,end-.001);draw(T);btn()};
 pb.onclick=()=>{touched=true;run?stop():play()};
 rg.oninput=()=>{touched=true;stop();go(skip(rg.value/1000*end))};
 root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{touched=true;stop();const h=SEG.filter(v=>v.k==='last'||v.k==='hold'&&ok(v.i)),i=h.findIndex(v=>T<v.b),c=i<0?h.length-1:(T<h[i].a&&+b.dataset.step>0?i-1:i),v=h[cl(c+ +b.dataset.step,0,h.length-1)];go(Math.min(v.b-.05,v.a+3))});
 q('[data-open]').onclick=ev=>onOpen(+ev.currentTarget.dataset.open);
 if('IntersectionObserver'in window)new IntersectionObserver(v=>{const s=v[0].isIntersecting;if(s&&!touched&&!calm&&!run&&T===0)play();else if(!s&&run)stop(),touched=true},{threshold:.35}).observe(cv);
 addEventListener('resize',()=>{fit();draw(Math.min(T,end-.001))});document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)stop()});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>draw(Math.min(T,end-.001)));
 draw(Math.min(T,end-.001));btn();const only=k=>{F=k;if(calm&&!k)return;const t=skip(k?0:T);T=Math.min(t,end-.001);draw(T);btn()};
 return{go,stop,end,SEG,only,cap:R.length}
}

// «نقشهٔ زندگی»: a camera follows one person over the map; every place he worked in stays lit.
// Only the drawing is here. The clock, buttons and words are the shared tail of live.js.
function livePlace(root,d,onOpen){
 const q=s=>root.querySelector(s),cv=q('canvas'),rg=q('input[type=range]'),pb=q('[data-play]'),E=d.events,PL=d.places,R=[];
 const fa=v=>String(v).replace(/\d/g,x=>'۰۱۲۳۴۵۶۷۸۹'[x]),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,io=v=>(v=cl(v),v*v*(3-2*v));
 const SEG=[];let end=0;const add=(k,i,len)=>{SEG.push({k,i,a:end,b:end+=len})};
 E.forEach((e,i)=>{add('hold',i,i===d.deathAt?6:3.2);const n=E[i+1];if(n)add('move',i,n.cam!==e.cam?1.9:n.at!==e.at?1:.5)});add('last',E.length-1,9);
 const land=d.prov.map(v=>new Path2D(v));
 let W=0,H=0,x=null;const RT=712/825;
 function fit(){const D=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=W*RT;cv.width=Math.round(W*D);cv.height=Math.round(H*D);x=cv.getContext('2d');x.setTransform(D,0,0,D,0,0)}
 fit();
 const mix=(a,b,f)=>{const w=a[2]*Math.pow(b[2]/a[2],f),g=Math.abs(a[2]-b[2])<1?f:(a[2]-w)/(a[2]-b[2]);return[a[0]+(b[0]-a[0])*g,a[1]+(b[1]-a[1])*g,w]};
 function draw(T){
  const s=SEG.find(v=>T<v.b)||SEG[SEG.length-1],f=cl((T-s.a)/(s.b-s.a)),e=E[s.i],n=E[s.i+1],C=d.cams;
  const cam=s.k==='move'?mix(C[e.cam],C[n.cam],io(f)):s.k==='last'?(f<.12?mix(C[e.cam],C.iran,io(f/.12)):mix(C.iran,C[d.endCam||'tehran'],io((f-.5)/.3))):C[e.cam];
  const S=W/cam[2],px=v=>(v-cam[0])*S+W/2,py=v=>(v-cam[1])*S+H/2,city=cl((190-cam[2])/90),dead=s.i>d.deathAt||s.i===d.deathAt&&s.k!=='hold';
  x.clearRect(0,0,W,H);x.fillStyle='#131416';x.fillRect(0,0,W,H);
  x.save();x.translate(W/2-cam[0]*S,H/2-cam[1]*S);x.scale(S,S);x.lineWidth=1/S;x.fillStyle='#212529';x.strokeStyle='#3d434c';land.forEach(p=>{x.fill(p);x.stroke(p)});x.restore();
  // the road he took between cities
  const cty=p=>PL[p][3]===2?'tehran':p,seq=[];const went=i=>!d.went||i<=d.deathAt&&d.went.includes(cty(E[i].at));for(let i=0;i<=s.i;i++){if(!went(i))continue;const c=cty(E[i].at);if(seq[seq.length-1]!==c)seq.push(c)}
  const arc=(a,b,t,w,o)=>{const[ax,ay]=[px(PL[a][1]),py(PL[a][2])],[bx,by]=[px(PL[b][1]),py(PL[b][2])],mx=(ax+bx)/2-(by-ay)*.14,my=(ay+by)/2+(bx-ax)*.14,k=40;x.strokeStyle='rgba(240,182,74,'+o+')';x.lineWidth=w;x.beginPath();for(let i=0;i<=k*t;i++){const u=i/k,X=(1-u)**2*ax+2*u*(1-u)*mx+u*u*bx,Y=(1-u)**2*ay+2*u*(1-u)*my+u*u*by;x[i?'lineTo':'moveTo'](X,Y)}x.stroke()};
  const thin=1-city;if(thin>.02){for(let i=1;i<seq.length;i++)arc(seq[i-1],seq[i],1,1.2,.28*thin);if(s.k==='move'&&cty(e.at)!==cty(n.at)&&went(s.i)&&went(s.i+1))arc(cty(e.at),cty(n.at),io(f),2.4,.95)}
  const lit={};for(let i=0;i<=s.i;i++)lit[E[i].at]=lit[cty(E[i].at)]=1;const now=s.k==='hold'?e.at:s.k==='move'&&f>.8?n.at:null;if(now&&s.k==='move')lit[now]=lit[cty(now)]=1;
  const beat=calm?0:.5+.5*Math.sin(T*3),big=W>520,boxes=[];
  // the current place is named first; a name that would cover another one is left out
  for(const k of Object.keys(PL).sort((a,b)=>(b===now)-(a===now))){const[name,X,Y,lv]=PL[k],a=lv===2?city:k==='tehran'?(now==='tehran'?1:1-city):1,on=lit[k],cur=k===now||lv===1&&city<.5&&now&&cty(now)===k,X0=px(X),Y0=py(Y);
   if(a<.03||cam[2]>1800&&k!==now&&k!=='tehran'||s.k==='last'&&k===E[d.deathAt].at||(!on&&lv===2)||(!on&&!PL[k][4])||X0<-80||X0>W+80||Y0<-60||Y0>H+60)continue;
   x.globalAlpha=a;if(on){const r=(cur?46+10*beat:lv===2?30:26)*(big?1:.75),g=x.createRadialGradient(X0,Y0,0,X0,Y0,r);g.addColorStop(0,cur?'rgba(255,214,130,.85)':'rgba(240,182,74,.5)');g.addColorStop(1,'rgba(240,182,74,0)');x.fillStyle=g;x.fillRect(X0-r,Y0-r,2*r,2*r)}
   x.fillStyle=on?cur?'#fff':'#ffd37a':'#5d636c';x.beginPath();x.arc(X0,Y0,on?cur?6:4.5:3,0,7);x.fill();
   x.font=(cur?'700 ':'500 ')+(big?cur?19:16:cur?15:13)+'px Estedad,Vazirmatn,Tahoma,sans-serif';x.textAlign='center';x.direction='rtl';x.lineWidth=5;x.strokeStyle='rgba(19,20,22,.85)';x.lineJoin='round';const y=Y0+(big?30:24),hw=x.measureText(name).width/2+3,hh=big?11:9;if(!boxes.some(b=>Math.abs(b[0]-X0)<b[2]+hw&&Math.abs(b[1]-y)<b[3]+hh)){boxes.push([X0,y,hw,hh]);x.strokeText(name,X0,y);x.fillStyle=on?cur?'#fff':'#f0dcb0':'#8b9098';x.fillText(name,X0,y)}x.globalAlpha=1}
  if(s.k==='hold'&&s.i===d.deathAt&&!calm){x.fillStyle='rgba(0,0,0,'+.6*Math.sin(Math.PI*f)+')';x.fillRect(0,0,W,H)}
  words(s,e,f)}

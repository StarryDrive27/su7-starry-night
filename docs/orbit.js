"use strict";
// The lens moves around the installation. The sky is periodic, the car is on the near plane.
const dome={velocity:0,last:0,lampStart:0,carLight:1,manual:-9,ratio:1,goal:1,az:0,frames:0,measured:0,started:0,stalls:0,particles:0,spent:0,load:1,plates:new WeakMap()};
function orbitReset(){dome.tour=null;dome.velocity=0;dome.ratio=dome.goal=1;dome.manual=-9;pitch=yaw=0;screenLens.reset()}
function orbitDrag(dx,dy){
 const now=performance.now(),delta=dx*TAU/max(465,W*.86);
 dome.velocity=lerp(dome.velocity,clamp(delta*1000/max(10,now-dome.last),-4,4),.46);
 dome.last=now;dome.manual=wall;
 yaw+=delta;pitch=clamp(pitch+dy/H*1.7,-.47,.95);
 if(film.body>.999&&film.tree>.999&&!hold.open&&!s.mode&&fx===-1&&film.on&&wall-showStart>16){
  film.on=false;lens.free=false;lens.focus=1;film.tree=film.body=1;film.dusk=0;film.iris=0
 }
}
function orbitTick(dt,now){
 dome.mark=performance.now();
 if(dome.sampling){
  const a=dome.sampling;
  if(!a.t0)a.t0=now;
  else {a.n++;a.cost+=dome.cost||0;if(now-a.t0>4200){
   $('meter').textContent='采样完成 · '+(1000*a.n/(now-a.t0)).toFixed(1)+' fps  ·  绘制 '+(a.cost/a.n).toFixed(1)+' ms  ·  '+(dome.engine||'')+' '+dome.particles+' 粒子';
   dome.sampling=null;dome.done=now+5000
  }}
 }
 if(dome.tour){
   const p=clamp((wall-dome.tour.start)/12);
   yaw=dome.tour.yaw+TAU*smooth(p);
   if(p===1){yaw=dome.tour.yaw;dome.tour=null}
 }
 if(!touches.size){
  if(now-dome.last>120&&now-dome.last<120+dt*1000&&abs(dome.velocity)<.15)dome.velocity=0;
  if(abs(dome.velocity)>.008){yaw+=dome.velocity*dt;dome.velocity*=Math.exp(-5.6*dt)}
 }
 dome.ratio=lerp(dome.ratio,dome.goal,1-Math.exp(-dt*13));
 dome.az=yaw%TAU;
 screenLens.tick(dt);
 const theta=cos(dome.az),back=!!s.rear!==(theta<0);
 if(back!==rearView){dome.lampStart=t;rearView=back}
 dome.carLight=.26+.74*ramp(abs(theta),0,.26);
 if(!s.mode&&fx<0)dome.engine=dome.engine||'Canvas';else{dome.particles=0;dome.engine='Canvas'}
 if(!dome.started||now-dome.started>3000){dome.started=now;dome.frames=dome.stalls=0}
 dome.frames++;if(dt>.05)dome.stalls++;
 if(now-dome.started>=1250){
  const fps=dome.frames*1000/(now-dome.started);
  if(!dome.small&&s.quality===1&&(fps<16||dome.load<.67&&fps<24)){
    dome.small=true;
    if(level<4){level=4;resize()}
  }
  if(s.quality===1&&$('curtain').hidden){
   if(fps<25)dome.load=max(.45,dome.load-.18);
   else if(fps>46)dome.load=min(1,dome.load+.08)
  }
  if($('meter')&&!dome.sampling&&!(now<dome.done))$('meter').textContent=fps.toFixed(1)+' fps  ·  '+Math.round(((yaw/TAU%1)+1)%1*360)+'°  ·  '+dome.particles.toLocaleString()+' 粒子  ·  '+dome.stalls+' 慢帧';
  dome.started=now;dome.frames=dome.stalls=0
 }
}
function monitorOrbit(){
 if($('meter')){$('meter').remove();dome.sampling=null;return}
 let m=document.createElement('output');m.id='meter';m.style.cssText='pointer-events:none;position:absolute;top:13%;left:2%;border-radius:8px;padding:7px 12px;background:#0009;color:#fff;font:14px monospace;z-index:4';stage.appendChild(m);m.textContent='采样中';dome.sampling={cost:0,n:0}
}
// Extend the local horizon with two new arcs of night sky. Only the sky moves behind the tree.
function skyArc(source,ending){
 const w=min(1320,source.width),h=Math.round(w*H/W),tex=surface(3*w,h),g=tex.getContext('2d');
 const k=s.scene,r=seed(37200+k),horizon=(ending?.727:phone?.632:.716)*h;
 let grad=g.createLinearGradient(0,0,0,h);
 for(let [v,b] of [[0,'#010615'],[.41,'#07122d'],[horizon/h-.05,'#101b39'],[horizon/h,'#172e4a'],[.80,'#09182e'],[1,'#020716']])grad.addColorStop(v,b);
 g.fillStyle=grad;g.fillRect(0,0,3*w,h);
 g.globalCompositeOperation='lighter';
 for(let j=0;j<410;j++){
  let x=r()*w*3,y=(.32+sin(x/w*3.6)*.19+(r()+r()-1)*.19)*h;
  glow(g,x,y,h*(.027+.17*r()),j%3?pal[2]:'#af65ff',.011+r()*.024)
 }
 for(let j=0;j<8600;j++){
  let x=r()*w*3,y=horizon*r(),b=r();if(j%2)y=(.32+sin(x/w*3.6)*.19+(r()+r()-1)*.16)*h;
  if(b>.967)star(g,x,y,r()*5+1,j%3?'#c2e4ff':'#f6c384',r()*.64);
  else {g.fillStyle=color('#d3e7ff',.13+b*.54);let a=.45+b*b*.94;g.fillRect(x,y,a,a)}
 }
 g.globalCompositeOperation='source-over';
 for(let j=0;j<3;j++){
  g.save();g.translate(j*w,0);g.scale(w/W,h/H);
  if(ending||[0,1,2,5,7].includes(s.scene))skyline(g,horizon*H/h,r,k===0?2:k);
  else{
   let land=picture(s.scene);
   if(land.drawable){g.globalAlpha=.38;g.drawImage(land,0,0,W,H)}
  }
  g.restore()
 }
 g.globalCompositeOperation='lighter';
 for(let i=0;i<3700;i++){
  let x=r()*w*3,z=r()**2;
  g.fillStyle=color(i%4?pal[1]:'#ffca8f',r()*.26*(1-z));g.fillRect(x,horizon+z*(h-horizon),w*.017*r(),1)
 }
 g.globalCompositeOperation='source-over';
 // A feathered join on the outside arcs leaves the original front view intact.
 g.drawImage(source,w,0,w,h);
 let band=Math.ceil(w*.13);
 for(let j=0;j<2;j++){
  let strip=surface(band,h),p=strip.getContext('2d'),a=p.createLinearGradient(0,0,band,0);
  a.addColorStop(0,'#000');a.addColorStop(1,'#0000');
  p.drawImage(source,j?source.width*(1-band/w):0,0,source.width*band/w,source.height,0,0,band,h);
  p.globalCompositeOperation='destination-in';
  if(j){p.translate(band,0);p.scale(-1,1)}
  p.fillStyle=a;p.fillRect(0,0,band,h);
  g.save();g.translate(j?w*2:w,0);g.scale(-1,1);g.drawImage(strip,j?-band:0,0);g.restore()
 }
 // Crossfade the last section into a reversed strip arriving at the first texel.
 const fade=surface(band,h),f=fade.getContext('2d'),mask=f.createLinearGradient(0,0,band,0);
 f.save();f.translate(band,0);f.scale(-1,1);f.drawImage(tex,0,0,band,h,0,0,band,h);f.restore();
 mask.addColorStop(0,'#0000');mask.addColorStop(1,'#000');
 f.globalCompositeOperation='destination-in';f.fillStyle=mask;f.fillRect(0,0,band,h);
 g.drawImage(fade,3*w-band,0);
 return tex
}
function panorama(g,src,end=false){
 const q=(((yaw/TAU)%1)+1)%1;
 if(q<.00001||q>.99999){g.drawImage(src,0,0,W,H);return}
 let arc=dome.plates.get(src);
 if(!arc){arc=skyArc(src,end);dome.plates.set(src,arc)}
 let width=arc.width/3,xx=((width-3*width*q)+arc.width)%arc.width;
 let a=min(width,arc.width-xx),d=a/width*W;
 g.drawImage(arc,xx,0,a,arc.height,0,0,d,H);
 if(a<width)g.drawImage(arc,0,0,width-a,arc.height,d-.4,0,W-d+.4,H)
}
function snowParallax(g){
 const strength=s.weather===1?1:.64,rand=verts;
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<(level>=3?55:121);i++){
  let p=rand[4750+i],x=((p.v+2*yaw/TAU+10)%1+1)%1*W,y=p.w*H*.644+pitch*H*.113;
  let b=(.5+.5*sin(t*1.4+p.b*7))**3;
  star(g,x,y,(1+8*p.q)*min(1.6,H/645),i%5?'#b1dfff':'#ffcb8d',(.17+.77*b)*strength);
  if(i%13===0&&b>.15)flare(g,x,y,3+10*b,'#fee9cc',.64*b,.17)
 }
 g.restore()
}
// Real wheel faces from the two vehicle views, projected back onto their original ellipses.
const rims=[[[450.5,308.6,44.4,63,.009,-.09],[881.6,292.8,35.8,57.4,-.009,-.14]],[[618.55,309.8,33.95,79.9,.003,-.24],[933.3,277.6,25.5,67.4,-.002,-.24]]];
let sportFace;
function silverRim(){
 const a=surface(256,256),g=a.getContext('2d');g.translate(128,128);
 let steel=g.createLinearGradient(0,-126,0,126);
 ['#f7fcff','#718397','#b9c6d9','#5d6e80','#e0e7ef'].forEach((x,i)=>steel.addColorStop(i/4,x));
 const ring=(r,f)=>{g.fillStyle=f;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()};
 ring(127,'#070b12');ring(123,steel);ring(117,'#11161e');ring(87,'#4e5560');ring(81,'#272c35');
 for(let i=0;i<5;i++){
  for(let sign of [-1,1]){
   g.save();g.scale(sign,1);g.fillStyle=steel;g.beginPath();g.moveTo(-1,13);g.lineTo(26,120);g.lineTo(43,114);g.lineTo(16,22);g.closePath();g.fill();g.restore()
  }g.rotate(TAU/5)
 }
 ring(30,steel);ring(22,'#242833');ellipse(g,0,0,15,15,'#acbcca',2);return a
}
// Deproject the recessed hub once so the centre cap doesn't orbit the axle.
const originalSpokes=new Map();
function centredFace(img,dim){
 if(originalSpokes.has(dim))return originalSpokes.get(dim);
 const [x,y,rx,ry,,offset]=dim,r=img.naturalWidth/1000,N=168;
 const tile=surface(N,N),g=tile.getContext('2d',{willReadFrequently:true});
 g.drawImage(img,(x-rx)*r,(y-ry)*r,rx*r*2,ry*r*2,0,0,N,N);
 const original=g.getImageData(0,0,N,N),pixels=g.createImageData(N,N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const u=(i+.5)*2/N-1,v=(j+.5)*2/N-1,d=offset*max(0,1-u*u-v*v);
  const k=4*(j*N+i),at=4*(j*N+Math.round(i+d*N/2));
  for(let n=0;n<4;n++)pixels.data[k+n]=original.data[at+n]
 }
 g.putImageData(pixels,0,0);originalSpokes.set(dim,tile);return tile
}
// One axle sprite per frame, reused by the water reflection. Only the spokes rotate.
const plumCache=[{},{}];
function plumFace(angle,front,fromRear){
 const img=picture('plum'),size=img.naturalHeight,entry=plumCache[+front];
 if(entry.angle===angle&&entry.fromRear===fromRear&&entry.canvas)return entry.canvas;
 const a=entry.canvas||(entry.canvas=surface(224,224)),g=a.getContext('2d');
 entry.angle=angle;entry.fromRear=fromRear;
 g.clearRect(0,0,224,224);g.save();g.translate(112,112);
 g.save();
 if(front===fromRear)g.rotate(Math.PI);
 g.drawImage(img,size*(front?1:2),0,size,size,-112,-112,224,224);
 g.restore();g.rotate(angle);
 g.drawImage(img,0,0,size,size,-112,-112,224,224);
 g.restore();return a
}
function wheelFace(g,img,dim,x,y,a,b,angle,style,front=true,fromRear=false){
 g.save();g.imageSmoothingQuality='medium';g.translate(x,y);g.scale(a,b);g.beginPath();g.arc(0,0,1,0,TAU);g.clip();
 if(style===2&&picture('plum').drawable)g.drawImage(plumFace(angle,front,fromRear),-1,-1,2,2);
 else if(style===1){sportFace||=silverRim();g.rotate(angle);g.drawImage(sportFace,-1,-1,2,2)}
 else if(img.drawable){
  g.rotate(angle);g.drawImage(centredFace(img,dim),-1,-1,2,2);
 }
 g.restore()
}
function drawRimOptions(){
 let img=picture('rear');
 for(let j=0;j<3;j++){
  let g=$('rim'+j).getContext('2d');g.fillStyle='#0e1119';g.beginPath();g.arc(55,55,55,0,TAU);g.fill();
  wheelFace(g,img,rims[1][0],55,55,47,47,0,j)
 }
}
function rollWheels(g,x,y,w,h,motion){
 const src=picture(rearView?'rear':'su7'),angle=motion?(rearView?wheel:-wheel):0;
 if(!s.rim&&!angle)return;
 const u=w/1000,scale=s.rim===2?20/19:1;
 for(const dim of rims[+rearView]){
  const [px,py,a,b,r]=dim;
  g.save();g.translate(x+px*u,y+py*u);g.rotate(r);
  wheelFace(g,src,dim,0,0,(a+.7)*u*scale,(b+.6)*u*scale,angle,s.rim,dim===rims[+rearView][+rearView],rearView);
  g.restore()
 }
}
// Lock the distribution to branches and to the woven light trails so every point keeps
// its identity through a turn. No allocations or per-particle trig in the raster loop.
const pine=(()=>{
 const N=52000,cloud=new Float32Array(N*7),r=seed(702029),knots=[];
 const swatch=['#66dfff','#1c79e9','#ffbd4b','#fff0b8','#ed2952','#f4fcff'];
 const dust=surface(1,1),ctx=dust.getContext('2d',{willReadFrequently:true});
 let pic,bytes,previousAxis=100,previousTilt,previousKey,previousTime=-9;
 const jewels=[],waves=new Float32Array(128);
 const phi=2.399963;
 for(let j=0;j<470;j++){
  let u=(j+.3)/470,layer=(Math.floor(15*Math.sqrt(u))+.45+r()*.43)/15;
  knots.push([layer,j*phi+r()*.32,.69+.32*r(),.045+.125*r()])
 }
 for(let i=0,o=0;i<N;i++,o+=7){
  const p=r();
  let y,a,rad,hue,power;
  if(p<.62){
   let [u,az,len,w]=knots[(r()*knots.length)|0],v=Math.sqrt(r());
   a=az+(r()+r()-1)*(.21-v*.09);
   y=u-w*(1-v)*u+(r()+r()-1)*(.009+.046*u)*(1.1-v*.54)+.021*cos(6*v)*u;
   rad=(.012+.373*u)*len*(.20+.81*v)+.027*u*(r()-.5);
   hue=r()<.11?5:r()<.11?2:v>.78?0:1;power=(.19+1.18*r()**3)*(.56+.5*v)
  }else if(p<.905){
   let v=Math.sqrt(r()),band=(r()*5)|0;
   y=v+.012*sin(47*v+band*.72)*v+(r()-.5)*.009;
   a=v*TAU*4.48+band*.057;rad=.022+v*.399+(band-2)*.006+(.005+.03*v)*(r()+r()-1);
   hue=r()<.72?2:3;power=.41+r()*1.64
  }else if(p<.962){
   let v=(1+Math.floor(r()*173))/177;
   a=TAU*4.48*v;rad=.02+.401*v;
   y=v+r()*.14*(1-v*.61);hue=3;power=.17+r()*.97
  }else{
   y=Math.sqrt(r());a=TAU*r();rad=(.31+.31*r())*y+.02;hue=r()<.63?0:3;power=.38+r()*.96
  }
  cloud[o]=cos(a)*rad;cloud[o+1]=y;cloud[o+2]=sin(a)*rad;cloud[o+3]=hue;cloud[o+4]=power;cloud[o+5]=r()*128|0;cloud[o+6]=r()
 }
 for(let i=0;i<97;i++){
  const h=.14+.82*Math.sqrt((i+.2)/97);
  jewels.push([h,i*phi+.047*r(),.355+.025*r(),i%5===0?0:i%3===0?2:1,.008+.014*r()**2])
 }
 const gems=['#c71032','#efa532','#76dbed'].map((v,j)=>{
  const q=surface(88,88),g=q.getContext('2d');
  let a=g.createRadialGradient(32,21,0,44,42,42);
  ['#fffbe6',v,j===0?'#67001a':j===1?'#914007':'#114877',v,'#fff4bc'].forEach((c,i)=>a.addColorStop([0,.21,.63,.93,1][i],c));
  g.fillStyle=a;g.beginPath();g.arc(44,44,41,0,TAU);g.fill();
  g.save();g.clip();g.globalCompositeOperation='lighter';
  glow(g,43,71,31,j===0?'#ff380e':'#ffe9be',.68,6);
  glow(g,66,30,5,'#ffedbf',.59,24);
  glow(g,27,18,17,'#fff9e3',.86,4);
  for(let i=0;i<61;i++){g.fillStyle=color('#ffefcc',r()*.9);g.fillRect(r()*88,44+26*r(),r()*3,r()*2)}
  g.restore();return q
 });
 // Small ornaments are painted just once, then projected along the branches.
 function pendant(type){
  const sheet=surface(120,120),g=sheet.getContext('2d');g.lineCap=g.lineJoin='round';
  function ribbon(stops){
   const p=g.createLinearGradient(9,20,105,83);
   stops.forEach((c,i)=>p.addColorStop(i/(stops.length-1),c));return p
  }
  const gold=ribbon(['#a9540b','#fff0a1','#f5b44c','#9e370a','#ffdf89']);
  const silk=ribbon(['#760219','#ff485a','#ba0626','#ff3b45','#710620']);
  function path(d,fill,col='#ffe198',width=2.5){
   const line=new Path2D(d);
   if(fill){g.fillStyle=fill;g.fill(line)}
   if(col){g.strokeStyle=col;g.lineWidth=width;g.stroke(line)}
  }
  if(type===0){
   ellipse(g,60,19,10,11,'#ffdf8a',5);
   g.fillStyle='#ffdc7a';g.beginPath();g.arc(60,95,11,0,TAU);g.fill();
   path('M16 88Q30 74 31 50C32 10 88 10 89 50Q90 74 104 88Q60 105 16 88Z',gold);
   path('M27 75Q60 86 94 75L99 86Q60 98 21 86Z',silk,null);
   path('M39 61Q39 36 50 35',null,'#fff7bf',5)
  }else if(type===1){
   g.translate(17,-13);g.rotate(.27);
   const a='M35 47C34 5 90 5 86 47L80 104';
   path(a,null,'#761427',26);path(a,null,'#fff7da',22);
   g.setLineDash([11,12]);path(a,null,'#ed143b',22);g.setLineDash([]);
   path('M80 45L75 101',null,'#ffffff9e',3)
  }else if(type===2){
   path('M57 51L21 99L39 97L51 113L64 54L78 113L90 96L107 100L66 45Z',silk);
   path('M61 47Q14 -3 9 31Q-2 90 56 57Q120 91 110 30Q107 -1 61 47Z',silk);
   path('M19 40Q13 13 50 44M68 44Q106 10 102 41',null,'#ff8592',6);
   path('M49 38L70 38L73 62L47 62Z',gold)
  }else if(type===3){
   g.translate(60,60);
   for(let k=0;k<6;k++){path('M0 0L0 50M-14 32L0 21L14 32M-10 47L0 37L10 47M0 20L17 10',null,'#e0fffc',5.5);g.rotate(TAU/6)}
  }else if(type===4){
   path('M20 39H100V103H20Z',silk);
   path('M53 33H67V104H53ZM13 33H108V48H13Z',gold);
   path('M60 32C-4 26 36 -15 60 32C84 -15 124 26 60 32Z',null,'#ffdc70',8)
  }else path('M60 6L75 43L115 46L84 71L94 112L60 88L26 112L36 71L5 46L45 43Z',gold,'#ffedad',3);
  return sheet
 }
 const gifts=Array.from({length:6},(_,j)=>pendant(j));
 let cols,old,accelerator=null,litSurface=dust;
 idleFrame(()=>{try{accelerator=pointEngine(cloud)}catch{accelerator=null}});
 const pane=surface(4,4),mirror=surface(4,4),paint=pane.getContext('2d',{willReadFrequently:true}),water=mirror.getContext('2d',{willReadFrequently:true});
 let lastDraw=-10,lastKey='',mirrorW=0;
 function plot(g,x,y,S,entry,ending){
  if(entry<.001)return;
  const size=ending?S*dome.ratio:S;
  const axis=yaw+spin*.67,si=sin(axis),co=cos(axis),tilt=.15+pitch,ct=cos(tilt),st=sin(tilt);
  const k=ending?1.18:1,depth=.23,lit=ending&&s.theme===0;
  const x0=x,y0=y,unit=size;
  const projected=(a,h,d)=>{
   const z=sin(a)*d,b=h-.5,z1=z*ct-st*b;
   const scale=1/(1-depth*z1);
   return [x0+unit*k*cos(a)*d*scale,y0+unit*(b*ct+z*st)*scale,z,scale]
  };
  const scale=clamp((ending?hold.d:D*lens.z),.55,1.8);
  const cap=[1168,978,834,692,556][level],dim=min(cap,max(324,Math.round(S*scale*1.38/24)*24));
  if(dust.width!==dim){dust.width=dust.height=dim;pic=ctx.createImageData(dim,dim);bytes=pic.data}

  let stride=dim*4,rad=dim/1.46,hf=dim*.5;
  if(dome.small||s.quality===0){accelerator=null;litSurface=dust}
  const count=accelerator?[52000,49800,45600,35500,26400][level]:Math.round([42500,35700,29200,17550,12000][level]*(s.quality===1?.56+.44*dome.load:1));
  dome.particles=count;dome.engine=accelerator?'GPU':'Canvas';
  const rasterKey=dim+'_'+pal[1]+'_'+lit+'_'+count;
  const refresh=accelerator||entry<1||previousKey!==rasterKey||previousTilt!==tilt||abs(axis-previousAxis)>.005||t-previousTime>.095;
  if(refresh){
  previousKey=rasterKey;previousTilt=tilt;previousAxis=axis;previousTime=t;
  const power=clamp(1.58*Math.sqrt(24800/count)*Math.pow(dim/680,1.09),.85,2.18)*(1+.14*pulse+.12*burst);
  if(old!==pal[1]+lit){
   old=pal[1]+lit;
   cols=[lit?'#ffdb77':pal[1],lit?'#d57819':pal[2],s.theme&&s.theme!==5?pal[3]:'#ffab39','#ffde97','#ff2542','#fffef1'].map(c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5),16)])
  }
  if(accelerator){
   try{litSurface=accelerator(dim,count,k,entry,co,si,ct,st,power,cols)}catch{litSurface=null}
   if(!litSurface){accelerator=null;litSurface=dust}
  }
  if(!accelerator){
  bytes.fill(0);
  for(let j=0;j<128;j++)waves[j]=.76+.39*sin(j*1.7+t*(1.6+j%6*.34));
  const grow=1.13*(1-entry),disperse=(1-entry)**2,hot=(lit?1:.88);
  for(let i=0,end=count*7;i<end;i+=7){
   const u=cloud[i],h=cloud[i+1],v=cloud[i+2],a=h-grow+.12*cloud[i+6];
   if(a<0)continue;
   const edge=a<.145?a*6.897:1;
   const w=1+(1-edge)*2+disperse,z=(u*si+v*co)*w,b=h-.5;
   const d=rad/(1-depth*(z*ct-b*st));
   const X=hf+(u*co-v*si)*w*d*k,Y=hf+(b*ct+z*st+(1-edge)*.12)*d;
   if(X<1||Y<1||X>=dim-2||Y>=dim-2)continue;
   const x=X|0,y=Y|0,dx=X-x,dy=Y-y,j=(y*dim+x)*4;
   const col=cols[cloud[i+3]],m=cloud[i+4]*waves[cloud[i+5]]*power*edge*(z>0?1+z:.55+z*.33)*hot;
   const t0=(1-dx)*(1-dy)*m,t1=dx*(1-dy)*m,t2=(1-dx)*dy*m,t3=dx*dy*m;
   let f=j;
   for(let ch=0;ch<3;ch++,f++){
    const v=col[ch];bytes[f]+=v*t0;bytes[f+4]+=v*t1;bytes[f+stride]+=v*t2;bytes[f+stride+4]+=v*t3
   }
   bytes[j+3]=bytes[j+7]=bytes[j+stride+3]=bytes[j+stride+7]=255
  }
  ctx.putImageData(pic,0,0);
  }
  }
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=entry;
  const gold=lit?'#fd9d26':pal[2],rim=lit?'#ffe4a0':pal[3];
  glow(g,x,y+size*.1,size*.54,gold,.21+.04*mid,size*.65);
  for(let i=1;i<=10;i++){
   let h=i/10;
   if(h<1.13*(1-entry))continue;
   const [a,b]=projected(0,h,0);
   glow(g,a,b,size*(.057+.443*h),gold,.145,size*.095)
  }
  const span=unit*1.46;
  g.drawImage(litSurface,x-span/2,y-span/2,span,span);
  // Four fine filaments wind around the same axis as the cloud. Back arcs are fainter.
  const glints=[];
  // An opposing strand in soft focus picks up the moving highlights of the baubles.
  for(let n=0;n<2;n++){
   g.beginPath();
   for(let i=0;i<=168;i++){
    const u=i/168;if(u<1.13*(1-entry))continue;
    const [a,b,z]=projected(axis-TAU*3.43*u+n*.043,u+.035*u*sin(10*u),.012+.396*u+n*.006);
    if(z>0)g.lineTo(a,b);else g.moveTo(a,b)
   }
   g.lineWidth=n?.87:1.27;g.strokeStyle=lit?'#ffcd7191':'#9fe9ff8c';g.stroke();
   if(!n){g.lineWidth=size*.012;g.strokeStyle=lit?'#ffa74628':'#6accff26';g.stroke()}
  }
  for(let j=0;j<5;j++){
   const outer=j>=3;
   let front=false,started=false;
   const finish=()=>{
    if(!started)return;
    g.strokeStyle=color(outer?rim:'#ffbc55',front?(j===1?.93:.55):.20);
    g.lineWidth=j===1?1.45:.78;g.stroke();
    if(front&&j===1){g.lineWidth=6;g.strokeStyle='#ffb45b2c';g.stroke();g.lineWidth=14;g.strokeStyle='#ffb94912';g.stroke()}
   };
   for(let l=0;l<=300;l++){
    const v=l/300;
    if(v<1.13*(1-entry)-.05)continue;
    const a=axis+v*TAU*(outer?2.41:4.48)+(outer?.36+.075*j+t*.16:j*.07);
    const h=v+v*(outer?.052*sin(15*v+j):.012*sin(47*v+j*.72));
    const radius=outer?.063+v*.51:.013+.399*v+j*.008;
    const [xx,yy,z]=projected(a,h,radius);
    if(!started||front!==(z>0)){finish();g.beginPath();g.moveTo(xx,yy);front=z>0;started=true}
    else g.lineTo(xx,yy);
    if(z>0&&l%13===0&&j!==4)glints.push(xx,yy,l+j*10)
   }
   finish()
  }
  for(let j=0;j<glints.length;j+=3){
   const b=.5+.49*sin(glints[j+2]*.7+2.35*t);
   star(g,glints[j],glints[j+1],size*(.008+b*.033),'#ffbd47',entry*(.4+.55*b));
   if(b>.72)flare(g,glints[j],glints[j+1],size*.022*b,'#fffcdb',entry*b,.1)
  }
  for(let j=0;j<jewels.length;j++){
   const [h,ang,r,col,sz]=jewels[j];if(h<1.13*(1-entry))continue;
   let [xx,yy,z,p]=projected(ang+axis,h,h*r+.018);
   if(z<-.01)continue;
   const shape=(j%2===0)?((j>>1)*5)%6:-1;
   const b=clamp((z+.01)*20)*entry*ramp(h-1.13*(1-entry),0,.1);
   const rr=size*(shape<0?sz:.0205+.008*(.5+.5*sin(2.6*j)))*p*(ending?1.16:1)*(.69+.36*h),hh=size*(.019+.038*h);
   g.globalAlpha=b;
   g.strokeStyle='#ffdda271';g.lineWidth=.72;g.beginPath();g.moveTo(xx,yy-hh);g.lineTo(xx,yy-rr);g.stroke();
   glow(g,xx,yy,3*rr,col===0?'#ff4734':'#ffa927',.46);
   g.globalCompositeOperation='source-over';g.drawImage(shape<0?gems[col]:gifts[shape],xx-rr,yy-rr,rr*2,rr*2);g.globalCompositeOperation='lighter';
   if(j%4===0)flare(g,xx-rr*.32,yy-rr*.51,rr*.93,'#fffece',.87*b,.16)
  }
  const [xx,yy]=projected(0,0,0),on=ramp(entry,.8,1),a=.84+.12*cos(t*2.4)+.13*pulse;
  g.globalAlpha=on;
  if(on>0){
   glow(g,xx,yy,size*.112,'#eea047',.29*a);
   glow(g,xx,yy,size*.134,'#e3ab6b',.35*a,size*.002);
   const d=size*(.033+.0015*cos(t*2.1));
   g.globalAlpha=on*.92;g.globalCompositeOperation='source-over';
   g.drawImage(gifts[5],xx-d,yy-d,2*d,2*d);
   g.globalCompositeOperation='lighter';star(g,xx,yy,size*.024,'#ffe0a2',.36*a)
  }
  dome.star=[xx,yy];g.restore()
 }
 // The same lit layer is sampled upside down. Short strips break the reflection
 // into wavelets. No second geometry pass, no canvas pixel readback.
 return function renderPine(g,x,y,S,entry,end){
  if(entry<.001)return;
  const u=S*(end?dome.ratio:1);
  const span=u*1.57;
  let key=[end,level,pal[1],S,entry===1,yaw,pitch,dome.ratio,W,H,!!accelerator].join(',');
  const budget=s.quality===2?1/60:dome.small?.094:level>2?1/23:1/33;
  const refresh=entry<1||lastKey!==key||t-lastDraw>=budget;
  if(refresh){
   const detail=min([1320,1060,936,760,632][level],max(334,Math.round((end?hold.d:D*lens.z)*S*1.57)));
   const q=detail/span;
   if(pane.width!==detail){
    pane.width=pane.height=detail;mirror.width=Math.round(detail*.74);mirror.height=Math.round(detail*.38);
   }
   paint.setTransform(1,0,0,1,0,0);paint.clearRect(0,0,detail,detail);
   paint.setTransform(q,0,0,q,detail*.5-q*x,detail*.5-q*y);
   plot(paint,x,y,S,entry,end);
   water.setTransform(1,0,0,-1,0,mirror.height);
   water.clearRect(0,0,mirror.width,mirror.height);
   water.drawImage(pane,0,detail*.145,detail,detail*.675,0,0,mirror.width,mirror.height);
   lastKey=key;lastDraw=t
  }
  const coast=end?H*(phone?.683:.728):baseY+S*.012;
  const length=end?min(.256*H,u*.408):min(H*.241,u*.397);
  const w=span*.935;
  g.save();g.globalCompositeOperation='source-over';
  const wash=g.createLinearGradient(0,coast,0,coast+length);
  wash.addColorStop(0,'#07112b14');wash.addColorStop(.18,'#030a2394');wash.addColorStop(.88,'#02041840');wash.addColorStop(1,'#02041800');
  g.globalAlpha=entry;g.fillStyle=wash;g.fillRect(0,coast,W,length);
  g.globalCompositeOperation='lighter';
  const n=level>2?29:51;
  for(let j=0;j<n;j++){
   const v=j/n,v2=(j+1)/n,shimmer=sin(48*v+t*1.8)*.42+sin(185*v-t*1.47)*.34+.21*cos(88*v+t);
   const dx=(.002+.015*v)*w*shimmer;
   const f=(.79+.16*shimmer)*(.93-.27*v);
   g.globalAlpha=entry*f;
   g.drawImage(mirror,0,mirror.height*v,mirror.width,mirror.height*(v2-v),x-w*.5+dx,coast+v*length,w,length/n+.5)
  }
  g.globalAlpha=entry;
  glow(g,x,coast,S*.52,end?'#ffa139':pal[1],.43,H*.026);
  glow(g,x,coast,S*.43,end?'#ffdd91':pal[1],.74,1.4);
  g.globalAlpha=1;g.drawImage(pane,x-span*.5,y-span*.5,span,span);
  g.restore()
 }
})();

function nightLights(g,b,amount){
 const {x,y,w,h}=b,age=t-dome.lampStart,breath=.5+.5*cos(t*2.08),heat=.36+.37*breath+.2*pulse;
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=amount;
 const fade=1-dome.carLight;
 if(fade>.003){
  glow(g,x+w*.5,y+h*.45,w*.64,'#acdfff',fade*.63,h*.081);
  for(let j=0;j<46;j++){
   let p=verts[500+j];star(g,x+p.w*w,y+h*(.46+.74*(p.q-.5)),w*(.009+.022*p.u),j%3?'#86eaff':'#fff4ca',fade*p.v)
  }
 }
 if(rearView){
  const k=ramp(age,0,.79);
  g.translate(x,y);g.scale(w/1000,h/416);
  glow(g,261,189,230,'#fa1830',heat*.44,21);
  g.beginPath();g.moveTo(124,166);g.bezierCurveTo(79,166,33,191,89,192);g.bezierCurveTo(210,194,371,194,455,190);g.bezierCurveTo(578,185,407,164,377,164);
  g.lineCap='round';g.setLineDash([547*k,610]);g.lineWidth=6;g.strokeStyle=color('#f7132b',heat*.69);g.stroke();
  g.lineWidth=2.1;g.strokeStyle=color('#ff9090',heat*.55);g.stroke();
  g.setLineDash([]);
  for(let i=0;i<3;i++){
   const a=(t*.197+i*.33)%1;glow(g,64+405*a,192,30,'#ff6363',heat*.77*sin(a*Math.PI),5)
  }
  glow(g,247,415,206,'#ff1234',.36*heat,19);glow(g,252,413,152,'#ff323b',.62*heat,2.3)
 }else{
  for(let u of [.056,.314]){
   glow(g,x+w*u,y+.614*h,.09*w,'#80c8ff',heat*.64,h*.062);
   glow(g,x+w*u,y+.614*h,.123*w,'#c4efff',heat*.66,1.1+breath);
   if(u>.1)flare(g,x+w*u,y+.612*h,w*.023*breath,'#eeeaff',.87*heat,.2)
  }
 }
 const a=(t*.184)%1;
 g.restore();
 if(a<.78){
  const q=a/.78;g.save();g.globalCompositeOperation='lighter';
  let xx=x+w*(.15+.75*q),yy=y+h*(rearView?.37-.12*q:.44-.052*q);
  glow(g,xx,yy,.092*w,'#ccfaff',.44*amount*sin(Math.PI*q),.024*h);
  flare(g,xx,yy,w*.018,'#e3faff',.78*sin(Math.PI*q),.06);g.restore()
 }
}

// A static vertex buffer lets the GPU move and relight all branches in one draw.
// Software-only WebViews keep the small tiled renderer. A lost GPU never stops the story.
function pointEngine(data){
 const plane=surface(8,8);
 const gl=plane.getContext('webgl',{alpha:false,depth:false,stencil:false,antialias:false,failIfMajorPerformanceCaveat:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 const p=gl.createProgram();
 function shader(kind,code){
  const a=gl.createShader(kind);gl.shaderSource(a,code);gl.compileShader(a);
  if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));
  gl.attachShader(p,a);gl.deleteShader(a)
 }
 shader(gl.VERTEX_SHADER,`
 precision highp float;
 attribute vec3 pos;
 attribute vec4 tint;
 uniform vec4 turn;
 uniform vec4 settings;
 uniform vec3 c0,c1,c2;
 uniform float clockTime;
 varying vec3 energy;
 void main(){
  float h=pos.y;
  float a=h-1.13*(1.-settings.z)+.12*tint.w;
  float edge=clamp(a*6.897,0.,1.);
  float w=1.+2.*(1.-edge)+(1.-settings.z)*(1.-settings.z);
  float z=dot(pos.xz,turn.yx)*w;
  float b=h-.5;
  float d=1.369863/(1.-.23*(z*turn.z-b*turn.w));
  gl_Position=vec4((pos.x*turn.x-pos.z*turn.y)*w*d*settings.x,-(b*turn.z+z*turn.w+(1.-edge)*.12)*d,0.,1.);
  gl_PointSize=clamp((1.74+1.99*tint.w*tint.w)*settings.w,1.65,5.);
  vec3 col=tint.x<.5?c0:tint.x<1.5?c1:tint.x<2.5?c2:tint.x<3.5?vec3(1.,.83,.53):vec3(.98,.99,1.);
  float l=.77+.39*sin(tint.z*1.7+clockTime*(1.64+mod(tint.z,6.)*.34));
  energy=col*l*tint.y*settings.y*edge*(z>0.?1.+z:.56+z*.35);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 energy;
 void main(){
   vec2 v=gl_PointCoord-.5;
   float d=dot(v,v);
   gl_FragColor=vec4(energy*(.92*exp(-29.*d)+.09*exp(-10.*d)),1.);
 }`);
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
 gl.useProgram(p);
 const a=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,a);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(let [name,n,offset] of [['pos',3,0],['tint',4,12]]){
  let loc=gl.getAttribLocation(p,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,28,offset)
 }
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 const [u,v,c0,c1,c2,l]=['turn','settings','c0','c1','c2','clockTime'].map(n=>gl.getUniformLocation(p,n));
 function pigment(loc,col){gl.uniform3f(loc,col[0]/255,col[1]/255,col[2]/255)}
 return (dim,count,k,entry,co,si,ct,st,pow,cols)=>{
  if(gl.isContextLost())return null;
  if(plane.width!==dim){plane.width=plane.height=dim;gl.viewport(0,0,dim,dim)}
  gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform4f(u,co,si,ct,st);gl.uniform4f(v,k,pow*.93,entry,dim/743);
  pigment(c0,cols[0]);pigment(c1,cols[1]);pigment(c2,cols[2]);gl.uniform1f(l,t);
  gl.drawArrays(gl.POINTS,0,count);return plane
 }
}

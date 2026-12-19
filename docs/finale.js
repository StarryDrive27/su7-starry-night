"use strict";
// The end of a take has its own high-resolution plate and a lightweight live layer.
const hold={locked:false,open:0,age:0,last:0,w:0,h:0,key:'',d:1,plate:surface(1,1),screen:surface(1,1),box:null,launch:0};
hold.screen.id='finish';
canvas.after(hold.screen);

const galleryArt=[picture('lake'),picture('lake')];
function releaseEnd(){hold.snowfall=false;clockShow.kind='';clockShow.epoch=null;hold.locked=false;hold.open=0;hold.age=0;hold.screen.style.opacity='0';stage.classList.remove('postcard')}
function freezeEnd(){
 if(hold.open){hold.still=surface(hold.screen.width,hold.screen.height);hold.still.getContext('2d').drawImage(hold.screen,0,0)}else hold.still=null;
 closePanel();s.movie=false;changeEffect(-1);lens.free=false;lens.focus=0;hold.locked=true;
 hold.age=s.mode?10.05:0;shells.length=0;menuShow(false)
}
let warmingPlate=false;
function finalClock(age,run,paint,show){
 stage.classList.toggle('future',!!s.mode);
 let canShow=run&&!s.mode&&!s.movie&&s.scene===0;
 let lock=hold.locked&&fx<0&&!show&&!lens.free&&lens.focus===0;
 let rest=age-((film.route||0)===0?17.78:20.64),dt=clamp(t-hold.last,0,.14);hold.last=t;
 let n=age;
 if(!canShow){
  if(film.longTake&&age>=((film.route||0)===0?18.2:takeLength)){film.longTake=false;film.route=0}
  if(!film.longTake)n=min(n,realMark(9.63))
 }
 const ready=(galleryArt[s.mode].drawable||(s.mode&&galleryArt[1].complete&&!galleryArt[1].naturalWidth));
 if(ready&&(canShow||s.mode)&&!lock&&!hold.key&&!warmingPlate&&n>(s.mode?4:12.3)&&rest<-.7){
  warmingPlate=true;idleFrame(()=>{
   warmingPlate=false;
   if(!hold.open&&galleryArt[s.mode].drawable&&(s.mode||s.scene===0))buildPlate()
  })
 }
 if(lock&&clockShow.kind){
  if(clockShow.epoch===null&&ready)clockShow.epoch=performance.now()+15000;
  let v=clockShow.kind==='live'?Date.now():performance.now();
  hold.age=clockShow.epoch===null?0:10+(v-clockShow.epoch)*.001
 }else if(lock){
  if(ready)hold.age+=dt*(hold.snowfall&&hold.age<7.5?.74:1);
 }else hold.age=rest;
 // The old frame stays on the first canvas while the foreground particles carry the cut.
 let q=ready&&(lock||canShow&&rest>=0)?1:0;
 if(hold.open!==q){hold.screen.style.opacity=String(q);hold.open=q}
 nightTabs();
 const action=s.mode?(q?'返回时钟':Date.now()<endYear?'跨年倒计时':'新年烟花'):'烟花秀';
 if($('show').textContent!==action)$('show').innerHTML=icon(q&&s.mode?'reset':'burst')+action;
 return [film.route||0,min(n,takeLength)]

}
function plateGeometry(){
 let w=s.mode?W:phone?H*1.23:max(W,H*1.54),h=phone&&s.mode?W*.82:H;
 let left=s.mode?0:phone?W*.5-w*.678:(W-w)*.62;
 let wt=phone?min(W*.82,H*.45):min(W*.382,H*.66);
 let b={x:W*(phone?.45:.304)-wt*.5,w:wt,h:wt*(rearView?.416:.4)};
 b.y=(phone?.819:.879)*H-b.h;
 hold.box=b;return {x:left,y:s.mode&&phone?(H-h)*.51:0,w,h}
}
function buildPlate(){
 let key=[s.mode,dome.small,s.scene,s.theme,s.yearTheme,W,H,s.quality,s.weather].join();
 if(hold.key===key)return;hold.key=key;
 let pixels=s.quality===0?538000:s.quality===2?2350000:dome.small?512000:level>=3?804000:s.mode?1140000:1080000;
 let d=hold.d=min(devicePixelRatio||1,Math.sqrt(pixels/(W*H)));
 let {plate,screen}=hold;
 plate.width=screen.width=Math.round(W*d);plate.height=screen.height=Math.round(H*d);
 let g=plate.getContext('2d',{alpha:false,willReadFrequently:true}),f=plateGeometry();
 dome.plates.delete(plate);hold.frame=f;g.setTransform(d,0,0,d,0,0);
 g.fillStyle='#030a1c';g.fillRect(0,0,W,H);
 if(s.mode){
  const w=max(W,H*1.38),x=phone?-w*.078:(W-w)*.5;
  if(galleryArt[1].drawable)g.drawImage(galleryArt[1],x,0,w,H);else g.drawImage(sky,0,0,W,H);
  let shade=g.createLinearGradient(0,H*.705,0,H);
  shade.addColorStop(0,'#02081c00');shade.addColorStop(.435,'#000718a6');shade.addColorStop(1,'#020715bf');
  g.fillStyle=shade;g.fillRect(0,H*.705,W,H*.295);
  return
 }
 g.drawImage(galleryArt[0],f.x,f.y,f.w,f.h);
 g.globalCompositeOperation='lighter';
 const rnd=seed(10012);
 for(let i=0;i<3680;i++){
  let a=rnd(),x=W*rnd(),y=H*(i%2?rnd()*.66:.29+.18*cos(x/W*4.21+.3)+(rnd()+rnd()-1)*.14);
  if(i%24===0)star(g,x,y,3+rnd()*6,i%48?'#a3cbff':'#ffd47b',.51);
  else{g.fillStyle=color('#dae3ff',a*.53);let w=.61+1.04*rnd()**4;g.fillRect(x,y,w,w)}
 }
 g.globalCompositeOperation='source-over';
 let shade=g.createLinearGradient(0,0,0,H);
 shade.addColorStop(0,'#01041933');shade.addColorStop(.51,'#050c1a00');shade.addColorStop(.73,'#040a1c12');shade.addColorStop(.97,'#00061c9a');shade.addColorStop(1,'#000512ce');
 g.fillStyle=shade;g.fillRect(0,0,W,H);
 if(phone){
  let shade=g.createLinearGradient(0,0,0,H*.37);shade.addColorStop(0,'#02051b53');shade.addColorStop(.4,'#010520c7');shade.addColorStop(1,'#020a2000');
  g.fillStyle=shade;g.fillRect(0,0,W,H*.37)
 }
}
function finalCar(g){
 if(!s.visibleCar)return;
 hold.box.h=hold.box.w*(rearView?.416:.4);hold.box.y=(phone?.819:.879)*H-hold.box.h;
 g.globalCompositeOperation='source-over';
 let img=picture(rearView?'rear':'su7');if(!img.drawable)return;
 let {x,y,w,h}=hold.box,edge=y+.953*h,src=paintedCar(img);
 const cacheKey=[s.paint,s.rim,rearView,w,h,hold.d,s.rim===2&&picture("petal").drawable].join(),before=g;
 if(hold.vehicleKey!==cacheKey){
 hold.vehicleKey=cacheKey;
 const scale=hold.d;
 hold.vehicle=surface(w*scale*1.52,h*scale*2.02);
 g=hold.vehicle.getContext('2d');g.scale(scale,scale);g.translate(w*.26-x,h*.08-y);
 glow(g,x+.49*w,edge,w*.61,'#01041b',1,h*.243);
 g.save();g.translate(x,edge+(edge-y)*.81);g.scale(1,-.81);g.globalAlpha=.31;g.drawImage(src,0,0,w,h);rollWheels(g,0,0,w,h,false);g.restore();
 g.drawImage(src,x,y,w,h);rollWheels(g,x,y,w,h,false);
 g.globalCompositeOperation='lighter';
 if(!rearView){for(let a of [.059,.318]){
  let xx=x+a*w,yy=y+h*.61;
  star(g,xx,yy,.054*w,'#a5deff',.96);glow(g,xx,yy,w*.132,'#9ecbff',.66,h*.011);glow(g,xx,edge,.162*w,'#9ccaff',.3,h*.073)
 }}else{glow(g,x+w*.24,y+h*.446,w*.27,'#fe1437',.61,h*.069);glow(g,x+w*.21,edge,.184*w,'#f22236',.48,h*.062)}
 }
 const reveal=ramp(hold.age,2.55,5.65);before.globalAlpha=dome.carLight*reveal;
 before.drawImage(hold.vehicle,x-w*.26,y-h*.08,w*1.52,h*2.02);before.globalAlpha=1;
 if(reveal>.06)nightLights(before,hold.box,reveal)
}
function lastLandscape(g){
 panorama(g,hold.plate,true);snowParallax(g);
 if(s.mode)return;
 const S=phone?min(.46*H,.79*W):min(H*.606,W*.475);
 const mid=phone?H*.45:H*.419;
 pine(g,phone?W*.5:hold.frame.x+.678*hold.frame.w,mid,S,ramp(hold.age,2.38,5.25),true);
 finalCar(g)
}
let sweepSurface;
function drawEnd(){
 buildPlate();
 const {screen,plate,d,frame:f}=hold,g=screen.getContext('2d',{alpha:false,willReadFrequently:true});
 const bridge=s.mode?clockShow.kind&&hold.age<-.34:hold.age<4.35;
 if(bridge&&level>=2&&W*H*d*d>610000){
  // Keep the live snow separate: give the transient light field a bounded pixel budget.
  const bd=min(D,Math.sqrt(422000/(W*H))),sw=Math.round(W*bd),sh=Math.round(H*bd);
  if(!sweepSurface||sweepSurface.width!==sw||sweepSurface.height!==sh)sweepSurface=surface(sw,sh);
  let q=sweepSurface.getContext('2d',{alpha:false,willReadFrequently:true});q.setTransform(bd,0,0,bd,0,0);q.globalCompositeOperation='source-over';
  const age=s.mode?(hold.age+5)*.53:hold.age*.57;
  if(age>1.48){
   lastLandscape(q);
   if(s.mode){q.fillStyle='#0107153d';q.fillRect(0,0,W,H)}
  }
  crossLight(q,age,!!s.mode);
  if(!s.mode&&s.visibleCar){q.globalCompositeOperation='lighter';carCrown(q,hold.box,hold.age)}
  g.setTransform(d,0,0,d,0,0);g.globalCompositeOperation='source-over';
  g.drawImage(sweepSurface,0,0,W,H);return
 }
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.setTransform(d,0,0,d,0,0);lastLandscape(g);
 g.globalCompositeOperation='lighter';
 if(s.mode){if(!clockShow.kind||hold.age> -2.4)drawMidnight(g);if(clockShow.kind&&hold.age<1.2)crossLight(g,(hold.age+5)*.53,true);return}
 let x=f.x+f.w*.678,y=H*.075,unit=min(H,W),hot=ramp(hold.age,4.35,4.91)*(1-ramp(hold.age,5.27,6.74));
 if(hold.age<7.75){crossLight(g,hold.age*.57,false);if(s.visibleCar)carCrown(g,hold.box,hold.age);if(hold.age<4.55)return}
 else if(s.visibleCar)carCrown(g,hold.box,hold.age);
 for(let j=0;j<38;j++){
  let p=verts[8100+j],q=p.v,a=.5+.48*sin(t*1.61+p.b);
  let tx=x+f.w*(p.q-.5)*.287,ty=H*(.738+.228*q);
  glow(g,tx,ty,unit*(.003+.003*p.w),'#ffce8a',a*.25,H*(.015+.074*p.u))
 }
 if(hot>0&&!s.mode){
  let u=ramp(hold.age,4.35,5.34),xx=lerp(W*.08,x,u),yy=lerp(H*.86,H*(s.mode?.39:.07),u);
  glow(g,xx,yy,unit*.67,'#ffbb6e',hot*.3,unit*.09);glow(g,xx,yy,W*.49,'#ffe8bc',hot*.41,H*.012)
 }
}
function endInteraction(){
 if(hold.open<.48)return false;
 releaseEnd();reprise(9.65);return true
}

// Each facet has the same coordinates in the opening, rim shot and last reveal.
const facets=(()=>{
 const two=[[0,83],[0,37],[37,0],[209,0],[240,30],[240,142],[205,177],[59,202],[59,237],[240,237],[240,300],[0,300],[0,185],[34,152],[181,124],[181,60],[59,60],[59,83]];
 const zero=[[0,266],[0,34],[34,0],[207,0],[240,34],[240,266],[206,300],[34,300]];
 const inset=[[60,222],[78,240],[163,240],[180,222],[180,78],[163,60],[78,60],[60,78]];
 const seven=[[0,0],[240,0],[240,58],[135,300],[62,300],[174,60],[0,60]];
 let out=[];
 for(let i=0;i<4;i++){
  let rings=[],path=new Path2D(),edges=[],length=0;
  for(let poly of (i===3?[seven]:i===1?[zero,inset]:[two])){
   let ring=poly.map(([x,y])=>[x+270*i+(300-y)*.30,y]);
   rings.push(ring);
   for(let j=0;j<ring.length;j++){
    let [x,y]=ring[j],[X,Y]=ring[(j+1)%ring.length];
    if(j)path.lineTo(x,y);else path.moveTo(x,y);
    let d=Math.hypot(X-x,Y-y);edges.push([x,y,X,Y,length,d]);length+=d
   }
   path.closePath()
  }
  let at=(u)=>{let v=(u%1)*length;
   for(let [x,y,X,Y,l,d] of edges)if(v<=l+d)return [lerp(x,X,(v-l)/d),lerp(y,Y,(v-l)/d)];
   return rings[0][0]
  };
  out.push({path,rings,at})
 }
 return out
})();
const yearDust=verts.map((v,i)=>{
 let l=i%4,[x,y]=facets[l].at(v.v),b=i%5<3?v.u*5:v.u*26;
 return [(x-570+b*cos(v.a))/1140,(y-150+b*sin(v.a))/1140]
});
function prism(g,x,y,width,phase,ending=false,opacity=1){
 let size=width/1140;
 g.save();g.translate(x,y);g.scale(size,size);g.translate(-570,-150);
 let cold=ending?'#65dfff':pal[1],warm=ending?'#ffdda9':pal[3];
 g.lineJoin='round';let grad=g.createLinearGradient(0,0,0,300);
 [[0,'#ffffffbf'],[.04,cold+'62'],[.22,cold+'0a'],[.5,cold+'45'],[.62,'#ffffff0b'],[.86,cold+'10'],[1,cold+'89']].forEach(([v,col])=>grad.addColorStop(v,col));
 for(let i=0;i<4;i++){
  let {path,rings,at}=facets[i],a=ramp(phase,.48+i*.104,.69+i*.1)*opacity;
  if(a<.006)continue;
  g.globalAlpha=a;
  g.fillStyle=grad;g.fill(path,'evenodd');
  g.strokeStyle=color(cold,.95);g.lineWidth=2.16;g.stroke(path);
  g.save();g.translate(13,17);g.lineWidth=1.64;g.strokeStyle=color(cold,.59);g.stroke(path);g.restore();
  g.beginPath();for(let ring of rings)for(let [X,Y] of ring){g.moveTo(X,Y);g.lineTo(X+13,Y+17)}
  g.strokeStyle=color('#e2fcff',.8);g.lineWidth=1.24;g.stroke();
  let tick=(.116*t+i*.25)%1;
  for(let j=0;j<3;j++){
   let [X,Y]=at(tick+j/3);
   star(g,X,Y,j===0?33:16,j?cold:warm,a);
   if(!j)flare(g,X,Y,29,'#f3fcff',a,.17)
  }
 }
 g.globalAlpha=1;
 if(!ending&&phase>.79){
  let beat=ramp(phase,.79,.99),sweep=t*.94;
  for(let j=0;j<2;j++){
   let k=sweep+j*3.14;
   g.beginPath();g.ellipse(570,150,641,86+7*j,-.193,k-2.68,k);
   g.strokeStyle=color(j?cold:warm,beat*.83);g.lineWidth=j?1.05:1.94;g.stroke();
   let X=570+629*cos(k)+17*sin(k),Y=150-123*cos(k)+86*sin(k);
   star(g,X,Y,41,warm,beat);flare(g,X,Y,28,'#fff5df',beat,.12)
  }
 }
 g.restore()
}

// At the cut, trace the last orbit, pass through it, then land on a fresh constellation.
function crossLight(g,elapsed,clock){
 const a=max(0,elapsed),u=min(W,H),b=hold.frame;
 const x0=W*(phone?.5:.665),y0=H*(phone?.43:.395);
 const x1=clock?W*.5:b.x+.678*b.w,y1=clock?H*(phone?.354:.331):H*.075;
 const reveal=ramp(a,1.51,clock?2.58:3.09),falloff=1-ramp(a,clock?2.35:2.94,clock?3.28:4.33);

 const swell=ramp(a,0,1.12);
 const first=ramp(a,.05,1.19);
 g.save();g.globalCompositeOperation='source-over';
 if(reveal<1){
  // The light front travels upward from the water. The city, ribbons and star resolve separately.
  g.globalAlpha=1;
  const front=clock?.337:.742,edge=lerp(1.39,-.48,reveal);
  let shade=clock?g.createRadialGradient(x1,H*front,0,x1,H*front,Math.hypot(W*.54,H*.74)):g.createLinearGradient(0,0,0,H);
  for(let k=0;k<=12;k++){
   let v=k/12,lit=clock?ramp(reveal*1.79-v,-.04,.79):ramp(v-edge,-.37,.43);
   shade.addColorStop(v,color('#020514',1-lit))
  }
  g.fillStyle=shade;g.fillRect(0,0,W,H);
  if(first<1){g.globalAlpha=1-first;g.drawImage(hold.still||canvas,0,0,W,H)}else hold.still=null
 }
 g.globalAlpha=1;g.globalCompositeOperation='lighter';
 const wave=ramp(a,.01,.54)*(1-ramp(a,1.38,2.68));
 // A travelling wave fills a wide screen, never a radial flash.
 function current(u,band){
  const l=u*5.9-2.57*a+band*.56;
  return H*((clock?.41:.71)*(1-swell)+swell*(.45+.145*sin(l)+.071*sin(l*1.74+band)-.105*band))
 }
 if(wave>.001){
  for(let band=-1;band<=1;band++){
   let hue=band<0?'#a8d7ff':band===1?'#ffba5d':'#ffebbc';
   let lead=(a*.56+band*.22-.09);
   for(let j=0;j<7;j++){
    let v=(j+.5)/7;
    glow(g,W*v,current(v,band),W*.114,hue,wave*(.082+.095*Math.exp(-40*(lead-v)**2)),H*.115)
   }
   for(let k=0;k<5;k+=level>=2?2:1){
    g.beginPath();
    for(let j=0;j<=105;j+=3){
     let v=j/105;g.lineTo(v*W,current(v,band)+H*(k-2)*.012*sin(v*5.1+band+a*1.37))
    }
    g.strokeStyle=color(hue,wave*(k===2?.41:.14));g.lineWidth=k===2?1.27:.68;g.stroke()
   }
   if(lead>0&&lead<1)needle(g,lead*W,current(lead,band),u*.066,hue,wave*sin(lead*Math.PI))
  }
 }
 if(a>.01&&falloff>.005){
  const n=[13000,9350,5600,3590,2700][level],spark=ramp(a,.01,.37)*falloff;
  const r=min(W*.263,H*.184);
  const progress=ramp(a,1.09,clock?2.43:2.94);
  for(let i=0;i<n;i++){
   let p=verts[i],height=p.v,theta=height*TAU*4.5+p.q*.54+p.a*.027+.44*a+(i%3)*2.093;
   let time=ramp(a,.98+.55*p.w,(clock?1.81:1.87)+(1-height)*(clock?.38:1.02)+p.u*.225);
   let span=p.w+.077*sin(p.a+a*1.93)+.05*height-.025,band=i%3-1;
   let X0=W*span,Y0=current(span,band)+H*(p.q-.5)*(.028+.71*p.u*p.u)*swell;
   if(clock&&swell<1){
    X0=lerp(x0+R*.351*cos(p.a),X0,swell);Y0=lerp(y0+R*.351*sin(p.a),Y0,swell)
   }
   let dx,dy;
   if(clock){
    const k=p.a+.46*(1-time),rad=r*(1.04+.008*sin(6*p.a)+.056*(p.w-.5));
    dx=x1+cos(k)*rad;dy=y1+sin(k)*rad;
   }else{
    let rad=(.017+.32*height)*b.w*(.92+.11*p.u);
    dx=x1+cos(theta)*rad;dy=y1+H*.651*height+sin(theta)*rad*.167+H*(p.w-.5)*.024;
   }
   const X=lerp(X0,dx,time),Y=lerp(Y0,dy,time)-H*time*(1-time)*.47*p.u;
   const tint=i%8===0?'#fff6e4':i%6===0?'#a5dfff':i%3===0?'#ffac52':'#ffdc8a';
   add(X,Y,(1.72+4.8*p.u*p.u)*clamp(u/816,.74,1.5),tint,spark*(.29+.64*p.w));
   if(i%53===0)star(g,X,Y,6+13*p.q,tint,spark);if(i%193===0)flare(g,X,Y,7+p.u*12,'#fffcef',wave*(.52+.46*sin(p.a+a*3.15)),.16)
  }
  points.flush(g);
  if(!clock){
   let height=1-progress,theta=height*TAU*4.5+.44*a+.32,rad=(.017+.32*height)*b.w;
   let X=x1+cos(theta)*rad,Y=y1+H*.651*height+sin(theta)*rad*.167;
   needle(g,X,Y,u*.052,'#ffdf91',spark*ramp(a,1.6,2.15));
   const peak=.62*ramp(a,2.47,2.96)*falloff;
   glow(g,x1,y1,u*.39,'#ffbe44',peak*.39);
   glow(g,x1,y1,W*.66,'#fff1d3',peak*.51,H*.008);
   needle(g,x1,y1,u*.13,'#ffefa8',peak*.56);
   let ring=ramp(a,2.8,4.38);
   if(ring>0){
    for(let j=0;j<(level>=3?127:269);j++){
     let p=verts[9100+j],d=ring*u*(.43+.92*p.q);
     let X=x1+d*cos(p.a),Y=y1+d*sin(p.a)+u*.49*ring*ring;
     star(g,X,Y,3+p.u*10,'#ffe29c',peak*p.w);
     if(j%17===0)flare(g,X,Y,7+15*p.u,'#fff6ce',peak,.12)
    }
   }
  }
 }
 g.restore()
}


// A second spiral passes behind the roofline and re-emerges in front of the car.
function carCrown(g,b,age){
 const appear=ramp(age,2.05,3.87);if(!appear||!b)return;
 let {x,y,w,h}=b,xx=x+w*.51,yy=y+h*.6;
 const surge=ramp(age,2.38,3.96)*(1-ramp(age,5.37,7.92));
 const glowPower=appear*(.69+.31*surge),count=level>=3?485:772;
 const a0=t*.66+yaw;
 for(let i=0;i<count;i++){
  let p=verts[9913+i],turn=p.a+a0*(.92+.11*p.u),sine=sin(turn);
  let z=.569-.042*p.q+.025*sin(4*turn+t*.47),k=ramp(age,1.87+.81*p.u,3.87+.97*p.w);
  let px=xx+cos(turn)*w*z,py=yy+h*(.31*sine+.13*cos(turn)+.067*sin(2*turn))+(p.u-.5)*h*.14;
  if(sine<0&&abs(px-xx)<w*.439&&py>y+h*.28)continue;
  let start=hold.frame.x+.678*hold.frame.w;
  px=lerp(start,px,k);py=lerp(H*.71,py,k)-H*(1-k)*k*(.15+.65*p.q);
  let strength=glowPower*(.56+.71*p.v)*(.75+.45*sin(p.b+t*2.38));
  if(level<3)add(px,py,(2.9+p.v*4.43)*clamp(w/465,.63,1.55),i%5?'#ffd384':'#d1efff',strength);
  else {g.fillStyle=i%5?'#ffd384':'#d1efff';g.globalAlpha=clamp(strength*.84);g.fillRect(px,py,.7+1.18*p.v,.7+1.18*p.v);g.globalAlpha=1}
  if(i%10===0)star(g,px,py,8+p.u*12,'#ffe3ad',strength)
 }
 points.flush(g);
 if(age<3.4)return;
 const bright=ramp(age,3.4,4.68)*(.5+.5*surge);
 for(let i=0;i<2;i++){
  g.beginPath();
  for(let j=0;j<=100;j++){
   let a=(j/100)*Math.PI,r=.558-.033*i;
   let X=xx+w*cos(a)*r,Y=yy+h*((.3+i*.019)*sin(a)+.13*cos(a)+.067*sin(2*a));
   g.lineTo(X,Y);
   if(!i&&j%13===0)flare(g,X,Y,w*(.009+.013*pulse),'#fff5da',bright*(.6+.4*sin(t*2+j)),.12)
  }
  const line=g.createLinearGradient(x,y,x+w,y);
  line.addColorStop(0,'#ffe5ac00');line.addColorStop(.26,i?'#a7dfff':'#ffd394');line.addColorStop(.79,'#ffda8d');line.addColorStop(1,'#ffcd7d00');
  g.globalAlpha=bright*(i?.51:.88);g.lineWidth=i?.8:1.44;g.strokeStyle=line;g.stroke();g.globalAlpha=1
 }
 const a=(t*.174)%1*Math.PI,A=xx+w*cos(a)*.558,B=yy+h*(.3*sin(a)+.13*cos(a)+.067*sin(2*a));
 needle(g,A,B,w*.046,'#ffdf96',glowPower*sin(a));
 glow(g,xx,y+h*.99,w*.65,'#ffc471',glowPower*.43,h*.077)
}

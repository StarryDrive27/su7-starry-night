"use strict";
// World-space framing. A free camera keeps the pinched point under the fingers.
const lens={z:1,x:.5,y:.5,focus:0,free:false,goal:1,tx:.5,ty:.5};
const film={on:false,at:0,origin:0,take:0,tree:1,body:1,dusk:0,halo:0,cut:0,reverse:false,iris:0,view:0};
const ramp=(n,a,b)=>smooth((n-a)/(b-a));
function reprise(offset=0){
 wheel=0;film.route=0;film.longTake=offset>=10.5;film.origin=t-realMark(offset);film.on=false;film.grid=null;film.at=offset;driveFrom=t-offset;flareTime=-20;start=t-.1;
}
function aimAt(z,x,y){
 let h=.5/z;
 lens.goal=z;lens.tx=clamp(x,h,1-h);lens.ty=clamp(y,h,1-h)
}
function zoomBy(ratio,x,y,dx=0,dy=0){screenLens.zoom(ratio,x,y,dx,dy)}
// Snap each visual accent to a nearby analysed onset without restarting a track.
function beatPhase(n,cycle){
 let musicData=cues[tracks[s.track][2]],pos=music.currentTime;
 if(music.paused||!musicData||music.seeking||music.readyState<2){film.grid=null;return n}
 let key=s.track+'_'+cycle;
 if(!film.grid||key!==film.grid.key||Math.abs(pos-n-film.grid.base)>.42){
  let base=pos-n,marks=[[0,0]];
  for(let accent of [1.83,4.88,6.61,8.45,16.5,19.42,21.79,23.41]){
   let at=base+accent,j=indexAt(musicData.b,at),best=0,quality=-1;
   for(let k=max(0,j-2);k<min(j+4,musicData.b.length);k++){
    let d=musicData.b[k]-at;if(abs(d)>.31)continue;
    let rating=(musicData.e[k]||0)*.005+1-abs(d)*2.91;
    if(rating>quality){quality=rating;best=d}
   }
   marks.push([accent+best,accent])
  }
  marks.push([takeLength,takeLength]);film.grid={key,marks,base};
 }
 let m=film.grid.marks;
 for(let j=1;j<m.length;j++)if(m[j][0]>=n){
  let a=m[j-1],b=m[j];return lerp(a[1],b[1],(n-a[0])/(b[0]-a[0]))
 }
 return n
}
// Slow the middle of the take for the lettering and wish. Motion never stops.
const takeLength=24.6;
function realMark(n){return n<8.55?n:n<11.05?8.55+3*(n-8.55):n+5}
function sceneMark(n){return n<8.55?n:n<16.05?8.55+(n-8.55)/3:n-5}
function planShot(){
 let show=wall-showStart<17.86||showNumber||showFire,paint=!$('curtain').hidden&&$('panel').classList.contains('paints');
 let running=!show&&fx<0&&!paint&&!lens.free&&lens.focus===0&&s.visibleCar&&s.moving;
 if(!running)film.origin=t-realMark(9.3);
 film.on=running;
 let age=max(0,t-film.origin);
 let [take,n]=finalClock(age,running,paint,show);
 film.take=take;
 if(running)n=beatPhase(n,film.take);
 n=sceneMark(n);film.cut=film.take%3;film.reverse=film.cut===1;film.at=n;
 film.body=running?ramp(n,.69,4.33)*(1-ramp(n,film.cut===1?11.75:13.55,film.cut===1?13.42:15.05)):1;
 film.tree=running?ramp(n,2.41,5.82)*(1-ramp(n,film.cut===1?12.94:11.62,film.cut===1?14.8:13.46)):1;
 film.shore=running&&film.cut===0&&n>9.8;
 if(film.shore){film.body=1;film.tree=1-ramp(n,10.32,12.62)}
 film.dusk=running?ramp(n,13.65,15.55)*(1-.95*ramp(n,16.3,19.05))*(1-ramp(n,18.9,19.6)):0;
 film.halo=running?ramp(n,12.92,14.65)*(1-ramp(n,16.1,18.5)):0;
 
 film.iris=running?ramp(n,11.22,14.28)*(1-ramp(n,15.06,17.52)):0;
 
 if(film.shore){film.iris=0;film.dusk=0;film.halo=0}
 film.view=show?1:paint?0:lens.focus;
}
function beginShot(dt){
 let b=rideBox(),n=film.at,ii=film.iris;
 let wx=b.x+b.w*(rearView?.608:.45),wy=b.y+b.h*(rearView?.742:.769);
 if(film.shore){wx=.5*W;wy=.717*H}
 if(film.on&&film.cut===1){wx=cx;wy=cy-R*(s.mode?.1:.514)}
 if(film.on&&film.cut===2){wx=W*.5;wy=H*(phone?.632:.716)}
 film.wheelX=wx;film.wheelY=wy;let z=1,px=.5,py=.5;
 if(film.on){
  let k=ramp(n,4.95,10.6)*(1-ramp(n,11.22,13.28));
  z=1+k*.079+ii*(phone?1.94:2.48);
  let tx=lerp(.488,wx/W,smooth(ii*1.7)),ty=lerp(.5,wy/H,smooth(ii*1.65));
  px=tx;py=ty;
  if(film.shore){
   const m=ramp(n,10,12.92);
   z=1+k*.079+.044*m;px=.488+.012*m;py=.5+.017*m
  }
  if(film.cut===1){
   z=1+.07*k+ii*(s.mode?.84:1.24);px=lerp(.48,cx/W,smooth(ii*1.8));py=lerp(.5,(wy+.044*H)/H,smooth(ii*1.35))
  }
  if(film.cut===2){z=1+.105*k+.09*ii;px=.5+.075*sin(n*.54);py=.5+.07*ii}
 }else if(lens.free&&wall-showStart>=15&&!showNumber&&!showFire&&($('curtain').hidden||!$('panel').classList.contains('paints'))){
  z=lens.goal;px=lens.tx;py=lens.ty
 }else if(film.view===2&&s.visibleCar&&fx<0){
  z=min(3.55,(phone?1.46:.87)*W/b.w);px=(b.x+.48*b.w)/W;py=(b.y+.576*b.h)/H;
 }else if(film.view===3){
  z=s.mode?min(2.14,.79*W/R):2.34;
  px=cx/W;py=(cy-R*(s.mode?.04:.345))/H;
 }
 let half=.5/z;px=clamp(px,half,1-half);py=clamp(py,half,1-half);
 let k=1-Math.exp(-dt*(lens.free?15:film.on?12:5.4));
 lens.z=lerp(lens.z,z,k);half=.5/lens.z;
 lens.x=clamp(lerp(lens.x,px,k),half,1-half);lens.y=clamp(lerp(lens.y,py,k),half,1-half);
 film.hx=W*.5+(wx-lens.x*W)*lens.z;film.hy=H*.5+(wy-lens.y*H)*lens.z;
 film.rx=b.w*(rearView?.034:.045)*lens.z;film.ry=b.h*(rearView?.185:.158)*lens.z;
 if(film.cut===1)film.rx=film.ry=R*.075*lens.z;
 if(film.cut===2){film.rx=W*.43;film.ry=H*.035}
 stage.classList.toggle('postcard',hold.open>.48);
 stage.classList.toggle('cinematic',hold.open<.55&&(lens.z>1.18||film.on&&n>=11.3));
 c.save();c.translate(.5*W,.5*H);c.scale(lens.z,lens.z);c.translate(-lens.x*W,-lens.y*H)
}
function worldHit(x,y){[x,y]=screenLens.hit(x,y);return [(x-.5*W)/lens.z+lens.x*W,(y-.5*H)/lens.z+lens.y*H]}
function lakeTravel(n){return W*.51*ramp(n,9.32,14.83)}
function chaseScale(){return 1+.054*cos(4.85*.67+.5)}
function driveShot(){
 let n=film.at,dir=rearView?1:-1;
 if(film.cut===0&&fx!==3){
  let w=car.w,h=w*(rearView?.416:.4);
  return {x:car.x,y:car.y+car.h-h,w,h}
 }
 let v=film.on&&n<4.1?1-smooth(n/4.1):0;
 let sw=film.reverse?-1:1;
 let d=s.moving?1:0;
 let q=film.on?min(n,4.85):4.85;
 let follow=(.039*sin((q-1.5)*.69)+.015*sin(q*.99))*d;
 if(film.on&&film.cut===2)follow+=lakeTravel(n)/W;
 let z=q===4.85&&d?chaseScale():1+d*(.054*cos(q*.67+.5)-.34*v);
 let w=car.w*z,h=w*(rearView?.416:.4);
 let x=car.x+car.w*.5+sin(yaw)*W*.068+dir*W*(follow-v*sw*(phone?.24:.39))-w*.5;
 let y=car.y+car.h*.964+(z-1)*H*.139-h*.965+sin(t*8)*power*.35;
 return {x,y,w,h}
}
// Sample the two body silhouettes once. Stars follow the same paths back into the paint.
const dustMap=[];
function dustFor(img,key=+rearView){
 if(dustMap[key])return dustMap[key];
 let w=420,h=170,g=surface(w,h).getContext('2d',{willReadFrequently:true}),all=[],rand=seed(101);
 g.drawImage(img,0,0,w,h);let data=g.getImageData(0,0,w,h).data;
 for(let j=0;j<17500;j++){
  let a=rand(),b=rand(),p=(Math.floor(b*h)*w+Math.floor(a*w))*4;
  if(data[p+3]<137)continue;
  let light=(data[p]+data[p+1]+data[p+2])/765;
  all.push([a,b,light]);
 }
 return dustMap[key]=all
}
function formingCar(img,x,y,w,h,f){
 let data=dustFor(img),n=film.at,vanish=n>10,near=rearView?.608:.45;
 let m=film.reverse?1:-1,base=y+h*.93;
 c.save();c.globalCompositeOperation='lighter';
 let amt=vanish?1-f:f,lim=min(data.length,[6050,4010,3000,2290,1940][level]);
 if(!vanish){
  let x0=x+(rearView?.73:.23)*w;
  for(let j=0;j<3;j++)ellipse(c,x0,base,w*(.23+amt*.59+j*.034),h*(.06+amt*.17+j*.011),color(pal[1],.39*sin(amt*Math.PI)),1.07);
  glow(c,x0,base,w*.72,pal[1],.79*sin(amt*Math.PI),h*.041);
 }
 for(let i=0;i<lim;i++){
  let [u,v,l]=data[i],p=verts[i];
  let z=1-smooth((f-p.w*.22-(rearView?1-u:u)*.22)/.54);
  let a=p.a+z*4.6+t*.8,dx=x+u*w,dy=y+v*h;
  let goalX=vanish?x+w*(near+(.07+.29*p.q)*cos(a)):cx+(p.u-.5)*R*.63;
  let goalY=vanish?y+h*(.77+(.2+.6*p.q)*sin(a)):baseY+sin(a)*R*.044;
  dx=lerp(dx,goalX,z)+w*z*(1-z)*cos(a)*.53*m;
  dy=lerp(dy,goalY,z)-h*(1-z)*z*(1.1+2.1*p.v);
  let opacity=clamp(f*5.8)*clamp((1-f)*3.25)*(.38+.6*l+.2*p.q);
  add(dx,dy,(1.3+2.8*l+p.q**5*4.4)*clamp(w/550,.65,1.66),p.w<.22?'#f8feff':p.q<.58?pal[1]:pal[2],opacity)
 }
 points.flush();c.restore()
}
function bodyLamp(b){return [b.x+b.w*(rearView?.235:.316),b.y+b.h*(rearView?.442:.605)]}
function sweepRoad(){
 let n=film.at;if(!film.on||yearEntry()||n<1.46||n>2.98)return;
 let u=ramp(n,1.46,2.54),a=ramp(n,1.46,1.72)*(1-ramp(n,2.54,2.98)),b=rideBox();
 let [x,y]=bodyLamp(b);
 let angle=(5.24+.92)*TAU+yaw+spin;
 let bx=s.mode?cx-R*.51:cx+R*cos(angle)*.379,by=s.mode?cy-R*.05:baseY+R*sin(angle)*.071;
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<38;i++){
  let k=max(0,u-i*.006),xx=lerp(x,bx,k),yy=lerp(y,by,k)-sin(k*Math.PI)*H*.226;
  star(c,xx,yy,i?4+(i%6):31,i%3?pal[1]:pal[3],a*(1-i/38));if(!i)flare(c,xx,yy,17,'#fdf8df',a,.085)
 }
 c.restore()
}
function endShot(){
 c.restore();letterInk(film.at);secretSignal();if(!film.on)return;
 let n=film.at;
 c.save();c.globalCompositeOperation='source-over';
 if(film.dusk>0){c.fillStyle=color('#000412',film.dusk*.964);c.fillRect(0,0,W,H)}
 c.globalCompositeOperation='lighter';
 if(film.shore)shoreDraw(n);else if(film.halo>0)throughRim(n);
 let spill=film.take>0&&n<2.1?n+19.6:n;
 if(!film.shore&&spill>16.34)fallingStarlight(spill);
 c.restore()
}
function throughRim(n){
 let v=film.halo,h=ramp(n,14,16.82),collapse=ramp(n,16.05,17.91),align=ramp(n,13.2,15.2),L=min(H,W);
 let x=lerp(film.hx,W*.5,align),y=lerp(film.hy,H*.49,align)+H*.235*collapse;
 let rx=lerp(film.rx,L*(.31+.38*h),align),ry=lerp(film.ry,L*(.31-.205*h),align)*(1-collapse*.92);
 let rot=-(1-collapse)*h*.407;
 glow(c,x,y,L*.63,pal[2],.43*v,L*(.45-.41*collapse));
 c.save();c.translate(x,y);c.rotate(rot);
 for(let j=0;j<21;j++){
  let d=.53+j*.049+.05*sin(t*.38+j);
  c.beginPath();let a=t*(.42+j*.013)+j*1.87;
  c.ellipse(0,0,rx*d,ry*d,0,a,a+1.45+j%5*.53);
  c.strokeStyle=color(j%6?pal[1]:pal[3],(.06+.29*(j%3===2))*v);c.lineWidth=j%6?.67:1.39;c.stroke()
 }
 c.restore();
 let N=[11700,7400,5360,4110,2850][level];
 for(let i=0;i<N;i++){
  let p=verts[i],r=.79+p.v*.436+(p.w-.5)*.086+(i%4===1?(p.u-.5)*h*1.68:0);
  let a=p.a+.91*t+p.q*.32+r*5*h;
  let dx=cos(a)*rx*r,dy=sin(a)*ry*r+(p.u-.5)*ry*.13;
  let xx=x+dx*cos(rot)-dy*sin(rot),yy=y+dy*cos(rot)+dx*sin(rot);
  let d=1.6+4.94*p.w**3+pulse*.85+(i%102===1?6:0);
  let cl=i%7===0?pal[3]:p.w>.82?'#f5faff':p.u>.6?pal[2]:pal[1];
  add(xx,yy,d,cl,v*(.44+p.v*.5));
  if(i%371===1)flare(c,xx,yy,8+p.v*8,cl,.76*v,.21)
 }
 points.flush();glow(c,x,y,L*.6,'#b2faff',v*h*.52,L*.013)
}

// The ring folds onto the lake. Two curving ribbons carry the light back to the road and tree.
function fallingStarlight(n){
 let u=ramp(n,16.34,21.68),alpha=ramp(n,16.34,17.7)*(1-ramp(n,19.85,21.65));
 let limit=[7800,5690,3460,2640,1970][level],half=min(W,H);
 for(let i=0;i<limit;i++){
  let p=verts[i],side=i%2===0,f=smooth((u-.39*p.q)/.62);
  let endX=side?car.x+car.w*p.u:cx+R*.32*cos(p.a);
  let endY=side?car.y+car.h*(.33+.48*p.v):baseY+.058*R*sin(p.a);
  let a=sin(f*Math.PI),r=side?1:-1,k=p.a+t*1.5+f*9;
  let x1=W*(.5+(.37+sin(p.b)*.049)*cos(p.a+t*.43)),y1=H*(.724+.032*sin(p.a+t*.43));
  let xx=lerp(x1,endX,f)+half*a*(.28*r+.085*cos(k));
  let yy=lerp(y1,endY,f)-half*a*(.5+.064*sin(k)+.17*p.w);
  let cl=i%5===0?pal[3]:i%3?pal[1]:'#e8f4ff';
  add(xx,yy,(2.5+4.1*p.q**4)*(1+.21*pulse),cl,alpha*(.35+.57*p.w));
  if(i%87===1){star(c,xx,yy,8+p.u*14,cl,alpha*p.q);flare(c,xx,yy,5+p.w*13,cl,alpha*p.u,.1)}
 }
 points.flush()
}
function lensMenu(){
 let sel=lens.free?-1:lens.focus;
 panel('镜头','<div class="pair" style="margin:0 0 1.1em">'+btn('end',s.mode?'新年终景':'点亮圣诞树','spark','','solid')+btn('jump','从头播放','reset',0)+'</div>'+(s.mode?'<div class="pair">'+btn('bell','跨年倒计时','burst')+btn('show','祝福烟花秀','spark')+'</div>':'')+'<div class="pair">'+btn('orbitHome','环视归位','reset')+btn('orbitTour','环视一周','spark')+'</div><div class="pair">'+btn('modecar',rearView?'切至车头':'切至车尾','reset')+btn('restoreZoom','恢复原始大小','full')+'</div>'+label('选择视角')+'<div class="lensgrid opts">'+['开场运镜','锁定全景','车身特写',s.mode&&s.clock&&Date.now()<endYear?'时钟特写':s.mode?'年份特写':'树顶特写'].map((k,i)=>btn('lenspick',k,['film','full','pin','spark'][i],i,sel===i?'sel':'')).join('')+'</div>'+
 label('从这里开始播放')+'<div class="pair">'+btn('jump','湖面星潮','reset',10.1)+btn('jump','银河落雪','spark',39.07)+'</div><div class="pair">'+btn('jump',s.mode?'穿过星河':'飞向树顶','spark',35.25)+btn('jump','湖畔追光','film',58.15)+'</div><p>轻点或横滑车身可切换前后视角，拖动背景可环视 360°。双指或滚轮缩放。动画只播一次，选「从头播放」可重看。轻触空白处唤回菜单。</p>')
}
function pickLens(i,offset=null){
 screenLens.reset();
 if(offset===39.07){
  if(s.mode)switchMode(0);
  s.visibleCar=true;s.moving=true;s.weather=1;freezeEnd();hold.snowfall=true;
  if(music.paused)startSound();return
 }
 releaseEnd();
 closePanel();lens.free=false;lens.focus=i;s.movie=false;
 if(i===0||i===2)s.visibleCar=true;
 if(i===0)s.moving=true;
 if(i!==1||offset!==null)changeEffect(-1);
 let sectionIndex=offset===null?0:Math.floor(offset/takeLength);
 reprise(offset===null?0:offset-sectionIndex*takeLength);
 film.route=sectionIndex;if(sectionIndex===2)film.longTake=true;
 if(offset!==null){if(offset===0){orbitReset();music.currentTime=0}if(music.paused)startSound();menuShow(false)}
}
$('lens').onclick=lensMenu;

const openingShot=new URLSearchParams(location.search).get('shot');
// A single moving light carries each shot, then becomes the leading edge of the lettering.
const headline=$('heading'),subhead=$('wish'),counter=$('timeLeft');
let letterBox=null,inkState='',lastNote='',hintUntil=-10;
function bookend(x,y){return [W*.5+(x-lens.x*W)*lens.z,H*.5+(y-lens.y*H)*lens.z]}
function penPosition(p,box){
 let dx=(p-.5)*box.w;
 return [box.x+dx,box.y+box.h*.1-dx*.087+box.h*(.068*sin(p*57)+.032*sin(p*111))]
}
function letterInk(n){
 let peak=$('editHead')?9.45:hold.open>.46?(s.mode?clamp(hold.age-7.58,0,9.42):clamp(hold.age+.36,0,9.42)):film.on?n:10,custom=!!s.custom[s.mode],a=custom?.47:s.mode?.345:.351;
 let progress=a*ramp(peak,5.54,6.61)+(1-a)*ramp(peak,6.89,8.58);
 if(s.mode&&!custom)progress=.345*ramp(peak,5.54,6.51)+.325*ramp(peak,6.71,7.49)+.33*ramp(peak,7.68,8.58);
 let visible=ramp(peak,5.51,5.75)*(1-ramp(peak,10.82,11.21));
 let note=ramp(peak,8.56,9.13)*(1-ramp(peak,10.55,10.94));
 let state=progress.toFixed(3)+'/'+visible.toFixed(2);
 if(inkState!==state){
  headline.style.opacity=visible.toFixed(2);
  let mask=progress>.999?'none':'linear-gradient(90deg,#000 '+(progress*108-6).toFixed(1)+'%,transparent '+(progress*108+.5).toFixed(1)+'%)';
  headline.style.webkitMaskImage=mask;headline.style.maskImage=mask;
  $('greeting').classList.toggle('sleeping',progress<.1||visible<.1);
  inkState=state
 }
 let noteKey=note.toFixed(2);
 if(lastNote!==noteKey){
  subhead.style.opacity=noteKey;subhead.style.transform='translateY('+(1-note)*8+'px)';
  counter.style.setProperty('--clockAlpha',noteKey);lastNote=noteKey
 }
 if($('editHead')||hold.open>.46||!film.on||n<4.72||n>8.96)return;
 if(!letterBox){
  let r=headline.getBoundingClientRect();let [x,y]=screenLens.hit(r.left+r.width*.5,r.top+r.height*.5);letterBox={x,y,w:headline.offsetWidth*.971,h:headline.offsetHeight}
 }
 let rect=letterBox,p2=penPosition(progress*.968+.012,rect);
 let [sx,sy]=bookend(cx,cy-R*(s.mode?.18:.514)),u=ramp(n,4.78,5.59),a1=ramp(n,4.72,4.99)*(1-ramp(n,8.53,8.96));
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<31;i++){
  let v=clamp(u-(1-u*u)*i*.013),z=1-v;
  let end=i&&n>5.56?penPosition(max(.012,progress*.968+.012-i*.00245),rect):p2;
  let x=z*z*sx+2*v*z*(phone?W*.31:W*.34)+v*v*end[0],y=z*z*sy+v*v*end[1]+2*v*z*H*(phone?.06:.028);
  let strength=a1*(1-i/31);
  star(c,x,y,i?3.4+(i%4):25,'#ffe3a3',strength*(i?.48:1));
  if(!i){flare(c,x,y,18+4*sin(t*6),'#fff5da',a1,.09);glow(c,x,y,59,pal[3],a1*.25,3)}
 }
 c.restore()
}
function ignition(){
 if(!film.on||yearEntry())return;
 let n=film.at;if(n>=2.65)return;
 let b=rideBox(),[headX,headY]=bodyLamp(b);
 let fade=1-ramp(n,.28,1.91);
 c.save();
 if(film.take===0){c.globalCompositeOperation='source-over';c.fillStyle=color('#010413',fade*.94);c.fillRect(0,0,W,H)}
 c.globalCompositeOperation='lighter';
 let v=ramp(n,0,1.16);
 if(n<1.29){
  for(let i=0;i<32;i++){
   let u=clamp(v-i*.006),x=lerp(W*.5,headX,u)+sin(Math.PI*u)*W*.062,y=lerp(H*.4,headY,u)-sin(Math.PI*u)*H*.047;
   star(c,x,y,i?3+i%4:24,pal[1],(1-i/32)*.91);if(!i)flare(c,x,y,17+6*sin(4*n),'#fcfeff',.97,t*.61)
  }
 }
 let light=ramp(n,.82,1.21)*(1-ramp(n,1.82,2.63));
 if(light>0){
  let hue=rearView?'#ff5578':'#b5ecff';
  for(let xx of [headX]){
   glow(c,xx,headY,b.w*.254,hue,light,.021*b.h);star(c,xx,headY,b.w*.083,hue,light);flare(c,xx,headY,b.w*.055,'#ddf9ff',.84*light,.08)
  }
 }
 c.restore()
}
function skylineWave(){
 if(!film.on||film.cut!==2)return;
 let n=film.at,h=H*(phone?.632:.716),a=ramp(n,5.8,7.2)*(1-ramp(n,12.61,14.63));
 if(a<.01)return;
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<52;i++){
  let u=i/52,hot=clamp(1-abs(ramp(n,6.7,13.4)-u)*5.7);
  if(!hot)continue;
  let col=i%4?pal[1]:pal[3],x=u*W;
  star(c,x,h,12+hot*19,col,hot*a);glow(c,x,h+9,H*.011,col,.6*hot*a,H*(.064+.055*verts[i].q))
 }
 c.restore()
}
function secretSignal(){
 let a=t-hintUntil;
 if(a<=0||a>=1.4)return;
 c.save();c.globalCompositeOperation='lighter';let anchor=bookend(cx,cy-R*(s.mode?.06:.514));
 for(let j=0;j<7;j++){
  let b=j*TAU/7-1.57+a*.71,r=ramp(a,0,.85)*min(W,H)*.146;
  let x=anchor[0]+cos(b)*r,y=anchor[1]+sin(b)*r,l=1-ramp(a,.55,1.35);
  flare(c,x,y,15,pal[3],l,.16);star(c,x,y,22,'#fff3ce',l)
 }
 c.restore()
}

// Light starts at the headlamp and settles into an orbit on the water.
function shoreDraw(n){
 const f=ramp(n,9.93,12.67);if(!f||!drivingBox)return;
 const b=drivingBox,hue=rearView?'#ff9861':'#c2efff';
 const [x,y]=bookend(...bodyLamp(b));
 const wave=ramp(n,10.47,12.5),light=sin(Math.PI*f);
 glow(c,x,y,W*.31,hue,.49*light,H*.011);
 const tau=.46+t*.1;
 for(let j=0;j<3;j++){
  const path=new Path2D();
  for(let i=0;i<=108;i++){
   let u=i/108,k=clamp(1.21*f-u*.25),theta=TAU*(tau+k+.005*j);
   let X=lerp(x,W*(.5+(.398-.03*j)*cos(theta)),k),Y=lerp(y,H*(.71+.053*sin(theta)),k)-H*.063*sin(k*Math.PI);
   path.lineTo(X,Y);
   if(i%9===0)star(c,X,Y,(i===0?29:6),j?'#ffe4a8':hue,light*(1-u))
  }
  c.strokeStyle=color(j?'#ffe4a8':hue,.72*light);c.lineWidth=j?.64:1.3;c.stroke(path)
 }
 for(let i=0;i<(level>=3?780:1340);i++){
  let p=verts[670+i],theta=p.a+n*.9,d=.36*Math.sqrt(p.q),k=ramp(n,10.29+p.v,12.74);
  let xx=lerp(x,W*(.5+d*cos(theta)),k),yy=lerp(y,H*(.71+.13*d*sin(theta)),k)-H*.46*k*(1-k)*p.w;
  add(xx,yy,2+5*p.w,i%4?'#ffd492':hue,wave*(.26+.67*p.u))
 }
 points.flush();glow(c,.5*W,.71*H,W*.49,'#ffcb78',.42*wave,H*.017)
}

// This cue belongs only to the ordinary New Year's Eve opening.
// Its two sets of strokes follow the old front and rear plates in 1000-unit space.
const arrivalCurves=[];
function yearEntry(){
 return s.mode&&film.on&&film.take===0&&film.at<5.4&&!hold.locked&&!hold.open&&!clockShow.kind&&fx<0
}
function arrivalLines(back){
 if(arrivalCurves[+back])return arrivalCurves[+back];
 const lines=back?[
  [[957,195],[935,142,887,141,829,116],[759,50,699,19,612,13],[432,-4,339,19,184,115],[134,130,100,130,61,171]],
  [[58,182],[143,129,284,182,453,151],[601,133,753,134,880,145]],
  [[142,124],[314,92,479,156,526,104],[621,2,686,24,779,123]],
  [[53,183],[40,231,42,304,71,324],[182,361,454,351,547,341],[575,163,651,152,672,327],[752,326,842,318,894,311],[907,143,959,165,966,300]],
  [[105,166],[41,175,51,193,104,193],[211,194,368,193,456,189],[548,186,455,156,391,165]]
 ]:[
  [[950,199],[932,170,853,167,817,138],[724,63,616,47,467,77],[390,94,340,139,287,165],[195,182,106,174,54,232]],
  [[56,254],[183,197,317,210,428,183],[559,161,743,190,920,158]],
  [[293,165],[446,32,732,19,821,137],[827,172,686,162,502,161]],
  [[45,234],[36,261,41,294,37,329],[62,358,260,350,377,344],[379,202,504,145,511,337],[583,335,774,313,820,311],[845,153,935,209,931,306]],
  [[227,252],[245,244,301,217,346,214],[362,214,378,210,354,244],[346,262,312,265,228,253]]
 ];
 return arrivalCurves[+back]=lines.map(sampleCurve)
}
function waterArrival(b,n){
 const {x,y,w,h}=b,edge=y+h*.937,scale=w/1000;
 const gold='#ffcf86',ice='#c1e7ff',fade=1-ramp(n,3.03,4.58);
 const line=arrivalLines(rearView),origin=line[0][0];
 const x1=x+origin[0]*scale,y1=y+origin[1]*scale;
 c.save();c.globalCompositeOperation='source-over';
 c.fillStyle=color('#010614',.52*fade+.46*(1-ramp(n,0,1.4)));c.fillRect(-W*.15,-H*.15,1.3*W,1.3*H);
 c.globalCompositeOperation='lighter';
 const sweep=ramp(n,.02,1.23),light=ramp(n,.02,.36)*(1-ramp(n,1.08,1.75));
 if(light>.002){
  const curve=u=>[lerp(W*1.03,x1,u)-w*.079*sin(Math.PI*u),edge+H*.061*(1-u)-.03*H*sin(u*Math.PI)+(y1-edge)*u**4];
  for(let i=0;i<85;i++){
   const p=clamp(sweep-i*.0065),[a,d]=curve(p),k=light*(1-i/85);
   if(!p)break;
   glow(c,a,d,w*.021,gold,k*.42,1.8);
   if(i%3===0)glow(c,a,d+H*.006,w*.008,gold,k*.12,H*.044);
   if(!i)needle(c,a,d,w*.064,'#ffdf9e',light)
  }
 }
 const alive=ramp(n,.97,1.3)*(1-ramp(n,3.2,4.38));
 if(alive>.001){
  c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
  for(let j=0;j<5;j++){
   const p=ramp(n,[.99,1.61,1.84,2.04,2.53][j],[2.58,2.92,2.96,3.49,3.14][j]);
   if(!p)continue;
   const tone=j===4&&rearView?'#ff5466':j===1?'#ffe4b6':ice;
   const path=line[j],energy=alive*(j===2||j===3?.58:1);
   arcLine(c,path,0,p);
   for(let [width,opacity] of [[20,.033],[7,.145],[2.05,.76]]){
    c.lineWidth=max(width,1/scale);c.strokeStyle=color(tone,energy*opacity);c.stroke()
   }
   const hot=energy*(1-ramp(p,.72,1)),tip=path[Math.floor(600*p)];
   arcLine(c,path,max(0,p-.135),p);c.strokeStyle=color('#fff9f1',hot);c.lineWidth=3.1;c.stroke();
   needle(c,tip[0],tip[1],j===0?47:26,tone,hot);
   for(let i=0;i<56;i++){
    const v=verts[310+j*60+i],u=p-v.u*.24;
    if(u<=0)continue;
    const [a,d]=path[Math.floor(u*600)];
    star(c,a+v.u*12*sin(v.a+t),d-v.u*v.u*57*v.w,2+9*v.q,tone,hot*(1-v.u)*v.w)
   }
  }
  c.restore()
 }
 const on=ramp(n,2.59,3.06)*(1-ramp(n,3.38,4.16)),lamp=rearView?'#ff345a':'#c4eaff';
 if(on>.001){
  const [a,d]=bodyLamp(b);
  needle(c,a,d,w*.099,lamp,on);glow(c,a,d,w*.21,lamp,on*.58,h*.075);
  glow(c,a,edge,w*.17,lamp,on*.46,h*.042)
 }
 const echo=ramp(n,2.85,3.61)*(1-ramp(n,4.15,5.4));
 if(echo>.001){
  const p=ramp(n,2.86,5.37);
  for(let j=0;j<108;j++){
   const v=verts[1490+j],a=x+w*(.35+(v.u-.5)*(.43+.81*p)),d=edge+(H-edge)*(.02+p*v.w*.94);
   glow(c,a,d,w*(.006+.056*v.q**3),j%3?gold:ice,echo*(1-p*.57)*(.28+.27*sin(v.a+n*5)),.62+v.q*.67)
  }
 }
 c.restore()
}

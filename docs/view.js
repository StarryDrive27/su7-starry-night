"use strict";
const canvas=$('art'),c=canvas.getContext('2d',{alpha:false,desynchronized:true}), stage=$('stage');
const surface=(w,h)=>{let a=document.createElement('canvas');a.width=max(1,Math.round(w));a.height=max(1,Math.round(h));return a};
let W,H,D,cx,cy,R,topY,baseY,phone,car, sky,city,fxImg,skyTint,grid,pal,scaling=1,stale=true;
const assets={};
function picture(file){if(assets[file])return assets[file];const v=new Image();assets[file]=v;v.onload=()=>{
 const ready=()=>{
  v.drawable=true;
  if(file===s.scene)stale=true;
  if(file==='su7'||file==='rear')idleFrame(()=>dustFor(v,+(file==='rear')))
 };
 if(typeof v.decode==='function')v.decode().then(ready,ready);else ready()
};v.src='img/'+file+'.webp';return v}
picture(0);picture('su7');picture('rear');
const color=(hex,a)=>hex+padHex(Math.round(255*clamp(a))),padHex=v=>v.toString(16).padStart(2,'0');
function ellipse(g,x,y,rx,ry,col,lw=1,rot=0){if(rx<=0||ry<=0)return;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.strokeStyle=col;g.lineWidth=lw;g.stroke()}
const idleFrame=task=>window.requestIdleCallback?window.requestIdleCallback(task,{timeout:800}):setTimeout(task,56);
// Reuse the same light falloff across the sky, headlamps and lake.
const halos=Object.create(null),baubles=Object.create(null);
function glow(g,x,y,r,col,alpha=1,h=r){
 if(r<=0||h<=0||alpha<.002)return;
 let tex=halos[col];
 if(!tex){
  tex=halos[col]=surface(128,128);
  let ctx=tex.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,col);gr.addColorStop(.22,color(col,.56));gr.addColorStop(.55,color(col,.18));gr.addColorStop(1,color(col,0));
  ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
 }
 let aa=g.globalAlpha;g.globalAlpha=aa*min(1,alpha);g.drawImage(tex,x-r,y-h,2*r,2*h);g.globalAlpha=aa
}
function flare(g,x,y,r,col,alpha=1,tilt=0){
if(r<.2)return;g.save();g.translate(x,y);g.rotate(tilt);g.globalAlpha*=clamp(alpha);g.beginPath();
g.moveTo(0,-r);for(let i=0;i<4;i++){g.bezierCurveTo(r*.035,-r*.061,r*.061,-r*.035,r,0);g.rotate(Math.PI/2)}
g.fillStyle=col;g.fill();g.restore()}
function trail(g,x,y,xx,yy,col,width){const gr=g.createLinearGradient(x,y,xx,yy);gr.addColorStop(0,'transparent');gr.addColorStop(.82,col);gr.addColorStop(1,'#ffffff');g.strokeStyle=gr;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke()}
function resize(){
W=stage.clientWidth;H=stage.clientHeight;if(s.quality===0)level=4;if(s.quality===2)level=0;
let maxSide=[2340,1500,1120,946,821][level],maxPixels=[3300000,1300000,815000,541000,402000][level];
D=min(devicePixelRatio||1,level===0?1.62:1.15,maxSide/max(W,H),Math.sqrt(maxPixels/(W*H)));phone=H>W;
canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);c.setTransform(D,0,0,D,0,0);
let a=phone?min(.379*H,.916*W):min(.60*H,.445*W);
cx=W*(phone?.5:.651);baseY=H*(phone?.665:.756);topY=baseY-a;R=a;cy=(topY+baseY)*.5;
let w=phone?min(W*.82,H*.465):min(W*.404,H*.69);car={x:W*(phone?.464:.378)-w*.5,y:H*(phone?.794:.845)-w*.40,w,h:w*.40};
stale=true;fitTitle();if(typeof points!=='undefined')points.resize();
}
function fitTitle(){letterBox=null;let el=$('heading');el.style.fontSize='';el.style.removeProperty('--yearFit');
if(s.mode&&s.custom[1]){
 const f=el.classList.contains('cn')?1.11:.63;
 el.style.setProperty('--yearFit',((phone?85:60)/max(1,Array.from(el.textContent).length*f))+'vw')
}
let wid=el.getBoundingClientRect().width,limit=W*(phone?.94:.445);if(wid>limit&&limit>0)el.style.fontSize=parseFloat(getComputedStyle(el).fontSize)*limit/wid+'px'}
const atlas={};
function star(g,x,y,r,col,a){let v=atlas[col];if(!v){v=surface(64,64);let p=v.getContext('2d');glow(p,32,32,32,col,.52);glow(p,32,32,13,col,.83);p.beginPath();p.arc(32,32,4.8,0,TAU);p.fillStyle='#ffffff';p.fill();atlas[col]=v}g.globalAlpha=clamp(a);g.drawImage(v,x-r,y-r,2*r,2*r);g.globalAlpha=1}
function bg(){
pal=themes[s.mode?s.yearTheme:s.theme];stage.style.setProperty('--ice',pal[1]);let random=seed(710+s.scene);stale=false;
const h=H*(phone?.632:.716),k=s.scene,small=min(W,H);
sky=surface(W*D,H*D);const g=sky.getContext('2d');g.scale(D,D);g.fillStyle='#01040e';g.fillRect(0,0,W,H);
let src=picture(k),wide=phone?1.3*H:W,Y=h-H*([.673,.743,.74,.79,.806,.79,.83,.73,.78][k]);
if(src.drawable){
g.save();g.globalAlpha=k===0?.32:.46;g.globalCompositeOperation='screen';let x=phone?-.22*(wide-W):0;g.drawImage(src,x,Y,wide,H);g.restore();
let shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#01030b');shade.addColorStop(.13,'#02041282');shade.addColorStop(.52,'#03051855');shade.addColorStop(.70,'#0102122a');shade.addColorStop(.88,'#010516ae');shade.addColorStop(1,'#020511');g.fillStyle=shade;g.fillRect(0,0,W,H)}
g.globalCompositeOperation='lighter';glow(g,cx,cy,.85*R,pal[4],.31);glow(g,W*.3,h,W*.67,pal[2],.13,H*.17);glow(g,cx,h,W*.42,pal[2],.23,H*.16);
for(let i=0;i<360;i++){let z=random(),x=z*W,y=h*.66-Math.sin(z*4-1.4)*.31*H+(random()+random()+random()-1.5)*H*.09;let f=random();glow(g,x,y,(.02+f*.09)*small,random()>.75?'#856eff':pal[2],.012+random()*.014)}
for(let i=0;i<(phone?950:2140);i++){let x=random()*W,y=random()*h,rr=(random()**6*1.26+.32)*min(1.65,small/705);if(i%4===0)y=(h*.66-Math.sin(x/W*4-1.4)*.31*H)+(random()+random()+random()-1.5)*H*.11;g.fillStyle=color(i%4?'#ccddff':pal[3],.13+.5*random());g.fillRect(x,y,rr,rr);if(rr>1.29&&i%2===0)star(g,x,y,rr*3,pal[1],.6)}
if(k===4||k===8){glow(g,W*.77,H*.402,small*.32,pal[1],.2);ellipse(g,W*.81,H*1.05,H*.69,H*.69,color(pal[1],.8),1)}
if([0,1,2,5,7].includes(k))skyline(g,h,random,k);
g.globalCompositeOperation='source-over';
let gr=g.createLinearGradient(0,h,0,H);gr.addColorStop(0,'#0104173a');gr.addColorStop(.6,'#00042048');gr.addColorStop(1,'#010310fa');g.fillStyle=gr;g.fillRect(0,h,W,H-h);
g.globalCompositeOperation='lighter';
for(let i=0;i<34;i++){let z=(i/34)**2;g.fillStyle=color(pal[1],.025+.11*random());g.fillRect(0,h+z*(H-h),W,.45)}
for(let i=-33;i<=33;i++){let x=W*.54+i*small*.136;g.strokeStyle=color(pal[2],.12);g.lineWidth=.65;g.beginPath();g.moveTo(W*.54+(x-W*.54)*.016,h);g.lineTo(x,H);g.stroke()}
for(let i=0;i<1000;i++){let d=random(),x=random()*W,y=h+d*d*(H-h);star(g,x,y,.5+random()**4*4,i%3?pal[1]:pal[3],.2+random()*.6)}
glow(g,cx,baseY,R*.52,pal[2],.58,R*.09);glow(g,cx,baseY,R*.39,pal[1],.27,R*.013);
glow(g,W*.19,h,W*.23,pal[2],.18,.03*H);
if(k===6){for(let j=0;j<45;j++){const x=random()*W,u=(.03+random()*.24)*H;for(let i=0;i<140;i++){let b=random();star(g,x+(random()-.5)*u*.67*b,h-u+b*u,u*.022,pal[3],random()*.8)}}}
}
function skyline(g,h,rand,k){
let u=H/800;
for(let i=0;i<95;i++){let x=rand()*W,w=(3+rand()*19)*u,ht=(.009+rand()**2*(k===7?.22:.074))*H,ton=i%4?pal[2]:pal[1];
if(x>cx-.29*R&&x<cx+.29*R)ht*=.6;
if(k===1)ht*=.43;
g.strokeStyle=color(ton,.42);g.lineWidth=.57;g.strokeRect(x,h-ht,w,ht);
g.fillStyle=color(ton,.42);for(let a=0;a<w;a+=3*u)for(let b=3;b<ht;b+=5*u)if(rand()<.34)g.fillRect(x+a,h-b,1.1*u,1.5*u);
for(let b=0;b<ht;b+=2*u)if(rand()>.54)g.fillRect(x+rand()*w,h+b*.95,rand()*w*.8,.5*u);
if(i%4===0)star(g,x,h-ht,u*5,pal[3],.62)}
if(k===0){
let x=W*(phone?.134:.18),a=H*(phone?.132:.246);g.save();g.translate(x,h);g.scale(a,a);
for(let sign of [1,-1]){g.save();g.scale(sign,1);for(let n=0;n<13;n++){let p=n/12;g.strokeStyle=color(n<2?pal[1]:pal[2],.88-.47*p);g.lineWidth=.004;
g.beginPath();g.moveTo(.086+.123*p,0);g.bezierCurveTo(.087+.122*p,-.33,.135+.08*p,-.85-.157*p,0,-.85-.15*p);g.stroke()}
for(let n=0;n<44;n++){let yr=n/44;g.fillStyle=color(n%6===0?pal[3]:pal[1],.48);g.fillRect(yr<.88?.097:0,-yr,.102+(yr>=.88?.078:0),.004)}
star(g,.136,-.99,.055,pal[3],1);g.restore()}g.restore()}
g.fillStyle=color(pal[1],.56);g.fillRect(0,h,W,.7)
}
const flakes=Array.from({length:470},()=>[rnd(),rnd(),rnd()**3,rnd()*TAU]);
function flakesLayer(){
c.save();c.globalCompositeOperation='lighter';const frost=s.weather===1, wild=clamp(1-(t-flareTime)*.31);let k=s.mode?8:level<2?30:12;
if(frost&&s.mode){
for(let i=0;i<k;i++){
let p=verts[231+i],z=p.q,l=.42+.5*z,puff=cos(t*.44+p.b),u=1.41*t+p.a;
let x=(p.u*W+70*puff+(s.moving?roads*W*(s.rear?-.049:.049):0)*z+W*1000)%W;
let y=((p.w+t*(.025+.09*z)+.021*cos(u))%1)*H;
let close=i%13===0,rr=(1.05+z*3.35)*(close?1.8:1)*clamp(H/844,.65,1.5);
if(close){star(c,x,y,rr*3.6,'#deedff',.36*l);glow(c,x,y,rr*2.3,'#e9f6ff',.23*l);continue}
if(z>.42&&i%2===0){
c.save();c.translate(x,y);c.rotate(u*.22);c.scale(rr,rr);c.beginPath();for(let j=0;j<6;j++){c.moveTo(0,0);c.lineTo(0,-1);c.moveTo(-.25,-.76);c.lineTo(0,-.51);c.lineTo(.25,-.76);c.rotate(TAU/6)}c.strokeStyle=color('#e3f6ff',.53*l);c.lineWidth=.2;c.stroke();c.restore()}
star(c,x,y,rr*2.42,'#d5efff',.67*l)
}}
if(fx<0&&wall-showStart>16&&(film.on||!s.moving)){
let entry=film.on?(film.at<6?film.tree:1):s.moving?smooth((trip-1.32)/3.55):(t*.128)%1;
if(!s.mode&&entry>0&&entry<1){for(let j=0;j<39;j++){let k=max(0,entry-j*.0024),y=1-k,theta=(y*5.24+.92)*TAU+yaw+spin;
let r=(.365*y+.014)*R*zoom,x=cx+cos(theta)*r,v=cy+(y-.5)*R*zoom+sin(theta)*r*.187;
star(c,x,v,j?16:48,'#ffce7c',1-j/39);if(!j)flare(c,x,v,23,'#fff5dc',.87,.11)}}
if(wild>0&&!s.mode){glow(c,cx,cy-R*.5,R*.38,'#ffddd0',.41*wild);glow(c,cx,cy-R*.5,R*.67,'#fff8db',wild*.72,R*.006);
for(let j=0;j<169;j++){let p=verts[813+j],r=R*Math.pow(1-wild,.67)*p.v*.57;star(c,cx+cos(p.a)*r,cy-R*.51+sin(p.a)*r+R*(1-wild)**2*.56,1+p.q*10,pal[3],wild)}}
}
for(let j=0;j<44;j++){
let x=W*(j+.5)/44,h=H*(phone?.632:.716),p=verts[j];let rr=(1.6+pulse*4+2*bass+p.u*3)*(.65+.35*sin(t*5+j));
if((s.mode||s.moving)&&(!drivingBox||!s.visibleCar||x<drivingBox.x||x>drivingBox.x+drivingBox.w||h<drivingBox.y||h>drivingBox.y+drivingBox.h||film.body<.4)){let l=(1+cos(14*x/W-t*3))*.5;star(c,x,h,l*rr*1.85,j%3?pal[1]:pal[3],.74);glow(c,x,h+7,1.9,pal[2],l*.65,13+mid*18)}
}
c.restore()}
function festiveOrnaments(sx,sy,S,theta,intro){
for(let i=0;i<59;i++){
let p=verts[663+i],y=(.11+Math.sqrt(p.v)*.855),a=theta+i*2.404+.14,d=S*y*.34,z=sin(a)*d;
if(z<-.01||film.on&&y<1-film.tree)continue;
let tx=sx+cos(a)*d,ty=sy+(y-.5)*S+z*(.186+pitch)+.007*S*sin(t+p.b),sz=(1.6+3.4*p.w)*clamp(S/400,.72,1.6)*intro;
if(sz<.2)continue;
let tint=i%4===1?'#ff9566':i%4===2?pal[1]:pal[3];
star(c,tx,ty,sz*5.1,tint,.72+.16*sin(3*t+p.b));
let bead=baubles[tint];
if(!bead){
 bead=baubles[tint]=surface(32,32);let g=bead.getContext('2d');
 let gr=g.createRadialGradient(10,10.4,0,16,16,16);
 gr.addColorStop(0,'#ffffff');gr.addColorStop(.22,tint);gr.addColorStop(.74,color(tint,.68));gr.addColorStop(1,'#fffdeb');
 g.fillStyle=gr;g.beginPath();g.arc(16,16,16,0,TAU);g.fill()
}
c.globalCompositeOperation='source-over';c.drawImage(bead,tx-sz,ty-sz,sz*2,sz*2);c.globalCompositeOperation='lighter'
}}

function skyMotion(){
c.globalCompositeOperation='lighter';
for(let i=0;i<(level<2?112:46);i++){let a=flakes[i],b=.5+.49*sin(t*1.67+a[3]*9);let x=a[0]*W,y=a[1]*H*.69;star(c,x,y,2+a[2]*6,i%4?pal[1]:pal[3],b*.7);if(i%10===0)flare(c,x,y,3+b*6,'#edfcff',b*.68,.08)}
for(let i=0;i<3;i++){let r=(t*.151+i*.333+.02)%1;if(r>.24)continue;let x=(.39+i*.32-r*1.12)*W,y=(.03+r*.94+i*.025)*H;let f=sin(r/.24*Math.PI);c.globalAlpha=f;trail(c,x+.116*W*f,y-.099*H*f,x,y,'#91bdff',1.3);star(c,x,y,15,pal[1],f)}
if(fx===6||s.scene===3){for(let a=0;a<3;a++){c.beginPath();for(let i=0;i<=90;i++){let u=i/90,x=W*u,y=H*(.23+sin(7*u-t*.32+a)*.085+.035*cos(12*u+t*.23)+a*.049);c.lineTo(x,y)}c.strokeStyle=color(a===1?'#43efcd':pal[1],.33);c.lineWidth=1.1;c.stroke();
let gr=c.createLinearGradient(0,.06*H,0,.46*H);gr.addColorStop(0,'transparent');gr.addColorStop(1,color(a===1?'#23ffa8':pal[2],.42));c.lineTo(W,.06*H);c.lineTo(0,.06*H);c.fillStyle=gr;c.fill()}}
c.globalCompositeOperation='source-over'}
function snow(){
if(!s.weather||fx===3||s.weather===1&&!s.mode)return;
c.globalCompositeOperation='lighter';
for(let i=0;i<(phone?58:[195,128,74,68,48][level]);i++){let a=flakes[i],z=a[2],b=sin(a[3]+t*.44),r=.48+z*1.85;
let y=((a[1]+t*(.014+.06*z)*(s.weather===2?4:1))%1)*H,x=(a[0]*W+sin(t*.41+a[3])*(8+z*20)+W+(s.weather===2?-y*.12:0))%W;
if(s.weather===2){c.strokeStyle=color(pal[1],.17+z*.19);c.lineWidth=.65;c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y-11-z*9);c.stroke()}
else{if(z>.67){star(c,x,y,r*4,'#bbddff',.33+abs(b)*.38)}
c.fillStyle=color(i%6?'#e9f8ff':pal[3],.26+.37*b*b);c.beginPath();c.arc(x,y,r*.77,0,TAU);c.fill()}}
c.globalCompositeOperation='source-over'}


// The particles are projected in world space and batched into a single call per pass.
// A reusable additive light field avoids GPU readbacks and draws each active region once.
let level=s.quality===1&&navigator.hardwareConcurrency<=4?3:2;
const points=(()=>{
 const el=surface(1,1),g=el.getContext('2d',{alpha:false,willReadFrequently:true}),rgb=Object.create(null);
 let img,data,w,h,lo,hi,lx,rx,step=1;
 const radii=[];
 for(let j=0;j<49;j++){
  let r=j*.5,rr=Math.ceil(r*.38),stamp=[];
  for(let y=-rr;y<=rr;y++)for(let x=-rr;x<=rr;x++){
   let v=(x*x+y*y)/(r*r+.005),f=.18*Math.exp(-19*v)+.84*Math.exp(-88*v)+.55*Math.exp(-344*v);
   if(f>.024)stamp.push([x,y,Math.min(.96,f)])
  }
  radii.push(stamp)
 }
 function pixel(k,col,a){
  data[k]+=col[0]*a;data[k+1]+=col[1]*a;data[k+2]+=col[2]*a;data[k+3]=255
 }
 return {resize(){
  step=D;w=el.width=canvas.width;h=el.height=canvas.height;
  img=g.createImageData(w,h);data=img.data;lo=h;hi=0;lx=w;rx=0
 },active:()=>true,add(x,y,r,col,a){
  if(a<.027||r<=0||x<0||x>=W||y<0||y>=H)return;
  const b=rgb[col]||(rgb[col]=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)]);
  let u=x*step,v=y*step,ix=u|0,iy=v|0,k=(iy*w+ix)*4,sz=r*step;
  if(ix<lx)lx=ix;if(ix>rx)rx=ix;if(iy<lo)lo=iy;if(iy>hi)hi=iy;
  let dx=u-ix,dy=v-iy;
  a*=Math.min(1.52,sz*.248+.13)*(level===1?1.07:level===0?.94:1.24);
  pixel(k,b,a*(1-dx)*(1-dy));pixel(k+4,b,a*dx*(1-dy));k+=w*4;
  pixel(k,b,a*(1-dx)*dy);pixel(k+4,b,a*dx*dy);
  if(sz>=4.4&&ix>10&&ix<w-11){
   let st=radii[Math.min(48,Math.round(sz*2))];k-=w*4;
   for(let i=0;i<st.length;i++){let v=st[i];pixel(k+(v[0]+w*v[1])*4,b,v[2]*a*.58)}
  }
 },flush(target=c){
  target.globalAlpha=1;if(hi<lo)return;
  let l=Math.max(0,lx-10),t=Math.max(0,lo-10),bw=Math.min(w,rx+12)-l,bh=Math.min(h,hi+12)-t;
  if(bw>0&&bh>0){
   g.putImageData(img,0,0,l,t,bw,bh);
   target.drawImage(el,l,t,bw,bh,l/step,t/step,bw/step,bh/step);
   data.fill(0,t*w*4,(t+bh)*w*4)
  }
  lo=h;hi=0;lx=w;rx=0
 }}
})();
const add=points.add, rng=seed(722);
let count=24600;
const verts=Array.from({length:count},(_,i)=>{
const v=rng(),u=rng(),q=rng(),a=rng()*TAU,w=rng(),b=rng()*TAU;
let kind=i%10, y=.022+.978*Math.pow(v,.725),angle=a,dist=.356*y**1.08;
if(kind<=5){
let z=(y*10.5+.08*sin(angle*4)+.06*sin(angle*9))%1;
dist*= (.44+.54*Math.sqrt(u))*(.78+.36*z+.05*sin(a*27+y*22));y+=.022*y*sin(a*7+y*14)+.044*(u-.5)*y;
}else if(kind<=8){
let f=kind===8;angle=(y*(f?4.64:5.24)+.92)*TAU+(f?1.8:0)+(w-.5)*.24;
dist=(.365*y+.014)*(1+(q-.5)*.12);y+=((u-.5)*.046+(w-.5)*.014)*(.38+.89*y)+.01*sin(angle*3.5);
}else{dist=.434*y*(.68+u*.63);y+=(w-.4)*.11*y}
return {v,u,q,a,w,b,kind,y,angle,dist,sz:(1.8+q**5*5.7)*(i%179===0?2:1)}
});
function orbit(g,x,y,w,h,f,power=1){
g.globalCompositeOperation='lighter';
for(let j=0;j<6;j++){let q=1-j*.088;ellipse(g,x,y,w*q,h*q,color(j===1?pal[3]:pal[1],(j===2?.38:.18)*power),j===2?1.1:.65);
g.beginPath();g.ellipse(x,y,w*q,h*q,0,t*.4+2*j,t*.4+2*j+1.14);g.lineWidth=j%3===0?1.4:.6;g.strokeStyle=color(j%3?pal[1]:pal[3],.64*power);g.stroke()}
for(let i=0;i<f/(1+level*.52);i++){let p=verts[i],a=p.a+t*.22*(p.w+.4),d=.66+p.u*.49;add(x+w*d*cos(a),y+h*d*sin(a)+p.q*3,1.8+p.q*4.2,p.q<.21?pal[3]:pal[1],(.18+.82*p.w)*power)}
}
let txtPts=[],textKey='',wordTexture;
function textCloud(str){
if(textKey===str)return;let raw=Array.from(str);textKey=str;txtPts=[];const a=surface(1440,450),g=a.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.font='bold 330px "Jost","Noto Sans CJK SC",sans-serif';let sz=min(370,330*1320/g.measureText(str).width);g.font='bold '+sz+'px "Jost","Noto Sans CJK SC",sans-serif';g.fillStyle='white';g.fillText(str,720,215);wordTexture=a;let buf=g.getImageData(0,0,1440,450).data;let r=seed(10);
for(let y=1;y<a.height;y+=2)for(let x=1;x<a.width;x+=2)if(buf[(y*a.width+x)*4+3]>64)txtPts.push([(x-720+r())/1440,(y-225+r())/1440]);if(!txtPts.length)txtPts.push([0,0]);for(let i=txtPts.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[txtPts[i],txtPts[j]]=[txtPts[j],txtPts[i]]}}
function topStar(x,y,k){
const r=R*.039*(1+.05*sin(t*2)+.09*pulse)*k;if(r<=0)return;
glow(c,x,y,r*6,pal[3],.22);glow(c,x,y,r*2.2,'#ffcf78',.47);star(c,x,y,r*2.8,pal[3],1);
flare(c,x,y,r*2.2,'#ffdf90',.92,.03);flare(c,x,y,r*1.42,'#ffecbc',.78,.78);
c.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI*.2-Math.PI/2,d=i%2?r*.4:r*.92;c.lineTo(x+d*cos(a),y+d*sin(a))}c.closePath();c.fillStyle='#fff5d2';c.fill();c.strokeStyle='#ffe4a2';c.lineWidth=1.2;c.stroke()
}
function morph(p,i,form){
let {q,u,v,a,w,b}=p,xx,yy,zz;
if(form===0||form===8){let r=(.06+.68*v**.67),k=(i%4)*TAU/4+v*6+t*.14+(u-.5)*.48;xx=r*cos(k);zz=r*sin(k);yy=(w-.5)*.12+zz*.31-xx*.18}
else if(form===1){
 let d=.277,ph=a+t*.15,pole=v*2-1,rad=d*Math.sqrt(max(0,1-pole*pole));
 xx=rad*cos(ph);yy=d*pole;zz=rad*sin(ph);
 if(i%5<2){let dist=.345+.218*q;xx=dist*cos(ph);zz=dist*sin(ph);yy=zz*.194+.011*u}
 yy-=xx*.24
}else if(form===2){
let f=.026*Math.cbrt(v)*(.98+.038*sin(t*5));xx=16*sin(a)**3*f;yy=-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*f;zz=(q-.5)*.41*Math.sqrt(1-v)}
else if(form===3){let d=((v+t*.26)%1)**2+.13;xx=d*cos(a);yy=d*sin(a);zz=d-.5}
else if(form===4){ // sculpted body sections and four wheels, independent of the portrait asset
let x=v*2-1;let ww=(.21+.012*sin(v*10))*Math.pow(max(.001,1-abs(x)**8),.26);
let cabin=Math.exp(-(((x-.1)/.48)**4));let k=Math.sign(cos(a))*abs(cos(a))**.51;
xx=x*.6;zz=ww*k*(1-.22*cabin*max(0,-sin(a)));yy=.04+.095*Math.sign(sin(a))*abs(sin(a))**.55-.137*cabin*max(0,-sin(a))-.015*x;
if(i%4===1){xx=(v<.5?-.372:.356)+.091*cos(a);yy=.105+.091*sin(a);zz=(u<.5?-1:1)*(.19+.035*q)}
}else if(form===7){
let shape=Math.floor((t-fxStart)/4.4)%3;if(shape===0){let r=i%2?.34:.345;xx=r*cos(a);yy=r*sin(a)*.75;zz=.26*sin(b);if(i%3===0){xx=.59*cos(a);yy=.105*sin(a)-xx*.22;zz=.45*sin(a)}}
else if(shape===1)return morph(p,i,2);else return morph(p,i,4)}
else{let r=.34+.077*w;xx=cos(a)*r;yy=sin(a)*r;zz=(u-.5)*.19}
return [xx,yy,zz]}
let treeMist;
function drawTree(){
if(film.on&&film.tree<.01)return;
if(!s.mode&&fx<0&&!showNumber&&!showFire&&film.tree===1&&lens.z>1.35){
 const half=.5/lens.z;
 if(cx-R*zoom*.66>W*(lens.x+half)||cx+R*zoom*.66<W*(lens.x-half)||cy-R*zoom*.76>H*(lens.y+half))return
}
let age=t-start,intro=smooth(age/1.55),form=fx>=0&&![5,6].includes(fx),m=form?smooth((t-fxStart)/1.25):0;
if(film.on)intro=film.tree;
let photoTime=photoList.length&&wall-showStart>=4&&wall-showStart<12;if(photoTime){orbit(c,W*.5,H*.35,min(W*.37,H*.29),H*.092,1900);points.flush();return}
let words=showNumber||showFire||(s.mode?'2027':'');
if(form&&!showNumber&&!showFire)words='';
const crystal=words==='2027'&&!showNumber&&!showFire;
if(words&&!crystal)textCloud(words);
const grand=showNumber||showFire;
if(grand&&txtPts.length<2)textCloud('2027');
let sx=grand?W/2:lerp(cx,W*.5,m*.85),sy=grand?H*.39:lerp(cy,H*(phone?.43:.41),m*.9);
if(words&&!grand)sy-=.05*R;
if(crystal&&s.clock&&Date.now()<endYear){
 let S=R*zoom;
 orbit(c,sx,sy+S*.355,S*(phone?.4:.53),S*.065,820,intro*.66);
 points.flush();lakeClock(sx,sy-(phone?.013:.048)*S,S,intro);return
}
let theta=yaw+(s.rotate?spin:0),turn=theta*.52,cs=cos(turn),sn=sin(turn);
let S=R*zoom,stretch=phone?.77:1;
let limit=[16200,9050,6250,3910,2700][level];if(level>=2&&film.on){
 const budget=1-.24*ramp(lens.z,1.27,2.5)-.20*(1-ramp(film.tree,0,.67));
 limit=Math.floor(limit*budget)
}
if(phone)limit=Math.floor(limit*.75);
if(!grand){
c.save();c.globalAlpha=film.tree;
if(!words&&!form){
 if(!treeMist||treeMist.tone!==pal[2]){
  let a=surface(240,320),g=a.getContext('2d');g.globalCompositeOperation='lighter';
  glow(g,120,183,112,pal[2],.41,145);
  for(let i=1;i<=14;i++){let l=i/14;glow(g,120,160+230*(l-.5),230*(.026+.35*l),pal[2],.16,20)}
  treeMist={tone:pal[2],a}
 }
 c.globalAlpha=film.tree*(.76+mid*.24);c.drawImage(treeMist.a,sx-S*.522,sy-S*.696,S*1.044,S*1.392)
}else glow(c,sx,sy+S*.10,S*.48,pal[2],.3+mid*.15,S*.63);
c.restore();if(!form){orbit(c,sx,sy+S*(words?.35:.506),S*.55,S*.084,1450,(.65+.25*intro)*film.tree);orbit(c,sx,sy+S*(words?.35:.506),S*.395,S*.05,600,.7*film.tree)}
}
if(grand&&words&&wordTexture){
let l=min(W*.82/R,Array.from(words).length*.75)*R*zoom;
c.save();c.shadowColor=pal[1];c.shadowBlur=18;c.globalAlpha=.20+.04*cos(t*2);c.drawImage(wordTexture,sx-l/2,sy-l*.15625,l,l*.3125);c.restore()}
let spr=burst*.022+pulse*.004;
for(let i=0;i<limit;i++){
let p=verts[i],{v,u,q,w,a,kind,angle,y,dist,sz}=p;
let scl=dist*(1+spr+.018*sin(t*1.8+p.b)),al=angle+theta+(kind>5?.045*sin(t+angle):.035*sin(t+y*3));
let x=scl*cos(al),z=scl*sin(al),py=y-.5+z*(.186+pitch)+.006*cos(t*.8+a);
let tint=kind===6||kind===7?(w<.16?'#fff3c5':s.theme===0?'#ffbf65':pal[3]):kind===8?(w<.3?'#ffffff':pal[1]):q>.91?'#edfaff':u<.35?pal[2]:v>.6&&w<.18?pal[3]:pal[1];
let opacity=(.56+.30*sin(t*1.77+p.b*8)+.25*q)*(z>0?.99:.58);
let diam=sz*(level===0?1:level===1?1.085:level===2?1.24:1.52)*(kind>=6&&kind<=8?1.22:1);if(kind>=6&&kind<=8)opacity+=.23;
if(words){
let vec=crystal?yearDust[i]:txtPts[i%txtPts.length],l=grand?min(W*.82/R,Array.from(words).length*.75):crystal?(phone?.942:1.165):1.13;
if(i%6!==4){x=vec[0]*l+sin(t+a)*.001;py=vec[1]*l;z=.04*cos(t+q*TAU);diam*=grand?1.27:crystal?.81:.99;opacity=(.49+.42*w)*(crystal?.62:1);tint=i%(crystal?9:3)?pal[1]:'#fff0c5'}
else{py=(u-.5)*.68;x=(w-.5)*(l+.31);opacity*=.55}}
if(form&&!grand){
let pos=morph(p,i,fx);let b=fx===4?turn:fx===0||fx===8?yaw:clamp(yaw,-.9,.9)*.75+.21*sin(t*.36);
let x1=pos[0]*cos(b)+pos[2]*sin(b),z1=pos[2]*cos(b)-pos[0]*sin(b);
let y1=pos[1]+z1*pitch;
if(fx===1){x1+=.06*sin(t*.38);y1+=.018*sin(3*x1+t)}
let q1=min(W/R*.59,1.13);x=lerp(x,x1*q1,m);z=lerp(z,z1,m);py=lerp(py,y1*q1,m);opacity+=m*.12;
if(fx===7&&i%7!==0)continue;if(fx===7)diam*=1.65;
if(fx===8)opacity*=.38}
if(!film.on&&intro<1){let k=1-smooth((intro-.38*(1-y))*1.62);x+=cos(a+t*2.4)*u*k*.88;py+=(w-.34)*k*.8;opacity*=.58+.42*intro}
let scale=words?1:(1+z*.125),X=sx+x*S*scale,Y=sy+S*py*scale;
if(film.tree<1){
 let leaving=film.at>10;
 let level=words?clamp(x*.72+.51):1-y;
 let gathered=smooth((film.tree-level*.56-w*.09)/.35),d=1-gathered;
 let turn=a+5.4*d+theta+t*1.24,arm=R*(.12+.44*u+.21*sin(p.b+t))*(.34+gathered);
 let shore=leaving&&film.shore;
 let tx=shore?W*(.5+.37*cos(a+t*.63)*q):leaving?film.wheelX:cx+arm*cos(turn),ty=shore?H*(.717+.039*sin(a+t*.63)*q):leaving?film.wheelY:baseY+arm*.18*sin(turn);
 X=lerp(X,tx,d)+d*gathered*R*cos(turn)*(shore?.48:leaving?1.3:.7);
 Y=lerp(Y,ty,d)-d*gathered*R*(shore?.24+.22*sin(turn):.65+sin(turn)*.34);
 opacity*=clamp(film.tree*3)*(.085+.915*clamp(gathered*1.85));diam*=.71+.29*gathered
}
let v1=diam*clamp(R/452,.72,2.0)*(1+z*.42+.14*pulse);
add(X,Y,v1,tint,opacity);
if(!words&&kind===7&&i%39===0&&z>0&&opacity>.2){star(c,X,Y,v1*2.72,tint,.88)}
if(!grand&&i%189===0&&opacity>.43&&z>-.07){let f=1.18+.79*sin(t*2.34+w*14);star(c,X,Y,v1*f*2,tint,f*.43);flare(c,X,Y,v1*(.8+f*.59),'#fff9eb',.4*f,.12)}
if(film.tree>.88&&i%5===0&&y>.7&&!form&&!words)add(X,sy+S*(1.06-py*.91+q*.1),diam*1.3,tint,opacity*.27)
}
if(!words&&(!form||m<1)){
for(let strand=0;strand<3;strand++){c.beginPath();for(let l=0;l<=540;l+=level>=2?4:2){
let y=l/540;if(film.on&&y<1-film.tree)continue;let a=(y*5.24+.92)*TAU+theta+.045*sin(t+y*TAU*5.24)+strand*.038,d=(.365*y+.014)*(1+strand*.018)*(1+spr),z=d*sin(a);let X=sx+S*d*cos(a)*(1+z*.125),Y=sy+S*(y-.5+z*(.186+pitch)+.01*sin((a-theta)*3.5))*(1+z*.125);if(z<0)c.moveTo(X,Y);else c.lineTo(X,Y)}
c.strokeStyle=color(pal[3],(.57-strand*.17)*intro*(1-m));c.lineWidth=strand? .54:1.16;c.stroke()}
festiveOrnaments(sx,sy,S,theta,(1-m)*intro);topStar(sx,sy-S*.514,(1-m)*(film.on?ramp(intro,.86,1):intro))}
points.flush();if(crystal)prism(c,sx,sy,S*(phone?.942:1.165),intro)
}


let driveFrom=0,drivingBox,trip=0,rides=0,wheel=0,lastTick=0,power=0,flareTime=-30,roads=0,started=-1;
let carBuffer=surface(1,1),lastBeam=0,trailPoints=[],lastCloud=0;
function travel(){
let dt=max(0,t-lastTick);lastTick=t;
if(!s.moving){trip=6;power=0;return}
let phase=fx===3?1.45:1;
trip=film.on?film.at:fx===3?((t-driveFrom)*phase)%20:6;let approach=1-smooth(trip/3.2),leave=smooth((trip-17.7)/2.13);
power=.28+.125*cos(t*1.06)+.5*approach+.83*leave+.17*bass+.09*pulse;
let roll=fx===3?1:1-ramp(trip,2.27,4.6);
power*=roll;if(fx===3)power+=.75;
wheel+=dt*(2.3*roll+power*9);roads+=dt*(.22*roll+power*.58);
if(trip<.42&&t-lastCloud>2){lastCloud=t;flash=t}
if(trip>=4.8&&trip<5.18&&t-flareTime>3){flareTime=t;if(fx<0&&wall-showStart>17){if(s.mode){rocket(W*.11,H*.215,0,1.39);rocket(W*.896,H*.242,.51,1.31)}else{rocket(W*.855,H*.282,0,.87);rocket(W*.135,H*.497,.74,.46)}}}
}
// Rotor and caliper stay fixed while only the spokes turn.
let rimLayers;
function wheel3D(x,y,rx,ry,ang,back){
 if(!rimLayers){
  rimLayers=[surface(256,256),surface(256,256)];
  rimLayers.forEach((layer,j)=>rimArt(layer.getContext('2d'),j))
 }
 let m=128/120;
 c.save();c.translate(x,y);c.rotate(back?-.075:.085);c.scale(rx,ry);
 c.drawImage(rimLayers[0],-m,-m,m*2,m*2);c.rotate(ang);c.drawImage(rimLayers[1],-m,-m,m*2,m*2);c.restore()
}
function rimArt(c,layer){
 let ang=0;
 c.save();c.translate(128,128);c.scale(120,120);
 function satin(stops,vec=[-.31,-1,.25,1]){
  let g=c.createLinearGradient(...vec);
  for(let [k,v] of stops)g.addColorStop(k,v);
  return g
 }
 function disc(r,col){
  c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()
 }
 let face=satin([[0,'#b7cbe2'],[.22,'#758496'],[.41,'#27313e'],[.62,'#738190'],[.77,'#354051'],[1,'#596371']]);
 let bevel=satin([[0,'#788ba0'],[.31,'#202735'],[.9,'#080b10'],[1,'#1e293a']]);
 if(!layer){
 disc(1.045,'#080a11');disc(1,face);disc(.956,'#11151f');
 disc(.854,bevel);disc(.812,'#0a0d15');disc(.716,bevel);
 for(let r of [.78,.63,.53,.46])ellipse(c,0,0,r,r,'#09101b',.025);
 for(let j=0;j<18;j++){
  let a=j*TAU/18+ang*.82;
  c.fillStyle='#0c121e';c.beginPath();c.arc(cos(a)*.595,sin(a)*.595,.036,0,TAU);c.fill()
 }
 let caliper=satin([[0,'#7e8491'],[.46,'#526071'],[.92,'#1a2230']]);
 c.beginPath();c.moveTo(.47,-.3);c.lineTo(.75,-.32);c.lineTo(.76,.23);c.lineTo(.58,.31);c.lineTo(.43,.16);c.closePath();c.fillStyle=caliper;c.fill();
 c.restore();return
 }
 function facet(d,coords,fill){
  c.beginPath();for(let [r,j] of coords)c.lineTo(r*cos(d+j),r*sin(d+j));c.closePath();c.fillStyle=fill;c.fill()
 }
 for(let j=0;j<5;j++){
  let a=ang+j*TAU/5;
  facet(a,[[.14,-.53],[.88,-.48],[.98,-.44],[.98,.34],[.37,.39],[.16,.51]],'#090c14');
  facet(a,[[.16,-.38],[.88,-.363],[.948,-.358],[.948,.29],[.42,.267],[.163,.36]],bevel);
  facet(a,[[.27,-.10],[.882,-.18],[.926,.13],[.42,.142]],'#151d27');
  facet(a,[[.17,-.48],[.93,-.455],[.96,-.314],[.51,-.25],[.218,.078]],face);
  facet(a,[[.235,.016],[.62,.196],[.964,.196],[.946,.277],[.48,.237]],face);
  facet(a,[[.17,-.49],[.96,-.466],[.96,-.447],[.18,-.433]],color('#eef7ff',.38+.33*cos(a+.6)));
 }
 disc(.259,face);disc(.214,'#111721');
 for(let i=0;i<5;i++){
  let a=ang+TAU*i/5;c.fillStyle='#8794a6';c.beginPath();c.arc(.177*cos(a),.177*sin(a),.018,0,TAU);c.fill()
 }
 disc(.125,bevel);ellipse(c,0,0,.111,.111,'#8796a7',.009);
 c.restore()
}
function rideBox(){
if(film.on||lens.focus||lens.free||!$('curtain').hidden&&$('panel').classList.contains('paints')||!s.moving||fx!==3)return driveShot();
let approach=1-smooth(trip/3.35),leave=smooth((trip-17.9)/2.1);
let dir=s.rear?1:-1,d=s.moving?1:0;
let x0=car.x+car.w*.5;
let offset=dir*W*d*(leave*.716-approach*.69+.051*sin(.65*trip-3.12)+.025*sin(trip*.406-.9));
let z=1+d*(.08*cos(.57*trip+.62)-.31*approach+.038*leave);let w=car.w*z,h=w*(s.rear?.416:.4);
let yy=car.y+car.h*.964+(z-1)*H*.106+sin(t*8)*power*.32;
return {x:x0+offset-w*.5,y:yy-h*.965,w,h}
}
function groundLights(x,y,w,h,k){
let bottom=y+h*.953,dir=s.rear?-1:1;
let tx=x+w*(s.rear?.11:.88);
c.save();c.globalCompositeOperation='lighter';let speed=min(1,power);
if(s.moving&&power>.006){
c.globalAlpha*=ramp(power,0,.32);for(let j=0;j<2;j++){
let ty=bottom-(j?.061:.015)*h,fade=s.rear?0:W;
for(let i=0;i<4;i++){let drop=(i-1.5)*.011*h,bright=i===1?.74:.18;
let grad=c.createLinearGradient(tx,ty,tx+dir*w*(.61+speed),ty);grad.addColorStop(0,color(pal[1],bright));grad.addColorStop(.44,color(j?pal[1]:pal[3],bright*.49));grad.addColorStop(1,'transparent');c.strokeStyle=grad;c.lineWidth=i===1?1.55:.84;c.beginPath();c.moveTo(tx,ty+drop);c.bezierCurveTo(tx+dir*w*.26,ty+drop,tx+dir*w*.62,ty-h*.12+drop,tx+dir*w*1.63,ty-h*.12+drop);c.stroke()}}
for(let j=0;j<(level<2?41:21);j++){let p=verts[j],a=(p.u+roads*(p.v+.64))%1;
let dx=(s.rear?1-a:a)*1.21*W-.1*W;
let dy=H*(phone?.688:.75)+p.q*H*.163;
c.globalAlpha=(.13+.16*speed)*p.w;trail(c,dx-(speed*.17+.029)*W*dir,dy+1.4,dx,dy,p.a<3?pal[1]:pal[3],.35+p.w);c.globalAlpha=1}
if(s.weather===1){for(let i=0;i<(level<2?86:41);i++){let p=verts[i],a=(p.u+roads*1.9)%1;
let xx=tx+dir*w*(.68*a*p.v-.04),yy=bottom-h*(a*(.18+.26*speed)*p.w+.041*p.q);
star(c,xx,yy,2.6+p.q*5.5,'#cdeaff',(1-a)*.64*k)}}}
if(!s.rear){let u=x+.094*w,v=y+h*.622;
let gr=c.createLinearGradient(u,v,u-w*.58,v+.18*h);gr.addColorStop(0,'#ccf2ff66');gr.addColorStop(.24,'#83d9ff22');gr.addColorStop(1,'#549eff00');c.fillStyle=gr;c.beginPath();c.moveTo(u,v);c.lineTo(u-w*.63,v-h*.04);c.lineTo(u-w*.63,v+h*.5);c.lineTo(u,v+h*.06);c.closePath();c.fill();glow(c,u-w*.31,bottom,w*.37,'#97ddff',.34,h*.055)}
c.restore()}
// Car paint uses separate front and rear panel masks. Chrome, running lights and wheels stay neutral.
const paints=[['雅灰',''],['海湾蓝','#48b9e8'],['霞光紫','#b3a0df'],['橄榄绿','#919b80'],['熔岩橙','#ff681e'],['流星红','#d12647'],['珍珠白','#eaf4fc'],['夜幕黑','#202738']];
const paintMasks=[
'M22 365L20 190L103 103L288 111L410 34L739 27L902 118L966 140L970 181L929 179L942 205L972 205L975 338L930 336C931 145 788 164 818 330L518 337C520 151 371 180 372 345L334 353L330 329L21 331Z M278 165Q345 65 516 67L555 70Q518 77 468 161Z M494 161Q528 60 603 73Q788 70 829 130Q852 154 787 151L626 159L623 142L576 141L552 164Z M225 257Q239 240 356 210Q379 207 362 246L353 263L267 266Z M34 264L69 222L58 257Z M87 281L224 284L222 321L81 318Z M33 337L306 335L322 362L1 369Z M342 278L370 269L357 318L343 314Z M503 219L534 214L540 232L511 239Z M643 196L679 192L679 205L641 209Z M770 184L801 180L800 192L775 197Z',
'M40 361L30 162L120 84L273 6L469 0L801 5L937 106L988 244L969 304L967 300C976 168 897 129 892 294L879 328L675 337C677 147 546 166 549 321L526 316L500 278L67 284L43 309Z M92 121Q211 0 465 11L570 17Q483 21 432 111Z M541 94Q594 4 686 37Q766 64 819 144L541 120Z M49 197L58 157L128 151L164 181L337 179L376 149Q492 154 530 193L469 201L54 202Z M452 202L511 258L492 263L448 229Z M721 169L750 174L754 185L724 183Z M833 175L855 177L856 191L832 187Z M880 190L901 192L884 219L869 220Z M38 269Q53 242 130 247L356 246L469 256L485 300L48 321Z'];
let painted=null,paintKey='';
function paintedCar(img){
if(!s.paint||!/^#[a-f0-9]{6}$/i.test(s.paint))return img;
let key=s.paint+s.rear;
if(key===paintKey&&painted)return painted;
let w=img.naturalWidth,h=img.naturalHeight,a=surface(w,h),g=a.getContext('2d',{willReadFrequently:true});
g.drawImage(img,0,0);let pixels=g.getImageData(0,0,w,h);
g.clearRect(0,0,w,h);g.save();g.scale(w/1000,h/(s.rear?416:400));g.fillStyle='white';g.fill(new Path2D(paintMasks[+s.rear]),'evenodd');g.restore();let mask=g.getImageData(0,0,w,h).data;
let p=pixels.data,cols=s.paint.slice(1).match(/../g).map(x=>parseInt(x,16)),bright=Math.max(...cols);
for(let i=0;i<p.length;i+=4){
if(!p[i+3]||!mask[i+3])continue;let l=(p[i]*.24+p[i+1]*.6+p[i+2]*.16)/255;
let weight=mask[i+3]/255*smooth(l*12)*(.96-.81*smooth((l-.81)*5.4));
if(p[i]-p[i+1]>34||p[i+2]-p[i]>62)continue;
for(let j=0;j<3;j++){let lit=cols[j]*Math.pow(l/.78,.83)+Math.pow(l,6)*62+(p[i+j]-l*255)*.68;if(!s.rear)lit+=cols[j]*.145*(1-l);if(bright<60)lit+=32*l*l;p[i+j]=lerp(p[i+j],lit,weight)}
}
g.putImageData(pixels,0,0);paintKey=key;painted=a;return a}

function makeCar(img){
let ctx=carBuffer.getContext('2d'),w=carBuffer.width,h=carBuffer.height;
ctx.clearRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
ctx.globalCompositeOperation='source-atop';
if(s.rear){let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#00071e13');g.addColorStop(.54,'#050e293a');g.addColorStop(.91,'#00051c9d');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
let rate=(roads*.46)%1;let x=w*(s.rear?1.6-2.6*rate:2.6*rate-.6);
let g=ctx.createLinearGradient(x,h*.5,x+.25*w,h*.63);g.addColorStop(0,'#ffffff00');g.addColorStop(.48,color(pal[1],s.moving?.14+.11*pulse:0));g.addColorStop(.56,color('#eefaff',s.moving?.21:0));g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);

for(let shell of shells){let a=wall-shell.a-.5;if(a>=0&&a<1.8){let xx=w*(shell.x/W),f=.42*(1-a/1.8)**2;glow(ctx,xx,h*.36,w*.46,shell.col,f,h*.64);glow(ctx,xx,h*.46,w*.28,'#ffe5c0',f,.035*h)}}
ctx.globalCompositeOperation='source-over';return carBuffer}
function vehicle(){
if(!s.visibleCar)return;let img=picture(s.rear?'rear':'su7');if(!img.drawable)return;
let {x,y,w,h}=drivingBox=rideBox();let edge=y+h*.937,k=1-(fx===4?smooth((t-fxStart)*1.32):0);
if(k<=.01||film.body<=.002)return;
if(film.body<1){formingCar(img,x,y,w,h,film.body);k*=ramp(film.body,.43,.988);if(k<.005)return}
const bw=Math.round(level?min(755,car.w*D*1.07):min(1430,car.w*D*1.65));if(carBuffer.width!==bw||carBuffer.height!==Math.round(bw*h/w))carBuffer=surface(bw,bw*h/w);
let auto=paintedCar(img);
if(level===0||level===1&&lens.z<1.4)auto=makeCar(auto);
c.save();c.globalAlpha=k;c.globalCompositeOperation='lighter';glow(c,x+w*.55,y+h*.61,w*.64,pal[2],.18+mid*.16,h*.8);
if(k>.32)groundLights(x,y,w,h,k);
c.globalCompositeOperation='source-over';glow(c,x+w*.49,edge,w*.59,'#00010a',.99,h*.19);
c.save();c.translate(x,edge+(edge-y)*.9);c.scale(1,-.90);c.globalAlpha=.25*k;c.drawImage(auto,0,0,w,h);c.restore();
c.globalAlpha=k;c.drawImage(auto,x,y,w,h);
if(s.moving&&k>.58){
const dims=s.rear?[[.608,.742,.034,.185],[.925,.669,.025,.155]]:[[.45,.769,.045,.158],[.88,.735,.035,.142]];
for(let [px,py,rx,ry]of dims)wheel3D(x+w*px,y+h*py,w*rx,h*ry,s.rear?wheel:-wheel,s.rear)}
c.globalCompositeOperation='lighter';
let bl=max(0,1-(t-flash)*.89);if(s.mode&&s.clock&&trip>4)bl=max(bl,.16*(1+cos(t*1.83)));if(film.on)bl=max(bl,1-abs(film.at-1.83)*2.1);
if(!s.rear){
for(let [x1,y1] of [[.056,.609],[.318,.6]]){
let u=x+w*x1,v=y+h*y1;glow(c,u,v,w*(.075+bl*.1),'#65abff',.34+.22*pulse+bl*.42,h*.094);
star(c,u,v,w*(.034+.022*pulse+bl*.08),'#bbf5ff',.95);glow(c,u,v,w*.128,'#c7faff',.66+bl,.75+bl*1.5);
glow(c,u-w*.12,edge+.045*h,w*.22,pal[1],.21+bl*.4,h*.07)}
}else{glow(c,x+w*.26,y+h*.445,w*.235,'#fa253c',.43+.35*pulse+bl,h*.047);glow(c,x+w*.22,edge,w*.21,'#ff1639',.21+.12*pulse,h*.088)}
if(bl>0){for(let j=0;j<3;j++){let z=(1-bl+j*.13)%1;ellipse(c,x+w*.44,edge,w*(.55+z*.67),h*(.09+z*.41),color(pal[1],(1-z)*bl),2)}}
c.restore()}
let shells=[],hitPhotos=[],stars=[],endYear=Date.parse('2027-01-01T00:00:00+08:00'),yearFired=false;
function rocket(x,y,delay=0,size=1){
if(shells.length>[17,12,9,7,6][level])return;
let a=wall+delay,h=min(W,H),col=(s.mode?['#ffb053','#ffda9f','#fff3d9','#ff5150','#ffd68d']:[pal[1],pal[3],'#fff3d9','#9cacff','#ff9698'])[Math.floor(rnd()*5)],parts=[],style=Math.floor(rnd()*4);
for(let i=0;i<([134,111,86,65,45][level]);i++){let f=rnd()*TAU,k=style===2?.97:Math.sqrt(rnd()),v=sin(f)*k,u=cos(f)*k;
if(style===1){u=sin(f)**3;v=-(13*cos(f)-5*cos(2*f)-2*cos(3*f)-cos(4*f))/16}
parts.push([u,v,rnd(),rnd()])}
shells.push({x,y,a,r:h*(.096+.114*rnd())*size,col,parts,style,did:false})}
function fireworks(c=canvas.getContext("2d")){if(!shells.length)return;
shells=shells.filter(o=>wall-o.a<2.85);c.globalCompositeOperation='lighter';
for(let p of shells){let f=wall-p.a-.5;if(f<-.5)continue;
if(f<0){let y=lerp(p.y,H*.8,4*f*f);trail(c,p.x,y+H*.13,p.x,y,p.col,1.8);star(c,p.x,y,12,p.col,1);continue}
if(!p.did){p.did=true;boom()}
let r=p.r*(1-Math.exp(-2.54*f)),last=p.r*(1-Math.exp(-2.54*max(0,f-.071)));let a=clamp(1-f/2.18);glow(c,p.x,p.y,22+p.r*f,p.col,a**5*.76);
for(let [u,v,q,l]of p.parts){let x=p.x+u*r,y=p.y+v*r+p.r*.17*f*f,ta=a*(.32+.68*q);
c.globalAlpha=ta;c.strokeStyle=l>.73?'#ffedc0':p.col;c.lineWidth=.5+q*.67;c.beginPath();c.moveTo(p.x+u*last,p.y+v*last+p.r*.17*(f-.07)**2);c.lineTo(x,y);c.stroke();add(x,y,2+4*q,p.col,ta*(.76+.3*sin(19*f+q*9)));
if(l>.76){add(p.x+u*(r*.76),p.y+v*r*.76+p.r*.18*f*f,3.8,'#fff6d8',ta)}}}
c.globalAlpha=1;points.flush(c);c.globalCompositeOperation='source-over'}
function postcards(){
hitPhotos=[];if(!photoList.length)return;let age=wall-showStart,gallery=fx===8||fx===0;
if(!gallery&&!(age>=4&&age<12))return;
let N=min(9,photoList.length),candidates=[];
if(!gallery){let index=Math.floor((age-4)/2)%photoList.length;let ph=(age-4)%2,sc=smooth(ph/.33)*smooth((2-ph)/.28);candidates.push([.5*W,.35*H,min(W*.47,H*.32)*max(.001,sc),1,index])}
else for(let i=0;i<N;i++){let a=t*.22+yaw+i*TAU/N,z=(sin(a)+1)/2;
candidates.push([W*(.5+.365*cos(a)),H*((phone?.463:.39)+.187*sin(a)-.084*cos(a)),min(H*.167,W*.22)*(z*.58+.54)*zoom,z,(i+(photoList.length>N?Math.floor(t/5):0))%photoList.length])}
for(let [x,y,d,z,i]of candidates.sort((a,b)=>a[3]-b[3])){let img=photoList[i].img;if(!img.naturalWidth)continue;let w=img.naturalWidth,h=img.naturalHeight,k=min(w,h);
c.save();glow(c,x,y,d*.9,pal[1],.23);ellipse(c,x,y,d*.533,d*.533,pal[3],1);ellipse(c,x,y,d*.505,d*.505,'#ffffff',1);c.beginPath();c.arc(x,y,d*.5,0,TAU);c.clip();c.drawImage(img,(w-k)/2,(h-k)/2,k,k,x-d*.5,y-d*.5,d,d);c.restore();hitPhotos.push([x,y,d,i])}}
let launch=0,rendered=0,lastFrame=0,slow=0;
function showTick(){
let a=wall-showStart;showNumber=a<3&&a>=0?String(3-Math.floor(a)):'';showFire=a>=3&&a<14.3&&(!photoList.length||a<4||a>=12)?(a>10&&s.names[s.mode]?s.names[s.mode]:s.fire[s.mode]):'';
if(a>3&&a<15&&wall>launch){rocket(W*(.08+rnd()*.85),H*(.12+rnd()*.37),0,1.12);rocket(W*(.06+rnd()*.88),H*(.1+rnd()*.28),.2);launch=wall+.46+rnd()*.47}
if(a>15&&fx===-1)$('leave').classList.remove('active');
if(s.mode&&s.clock){let diff=(endYear-Date.now())/1000,u=Math.ceil(max(0,diff));let remaining=diff>0?'距离 2027 还有 '+(Math.floor(u/86400)?Math.floor(u/86400)+' 天  ':'')+pad(Math.floor(u/3600)%24)+':'+pad(Math.floor(u/60)%60)+':'+pad(u%60):'2027  ·  新年快乐';
if($('timeLeft').textContent!==remaining)$('timeLeft').textContent=remaining;
countToNewYear()}
else if($('timeLeft').textContent)$('timeLeft').textContent='';
stage.classList.toggle('noTitle',!!(showNumber||showFire||a>=3&&a<=15||fx!==-1&&![5,6].includes(fx)))}
function render(now){
requestAnimationFrame(render);if(document.hidden)return;
let period=14;if(now-lastFrame<period-1)return;
let dt=min(.165,(now-lastFrame)/1000||.016);lastFrame=now;if(!wall){t=.05;start=t-.34}wall=now/1000;
if(fx!==5){t+=dt;if(s.rotate)spin+=dt*(fx===4?.7:.143);zoom=lerp(zoom,zoomAim,.19)}

if(through.mode)throughTick();if(stale)bg();if(fxAuto&&t-fxStart>9)changeEffect(-1);
rhythm(dt);showTick();planShot();travel();
if(hold.open>0&&rendered>0)drawEnd();
else if(!rendered&&hold.open){hold.open=0;hold.screen.style.opacity='0'}
if(hold.open>=.999){
 lens.x=lens.y=.5;lens.z=1;drivingBox=hold.box;hitPhotos=[];
 stage.classList.remove('cinematic');stage.classList.add('postcard');letterInk(9.4);
 const fg=hold.screen.getContext('2d');
 if(shells.length)fireworks(fg);
 flurry(fg);
 return
}
beginShot(dt);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(sky,0,0,W,H);
skyMotion();c.globalCompositeOperation='lighter';drawTree();c.globalCompositeOperation='source-over';
skylineWave();vehicle();ignition();sweepRoad();
if(film.dusk<.97){snow();flakesLayer()}
fireworks();postcards();endShot();flurry(c);
if(t-swapped<1){c.globalCompositeOperation='lighter';let b=1-(t-swapped);glow(c,cx,H*.65,W,pal[2],b*.37,H*.68);c.globalCompositeOperation='source-over'}
rendered++;
if(s.quality===1&&level<4&&rendered>10&&$('curtain').hidden){
 if(hold.open>0||dt>.13)return;
 slow=dt>(level===2?1/40:1/28)?slow+1:max(0,slow-(level===2?.49:1.1));
 if(slow>(level===2?12:16)){level++;slow=0;resize()}
}
}


// The far snow uses seamless, pre-rendered tiles. Only the closest crystals need to rotate.
let crystalSheet,crystalSoft;
function frostGlyph(){
 const tile=surface(128,128),g=tile.getContext('2d');g.translate(64,64);
 glow(g,0,0,64,'#a2ceff',.26);
 for(let i=0;i<6;i++){
  g.lineJoin=g.lineCap='round';g.strokeStyle='#f1fbff';g.lineWidth=2.2;g.beginPath();
  g.moveTo(0,0);g.lineTo(0,54);
  g.moveTo(0,14);g.lineTo(8,22);g.lineTo(0,31);g.lineTo(-8,22);g.closePath();
  for(let dir of [-1,1]){
   for(let k=0;k<3;k++){
    let v=29+k*9,L=15-k*4;g.moveTo(0,v);g.lineTo(L*dir,v+L)
   }
   g.moveTo(0,12);g.lineTo(dir*13.86,12);g.lineTo(dir*16.45,5.5)
  }
  g.stroke();g.rotate(TAU/6)
 }
 return tile
}
const snowPatterns=[];
function winterSnow(){
 const rand=seed(9703);
 for(let depth=0;depth<2;depth++){
  let span=depth?624:438,count=depth?51:79;
  let tile=surface(span,span),p=tile.getContext('2d');
  for(let i=0;i<count;i++){
   let x=12+rand()*(span-24),y=12+rand()*(span-24),r=depth?1.2+rand()**2*3.25:.72+rand()**2*1.47;
   let a=.28+.54*rand();
   if(depth&&i%4===0){
    p.save();p.translate(x,y);p.rotate(6*rand());r=3.6+rand()*4.1;
    glow(p,0,0,r*1.65,'#a1ceff',a*.32);p.strokeStyle=color('#f5faff',a);p.lineWidth=.87;p.lineCap='round';
    p.beginPath();
    for(let j=0;j<6;j++){
     p.moveTo(0,0);p.lineTo(0,r);
     p.moveTo(-r*.26,r*.79);p.lineTo(0,r*.52);p.lineTo(r*.26,r*.79);p.rotate(TAU/6)
    }
    p.stroke();p.restore()
   }else{
    if(depth)glow(p,x,y,2.65*r,'#e3f3ff',a*.57);
    p.fillStyle=color('#f5fbff',a);p.beginPath();p.arc(x,y,r*(depth?.58:.81),0,TAU);p.fill()
   }
  }

  snowPatterns.push(tile)
 }
 crystalSheet=frostGlyph();crystalSoft=surface(27,27);
 crystalSoft.getContext('2d').drawImage(crystalSheet,0,0,27,27)
}
idleFrame(winterSnow)

function flurry(g){
 if(s.mode||fx===3||s.weather!==1||!crystalSheet)return;
 let ending=hold.open>.5,age=ending?hold.age:film.on?film.at:7;
 const flakePeak=ending?1-ramp(age,4.9,8.1):ramp(age,7.06,12.45);
 const mass=ending?1:ramp(age,1,8.3);
 g.save();g.globalCompositeOperation='source-over';
 for(let i=0;i<2;i++){
  const tile=snowPatterns[i],span=tile.width;
  g.globalAlpha=i?(.13+.6*mass+.25*flakePeak):(.34+.42*mass);
  const y=(t*(i?76:31))%span-span,x=sin(t*(i?.72:.44))*(i?43:26)-span;
  for(let X=x;X<W;X+=span)for(let Y=y;Y<H;Y+=span)if(X+span>0)g.drawImage(tile,X,Y)
 }
 const scale=clamp(min(W/1140,H/776),.65,1.65);
 for(let i=0;i<(phone?19:36);i++){
  const p=verts[1444+i],z=p.q;
  let f=(p.v+t*(.045+.122*z))%1;
  const x=p.w*W+(.06+.042*z)*W*sin(p.a+t*(.36+z*.28)),y=(1.22*f-.11)*H;
  const r=scale*(4+z*z*16+flakePeak*(6+24*p.u));
  if(x< -r||x>W+r||y< -r||y>H+r)continue;
  const k=clamp(.65+.45*cos(1.2*t+p.a))*(.09+.37*mass+.32*flakePeak)*(.55+.35*z);
  g.globalAlpha=(ending&&x>W*.05&&x<W*.445&&y>H*.16&&y<H*.45?.42:1)*k;
  g.save();g.translate(x,y);g.rotate(p.b+t*(p.u-.5)*1.34);g.scale(.79+.19*sin(p.a+t),1);
  g.drawImage(z>.89?crystalSoft:crystalSheet,-r,-r,r*2,r*2);g.restore()
 }
 g.restore()
}

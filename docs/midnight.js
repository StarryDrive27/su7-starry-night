"use strict";
const clockShow={kind:'',epoch:null,last:-1};
function launchBell(kind,play=false){
 if(!s.mode)return;
 closePanel();s.movie=false;lens.free=false;lens.focus=0;changeEffect(-1);
 hold.locked=true;hold.age=0;clockShow.kind=kind;clockShow.epoch=kind==='live'?endYear:null;clockShow.last=-1;
 shells.length=0;menuShow(false);if(play&&music.paused)startSound()
}
function countToNewYear(){
 let left=(endYear-Date.now())/1000;
 if(s.mode&&s.clock&&left<=15&&left> -12&&!yearFired){
  yearFired=true;launchBell('live')
 }
}
function sampleCurve(list){
 const sample=[],run=[0];let xy=list[0],len=0;sample.push(xy);
 for(let j=1;j<list.length;j++){
  let [x0,y0]=xy,[x1,y1,x2,y2,x3,y3]=list[j];
  for(let i=1;i<=60;i++){
   let v=i/60,m=1-v,x=m**3*x0+3*m*m*v*x1+3*m*v*v*x2+v**3*x3,y=m**3*y0+3*m*m*v*y1+3*m*v*v*y2+v**3*y3;
   len+=Math.hypot(x-xy[0],y-xy[1]);xy=[x,y];sample.push(xy);run.push(len)
  }
 }
 const result=[];
 for(let i=0,j=1;i<=600;i++){
  let d=len*i/600;while(j<run.length-1&&run[j]<d)j++;
  let u=(d-run[j-1])/(run[j]-run[j-1]||1),[x,y]=sample[j-1],[X,Y]=sample[j],a=Math.atan2(Y-y,X-x);
  result.push([lerp(x,X,u),lerp(y,Y,u),-sin(a),cos(a)])
 }
 return result
}
const profile=[
 sampleCurve([[999,172],[1003,142,980,141,988,122],[993,112,1002,109,976,107],[909,103,789,17,643,8],[493,-3,414,21,285,96],[252,112,177,75,71,114],[15,135,-2,147,3,163]]),
 sampleCurve([[680,113],[850,95,827,68,702,36],[572,4,441,31,315,96],[461,112,708,91,938,125]]),
 sampleCurve([[966,126],[866,101,773,111,675,120]])
];
const digits27=(()=>{
 // Continuous bends follow the roof and shoulder lines. Each tip narrows along its tangent.
 let a=[[8,81],[23,12,89,-11,155,12],[209,31,206,93,166,127],[130,158,27,189,14,257],[11,271,16,277,31,277],[82,277,151,277,215,277]];
 let b=[[105,4],[175,4,198,50,198,139],[198,229,173,279,105,279],[37,279,12,229,12,139],[12,50,35,4,105,4]];
 let d=[[-2,15],[59,2,131,3,190,8],[204,9,210,17,197,32],[135,104,78,196,64,281]];
 return [a,b,a,d].map((curve,i)=>sampleCurve(curve.map(p=>p.map((v,j)=>j%2?v-141:v+247*i-476+(140-p[j+1])*.105))))
})();
const sunDust=verts.slice(0,13200).map((p,i)=>{
 let dest=digits27[i%4][Math.floor(p.v*600)],offset=(p.u-.5)*2*goldWidth(i%4,p.v);
 let src=profile[i%7?0:1][Math.floor(p.w*600)];
 return [src[0]*.001,src[1]*.001,(dest[0]+dest[2]*offset)*.001,(dest[1]+dest[3]*offset)*.001]
});
function arcLine(g,path,u,v){
 let start=Math.floor(600*clamp(u)),stop=Math.floor(600*clamp(v));
 g.beginPath();g.moveTo(path[start][0],path[start][1]);
 for(let j=start+2;j<stop;j+=2)g.lineTo(path[j][0],path[j][1]);
 g.lineTo(path[stop][0],path[stop][1])
}
function needle(g,x,y,r,col,bright){
 if(bright<.005)return;
 star(g,x,y,r*1.13,col,bright);glow(g,x,y,3.3*r,col,.55*bright,r*.031);flare(g,x,y,r*.69,'#fffcf2',bright,.09)
}
function lampLine(g,box,amount,light){
 if(light<=.002||amount<=0)return;
 let {x,y,w}=box,k=w/1000;
 g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';g.lineJoin='round';
 let tone=g.createLinearGradient(0,0,1000,0);
 [[0,'#cde3ff'],[.22,'#fff7e0'],[.47,'#ffd798'],[.69,'#fff1cd'],[.86,'#ffba75'],[1,'#ff4143']].forEach(([v,h])=>tone.addColorStop(v,h));
 for(let i=0;i<3;i++){
  let line=profile[i],p=i?clamp((amount-.34)*1.55):amount;if(p<=.001)continue;
  arcLine(g,line,0,p);g.strokeStyle=tone;
  for(let [width,bright] of [[18,.048],[7,.15],[i?1.3:2.25,.85]]){
   g.globalAlpha=clamp(light*bright*(i?.62:1));g.lineWidth=max(width,.65/k);g.stroke()
  }
  g.globalAlpha=1;
  if(!i){
   let [x,y]=line[Math.floor(p*600)];needle(g,x,y,27,'#ffd298',light*(1-ramp(p,.89,1)));
   let sweep=(t/3.44)%1,[u,v]=line[Math.floor(min(p,sweep)*600)];
   if(sweep<p)needle(g,u,v,15,'#fff3cd',.66*light*sin(sweep*Math.PI));
  }
 }
 if(amount>.04){
  let q=light*(.86+.12*sin(4*t));
  glow(g,977,118,115,'#ff1429',q*.58,13);
  glow(g,992,120,184,'#fc2639',q*.38,2);
  g.strokeStyle=color('#ff3939',light);g.lineWidth=3;g.beginPath();g.moveTo(930,117);g.quadraticCurveTo(960,119,988,122);g.stroke();
  if(amount>.96)glow(g,31,144,96,'#e2f6ff',light*.6,4)
 }
 g.restore()
}
function bellSound(beat){
 if(!ctxA||!s.sfx||music.paused||ctxA.state!=='running')return;
 const now=ctxA.currentTime;
 for(let j of (beat?[1]:[1,1.5,2,3])){
  let o=ctxA.createOscillator(),g=ctxA.createGain();o.type='sine';
  o.frequency.value=(beat?beat<=3?784:523.25:261.625)*j;
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime((beat?.064:.09)/j,now+.008);
  let tail=beat?.24:2.9;g.gain.exponentialRampToValueAtTime(.0001,now+tail);o.connect(g);g.connect(output);o.start(now);o.stop(now+tail+.01)
 }
}
function meridian(g,x,y,r,phase,lit,txt,small,seconds=false){
 if(lit<.01)return;
 g.save();g.translate(x,y);g.lineCap='round';
 let unit=clamp(r/142,.58,2),gold='#f6d598',frac=phase%1;
 glow(g,0,0,r*1.32,'#3a6595',lit*.18);
 ellipse(g,0,0,r*.906,r*.906,color(gold,.19*lit),.68*unit);
 ellipse(g,0,0,r*1.09,r*1.09,color('#8db5de',.2*lit),.65*unit);
 for(let j=0;j<120;j++){
  let a=TAU*j/120,m=r*(j%10===0?.913:j%2?.984:.958),p=r*(j%10===0?1.03:1);
  g.beginPath();g.moveTo(cos(a)*m,sin(a)*m);g.lineTo(cos(a)*p,sin(a)*p);g.lineWidth=unit*(j%10===0?1.7:.83);
  g.strokeStyle=color(j%10===0?gold:'#d1e4f1',lit*(j%10===0?.93:j%2?.27:.52));g.stroke()
 }
 let a=TAU*frac-Math.PI*.5;
 g.beginPath();g.arc(0,0,r*1.055,-Math.PI*.5,a);g.strokeStyle=color(gold,lit*.8);g.lineWidth=unit*1.6;g.stroke();
 needle(g,r*1.055*cos(a),r*1.055*sin(a),r*.134,'#ffe4a0',lit);
 for(let j=0;j<200;j++){
  let p=verts[j],b=p.a+t*(.09+.13*p.q),d=r*(1.015+.17*p.v);
  star(g,d*cos(b),d*sin(b),(.7+3.5*p.u**4)*unit,j%2?gold:'#cedfff',lit*(.3+.28*sin(p.b+t*2)))
 }
 g.textAlign='center';g.textBaseline='middle';
 if(seconds){
  let f=phase%1,flash=1-ramp(f,.005,.4);glow(g,0,0,r*.98,'#efa64b',lit*flash*.19);
  g.font='400 '+r*(1.09+.047*flash)+'px Jost,sans-serif';
  let gr=g.createLinearGradient(0,-r*.51,0,r*.49);gr.addColorStop(0,'#fff9f0');gr.addColorStop(.65,'#ffe2ac');gr.addColorStop(1,'#de9a4b');
  g.fillStyle=gr;g.globalAlpha=lit*(1-.46*ramp(f,.88,1));g.fillText(txt,0,r*.043);
 }else{
  g.globalAlpha=lit;g.fillStyle='#ffe1ab';g.font='400 '+r*.13+'px Jost,sans-serif';g.fillText(small,0,-r*.312,r*1.4);
  g.fillStyle='#fff7e9';g.font='400 '+r*.352+'px Jost,sans-serif';g.fillText(txt,0,r*.086,r*1.52);
  g.fillStyle='#bfd8ec';g.font='400 '+r*.089+'px Jost,sans-serif';g.fillText('北 京 时 间   ·   0 1   /   0 1',0,r*.397);
 }
 g.restore()
}
function lakeClock(x,y,S,levelIn){
 let diff=(endYear-Date.now())/1000,u=Math.ceil(max(0,diff));
 let txt=[Math.floor(u/3600)%24,Math.floor(u/60)%60,u%60].map(pad).join(':');
 let label=u<86400?'距 2027 年还有':'距 2027 年还有 '+Math.floor(u/86400)+' 天';
 meridian(c,x,y,S*(phone?.295:.351),(60-diff%60)/60,ramp(levelIn,.18,.93),txt,label)
}

// Smooth deceleration, gravity and fading trails for two depths of fireworks.
const volley=[
 [2.02,.19,.30,.168,0],[2.28,.79,.27,.185,1],[2.62,.37,.131,.111,2],[2.78,.69,.106,.097,0],
 [3.41,.066,.46,.135,1],[3.7,.946,.406,.183,0],[4.18,.36,.043,.092,2],
 [4.85,.126,.236,.208,0],[5.13,.876,.218,.189,1],[5.4,.93,.342,.093,2],[6.36,.24,.421,.108,2],
 [7.35,.773,.432,.137,0],[8.41,.117,.267,.15,1],[9.65,.88,.19,.139,2],[11.65,.145,.386,.112,0]
];
function skyFestival(g,when,water,replay){
 let unit=min(W,H),count=level>=3?54:level===2?82:132;
 for(let j=0;j<volley.length;j++){
  let [start,u,v,size,kind]=volley[j],a=when-start;
  if(a<-.66||a>3.08||replay&&j%3!==1)continue;
  let x=W*u,y=H*(phone?.114+v*.72:v),radius=unit*size*(j===7||j===8?1.65:1.43),hue=['#ffbf65','#ff4943','#ffe5b0'][kind];
  if(a<0){
   let pct=1+a/.66,yy=lerp(water,y,1-(1-pct)**2),xx=x+.027*W*(1-pct)*(j%2?1:-1);
   trail(g,xx+W*.006*(j%2?1:-1),yy+unit*.12*(1-pct),xx,yy,hue,1.46);
   star(g,xx,yy,unit*.008,hue,.96);continue
  }
  let alpha=1-ramp(a,.43,3.04);
  let flash=Math.exp(-6*a);glow(g,x,y,radius*1.25,hue,.68*flash+.115*alpha);
  needle(g,x,y,radius*.4,hue,flash);
  glow(g,x,water,radius*.74,hue,.32*alpha,.024*H);
  for(let m=0;m<16;m++){
   let p=verts[881+m*4+j];
   glow(g,x+(p.w-.5)*radius*.77,water+H*.115*p.u,radius*.038,hue,alpha*.36*p.v,H*.115*p.u)
  }
  // Drag shortens each shell's rise, leaving the long tails to fall independently.
  let r=1-Math.exp(-a*2.36),p0=max(0,a-(.18+.152*a)),last=1-Math.exp(-p0*2.36);
  let p1=lerp(p0,a,.68),mid=1-Math.exp(-p1*2.36),width=max(.72,unit*.00122);
  const tails=new Path2D(),tips=new Path2D(),sparks=new Path2D();
  for(let i=0;i<count;i++){
   let p=verts[2870+j*140+i],angle=i*2.39996+j,z=radius*(.19+.86*Math.sqrt(p.u)),dx=z*cos(angle),dy=z*sin(angle)*.94,gravity=radius*(.128+.047*p.w);
   let k=(1-ramp(a,1.1*p.q+.28,1.69+1.38*p.v))*(.54+.46*p.q)*(.83+.17*cos(p.b+a*14));if(k<.018)continue;
   let X=x+dx*r,Y=y+dy*r+gravity*a*a;
   let X1=x+dx*mid,Y1=y+dy*mid+gravity*p1*p1;
   if(k>.18){
    tails.moveTo(x+dx*last,y+dy*last+gravity*p0*p0);
    tails.quadraticCurveTo(x+dx*(last+mid)*.5,y+dy*(last+mid)*.5+gravity*p1*p0,X1,Y1);
    let front=i%6?tips:sparks;front.moveTo(X1,Y1);front.lineTo(X,Y)
   }
   star(g,X,Y,1.85+5.2*p.q,i%7?hue:'#fff6cf',k);
   if(i%4===0)star(g,X1,Y1,3.5,'#fff4c4',k*.82)
  }
  g.lineWidth=width*.76;g.strokeStyle=color(hue,alpha*.43);g.stroke(tails);
  g.lineWidth=width;g.strokeStyle=color(hue,alpha*.89);g.stroke(tips);
  g.strokeStyle=color('#fff6cd',alpha*.71);g.stroke(sparks);
 }
}
function goldWidth(index,u){
 const edge=index===1?1:.25+.75*ramp(u,0,.14)*(1-ramp(u,.85,1));
 return edge*(12.9+4.6*cos(TAU*(u*(index===1?2:1.5)-.28)))
}
function yearChisel(g,x,y,w,age){
 if(age<.64)return;
 g.save();g.translate(x,y);g.scale(w/1000,w/1000);
 const grad=g.createLinearGradient(-25,-151,22,151);
 for(let [p,col] of [[0,'#ffd685'],[.14,'#fff6cb'],[.33,'#edab56'],[.54,'#b6692c'],[.65,'#fff3c8'],[.85,'#dd8b35'],[1,'#ffe9a3']])grad.addColorStop(p,col);
 g.lineJoin=g.lineCap='round';
 for(let i=0;i<4;i++){
  let line=digits27[i],a=ramp(age,.56+i*.15,1.91+i*.13);
  if(!a)continue;
  g.strokeStyle=grad;
  arcLine(g,line,0,a);g.lineWidth=42;g.globalAlpha=a*.065;g.stroke();
  const sides=[new Path2D(),new Path2D()],face=new Path2D(),steps=Math.floor(a*600);
  for(let j=0;j<2;j++){
   let sign=j?1:-1;
   for(let k=0;k<=steps;k+=3){
    let q=j?steps-k:k,[X,Y,N,M]=line[q],d=goldWidth(i,q/600)*sign;
    const xx=X+N*d,yy=Y+M*d;
    sides[j].lineTo(xx,yy);face.lineTo(xx,yy)
   }
  }
  face.closePath();g.fillStyle=grad;g.globalAlpha=a*.57;g.fill(face);
  for(let j=0;j<2;j++){
   g.lineWidth=j?1.5:2.55;g.strokeStyle=j?grad:'#fff2bf';g.globalAlpha=a*.91;g.stroke(sides[j])
  }
  g.globalAlpha=1;
  let point=a<1?a:(.115*t+.26*i)%1,[U,V]=line[Math.floor(600*point)];
  needle(g,U,V,25,'#fff3ce',a<1?.91:sin(Math.PI*point)*.72)
 }
 g.restore()
}
let settledDust=null;
function unspool(g,box,x,y,w,age,manual){
 let unit=min(W,H);
 let n=[12800,9400,6600,4060,2680][level],progress=ramp(age,-.16,2.48),calm=ramp(age,2.1,4.2);
 // Only the loose flecks are still in motion once the numerals have formed.
 let frozen=age>=4.23,key=[W,H,D,n,w].join();
 if(frozen&&settledDust&&settledDust.key===key){
  let cache=settledDust;g.drawImage(cache.layer,cache.x,cache.y,cache.w,cache.h);
  for(let i=159;i<n;i+=318){
   let p=verts[i],pt=sunDust[i];
   star(g,x+w*pt[2],y+w*pt[3],5+9*p.u,'#ffe7be',.48+.46*sin(p.b+t*1.91))
  }
  return
 }
 let fallen=ramp(age,2.27,4.47);
 for(let i=0;i<n;i++){
  let p=verts[i],[u,v,tx,ty]=sunDust[i];
  let wake=ramp(age,-.22+.36*p.u+.22*(1-u),1.31+.93*p.q);
  let alpha=(.55+.42*p.v)*ramp(age,-.36,.12);
  if(alpha<.02)continue;
  let h=wake*(1-wake)*4;
  let px=lerp(box.x+u*box.w,x+w*tx,wake)+unit*h*(.123*sin(p.a+wake*4.3)+.038*cos(7*wake+p.b));
  let py=lerp(box.y+v*box.w,y+w*ty,wake)-unit*h*(.018+.223*p.w);
  let tint=i%9===0?'#ffeedd':i%5===0?'#ffad4c':i%3?'#ffcf79':'#fff2ce';
  let r=(1.46+p.u**4*4.1+.36*pulse)*clamp(unit/780,.75,1.5);
  if(i%6===0){
   px+=fallen*unit*.184*sin(p.b+age*.55);py+=fallen*unit*.27*p.u;
   alpha*=1-ramp(age,2.15,4.21)
  }
  add(px,py,r,tint,alpha*(1-.67*calm+.14*cos(p.b+t*2.2)));
  if(i%159===0&&alpha>.13)star(g,px,py,r*3,tint,alpha*.94)
 }
 if(frozen){
  let pad=20,l=Math.floor((x-w*.52)*D)-pad,top=Math.floor((y-w*.18)*D)-pad;
  let layer=surface(w*1.04*D+2*pad,w*.36*D+2*pad),ctx=layer.getContext('2d');
  ctx.setTransform(D,0,0,D,-l,-top);points.flush(ctx);
  settledDust={key,layer,x:l/D,y:top/D,w:layer.width/D,h:layer.height/D};
  g.drawImage(layer,l/D,top/D,layer.width/D,layer.height/D)
 }else points.flush(g);
 let f=sin(Math.PI*progress);
 if(f>.01){
  let cy=lerp(box.y+.04*box.w,y,progress);
  glow(g,W*.5,cy,W*.49,'#ffb34b',f*.36,.08*H);
  glow(g,W*.5,cy,W*.37,'#ffe3a4',f*.68,.003*H)
 }
}
function rainOfGold(g,a){
 let count=level>=3?145:347;
 for(let i=0;i<count;i++){
  let p=verts[4600+i],q=(a*.131+p.v)%1;
  let strength=ramp(a,2.51,4.71)*(.19+.74*sin(Math.PI*q))*p.u;
  if(strength<.032)continue;
  let x=p.w*W+sin(t*.55+p.b)*W*.036,y=(q-.025)*H,r=(.9+6.7*p.q**5)*min(1.5,H/700);
  star(g,x,y,r,'#ffcd6c',strength);
  if(i%11===0){
   g.save();g.translate(x,y);g.rotate(p.a+a*(.91+p.w));g.scale(.16+.84*abs(cos(a*2.61+p.b)),1);
   g.fillStyle=color(i%2?'#ffdd8d':'#fff5da',strength*.89);
   g.beginPath();g.moveTo(0,-5);g.quadraticCurveTo(5,0,0,6);g.quadraticCurveTo(-3,1,0,-5);g.fill();g.restore()
  }
  if(i%7===0){
   g.strokeStyle=color('#ffd181',strength*.38);g.lineWidth=.67;g.beginPath();g.moveTo(x,y);g.lineTo(x+1.35,y-H*.018*p.u);g.stroke()
  }
 }
}
function lakeText(g,a,w,y){
 let k=ramp(a,.28,1.34);if(!k)return;
 let f=max(15,min(W*.020,H*.031)),h=y-w*.148-min(H*.064,W*.065);
 g.save();g.textAlign='center';g.textBaseline='middle';
 g.font='400 '+f+'px "Songti SC","STSong","Noto Serif CJK SC",serif';
 let text=Array.from(s.welcome||'欢迎来到');f*=min(1,5/text.length);
 for(let i=0;i<text.length;i++){
  let u=ramp(a,.57+i*.155,1.28+i*.155);
  g.fillStyle=color('#fff1c8',u);g.fillText(text[i],W*.5+(i-(text.length-1)*.5)*f*1.48,h+(1-u)*f*.25)
 }
 for(let dir of [1,-1]){
  let x=W*.5+dir*f*(.74*text.length+.53);
  let gr=g.createLinearGradient(x,h,x+dir*f*3.8,h);
  gr.addColorStop(0,color('#ffdb99',k*.78));gr.addColorStop(1,'#ffda9300');
  g.fillStyle=gr;g.fillRect(x,h,dir*f*3.8,.86);flare(g,x,h,f*.25,'#ffe5b3',k)
 }
 g.restore()
}
function waterSpark(g,a,water,light){
 let height=H-water;
 for(let j=0;j<(level>2?48:99);j++){
  let p=verts[715+j],u=(p.u+t*.095)%1;
  let x=W*(.03+.94*p.w)+5*sin(p.a+t*1.42),y=water+u*u*height;
  let alpha=(.23+.12*cos(t*2+p.b))*light*(1-u);
  glow(g,x,y,W*(.001+.024*u),j%9?'#ffc676':'#ff695c',alpha,1+p.q*2)
 }
}
function drawMidnight(g){
 let a=hold.age-10,manual=!!clockShow.kind,unit=min(W,H);
 let water=H*.724,skyY=H*(phone?.331:.292),yearW=min((phone?.856:.503)*W,H*.741);
 let dim=manual?ramp(a,-10,-1.32):ramp(a,-4.5,-.54);
 let lit=ramp(a,1.48,2.38),glint=lit*(1-ramp(a,2.54,3.83));
 g.globalCompositeOperation='source-over';
 g.fillStyle=color('#010715',(.23+.65*dim)*(1-lit)+.025);g.fillRect(0,0,W,H);
 g.globalCompositeOperation='lighter';
 for(let j=0;j<(level>=3?84:171);j++){
  let p=verts[1920+j];let u=p.u*W,v=p.w*H*.607;
  star(g,u,v,.8+5.4*p.q**6,j%6?'#ffecbb':'#b3ddff',.22+.21*sin(t*1.3+p.b))
 }
 let reveal=manual?ramp(a,-9.81,-3.85):ramp(a,-4,-1.04);
 let width=min(W*(phone?.84:.58),H*.92),shrink=ramp(a,.85,3.59),size=width*(1-.29*shrink);
 let b={x:W*.5-size*.5,y:H*(.759+.019*shrink),w:size,h:size*.18};
 hold.box=b;
 if(a< -10&&manual)return;
 if(a<0&&manual){
  let n=Math.ceil(-a);
  if(clockShow.last!==n){clockShow.last=n;bellSound(n)}
  let f=(1-ramp(a,-.25,0))*ramp(a,-10,-9.79),r=min(W*.263,H*.184);
  meridian(g,W*.5,H*(phone?.354:.331),r,(10+a),f,String(n),'',true);
  let label=clockShow.kind==='live'?'再见，2026':'跨年预演';
  g.save();g.fillStyle=color('#ffe8b9',f*.85);g.font='400 '+clamp(r*.121,14,36)+'px Jost,sans-serif';
  g.textAlign='center';g.fillText(label.split('').join('  '),W*.5,H*(phone?.354:.331)-r*1.26);g.restore()
 }else if(a<0){
  // Direct access to the final frame never fakes the live countdown.
  let k=ramp(a,-4.25,-2.9)*(1-ramp(a,-1.17,-.19));
  let f=clamp(unit*.053,23,83);
  g.save();g.textAlign='center';g.font='400 '+f+'px Winter,serif';g.fillStyle=color('#ffe5b0',k);g.fillText('One more wish',W*.5,H*.391);g.restore()
 }
 if(s.visibleCar){
  const breathe=(.5+.5*cos(TAU*a)),beat=ramp(a,-4.11,-3.04)*(1-ramp(a,-.3,.16));
  let returning=ramp(a,1.7,4.1),wave=.5+.5*cos((a-4.45)*TAU/3.44);
  let strength=(.91-.82*ramp(a,-.23,.84))*(1-beat*(.72-.95*breathe))+returning*(.155+.95*wave);
  lampLine(g,b,reveal,strength);
  if(reveal>.001){
   const flash=beat*Math.pow(breathe,2)+returning*wave*wave*.84;
   let pos=profile[0][Math.floor(600*reveal)],X=b.x+b.w*pos[0]*.001,Y=b.y+b.w*pos[1]*.001;
   if(reveal<1){
    let lit=Math.sin(reveal*Math.PI);
    glow(g,X,Y,size*.17,'#ffb657',lit*.44,size*.065);
    glow(g,X,Y,size*.25,'#fff6cb',lit*.75,size*.0024);
    needle(g,X,Y,size*.079,'#ffe097',lit);
    g.save();g.translate(b.x,b.y);g.scale(size/1000,size/1000);

    for(let j=0;j<9;j++){
     arcLine(g,profile[0],reveal-(j+1)*.014,reveal-j*.014);
     g.lineWidth=3.6-j*.24;g.strokeStyle=color('#fff9e8',lit*(1-j/9));g.stroke()
    }
    g.restore()
   }
   if(flash>.01){
    g.save();g.translate(b.x,b.y);g.scale(size/1000,size/1000);g.lineCap='round';
    for(let j=0;j<2;j++){
     arcLine(g,profile[j],0,1);
     g.strokeStyle=color('#ffe1b2',flash*.14);g.lineWidth=17;g.stroke();
     g.strokeStyle=color('#fff7d3',flash*.85);g.lineWidth=2.6;g.stroke()
    }
    g.restore();
    glow(g,b.x+size*.533,b.y+.024*size,size*.415,'#ffc26c',flash*.28,size*.055);
    needle(g,b.x+.031*size,b.y+.144*size,size*.05,'#def2ff',flash);
    glow(g,b.x+.981*size,b.y+.119*size,size*.132,'#ff1b32',flash*.84,size*.015)
   }
  }
  g.save();g.translate(0,2*(b.y+b.h*.88));g.scale(1,-1);
  lampLine(g,b,reveal,strength*(.12+.115*wave));g.restore()
 }
 if(a<-.35)return;
 if(manual&&a>=0&&clockShow.last!==0){
  clockShow.last=0;if(a<.6)bellSound(0)
 }
 let flash=(1-ramp(a,.07,1.06))*ramp(a,-.16,.02);
 glow(g,W*.5,water,W*.64,'#ffb452',.71*flash+.55*glint+.056*lit,H*.092);
 glow(g,W*.5,water,W*.47,'#fff5bd',.77*flash+.79*glint,H*.005);
 if(a<15)skyFestival(g,a,water,false);
 waterSpark(g,a,water,lit);
 yearChisel(g,W*.5,skyY,yearW,a);
 unspool(g,b,W*.5,skyY,yearW,a,manual);
 lakeText(g,a,yearW,skyY);
 rainOfGold(g,a)
}


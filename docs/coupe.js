"use strict";
const screenLens=(()=>{
 const world=$('world');let scale=1,goal=1,x=.5,y=.5,tx=.5,ty=.5,key='';
 function reset(){goal=1;tx=ty=.5}
 function zoom(mult,px=W/2,py=H/2,dx=0,dy=0){
  let z=clamp(goal*mult,.76,3.75),a=min(.5,.5/z);
  tx=clamp(tx+((px-dx)/W-.5)/goal-(px/W-.5)/z,a,1-a);
  ty=clamp(ty+((py-dy)/H-.5)/goal-(py/H-.5)/z,a,1-a);
  goal=z
 }
 function tick(dt){
  let k=1-Math.exp(-17*dt),step=(v,b)=>abs(v-b)<.00012?b:lerp(v,b,k);
  scale=step(scale,goal);const a=min(.5,.5/scale);
  x=clamp(step(x,tx),a,1-a);y=clamp(step(y,ty),a,1-a);
  const m=scale===1?'':'translate3d('+(50-100*x*scale)+'%,'+(50-100*y*scale)+'%,0) scale('+scale+')';
  if(m!==key){key=m;world.style.transform=m;letterBox=null;
   $('normalScale').textContent=+(scale.toFixed(1))+'×'}
 }
 const hit=(u,v)=>[(u-W*.5)/scale+x*W,(v-H*.5)/scale+y*H];
 $('plus').onclick=()=>zoom(1.24);$('minus').onclick=()=>zoom(1/1.24);$('normalScale').onclick=reset;
 return {hit,tick,reset,zoom,get active(){return goal>1.012},get scale(){return scale}}
})();
// The regular front/rear images never use this renderer. Only effect 4 reads the countdown paths.
function signature(g,age){
 const trace=ramp(age,.25,3.35),settled=ramp(age,2.75,4.09);
 const w=min(W*(phone?.89:.716),H*1.35),x=(W-w)*.5,y=H*(phone?.39:.389)-.062*w;
 const b={x,y,w,h:.18*w},line=y+.185*w,unit=w*.001;
 const phase=age*1.83,breath=.78+.17*cos(phase)+.11*pulse;
 const tail=1-ramp(age,.05,1.67);
 g.save();g.globalCompositeOperation='lighter';
 if(tail>0){
  const k=1-tail;
  for(let i=0;i<(level>2?1360:2760);i++){
   const p=verts[i],node=profile[i%3?0:1][Math.floor(p.v*600)];
   const srcX=cx+R*p.dist*cos(p.angle+yaw+spin),srcY=cy+R*(p.y-.5);
   const a=clamp(k*(1.6-p.q*.54));
   add(lerp(srcX,x+unit*node[0],a),lerp(srcY,y+unit*node[1],a)-w*.085*sin(a*3.14+p.w*.6),p.sz,p.u<.7?pal[1]:'#ffdb9a',.56*tail)
  }
 }
 const n=level>=3?1700:level===2?2510:3800;
 const head=age<3.35?trace:(age-3.35)/4.52%1;
 for(let i=0;i<n;i++){
  const p=verts[145+i],j=i%11===0?2:i%4===0?1:0;
  const a=j?clamp((trace-.34)*1.55):trace;
  const at=s.rotate?(p.v+age*.013)%1:p.v;
  const emerge=ramp(a-at,-.225,.035)*ramp(age,.04,.52);
  if(emerge<.001)continue;
  const [u,v,nx,ny]=profile[j][Math.floor(at*600)];
  const gap=1-emerge,d=abs(head-at),light=(1-ramp(d,0,.15))*(.35+settled*.65);
  const scatter=(p.q-.5)*(3.1+19*p.w**5+362*gap*gap+light*13*p.u);
  const xx=x+unit*(u+nx*scatter+gap*(40+111*p.u)),yy=y+unit*(v+ny*scatter+gap*61*sin(p.a+age));
  const tint=at<.074&&j===0?'#ff4253':i%6===0?'#b5ebff':j?'#ffc377':'#ffe2ac';
  const intensity=emerge*(j?.28:.44)*(.67+.26*cos(p.a+phase)+light+.27*pulse);
  add(xx,yy,(1.3+2.9*p.w**3+light)*clamp(w/848,.77,1.46),tint,intensity);
  if(i%4===0)add(xx+sin(yy*.35+age)*4,line+(line-yy)*.48,2.6,tint,intensity*.41);
  if(i%103===0&&light>.16)star(g,xx,yy,5+11*p.q,'#fff1d3',emerge*light*.71)
 }
 points.flush(g);
 lampLine(g,b,trace,breath*ramp(age,.26,1.18));
 glow(g,W*.5,line,w*.56,'#ffac53',.17*trace,1.6);
 glow(g,x+w*.96,line,w*.088,'#ff394f',.46*trace,3.3);
 g.save();g.translate(0,1.48*line);g.scale(1,-.48);lampLine(g,b,trace,.14*breath);g.restore();
 if(settled){
  const p=profile[0][Math.floor(600*head)];
  needle(g,x+p[0]*unit,y+p[1]*unit,.028*w,'#ffedc1',sin(head*Math.PI)*.73*settled)
 }
 g.restore()
}

let freezeAge=0;
function freezeCrystals(g,age){
 const l=min(W,H),cx=W*.5,cy=H*.495,diagonal=Math.hypot(W,H)*.6;
 const reveal=ramp(age,.02,1.74),radius=diagonal*reveal,edge=sin(Math.PI*reveal);
 const drift=ramp(age,.06,1.52),sweep=(age*.24)%1;
 g.save();g.globalCompositeOperation='source-over';g.fillStyle=color('#081a40',.235*reveal);g.fillRect(0,0,W,H);
 g.globalCompositeOperation='lighter';
 if(edge>.001){
  glow(g,cx,cy,radius*.95,'#75cdff',edge*.28);
  for(let i=0;i<4;i++){
   const r=radius*(1-.038*i);
   ellipse(g,cx,cy,r,r,color('#b6faff',edge*(i?.22:.68)),i?1:2);
   ellipse(g,cx,cy,r,r,color('#79ccff',.067*edge),17-i*3)
  }
 }
 const tile=crystalSheet||(crystalSheet=frostGlyph());
 for(let i=0;i<(level>=3?74:123);i++){
  const p=verts[980+i],large=i<8;
  const u=large?[.096,.88,.184,.71,.93,.326,.59,.055][i]:p.u;
  const v=large?[.32,.645,.82,.19,.25,.135,.765,.695][i]:p.v;
  const dist=Math.hypot((u-.5)*W,(v-.495)*H)/diagonal;
  const a=ramp(reveal-dist,-.084,.24);if(!a)continue;
  const glint=(.5+.5*cos(2.22*age+p.b))**4;
  let x=W*u+sin(age*.57+p.a)*l*.003,y=H*v-l*(1-drift)*.16+cos(age*.39+p.b)*l*.003;
  let r=l*(large?.03+.033*p.q:.005+p.w**5*.027)*(.45+.55*a);
  g.save();g.translate(x,y);g.rotate(p.a+.55*drift+.087*sin(age*.51+p.a));
  g.globalAlpha=a*(large?.61:.26)*(1+glint*.32);
  g.drawImage(tile,-r,-r,r*2,r*2);
  if(large)glow(g,0,0,r*1.47,'#5dbfff',.43+.44*glint);
  g.restore();
  if(large||i%8===0)flare(g,x+r*.043,y-r*.51,r*.49,'#e0faff',a*glint,.12)
 }
 glow(g,cx,cy-l*.075,l*.315,'#55b7ff',.19*reveal,l*.345);
 for(let j=0;j<75;j++){
  const p=verts[2830+j],f=(sweep+p.q)%1,angle=p.a+f*.18;
  const x=cx+diagonal*f*cos(angle),y=cy+diagonal*f*sin(angle);
  star(g,x,y,(1+7*p.u)*clamp(l/680,.75,1.5),'#a8edff',drift*p.w*sin(f*Math.PI))
 }
 g.restore()
}
function rainfall(g){
 g.save();g.globalCompositeOperation='lighter';
 const len=level>2?148:275;
 for(let j=0;j<3;j++){
  g.strokeStyle=color('#b5e1ff',.25+.095*j);g.lineWidth=.65+.3*j;g.beginPath();
  for(let i=j;i<len;i+=3){
   const p=flakes[i],z=p[2],y=((p[1]+t*(.47+.17*j+z*.154))%1)*H;
   const x=(p[0]*W+sin(t*.63+p[3])*4+W-y*.135)%W;
   const height=9+z*8+j*5;g.moveTo(x,y);g.lineTo(x+.144*height,y-height)
  }
  g.stroke()
 }
 for(let i=0;i<24;i++){
  const p=verts[1700+i],k=(p.w+t*(.71+p.u*.48))%1;
  ellipse(g,W*p.v,H*(.73+.246*p.q),k*(9+15*p.w),.2+2.3*k,color('#aadfff',(1-k)*.37),.75)
 }
 g.restore()
}

function buildFastback(rim,lightweight=false){
 const {abs,sin,cos,sqrt,PI,pow,exp,min,max}=Math,T=2*PI;
 const paint=0,glass=1,black=2,tyre=3,chrome=4,alloy=5,led=6,ruby=7,red=8,groove=9,frost=10,disc=11,shade=12,carbon=13,white=14,handle=15;
 const vert=[],tri=[],mix=(a,b,t)=>a+(b-a)*t,range=(v,a,b)=>min(b,max(a,v)),bell=(x,w)=>exp(-x*x/w/w);
 function lerp3(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
 function path(points,t){
  const f=range(t,0,1)*(points.length-1),j=min(points.length-2,Math.floor(f)),a=points[j],b=points[j+1],c=points[max(j-1,0)],d=points[min(j+2,points.length-1)],u=f-j;
  return a.map((v,i)=>v+.5*u*((b[i]-c[i])+u*(2*c[i]-5*v+4*b[i]-d[i]+u*(3*(v-b[i])+d[i]-c[i]))))
 }
 function table(rows,x){
  let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;
  const a=rows[i],b=rows[i+1],l=rows[max(0,i-1)],r=rows[min(i+2,rows.length-1)],w=b[0]-a[0],v=range((x-a[0])/w,0,1),u=1-v;
  return a.map((n,j)=>u*u*(1+2*v)*n+v*v*(1+2*u)*b[j]+u*v*w*(u*(b[j]-l[j])/(b[0]-l[0])-v*(r[j]-n)/(r[0]-a[0])))
 }
 function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
 function unit(x,y,z){let m=sqrt(x*x+y*y+z*z)||1;return [x/m,y/m,z/m]}
 function cross(a,b){return unit(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])}
 function surface(m,n,at,material,ao,fixed=false){
  if(lightweight&&!fixed){if(m>=9)m=Math.ceil(.62*m);if(n>=6)n=Math.ceil(.59*n)}
  let start=vert.length/8,w=m+1,grid=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++)grid.push(at(i/m,j/n));
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   let k=j*w+i,p=grid[k],a=sub(grid[i<m?k+1:k],grid[i?k-1:k]),b=sub(grid[j<n?k+w:k],grid[j?k-w:k]),normal=cross(a,b);
   let index=start+k;
   vert.push(...p,...normal,material,typeof ao==='function'?ao(i/m,j/n,p):ao??1);
   if(i<m&&j<n)tri.push(index,index+1,index+w,index+1,index+w+1,index+w)
  }
 }
 function stroke(pts,r,mat,steps=pts.length-1,dirs=5){
  if(lightweight){steps=Math.min(steps,Math.ceil(steps*.66)+1);dirs=4}
  const spine=Array.from({length:steps+1},(_,j)=>typeof pts==='function'?pts(j/steps):path(pts,j/steps));
  let ax=[],ay=[];
  for(let i=0;i<=steps;i++){
   let tangent=unit(...sub(spine[min(i+1,steps)],spine[max(i-1,0)]));
   ax[i]=cross(tangent,i?ay[i-1]:abs(tangent[1])>.87?[1,0,0]:[0,1,0]);ay[i]=cross(ax[i],tangent);
  }
  surface(steps,dirs,(u,v)=>{let i=Math.round(u*steps),t=v*T;return spine[i].map((b,k)=>b+r*(cos(t)*ax[i][k]+sin(t)*ay[i][k]))},mat,1,true)
 }
 function ball(x,y,z,a,b,c,mat,m=22,n=9){
  surface(m,n,(u,v)=>{let k=(v-.5)*3.132;return [x+a*cos(k)*cos(u*T),y+b*sin(k),z+c*cos(k)*sin(u*T)]},mat)
 }
 function panel(rim,mat,center){
  const base=vert.length/8,p=center||rim.reduce((p,v)=>p.map((a,i)=>a+v[i]/rim.length),[0,0,0]);
  const norm=cross(sub(rim[0],p),sub(rim[1],p));
  vert.push(...p,...norm,mat,1);for(let i=0;i<rim.length;i++){vert.push(...rim[i],...norm,mat,1);tri.push(base,base+i+1,base+1+(i+1)%rim.length)}
 }
 const station=[
 [-2.5,.881,.549,.622,.564],[-2.454,.910,.611,.698,.611],[-2.32,.928,.663,.786,.701],[-2.08,.947,.728,.862,.758],[-1.8,.967,.786,.91,.794],[-1.49,.974,.831,.942,.816],[-1.18,.968,.864,.932,.829],[-.89,.952,.885,.911,.832],[-.46,.935,.914,.914,.846],[.24,.932,.94,.935,.875],[.95,.956,.958,.974,.902],[1.49,.98,.982,1.018,.928],[1.87,.974,1.001,1.020,.936],[2.22,.951,.994,1.004,.919],[2.43,.929,.996,.977,.895],[2.5,.886,.961,.94,.861]];
 const dim=x=>table(station,x);
 function endx(x,u){return x+.275*pow(abs(u),3.5)*exp(-max(0,x+2.5)*2.18)-.196*pow(abs(u),3.25)*exp(-max(0,2.5-x)*2.4)}
 function top(x,u){
  let [,w,h,f,y]=dim(x),v=abs(u);
  const m=pow(v,4),n=pow(v,7),k=.813;
  let high=h+(f-h)*m*(3.2-2.2*m)+.015*(1-bell(v,.53));
  high=mix(high,y,n*n);
  high+=.017*bell(v-.62,.055)*bell(x+1.72,.76)-.012*bell(v-.56,.044)*bell(x+1.77,.71);
  return [endx(x,u),high,w*u]
 }
 function arch(x){let r=abs(abs(x)-1.50);return r<.414?.364+sqrt(.414*.414-r*r):.185}
 function side(x,h,d){
  const [,w,,,y]=dim(x),v=range((y-h)/.67,0,1.2),z=w+.007*sin(v*6.2)-.059*v*v+.014*bell(v-.62,.21)-.016*bell(v-.88,.083)+.023*bell(abs(x)-1.5,.39)*bell(h-.6,.3);
  return [endx(x,1),h,d*z]
 }
 surface(87,44,(u,v)=>top(5*u-2.5,v*2-1),paint);
 for(let d of [-1,1]){
  const face=(x,h,gap=0)=>{let p=side(x,h,d);p[2]+=d*gap;return p};
  const edge=[-2.5,-1.914,-1.086,1.086,1.914,2.5];
  for(let i=0;i<5;i++){
   const archPanel=i===1||i===3;
   surface(archPanel?38:i===2?33:14,13,(u,v)=>{
    let x=mix(edge[i],edge[i+1],archPanel?.5-.5*cos(u*PI):u);
    return side(x,mix(archPanel?.364+.414*sin(PI*u):.185,dim(x)[4],v),d)
   },paint,(u,v,p)=>.61+.39*range((p[1]-.17)/.37,0,1))
  }
  for(let x of [-1.5,1.5]){
   function lip(u){const a=range((u-.09)/.82,0,1)*PI;return [x-.414*cos(a),.364+.414*sin(a)-1.99*max(0,.09-u,u-.91)]}
   surface(46,3,(u,v)=>{let [xx,h]=lip(u),p=face(xx,h);p[2]*=1-.48*v;return p},black);
   stroke(u=>face(...lip(u),.001),.009,groove,54);
   stroke(u=>{let [xx,h]=lip(u);return face(x+(xx-x)*1.047,.364+(h-.364)*1.047,.003)},.007,paint,48);
  }
  // Rockers, door shut lines, handles and the aerodynamic channel behind each front wheel.
  surface(32,4,(u,v)=>face(-1.084+2.168*u,.15+.089*v,.022*sin(v*PI)+.009),carbon);
  stroke(u=>face(-1.08+2.16*u,.218+.016*sin(PI*u),.027),.008,alloy,28);
  for(let P of [[[-.936,.896],[-.975,.746],[-.982,.45],[-.941,.24]],[[.183,.925],[.159,.716],[.17,.46],[.173,.225]],[[1.352,.974],[1.313,.865],[1.138,.653],[1.009,.439],[.928,.236]]]){
   stroke(u=>face(...path(P,u),.002),.0036,groove,21,4)
  }
  for(let [x,h] of [[.017,.782],[1.061,.824]]){
   // A flush, body-coloured insert follows the door instead of reflecting a white tube.
   function latch(u,v,gap,half,depth){
    let t=2*u-1,b=2*v-1;
    return face(x+t*(half-.008*b*b),h+depth*b,gap)
   }
   surface(8,4,(u,v)=>latch(u,v,.0045,.091,.0165),carbon);
   surface(8,4,(u,v)=>latch(u,v,.0075,.085,.0108),handle,(u,v)=>.94+.06*v)
  }
  const gill=[[-1.163,.8],[-.998,.786],[-.99,.542],[-1.06,.68]].map(p=>face(...p,.012));
  panel(gill,black);stroke([gill[0],gill[1]],.006,alloy);
  stroke(u=>face(-1.118+u*.114,.741+u*.005,.017),.006,disc,4)
 }
 surface(2,1,(u,v)=>[mix(-2.34,2.35,u),.176,mix(-.817,.817,v)],black);
 // The bumppers wrap into the wings, with no attached plate or plinth.
 for(let j of [-1,1]){
  surface(56,13,(u,v)=>{let z=u*2-1,[x,h,w]=top(2.5*j,z);return [x+j*(.004+.034*sin(PI*v)-.058*v**5),mix(h,.183,v),w*(1-.053*v*v)]},paint,(u,v)=>.98-.44*v*v)
 }
 function front(z,y){const u=z/.881;return [endx(-2.5,u)-.047,y,z]}
 function tail(z,y,delta=0){return [endx(2.5,z/.886)+.043+delta-.028*Math.abs(z/.89)**4,y,z]}
 for(let d of [-1,1]){
  const intake=[[0,.398],[.446,.39],[.56,.375],[.674,.249],[.633,.206],[0,.197]].map(([z,y])=>front(z*d,y));
  surface(15,5,(u,v)=>{let a=front(d*u*(.62-.079*v),.201+.181*v);a[0]-=.013;return a},black);
  panel(intake,black);stroke(intake,.009,carbon,19);
  for(let i=0;i<3;i++)stroke(u=>front(d*u*(.613-.03*i),.241+.05*i),.005,disc,11);
  stroke(u=>{let p=front(u*d*.85,.19);p[0]-=.019;return p},.018,carbon,22);
  const duct=[[.658,.491],[.82,.535],[.811,.411],[.773,.264],[.731,.298]].map(([z,y])=>front(z*d,y));
  panel(duct,black);stroke(duct,.008,carbon,12);
  function lamp(u,v){
   let z=.454+.404*u-.037*v*u;
   const back=-2.49+.04*u+.201*pow(u,1.46)*v+.013*v,
    p=top(back,d*z/dim(back)[1]);
   p[0]-=.016;p[1]+=.009+.012*v-.049*(1-v)*sin(PI*u);
   return p
  }
  surface(23,6,lamp,black);stroke(u=>lamp(u,.01),.011,carbon,23);
  stroke(u=>lamp(u,.98),.008,carbon,23);stroke(u=>lamp(.994,u),.009,black,8);
  for(const v of [.233,.794])stroke(u=>{let p=lamp(.043+.897*u,v);p[0]-=.011;p[1]+=.008;return p},v<.5?.011:.008,led,20,6);
  for(let z of [.68,.8,.91]){let p=lamp(z,.54);ball(p[0]-.012,p[1]+.01,p[2],.024,.014,.014,frost,10,5)}
  stroke(u=>{let p=top(-2.393+u*1.378,d*(.497+.114*u));p[1]+=.003;return p},.003,groove,25);
  stroke(u=>{let p=top(-2.482+.092*u,d*.501*u);p[1]+=.004;return p},.003,groove,12);
  const diff=[[0,.184],[.72,.18],[.821,.33],[.662,.424],[.45,.451],[0,.438]].map(([z,h])=>tail(d*z,h));
  surface(23,5,(u,v)=>tail(d*u*.743,.182+v*(.25+.019*cos(5*u)-.067*u**6),.019),carbon);
  panel(diff,carbon);stroke(diff,.009,carbon,19);
  stroke(u=>tail(d*(.393+.244*u),.281+.012*sin(u*PI),.017),.014,red,10);
  const aero=[[.694,.52],[.821,.589],[.839,.362],[.776,.406]].map(([z,h])=>tail(d*z,h));
  panel(aero,black);
  // The continuous rear ring curls back on itself at the rear quarters.
  const ring=[[0,.71],[.261,.71],[.562,.716],[.794,.728],[.882,.751],[.814,.792],[.683,.813],[.512,.82],[.45,.818]];
  const ledPath=u=>{let [z,h]=path(ring,u);return tail(d*z,h,.029)};
  const shield=[[0,.679],[.424,.677],[.722,.691],[.856,.715],[.889,.78],[.813,.83],[.568,.856],[.441,.838],[.345,.773],[0,.757]].map(([z,h])=>tail(d*z,h,.004));
  panel(shield,black);stroke(ledPath,.027,red,46,7);
  stroke(u=>{let p=ledPath(u);p[0]+=.017;p[2]+=d*.008;return p},.015,ruby,46,6);
  stroke(u=>tail(u*d*.837,.58+.007*u),.0036,groove,18);
  stroke(u=>{let p=top(2.47,d*u*.96);p[1]+=.005;return p},.012,paint,17);
 }
 ball(-2.342,.674,0,.048,.01,.043,chrome,16,5);
 // Fastback canopy and a flush glass roof.
 const roofRows=[[-1.263,.848,.847,.817],[-1.05,.944,.813,.827],[-.83,1.058,.771,.835],[-.51,1.228,.723,.864],[-.215,1.362,.674,.878],[.092,1.432,.641,.89],[.394,1.454,.64,.891],[.675,1.444,.65,.895],[.989,1.398,.665,.911],[1.305,1.327,.679,.901],[1.63,1.205,.71,.887],[1.997,1.045,.77,.851],[2.179,.979,.821,.892]];
 const roof=x=>table(roofRows,x);
 function canopy(x,q){let [,h,w]=roof(x);return [x,h-(.037*q*q+.047*q**8),q*w]}
 function flank(x,v,d){let [,h,w,b]=roof(x);let bottom=top(x,b/dim(x)[1])[1]-.026;
  return [x,mix(bottom,h-.084,v),d*(mix(b,w,v)+.027*sin(v*PI))]
 }
 const edgeX=(d,u)=>mix(-1.185+.267*d*d,2.148-.418*d*d,u);
 for(let i=0;i<2;i++){
  surface(27,28,(u,v)=>{let z=v*2-1;return canopy(mix(i?1.01:-1.255,i?2.173:1.01,u),z)},paint)
 }
 surface(42,31,(u,v)=>{let q=(2*v-1)*.902,x=edgeX(q,u);let p=canopy(x,q);p[1]+=.007;return p},glass);
 for(let x of [-.198,1.204])stroke(u=>{let p=canopy(x,(u*2-1)*.908);p[1]+=.008;return p},.007,black,22);
 for(let d of [-1,1]){
  surface(53,9,(u,v)=>flank(mix(-1.23,2.159,u),v,d),paint);
  function window(u,v){let x=mix(-.949+.815*v**1.44,1.657-.674*v**1.54,u),p=flank(x,.127+.805*v,d);p[2]+=.011*d;return p}
  surface(55,12,window,glass);
  for(let e of [0,1]){
   stroke(u=>window(u,e),.013,carbon,37);stroke(u=>window(e,u),.014,carbon,19);
   stroke(u=>{let p=window(u,e);p[2]+=.01*d;return p},.004,alloy,30)
  }
  for(let [x,r] of [[.208,.034],[1.151,.013]])stroke(u=>{let p=flank(x+(x<1?.038:-.054)*u,.132+(x<1?.777:.72)*u,d);p[2]+=.01*d;return p},r,black,11);
  stroke(u=>{let p=canopy(mix(-.946,1.791,u),d*.915);p[1]+=.005;return p},.008,alloy,33);
  stroke([[-.727,.907,.867*d],[-.676,.991,.971*d],[-.694,1.049,1.041*d]],.034,black,6);
  ball(-.715,1.064,1.026*d,.114,.063,.143,paint);
  ball(-.712,1.034,1.027*d,.111,.041,.147,carbon);
  ball(-.631,1.065,1.032*d,.04,.046,.122,black);
 }
 // Flush black and silver aero covers, with an optional twin-spoke design.
 for(let d of [-1,1])for(let x of [-1.5,1.5]){
  const wheel=(r,a,z)=>[x+r*cos(a),.362+r*sin(a),d*(z+(x>0?.011:0))];
  const circle=(r,h,z,l,mat,n=52)=>surface(n,1,(u,v)=>wheel(mix(r,h,v),u*T,mix(z,l,v)),mat);
  let profile=[[.226,.936],[.285,.942],[.328,.94],[.358,.915],[.366,.868],[.366,.72],[.32,.68],[.03,.68]];
  surface(64,13,(a,b)=>{let [r,z]=path(profile,b);return wheel(r,T*a,z)},tyre);
  circle(.24,.255,.944,.943,alloy);circle(.252,.275,.944,.943,tyre);
  circle(.273,.276,.943,.944,carbon);circle(.29,.326,.944,.944,tyre);
  circle(.02,.242,.913,.924,black);circle(.066,.199,.917,.931,disc);
  if(rim===2){
   for(let k=0;k<5;k++){
    const phase=T*(.05+k/5);
    for(let sign of [-1,1]){
     const curve=(u,v)=>{
       const arc=.082+.31*sin(PI*u)**.76-.018*u;
       const radius=.043+.2*u;
       return wheel(radius,phase+sign*(arc+(v-.5)*(.145+.135*(1-u)))+.065*u,
          .957+.017*sin(PI*u)+.01*sin(PI*v))
     };
     surface(17,4,curve,chrome,(u,v)=>.65+.35*v);
     stroke(u=>curve(u,.12),.005,alloy,16);
     stroke(u=>curve(u,.92),.0035,white,16)
    }
    stroke(u=>wheel(.232,phase+.061+.123*u,.956),.011,alloy,6)
   }
  }else for(let i=0;i<(rim?10:5);i++){
   const a=(i+1)*T/(rim?10:5)+(rim&&i%2?.25:0);
   const blade=(r,f,z)=>wheel(r,a+f*d,z);
   const pts=rim?[[.042,.14],[.236,.185],[.245,.067],[.049,-.16]]:[[.05,.368],[.178,.414],[.241,.186],[.241,-.477],[.183,-.63],[.046,-.19]];
   const edge=pts.map(([r,f])=>blade(r,f,.95+.006*(r/.24)));
   panel(edge,rim?chrome:carbon);
   if(!rim)panel([[.076,.324],[.181,.379],[.236,.15],[.234,.015],[.17,.20],[.08,.204]].map(([r,f])=>blade(r,f,.961)),chrome);
   for(let j=0;j<edge.length;j++)if(j!==2||rim)stroke([edge[j],edge[(j+1)%edge.length]],.005,j%2===0?chrome:alloy,1,4)
  }
  circle(.001,.061,.964,.964,carbon,22);circle(.058,.062,.965,.965,chrome,24);
  circle(.001,.023,.966,.967,alloy,16);
  for(let j=0;j<5;j++)ball(...wheel(.042,j*T/5,.966),.005,.005,.003,disc,6,3);
 }
 // Rear lettering sits on the central bridge of the tail lamp.
 const letters={X:[[0,0,1,1],[0,1,1,0]],I:[[.5,0,.5,1]],A:[[0,0,.5,1],[.5,1,1,0],[.23,.39,.78,.39]],O:[[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]],M:[[0,0,0,1],[0,1,.5,.39],[.5,.39,1,1],[1,1,1,0]]};
 for(let i=0;i<6;i++)for(let [x,y,u,v]of letters['XIAOMI'[i]]){
  let pt=(a,b)=>tail((2.5-i)*.055+(.5-a)*.037,.814+b*.038,.002);
  stroke([pt(x,y),pt(u,v)],.0034,white,1,4)
 }
 if(vert.length/8>65535)throw Error("mesh exceeds short index range");
 return {v:new Float32Array(vert),i:new Uint16Array(tri),side,top,tail}
}
const droneCar=(()=>{
 let dust,slot=-1;
 function init(){
  slot=s.rim;const mesh=buildFastback(slot,true);
  const {v,i}=mesh,rand=seed(92707);dust=[];
  // Area sampling keeps lamps, glass, wheel spokes and fenders in proportion.
  const area=[],tri=[];let sum=0;
  for(let j=0;j<i.length;j+=3){
   let a=i[j]*8,b=i[j+1]*8,c=i[j+2]*8;
   const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],h=v[c+2]-v[a+2];
   let m=v[a+6],ar=Math.hypot(y*h-z*w,z*u-x*h,x*w-y*u);
   if(ar<.0000002)continue;
   sum+=ar*([6,7].includes(m)?4.4:m===4||m===5?2.75:m===1?.48:m===3?.28:m===2?.19:1);
   area.push(sum);tri.push(j)
  }
  for(let n=0;n<16350;n++){
   let k=rand()*sum,l=0,r=area.length-1;
   while(l<r){let m=(l+r)>>1;if(area[m]<k)l=m+1;else r=m}
   const j=tri[l],a=i[j]*8,b=i[j+1]*8,c=i[j+2]*8;
   let q=rand(),d=rand();if(q+d>1){q=1-q;d=1-d}
   const at=e=>v[a+e]*(1-q-d)+v[b+e]*q+v[c+e]*d;
   dust.push([at(0),at(1),at(2),v[a+6]])
  }
 }
 function sample(i){
  if(!dust||slot!==s.rim)init();
  const p=dust[i%dust.length];return [p[0]*.224,(.747-p[1])*.224,p[2]*.224,p[3]]
 }
 return sample
})();

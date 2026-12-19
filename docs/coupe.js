"use strict";
// One lofted, indexed car mesh. Coordinates in metres, x aft, y up, z right.
// The same projection drives the paint, lights, reflections, and reveal.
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
// Orthogonal orbit basis with a long lens. Keep the contact patches on the same horizontal plane.
function carProjection(a){
 const s=Math.sin(a),c=Math.cos(a),f=1+.33*s**6;
 return {s,c,f,point(x,y,z){
  const depth=s*x+c*z,p=f/(1-depth/13);
  return [.5+(c*x-s*z)*p/5.64,.91-((y-.074*depth)*p+.02)/2.256,depth]
 }}
}
function carRaster(geom){
 const {v,i}=geom,coords=new Float32Array(v.length/8*6);
 let zbuf,pixels;
 return function(W,H,cam,base){
  const count=W*H;
  if(!zbuf||zbuf.length!==count){zbuf=new Float32Array(count);pixels=new Uint8ClampedArray(count*4)}
  zbuf.fill(-10);pixels.fill(0);
  const {s,c,f}=cam;
  for(let j=0,k=0;j<v.length;j+=8,k+=6){
   let x=v[j],y=v[j+1],z=v[j+2],X=c*x-s*z,Z=s*x+c*z,p=f/(1-Z/13);
   coords[k]=(.5+X*p/5.64)*W;coords[k+1]=(.91-((y-.074*Z)*p+.02)/2.256)*H;coords[k+2]=Z+.074*y;
   let nx=c*v[j+3]-s*v[j+5],ny=v[j+4],nz=s*v[j+3]+c*v[j+5],mat=v[j+6],ao=v[j+7],
    dp=(nz*(13-Z)-nx*X+ny*(.97-y))*.077/(1-Z/13),r=2*ny*dp-(.97-y)*.077,
    q=2*nx*dp+X*.077,b=Math.abs(dp),d=Math.max(0,1-b),tr=d*d*d;
   const line=(a,h)=>1/(1+((r-a)/h)**2);
   let hi=.24*line(.36+.067*q,.145)+.67*line(.61-.126*q,.071)+.44*line(.93+.08*q,.094)+.23*line(-.34+.14*q,.056)+.41*tr;
   let light=.375+.16*r+.126*ny*ny+.19*y+.05*q;
   let l=0,A=0,B=0,C=0;
   if(!mat){
    const red=base[3]===1,pearl=base[3]===2;
    let shine=(red?.015+.22*hi+.235*hi*hi:pearl?.068+.33*hi:.051+.53*hi);
    let shade=red?light*1.28:pearl?(.235+.65*light):light;
    l=shine*ao;A=base[0]*shade*ao;B=base[1]*shade*ao;C=base[2]*shade*ao;
    if(red){B-=ao*7;C-=ao*5}
    if(pearl){A+=ao*(9*ny*ny-9);C+=ao*7*(1-ny*ny)}
   }
   else if(mat===15){
    const level=(base[3]===1?.755:base[3]===2?.64:.596)*ao;
    A=base[0]*level;B=base[1]*level;C=base[2]*level;
    l=base[3]===1?.024:.073;
   }
   else if(mat===1){l=.026+.133*hi+.021*r+.138*tr+.022*y;C=7;B=3}
   else if(mat===2)l=.014+.048*hi;
   else if(mat===3)l=.029+.042*hi+.014*r+.022*y;
   else if(mat===4)l=.51+.57*hi+.16*r;
   else if(mat===5)l=.26+.45*hi+.13*r;
   else if(mat===6){A=186;B=231;C=255}
   else if(mat===7){A=255;B=30;C=46}
   else if(mat===8){A=123;B=4;C=13}
   else if(mat===9)l=.074+.07*hi;
   else if(mat===10){A=124;B=189;C=250}
   else if(mat===11)l=.107+.084*hi;
   else if(mat===13)l=.047+.073*hi+.017*r;
   else l=.74;
   const filmic=x=>x<=209?x:209+46*(x-209)/(x-163);
   coords[k+3]=filmic(A+l*218);coords[k+4]=filmic(B+l*236);coords[k+5]=filmic(C+l*255)
  }
  for(let n=0;n<i.length;n+=3){
   const a=i[n]*6,b=i[n+1]*6,d=i[n+2]*6,ax=coords[a],ay=coords[a+1],bx=coords[b],by=coords[b+1],cx=coords[d],cy=coords[d+1],
    x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.max(ax,bx,cx)|0),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.max(ay,by,cy)|0);
   if(x1<x0||y1<y0)continue;
   const den=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(den)<.00001)continue;
   const ux=(cy-ay)/den,uy=(ax-cx)/den,vx=(ay-by)/den,vy=(bx-ax)/den;
   for(let y=y0;y<=y1;y++){
    let u=(x0-ax)*ux+(y-ay)*uy,v=(x0-ax)*vx+(y-ay)*vy;
    for(let x=x0,k=y*W+x;x<=x1;x++,k++,u+=ux,v+=vx){
     const w=1-u-v;if(u<-.0001||v<-.0001||w<-.0001)continue;
     const z=w*coords[a+2]+u*coords[b+2]+v*coords[d+2];if(z<=zbuf[k])continue;zbuf[k]=z;
     for(let m=0;m<3;m++)pixels[4*k+m]=w*coords[a+3+m]+u*coords[b+3+m]+v*coords[d+3+m];
     pixels[4*k+3]=255;
    }
   }
  }
  return pixels
 }
}
// Runtime. Vertex lighting and depth testing for WebGL, with the same model on a Canvas-only display.
function modelGPU(){
 const canvas=surface(8,8),gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,failIfMajorPerformanceCaveat:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(k,src){
  const a=gl.createShader(k);gl.shaderSource(a,src);gl.compileShader(a);
  if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));
  gl.attachShader(program,a);gl.deleteShader(a)
 }
 shader(gl.VERTEX_SHADER,`
 precision highp float;
 attribute vec3 position,normal;
 attribute vec2 tag;
 uniform vec3 axis;
 uniform vec4 paint;
 varying vec3 lightRGB;
 float band(float r,float a,float h){float d=(r-a)/h;return 1./(1.+d*d);}
 void main(){
  float s=axis.x,c=axis.y,f=axis.z;
  float X=c*position.x-s*position.z,Z=s*position.x+c*position.z,y=position.y;
  float p=f/(1.-Z/13.);
  gl_Position=vec4(X*p/2.82,-.82+((y-.074*Z)*p+.02)/1.128,-(Z+.074*y)*.28,1.);
  float nx=c*normal.x-s*normal.z,ny=normal.y,nz=s*normal.x+c*normal.z;
  float m=tag.x,ao=tag.y,dp=(nz*(13.-Z)-nx*X+ny*(.97-y))*.077/(1.-Z/13.);
  float r=2.*ny*dp-(.97-y)*.077,q=2.*nx*dp+X*.077,d=max(0.,1.-abs(dp)),tr=d*d*d;
  float hi=.24*band(r,.36+.067*q,.145)+.67*band(r,.61-.126*q,.071)+.44*band(r,.93+.08*q,.094)+.23*band(r,-.34+.14*q,.056)+.41*tr;
  float light=.375+.16*r+.126*ny*ny+.19*y+.05*q,l=0.;
  vec3 base=vec3(0.);
  if(m==0.){
   l=(.051+.53*hi)*ao;
   base=paint.rgb*light*ao;
   if(paint.w==1.){
    l=(.015+.22*hi+.235*hi*hi)*ao;
    base=(paint.rgb*light*1.28-vec3(0.,7.,5.))*ao;
   }else if(paint.w==2.){
    l=(.068+.33*hi)*ao;
    base=(paint.rgb*(.235+.65*light)+vec3(-9.,0.,7.)*(1.-ny*ny))*ao;
   }
  }else if(m==15.){
   base=paint.rgb*(paint.w==1.?.755:paint.w==2.?.64:.596)*ao;
   l=paint.w==1.?.024:.073;
  }else if(m==1.){l=.026+.133*hi+.021*r+.138*tr+.022*y;base=vec3(0.,3.,7.);}
  else if(m==2.)l=.014+.048*hi;
  else if(m==3.)l=.029+.042*hi+.014*r+.022*y;
  else if(m==4.)l=.51+.57*hi+.16*r;
  else if(m==5.)l=.26+.45*hi+.13*r;
  else if(m==6.)base=vec3(186.,231.,255.);
  else if(m==7.)base=vec3(255.,30.,46.);
  else if(m==8.)base=vec3(123.,4.,13.);
  else if(m==9.)l=.074+.07*hi;
  else if(m==10.)base=vec3(124.,189.,250.);
  else if(m==11.)l=.107+.084*hi;
  else if(m==13.)l=.047+.073*hi+.017*r;
  else l=.74;
  vec3 lin=base+vec3(218.,236.,255.)*l,h=max(vec3(0.),lin-209.);
  lightRGB=(min(vec3(209.),lin)+46.*h/(46.+h))/255.;
 }`);
 shader(gl.FRAGMENT_SHADER,`precision mediump float; varying vec3 lightRGB;void main(){gl_FragColor=vec4(lightRGB,1.);}`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const axis=gl.getUniformLocation(program,'axis'),paint=gl.getUniformLocation(program,'paint');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 for(let [name,n,off] of [['position',3,0],['normal',3,12],['tag',2,24]]){
  const a=gl.getAttribLocation(program,name);gl.vertexAttribPointer(a,n,gl.FLOAT,false,32,off);gl.enableVertexAttribArray(a)
 }
 let mesh;
 return (geom,W,H,cam,tint)=>{
  if(gl.isContextLost())return null;
  if(mesh!==geom){mesh=geom;gl.bufferData(gl.ARRAY_BUFFER,mesh.v,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.i,gl.STATIC_DRAW)}
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3f(axis,cam.s,cam.c,cam.f);gl.uniform4fv(paint,tint);
  gl.drawElements(gl.TRIANGLES,mesh.i.length,gl.UNSIGNED_SHORT,0);return canvas
 }
}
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
const coupe=(()=>{
 let local=0,angle=-.66,step=null,rear=!!s.rear,cam=carProjection(angle),mesh,slot=-1,mask=[],shader,software;
 let lastAngle=-99,lastPaint,lastHigh=false,changed=-10,version=0,renderedAt=-20,cover=[],seeds=[],dust=[],lastSize=0;
 const plate=surface(1,1),ctx=plate.getContext('2d'),work=surface(1,1),p=work.getContext('2d');
 const tiny=surface(170,68),scan=tiny.getContext('2d',{willReadFrequently:true});
 function init(){
  if(shader===undefined){try{shader=modelGPU()}catch{shader=null}}
  if(slot===s.rim)return;
  slot=s.rim;mesh=buildFastback(slot,!shader);software=null;lastAngle=-99;
  const {v,i}=mesh,rand=seed(92707);dust=[];seeds=[];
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
 function reset(){step=null;local=0;rear=!!s.rear;screenLens.reset()}
 function tick(dt){
  screenLens.tick(dt);
  if(rear!==!!s.rear){
   rear=!!s.rear;
   const desired=-.66+(rear?Math.PI:0),delta=desired-angle;
   local=angle+.66-(rear?Math.PI:0)-yaw;
   step={start:wall,from:local,delta:Math.atan2(sin(delta),cos(delta)),duration:1.62}
  }
  if(step){
   const u=clamp((wall-step.start)/step.duration);local=step.from+step.delta*smooth(u);
   if(u===1)step=null
  }
  angle=-.66+(rear?Math.PI:0)+local+yaw;
  cam=carProjection(angle)
 }
 function drag(dx){step=null;local+=dx*TAU/max(260,(drivingBox||car).w*1.38*lens.z*screenLens.scale)}
 function tour(){step={start:wall,from:local,delta:TAU,duration:10.5}}
 function tint(){
  let k=s.paint?.toLowerCase();
  return !k?[180,181,184,0]:k==='#d12647'||k==='#c51c23'?[219,16,18,1]:k==='#eaf4fc'||k==='#f6f4ee'?[249,246,237,2]:[...k.slice(1).match(/../g).map(n=>parseInt(n,16)),0]
 }
 function raster(b){
  init();
  const diff=abs(lastAngle-angle)>.0002;
  if(diff&&lastAngle!==-99)changed=wall;
  let hi=wall-changed>.165,drawW=hi?min(shader?1580:1190,max(600,Math.ceil(b.w*D*screenLens.scale*lens.z*1.74/120)*120)):shader?(dome.small?525:875):410;
  if(!diff&&lastPaint===s.paint&&lastSize===drawW&&lastHigh===hi)return;
  if(!shader&&lastAngle!==-99&&!hi&&wall-renderedAt<.033)return;
  lastAngle=angle;lastPaint=s.paint;lastHigh=hi;lastSize=drawW;renderedAt=wall;version++;
  let dw=drawW,dh=Math.round(.4*dw);
  if(plate.width!==dw){plate.width=work.width=dw;plate.height=work.height=dh}
  ctx.clearRect(0,0,dw,dh);
  let rgb=tint(),image;
  if(shader)try{image=shader(mesh,dw,dh,cam,rgb)}catch{shader=null}
  if(image)ctx.drawImage(image,0,0);
  else{
   shader=null;if(!software)software=carRaster(mesh);
   ctx.putImageData(new ImageData(software(dw,dh,cam,rgb),dw,dh),0,0)
  }
 }
 // Only sample the tiny outline when a reveal or fireworks actually need it.
 let measured=-1;
 function outline(){
  if(measured===version)return;
  measured=version;cover=[];seeds=[];
  scan.clearRect(0,0,170,68);scan.drawImage(plate,0,0,170,68);
  const pixels=scan.getImageData(0,0,170,68).data,bottom=[];
  for(let x=0;x<170;x++){
   let a=68,b=0;
   for(let y=0;y<68;y++){
    let index=(y*170+x)*4;if(pixels[index+3]<99)continue;
    a=min(y,a);b=y;
    if((y+x)%3===0)seeds.push([x/170,y/68,pixels[index+1]/255])
   }
   if(a<=b){cover.push([x/170,a/68]);bottom.push([x/170,(b+1)/68])}
  }
  cover.push(...bottom.reverse());
  const a=cover;
  cover=a.map(([x,y],i)=>{let b=a[(i+1)%a.length],c=a[(i+a.length-1)%a.length];return [(2*x+b[0]+c[0])*.25,(2*y+b[1]+c[1])*.25]})
 }
 function lamp(b,d=cam.c>=0?1:-1){
  let p=cam.s>.04?[2.472,.727,d*.656]:[-2.317,.659,d*.701];
  let [u,v]=cam.point(...p);return [b.x+b.w*u,b.y+b.h*v]
 }
 function draw(g,b,progress){
  if(progress<=.001||b.w<2)return;
  raster(b);
  let {x,y,w,h}=b,edge=y+h*.97,f=progress,front=cam.c>0,lead=1.39*f-.17;
  let img=plate,blend=ramp(f,0,.21);
  if(f<.999){
   outline();
   const dw=plate.width,dh=plate.height;
   p.clearRect(0,0,dw,dh);p.drawImage(plate,0,0);
   p.save();p.globalCompositeOperation='destination-in';
   const l=front?lead:1-lead,unit=(front?1:-1)*.21;
   let fade=p.createLinearGradient((l-unit)*dw,0,(l+unit)*dw,0);
   fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
   p.fillStyle=fade;p.fillRect(0,0,dw,dh);p.restore();img=work
  }
  g.save();g.globalCompositeOperation='source-over';g.globalAlpha=blend;
  glow(g,x+.5*w,edge,w*(.54-.16*cam.s**4),'#020619',.93,h*.197);
  g.save();g.translate(x,edge+(edge-y)*.78);g.scale(1,-.78);g.globalAlpha=.24*f;g.drawImage(img,0,0,w,h);g.restore();
  g.drawImage(img,x,y,w,h);
  g.globalCompositeOperation='lighter';
  const energy=.54+.23*cos(t*2.1)+.18*pulse+.20*max(0,1-(t-flash));
  if(f<.999){
   const wide=1-ramp(f,.77,1);
   for(let i=0;i<seeds.length;i+=level>=3?2:1){
    const [u,v,brightness]=seeds[i],r=verts[i],rank=front?u:1-u;
    const a=clamp((lead+.61-rank-r.w*.27)/.65),z=1-smooth(a);
    if(!a||rank<lead-.24)continue;
    let X=x+w*(u-z*(.32+r.q*.87)*(front?1:-1)),Y=y+h*(v-z*(.27+r.v*1.03)+z*.29*sin(t*2+r.a));
    const alpha=wide*(.34+.61*brightness)*a*clamp((rank-lead+.24)*4);
    if(i%8===0)star(g,X,Y,4+r.w*7,i%5?pal[1]:'#fff3cc',alpha);
    else{g.globalAlpha=alpha;g.fillStyle=i%4?'#a3e5ff':'#ffdf9f';g.fillRect(X,Y,.92+r.w,.92+r.w)}
   }
   g.globalAlpha=1;g.lineWidth=1.25;g.beginPath();
   for(let [u,v] of cover)g.lineTo(x+w*u,y+h*v);
   g.closePath();g.strokeStyle=color('#bfe9ff',wide*.63*blend);g.stroke();
   glow(g,x+w*(front?lead:1-lead),y+h*.57,w*.076,'#87d9ff',wide*.51,h*.53)
  }
  g.globalAlpha=1;
  for(let d of [1,-1]){
   const [X,Y]=lamp(b,d),eta=ramp(lead-(front?(X-x)/w:1-(X-x)/w),-.14,.09);
   if(cam.s<.04){
    const k=eta*clamp(-cam.s*2.35+d*cam.c*.61);
    glow(g,X,Y,.103*w,'#66baff',k*energy,h*.112);glow(g,X,Y,.149*w,'#caf1ff',k*energy,.9+energy);
    star(g,X,Y,.054*w,'#ccfaff',k);flare(g,X,Y,.039*w,'#ffffff',k*energy,.07);
    glow(g,X,edge+h*.04,w*.127,'#7abaff',k*.3,h*.063)
   }else{
    const k=eta*ramp(cam.s,.02,.48);
    glow(g,X,Y,.117*w,'#ff223e',k*energy*.87,h*.065);
    glow(g,X,edge,w*.171,'#ff233d',k*energy*.5,h*.077)
   }
  }
  if(cam.s>.04){
   for(let n=0;n<9;n++){
    let a=cam.point(...mesh.tail(-.8+n*.2,.713,.037)),heat=ramp(cam.s,.03,.43)*energy*f;
    glow(g,x+a[0]*w,y+a[1]*h,.051*w,'#ff2835',.37*heat,h*.049)
   }
  }
  const pass=(t*.183)%1;
  if(pass<.78&&f>.7){
   const q=pass/.78,a=cam.point(...mesh.top(-2.1+4.1*q,.873*(cam.c>0?1:-1))),xx=x+w*a[0],yy=y+h*a[1];
   glow(g,xx,yy,w*.077,'#cfeaff',.37*sin(Math.PI*q),h*.029);flare(g,xx,yy,w*.02,'#f3ffff',.78*sin(Math.PI*q),.08)
  }
  g.restore()
 }
 function reflect(g,b,image){
  if(fx===4||!s.visibleCar||!mesh||!b||!hold.open&&film.body<.68)return;
  const side=cam.c>=0?1:-1;
  function shine(pts,a){
   const poly=pts.map(p=>cam.point(...p));let lo=1,hi=0,top=1,bot=0;
   g.save();g.beginPath();
   for(let [x,y]of poly){lo=min(lo,x);hi=max(hi,x);top=min(top,y);bot=max(bot,y);g.lineTo(b.x+x*b.w,b.y+y*b.h)}
   g.closePath();g.clip();g.globalAlpha=a;
   g.translate(b.x+lo*b.w,b.y+bot*b.h);g.transform(1,-.054*cam.c,.14*cam.s,-1,0,0);
   g.drawImage(image,0,0,(hi-lo)*b.w,(bot-top)*b.h*1.37);g.restore()
  }
  if(abs(cam.c)>.15)shine([[-.94,.24],[-1,.8],[.08,.852],[1.24,.89],[1,.63],[.95,.24]].map(([x,h])=>mesh.side(x,h,side)),.65*abs(cam.c));
  if(cam.s<.08)shine([[-2.45,-.46],[-1.16,-.78],[-1.16,.78],[-2.45,.46]].map(q=>mesh.top(...q)),.65);
  if(cam.s>.07)shine([[-.74,.68],[-.81,.49],[.81,.49],[.74,.68]].map(q=>mesh.tail(...q)),.52);
  if(abs(cam.s)>.28){
   let rear=cam.s>0;
   shine([[rear?1.13:-.23,1.35,.56],[rear?1.99:-1.12,.97,.75],[rear?1.99:-1.12,.97,-.75],[rear?1.13:-.23,1.35,-.56]],.37)
  }
 }
 // The digital reveal follows the roof, fender and lamp coordinates of the same loft.
 function wire(g,x0,y0,length,turn,progress){
  if(progress<.1)return;
  const c=cos(turn),s=sin(turn),d=c>=0?1:-1,up=.118+pitch;
  const ex=.12*(1+cos(1.36*(t-fxStart)))*ramp(t-fxStart,1.6,3.6);
  function project(x,h,z){
   let a=x*c+z*s,b=z*c-x*s,k=length*(1+b*.028);
   return [x0+a*k,y0+((.747-h)*(1+ex)+up*b-.35*ex)*k]
  }
  g.save();g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';g.globalAlpha=progress;
  function line(coords,color,width,alpha,close){
   g.beginPath();for(let p of coords)g.lineTo(...project(...p));
   if(close)g.closePath();g.lineWidth=width;g.strokeStyle=color;g.globalAlpha=alpha*progress;g.stroke()
  }
  const soft='#66dfff',pearl='#d2faff';
  for(let sign of [d,-d]){
   let front=sign===d,fade=front?1:.18;
   const roof=[[-1.23,.855,.77],[-.88,.994,.72],[-.44,1.263,.674],[-.19,1.364,.637],[.094,1.416,.603],[.48,1.446,.6],[.712,1.435,.606],[1.012,1.391,.62],[1.287,1.32,.648],[1.64,1.187,.69],[2.13,.982,.794]].map(([x,y,z])=>[x,y,z*sign]);
   const side=Array.from({length:53},(_,j)=>mesh.top(j/52*5-2.5,sign*.91));
   line(roof,pearl,1.6,fade*.83);line(side,soft,1.35,fade*.85);
   line([side[0],[-2.53,.387,.67*sign],[-2.36,.19,.72*sign],[-1.878,.186,.86*sign]],pearl,1.4,.56*fade);
   line([side[52],[2.325,.71,.893*sign],[2.347,.409,.891*sign],[2.23,.18,.791*sign],[1.88,.185,.842*sign]],soft,1.4,fade*.74);
   line([[-1.163,.19,sign*.913],[1.157,.19,sign*.913]],soft,1.1,fade*.75);
   if(front){
    line([[-.985,.91,.845*sign],[-.26,1.327,.69*sign],[.18,1.35,.684*sign],[.679,1.354,.69*sign],[.95,1.307,.711*sign],[1.65,.997,.85*sign],[-.985,.91,.845*sign]],pearl,1,.57);
    for(let a of [-.927,.172,1.095])line([[a,.901,sign*.94],[a-.043,.743,sign*.95],[a-.083,.234,sign*.9]],soft,.8,.45);
    for(let k=0;k<6;k++)line([[-1.05,.33+.079*k,sign*.943],[1.055,.34+.079*k,sign*.943]],soft,.6,.19)
   }
   for(let x of [-1.5,1.5]){
    for(let rad of [.37,.25,.059]){
     const ring=Array.from({length:49},(_,j)=>[x+cos(j/48*TAU)*rad,.364+sin(j/48*TAU)*rad,sign*.948]);
     line(ring,rad===.25?pearl:soft,rad>.3?1.7:1.25,.89*fade,true)
    }
    if(front)for(let j=0;j<5;j++){
     const phase=TAU*j/5;
     line([[.059,0],[.237,.25],[.223,.63],[.059,.31]].map(([u,h])=>[x+u*cos(phase+h),.364+u*sin(phase+h),sign*.957]),pearl,1.1,.77)
    }
   }
   if(s>-.12){
    const lamp=[[-2.478,.566,.44],[-2.432,.617,.65],[-2.24,.719,.824],[-2.32,.608,.81],[-2.478,.566,.44]];
    line(lamp.map(([x,y,z])=>[x,y,z*sign]),'#e8fdff',2.1,clamp(s*1.81+.3));
    const p=project(-2.35,.64,.68*sign);glow(g,...p,length*.26,'#57c9ff',progress*.56,length*.073)
   }
   if(s<.05)line([[0,.71],[.56,.716],[.805,.737],[.87,.774],[.718,.81],[.475,.82]].map(([z,h])=>mesh.tail(sign*z,h,.021)),'#ff4156',2.6,clamp(-s*2.65+.15));
  }
  for(let j=0;j<12;j++){
   const x=-2.46+j*.107;
   line(Array.from({length:18},(_,i)=>mesh.top(x,-.92+i/17*1.84)),soft,j===0?1.36:.61,j===0?.8:.28)
  }
  g.restore()
 }
 function particle(i){
  if(!mesh||slot!==s.rim)init();
  const p=dust[i%dust.length];return [p[0]*.224,(.747-p[1])*.224,p[2]*.224,p[3]]
 }
 return {init,draw,reset,tick,drag,tour,lamp,reflect,particle,wire,get outline(){outline();return cover}}
})();
idleFrame(coupe.init);

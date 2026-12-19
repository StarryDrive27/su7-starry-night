"use strict";
// The lake, the body panels and the sky are illuminated by one shared light field.
const nova=(()=>{
 const colors=['#ffc367','#ff4869','#84e3ff','#ad8cff','#fff0c0','#52f2c6'];
 const cues=[
 // time, horizon position, height, radius, shape, colour
 [0,.50,.33,.32,0,4],[.28,.15,.28,.274,1,0],[.43,.84,.265,.305,1,0],
 [.93,.31,.155,.128,2,2],[1.17,.69,.16,.157,2,2],[1.62,.055,.397,.185,0,1],[1.78,.941,.398,.17,0,1],
 [2.44,.169,.247,.217,4,1],[2.75,.836,.265,.224,6,3],[3.15,.412,.092,.125,0,0],[3.31,.605,.091,.118,2,0],
 [3.97,.081,.245,.24,3,2],[4.12,.918,.264,.251,3,2],[4.68,.273,.318,.192,0,3],[4.83,.737,.29,.175,0,1],
 [5.44,.5,.145,.197,5,0],[5.74,.181,.324,.256,2,5],[6.07,.838,.213,.246,5,4],
 [6.76,.65,.103,.133,1,0],[6.89,.351,.107,.15,1,0],[7.15,.088,.336,.191,0,3],[7.46,.939,.363,.192,0,1],
 [7.91,.215,.235,.223,6,1],[8.29,.785,.231,.228,4,1],[8.85,.478,.095,.127,0,4],
 [9.56,.048,.372,.159,2,0],[9.74,.955,.406,.18,2,0],[10.00,.231,.266,.272,1,0],[10.19,.762,.292,.288,1,0],
 [10.44,.401,.09,.199,0,4],[10.51,.607,.13,.211,0,4],[10.91,.098,.251,.27,1,0],[11.1,.912,.231,.27,1,0],
 [11.42,.51,.187,.34,1,0]
 ];
 const glPlane=surface(1,1),light=surface(1,1),q=light.getContext('2d',{alpha:false});
 const patterns=[];
 let gpu=null,serial=0,lastTime=-10,lastVoice=-9,lastSequence='';
 const lacquer=surface(324,216),coat=lacquer.getContext('2d',{alpha:false});
 const falloff=coat.createLinearGradient(0,0,324,0);
 for(const [x,col] of [[0,'#000'],[.095,'#0000'],[.905,'#0000'],[1,'#000']])falloff.addColorStop(x,col);
 function bloom(type){
  let a=[],sample=seed(70519+type),num=type===1?204:type===7?102:175;
  for(let i=0;i<num;i++){
   let f=i/num*TAU,b=sample(),z=sample(),d=type===0?Math.sqrt(1-(2*z-1)**2):.986+.038*b;
   let ux=cos(f),uy=sin(f),band=0,grav=.093+b*.036,life=1.34+z*.87,trail=.32+b*.34;
   if(type===0){if(i%4===2){d*=.51;band=1}f=i*2.3999;ux=cos(f);uy=sin(f)}
   if(type===1){d*=.42+.61*Math.sqrt(z);grav=.153+.069*b;life=2+1.18*z;trail=1.+z*.67;band=i%7===0?1:0}
   if(type===2){if(i%3===0){d*=.63;band=1}grav=.039;uy*=.92;trail=.19}
   if(type===3){d*=.68+.31*cos(f*6);if(i%3===0){d=.94;f=Math.round(f*6/TAU)*TAU/6;ux=cos(f);uy=sin(f);d*=b;band=1}grav=.044}
   if(type===4){ux=sin(f)**3;uy=-(13*cos(f)-5*cos(2*f)-2*cos(3*f)-cos(4*f))/16-.125;trail=.18;grav=.023;band=i%4===0?1:0}
   if(type===5){
    let m=i/num*10,j=Math.floor(m),n=m-j;
    function corner(k){let a=k*TAU/10-Math.PI*.5,v=k%2?.424:1;return [cos(a)*v,sin(a)*v]}
    let p=corner(j),h=corner(j+1);ux=lerp(p[0],h[0],n);uy=lerp(p[1],h[1],n);grav=.035;trail=.22
   }
   if(type===6){d*=i%2?.94:.71;uy*=i%2?.48:1;band=i%2;let v=ux*.88-uy*.47;uy=uy*.88+ux*.47;ux=v;grav=.045;trail=.33}
   if(type===7){f=-Math.PI*.5+(i%9-4)*.24+(z-.5)*.061;ux=cos(f);uy=sin(f);d=.73+.29*b;grav=.37;life=.87+z*.67;trail=.85;band=i%5===0?1:0}
   a.push([d*ux,d*uy,grav,life,trail,b,band,sample()])
  }
  return a
 }
 for(let i=0;i<8;i++)patterns.push(bloom(i));
 function init(){
  const gl=glPlane.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true});
  if(!gl)return;
  const program=gl.createProgram();
  const add=(stage,src)=>{
   let shader=gl.createShader(stage);gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader)
  };
  add(gl.VERTEX_SHADER,`
   precision highp float;
   attribute vec4 ray;
   attribute vec4 grain;
   attribute vec2 lag;
   uniform vec4 shape,scale;
   uniform vec3 hue,secondary;
   uniform mediump float streak;
   varying mediump vec3 rgb;
   void main(){
    float age=shape.w,tail=lag.x;
    float past=max(0.,age-grain.x*tail*min(1.,age*.7+.32));
    float radius=(1.-exp(-2.48*past));
    vec2 offset=ray.xy*radius+vec2(.023*past*past,ray.z*past*past);
    offset+=(lag.y-.5)*vec2(tail*.027,tail*.025);
    vec2 pos=shape.xy+offset*shape.z*scale.xy;
    gl_Position=vec4(pos.x*2.-1.,1.-2.*pos.y,0.,1.);
    float mid=1.-smoothstep(ray.w*.51,ray.w,age);
    float wink=.69+.31*cos(grain.w*48.+age*(12.+20.*grain.y)-tail*22.);
    float amp=tail==0.?2.15:pow(1.-tail,1.19)*.96;
    float size=tail==0.?3.7+grain.y*4.9:1.55+lag.y*2.65;
    gl_PointSize=max(1.45,size*scale.z);
    vec3 pigment=mix(hue,secondary,grain.z);
    pigment=mix(pigment,vec3(1.,.89,.58),.28*tail+.12*grain.y);
    rgb=pigment*amp*wink*mid*(.71+.56*grain.y)*smoothstep(.0,.19,age)*scale.w;
    if(streak>.5)rgb=pigment*(.155+.39*grain.y)*mid*smoothstep(.0,.14,age)*(1.-.78*tail)*scale.w;
   }`);
  add(gl.FRAGMENT_SHADER,`
   precision mediump float;
   uniform mediump float streak;
   varying mediump vec3 rgb;
   void main(){
    vec2 d=gl_PointCoord-.5;
    float r=dot(d,d);
    gl_FragColor=vec4(rgb*(streak>.5?1.:(1.58*exp(-42.*r)+.24*exp(-11.*r))),1.);
   }`);
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  const [shape,scale,hue,secondary]=['shape','scale','hue','secondary'].map(s=>gl.getUniformLocation(program,s));
  const shade=colors.map(v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255));
  let flat=[],slots=[],r=seed(117);
  for(let rays of patterns){
   let n=flat.length/10;
   for(let i=0;i<23;i++)for(let v of rays)flat.push(...v,((i*9)%23)/23,r());
   slots.push([n,rays.length])
  }
  const streak=gl.getUniformLocation(program,'streak');
  const segments=patterns.map((rays,k)=>{
    const start=flat.length/10;
    for(let i=0;i<rays.length;i+=(k===0||k===1||k===7?2:4)){
     const v=rays[i];
     for(let j=0;j<5;j++)flat.push(...v,j*.17,.5,...v,(j+1)*.17,.5)
    }
    return [start,flat.length/10-start]
  });
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(flat),gl.STATIC_DRAW);
  for(let [name,size,pos] of [['ray',4,0],['grain',4,16],['lag',2,32]]){
   let loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,40,pos)
  }
  return function(frame,density){
   const crowded=frame.length>10;
   if(gl.isContextLost())return false;
   if(glPlane.width!==light.width||glPlane.height!==light.height){glPlane.width=light.width;glPlane.height=light.height;gl.viewport(0,0,light.width,light.height)}
   gl.clear(gl.COLOR_BUFFER_BIT);
   gl.enable(gl.SCISSOR_TEST);gl.scissor(0,Math.floor(light.height*.24),light.width,Math.ceil(light.height*.76));
   for(let [x,y,r,f,k,h,phase] of frame){
    if(f<0)continue;
    if(f>1.56&&k!==1&&density<12)continue;
    const taps=k===7?min(density,5):crowded?min(density,10):density;
    gl.uniform4f(shape,x/W,y/H,r,f);gl.uniform4f(scale,1/W,1/H,clamp(light.height/708,.74,1.58),phase*(taps<11?1.12:1));
    gl.uniform3fv(hue,shade[h]);gl.uniform3fv(secondary,shade[h===1?0:4]);
    gl.uniform1f(streak,1);gl.drawArrays(gl.LINES,segments[k][0],segments[k][1]);
    gl.uniform1f(streak,0);gl.drawArrays(gl.POINTS,slots[k][0],slots[k][1]*taps)
   }
   gl.disable(gl.SCISSOR_TEST);return true
  }
 }
 idleFrame(()=>{try{gpu=init()}catch{gpu=null}});
 function comet(g,x,y,r,a,k,h,opacity){
  const rays=patterns[k],p=new Path2D(),e=new Path2D(),spark=new Path2D();
  const reach=1-Math.exp(-2.48*a);
  for(let i=0;i<rays.length;i+=level>=3?2:1){
   const [u,v,gravity,life,tail,b,band]=rays[i];if(a>life)continue;
   const age=max(0,a-tail*(.37+.23*a)),d=1-Math.exp(-2.48*age);
   const xx=x+r*(u*reach+.023*a*a),yy=y+r*(v*reach+gravity*a*a);
   let path=band?e:p;
   path.moveTo(x+r*(u*d+.023*age*age),y+r*(v*d+gravity*age*age));
   path.quadraticCurveTo(xx-r*u*(reach-d)*.13,yy-r*gravity*a*(a-age),xx,yy);
   spark.moveTo(xx,yy);spark.lineTo(xx+.98,yy+.31)
  }
  const alpha=(1-ramp(a,.47,2.51))*opacity;
  g.lineWidth=1.15;g.strokeStyle=color(colors[h],alpha*.8);g.stroke(p);
  g.strokeStyle=color('#fffac7',alpha*.82);g.stroke(e);g.lineWidth=1.92;g.stroke(spark)
 }
 function lightField(frame,water){
  const compact=level>=4||dome.small;
  const budget=compact?846:level===3?992:level===0?1780:1300;
  const d=min(1.25,budget/max(W,H));
  let w=Math.round(W*d),h=Math.round(H*d);
  if(light.width!==w||light.height!==h){light.width=w;light.height=h}
  q.setTransform(d,0,0,d,0,0);q.globalCompositeOperation='source-over';q.fillStyle='#000';q.fillRect(0,0,W+1,H+1);
  if(gpu){if(gpu(frame,compact?8:level===3?12:level===2?17:23))q.drawImage(glPlane,0,0,W,H);else gpu=null}
  q.globalCompositeOperation='lighter';
  for(let [x,y,r,f,k,b,opacity] of frame){
   let shade=colors[b];
   if(f<0){
    const y0=lerp(y,water,(-f/.72)**2);
    trail(q,x+15*f,y0-H*.17*f,x,y0,shade,2.1);star(q,x,y0,13,shade,1);
    for(let j=1;j<12;j++)star(q,x-j*.18,y0-j*f*8,3.6,shade,.62*(1-j/12));
    continue
   }
   const flash=Math.exp(-f*7.5),energy=(1-ramp(f,.39,k===1?3.18:2.13))*opacity;
   if(!gpu)comet(q,x,y,r,f,k,b,opacity);
   glow(q,x,y,r*1.18,shade,(.46*flash+.165)*energy);
   if(k!==7){
    glow(q,x,water,r*.71,shade,.44*energy,H*.026);
    if(f<.7)glow(q,x,y,r*.51,shade,.39*energy,r*.023);
   }
   if(f<.8)needle(q,x,y,r*.46,shade,flash);
   if(k!==7&&energy>.09){
    for(let j=0;j<12;j+=frame.length>12?2:1){
     const [u,v,g,life]=patterns[k][j*13];if(f>life)continue;
     let w=1-Math.exp(-f*2.48),a=x+(u*w+.023*f*f)*r,b=y+(v*w+g*f*f)*r;
     star(q,a,b,6+.017*r,shade,.76*energy);
     if((j%3===0)&&energy>.55)flare(q,a,b,.021*r,'#fff7d0',.78*energy,.22)
    }
   }
  }
 }
 const bodyPaths=[
  ['M64 218 Q125 164 282 168 L510 172 L367 208 Q242 218 222 254 L63 243Z','M521 178 L865 157 L854 196 Q814 220 813 315 L520 335 Q521 242 486 211Z','M275 158 Q454 30 704 71 Q485 61 275 158 M558 157 Q624 61 708 85 Q777 98 828 140 Q814 153 558 157'],
  ['M114 141 Q239 93 411 128 L545 159 Q470 141 382 153 L329 171 L152 168Z M65 204 L484 203 L513 240 L488 255 L93 250Z','M534 148 L865 180 L895 215 L883 307 L676 332 Q670 173 566 206Z','M122 114 Q291 -4 524 24 Q397 48 339 112Z M539 99 Q648 -8 779 129Z']
 ].map(list=>list.map(v=>new Path2D(v)));
 // Preserve thin spark trails when they shrink to less than a display pixel.
 function reflection(frame){
  const a=324/W,b=216/H;
  coat.setTransform(1,0,0,1,0,0);
  coat.globalCompositeOperation='source-over';
  const compact=level>=3||dome.small;
  if(compact){coat.fillStyle='#000';coat.fillRect(0,0,324,216)}
  else coat.drawImage(light,0,0,324,216);
  coat.globalCompositeOperation='lighter';
  for(const [x,y,r,f,k,h,strength] of frame){
   if(f<0)continue;
   if(k===7){
    if(compact)glow(coat,x*a,(y-r*sin(f*2.4)*.6)*b,r*a*.55,colors[h],.48*(1-ramp(f,.4,1.38)),r*b*.78);
    continue
   }
   const energy=strength*(1-ramp(f,.6,k===1?3.06:2.07));
   if(energy<.04)continue;
   const col=colors[h],reach=1-Math.exp(-2.48*f);
   glow(coat,x*a,y*b,r*a*.98,col,energy*((compact?.5:.36)+.43*Math.exp(-5*f)),r*b*.9);
   const p=new Path2D(),rays=patterns[k];
   for(let j=0;j<rays.length;j+=3){
    const [ux,uy,g,life,tail]=rays[j];if(f>=life)continue;
    const lag=max(0,f-min(tail*.61,.35)),d=1-Math.exp(-2.48*lag);
    let X=a*(x+r*(ux*reach+.023*f*f)),Y=b*(y+r*(uy*reach+g*f*f));
    p.moveTo(a*(x+r*(ux*d+.023*lag*lag)),b*(y+r*(uy*d+g*lag*lag)));
    p.lineTo(X+.6,Y+.3)
   }
   coat.lineCap='round';coat.lineWidth=1.52;coat.strokeStyle=color(col,energy*(compact?.97:.6));coat.stroke(p)
  }
  coat.globalCompositeOperation='source-over';coat.fillStyle=falloff;coat.fillRect(0,0,324,216)
 }
 function onBody(g,b,rear,mode){
  if(!b||!s.visibleCar||!mode&&film.body<.7)return;
  const {x,y,w,h}=b;
  g.save();g.translate(x,y);g.scale(w/1000,h/(rear?416:400));
  const paths=bodyPaths[+rear];
  // Windshield, hood and flank have different curvature and reflect different sky angles.
  for(let i=0;i<3;i++){
   g.save();g.clip(paths[i]);g.globalAlpha=(i===2?.32:i===1?.69:.64)*(mode?1:dome.carLight);
   if(i===1){
    if(rear)g.transform(.61,.045,-.055,-.85,688,301);
    else g.transform(.89,-.068,-.085,-1.04,531,321);
   }else if(i===0){
    if(rear)g.transform(1.19,-.018,.21,-.81,69,264);
    else g.transform(.986,-.071,.33,-.58,79,254);
   }else g.transform(1.69,-.06,.42,-.76,218,178);
   g.drawImage(lacquer,0,0);
   g.restore()
  }
  g.restore()
 }
 function composite(g,water,b,side,ending){
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1;
  g.save();
  if(!side&&b&&s.visibleCar&&(ending||film.body>.65)&&fx!==4){
   const {x,y,w,h}=b;
   g.beginPath();g.rect(0,0,W,H);
   const silhouette=rearView?[[.05,.45],[.08,.32],[.22,.23],[.44,.04],[.66,.04],[.84,.28],[.93,.36],[.964,.72],[.93,.87],[.73,.88],[.64,.97],[.55,.97],[.48,.89],[.12,.92],[.05,.81]]:[[.035,.79],[.056,.6],[.137,.45],[.27,.426],[.422,.23],[.54,.166],[.695,.18],[.861,.39],[.94,.476],[.954,.75],[.86,.917],[.799,.843],[.506,.87],[.483,.958],[.383,.971],[.333,.892],[.075,.85]];
   silhouette.forEach(([u,v],j)=>j?g.lineTo(x+u*w,y+v*h):g.moveTo(x+u*w,y+v*h));g.closePath();g.clip('evenodd')
  }
  g.save();g.beginPath();g.rect(0,0,W,water);g.clip();g.drawImage(light,0,0,W,H);g.restore();
  let n=level>=3?12:24;
  const len=H-water;
  for(let i=0;i<n;i++){
   let u=i/n,d=len/n,amp=sin(t*3.91+i*17.8);
   g.globalAlpha=(.53+.105*amp)*(1-.45*u);
   g.drawImage(light,0,max(0,(1-u-1/n)*light.height*water/H),light.width,light.height*water/H/n,amp*W*.012*u,water+d*i,W,d+.5)
  }
  g.restore();
  if(!side){if(fx!==4)onBody(g,b,rearView,ending)}
  else if(b&&s.visibleCar){
   g.save();g.beginPath();let a=profile[0];for(let i=0;i<a.length;i+=3)g.lineTo(b.x+a[i][0]*.001*b.w,b.y+a[i][1]*.001*b.w);
   g.lineTo(b.x,b.y+b.h);g.lineTo(b.x+b.w,b.y+b.h);g.closePath();g.clip();
   g.globalAlpha=.45;g.drawImage(light,b.x,b.y,b.w,b.h*1.22);g.restore()
  }
  g.restore()
 }
 function draw(g,age,water,b,side,ending){
  const frame=[],unit=min(W,H),active=age>-.72&&age<14.87;
  if(active){
   for(let [start,u,v,r,kind,h] of cues){
    let f=age-start;if(f<-.72||f>(kind===1?3.14:2.24))continue;
    if(f>=0&&f<.12&&wall-lastVoice>.47){boom(.078);lastVoice=wall}
    frame.push([u*W,(phone?.102+v*.73:v)*H,r*unit*(kind===1?1.24:kind===0?1.17:1.01),f,kind,h,u>.32&&u<.68?.62:1])
   }
   for(let start of [-.29,3.1,6.72,9.56,10.98]){
    const f=age-start;
    if(f<0||f>2.2)continue;
    for(let i=0;i<9;i++){
     let a=f-.113*abs(4-i);if(a<0||a>1.48)continue;
     frame.push([(i+1)*.1*W,water,unit*(.123+(i%2)*.055),a,7,start===3.1?2:0,.94])
    }
   }
  }
  if(!side){
   shells=shells.filter(p=>wall-p.a<3.94);
   for(let p of shells){
    let f=wall-p.a-.72;if(f<-.72)continue;
    if(f>=0&&!p.did){p.did=true;if(wall-lastVoice>.33){boom(.097);lastVoice=wall}}
    frame.push([p.x,p.y,p.r,f,p.style,p.hue,1])
   }
  }
  if(!frame.length)return;
  const cadence=level>2?.028:.015;
  if(wall-lastTime>=cadence||wall<lastTime||lastSequence!==side){
   lightField(frame,water);if(!side&&b&&s.visibleCar)reflection(frame);lastTime=wall;lastSequence=side
  }
  composite(g,water,b,side,ending)
 }
 function single(x,y,delay=0,size=1){
  if(shells.length>8)return;
  const style=[0,4,2,3,1,6,5][serial++%7],hue=[0,0,5,2,1,4,3][style];
  shells.push({x,y:min(y,H*.525),a:wall+delay,r:min(W,H)*min(.38,.209*size),hue,col:colors[hue],style,did:false})
 }
 return {draw,single}
})();

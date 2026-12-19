"use strict";
const $=id=>document.getElementById(id), TAU=2*Math.PI, sin=Math.sin, cos=Math.cos, max=Math.max,min=Math.min,abs=Math.abs,clamp=(v,a=0,b=1)=>max(a,min(b,v)),lerp=(a,b,u)=>a+(b-a)*u, smooth=t=>(t=clamp(t),t*t*(3-2*t)), rnd=Math.random, pad=v=>String(v).padStart(2,'0');
function seed(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function enc(v){return String(v).replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')}
const paths={
palette:'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.4-3.4c-1.2-1.3-.4-3.6 1.7-3.6H19a3 3 0 0 0 3-3c0-4.5-4.6-8-10-8zM7 11h.1M10 7.5h.1M15 7.5h.1M18 10.5h.1',
tree:'M12 2 6.5 9h2.8l-5 6h3.3L3 20h18l-4.6-5h3.3l-5-6h2.8ZM12 20v2',
burst:'M12 10V3m-3 8L4 6m11 5 5-5M8 14H2m14 0h6m-10 1v7m-3-5-3 4m9-4 3 4M4 2v2M3 3h2m14 0h2m-1-1v2M2 18h1m18 0h1M8.5 6l-.6-1M15.5 6l.6-1',
photo:'M5 3.5h14A2 2 0 0 1 21 5.5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM3 17l5-5 4 3.7 4.6-5 4.4 4.4M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
share:'M9 8V5l3-3 3 3m-3-3v13M7 9H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2',
tune:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',exit:'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
hide:'M3 3l18 18M10 5c5-1 9 2 12 7l-3 4M6 7l-4 5c3 5 8 8 14 6m-7-8a3.6 3.6 0 0 0 5 5',
prev:'M5 5h2v14H5zM18 5v14L8 12z',next:'M19 5h-2v14h2zM6 5v14l10-7z',play:'M7 4.5v15l12-7.5Z',pause:'M6 5h3.5v14H6zm8.5 0H18v14h-3.5z',
list:'M3 6h17M3 11h10M3 16h7m8-5v7a2.3 2.3 0 1 1-2-2.3H18m0-4.7 3 1.2',
left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
spark:'M10 3C11 11 12 12 19 13C12 14 11 15 10 22C9 15 8 14 1 13C8 12 9 11 10 3ZM19 2v7m-3.5-3.5h7M19 17v4m-2-2h4',
note:'M9 17V5l11-2v12M9 9l11-2M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
speaker:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14',plus:'M12 4v16M4 12h16',edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
film:'M3 5h18v14H3zM6 5v14m12-14v14M3 9h3m-3 6h3m12-6h3m-3 6h3M10 10v4l4-2z'};
paths.share='M8 6l4-4 4 4m-4-4v13M7 9H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2';
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['prev','next','play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(b=>{b.innerHTML=icon(b.dataset.i)+b.innerHTML;if(b.ariaLabel)b.title=b.ariaLabel});
let notifyTimer;
function toast(t,ms=2350){$('notice').textContent=t;$('notice').classList.add('on');clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>$('notice').classList.remove('on'),ms)}
const scenes=['苏州 · 金鸡湖','无锡 · 鼋头渚','上海 · 浦江','冰岛 · 极光','月球 · 地平线','巴黎 · 塞纳河','雪岭 · 松林','未来 · 霓虹城','星海 · 蓝泪湾'];
const themes=[
['冰晶','#7ee9ff','#458bff','#ffe3a3','#0f357f'],['流金','#ffe3a2','#ef9844','#fff8de','#703424'],['绯樱','#ffafe3','#a44bfa','#fff0c7','#5c1a6e'],['翡翠','#7bffe1','#0eaf85','#ffdb7f','#06565f'],['星紫','#c094ff','#6950ff','#6eeaff','#361089'],['星金','#ffdc97','#bd794f','#fff3d1','#233d70']];
const tracks=[['Electric Dreams','Scott Buckley','drive',7],['Jingle Bells','Kevin MacLeod','jingle',6],['Christmas Rap','Kevin MacLeod','rap',5],['Starfire','Scott Buckley','star',4],
['Deck the Halls','Midnight Drive · 雪橇铃','deck',6],
['We Wish You a Merry Christmas','Midnight Drive · 八音盒','wish',5],
['Auld Lang Syne','Midnight Drive · 友谊地久天长','lang',1],
['Zero Hour','Midnight Drive · 零点焰火','zero',2]];
const order=[1,4,5,2,0,7,6,3];
const secretTrack=tracks.push(['Seventh Star','Midnight Drive','seven',0])-1;
const bonusOrder=[secretTrack,tracks.push(['Afterglow','Midnight Drive · 余晖','orbit',7])-1,tracks.push(['Comet Run','Midnight Drive · 彗星','comet',6])-1];
const fxNames=['星河散开','冰晶土星','心跳星球','时空隧道','数字解构','时光凝结','极光降临','无人机秀','冰晶雪花'];
const state={mode:0,scene:0,theme:0,yearTheme:5,track:1,rim:0,quality:1,weather:1,rear:false,visibleCar:true,paint:"",moving:true,movie:false,rotate:true,sfx:true,volume:.7,loop:0,edition:6,welcome:'欢迎来到',names:['',''],custom:['',''],wish:['愿你一路星光，岁岁平安','新的一年，驶向更远的星辰'],sign:'',fire:['圣诞快乐','新年快乐'],clock:1};
const s=state; let incoming=false;
try{let v=JSON.parse(localStorage.getItem('md9')||'{}');Object.keys(s).forEach(k=>{if(k in v)s[k]=v[k]});
 if(!v.edition)s.names=[s.sign,s.sign];if(!v.edition||v.edition<6){s.loop=0;s.edition=6}}catch{}
function save(){try{localStorage.setItem('md9',JSON.stringify({...s,track:order.includes(s.track)?s.track:(s.mode?3:1),movie:false}))}catch{}}
function shareUrl(){let p=new URLSearchParams({v:s.mode,c:s.scene,t:s.mode?s.yearTheme:s.theme,m:order.includes(s.track)?s.track:(s.mode?3:1),r:+s.rear,l:+s.rim,p:s.paint||'',w:s.wish[s.mode],a:s.names[s.mode],g:s.mode?s.welcome:'',f:s.fire[s.mode],h:s.custom[s.mode]});return location.origin+location.pathname+'#'+p}
function decodeLink(){if(!location.hash.startsWith('#v='))return;let p=new URLSearchParams(location.hash.slice(1));const n=(k,m)=>clamp(Number(p.get(k))|0,0,m);s.mode=n('v',1);s.scene=n('c',8);s[s.mode?'yearTheme':'theme']=n('t',5);s.track=n('m',7);s.rim=n('l',2);s.rear=!!n('r',1);s.paint=/^#[0-9a-f]{6}$/i.test(p.get('p'))?p.get('p'):'';s.names[s.mode]=(p.get('a')||'').slice(0,12);if(s.mode&&p.has('g'))s.welcome=p.get('g').slice(0,8);for(let [k,f,l] of [['w','wish',28],['h','custom',24],['f','fire',12]])if(p.has(k))s[f][s.mode]=p.get(k).slice(0,l);incoming=true}
decodeLink();
if(s.paint==='#d12647')s.paint='#c51c23';if(s.paint==='#eaf4fc')s.paint='#f6f4ee';
const nightEntry=new URLSearchParams(location.search).get('night');
if(!incoming&&['christmas','newyear'].includes(nightEntry)){
 s.mode=+(nightEntry==='newyear');s.track=s.mode?3:1
}
let fx=-1,t=0,wall=0,start=0,showStart=-100,showNumber='',showFire='',photoList=[],yaw=0,pitch=0,zoom=1,zoomAim=1,spin=0,fxStart=0,night=0,burst=0,swapped=-10,flash=-10,fxAuto=false;
let ctxA,analyser,freq,output,pulse=0,bass=0,mid=0,treble=0,lastBeat=-1,lastHigh=-1,lastShot=-10,modeFx=-1;
const music=$('music');
function fmt(v){return Math.floor((v||0)/60)+':'+pad(Math.floor((v||0)%60))}
function soundInit(){try{if(!ctxA){let AudioC=window.AudioContext||window.webkitAudioContext;if(!AudioC)return;ctxA=new AudioC();analyser=ctxA.createAnalyser();analyser.fftSize=512;freq=new Uint8Array(analyser.frequencyBinCount);output=ctxA.createGain();output.gain.value=s.volume;let src=ctxA.createMediaElementSource(music);src.connect(analyser);analyser.connect(output);output.connect(ctxA.destination);music.volume=1}if(ctxA.state==='suspended')ctxA.resume().catch(()=>{})}catch{analyser=null;music.volume=s.volume}}
function vol(v){s.volume=+v;if(output)output.gain.value=s.volume;else music.volume=s.volume;save()}
function boom(gain=.13){if(!ctxA||!s.sfx||ctxA.state!=='running'||music.paused)return;const n=ctxA.currentTime,b=ctxA.createBuffer(1,ctxA.sampleRate*.95,ctxA.sampleRate),a=b.getChannelData(0);
let v=0;for(let i=0;i<a.length;i++){v=v*.8+(rnd()-.5)*.4;a[i]=v+(i>9000&&rnd()<.003?(rnd()-.5)*.85:0)}let bsrc=ctxA.createBufferSource(),g=ctxA.createGain();bsrc.buffer=b;g.gain.setValueAtTime(gain,n);g.gain.exponentialRampToValueAtTime(.001,n+.95);bsrc.connect(g);g.connect(output);bsrc.start()}
function updateSong(){
let [title,artist,key,color]=tracks[s.track];$('track').textContent=title;$('by').textContent=artist;$('album').style.backgroundImage='url(img/'+color+'.webp)';
let active=!music.paused;$('play').innerHTML=icon(active?'pause':'play');$('play').setAttribute('aria-label',active?'暂停':'播放');$('play').title=active?'暂停':'播放';
if($('musicstate'))$('musicstate').innerHTML=icon(active?'pause':'play')}
function pickSong(i,play=true){s.track=(i+tracks.length)%tracks.length;let k=tracks[s.track][2];music.src='music/'+k+'.mp3';lastBeat=lastHigh=-1;lastShot=-10;updateSong();save();if(play){burst=1;startSound()}}
// Start the media element itself first. A suspended Web Audio graph would silence it.

function requestMusic(){
 let attempt;
 try{attempt=music.play()}catch{return}
 if(attempt&&attempt.catch)attempt.catch(()=>{updateSong()})
}
function startSound(){
 if(ctxA||navigator.userActivation?.isActive||!navigator.userActivation)soundInit();
 requestMusic()
}
function toggleSound(){if(!music.paused)music.pause();else startSound()}
music.addEventListener('playing',updateSong);
music.onplay=music.onpause=updateSong;
function indexAt(a,v){let i=0,j=a.length;while(i<j){let m=(i+j)>>1;if(a[m]<=v)i=m+1;else j=m}return i-1}
function rhythm(dt){pulse*=Math.exp(-7*dt);burst*=Math.exp(-3*dt);
if($('seek')&&!$('seek').matches(':active')&&(!rhythm.t||wall-rhythm.t>.16)&&(rhythm.t=wall)){$('seek').value=music.currentTime;$('elapsed').textContent=fmt(music.currentTime);if(music.duration){$('seek').max=music.duration;$('duration').textContent=fmt(music.duration)}}
if(music.paused){bass*=.9;mid*=.9;treble*=.9;return}
if(analyser){analyser.getByteFrequencyData(freq);const avg=(a,b)=>{let v=0;for(let i=a;i<b;i++)v+=freq[i];return v/(b-a)/255};let b=avg(0,4);if(b>bass+.085)pulse=1;bass=lerp(bass,b,.45);mid=avg(5,33);treble=avg(34,120)}
let data=cues[tracks[s.track][2]],v=music.currentTime;if(!data)return;let i=indexAt(data.b,v),j=indexAt(data.h,v);
if(i!==lastBeat&&i>=0&&v-data.b[i]<.14){pulse=max(pulse,.2+data.e[i]*.008);lastBeat=i}
if(j!==lastHigh&&j>=0&&v-data.h[j]<.16){lastHigh=j;burst=1;if(s.movie&&!hold.locked&&showStart<wall-16){if(j%2===0){for(let i=0;i<3;i++)rocket((.13+rnd()*.73)*W,(.15+rnd()*.32)*H,i*.4)}else{changeEffect([1,0,6,7,2][(j+s.track)%5],true)}}}
if(s.movie&&fx<0&&wall-lastShot>26&&wall-showStart>16){lastShot=wall;goScene((s.scene+1)%9,false)}}


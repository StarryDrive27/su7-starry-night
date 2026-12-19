"use strict";
const listen=(id,fn)=>$(id).onclick=fn;
let lastFocus,tip=-20;
function closePanel(){if($('editHead'))titles();if(typeof menuShow==='function'&&!stage.classList.contains('off'))menuShow();$('curtain').hidden=true; $('inside').innerHTML='';if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true});lastFocus=null}
function panel(title,html,wide=false){
if($('curtain').hidden)lastFocus=document.activeElement;
$('panelTitle').textContent=title;$('inside').innerHTML=html;$('panel').classList.remove('paints');$('panel').classList.toggle('wide',wide);$('curtain').hidden=false;$('inside').scrollTop=0;
$('inside').querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>command(b.dataset.cmd,b.dataset.v));}
listen('curtain',e=>{if(e.target===$('curtain'))closePanel()});listen('close',closePanel);
function locationUI(){$('place').innerHTML=icon('pin')+scenes[s.scene];$('dots').innerHTML=scenes.map((x,i)=>'<i class="'+(i===s.scene?'sel':'')+'"></i>').join('')}
function titles(){
$('show').innerHTML=icon('burst')+(s.mode?'零点预演':'烟花秀');
canvas.setAttribute('aria-label',(s.visibleCar?(paints.find(a=>a[1]===s.paint)?.[0]||'自选车色')+' SU7 与':'')+(s.mode?'跨年倒计时与金色 2027':'星光圣诞树')+'。左右拖动环视 360°，双指缩放，轻触天空放烟花。');
$('heading').textContent=s.custom[s.mode]||(s.mode?'Happy New Year':'Merry Christmas');$('wish').textContent=s.wish[s.mode]+(s.names[s.mode]?'  ·  '+s.names[s.mode]:'');$('xmas').setAttribute('aria-pressed',!s.mode);$('new').setAttribute('aria-pressed',!!s.mode);
$('heading').classList.toggle('cn',/[一-鿿]/u.test($('heading').textContent));fitTitle()}
function changeEffect(id,auto=false){releaseEnd();if(fx===id&&id!==-1)id=-1;if(id>=0){lens.free=false;lens.focus=0}fx=id;fxAuto=auto;fxStart=t;showStart=-40;burst=1;zoomAim=1;orbitReset();
$('leave').classList.toggle('active',id>=0);$('effects').innerHTML=icon('spark')+(id>=0?'特效中':'特效');if(id===-1)start=t-.95;if(!auto&&id>=0)toast(fxNames[id],1250)}
function fireShow(){lens.focus=0;lens.free=false;closePanel();changeEffect(-1);menuShow(false);showStart=wall;launch=wall;shells.length=0;zoomAim=1;$('leave').classList.add('active');if(music.paused)startSound()}
function goScene(i,manual=true){releaseEnd();s.scene=(i+scenes.length)%scenes.length;swapped=t;driveFrom=t;burst=1;stale=true;locationUI();if(manual){s.movie=false;reprise(0);closePanel()}save()}
function returnToClock(){
 s.clock=1;s.mode=1;closePanel();s.movie=false;changeEffect(-1);lens.free=false;lens.focus=0;reprise(9.4);titles();menuShow(false);save()
}
function switchMode(v){if(s.mode===v){if(v&&hold.open) returnToClock();return}s.mode=v;stale=true;reprise();lens.free=false;lens.focus=0;titles();changeEffect(-1);start=t-.42;swapped=t;if(!guest)pickSong(v?3:1,!music.paused);save()}
function resetView(){reprise();lens.focus=0;lens.free=false;s.movie=false;zoomAim=1;pitch=0;spin=yaw=0;changeEffect(-1);start=t;menuShow();closePanel()}
function btn(cmd,label,k='',v='',cls='soft'){return '<button class="'+cls+'" data-cmd="'+cmd+'" data-v="'+v+'">'+(k?icon(k):'')+label+'</button>'}
function toggle(id,name,on){return '<button class="row" data-cmd="'+id+'" aria-pressed="'+!!on+'">'+name+'<i class="chip '+(on?'yes':'')+'"></i></button>'}
function options(cmd,items,v){return '<div class="opts">'+items.map((x,i)=>btn(cmd,x,'',i,i===v?'sel':'')).join('')+'</div>'}
const label=str=>'<div class="label">'+str+'</div>';
function placeMenu(){panel('切换场景','<div class="tiles">'+scenes.map((k,i)=>'<button data-cmd="scene" data-v="'+i+'" aria-pressed="'+(i===s.scene)+'"><img src="img/'+i+'.webp" alt=""><span>'+k+'</span></button>').join('')+'</div><div class="pair">'+btn('modecar',s.rear?'切至车头':'切至车尾','reset')+btn('movie',s.movie?'停止巡游':'音乐巡游','film','','solid')+'</div>',true)}
listen('xmas',()=>switchMode(0));listen('new',()=>switchMode(1));listen('back',()=>goScene(s.scene-1));listen('forward',()=>goScene(s.scene+1));listen('places',placeMenu);
let guest=null;
const normalStart=startSound,normalPick=pickSong;
startSound=function(){if(!guest)normalStart()};
pickSong=function(i,play=true){stopGuest();normalPick(i,play)};
// Keep saved and shared local track numbers stable. The streaming single follows Jingle Bells.
const carol={title:'All I Want for Christmas Is You',artist:'Mariah Carey',id:'6736771',detail:'UMPG',cover:6};
const carolPlaying=()=>guest?.song===carol;
function selectCarol(){s.movie=false;startGuest(-1)}
function stepSong(n){
 const at=guest?1:order.indexOf(s.track);
 pickSong(order[(at+n+order.length)%order.length]);
}
function nextInList(){
 const menuOpen=!!($('seek')||$('guestToggle'));
 if(s.loop===2){
  const options=order.filter(i=>i!==s.track);
  pickSong(options[Math.floor(rnd()*options.length)])
 }else stepSong(1);
 if(menuOpen)playlist()
}
let retryCount=0,tryAdvance=false;
music.addEventListener('playing',()=>{retryCount=0;tryAdvance=false});
music.addEventListener('error',()=>{
 if(guest||!music.error||music.error.code===1||tryAdvance)return;
 tryAdvance=true;
 const key=s.track;
 setTimeout(()=>{
  tryAdvance=false;
  if(guest||key!==s.track||!music.error)return;
  if(++retryCount<order.length){toast('这首未能加载，正在切到下一首');stepSong(1)}
  else{retryCount=0;toast('音乐加载失败，请检查网络后重试')}
 },450)
});
const localEnded=music.onended;
music.onended=()=>{if(guest)return;if(s.loop===0||s.loop===2)nextInList();else localEnded()};
listen('play',streamToggle);listen('next',()=>stepSong(1));listen('prev',()=>stepSong(-1));listen('leave',()=>changeEffect(-1));listen('show',()=>s.mode?(hold.open?returnToClock():launchBell('test',true)):fireShow());
const through={mode:0,from:0};
function boot(){
titles();locationUI();resize();pickSong(s.track,false);requestAnimationFrame(render);if(document.fonts)document.fonts.ready.then(()=>fitTitle());window.addEventListener('resize',resize);window.addEventListener('hashchange',()=>location.reload())}
boot();

function playlist(){
let song=tracks[s.track],length=music.duration||cues[song[2]]?.d||0;
const festive=carolPlaying();
const carolRow='<button class="row song '+(festive?'sel':'')+'" data-cmd="carol"><span class="artwork" style="background-image:url(img/6.webp)"></span><span class="stack"><b style="white-space:normal;line-height:1.3">'+carol.title+'</b><small>Mariah Carey · SoundCloud 在线</small></span><small>4:02</small>'+icon(festive&&guest.playing?'pause':'play')+'</button>';
const guestControls=guest?'<div class="row"><span class="stack"><b style="white-space:normal;line-height:1.3">'+guest.song.title+'</b><small>'+guest.song.artist+' · SoundCloud</small></span><button id="guestToggle" class="soft" data-cmd="guestSwitch">'+(guest.playing?icon('pause')+'暂停':icon('play')+'播放')+'</button></div><div class="pair">'+btn('guestPanel',guest.failed?'重新连接':'播放进度',guest.failed?'reset':'tune')+btn('guestStop',festive?'停止播放':'退出彩蛋','close')+'</div><div class="sep"></div>':'';
panel('歌单',(guest?guestControls:'<div class="range"><button id="musicstate" class="round" aria-label="播放或暂停">'+icon(music.paused?'play':'pause')+'</button><small id="elapsed">'+fmt(music.currentTime)+'</small><input aria-label="播放进度" id="seek" type="range" step="0.1" min="0" max="'+length+'" value="'+(music.currentTime||0)+'"><small id="duration">'+fmt(length)+'</small></div>')+'<div class="range">'+icon('speaker')+'<input type="range" id="vol" aria-label="音量" value="'+s.volume+'" min="0" max="1" step=".01"></div><div class="sep"></div>'+
'<button class="hiddenSong" data-cmd="seventh" aria-label="第七颗星 · SU7 彩蛋菜单">'+icon('spark')+'<span class="stack"><b>第七颗星</b><small>SU7 彩蛋 · 3 首</small></span>'+icon('right')+'</button>'+
order.map(i=>{const [title,artist,key,img]=tracks[i];return (i===4?carolRow:'')+'<button class="row song '+(!guest&&i===s.track?'sel':'')+'" data-cmd="pick" data-v="'+i+'"><span class="artwork" style="background-image:url(img/'+img+'.webp)"></span><span class="stack"><b style="white-space:normal;line-height:1.25">'+enc(title)+'</b><small>'+artist+'</small></span><small>'+(cues[key]?fmt(cues[key].d):'')+'</small>'+icon(s.track===i&&!music.paused?'pause':'play')+'</button>'}).join('')+
(guest&&!festive?'':'<div class="sep"></div>'+options('loop',['列表循环','单曲循环','随机播放','播完即停'],s.loop))+'<div class="pair">'+btn('credits','音乐与致谢','note')+'</div>');
$('vol').oninput=e=>{vol(e.target.value);if(guest?.ready)guest.player.setVolume(Math.round(s.volume*100))};if(guest)return;$('seek').oninput=e=>{if(music.readyState>0){music.currentTime=+e.target.value;$('elapsed').textContent=fmt(+e.target.value)}else music.preload='metadata'};listen('musicstate',toggleSound)
}
function credits(){panel('音乐与致谢','<p>《All I Want for Christmas Is You》由 Mariah Carey 演唱，使用 UMPG 公开的 SoundCloud 播放器。两首 SU7 彩蛋分别选用 DJ铁柱和 DrCorona 发布的版本。</p><p>《Seventh Star》和《Zero Hour》为本站原创。《Deck the Halls》《We Wish You a Merry Christmas》《Auld Lang Syne》为本站制作的传统曲目器乐版。以下四首录音均按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> 使用，经过 MP3 转码和节拍分析。</p>'+
['https://www.scottbuckley.com.au/library/electric-dreams/','https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100889','https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500080','https://www.scottbuckley.com.au/library/starfire/'].map((url,i)=>'<p><a href="'+url+'" target="_blank" rel="noopener">'+tracks[i][0]+'</a> by '+tracks[i][1]+'<br><small>CC BY 4.0 · '+([0,3].includes(i)?'www.scottbuckley.com.au':'incompetech.com')+'</small></p>').join('')+'<div class="sep"></div><p>灵感来自 <a href="https://zwxll.github.io/galaxy-christmas-tree/" target="_blank" rel="noopener">zwxll 的星河粒子圣诞树</a>。本页独立设计和实现，为非官方车主创作。车辆及场景为艺术化示意。</p><p>字体 <a href="type/script-licence.txt">Great Vibes</a>、<a href="type/jost-OFL.txt">Jost</a>　<a href="qr-license.txt">QR Code</a>　<a href="gesture/hand-license.txt">MediaPipe</a></p><div class="pair">'+btn('music','返回歌单')+'</div>')}
function colors(){return '<div class="colors">'+themes.map(([title,a,b],i)=>'<button data-cmd="palette" data-v="'+i+'" class="'+(i===(s.mode?s.yearTheme:s.theme)?'sel':'')+'"><i style="background:linear-gradient(135deg,'+a+','+b+');box-shadow:0 0 14px '+a+'45"></i>'+title+'</button>').join('')+'</div>'}
function effects(){
panel('星光特效','<div class="pair" style="margin:0 0 1em">'+btn('lensMenu','镜头与缩放','film')+btn('jump','银河落雪','spark',39.07,'solid')+'</div>'+label('粒子光色')+colors()+label('粒子形态')+'<div class="tiles">'+fxNames.map((title,i)=>'<button data-cmd="effect" data-v="'+i+'" aria-pressed="'+(fx===i)+'"><canvas width="316" height="175" id="thumb'+i+'"></canvas><span>'+title+'</span></button>').join('')+'</div><div class="pair">'+btn('reset','恢复主画面','reset')+btn('movie',s.movie?'停止巡游':'音乐巡游','film','','solid')+'</div><p>轻点夜空绽放烟花，拖动旋转，双指缩放。轻触车身，切换前后视角。</p>',true);
fxNames.forEach((_,i)=>{let g=$('thumb'+i).getContext('2d');g.globalCompositeOperation='lighter';glow(g,158,82,140,pal[4],.62,92);let rand=seed(340);
for(let j=0;j<1000;j++){let [x,y,z]=morph(verts[j],j,i);if(i===6){x=rand()*1.8-.9;y=sin(6*x)*.092+rand()**3*.25-.04}if(i===5){let b=j%6*TAU/6;let d=rand()*.32;x=cos(b)*d+rand()*.045;y=sin(b)*d+rand()*.045}
if(i===3){x*=.61;y*=.51}g.fillStyle=color(j%6?pal[1]:pal[3],rand()*.85);g.fillRect(153+159*x,65+133*y,1.9,1.9)}
for(let j=0;j<18;j++)star(g,rand()*314,rand()*120,rand()*9,pal[3],.65);
if(i===8)for(let j=0;j<4;j++){let a=picture(j);if(a.naturalWidth){g.save();g.beginPath();g.arc(j*61+65,55+(j%2)*13,22,0,TAU);g.clip();g.drawImage(a,j*61+38,28+(j%2)*13,54,54);g.restore()}}})}
function settings(){let pos=$('panelTitle').textContent==='设置'?$('inside').scrollTop:0;
panel('设置','<div class="opts">'+btn('wish','祝福','edit')+btn('photos','照片','photo')+btn('share','分享','share')+'</div>'+
'<div class="pair">'+btn('paint','车漆与轮毂','palette')+btn('modecar',s.rear?'切至车头':'切至车尾','reset')+'</div><div class="pair">'+btn('lensMenu','镜头与缩放','film')+'</div>'+label('画质')+options('quality',['流畅','自动','精细'],s.quality)+label('天气')+options('weather',['晴夜','飘雪','夜雨'],s.weather)+
'<div class="sep"></div>'+toggle('visibleCar','显示 SU7',s.visibleCar)+toggle('moving','开场光影与运镜',s.moving)+toggle('rear','车尾视角',s.rear)+toggle('rotate','粒子自动旋转',s.rotate)+toggle('sfx','烟花音效',s.sfx)+(s.mode?toggle('clock','北京时间跨年倒计时',s.clock):'')+
'<div class="sep"></div><div class="pair">'+btn('cam',cameraActive?'停止手势':'摄像头手势')+btn('land','横屏模式')+'</div><div class="pair">'+btn('hide','沉浸模式','hide')+btn('reset','重播开场','reset')+'</div><div class="pair">'+btn('credits','音乐与致谢','note')+btn('help','操作指南')+'</div><p>仅供驻车欣赏。车机播放不流畅时，建议选择流畅画质。</p>');$('inside').scrollTop=pos}
function wishes(){let str=(name,id,val,n,ph='')=>'<label class="label" for="'+id+'">'+name+'</label><input id="'+id+'" class="text" maxlength="'+n+'" value="'+enc(val)+'" placeholder="'+ph+'">';panel(s.mode?'跨年夜 · 改祝福':'圣诞夜 · 改祝福',str('画面标题','editHead',s.custom[s.mode],24,s.mode?'Happy New Year':'Merry Christmas')+str('祝福语','editWish',s.wish[s.mode],24)+(s.mode?str('2027 上方的欢迎语','editWelcome',s.welcome,8,'欢迎来到'):'')+str('署名','editName',s.names[s.mode],10,'选填')+str('烟花文字','editFire',s.fire[s.mode],10)+'<div class="pair">'+btn('setwish','保存祝福','edit','','solid')+btn('testwish','播放祝福烟花','burst')+'</div>');
 let head=$('editHead'),wish=$('editWish'),line=$('editName');
 function showDraft(){
  const text=head.value.trim()||(s.mode?'Happy New Year':'Merry Christmas');
  headline.textContent=text;headline.classList.toggle('cn',/[一-鿿]/u.test(text));
  subhead.textContent=wish.value.trim()+(line.value.trim()?'  ·  '+line.value.trim():'');
  fitTitle();letterInk(9.45)
 }
 for(const el of [head,wish,line])el.oninput=showDraft;
 showDraft();head.focus();head.select()
}
function help(){panel('操作指南','<p>轻点左下角歌名打开歌单，进入「第七颗星」选择彩蛋。也可以长按车身打开这个菜单。可在「镜头」里选「点亮圣诞树」，欣赏金鸡湖的节日夜景。点屏幕下方的地名，切换九个场景。音乐巡游会自动换景和编排特效。</p><p>单指左右拖动可环视 360°，上下拖动可改变视角，双指或滚轮缩放，点车身看另一面。点「改祝福」或画面标题，输入你自己的文字，轻触夜空依次绽放牡丹、心形、双环、冰花、垂柳、星环和五角星烟花。进入全屏或停留片刻后，菜单会自动隐藏。轻触空白处唤回菜单。</p><p>跨年夜按北京时间迎接 2027。点「返回时钟」回到湖畔。轻点「零点预演」体验最后十秒，镜头里的「祝福烟花秀」可展示自定义文字。照片仅保存在本机，点照片可放大或放回。</p><p>电脑快捷键　空格暂停旋转，M 播放音乐，N 切歌，X 星河，F 全屏，H 沉浸，R 重播，Esc 返回。</p><div class="pair">'+btn('settings','返回设置')+'</div>')}
function setWish(){s.wish[s.mode]=$('editWish').value.trim();s.custom[s.mode]=$('editHead').value.trim();s.fire[s.mode]=$('editFire').value.trim()||(s.mode?'2027':'圣诞快乐');s.names[s.mode]=$('editName').value.trim();if(s.mode)s.welcome=$('editWelcome').value.trim()||'欢迎来到';titles();save();closePanel()}
let idleMenu=0;
function menuShow(show=true){
clearTimeout(idleMenu);if(!show&&guest){clearTimeout(guest.prompt);guest.box.style.visibility='hidden'}stage.classList.toggle('off',!show);
if(show)idleMenu=setTimeout(()=>{if($('curtain').hidden&&$('zoomPhoto').hidden)menuShow(false)},6500)
}
function hideUI(){closePanel();menuShow(stage.classList.contains('off'))}
function hideAfterUse(){if(!stage.classList.contains('off'))menuShow()}
document.addEventListener('pointerdown',hideAfterUse,true);
document.addEventListener('keydown',hideAfterUse,true);
menuShow();
async function full(lock=false){
let root=document.documentElement;menuShow(!!document.fullscreenElement&&!lock);
try{if(document.fullscreenElement&&!lock)await document.exitFullscreen();else if(!document.fullscreenElement){if(root.requestFullscreen)await root.requestFullscreen();else if(root.webkitRequestFullscreen)root.webkitRequestFullscreen();else throw Error()}}
catch{stage.classList.add('off');toast('已隐藏菜单，轻触画面恢复') }
if(lock){try{await screen.orientation.lock('landscape')}catch{toast('可旋转设备或在系统中打开自动旋转')}}}
document.addEventListener('fullscreenchange',()=>{menuShow(!document.fullscreenElement);$('full').innerHTML=icon(document.fullscreenElement?'exit':'full');$('full').setAttribute('aria-label',document.fullscreenElement?'退出全屏':'全屏');if(!document.fullscreenElement)try{screen.orientation.unlock()}catch{}})
function command(k,v){let i=+v;switch(k){
case 'ep':spinExtra(i);break;
case 'seventh':hiddenMenu();break;
case 'carol':closePanel();if(carolPlaying())streamToggle();else selectCarol();break;
case 'guestSwitch':streamToggle();closePanel();break;
case 'guestPanel':closePanel();if(guest)guest.failed?startGuest(guest.i):revealWidget(guest);break;
case 'guestStop':stopGuest();playlist();break;
case 'orbitHome':orbitReset();closePanel();break;
case 'orbitTour':closePanel();menuShow(false);if(!hold.open&&film.on&&!s.mode){lens.focus=1;film.on=false}dome.tour={start:wall,yaw};dome.velocity=0;dome.manual=wall+10;break;
case 'end':freezeEnd();break;
case 'clockFace':returnToClock();break;
case 'lensMenu':lensMenu();break;
case 'lenspick':pickLens(i);break;
case 'jump':pickLens(0,i);break;
case 'rim':s.rim=i;s.visibleCar=true;save();paintMenu();break;
case 'color':s.paint=paints[i][1];s.visibleCar=true;flash=t;save();paintMenu();break;
case 'paint':paintMenu();break;
case 'paintEnd':closePanel();break;
case 'scene':goScene(i);break;
case 'modecar':s.rear=!s.rear;s.visibleCar=true;flash=t;driveFrom=t;closePanel();break;
case 'effect':s.movie=false;if(i===8&&!photoList.length){gallery();return}closePanel();changeEffect(i);break;
case 'movie':if(guest){toast('音乐巡游可在普通歌单中开启');break}s.movie=!s.movie;lens.free=false;lens.focus=0;closePanel();changeEffect(-1);if(s.movie){lastShot=wall;if(music.paused)startSound();toast('音乐巡游已开启，场景将随音乐切换')}else toast('已停止巡游');break;
case 'bell':launchBell('test',true);break;
case 'palette':s[s.mode?'yearTheme':'theme']=i;pal=themes[i];stale=true;burst=1;save();effects();break;
case 'quality':dome.small=false;dome.load=1;s.quality=i;level=i===0?4:i===2?0:2;slow=0;resize();settings();break;
case 'weather':case 'loop':s[k]=i;k==='loop'?playlist():settings();break;
case 'pick':if(!guest&&i===s.track)toggleSound();else pickSong(i);closePanel();break;
case 'music':playlist();break;
case 'credits':credits();break;
case 'settings':settings();break;
case 'cam':if(cameraActive){stopCamera();settings()}else cameraInfo();break;
case 'camOn':startCamera();break;
case 'help':help();break;
case 'hide':hideUI();break;
case 'reset':resetView();break;
case 'land':closePanel();full(true);break;
case 'wish':wishes();break;
case 'setwish':setWish();break;
case 'testwish':setWish();fireShow();break;
case 'photos':gallery();break;
case 'select':$('imagePick').click();break;
case 'erase':panel('清空本机相册？','<p>将移除本页保存在此设备上的照片，原始文件不受影响。</p><div class="pair">'+btn('photos','保留')+btn('clear','清空相册')+'</div>');break;
case 'clear':photoList=[];storePhotos();if(fx===8)changeEffect(-1);gallery();break;
case 'view':focusPhoto(i);break;
case 'sample':samplePhotos();break;
case 'show':fireShow();break;
case 'share':share();break;
case 'copy':copyUrl();break;
case 'poster':poster();break;
case 'download':downloadPoster();break;
default:if(['visibleCar','rear','rotate','sfx','clock','moving'].includes(k)){s[k]=!s[k];if(k==='rear')s.visibleCar=true;if(k==='moving'||k==='rear')driveFrom=t;settings()}}
save()}
listen('writeWish',wishes);listen('song',playlist);listen('list',playlist);listen('greeting',()=>{wishes()});listen('settings',settings);listen('effects',effects);listen('hide',hideUI);listen('reveal',hideUI);listen('full',()=>full(false));
$('audioPick')?.remove();


function gallery(){panel('星光相册',photoList.length?'<div class="albumgrid">'+photoList.map(({img},i)=>'<button data-cmd="view" data-v="'+i+'" aria-label="查看照片 '+(i+1)+'"><img alt="" src="'+enc(img.src)+'"><i data-erase="'+i+'">×</i></button>').join('')+'</div>':'<p>选择照片后，它们会沿着星环漂浮，也会出现在烟花秀里。轻点一张，就能放大看。</p>',
false);let div=$('inside');div.insertAdjacentHTML('beforeend','<div class="pair">'+btn('select','添加照片','plus')+(photoList.length?btn('erase','清空'):btn('sample','体验示例'))+'</div>'+(photoList.length?'<div class="pair">'+btn('effect','照片星环','photo',8,'solid')+btn('show','照片烟花','burst')+'</div>':'')+'<p>已选 '+photoList.length+' / 25 张。照片仅保存在当前设备。分享链接不含照片。</p>');
div.querySelectorAll('.pair button').forEach(b=>b.onclick=()=>command(b.dataset.cmd,b.dataset.v));div.querySelectorAll('[data-erase]').forEach(b=>b.onclick=e=>{e.stopPropagation();photoList.splice(+b.dataset.erase,1);storePhotos();gallery()})}
function photoImg(url){return new Promise((ok,no)=>{let img=new Image();img.onload=()=>ok({img});img.onerror=no;img.src=url})}
function dbPhotos(){return new Promise((ok,no)=>{let v=indexedDB.open('nightAlbum',1);v.onupgradeneeded=()=>v.result.createObjectStore('album');v.onerror=no;v.onsuccess=()=>ok(v.result)})}
async function storePhotos(){let arr=photoList.map(p=>p.img.src);try{let db=await dbPhotos(),tx=db.transaction('album','readwrite');tx.objectStore('album').put(arr,'mine');tx.onerror=()=>toast('当前环境仅能暂存照片');tx.oncomplete=()=>db.close()}catch{toast('当前环境仅能暂存照片')}}
async function restorePhotos(){if(incoming)return;try{let db=await dbPhotos(),r=db.transaction('album').objectStore('album').get('mine');r.onsuccess=async()=>{let a=await Promise.all((r.result||[]).map(x=>photoImg(x).catch(()=>null)));if(!photoList.length)photoList=a.filter(Boolean);db.close()}}catch{}}
async function samplePhotos(){photoList=await Promise.all([0,1,3,4,7].map(i=>photoImg('img/'+i+'.webp')));closePanel();changeEffect(8)}
function focusPhoto(i){if(!photoList[i])return;$('zoomPhoto').querySelector('img').src=photoList[i].img.src;$('zoomPhoto').hidden=false}
listen('zoomPhoto',()=>$('zoomPhoto').hidden=true);listen('photos',gallery);restorePhotos();
$('imagePick').onchange=async e=>{let skipped=0;for(let f of [...e.target.files]){if(photoList.length===25){skipped++;continue}let url=URL.createObjectURL(f);try{const {img}=await photoImg(url),scale=min(1,1100/max(img.width,img.height)),a=surface(img.width*scale,img.height*scale);a.getContext('2d').drawImage(img,0,0,a.width,a.height);photoList.push(await photoImg(a.toDataURL('image/jpeg',.87)))}catch{skipped++}finally{URL.revokeObjectURL(url)}}e.target.value='';storePhotos();gallery();if(skipped)toast(skipped+' 张因数量或格式限制未能添加')};
function share(){let qr=qrcode(0,'M');qr.addData(shareUrl());qr.make();panel('分享这一夜','<img class="qr" alt="当前场景和祝福的分享二维码" src="'+qr.createDataURL(5,20)+'"><p>扫码打开当前节日、场景、车漆、粒子配色、内置曲目和祝福。链接含文字与署名，不含照片和在线彩蛋。</p><div class="pair">'+btn('copy','复制链接','share')+btn('poster','保存海报','photo','','solid')+'</div><p>分享链接直接包含设置，没有云端副本。已发出的链接无法远程撤回。</p>')}
async function copyUrl(){let v=shareUrl();try{await navigator.clipboard.writeText(v);toast('链接已复制')}catch{panel('复制链接','<input class="text" readonly id="urlcopy"><p>长按选择并复制链接。</p>');$('urlcopy').value=v;$('urlcopy').select()}}
function poster(){let a=surface(canvas.width,canvas.height),g=a.getContext('2d');g.drawImage(hold.open>.52?hold.screen:canvas,0,0,a.width,a.height);g.scale(D,D);g.textAlign='center';g.textBaseline='middle';g.shadowColor='#598de7';g.shadowBlur=13;g.fillStyle='#fafbff';
if(s.mode&&hold.open>.5&&hold.age>13&&!stage.classList.contains('noTitle')){
 let tx=W*.5,ty=H*(phone?.48:.499),limit=W*(phone?.9:.56);
 let f=parseFloat(getComputedStyle($('heading')).fontSize);
 g.save();g.translate(tx,ty-f*.34);g.rotate(-.052);g.font=f+'px Winter,serif';g.fillText($('heading').textContent,0,0,limit);g.restore();
 g.font=(phone?W*.036:H*.021)+'px sans-serif';g.fillText($('wish').textContent,tx,ty+f*.70,limit)
}
if(!stage.classList.contains('noTitle')&&!stage.classList.contains('cinematic')&&(hold.open>.5||!film.on||film.at>=8.55)&&!(s.mode&&hold.open>.5)){let f=parseFloat(getComputedStyle($('heading')).fontSize);g.save();g.translate(phone?W*.5:W*.26,H*(phone?.162:.277));g.rotate(-.08);g.font=f+'px Winter,serif';g.fillText($('heading').textContent,0,0,W*(phone?.92:.45));g.restore();g.font=(phone?W*.036:H*.022)+'px sans-serif';g.fillText($('wish').textContent,phone?W*.5:W*.26,H*(phone?.23:.39),W*(phone?.93:.46))}
g.font=(phone?W*.03:H*.016)+'px Jost,sans-serif';g.fillText('M I D N I G H T    D R I V E     /     '+scenes[s.scene],W*.5,H*.957);
panel('星夜海报','<img id="poster" alt="星夜海报预览"><div class="pair">'+btn('download','保存到设备','photo','','solid')+'</div><p>海报会保留画面上可见的照片和文字。若车机不支持下载，可在手机上长按图片保存。</p>',true);$('poster').src=a.toDataURL('image/jpeg',.96)}
function downloadPoster(){let a=document.createElement('a');a.href=$('poster').src;a.download='MidnightDrive.jpg';a.click()}
listen('share',share);
const touches=new Map();let dragDist=0,startX=0,startY=0,dist0=0;
function gap(){let [a,b]=Array.from(touches.values());return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{dome.velocity=0;dome.tour=null;dome.manual=wall;dome.last=performance.now();canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===1){dragDist=0;startX=e.clientX;startY=e.clientY}else{dist0=gap();dragDist=99}};
canvas.onpointermove=e=>{let p=touches.get(e.pointerId);if(!p)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;dragDist+=abs(dx)+abs(dy);
if(dragDist>8)clearTimeout(holdCar);if(touches.size>1){let d=gap(),[u,v]=Array.from(touches.values());zoomBy(d/max(1,dist0),(u.x+v.x)/2,(u.y+v.y)/2,dx/2,dy/2);dist0=d}else if(lens.free&&lens.goal>1.015){zoomBy(1,p.x,p.y,dx,dy)}else if(dragDist>4){orbitDrag(dx,dy)}};
canvas.onpointercancel=e=>touches.delete(e.pointerId);
canvas.onpointerup=e=>{clearTimeout(holdCar);if(performance.now()-dome.last>70)dome.velocity=0;touches.delete(e.pointerId);if(dragDist>9||secretFromHold)return;let [x,y]=worldHit(e.clientX,e.clientY);
if(topTap(x,y)){hiddenMenu();return}if(stage.classList.contains('off')){menuShow();if(y<H*.59&&wall-showStart>18)rocket(x,y,0,1.38);return}
let hit=hitPhotos.slice().reverse().find(p=>Math.hypot(p[0]-x,p[1]-y)<p[2]*.55);if(hit){focusPhoto(hit[3]);return}
let box=drivingBox||car;if(s.mode&&hold.open>.5&&x>box.x&&x<box.x+box.w&&y>box.y&&y<box.y+box.h){launchBell('test',true);return}
if(s.visibleCar&&(hold.open>.5||film.body>.8)&&fx!==4&&x>box.x&&x<box.x+box.w&&y>box.y+box.h*.19&&y<box.y+box.h){s.rear=!s.rear;flash=t;driveFrom=t;save();return}
if(music.paused&&music.currentTime===0)startSound();rocket(x,y,0,s.mode?1.96:1.25);menuShow(false);tip=wall};
canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0014),e.clientX,e.clientY)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('zoomPhoto').hidden)$('zoomPhoto').hidden=true;else if(!$('curtain').hidden)closePanel();else if(stage.classList.contains('off'))hideUI();else changeEffect(-1);return}
if(e.target.tagName==='INPUT'||!$('curtain').hidden||e.metaKey||e.ctrlKey)return;
let f={d:monitorOrbit,' ':()=>s.rotate=!s.rotate,'x':()=>changeEffect(0),g:()=>photoList.length?focusPhoto(hitPhotos.at(-1)?.[3]||0):gallery(),n:()=>stepSong(1),m:streamToggle,h:hideUI,r:resetView,f:()=>full(),i:resetView,arrowleft:()=>goScene(s.scene-1),arrowright:()=>goScene(s.scene+1)}[e.key.toLowerCase()];if(f){e.preventDefault();f()}});
let cameraActive=false,detector=null,camTick,liveStream;
function cameraInfo(){panel('摄像头手势','<p>张开手掌散开星河，握拳复原。捏合拇指和食指放大照片，松开放回。依次伸出三、二、一根手指启动烟花。</p><p>手部识别在本机运行。需要前置摄像头和网页相机权限。部分车机无法提供相机画面，可直接触控。</p><div class="pair">'+btn('camOn','开启手势','','','solid')+'</div>')}
function stopCamera(){cameraActive=false;clearInterval(camTick);if(liveStream)liveStream.getTracks().forEach(tr=>tr.stop());$('camera').srcObject=null;$('live').hidden=true;if(detector){detector.close();detector=null}}
async function startCamera(){
closePanel();if(!navigator.mediaDevices?.getUserMedia){toast('当前设备不支持网页相机，请使用触屏操作');return}
cameraActive=true;$('live').hidden=false;let cam=$('camera'),msg=k=>$('gestureStatus').textContent=k;msg('正在开启相机');
try{liveStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480}},audio:false});if(!cameraActive){stopCamera();return}
cam.srcObject=liveStream;await cam.play();msg('准备手势识别');
const {HandLandmarker}=await import('./gesture/vision.mjs');
let base=new URL('gesture/',document.baseURI).href;
detector=await HandLandmarker.createFromOptions({wasmLoaderPath:base+'vision_wasm_internal.js',wasmBinaryPath:base+'vision_wasm_internal.wasm'},{runningMode:'VIDEO',numHands:1,baseOptions:{modelAssetPath:base+'hand.task',delegate:'CPU'}});
if(!cameraActive){stopCamera();return}let prev=-1,duration=0,hist='',lastHand=0,pinching=false;
camTick=setInterval(()=>{if(cam.readyState<2||!cameraActive||document.hidden)return;
try{let pt=detector.detectForVideo(cam,performance.now()).landmarks[0];if(!pt){msg('请将手放入画面');prev=-1;return}
let dis=(a,b)=>Math.hypot(pt[a].x-pt[b].x,pt[a].y-pt[b].y),n=[8,12,16,20].filter(i=>dis(i,0)>1.2*dis(i-2,0)).length,pin=dis(4,8)<dis(5,17)*.33;let x=(1-pt[8].x)*W,y=pt[8].y*H;
if(pin&&!pinching){if(hitPhotos.length){let near=hitPhotos.slice().sort((a,b)=>Math.hypot(x-a[0],y-a[1])-Math.hypot(x-b[0],y-b[1]))[0];focusPhoto(near[3])}else rocket(x,y)}
if(pinching&&!pin)$('zoomPhoto').hidden=true;pinching=pin;
if(pin){msg('捏合');return}
if(n!==prev){prev=n;duration=0}if(++duration===4){msg(n===4?'张掌':n===0?'握拳':n+' 指');if(n===4&&fx!==0)changeEffect(0);if(!n)changeEffect(-1);
if(wall-lastHand>3)hist='';lastHand=wall;hist=(hist+n).slice(-3);if(hist==='321'){fireShow();hist=''}}
if(n===4)yaw=lerp(yaw,(.5-pt[9].x)*4,.13)
}catch{stopCamera();toast('手势不可用，已恢复触控')}} ,95)
}catch{stopCamera();toast('当前相机或手势模型不可用，可继续触控操作。',3500)}}
listen('stopCam',stopCamera);window.addEventListener('pagehide',stopCamera)

function paintMenu(){
let selected=paints.findIndex(a=>a[1]===s.paint);
panel('车漆与轮毂','<div class="carColors colors">'+paints.map(([title,b],i)=>'<button data-cmd="color" data-v="'+i+'" class="'+(i===selected?'sel':'')+'" aria-pressed="'+(i===selected)+'"><i style="--clr:'+(b||'#b8b9b8')+'"></i>'+title+'</button>').join('')+'</div><label class="row customPaint">自定义车漆<input type="color" id="pickColor" aria-label="自定义车身颜色" value="'+(s.paint||'#b8b9b8')+'"></label>'+label('轮毂')+'<div class="pair wheels">'+[0,1].map(j=>btn('rim','<canvas width="110" height="110" id="rim'+j+'"></canvas>'+(j?'银色双辐':'19″ 黑银低风阻'),'',j,s.rim===j?'solid':'soft')).join('')+'</div><div class="pair">'+btn('color','恢复雅灰','reset',0)+btn('paintEnd','完成','','','solid')+'</div>');
$('panel').classList.add('paints');drawRimOptions();
$('pickColor').oninput=e=>{s.paint=e.target.value;s.visibleCar=true;document.querySelectorAll('.carColors button').forEach(b=>{b.classList.remove('sel');b.setAttribute('aria-pressed','false')});save()}}
listen('paint',paintMenu);

// The two guest tracks are served only by the publisher's SoundCloud widgets.
const guests=[
 {title:'雷军进行曲',artist:'DJ铁柱',id:'1895649273',detail:'爽文男主雷神 BGM　2:18'},
 {title:'Are You OK?',artist:'DrCorona',id:'213446337',detail:'小米发布会混音　2:12'}
];
let widgetScript;
function loadWidget(){
 if(window.SC?.Widget)return Promise.resolve(window.SC.Widget);
 if(!widgetScript)widgetScript=new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src='https://w.soundcloud.com/player/api.js';
  el.async=true;el.onload=()=>window.SC?.Widget?resolve(window.SC.Widget):reject();
  el.onerror=()=>{el.remove();reject()};document.head.appendChild(el)
 }).catch(()=>{widgetScript=null;return null});
 return widgetScript
}
function hiddenMenu(){
 clearTimeout(holdCar);menuShow();hintUntil=t;
 const cards=guests.map(({title,artist,detail},i)=>{
  const playing=guest?.i===i&&guest.playing;
  return '<button class="hiddenSong" data-cmd="ep" data-v="'+(i+1)+'">'+icon('note')+
   '<span class="stack"><b>'+title+'</b><small class="ell">'+artist+' · '+detail+'</small></span>'+icon(playing?'pause':'play')+'</button>'
 }).join('');
 panel('第七颗星','<button class="row" data-cmd="music" style="color:var(--ice);justify-content:flex-start;min-height:2.8em">'+icon('left')+'返回歌单</button>'+
 cards+'<button class="hiddenSong" data-cmd="ep" data-v="0">'+icon('spark')+'<span class="stack"><b>Seventh Star · 第七颗星</b><small>原创电子乐　1:38</small></span>'+icon('play')+'</button>'+
 '<p>轻点歌名开始播放。前两首仅提供 SoundCloud 在线版，第三首可站内播放。</p>')
}
function streamStatus(g,msg){
 if(guest!==g)return;
 g.status.textContent=msg;
 $('track').textContent=g.song.title;$('by').textContent=g.song.artist+' · SoundCloud';
 $('album').style.backgroundImage='url(img/'+(g.song.cover||7)+'.webp)';
 const label=g.playing?'暂停':'播放';
 $('play').innerHTML=icon(g.playing?'pause':'play');$('play').setAttribute('aria-label',label);$('play').title=label;
 if($('guestToggle'))$('guestToggle').innerHTML=icon(g.playing?'pause':'play')+label;
}
function revealWidget(g){
 if(guest!==g)return;
 clearTimeout(g.prompt);g.box.style.visibility='visible';menuShow();
}
function stopGuest(){
 const g=guest;if(!g)return;
 guest=null;clearTimeout(g.prompt);clearTimeout(g.timeout);clearTimeout(g.collapse);
 if(g.player)for(const name of g.events)g.player.unbind(name);
 g.box.remove();updateSong()
}
function streamToggle(){
 const g=guest;
 if(!g)return toggleSound();
 if(g.failed){startGuest(g.i);return}
 if(!g.ready){if(g.manual)revealWidget(g);else toast('正在连接音源…');return}
 if(g.playing)g.player.pause();
 else{g.player.play();clearTimeout(g.prompt);g.prompt=setTimeout(()=>{if(!g.playing)revealWidget(g)},2600)}
}
function startGuest(i){
 stopGuest();music.pause();
 const song=i===-1?carol:guests[i],box=document.createElement('section');
 box.className='glass';box.setAttribute('aria-label',song.title+' · SoundCloud');
 box.style.cssText='position:absolute;z-index:6;left:max(var(--edgeX),env(safe-area-inset-left));width:min(360px,92vw);bottom:min(38vh,calc(var(--edgeY) + 6em));background:#0b1934f5;padding:8px;border-radius:18px;overflow:hidden;max-height:60vh;overflow-y:auto';
 box.innerHTML='<div style="display:flex;align-items:center;gap:6px;margin:0 2px 6px 8px"><small role="status" style="flex:1;color:#d2e4f9">正在连接音源…</small><button class="round" aria-label="重新加载歌曲">'+icon('reset')+'</button><button class="round" aria-label="收起播放器">'+icon('hide')+'</button><button class="round" aria-label="停止播放">'+icon('close')+'</button></div>';
 const frame=document.createElement('iframe');
 frame.title=song.title+' · '+song.artist;frame.allow='autoplay; encrypted-media';
 frame.style.cssText='width:100%;height:125px;border:0;border-radius:11px;display:block;background:#f3f3f3';
 frame.src='https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/soundcloud%253Atracks%253A'+song.id+'&color=%23b98042&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false&show_artwork=false';
 const g=guest={i,song,box,status:box.querySelector('small'),events:[],ready:false,playing:false};
 const [retry,fold,stop]=box.querySelectorAll('button');
 retry.onclick=()=>startGuest(i);fold.onclick=()=>{box.style.visibility='hidden';menuShow()};stop.onclick=()=>stopGuest();
 box.style.visibility='hidden';box.appendChild(frame);stage.appendChild(box);menuShow();
 g.prompt=setTimeout(()=>{if(!g.playing&&g.ready)revealWidget(g)},4200);
 streamStatus(g,'正在连接音源…');$('by').textContent='正在连接 SoundCloud…';
 function unavailable(){
  if(guest!==g||g.playing)return;
  stopGuest();menuShow();
  toast('原版在线音源无法连接，已切回「'+tracks[s.track][0]+'」',3800);
  startSound()
 }
 g.timeout=setTimeout(()=>{if(guest!==g||g.playing)return;
  if(g.ready){streamStatus(g,'轻点下方播放键');revealWidget(g);g.timeout=setTimeout(unavailable,6500)}else unavailable()
 },7500);
 loadWidget().then(Widget=>{
  if(guest!==g)return;
  if(!Widget){unavailable();return}
  const player=g.player=Widget(frame);
  function on(key,fn){
   const event=Widget.Events[key];if(!event)return;
   g.events.push(event);player.bind(event,data=>{if(guest===g)fn(data)})
  }
  on('PLAY',()=>{
   if(g.playing)return;
   music.pause();g.failed=false;g.playing=true;clearTimeout(g.prompt);burst=1;clearTimeout(g.timeout);clearTimeout(g.collapse);
   streamStatus(g,'正在播放 · '+song.artist);
   g.collapse=setTimeout(()=>{if(g.playing)box.style.visibility='hidden'},1800)
  });
  on('PLAY_PROGRESS',data=>{
   if(!g.playing||!Number.isFinite(data?.currentPosition))return;
   const sec=Math.floor(data.currentPosition/1000);
   if(sec===g.elapsed)return;
   g.elapsed=sec;
   $('by').textContent=song.artist+' · SoundCloud · '+fmt(sec)
  });
  on('PAUSE',()=>{g.playing=false;clearTimeout(g.collapse);streamStatus(g,'已暂停')});
  on('FINISH',()=>{
   g.playing=false;box.style.visibility='hidden';streamStatus(g,'已播完');
   if(!carolPlaying()||s.loop===3)return;
   if(s.loop===1){player.seekTo(0);player.play()}else nextInList()
  });
  on('ERROR',()=>{g.playing=false;unavailable()});
  on('READY',()=>{
   g.ready=true;g.failed=false;player.setVolume(Math.round(s.volume*100));
   if(!g.playing){streamStatus(g,'如未响起，轻点下方播放键');player.play();clearTimeout(g.prompt);g.prompt=setTimeout(()=>{if(!g.playing)revealWidget(g)},3500)}
  })
 })
}
function spinExtra(i){
 closePanel();
 if(i&&guest?.i===i-1){if(!guest.ready){startGuest(i-1);return}streamToggle();return}
 if(i){s.movie=false;startGuest(i-1)}
 else{
  pickSong(secretTrack);menuShow(false)
 }
 if(hold.open<.5){s.moving=s.visibleCar=true;s.movie=false;releaseEnd();lens.free=false;lens.focus=0;changeEffect(-1);reprise(0)}
}
music.addEventListener('pause',()=>{if(guest)streamStatus(guest,guest.status.textContent)});
window.addEventListener('pagehide',stopGuest);
let holdCar,secretFromHold=false;
function carDown(e){
 clearTimeout(holdCar);secretFromHold=false;
 if(touches.size!==1||hold.open<.5&&film.body<.75||!s.visibleCar||fx===4)return;
 let [x,y]=worldHit(e.clientX,e.clientY),b=drivingBox||car;
 if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h){
  holdCar=setTimeout(()=>{if(dragDist<12&&touches.size===1){secretFromHold=true;hiddenMenu()}},680)
 }
}
canvas.addEventListener('pointerdown',carDown);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointercancel',()=>clearTimeout(holdCar));
function topTap(x,y){
 if(hold.open>.5&&s.mode&&hold.age<12)return false;
 if(!s.mode&&dome.star&&fx===-1&&!showFire&&!showNumber)return Math.hypot(x-dome.star[0],y-dome.star[1])<max(32,H*.054);
 if(hold.open>.5&&hold.frame)return Math.hypot(x-(s.mode?W*.5:hold.frame.x+hold.frame.w*.678),y-H*(s.mode?.403:.075))<max(46,H*.093);
 if(fx!==-1||film.tree<.89||showNumber||showFire)return false;
 return Math.hypot(x-cx,y-(cy-R*(s.mode?.05:.514)))<max(37/lens.z,R*(s.mode?.166:.109))
}
if(s.mode&&openingShot==='clock'){s.clock=1;reprise(9.4)}
if(!s.mode&&openingShot==='lake'){reprise(9.85)}
if(s.mode&&openingShot==='midnight'){s.clock=1;reprise(9.4);launchBell('test')}

// An optional single, user-started screening. It never changes the default live clock mode.
function throughTick(){
 const dt=t-through.from;
 if(through.mode===1){
  if(s.mode||fx!==-1||lens.free||lens.focus||s.scene!==0||s.movie){through.mode=0;stage.classList.remove('interlude');return}
  if(dt>30.5&&!stage.classList.contains('interlude'))stage.classList.add('interlude');
  if(dt>31.53){
   through.mode=2;through.from=t;switchMode(1);menuShow(false)
  }
 }else if(through.mode===2){
  if(dt>.32)stage.classList.remove('interlude');
  if(!s.mode||hold.locked||fx!==-1||lens.free||lens.focus||s.movie){through.mode=0;stage.classList.remove('interlude');return}
  if(dt>13.8){
   through.mode=0;
   if(!yearFired)launchBell('test')
  }
 }
}
if(openingShot==='full'){
 s.mode=0;s.scene=0;s.moving=s.visibleCar=true;s.clock=1;s.weather=1;s.movie=false;
 lens.focus=1;locationUI();titles();menuShow(false);$('watch').hidden=false;
 $('watch').onclick=()=>{
  $('watch').hidden=true;reprise();lens.focus=0;changeEffect(-1);menuShow(false);pickSong(1,true);
  through.from=t;through.mode=1
 }
}
// The short link opens on the lake. Start both sound and choreography on one tap.
if(openingShot==='fireworks'&&!incoming){
 s.visibleCar=true;s.movie=false;s.mode=0;stale=true;lens.focus=1;titles();menuShow(false);
 const play=$('watch');
 play.innerHTML=icon('burst')+'点亮烟花';play.hidden=false;
 play.onclick=()=>{
  play.hidden=true;
  if(!wall)wall=performance.now()/1000;
  fireShow()
 }
}

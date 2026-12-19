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
function nightTabs(){
 const gala=!!s.mode&&clockShow.kind==='gala';
 for(const [id,on] of [['xmas',!s.mode],['new',!!s.mode&&!gala],['gala',gala]]){
  const b=$(id);if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',on)
 }
}
function playGala(){
 if(!s.mode)switchMode(1);
 if(Math.abs(endYear-Date.now())<15000&&s.clock&&!yearFired){countToNewYear();if(clockShow.kind==='live')return}
 if(clockShow.kind==='live'&&hold.age<23)return;
 launchBell('gala',true);nightTabs()
}
function titles(){
$('show').innerHTML=icon('burst')+(s.mode?'跨年倒计时':'烟花秀');
canvas.setAttribute('aria-label',(s.visibleCar?(paints.find(a=>a[1]===s.paint)?.[0]||'自选车色')+' SU7 与':'')+(s.mode?'跨年倒计时与金色 2027':'星光圣诞树')+'。左右拖动环视 360°，双指缩放，轻触天空放烟花。');
$('heading').textContent=s.custom[s.mode]||(s.mode?'Happy New Year':'Merry Christmas');$('wish').textContent=s.wish[s.mode]+(s.names[s.mode]?'  ·  '+s.names[s.mode]:'');nightTabs();
$('heading').classList.toggle('cn',/[一-鿿]/u.test($('heading').textContent));fitTitle()}
function changeEffect(id,auto=false){releaseEnd();if(fx===id&&id!==-1)id=-1;if(id>=0){lens.free=false;lens.focus=0}fx=id;freezeAge=0;fxAuto=auto;fxStart=t;showStart=-40;burst=1;zoomAim=1;orbitReset();
$('leave').classList.toggle('active',id>=0);$('effects').innerHTML=icon('spark')+(id>=0?'特效中':'特效');if(id===-1)start=t-.95;if(!auto&&id>=0)toast(fxNames[id],1250)}
function fireShow(){lens.focus=0;lens.free=false;closePanel();changeEffect(-1);menuShow(false);showStart=wall;launch=wall;shells.length=0;zoomAim=1;$('leave').classList.add('active');if(music.paused)startSound()}
function goScene(i,manual=true){releaseEnd();s.scene=(i+scenes.length)%scenes.length;swapped=t;driveFrom=t;burst=1;stale=true;locationUI();if(manual){s.movie=false;reprise(0);closePanel()}save()}
function enterCountdown(){
 if(Date.now()>=endYear){freezeEnd();return}
 returnToClock();
 if(endYear-Date.now()<=15000)launchBell('live')
}
function returnToClock(){
 s.clock=1;s.mode=1;closePanel();s.movie=false;changeEffect(-1);lens.free=false;lens.focus=0;reprise(9.4);titles();menuShow(false);save()
}
function switchMode(v){if(s.mode===v){if(v&&hold.open) returnToClock();return}s.mode=v;stale=true;reprise();lens.free=false;lens.focus=0;titles();changeEffect(-1);start=t-.42;swapped=t;pickSong(v?3:1,!music.paused);save()}
function resetView(){reprise();lens.focus=0;lens.free=false;s.movie=false;zoomAim=1;pitch=0;spin=yaw=0;changeEffect(-1);start=t;menuShow();closePanel()}
function btn(cmd,label,k='',v='',cls='soft'){return '<button class="'+cls+'" data-cmd="'+cmd+'" data-v="'+v+'">'+(k?icon(k):'')+label+'</button>'}
function toggle(id,name,on){return '<button class="row" data-cmd="'+id+'" aria-pressed="'+!!on+'">'+name+'<i class="chip '+(on?'yes':'')+'"></i></button>'}
function options(cmd,items,v){return '<div class="opts">'+items.map((x,i)=>btn(cmd,x,'',i,i===v?'sel':'')).join('')+'</div>'}
const label=str=>'<div class="label">'+str+'</div>';
function placeMenu(){panel('切换场景','<div class="tiles">'+scenes.map((k,i)=>'<button data-cmd="scene" data-v="'+i+'" aria-pressed="'+(i===s.scene)+'"><img src="img/'+i+'.webp" alt=""><span>'+k+'</span></button>').join('')+'</div><div class="pair">'+btn('modecar',s.rear?'切至车头':'切至车尾','reset')+btn('movie',s.movie?'停止巡游':'音乐巡游','film','','solid')+'</div>',true)}
listen('xmas',()=>switchMode(0));listen('new',()=>s.mode&&clockShow.kind==='gala'?returnToClock():switchMode(1));listen('gala',playGala);listen('back',()=>goScene(s.scene-1));listen('forward',()=>goScene(s.scene+1));listen('places',placeMenu);
const playingList=()=>bonusOrder.includes(s.track)?bonusOrder:order;
function stepSong(n){
 const queue=playingList(),at=queue.indexOf(s.track);
 pickSong(queue[(at+n+queue.length)%queue.length])
}
function nextInList(){
 const queue=playingList();
 if(s.loop===2){
  const options=queue.filter(i=>i!==s.track);
  pickSong(options[Math.floor(rnd()*options.length)])
 }else if(s.loop===1)pickSong(s.track);
 else stepSong(1);
 if($('seek'))playlist();else if($('bonusList'))hiddenMenu()
}
let retryCount=0,tryAdvance=false;
music.addEventListener('playing',()=>{retryCount=0;tryAdvance=false});
music.addEventListener('error',()=>{
 if(!hasStarted||!music.error||music.error.code===1||tryAdvance)return;
 tryAdvance=true;
 const key=s.track;
 setTimeout(()=>{
  tryAdvance=false;
  if(key!==s.track||!music.error)return;
  if(++retryCount<playingList().length){toast('这首未能加载，正在切到下一首');stepSong(1)}
  else{retryCount=0;toast('音乐加载失败，请检查网络后重试')}
 },450)
});
music.onended=()=>{if(s.loop!==3)nextInList();else updateSong()};
listen('play',toggleSound);listen('next',()=>stepSong(1));listen('prev',()=>stepSong(-1));listen('leave',()=>changeEffect(-1));listen('show',()=>s.mode?(hold.open?returnToClock():enterCountdown()):fireShow());
const through={mode:0,from:0};
let hasStarted=false;
if(!incoming&&nightEntry==='fireworks'){s.mode=1;s.track=3}
function boot(){
titles();locationUI();resize();pickSong(s.track,false);if(document.fonts)document.fonts.ready.then(()=>fitTitle());window.addEventListener('resize',resize);window.addEventListener('hashchange',()=>location.reload())}
boot();

function playlist(){
let song=tracks[s.track],length=music.duration||cues[song[2]]?.d||0;

panel('歌单',('<div class="range"><button id="musicstate" class="round" aria-label="播放或暂停">'+icon(music.paused?'play':'pause')+'</button><small id="elapsed">'+fmt(music.currentTime)+'</small><input aria-label="播放进度" id="seek" type="range" step="0.1" min="0" max="'+length+'" value="'+(music.currentTime||0)+'"><small id="duration">'+fmt(length)+'</small></div>')+'<div class="range">'+icon('speaker')+'<input type="range" id="vol" aria-label="音量" value="'+s.volume+'" min="0" max="1" step=".01"></div><div class="sep"></div>'+
'<button class="hiddenSong" data-cmd="seventh" aria-label="第七颗星 · SU7 彩蛋菜单">'+icon('spark')+'<span class="stack"><b>第七颗星</b><small>SU7 彩蛋 · 3 首</small></span>'+icon('right')+'</button>'+
order.map(i=>{const [title,artist,key,img]=tracks[i];return '<button class="row song '+(i===s.track?'sel':'')+'" data-cmd="pick" data-v="'+i+'"><span class="artwork" style="background-image:url(img/'+img+'.webp)"></span><span class="stack"><b style="white-space:normal;line-height:1.25">'+enc(title)+'</b><small>'+artist+'</small></span><small>'+(cues[key]?fmt(cues[key].d):'')+'</small>'+icon(s.track===i&&!music.paused?'pause':'play')+'</button>'}).join('')+
('<div class="sep"></div>'+options('loop',['列表循环','单曲循环','随机播放','播完即停'],s.loop))+'<div class="pair">'+btn('credits','音乐与致谢','note')+'</div>');
$('vol').oninput=e=>{vol(e.target.value);};$('seek').oninput=e=>{if(music.readyState>0){music.currentTime=+e.target.value;$('elapsed').textContent=fmt(+e.target.value)}else music.preload='metadata'};listen('musicstate',toggleSound)
}
function credits(){panel('音乐与致谢','<p>《Seventh Star》《Afterglow》《Comet Run》和《Zero Hour》为本站原创。《Deck the Halls》《We Wish You a Merry Christmas》《Auld Lang Syne》为本站制作的传统曲目器乐版。以下四首录音均按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> 使用，经过 MP3 转码和节拍分析。</p>'+
['https://www.scottbuckley.com.au/library/electric-dreams/','https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100889','https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500080','https://www.scottbuckley.com.au/library/starfire/'].map((url,i)=>'<p><a href="'+url+'" target="_blank" rel="noopener">'+tracks[i][0]+'</a> by '+tracks[i][1]+'<br><small>CC BY 4.0 · '+([0,3].includes(i)?'www.scottbuckley.com.au':'incompetech.com')+'</small></p>').join('')+'<div class="sep"></div><p>20 英寸花瓣低风阻轮面取自小米汽车发布图（<a href="https://sports.sohu.com/a/844083322_121850794" target="_blank" rel="noopener">转载来源</a>），仅作外观展示。</p><p>灵感来自 <a href="https://zwxll.github.io/galaxy-christmas-tree/" target="_blank" rel="noopener">zwxll 的星河粒子圣诞树</a>。本页独立设计和实现，为非官方车主创作。车辆及场景为艺术化示意。</p><p>字体 <a href="type/script-licence.txt">Great Vibes</a>、<a href="type/jost-OFL.txt">Jost</a>　<a href="qr-license.txt">QR Code</a>　<a href="gesture/hand-license.txt">MediaPipe</a></p><div class="pair">'+btn('music','返回歌单')+'</div>')}
function colors(){return '<div class="colors">'+themes.map(([title,a,b],i)=>'<button data-cmd="palette" data-v="'+i+'" class="'+(i===(s.mode?s.yearTheme:s.theme)?'sel':'')+'"><i style="background:linear-gradient(135deg,'+a+','+b+');box-shadow:0 0 14px '+a+'45"></i>'+title+'</button>').join('')+'</div>'}
function effects(){
panel('星光特效','<div class="pair" style="margin:0 0 1em">'+btn('lensMenu','镜头与缩放','film')+btn('jump','银河落雪','spark',39.07,'solid')+'</div>'+label('天气')+options('weather',['晴夜','飘雪','夜雨'],s.weather)+label('粒子光色')+colors()+label('粒子形态')+'<div class="tiles">'+fxNames.map((title,i)=>'<button data-cmd="effect" data-v="'+i+'" aria-pressed="'+(fx===i)+'"><canvas width="316" height="175" id="thumb'+i+'"></canvas><span>'+title+'</span></button>').join('')+'</div><div class="pair">'+btn('reset','恢复主画面','reset')+btn('movie',s.movie?'停止巡游':'音乐巡游','film','','solid')+'</div><p>轻点夜空绽放烟花，拖动旋转，双指缩放。轻点或横滑车身切换前后视角。</p>',true);
fxNames.forEach((_,i)=>{let g=$('thumb'+i).getContext('2d');g.globalCompositeOperation='lighter';glow(g,158,82,140,pal[4],.62,92);let rand=seed(340);
if(i===4){lampLine(g,{x:24,y:49,w:268},1,1.1);return}
if(i===5&&crystalSheet){g.drawImage(crystalSheet,100,12,116,116);return}
for(let j=0;j<1000;j++){let [x,y,z]=morph(verts[j],j,i);if(i===6){x=rand()*1.8-.9;y=sin(6*x)*.092+rand()**3*.25-.04}if(i===5){let b=j%6*TAU/6;let d=rand()*.32;x=cos(b)*d+rand()*.045;y=sin(b)*d+rand()*.045}
if(i===3){x*=.61;y*=.51}g.fillStyle=color(j%6?pal[1]:pal[3],rand()*.85);g.fillRect(153+159*x,65+133*y,1.9,1.9)}
for(let j=0;j<18;j++)star(g,rand()*314,rand()*120,rand()*9,pal[3],.65);
})}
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
function help(){panel('操作指南','<p>轻点左下角歌名打开歌单，进入「第七颗星」选择彩蛋。也可以长按车身打开这个菜单。可在「镜头」里选「点亮圣诞树」，欣赏金鸡湖的节日夜景。点屏幕下方的地名，切换九个场景。音乐巡游会自动换景和编排特效。</p><p>单指左右拖动可环视 360°，上下拖动可改变视角，双指或滚轮缩放，轻点或横滑车身切换前后视角。点「改祝福」或画面标题，输入你自己的文字，轻触夜空依次绽放牡丹、心形、双环、冰花、垂柳、星环和五角星烟花。进入全屏或停留片刻后，菜单会自动隐藏。轻触空白处唤回菜单。</p><p>「跨年烟花」可随时从头观看烟花秀。「跨年夜」按北京时间迎接 2027。点「返回时钟」回到湖畔。轻点「跨年倒计时」查看北京时间倒计时，镜头里的「祝福烟花秀」可展示自定义文字。照片仅保存在本机，点照片可放大或放回。</p><p>电脑快捷键　空格暂停旋转，M 播放音乐，N 切歌，X 星河，F 全屏，H 沉浸，R 重播，Esc 返回。</p><div class="pair">'+btn('settings','返回设置')+'</div>')}
function setWish(){s.wish[s.mode]=$('editWish').value.trim();s.custom[s.mode]=$('editHead').value.trim();s.fire[s.mode]=$('editFire').value.trim()||(s.mode?'2027':'圣诞快乐');s.names[s.mode]=$('editName').value.trim();if(s.mode)s.welcome=$('editWelcome').value.trim()||'欢迎来到';titles();save();closePanel()}
let idleMenu=0;
function menuShow(show=true){
clearTimeout(idleMenu);stage.classList.toggle('off',!show);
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
case 'restoreZoom':screenLens.reset();closePanel();break;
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
case 'modecar':if(s.mode&&hold.open)returnToClock();if(fx===4)changeEffect(-1);s.rear=!s.rear;s.visibleCar=true;flash=t;driveFrom=t;closePanel();break;
case 'effect':s.movie=false;closePanel();changeEffect(i);break;
case 'movie':s.movie=!s.movie;lens.free=false;lens.focus=0;closePanel();changeEffect(-1);if(s.movie){lastShot=wall;if(music.paused)startSound();toast('音乐巡游已开启，场景将随音乐切换')}else toast('已停止巡游');break;
case 'bell':enterCountdown();break;
case 'palette':s[s.mode?'yearTheme':'theme']=i;pal=themes[i];stale=true;burst=1;save();effects();break;
case 'quality':dome.small=false;dome.load=1;s.quality=i;level=i===0?4:i===2?0:2;slow=0;resize();settings();break;
case 'weather':
 s.weather=i;hold.snowfall=false;
 if($('panelTitle').textContent==='星光特效'){closePanel();menuShow(false)}
 else settings();
 break;
case 'loop':s.loop=i;playlist();break;
case 'pick':if(i===s.track)toggleSound();else pickSong(i);closePanel();break;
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
case 'clear':photoList=[];storePhotos();gallery();break;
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


let albumRead=false;
function gallery(){
 if(!albumRead){
  albumRead=true;
  restorePhotos().then(()=>{if($('panelTitle').textContent==='星光相册'&&!$('curtain').hidden)gallery()})
 }
 panel('星光相册',photoList.length?'<div class="albumgrid">'+photoList.map(({img},i)=>'<button data-cmd="view" data-v="'+i+'" aria-label="查看照片 '+(i+1)+'"><img alt="" src="'+enc(img.src)+'"><i data-erase="'+i+'">×</i></button>').join('')+'</div>':'<p>可以在这里收藏旅途照片，轻点缩略图全屏查看。照片不参与动画和特效。</p>',
false);let div=$('inside');div.insertAdjacentHTML('beforeend','<div class="pair">'+btn('select','添加照片','plus')+(photoList.length?btn('erase','清空'):btn('sample','体验示例'))+'</div>'+'<p>已选 '+photoList.length+' / 25 张。照片仅保存在当前设备，不会出现在动画里。分享链接不含照片。</p>');
div.querySelectorAll('.pair button').forEach(b=>b.onclick=()=>command(b.dataset.cmd,b.dataset.v));div.querySelectorAll('[data-erase]').forEach(b=>b.onclick=e=>{e.stopPropagation();photoList.splice(+b.dataset.erase,1);storePhotos();gallery()})}
function photoImg(url){return new Promise((ok,no)=>{let img=new Image();img.onload=()=>ok({img});img.onerror=no;img.src=url})}
function dbPhotos(){return new Promise((ok,no)=>{let v=indexedDB.open('nightAlbum',1);v.onupgradeneeded=()=>v.result.createObjectStore('album');v.onerror=no;v.onsuccess=()=>ok(v.result)})}
async function storePhotos(){let arr=photoList.map(p=>p.img.src);try{let db=await dbPhotos(),tx=db.transaction('album','readwrite');tx.objectStore('album').put(arr,'mine');tx.onerror=()=>toast('当前环境仅能暂存照片');tx.oncomplete=()=>db.close()}catch{toast('当前环境仅能暂存照片')}}
async function restorePhotos(){
 if(incoming)return;
 try{
  const db=await dbPhotos();
  const saved=await new Promise((done,fail)=>{
   const r=db.transaction('album').objectStore('album').get('mine');
   r.onsuccess=()=>done(r.result||[]);r.onerror=()=>fail(r.error)
  });db.close();
  const items=await Promise.all(saved.map(x=>photoImg(x).catch(()=>null)));
  if(!photoList.length)photoList=items.filter(Boolean)
 }catch{}
}
async function samplePhotos(){photoList=await Promise.all([0,1,3,4,7].map(i=>photoImg('img/'+i+'.webp')));gallery()}
function focusPhoto(i){if(!photoList[i])return;$('zoomPhoto').querySelector('img').src=photoList[i].img.src;$('zoomPhoto').hidden=false}
listen('zoomPhoto',()=>$('zoomPhoto').hidden=true);listen('photos',gallery);
$('imagePick').onchange=async e=>{let skipped=0;for(let f of [...e.target.files]){if(photoList.length===25){skipped++;continue}let url=URL.createObjectURL(f);try{const {img}=await photoImg(url),scale=min(1,1100/max(img.width,img.height)),a=surface(img.width*scale,img.height*scale);a.getContext('2d').drawImage(img,0,0,a.width,a.height);photoList.push(await photoImg(a.toDataURL('image/jpeg',.87)))}catch{skipped++}finally{URL.revokeObjectURL(url)}}e.target.value='';storePhotos();gallery();if(skipped)toast(skipped+' 张因数量或格式限制未能添加')};
function share(){let qr=qrcode(0,'M');qr.addData(shareUrl());qr.make();panel('分享这一夜','<img class="qr" alt="当前场景和祝福的分享二维码" src="'+qr.createDataURL(5,20)+'"><p>扫码打开当前节日、场景、车漆、粒子配色、内置曲目和祝福。链接含文字与署名，不含照片和隐藏歌单。</p><div class="pair">'+btn('copy','复制链接','share')+btn('poster','保存海报','photo','','solid')+'</div><p>分享链接直接包含设置，没有云端副本。已发出的链接无法远程撤回。</p>')}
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
panel('星夜海报','<img id="poster" alt="星夜海报预览"><div class="pair">'+btn('download','保存到设备','photo','','solid')+'</div><p>海报会保留当前场景和文字。若车机不支持下载，可在手机上长按图片保存。</p>',true);$('poster').src=a.toDataURL('image/jpeg',.96)}
function downloadPoster(){let a=document.createElement('a');a.href=$('poster').src;a.download='MidnightDrive.jpg';a.click()}
listen('share',share);
const touches=new Map();let dragDist=0,startX=0,startY=0,dist0=0;
function gap(){let [a,b]=Array.from(touches.values());return Math.hypot(a.x-b.x,a.y-b.y)}
let grabCar=false,wasPinch=false;
canvas.onpointerdown=e=>{
 if(!touches.size){
  const [x,y]=worldHit(e.clientX,e.clientY),b=drivingBox||car;
  grabCar=s.visibleCar&&!(hold.open&&s.mode)&&fx!==4&&x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h;
  wasPinch=false
 }else{grabCar=false;wasPinch=true;clearTimeout(holdCar)}
 dome.velocity=0;dome.tour=null;dome.manual=wall;dome.last=performance.now();canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===1){dragDist=0;startX=e.clientX;startY=e.clientY}else{dist0=gap();dragDist=99}};
canvas.onpointermove=e=>{let p=touches.get(e.pointerId);if(!p)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;dragDist+=abs(dx)+abs(dy);
if(dragDist>8)clearTimeout(holdCar);if(touches.size>1){let d=gap(),[u,v]=Array.from(touches.values());zoomBy(d/max(1,dist0),(u.x+v.x)/2,(u.y+v.y)/2,dx/2,dy/2);dist0=d}else if(dragDist>4){if(grabCar){if(abs(e.clientX-startX)>max(28,min(80,W*.067))){s.rear=!s.rear;driveFrom=flash=t;save();grabCar=false;wasPinch=true}}else if(screenLens.active)zoomBy(1,p.x,p.y,dx,dy);else if(!wasPinch)orbitDrag(dx,dy)}};
canvas.onpointercancel=e=>touches.delete(e.pointerId);
canvas.onpointerup=e=>{clearTimeout(holdCar);if(performance.now()-dome.last>70)dome.velocity=0;touches.delete(e.pointerId);if(wasPinch||dragDist>8||secretFromHold)return;let [x,y]=worldHit(e.clientX,e.clientY);
if(topTap(x,y)){hiddenMenu();return}if(stage.classList.contains('off')){menuShow();if(y<H*.59&&wall-showStart>18)rocket(x,y,0,1.38);return}
let box=drivingBox||car;if(s.mode&&hold.open>.5&&x>box.x&&x<box.x+box.w&&y>box.y&&y<box.y+box.h){enterCountdown();return}
if(s.visibleCar&&(hold.open>.5||film.body>.8)&&fx!==4&&x>box.x&&x<box.x+box.w&&y>box.y+box.h*.19&&y<box.y+box.h){s.rear=!s.rear;flash=t;driveFrom=t;save();return}
rocket(x,y,0,s.mode?1.96:1.25);menuShow(false);tip=wall};
canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0014),e.clientX,e.clientY)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('zoomPhoto').hidden)$('zoomPhoto').hidden=true;else if(!$('curtain').hidden)closePanel();else if(stage.classList.contains('off'))hideUI();else changeEffect(-1);return}
if(e.target.tagName==='INPUT'||!$('curtain').hidden||e.metaKey||e.ctrlKey)return;
let f={'+':()=>screenLens.zoom(1.24),'=':()=>screenLens.zoom(1.24),'-':()=>screenLens.zoom(1/1.24),'0':screenLens.reset,d:monitorOrbit,' ':()=>s.rotate=!s.rotate,'x':()=>changeEffect(0),g:gallery,n:()=>stepSong(1),m:toggleSound,h:hideUI,r:resetView,f:()=>full(),i:resetView,arrowleft:()=>goScene(s.scene-1),arrowright:()=>goScene(s.scene+1)}[e.key.toLowerCase()];if(f){e.preventDefault();f()}});
let cameraActive=false,detector=null,camTick,liveStream;
function cameraInfo(){panel('摄像头手势','<p>张开手掌散开星河，握拳复原。捏合拇指和食指点亮烟花。依次伸出三、二、一根手指启动烟花。</p><p>手部识别在本机运行。需要前置摄像头和网页相机权限。部分车机无法提供相机画面，可直接触控。</p><div class="pair">'+btn('camOn','开启手势','','','solid')+'</div>')}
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
if(pin&&!pinching)rocket(x,y);
pinching=pin;
if(pin){msg('捏合');return}
if(n!==prev){prev=n;duration=0}if(++duration===4){msg(n===4?'张掌':n===0?'握拳':n+' 指');if(n===4&&fx!==0)changeEffect(0);if(!n)changeEffect(-1);
if(wall-lastHand>3)hist='';lastHand=wall;hist=(hist+n).slice(-3);if(hist==='321'){fireShow();hist=''}}
if(n===4)yaw=lerp(yaw,(.5-pt[9].x)*4,.13)
}catch{stopCamera();toast('手势不可用，已恢复触控')}} ,95)
}catch{stopCamera();toast('当前相机或手势模型不可用，可继续触控操作。',3500)}}
listen('stopCam',stopCamera);window.addEventListener('pagehide',stopCamera)

function paintMenu(){
titles();
let selected=paints.findIndex(a=>a[1]===s.paint);
panel('车漆与轮毂','<div class="carColors colors">'+paints.map(([title,b],i)=>'<button data-cmd="color" data-v="'+i+'" class="'+(i===selected?'sel':'')+'" aria-pressed="'+(i===selected)+'"><i style="--clr:'+(b||'#b8b9b8')+'"></i>'+title+'</button>').join('')+'</div><label class="row customPaint">自定义车漆<input type="color" id="pickColor" aria-label="自定义车身颜色" value="'+(s.paint||'#b8b9b8')+'"></label>'+label('轮毂')+'<div class="pair wheels">'+[0,1,2].map(j=>btn('rim','<canvas width="110" height="110" id="rim'+j+'"></canvas>'+['19″ 黑银低风阻','银色双辐','20″ 花瓣低风阻'][j],'',j,s.rim===j?'solid':'soft')).join('')+'</div><div class="pair">'+btn('color','恢复雅灰','reset',0)+btn('paintEnd','完成','','','solid')+'</div>');
$('panel').classList.add('paints');drawRimOptions();
$('pickColor').oninput=e=>{s.paint=e.target.value;s.visibleCar=true;document.querySelectorAll('.carColors button').forEach(b=>{b.classList.remove('sel');b.setAttribute('aria-pressed','false')});save()}}
listen('paint',paintMenu);

// All songs, including the hidden queue, use the very same player and local MP3s.
function hiddenMenu(){
 clearTimeout(holdCar);menuShow();hintUntil=t;
 const cards=bonusOrder.map((i,j)=>{
  const [title,artist,key]=tracks[i];
  const playing=i===s.track&&!music.paused;
  return '<button class="hiddenSong" data-cmd="ep" data-v="'+i+'">'+icon('note')+
   '<span class="stack"><b>'+title+' · '+['第七颗星','余晖','彗星'][j]+'</b><small>Midnight Drive　'+fmt(cues[key].d)+'</small></span>'+icon(playing?'pause':'play')+'</button>'
 }).join('');
 panel('第七颗星','<button class="row" data-cmd="music" style="color:var(--ice);justify-content:flex-start;min-height:2.8em">'+icon('left')+'返回歌单</button><div id="bonusList">'+cards+'</div><p>轻点曲目播放。'+['三首彩蛋将依次循环播放。','当前为单曲循环。','当前为随机播放。','当前为播完即停。'][s.loop]+'</p>')
}
function spinExtra(i){
 closePanel();
 if(!bonusOrder.includes(i))return;
 if(s.track===i){toggleSound();return}
 s.movie=false;pickSong(i);menuShow(false)
}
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
   if(!yearFired)enterCountdown()
  }
 }
}

// No animation timer or sound runs under the cover. Only a deliberate tap starts the first frame.
const gate=$('gate');
function openNight(){
 if(hasStarted)return;
 hasStarted=true;s.movie=false;s.moving=s.visibleCar=true;
 if(openingShot==='full'){s.mode=0;s.scene=0;s.clock=1;s.weather=1;through.mode=1;through.from=0;locationUI();titles()}
 resetView();menuShow(false);wall=lastFrame=t=0;film.origin=0;stale=true;
 gate.classList.add('started');gate.disabled=true;stage.inert=false;
 document.body.classList.remove('waiting');
 setTimeout(()=>{gate.remove()},940);
 if(music.error)pickSong(s.track,false);startSound();
 if(!incoming&&nightEntry==='fireworks')playGala();
 requestAnimationFrame(render)
}
gate.addEventListener('click',openNight);
document.addEventListener('keydown',e=>{
 if(hasStarted)return;
 e.stopImmediatePropagation();if([' ','Enter'].includes(e.key)){e.preventDefault();openNight()}
},true);
function firstStar(){
 if(hasStarted)return;
 const a=$('galaxy'),g=a.getContext('2d'),d=min(1.55,devicePixelRatio||1,2130/W),u=min(W,H),r=seed(724);
 a.width=W*d;a.height=H*d;g.scale(d,d);
 const sky=g.createRadialGradient(.5*W,.43*H,0,.5*W,.4*H,.78*max(W,H));
 sky.addColorStop(0,'#132746');sky.addColorStop(.42,'#08142c');sky.addColorStop(1,'#01030a');g.fillStyle=sky;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='lighter';
 for(let i=0;i<120;i++){
  let v=r(),w=r()-.5;
  glow(g,W*v,H*(.42+.27*sin(5*v+1.2)+w*.33),u*(.065+r()*.18),i%3?'#3668be':'#9670aa',.019+r()*.035)
 }
 for(let i=0;i<4100;i++){
  let v=r(),l=r(),x=v*W,y=(i%3?r():.42+.27*sin(5*v+1.2)+(r()+r()-1)*.24)*H;
  let rad=.45+l*l*1.12;
  g.fillStyle=color(i%6?'#c0dbff':'#ffce87',(.13+r()*.61)*(.47+.51*l));g.fillRect(x,y,rad,rad);
  if(l>.984)star(g,x,y,3+r()*10,i%2?'#b6defe':'#ffda93',.54)
 }
 for(let j=0;j<2;j++)for(let i=0;i<3700;i++){
  let v=r(),q=v-.5,spread=(r()+r()+r()-1.5)*(.012+.104*abs(q));
  let y=H*((j?.736:.923)+(.098+j*.11)*sin(v*4.5+(j?1.7:-.26))+spread);
  let light=r()**3;
  g.fillStyle=color(j?'#6fbaff':'#f5ba62',(.21+.69*light)*(.14+1.58*abs(q)));
  g.fillRect(v*W,y,.6+light,.6+light);
  if(light>.974)star(g,v*W,y,r()*11,j?'#8cd4ff':'#ffcf74',abs(q)*1.35)
 }
 glow(g,W*.5,H*.4,u*.142,'#ffc972',.34);glow(g,W*.5,H*.4,u*.37,'#ffcf74',.41,.94);
 glow(g,W*.5,H*.4,u*.038,'#fff0bb',.84)
}
firstStar();window.addEventListener('resize',firstStar);

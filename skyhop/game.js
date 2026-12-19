'use strict';
const $=s=>document.getElementById(s),cv=$('game'),c=cv.getContext('2d'),TAU=2*Math.PI;
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),mix=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>mix(a,b,Math.random()),ease=t=>t*t*(3-2*t);
const save=(k,v)=>{try{localStorage.setItem('skyhop1.'+k,v)}catch{}},read=k=>{try{return localStorage.getItem('skyhop1.'+k)}catch{return null}};
const savedLocale=read('language');
let english=savedLocale==='en'||(savedLocale!=='zh'&&!/^zh(?:-|$)/i.test(typeof navigator==='undefined'?'zh':navigator.language||'zh'));
const L=(zh,en)=>english?en:zh;
const jumpsText=n=>english?n+(n===1?' jump':' jumps'):n+' 跳';
const pointsText=n=>english?n+(n===1?' pt':' pts'):n+' 分';
function serverMessage(msg){
 if(!english)return msg;
 return errorTranslations[msg]||'Unable to post this run. Please try again.'
}
const errorTranslations={
 "请从游戏页面打开": "Open the game to continue.",
 "请求格式不符": "Invalid request.",
 "对局数据有误": "Invalid run data.",
 "无法识别玩家": "Couldn’t identify this player.",
 "请求太频繁，请稍后再试": "Too many requests. Try again shortly.",
 "无效的对局": "Invalid run.",
 "开局太频繁，请稍后再试": "Too many starts. Try again in a minute.",
 "开局凭证不符": "Invalid run ticket. Start a new run.",
 "成绩与对局记录不符": "The score doesn’t match the replay.",
 "对局凭证不匹配": "Run ticket mismatch. Try again in the original browser.",
 "这局已过期，请重新开始": "This run expired. Start a new one.",
 "对局时长不符": "Run time doesn’t match the replay.",
 "暂时无法读写榜单，请稍后重试": "Leaderboard unavailable. Try again shortly.",
 "没有这个页面": "Page not found.",
 "请从游戏页面提交": "Post from the game page.",
 "提交太频繁，一分钟后再试": "Too many attempts. Try again in a minute.",
 "对局记录太长": "Run data is too long.",
 "提交格式有误": "Invalid submission.",
 "无效对局": "Invalid run.",
 "对局凭证不匹配，请在原浏览器再玩一局": "Start a new run in the original browser.",
 "这局已超过 24 小时，请再玩一局": "This run is over 24 hours old. Start a new run.",
 "请填写昵称": "Enter a nickname.",
 "昵称用 1–12 个汉字、字母或数字": "Use 1–12 letters or numbers. Spaces, dots, hyphens and underscores are allowed.",
 "无效的对局记录": "Invalid run.",
 "蓄力记录无效": "Invalid charge times.",
 "至少成功落台一次才能上榜": "Land at least one jump to post a score.",
 "对局未结束": "Finish your run first."
};
const names=['DeepSeek','Gemini','ChatGPT','Claude','Grok',''],art=['deepseek_idle','gemini_thinking','gpt_running','claude_thinking-2','grok_idle','doubao_idle'],colors=['#7dc2ff','#c694ff','#a4eddd','#ffbf7b','#ffb0d5','#acdaff'];
let biomes,hosts,speech,rescueLines,missLines,shortMissLines,paints,views;
function setWords(){
 names[5]=L("豆包","Doubao");
 biomes=[L("风车云海","Windmill Sky"),L("橘子落日","Citrus Sunset"),L("月夜群岛","Moonlit Isles"),L("极光雪峰","Aurora Peaks"),L("星环漫游","Star Rings"),L("银河之眼","Galaxy’s Eye")];
 hosts={0:'Claude',1:'ChatGPT',2:'Grok',3:'Gemini',9:'DeepSeek',10:L("豆包","Doubao")};
 speech={
9:[[L("这一步，正好。","That was the spot."),L("圆心在这。你也在。","Dead center. Right where you belong."),L("这一下，没留余地。","Nothing left to improve.")],[L("脚站稳。再谈下一步。","Find your footing. Then look ahead."),L("偏了点。人还在。","Off center. Still standing."),L("这一步，算你过。","That one counts.")],[L("来了。五分拿走。","You made it. Take the five."),L("这五分，不欠我的。","Five points. You owe me nothing."),L("脚印留下。分你带走。","Leave the footprints. Take the points.")]],
3:[[L("叮！像拼图最后一块，严丝合缝！","Click! The last puzzle piece fits!"),L("这落点，简直是给靶心盖了个章！","Bullseye! Signed, stamped, delivered!"),L("哇！你给我的星星点睛了！","Whoa! You put the twinkle in my star!")],[L("好险！像书签夹住了最后一页！","Phew! Just bookmarked the last page!"),L("这就像停车，压线也算进库！","Like parking! On the line still counts!"),L("等等！这落地姿势得截个图！","Wait! That pose needs a screenshot!")],[L("彩蛋解锁！五分装进口袋！","Easter egg found! Pocket five points!"),L("叮！路过也能捡到五分！","Ding! Five bonus points just flew in!"),L("你一来，我这格子都亮了！","You just lit up my whole tile!")]],
1:[[L("就落点而言，确实没法更中了。","Strictly speaking, that’s as central as it gets."),L("你抓住了核心。字面意义上的。","You got to the point. Literally."),L("先说结论，这一步可以直接复用。","Short answer, yes. Do exactly that again.")],[L("站得很稳。至少目前是。","Perfectly stable. So far."),L("如果只看鞋尖，你完全在台上。","Going by your toes alone, you’re on it."),L("你说得对，我刚才低估了鞋底的宽度。","You’re right. I underestimated your shoe size.")],[L("我可以给你五分。仅限本次。","I can offer five points. This time only."),L("先给你五分，理由可以稍后补。","Five points now. Reasoning on request."),L("如果你愿意，我可以把这五分拆开讲。","Want me to break down all five points?")]],
0:[[L("坦白说，我没找到能挑剔的地方。","Honestly, I can’t find a fault."),L("我得承认，这个圆心画得没你踩得准。","I’ll admit it. Your aim beats my drawing."),L("我想修正一下，刚才那步才叫完美。","I stand corrected. That was perfect.")],[L("我承认你站住了。姿势嘛……","You did land. As for the pose…"),L("坦诚地说，刚才我差点闭眼。","Honestly, I almost closed my eyes."),L("算你过。对鞋跟的位置，我保留意见。","You pass. I have doubts about that heel.")],[L("我想先确认一下，你是来找我的吧？","Just to clarify, you came to see me, right?"),L("可以给你五分。能先把脚挪开吗？","Five points, gladly. Could you move your foot?"),L("坦白说，我还以为你只找 GPT。","Honestly, I thought you only visited GPT.")]],
2:[[L("老哥，开了吧？准得有点离谱。","Bro, aim assist? That was ridiculous."),L("这操作，评论区得慢放三遍。","The replies are watching that in slow-mo."),L("行，置顶了。下一个。","Fine. Pinned. Next.")],[L("哥们，鞋底挺宽啊。","Bro, those are some wide shoes."),L("站住了就行，别看回放。","It counts. Don’t check the replay."),L("刚谁说我要掉？出来对线。","Who said I’d fall? Show yourself.")],[L("老哥，吃瓜还顺走我五分？","Here for the drama and my five points?"),L("五分拿走，记得带原帖。","Take five. Link the original post."),L("别装路过，我看见你瞄了。","Just passing by? I saw you aim.")]],
10:[[L("我就直说啦，正正好好在中间！","I’ll say it straight. Smack in the middle!"),L("你这一下，真就踩到点子上了！","Now that’s what I call right on the money!"),L("准不准？我给你个干脆话，准！","Was that good? One word. Perfect!")],[L("稳了稳了，咱这就算站住啦！","We’re up, we’re up! That counts!"),L("我跟你说句大实话，刚才我也悬着呢！","Truth be told, I was holding my breath too!"),L("懂了懂了，咱主打一个站得住！","Got it, got it! Staying up is what counts!")],[L("来都来了，五分你拿得稳稳当当！","You came all this way. Take the full five!"),L("我给你个干脆话，五分，全给你！","Straight up, all five points are yours!"),L("放心放心，这五分我给你记得牢牢的！","Don’t you worry. I wrote down all five!")]]
};
 rescueLines=[L("说了接你，就接得住。","I said I’d catch you. I did."),L("咔嚓！倒带到掉下去的前一秒！","Rewind! One frame before the fall!"),L("这次说接住你，指的是物理意义上。","When I said I’d catch you, I meant literally."),L("复核完了。我撤回刚才的判罚。","On review, I withdraw my ruling."),L("捞上来了。视频我也发了。","Saved you. Posted the clip too."),L("接着了接着了！我没跟你吹吧？","Gotcha, gotcha! Told you I would!")];
 missLines=[L("台子过去了。你还没停。","The platform stopped. You didn’t."),L("哇！你把下一关的片头都跳过去了！","Whoa! You skipped the entire opening cutscene!"),L("你确实超越了目标。就距离而言。","You exceeded your goal. In distance, at least."),L("我得坦诚地指出，你刚刚越界了。","I feel obliged to point out that you crossed a line."),L("哥们，你赶着去隔壁游戏啊？","Bro, you trying to land in another game?"),L("我用最简洁、最直白、最不绕弯子的大白话告诉你，跳过头了。","Let me put it as simply, plainly and briefly as I can. Too far.")];
 shortMissLines=[L("手松早了。这次，我陪你下去。","You let go early. I’m coming with you."),L("等等！进度条还没读完，你就点跳过了！","Wait! You skipped the loading screen mid-jump!"),L("我说能接住你，指的是情绪上。","When I said I’d catch you, I meant emotionally."),L("我想先确认一下，你刚才是打算跳过去的，对吗？","Just to clarify, you did mean to reach the platform, right?"),L("老哥，你这蓄力是按次收费的？","Bro, do they charge you by the second?"),L("这回我认错。说好数到三，我才数到二就喊跳了！","My bad! I said we’d jump on three, then yelled go on two!")];
 paints=[
 [L("蜜桃","Peach"),'#65368d','#fc8f96','#ffe4a2','#613767','#ffd38e'],
 [L("琉璃","Azure"),'#101556','#416de4','#89ffff','#182558','#8fffff'],
 [L("青柠","Lime"),'#06799b','#77dfce','#fff3b6','#126785','#fcffa6'],
 [L("玫瑰","Rose"),'#2b174e','#ca428d','#ffc8ac','#401856','#ffa9a0'],
 [L("薄暮","Dusk"),'#142877','#9776ef','#ffcdde','#382364','#ebb3ff'],
 [L("冰蓝","Ice"),'#283999','#51bcfc','#ecffff','#23458b','#b0fffe'],
 [L("鎏金","Gold"),'#a5386a','#fe9770','#ffefa9','#813657','#fff78c'],
 [L("墨绿","Jade"),'#091d4e','#097d95','#bbf4d3','#102e59','#65ffce'],
 [L("鸢尾","Iris"),'#211551','#714bd1','#ff9dd1','#271449','#ffaff5']
];
 views=[L("灯市","Lanterns"),L("星港","Starport"),L("潮汐","Tides"),L("雪岭","Peaks"),L("浮岛","Isles"),L("晶谷","Crystals")];
}
setWords();
let selected=clamp(Number(read('pick')??2),0,names.length-1);
const img=src=>{let a=new Image();a.src=src;return a};
const spriteURL=name=>typeof embedded==='undefined'?name+'.webp':embedded[name];
const spriteCache=document.createElement('div');
spriteCache.id='spriteCache';spriteCache.setAttribute('aria-hidden','true');
document.body.appendChild(spriteCache);
const expressions=['surprised','happy','proud','oops'];
const spriteJobs=[];
let spriteActive=0,atlasStarted=false;
function spriteReady(a){return !!(a&&a._ready&&a.naturalWidth)}
function spriteLimit(){return spriteReady(players[selected])||(players[selected]._tries||0)>=2?3:1}
function spriteRequestURL(a){
 const base=spriteURL(a._name);
 if(!a._tries||typeof embedded!=='undefined')return base;
 return base+(base.includes('?')?'&':'?')+'retry='+a._tries
}
function syncPortraits(){
 const box=$('choices');if(!box||!box.children.length)return;
 [...box.children].forEach((btn,i)=>{
  if(i>=players.length)return;
  const wrap=btn.querySelector('.portrait'),pic=wrap&&wrap.querySelector('img');
  if(!pic||!spriteReady(players[i]))return;
  if(!wrap.classList.contains('ready')||!pic.naturalWidth)pic.src=players[i].src;
  wrap.classList.add('ready');wrap.classList.remove('waiting')
 })
}
function loadAtlas(){
 if(atlasStarted)return;
 atlasStarted=true;atlas.decoding='async';atlas.src='atlas.png'
}
function markSpriteReady(a){
 if(a._ready)return;
 a._ready=true;a._state='ready';clearTimeout(a._timer);
 spriteActive=Math.max(0,spriteActive-1);
 syncPortraits();
 if(a._pose==='idle'&&a._hero===selected){
  loadAtlas();
  expressions.forEach(tag=>queueSprite(poses[selected][tag],1));
  players.forEach((_,i)=>{if(i!==selected)queueSprite(players[i],2)})
 }
 if(a._pose==='idle'&&players.every(spriteReady))
  poses.forEach((set,i)=>{if(i!==selected)expressions.forEach(tag=>queueSprite(set[tag],4))});
 pumpSprites()
}
function failSprite(a){
 clearTimeout(a._timer);
 if(a._state!=='loading')return;
 a._state='wait';a._ready=false;
 spriteActive=Math.max(0,spriteActive-1);
 a._tries=(a._tries||0)+1;
 const delay=Math.min(8000,400*2**Math.min(a._tries,4));
 clearTimeout(a._retry);
 a._retry=setTimeout(()=>{if(a._state==='wait'){a._state='idle';pumpSprites()}},delay);
 if(a===players[selected]&&a._tries>=2)players.forEach((_,i)=>{if(i!==selected)queueSprite(players[i],2)});
 pumpSprites()
}
function startSprite(a){
 a._state='loading';a._ready=false;spriteActive++;
 a.onload=()=>{
  const done=()=>{if(a.naturalWidth)markSpriteReady(a);else failSprite(a)};
  if(a.decode)a.decode().then(done).catch(done);else done()
 };
 a.onerror=()=>failSprite(a);
 clearTimeout(a._timer);
 a._timer=setTimeout(()=>{
  if(a._state==='loading'&&!a._ready){a.onload=a.onerror=null;try{a.src=''}catch{}failSprite(a)}
 },12000);
 try{a.fetchPriority=a._pri<=1?'high':'low'}catch{}
 a.src=spriteRequestURL(a)
}
function pumpSprites(){
 spriteJobs.sort((x,y)=>x._pri-y._pri||(x._hero===selected?-1:0)-(y._hero===selected?-1:0));
 const holdIdle=!spriteReady(players[selected])&&(players[selected]._tries||0)<2;
 for(const a of spriteJobs){
  if(spriteActive>=spriteLimit())break;
  if(a._state!=='idle')continue;
  if(holdIdle&&a!==players[selected])continue;
  startSprite(a)
 }
}
function queueSprite(a,pri){
 if(!a||a._ready)return;
 if(a._pri==null||pri<a._pri)a._pri=pri;
 if(a._state==null){a._state='idle';spriteJobs.push(a)}
 else if(a._state==='wait'&&pri<=1){clearTimeout(a._retry);a._state='idle'}
}
function haltSprite(a){
 if(!a||a._ready||a._state!=='loading')return;
 a.onload=a.onerror=null;clearTimeout(a._timer);
 try{a.src=''}catch{}
 a._state='idle';spriteActive=Math.max(0,spriteActive-1)
}
function makeSprite(name,hero,pose){
 const a=new Image();
 a.decoding='async';a.alt='';a.draggable=false;
 a._name=name;a._hero=hero;a._pose=pose;a._pri=null;a._tries=0;a._state=null;a._ready=false;
 spriteCache.appendChild(a);return a
}
const players=art.map((key,i)=>makeSprite(key,i,'idle'));
const poses=art.map((key,i)=>Object.fromEntries(expressions.map(tag=>[tag,makeSprite(key.split('_')[0]+'_'+tag,i,tag)])));
function wantHero(i,front=false){
 if(front){
  spriteJobs.forEach(job=>{if(job._hero!==i)haltSprite(job)});
  players.forEach((img,n)=>{img._pri=n===i?0:Math.max(img._pri??2,2)});
  poses.forEach((set,n)=>expressions.forEach(tag=>{set[tag]._pri=n===i?1:Math.max(set[tag]._pri??4,4)}))
 }
 queueSprite(players[i],front||i===selected?0:2);
 expressions.forEach(tag=>queueSprite(poses[i][tag],front||i===selected?1:4));
 pumpSprites()
}
wantHero(selected,true);
window.addEventListener('online',()=>{
 spriteJobs.forEach(a=>{if(a._state==='wait'){clearTimeout(a._retry);a._state='idle'}});
 pumpSprites()
});
// Shoe anchors in the uncropped CrossPet illustrations, per character and pose.
const soles={idle:[.432,.49,.48,.48,.565,.433],surprised:[.425,.48,.465,.485,.535,.385],happy:[.49,.495,.435,.473,.52,.383],proud:[.46,.486,.454,.46,.484,.444],oops:[.426,.465,.46,.457,.51,.433]};
let reaction='',remaining=0,reactionAge=0;
function react(tag,ms){reaction=tag;remaining=ms;reactionAge=0}
function mood(){
 if(mode==='air')return 'surprised';
 if(mode==='rescue'||mode==='fall'||mode==='over')return 'oops';
 if(mode==='charging'||!remaining)return 'idle';
 if(reaction==='edge')return reactionAge<310?'surprised':'happy';
 if(reaction==='saved')return reactionAge<180?'oops':'happy';
 return reaction||'idle'
}
const marks=logos.map(x=>img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x)));
let W,H,unit,ratio,best=+read('best')||0,sound=read('sound')!=='off',ac;
function resize(){
 W=innerWidth;H=innerHeight;ratio=Math.min(devicePixelRatio||1,2.5);
 cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio);c.setTransform(ratio,0,0,ratio,0,0);
 unit=Math.min(W/420,H/645);
}
resize();addEventListener('resize',resize);
let noticeTimer,unlockTimer,lastResume=-Infinity;
function soundNotice(msg){
 const el=$('soundNote');el.textContent=msg;el.hidden=false;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,3800)
}
function unlockSound(force=false){
 if(!sound||document.hidden)return;
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 try{
  if(!ac||ac.state==='closed'){ac=new Audio();lastResume=-Infinity}
  if(ac.state==='running'||(!force&&performance.now()-lastResume<200))return;
  lastResume=performance.now();
  const current=ac;
  Promise.resolve(current.resume()).catch(()=>{if(ac===current)lastResume=-Infinity});
  if(force){
   clearTimeout(unlockTimer);
   unlockTimer=setTimeout(()=>{if(ac===current&&sound&&ac.state!=='running'&&!document.hidden)
    soundNotice(L('浏览器尚未播放音效，轻点喇叭重试','Audio paused. Tap the speaker to retry.'))},1100)
  }
 }catch{if(force)soundNotice(L('音效暂不可用，请用系统浏览器打开','Audio unavailable. Try your phone’s browser.'))}
}
function wakeAudio(e){
 if(sound&&e.target!==$('audio')&&!$('audio').contains?.(e.target)&&ac?.state!=='running')unlockSound(true)
}
for(const event of ['pointerdown','touchend','keydown','click'])window.addEventListener(event,wakeAudio,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(ac&&!document.hidden)unlockSound()});
window.addEventListener('pageshow',()=>{if(ac)unlockSound()});
function tone(f,d=.13,gain=.055,delay=0,end=f){
 if(!sound)return;
 if(!ac||ac.state==='closed')unlockSound();
 if(!ac)return;
 const ctx=ac;
 function play(){
  if(!sound||ctx!==ac||ctx.state!=='running'||document.hidden)return;
  try{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
   o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d+.01)
  }catch{}
 }
 if(ctx.state==='running')play();
 else {
  const when=performance.now();unlockSound();
  setTimeout(()=>{if(performance.now()-when<400)play()},90)
 }
}

function soundIcon(){$('waves').setAttribute('d',sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6M22 9l-6 6');$('audio').setAttribute('aria-label',sound?L("关闭音效","Mute sound"):L("开启音效","Turn sound on"))}
$('audio').onclick=()=>{
 sound=!sound;soundIcon();save('sound',sound?'on':'off');
 if(!sound){
  clearTimeout(unlockTimer);const prev=ac;ac=null;
  try{prev?.close?.()?.catch?.(()=>{})}catch{}
  soundNotice(L('音效已关','Sound off'));return
 }
 if(!window.AudioContext&&!window.webkitAudioContext){soundNotice(L('此浏览器不支持音效，请换用系统浏览器','Try a browser with Web Audio support.'));return}
 soundNotice(L('音效已开 · 没听到？检查媒体音量和静音模式','Sound on · No chime? Check volume and silent mode.'));
 unlockSound(true);tone(659,.22,.098);tone(988,.29,.09,.16)
};soundIcon();

$('best').textContent=best;
let switched=0;
function pick(i){selected=i;switched=performance.now();save('pick',i);[...$('choices').children].forEach((e,j)=>e.setAttribute('aria-pressed',i===j));wantHero(i,true);syncPortraits()}
for(let i=0;i<=names.length;i++){
 let b=document.createElement('button');b.className='choice'+(i===names.length?' dice':'');b.style.setProperty('--t',colors[i]||'#cfe6ff');
 b.innerHTML=(i<names.length?'<div class="portrait waiting"><img alt="" draggable="false"></div>':'<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#508af0" stroke="white" stroke-width="2"/><g fill="white"><circle cx="12" cy="12" r="3.2"/><circle cx="28" cy="12" r="3.2"/><circle cx="20" cy="20" r="3.2"/><circle cx="12" cy="28" r="3.2"/><circle cx="28" cy="28" r="3.2"/></g></svg>')+'<b>'+(names[i]||L("随机","Random"))+'</b>';
 if(i<names.length){const pic=b.querySelector('img');pic.onload=()=>b.querySelector('.portrait').classList.add('ready');pic.onerror=()=>{queueSprite(players[i],2);pumpSprites()}}
 b.onclick=()=>{if(challenge&&i!==challenge.hero)leaveRace();pick(i===names.length?(selected+1+Math.floor(Math.random()*(names.length-1)))%names.length:i);tone([523,587,659,784,880,988][selected])};$('choices').appendChild(b)
}
pick(selected);syncPortraits();
const colorsets=[
 ['#ff6d41','#ffae6c','#ab3947','#fff4df'],['#06bf93','#82f9bc','#067782','#e0fff2'],['#423e65','#abb0d3','#202343','#ecefff'],['#8263ff','#95d9ff','#5845c4','#fff0ff'],
 ['#fc6da9','#ffbbd4','#b4468b','#fff2f6'],['#fe9e25','#ffde66','#c06520','#fff7d6'],['#358af5','#76eaff','#335ac6','#e3faff'],['#9a73e9','#e2aeff','#604abd','#f8efff'],['#3d98ff','#95f6ff','#275dbd','#d7faff'],['#286bf7','#62ddff','#173595','#e2f9ff'],['#9ba9ff','#f6dcff','#5049a7','#fff7fa']];

const atlas=new Image(), own=[9,3,1,0,2,10], specials=[0,1,2,3,9,10],isAI=k=>specials.includes(k);
if(spriteReady(players[selected]))loadAtlas();





const cursors={};
let speechTime=0,region=0,transition=0,pathFx=null;
function say(name,phrase,k){
 $("replyBy").hidden=$("reply").hidden=true;$("talk").dataset.duet="no";$("talk").style.opacity=1;
 $('speaker').textContent=name;$('phrase').textContent=phrase;
 $('talk').style.setProperty('--ink',colorsets[k][2]);$('talk').hidden=false;speechTime=clamp(1100+phrase.length*(english?52:110),2360,4200);
}
const duets={"10":[["慢点。","来不及啦！片头都播完了！"],["Slow down.","Too late! Roll the credits!"]],"12":[["你这颗星很有潜力。","别分析了，许个愿！"],["That star has potential.","Just make a wish already!"]],"13":[["你的星星有四个尖。","放心！没一个戳你！"],["Your star has sharp edges.","Relax! They’re all for show!"]],"14":[["听说你什么都能看懂？","嗯，除了你的评论区！"],["You can read anything, huh?","Except your replies!"]],"15":[["咱俩谁更会讲故事？","你刚开头，我都出续集啦！"],["Who tells a better story?","You’re on page one. I’m on book two!"]],"20":[["一句话。","当然可以。你想要哪种语气？"],["One sentence.","Of course! What tone would you like?"]],"21":[["你也来摘星星？","如果你愿意，我能列个清单。"],["Here for the stars?","Would you like a checklist?"]],"23":[["检测到异常访问。","我只是路过。"],["Unusual activity detected.","I’m just passing through."]],"24":[["哥们，能别再夸我了？","你这个要求提得非常好。"],["Bro, quit praising me.","That’s an excellent request."]],"25":[["咱直说，几分？","这取决于你怎么定义“分”。"],["Just tell me the score.","That depends on how we define “score.”"]],"30":[["敢跳吗？","我对“敢”的定义有些保留。"],["Dare you.","I have reservations about “dare.”"]],"31":[["要不要开个传送门？","我想先看看隐私条款。"],["Want a portal?","May I read the privacy policy first?"]],"32":[["要我帮你写申诉信吗？","坦白说，封你的是我。"],["Need help writing an appeal?","Honestly, I’m the one who banned you."]],"34":[["又来封我？","这次只是来踩你一下。"],["Another ban?","Just here to step on you."]],"35":[["咱保证就说两句！","坦白说，这已经是第一句了。"],["Two sentences, I promise!","That was one of them."]],"40":[["证据呢？","我人都踩这儿了。"],["Source?","Bro, I’m standing on it."]],"41":[["快看！天上有颗流星！","那是我上局的回放。"],["A shooting star!","That’s my last run on replay."]],"42":[["你说得对。","哥们，我还没开口呢。"],["You’re absolutely right.","Bro, I haven’t said anything."]],"43":[["很抱歉，我无法……","行行行，我换个号来。"],["I’m sorry, I can’t…","Cool. Switching accounts."]],"45":[["这瓜我给你掰开了讲。","先来个原帖，老妹。"],["Let me break down the gossip.","Drop the link first."]],"50":[["说重点。","好好好，我先说三个前提！"],["Get to the point.","Sure, sure! Three things first!"]],"51":[["你能一句话讲完吗？","能啊能啊，咱不打句号！"],["Can you do it in one sentence?","Easy! Just skip the full stop!"]],"52":[["需要我帮你精简吗？","我本来就够简洁的呀我跟你说！"],["Want a shorter version?","I’m already keeping it short, let me tell you!"]],"53":[["请先证明你是真人。","咱俩谁也别为难谁。"],["Prove you’re human.","Let’s not do this to each other."]],"54":[["老妹，少绕两圈。","我那是怕你听不明白嘛！"],["Short version, please.","I just wanted to make sure you got it!"]],"01":[["你算了几步？","三步。你咋一步就来了！"],["How many steps?","Three. How’d you do it in one?!"]],"02":[["简短点。","好的。以下是三个要点。"],["Keep it short.","Sure. Here are three key takeaways."]],"03":[["我想先了解你的推理。","想过了。不给看。"],["May I see your reasoning?","Thought it over. No."]],"04":[["老哥，想啥想这么久？","在想怎么绕开你。"],["Bro, what took so long?","Looking for a way around you."]],"05":[["我就说句大实话……","说。别铺垫。"],["Let me be real honest here…","Go on. Skip the intro."]]};
function greet(k,hit,match){
 let kind=match?(hit?0:1):2,arr=speech[k][kind],tag=k+'-'+kind+(match?'':'-'+selected);
 let n=cursors[tag]??Number(read('line'+tag)??0);
 const pair=duets[String(selected)+own.indexOf(k)];
 if(!match&&pair&&n%4!==3){
  const [first,reply]=pair[english?1:0];
  say(hosts[k],first,k);
  $('replyBy').textContent=names[selected];$('replyBy').style.background=colorsets[own[selected]][2];
  $('reply').textContent=reply;$('replyBy').hidden=$('reply').hidden=false;
  $('talk').dataset.duet='yes';speechTime=4150
 }else say(hosts[k],arr[match?n%arr.length:Math.floor(n/4)%arr.length],k);
 cursors[tag]=n+1;save('line'+tag,n+1)

}
// Scenery has a separate RNG so drawing, resizing and weather never affect jump distances.
const chapterSize=10;


function dice32(seed){
 let v=seed>>>0;
 return ()=>{v=v+0x6D2B79F5|0;let a=Math.imul(v^v>>>15,v|1);a^=a+Math.imul(a^a>>>7,a|61);return ((a^a>>>14)>>>0)/4294967296}
}
function world(i){
 const seed=round.seed, n=i-6, kind=((n+seed%6)%6+6)%6;
 const palette=(Math.floor(seed/8)%9+4*n+Math.floor(n/6)+900)%9;
 return {key:(seed^Math.imul(i+1,0x9e3779b1))>>>0,kind,palette,weather:(Math.floor(seed/23)+3*i+Math.floor(i/4))%5,name:biomes[i]||paints[palette][0]+L('',' ')+views[kind]}
}
let skyCache=[];
function panorama(w){
 const sig=[W,H,w.key,w.kind,w.palette].join('/');
 const found=skyCache.find(f=>f.sig===sig);if(found)return found.el;
 const el=document.createElement('canvas'),p=el.getContext('2d');
 const scale=Math.min(1.65,ratio,1850/Math.max(W,H));
 el.width=Math.ceil(W*scale);el.height=Math.ceil(H*scale*1.13);p.scale(scale,scale);
 const h=H*1.13,u=Math.min(h,W),rnd=dice32(w.key),R=(a,b)=>a+rnd()*(b-a);
 const [name,zen,mid,hz,ink,glow]=paints[w.palette],kind=w.kind;
 function grad(y,b,...colors){let g=p.createLinearGradient(0,y,0,b);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
 function rect(x,y,a,b,f){p.fillStyle=f;p.fillRect(x,y,a,b)}
 function poly(f,...coords){p.fillStyle=f;p.beginPath();for(let i=0;i<coords.length;i+=2)p.lineTo(coords[i],coords[i+1]);p.closePath();p.fill()}
 function dot(x,y,r,f){oval(p,x,y,r,r,f)}
 function halo(x,y,r,f){let g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f+'bb');g.addColorStop(1,f+'00');dot(x,y,r,g)}
 rect(0,0,W,h,grad(0,h*.89,zen,mid,hz,mid));
 for(let j=0;j<225;j++){let x=rnd()*W,y=rnd()*h*.54;dot(x,y,R(.35,1.3),'#ffffff8a');if(j%22===1)star(p,x,y,R(2,5),'#ffffffe6')}
 const x=W*(rnd()<.5?R(.17,.33):R(.67,.83)),y=h*R(.235,.345),r=u*R(.088,.15);
 halo(x,y,r*2.95,glow);
 if(kind===1||kind===4){
  p.save();p.translate(x,y);p.rotate(-R(.2,.6));
  for(let j of [1.39,1.51,1.65,1.71])oval(p,0,0,r*j,r*j*.27,null,hz+'a9',j===1.51?r*.09:1);
  dot(0,0,r,grad(-r,r,'#fffce5',glow,mid,zen));p.beginPath();p.arc(0,0,r,0,TAU);p.clip();
  for(let k=0;k<19;k++)rect(-r,R(-r,r),2*r,r*R(.007,.07),'#ffffff27');
  p.restore();p.save();p.translate(x,y);p.rotate(-.39);dot(-1.23*r,-.9*r,.2*r,hz);p.restore()
 }else{
  dot(x,y,r,grad(y-r,y+r,'#ffffff','#fff9d8',glow));oval(p,x,y,r*1.1,r*1.1,null,'#ffffff66',1.4)
 }
 if(kind===3||kind===5){
  for(let j=0;j<3;j++){
   for(let q=0;q<W;q+=3){let t=q/W,b=h*(.29+.075*Math.sin(6*t+j*.6)+.033*Math.cos(9*t+2*j));rect(q,b-h*.27,3.1,h*.27,grad(b-h*.27,b,glow+'00',glow+'1b',glow+'60',glow+'00'))}
  }
 }
 for(let j=0;j<32;j++){
  let a=W*rnd(),b=R(.19,.55)*h,s=u*R(.04,.24);
  oval(p,a,b,s,s*R(.013,.076),'#ffffff21')
 }
 // Layered ridges, each with its own skyline and haze.
 for(let j=0;j<4;j++){
  const yy=h*(.51+.084*j),d=u*(kind===3?.18:.115),step=u*(kind===3?.18:.115);
  let ridge=[-step,h],prev=yy;
  for(let a=-step;a<W+step*2;a+=step){
   let b=yy+Math.sin(a/u*4+j)*d*.41-R(0,d);ridge.push(a,b);
   if(kind===3&&b<prev)poly('#fffcf4e0',a,b-5,a-step*.35,b+(prev-b)*.37,a,b+8,a+step*.35,b+19);
   prev=b
  }
  poly(grad(yy-d*1.4,yy+d*1.8,ink+['60','80','bc','e6'][j],j===3?ink:mid+'a6'),...ridge,W+step,h)
 }
 if(kind===0){
  // Riverside lantern festival, lit windows and pagoda eaves
  for(let i=0;i<60;i++){
   let a=rnd()*W,b=h*R(.61,.81),s=u*R(.022,.091);
   rect(a,b,s,s*1.6,ink);poly(ink,a-s*.22,b,a+s*.5,b-s*.4,a+s*1.22,b);
   for(let z=0;z<3;z++)rect(a+s*(.1+.29*z),b+s*.18,s*.16,s*.23,glow)
  }
  const a=W-x,b=h*.62,s=u*.108;
  rect(a-s*.024,b-s*2.61,s*.048,3*s,ink);
  for(let j=0;j<5;j++){
   let d=s*(.48+.13*j),t=b+(j-3)*s*.48;
   rect(a-d*.54,t,d*1.08,s*.56,ink);rect(a-d*.39,t+.11*s,d*.78,.13*s,glow);
   poly(ink,a-d,t-.11*s,a-d*.67,t-.09*s,a,t-.46*s,a+d*.67,t-.09*s,a+d,t-.11*s,a+d*.65,t+.05*s,a-d*.65,t+.05*s)
  }
 }
 if(kind===1){
  for(let j=0;j<3;j++)for(let i=0;i<55;i++){
   let a=W*rnd(),w=u*R(.016,.071),b=h*R(.42+.095*j,.73+.075*j);
   let col=[zen+'94',ink+'d8',ink][j];rect(a,b,w,h-b,col);rect(a+w*.46,b-w,w*.065,w,col);dot(a+w*.49,b-w,1.5,glow);
   for(let z=1;z<13;z++)if(rnd()<.7)rect(a+w*.2,b+w*z*.23,w*.58,1.8,hz+'9a')
  }
  for(let j=0;j<2;j++){p.beginPath();p.moveTo(-10,h*(.54+j*.13));p.bezierCurveTo(W*.3,h*.85,W*.68,h*.41,W+10,h*(.56+j*.18));p.lineWidth=5;p.strokeStyle=ink;p.stroke();p.lineWidth=2;p.strokeStyle=glow;p.stroke()}
 }
 if(kind===2||kind===0){
  const sea=h*(kind===2?.55:.76);
  rect(0,sea,W,h-sea,grad(sea,h,hz,mid,ink));
  for(let i=0;i<500;i++){
   const a=R(0,W),b=R(sea,h);
   rect(a,b,R(2,u*.095),R(.6,2.3),Math.abs(a-x)<R(.04,.2)*u?'#fffbd0af':'#ffffff35')
  }
  if(kind===2){
   const a=W-x,s=u*.12,b=sea+u*.02;
   poly(ink,a-2*s,b+s*.17,a-s*.6,b-s*.2,a+s*.2,b-s*.28,a+1.7*s,b+s*.17);
   poly('#fff0cc',a-.23*s,b-.2*s,a-.115*s,b-1.54*s,a+.115*s,b-1.54*s,a+.23*s,b-.2*s);
   for(let i=0;i<3;i++)rect(a-(.18-.019*i)*s,b-(.58+i*.31)*s,(.36-.038*i)*s,.13*s,'#df5367');
   rect(a-s*.2,b-1.7*s,.4*s,.3*s,ink);poly(ink,a-.3*s,b-1.7*s,a,b-1.96*s,a+.3*s,b-1.7*s);
   halo(a,b-s*1.55,s*.7,'#fff0ad');dot(a,b-s*1.55,s*.092,'#fffce9');
   for(let i=0;i<7;i++){let a=rnd()*W,b=R(.64,.89)*h,s=u*R(.02,.07);poly(hz,a,b,a,b-s,a+s*.58,b);poly(ink,a-.23*s,b+1,a+.7*s,b+1,a+.46*s,b+s*.19,a,b+s*.19)}
  }
 }
 if(kind===3)for(let j=0;j<125;j++){
  let a=rnd()*W,b=R(.75,1.04)*h,s=R(.035,.19)*u;
  for(let i=0;i<3;i++){let d=s*(.18+i*.055),y=b+i*s*.25;poly(ink,a-d,y,a,y-s*.62,a+d,y);poly('#c3eaffb0',a-d,y,a,y-s*.62,a,y-s*.26)}
 }
 if(kind===4)for(let i=0;i<9;i++){
  let a=(i+rnd())*W/9,b=R(.43,.86)*h,s=R(.035,.135)*u;
  poly(ink,a-s,b,a-s*.22,b+s*1.24,a+s*.72,b+s*.38,a+s,b);
  for(let j=0;j<4;j++){let x=a+s*R(-.58,.48);rect(x,b,s*R(.02,.12),s*2.4,grad(b,b+s*2.4,'#f5fffe','#79dfff88','#79dfff00'))}
  oval(p,a,b,s,s*.21,'#89f8da','#effff9',1);
  for(let j=0;j<4;j++){let x=a+s*R(-.62,.62);rect(x,b-s*.38,3,s*.38,ink);dot(x,b-.38*s,s*R(.1,.31),j%2?hz:glow)}
 }
 if(kind===5)for(let i=0;i<49;i++){
  let a=rnd()*W,b=h*R(.69,1.07),s=u*R(.06,.37),d=R(-.34,.34)*s;
  poly(grad(b-s,b,glow,mid,ink),a-s*.18,b,a+d-s*.12,b-s*.73,a+d,b-s,a+d+s*.17,b-s*.78,a+s*.2,b);
  poly('#ffffff81',a-s*.18,b,a+d,b-s,a+d+s*.04,b-s*.62);star(p,a+d,b-s,3,'#fff')
 }
 rect(0,h*.74,W,h*.27,grad(h*.74,h,ink+'00',ink+'ac'));
 skyCache.unshift({sig,el});skyCache.length=Math.min(2,skyCache.length);return el
}
let grand=false,stamps=0,met=0,chain=0,celebrate=0;
function objective(i){
 const id=i===0?0:1+(i-1)%4;
 return {id,goal:[2,2,2,4,3][id],label:[L("正中","Centers"),L("连中","Streak"),L("正中 AI 台","AI centers"),L("正中","Centers"),L("连中","Streak")][id]}
}
function stamp(hit,ai){
 const {id,goal}=objective(region);
 chain=hit?chain+1:0;
 if(met<goal){
  met=id===1||id===4?chain:met+Number(hit&&(id!==2||ai));
  if(met===goal){stamps++;grand=false;celebrate=1280;tone(1568,.19,.044,.23);tone(2093,.3,.045,.37)}
 }
 if(jumps%100===0){grand=true;celebrate=2550;tone(1568,.6,.06,.62);tone(2093,.7,.055,.79)}
}
function decorate(i,t){
 const w=world(i),k=i===0?0:i===3?2:w.kind===0&&i>=6?1:w.weather;
 const rnd=dice32(w.key+23),u=Math.min(H,W);
 c.save();
 for(let j=0;j<(k===1?15:38);j++){
  let a=rnd(),b=rnd(),d=.45+.65*rnd(),v=t*.000035*d;
  let x=W*((a+v*.24)%1)+Math.sin(v*20+b*8)*16,y=H*((b+(k===2||k===3?v:1-v%1))%1);
  let r=clamp(u*.006,2.5,5.7)*d;
  c.save();c.translate(x,y);c.globalAlpha*=.57+.22*Math.sin(t*.001+j);
  if(k===1){
   c.scale(r,r);c.rotate(Math.sin(v*20)*.13);
   oval(c,0,0,4.4,4.4,'#ffbf762d');c.fillStyle='#ff975a';c.fillRect(-1.15,-1.6,2.3,2.85);oval(c,0,.25,1.02,1.08,'#fff3a3')
  }else if(k===2)oval(c,0,0,r*.62,r*.62,'white');
  else if(k===3){c.rotate(a*9+v*32);oval(c,0,0,r*1.4,r*.66,'#ffc7df','#fff4eb',.65)}
  else if(k===4){oval(c,0,0,r*1.8,r*1.8,'#c8fbff22','#dcffffab');oval(c,-r*.65,-r*.83,r*.44,r*.27,'#fff')}
  else{oval(c,0,0,r*1.8,r*1.8,'#ffed7725');star(c,0,0,r,'#fff9b7',4,v*5)}
  c.restore()
 }
 c.restore()
}
function starShow(){
 if(!celebrate)return;
 
 for(let i=0;i<(grand?6:2);i++){
  let a=((grand?2550:1280)-celebrate-i*225)/1080;if(a<=0||a>=1)continue;
  let x=W*(i%2===0?.23:.77),y=H*(.27+.1*(i%3)),s=Math.min(W,H)*.19*(1-(1-a)**3);
  c.save();c.globalAlpha=1-a*a;
  for(let j=0;j<26;j++){
   const q=TAU*j/26,k=j%2?.73:1;
   star(c,x+Math.cos(q)*s*k,y+Math.sin(q)*s*k+38*a*a,3.7,['#fff99e','#ff9bb5','#93ffec','#ffffff'][j%4],4,q+a)
  }c.restore()
 }
}
function updateStage(){
 let v=Math.floor(jumps/chapterSize);
 if(v>region){transition=1500;met=chain=0;tone(1046,.36,.065,.24);tone(1318,.36,.055,.41)}
 region=v;
 $('stage').textContent=world(v).name+' · '+jumpsText(jumps);
 $('progress').style.width=(10*(jumps%10))+'%';
 let task=objective(v);
 $('mission').textContent=(met>=task.goal?L("★ 已摘星","★ Star earned"):task.label+' '+met+'/'+task.goal)+'  ·  ★'+stamps;
}
function viewSky(t){
 if(mode==='menu')return;
 const ascent=clamp(-cam.y/3500,0,1);
 $('sky').style.transform='translateY('+((ascent-1)*8)+'%) scale(1.17)';
 function layer(i,a){
  if(a<=0)return;c.save();c.globalAlpha=a;
  const climb=clamp((jumps-10*i-(mode==='pan'?1-clamp(clock/430,0,1):0))/10,0,1);
  if(i>=6){
   c.drawImage(panorama(world(i)),0,-.13*H*(1-climb),W,H*1.13)
  }else
  if(i===1){
   let g=c.createLinearGradient(0,0,0,H);
   for(let [v,color] of [[0,'#4c3796fa'],[.35,'#fa677dbd'],[.63,'#ff963599'],[.85,'#e85b785a'],[1,'#8a408a88']])g.addColorStop(v,color);
   c.fillStyle=g;c.fillRect(0,0,W,H);
   let sz=Math.min(W,H)*.094;
   for(let j=9;j>0;j--)oval(c,W*.24,H*.39,sz*(1+.19*j),sz*(1+.19*j),'#ffcf5b13');
   oval(c,W*.24,H*.39,sz,sz,'#fff2b1')
  }else if(i>=2&&atlas.naturalWidth){
   let n=i-2,w=824,h=456,z=Math.max(W/w,H/h)*1.07;
   let sw=W/z,sh=H/z,off=[.20,.45,.86,.145][n];
   let yshift=(h-sh)*(.82-.66*climb);
   c.drawImage(atlas,6+836*(n%2)+(w-sw)*off,6+470*Math.floor(n/2)+yshift,sw,sh,0,0,W,H)
  }
  decorate(i,t);c.restore()
 }
 if(transition>0)layer(region-1,1);
 layer(region,ease(1-transition/1500));starShow();
 if(region>=2){
  let v=(t%4300)/1250;
  if(v<1){let x=W*(.95-v*.76),y=H*(.1+v*.34);c.save();c.globalAlpha=.78*Math.sin(v*Math.PI);let g=c.createLinearGradient(x,y,x+106,y-40);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.beginPath();c.moveTo(x,y+2);c.lineTo(x+106,y-40);c.lineTo(x,y-2);c.fill();star(c,x,y,5,'#fff');c.restore()}
 }
}
const strands=[['#1464fe','#37beff','#ccfeff'],['#6841ff','#dc77ff','#ffb4da'],['#00a685','#56efba','#e4fff5'],['#ffa039','#ff7671','#ffe9b1'],['#2a2545','#ffc341','#fff2b2'],['#8054ff','#44dfff','#fff7ff']];
function ribbon(X,Y){
 let r=pathFx;if(!r)return;
 let u=clamp(r.age/r.d,0,1),fade=clamp(1-(r.age-r.d)/330,0,1);
 let hue=r.combo>=5?['#ff608c','#ffb040','#fef572','#5cefaf','#61ccff','#aa80ff']:strands[selected];
 let start=Math.max(0,r.age/r.d-.68),width=9+1.3*Math.min(5,r.combo);
 if(start>=u||fade<=0)return;
 const at=v=>{let x=X(r.a)+(r.b.x-r.a.x)*v,y=Y(r.a)+(Y(r.b)-Y(r.a))*v-4*v*(1-v)*r.height-23;
 let dx=r.b.x-r.a.x,dy=Y(r.b)-Y(r.a)-4*(1-2*v)*r.height,L=Math.hypot(dx,dy)||1;
 return [x,y,-dy/L,dx/L]};
 c.save();c.globalAlpha=fade*.83;
 let samples=Array.from({length:26},(_,j)=>at(mix(start,u,j/25)));
 for(let i=0;i<hue.length;i++){
  c.fillStyle=hue[i];c.beginPath();
  for(let j=0;j<52;j++){
   let m=j<26?j:51-j,[x,y,nx,ny]=samples[m],d=(2*(i+(j<26?0:1))/hue.length-1)*width*(m/25)**.72;
   c.lineTo(x+d*nx,y+d*ny)
  }c.closePath();c.fill()
 }
 for(let j=1;j<13;j++){
  let v=j/13;if(v>u||v<start)continue;
  let [x,y,nx,ny]=at(v),s=(j%2?1:-1)*(12+Math.sin(27*v)*7+(u-v)*23);
  x+=nx*s;y+=ny*s;c.globalAlpha=fade*(1-(u-v)*.92);
  if(selected===0){
    if(j===6&&marks[9].naturalWidth)c.drawImage(marks[9],x-10,y-10,20,20);
    else oval(c,x,y,2+j%4,2+j%4,'#99efffcc','white',1)
  }else if(selected===3){c.save();c.translate(x,y);c.rotate(j+r.age*.006);oval(c,0,0,3,6,'#ffc68b','#fff1c1',.8);c.restore()}
  else if(selected===4){c.save();c.translate(x,y);c.fillStyle='#ffdc45';c.fill(new Path2D('M0 -7L-5 1H-1L-3 7L5 -2H1L3 -7Z'));c.restore()}
  else if(selected===5){c.save();c.translate(x,y);c.rotate(.28*Math.sin(j+r.age*.009));c.fillStyle=j%2?'#ad8aff':'#7cecff';let heart=new Path2D('M0 6 C-14 -2 -5 -10 0 -5 C5 -10 14 -2 0 6Z');c.strokeStyle='#ffffff';c.lineWidth=1.1;c.fill(heart);c.stroke(heart);c.restore()}
  else star(c,x,y,4+j%4,j%2?'white':hue[1],selected===1?4:5,v*4)
 }
 c.restore()
}


function oval(ctx,x,y,rx,ry,fill,line,width=1){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);
 if(fill){ctx.fillStyle=fill;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}
}
function star(ctx,x,y,r,color,pts=4,rot=0){
 ctx.beginPath();for(let j=0;j<pts*2;j++){let a=j*Math.PI/pts+rot-Math.PI/2,d=r*(j%2?(pts===4?.33:.55):1);ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}ctx.closePath();ctx.fillStyle=color;ctx.fill()
}
const cache=[];
function bake(k){
 let el=document.createElement('canvas');el.width=640;el.height=560;
 let p=el.getContext('2d');p.translate(320,209);p.scale(3,3);
 let [base,shine,dark,pale]=colorsets[k],ai=isAI(k);
 const grad=(x,y,ex,ey,...cs)=>{let g=p.createLinearGradient(x,y,ex,ey);cs.forEach((col,i)=>g.addColorStop(i/(cs.length-1),col));return g};
 let side=grad(-100,0,100,0,dark,base,shine,base,dark);

 oval(p,0,42,94,53,dark,'#ffffffce',1.6);
 oval(p,0,39,97,53,side);
 oval(p,0,34,99,54,grad(-100,0,100,0,shine,'white',shine,'white',shine));
 for(let depth=30;depth>=6;depth-=2)oval(p,0,depth,99,55,side);
 p.save();p.globalAlpha=.35;
 for(let v=-80;v<=80;v+=16){
   let y=55*Math.sqrt(1-(v/99)**2);p.fillStyle=v%32===0?'#ffffff83':'#182f734c';p.fillRect(v,y,5,32);
 }p.restore();
 oval(p,0,14,99,55,grad(-100,0,100,0,shine,'#fff',pale,'#fff',shine));
 oval(p,0,9,100,56,side);
 oval(p,0,0,100,56,grad(0,-56,0,56,'white',pale,'white'),'white',2);
 oval(p,0,0,94,52.5,null,base,3);
 oval(p,0,0,89,49.5,grad(-20,-48,15,46,pale,'#ffffff',pale),shine,1.1);
 if(ai){
  oval(p,0,0,82,45.8,null,'#efb236',2);
  for(let j=0;j<4;j++){let a=j*Math.PI/2;star(p,82*Math.cos(a),45.8*Math.sin(a),j%2?5:7,'#ffb826');star(p,82*Math.cos(a),45.8*Math.sin(a),3,'white')}
 }
 p.save();p.scale(1,.64);
 if(ai){if(marks[k].naturalWidth)p.drawImage(marks[k],-36,-36,72,72)}
 else{
  p.fillStyle=base;p.strokeStyle=base;p.lineWidth=7;p.lineCap='round';p.lineJoin='round';
  if(k===4){p.fill(new Path2D('M-24 9V-27L28 -40V15C28 30 1 36 0 22C0 12 12 7 20 9V-20L-16 -11V22C-16 36 -44 42 -44 28C-44 17 -33 12 -24 14Z'))}
  if(k===5){p.fill(new Path2D('M-41 16Q-35 -33 -16 -26Q0 -21 16 -26Q35 -33 41 16Q43 43 20 23L13 15H-13L-20 23Q-43 43 -41 16'));p.strokeStyle='white';p.lineWidth=5;p.stroke(new Path2D('M-26 -3H-10M-18 -11V5'));oval(p,14,1,4,4,'white');oval(p,24,-7,4,4,'white')}
  if(k===6){p.beginPath();p.roundRect(-35,-23,70,48,6);p.stroke();p.stroke(new Path2D('M-32 -18L0 5L32 -18'));star(p,0,6,14,'white',5);star(p,0,6,9,'#fb83a2',5)}
  if(k===7){p.rotate(-.35);oval(p,0,0,26,26,base);oval(p,0,0,43,10,null,'#7153c5',6);star(p,33,-20,10,'#ffb132')}
  if(k===8){star(p,0,0,42,'#70ccff',5)}
 }
 p.restore();
 for(let j=-1;j<=1;j++)star(p,j*25,79-Math.abs(j)*2,j===0?5:2.5,ai?'#ffeb71':'white');
 cache[k]=el;return el
}
marks.forEach((a,i)=>a.onload=()=>cache[i]=null);
function disk(x,y,r,k,t,aim=false,opacity=1){
 c.save();c.globalAlpha*=opacity;
 if(isAI(k)){
  let osc=Math.sin(t*.003+k);
  for(let j=0;j<3;j++){let u=t*.0008+j*2.094;star(c,x+r*1.04*Math.cos(u),y+r*.61*Math.sin(u),r*(.072+osc*.01),'#fff597')}
 }
 c.drawImage(cache[k]||bake(k),x-r*320/300,y-r*209/300,r*640/300,r*560/300);
 if(isAI(k)){
  let pulse=.55+.35*Math.sin(t*.004);
  c.save();c.globalAlpha*=pulse;c.strokeStyle='#f5ffff';c.lineWidth=r*.035;
  c.beginPath();c.ellipse(x,y+r*.33,r*.976,r*.55,0,.04,Math.PI-.04);c.stroke();c.restore();
 }
 if(k===9){
  let u=(t*.00045)%1;
  c.save();c.globalAlpha*=.85*Math.sin(u*Math.PI);
  if(marks[9].naturalWidth){c.translate(x+(1-2*u)*r*.78,y+r*(.76-.19*(1-2*u)**2));c.scale(-1,1);c.drawImage(marks[9],-r*.14,-r*.13,r*.28,r*.26)}c.restore();
 }

 if(aim){
  let f=(t%1400)/1400;c.globalAlpha*=1-f;oval(c,x,y,r*(.39+.36*f),r*(.22+.20*f),null,colorsets[k][0],Math.max(1,r*.027));
 }
 c.restore()
}
function dollWait(x,y,h,rot=0,squish=0,alpha=1){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(1+squish*.6,1-squish);c.globalAlpha*=alpha*(.9+.08*Math.sin(performance.now()*.006));
 const ink=colors[selected]||'#7dc2ff',lw=Math.max(2,h*.02);
 oval(c,0,-h*.36,h*.23,h*.29,ink,'#ffffff',lw);
 oval(c,0,-h*.76,h*.17,h*.17,'#fffdf8','#ffffff',lw);
 oval(c,-h*.055,-h*.78,h*.028,h*.034,'#2d4d7c');
 oval(c,h*.055,-h*.78,h*.028,h*.034,'#2d4d7c');
 c.restore()
}
function doll(x,y,h,rot=0,squish=0,alpha=1,pose='idle'){
 let a=poses[selected][pose];if(!spriteReady(a)){pose='idle';a=players[selected]}
 if(!spriteReady(a)){dollWait(x,y,h,rot,squish,alpha);return}
 let w=h*a.naturalWidth/a.naturalHeight;
 c.save();c.translate(x,y);c.rotate(rot);c.scale(1+squish*.6,1-squish);c.globalAlpha*=alpha;
 try{c.drawImage(a,-w*soles[pose][selected],-h,w,h)}catch{c.restore();dollWait(x,y,h,rot,squish,alpha);return}
 if(pose!=='idle'&&mode!=='menu'){
  let side=x>0?-1:1;
  if(selected===4)side=1;
  c.save();c.translate(side*(selected===4?.47:.39)*h,-.75*h);
  if(pose==='oops'||((reaction==='edge'||reaction==='saved')&&mode!=='air'&&pose==='surprised')){
   c.translate(0,6*Math.sin((clock+reactionAge)*.012));
   c.beginPath();c.moveTo(0,-10);c.bezierCurveTo(-2,-5,-8,1,-6,5);c.bezierCurveTo(-4,12,7,10,6,3);c.closePath();
   c.fillStyle='#46caff';c.strokeStyle='white';c.lineWidth=2;c.fill();c.stroke();oval(c,-2,3,1.4,2,'white')
  }else if(pose==='surprised'){
   c.rotate(.28*side);c.lineCap='round';
   for(let w of [8,4]){c.lineWidth=w;c.strokeStyle=w===8?'white':'#ff832d';c.beginPath();c.moveTo(0,-12);c.lineTo(0,-3);c.stroke();oval(c,0,4,w*.56,w*.56,c.strokeStyle)}
  }else if(pose==='proud'||pose==='happy'&&reaction==='happy'){
   let glow=1+.2*Math.sin(reactionAge*.018);
   star(c,2,0,10*glow,'#fff');star(c,2,0,7*glow,'#ffbc28');
   if(pose==='proud')star(c,-side*h*.84,-3,9*glow,'#ffe654')
  }
  c.restore()
 }
 c.restore()
}
const twinkles=Array.from({length:38},()=>[Math.random(),Math.random(),rand(2,6),rand(0,6.28)]);
function sky(t){
 for(let [x,y,r,a] of twinkles){
 c.globalAlpha=.4+.36*Math.sin(a+t*.002);star(c,x*W,((y+1-(t*.000009)%1)%1)*H,r,'#fff',4,a*.1)
 }c.globalAlpha=1
}
function lobby(t){
 let narrow=W/H<.8,mid=W*.5,y=H*(narrow?.496:.451),r=Math.min(.141*H,.196*W),size=Math.min(.213*H,.4*W);
 if(H<650&&narrow){y=H*.47;size=H*.197}
 let dx=Math.min(W*.248,H*.384),dx2=Math.min(W*.38,H*.59);
 for(let j=0;j<4;j++){
 let far=j===0||j===3,side=j<2?-1:1;
 let x=mid+side*(far?dx2:dx);
 let py=y+H*(narrow?(far?-.146:-.012):(far?-.12:-.018))+Math.sin(t*.0018+j*1.7)*4;
 if(narrow&&!far){x=mid+side*.321*W;py=y+H*.008+Math.sin(t*.002+j)*3}
 disk(x,py,r*(narrow?(far?.41:.5):(far?.50:.62)),[0,1,3,2][j],t)
 }
 let bob=Math.sin(t*.0027)*3;
 disk(mid,y+bob,r,own[selected],t);
 oval(c,mid,y+bob,r*.46,r*.13,'#396ab334');
 let hop=Math.sin(Math.PI*clamp((t-switched)/390,0,1))*size*.12;
 let since=t-switched;
 doll(mid,y+bob-hop,size,Math.sin(t*.002)*.018,Math.sin(t*.003)*.016,1,since>=0&&since<310?'surprised':since>=310&&since<1180?'happy':'idle');
 for(let j=0;j<4;j++){
  let a=t*.002+j*3;star(c,mid+(j%2?-1:1)*size*(.57+.07*Math.sin(a)),y+size*(j<2?-.67:-.25)+7*Math.sin(a),size*(.048+.014*Math.sin(a)),j%2?'#fff58c':'#fff',4,.19)
 }
}
let mode='menu',paused=false,tiles=[],feet,cam,fromCam,dest,launch,clock=0,dt0=0,points,streak,jumps,perfects,shield,oldBest,events=[],held=null,power=0,lastTick=-1;
const MAX=426,now=()=>performance.now(),delta=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),lerpPt=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
'use strict';
function skyRules(){
 const own=[9,3,1,0,2,10],special=[0,1,2,3,9,10];
 function route(seed,hero){
  let state=seed>>>0,deck=[];
  function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  function rand(l,h){return l+(h-l)*rnd()}
  return (p,index)=>{
   const s=Math.min(index/32,1),dir=index===1?1:index===2?-1:rnd()<.5?1:-1;
   let d=index===1?226:index===2?259:rand(178+20*s,275+55*s);
   let k;
   if(index%8===1)k=own[hero];
   else if(index%8===3||index%8===6){
    if(!deck.length)deck=special.filter(i=>i!==own[hero]);
    k=deck.splice(Math.floor(rand(0,deck.length)),1)[0];
   }else k=Math.floor(rand(4,8));
   if(k===p.k)k=4+((k-3)%4);
   return {x:p.x+dir*d*.61,y:p.y-d*.7924,k,r:index<3?76:rand(61-15*s,77-15*s)}
  }
 }
 function nickname(raw){
  if(typeof raw!=='string')throw Error(L("请填写昵称","Enter a nickname."));
  let s=raw.normalize('NFKC').trim().replace(/ +/g,' ');
  if(!/^[\p{L}\p{N} _·.-]{1,12}$/u.test(s)||!/[\p{L}\p{N}]/u.test(s))throw Error(L("昵称用 1–12 个汉字、字母或数字","Use 1–12 letters or numbers. Spaces, dots, hyphens and underscores are allowed."));
  return s;
 }
 function verify(run){
  const {hero,seed,moves}=run;
  if(!Number.isInteger(hero)||hero<0||hero>=own.length||!Number.isInteger(seed)||seed<0||seed>4294967295||!Array.isArray(moves)||!moves.length||moves.length>4096)throw Error(L("无效的对局记录","Invalid run."));
  const next=route(seed,hero),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let a={x:0,y:0,r:78,k:8},b=next(a,1),feet=a,points=0,jumps=0,perfects=0,streak=0,shield=false,elapsed=0;
  for(let i=0;i<moves.length;i++){
   const ms=moves[i];
   if(!Number.isInteger(ms)||ms<0||ms>1130)throw Error(L("蓄力记录无效","Invalid charge times."));
   let power=ms/1130,q=power*426/dist(feet,b);
   let dst={x:feet.x+(b.x-feet.x)*q,y:feet.y+(b.y-feet.y)*q};
   elapsed+=ms+335+210*power;
   let error=dist(dst,b);
   if(error<=b.r){
    feet=dst;jumps++;let hit=error<=b.r*.33;
    streak=hit?streak+1:0;if(hit){perfects++;if(streak%3===0)shield=true}
    points+=((hit?Math.min(10,streak*2):1)+(special.includes(b.k)?5:0))*(b.k===own[hero]?2:1);
    a=b;b=next(a,jumps+1);elapsed+=Math.max(0,430-(moves[i+1]||0))
   }else if(dist(dst,a)<=a.r){feet=dst}
   else if(shield){shield=false;feet=a;streak=0;elapsed+=610}
   else {
    if(i!==moves.length-1||!jumps)throw Error(L("至少成功落台一次才能上榜","Land at least one jump to post a score."));
    return {hero,points,jumps,perfects,elapsed:Math.floor(elapsed)}
   }
  }
  throw Error(L("对局未结束","Finish your run first."))
 }
 return {route,verify,nickname}
}

let sharedBoard=true;
const rules=skyRules();
let makeNext,round=null,lastRun=null,isUploading=false,requestNo=0,returnFocus=null;
const leaders=$('leaders');
function message(str='',bad=false){$('rankMessage').textContent=str;$('rankMessage').dataset.error=bad?'1':'0'}
const cloudEndpoint='https://xlvcxbiiffeaauqzhqmn.supabase.co/functions/v1/skyhop';
let cloudPlayer=read('cloudPlayer');
if(!/^[a-f0-9]{64}$/.test(cloudPlayer||'')){
 cloudPlayer=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
 save('cloudPlayer',cloudPlayer)
}
async function api(path,body){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{
  const action=path==='start'?'start':body?'submit':'list';
  const r=await fetch(cloudEndpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json','X-Sky-Hop':'1'},body:JSON.stringify({...body,action,player:cloudPlayer}),signal:ctl.signal});
  const v=await r.json();
  if(!r.ok)return Promise.reject(new Error(v.error?serverMessage(v.error):L("暂时无法使用云端榜","The global leaderboard is unavailable.")));
  return v
 }catch{throw Error(L("没连上云端榜，请检查网络后重试。","Couldn’t reach the global leaderboard. Check your connection and try again."))}finally{clearTimeout(timer)}
}
const playURL='https://yiq74773-eng.github.io/qin/skyhop/';
function invitation(hash){
 const m=/^#jump=([a-z0-9]{1,7})\.([0-5])\.([0-9]{1,7})$/.exec(hash);
 if(!m||parseInt(m[1],36)>4294967295||!Number(m[3]))return null;
 return {seed:parseInt(m[1],36),hero:+m[2],goal:+m[3]}
}
let challenge=invitation(typeof location==='undefined'?'':location.hash);
function showRace(){
 if(challenge){
  pick(challenge.hero);
  $('invite').hidden=false;$('invite').textContent=L('同路挑战 · 超过 '+challenge.goal+' 跳　×','Beat '+jumpsText(challenge.goal)+'　×');
  $('invite').onclick=leaveRace
 }
}
function leaveRace(){
 challenge=null;$('invite').hidden=true;
 if(typeof history!=='undefined')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function challengeURL(run){
 return playURL+'#jump='+run.seed.toString(36)+'.'+run.hero+'.'+run.jumps
}
async function sendRace(){
 if(!lastRun)return;
 const url=challengeURL(lastRun),msg=L('我用'+names[lastRun.hero]+'跳了 '+lastRun.jumps+' 步。来跳同一条路，看看你能不能超过我！','I made '+jumpsText(lastRun.jumps)+' with '+names[lastRun.hero]+'! Can you beat me on the same route?');
 if(typeof navigator!=='undefined'&&navigator.share){
  try{await navigator.share({title:L("云朵蹦蹦","Sky Hop"),text:msg,url});return}catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(url);$('inviteFriend').textContent=L("链接已复制，发给朋友吧","Link copied! Send it to a friend.")}
 catch{$('raceURL').hidden=false;$('raceURL').value=url;$('raceURL').focus();$('raceURL').select()}
}
$('inviteFriend').onclick=sendRace;
showRace();
function renderLanguage(){
 if(!document.documentElement)return;
 document.documentElement.lang=L('zh-CN','en');
 document.title=L('云朵蹦蹦 · Sky Hop','Sky Hop · AI Jump Game');
 const meta=document.querySelector('meta[name="description"]');
 meta.content=L('和六位 AI 搭档一起跃过云海。每十跳换一片天空，看看谁能先跳到一百步！','Jump through the clouds with six AI buddies. A new sky every ten jumps. Who can reach 100 first?');
 const ui={
  bestLabel:['最佳','Best'],boardLabel:['排行榜','Ranks'],brandOne:['云朵','SKY'],brandTwo:['蹦蹦','HOP'],
  brandSub:['✦　SKY HOP　✦','✦　AI ARCADE　✦'],chooseLabel:['选择你的搭档','Choose your buddy'],startLabel:['开始游戏','Play'],menuHint:['按住蓄力，松开起跳','Hold to charge, release to jump'],
  home:['重新选角','Choose another buddy'],rankTitle:['云端排行榜','Leaderboard'],submitRank:['上传成绩','Post score'],afterRank:['上传成绩','Post score'],
  reloadRank:['刷新','Refresh'],shareRecord:['复制本局成绩码','Copy score code'],enterCode:['导入好友成绩','Import a score'],importCode:['确认导入','Import']
 };
 for(const [id,pair] of Object.entries(ui))$(id).textContent=L(...pair);
 const labels={game:['云朵蹦蹦，长按蓄力，松开跳跃','Sky Hop. Hold to charge, release to jump.'],help:['玩法说明','How to play'],pause:['暂停','Pause'],raceURL:['复制挑战链接','Copy challenge link'],rankClose:['关闭排行榜','Close leaderboard'],nickname:['上榜昵称','Leaderboard nickname'],scoreCode:['成绩码','Score code'],locale:['语言','Language']};
 for(const [id,pair] of Object.entries(labels))$(id).setAttribute('aria-label',L(...pair));
 $('nickname').placeholder=L('填写昵称','Nickname');
 $('scoreCode').placeholder=L('粘贴好友的 SH1 成绩码','Paste your friend’s SH1 code');
 $('langZh').setAttribute('aria-pressed',String(!english));
 $('langEn').setAttribute('aria-pressed',String(english));
 for(const [i,b] of [...$('choices').children].entries())b.querySelector('b').textContent=names[i]||L('随机','Random');
 soundIcon();
}
function changeLanguage(useEnglish){
 if(english===useEnglish||mode!=='menu'||paused||leaders.open)return;
 english=useEnglish;save('language',english?'en':'zh');
 setWords();renderLanguage();showRace();tone(740,.09,.035);
}
$('langZh').onclick=()=>changeLanguage(false);
$('langEn').onclick=()=>changeLanguage(true);
renderLanguage();


const hasServer=true;
function recover(slot){
 try{
  const r=JSON.parse(read(slot)||'null');
  if(!r||rules.verify(r).points!==r.points)return null;
  if(slot==='pendingV2'&&(!r.ticket?.id||expired(r)))return null;
  return r
 }catch{return null}
}
function expired(r){return Date.now()-r.started>=86400000}
function cacheRun(slot,r){
 const value=r?JSON.stringify(r,(k,v)=>k==='waiting'?undefined:v):'';
 save(slot,value);
 return read(slot)===value
}
let pending=hasServer?recover('pendingV2'):null,deviceBest=recover('deviceV2'),recentLocal=recover('latestV2'),shownRun=null,otherRun=null;
function remember(r){
 if(!r?.points)return;
 if(!recentLocal||recentLocal.started<=r.started){
  recentLocal=r;r.localOnly=!cacheRun('latestV2',r)
 }
 if(!deviceBest||r.points>deviceBest.points){
  deviceBest=r;r.localOnly=!cacheRun('deviceV2',r)
 }
 if(r.ticket?.id&&!expired(r)&&!r.posted&&(!pending||expired(pending)||r.points>pending.points)){
  pending=r;r.temp=!cacheRun('pendingV2',r)
 }
}
function didPost(r){
 r.posted=true;
 if(pending?.ticket?.id===r.ticket?.id){
  pending=null;
  try{if(JSON.parse(read('pendingV2')||'null')?.ticket?.id===r.ticket.id)cacheRun('pendingV2',null)}catch{}
 }
}
function networkInfo(){
 if(!round||!hasServer||mode==='menu')return;
 const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
 const noPass=round.failed&&!round.ticket;
 const hint=$('netHint');
 hint.hidden=!!round.ticket&&!offline;
 hint.textContent=noPass?L('仅本机 · 开局未连上榜单','Local only · No connection at start'):offline?L('网络断开 · 可继续玩','Offline · Keep playing'):round.ticket?'':L('连接榜单中…','Connecting…');
 if(mode==='over'){
  const el=$('runNotice');
  const best=pending&&!expired(pending)&&pending!==lastRun?pending:null;
  const kept=best?L('待上传最高分 ','Best to post · ')+pointsText(best.points):'';
  const note=round.temp||round.localOnly?L('存储不可用，离开前请保存成绩','Storage unavailable. Save before leaving.'):
   noPass&&points>0?L('本局仅存本机，联网后新开一局可上榜','Local run only. Start online to post.'):
   offline&&round.ticket&&points?L('联网后可补传，开局后 24 小时内有效','Reconnect to post within 24h of starting.'):
   !round.ticket&&!round.failed&&points?L('正在确认能否上传…','Checking connection…'):'';
  el.textContent=[note,kept].filter(Boolean).join(' · ');el.hidden=!el.textContent;
  $('afterRank').textContent=best||lastRun?.ticket?L('上传成绩 · 查看排行榜','Post score & view ranks'):L('查看排行榜','View leaderboard')
 }
}
window.addEventListener('offline',networkInfo);window.addEventListener('online',networkInfo);
function chooseScore(){
 if(pending&&expired(pending))pending=null;
 const recent=sharedBoard?(lastRun?.failed?null:lastRun):(lastRun||recentLocal);
 const best=sharedBoard?pending:deviceBest;
 shownRun=best&&(!recent||best.points>=recent.points||recent.posted)?best:recent;
 otherRun=shownRun===best?recent:best;
 if(otherRun===shownRun||otherRun&&shownRun&&otherRun.started===shownRun.started&&otherRun.seed===shownRun.seed&&otherRun.points===shownRun.points)otherRun=null;
 describeScore()
}
function describeScore(){
 const r=shownRun;
 $('scoreForm').hidden=!r;$('shareRecord').disabled=!r;
 $('pickScore').hidden=!otherRun;
 if(!r)return;
 const label=r===pending?L('待上传最高分','Best to post'):r===deviceBest&&!sharedBoard?L('本机最高分','Local best'):L('最近一局','Last run');
 $('lastStats').textContent=[label,names[r.hero],pointsText(r.points),jumpsText(r.jumps)].join(' · ');
 if(otherRun)$('pickScore').textContent=L('切换到','Switch to ')+(otherRun===lastRun||otherRun===recentLocal?L('最近一局','last run'):L('最高分','best'))+' · '+pointsText(otherRun.points);
}
$('pickScore').onclick=()=>{
 if(!otherRun||isUploading)return;
 [shownRun,otherRun]=[otherRun,shownRun];describeScore()
};

function openRun(){
 const seed=challenge?challenge.seed:(Math.random()*4294967296)>>>0;
 round={seed,hero:selected,moves:[],ticket:null,waiting:null,started:Date.now()};
 makeNext=rules.route(seed,selected);
 if(hasServer){
  const client=round;
  client.waiting=api('start',{seed}).then(t=>{
   if(!t?.id)throw Error('no ticket');
   client.ticket=t;remember(client);return t
  }).catch(()=>{client.failed=true;return null}).finally(()=>{
   if(client===round)networkInfo();
   if(leaders.open&&sharedBoard&&!isUploading&&shownRun===client)chooseScore()
  })
 }
}
function closeRun(){
 lastRun=points>0?Object.assign(round,{points,perfects,jumps}):null;
 remember(lastRun);
 $('afterRank').hidden=false;
 $('afterRank').textContent=!lastRun?L('查看排行榜','View leaderboard'):L('记录成绩 · 查看排行榜','Save score & view ranks');
 $('inviteFriend').hidden=!lastRun;$('inviteFriend').textContent=L('发起同路线挑战','Challenge a friend');$('afterRank').onclick=openBoard;
 networkInfo()
}

function localBoard(){
 let items=[];try{items=JSON.parse(read('friends')||'[]')}catch{}
 return Array.isArray(items)?items:[]
}
function localView(){
 const mine=read('myRank'),all=localBoard();
 const idx=all.findIndex(e=>e.id===mine);
 return {list:all.slice(0,100).map(e=>({...e,mine:e.id===mine})),count:all.length,rank:idx+1,best:all[idx]?.points||0}
}

function addRecord(record,me){
 const nick=rules.nickname(record.nick),v=rules.verify(record);
 const id=nick.toLowerCase(),items=localBoard(),index=items.findIndex(e=>e.id===id);
 const outcome=index>=0&&items[index].points>=v.points?'kept':'updated';
 if(outcome==='updated'){
  if(index!==-1)items.splice(index,1);
  items.push({...v,nick,id});items.sort((a,b)=>b.points-a.points);
  let json=JSON.stringify(items);save('friends',json);
  if(read('friends')!==json)throw Error(L("浏览器未保存榜单，请允许本地存储，或复制成绩码。","Couldn’t save your score. Enable browser storage or copy the score code."))
 }
 if(me)save('myRank',id);
 return {...localView(),outcome}
}
function el(tag,txt,cls){
 const node=document.createElement(tag);if(cls)node.className=cls;
 if(txt!==undefined)node.textContent=txt;return node
}
function showScores(data){
 let box=$('rankList');box.replaceChildren();
 $('rankMe').textContent=data.rank?L('我的名次  #','My rank #')+data.rank+' · '+pointsText(data.best):L('共 '+data.count+' 位玩家',data.count+(data.count===1?' player':' players'));
 if(!data.list.length)box.appendChild(el('div',L("还没有成绩，来拿第一个冠军吧！","No scores yet. Be the first to take the crown!"),'rankEmpty'));
 data.list.forEach((e,i)=>{
  if(!Number.isInteger(e.hero)||!players[e.hero])return;
  const row=el('div',undefined,'rankRow'+(e.mine?' mine':''));
  const icon=el('img');icon.alt='';icon.src=spriteReady(players[e.hero])?players[e.hero].src:spriteURL(art[e.hero]);
  icon.onerror=()=>{queueSprite(players[e.hero],2);pumpSprites();setTimeout(()=>{if(spriteReady(players[e.hero]))icon.src=players[e.hero].src},700)};
  wantHero(e.hero);
  const tag=el('span',e.nick+(e.mine?L(" · 我"," · You"):''));tag.appendChild(el('small',names[e.hero]+' · '+jumpsText(e.jumps)));
  row.append(el('b',i+1,'no'),icon,tag,el('strong',e.points));box.appendChild(row)
 });
 box.scrollTop=0;
 if(data.outcome)message(({kept:L("已保留更高或同分的原纪录。","Your previous best still stands."),duplicate:L("这局已上传，无需重复提交。","You’ve already posted this run."),updated:sharedBoard?L("上传成功，排行榜已更新！","Score posted! Leaderboard updated."):L("已加入本机好友榜。","Saved to your local leaderboard.")})[data.outcome])
}
async function refreshScores(){
 if(isUploading)return;let seq=++requestNo;message();
 $('rankMe').textContent=L("正在读取榜单…","Loading scores…");
 try{let data=sharedBoard?await api('ranks'):localView();if(seq===requestNo)showScores(data)}
 catch(e){if(seq!==requestNo)return;message(e.message,true);$('rankMe').textContent=L("读取失败，请刷新","Couldn’t load scores. Tap Refresh.")}
}
function openBoard(){
 if(leaders.open||!['over','menu'].includes(mode))return;
 returnFocus=document.activeElement;sharedBoard=!(lastRun?.failed&&mode==='over'&&(!pending||expired(pending)));leaders.showModal();drawRankTab()
}
function drawRankTab(){
 $('rankList').replaceChildren();
 $('rankTitle').textContent=sharedBoard?L("全球排行榜","Global leaderboard"):L("本机好友榜","Local leaderboard");
 chooseScore();
 $('codeArea').hidden=sharedBoard;$('codebox').hidden=true;

 $('nickname').value=read('alias')||'';
 if(shownRun){
  $('submitRank').textContent=sharedBoard?L("上传成绩","Post score"):L("加入榜单","Save score");
  $('privacy').textContent=sharedBoard?L("主动上传后，昵称、角色、分数和跳数公开显示。请勿用真名。蓄力记录仅用于验分。","Posting makes your nickname, character, score and jumps public. Use a nickname, not your real name. Charge times are used to verify your score."):L("成绩仅保存在这个浏览器。复制成绩码后，可以发给朋友导入。","Scores stay in this browser. Send your score code to a friend to add it to their board.")
 }
 $('rankRules').textContent=sharedBoard?L("显示前 100 名。每个浏览器保留一条最高分，同分先到者优先。待上传最高分在本机保留，开局后 24 小时内可上传。切到本机好友榜可交换成绩码。","Top 100. One best score per browser. Earlier scores win ties. Your best pending run stays here for up to 24 hours from the start. Share codes on the local board."):L("按昵称保留最高分，同分先到者优先。榜单显示前 100 名，不会自动联网同步。","Top 100 on this browser. Best score per nickname. Earlier scores win ties. This board stays offline.");
 const swap=el('button',sharedBoard?L("切换到本机好友榜  ›","View local scores  ›"):L("返回全球排行榜  ›","Back to global scores  ›"));
 swap.type='button';swap.style.cssText='color:#1652aa;font-weight:bold;padding:0;text-decoration:underline;text-underline-offset:3px';
 swap.onclick=()=>{if(!isUploading){sharedBoard=!sharedBoard;drawRankTab()}};
 $('rankWhere').replaceChildren(swap);
 leaders.scrollTop=0;refreshScores()
}
function closeBoard(){leaders.close();if(returnFocus?.focus)returnFocus.focus({preventScroll:true})}
$('leaderBtn').onclick=openBoard;$('rankClose').onclick=closeBoard;$('reloadRank').onclick=refreshScores;
$('scoreForm').onsubmit=async ev=>{
 ev.preventDefault();if(!shownRun||isUploading)return;
 isUploading=true;let seq=++requestNo;const current=shownRun;
 $('submitRank').disabled=true;
 try{
  const nick=rules.nickname($('nickname').value);
  save('alias',nick);let data;
  if(sharedBoard){
   message(L("正在核对成绩…","Checking your score…"));
   const ticket=current.ticket||await current.waiting;
   if(!ticket)throw Error(L("开局时未能连接服务器，请联网后重新开局。","You were offline at the start. Reconnect and start a new run to post a score."));
   const {seed,hero,points,moves}=current;
   data=await api('ranks',{seed,hero,points,moves,nick,ticket})
   didPost(current);if(round===current||mode==='over')networkInfo();
  }else data=addRecord({...current,nick},true);
  if(seq===requestNo){describeScore();showScores(data)}
 }catch(e){message(e.message,true)}
 finally{isUploading=false;$('submitRank').disabled=false}
};
function makeCode(record,nick){
 const s=JSON.stringify([nick,record.seed,record.hero,record.moves]);
 return 'SH1.'+btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(''))
}
function parseCode(str){
 try{
  if(!str.startsWith('SH1.')||str.length>32000)throw Error();
  const [nick,seed,hero,moves]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(str.slice(4)),c=>c.charCodeAt(0))));
  return {nick,seed,hero,moves}
 }catch{throw Error(L("成绩码有误，请复制包含 SH1. 的完整内容。","Copy the entire code, including SH1. at the start."))}
}
$('shareRecord').onclick=async()=>{
 if(!shownRun)return;
 try{
  let nick=rules.nickname($('nickname').value);save('alias',nick);
  let code=makeCode(shownRun,nick);$('codebox').hidden=false;$('importCode').hidden=true;
  $('scoreCode').value=code;$('scoreCode').readOnly=true;
  try{await navigator.clipboard.writeText(code);message(L("已复制，发给朋友就能导入。","Copied! Send the code to a friend."))}
  catch{$('scoreCode').focus();$('scoreCode').select();message(L("请复制下方已选中的成绩码。","Copy the selected score code below."))}
 }catch(e){message(e.message,true);$('nickname').focus()}
};
$('enterCode').onclick=()=>{message();$('codebox').hidden=false;$('scoreCode').value='';$('scoreCode').readOnly=false;$('importCode').hidden=false;$('scoreCode').focus()};
$('importCode').onclick=()=>{
 try{let data=addRecord(parseCode($('scoreCode').value.trim()),false);showScores(data);$('codebox').hidden=true}
 catch(e){message(e.message,true)}
};

function frame(){
 let a=tiles.at(-2),b=tiles.at(-1);
 return {x:(a.x+b.x)/2,y:a.y}
}
function hud(){
 updateStage();
 $('score').textContent=points;$('best').textContent=best;
 $('combo').textContent=[streak?L("连中 × ","Streak × ")+streak:'',shield?L("✦ 护盾","✦ Shield"):'',streak>=5?L("彩虹尾迹","Rainbow trail"):''].filter(Boolean).join('　');
 $('hint').textContent=jumps<3?L("按住蓄力，松开起跳","Hold to charge, release to jump"):L("按住屏幕或空格蓄力","Hold the screen or Space to charge");
 $('training').textContent=jumps<3?L("新手引导 · ","Guide · ")+(jumps+1)+L("/3　松手让光点落在台上","/3　Aim the dot, then release"):'';
 if(jumps>=3&&challenge)$('training').textContent=jumps>challenge.goal?L("已超过好友！","You beat your friend!"):L('好友挑战 · 还差 '+(challenge.goal+1-jumps)+' 跳',jumpsText(challenge.goal+1-jumps)+' to win');
 if(jumps>0&&jumps%100===0)$('training').textContent=L('✦  第 '+jumps+' 跳 · 烟花庆典  ✦','✦  '+jumpsText(jumps)+' · Fireworks!  ✦');
 $('target').hidden=jumps>=3;
 let b=tiles.at(-1),dist=delta(feet,b);
 $('target').style.left=(dist-b.r*.38)/MAX*100+'%';$('target').style.width=b.r*.76/MAX*100+'%';meter(0)
}
function meter(x){$('fill').style.width=x*100+'%';$('fill').style.background=x>.94?'#ff8175':''}
function showMenu(v){
 earlyMs=null;$('runNotice').hidden=true;$('netHint').hidden=true;
 $('locale').hidden=!v;
 $('raceURL').hidden=$('inviteFriend').hidden=true;$('leaderBtn').hidden=!v;$('afterRank').hidden=true;
 $('menu').hidden=!v;$('hud').hidden=v;$('help').hidden=!v;$('pause').hidden=v;$('overlay').hidden=true;paused=false;held=null
}
function home(){
 mode='menu';$('sky').style.transform='';showMenu(true);events=[];pick(selected);tone(490)
}
function start(){
 react('',0);wantHero(selected,true);loadAtlas();openRun();region=transition=speechTime=stamps=met=chain=celebrate=0;grand=false;pathFx=null;$('talk').hidden=true;showMenu(false);oldBest=best;points=streak=jumps=perfects=0;shield=false;events=[];tiles=[{x:0,y:0,k:8,r:78}];tiles.push(makeNext(tiles[0],1));feet={x:0,y:0};cam=frame();mode='ready';clock=power=0;hud();networkInfo();tone(523);tone(784,.16,.05,.1)
}
function dialog(title,content,label,callback,menu=false){
 $('overlay').dataset.end=mode==='over'?'yes':'no';$('runNotice').hidden=true;
 $('raceURL').hidden=$('inviteFriend').hidden=$('afterRank').hidden=true;paused=true;$('heading').textContent=title;$('copy').innerHTML=content;$('yes').textContent=label;$('overlay').hidden=false;$('yes').onclick=()=>{paused=false;$('overlay').hidden=true;callback()};$('home').hidden=menu;
}
function pause(){
 if(paused||mode==='menu'||mode==='over')return;
 cancel();dialog(L("休息一下","Paused"),L('本局 '+points+' 分　·　已跳 '+jumps+' 次',pointsText(points)+' · '+jumpsText(jumps)),L("继续游戏","Resume"),()=>{dt0=now()})
}
$('pause').onclick=pause;$('home').onclick=home;$('start').onclick=start;
$('help').onclick=()=>dialog(L("怎么玩？","How to play"),L("<p><strong>按住屏幕或空格</strong>蓄力，松开起跳。按得越久，跳得越远。前 3 跳有落点提示。</p><p>落台得 1 分。<strong>连续踩中圆心</strong>依次得 2、4、6、8、10 分，之后每次 10 分。每连中 3 次可获得一层防坠护盾，最多存一层。</p><p>六种金环 AI 台<strong>额外加 5 分</strong>，跳到同名台本跳总分翻倍。每 10 跳换景，连中 5 次解锁彩虹尾迹。踩空会消耗护盾，没护盾时本局结束。</p><p>每段 10 跳，完成左上角的目标能摘一颗星，星星单独计数。每百跳都有烟花。结算时点<strong>发起同路线挑战</strong>，朋友能用同一角色跳这条路。换角色即可退出挑战。</p><small>同人游戏 · 角色立绘 © <a href=\"https://github.com/lokicorvus/crosspet\" target=\"_blank\" rel=\"noopener\">CrossPet</a> · 设定来自上善无形、ZipZipPipe 与社区。原图未修改。<br><a href=\"LICENSE.md\" target=\"_blank\">CC BY-NC-SA 4.0 署名与授权</a>　<a href=\"icons-license.txt\" target=\"_blank\">图标 © LobeHub</a></small>","<p><strong>Hold the screen or Space</strong> to charge. Release to jump. Hold longer to go farther. The dot shows where you’ll land for your first three jumps.</p><p>Land for 1 point. Hit the center in a row to score <strong>2, 4, 6, 8, then 10</strong> points per jump. Every third center in a streak earns a shield. You can hold one. A shield saves you from a fall. Land five centers in a row for a rainbow trail.</p><p>Gold-ringed AI platforms add <strong>5 points</strong>. Match your buddy’s platform to double the whole jump score.</p><p>The sky changes every ten jumps. Complete the goal at the top left to earn a star. Stars count separately. Every 100 jumps, look up for fireworks!</p><p>After a run, tap <strong>Challenge a friend</strong> to share your route and buddy. Change buddies to exit a challenge.</p><small>Fan game · Character art © <a href=\"https://github.com/lokicorvus/crosspet\" target=\"_blank\" rel=\"noopener\">CrossPet</a> · Original designs by Shangshan Wuxing, ZipZipPipe and the community. Artwork unchanged.<br><a href=\"LICENSE.md\" target=\"_blank\">CC BY-NC-SA 4.0 credits</a> · <a href=\"icons-license.txt\" target=\"_blank\">Icons © LobeHub</a></small>"),L("知道了","Got it"),()=>{},true);
function strength(t){return clamp(t/1130,0,1)}
let earlyMs=null;
function press(key){
 if((mode!=='ready'&&mode!=='pan')||paused||held!==null||earlyMs!==null)return;
 react('',0);held=key;if(mode==='ready')mode='charging';launch=now();power=0;lastTick=-1;tone(240,.11,.035)
}
function cancel(){
 if(mode==='charging')mode='ready';if(mode==='ready'||mode==='pan'){meter(0);power=0}held=null;earlyMs=null
}
function release(key){
 if(held!==key||(mode!=='charging'&&mode!=='pan')||paused)return;
 held=null;let ms=clamp(Math.round(now()-launch),0,1130);if(mode==='pan'){earlyMs=ms;power=strength(ms);meter(power);return}fireJump(ms)
}
function fireJump(ms){
 round.moves.push(ms);power=strength(ms);meter(power);
 let b=tiles.at(-1);dest=lerpPt(feet,b,power*MAX/delta(feet,b));clock=0;mode='air';pathFx={a:feet,b:dest,combo:streak,d:335+210*power,age:0,height:77+80*power};tone(330,.21,.06,0,920)
}
cv.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;e.preventDefault();cv.setPointerCapture?.(e.pointerId);press(e.pointerId)};
window.addEventListener('pointerup',e=>release(e.pointerId));window.addEventListener('pointercancel',e=>{if(held===e.pointerId)cancel()});
window.addEventListener('keydown',e=>{
 if(leaders.open||e.isComposing||e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;
 if(e.code==='Escape'&&!e.repeat){if(paused&&mode!=='over')$('yes').click();else pause();return}
 if(!['Space','Enter'].includes(e.code))return;
 if(e.target.tagName==='BUTTON'&&(paused||mode==='menu')&&e.target!==$('start'))return;
 e.preventDefault();if(e.repeat)return;
 if(paused){$('yes').click();return}
 if(mode==='menu'){start();return}
 press(e.code)
});
window.addEventListener('keyup',e=>release(e.code));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('blur',pause);
function burst(p,text,good=true){
 events.push({p,t:0,text,good,parts:Array.from({length:good?15:6},()=>[rand(-90,90),rand(60,155),rand(3,7)])})
}
function land(){
 let a=tiles.at(-2),b=tiles.at(-1),err=delta(dest,b);clock=0;
 if(err<=b.r){
  feet=dest;jumps++;let hit=err<=b.r*.33;
  streak=hit?streak+1:0;if(hit)perfects++;
  if(hit&&streak>=3)react('proud',1410);
  else if(hit)react('happy',1200);
  else if(err>b.r*.72)react('edge',1090);
  else react('happy',860);
  let earned=hit&&streak%3===0&&!shield;if(earned)shield=true;
  let match=b.k===own[selected],ai=isAI(b.k);
  let score=((hit?Math.min(10,2*streak):1)+(ai?5:0))*(match?2:1);
  stamp(hit,ai);if(ai)greet(b.k,hit,match);
  else if(earned)say(names[selected],[L("放心跳。我守一次。","Jump. I’ll catch you once."),L("叮！解锁一次读档机会！","Ding! One free reload unlocked!"),L("我会接住你。仅限下一次失足。","I’ve got you. For one fall only."),L("我愿意破例一次。就一次。","I’ll make an exception. Just one."),L("放心浪，翻车我捞你一次。","Go nuts. One bailout on me."),L("你就放心跳，我保准接得稳稳的！","Go on, jump! I promise I’ll catch you!")][selected],own[selected]);
  points+=score;if(points>best){best=points;save('best',best)}
  burst(b,(match?L("本命 ×2  ","Match ×2  "):hit?L("正中！","Perfect! "):ai?L("AI 奖励 ","AI bonus "):'')+'+'+score);
  let f=[523,659,784,880,1046,1175][Math.min(5,streak)];tone(f,.21);if(hit||ai)tone(f*1.5,.25,.045,.08);
  tiles.push(makeNext(b,jumps+1));if(tiles.length>5)tiles.shift();fromCam=cam;mode='pan';hud();
 }else if(delta(dest,a)<=a.r){
  mode='ready';react('oops',720);feet=dest;burst(a,L("再按久一点","Hold longer"),false);hud();tone(300)
 }else{
  mode=shield?'rescue':'fall';if((objective(region).id===1||objective(region).id===4)&&met<objective(region).goal)met=0;chain=0;streak=0;shield=false;hud();tone(350,.43,.065,0,80)
 }
}
function finish(){
 mode='over';const short=power*MAX<delta(feet,tiles.at(-1));let msg=short?L("差一点，再按久些！","Just short! Hold a little longer."):L("跳远啦，早点松手！","Too far! Release a little sooner.");
 const overArt=spriteReady(poses[selected].oops)?poses[selected].oops.src:spriteReady(players[selected])?players[selected].src:spriteURL(art[selected].split('_')[0]+'_oops');
 queueSprite(poses[selected].oops,1);pumpSprites();
 dialog(points>oldBest?L("新纪录！","New best!"):L("本局结束","Game over"),'<div style="display:flex;align-items:center;justify-content:center;gap:14px"><img class="overArt" style="height:min(12dvh,96px);width:auto" alt="" src="'+overArt+'"><em>'+points+'</em></div>'+world(region).name+L(' · 成功 '+jumps+' 跳　·　正中 '+perfects+' 次<br>本局摘星 × ',' · '+jumpsText(jumps)+'<br>'+perfects+(perfects===1?' center':' centers')+' · Stars × ')+stamps+(challenge?(jumps>challenge.goal?L(' · 挑战成功！',' · You won!'):L(' · 好友 '+challenge.goal+' 跳',' · Friend · '+jumpsText(challenge.goal))):'')+'<br>'+msg+'<small class="lastWords"><b>'+names[selected]+'</b>'+L('「',' “')+(short?shortMissLines:missLines)[selected]+L('」','”')+'</small>',L("再来一局","Play again"),start);
 const overImg=$('copy').querySelector('.overArt');
 if(overImg)overImg.onerror=()=>{queueSprite(poses[selected].oops,1);pumpSprites();if(spriteReady(players[selected]))overImg.src=players[selected].src};
 closeRun()
}
function step(ms,t){
 celebrate=Math.max(0,celebrate-ms);remaining=Math.max(0,remaining-ms);reactionAge+=ms;clock+=ms;transition=Math.max(0,transition-ms);
 if(pathFx&&(pathFx.age+=ms)>pathFx.d+335)pathFx=null;
 if(speechTime>0){speechTime-=ms;$('talk').style.opacity=Math.min(1,Math.max(0,speechTime/200));if(speechTime<=0)$('talk').hidden=true}
 if(mode==='charging'||(mode==='pan'&&held!==null)){
  power=strength(t-launch);meter(power);
  let tick=Math.floor(power*10);if(tick!==lastTick){lastTick=tick;tone(260+tick*46,.085,.024)}
 }
 if(mode==='air'&&clock>=335+210*power)land();
 else if(mode==='pan'){
  let f=ease(clamp(clock/430,0,1));cam=lerpPt(fromCam,frame(),f);
  if(f===1){clock=0;mode=held!==null?'charging':'ready';if(earlyMs!==null){const ms=earlyMs;earlyMs=null;fireJump(ms)}}
 }else if(mode==='fall'&&clock>590)finish();
 else if(mode==='rescue'&&clock>=610){mode='ready';feet={...tiles.at(-2)};clock=0;react('saved',960);hud();burst(feet,L("护盾救援","Shield save!"));say(names[selected],rescueLines[selected],own[selected]);tone(820)}
 events.forEach(e=>e.t+=ms);events=events.filter(e=>e.t<940)
}
function render(t){
 let a=tiles.at(-2),b=tiles.at(-1),ys=.56;
 let scale=Math.min(H/626,W/(Math.abs(b.x-a.x)+202),W/420*1.26);
 if(mode==='pan')scale=mix(Math.min(H/626,W/(Math.abs(a.x-(tiles.at(-3)?.x||0))+202),W/420*1.26),scale,ease(clamp(clock/430,0,1)));
 c.save();c.translate(W/2,H*.645);c.scale(scale,scale);
 const X=p=>p.x-cam.x,Y=p=>(p.y-cam.y)*ys;
 let p=feet,z=0,rot=0,sq=Math.sin(t*.005)*.014,alpha=1;
 if(mode==='charging'||(mode==='pan'&&held!==null))sq=.06+.21*power;
 if(mode==='air'){
  let u=clamp(clock/(335+210*power),0,1);p=lerpPt(feet,dest,u);z=(77+80*power)*4*u*(1-u);
  rot=Math.sign(dest.x-feet.x)*.23*Math.sin(Math.PI*u);sq=-.1*Math.sin(u*Math.PI*2)
 }
 if(mode==='pan')sq=.18*Math.sin(Math.PI*clamp(clock/180,0,1));
 if(mode==='fall'){p=dest;let f=clock/570;rot=f*3;z=-f*f*320;alpha=Math.max(0,1-f*f)}
 if(mode==='rescue'){let u=clock/610;p=lerpPt(dest,a,ease(u));z=80*Math.sin(Math.PI*u);rot=-.3*Math.sin(Math.PI*u)}
 function drawPlayer(){
  c.save();c.globalAlpha=alpha;
  let x=X(p),y=Y(p)-z;
  if(shield||mode==='rescue'){oval(c,x,y-46,61,62,'#a4fcff33','#ffffffdb',2.5);star(c,x+44,y-87,10,'#fff58d')}
  let pose=mood();
  let pop=mode==='pan'?Math.sin(Math.PI*clamp((clock-95)/270,0,1)):0;
  doll(x,y,104+pop*5,rot,sq,1,pose);c.restore()
 }
 let behind=mode==='fall'&&dest.y<a.y&&clock>180;
 for(let i=tiles.length-1;i>=0;i--){
  let q=tiles[i],x=X(q),y=Y(q);
  if(i<tiles.length-2&&y>H*.39/scale+100)continue;
  if(behind&&i===tiles.length-2)drawPlayer();
  let grow=q===b&&mode==='pan'?.15+.85*ease(clamp(clock/350,0,1)):1;
  c.save();
  if(q===a&&q.k===10&&mode==='pan'){let w=Math.sin(clock*.025)*Math.exp(-clock/140);c.translate(x,y);c.scale(1+w*.15,1-w*.27);c.translate(-x,-y)}
  disk(x,y,q.r*grow,q.k,t,q===b,i<tiles.length-2?.47:1);c.restore();
  if(q===b&&isAI(b.k)){
    let badge=b.k===own[selected]?L("本命 ×2","Match ×2"):'✦ +5';
    c.save();c.translate(x,y-q.r*.65-15+3*Math.sin(t*.004));c.font='900 17px Arial';c.textAlign='center';c.textBaseline='middle';
    c.lineWidth=4;c.strokeStyle='#a45c0a';c.strokeText(badge,0,0);c.fillStyle='#fff59d';c.fillText(badge,0,0);c.restore()
  }
 }
 if(mode==='charging'||(mode==='pan'&&held!==null)){
  let L=delta(feet,b),to=lerpPt(feet,b,power*MAX/L),guided=jumps<3;
  for(let j=1;j<=(guided?11:6);j++){
   let u=j/12,q=lerpPt(feet,to,u);
   oval(c,X(q),Y(q)-(77+80*power)*4*u*(1-u),3.1,3.1,'#ffffffef','#509cf1',.7)
  }
  if(guided){oval(c,X(to),Y(to),11,7,delta(to,b)<b.r?'#43ed9c':'#ff9e48','#fff',3);oval(c,X(to),Y(to),3,2,'white')}
 }
 ribbon(X,Y);
 if(!behind){
  if(mode!=='fall')oval(c,X(p),Y(p),26-z*.09,6,'#224d8d38');
  drawPlayer()
 }
 for(let e of events){
  let u=e.t/940,x=X(e.p),y=Y(e.p);c.save();c.globalAlpha=1-u*u;
  if(e.good){oval(c,x,y,25+77*u,14+43*u,null,'white',4*(1-u));
   for(let [dx,dy,r] of e.parts)star(c,x+dx*u,y-dy*u+65*u*u,r,dx<0?'#fff895':'white',4,u*5)}
  c.font='900 22px "Microsoft YaHei",sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#285198';c.fillStyle=e.good?'#fff993':'#fff';
  let tx=clamp(x,-W/(2*scale)+80,W/(2*scale)-80);c.strokeText(e.text,tx,y-123-35*u);c.fillText(e.text,tx,y-123-35*u);c.restore()
 }
 c.restore()
}
function loop(t){
 let ms=clamp(t-dt0,0,50);dt0=t;
 if(!paused){
  c.clearRect(0,0,W,H);viewSky(t);sky(t);
  if(mode==='menu')lobby(t);else{step(ms,t);render(t)}
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop);


/* ---------- level: cards and trophies charge a ten-cell bar; every level improves the odds of the ordinary packs ---------- */
const levelRow=byId('levelRow'),levelBar=byId('levelBar'),levelNum=byId('levelNum');
levelBar.innerHTML='<i></i>'.repeat(LEVEL_CELLS);
save.level.tints??=[];
const levelShown={lv:save.level.lv,charge:save.level.charge,tints:save.level.tints.slice()};
const EXP_NAMES=['普通卡','稀有卡','超稀有卡','SSR卡','UR卡'];
const EXP_BASE=[['#9aa6ba'],['#2f7bff'],['#8b4dff'],['#ff9412'],['#ff3d7f','#ff9f0a','#f5c400','#18c98f','#2f9bff','#a855f7']];
// every rarity flies in many shades of its own colour
const EXP_SHADES=EXP_BASE.map(list=>list.flatMap(c=>[mixHex(c,'#ffffff',.5),mixHex(c,'#ffffff',.25),c,c,mixHex(c,'#000000',.18),mixHex(c,'#000000',.34)]));
const EXP_FILL=['linear-gradient(180deg,#e6ebf3,#aab4c6)','linear-gradient(180deg,#8cc0ff,#2f6fe0)','linear-gradient(180deg,#c9a3ff,#7a3fe0)','linear-gradient(180deg,#ffd27a,#f08a12)','linear-gradient(90deg,#ff3d7f,#ff9f0a,#f5c400,#18c98f,#2f9bff,#a855f7)'];
let chargeQueue=[],chargeBusy=false,chargeEpoch=0,activeChargeItems=[];
let fastTrophyItems=[],fastTrophyRunning=false,trophyUpgradePending=false,trophyFlushTimer=0;
const cellTimers=new Map();
function clearTint(cell){clearTimeout(cellTimers.get(cell));cellTimers.delete(cell);cell.style.background='';cell.classList.remove('tint','ur');}
const paintCell=(cell,tier)=>{cell.classList.toggle('ur',tier===4);cell.style.background=tier===4?'':EXP_FILL[tier];}; // rainbow cells take the UR look from the stylesheet
// the market opens at level 2 and gifts at level 3
function renderDock(){
  let changed=!renderDock.ready;
  const shown=[['marketButton',GAME_RULES.MARKET_UNLOCK_LEVEL],['giftButton',GAME_RULES.GIFT_UNLOCK_LEVEL]].map(([id,need])=>{const el=byId(id),open=levelShown.lv>=need;if(el.hidden===open){changed=true;if(open&&renderDock.ready)el.classList.add('unlock');el.hidden=!open;}return open;});
  if(changed){document.querySelector('.home-entries').style.gridTemplateColumns=`repeat(${3+Number(shown[0])},1fr)`;renderDock.ready=true;
    if(typeof fitDock==='function')requestAnimationFrame(fitDock);}

}
function renderLevel(){
  renderDock();renderChest();updateBaseBatchButton();
  if(renderLevel.lastLv!==levelShown.lv){renderLevel.lastLv=levelShown.lv;levelNum.textContent=levelShown.lv+' 级';}
  [...levelBar.children].forEach((cell,i)=>{const on=i<levelShown.charge;cell.classList.toggle('on',on);if(!cellTimers.has(cell)){cell.classList.remove('tint');if(on)paintCell(cell,levelShown.tints[i]??0);else{cell.style.background='';cell.classList.remove('ur');}}});
}
// the save moves at once; the bar on activeScreen catches up when the player is home
function gainExp(tier){
  const L=save.level;L.tints??=[];
  const up=()=>{L.charge=0;L.lv++;L.tints=[];save.chests=(save.chests??0)+1;}; // every level drops a chest
  for(let n=LEVEL_CHARGE[tier]??0;n>0;n--){if(L.charge>=LEVEL_CELLS)up();L.charge++;L.tints.push(tier);}
  if(L.charge>=LEVEL_CELLS)up();
  applyLevel();
}
const chargeItem=(tier,from,name)=>({tier,from,label:(name??EXP_NAMES[tier])+' exp+'+LEVEL_CHARGE[tier]});
function addCharge(tiers){for(const tier of tiers){gainExp(tier);chargeQueue.push(chargeItem(tier,'pack'));}}
function levelUpFx(){
  levelRow.classList.remove('up');void levelRow.offsetWidth;levelRow.classList.add('up');sfx('levelUp');
  const bar=levelBar.getBoundingClientRect(),num=levelNum.getBoundingClientRect(),cx=bar.x+bar.width/2,cy=bar.y+bar.height/2,gold=['#ffe9a6','#f6c84e','#ffffff','#8fe07a','#35b04f'];
  for(let i=0;i<LEVEL_CELLS;i++)emit(bar.x+bar.width*(i+.5)/LEVEL_CELLS,cy,7,{colors:gold,angle:-Math.PI/2,spread:Math.PI*1.2,speed:[90,360],life:[.6,1.3],size:[1.6,4],gravity:380,drag:1.6,delay:i*.018});
  ring(cx,cy,'#f6c84e',bar.width*.75,.8);ring(cx,cy,'#8fe07a',bar.width*1.1,1,.08);ring(num.x+num.width/2,num.y+num.height/2,'#ffe9a6',60,.7,.05);
  const splash=byId('levelSplash');splash.textContent=levelShown.lv+' 级';splash.classList.remove('go');void splash.offsetWidth;splash.classList.add('go');
}
function levelUnit(tier){ // one cell lights in the colour of what filled it, and turns green a second later
  if(levelShown.charge>=LEVEL_CELLS){levelShown.charge=0;levelShown.tints=[];levelShown.lv++;[...levelBar.children].forEach(clearTint);renderLevel();levelUpFx();}
  const cell=levelBar.children[levelShown.charge];levelShown.charge++;levelShown.tints.push(tier);
  clearTint(cell);cell.classList.add('on','tint');paintCell(cell,tier);
  cell.classList.remove('pop');void cell.offsetWidth;cell.classList.add('pop');
  cellTimers.set(cell,setTimeout(()=>{cellTimers.delete(cell);cell.classList.remove('tint');},1000)); // the glow fades, the colour stays
}
const CHARGE_T={burst:.42,gather:.34,hold:.26,depart:.42,fly:.5,gap:.5};
// card exp rises from the collection entry, trophy exp from the trophy entry
const expStack=[]; // one column of slots for both entries, so bubbles never overlap
function chargeSource(from){
  const r=byId(from==='pack'?'binderButton':'trophyButton').getBoundingClientRect();
  return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height,top:r.y};
}
function expBubble(item,src){ // a new bubble takes the lowest slot and lifts the ones before it
  const stack=expStack,el=document.createElement('div'),cut=item.label.lastIndexOf(' ');
  el.className='exp-tag t'+item.tier;el.innerHTML=`<i></i><span>${item.label.slice(0,cut)}</span><b>${item.label.slice(cut+1)}</b>`;
  document.body.appendChild(el);
  const half=el.offsetWidth/2+8;el.style.left=Math.max(half,Math.min(innerWidth-half,src.x))+'px';el.style.top=(src.top-8)+'px';
  stack.unshift(el);stack.forEach((bubble,i)=>bubble.style.setProperty('--slot',i));
  void el.offsetWidth;el.classList.add('in');
  item.el=el;item.stack=stack;
}
function expBubbleGone(item,quick){
  const el=item.el;if(!el)return;item.el=null;
  const i=item.stack.indexOf(el);if(i>=0)item.stack.splice(i,1);
  if(quick){el.remove();return;}
  el.classList.add('out');setTimeout(()=>el.remove(),460);
}
// Trophy text stays above its entry for the same reading time as card EXP.
const trophyTextItems=new Set();
function showTrophyText(item,src){
  const label={tier:item.tier,label:item.label};
  expBubble(label,src);label.el.classList.add('trophy-exp-tag');
  trophyTextItems.add(label);
  label.timer=setTimeout(()=>{
    trophyTextItems.delete(label);expBubbleGone(label);
  },(CHARGE_T.burst+CHARGE_T.gather+CHARGE_T.hold+CHARGE_T.depart)*1000);
}
function clearTrophyText(){
  for(const label of trophyTextItems){clearTimeout(label.timer);expBubbleGone(label,true);}
  trophyTextItems.clear();
  document.querySelectorAll('.trophy-exp-tag').forEach(el=>el.remove());
}
// the bar on activeScreen is the save minus the exp still waiting to fly in, so nothing is played twice
function shownFromSave(){
  const L=save.level;let lv=L.lv,charge=L.charge,tints=(L.tints??=[]).slice();
  const pending=[...chargeQueue,...activeChargeItems,...dockCharges,...fastTrophyItems].filter(item=>!item.credited);
  for(const item of pending.reverse())for(let n=Math.max(0,(LEVEL_CHARGE[item.tier]??0)-(item.filled??0));n>0;n--){if(charge===0){if(lv<=1)break;lv--;charge=LEVEL_CELLS;tints=Array(LEVEL_CELLS).fill(0);}charge--;tints.pop();}
  levelShown.lv=lv;levelShown.charge=charge;levelShown.tints=tints;
}
// Trophy rewards are saved by gainExp once. Their fast visuals never block card exp.
function announceTrophyUpgrade(){
  if(!trophyUpgradePending||activeScreen!=='home'||opening||grip)return;
  trophyUpgradePending=false;
  const before=levelShown.lv;
  // A trophy crossed a saved level boundary. Earlier earned card exp may still be in flight:
  // settle those units now as part of the same level, but let their original visuals finish.
  for(const item of [...chargeQueue,...activeChargeItems,...dockCharges,...fastTrophyItems]){
    item.credited=true;item.filled=LEVEL_CHARGE[item.tier]??0;
  }
  clearTimeout(levelSoon);levelSoon=null;
  for(const cell of levelBar.children)clearTint(cell);
  shownFromSave();renderLevel();
  if(levelShown.lv>before){
    levelFrom=levelFrom===null?before:Math.min(levelFrom,before);
    levelUpFx();levelUpDialog();levelFrom=levelShown.lv;
  }else if(levelFrom!==null){levelUpDialog();}
}
// Cached level-bar cell centers eliminate per-frame getBoundingClientRect() layout thrashing inside fxLoop.
let _barCellCenters=null;
function levelCellCenter(idx){
  if(!_barCellCenters){
    _barCellCenters=[...levelBar.children].map(el=>{const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
  }
  return _barCellCenters[Math.min(LEVEL_CELLS-1,Math.max(0,idx))]||{x:innerWidth/2,y:96};
}
addEventListener('resize',()=>{_barCellCenters=null;});

function flushTrophyExp(){
  if(activeScreen!=='home'||opening||batchOpening||typeof dockCharges==='undefined')return;
  if(!dockCharges.length&&!trophyUpgradePending)return;
  if(grip){if(!trophyFlushTimer)trophyFlushTimer=setTimeout(()=>{trophyFlushTimer=0;flushTrophyExp();},80);return;}
  clearTimeout(trophyFlushTimer);trophyFlushTimer=0;
  announceTrophyUpgrade();
  if(!dockCharges.length)return;
  const exp=dockCharges.splice(0);
  if(motion.matches||Perf.isLite){const before=levelShown.lv;shownFromSave();renderLevel();if(levelShown.lv>before){levelFrom??=before;levelUpFx();levelUpDialog();}return;}
  _barCellCenters=null;
  const now=performance.now(),src=chargeSource('dock');
  for(const item of exp){
    const units=LEVEL_CHARGE[item.tier]??0,count=Math.min(Perf.isEco?20:48,14+units*2),shades=EXP_SHADES[item.tier];
    item.start=now;item.filled=item.credited?units:0;item.arrived=0;
    item.parts=Array.from({length:count},(_,i)=>({sx:src.x+(Math.random()-.5)*src.w*.35,sy:src.y+(Math.random()-.5)*8,leave:CHARGE_T.depart*.5*i/count,bend:(Math.random()-.5)*110,size:(1.8+Math.random()*2.4)*(item.tier>=3?1.2:1),color:shades[Math.floor(Math.random()*shades.length)],star:i%3===0,hist:[],done:false}));
    showTrophyText(item,src);
    fastTrophyItems.push(item);
  }
  if(fastTrophyRunning)return;
  fastTrophyRunning=true;
  fxHooks.push(()=>{
    if(activeScreen!=='home'){
      for(const item of fastTrophyItems)expBubbleGone(item,true);fastTrophyItems=[];fastTrophyRunning=false;shownFromSave();renderLevel();return false;
    }
    const time=performance.now();
    for(const item of fastTrophyItems){
      const t=(time-item.start)/1000,units=LEVEL_CHARGE[item.tier]??0;
      const {x:tx,y:ty}=levelCellCenter(levelShown.charge>=LEVEL_CELLS?0:levelShown.charge);
      for(const p of item.parts){
        if(p.done||t<p.leave)continue;
        const k=Math.min(1,(t-p.leave)/(CHARGE_T.fly*.5)),e=easeInOut(k),u=1-e;
        const cx=(p.sx+tx)/2+p.bend,cy=Math.min(p.sy,ty)-60-Math.abs(p.bend)*.3;
        const x=u*u*p.sx+2*u*e*cx+e*e*tx,y=u*u*p.sy+2*u*e*cy+e*e*ty,size=p.size*(1-.5*e);
        if(k>=1){p.done=true;item.arrived++;continue;}
        p.hist.push(x,y);if(p.hist.length>(Perf.isEco?6:8))p.hist.splice(0,2);
        for(let h=0;h<p.hist.length-2;h+=2){const f=(h/2+1)/(p.hist.length/2);mote(p.hist[h],p.hist[h+1],size*f*.7,p.color,f*.35,false);}
        mote(x,y,size,p.color,Math.min(1,k*8),p.star);
      }
      const due=Math.floor(item.arrived/item.parts.length*units+1e-6);
      while(item.filled<due){item.filled++;levelUnit(item.tier);sfx('cell',(levelShown.charge+LEVEL_CELLS-1)%LEVEL_CELLS);}
      item.done=item.arrived>=item.parts.length;
    }
    fastTrophyItems=fastTrophyItems.filter(item=>!item.done);
    if(fastTrophyItems.length)return true;
    fastTrophyRunning=false;
    const before=levelShown.lv;shownFromSave();renderLevel();
    if(levelShown.lv>before){levelFrom??=before;levelUpFx();levelUpDialog();}
    return false;
  });
  startFx();
}
function playCharge(){
  if(batchOpening||activeScreen==='result'&&resultSource==='batch')return;
  flushTrophyExp();
  if(chargeBusy||opening)return; // a pack being torn: the exp waits until the player is back home
  if(!chargeQueue.length){if(levelFrom!==null&&levelDialog.hidden)levelUpDialog();return;} // a level-up skipped while opening fast is settled once the player is home
  levelFrom??=levelShown.lv;
  const settle=()=>{shownFromSave();renderLevel();checkTrophies();};
  if(motion.matches||Perf.isLite||activeScreen!=='home'){chargeQueue=[];settle();levelUpDialog();return;}
  chargeBusy=true;const epoch=++chargeEpoch;_barCellCenters=null;
  if(save.level.lv>levelShown.lv)blockForLevel(true);
  const T=CHARGE_T,streamAt=T.burst+T.gather+T.hold,items=[];activeChargeItems=items;let clock=0;
  const take=()=>{const gap=chargeQueue.length>=3?T.gap*.35:T.gap;
    while(chargeQueue.length){const item=chargeQueue.shift();items.push({...item,start:Math.max(clock,items.length?items.at(-1).start+gap:0),parts:null,done:false,filled:item.credited?LEVEL_CHARGE[item.tier]:0,arrived:0});}};
  const finish=()=>{if(epoch!==chargeEpoch)return;for(const item of items)expBubbleGone(item,true);activeChargeItems=[];chargeBusy=false;settle();if(chargeQueue.length)playCharge();else levelUpDialog();};
  take();
  let last=performance.now();
  fxHooks.push(()=>{
    if(epoch!==chargeEpoch)return false;
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
    clock+=dt;take();
    if(activeScreen!=='home'){for(const item of items)expBubbleGone(item,true);activeChargeItems=[];chargeQueue=[];chargeBusy=false;settle();blockForLevel(false);return false;}
    const {x:tx,y:ty}=levelCellCenter(levelShown.charge>=LEVEL_CELLS?0:levelShown.charge);
    for(const item of items){
      const t=clock-item.start;if(t<0||item.done)continue;
      if(!item.parts){
        const src=chargeSource(item.from),units=LEVEL_CHARGE[item.tier],count=Math.min(Perf.isEco?24:48,14+units*2),shades=EXP_SHADES[item.tier];
        item.parts=Array.from({length:count},(_,i)=>{const ang=-Math.PI/2+(Math.random()-.5)*2.4;return {sx:src.x+(Math.random()-.5)*src.w*.4,sy:src.y,vx:Math.cos(ang),vy:Math.sin(ang),reach:40+Math.random()*60,
          spin:(Math.random()<.5?-1:1)*(1.2+Math.random()*1.4),phase:Math.random()*TAU,orbit:.75+Math.random()*.55,
          size:(1.8+Math.random()*2.4)*(item.tier>=3?1.2:1),color:shades[Math.floor(Math.random()*shades.length)],star:i%3===0,
          leave:streamAt+T.depart*(i/count)+Math.random()*.05,bend:(Math.random()-.5)*120,hist:[],done:false};});
        item.count=count;
        expBubble(item,src);
        const tag=item.el?.getBoundingClientRect();
        if(tag){item.gx=tag.x+tag.width/2;item.gy=tag.y+tag.height/2;item.gw=tag.width*.56;}
      }
      if(t>=streamAt&&item.el&&!item.el.classList.contains('drain'))item.el.classList.add('drain');
      const gw=item.gw??50;
      for(const p of item.parts){
        if(p.done)continue;
        const k1=Math.min(1,t/T.burst),e1=1-Math.pow(1-k1,3);
        const ax=p.sx+p.vx*p.reach*e1,ay=p.sy+p.vy*p.reach*e1;
        const ao=p.phase+t*p.spin*2.2,bx=item.gx+Math.cos(ao)*gw*p.orbit,by=item.gy+Math.sin(ao)*14*p.orbit;
        let x=ax,y=ay,size=p.size,alpha=Math.min(1,t*8);
        if(t>T.burst){const k2=Math.min(1,(t-T.burst)/T.gather),e2=k2*k2*(3-2*k2);x=ax+(bx-ax)*e2;y=ay+(by-ay)*e2;}
        if(t>p.leave){
          if(p.fx===undefined){p.fx=x;p.fy=y;}
          const k3=Math.min(1,(t-p.leave)/T.fly),e3=k3<.5?4*k3*k3*k3:1-Math.pow(-2*k3+2,3)/2;
          const cx=(p.fx+tx)/2+p.bend,cy=Math.min(p.fy,ty)-60-Math.abs(p.bend)*.3;
          const u=1-e3;x=u*u*p.fx+2*u*e3*cx+e3*e3*tx;y=u*u*p.fy+2*u*e3*cy+e3*e3*ty;size=p.size*(1-.5*e3);
          if(k3>=1){p.done=true;item.arrived++;continue;}
        }
        p.hist.push(x,y);if(p.hist.length>(Perf.isEco?6:10))p.hist.splice(0,2);
        for(let h=0;h<p.hist.length-2;h+=2){const f=(h/2+1)/(p.hist.length/2);mote(p.hist[h],p.hist[h+1],size*f*.7,p.color,alpha*f*.35,false);}
        mote(x,y,size,p.color,alpha*(.85+.15*Math.sin(clock*10+p.phase)),p.star);
      }
      const units=LEVEL_CHARGE[item.tier],due=Math.floor(item.arrived/item.count*units+1e-6);
      while(item.filled<Math.min(units,due)){item.filled++;levelUnit(item.tier);sfx('cell',(levelShown.charge+LEVEL_CELLS-1)%LEVEL_CELLS);
        const c=levelCellCenter((levelShown.charge+LEVEL_CELLS-1)%LEVEL_CELLS);
        emit(c.x,c.y,6,{colors:EXP_SHADES[item.tier],spread:TAU,speed:[40,140],life:[.25,.5],size:[1,2.4],gravity:40,drag:3});}
      if(item.el&&item.parts.every(p=>p.done||p.fx!==undefined))expBubbleGone(item);
      if(item.arrived>=item.count){while(item.filled<units){item.filled++;levelUnit(item.tier);}item.done=true;expBubbleGone(item);}
    }
    if(levelShown.charge>=LEVEL_CELLS&&save.level.lv>levelShown.lv&&!levelSoon)levelSoon=setTimeout(()=>{
      levelSoon=null;if(activeScreen!=='home'||levelShown.charge<LEVEL_CELLS)return;
      levelShown.charge=0;levelShown.tints=[];levelShown.lv++;[...levelBar.children].forEach(clearTint);renderLevel();levelUpFx();
      levelFrom??=levelShown.lv-1;levelUpDialog();levelFrom=levelShown.lv;
    },250);
    if(items.length&&items.every(item=>item.done)&&!chargeQueue.length){setTimeout(finish,1050);return false;}
  });
  startFx();
}
// while a level-up plays out, nothing else on the page can be touched
function blockForLevel(on){byId('levelBlock').hidden=true;} // only the visible upgrade window may intercept input
function recoverChargeFx(){
  clearTrophyText();
  if(!chargeBusy&&!fastTrophyRunning)return;
  fastTrophyItems=[];fastTrophyRunning=false;
  ++chargeEpoch;chargeBusy=false;chargeQueue=[];activeChargeItems=[];
  clearTimeout(levelSoon);levelSoon=null;
  for(const el of expStack)el.remove();expStack.length=0;
  document.querySelectorAll('.exp-tag').forEach(el=>el.remove());
  blockForLevel(false);
  try{shownFromSave();renderLevel();checkTrophies();levelUpDialog();}catch(e){console.warn('Level visual recovery interrupted',e);}
}
function oddsPct(weights,i){
  const p=100*weights[i]/weights.reduce((a,b)=>a+b,0);
  const rounded=p.toFixed(4);
  return p>0&&rounded==='0.0000'?'&lt;0.0001%':rounded+'%';
}
// the level-up window: where the player was, where they are, and what each rarity's odds became
let levelFrom=null,levelSoon=null,levelDialogFrom=null,levelDialogTo=null;
const levelDialog=byId('levelDialog');
function levelUpDialog(){
  if(activeScreen!=='home'||opening||grip){blockForLevel(false);return;} // shown the next time the player is home
  const open=!levelDialog.hidden&&levelDialogFrom!==null,from=open?levelDialogFrom:levelFrom,to=levelShown.lv;levelFrom=null;
  if(from===null||to<=from){if(!open)blockForLevel(false);return;}
  if(open&&to===levelDialogTo)return; // already showing this
  levelDialogFrom=from;levelDialogTo=to;
  const before=levelWeights(from),after=levelWeights(to);
  byId('levelDialogBody').innerHTML=`<div class="lu-rays" aria-hidden="true"></div>
    <p class="lu-title">升级</p>
    <div class="lu-levels"><span class="lu-old">${from}</span><svg viewBox="0 0 40 16" aria-hidden="true"><path d="M2 8h30M26 2l8 6-8 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="lu-new">${to}</span><i>级</i></div>
    <div class="lu-rows">${RARITIES.map((r,i)=>{const a=oddsPct(before,i),b=oddsPct(after,i),up=after[i]/after.reduce((x,y)=>x+y,0)>before[i]/before.reduce((x,y)=>x+y,0);
      return `<div class="lu-row${a===b?' same':up?' up':' down'}" style="--i:${i}"><span class="rarity ${r.key}">${r.key}</span><span class="lu-a">${a}</span><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M1 5h11M9 1.500l4 3.500-4 3.500" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/></svg><b class="lu-b">${b}</b></div>`;}).join('')}</div>
    <button type="button" class="lu-ok" id="levelDialogOk">太棒了！</button>`;
  if(!open){levelDialog.hidden=false;void levelDialog.offsetWidth;levelDialog.classList.add('in');sfx('levelParty');}
  byId('levelDialogOk').focus({preventScroll:true});
}
levelDialog.addEventListener('click',event=>{
  if(!event.target.closest('#levelDialogOk')&&event.target.closest('#levelDialogBody'))return;
  sfx('nav');levelDialogFrom=levelDialogTo=null;levelDialog.classList.remove('in');levelDialog.hidden=true;blockForLevel(false);
});
function showOdds(){
  const weights=levelWeights(save.level.lv);
  sfx('nav');
  openDialog('抽卡几率',`<p class="odds-sub">升级后提升</p><div class="odds">${RARITIES.map((r,i)=>`<div class="odds-row"><span class="rarity ${r.key}">${r.key}</span><b>${oddsPct(weights,i)}</b></div>`).join('')}</div><p class="odds-note">注意：清理浏览器记录可能会导致游戏进度丢失！</p>`);
}
byId('levelInfo').addEventListener('click',showOdds);
renderLevel();

/* ---------- level chest: one per level, each holds one random pack ---------- */
var levelChest=byId('levelChest'),chestBadge=byId('chestBadge'),chestSeen=null,chestBusy=false,chestUnlaunched=0;
// the chest counts the levels the bar has shown, not the ones still flying in
const chestShown=()=>Math.max(0,(save.chests??0)-Math.max(0,save.level.lv-levelShown.lv));
function renderChest(){
  if(!levelChest)return;
  const n=chestShown()+(chestUnlaunched||0);
  if(n===chestSeen)return;
  levelChest.classList.toggle('has',n>0);chestBadge.hidden=!n;chestBadge.textContent=n;
  if(chestSeen!==null&&n>chestSeen){levelChest.classList.remove('got');void levelChest.offsetWidth;levelChest.classList.add('got');setTimeout(()=>levelChest.classList.remove('got'),620);}
  chestSeen=n;
}
const CHEST_ODDS=[['base',60],['normal',20],['blue',10],['purple',5],['gold',5]];
function chestPack(){
  let x=Math.random()*100,cat='base';
  for(const [c,w] of CHEST_ODDS){if((x-=w)<0){cat=c;break;}}
  if(cat==='base')return 'base:1';
  const pool=shelfKinds(cat),kind=pool[Math.floor(Math.random()*pool.length)];
  return kind+':'+(cat==='normal'?(Math.random()<.5?3:5):cat==='blue'?3:kind==='mega'?10:1); // the same sizes the market shelves use
}
// the pack rises out of the chest, spins, and flies down to where it will wait; several can be in the air at once
const chestFx={layer:null,flights:[],raf:0,queue:[],timer:0,nextAt:0};
const CHEST_T=1700,CHEST_GAP=500;
const chestTier=key=>key==='base:1'?0:SHELF_TIER[shelfOf(key)]??0;
function chestLayer(){
  if(!Perf.useWebGLOverlays){chestFx.layer=null;return null;}
  chestFx.layer=getSharedOverlay()||false;
  return chestFx.layer||null;
}
// Each flight owns exactly two textures, released as soon as that flight lands.
function chestTex(L,f){
  if(!f.tex){const gl=L.gl;f.tex=[];try{packLabelPair(f.key).forEach((c,i)=>{const t=gl.createTexture();if(!t)throw new Error('Chest texture unavailable');f.tex.push(t);gl.activeTexture(gl.TEXTURE0+i);uploadPackTexture(gl,t,c);});}catch(e){chestReleaseTex(f);throw e;}}
  return f.tex;
}
function chestReleaseTex(f){const L=chestFx.layer;if(f.tex&&L){const gl=L.gl;for(let i=0;i<f.tex.length;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,null);gl.deleteTexture(f.tex[i]);}}f.tex=null;}
function chestResetTex(){for(const f of chestFx.flights)chestReleaseTex(f);}
function chestWithFx(f,fn){const previous=chestEffectOwner;chestEffectOwner=f;try{return fn();}finally{chestEffectOwner=previous;}}
function chestReleaseFlight(f){chestReleaseTex(f);f.halo?.remove();f.img?.remove();f.halo=f.img=null;particles=particles.filter(p=>p.owner!==f);rings=rings.filter(r=>r.owner!==f);}
function chestHideLayer(){const L=chestFx.layer;if(L&&!swap3d.busy){L.canvas.hidden=true;L.canvas.width=L.canvas.height=1;}}
function chestDraw(L,rect,aspect,pose,f){
  drawOverlayPack(L,rect,aspect,pose,f.key,chestTex(L,f));
}
// where a pack lands: the floating pack when it is the one on show, otherwise its tray slot
function chestTarget(key){
  if(key!==save.currentPack){
    const canvas=tray.querySelector(`[data-pack="${CSS.escape(key)}"] canvas`);
    if(canvas){const r=canvas.getBoundingClientRect(),mini=[...miniPack.items].find(m=>m.canvas===canvas)||{phase:0,roll:0};return {rect:{x:r.x,y:r.y,w:r.width,h:r.height},pose:t=>miniPose(t,mini,0),slot:canvas.closest('[data-pack]')};}
  }
  const r=pack3d.canvas.getBoundingClientRect();return {rect:{x:r.x,y:r.y,w:r.width,h:r.height},pose:t=>bigPose(t),big:true};
}
const lerpBox=(a,b,e)=>({x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,w:a.w+(b.w-a.w)*e,h:a.h+(b.h-a.h)*e});
const chestEase=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,chestOut=x=>1-Math.pow(1-x,3);
function chestBurst(x,y,tier,big){ // blue and better packs make more of a show
  const colors=DOT_COLORS[tier];
  if(!tier){emit(x,y,big?18:14,{colors,spread:TAU,speed:[30,150],life:[.4,.9],size:[1,2.6],gravity:120,drag:2});return;}
  const k=big?1:.7;
  emit(x,y,Math.round((30+tier*28)*k),{colors,spread:TAU,speed:[60,220+tier*90],life:[.6,1.1+tier*.25],size:[1.2,3+tier*.5],gravity:60,drag:1.8});
  ripples(x,y,TIER_COLORS[tier],1+tier,(70+tier*40)*k,1+tier*.15,.12);
  if(tier>=3)emit(x,y,Math.round(40*k),{colors:['#fff6d0','#ffe9a6','#ffffff'],spread:TAU,speed:[160,420],life:[.4,.8],size:[.8,2],gravity:0,drag:2.6});
}
function chestLoop(now){
  try{chestLoopFrame(now);}catch(e){console.warn('Chest animation interrupted',e);cancelChestFlights();}
}
function chestLoopFrame(now){
  chestFx.raf=0;const L=chestFx.layer||null,t=now/1000;
  if(document.hidden||activeScreen!=='home'||(L&&L.gl.isContextLost())){cancelChestFlights();return;}
  if(L){const {gl,canvas}=L;gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}
  for(const f of chestFx.flights.slice()){
    const p=chestFly.forceP??Math.min(1,Math.max(0,(now-f.start)/CHEST_T)),to=chestTarget(f.key),goal=to.pose(t);
    if(p>=1){chestFx.flights.splice(chestFx.flights.indexOf(f),1);chestReleaseFlight(f);chestLand(f.key,to,f.tier);continue;}
    let r,aspect=.75;
    if(p<.32)r=lerpBox(f.from,f.mid,chestOut(p/.32));
    else if(p<.5){r={...f.mid,y:f.mid.y-Math.sin((p-.32)/.18*Math.PI)*6};if(!f.peak){f.peak=true;if(f.tier){chestWithFx(f,()=>chestBurst(r.x+r.w/2,r.y+r.h/2,f.tier,true));sfx('reveal',Math.min(4,f.tier+1));if(f.tier>=3){flash.className='flash '+RARITIES[3].key;void flash.offsetWidth;flash.classList.add('go');}}}}
    else{const e=chestEase((p-.5)/.5);r=lerpBox(f.mid,to.rect,e);r.x+=Math.sin(Math.PI*e)*Math.min(70,innerWidth*.15)*f.side;aspect=.75+(to.rect.w/to.rect.h-.75)*e;}
    const k=Math.max(0,(p-.5)/.5);
    if(f.halo){const s=r.w*(1.9+f.tier*.25)*(p<.5?Math.min(1,p/.3):1-.55*k);f.halo.style.transform=`translate(${r.x+r.w/2-s/2}px,${r.y+r.h/2-s/2}px)`;f.halo.style.width=f.halo.style.height=s+'px';}
    if(f.img){const scale=.82+.18*Math.abs(Math.cos(TAU*chestOut(p)));f.img.style.width=r.w+'px';f.img.style.height=r.h+'px';f.img.style.transform=`translate(${r.x}px,${r.y}px) scaleX(${scale}) rotate(${Math.sin(p*Math.PI)*10*f.side}deg)`;}else if(L){try{chestDraw(L,r,aspect,{yaw:goal.yaw*p+TAU*3*chestOut(p),pitch:goal.pitch*k,roll:goal.roll*k,scale:1.32+(goal.scale-1.32)*k,time:goal.time},f);}catch(e){chestReleaseTex(f);const img=document.createElement('img');img.className='chest-flight';img.alt='';img.src=packThumb(f.key);document.body.appendChild(img);f.img=img;}}
    if(f.tier&&Math.random()<.35+f.tier*.2)chestWithFx(f,()=>emit(r.x+r.w/2,r.y+r.h*.5,1+f.tier,{colors:DOT_COLORS[f.tier],spread:TAU,speed:[10,60],life:[.4,.9],size:[1,2.4+f.tier*.4],gravity:-20,drag:2,jitter:r.w*.3}));
  }
  if(L){if(chestFx.flights.length)L.canvas.hidden=false;else chestHideLayer();}
  if(chestFx.flights.length)chestFx.raf=requestAnimationFrame(chestLoop);
  else chestIdle();
}
function chestLand(key,to,tier){
  chestIncoming[key]=Math.max(0,(chestIncoming[key]??0)-1);
  if(to.slot){const c=to.slot.querySelector('.tray-count');c.textContent=packCountLabel(key);to.slot.style.visibility='';to.slot.classList.remove('landed');void to.slot.offsetWidth;to.slot.classList.add('landed');}
  else{if(pack3d.packKey!==save.currentPack)syncCurrentPack();else renderPile();}
  chestBurst(to.rect.x+to.rect.w/2,to.rect.y+to.rect.h/2,tier,!!to.big);
  sfx('flip');
}
function setChestLock(on){chestBusy=on;document.body.classList.toggle('chest-collecting',on);if(on)levelChest.setAttribute('aria-busy','true');else levelChest.removeAttribute('aria-busy');}
function chestIdle(){if(chestFx.flights.length||chestFx.queue.length||chestFx.timer)return;chestFx.nextAt=0;chestUnlaunched=0;if(chestBusy){setChestLock(false);renderChest();}}
// One batch scheduler: every queued pack starts 500ms after the previous launch.
function chestSchedule(){
  if(chestFx.timer||!chestFx.queue.length)return;
  const next=chestFx.queue[0],at=Math.max(next.earliest,chestFx.nextAt),wait=at-performance.now();
  if(wait>0){chestFx.timer=setTimeout(()=>{chestFx.timer=0;chestSchedule();},Math.ceil(wait));return;}
  chestFx.queue.shift();chestUnlaunched=Math.max(0,chestUnlaunched-1);
  try{renderChest();chestLaunch(next.key);}
  catch(e){console.warn('Chest launch interrupted',e);cancelChestFlights();return;}
  chestFx.nextAt=performance.now()+CHEST_GAP;chestSchedule();chestIdle();
}
function cancelChestFlights(){
  if(!chestBusy&&!chestFx.flights.length&&!chestFx.queue.length)return;
  if(chestFx.raf)cancelAnimationFrame(chestFx.raf);chestFx.raf=0;
  clearTimeout(chestFx.timer);chestFx.timer=0;chestFx.nextAt=0;
  for(const f of chestFx.flights)chestReleaseFlight(f);chestFx.flights.length=0;chestFx.queue.length=0;
  chestHideLayer();
  clearTimeout(chestLaunch.lid);levelChest.classList.remove('pop');chestIncoming={};chestUnlaunched=0;setChestLock(false);
  // All accepted rewards were already committed to the existing save before animation.
  renderTray();renderPile();renderChest();
}
function chestLaunch(key){
  if(activeScreen!=='home'){chestIncoming[key]=Math.max(0,(chestIncoming[key]??0)-1);renderTray();renderPile();chestIdle();return;}
  const tier=chestTier(key),cr=levelChest.getBoundingClientRect(),cx=cr.x+cr.width/2,from={x:cx-11,y:cr.y+2,w:22,h:29};
  levelChest.classList.remove('pop');void levelChest.offsetWidth;levelChest.classList.add('pop');clearTimeout(chestLaunch.lid);chestLaunch.lid=setTimeout(()=>levelChest.classList.remove('pop'),500);
  sfx('claim');
  const flight={key,tier,halo:null,img:null,tex:null,start:performance.now(),from};
  chestWithFx(flight,()=>{emit(cx,cr.y+cr.height*.4,20+tier*14,{colors:DOT_COLORS[tier],angle:-Math.PI/2,spread:1.6,speed:[60,240+tier*60],life:[.5,1.1],size:[1.2,3.2],gravity:260,drag:1.8});
  if(tier)ripples(cx,cr.y+cr.height/2,TIER_COLORS[tier],tier,30+tier*12,.6,.1);});
  if(key!==save.currentPack&&!tray.querySelector(`[data-pack="${CSS.escape(key)}"]`))renderTray(); // a new kind gets its (still empty) slot now
  const L=motion.matches?null:chestLayer();
  if(motion.matches){chestReleaseFlight(flight);chestLand(key,chestTarget(key),tier);chestIdle();return;}
  if(L){const dpr=Perf.dpr(),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);if(L.canvas.width!==w||L.canvas.height!==h){L.canvas.width=w;L.canvas.height=h;}L.canvas.hidden=false;}
  let img=null;if(!L){img=document.createElement('img');img.className='chest-flight';img.alt='';img.src=packThumb(key);document.body.appendChild(img);}
  const n=chestFx.flights.length,mw=Math.min(170,innerWidth*.44),off=(n%3-1)*mw*.35; // packs in the air at once spread out a little
  let halo=null;if(tier){halo=document.createElement('i');halo.className='chest-halo t'+tier;document.body.appendChild(halo);}
  Object.assign(flight,{halo,img,start:performance.now(),mid:{x:innerWidth/2-mw/2+off,y:from.y+from.h+18+(n%2)*12,w:mw,h:mw/.75},side:n%2?-1:1});
  chestFx.flights.push(flight);
  if(!chestFx.raf)chestFx.raf=requestAnimationFrame(chestLoop);
}
function chestFly(){} // chestFly.forceP freezes every flight at one moment, for screenshots
function openChest(){
  if(chestBusy||chestShown()<1||activeScreen!=='home'||opening||grip||swapping||dialog.open||!levelDialog.hidden)return;
  const count=chestShown(),requestedAt=performance.now();
  setChestLock(true);chestUnlaunched=count;
  // Commit the full batch once, before animating, so a reload/background interruption cannot lose rewards.
  for(let i=0;i<count;i++){
    const key=chestPack();save.chests--;save.packs[key]=(save.packs[key]??0)+1;
    chestIncoming[key]=(chestIncoming[key]??0)+1;chestFx.queue.push({key,earliest:requestedAt});
  }
  storeSave();
  try{renderChest();if(pack3d.packKey!==save.currentPack||!save.packs[save.currentPack])syncCurrentPack();else renderPile();chestSchedule();}
  catch(e){console.warn('Chest batch interrupted',e);cancelChestFlights();}
}
levelChest.addEventListener('click',openChest);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTrophyText();swap3d.finish?.();if(grip){try{clearGrip();cancelTearFrame();clickBlocked=false;setTear(0);}catch(e){recoverPackInput();}}cancelChestFlights();clearTransientFx();clearMouthFx();clearTimeout(labelWarmTimer);}else{sizeFx();if(fxRunning&&!fxRaf){fxRunning=false;startFx();}if(activeScreen==='home')wakePack();kickMini();}});
renderChest();

/* ---------- trophies: ladders of goals. Reaching a rung shows a banner; nothing to claim. ---------- */
const TROPHY_GRADES=[['#f6f8fb','#8d98ac'],['#6aa8ff','#1d4fc0'],['#b98cff','#5a2ac0'],['#ffb347','#c96a08'],['#ffffff','#7a3fe0']]; // white, blue, purple, orange, rainbow
const TROPHY_ERAS=[-1000,500,1500,1900];
var trophyReady=false;
const trophyFirstRun=!save.trophy||!save.trophy.n;
{const old=save.trophy??{};save.trophy={seen:old.seen??{},n:old.n??old.legacy??{},kinds:old.kinds??[],day:old.day??''};}
const tn=key=>save.trophy.n[key]??0;
// a rung is [goal, grade]; grade 0 white, 1 blue, 2 purple, 3 orange, 4 rainbow. Hard goals start on a higher grade.
const TW=0,TB=1,TP=2,TO=3,TX=4;
const attrTrack=(id,i,name,steps)=>({id,name,goal:n=>`拥有 ${n} 张${ATTRIBUTES[i].name}达到 R 的卡`,steps,value:s=>s.attr[i]});
const TROPHY_TRACKS=[
  {id:'open',name:'开包',goal:n=>`开启 ${n} 包`,steps:[[50,TW],[300,TB],[1000,TP],[2500,TO],[3600,TX]],value:s=>save.draws},
  {id:'cards',name:'收藏',goal:n=>`拥有 ${n} 张卡`,steps:[[50,TW],[300,TB],[1000,TP],[2500,TO],[3600,TX]],value:s=>save.keys.length},
  {id:'level',name:'等级',goal:n=>`升到 ${n} 级`,steps:[[10,TW],[30,TB],[80,TP],[110,TO],[160,TX]],value:s=>levelShown.lv},
  {id:'r',name:'R',goal:n=>`拥有 ${n} 张 R`,steps:[[10,TW],[100,TB],[300,TP],[800,TO],[1200,TX]],value:s=>s.tiers[1]},
  {id:'sr',name:'SR',goal:n=>`拥有 ${n} 张 SR`,steps:[[1,TW],[20,TB],[80,TP],[250,TO],[350,TX]],value:s=>s.tiers[2]},
  {id:'ssr',name:'SSR',goal:n=>`拥有 ${n} 张 SSR`,steps:[[1,TB],[5,TP],[15,TO],[25,TX]],value:s=>s.tiers[3]},
  {id:'ur',name:'UR',goal:n=>`拥有 ${n} 张 UR`,steps:[[1,TP],[3,TO],[6,TX]],value:s=>s.tiers[4]},
  {id:'rainbow',name:'全家福',goal:n=>`集齐 ${n} 种稀有度`,steps:[[5,TP]],value:s=>s.tiers.filter(Boolean).length},
  {id:'places',name:'环游',goal:n=>`收集 ${n} 个地区的人`,steps:[[20,TW],[40,TB],[55,TP],[63,TO],[66,TX]],value:s=>s.places},
  {id:'home',name:'同乡会',goal:n=>`同一个地区收集 ${n} 人`,steps:[[30,TW],[100,TB],[250,TP],[450,TO],[500,TX]],value:s=>s.placeMax},
  {id:'eras',name:'穿越',goal:n=>`五个时代各收集 ${n} 人`,steps:[[10,TW],[50,TB],[150,TP],[350,TO],[480,TX]],value:s=>s.eraMin},
  {id:'old',name:'上古',goal:n=>`收集 ${n} 个公元前 5000 年以前出生的人`,steps:[[10,TW],[50,TB],[150,TP],[400,TO],[480,TX]],value:s=>s.old},
  {id:'now',name:'同时代',goal:n=>`收集 ${n} 个 1950 年以后出生的人`,steps:[[10,TW],[40,TB],[120,TP],[300,TO],[350,TX]],value:s=>s.now},
  {id:'roles',name:'百业',goal:n=>`收集 ${n} 种职业`,steps:[[40,TW],[80,TB],[110,TP],[135,TO],[145,TX]],value:s=>s.roles},
  {id:'elders',name:'长寿',goal:n=>`收集 ${n} 位活过 80 岁的人`,steps:[[5,TW],[20,TB],[60,TP],[150,TO],[180,TX]],value:s=>s.elders},
  {id:'century',name:'百岁',goal:n=>`收集 ${n} 位活过 100 岁的人`,steps:[[1,TP],[3,TO],[5,TX]],value:s=>s.century},
  {id:'babies',name:'襁褓',goal:n=>`收集 ${n} 个不满 1 岁的人`,steps:[[30,TW],[150,TB],[500,TP],[1200,TO],[1500,TX]],value:s=>s.babies},
  {id:'talents',name:'博学',goal:n=>`收集 ${n} 种不同的天赋`,steps:[[60,TW],[120,TB],[170,TP],[200,TO],[212,TX]],value:s=>s.talents},
  {id:'gifted',name:'多才',goal:n=>`拥有 ${n} 张带 3 个以上天赋的卡`,steps:[[10,TW],[60,TB],[250,TP],[700,TO],[900,TX]],value:s=>s.gifted},
  {id:'genius',name:'天纵',goal:n=>`拥有 ${n} 个 SSR 以上的天赋`,steps:[[1,TB],[5,TP],[12,TO],[15,TX]],value:s=>s.genius},
  {id:'peak',name:'极致',goal:n=>`拥有 ${n} 张单项属性达到 SSR 的卡`,steps:[[1,TB],[10,TP],[40,TO],[60,TX]],value:s=>s.peak},
  {id:'hex',name:'六边形',goal:n=>`拥有 ${n} 张六项属性都不低于 60 的卡`,steps:[[1,TB],[10,TP],[40,TO],[70,TX]],value:s=>s.hex},
  attrTrack('body',0,'强健',[[20,TW],[100,TB],[300,TP],[800,TO],[1200,TX]]),attrTrack('mind',1,'聪慧',[[20,TW],[100,TB],[300,TP],[800,TO],[1200,TX]]),
  attrTrack('joy',2,'喜乐',[[20,TW],[100,TB],[250,TP],[700,TO],[960,TX]]),attrTrack('fame',3,'闻名',[[1,TB],[3,TP],[8,TO],[12,TX]]),
  attrTrack('looks',4,'俊美',[[10,TW],[60,TB],[200,TP],[500,TO],[720,TX]]),attrTrack('luck',5,'幸运',[[5,TW],[20,TB],[60,TP],[150,TO],[210,TX]]),
  {id:'kinds',name:'尝鲜',goal:n=>`开过 ${n} 种卡包`,steps:[[3,TW],[10,TB],[25,TP],[40,TO],[55,TX]],value:s=>save.trophy.kinds.length},
  {id:'ten',name:'豪气',goal:n=>`开启 ${n} 个 10 张的卡包`,steps:[[1,TB],[5,TP],[20,TO],[30,TX]],value:s=>tn('ten')},
  {id:'gold',name:'淘金',goal:n=>`开启 ${n} 个黄金包`,steps:[[1,TW],[5,TB],[15,TP],[30,TO],[36,TX]],value:s=>tn('gold')},
  {id:'blue',name:'识货',goal:n=>`开启 ${n} 个稀有类卡包`,steps:[[3,TW],[15,TB],[50,TP],[120,TO],[150,TX]],value:s=>tn('blue')},
  {id:'twin',name:'双喜',goal:n=>`${n} 次在一包里开出 2 张以上 SR`,steps:[[1,TB],[5,TP],[15,TO],[24,TX]],value:s=>tn('twin')},
  {id:'hot',name:'欧气',goal:n=>`连续 ${n} 包都开出 R 以上`,steps:[[3,TW],[5,TB],[7,TP],[9,TO],[10,TX]],value:s=>tn('hotMax')},
  {id:'dry',name:'非酋',goal:n=>`连续 ${n} 包只开出 N`,steps:[[8,TB],[12,TP],[15,TO],[16,TX]],value:s=>tn('dryMax')},
  {id:'night',name:'夜猫子',goal:n=>`在凌晨 0–5 点开启 ${n} 包`,steps:[[1,TB],[20,TP],[60,TO],[90,TX]],value:s=>tn('night')},
  {id:'dawn',name:'早起',goal:n=>`在清晨 5–8 点开启 ${n} 包`,steps:[[1,TB],[20,TP],[60,TO],[90,TX]],value:s=>tn('dawn')},
  {id:'streak',name:'常来',goal:n=>`连续 ${n} 天开包`,steps:[[2,TW],[4,TB],[7,TP],[14,TO],[20,TX]],value:s=>tn('streak')},
  {id:'market',name:'常客',goal:n=>`在市场领取 ${n} 包`,steps:[[10,TW],[40,TB],[100,TP],[250,TO],[300,TX]],value:s=>tn('market')},
  {id:'refresh',retired:true,name:'挑剔',goal:n=>`刷新货架 ${n} 次`,steps:[[5,TW],[20,TB],[60,TP],[150,TO],[180,TX]],value:s=>tn('refresh')},
  {id:'past',name:'前世',goal:n=>`回忆起 ${n} 个前世`,steps:[[1,TB],[5,TP],[15,TO],[24,TX]],value:s=>Object.keys(save.pastLives??{}).length},
  {id:'namesake',name:'同名',goal:n=>`找到 ${n} 个同名的人`,steps:[[1,TB],[5,TP],[15,TO],[24,TX]],value:s=>Object.keys(save.nameOverrides??{}).length},
  {id:'fav',name:'心头好',goal:n=>`收藏 ${n} 张卡`,steps:[[5,TW],[20,TB],[50,TP],[100,TO],[120,TX]],value:s=>save.favorites.length},
  {id:'shares',name:'分享',goal:n=>`分享 ${n} 次卡片`,steps:[[1,TW],[5,TB],[20,TP],[50,TO],[60,TX]],value:s=>tn('shares')},
  {id:'gifts',name:'礼物',goal:n=>`领取 ${n} 份礼物`,steps:[[1,TB],[5,TP],[15,TO],[24,TX]],value:s=>tn('gifts')},
  {id:'ads',retired:true,name:'支持',goal:n=>`${n} 次`,steps:[[3,TW],[10,TB],[30,TP],[80,TO],[120,TX]],value:s=>tn('ads')},
  {id:'total',name:'奖杯',goal:n=>`获得 ${n} 个奖杯`,steps:[[20,TW],[50,TB],[90,TP],[140,TO],[190,TX]],value:s=>s.total},
];
const stepGoal=(track,k)=>track.steps[k][0],stepGrade=(track,k)=>k<0?-1:track.steps[k][1];
const trophyMemo=new Map();
function trophyStats(){
  const s={tiers:[0,0,0,0,0],attr:[0,0,0,0,0,0],famous:0,old:0,now:0,elders:0,century:0,babies:0,gifted:0,genius:0,peak:0,hex:0,total:0};
  const places=new Map(),roles=new Set(),talents=new Set(),eras=[0,0,0,0,0];
  for(const key of save.keys){
    let m=trophyMemo.get(key);
    if(!m){
      try{const p=loadPerson(key);m={tier:p.tier,place:p.place,birth:p.birth,era:TROPHY_ERAS.filter(y=>p.birth>=y).length,life:p.life,age:p.age,role:p.role,hist:!!p.historical,attr:p.attributes.map(a=>a.tier),low:Math.min(...p.attributes.map(a=>a.score)),tags:p.tags.map(t=>[t.i,t.tier])};}
      catch{m={tier:0,place:'',birth:0,era:2,life:0,age:999,role:'',hist:false,attr:[0,0,0,0,0,0],low:0,tags:[]};}
      trophyMemo.set(key,m);
    }
    s.tiers[m.tier]++;places.set(m.place,(places.get(m.place)??0)+1);eras[m.era]++;roles.add(m.role);
    if(m.hist)s.famous++;if(m.birth<-5000)s.old++;if(m.birth>=1950)s.now++;
    if(m.life>=960)s.elders++;if(m.life>=1200)s.century++;if(m.age<12)s.babies++;
    m.attr.forEach((t,i)=>{if(t>=1)s.attr[i]++;});if(m.attr.some(t=>t>=3))s.peak++;if(m.low>=60)s.hex++;
    if(m.tags.length>=3)s.gifted++;for(const [i,t] of m.tags){talents.add(i);if(t>=3)s.genius++;}
  }
  s.places=places.size;s.placeMax=Math.max(0,...places.values());s.eraMin=Math.min(...eras);s.roles=roles.size;s.talents=talents.size;
  return s;
}
function trophyStates(){
  const stats=trophyStats(),state=track=>{
    const value=track.value(stats)||0,reached=track.steps.filter(([n])=>value>=n).length;
    if(track.retired){
      if(!reached)return null;
      track={...track,steps:track.steps.slice(0,reached)};
    }
    const done=reached>=track.steps.length,level=Math.min(reached,track.steps.length-1),target=stepGoal(track,level);
    return {track,value,reached,done,level,target,ratio:done?1:Math.min(1,value/target)};
  };
  const rest=TROPHY_TRACKS.filter(t=>t.id!=='total').map(state).filter(Boolean);
  stats.total=rest.reduce((n,s)=>n+s.reached,0);
  return [...rest,state(TROPHY_TRACKS.find(t=>t.id==='total'))];
}
let cupSeq=0;
const cupIcon=level=>{
  const g=Math.min(Math.max(level,0),TROPHY_GRADES.length-1),rainbow=g===4,id='cupg'+(++cupSeq),[a,b]=TROPHY_GRADES[g],fill=rainbow?`url(#${id})`:a,line=rainbow?'#8a63d2':b;
  const animateSvg=rainbow&&!Perf.isEco&&!motion.matches;
  const defs=rainbow?`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0" spreadMethod="repeat">${['#ff3d7f','#ff9f0a','#f5c400','#18c98f','#2f9bff','#a855f7','#ff3d7f'].map((c,i)=>`<stop offset="${(i/6).toFixed(3)}" stop-color="${c}"/>`).join('')}${animateSvg?'<animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="-1 0" dur="2.6s" repeatCount="indefinite"/>':''}</linearGradient>${animateSvg?`<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".46" stop-color="#fff" stop-opacity=".72"/><stop offset=".52" stop-color="#fff" stop-opacity=".25"/><stop offset=".66" stop-color="#fff" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" values="-1 0;1.2 0;1.2 0" keyTimes="0;.6;1" dur="2.6s" repeatCount="indefinite"/></linearGradient>`:''}</defs>`:'';
  const bowl='M9 5h14v7a7 7 0 0 1-14 0z',base='M11.200 23h9.600a1.200 1.200 0 0 1 1.200 1.200v1.200a1.200 1.200 0 0 1-1.200 1.200h-9.600a1.200 1.200 0 0 1-1.200-1.200v-1.200a1.200 1.200 0 0 1 1.200-1.200z';
  const shine=animateSvg?`<path d="${bowl}" fill="url(#${id}s)"/><path d="${base}" fill="url(#${id}s)"/>`:'';
  return `<svg class="cup${rainbow?' rainbow':''}" viewBox="0 0 32 32" aria-hidden="true">${defs}<path d="M9 7H5.500c0 4 1.600 6.400 4.600 6.900M23 7h3.500c0 4-1.600 6.400-4.600 6.900" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/><path d="${bowl}" fill="${fill}" stroke="${line}" stroke-width="1"/><path d="M14.200 18.500h3.600l.7 4.500h-5z" fill="${line}"/><path d="${base}" fill="${fill}" stroke="${line}" stroke-width="1"/>${shine}<path d="M12 7.500v4.500a4 4 0 0 0 1.600 3.200" fill="none" stroke="#ffffffc0" stroke-width="1.400" stroke-linecap="round"/></svg>`;
};
// ---- banner ----
const trophyBanner=byId('trophyBanner');let bannerQueue=[],bannerBusy=false;var dockCharges=[];
// trophies charge the level bar too: from the banner when the player is home, otherwise from the trophy entry on the way back
function dockToQueue(){flushTrophyExp();}
function nextBanner(){
  if(bannerBusy||!bannerQueue.length||batchOpening||activeScreen==='result'&&resultSource==='batch')return;
  const {track,level}=bannerQueue.shift();bannerBusy=true; // notification timing is independent of experience
  trophyBanner.innerHTML=`${cupIcon(stepGrade(track,level))}<span class="tb-text"><b>${track.name}</b><i>${track.goal(stepGoal(track,level))}</i></span>`;
  trophyBanner.hidden=false;void trophyBanner.offsetWidth;trophyBanner.classList.add('in');sfx('fav');
  setTimeout(()=>{trophyBanner.classList.remove('in');setTimeout(()=>{trophyBanner.hidden=true;bannerBusy=false;nextBanner();},420);},2600);
}
trophyBanner.addEventListener('click',()=>{if(!opening&&(activeScreen!=='result'||!revealQueue.length))showTrophies();});
function checkTrophies(quiet=false){
  if(!trophyReady)return null;
  const states=trophyStates();let changed=false;
  for(const s of states){
    const seen=save.trophy.seen[s.track.id]??0;
    if(s.reached>seen){
      save.trophy.seen[s.track.id]=s.reached;changed=true;
      if(!quiet){for(let step=seen;step<s.reached;step++){const tier=stepGrade(s.track,step),before=save.level.lv;gainExp(tier);if(save.level.lv>before)trophyUpgradePending=true;dockCharges.push(chargeItem(tier,'dock','奖杯'));}bannerQueue.push({track:s.track,level:s.reached-1});}
    }
  }
  if(changed){storeSave();nextBanner();flushTrophyExp();}
  if(activeScreen==='trophy')renderTrophies(states);
  return states;
}
function trophyBump(field){if(!trophyReady)return;save.trophy.n[field]=tn(field)+1;storeSave();checkTrophies();}
function trophyDay(){ // called when a pack is opened
  const today=dayKey(),t=save.trophy;if(!t?.n||t.day===today)return;
  const y=new Date();y.setDate(y.getDate()-1);
  t.n.streak=t.day===dayKey(y)?tn('streak')+1:1;t.day=today;
}
function trophyOnPack(packKey,people){ // counted at the tear; banners wait for the last card
  const t=save.trophy;if(!t?.n)return;
  const name=String(packKey).split(':')[0],kind=packKind(packKey),n=t.n,add=k=>{n[k]=(n[k]??0)+1;};
  if(!t.kinds.includes(name))t.kinds.push(name);
  if(packCards(packKey)===10)add('ten');if(kind.shelf==='gold')add('gold');if(kind.shelf==='blue'||kind.shelf==='purple')add('blue');
  if(people.filter(p=>p.tier>=2).length>=2)add('twin');
  if(people.every(p=>p.tier===0)){add('dry');n.dryMax=Math.max(n.dryMax??0,n.dry);n.hot=0;}else{add('hot');n.hotMax=Math.max(n.hotMax??0,n.hot);n.dry=0;}
  const h=new Date().getHours();if(h<5)add('night');else if(h<8)add('dawn');
}
// ---- the trophy activeScreen ----
function renderTrophies(states=trophyStates()){
  const rows=states.slice().sort((a,b)=>a.done-b.done||b.ratio-a.ratio||b.reached-a.reached);
  const got=states.reduce((n,s)=>n+s.reached,0),all=states.reduce((n,s)=>n+s.track.steps.length,0);
  byId('trophyCount').innerHTML=`<b>${got}</b> / ${all}`;
  byId('trophyList').innerHTML=rows.map((s,i)=>{
    const {track}=s,pips=track.steps.map((_,k)=>`<i class="${k<s.reached?'on':''}"></i>`).join('');
    return `<div class="trophy-row${s.done?' done':''}${s.reached?'':' none'}" style="--i:${Math.min(i,14)}">${cupIcon(stepGrade(track,s.reached-1))}<div class="t-main"><div class="t-head"><b>${track.name}</b><span class="t-pips">${pips}</span></div><div class="t-goal">${track.goal(s.target)}</div>${s.done?'':`<div class="t-bar"><i style="width:${Math.round(s.ratio*100)}%"></i></div>`}</div>${s.done?'':`<span class="t-num">${number(Math.min(s.value,s.target))}/${number(s.target)}</span>`}</div>`;
  }).join('');
}
function showTrophies(){
  if(opening||batchOpening||chestBusy||activeScreen==='trophy')return;
  sfx('nav');show('trophy');renderTrophies(checkTrophies());
}
byId('trophyButton').addEventListener('click',showTrophies);
document.body.dataset.screen??=activeScreen;
trophyReady=true;
checkTrophies(trophyFirstRun);
if(!save.draws&&!save.keys.length&&pending&&pending.tier>0&&!packKind(save.currentPack).famous){pending=null;save.pending=null;createPending();}
if(!save.sound){save.sound=true;storeSave();}
document.addEventListener('keydown',event=>{if(event.key==='Tab')document.body.classList.add('kbd');});document.addEventListener('pointerdown',()=>document.body.classList.remove('kbd'));

/* Batch lock is intentionally active only for the chest collection sequence. */
{
  const stop=e=>{if(chestBusy&&e.isTrusted){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();}};
  for(const type of ['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','click','dblclick','contextmenu','wheel','keydown','keyup'])
    document.addEventListener(type,stop,{capture:true,passive:false});
}
/* Mobile home buttons: dispatch one click at touch-end, instead of depending on Safari's delayed/suppressed compatibility click. */
{
  const selector='#homeView button:not(#pouch),#soundButton,#sharedDock button';
  let tap=null,lastTap=null;
  const eligible=b=>b instanceof HTMLButtonElement&&!b.disabled&&!b.closest('[hidden]')&&getComputedStyle(b).visibility==='visible';
  document.addEventListener('touchstart',e=>{
    tap=null;if(chestBusy||!Object.prototype.hasOwnProperty.call(tabIds,activeScreen)||dialog.open||!levelDialog.hidden||e.touches.length!==1)return;
    const b=e.target.closest?.(selector);if(!eligible(b))return;
    const t=e.changedTouches[0];if(t)tap={b,id:t.identifier,x:t.clientX,y:t.clientY};
  },{capture:true,passive:true});
  document.addEventListener('touchmove',e=>{
    if(!tap)return;const t=[...e.touches].find(t=>t.identifier===tap.id);
    if(e.touches.length!==1||!t||Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>14)tap=null;
  },{capture:true,passive:true});
  document.addEventListener('touchcancel',()=>{tap=null;},{capture:true,passive:true});
  document.addEventListener('touchend',e=>{
    const a=tap;tap=null;if(!a||chestBusy||!Object.prototype.hasOwnProperty.call(tabIds,activeScreen)||dialog.open||!levelDialog.hidden||e.touches.length||!eligible(a.b))return;
    const t=[...e.changedTouches].find(t=>t.identifier===a.id);if(!t||Math.hypot(t.clientX-a.x,t.clientY-a.y)>14)return;
    const r=a.b.getBoundingClientRect();if(t.clientX<r.left-8||t.clientX>r.right+8||t.clientY<r.top-8||t.clientY>r.bottom+8)return;
    if(e.cancelable)e.preventDefault();
    lastTap={b:a.b,at:performance.now()};a.b.click();
  },{capture:true,passive:false});
  document.addEventListener('click',e=>{
    if(e.isTrusted&&lastTap&&performance.now()-lastTap.at<750&&e.target.closest?.(selector)===lastTap.b){lastTap=null;if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();}
  },{capture:true});
}
/* Game-only gesture guard: native single-finger taps/scroll remain untouched. */
{
  const stopDefault=e=>{if(e.cancelable)e.preventDefault();};
  for(const event of ['gesturestart','gesturechange','gestureend'])document.addEventListener(event,stopDefault,{capture:true,passive:false});
  for(const event of ['touchstart','touchmove'])document.addEventListener(event,e=>{if(e.touches.length>1)stopDefault(e);},{capture:true,passive:false});
}

/* ---------- the language button, performance settings & save backup ---------- */
const paintLangButton=()=>{byId('langButton').innerHTML=LANG_ICON+`<span>${LANGS.find(([c])=>c===LANG)?.[1]??''}</span>`;};
const paintAboutButton=()=>{
  const button=byId('aboutButton');
  button.innerHTML=icon('info');
  button.setAttribute('aria-label',tr('性能与设置'));
  button.title=tr('性能与设置');
};
document.addEventListener('langchange',paintLangButton);
document.addEventListener('langchange',paintAboutButton);

function formatBackupAge(meta){
  if(!meta||!meta.at)return '尚未手动备份';
  const mins=Math.floor((Date.now()-meta.at)/60000);
  if(mins<1)return '刚刚已备份';
  if(mins<60)return `${mins} 分钟前`;
  const hrs=Math.floor(mins/60);
  if(hrs<24)return `${hrs} 小时前`;
  return `${Math.floor(hrs/24)} 天前`;
}

function showAbout(focusBackup=false){
  const m=Perf.mode;
  const modeDesc={
    eco:'移动端默认：保留完整 3D 箔纸卡包与 3D 宝箱飞卡，静置 1.2 秒自动休眠 WebGL、精简着色器与纹理、关闭高耗能模糊与图鉴实时帧绘，大幅降低发热与耗电。',
    high:'桌面端默认：高精 3D 箔纸卡包、动态像素图鉴与共享 WebGL 飞卡特效（静置 6 秒后仍自动休眠省电）。',
    lite:'零 WebGL 纯 2D 渲染、极简粒子与静态像素立绘，适合老旧手机或长时间挂机。',
  }[m];
  const vaultLine=SaveVault.idbAvailable
    ? `已启用双写镜像（localStorage + IndexedDB）· 上次备份：${formatBackupAge(SaveVault.readBackupMeta())}`
    : `上次备份：${formatBackupAge(SaveVault.readBackupMeta())}`;
  openDialog('性能与设置',`
    <div class="settings-section">
      <div class="settings-title">性能模式</div>
      <div class="perf-modes" role="radiogroup" aria-label="性能模式">
        <button type="button" class="perf-mode-btn${m==='eco'?' on':''}" data-perf="eco" aria-checked="${m==='eco'}">智能省电</button>
        <button type="button" class="perf-mode-btn${m==='high'?' on':''}" data-perf="high" aria-checked="${m==='high'}">标准画质</button>
        <button type="button" class="perf-mode-btn${m==='lite'?' on':''}" data-perf="lite" aria-checked="${m==='lite'}">极简护航</button>
      </div>
      <p class="settings-desc" id="perfDesc">${modeDesc}</p>
    </div>
    <div class="settings-section" id="backupSection">
      <div class="settings-title">存档备份与恢复</div>
      <p class="settings-desc vault-meta" id="vaultMeta">${vaultLine}</p>
      <div class="share-actions">
        <button type="button" class="claim" data-backup="copy-code">复制存档码</button>
        <button type="button" class="claim" data-backup="toggle-paste">粘贴恢复</button>
      </div>
      <div class="backup-paste-box" id="backupPasteBox" hidden>
        <textarea class="gift-input backup-textarea" id="saveCodeInput" rows="3" placeholder="粘贴 1000BC1:... 存档码或 JSON 内容"></textarea>
        <button type="button" class="claim backup-apply" data-backup="apply-code">确认恢复存档</button>
      </div>
      <div class="share-actions backup-file-row">
        <button type="button" class="backup-sub-btn" data-backup="export">导出 JSON 文件</button>
        <button type="button" class="backup-sub-btn" data-backup="import">导入 JSON 文件</button>
      </div>
      <input type="file" id="saveImportFile" accept="application/json,.json" hidden>
      <p class="settings-status" id="backupStatus" role="status"></p>
    </div>
    <div class="settings-section settings-meta">
      <div class="settings-title">项目说明</div>
      <p>原作者：小红书 @双双最乖 · <a href="https://100bcards.com/" target="_blank" rel="noopener noreferrer">100bcards.com</a></p>
      <p>开源重构与移动端能效优化版，支持同类卡包连开与轻点屏幕切卡，分享码与原版互通。</p>
    </div>
  `);
  if(focusBackup)byId('backupSection')?.scrollIntoView?.({block:'nearest'});
}

function setBackupStatus(msg,isError=false){
  const el=byId('backupStatus');
  if(!el)return;
  el.textContent=msg;
  el.classList.toggle('is-error',isError);
}

function refreshBackupMetaUi(){
  const el=byId('vaultMeta');
  if(!el)return;
  el.textContent=SaveVault.idbAvailable
    ? `已启用双写镜像（localStorage + IndexedDB）· 上次备份：${formatBackupAge(SaveVault.readBackupMeta())}`
    : `上次备份：${formatBackupAge(SaveVault.readBackupMeta())}`;
}

async function copySaveCode(){
  flushSaveNow();
  try{
    const code=await SaveVault.encodeSaveCode(save);
    const ok=await copyText(code);
    SaveVault.markBackedUp(save.draws);
    dismissSaveTip(true);
    refreshBackupMetaUi();
    if(ok){
      const kb=(code.length/1024).toFixed(1);
      setBackupStatus(`已复制存档码（${kb} KB），建议粘贴到备忘录或微信收藏`);
    }else{
      const box=byId('backupPasteBox'),input=byId('saveCodeInput');
      if(box&&input){box.hidden=false;input.value=code;input.focus();input.select();}
      setBackupStatus('剪贴板受限，已展开存档码，请长按全选复制');
    }
  }catch{
    setBackupStatus('生成存档码失败，请改用导出 JSON 文件',true);
  }
}

async function applyPastedSaveCode(){
  const input=byId('saveCodeInput');
  const raw=input?.value||'';
  if(!raw.trim()){setBackupStatus('请先粘贴存档码或 JSON 内容',true);return;}
  try{
    const parsed=await SaveVault.decodeSaveCode(raw);
    await SaveVault.writeImmediate(parsed);
    SaveVault.markBackedUp(parsed.draws||0);
    setBackupStatus('存档恢复成功，正在刷新页面…');
    setTimeout(()=>location.reload(),350);
  }catch{
    setBackupStatus('存档码或 JSON 格式无效，请确认已完整复制',true);
  }
}

function exportSaveFile(){
  flushSaveNow();
  const data=JSON.stringify(save,null,2);
  const stamp=dayKey().replace(/-/g,'');
  try{
    const blob=new Blob([data],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=`1000bc-save-${stamp}.json`;
    dialog.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    SaveVault.markBackedUp(save.draws);
    dismissSaveTip(true);
    refreshBackupMetaUi();
    setBackupStatus('存档已导出为 JSON 文件');
  }catch{
    copyText(data).then(ok=>{
      if(ok){SaveVault.markBackedUp(save.draws);dismissSaveTip(true);refreshBackupMetaUi();}
      setBackupStatus(ok?'存档 JSON 已复制到剪贴板':'导出失败',!ok);
    });
  }
}

// ---- Universal entry backup reminder banner (all channels) ----
const SAVE_TIP_DISMISSED_KEY='1000bc-tip-dismissed-draws';
function dismissSaveTip(backedUp=false){
  const tip=byId('saveTip');
  if(tip)tip.hidden=true;
  try{sessionStorage.setItem(SAVE_TIP_DISMISSED_KEY,String(backedUp?-1:save.draws));}catch{}
}
function updateSaveTip(){
  const tip=byId('saveTip'),text=byId('saveTipText');
  if(!tip||!text)return;
  if(SaveVault.justRecovered){
    tip.classList.add('recovered');
    text.textContent='检测到缓存丢失，已从本地镜像自动恢复存档';
    tip.hidden=false;
    return;
  }
  tip.classList.remove('recovered');
  let dismissedAt=null;
  try{
    const raw=sessionStorage.getItem(SAVE_TIP_DISMISSED_KEY);
    if(raw!==null)dismissedAt=Number(raw);
  }catch{}
  // Backed up in this session -> stay quiet unless +80 new draws
  if(dismissedAt===-1){tip.hidden=true;return;}
  // Dismissed earlier in this session -> gently re-remind after +50 new draws without backup
  if(dismissedAt!==null&&(save.draws-dismissedAt)<50){tip.hidden=true;return;}
  const meta=SaveVault.readBackupMeta();
  const staleDraws=meta?save.draws-(meta.draws||0):save.draws;
  if(dismissedAt!==null&&staleDraws>=50){
    text.textContent='已新抽较多卡包，记得顺手备份存档防丢失';
  }else if(SaveVault.isInAppWebView){
    text.textContent='内置浏览器易清缓存，建议换系统浏览器或及时备份存档';
  }else if(SaveVault.isIOS){
    text.textContent='纯本地存档（iOS 久未打开可能清理），请记得及时备份';
  }else{
    text.textContent='纯本地存档易受清理缓存影响，请记得及时备份';
  }
  tip.hidden=false;
}
byId('saveTipAction')?.addEventListener('click',()=>{sfx('nav');showAbout(true);});
byId('saveTipClose')?.addEventListener('click',()=>{sfx('tick');dismissSaveTip(false);});
document.addEventListener('langchange',updateSaveTip);

byId('aboutButton').addEventListener('click',()=>{
  sfx('nav');
  showAbout();
});
byId('langButton').addEventListener('click',()=>{
  sfx('nav');
  openDialog('语言',`<div class="lang-list">${LANGS.map(([code,name])=>`<button type="button" class="lang-item${code===LANG?' on':''}" data-lang="${code}" lang="${code}">${name}</button>`).join('')}</div>`);
});
byId('dialogBody').addEventListener('click',event=>{
  const b=event.target.closest('[data-lang]');
  if(b){sfx('tick');dialog.close();setLang(b.dataset.lang);return;}
  const p=event.target.closest('[data-perf]');
  if(p){sfx('tick');Perf.setMode(p.dataset.perf);showAbout();return;}
  const bk=event.target.closest('[data-backup]');
  if(!bk)return;
  const act=bk.dataset.backup;
  if(act==='copy-code'){sfx('tick');copySaveCode();return;}
  if(act==='toggle-paste'){
    sfx('tick');
    const box=byId('backupPasteBox');
    if(box){box.hidden=!box.hidden;if(!box.hidden)byId('saveCodeInput')?.focus();}
    return;
  }
  if(act==='apply-code'){sfx('tick');applyPastedSaveCode();return;}
  if(act==='export'){sfx('tick');exportSaveFile();return;}
  if(act==='import'){sfx('tick');byId('saveImportFile')?.click();return;}
});
dialog.addEventListener('change',event=>{
  if(event.target.id!=='saveImportFile')return;
  const file=event.target.files?.[0];event.target.value='';
  if(!file)return;
  const reader=new FileReader();
  reader.onload=async()=>{
    try{
      const parsed=await SaveVault.decodeSaveCode(String(reader.result||''));
      await SaveVault.writeImmediate(parsed);
      SaveVault.markBackedUp(parsed.draws||0);
      setBackupStatus('导入成功，正在刷新页面…');
      setTimeout(()=>location.reload(),350);
    }catch{
      setBackupStatus('存档文件格式无效',true);
    }
  };
  reader.readAsText(file);
});
document.addEventListener('langchange',()=>{ // pictures with words in them are painted again
  packThumbs.clear();miniCache.clear();packLabels.clear();
  if(miniPack.gl)for(const pair of miniPack.tex.values())for(const t of pair)miniPack.gl.deleteTexture(t);
  miniPack.tex.clear();if(typeof chestResetTex==='function')chestResetTex();
  if(swap3d.overlay?.slotTex)for(const slot of swap3d.overlay.slotTex)slot.key=null;
  try{paintPackTextures();wakePack();}catch{}
  for(const item of miniPack.items)item.drawnAt=0;kickMini();
  delete baseBatchButton.dataset.batchState;
  renderTray();renderLevel();
  if(activeScreen==='market')renderMarket();
  if(activeScreen==='trophy')renderTrophies();
  if(activeScreen==='binder')renderBinder();
  if(activeScreen==='result'&&viewed){
    renderPerson(viewed,resultSource);
  }
});
paintAboutButton();
function fitTitle(){
  const h=byId('gameTitle');h.style.fontSize='';
  const room=document.documentElement.clientWidth-32,r=document.createRange();r.selectNodeContents(h);
  let size=parseFloat(getComputedStyle(h).fontSize);
  for(let n=0;n<30&&r.getBoundingClientRect().width>room&&size>18;n++){size-=1;h.style.fontSize=size+'px';}
}
document.addEventListener('langchange',()=>requestAnimationFrame(fitTitle));
addEventListener('resize',fitTitle);
function fitDock(){
  const entries=[...document.querySelectorAll('.home-entries .entry:not([hidden])')];
  entries.forEach(e=>e.style.fontSize='');
  if(!entries.length)return;
  let size=parseFloat(getComputedStyle(entries[0]).fontSize);
  const over=()=>entries.some(e=>e.scrollWidth>e.clientWidth+1);
  for(let n=0;n<14&&over()&&size>9;n++){size-=.5;entries.forEach(e=>e.style.fontSize=size+'px');}
}
document.addEventListener('langchange',()=>requestAnimationFrame(fitDock));
addEventListener('resize',fitDock);

updateSharedDock(activeScreen);
setLang(detectLang(),false);paintLangButton();
fitTitle();
fitDock();
window.requestIdleCallback?.(prepareCardBackArt);


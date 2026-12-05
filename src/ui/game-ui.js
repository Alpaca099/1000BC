/* ---------- interface ---------- */
function formatAge(months){
  if(months<12)return `<strong>${months}</strong>个月`;
  const years=Math.floor(months/12),rest=months%12;
  return `<strong>${years}</strong>岁${rest?rest+'个月':''}`;
}
function formatRemaining(months){
  if(months<12)return `<strong>${months}</strong>个月`;
  return `<strong>${Math.floor(months/12)}</strong>年${months%12?months%12+'个月':''}`;
}
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function birthplaceMarkup(p){
  return `<bdi>出生于${safe(p.nation||p.place)}</bdi>`;
}
function birthLabel(p){
  const hist=p.historical;
  if(!hist)return calendar(p.birth);
  return calendar(p.birth)+(hist.birthDetail?hist.birthDetail+'月'+(hist.birthDay?hist.birthDay+'日':''):'');
}
const badge=tier=>tier?`<span class="rarity ${RARITIES[tier].key}">${RARITIES[tier].key}</span>`:'';
function cardGrade({tier,score},key=''){
  const grade=RARITIES[tier].key;
  return `<button type="button" class="rarity card-grade ${grade}" data-score-rank="${key}" aria-label="${grade} ${score}，查看卡片排名">${grade}<strong>${score}</strong></button>`;
}
const serial=p=>`<span class="serial">NO. ${String(p.id).padStart(11,'0')}</span>`;
const views={home:byId('homeView'),result:byId('resultView'),binder:byId('binderView'),market:byId('marketView'),trophy:byId('trophyView')};
const stage=byId('stage'),pouch=byId('pouch'),card=byId('personCard'),cardStage=byId('cardStage'),dialog=byId('dialog'),packWrap=byId('packWrap');
let activeScreen='home',viewed=null,resultSource='home',binderReturn=null,opening=false,binderFilter=false,binderTier=null,binderPage=0,returnFocus=null;
const BINDER_PAGE=20;
const baseBatchButton=byId('baseBatchButton'),BATCH_UNLOCK_LEVEL=GAME_RULES.BATCH_UNLOCK_LEVEL,BATCH_MIN_PACKS=GAME_RULES.BATCH_MIN_PACKS??2;
function isBatchablePack(key){
  if(!key)return false;
  const kind=String(key).split(':')[0];
  return !Object.prototype.hasOwnProperty.call(NAME_PACKS,kind);
}
const canBatchOpen=()=>save.draws>0&&save.level.lv>=BATCH_UNLOCK_LEVEL&&isBatchablePack(save.currentPack)&&shownCount(save.currentPack)>=BATCH_MIN_PACKS;
function updateBaseBatchButton(){
  const ok=canBatchOpen();
  baseBatchButton.hidden=!ok;
  if(!ok)return;
  const key=save.currentPack,packs=shownCount(key),perPack=packCards(key),totalCards=packs*perPack;
  const sig=`${key}|${packs}|${LANG}`;
  if(baseBatchButton.dataset.batchState===sig)return;
  baseBatchButton.dataset.batchState=sig;
  if(key===BASIC_PACK){
    baseBatchButton.innerHTML=`<span>基础包连抽</span><b class="batch-count">×${packs}</b>`;
  }else{
    const cardsPart=perPack>1?`<span class="batch-cards">${totalCards}张</span>`:'';
    baseBatchButton.innerHTML=`<span>${safe(packKind(key).name)}</span><span>连开</span><b class="batch-count">×${packs}</b>${cardsPart}`;
  }
}
let batchOpening=false,batchPackKey=null,batchTotalPacks=0,batchTotalCards=0,batchShownCards=0,batchPendingSummary=false,batchCue=null,cardShownAt=0,dialogClosedAt=0;
function hasMoreCards(source=resultSource){
  if(source==='binder'||source==='gift')return false;
  if(revealQueue.length>0)return true;
  return source==='batch'&&!!batchPackKey&&(save.packs[batchPackKey]??0)>0;
}
const hasNextCard=()=>activeScreen==='result'&&hasMoreCards(resultSource);
const tierFilter=byId('tierFilter'),binderSortSelect=byId('binderSort'),binderStats=new Map();
const binderSortLabels={
  zh:['图鉴排序','从高到低排序','最新收录','体质','智力','幸福','名气','相貌','运气','一生寿命'],
  "en":["Sort collection", "Sort highest first", "Newest", "Physique", "Intellect", "Happiness", "Fame", "Looks", "Luck", "Lifespan"],
  "zh-Hant":["圖鑑排序", "從高到低排序", "最新收錄", "體質", "智力", "幸福", "名氣", "相貌", "運氣", "一生壽命"],
  "ja":["図鑑の並べ替え", "数値が高い順", "入手が新しい順", "体力", "知力", "幸福", "名声", "容姿", "運", "寿命"],
  "ko":["도감 정렬", "높은 순으로 정렬", "최근 획득순", "체력", "지능", "행복", "명성", "외모", "운", "수명"],
  "es":["Ordenar colección", "Ordenar de mayor a menor", "Más recientes", "Físico", "Inteligencia", "Felicidad", "Fama", "Aspecto", "Suerte", "Longevidad"],
  "pt":["Ordenar coleção", "Ordenar do maior para o menor", "Mais recentes", "Condição física", "Inteligência", "Felicidade", "Fama", "Aparência", "Sorte", "Longevidade"],
  "fr":["Trier la collection", "Trier par ordre décroissant", "Les plus récentes", "Condition physique", "Intelligence", "Bonheur", "Renommée", "Apparence", "Chance", "Longévité"],
  "de":["Sammlung sortieren", "Absteigend sortieren", "Neueste zuerst", "Kondition", "Intelligenz", "Glücksempfinden", "Ruhm", "Aussehen", "Fortune", "Lebensdauer"],
  "it":["Ordina la collezione", "Ordina dal valore più alto", "Più recenti", "Forma fisica", "Intelligenza", "Felicità", "Fama", "Aspetto", "Fortuna", "Longevità"],
  "ru":["Сортировка коллекции", "По убыванию", "Сначала новые", "Физическая форма", "Интеллект", "Счастье", "Известность", "Внешность", "Удача", "Продолжительность жизни"],
  "ar":["ترتيب المجموعة", "الترتيب من الأعلى إلى الأدنى", "الأحدث أولًا", "اللياقة", "الذكاء", "السعادة", "الشهرة", "المظهر", "الحظ", "العمر الكلي"],
  "hi":["संग्रह का क्रम", "ऊँचे से नीचे क्रम में", "सबसे नई पहले", "शारीरिक क्षमता", "बुद्धि", "खुशी", "प्रसिद्धि", "रूप", "किस्मत", "जीवनकाल"],
  "id":["Urutkan koleksi", "Urutkan dari yang tertinggi", "Terbaru", "Fisik", "Kecerdasan", "Kebahagiaan", "Ketenaran", "Penampilan", "Keberuntungan", "Usia hidup"],
  "tr":["Koleksiyonu sırala", "Yüksekten düşüğe sırala", "En yeniler", "Fiziksel güç", "Zekâ", "Mutluluk", "Şöhret", "Görünüş", "Şans", "Yaşam süresi"],
  "vi":["Sắp xếp bộ sưu tập", "Sắp xếp từ cao xuống thấp", "Mới nhận nhất", "Thể chất", "Trí tuệ", "Hạnh phúc", "Danh tiếng", "Ngoại hình", "May mắn", "Tuổi thọ"],
  "th":["จัดเรียงคอลเลกชัน", "เรียงจากมากไปน้อย", "ได้รับล่าสุด", "สภาพร่างกาย", "สติปัญญา", "ความสุข", "ชื่อเสียง", "รูปลักษณ์", "โชค", "อายุขัย"],
};
function paintBinderSort(){
  const selection=binderSortSelect.value||'0';
  const [label,hint,...options]=binderSortLabels[LANG];
  binderSortSelect.setAttribute('aria-label',label);
  binderSortSelect.title=hint;
  // The option nodes are already localized; they are not part of the shared translation dictionary.
  binderSortSelect.replaceChildren(...options.map((name,i)=>new Option(name,String(i))));
  binderSortSelect.value=selection;
}
document.addEventListener('langchange',paintBinderSort);
tierFilter.innerHTML=RARITIES.map((rarity,tier)=>`<button type="button" class="rarity ${rarity.key}" data-tier="${tier}" aria-pressed="false">${rarity.key}</button>`).join('');
function collectionStats(key){
  if(!binderStats.has(key)){
    const p=loadPerson(key);
    binderStats.set(key,{tier:p.tier,values:[...p.attributes.map(stat=>stat.score),p.life??-1]});
  }
  return binderStats.get(key);
}
function keyTier(key){return collectionStats(key).tier;}
const savedPending=()=>save.pending?applyWish(loadPerson(save.pending.cards[0]),save.pending.wishId):null;
let pending=savedPending(),revealQueue=[],revealTotal=1;
let progress=0,tearFrame=0;
const dragThreshold=6;
let grip=null,clickBlocked=false;

const mainViewport=document.querySelector('#frame>main'),sharedDock=byId('sharedDock');
const tabIds={home:'homeButton',binder:'binderButton',trophy:'trophyButton',market:'marketButton'};
const tabScroll={home:0,binder:0,trophy:0,market:0};
function updateSharedDock(target){
  const isTab=Object.prototype.hasOwnProperty.call(tabIds,target);
  document.documentElement.classList.toggle('tab-layout',isTab);
  sharedDock.hidden=!isTab;
  for(const [key,id] of Object.entries(tabIds)){
    const button=byId(id),active=key===target;
    button.classList.toggle('selected',active);
    if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
  }
}
function show(target){
  const previous=activeScreen;
  if(target!==previous&&Object.prototype.hasOwnProperty.call(tabIds,previous))tabScroll[previous]=mainViewport.scrollTop;
  if(target!==activeScreen){clearTransientFx();if(activeScreen==='home'){clearTrophyText();swap3d.finish?.();clearMouthFx();if(typeof cancelChestFlights==='function')cancelChestFlights();}if(activeScreen==='result')endCeremony();}
  if(activeScreen==='home'&&target!=='home'){
    stopPackLoop();
    views.home.classList.add('home-entered');
    for(const slot of tray.children)slot.classList.remove('tray-new','landed');
    clearTimeout(labelWarmTimer);
  }
  if(target==='home'&&activeScreen!=='home'){pack3d.spin=1;pack3d.flyStart=0;}
  activeScreen=target;document.body.dataset.screen=target;
  for(const key of Object.keys(views))views[key].hidden=key!==target;
  updateSharedDock(target);
  if(target!==previous){window.scrollTo(0,0);mainViewport.scrollTop=tabScroll[target]??0;}
  if(target==='home')wakePack();
  else stopPackLoop();
  syncPortraitTimer();
  kickMini();
}
function updateSound(){
  const button=byId('soundButton');
  const label=save.sound?'关闭音效':'开启音效';
  button.innerHTML=icon(save.sound?'sound':'mute');
  button.setAttribute('aria-label',label);button.title=label;
}
let freshTimer=0;
function counters(){
  const count=`已开启 <strong>${number(save.draws)}</strong> 包`;
  const suffix=storageIssue?' · 当前浏览器未能保存进度':'';
  byId('homeCount').innerHTML=count+suffix;
  {const fresh=!save.draws&&!save.keys.length,body=document.body.classList; // a new player's home fills in two seconds after the first pack opens
    if(fresh)body.add('fresh');else if(body.contains('fresh')&&!freshTimer)freshTimer=setTimeout(()=>body.remove('fresh'),2000);}
}
function updateFavoriteButton(button,active){
  const label=active?'取消收藏':'收藏档案';
  button.setAttribute('aria-pressed',String(active));
  button.setAttribute('aria-label',label);
  button.title=label;
}
function favoriteState(){
  const button=byId('favoriteButton');
  updateFavoriteButton(button,!!viewed&&save.favorites.includes(personKey(viewed)));
}
function toggleFavorite(key,button){
  const index=save.favorites.indexOf(key);
  const active=index===-1;
  if(active){
    save.favorites.push(key);sfx('fav');
    if(button){
      button.classList.remove('pop');void button.offsetWidth;button.classList.add('pop');
      const r=button.getBoundingClientRect();
      emit(r.x+r.width/2,r.y+r.height/2,12,{colors:['#ff8fb4','#ffd0e0','#ffffff'],spread:TAU,speed:[40,170],life:[.35,.75],size:[.8,1.8],gravity:120,drag:2.4});
    }
  }else{save.favorites.splice(index,1);sfx('unfav');}
  storeSave();counters();
  return active;
}
const exceededPercent=rank=>((TOTAL-rank)*100/TOTAL).toFixed(2);
const radarSlope=Math.sqrt(3)/2;
const RADAR_DIRECTIONS=[[0,-1],[radarSlope,-.5],[radarSlope,.5],[0,1],[-radarSlope,.5],[-radarSlope,-.5]];
const RADAR_LABELS=[[50,5.5],[87,31],[87,69],[50,94.5],[13,69],[13,31]];
const RADAR_ATTRIBUTE_ORDER=[0,1,2,3,5,4];
function radarMarkup(attributes){
  const axesAttributes=RADAR_ATTRIBUTE_ORDER.map(index=>attributes[index]);
  const peak=Math.max(...axesAttributes.map(item=>item.score));
  const full=peak>100?45:58;
  const reach=score=>score<=100?full*Math.max(0,score)/100:full+(58-full)*Math.min(1,(score-100)/80);
  const point=(axis,score)=>{
    const [x,y]=RADAR_DIRECTIONS[axis],radius=reach(score);
    return [(120+x*radius).toFixed(2),(80+y*radius).toFixed(2)];
  };
  const ring=value=>RADAR_DIRECTIONS.map((_,i)=>point(i,value).join(',')).join(' ');
  const grids=[25,50,75,100].map(value=>`<polygon class="radar-grid${value===100?' radar-limit':''}" points="${ring(value)}"/>`).join('');
  const axes=RADAR_DIRECTIONS.map((_,i)=>{
    const [x,y]=point(i,Math.max(100,axesAttributes[i].score));
    return `<line class="radar-axis" x1="120" y1="80" x2="${x}" y2="${y}"/>`;
  }).join('');
  const vertices=axesAttributes.map(({score},i)=>point(i,score));
  const dots=vertices.map(([x,y],i)=>`<circle class="radar-dot ${RARITIES[axesAttributes[i].tier].key}" cx="${x}" cy="${y}" r="${axesAttributes[i].tier?3.4:2.4}"/>`).join('');
  const buttons=axesAttributes.map(({name,score,rank,tier},i)=>{
    const [x,y]=RADAR_LABELS[i];
    const rarity=RARITIES[tier].key,level=tier?`，${rarity}级`:'';
    return `<button type="button" class="radar-label ${rarity}" data-attribute="${RADAR_ATTRIBUTE_ORDER[i]}" style="--label-x:${x}%;--label-y:${y}%" aria-label="${name}，${score} 分${level}，超越了 ${exceededPercent(rank)}% 的人类，查看排名"><span>${name}</span><span class="radar-readout"><b>${score}</b>${badge(tier)}</span></button>`;
  }).join('');
  return `<div class="attributes"><div class="radar" role="group" aria-label="六项属性雷达图"><svg viewBox="0 0 240 160" aria-hidden="true">${grids}${axes}<polygon class="radar-shape" points="${vertices.map(vertex=>vertex.join(',')).join(' ')}"/>${dots}</svg>${buttons}</div></div>`;
}
function fitCardText(){
  const content=card.querySelector('.record-content');
  if(!content?.clientHeight)return;
  const last=content.lastElementChild;
  const limit=content.clientHeight-(parseFloat(getComputedStyle(content).paddingBottom)||0);
  const fits=()=>last.offsetTop+last.offsetHeight<=limit+2;
  const setScale=step=>card.style.setProperty('--card-font-scale',Math.max(.66,step/25));
  card.style.removeProperty('--card-font-scale');
  // Measure the content's natural height without the radar row taking up unused space.
  card.classList.add('measuring-text');
  if(fits()){
    card.classList.remove('measuring-text');
    return;
  }
  let low=16,high=25;
  while(high-low>1){
    const step=Math.floor((low+high)/2);
    setScale(step);
    if(fits())low=step;
    else high=step;
  }
  setScale(low);
  card.classList.remove('measuring-text');
}
let revealTimers=[];
const tagMarkup=tag=>{const rarity=RARITIES[tag.tier].key;return `<button class="ability-tag ${rarity}" data-ability="${tag.i}"><b>${rarity}</b><span>${ABILITIES[tag.i].name}</span></button>`;};
// long-word languages fit two talents to a row
const tagsPerRow=()=>['zh','zh-Hant','ja','ko'].includes(LANG)?3:2;
function allTags(){
  if(!viewed)return;
  openDialog('天赋',`<div class="tag-row all-tags${tagsPerRow()===2?' two':''}">${viewed.tags.map(tagMarkup).join('')}</div>`);
}
const urMotesMarkup=()=>Array.from({length:Perf.isEco?8:16},(_,i)=>{const r=randomFor(77+i,0x51);return `<i class="${r()<.35?'star':''}" style="--x:${(4+r()*92).toFixed(1)}%;--d:${(5+r()*5).toFixed(2)}s;--t:${(-r()*10).toFixed(2)}s;--s:${(.6+r()*.9).toFixed(2)};--h:${Math.floor(r()*360)}deg;--w:${((r()-.5)*24).toFixed(1)}px"></i>`;}).join('');
// famous people keep their own name outside Chinese
function nameOf(p){
  if((LANG==='zh'||LANG==='zh-Hant')&&p.profile==='japan'&&!p.historical&&p.name!==save.nameOverrides?.[personKey(p)]){
    const [given,family]=p.name.split('·');
    if(family)return family+given;
  }
  if(LANG==='ja'&&p.historical&&/^(CN|JP|KR|KP|TW|HK|MO)$/.test(p.historical.country))return toHant(p.name);
  return !LANG.startsWith('zh')&&p.historical?historicalById.get(p.id)?.[16]??p.name:p.name;
}
function renderPerson(p,source,animate=false,cue=null){
  viewed=p;resultSource=source;cardShownAt=performance.now();
  {const owner=save.pastLives?.[personKey(p)],line=byId('pastLine');line.hidden=!owner;line.textContent=owner?owner+'的前世是：':'';}
  endCeremony();
  const batch=source==='batch',quick=batch&&p.tier<3;
  const reveal=animate&&!quick&&!motion.matches;
  const shown=tagsPerRow();
  const tags=p.tags.slice(0,shown).map(tagMarkup).join('')+(p.tags.length>shown?`<button class="ability-more" data-more-tags>查看更多<b>${p.tags.length}</b></button>`:'');
  const historical=p.historical;
  const lifeKnown=p.life!==null;
  const lifeTier=lifespanTier(p.life);
  const lifeRarity=RARITIES[lifeTier].key;
  const ageApprox='';
  const origin=birthplaceMarkup(p)+(p.era?` · <span>${safe(p.era)}</span>`:'');
  const role=p.role?' · '+safe(p.role):'';
  const grade=RARITIES[p.tier].key;
  cardStage.className='card-stage '+grade+(reveal?'':' lit')+(quick?' batch-rarity':'');
  card.className=`card rarity-frame ${grade}${reveal?' hold':''}${quick?' batch-flip':''}`;
  renderCardStack(source==='home'&&revealTotal>1?revealTotal:0,reveal);
  card.innerHTML=`<div class="card-body">${[1,2,3].map(z=>`<i class="edge" style="--z:-${z}px"></i>`).join('')}${reveal&&p.tier?'<div class="card-back" aria-hidden="true"></div>':''}<div class="card-inner">${reveal&&p.tier===4?'<div class="foil-skin" aria-hidden="true"><i></i></div>':''}${p.tier===3&&!Perf.isLite?`<div class="twinkles" aria-hidden="true">${'<i></i>'.repeat(Perf.isEco?6:11)}</div>`:''}${p.tier===4&&!Perf.isLite?`<div class="ur-motes" aria-hidden="true">${urMotesMarkup()}</div>`:''}<div class="portrait"><canvas width="84" height="44" aria-hidden="true"></canvas><div class="portrait-meta">${serial(p)}</div></div>
    <div class="record"><div class="record-content"><div class="name-row"><span class="rarity name-grade ${grade}">${grade}</span><h2 id="personName" tabindex="-1">${safe(nameOf(p))}</h2><span class="card-score" aria-label="${p.score} 分">${p.score}</span></div><p class="origin"><span>${birthLabel(p)}出生</span> · ${origin}<br>${calendar(p.year)} · ${p.female?'女':'男'}${role}</p>
    <dl class="life"><div><dt>抽到时</dt><dd>${formatAge(p.age)}</dd></div><div><dt>还能活</dt><dd>${lifeKnown?ageApprox+formatRemaining(p.remaining):'—'}</dd></div><div class="life-span ${lifeTier?'rare-life '+lifeRarity:''}"><dt><button type="button" class="life-rank-trigger" data-life-rank aria-label="一生寿命，查看寿命排名">一生寿命${badge(lifeTier)}</button></dt><dd>${lifeKnown?ageApprox+formatAge(p.life):'未详'}</dd></div></dl>
    ${lifeKnown?`<div class="life-line ${lifeTier?lifeRarity:''}" role="progressbar" aria-label="已度过的寿命" aria-valuenow="${Math.round(100*p.age/p.life)}"><i style="width:${(100*p.age/p.life).toFixed(2)}%"></i></div>`: ''}
    ${p.wish?`<p class="wish"><b>此时的愿望</b>「${safe(p.wish)}」</p>`:''}
    ${radarMarkup(p.attributes)}
    <div class="tags-heading"><strong>天赋</strong></div>${tags?`<div class="tag-row${shown===2?' two':''}">${tags}</div>`:`<p class="no-rare">无</p>`}</div></div></div></div>`;
  if(LANG!=='zh')trNode(card);
  if(reveal&&p.tier)prepareCardBackArt();
  const portraitBox=card.querySelector('.portrait'),baseCanvas=portraitBox.querySelector('canvas');
  portrait(baseCanvas,p);
  byId('resultBackLabel').textContent=source==='binder'?'返回图鉴':source==='gift'?'返回':'返回开包';
  updateAgain(source);
  ctaRow.hidden=source==='binder'||source==='gift';
  card.inert=batchOpening;
  byId('favoriteButton').disabled=batchOpening;
  byId('shareRow').hidden=source!=='binder'||isNamesakeCard(personKey(p));
  favoriteState();counters();show('result');
  fitCardText();
  if(!batchOpening)byId('personName').focus({preventScroll:true});
  setupTwinkles();
  ctaRow.classList.toggle('waiting',reveal&&(p.tier>=3||!hasMoreCards(source)));
  if(reveal)ceremony(p,cue);
  else if(batch&&cue){
    if(quick)batchRarityParticles(p.tier);
    sfx('reveal',p.tier,cue);
  }else if(quick)batchRarityParticles(p.tier);
  else if(source==='home'&&!revealQueue.length)checkTrophies();
}
function batchRarityParticles(tier){
  if(!tier||motion.matches)return;
  const [,y,rect]=cardCenter();
  // Small, short-lived sparks flank the card while the text stays readable.
  for(const [x,direction] of [[rect.left,Math.PI],[rect.right,0]]){
    emit(x,y,tier===2?14:6,{colors:DOT_COLORS[tier],angle:direction,spread:1.8,
      speed:[25,105],life:[.21,.34],size:[1.4,3.2],gravity:-28,drag:2.2,jitter:rect.width*.5});
  }
}
if(typeof ResizeObserver==='function')new ResizeObserver(fitCardText).observe(card);
else addEventListener('resize',fitCardText);
document.fonts?.addEventListener('loadingdone',fitCardText);
function tiltCard(event){
  const bounds=card.getBoundingClientRect();
  const x=clamp((event.clientX-bounds.x)/bounds.width,0,1),y=clamp((event.clientY-bounds.y)/bounds.height,0,1);
  clearTimeout(restTimer);card.classList.remove('rest');card.classList.add('tilting');
  card.style.setProperty('--ry',((x-.5)*13).toFixed(2)+'deg');
  card.style.setProperty('--rx',((.5-y)*8).toFixed(2)+'deg');
  card.style.setProperty('--mx',(120-x*150).toFixed(1)+'%');
}
let restTimer=0;
function resetTilt(){
  if(!card.classList.contains('tilting'))return;
  card.classList.remove('tilting');card.classList.add('rest');
  for(const name of ['--rx','--ry','--mx'])card.style.removeProperty(name);
  clearTimeout(restTimer);restTimer=setTimeout(()=>card.classList.remove('rest'),460);
}
card.addEventListener('pointermove',event=>{if(!mobileRender&&!motion.matches&&activeScreen==='result'&&!event.buttons&&!cardStage.classList.contains('advancing'))tiltCard(event);});
for(const type of ['pointerleave','pointerup','pointercancel'])card.addEventListener(type,resetTilt);

const PACK_GLOW=[[.72,.78,.9],[.25,.5,1],[.6,.35,1],[1,.62,.15],[1,.55,.8]];
function setTear(value){
  progress=clamp(value,0,1);
  const p=progress;
  packWrap.classList.toggle('torn',p>0);
  packWrap.style.setProperty('--tear',(p*100).toFixed(3)+'%');
  const tier=glowTier();
  const glow=Math.min(tier>=2?1:.72,p*3.2);
  packWrap.dataset.tier=String(tier);
  packWrap.style.setProperty('--shine',glow.toFixed(3));
  pack3d.glow=PACK_GLOW[tier];
  wakePack();
}
function tearPoint(){
  const rect=pouch.getBoundingClientRect();
  return [rect.x+rect.width*progress,rect.y+rect.height*.125];
}
// Country and era packs: anyone born there (or then), at the pack's odds.
// Exact duplicates are skipped, but the same person at a different age can still appear.
function filterAccepts(f,identity){
  if(f.from!==undefined&&(f.from!==null&&identity.birth<f.from||f.to!==null&&identity.birth>=f.to))return false;
  if(f.countries&&!identity.historical){if(!f.countries.includes(nationOf(identity)))return false;} // ordinary people belong to the country on their card
  else{
    if(f.profiles&&!f.profiles.includes(identity.profile))return false;
    if(f.places&&!f.places.includes(identity.place))return false;
  }
  if(f.female!==undefined&&identity.female!==f.female)return false;
  if(f.age&&identity.maxAge<f.age[0])return false;
  return true;
}
// the ages worth trying for one person: inside the pack's age range when it has one
function filterAges(f,identity,many){
  if(f.age){const lo=f.age[0],hi=Math.min(f.age[1],identity.maxAge);return Array.from({length:many?4:1},()=>lo+Math.floor(Math.random()*(hi-lo+1)));}
  return many?[.3,.5,.7,.9].map(k=>Math.floor(identity.maxAge*k)):[Math.floor(Math.random()*(identity.maxAge+1))];
}
function drawFiltered(kind,weights,lv,keepUR){
  const f=kind.filter,owned=ownedHistoricalStages(save.keys),fits=p=>!f.test||f.test(p),tries=f.test||f.age?9000:60000;
  for(let tier=rollCardTier(weights);tier>=0;tier--){
    if(tier===4||tier===3&&Math.random()<.05){ // famous people who fit the pack
      const pool=HISTORICAL_ROWS.filter(row=>f.countries?f.countries.includes(row[11]):filterAccepts({...f,profiles:null,places:null},identityOf(row[0])));
      for(let n=0;n<40&&pool.length;n++){
        const identity=identityOf(pool[Math.floor(Math.random()*pool.length)][0]);
        const p=snapshot(identity,filterAges(f,identity,false)[0]);
        if(p.tier===tier&&fits(p)&&!owned.has(personKey(p)))return p;
      }
    }
    const block=GIFT_BLOCKS.find(([t])=>t===tier);
    for(let n=0;n<tries;n++){
      const id=block?giftId(giftSlotAt(tier,Math.random())):1+Math.floor(Math.random()*TOTAL),identity=identityOf(id);
      if(identity.historical||!filterAccepts(f,identity))continue;
      for(const age of filterAges(f,identity,!!block)){
        const p=snapshot(identity,age);
        if(p.tier===tier&&fits(p)&&!owned.has(personKey(p)))return p;
      }
    }
    if(tier===4&&keepUR)return drawPityUR(owned,null,p=>filterAccepts(f,p)&&fits(p)&&(!f.age||p.age>=f.age[0]&&p.age<=f.age[1]));
    if(!kind.weights.slice(0,tier).some(Boolean))break; // no lower tier is allowed in this pack
  }
  return drawFromPack('base:1',save.drama,lv).person;
}
// a new player who still has no R after the second pack quietly gets +20% R per pack, until the first R or better;
// the same for SR, +2% per pack, until the first SR or better
function pityWeights(w){
  if(!w[0])return w;
  const total=w.reduce((a,b)=>a+b,0),out=w.slice();
  for(const [p,tier] of [[save.pity,1],[save.pitySR,2]]){
    if(!p||p.off||!p.boost)continue;
    const move=Math.min(out[0],total*p.boost);out[0]-=move;out[tier]+=move;
  }
  return out;
}
// Keep a rolled UR when the pack's usual candidate search would downgrade it.
function drawPityUR(owned,groups=null,accepts=()=>true){
  const pool=HISTORICAL_TIERS[4],offset=Math.floor(Math.random()*pool.length);
  let fallback=null;
  for(let n=0;n<pool.length;n++){
    const {identity,start,span}=pool[(offset+n)%pool.length][1];
    const person=snapshot(identity,start+Math.floor(Math.random()*span));
    if(owned.has(personKey(person)))continue;
    if(person.tier!==4)continue;
    if((!groups||groups.includes(birthGroup(person)))&&accepts(person))return person;
    fallback??=person;
  }
  return fallback??drawPerson(11451419198);
}
// Store misses as an integer. -1 permanently closes the first-UR bonus.
function urPityWeights(weights,lv){
  if(lv<LEVEL_REFERENCE||save.urPity<=0)return weights;
  const total=weights.reduce((sum,w)=>sum+w,0),ur=weights[4],other=total-ur;
  if(other<=0)return weights;
  const move=Math.min(other,total*save.urPity/500),scale=(other-move)/other;
  return weights.map((weight,tier)=>tier===4?ur+move:weight*scale);
}
function packPityProgress(){
  return {lv:save.level.lv,charge:save.level.charge};
}
function advancePackPity(progress,tier){
  if(tier===4)save.urPity=-1;
  else if(progress.lv>=LEVEL_REFERENCE&&save.urPity>=0)save.urPity=Math.min(500,save.urPity+1);
  const charge=progress.charge+LEVEL_CHARGE[tier];
  progress.lv+=Math.floor(charge/LEVEL_CELLS);
  progress.charge=charge%LEVEL_CELLS;
}
function pityAfterPack(people){
  const best=Math.max(...people.map(who=>who.tier));
  for(const [field,tier,step,cap] of [['pity',1,.2,.8],['pitySR',2,.02,.5]]){
    const p=save[field];if(!p||p.off)continue;
    if(best>=tier){save[field]={off:true,boost:0};continue;}
    if(save.draws>=2)p.boost=Math.min(cap,(p.boost??0)+step);
  }
}
function drawFromPack(key,state=save.drama,lv=save.level.lv){
  const kind=packKind(key);
  if(kind.famous)return {person:drawFamousPack(kind),queue:state.queue.slice()};
  const baseWeights=pityWeights(kind.weights),weights=urPityWeights(baseWeights,lv);
  const keepUR=weights!==baseWeights;
  if(kind.filter)return {person:availableWish(drawFiltered(kind,weights,lv,keepUR),new Set(save.wishHistory)),queue:state.queue.slice()};
  const recentNames=new Set(save.keys.slice(-99).map(item=>identityOf(Number(item.split(':')[0])).name));
  if(!save.draws&&!save.keys.length){ // a new player's very first card is always an N
    for(let i=0;i<12;i++){const first=drawDramaticPack(state,save.wishHistory,[1,0,0,0,0],recentNames,new Set(),kind.groups);if(first.person.tier===0)return first;}
  }
  const got=drawDramaticPack(state,save.wishHistory,weights,recentNames,ownedHistoricalStages(save.keys),kind.groups,keepUR);
  if(got.person.tier===4&&Math.random()<.05){ // now and then a UR is one of the two prehistoric look-alikes
    const choices=[];
    for(const id of [1635859085,4469487301]){
      for(let n=0;n<8;n++){
        const person=drawPerson(id);
        if(!save.keys.includes(personKey(person))){choices.push(person);break;}
      }
    }
    if(choices.length)return {...got,person:choices[Math.floor(Math.random()*choices.length)]};
  }
  return got;
}
// Bookkeeping for one collected card; finishPack replays exactly what createPending simulated.
function collectCard(who,queue){
  const key=personKey(who);
  if(!save.keys.includes(key))save.keys.push(key);
  save.wishHistory=rememberWish(save.wishHistory,who.wishId);
  if(who.wishId&&who.wishId!==loadPerson(key).wishId)save.cardWishes[key]=who.wishId;
  else delete save.cardWishes[key];
  save.drama=advanceDrama(save.drama,who,queue);
}
// Every card of a multi-card pack is decided before tearing, so the tear can glow with the pack's best card.
function drawPackRest(first,queue,packKey){
  const total=packCards(packKey);if(total<=1)return [];
  const keep={keys:save.keys.slice(),wishHistory:save.wishHistory.slice(),cardWishes:{...save.cardWishes},drama:JSON.parse(JSON.stringify(save.drama)),urPity:save.urPity};
  const rest=[],progress=packPityProgress();
  try{
    collectCard(first,queue);
    advancePackPity(progress,first.tier);
    for(let n=1;n<total;n++){
      const next=drawFromPack(packKey,save.drama,progress.lv);
      const who=availableWish(next.person,new Set(save.wishHistory));
      collectCard(who,next.queue);
      advancePackPity(progress,who.tier);
      rest.push({key:personKey(who),wishId:who.wishId,queue:next.queue,tier:who.tier});
    }
  }finally{Object.assign(save,keep);}
  return rest;
}
const pendingTier=()=>Math.max(pending?.tier??0,...(save.pending?.rest??[]).map(card=>card.tier??0));
// Every light shown while a pack opens follows its best card.
const glowTier=pendingTier;
// Name packs. Past-life: the same name always leads to the same person, for every player. Namesake: a random person who carries the name.
const NAME_PACKS={past:['前世回忆包','测一测你的前世是谁'],namesake:['同名之缘包','随机找到一个历史上和你同名同姓的人']};
const namePackKind=()=>(k=>NAME_PACKS[k]?k:null)(save.currentPack.split(':')[0]);
const isPastPack=()=>namePackKind()==='past';
let pastName=save.pending?.name??'';
function pastLife(name){
  let a=0x811c9dc5,b=0x9e3779b1;
  for(const ch of name.normalize('NFKC')){const c=ch.codePointAt(0);a=Math.imul(a^c,0x01000193)>>>0;b=Math.imul(b+c^b>>>15,0x85ebca6b)>>>0;}
  a=Math.imul(a^a>>>16,0xc2b2ae35)>>>0;b=Math.imul(b^b>>>13,0x27d4eb2f)>>>0;
  const r=randomFor(a,b),tier=rollCardTier(NAME_PACK_WEIGHTS,r);
  if(tier===4){const row=HISTORICAL_ROWS[Math.floor(r()*HISTORICAL_ROWS.length)],identity=identityOf(row[0]);return snapshot(identity,Math.floor(r()*(identity.maxAge+1)));}
  const block=GIFT_BLOCKS.find(([t])=>t===tier);
  let last=null;
  for(let n=0;n<200;n++){
    const id=block?giftId(giftSlotAt(tier,r())):1+Math.floor(r()*TOTAL),identity=identityOf(id);
    if(identity.historical)continue;
    const ages=block?[.3,.5,.7,.9].map(f=>Math.floor(identity.maxAge*f)):[Math.floor(r()*(identity.maxAge+1))];
    for(const age of ages){last=snapshot(identity,age);if(last.tier===tier)return last;}
  }
  return last;
}
// Which name cultures a typed name belongs to: its script first, then the game's own name lists, then the device language.
const CHINA_PROFILES=['chinaEarly','chinaImperial','chinaModern'];
const nameParts=key=>{const [m,w,f]=NAME_POOLS[key];return {given:new Set([...m,...w]),family:new Set(f)};};
function nameProfiles(name){
  const has=re=>re.test(name);
  if(has(/[\u3040-\u30ff]/))return ['japan'];
  if(has(/[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/))return ['korea'];
  if(has(/[\u0b80-\u0bff]/))return ['tamil'];
  if(has(/[\u0980-\u09ff]/))return ['india','southasiaMuslim'];
  if(has(/[\u0900-\u097f\u0a00-\u0b7f\u0c00-\u0dff]/))return ['india','tamil'];
  if(has(/[\u0e00-\u0e7f]/))return ['thai'];
  if(has(/[\u0e80-\u0eff\u1000-\u109f\u1780-\u17ff]/))return ['southeast'];
  if(has(/[\u0590-\u05ff]/))return ['west','westAncient'];
  if(has(/[\u0679\u0688\u0691\u06ba\u06be\u06c1\u06d2]/))return ['southasiaMuslim'];
  if(has(/[\u0600-\u06ff\u0750-\u077f]/))return has(/[\u067e\u0686\u0698\u06af\u06cc\u06a9]/)?['persian','iran']:['west'];
  if(has(/[\u0370-\u03ff]/))return ['mediterranean','europe'];
  if(has(/[\u0400-\u04ff]/))return ['russian'];
  if(has(/[\u1200-\u137f]/))return ['eastafrica'];
  if(has(/[\u4e00-\u9fff\u3400-\u4dbf]/)){
    const parts=name.split(/[·•・.\s]+/).filter(Boolean);
    if(parts.length>1){ // a transliterated foreign name: whichever name list knows the most of its parts
      let best=[],top=0;
      for(const key of Object.keys(NAME_POOLS)){if(key==='early')continue;const {given,family}=nameParts(key);const hits=parts.filter(p=>given.has(p)||family.has(p)).length;if(hits>top){top=hits;best=[key];}else if(hits&&hits===top)best.push(key);}
      return best.length?best:['british','north','europe'];
    }
    // family name first, then a given name that only that people uses
    for(const key of ['korea','vietnam','japan']){const {given,family}=nameParts(key);for(let i=1;i<name.length;i++)if(family.has(name.slice(0,i))&&given.has(name.slice(i)))return [key];}
    const lang=(navigator.language||'').toLowerCase();
    if(lang.startsWith('ja')&&!CHINA_PROFILES.some(k=>[...nameParts(k).family].some(f=>name.startsWith(f))))return ['japan'];
    if(lang.startsWith('ko'))return ['korea'];
    return CHINA_PROFILES;
  }
  if(has(/[a-z]/i))return NAME_LANGS[latinNameLanguage(name)];
  return CHINA_PROFILES;
}
// A random ordinary person from those cultures, at the pack's odds, who will carry the typed name.
const FAMOUS_BY_NAME=(()=>{let map=null;return key=>{if(!map){map=new Map();const norm=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/[\s·•・.\-]/g,'');for(const row of HISTORICAL_ROWS){for(const n of [row[1],row[16]])if(n&&!map.has(norm(n)))map.set(norm(n),row[0]);}map.norm=norm;}return map.get(map.norm(key));};})();
function namesake(name){
  { // the person themselves, once in a while
    const id=FAMOUS_BY_NAME(name);
    if(id&&Math.random()<.01){const identity=identityOf(id),owned=ownedHistoricalStages(save.keys);
      for(let n=0;n<12;n++){
        const p=snapshot(identity,Math.floor(Math.random()*(identity.maxAge+1)));
        if(!owned.has(personKey(p)))return p;
      }}
  }
  const want=new Set(nameProfiles(name));
  const weights=urPityWeights(NAME_PACK_WEIGHTS,save.level.lv);
  for(let tier=rollCardTier(weights);tier>=0;tier--){
    const block=GIFT_BLOCKS.find(([t])=>t===tier);
    for(let n=0;n<40000;n++){
      const id=block?giftId(giftSlotAt(tier,Math.random())):1+Math.floor(Math.random()*TOTAL),identity=identityOf(id);
      if(identity.historical||!want.has(identity.profile))continue;
      const ages=block?[.3,.5,.7,.9].map(f=>Math.floor(identity.maxAge*f)):[Math.floor(Math.random()*(identity.maxAge+1))];
      for(const age of ages){
        const p=snapshot(identity,age);
        if(p.tier===tier&&!save.keys.includes(personKey(p)))return p;
      }
    }
    if(tier===4&&weights!==NAME_PACK_WEIGHTS)return drawPityUR(ownedHistoricalStages(save.keys),null,p=>want.has(p.profile));
  }
  return drawFromPack('base:1').person;
}
// Asks for the name before the pack can be torn. Returns true while the pack is still waiting for it.
function needsPastName(){
  const kind=namePackKind();
  if(!kind||pending&&save.pending?.name)return false;
  if(pastName&&!pending)return false;
  openDialog(NAME_PACKS[kind][0],`<p class="gift-lead">${NAME_PACKS[kind][1]}</p><input class="gift-input" id="pastInput" maxlength="20" autocomplete="off" placeholder="你的名字"><div class="share-actions"><button type="button" class="claim" data-past>确定</button></div>`);
  return true;
}
dialog.addEventListener('click',event=>{
  if(!event.target.closest('[data-past]'))return;
  const name=byId('pastInput').value.trim();if(!name)return;
  pastName=name;pending=null;save.pending=null;dialog.close();
});
function parkPending(){ // set the pre-drawn pack aside, untouched, until the player comes back to it
  if(!pending||!save.pending)return;
  (save.parked??={})[save.pending.pack??'base:1']=save.pending;pending=null;save.pending=null;
}
function createPending(){
  if(pending&&(save.pending?.pack??'base:1')!==save.currentPack)parkPending();
  if(pending)return;
  const parked=save.parked?.[save.currentPack];
  if(parked){
    delete save.parked[save.currentPack];
    save.pending=parked;pending=savedPending();if(parked.name)pastName=parked.name;storeSave();counters();return;
  }
  if(isPastPack()){
    pending=pastLife(pastName);
    save.pending={cards:[personKey(pending)],queue:save.drama.queue.slice(),wishId:pending.wishId,pack:save.currentPack,name:pastName,rest:[]};
    storeSave();counters();return;
  }
  if(namePackKind()==='namesake'){
    pending=namesake(pastName);
    save.pending={cards:[personKey(pending)],queue:save.drama.queue.slice(),wishId:pending.wishId,pack:save.currentPack,name:pastName,rest:[]};
    storeSave();counters();return;
  }
  let next=drawFromPack(save.currentPack);
  pending=next.person;
  save.pending={cards:[personKey(pending)],queue:next.queue,wishId:pending.wishId,pack:save.currentPack};
  if(namePackKind()==='namesake')save.pending.name=pastName;
  save.pending.rest=drawPackRest(pending,next.queue,save.currentPack);
  storeSave();
  counters();
}
function cancelTearFrame(){
  if(tearFrame)cancelAnimationFrame(tearFrame);
  tearFrame=0;
}
function springBack(){
  cancelTearFrame();
  if(progress===0||motion.matches){setTear(0);return;}
  const start=performance.now();
  const distance=progress;
  const frequency=16;
  function tick(now){
    const time=Math.max(0,(now-start)/1000);
    const left=distance*(1+frequency*time)*Math.exp(-frequency*time);
    if(left<.0015||time>.56){
      tearFrame=0;
      setTear(0);
      return;
    }
    setTear(left);
    tearFrame=requestAnimationFrame(tick);
  }
  tearFrame=requestAnimationFrame(tick);
}
function dismissGuide(){
  if(save.guideSeen)return;
  save.guideSeen=true;
  packWrap.classList.add('has-interacted');
  storeSave();
}
function beginGrip(event){
  if(opening||batchOpening||swapping||grip||dialog.open||activeScreen!=='home'||event.button!==0||!event.isPrimary)return;
  if(!hasPack())return; // nothing left to open
  if(chestBusy&&shownCount(save.currentPack)<1)cancelChestFlights();
  if(needsPastName()){clickBlocked=true;return;}
  cancelTearFrame();
  clickBlocked=false;
  dismissGuide();
  const control=event.currentTarget;
  const width=control.getBoundingClientRect().width;
  grip={id:event.pointerId,x:event.clientX,y:event.clientY,start:progress,control,active:false,
    travel:clamp(width*.72,92,170)};
  control.setPointerCapture(event.pointerId);
  control.classList.add('dragging');
  packWrap.classList.add('gripped');
  wakePack();
  audio();
}
function clearGrip(){
  const {control,id}=grip;
  grip=null;
  tearStop();
  control.classList.remove('dragging');
  packWrap.classList.remove('gripped');
  if(control.hasPointerCapture(id))control.releasePointerCapture(id);
}
function gripProgress(clientX){
  const distance=grip.start*grip.travel+clientX-grip.x;
  return distance>=grip.travel-3?1:clamp(distance/grip.travel,0,1);
}
function moveGrip(event){
  if(grip?.id!==event.pointerId||opening)return;
  const dx=event.clientX-grip.x,dy=event.clientY-grip.y;
  if(Math.hypot(dx,dy)>=dragThreshold)clickBlocked=true;
  if(!grip.active){
    if(Math.abs(dx)<dragThreshold||Math.abs(dx)<Math.abs(dy)*.58)return;
    if(dx<0&&grip.start===0)return;
    grip.active=true;
    createPending();
    tearStart();
  }
  const value=gripProgress(event.clientX);
  const delta=value-progress;
  tearDrive(Math.abs(delta),value);
  if(delta>.004){
    const [x,y]=tearPoint();
    emit(x,y,delta>.03?3:1,{colors:TIER_COLORS[glowTier()],angle:-Math.PI/2.4,spread:1.9,speed:[40,220],life:[.3,.7],size:[.7,1.9],gravity:380,drag:2.2});
  }
  if(value>=1){
    cancelTearFrame();
    setTear(1);
    clearGrip();
    finishPack();
    return;
  }
  cancelTearFrame();
  tearFrame=requestAnimationFrame(()=>{
    tearFrame=0;
    setTear(value);
  });
}
function endGrip(event){
  if(grip?.id!==event.pointerId)return;
  const released=event.type==='pointerup';
  const tap=released&&!grip.active&&Math.hypot(event.clientX-grip.x,event.clientY-grip.y)<10;
  if(!tap)clickBlocked=true;
  if(released&&grip.active)setTear(gripProgress(event.clientX));
  clearGrip();
  if(progress>=1){cancelTearFrame();finishPack();}
  else if(tap){clickBlocked=false;autoTear(event);}
  else springBack();
}
function autoTear(event){
  if(opening||batchOpening||swapping||grip||dialog.open||activeScreen!=='home'||(event.detail>0&&clickBlocked))return;
  if(!hasPack())return;
  if(needsPastName())return;
  dismissGuide();
  cancelTearFrame();
  createPending();
  animateTear();
}
function animateTear(){
  sfx('tear');
  opening=true;
  pouch.setAttribute('aria-busy','true');
  const from=progress;
  const started=performance.now();
  const duration=(motion.matches?240:760)*(1-from);
  let sparkAt=0;
  function animate(now){
    try{
    const linear=duration>0?clamp((now-started)/duration,0,1):1;
    const step=linear<.5?2*linear*linear:1-Math.pow(-2*linear+2,2)/2;
    setTear(from+(1-from)*step);
    if(now-sparkAt>28){
      sparkAt=now;
      const [x,y]=tearPoint();
      emit(x,y,2,{colors:TIER_COLORS[glowTier()],angle:-Math.PI/2.4,spread:1.9,speed:[50,240],life:[.3,.7],size:[.7,1.9],gravity:380,drag:2.2});
    }
    if(linear<1){
      tearFrame=requestAnimationFrame(animate);
      return;
    }
    tearFrame=0;
    opening=false;
    finishPack();
    }catch(e){console.warn('Pack animation interrupted',e);recoverPackInput();}
  }
  tearFrame=requestAnimationFrame(animate);
}
pouch.addEventListener('click',autoTear);
pouch.addEventListener('pointerdown',beginGrip);
pouch.addEventListener('pointermove',moveGrip);
pouch.addEventListener('pointerup',endGrip);
pouch.addEventListener('pointercancel',endGrip);
pouch.addEventListener('lostpointercapture',endGrip);
function prepareNext(){
  if(opening||batchOpening)return;
  const fromBatch=batchPendingSummary||(activeScreen==='result'&&resultSource==='batch');
  batchPendingSummary=false;
  batchPackKey=null;
  if(fromBatch){clearBatchPlayback();flushSaveNow();}
  endCeremony();
  revealQueue=[];
  renderCardStack(0);
  show('home');
  if(fromBatch){
    // Batch experience is earned per card and displayed together on returning home.
    const before=levelShown.lv;
    shownFromSave();renderLevel();
    if(levelShown.lv>before){levelFrom??=before;levelUpFx();}
    nextBanner();
  }
  syncCurrentPack();checkTrophies();if(trophyReady){dockToQueue();updateMarketDot();}if(typeof updateSaveTip==='function')updateSaveTip();setTimeout(playCharge,350);
  cancelTearFrame();
  setTear(0);
  if(!mobileRender)pouch.focus({preventScroll:true});
}
function recoverPackInput(){
  stopBaseBatch();
  cancelTearFrame();opening=false;clickBlocked=false;
  if(grip){try{clearGrip();}catch{grip=null;}}
  stage.classList.remove('opening');pack3d.flyStart=0;pouch.removeAttribute('aria-busy');
  try{setTear(0);}catch(e){console.warn('Pack visual recovery interrupted',e);}
}
function collectPendingPack(batch=false){
  let person=pending;
  revealQueue=[];
  const packKey=save.pending?.pack??save.currentPack,total=packCards(packKey);
  const pityProgress=packPityProgress(),rest=save.pending?.rest;
  const collect=(who,queue)=>{
    collectCard(who,queue);
    advancePackPity(pityProgress,who.tier);
  };
  if(save.pending?.name&&packKey.split(':')[0]==='past'){(save.pastLives??={})[personKey(person)]=save.pending.name;pastName='';}
  if(save.pending?.name&&packKey.split(':')[0]==='namesake'){(save.nameOverrides??={})[personKey(person)]=save.pending.name;person={...person,name:save.pending.name};pastName='';}
  save.draws++;trophyDay();
  collect(person,save.pending?.queue??save.drama.queue);
  if(rest)for(const card of rest){const who=applyWish(loadPerson(card.key),card.wishId);collect(who,card.queue);revealQueue.push(who);}
  else for(let n=1;n<total;n++){const next=drawFromPack(packKey,save.drama,pityProgress.lv);const who=availableWish(next.person,new Set(save.wishHistory));collect(who,next.queue);revealQueue.push(who);}
  revealTotal=total;
  if(save.packs[packKey]){save.packs[packKey]--;if(!save.packs[packKey]){delete save.packs[packKey];save.currentPack=ownedPacks()[0]??'base:1';}}
  save.pending=null;
  const people=[person,...revealQueue],tiers=people.map(p=>p.tier);
  trophyOnPack(packKey,people);pityAfterPack(people);
  if(batch)tiers.forEach(gainExp);else addCharge(tiers);
  storeSave(batch);counters();
  return person;
}
function finishPack(){
  if(opening||progress<1||!pending||!hasPack())return;
  opening=true;
  pouch.setAttribute('aria-busy','true');
  const person=collectPendingPack(batchOpening);
  const rect=pouch.getBoundingClientRect();
  stage.classList.add('opening');
  pack3d.flyStart=performance.now();wakePack();
  const best=Math.max(person.tier,...revealQueue.map(who=>who.tier));
  window.setTimeout(()=>{
    stage.classList.remove('opening');
    pack3d.flyStart=0;
    pending=null;
    opening=false;
    pouch.removeAttribute('aria-busy');
    try{setTear(0);}catch(e){console.warn('Pack reset interrupted',e);}
    try{
      if(batchOpening)showBatchCard(person);else renderPerson(person,'home',true);
    }catch(e){console.warn('Card presentation interrupted',e);recoverPackInput();}
  },motion.matches?45:470);
  try{burstFx(rect,best);sfx('burst',best);}catch(e){console.warn('Pack burst interrupted',e);}
}
function clearBatchPlayback(){
  const cue=batchCue;
  batchCue=null;
  if(!cue)return;
  for(const source of cue.sources){try{source.stop();}catch{}}
}
function stopBaseBatch(){
  clearBatchPlayback();
  batchOpening=false;
  batchPackKey=null;
  flushSaveNow();
  baseBatchButton.disabled=false;
  card.inert=false;
  byId('favoriteButton').disabled=false;
  if(activeScreen==='result'&&resultSource==='batch'){
    updateAgain('batch');
    ctaRow.hidden=false;
    ctaRow.classList.remove('waiting');
  }
}
function presentBatchCard(person){
  clearBatchPlayback();
  batchCue={sources:[],end:0,finished:null};
  renderPerson(person,'batch',true,batchCue);
}
function showBatchCard(person){
  batchOpening=false;
  baseBatchButton.disabled=false;
  checkTrophies();
  batchShownCards++;
  const remainingPacks=batchPackKey?(save.packs[batchPackKey]??0):0;
  if(!revealQueue.length&&remainingPacks<=0){
    batchPackKey=null;
    flushSaveNow();
  }
  presentBatchCard(person);
}
function advanceBatchCard(){
  if(activeScreen!=='result'||resultSource!=='batch')return;
  if(revealQueue.length>0){
    showBatchCard(revealQueue.shift());
    return;
  }
  if(!batchPackKey||(save.packs[batchPackKey]??0)<=0){stopBaseBatch();return;}
  if(save.currentPack!==batchPackKey)save.currentPack=batchPackKey;
  try{
    createPending();
    if(!pending||save.pending?.pack!==batchPackKey){stopBaseBatch();return;}
    const person=collectPendingPack(true);
    pending=null;
    showBatchCard(person);
  }catch(e){
    console.warn('Batch draw interrupted',e);
    pending=savedPending();
    recoverPackInput();
  }
}
baseBatchButton.addEventListener('click',()=>{
  if(batchOpening||opening||swapping||grip||chestBusy||dialog.open||
      !levelDialog.hidden||activeScreen!=='home'||!canBatchOpen())return;
  batchPackKey=save.currentPack;
  batchTotalPacks=shownCount(batchPackKey);
  batchTotalCards=batchTotalPacks*packCards(batchPackKey);
  batchShownCards=0;
  batchPendingSummary=true;
  batchOpening=true;baseBatchButton.disabled=true;
  try{dismissGuide();cancelTearFrame();createPending();animateTear();}
  catch(e){console.warn('Batch opening interrupted',e);recoverPackInput();}
});
function updateBinderCount(){
  byId('binderCount').textContent=`已收录 ${number(save.keys.length)} 张卡 · ${number(save.favorites.length)} 张已收藏`;
}
function renderBinder(){
  const list=byId('binderList');
  const favored=new Set(save.favorites);
  let keys=binderFilter?save.keys.filter(key=>favored.has(key)):save.keys;
  if(binderTier!==null)keys=keys.filter(key=>keyTier(key)===binderTier);
  const sortIndex=Number(binderSortSelect.value)-1;
  const ordered=keys.slice().reverse();
  if(sortIndex>=0){
    ordered.sort((a,b)=>collectionStats(b).values[sortIndex]-collectionStats(a).values[sortIndex]);
  }
  tierFilter.classList.toggle('active',binderTier!==null);
  tierFilter.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.tier)===binderTier)));
  byId('allTab').setAttribute('aria-pressed',String(!binderFilter));
  byId('favoritesTab').setAttribute('aria-pressed',String(binderFilter));
  updateBinderCount();
  const pages=Math.max(1,Math.ceil(keys.length/BINDER_PAGE));binderPage=Math.min(binderPage,pages-1);
  const pager=byId('binderPager');pager.hidden=pages<=1;
  pager.innerHTML=`<button type="button" data-page="-1" aria-label="上一页" ${binderPage?'':'disabled'}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span><b>${binderPage+1}</b> / ${pages}</span><button type="button" data-page="1" aria-label="下一页" ${binderPage<pages-1?'':'disabled'}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  if(keys.length===0){
    list.innerHTML=`<p class="empty">${binderFilter?'暂无收藏':'暂无卡片'}</p>`;
    return;
  }
  const start=binderPage*BINDER_PAGE,people=ordered.slice(start,start+BINDER_PAGE).map(loadCollectedPerson);
  list.innerHTML=people.map((p,i)=>{
    const key=personKey(p),active=favored.has(key);
    const label=active?'取消收藏':'收藏档案';
    return `<article class="binder-card rarity-frame ${RARITIES[p.tier].key}" style="--i:${Math.min(i,12)}">
      <button type="button" class="binder-open" data-person="${key}">
        <span class="thumb"><canvas width="84" height="44" aria-hidden="true"></canvas></span>
        <span class="binder-meta"><strong>${safe(nameOf(p))}</strong><small>${birthplaceMarkup(p)} · <span>${Math.floor(p.age/12)||p.age}${p.age>=12?'岁':'个月'}</span></small></span>
      </button>
      <div class="portrait-meta binder-portrait-meta">${serial(p)}${cardGrade(p,key)}</div>
      <button type="button" class="binder-favorite favorite" data-favorite="${key}" aria-pressed="${active}" aria-label="${label}" title="${label}">${icon('heart')}</button>
    </article>`;
  }).join('');
  list.querySelectorAll('canvas').forEach((canvas,i)=>portrait(canvas,people[i],{binder:true}));
}
function showBinder(){
  renderBinder();show('binder');
}
let dialogBack=null;
function openDialog(title,html,back=null){
  dialogBack=back;
  const heading=byId('dialogTitle');
  heading.textContent=title;
  byId('dialogBody').innerHTML=html;
  if(!dialog.open){
    returnFocus=document.activeElement;
    dialog.showModal();
    heading.focus({preventScroll:true});
    sfx('sheet');
  }
  dialog.scrollTop=0;
}
function rankPanel(tier,value,place){
  const rarity=RARITIES[tier];
  const head=tier?`<div class="rank-head">${badge(tier)}<span>全人类排名${rarity.rank}</span></div>`:'';
  return `<div class="rank-panel ${rarity.key}">${head}<strong>${value}</strong><small>${place}</small></div>`;
}
function placementDetails(title,tier,value,placement){
  openDialog(title,rankPanel(tier,value,`第 ${number(1+Math.round(placement.above))} 名 / ${number(placement.total)} 人`));
}
function cardScoreDetails(person){
  if(!person)return;
  placementDetails('卡片排名',person.tier,`${person.score} 分`,scorePlacement(person.score));
}
function lifeDetails(person){
  if(!person)return;
  if(person.life===null){
    openDialog('寿命排名','<p>暂无排名</p>');
    return;
  }
  const approximate='';
  placementDetails('寿命排名',lifespanTier(person.life),approximate+formatAge(person.life).replace(/<\/?strong>/g,''),lifespanPlacement(person.life));
}
function rules(){
  openDialog('开包说明','<p>每包一张。点击卡包，或向右拖动封口即可撕开。撕到一半松手会回弹。</p><p>相同编号代表同一人，年龄可不同。</p>');
}
function attributeDetails(index){
  const item=viewed?.attributes[index];
  if(!item)return;
  const rarity=RARITIES[item.tier];
  const percentile=exceededPercent(item.rank);
  openDialog(item.name,rankPanel(item.tier,`${item.score} 分`,`第 ${number(item.rank)} 名 / ${number(TOTAL)} 人`)+`<p>超越了 ${percentile}% 的人类。</p>`);
}
function abilityDetails(i,back=null){
  const tag=viewed?.tags.find(item=>item.i===i);
  if(!tag)return;
  const ability=ABILITIES[i],rarity=RARITIES[tag.tier];
  openDialog(ability.name,rankPanel(tag.tier,`第 ${number(tag.rank)} 名`,`${number(TOTAL)} 人`)+`${tag.early?`<p><b>生得太早</b>　${ability.name}要到 ${ability.since} 年前后才出现。</p>`:''}<p>${ability.description}</p>${ability.examples?`<p><b>可体现于</b>　${ability.examples}</p>`:''}`,back);
}
const cardStack=byId('cardStack');
let cardBackArtStarted=false;
function prepareCardBackArt(){
  if(cardBackArtStarted)return;
  cardBackArtStarted=true;
  const [bw,bh]=Perf.cardBackSize;
  const texture=document.createElement('canvas');
  texture.width=bw;
  texture.height=bh;
  drawCardBack(texture);
  texture.toBlob(blob=>{
    if(!blob){cardBackArtStarted=false;return;}
    cardStage.style.setProperty('--card-back-art',`url(${URL.createObjectURL(blob)})`);
  });
}
function renderCardStack(total,faceDown=false){
  const hasStack=total>1,behind=hasStack?revealQueue.length:0;
  cardStage.classList.toggle('with-stack',hasStack);
  cardStage.classList.toggle('stack-pending',hasStack&&faceDown);
  if(!hasStack){
    cardStage.style.removeProperty('--stack-overhang');
    cardStack.replaceChildren();
    return;
  }
  prepareCardBackArt();
  const stepX=Math.min(8,28/(total-1)),stepY=Math.min(12,40/(total-1));
  cardStage.style.setProperty('--stack-step-x',`${stepX}px`);
  cardStage.style.setProperty('--stack-step-y',`${stepY}px`);
  cardStage.style.setProperty('--stack-overhang',`${behind*stepY}px`);
  const sheets=Array.from({length:behind},(_,i)=>{
    const sheet=document.createElement('div');
    sheet.className='stack-sheet';
    sheet.style.setProperty('--stack-depth',behind-i);
    return sheet;
  });
  cardStack.replaceChildren(...sheets);
}

function canAdvanceResult(allowEarlySkip=false){
  if(activeScreen!=='result'||resultSource==='binder'||opening||batchOpening||dialog.open||
      cardStage.classList.contains('advancing'))return false;
  if(!ctaRow.classList.contains('waiting'))return true;
  // Allow rapid tap-skip on N/R/SR cards (>= 90ms after appearing), while protecting SSR/UR ceremonies.
  return allowEarlySkip&&!!viewed&&viewed.tier<3&&(performance.now()-cardShownAt)>=90;
}
function resetCardSwipe(settle=false){
  card.classList.toggle('swipe-reset',settle);
  card.classList.remove('swiping');
  for(const property of ['--swipe-x','--swipe-y','--swipe-angle'])card.style.removeProperty(property);
}
async function advanceResult(direction=-1,instant=false){
  const nextAvailable=hasNextCard();
  if(!canAdvanceResult(nextAvailable))return;
  if(instant&&!nextAvailable)return;
  if(instant&&(performance.now()-cardShownAt)<90)return;
  if(resultSource==='batch'&&nextAvailable){
    advanceBatchCard();
    return;
  }
  if(!revealQueue.length&&resultSource!=='home'){sfx('tick');prepareNext();return;}
  if(revealQueue.length&&(instant||ctaRow.classList.contains('waiting'))){
    clearBatchPlayback();
    endCeremony();
    resetCardSwipe();
    renderPerson(revealQueue.shift(),'home',true);
    return;
  }
  cardStage.classList.add('advancing');
  sfx(revealQueue.length?'flip':'tick');
  try{
    if(!motion.matches&&typeof card.animate==='function'){
      const start=getComputedStyle(card).transform;
      const exit=direction*(innerWidth+card.offsetWidth)/2;
      const slide=card.animate([
        {transform:start,opacity:1},
        {transform:`translate3d(${exit}px,16px,0) rotate(${direction*13}deg)`,opacity:0},
      ],{duration:180,easing:'cubic-bezier(.18,.65,.37,1)',fill:'forwards'});
      try{await slide.finished;}catch{}finally{slide.cancel();}
    }
  }finally{
    resetCardSwipe();
    cardStage.classList.remove('advancing');
    if(activeScreen==='result'){
      if(revealQueue.length)renderPerson(revealQueue.shift(),'home',true);
      else prepareNext();
    }
  }
}
byId('againButton').addEventListener('click',()=>{
  advanceResult(-1,hasNextCard());
});
{
  const view=views.result;
  let gesture=null,tapStart=null,blockClickUntil=0;
  document.addEventListener('pointerdown',e=>{
    tapStart=null;
    if(!e.isPrimary||e.button!==0||activeScreen!=='result'||dialog.open||!hasNextCard())return;
    tapStart={id:e.pointerId,x:e.clientX,y:e.clientY};
  },{passive:true});
  view.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!canAdvanceResult(hasNextCard()))return;
    blockClickUntil=0;
    resetCardSwipe();
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};
  },{passive:true});
  window.addEventListener('pointermove',e=>{
    if(gesture?.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.horizontal){
      if(Math.max(Math.abs(dx),Math.abs(dy))<9)return;
      if(Math.abs(dx)<=Math.abs(dy)*1.25){gesture=null;return;}
      gesture.horizontal=true;
    }
    if(motion.matches)return;
    card.classList.add('swiping');
    card.style.setProperty('--swipe-x',`${dx}px`);
    card.style.setProperty('--swipe-y',`${dy*.25}px`);
    card.style.setProperty('--swipe-angle',`${clamp(dx*.075,-12,12)}deg`);
  },{passive:true});
  const endSwipe=e=>{
    if(gesture?.id!==e.pointerId)return;
    const {x,y,horizontal}=gesture,dx=e.clientX-x,dy=e.clientY-y;
    gesture=null;
    const horizontalRelease=e.type==='pointerup'&&Math.abs(dx)>Math.abs(dy)*1.5;
    if(horizontal||horizontalRelease&&Math.abs(dx)>50)blockClickUntil=performance.now()+400;
    if(horizontalRelease&&Math.abs(dx)>50&&canAdvanceResult(hasNextCard()))advanceResult(Math.sign(dx));
    else resetCardSwipe(horizontal);
  };
  window.addEventListener('pointerup',endSwipe,{passive:true});
  window.addEventListener('pointercancel',endSwipe,{passive:true});
  view.addEventListener('click',e=>{
    if(e.detail&&performance.now()<blockClickUntil){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  // Tap anywhere on screen (excluding buttons & interactive card details) to jump immediately to the next card.
  document.addEventListener('click',e=>{
    if(activeScreen!=='result'||dialog.open||!hasNextCard())return;
    if(performance.now()-dialogClosedAt<90)return;
    if(e.detail&&performance.now()<blockClickUntil)return;
    if(tapStart&&Math.hypot(e.clientX-tapStart.x,e.clientY-tapStart.y)>12){tapStart=null;return;}
    tapStart=null;
    const t=e.target;
    if(!t||!(t instanceof Element))return;
    if(t.closest('dialog,.result-bar,.cta-row,.share-row,#sharedDock,button,a,input,select,textarea'))return;
    if(card.contains(t)){
      const resolved=cardTarget(e);
      if(resolved?.closest?.('button,a,[data-more-tags],[data-life-rank],[data-ability],[data-attribute]'))return;
    }
    advanceResult(-1,true);
  });
}
byId('resultBack').addEventListener('click',()=>{sfx('nav');resultSource==='binder'?showBinder():prepareNext();});
byId('homeButton').addEventListener('click',()=>{if(opening||chestBusy||activeScreen==='home')return;sfx('nav');prepareNext();});
byId('binderButton').addEventListener('click',()=>{
  if(opening||chestBusy||activeScreen==='binder')return;
  sfx('nav');showBinder();
});
byId('allTab').addEventListener('click',()=>{sfx('tick');binderFilter=false;binderPage=0;renderBinder();});
byId('favoritesTab').addEventListener('click',()=>{sfx('tick');binderFilter=true;binderPage=0;renderBinder();});
tierFilter.addEventListener('click',event=>{
  const button=event.target.closest('[data-tier]');
  if(!button)return;
  const tier=Number(button.dataset.tier);
  sfx('tick');binderTier=binderTier===tier?null:tier;binderPage=0;renderBinder();
});
binderSortSelect.addEventListener('change',()=>{
  sfx('tick');binderPage=0;
  binderSortSelect.toggleAttribute('data-sorted',binderSortSelect.value!=='0');
  renderBinder();mainViewport.scrollTop=0;tabScroll.binder=0;
});
byId('binderPager').addEventListener('click',event=>{const b=event.target.closest('[data-page]');if(!b||b.disabled)return;sfx('tick');binderPage+=Number(b.dataset.page);renderBinder();mainViewport.scrollTop=0;tabScroll.binder=0;});
byId('binderList').addEventListener('click',event=>{
  const favorite=event.target.closest('[data-favorite]');
  if(favorite){
    const active=toggleFavorite(favorite.dataset.favorite,favorite);
    if(binderFilter&&!active){
      renderBinder();
      byId('favoritesTab').focus({preventScroll:true});
    }else{
      updateFavoriteButton(favorite,active);
      updateBinderCount();
    }
    return;
  }
  const entry=event.target.closest('[data-person]');
  if(entry){sfx('flip');renderPerson(loadCollectedPerson(entry.dataset.person),'binder');}
});
byId('favoriteButton').addEventListener('click',event=>{
  if(!viewed||batchOpening)return;
  toggleFavorite(personKey(viewed),event.currentTarget);
  favoriteState();
});
byId('soundButton').addEventListener('click',()=>{
  save.sound=!save.sound;storeSave();updateSound();counters();
  if(save.sound)sfx('tick');
  else if(AC)AC.suspend().catch(()=>{});
});
function cardTarget(event){
  if(event.target.closest('button'))return event.target;
  const x=event.clientX,y=event.clientY;
  let best=null,area=Infinity;
  for(const button of card.querySelectorAll('button')){
    const r=button.getBoundingClientRect();
    if(x>=r.left-3&&x<=r.right+3&&y>=r.top-3&&y<=r.bottom+3&&r.width*r.height<area){best=button;area=r.width*r.height;}
  }
  return best??event.target;
}
card.addEventListener('click',event=>{
  if(batchOpening)return;
  const target=cardTarget(event);
  if(target.closest('[data-more-tags]')){allTags();return;}
  if(target.closest('[data-life-rank]')){lifeDetails(viewed);return;}
  const tag=target.closest('[data-ability]');
  if(tag)abilityDetails(Number(tag.dataset.ability));
  const attribute=target.closest('[data-attribute]');
  if(attribute)attributeDetails(Number(attribute.dataset.attribute));
});
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const bounds=dialog.getBoundingClientRect();
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom){if(dialogBack){const back=dialogBack;dialogBack=null;back();}else dialog.close();}
});
dialog.addEventListener('click',event=>{const tag=event.target.closest('#dialogBody [data-ability]');if(tag){const fromList=!!event.target.closest('.all-tags');abilityDetails(Number(tag.dataset.ability),fromList?allTags:null);}});
// A detail opened from the full talent list steps back to the list instead of closing.
dialog.addEventListener('cancel',event=>{if(dialogBack){event.preventDefault();const back=dialogBack;dialogBack=null;back();}});
dialog.addEventListener('close',()=>{dialogClosedAt=performance.now();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});});

if(!initPack3d())showPackFallback();
document.fonts?.load('750 16px Archive','1000亿分之一').then(()=>{paintPackTextures();wakePack();}).catch(()=>{});
sizeFx();fx.hidden=true;
addEventListener('resize',()=>{sizeFx();wakePack();});
stage.addEventListener('pointerdown',wakePack,{capture:true});
if(!isTouchDevice)stage.addEventListener('pointerenter',wakePack);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPackLoop();else wakePack();});
packWrap.classList.toggle('has-interacted',save.guideSeen);
setTear(progress);updateSound();counters();

/* ---------- next / next card button ---------- */
function updateAgain(source){
  const btn=byId('againButton'),label=byId('againLabel'),dots=byId('againDots'),prog=byId('resultProgress'),hint=byId('tapHint');
  const nextBatch=source==='batch'&&hasMoreCards(source);
  const multiCard=source==='home'&&revealTotal>1;
  byId('resultBack').style.visibility=source==='home'?'hidden':''; // batch allows exiting anytime via top-left Back
  if(hint)hint.hidden=!(nextBatch||(multiCard&&revealQueue.length>0));
  if(source==='batch'){
    btn.classList.remove('pack-progress');
    prog.hidden=batchTotalCards<=1;
    prog.textContent=`${batchShownCards} / ${batchTotalCards}`;
    label.textContent=nextBatch?'下一张':'返回开包';
    dots.innerHTML='';
    return;
  }
  btn.classList.toggle('pack-progress',multiCard);
  prog.hidden=!multiCard;
  if(multiCard){
    const shown=revealTotal-revealQueue.length;
    prog.textContent=`${shown} / ${revealTotal}`;
    label.textContent=revealQueue.length?'下一张':'下一包';
    dots.innerHTML=Array.from({length:revealTotal},(_,i)=>`<i class="${i<shown?'on':''}"></i>`).join('');
    return;
  }
  label.textContent='下一包';dots.innerHTML='';
}

/* ---------- entries ---------- */
const ENTRY_ICONS={
  home:`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7M5.5 9v11h13V9M9.5 20v-6h5v6"/></svg>`,
  binder:`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6.5" width="11" height="14" rx="1.8" transform="rotate(-8 9 13.5)"/><rect x="9.5" y="4" width="11" height="14" rx="1.8" transform="rotate(8 15 11)" fill="#1c1630"/><path d="M15.2 8.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" stroke-width="1.1"/></svg>`,
  market:`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5l1.6-5h12.8l1.6 5"/><path d="M4 9.5a2.67 2.67 0 0 0 5.33 0 2.67 2.67 0 0 0 5.34 0 2.67 2.67 0 0 0 5.33 0"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M10 20v-4.5h4V20"/></svg>`,
  trophy:`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 4h9v5a4.500 4.500 0 0 1-9 0z"/><path d="M7.500 5.500H4.500c0 3 1.200 4.600 3.400 5M16.500 5.500h3c0 3-1.200 4.600-3.400 5"/><path d="M12 13.500V17"/><path d="M8.500 20h7M9.500 17h5v3h-5z"/></svg>`,
  gift:`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><rect x="4" y="10" width="16" height="11" rx="2" fill="#dd737d" stroke="#a34658" stroke-width=".8"/><rect x="2.5" y="7.5" width="19" height="4.5" rx="1.3" fill="#ee9b91" stroke="#a34658" stroke-width=".8"/><path d="M10 7.5h4V21h-4z" fill="#f6d57f"/><path d="M12 7.5C8 7.5 5.3 5.9 6.8 3.9 8.3 1.9 11 5 12 7.5Zm0 0c4 0 6.7-1.6 5.2-3.6C15.7 1.9 13 5 12 7.5Z" stroke="#c79538" stroke-width="1.6" stroke-linejoin="round"/><path d="M5.3 9h13.4" stroke="#fff" stroke-opacity=".35" stroke-linecap="round"/></svg>`,
};
for(const el of document.querySelectorAll('[data-entry]'))el.innerHTML=ENTRY_ICONS[el.dataset.entry];


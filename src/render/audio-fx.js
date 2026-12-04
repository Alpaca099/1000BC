/* ===================== presentation layer: sound & particles ===================== */
const shapes={
  star:'<path fill="currentColor" stroke="none" d="M12 1c.7 5.6 4.4 9.3 11 11-6.6 1.7-10.3 5.4-11 11-.7-5.6-4.4-9.3-11-11C7.6 10.3 11.300 6.600 12 1Z"/>',
  arrow:'<path d="M4 12h15m-5.500-5.500L19 12l-5.500 5.500"/>',
  back:'<path d="M20 12H5m5.500 5.500L5 12l5.500-5.500"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.300 9.200a2.800 2.800 0 0 1 5.500.700c0 1.900-2.800 2.200-2.800 4.100m0 2.900h.010"/>',
  book:'<rect x="4.500" y="3.500" width="15" height="17" rx="2"/><path d="M8.500 3.500v17m3-12.500h4.500m-4.500 3.500h3.500"/>',
  heart:'<path d="M20.500 8.700c0 4.300-8.500 9.800-8.500 9.800s-8.500-5.500-8.500-9.800A4.300 4.300 0 0 1 12 7.100a4.300 4.300 0 0 1 8.500 1.600Z"/>',
  sound:'<path d="M4 9.500v5h3.500l4.500 3.800V5.700L7.500 9.500H4Zm11.500 0a4 4 0 0 1 0 5m2.700-7.300a7.500 7.500 0 0 1 0 9.600"/>',
  mute:'<path d="M4 9.500v5h3.500l4.500 3.800V5.700L7.500 9.500H4Zm12 .500 4 4m0-4-4 4"/>',
  shield:'<path d="M12 3 4 6v6c0 4.5 4 7.5 8 9 4-1.5 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 10.300v5.200m0-8.100h.010"/>',
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));

/* ---------- sound ---------- */
let AC=null,master,verbIn,noiseBuf,tearNodes=null;
const iosAudio=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let audioRebuildAfterReturn=false;
function resetAudioContext(){
  const previous=AC;
  if(tearNodes){try{tearNodes.src.stop();}catch{}tearNodes=null;}
  AC=null;master=null;verbIn=null;noiseBuf=null;
  voiceEnds.length=0;
  if(previous&&previous.state!=='closed'){try{previous.close().catch(()=>{});}catch{}}
}
function resumeAudioContext(){
  if(!save.sound||!AC||document.hidden||AC.state==='closed'||AC.state==='running')return;
  try{AC.resume().catch(()=>{});}catch{}
}
function audio(){
  if(!save.sound||document.hidden)return null;
  if(AC?.state==='closed')resetAudioContext();
  try{
    if(!AC){
      const A=window.AudioContext||window.webkitAudioContext;
      if(!A)return null;
      AC=new A();
      const comp=AC.createDynamicsCompressor();
      comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=3.5;comp.attack.value=.004;comp.release.value=.2;
      master=AC.createGain();master.gain.value=.85;master.connect(comp);comp.connect(AC.destination);
      const len=Math.floor(AC.sampleRate*2.6),ir=AC.createBuffer(2,len,AC.sampleRate);
      for(let c=0;c<2;c++){
        const d=ir.getChannelData(c);
        for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)*(i<400?i/400:1);
      }
      verbIn=AC.createConvolver();verbIn.buffer=ir;
      const wet=AC.createGain();wet.gain.value=.42;verbIn.connect(wet);wet.connect(master);
      const n=AC.sampleRate*2;noiseBuf=AC.createBuffer(1,n,AC.sampleRate);
      const nd=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)nd[i]=Math.random()*2-1;
    }
    resumeAudioContext();
    return AC;
  }catch{return null;}
}
function route(node,wet){
  node.connect(master);
  if(wet>0){const send=AC.createGain();send.gain.value=wet;node.connect(send);send.connect(verbIn);}
}
function shape(gain,t,attack,decay,volume){
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,t+attack+decay);
}
// Phones choke when hundreds of voices sound at once (UR ceremonies used to start ~670), so bells keep to a budget:
// partials above hearing or too quiet to notice are skipped, and when many voices are already ringing only the fundamental plays.
const voiceEnds=[];
function voicesAt(t){while(voiceEnds.length&&voiceEnds[0]<t)voiceEnds.shift();return voiceEnds.length;}
function addVoice(end){let i=voiceEnds.length;while(i&&voiceEnds[i-1]>end)i--;voiceEnds.splice(i,0,end);}
function bell(freq,t,decay,volume,wet=.55){
  const busy=voicesAt(t);
  if(busy>=110&&volume<.06)return;
  for(const [ratio,level] of busy>=60?[[1,1]]:[[1,1],[2.76,.26],[5.4,.1]]){
    if(freq*ratio>15000||volume*level<.003)continue;
    addVoice(t+decay+.1);
    const osc=AC.createOscillator(),gain=AC.createGain();
    osc.type='sine';osc.frequency.value=freq*ratio;
    shape(gain,t,.004,decay/Math.sqrt(ratio),volume*level);
    osc.connect(gain);route(gain,wet);osc.start(t);osc.stop(t+decay+.1);trackSoundEnd(osc,t+decay+.1);
  }
}
function pad(freqs,t,duration,volume){
  const filter=AC.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1500;
  const gain=AC.createGain();
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+duration*.3);gain.gain.linearRampToValueAtTime(0,t+duration);
  filter.connect(gain);route(gain,.7);
  for(const f of freqs)for(const cents of [-7,7]){
    const osc=AC.createOscillator();osc.type='triangle';osc.frequency.value=f;osc.detune.value=cents;
    osc.connect(filter);osc.start(t);osc.stop(t+duration+.05);trackSoundEnd(osc,t+duration+.05);
  }
}
function hiss(t,duration,volume,{type='bandpass',f0=2000,f1=f0,q=1,attack=.008,wet=.12}={}){
  const src=AC.createBufferSource(),filter=AC.createBiquadFilter(),gain=AC.createGain();
  src.buffer=noiseBuf;filter.type=type;filter.Q.value=q;
  filter.frequency.setValueAtTime(f0,t);filter.frequency.exponentialRampToValueAtTime(f1,t+duration);
  shape(gain,t,attack,Math.max(.01,duration-attack),volume);
  src.connect(filter);filter.connect(gain);route(gain,wet);
  const offset=Math.random()*1.2;
  src.start(t,offset,duration+.1);trackSoundEnd(src,t+Math.min(duration+.1,noiseBuf.duration-offset));
}
function thump(t,f0,f1,duration,volume){
  const osc=AC.createOscillator(),gain=AC.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(f0,t);osc.frequency.exponentialRampToValueAtTime(f1,t+duration);
  shape(gain,t,.006,duration,volume);osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+duration+.1);trackSoundEnd(osc,t+duration+.1);
}
function tone(type,f0,f1,t,duration,volume,wet=.2,attack=.01){
  const osc=AC.createOscillator(),gain=AC.createGain(),filter=AC.createBiquadFilter();
  osc.type=type;osc.frequency.setValueAtTime(f0,t);osc.frequency.exponentialRampToValueAtTime(f1,t+duration);
  filter.type='lowpass';filter.frequency.setValueAtTime(Math.max(f0,f1)*3,t);
  shape(gain,t,attack,Math.max(.02,duration-attack),volume);osc.connect(filter);filter.connect(gain);route(gain,wet);osc.start(t);osc.stop(t+duration+.1);trackSoundEnd(osc,t+duration+.1);
}
const NOTE={D2:73.42,A2:110,D3:146.83,A3:220,D4:293.66,E4:329.63,Fs4:369.99,A4:440,Cs5:554.37,D5:587.33,E5:659.25,Fs5:739.99,A5:880,Cs6:1108.73,D6:1174.66,E6:1318.51,Fs6:1479.98,A6:1760,D7:2349.32};
let trackedSound=null;
function trackSoundEnd(source,end){
  const cue=trackedSound;
  if(!cue)return;
  cue.sources.push(source);
  if(end<=cue.end)return;
  cue.end=end;cue.context=AC;
  cue.finished=new Promise(resolve=>source.addEventListener('ended',resolve,{once:true}));
}
function sfx(kind,tier=0,cue=null){
  const previous=trackedSound;trackedSound=cue;
  try{playSoundEffect(kind,tier);}
  catch(e){console.warn('Sound effect interrupted',e);}
  finally{trackedSound=previous;}
}
function playSoundEffect(kind,tier=0){
  if(!audio())return;
  try{
    const t=AC.currentTime+.015,arp=(notes,step,volume,decay)=>notes.forEach((n,i)=>bell(NOTE[n],t+i*step,decay,volume*(1-i*.04)));
    if(kind==='tick'){bell(1568,t,.07,.05,.2);hiss(t,.03,.03,{type:'highpass',f0:5000});}
    else if(kind==='fav'){bell(NOTE.D6,t,.3,.07);bell(NOTE.A6,t+.09,.45,.07);}
    else if(kind==='claim'){ // a pack lands in your hands: a soft thud, a paper swish, three bright rising bells
      thump(t,170,70,.22,.42);hiss(t,.2,.09,{f0:900,f1:5200,q:.8});
      bell(NOTE.A5,t+.05,.28,.11);bell(NOTE.D6,t+.14,.34,.11);bell(NOTE.Fs6,t+.23,.7,.12);bell(NOTE.A6,t+.25,.9,.06);
    }
    else if(kind==='cell'){const step=[0,2,4,7,9,12,14,16,19,21][tier%10];bell(880*Math.pow(2,step/12),t,.22,.032);bell(1760*Math.pow(2,step/12),t,.12,.01);}
    else if(kind==='levelParty'){ // the level-up window: a little triumphant tune over two chords, with sparkles
      thump(t,140,50,.4,.4);thump(t+.98,150,46,.6,.5);
      pad([NOTE.D4,NOTE.A4,NOTE.Fs5],t,1,.045);pad([NOTE.A3,NOTE.E4,NOTE.Cs5],t+.5,.5,.04);pad([NOTE.D4,NOTE.A4,NOTE.D5,NOTE.Fs5],t+.98,1.8,.055);
      [['A5',0,.22],['A5',.13,.22],['D6',.26,.5],['Fs6',.52,.24],['E6',.65,.24],['Fs6',.78,.3],['A6',.98,1.5],['D7',1.1,1.6]].forEach(([n,at,len],i)=>bell(NOTE[n],t+at,len,i>=6?.1:.085));
      hiss(t+.7,.4,.05,{type:'highpass',f0:2500,f1:9000,attack:.25});
      for(let i=0;i<12;i++)bell(NOTE[['A6','D7','Fs6','E6'][i%4]]*(i%3?1:2),t+1.05+i*.06+Math.random()*.03,.5,.02);
    }
    else if(kind==='levelUp'){ // a bright rising fanfare: a thump, a swell, and bells climbing an octave and a half
      thump(t,150,48,.5,.5);hiss(t,.5,.05,{type:'highpass',f0:1800,f1:9000,attack:.3});
      pad([NOTE.D4,NOTE.A4,NOTE.D5,NOTE.Fs5],t,1.5,.05);
      ['D5','Fs5','A5','D6','Fs6','A6','D7'].forEach((n,i)=>bell(NOTE[n],t+i*.07,i===6?1.3:.45,.085-i*.004));
      bell(NOTE.D6,t+.62,1.4,.07);bell(NOTE.A6,t+.62,1.4,.06);
    }
    else if(kind==='unfav')bell(NOTE.A5,t,.16,.04,.3);
    else if(kind==='sheet'){hiss(t,.14,.05,{type:'lowpass',f0:900,f1:300});bell(NOTE.A5,t,.22,.03);}
    else if(kind==='nav')hiss(t,.13,.04,{f0:700,f1:1700,q:.7});
    else if(kind==='tear'){
      hiss(t,.72,.2,{f0:1100,f1:3600,q:1.1,attack:.05});
      for(let i=0;i<24;i++)hiss(t+Math.pow(i/24,.85)*.7,.035,.1+Math.random()*.12,{f0:2500+Math.random()*4000,q:3});
      thump(t,160,90,.12,.08);
    }else if(kind==='burst'){
      thump(t,120,36,.55,.5);
      hiss(t,.5,.2,{type:'highpass',f0:400,f1:7000,attack:.03,wet:.4});
      hiss(t,.26,.18,{type:'lowpass',f0:3000,f1:200});
      for(let i=0;i<4+tier*3;i++)bell(2200+Math.random()*3200,t+.04+Math.random()*.4,.4,.018);
    }else if(kind==='flip'){
      hiss(t,.22,.08,{f0:500,f1:2200,q:.8,attack:.07});hiss(t+.34,.22,.06,{f0:2400,f1:600,q:.8,attack:.04});
    }else if(kind==='pop'){
      hiss(t,.09,.14,{type:'lowpass',f0:5200,f1:700});thump(t,220,90,.09,.14);
    }else if(kind==='rise'){
      hiss(t,.6,.1,{f0:500,f1:5200,q:1.2,attack:.4,wet:.3});
      ['D5','Fs5','A5','D6'].forEach((n,i)=>bell(NOTE[n],t+i*.11,.5,.045));
    }else if(kind==='charge'){
      tone('sawtooth',82,660,t,.72,.11,.3,.5);tone('sine',164,1320,t,.72,.07,.4,.55);
      hiss(t,.72,.14,{type:'highpass',f0:900,f1:8000,attack:.6,wet:.4});
      for(let i=0;i<9;i++)bell(700+i*190,t+.08+i*.07,.2,.02+.004*i);
    }else if(kind==='impact'){
      thump(t,150,30,tier>=4?1.4:1,tier>=4?.75:.6);
      hiss(t,.4,.28,{type:'lowpass',f0:7000,f1:160,wet:.5});hiss(t,.7,.1,{type:'highpass',f0:3000,f1:9000,attack:.02,wet:.7});
      for(const n of ['D3','A3','D4'])bell(NOTE[n],t,1.6,.07,.7);
    }else if(kind==='bloop'){
      const f=[392,466,523,587,698][Math.floor(Math.random()*5)]*(1+tier*.05);
      tone('sine',f,f*1.9,t,.16,.055,.4,.01);
    }else if(kind==='swell'){
      hiss(t,1.4,.07+tier*.01,{type:'bandpass',f0:280,f1:1900,q:.6,attack:1,wet:.7});
      pad([NOTE.D3,NOTE.A3,NOTE.D4,NOTE.Fs4],t,1.8,.028);
    }else if(kind==='urIntro'){
      hiss(t,.42,.22,{type:'highpass',f0:1500,f1:9000,attack:.38,wet:.5});
      tone('sine',110,440,t,.4,.06,.4,.3);
      thump(t+.36,120,40,1.4,.32);
      hiss(t+.36,1.2,.1,{type:'bandpass',f0:400,f1:2200,q:.6,attack:.5,wet:.7});
      pad([NOTE.D2,NOTE.A2,NOTE.D3,NOTE.A3,NOTE.D4,NOTE.Fs4,NOTE.A4],t+.36,2.4,.05);
      for(const n of ['D5','Fs5','A5','D6','Fs6'])bell(NOTE[n],t+.36,2.4,.05,.9);
      const run=['D5','E5','Fs5','A5','Cs6','D6','E6','Fs6','A6','D7'];
      run.forEach((n,i)=>bell(NOTE[n],t+.62+i*.052,.5,.04));
      run.slice().reverse().forEach((n,i)=>bell(NOTE[n],t+1.24+i*.052,.5,.035));
      hiss(t+1.5,.6,.16,{type:'highpass',f0:1200,f1:9500,attack:.52,wet:.5});
    }else if(kind==='roll'){ // timpani roll that swells into a hit
      for(let i=0;i<22;i++){const k=i/21;thump(t+Math.pow(k,.8)*1.5,95+k*30,48,.16,.07+k*.2);}
      hiss(t,1.6,.08,{type:'bandpass',f0:300,f1:1600,q:.7,attack:1.4,wet:.4});
      tone('sine',55,110,t,1.6,.05,.3,1.2);
    }else if(kind==='urBuild'){ // waves rolling in, each one higher and closer than the last
      const waves=[0,.75,1.35,1.8],runs=[['D4','Fs4','A4','D5'],['Fs4','A4','D5','Fs5','A5'],['A4','D5','Fs5','A5','D6','Fs6'],['D5','Fs5','A5','D6','Fs6','A6','D7']];
      waves.forEach((w,k)=>{
        hiss(t+w,.9,.1+k*.05,{type:'bandpass',f0:300,f1:2600+k*1200,q:.6,attack:.5,wet:.7});
        thump(t+w+.45,90+k*10,40,.9,.35+k*.18);
        pad([NOTE.D2*(k>1?1:2),NOTE.A2,NOTE.D3,NOTE.Fs4].slice(0,2+k),t+w,1.4,.03+k*.012);
        runs[k].forEach((n,i)=>bell(NOTE[n],t+w+.05+i*(.07-k*.01),.9,.05+k*.008,.8));
      });
      hiss(t,2,.12,{type:'highpass',f0:800,f1:9000,attack:1.8,wet:.6});
      tone('sine',73.4,146.8,t,2,.07,.4,1.7);
    }else if(kind==='urDrop'){ // the crest: the whole chord at once, a waterfall of bells, then waves of runs under the reveal
      thump(t,90,30,1.8,1.5);thump(t+.02,60,28,1.6,.9);
      hiss(t,2.4,.26,{type:'lowpass',f0:9000,f1:300,wet:.7});hiss(t,1.8,.1,{type:'highpass',f0:5000,f1:9500,attack:.02,wet:.8});
      pad([NOTE.D2,NOTE.A2,NOTE.D3,NOTE.A3,NOTE.D4,NOTE.Fs4,NOTE.A4,NOTE.Cs5,NOTE.E5],t,6,.07);
      for(const n of ['D5','Fs5','A5','D6','Fs6','A6'])bell(NOTE[n],t,3.2,.06,.9);
      const fall=['D7','A6','Fs6','E6','D6','Cs6','A5','Fs5','E5','D5'];
      fall.forEach((n,i)=>bell(NOTE[n],t+.15+i*.06,1.2,.045,.9));
      const up=['D5','E5','Fs5','A5','Cs6','D6','E6','Fs6','A6','D7'];
      for(let wave=0;wave<4;wave++){const at=t+.9+wave*.95;
        hiss(at,.95,.07+wave*.015,{type:'bandpass',f0:400,f1:3600,q:.6,attack:.45,wet:.7});
        up.forEach((n,i)=>bell(NOTE[n],at+i*.045,.7,.034+wave*.004,.85));
        up.slice().reverse().forEach((n,i)=>bell(NOTE[n],at+.5+i*.04,.6,.026,.85));
        thump(at+.42,100,42,.7,.35);
      }
      pad([NOTE.D3,NOTE.A3,NOTE.D4,NOTE.Fs4,NOTE.A4],t+2,3.6,.04);
    }else if(kind==='urShimmer'){ // the holographic skin breaking up
      for(let i=0;i<40;i++)bell(3000+Math.random()*5000,t+Math.random()*1.3,.25,.012,.9);
      hiss(t,1.3,.08,{type:'highpass',f0:4000,f1:9000,attack:.3,wet:.7});
    }else if(kind==='urLand'){
      thump(t,110,36,1.2,1);hiss(t,1.6,.14,{type:'highpass',f0:6000,f1:9500,attack:.01,wet:.8});
      for(const n of ['D5','Fs5','A5','D6','A6'])bell(NOTE[n],t,2.6,.045,.9);
      pad([NOTE.D3,NOTE.A3,NOTE.D4,NOTE.Fs4,NOTE.A4,NOTE.Cs5],t,3.2,.045);
    }else if(kind==='reveal'){
      if(tier===0){bell(NOTE.A5,t,.32,.05,.25);hiss(t,.05,.03,{type:'highpass',f0:4000});}
      else if(tier===1){arp(['D5','Fs5','A5','D6'],.085,.08,1.1);}
      else if(tier===2){
        thump(t,110,45,.5,.3);pad([NOTE.D3,NOTE.A3,NOTE.D4,NOTE.Fs4],t,2.6,.04);arp(['D5','Fs5','A5','D6','Fs6','A6'],.07,.085,1.5);
        for(const n of ['D6','Fs6'])bell(NOTE[n],t+.5,1.8,.04,.8);
      }else{
        const grand=tier===4;
        pad(grand?[NOTE.D2,NOTE.D3,NOTE.A3,NOTE.D4,NOTE.E4,NOTE.Fs4,NOTE.A4,NOTE.Cs5]:[NOTE.D3,NOTE.A3,NOTE.D4,NOTE.Fs4,NOTE.A4],t,grand?5.2:3.6,.045);
        arp(grand?['D5','E5','Fs5','A5','Cs6','D6','Fs6','A6','D7']:['D5','Fs5','A5','Cs6','E6','A6'],grand?.058:.068,.08,1.7);
        const chordAt=t+(grand?.6:.48);
        for(const n of ['D6','Fs6','A6'])bell(NOTE[n],chordAt,2.4,.055,.85);
        if(grand)for(const n of ['E6','A6','D7'])bell(NOTE[n],chordAt+.55,2.6,.045,.9);
        hiss(t+.1,grand?3:1.8,.035,{type:'highpass',f0:6000,f1:9000,attack:.4,wet:.6});
        const high=['A5','Cs6','D6','E6','Fs6','A6','D7'];
        for(let i=0;i<(grand?26:9);i++)bell(NOTE[high[Math.floor(Math.random()*high.length)]]*(Math.random()<.3?2:1),t+.8+Math.random()*(grand?3.4:1.8),.7,.022,.9);
      }
    }
  }catch{}
}
function tearStart(){
  if(!audio()||tearNodes)return;
  try{
    const src=AC.createBufferSource(),filter=AC.createBiquadFilter(),gain=AC.createGain();
    src.buffer=noiseBuf;src.loop=true;filter.type='bandpass';filter.frequency.value=1800;filter.Q.value=1.2;gain.gain.value=0;
    src.connect(filter);filter.connect(gain);gain.connect(master);src.start();
    tearNodes={src,filter,gain};
  }catch{}
}
function tearDrive(speed,p){
  if(!tearNodes)return;
  try{
    const t=AC.currentTime,{gain,filter}=tearNodes;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(Math.min(.32,speed*7),t,.015);
    gain.gain.setTargetAtTime(0,t+.07,.05);
    filter.frequency.setTargetAtTime(1500+p*2600,t,.03);
    if(speed>.004&&Math.random()<.55)hiss(t,.03,.07+Math.random()*.08,{f0:2800+Math.random()*3600,q:3});
  }catch{}
}
function tearStop(){
  if(!tearNodes)return;
  const {src,gain}=tearNodes;tearNodes=null;
  try{gain.gain.cancelScheduledValues(AC.currentTime);gain.gain.setTargetAtTime(0,AC.currentTime,.04);src.stop(AC.currentTime+.3);}catch{}
}

/* Recover Web Audio after a tab/app switch, phone lock, or audio interruption. */
function onAudioForeground(){
  if(!document.hidden&&save.sound)resumeAudioContext();
}
function onAudioGesture(event){
  if(!event.isTrusted||!save.sound||document.hidden)return;
  if(audioRebuildAfterReturn){
    audioRebuildAfterReturn=false;
    if(AC)resetAudioContext();
  }
  audio();
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(iosAudio&&AC)audioRebuildAfterReturn=true;
    tearStop();
  }else onAudioForeground();
});
window.addEventListener('pagehide',()=>{if(iosAudio&&AC)audioRebuildAfterReturn=true;});
window.addEventListener('pageshow',onAudioForeground);
window.addEventListener('focus',onAudioForeground);
// Capture before the game's sound handlers. Touch-end is important for iOS user activation.
for(const event of ['pointerdown','touchend','keydown']){
  document.addEventListener(event,onAudioGesture,{capture:true,passive:true});
}

/* ---------- particles ---------- */
const fx=byId('fx'),fxCtx=fx.getContext('2d'),flash=byId('flash');
const TIER_COLORS=[['#a9b6cc','#c9d3e3','#8e9bb3'],['#2f7bff','#6fb0ff','#1d5fe0'],['#8b4dff','#b98cff','#ff6fd0','#6a35e0'],['#ff9f0a','#ffc93c','#ff7a1a','#ffd978'],['#ff3d7f','#ff9f0a','#ffd60a','#22d39a','#2f9bff','#a855f7']];
let fxDpr=1,particles=[],rings=[],fxRunning=false,fxLast=0,fxRaf=0,fxTimer=0;
function sizeFx(){fxDpr=Perf.dpr();const w=Math.max(1,Math.round(innerWidth*fxDpr)),h=Math.max(1,Math.round(innerHeight*fxDpr));if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h;}}
function clearFxSurface(){fxCtx.setTransform(1,0,0,1,0,0);fxCtx.globalAlpha=1;fxCtx.globalCompositeOperation='source-over';fxCtx.clearRect(0,0,fx.width,fx.height);}
function clearTransientFx(){particles.length=0;rings.length=0;bubbles.length=0;bands.length=0;flyers.length=0;clearFxSurface();flash.classList.remove('go');if(!fxHooks.length){if(fxRaf)cancelAnimationFrame(fxRaf);if(fxTimer)clearTimeout(fxTimer);fxRaf=0;fxTimer=0;fxRunning=false;fx.hidden=true;}}
function clearMouthFx(){motes.length=0;pack3d.mouthDirty=false;const c=byId('ribbons'),ctx=c.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,c.width,c.height);c.width=c.height=1;}
let chestEffectOwner=null;
function emit(x,y,count,{colors,angle=-Math.PI/2,spread=Math.PI,speed=[80,400],life=[.5,1.2],size=[1.5,4],gravity=420,drag=2,delay=0,jitter=0,confetti=false}){
  if(motion.matches||document.hidden)return;
  count=Math.max(1,Math.ceil(count*Perf.particleScale));
  for(let i=0;i<count;i++){
    const a=angle+(Math.random()-.5)*spread,v=speed[0]+Math.random()*(speed[1]-speed[0]);
    particles.push({x:x+(Math.random()-.5)*jitter,y:y+(Math.random()-.5)*jitter*.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:-delay-Math.random()*.08,
      life:life[0]+Math.random()*(life[1]-life[0]),size:size[0]+Math.random()*(size[1]-size[0]),gravity,drag,color:colors[Math.floor(Math.random()*colors.length)],spin:Math.random()*TAU,star:Math.random()<.22,confetti,owner:chestEffectOwner,turn:(Math.random()-.5)*14,flip:6+Math.random()*10});
  }
  const cap=Perf.particleCap;if(particles.length>cap)particles.splice(0,particles.length-cap);
  startFx();
}
let bubbles=[],bands=[],flyers=[],fxHooks=[];
function startFx(){if(!fxRunning&&!document.hidden){fxRunning=true;fxLast=performance.now();sizeFx();fx.hidden=false;fxRaf=requestAnimationFrame(fxLoop);}}
function ring(x,y,color,radius,span,delay=0){
  if(motion.matches||Perf.isLite)return;
  rings.push({x,y,color,radius,span,age:-delay,owner:chestEffectOwner});if(rings.length>(Perf.isEco?10:28))rings.shift();startFx();
}
function ripples(x,y,colors,count,radius,span=1.6,gap=.28){for(let i=0;i<count;i++)ring(x,y,colors[i%colors.length],radius*(1-i*.07),span,i*gap);}
function bubble(x,y,count,{colors,spreadX=60,spreadY=16,size=[3,10],rise=[30,90],life=[1.8,3.2],window=.8}={}){
  if(motion.matches||Perf.isLite)return;
  count=Math.max(1,Math.ceil(count*Perf.particleScale));
  for(let i=0;i<count;i++)bubbles.push({x:x+(Math.random()-.5)*2*spreadX,y:y+(Math.random()-.5)*2*spreadY,r:size[0]+Math.random()*(size[1]-size[0]),vy:-(rise[0]+Math.random()*(rise[1]-rise[0])),amp:3+Math.random()*9,freq:.8+Math.random()*1.4,phase:Math.random()*TAU,age:-Math.random()*window,life:life[0]+Math.random()*(life[1]-life[0]),color:colors[Math.floor(Math.random()*colors.length)]});
  const cap=Perf.isEco?40:110;if(bubbles.length>cap)bubbles.splice(0,bubbles.length-cap);
  startFx();
}
function band(colors,{duration=1.4,thick=.5,amp=16,alpha=.8,delay=0}={}){
  if(motion.matches||Perf.isLite)return;
  bands.push({colors,duration,thick,amp,alpha,age:-delay,phase:Math.random()*TAU});if(bands.length>(Perf.isEco?2:4))bands.shift();startFx();
}
function mote(x,y,r,color,alpha,star){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(r)||!Number.isFinite(alpha)||r<=0||alpha<=0)return;
  fxCtx.globalAlpha=Math.min(1,alpha);fxCtx.fillStyle=color;fxCtx.beginPath();
  if(star){const k=r*2.2;fxCtx.moveTo(x,y-k);fxCtx.quadraticCurveTo(x,y,x+k,y);fxCtx.quadraticCurveTo(x,y,x,y+k);fxCtx.quadraticCurveTo(x,y,x-k,y);fxCtx.quadraticCurveTo(x,y,x,y-k);}
  else fxCtx.arc(x,y,r,0,TAU);
  fxCtx.fill();
}
const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function fxLoop(now){
  fxRaf=0;
  if(document.hidden){fxRunning=false;return;}
  const ageDt=Math.max(0,(now-fxLast)/1000),dt=Math.min(.05,ageDt);fxLast=now;
  const w=innerWidth,h=innerHeight,t=now/1000;
  clearFxSurface();fxCtx.setTransform(fxDpr,0,0,fxDpr,0,0);
  const stepX=Perf.isEco?16:8;
  bands=bands.filter(b=>(b.age+=ageDt)<b.duration);
  for(const b of bands){
    if(b.age<0)continue;
    const u=easeInOut(b.age/b.duration),th=b.thick*h,lead=h+b.amp*2-u*(h+th+b.amp*4);
    const lead_y=x=>lead+b.amp*Math.sin(x*.012+t*2.2+b.phase)+b.amp*.45*Math.sin(x*.031-t*3.1+b.phase*2);
    const trail_y=x=>lead+th+b.amp*Math.sin(x*.014-t*2+b.phase+1.3)+b.amp*.4*Math.sin(x*.027+t*2.6);
    const g=fxCtx.createLinearGradient(0,lead,0,lead+th);
    g.addColorStop(0,rgba(b.colors[0],0));
    b.colors.forEach((c,i)=>g.addColorStop(.2+.6*i/Math.max(1,b.colors.length-1),c));
    g.addColorStop(1,rgba(b.colors[b.colors.length-1],0));
    fxCtx.globalAlpha=b.alpha;fxCtx.fillStyle=g;fxCtx.beginPath();
    for(let x=0;x<=w+stepX;x+=stepX)fxCtx.lineTo(x,lead_y(x));
    for(let x=Math.ceil((w+stepX)/stepX)*stepX;x>=0;x-=stepX)fxCtx.lineTo(x,trail_y(x));
    fxCtx.closePath();fxCtx.fill();
  }
  rings=rings.filter(r=>(r.age+=ageDt)<r.span);
  for(const r of rings){
    if(r.age<0)continue;
    const p=r.age/r.span,e=1-Math.pow(1-p,4),a=Math.pow(1-p,1.5);
    fxCtx.strokeStyle=r.color;
    fxCtx.globalAlpha=a*.5;fxCtx.lineWidth=1.2;fxCtx.beginPath();fxCtx.arc(r.x,r.y,r.radius*e,0,TAU);fxCtx.stroke();
  }
  bubbles=bubbles.filter(b=>(b.age+=ageDt)<b.life);
  for(const b of bubbles){
    if(b.age<0)continue;
    const q=b.age/b.life,y=b.y+b.vy*b.age,x=b.x+Math.sin(b.age*b.freq*Math.PI+b.phase)*b.amp;
    const pop=q>.86?(q-.86)/.14:0,r=b.r*Math.min(1,b.age*3)*(1+pop*.45),a=(q<.12?q/.12:1)*(1-pop);
    if(r<=.2)continue;
    mote(x,y,Math.min(r,4.2),b.color,a*.9,b.r>7.5);
  }
  particles=particles.filter(p=>(p.age+=ageDt)<p.life);
  for(const p of particles){
    if(p.age<0)continue;
    const damp=Math.exp(-p.drag*dt);
    p.vx*=damp;p.vy=p.vy*damp+p.gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    const t2=p.age/p.life,fade=t2<.15?t2/.15:Math.pow(1-t2,1.3),flicker=.8+.2*Math.sin(p.age*9+p.spin);
    mote(p.x,p.y,p.size*(1.15-.45*t2),p.color,fade*flicker,p.star);
  }
  flyers=flyers.filter(f=>(f.age+=ageDt)<f.life);
  for(const f of flyers){
    if(f.age<0)continue;
    const k=f.age/f.life,e=k*k*(3-2*k),r=f.rad*Math.sin(Math.PI*k)*(1-k*.4),a=f.phase+f.turn*TAU*e;
    mote(f.sx*(1-e)+f.tx*e+Math.cos(a)*r,f.sy*(1-e)+f.ty*e+Math.sin(a)*r*.7,f.size*(1.2-.45*k),f.color,Math.min(1,k*6)*(k>.9?(1-k)*10:1)*(.8+.2*Math.sin(f.age*9+f.phase)),f.star);
  }
  fxHooks=fxHooks.filter(hook=>{try{return hook(dt)!==false;}catch(e){console.warn('Effect interrupted',e);recoverChargeFx();return false;}});
  fxCtx.globalAlpha=1;
  if(particles.length||rings.length||bubbles.length||bands.length||flyers.length||fxHooks.length){
    const gap=Perf.fxFrameGapMs;
    if(gap>0){
      fxTimer=setTimeout(()=>{fxTimer=0;if(fxRunning&&!document.hidden)fxRaf=requestAnimationFrame(fxLoop);},gap);
    }else{
      fxRaf=requestAnimationFrame(fxLoop);
    }
  }else{fxRunning=false;clearFxSurface();fx.hidden=true;}
}
const DOT_COLORS=MOUTH_COLORS;
function floatDots(x,y,tier,count,spread){emit(x,y,count,{colors:DOT_COLORS[tier],spread:TAU,speed:[20,140],life:[1.4,3],size:[1.4,3.8],gravity:-34,drag:1.4,jitter:spread});}
function burstFx(rect,tier){
  const x=rect.x+rect.width*.5,y=rect.y+rect.height*.14;
  flash.className='flash '+RARITIES[tier].key;void flash.offsetWidth;flash.classList.add('go');
  ripples(x,y,TIER_COLORS[tier],2+Math.min(tier,2),Math.max(innerWidth,innerHeight)*(.3+tier*.08),1.4,.22);
  emit(x,y,30+tier*22,{colors:DOT_COLORS[tier],spread:2.2,speed:[90,420+tier*60],life:[.8,1.6+tier*.2],size:[1.2,3.4],gravity:-40,drag:2.2,jitter:rect.width*.6});
}
const dim=byId('dim'),urSplash=byId('urSplash'),frame=byId('frame'),rays=byId('rays'),beat=byId('beat');
function dimTo(value){dim.style.opacity=String(value);}
function endCeremony(){
  revealTimers.forEach(clearTimeout);revealTimers=[];ctaRow?.classList.remove('waiting');
  clearTransientFx();dimTo(0);urSplash.classList.remove('go');rays.classList.remove('go');beat.classList.remove('go');card?.classList.remove('foil','dissolve');
}
function cardCenter(){const r=card.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r];}
const ctaRow=document.querySelector('.cta-row');
const REVEAL_DONE=[650,1250,2600,4700,7000];
const SSR_EFFECT_END=8400,UR_EFFECT_END=10200;
function ceremony(person,cue=null){
  const play=(effect,tier)=>sfx(effect,tier,cue);
  const tier=person.tier,colors=TIER_COLORS[tier],at=(ms,run)=>revealTimers.push(setTimeout(run,ms));
  at(REVEAL_DONE[tier],()=>{ctaRow.classList.remove('waiting');if(resultSource!=='batch'&&!revealQueue.length)checkTrophies();});
  const present=()=>{
    cardStage.classList.remove('stack-pending');
    cardStage.classList.add('lit');
    card.classList.remove('hold');
    card.classList.add('reveal-'+tier);
  };
  const big=Math.max(innerWidth,innerHeight);
  if(tier===0){present();play('reveal',0);return;}
  if(tier===1){
    present();play('flip');
    at(620,()=>{play('reveal',1);const [x,y,r]=cardCenter();ripples(x,y,colors,2,big*.55,1.7,.32);floatDots(x,y,1,24,r.width*.8);});
    return;
  }
  const rise=(bandColors,soft)=>{ // the old SSR build-up, now used for SR
    dimTo(.5);play('swell',tier);
    band(bandColors[0],{duration:1.7,thick:.45,amp:18,alpha:.55});
    band(bandColors[1],{duration:1.9,thick:.28,amp:12,alpha:.42,delay:.2});
    bubble(innerWidth/2,innerHeight+10,30,{colors,spreadX:innerWidth*.5,size:[3,12],rise:[120,260],life:[2,3.2],window:1.2});
    at(700,()=>{present();play('flip');});
    at(2000,()=>{play('reveal',soft?2:3);const [x,y,r]=cardCenter();ripples(x,y,colors,4,big*.85,2.1,.3);bubble(x,r.bottom-10,22,{colors,spreadX:r.width*.7,size:[2,6],rise:[40,130],window:1.6});floatDots(x,y,tier,70,r.width*1.2);});
    for(const d of [2100,2300,2520,2800,3080])at(d,()=>play('bloop',tier));
    at(5400,()=>dimTo(0));
  };
  if(tier===2){rise([['#efe4ff','#b98cff','#8b4dff','#efe4ff'],['#fbf6ff','#d9c2ff','#fbf6ff']],true);return;}
  const splash=(text,cls)=>{urSplash.querySelector('b').textContent=text;urSplash.className='ur-splash '+cls;void urSplash.offsetWidth;at(380,()=>urSplash.classList.add('go'));};
  if(tier===3){ // the old UR ceremony, in gold
    dimTo(.7);play('urIntro');
    const gold=['#fff1cc','#ffd36b','#f5a623','#ff7a1a','#ffd36b','#fff1cc'];
    band(gold,{duration:2.7,thick:1.35,amp:26,alpha:.86});
    band(gold.slice().reverse(),{duration:2.9,thick:.6,amp:18,alpha:.45,delay:.25});
    bubble(innerWidth/2,innerHeight+10,60,{colors,spreadX:innerWidth*.55,size:[4,16],rise:[140,320],life:[2.2,3.4],window:2});
    splash('SSR','ssr');
    at(2600,()=>{present();play('flip');});
    at(4100,()=>{play('reveal',4);const [x,y,r]=cardCenter();ripples(x,y,colors,6,big,2.5,.26);bubble(x,r.bottom,22,{colors,spreadX:r.width*.8,size:[2,6],rise:[40,150],window:2});floatDots(x,y,3,80,r.width*1.4);});
    for(const d of [4200,4380,4560,4820,5100])at(d,()=>play('bloop',3));
    at(5440,()=>{play('bloop',3);});
    at(5600,()=>{const end=performance.now()+2400;const drift=()=>{if(performance.now()>end||activeScreen!=='result')return;floatDots(Math.random()*innerWidth,innerHeight*(.3+Math.random()*.6),3,2,40);revealTimers.push(setTimeout(drift,180));};drift();});
    at(SSR_EFFECT_END,()=>{dimTo(0);});
    return;
  }
  // UR: a beat builds (light pulses on every kick), drops into the UR mark, then the card arrives sheathed in holographic foil that breaks into light
  dimTo(.9);play('urBuild');
  const holo=['#e8437f','#f08a2c','#e8c22a','#2fc08c','#3b82f6','#8b5cf6','#e8437f'];
  rays.classList.remove('go');void rays.offsetWidth;rays.classList.add('go');
  const cx=innerWidth/2,cy=innerHeight*.45,pulse=(k,scale)=>{ripples(cx,cy,[holo[k%6]],1,big*scale,.9,0);beat.classList.remove('go');void beat.offsetWidth;beat.classList.add('go');};
  [0,750,1350,1800].forEach((d,i)=>at(d+450,()=>pulse(i,.35+i*.1)));
  for(let i=0;i<8;i++)at(1000+Math.pow(i/8,.7)*1000,()=>floatDots(cx+(Math.random()-.5)*innerWidth*.6,cy+(Math.random()-.5)*innerHeight*.4,4,3,30));
  at(2000,()=>{
    play('urDrop');splash('UR','ur');
    flash.className='flash UR';void flash.offsetWidth;flash.classList.add('go');
    band(holo,{duration:3,thick:1.5,amp:28,alpha:.9});band(holo.slice().reverse(),{duration:3.2,thick:.7,amp:20,alpha:.5,delay:.3});
    bubble(innerWidth/2,innerHeight+10,50,{colors,spreadX:innerWidth*.55,size:[4,16],rise:[140,320],life:[2.2,3.4],window:2});
  });
  for(let i=0;i<4;i++)at(2900+i*950+420,()=>pulse(i+4,.3));
  at(4000,()=>{card.classList.add('foil');present();});
  at(5100,()=>{
    play('urShimmer');card.classList.add('dissolve');
    const r=card.getBoundingClientRect(),start=performance.now(),dur=1300;
    const shed=()=>{const k=(performance.now()-start)/dur;if(k>1||activeScreen!=='result')return;
      const y=r.top+r.height*k;for(let i=0;i<(Perf.isEco?4:7);i++)emit(r.left+r.width*Math.random(),y,1,{colors:holo,angle:-Math.PI/2,spread:1.4,speed:[40,160],life:[.7,1.4],size:[1.2,3],gravity:-60,drag:1.6});
      revealTimers.push(setTimeout(shed,Perf.isEco?50:30));};
    shed();
  });
  at(6400,()=>{
    play('urLand');card.classList.remove('foil','dissolve');
    const [x,y,r]=cardCenter();ripples(x,y,colors,6,big*1.1,2.4,.24);floatDots(x,y,4,80,r.width*1.4);
    for(let k=0;k<3;k++)at(k*240,()=>emit(innerWidth/2,-12,30,{colors:holo,spread:TAU,speed:[30,150],life:[2.6,3.8],size:[2,4.2],gravity:150,drag:1.1,jitter:innerWidth*.55}));
  });
  at(7200,()=>{const end=performance.now()+2600;const drift=()=>{if(performance.now()>end||activeScreen!=='result')return;floatDots(Math.random()*innerWidth,innerHeight*(.3+Math.random()*.6),4,2,40);revealTimers.push(setTimeout(drift,180));};drift();});
  at(UR_EFFECT_END,()=>{dimTo(0);rays.classList.remove('go');});
}
function setupTwinkles(){
  card.querySelectorAll('.twinkles i').forEach(star=>{
    const place=()=>{
      star.style.left=(6+Math.random()*88).toFixed(1)+'%';star.style.top=(4+Math.random()*92).toFixed(1)+'%';
      star.style.setProperty('--s',(9+Math.random()*13).toFixed(1)+'px');star.style.setProperty('--d',(1.8+Math.random()*2.0).toFixed(2)+'s');
    };
    place();star.style.setProperty('--delay',(-Math.random()*3).toFixed(2)+'s');
    if(!Perf.isEco)star.addEventListener('animationiteration',place);
  });
}

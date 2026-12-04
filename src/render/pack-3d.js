/* ===================== presentation layer: 3D foil pack (WebGL, no assets) ===================== */
const EARTH_LAND=[
 [[-168,66],[-156,71],[-140,70],[-125,70],[-110,68],[-95,72],[-82,73],[-78,68],[-64,60],[-55,52],[-66,45],[-70,42],[-75,36],[-81,31],[-80,25],[-84,30],[-90,29],[-97,26],[-97,20],[-91,18],[-87,21],[-87,15],[-83,10],[-78,8],[-80,7],[-86,11],[-92,14],[-97,16],[-105,20],[-110,24],[-112,30],[-117,33],[-123,38],[-124,46],[-130,55],[-140,60],[-152,59],[-162,55],[-165,62]],
 [[-55,60],[-44,60],[-22,70],[-20,78],[-35,83],[-58,82],[-70,77],[-55,70]],
 [[-78,8],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-6],[-38,-14],[-41,-22],[-48,-27],[-54,-34],[-58,-38],[-65,-42],[-68,-52],[-72,-53],[-75,-46],[-72,-36],[-71,-20],[-76,-14],[-81,-5],[-80,1]],
 [[-17,21],[-10,30],[-6,35],[10,37],[20,32],[32,31],[35,28],[38,18],[43,12],[51,12],[48,4],[40,-3],[40,-15],[35,-22],[32,-28],[27,-34],[19,-35],[15,-28],[12,-17],[13,-8],[9,0],[9,4],[-4,5],[-10,5],[-16,12]],
 [[-9,37],[-9,43],[-1,44],[-4,48],[2,51],[8,54],[8,57],[12,56],[5,60],[8,63],[15,69],[28,71],[40,67],[45,68],[60,69],[70,73],[90,76],[105,78],[115,74],[140,73],[160,70],[180,69],[180,65],[172,61],[162,58],[156,51],[142,54],[140,48],[132,43],[128,36],[126,34],[122,31],[121,25],[115,22],[108,21],[109,12],[105,9],[102,13],[99,8],[103,2],[101,6],[98,10],[97,17],[92,22],[87,21],[80,15],[78,8],[73,16],[72,21],[66,25],[57,25],[52,28],[48,30],[56,26],[59,22],[52,17],[45,13],[43,17],[39,22],[35,28],[34,31],[36,36],[30,37],[27,37],[23,36],[22,40],[19,42],[14,45],[18,40],[16,38],[12,42],[8,44],[3,43],[0,39],[-5,36]],
 [[114,-22],[122,-17],[130,-12],[136,-12],[137,-16],[142,-11],[146,-19],[153,-26],[151,-34],[146,-39],[140,-38],[135,-35],[129,-32],[123,-34],[115,-34]],
 [[-5,50],[1,51],[0,54],[-2,57],[-5,58],[-6,55],[-3,53],[-5,52]],[[-10,52],[-6,52],[-6,55],[-10,54]],[[-24,65],[-14,66],[-14,64],[-22,63]],
 [[130,32],[135,34],[140,36],[142,40],[141,43],[145,44],[143,42],[140,40],[138,36],[133,34]],[[44,-16],[50,-15],[47,-25],[44,-23]],
 [[109,1],[117,7],[118,1],[114,-4],[110,-2]],[[95,5],[104,-3],[106,-6],[100,-1]],[[106,-7],[114,-7],[114,-8],[106,-8]],[[131,-1],[141,-3],[150,-6],[146,-9],[138,-8],[132,-4]],
 [[173,-35],[178,-38],[175,-41],[171,-44],[167,-46],[170,-42],[173,-40]],[[120,18],[124,14],[126,8],[122,7],[120,14]],[[80,9],[82,7],[81,6],[80,7]],[[-84,22],[-75,20],[-78,22]],[[-74,19],[-68,18],[-71,20]],
];
let earthCanvas=null;
function paintEarth(){
  if(earthCanvas)return earthCanvas;
  const W=Perf.earthWidth,H=Perf.earthHeight,S=W/1024;const c=document.createElement('canvas');c.width=W;c.height=H;
  const ctx=c.getContext('2d');ctx.scale(S,S);const X=lon=>(lon+180)/360*1024,Y=lat=>(90-lat)/180*512,rng=randomFor(4543,0xea27);
  let g=ctx.createLinearGradient(0,0,0,512);
  g.addColorStop(0,'#0c3f8f');g.addColorStop(.3,'#0f58b8');g.addColorStop(.5,'#1668c9');g.addColorStop(.7,'#0f58b8');g.addColorStop(1,'#0c3f8f');
  ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
  const land=()=>{ctx.beginPath();for(const poly of EARTH_LAND){poly.forEach(([lon,lat],i)=>i?ctx.lineTo(X(lon),Y(lat)):ctx.moveTo(X(lon),Y(lat)));ctx.closePath();}ctx.rect(0,Y(-70),1024,60);};
  ctx.save();ctx.shadowColor='#4fb3f0';ctx.shadowBlur=9;ctx.fillStyle='#2f8fd8';land();ctx.fill();ctx.restore();
  ctx.save();land();ctx.clip();
  g=ctx.createLinearGradient(0,0,0,512);
  for(const [lat,color] of [[90,'#f4f8fb'],[74,'#e3ecec'],[66,'#7f9a78'],[56,'#3f7d46'],[42,'#5f9650'],[33,'#a9a866'],[25,'#d1b77b'],[17,'#b3a862'],[10,'#4f9648'],[0,'#2a7a3c'],[-12,'#4f9648'],[-22,'#b9a765'],[-30,'#c5ad72'],[-38,'#5c9450'],[-55,'#6f8f6a'],[-66,'#e9f0f2'],[-90,'#ffffff']])g.addColorStop((90-lat)/180,color);
  ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
  for(let i=0;i<2600;i++){ctx.fillStyle=rng()<.5?'rgba(20,60,25,.16)':'rgba(240,230,170,.12)';ctx.beginPath();ctx.ellipse(rng()*1024,rng()*512,1+rng()*5,1+rng()*3,rng()*3,0,TAU);ctx.fill();}
  ctx.restore();
  ctx.fillStyle='#f6fafc';ctx.fillRect(0,0,1024,Y(82));
  ctx.save();ctx.filter='blur(3px)';
  for(let i=0;i<150;i++){
    const lat=(rng()*2-1)*72,x=rng()*1024,w=14+rng()*46,h=2+rng()*7;
    ctx.fillStyle=`rgba(255,255,255,${.16+rng()*.42})`;
    for(const dx of [-1024,0,1024]){ctx.beginPath();ctx.ellipse(x+dx,Y(lat),w,h,(rng()-.5)*.5,0,TAU);ctx.fill();}
  }
  ctx.restore();
  return earthCanvas=c;
}
function drawGlobe2D(ctx,cx,cy,R,spin=1.9){
  const ec=paintEarth(),ew=ec.width,eh=ec.height,src=ec.getContext('2d').getImageData(0,0,ew,eh).data,size=Math.ceil(R*2),img=ctx.createImageData(size,size);
  const L=[-.5,-.62,.6],ct=Math.cos(.41),st=Math.sin(.41),ca=Math.cos(spin),sa=Math.sin(spin);
  for(let py=0;py<size;py++)for(let px=0;px<size;px++){
    const x=(px+.5-R)/R,y=-(py+.5-R)/R,r2=x*x+y*y;
    if(r2>1)continue;
    const z=Math.sqrt(1-r2),tx=x*ct-y*st,ty=x*st+y*ct,qx=tx*ca+z*sa,qz=-tx*sa+z*ca;
    const u=((Math.atan2(qx,qz)/TAU+.5)*ew|0)&(ew-1),v=Math.min(eh-1,(.5-Math.asin(ty)/Math.PI)*eh|0),k=(v*ew+u)*4,o=(py*size+px)*4;
    const day=.3+.85*Math.max(0,Math.min(1,(x*L[0]-y*L[1]+z*L[2]+.25)/.8)),rim=Math.pow(1-z,2.4)*.7;
    img.data[o]=Math.min(255,src[k]*day*(1-rim)+128*rim);img.data[o+1]=Math.min(255,src[k+1]*day*(1-rim)+190*rim);img.data[o+2]=Math.min(255,src[k+2]*day*(1-rim)+255*rim);
    img.data[o+3]=255*Math.min(1,(1-Math.sqrt(r2))*R);
  }
  const tmp=document.createElement('canvas');tmp.width=tmp.height=size;tmp.getContext('2d').putImageData(img,0,0);
  ctx.drawImage(tmp,cx-R,cy-R);
}
// Each pack kind has its own night-sky palette: base gradient stops, then five nebula colours.
const PACK_SKIES={
  base:[['#2a2f74','#1a1c52','#0e1136'],['#7b52d6','#2f7fc0','#c25aa6','#3a4fd0','#5ad0d0']],
  africa:[['#5a2e3a','#3a1d2c','#1c0f1c'],['#e07a3a','#c2462e','#f0b04a','#8a3a6a','#f6d08a']],
  asia:[['#4a1f3c','#2c1430','#140b1e'],['#d6405a','#2fa58a','#f08aa6','#6a3aa6','#7ad6b8']],
  europe:[['#1f3f66','#142a4a','#0a1530'],['#3a8ad6','#6a5ad6','#7ad0e6','#2f5fb0','#c0d8ff']],
  americas:[['#1f4a46','#12302e','#081a1c'],['#2fc28a','#7a4ad6','#e6c04a','#2f7fa6','#8af0c0']],
  oceania:[['#0f4a5e','#0a3044','#051a28'],['#2fd6d0','#3a7ae6','#8af0e6','#1f9ab0','#d6fff8']],
  rare:[['#3a2458','#24163e','#120b22'],['#f0b43a','#b45ae6','#ffd97a','#7a3ac2','#ffe9b0']],
  gold:[['#8a5a14','#5e3a0c','#2e1c06'],['#ffd060','#f0a020','#fff0b0','#c87a18','#ffe9a0']],
  namesake:[['#5e2a3c','#42182a','#220a14'],['#ff9ab0','#ffc890','#ffe8ec','#c84a70','#ffd0d8']],
  past:[['#1c4a5e','#123244','#081a26'],['#7ae0e8','#b0a0ff','#e0fbff','#4a8ac8','#c8f4ff']],
};
function paintSpace(ctx,w,h,seed,kind='base'){
  const u=w/104,r=randomFor(seed,0x57a2c3),[base,neb]=PACK_SKIES[kind]??PACK_SKIES.base;
  let g=ctx.createLinearGradient(0,0,w*.6,h);
  g.addColorStop(0,base[0]);g.addColorStop(.5,base[1]);g.addColorStop(1,base[2]);
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(const [x,y,rad,c,a] of [[.18,.22,.6,neb[0],.45],[.88,.72,.62,neb[1],.38],[.62,.12,.42,neb[2],.24],[.22,.88,.5,neb[3],.32],[.8,.35,.3,neb[4],.14]]){
    const n=ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,rad*w);n.addColorStop(0,rgba(c,a));n.addColorStop(1,rgba(c,0));ctx.fillStyle=n;ctx.fillRect(0,0,w,h);
  }
  const count=Math.round((w/u)*(h/u)*.034);
  for(let i=0;i<count;i++){const big=r()>.92;ctx.fillStyle=`rgba(255,255,255,${.25+r()*.75})`;ctx.beginPath();ctx.arc(r()*w,r()*h,(big?.32+r()*.3:.1+r()*.2)*u,0,TAU);ctx.fill();}
  for(let i=0;i<7;i++){
    const x=r()*w,y=r()*h,k=(.7+r()*1.3)*u;
    const glow=ctx.createRadialGradient(x,y,0,x,y,k*3);glow.addColorStop(0,'rgba(200,215,255,.5)');glow.addColorStop(1,'rgba(200,215,255,0)');ctx.fillStyle=glow;ctx.fillRect(x-k*3,y-k*3,k*6,k*6);
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(x,y-k*2);ctx.quadraticCurveTo(x,y,x+k*2,y);ctx.quadraticCurveTo(x,y,x,y+k*2);ctx.quadraticCurveTo(x,y,x-k*2,y);ctx.quadraticCurveTo(x,y,x,y-k*2);ctx.fill();
  }
}
const PACK_CHIPS={N:['#d9d1c1','#f3ede1','#5a5046'],R:['#1d4590','#4a86e6','#eef6ff'],SR:['#4f2796','#9c6cf0','#f8efff'],SSR:['#a86c0d','#f6d470','#3a2500'],UR:['#ff3d7f','#f5c400','#ffffff']};
function paintTierRow(ctx,cx,y,keys,scale=1){
  ctx.font=`750 ${3.3*scale}px Archive,sans-serif`;
  const pad=1.3*scale,gap=1.4*scale,h=4.8*scale,widths=keys.map(k=>ctx.measureText(k).width+pad*2);
  let x=cx-(widths.reduce((a,b)=>a+b,0)+gap*(keys.length-1))/2;
  keys.forEach((k,i)=>{
    const [a,b,ink]=PACK_CHIPS[k],w=widths[i];
    let g=ctx.createLinearGradient(x,0,x+w,0);
    if(k==='UR')['#ff3d7f','#ff9f0a','#f5c400','#18c98f','#2f9bff','#a855f7'].forEach((c,j,arr)=>g.addColorStop(j/(arr.length-1),c));
    else{g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,a);}
    ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y-h/2,w,h,1);ctx.fill();
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(k,x+w/2,y+.2);
    x+=w+gap;
  });
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
}
// Packs drawn with a symbol instead of the globe, on a patterned ground instead of the night sky.
const SYMBOL_PACKS=new Set(['past','namesake']);
function paintPattern(ctx,w,h,kind){
  if(kind==='past'){ // 前世回忆: dusk teal and indigo, overlapping waves (seigaiha)
    let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#16324f');g.addColorStop(.55,'#1d4b5e');g.addColorStop(1,'#0c1c30');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const R=8;ctx.lineWidth=.32;
    for(let row=0,y=-R;y<h+R;row++,y+=R*.5)for(let x=(row%2?R:0)-R;x<w+R;x+=R*2)for(let k=0;k<3;k++){
      ctx.strokeStyle=`rgba(150,230,235,${.16-k*.035})`;ctx.beginPath();ctx.arc(x,y,R-k*2.4,Math.PI,TAU);ctx.stroke();}
    const fog=ctx.createRadialGradient(52,64,4,52,64,48);fog.addColorStop(0,'rgba(190,240,250,.32)');fog.addColorStop(1,'rgba(190,240,250,0)');ctx.fillStyle=fog;ctx.fillRect(0,0,w,h);
    return;
  }
  // 同名之缘: rose red, a lattice of small four-petal flowers
  let g=ctx.createLinearGradient(0,0,w*.5,h);g.addColorStop(0,'#7a1f3d');g.addColorStop(.5,'#9c2a48');g.addColorStop(1,'#4a0f24');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const S=9;ctx.strokeStyle='rgba(255,205,215,.13)';ctx.lineWidth=.3;
  for(let x=-h;x<w+h;x+=S){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+h,h);ctx.stroke();ctx.beginPath();ctx.moveTo(x+h,0);ctx.lineTo(x,h);ctx.stroke();}
  for(let y=0;y<h+S;y+=S)for(let x=((y/S)%2?S/2:0);x<w+S;x+=S){
    ctx.fillStyle='rgba(255,215,190,.22)';for(let a=0;a<4;a++){ctx.beginPath();ctx.ellipse(x+Math.cos(a*Math.PI/2)*1.1,y+Math.sin(a*Math.PI/2)*1.1,.9,.55,a*Math.PI/2,0,TAU);ctx.fill();}
    ctx.fillStyle='rgba(255,230,160,.5)';ctx.beginPath();ctx.arc(x,y,.35,0,TAU);ctx.fill();}
  const glow=ctx.createRadialGradient(52,64,4,52,64,46);glow.addColorStop(0,'rgba(255,200,170,.3)');glow.addColorStop(1,'rgba(255,200,170,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
}
function paintSymbol(ctx,kind){
  const cx=52,cy=64.6;
  if(kind==='past'){ // an hourglass inside a ring of twelve hours
    ctx.strokeStyle='rgba(210,245,250,.85)';ctx.lineWidth=.6;ctx.beginPath();ctx.arc(cx,cy,23,0,TAU);ctx.stroke();
    ctx.lineWidth=.25;ctx.beginPath();ctx.arc(cx,cy,20.6,0,TAU);ctx.stroke();
    for(let i=0;i<12;i++){const a=i*Math.PI/6,big=i%3===0;ctx.fillStyle=big?'#ffe7a6':'rgba(210,245,250,.8)';ctx.beginPath();ctx.arc(cx+Math.sin(a)*21.8,cy-Math.cos(a)*21.8,big?.85:.45,0,TAU);ctx.fill();}
    const gold=ctx.createLinearGradient(cx-8,0,cx+8,0);gold.addColorStop(0,'#c8913a');gold.addColorStop(.5,'#ffe7a6');gold.addColorStop(1,'#b07a2a');
    ctx.fillStyle=gold;ctx.fillRect(cx-9,cy-15.5,18,2);ctx.fillRect(cx-9,cy+13.5,18,2);
    ctx.fillStyle='rgba(200,240,250,.22)';ctx.strokeStyle='rgba(225,250,255,.9)';ctx.lineWidth=.45;
    ctx.beginPath();ctx.moveTo(cx-7,cy-13.5);ctx.bezierCurveTo(cx-7,cy-4,cx-1.2,cy-2,cx-1,cy);ctx.bezierCurveTo(cx-1.2,cy+2,cx-7,cy+4,cx-7,cy+13.5);
    ctx.lineTo(cx+7,cy+13.5);ctx.bezierCurveTo(cx+7,cy+4,cx+1.2,cy+2,cx+1,cy);ctx.bezierCurveTo(cx+1.2,cy-2,cx+7,cy-4,cx+7,cy-13.5);ctx.closePath();ctx.fill();ctx.stroke();
    const sand=ctx.createLinearGradient(0,cy-10,0,cy+13);sand.addColorStop(0,'#ffd27a');sand.addColorStop(1,'#e8a040');ctx.fillStyle=sand;
    ctx.beginPath();ctx.moveTo(cx-5.2,cy-7.5);ctx.quadraticCurveTo(cx,cy-6,cx+5.2,cy-7.5);ctx.bezierCurveTo(cx+4,cy-3.5,cx+1,cy-1.6,cx,cy);ctx.bezierCurveTo(cx-1,cy-1.6,cx-4,cy-3.5,cx-5.2,cy-7.5);ctx.fill();
    ctx.fillRect(cx-.25,cy,.5,9.5);
    ctx.beginPath();ctx.moveTo(cx-6.6,cy+13.4);ctx.quadraticCurveTo(cx,cy+6.5,cx+6.6,cy+13.4);ctx.fill();
    for(const [x,y,s] of [[cx-15,cy-24,1],[cx+17,cy-19,.7],[cx+21,cy+18,.9],[cx-20,cy+15,.6]]){ctx.fillStyle='#e8fbff';ctx.beginPath();ctx.moveTo(x,y-s*2);ctx.quadraticCurveTo(x,y,x+s*2,y);ctx.quadraticCurveTo(x,y,x,y+s*2);ctx.quadraticCurveTo(x,y,x-s*2,y);ctx.quadraticCurveTo(x,y,x,y-s*2);ctx.fill();}
    return;
  }
  // two golden rings bound by one red thread
  const ring=(x,c1,c2)=>{const g=ctx.createLinearGradient(x-11,cy-11,x+11,cy+11);g.addColorStop(0,c1);g.addColorStop(.5,'#fff4c8');g.addColorStop(1,c2);ctx.strokeStyle=g;ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(x,cy,10.5,0,TAU);ctx.stroke();};
  ring(cx-6.5,'#e0a43a','#a8661c');ring(cx+6.5,'#f0b84a','#b87422');
  // re-draw the left ring over the right one at the top crossing so they interlock
  {const g=ctx.createLinearGradient(cx-17,cy-11,cx+4,cy+11);g.addColorStop(0,'#e0a43a');g.addColorStop(.5,'#fff4c8');g.addColorStop(1,'#a8661c');ctx.strokeStyle=g;ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(cx-6.5,cy,10.5,-.65,.05);ctx.stroke();}
  ctx.strokeStyle='#ff3a4a';ctx.lineWidth=.75;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(cx-30,cy+20);ctx.bezierCurveTo(cx-24,cy+4,cx-14,cy+24,cx-6.5,cy+10.5);ctx.bezierCurveTo(cx,cy-2,cx+2,cy+18,cx+6.5,cy+10.5);ctx.bezierCurveTo(cx+14,cy-4,cx+22,cy+22,cx+30,cy+14);ctx.stroke();
  ctx.lineCap='butt';
  for(const [x,y,s] of [[cx-20,cy-20,1],[cx+20,cy-17,.8],[cx+2,cy-24,.6]]){ctx.fillStyle='#ffe2ea';ctx.beginPath();ctx.moveTo(x,y-s*2);ctx.quadraticCurveTo(x,y,x+s*2,y);ctx.quadraticCurveTo(x,y,x,y+s*2);ctx.quadraticCurveTo(x,y,x-s*2,y);ctx.quadraticCurveTo(x,y,x,y-s*2);ctx.fill();}
}
// ---- pack faces: every family of pack has its own look, and foil packs never look like plain ones ----
const PACK_ART={ // ground, emblem, ink, accent, shape
  cn:['#c4161c','#ffd84a','#b0121a','#ffd84a','disc'],jp:['#f3efe6','#d7263d','#ffffff','#d7263d','disc'],kr:['#f3efe6','#1f4fa3','#ffffff','#d7263d','disc'],
  in:['#f08a24','#ffffff','#138808','#1c3f94','disc'],pk:['#0b5d3b','#ffffff','#0b5d3b','#ffffff','diamond'],vn:['#d62a1e','#ffde3a','#c41f14','#ffde3a','diamond'],
  th:['#2d3a8c','#ffffff','#c8102e','#c8102e','band'],ph:['#1846a8','#ffd23f','#c8102e','#ffffff','disc'],id:['#d6202a','#ffffff','#d6202a','#ffffff','band'],
  tr:['#d81f2a','#ffffff','#d81f2a','#ffffff','disc'],ir:['#1f8a4c','#ffffff','#c8102e','#c8102e','band'],ar:['#0f6b4a','#f3ecd8','#0f6b4a','#1a1a1a','diamond'],
  eg:['#1c5fa8','#f0c860','#f0c860','#ffe9a0','disc'],ng:['#118a4e','#ffffff','#118a4e','#ffffff','band'],et:['#1c8a3c','#ffd23f','#d62a1e','#d62a1e','disc'],
  ke:['#1c6b3a','#c8102e','#ffffff','#1a1a1a','band'],gb:['#1c2f6e','#ffffff','#c8102e','#c8102e','diamond'],fr:['#1f3fa0','#ffffff','#e1343f','#e1343f','band'],
  de:['#1a1a1a','#ffce00','#1a1a1a','#c8102e','band'],it:['#128c4a','#ffffff','#cf2a36','#cf2a36','disc'],es:['#c8102e','#ffc400','#8a1020','#ffc400','band'],
  gr:['#1464b4','#ffffff','#1464b4','#ffffff','diamond'],ru:['#f1f1f1','#1c4fb0','#ffffff','#d62a1e','band'],us:['#1c2f6e','#ffffff','#c8102e','#c8102e','disc'],
  mx:['#e9d29c','#1c8a3c','#1c8a3c','#c8102e','diamond'],br:['#159a48','#ffd400','#1c3f94','#1c3f94','diamond'],pe:['#d62a1e','#ffffff','#d62a1e','#ffffff','disc'],
  au:['#14285a','#ffffff','#14285a','#c8102e','diamond'],
  kid:['#ffb53a','#ffffff','','#ff5f7a',''],youth:['#2f9bff','#ffffff','','#ffe066',''],elder:['#6b5a4a','#f3e6c8','','#c9a24a',''],women:['#e0558a','#ffffff','','#ffd0e0',''],men:['#2f6fd0','#ffffff','','#bfe0ff',''],
  genius:['#3a2a7a','#ffe066','','#c9c2e8',''],beauty:['#b03a6a','#ffe9f0','','#f6c84e',''],lucky:['#1c8a4c','#b9f27a','','#ffe066',''],strong:['#7a2a1a','#f0d9c0','','#c9a24a',''],happy:['#ff8a3a','#ffe066','','#7a3a08',''],warrior:['#3a3f4a','#e3e8f0','','#c8102e',''],
  africa:['#b5541e','#2a1408','#f6c56a','#f6c56a','disc'],asia:['#8c1f4a','#ffd0dc','#8c1f4a','#2fa58a','disc'],europe:['#234f8a','#e8f0ff','#234f8a','#f0c860','disc'],
  americas:['#1f6f8a','#ffd23f','#167a5c','#9bd45a','disc'],oceania:['#0e7f9a','#ffe9b0','#0e6a86','#bff6ff','disc'],
};
const ERA_ART={ancient:['#6a4124','#2b170c','#f0c987'],antiquity:['#147078','#082e34','#f4ead0'],medieval:['#6e1d3a','#2a0a18','#efd2a6'],earlymodern:['#27497a','#0c1c36','#f3e3bd'],modern:['#1d4a5c','#08202a','#8fecf6']};
const FOILS={
  blue:[['#bfe0ff','#5b93f0','#1f4db8','#7fb4ff','#cfe8ff','#3f73d8'],'#0f2a6e'],
  purple:[['#e2c8ff','#9a63ee','#4a1ba6','#b488fa','#ecd8ff','#7038d0'],'#2a0d5e'],
  gold:[['#ffe9a0','#eab53a','#a66a08','#f2cc5e','#ffefb8','#c98a18'],'#4a2c05'],
};
const JEWEL_PACKS=new Set(['superRare','mega','gold']);
function packLook(key){
  const name=String(key).split(':')[0],kind=packKind(key),base=name!=='superRare'&&name.endsWith('Rare')?name.slice(0,-4):name;
  const family=kind.famous?'famous':SYMBOL_PACKS.has(name)?'symbol':PACK_ART[base]?'nation':ERA_ART[base]?'era':JEWEL_PACKS.has(name)?'jewel':'globe';
  const foil=kind.famous?kind.shelf:name==='gold'?'gold':name==='superRare'||name==='mega'?'purple':kind.shelf==='blue'?'blue':null;
  return {name,base,kind,family,foil};
}
const packSpin=key=>{const look=packLook(key);return look.family==='symbol'?-999:look.family!=='globe'?-2000:look.kind.lon===null?-99:look.kind.lon*Math.PI/180;};
function paintFoil(ctx,w,h,tone,seed){
  const [stops]=FOILS[tone],r=randomFor(seed,0x51f0);
  const g=ctx.createLinearGradient(0,0,w,h);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  // prismatic bands
  const hues=['#ff7ad0','#7ad8ff','#fff3a0','#9dffd0','#c9a0ff'];
  ctx.save();ctx.globalCompositeOperation='soft-light';
  for(let i=0;i<14;i++){const x=-h+i*(w+h)/13,bw=3+r()*7;ctx.fillStyle=rgba(hues[i%hues.length],.5);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+bw,0);ctx.lineTo(x+bw+h*.6,h);ctx.lineTo(x+h*.6,h);ctx.closePath();ctx.fill();}
  ctx.restore();
  for(let i=0;i<5;i++){const x=-h*.4+i*(w+h)/4;const s=ctx.createLinearGradient(x,0,x+16,0);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(.5,'rgba(255,255,255,.32)');s.addColorStop(1,'rgba(255,255,255,0)');ctx.save();ctx.transform(1,0,.6,1,0,0);ctx.fillStyle=s;ctx.fillRect(x-h*.3,0,16,h);ctx.restore();}
  for(let i=0;i<26;i++){const x=r()*w,y=r()*h,k=.5+r()*1.1;ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.moveTo(x,y-k*2);ctx.quadraticCurveTo(x,y,x+k*2,y);ctx.quadraticCurveTo(x,y,x,y+k*2);ctx.quadraticCurveTo(x,y,x-k*2,y);ctx.quadraticCurveTo(x,y,x,y-k*2);ctx.fill();}
}
function paintGround(ctx,w,h,c1,c2){
  const g=ctx.createLinearGradient(0,0,w*.3,h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const v=ctx.createRadialGradient(w/2,h*.42,10,w/2,h*.42,h*.7);v.addColorStop(0,'rgba(255,255,255,.14)');v.addColorStop(1,'rgba(0,0,0,.22)');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);
}
const shade=(hex,k)=>{const [r,g,b]=hexRgb(hex).map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k));return `rgb(${r},${g},${b})`;};
// One picture per country or continent, drawn around (0,0) inside ±30. c: main colour, a: accent.
const NATION_ICONS={
  kid(x,c,a,T){x.fillRect(-1.3,0,2.6,30);for(let i=0;i<4;i++){x.save();x.rotate(i*Math.PI/2);x.fillStyle=i%2?a:c;T.poly([[0,0],[0,-24],[15,-13]]);x.restore();}x.fillStyle=a;T.dot(0,0,3);},
  youth(x,c,a,T){T.poly([[-28,0],[29,-20],[4,26],[-2,8]]);x.fillStyle='rgba(0,0,0,.22)';T.poly([[29,-20],[4,26],[-2,8]]);x.strokeStyle=a;x.lineWidth=1.4;x.lineCap='round';x.setLineDash([3,4]);x.beginPath();x.moveTo(-30,24);x.quadraticCurveTo(-22,12,-10,14);x.stroke();x.setLineDash([]);},
  elder(x,c,a,T){x.beginPath();x.ellipse(-2,8,19,14,0,0,TAU);x.fill();T.poly([[14,2],[30,-8],[29,-2],[16,12]]);x.beginPath();x.ellipse(-2,-7,9,3,0,0,TAU);x.fill();T.dot(-2,-11,2.6);x.strokeStyle=c;x.lineWidth=3;x.beginPath();x.arc(-22,7,8,.7,TAU-.9);x.stroke();x.fillStyle=a;x.fillRect(-17,3,30,2.4);x.strokeStyle=a;x.lineWidth=1.6;x.lineCap='round';for(const k of [-8,3]){x.beginPath();x.moveTo(k,-18);x.bezierCurveTo(k+5,-23,k-5,-27,k,-32);x.stroke();}},
  women(x,c,a,T){x.strokeStyle=c;x.lineWidth=6;x.lineCap='round';x.beginPath();x.arc(0,-10,14,0,TAU);x.stroke();x.beginPath();x.moveTo(0,4);x.lineTo(0,29);x.moveTo(-11,17);x.lineTo(11,17);x.stroke();},
  men(x,c,a,T){x.strokeStyle=c;x.lineWidth=6;x.lineCap='round';x.lineJoin='round';x.beginPath();x.arc(-6,8,14,0,TAU);x.stroke();x.beginPath();x.moveTo(4,-2);x.lineTo(23,-21);x.moveTo(9,-22);x.lineTo(23.5,-21.5);x.lineTo(23,-7);x.stroke();},
  genius(x,c,a,T){for(let i=0;i<7;i++){const q=Math.PI+i*Math.PI/6;x.strokeStyle=c;x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(Math.cos(q)*23,-8+Math.sin(q)*23);x.lineTo(Math.cos(q)*29,-8+Math.sin(q)*29);x.stroke();}T.dot(0,-8,16);T.poly([[-9,4],[9,4],[7,12],[-7,12]]);x.fillStyle=a;x.fillRect(-7,13,14,4);x.fillRect(-5,18.500,10,3.500);T.dot(0,24,3);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.5;x.beginPath();x.moveTo(-5,2);x.lineTo(-3,-8);x.lineTo(0,-3);x.lineTo(3,-8);x.lineTo(5,2);x.stroke();},
  beauty(x,c,a,T){x.fillStyle=a;x.beginPath();x.roundRect(-3.500,6,7,24,3.500);x.fill();x.beginPath();x.ellipse(0,-9,17,20,0,0,TAU);x.fill();x.fillStyle=c;x.beginPath();x.ellipse(0,-9,13,16,0,0,TAU);x.fill();x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(-7,-14);x.lineTo(-1,-20);x.moveTo(-6,-6);x.lineTo(3,-15);x.stroke();},
  lucky(x,c,a,T){x.strokeStyle=c;x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(0,4);x.quadraticCurveTo(4,20,-6,30);x.stroke();for(let i=0;i<4;i++){x.save();x.translate(0,-4);x.rotate(i*Math.PI/2+Math.PI/4);x.fillStyle=c;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-16,-6,-12,-24,0,-15);x.bezierCurveTo(12,-24,16,-6,0,0);x.fill();x.restore();}x.fillStyle=a;T.dot(0,-4,2.6);},
  strong(x,c,a,T){x.fillRect(-18,-2.800,36,5.600);for(const s of [-1,1]){x.fillStyle=c;x.beginPath();x.roundRect(s<0?-29:21,-15,8,30,2.500);x.fill();x.fillStyle=a;x.beginPath();x.roundRect(s<0?-21:16,-10.500,5,21,2);x.fill();}},
  happy(x,c,a,T){T.dot(0,0,25);x.fillStyle=a;T.dot(-9,-6,3.200);T.dot(9,-6,3.200);x.strokeStyle=a;x.lineWidth=3.200;x.lineCap='round';x.beginPath();x.arc(0,1,14,.25,Math.PI-.25);x.stroke();},
  warrior(x,c,a,T){for(const s of [-1,1]){x.save();x.rotate(s*.72);x.fillStyle=c;T.poly([[-3,-26],[0,-33],[3,-26],[3,10],[-3,10]]);x.fillStyle=a;x.fillRect(-10,10,20,3.600);x.fillStyle=c;x.fillRect(-2.200,13.600,4.400,10);T.dot(0,25.500,3);x.restore();}},
  cn(x,c,a,T){for(let i=0;i<3;i++){const w=22+i*13,y=-19+i*11;T.poly([[-w/2-4,y+5],[-w/2+3,y],[w/2-3,y],[w/2+4,y+5]]);x.fillRect(-w/2+2,y+5,w-4,6);}T.dot(0,-22,2.6);x.fillRect(-27,16,54,4);x.fillRect(-31,21,62,4);x.fillStyle=a;x.fillRect(-3,7,6,9);},
  jp(x,c,a,T){T.dot(0,-7,20);x.fillStyle='#1a1a1a';T.poly([[-29,-8],[29,-8],[25,-2],[-25,-2]]);x.fillRect(-21,3,42,4);x.fillRect(-17,-2,5,30);x.fillRect(12,-2,5,30);},
  kr(x,c,a,T){x.rotate(-.55);T.dot(0,0,23);x.fillStyle=a;x.beginPath();x.arc(0,0,23,Math.PI,TAU);x.arc(11.5,0,11.5,0,Math.PI);x.arc(-11.5,0,11.5,0,Math.PI,true);x.fill();},
  in(x,c,a,T){x.fillRect(-28,-12,4,30);x.fillRect(24,-12,4,30);T.dot(-26,-13,3);T.dot(26,-13,3);x.fillRect(-17,-3,34,21);T.dot(0,-8,11);T.dot(-12,-5,4.5);T.dot(12,-5,4.5);x.fillRect(-.8,-27,1.6,9);x.fillRect(-31,18,62,4);x.fillStyle=a;x.beginPath();x.moveTo(-5,18);x.lineTo(-5,8);x.quadraticCurveTo(0,0,5,8);x.lineTo(5,18);x.fill();},
  pk(x,c,a,T){T.crescent(-3,0,22,9,-4,18);T.star(11,-4,8);},
  vn(x,c,a,T){x.beginPath();x.moveTo(0,-18);x.lineTo(30,10);x.quadraticCurveTo(0,20,-30,10);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=.8;for(const k of [-.6,-.2,.2,.6]){x.beginPath();x.moveTo(0,-18);x.lineTo(k*30,13.5-Math.abs(k)*4);x.stroke();}x.strokeStyle=c;x.lineWidth=1.6;x.beginPath();x.moveTo(-14,14);x.quadraticCurveTo(0,34,14,14);x.stroke();},
  th(x,c,a,T){x.fillRect(-25,19,50,5);x.fillRect(-20,13,40,6);x.beginPath();x.moveTo(-15,13);x.quadraticCurveTo(-15,-6,-4,-8);x.lineTo(4,-8);x.quadraticCurveTo(15,-6,15,13);x.fill();T.poly([[-3.5,-8],[0,-32],[3.5,-8]]);x.fillStyle=a;x.fillRect(-15,8,30,2);x.fillRect(-5,-12,10,2);},
  ph(x,c,a,T){T.dot(0,0,11);for(let i=0;i<8;i++){x.save();x.rotate(i*Math.PI/4);T.poly([[-4,-14],[0,-28],[4,-14]]);x.restore();}},
  id(x,c,a,T){for(let i=0;i<4;i++)x.fillRect(-29+i*6.5,16-i*8,58-i*13,7);x.beginPath();x.moveTo(-7,-8);x.quadraticCurveTo(-7,-20,0,-22);x.quadraticCurveTo(7,-20,7,-8);x.fill();x.fillRect(-1,-30,2,9);},
  tr(x,c,a,T){x.beginPath();x.moveTo(-6,14);x.bezierCurveTo(-30,-2,-22,-30,0,-30);x.bezierCurveTo(22,-30,30,-2,6,14);x.closePath();x.fill();x.fillStyle=a;x.beginPath();x.moveTo(-3,13);x.bezierCurveTo(-13,-2,-10,-28,0,-30);x.bezierCurveTo(10,-28,13,-2,3,13);x.closePath();x.globalAlpha=.35;x.fill();x.globalAlpha=1;x.fillStyle=c;x.fillRect(-5,20,10,8);x.strokeStyle=c;x.lineWidth=.9;x.beginPath();x.moveTo(-6,14);x.lineTo(-5,20);x.moveTo(6,14);x.lineTo(5,20);x.stroke();},
  ir(x,c,a,T){x.beginPath();x.moveTo(-12,-26);x.lineTo(12,-26);x.quadraticCurveTo(14,6,28,26);x.lineTo(-28,26);x.quadraticCurveTo(-14,6,-12,-26);x.moveTo(-9,26);x.lineTo(-9,6);x.quadraticCurveTo(-9,-8,0,-14);x.quadraticCurveTo(9,-8,9,6);x.lineTo(9,26);x.closePath();x.fill('evenodd');x.fillStyle=a;x.fillRect(-12,-22,24,2.5);},
  ar(x,c,a,T){x.beginPath();x.ellipse(-2,8,18,9,0,0,TAU);x.fill();T.poly([[12,3],[31,-9],[30,-3],[15,13]]);T.poly([[-9,0],[-2,-11],[5,0]]);T.dot(-2,-12,2.2);T.poly([[-10,16],[6,16],[10,22],[-14,22]]);x.strokeStyle=c;x.lineWidth=2.4;x.beginPath();x.arc(-22,6,7,.6,TAU-.9);x.stroke();x.strokeStyle=a;x.lineWidth=1.2;x.beginPath();x.moveTo(30,-12);x.bezierCurveTo(36,-20,22,-22,28,-30);x.stroke();},
  eg(x,c,a,T){x.fillStyle=a;T.dot(19,-19,6.5);x.fillStyle=c;T.poly([[-6,-22],[25,20],[-31,20]]);T.poly([[16,-2],[31,20],[1,20]]);x.fillStyle='rgba(0,0,0,.25)';T.poly([[-6,-22],[25,20],[4,20]]);T.poly([[16,-2],[31,20],[21,20]]);},
  ng(x,c,a,T){T.poly([[-17,-15],[17,-15],[6,6],[11,26],[-11,26],[-6,6]]);x.fillStyle=a;x.beginPath();x.ellipse(0,-15,17,5.5,0,0,TAU);x.fill();x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=1;x.beginPath();for(let i=0;i<5;i++){x.moveTo(-15+i*7.5,-11);x.lineTo(-5+i*2.5,6);x.lineTo(-11+i*7.5,-11);}x.stroke();x.fillStyle='rgba(0,0,0,.4)';x.fillRect(-7,4.5,14,2.4);},
  et(x,c,a,T){x.beginPath();x.moveTo(-17,-4);x.lineTo(17,-4);x.quadraticCurveTo(17,20,0,20);x.quadraticCurveTo(-17,20,-17,-4);x.fill();x.beginPath();x.ellipse(0,24,23,3,0,0,TAU);x.fill();x.strokeStyle=c;x.lineWidth=3;x.beginPath();x.arc(19,5,6.5,-1.2,1.4);x.stroke();x.strokeStyle=a;x.lineWidth=2;x.lineCap='round';for(const k of [-7,2,11]){x.beginPath();x.moveTo(k-2,-10);x.bezierCurveTo(k+4,-16,k-6,-20,k,-28);x.stroke();}},
  ke(x,c,a,T){x.strokeStyle='#f3efe6';x.lineWidth=2.2;x.lineCap='round';for(const s of [-1,1]){x.beginPath();x.moveTo(-26*s,26);x.lineTo(24*s,-24);x.stroke();x.fillStyle='#f3efe6';T.poly([[24*s,-24],[29*s,-31],[20*s,-27]]);T.poly([[24*s,-24],[29*s,-31],[27*s,-20]]);}x.fillStyle=c;x.beginPath();x.moveTo(0,-28);x.quadraticCurveTo(19,-8,0,28);x.quadraticCurveTo(-19,-8,0,-28);x.moveTo(0,-28);x.bezierCurveTo(20,-14,20,14,0,28);x.bezierCurveTo(-20,14,-20,-14,0,-28);x.fill();x.fillStyle='#f3efe6';x.beginPath();x.ellipse(0,0,3.6,13,0,0,TAU);x.fill();x.fillStyle=a;T.dot(0,-19,2.4);T.dot(0,19,2.4);},
  gb(x,c,a,T){x.fillRect(-8,-10,16,36);x.fillRect(-10.5,-24,21,15);T.poly([[-10,-24],[10,-24],[1.2,-38],[-1.2,-38]]);x.fillRect(-13,26,26,3.5);x.fillStyle=a;T.dot(0,-16.5,5.6);x.fillStyle=c;T.dot(0,-16.5,4);x.strokeStyle=a;x.lineWidth=1;x.beginPath();x.moveTo(0,-16.5);x.lineTo(0,-19.5);x.moveTo(0,-16.5);x.lineTo(2.4,-15.6);x.stroke();x.fillStyle='rgba(0,0,0,.3)';for(let i=0;i<4;i++)x.fillRect(-5.5+i*3,-4,1.4,26);},
  fr(x,c,a,T){x.beginPath();x.moveTo(-1.8,-32);x.lineTo(1.8,-32);x.quadraticCurveTo(4,2,20,28);x.lineTo(11,28);x.quadraticCurveTo(0,6,-11,28);x.lineTo(-20,28);x.quadraticCurveTo(-4,2,-1.8,-32);x.fill();x.fillRect(-7,-9,14,2.6);x.fillRect(-11.5,7,23,3.2);x.fillRect(-.6,-38,1.2,7);},
  de(x,c,a,T){x.fillRect(-29,-12,58,7);x.fillRect(-25,-16,50,4);x.fillRect(-7,-25,14,9);T.poly([[-4,-25],[0,-31],[4,-25]]);for(let i=0;i<6;i++)x.fillRect(-27+i*9.9,-5,4.5,25);x.fillRect(-31,20,62,4.5);},
  it(x,c,a,T){x.rotate(.1);x.fillRect(-10,-20,20,44);x.fillRect(-8,-28,16,8);x.fillStyle='rgba(0,0,0,.3)';for(let j=0;j<6;j++)for(let i=0;i<4;i++){x.beginPath();x.moveTo(-8.4+i*4.4,-13+j*7+4.6);x.lineTo(-8.4+i*4.4,-13+j*7+1.6);x.arc(-7+i*4.4,-13+j*7+1.6,1.4,Math.PI,0);x.lineTo(-5.6+i*4.4,-13+j*7+4.6);x.fill();}x.rotate(-.1);x.fillStyle=a;x.fillRect(-28,24,56,3);},
  es(x,c,a,T){x.rotate(.62);T.dot(0,13,13);T.dot(0,-2,9.5);x.fillRect(-2.4,-30,4.8,24);x.fillRect(-4,-37,8,8);x.fillStyle='rgba(0,0,0,.45)';T.dot(0,5,4);x.fillRect(-5,17,10,2.2);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.5;for(const k of [-1.2,0,1.2]){x.beginPath();x.moveTo(k,-30);x.lineTo(k,18);x.stroke();}},
  gr(x,c,a,T){x.strokeStyle=c;x.lineWidth=2.6;for(const s of [-1,1]){x.beginPath();x.moveTo(4*s,-21);x.quadraticCurveTo(17*s,-22,11*s,-6);x.stroke();}x.beginPath();x.moveTo(-6,-27);x.lineTo(6,-27);x.lineTo(4.5,-17);x.bezierCurveTo(19,-10,16,14,4,22);x.lineTo(7,28);x.lineTo(-7,28);x.lineTo(-4,22);x.bezierCurveTo(-16,14,-19,-10,-4.5,-17);x.closePath();x.fill();x.fillStyle=a;x.globalAlpha=.55;x.fillRect(-13,-3,26,2);x.fillRect(-13,3,26,2);x.globalAlpha=1;},
  ru(x,c,a,T){x.fillRect(-5.5,-6,11,30);x.fillRect(-20,4,8,20);x.fillRect(12,4,8,20);x.fillRect(-27,24,54,4);T.onion(0,-10,8.5);x.fillRect(-.7,-34,1.4,7);x.fillStyle=a;T.onion(-16,1,6);T.onion(16,1,6);},
  us(x,c,a,T){T.poly([[-4,6],[4,6],[2.6,30],[-2.6,30]]);T.poly([[-13,-3],[13,-3],[7,7],[-7,7]]);x.fillRect(-14,-6,28,3.4);x.fillStyle=a;x.beginPath();x.moveTo(0,-34);x.bezierCurveTo(4,-24,13,-20,9,-9);x.bezierCurveTo(8,-6,-8,-6,-9,-9);x.bezierCurveTo(-12,-17,-4,-18,-4,-25);x.bezierCurveTo(-2,-23,-1,-28,0,-34);x.fill();},
  mx(x,c,a,T){x.beginPath();x.roundRect(-5.5,-28,11,54,5.5);x.fill();x.strokeStyle=c;x.lineWidth=8;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(-5,8);x.lineTo(-18,8);x.lineTo(-18,-8);x.moveTo(5,0);x.lineTo(18,0);x.lineTo(18,-17);x.stroke();x.fillStyle=a;T.dot(0,-29,3);T.dot(18,-21,2.4);x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(0,27,24,2.6,0,0,TAU);x.fill();},
  br(x,c,a,T){x.fillStyle=a;x.beginPath();x.moveTo(-31,30);x.quadraticCurveTo(0,6,31,30);x.fill();x.fillStyle=c;T.dot(0,-24,4.2);x.fillRect(-29,-17,58,5.6);T.poly([[-6,-17],[6,-17],[8.5,19],[-8.5,19]]);},
  pe(x,c,a,T){x.beginPath();x.roundRect(-18,0,28,13,5);x.fill();x.fillRect(-16,10,4,17);x.fillRect(-9,10,3.6,16);x.fillRect(0,10,3.6,16);x.fillRect(5.5,10,4,17);x.beginPath();x.roundRect(4,-22,7.5,28,3);x.fill();x.beginPath();x.roundRect(4,-28,15,8,3.4);x.fill();T.poly([[5,-27],[6.5,-35],[9.5,-27]]);T.dot(-18.5,3,3);x.fillStyle=a;x.fillRect(-12,0,15,7.5);x.fillStyle='rgba(0,0,0,.4)';T.dot(14.5,-25,1);},
  au(x,c,a,T){const sail=(px,h)=>{x.beginPath();x.moveTo(px,18);x.quadraticCurveTo(px-3,18-h*.95,px+h*.6,18-h);x.quadraticCurveTo(px+h*.42,18-h*.35,px+h*.8,18);x.closePath();x.fill();};sail(-30,22);sail(-17,34);sail(2,25);sail(14,15);x.fillRect(-31,18,62,4);x.strokeStyle=a;x.lineWidth=1.5;x.lineCap='round';x.beginPath();for(let i=0;i<4;i++){x.moveTo(-28+i*15,28);x.quadraticCurveTo(-24+i*15,24.5,-20+i*15,28);}x.stroke();},
  africa(x,c,a,T){x.fillStyle=a;T.dot(13,-13,11);x.fillStyle=c;T.poly([[-2.5,26],[2.5,26],[3.5,-2],[-3.5,-2]]);x.strokeStyle=c;x.lineWidth=2.4;x.lineCap='round';x.beginPath();x.moveTo(0,6);x.lineTo(-14,-8);x.moveTo(0,4);x.lineTo(14,-6);x.stroke();x.beginPath();x.ellipse(0,-9,28,7,0,0,TAU);x.fill();x.beginPath();x.ellipse(-9,-15,13,5,0,0,TAU);x.fill();x.fillRect(-31,26,62,2.4);},
  asia(x,c,a,T){x.fillStyle=a;x.beginPath();x.ellipse(0,20,29,6,0,0,TAU);x.fill();const petal=(r,l,w,col)=>{x.save();x.rotate(r);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-w,-l*.4,-w*.7,-l*.8,0,-l);x.bezierCurveTo(w*.7,-l*.8,w,-l*.4,0,0);x.fill();x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=.6;x.stroke();x.restore();};x.translate(0,19);for(const r of [-1.25,1.25])petal(r,27,9,c);for(const r of [-.7,.7])petal(r,33,10,c);petal(0,38,11,c);},
  europe(x,c,a,T){T.poly([[-9,28],[9,28],[5,-6],[-5,-6]]);T.dot(0,-8,6);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(-2.5,18,5,10);x.fillStyle=a;x.translate(0,-8);x.rotate(.42);for(let i=0;i<4;i++){x.rotate(Math.PI/2);T.poly([[2,-1.2],[27,-1.2],[27,5.5],[6,5.5]]);x.fillRect(0,-1.2,27,1.6);}T.dot(0,0,2.4);},
  americas(x,c,a,T){x.beginPath();x.ellipse(0,-5,9.5,24,0,0,TAU);x.fill();x.fillStyle='rgba(0,0,0,.2)';for(let j=0;j<9;j++)for(let i=0;i<3;i++)T.dot(-5+i*5+(j%2?2.2:0)*.4,-24+j*5,.9);x.fillStyle=a;for(const s of [-1,1]){x.beginPath();x.moveTo(0,30);x.quadraticCurveTo(-25*s,16,-15*s,-12);x.quadraticCurveTo(-9*s,10,0,30);x.fill();}},
  oceania(x,c,a,T){x.beginPath();x.moveTo(-26,22);x.quadraticCurveTo(-2,6,24,22);x.fill();x.strokeStyle=c;x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(-4,14);x.quadraticCurveTo(-6,-6,4,-16);x.stroke();x.lineWidth=2.6;for(const [ex,ey,cx2,cy2] of [[24,-12,16,-26],[-16,-12,-8,-26],[22,-24,12,-30],[-8,-28,0,-26],[10,-2,14,-14]]){x.beginPath();x.moveTo(4,-16);x.quadraticCurveTo(cx2,cy2,ex,ey);x.stroke();}x.strokeStyle=a;x.lineWidth=1.6;x.beginPath();for(let i=0;i<4;i++){x.moveTo(-30+i*16,28);x.quadraticCurveTo(-26+i*16,24.5,-22+i*16,28);}x.stroke();},
};
function paintNation(ctx,look){
  const [ground,c,,a]=PACK_ART[look.base],cx=52,cy=look.foil?68:62;
  const T={
    poly(p){ctx.beginPath();p.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.fill();},
    dot(px,py,r){ctx.beginPath();ctx.arc(px,py,r,0,TAU);ctx.fill();},
    star(px,py,r){ctx.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,k=i%2?r*.42:r;ctx.lineTo(px+Math.cos(q)*k,py+Math.sin(q)*k);}ctx.closePath();ctx.fill();},
    crescent(px,py,R,dx,dy,r){ctx.save();ctx.beginPath();ctx.rect(-60,-60,120,120);ctx.arc(px+dx,py+dy,r,0,TAU,true);ctx.clip('evenodd');T.dot(px,py,R);ctx.restore();},
    onion(px,py,r){ctx.beginPath();ctx.moveTo(px,py-2.3*r);ctx.bezierCurveTo(px+.3*r,py-1.3*r,px+1.45*r,py-.8*r,px+.8*r,py+.4*r);ctx.lineTo(px-.8*r,py+.4*r);ctx.bezierCurveTo(px-1.45*r,py-.8*r,px-.3*r,py-1.3*r,px,py-2.3*r);ctx.fill();},
  };
  if(look.foil){ // on foil the picture sits in a medallion of the country's own colour
    ctx.save();ctx.shadowColor='rgba(0,0,30,.45)';ctx.shadowBlur=6;ctx.shadowOffsetY=2;const g=ctx.createRadialGradient(cx-8,cy-10,3,cx,cy,33);g.addColorStop(0,shade(ground,.14));g.addColorStop(1,shade(ground,-.22));ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,31,0,TAU);ctx.fill();ctx.restore();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,31,0,TAU);ctx.stroke();
  }else{const glow=ctx.createRadialGradient(cx,cy,4,cx,cy,44);glow.addColorStop(0,'rgba(255,255,255,.2)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,14,104,100);}
  ctx.save();ctx.translate(cx,cy);const k=look.foil?.74:1.06;ctx.scale(k,k);
  if(!look.foil){ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=3;ctx.shadowOffsetY=1.5;}
  ctx.fillStyle=c;ctx.strokeStyle=c;ctx.lineJoin='round';
  NATION_ICONS[look.base](ctx,c,a,T);
  ctx.restore();
}
function paintEraIcon(ctx,era,c){
  const cx=52,cy=62;ctx.fillStyle=c;ctx.strokeStyle=c;ctx.lineWidth=2;ctx.lineJoin='round';ctx.lineCap='round';
  const glow=ctx.createRadialGradient(cx,cy,4,cx,cy,40);glow.addColorStop(0,rgba(c,.3));glow.addColorStop(1,rgba(c,0));ctx.fillStyle=glow;ctx.fillRect(0,18,104,90);ctx.fillStyle=c;
  if(era==='ancient'){ // a fire on crossed logs
    ctx.beginPath();ctx.moveTo(cx,cy-30);ctx.bezierCurveTo(cx+8,cy-18,cx+20,cy-10,cx+16,cy+6);ctx.bezierCurveTo(cx+14,cy+17,cx-14,cy+17,cx-16,cy+6);ctx.bezierCurveTo(cx-19,cy-4,cx-9,cy-8,cx-8,cy-18);ctx.bezierCurveTo(cx-4,cy-14,cx-2,cy-22,cx,cy-30);ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.moveTo(cx,cy-10);ctx.bezierCurveTo(cx+9,cy-2,cx+8,cy+12,cx,cy+12);ctx.bezierCurveTo(cx-8,cy+12,cx-7,cy+2,cx,cy-10);ctx.fill();
    ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx-24,cy+16);ctx.lineTo(cx+24,cy+28);ctx.moveTo(cx+24,cy+16);ctx.lineTo(cx-24,cy+28);ctx.stroke();
  }else if(era==='antiquity'){ // a temple front
    ctx.beginPath();ctx.moveTo(cx,cy-30);ctx.lineTo(cx+30,cy-12);ctx.lineTo(cx-30,cy-12);ctx.closePath();ctx.fill();
    ctx.fillRect(cx-28,cy-9,56,4);for(let i=0;i<5;i++)ctx.fillRect(cx-25+i*11.5,cy-3,5,24);
    ctx.fillRect(cx-29,cy+22,58,4);ctx.fillRect(cx-33,cy+27,66,4);
  }else if(era==='medieval'){ // a castle
    const tower=(x,w,top)=>{ctx.fillRect(x,top+5,w,cy+30-top-5);for(let i=0;i<3;i++)ctx.fillRect(x+i*(w-4)/2,top,4,6);};
    tower(cx-30,16,cy-26);tower(cx+14,16,cy-26);tower(cx-14,28,cy-8);
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.moveTo(cx-6,cy+30);ctx.lineTo(cx-6,cy+16);ctx.arc(cx,cy+16,6,Math.PI,0);ctx.lineTo(cx+6,cy+30);ctx.fill();
    ctx.fillRect(cx-24,cy-12,4,8);ctx.fillRect(cx+20,cy-12,4,8);
  }else if(era==='earlymodern'){ // a ship under sail
    ctx.beginPath();ctx.moveTo(cx-30,cy+12);ctx.lineTo(cx+32,cy+12);ctx.quadraticCurveTo(cx+24,cy+28,cx+10,cy+28);ctx.lineTo(cx-16,cy+28);ctx.quadraticCurveTo(cx-26,cy+26,cx-30,cy+12);ctx.fill();
    ctx.fillRect(cx-1.5,cy-32,3,44);
    ctx.beginPath();ctx.moveTo(cx+4,cy-30);ctx.quadraticCurveTo(cx+30,cy-12,cx+26,cy+7);ctx.lineTo(cx+4,cy+7);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(cx-4,cy-22);ctx.quadraticCurveTo(cx-24,cy-8,cx-22,cy+7);ctx.lineTo(cx-4,cy+7);ctx.closePath();ctx.fill();
    ctx.lineWidth=1.6;ctx.beginPath();for(let i=0;i<3;i++){ctx.moveTo(cx-36+i*24,cy+34);ctx.quadraticCurveTo(cx-30+i*24,cy+30,cx-24+i*24,cy+34);}ctx.stroke();
  }else{ // a skyline
    const b=[[cx-32,cy-2,12],[cx-18,cy-22,13],[cx-3,cy-10,11],[cx+10,cy-30,12],[cx+24,cy+2,10]];
    for(const [x,top,w] of b)ctx.fillRect(x,top,w,cy+30-top);
    ctx.fillRect(cx+15.2,cy-38,1.6,9);
    ctx.fillStyle='rgba(0,0,0,.4)';for(const [x,top,w] of b)for(let y=top+4;y<cy+26;y+=6)for(let k=0;k<2;k++)ctx.fillRect(x+2.2+k*(w-6.4),y,2,3);
  }
}
function paintJewel(ctx,name){
  const cx=52,cy=62,dark=name==='gold'?'#3a2206':'#1e0b45',rim=name==='gold'?'#ffe9a0':'#e9d2ff';
  ctx.save();ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=6;ctx.shadowOffsetY=2;
  const d=ctx.createRadialGradient(cx-8,cy-10,2,cx,cy,30);d.addColorStop(0,shade(dark,.25));d.addColorStop(1,dark);ctx.fillStyle=d;ctx.beginPath();ctx.arc(cx,cy,29,0,TAU);ctx.fill();ctx.restore();
  ctx.strokeStyle=rim;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,29,0,TAU);ctx.stroke();ctx.lineWidth=.4;ctx.beginPath();ctx.arc(cx,cy,25.6,0,TAU);ctx.stroke();
  if(name==='gold'){ // crown
    const g=ctx.createLinearGradient(0,cy-18,0,cy+16);g.addColorStop(0,'#fff3b8');g.addColorStop(.5,'#f5c64e');g.addColorStop(1,'#c9891a');ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(cx-19,cy+10);ctx.lineTo(cx-21,cy-10);ctx.lineTo(cx-10,cy);ctx.lineTo(cx,cy-17);ctx.lineTo(cx+10,cy);ctx.lineTo(cx+21,cy-10);ctx.lineTo(cx+19,cy+10);ctx.closePath();ctx.fill();
    ctx.fillRect(cx-19,cy+12,38,4.5);
    for(const [x,y] of [[cx-21,cy-11],[cx,cy-18],[cx+21,cy-11]]){ctx.beginPath();ctx.arc(x,y,2.6,0,TAU);ctx.fill();}
    ctx.fillStyle='#d7263d';ctx.beginPath();ctx.arc(cx,cy+3,2.6,0,TAU);ctx.fill();ctx.fillStyle='#2f7bff';for(const x of [cx-10,cx+10]){ctx.beginPath();ctx.arc(x,cy+5,1.8,0,TAU);ctx.fill();}
  }else if(name==='superRare'){ // a cut gem
    const P=[[cx-10,cy-16],[cx+10,cy-16],[cx+20,cy-5],[cx,cy+20],[cx-20,cy-5]],F=[['#ffffff','#d9b8ff',[0,1,5]],['#c79bff','#8a4df0',[1,2,5]],['#9a5cf5','#5a22c0',[2,3,5]],['#b98cff','#6a30d0',[3,4,5]],['#f1e2ff','#b98cff',[4,0,5]]],Q=[...P,[cx,cy-5]];
    for(const [a,b,idx] of F){const g=ctx.createLinearGradient(cx-20,cy-16,cx+20,cy+20);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.beginPath();idx.forEach((i,k)=>k?ctx.lineTo(...Q[i]):ctx.moveTo(...Q[i]));ctx.closePath();ctx.fill();}
    ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=.5;ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.stroke();
  }else{ // ten cards: a fan and the number
    for(const [a,c] of [[-.42,'#8a55e0'],[-.14,'#b888f8'],[.14,'#d9b8ff'],[.42,'#f7e8ff']]){ctx.save();ctx.translate(cx,cy+16);ctx.rotate(a);ctx.fillStyle=c;ctx.strokeStyle='#2a0d5e';ctx.lineWidth=.6;ctx.beginPath();ctx.roundRect(-7,-33,14,20,1.6);ctx.fill();ctx.stroke();ctx.restore();}
    ctx.font='750 17px Archive,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=2.4;ctx.strokeStyle='#1e0b45';ctx.strokeText('×10',cx,cy+10);ctx.fillStyle='#ffe9a0';ctx.fillText('×10',cx,cy+10);ctx.textAlign='left';ctx.textBaseline='alphabetic';
  }
}
const FAMOUS_REGION_EMBLEMS={
  europe:'M-7 2L-5-2-2-4-3-7 1-11 4-9 3-5 6-7 10-5 9 0 6 1 5 4 2 3 1 8-2 5-4 7-8 5Z M-8-5L-7-9-5-6-6-3Z',
  asia:'M-11-4L-7-7-2-6 1-9 7-8 11-5 8-2 7 2 4 5 2 3 4 8 2 9-2 3-4 7-8 4-11 1Z M8 3L10 0 11 2 9 5Z',
  americas:'M-10-9L-4-11 3-9 6-11 9-8 5-6 3-2-1 0 2 2 2 4-2 2-6-2-8-5Z M2 3L7 3 10 6 7 9 5 11 3 10 3 7 1 5Z',
};
function paintFamousEmblem(ctx,kind){
  const gold=kind.shelf==='gold',rim=gold?'#fff0b1':'#ebd7ff',ink=gold?'#4a2c05':'#2a0d5e';
  ctx.save();ctx.translate(52,63);
  const field=ctx.createRadialGradient(-8,-11,3,0,0,30);
  field.addColorStop(0,gold?'#9b5815':'#6938a3');field.addColorStop(1,ink);
  ctx.fillStyle=field;ctx.strokeStyle=rim;ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(0,0,29,0,TAU);ctx.fill();ctx.stroke();
  ctx.lineWidth=.55;ctx.beginPath();ctx.arc(0,0,25.8,0,TAU);ctx.stroke();
  const relief=ctx.createLinearGradient(-12,-19,13,20);
  relief.addColorStop(0,'#ffffff');relief.addColorStop(.44,rim);relief.addColorStop(1,gold?'#cd8c35':'#a171e8');
  ctx.fillStyle=relief;
  ctx.beginPath();
  ctx.moveTo(-16,18);ctx.quadraticCurveTo(-14,12,-6,9);ctx.lineTo(-5,3);
  ctx.bezierCurveTo(-12,0,-13,-12,-7,-17);ctx.bezierCurveTo(-2,-22,7,-19,9,-13);
  ctx.lineTo(10,-7);ctx.lineTo(14,-3);ctx.lineTo(11,-1);ctx.lineTo(10,3);
  ctx.quadraticCurveTo(9,5,5,4);ctx.lineTo(5,10);ctx.quadraticCurveTo(14,12,17,18);
  ctx.closePath();ctx.fill();
  ctx.fillStyle=ink;ctx.beginPath();ctx.arc(7,-8,1,0,TAU);ctx.fill();
  ctx.fillStyle=rim;
  if(kind.region){
    ctx.fillStyle=ink;ctx.beginPath();ctx.arc(22,16,12.5,0,TAU);ctx.fill();ctx.stroke();
    ctx.translate(22,16);ctx.scale(.82,.82);ctx.fillStyle=rim;
    ctx.fill(new Path2D(FAMOUS_REGION_EMBLEMS[kind.region]));
  }else if(gold){
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      for(let i=0;i<5;i++){
        const angle=.55+i*.25;
        const x=22*Math.sin(angle),y=22*Math.cos(angle);
        ctx.beginPath();ctx.ellipse(x,y,1.15,3.25,angle-.6,0,TAU);ctx.fill();
      }
      ctx.restore();
    }
  }else{
    for(const x of [-19,19]){
      ctx.beginPath();ctx.moveTo(x,-9);ctx.lineTo(x+3,-5);ctx.lineTo(x,-1);ctx.lineTo(x-3,-5);ctx.closePath();ctx.fill();
    }
  }
  ctx.restore();
}
function paintFamousTitle(ctx,title,ink,back){
  const words=title.split(/\s+/),lines=[title];
  let size=8.5;
  ctx.font=`750 ${size}px Archive,sans-serif`;
  if(ctx.measureText(title).width>84&&words.length>1){
    let best=Infinity;
    for(let split=1;split<words.length;split++){
      const first=words.slice(0,split).join(' '),second=words.slice(split).join(' ');
      const width=Math.max(ctx.measureText(first).width,ctx.measureText(second).width);
      if(width<best){best=width;lines.splice(0,lines.length,first,second);}
    }
  }
  const width=Math.max(...lines.map(line=>ctx.measureText(line).width));
  if(width>84){size*=84/width;ctx.font=`750 ${size}px Archive,sans-serif`;}
  const center=back?77:106;
  if(!back){
    const w=Math.min(width,84)+10;
    ctx.fillStyle=rgba(ink,.93);ctx.strokeStyle='#ffffffbf';ctx.lineWidth=.5;
    ctx.beginPath();ctx.roundRect(52-w/2,96,w,21,4);ctx.fill();ctx.stroke();
  }
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=back?ink:'#ffffff';
  lines.forEach((line,i)=>ctx.fillText(line,52,center+(i-(lines.length-1)/2)*10));
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
}
function paintLabel(canvas,back,flatGlobe,packKey=pack3d.packKey){
  const ctx=canvas.getContext('2d'),s=canvas.width/104,look=packLook(packKey),{name:kindName,kind,family,foil}=look;
  ctx.setTransform(s,0,0,s,0,0);
  if(foil)paintFoil(ctx,104,150,foil,back?11:7);
  else if(family==='symbol')paintPattern(ctx,104,150,kindName);
  else if(family==='nation')paintGround(ctx,104,150,PACK_ART[look.base][0],shade(PACK_ART[look.base][0],-.32));
  else if(family==='era')paintGround(ctx,104,150,ERA_ART[look.base][0],ERA_ART[look.base][1]);
  else paintSpace(ctx,104,150,back?11:7,kind.sky??kindName);
  const edge=foil?rgba(FOILS[foil][1],.62):'rgba(4,5,24,.4)',line=foil?'rgba(255,255,255,.9)':'rgba(225,232,255,.7)';
  for(const y of [0,137]){ctx.fillStyle=edge;ctx.fillRect(0,y,104,13);}
  ctx.fillStyle=line;ctx.fillRect(0,13,104,.35);ctx.fillRect(0,136.65,104,.35);
  ctx.textBaseline='alphabetic';
  if(foil){ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=.9;ctx.strokeRect(4.5,17.5,95,115);ctx.strokeStyle=rgba(FOILS[foil][1],.5);ctx.lineWidth=.35;ctx.strokeRect(6.3,19.3,91.4,111.4);}
  if(back){
    ctx.strokeStyle=line;ctx.lineWidth=.35;if(!foil)ctx.strokeRect(8,24,88,104);
    if(kind.famous)paintFamousTitle(ctx,tr(kind.name),FOILS[foil][1],true);
    else{ctx.fillStyle=foil?FOILS[foil][1]:'#ffffff';ctx.font='750 7px Archive,sans-serif';spacedText(ctx,tr(kind.name),52,78,2);}
    return;
  }
  if(family==='symbol')paintSymbol(ctx,kindName);
  else if(family==='nation')paintNation(ctx,look);
  else if(family==='era')paintEraIcon(ctx,look.base,ERA_ART[look.base][2]);
  else if(family==='jewel')paintJewel(ctx,kindName);
  else if(family==='famous')paintFamousEmblem(ctx,kind);
  else{let g=ctx.createRadialGradient(52,64.6,22,52,64.6,32);g.addColorStop(0,'rgba(120,190,255,.6)');g.addColorStop(1,'rgba(120,190,255,0)');ctx.fillStyle=g;ctx.fillRect(0,20,104,100);
    if(foil){ctx.fillStyle='#0a1638';ctx.beginPath();ctx.arc(52,64.6,26.5,0,TAU);ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.2;ctx.stroke();}}
  if(flatGlobe&&family==='globe'){ctx.save();ctx.setTransform(1,0,0,1,0,0);drawGlobe2D(ctx,52*s,64.6*s,23.9*s,kind.lon===null?1.9:kind.lon*Math.PI/180);ctx.restore();}
  // name plate
  const title=tr(kind.name),count=tr(packCards(packKey)+'张');
  if(kind.famous)paintFamousTitle(ctx,title,FOILS[foil][1],false);
  else{
    const n=[...title].length;let size=n<=3?12:n===4?10.5:n===5?9:7.6,sp=n<=3?1.4:.5;
    ctx.font=`750 ${size}px Archive,sans-serif`;let tw=ctx.measureText(title).width+(n-1)*sp;
    while(tw>86&&size>5){size*=.92;sp=0;ctx.font=`750 ${size}px Archive,sans-serif`;tw=ctx.measureText(title).width;} // longer names in other languages
    ctx.fillStyle=foil?rgba(FOILS[foil][1],.86):'rgba(6,6,26,.5)';ctx.beginPath();ctx.roundRect(52-tw/2-5,100,tw+10,15,3);ctx.fill();
    if(foil){ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=.4;ctx.stroke();}
    ctx.fillStyle='#ffffff';ctx.textAlign='left';{let x=52-tw/2;for(const ch of title){ctx.fillText(ch,x,107.5+size*.36);x+=ctx.measureText(ch).width+sp;}}
  }
  // how many cards
  ctx.font='750 7px Archive,sans-serif';const cw=ctx.measureText(count).width+6;
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.roundRect(98-cw,17,cw,10.5,2.4);ctx.fill();
  ctx.fillStyle=foil?FOILS[foil][1]:'#1a1830';ctx.fillText(count,101-cw,25);
  paintTierRow(ctx,52,123.5,packTiers(packKey),kind.famous?1.65:1);
}

/* ---------- optimized 3D foil shader (analytic normal, single-pass height derivatives) ---------- */
const PACK_VS = `
attribute vec3 aP;
uniform mat3 uM;uniform float uTear,uPass,uFly,uAspect,uKappa,uScale;
varying vec2 vUV;varying float vSide,vTheta;
const float HH=1.4423;const float V0=.118;
float pillow(vec2 uv){float x=abs(uv.x*2.-1.);float fu=pow(max(1.-x*x*x,0.),.7);float gv=smoothstep(.085,.22,uv.y)*smoothstep(.915,.78,uv.y);return .17*fu*gv+.004;}
void main(){
  vec2 uv=aP.xy;
  vec3 p=vec3(uv.x*2.-1.,(1.-2.*uv.y)*HH,aP.z*pillow(uv));
  float th=0.;
  if(uPass>.5){
    float px=uTear*2.-1.,yl=(1.-2.*V0)*HH,d=max(0.,px-p.x),k=max(uKappa,.001),h=p.y-yl;
    th=k*d;
    if(d>0.){p.xy=vec2(px,yl)+vec2(-sin(th)/k,(1.-cos(th))/k)+h*vec2(sin(th),cos(th));p.z+=d*.24;}
    p.xy+=uFly*vec2(1.5,2.4);p.z+=uFly*.9;
  }
  vTheta=th;vUV=uv;vSide=aP.z;
  vec3 q=uM*(p*uScale);
  float w=9.-q.z;
  gl_Position=vec4(q.x*4.333/uAspect,q.y*4.333,-q.z*.3,w);
}`;

// Single-pass analytic gradient replaces 4x finite-difference height() calls (~70% less GPU ALU per pixel)
const PACK_FS = `
precision highp float;
uniform sampler2D uTex,uTexB,uTexE;uniform mat3 uM;uniform float uTear,uPass,uTime,uAlpha,uSpin;uniform vec3 uGlow;
varying vec2 vUV;varying float vSide,vTheta;
const float HH=1.4423;const float V0=.118;
float tri(float x){return abs(fract(x)-.5)*2.;}
vec2 globe(vec2 uv){return (vec2(uv.x*2.-1.,(1.-2.*uv.y)*HH)-vec2(0.,.2))/.46;}
vec2 heightGrad(vec2 uv,float side){
  float ux=uv.x*2.-1.;
  float x=abs(ux);
  float x2=x*x;
  float base=max(1.-x2*x,0.004);
  float fu=pow(base,.7);
  float dfu=-4.2*sign(ux)*x2*pow(base,-.3)*step(x,0.996);
  float t1=clamp((uv.y-.085)/.135,0.,1.);
  float t2=clamp((.915-uv.y)/.135,0.,1.);
  float s1=t1*t1*(3.-2.*t1);
  float s2=t2*t2*(3.-2.*t2);
  float gv=s1*s2;
  float ds1=6.*t1*(1.-t1)/.135;
  float ds2=-6.*t2*(1.-t2)/.135;
  float dgv=ds1*s2+s1*ds2;
  float dhu=.17*dfu*gv;
  float dhv=.17*fu*dgv;

  float seal=1.-smoothstep(.083,.092,uv.y)*smoothstep(.917,.908,uv.y);
  dhu+=seal*1.43*cos(uv.x*276.46);

  float dS=min(abs(uv.y-.09),abs(uv.y-.91));
  float crEnv=(1.-seal)*.0024*exp(-dS*11.);
  float crCos=cos(uv.x*58.+sin(uv.y*9.)*1.6);
  dhu+=crEnv*58.*crCos;
  dhv+=crEnv*14.4*cos(uv.y*9.)*crCos;

  float wCos=cos(uv.x*7.+uv.y*5.+sin(uv.y*11.)*2.);
  dhu+=.0245*wCos;
  dhv+=.0035*(5.+22.*cos(uv.y*11.))*wCos;

  if(side>0.&&uSpin>-1500.){
    vec2 g=globe(uv);
    float r2=dot(g,g);
    if(r2<1.){
      float invS=inversesqrt(max(1.-r2,0.015));
      dhu+=-.21*g.x*(2./.46)*invS;
      dhv+=-.21*g.y*(-2.*HH/.46)*invS;
    }
  }
  return vec2(dhu*.5,-dhv*.5/HH);
}
void main(){
  vec2 uv=vUV;
  float zz=.011*tri(uv.x*26.);
  if(uv.y<zz||uv.y>1.-zz)discard;
  float jag=V0+.008*(tri(uv.x*23.7)-.5)+.005*(tri(uv.x*61.3+.3)-.5);
  bool strip=uv.y<jag;
  if(uPass<.5){if(strip&&uv.x<uTear)discard;}else{if(!strip||uv.x>uTear)discard;}
  vec2 grad=heightGrad(uv,vSide);
  vec3 N=normalize(vec3(-grad.x,-grad.y,1.));
  if(uPass>.5){float c=cos(vTheta),s=sin(vTheta);N.xy=vec2(N.x*c+N.y*s,-N.x*s+N.y*c);}
  if(vSide<0.)N=-N;
  vec3 Nw=normalize(uM*N);
  bool inner=Nw.z<0.;
  if(inner)Nw=-Nw;
  vec3 alb=vSide>0.?texture2D(uTex,uv).rgb:texture2D(uTexB,vec2(1.-uv.x,uv.y)).rgb;
  vec3 L1=normalize(vec3(-.5,.75,.8)),L2=normalize(vec3(.75,.15,.5)),V=vec3(0.,0.,1.);
  float diff=.5+.5*max(dot(Nw,L1),0.)+.12*max(dot(Nw,L2),0.);
  float sp=pow(max(dot(Nw,normalize(L1+V)),0.),70.)*1.1+pow(max(dot(Nw,normalize(L2+V)),0.),22.)*.22;
  vec3 R=reflect(-V,Nw);
  float env=pow(.5+.5*sin(R.y*7.+R.x*3.5+1.2),7.)*.27+pow(.5+.5*sin(R.x*5.-R.y*2.+3.),10.)*.12;
  float fres=pow(1.-Nw.z,3.);
  vec3 col=alb*diff+(sp+env)*vec3(1.,.97,.92)+fres*vec3(.62,.68,1.)*.38;
  if(vSide>0.){
    vec2 e=globe(uv);float r=length(e);
    if(r<1.&&uSpin>-500.){
      vec3 n=vec3(e,sqrt(1.-r*r));
      vec3 t=vec3(n.x*.917-n.y*.399,n.x*.399+n.y*.917,n.z);
      float a=uSpin<-9.?uTime*.2+1.9:uSpin+.32*sin(uTime*.35);
      vec3 q=vec3(t.x*cos(a)+t.z*sin(a),t.y,-t.x*sin(a)+t.z*cos(a));
      vec3 tex=texture2D(uTexE,vec2(atan(q.x,q.z)/6.2832+.5,.5-asin(clamp(q.y,-1.,1.))/3.1416)).rgb;
      vec3 Ns=normalize(uM*n);if(Ns.z<0.)Ns=-Ns;
      float day=smoothstep(-.3,.55,dot(Ns,L1));
      float sea=step(tex.r*1.45,tex.b)*step(tex.g,tex.b);
      vec3 ec=tex*(.26+.9*day)+sea*pow(max(dot(Ns,normalize(L1+V)),0.),34.)*.7+pow(max(dot(Ns,normalize(L1+V)),0.),120.)*.5;
      ec=mix(ec,vec3(.5,.76,1.),pow(1.-Ns.z,2.3)*.8);
      col=mix(col,ec,smoothstep(1.,.965,r));
    }
  }
  if(inner)col=vec3(.74,.76,.9)*(.3+.45*diff)+uGlow*.75+sp*.3;
  float edge=smoothstep(.0055,.0,abs(uv.y-jag))*step(uv.x,uTear+.004);
  col=mix(col,vec3(.96,.95,1.),edge*.85);
  gl_FragColor=vec4(col*uAlpha,uAlpha);
}`;

function cachePut(map,key,value,limit,dispose){if(map.has(key))map.delete(key);map.set(key,value);while(map.size>limit){const k=map.keys().next().value;const old=map.get(k);map.delete(k);if(dispose)dispose(old);}return value;}
function cacheGet(map,key){if(!map.has(key))return undefined;const v=map.get(key);map.delete(key);map.set(key,v);return v;}

function buildPackMesh(nu, nv) {
  const verts = new Float32Array(2 * nu * nv * 6 * 3);
  let p = 0;
  for (const side of [1, -1]) {
    for (let j = 0; j < nv; j++) {
      const v0 = j / nv, v1 = (j + 1) / nv;
      for (let i = 0; i < nu; i++) {
        const u0 = i / nu, u1 = (i + 1) / nu;
        verts[p++]=u0;verts[p++]=v0;verts[p++]=side;
        verts[p++]=u1;verts[p++]=v0;verts[p++]=side;
        verts[p++]=u1;verts[p++]=v1;verts[p++]=side;
        verts[p++]=u0;verts[p++]=v0;verts[p++]=side;
        verts[p++]=u1;verts[p++]=v1;verts[p++]=side;
        verts[p++]=u0;verts[p++]=v1;verts[p++]=side;
      }
    }
  }
  return verts;
}

const pack3d = { packKey:'base:1', ok:false, gl:null, face:0, spin:1, fly:0, flyStart:0, glow:[.5,.55,.8], last:0, raf:0, timer:0, count:0, active:0, resting:false };

function initPack3d() {
  const canvas = byId('pack3d');
  pack3d.canvas = canvas;
  if (!Perf.useWebGL) {
    pack3d.ok = false;
    return false;
  }
  try {
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: !Perf.isEco,
      premultipliedAlpha: true,
      powerPreference: Perf.isEco ? 'low-power' : 'default',
    });
    if (!gl) return false;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, PACK_VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, PACK_FS));
    gl.bindAttribLocation(prog, 0, 'aP');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const [NU, NV] = Perf.packMesh;
    const verts = buildPackMesh(NU, NV);
    pack3d.count = verts.length / 3;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    pack3d.u = {};
    for (const name of ['uM','uTear','uPass','uFly','uAspect','uKappa','uScale','uTime','uAlpha','uGlow','uTex','uTexB','uTexE','uSpin']) {
      pack3d.u[name] = gl.getUniformLocation(prog, name);
    }
    pack3d.tex = [gl.createTexture(), gl.createTexture(), gl.createTexture()];
    gl.uniform1i(pack3d.u.uTex, 0);
    gl.uniform1i(pack3d.u.uTexB, 1);
    gl.uniform1i(pack3d.u.uTexE, 2);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, pack3d.tex[2]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintEarth());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    pack3d.gl = gl;
    pack3d.ok = true;
    paintPackTextures();
    if (!canvas._recoverBound) {
      canvas._recoverBound = true;
      canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        pack3d.ok = false;
        showPackFallback();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        if (Perf.useWebGL && initPack3d()) {
          hidePackFallback();
          wakePack();
        }
      });
    }
    return true;
  } catch (error) {
    pack3d.ok = false;
    return false;
  }
}

const packLabels = new Map();
function packLabelPair(key) {
  let pair = cacheGet(packLabels, key);
  const sz = Perf.packLabelSize;
  if (!pair || pair[0].width !== sz) {
    pair = [false, true].map(back => {
      const c = document.createElement('canvas');
      c.width = c.height = sz;
      paintLabelSquare(c, back, key);
      return c;
    });
    cachePut(packLabels, key, pair, Perf.isEco ? 3 : 6);
  }
  return pair;
}

let labelWarmTimer = 0;
function warmPackLabels(keys) {
  clearTimeout(labelWarmTimer);
  if (document.hidden || !Perf.useWebGL || Perf.isEco) return;
  const warm = [pack3d.packKey, ...keys.filter(k => k !== pack3d.packKey)].slice(0, 3);
  const next = () => {
    if (document.hidden || activeScreen !== 'home') return;
    if (opening || grip || swapping || chestBusy || dialog.open || performance.now() < miniInputUntil) {
      labelWarmTimer = setTimeout(next, 320);
      return;
    }
    const key = warm.find(k => !packLabels.has(k));
    if (key) {
      packLabelPair(key);
      labelWarmTimer = setTimeout(next, 240);
    }
  };
  labelWarmTimer = setTimeout(next, 1200);
}

function uploadPackTexture(gl, tex, source) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

function paintPackTextures() {
  if (!pack3d.ok || !Perf.useWebGL) {
    if (pack3d.fallback || !Perf.useWebGL) showPackFallback();
    return;
  }
  const gl = pack3d.gl, pair = packLabelPair(pack3d.packKey);
  [false, true].forEach((_, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    uploadPackTexture(gl, pack3d.tex[i], pair[i]);
  });
}

function paintLabelSquare(square, back, key = pack3d.packKey) {
  const label = document.createElement('canvas');
  label.width = Math.round(square.width * .8125);
  label.height = Math.round(square.width * 1.171875);
  paintLabel(label, back, false, key);
  square.getContext('2d').drawImage(label, 0, 0, square.width, square.height);
}

function showPackFallback() {
  const c = byId('pack3d');
  if (!pack3d.fallback) {
    const img = document.createElement('img');
    img.className = 'pack-fallback';
    img.alt = '';
    c.insertAdjacentElement('afterend', img);
    pack3d.fallback = img;
  }
  pack3d.canvas = c;
  pack3d.fallback.src = packThumb(pack3d.packKey);
  pack3d.fallback.hidden = false;
  c.style.visibility = 'hidden';
}

function hidePackFallback() {
  if (pack3d.fallback) {
    pack3d.fallback.remove();
    pack3d.fallback = null;
  }
  byId('pack3d').style.visibility = '';
}

function sizePack3d() {
  if (!pack3d.ok) return;
  const c = pack3d.canvas, dpr = Perf.dpr();
  const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
  if (w && h && (c.width !== w || c.height !== h)) {
    c.width = w;
    c.height = h;
  }
}

function drawPack3d(now, snapRest = false) {
  const gl = pack3d.gl, u = pack3d.u, c = pack3d.canvas;
  sizePack3d();
  if (!c.width || !c.height) return;
  const t = now / 1000;
  const dt = Math.min(.05, Math.max(0, (now - pack3d.last) / 1000));
  pack3d.last = now;
  const still = motion.matches || snapRest;
  const target = grip || progress > 0 || opening ? 1 : 0;
  pack3d.face += (target - pack3d.face) * (still ? 1 : 1 - Math.exp(-dt * 11));
  pack3d.spin *= still ? 0 : Math.exp(-dt * 3.4);
  if (pack3d.spin < .001) pack3d.spin = 0;
  const loose = 1 - pack3d.face;
  const yaw = (still ? 0 : .44 * Math.sin(t * .85)) * loose - 6.2 * pack3d.spin * pack3d.spin;
  const pitch = (still ? -.05 : .09 * Math.sin(t * .6 + 1) - .05) * loose;
  const roll = -.07 * loose;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
  const m = [cy*cz+sy*sx*sz, cx*sz, -sy*cz+cy*sx*sz, -cy*sz+sy*sx*cz, cx*cz, sy*sz+cy*sx*cz, sy*cx, -sx, cy*cx];
  pack3d.fly = pack3d.flyStart ? Math.min(1, Math.pow((now - pack3d.flyStart) / 430, 1.4)) : 0;
  gl.viewport(0, 0, c.width, c.height);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix3fv(u.uM, false, m);
  gl.uniform1f(u.uAspect, c.width / c.height);
  gl.uniform1f(u.uTear, progress);
  gl.uniform1f(u.uKappa, .55 + 1.25 * progress);
  gl.uniform1f(u.uScale, 1 - .45 * pack3d.spin);
  gl.uniform1f(u.uTime, t);
  gl.uniform1f(u.uSpin, packSpin(pack3d.packKey));
  const shine = Math.min(1, progress * 3);
  gl.uniform3f(u.uGlow, pack3d.glow[0] * shine, pack3d.glow[1] * shine, pack3d.glow[2] * shine);
  gl.uniform1f(u.uPass, 0);
  gl.uniform1f(u.uFly, 0);
  gl.uniform1f(u.uAlpha, 1);
  gl.drawArrays(gl.TRIANGLES, 0, pack3d.count);
  if (progress > 0 && pack3d.fly < 1) {
    gl.uniform1f(u.uPass, 1);
    gl.uniform1f(u.uFly, pack3d.fly);
    gl.uniform1f(u.uAlpha, 1 - pack3d.fly);
    gl.drawArrays(gl.TRIANGLES, 0, pack3d.count);
  }
}

/* light and motes pouring out of the torn mouth, drawn behind the pack */
const MOUTH_COLORS = [['#c9d3e6','#e6ecf6','#a9b7d0'],['#2f7bff','#6fb0ff','#9ccbff'],['#8b4dff','#b98cff','#ff6fd0'],['#ff9f0a','#ffc93c','#ff7a1a'],['#ff3d7f','#ff9f0a','#ffd60a','#22d39a','#2f9bff','#a855f7']];
let motes = [], moteLast = 0, moteBurst = 0;

function drawMouthLight(now) {
  const c = byId('ribbons'), ctx = c.getContext('2d'), dpr = Perf.dpr();
  const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, c.clientWidth, c.clientHeight);
  const dt = Math.min(.05, Math.max(0, (now - moteLast) / 1000));
  moteLast = now;
  if (motion.matches || (progress <= 0 && !motes.length)) return;
  const box = c.getBoundingClientRect(), pr = pouch.getBoundingClientRect();
  const colors = MOUTH_COLORS[glowTier()], burst = pack3d.flyStart ? Math.min(1, (now - pack3d.flyStart) / 420) : 0, eb = 1 - Math.pow(1 - burst, 3);
  const x0 = pr.x - box.x + pr.width * .04, x1 = pr.x - box.x + pr.width * Math.max(.1, progress * .97), y = pr.y - box.y + pr.height * .135;
  if (progress > 0) {
    const shine = Math.min(1, progress * 3) * (1 - burst * .5), rays = Perf.isEco ? 7 : 11, span = x1 - x0;
    for (let i = 0; i < rays; i++) {
      const f = (i + .5) / rays, bx = x0 + span * f, color = colors[i % colors.length];
      const angle = -Math.PI / 2 + (f - .5) * (.55 + eb * 1.5) + Math.sin(now * .0014 + i * 2.1) * .07;
      const length = pr.height * (.3 + .55 * progress) * (1 + .25 * Math.sin(now * .003 + i * 1.7)) + eb * innerHeight * .9;
      const dx = Math.cos(angle), dy = Math.sin(angle), near = span / rays * .6, far = near + length * (.07 + eb * .05);
      const g = ctx.createLinearGradient(bx, y, bx + dx * length, y + dy * length);
      g.addColorStop(0, rgba(color, .62 * shine));
      g.addColorStop(.35, rgba(color, .3 * shine));
      g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx + dy * near, y - dx * near);
      ctx.lineTo(bx + dx * length + dy * far, y + dy * length - dx * far);
      ctx.lineTo(bx + dx * length - dy * far, y + dy * length + dx * far);
      ctx.lineTo(bx - dy * near, y + dx * near);
      ctx.closePath();
      ctx.fill();
    }
    const cxm = (x0 + x1) / 2, glow = ctx.createRadialGradient(cxm, y, 0, cxm, y, span * .7 + 20);
    glow.addColorStop(0, `rgba(255,255,255,${.9 * shine})`);
    glow.addColorStop(.3, rgba(colors[0], .5 * shine));
    glow.addColorStop(1, rgba(colors[0], 0));
    ctx.fillStyle = glow;
    ctx.fillRect(x0 - 60, y - 70, span + 120, 110);
    let spawn = dt * (30 + 90 * progress) * (grip || opening ? 1 : .4) * Perf.particleScale;
    if (pack3d.flyStart && moteBurst !== pack3d.flyStart) {
      moteBurst = pack3d.flyStart;
      spawn += Math.round(90 * Perf.particleScale);
    }
    for (let n = Math.floor(spawn) + (Math.random() < spawn % 1 ? 1 : 0); n > 0; n--) {
      const fast = !!pack3d.flyStart, a = -Math.PI / 2 + (Math.random() - .5) * (fast ? 2.2 : 1), v = (fast ? 260 : 70) + Math.random() * (fast ? 620 : 170);
      motes.push({ x: x0 + Math.random() * span, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: .5 + Math.random() * .9, size: 1.2 + Math.random() * 3.4, color: colors[Math.floor(Math.random() * colors.length)], star: Math.random() < .22 });
    }
  }
  const moteCap = Perf.isLite ? 45 : Perf.isEco ? 80 : 200;
  motes = motes.filter(m => (m.age += dt) < m.life);
  if (motes.length > moteCap) motes.splice(0, motes.length - moteCap);
  const damp = Math.exp(-1.6 * dt);
  for (const m of motes) {
    m.vx *= damp;
    m.vy = m.vy * damp + 60 * dt;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    const t = m.age / m.life, alpha = t < .15 ? t / .15 : 1 - (t - .15) / .85, r = m.size * (1.2 - .5 * t);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = m.color;
    ctx.beginPath();
    if (m.star) {
      const k = r * 2.4;
      ctx.moveTo(m.x, m.y - k);
      ctx.quadraticCurveTo(m.x, m.y, m.x + k, m.y);
      ctx.quadraticCurveTo(m.x, m.y, m.x, m.y + k);
      ctx.quadraticCurveTo(m.x, m.y, m.x - k, m.y);
      ctx.quadraticCurveTo(m.x, m.y, m.x, m.y - k);
    } else ctx.arc(m.x, m.y, r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function stopPackLoop() {
  if (pack3d.raf) { cancelAnimationFrame(pack3d.raf); pack3d.raf = 0; }
  if (pack3d.timer) { clearTimeout(pack3d.timer); pack3d.timer = 0; }
}

function packFrame(now) {
  pack3d.raf = 0;
  if (activeScreen !== 'home' || document.hidden) return;
  const activeMotion = progress > 0 || !!grip || motes.length > 0 || pack3d.spin > 0 || pack3d.flyStart > 0 || stage.classList.contains('opening') || stage.classList.contains('swapping') || (pack3d.face > .01 && pack3d.face < .99);
  if (activeMotion) {
    pack3d.active = now;
    pack3d.resting = false;
    stage?.classList.remove('resting');
  }
  const idleFor = now - (pack3d.active || now);
  const shouldSleep = !activeMotion && (motion.matches || idleFor >= Perf.idleSleepMs);

  if (pack3d.ok && Perf.useWebGL && !stage.classList.contains('swapping')) {
    drawPack3d(now, shouldSleep && Perf.isEco);
  }
  if (progress > 0 || motes.length || pack3d.mouthDirty) {
    drawMouthLight(now);
    pack3d.mouthDirty = progress > 0 || motes.length > 0;
  }

  // True zero-GPU idle sleep: stop WebGL completely once resting; CSS float handles subtle motion for free!
  if (shouldSleep) {
    pack3d.resting = true;
    stage?.classList.add('resting');
    return;
  }

  if (activeMotion) {
    pack3d.raf = requestAnimationFrame(packFrame);
  } else {
    // Sleep the JS main thread between gentle sway ticks instead of spinning 60/120Hz rAF
    pack3d.timer = setTimeout(() => {
      pack3d.timer = 0;
      if (activeScreen === 'home' && !document.hidden) pack3d.raf = requestAnimationFrame(packFrame);
    }, Perf.idleFrameGapMs);
  }
}

function wakePack() {
  pack3d.active = performance.now();
  pack3d.resting = false;
  stage?.classList.remove('resting');
  if (activeScreen !== 'home' || document.hidden) return;
  if (pack3d.timer) { clearTimeout(pack3d.timer); pack3d.timer = 0; }
  if (!pack3d.raf) pack3d.raf = requestAnimationFrame(packFrame);
}

// Flat pictures of a pack's front, for fallback / lite mode / CSS swap flights.
const packThumbs = new Map();
function packThumb(key) {
  if (!packThumbs.has(key)) {
    const c = document.createElement('canvas');
    c.width = Perf.isEco ? 234 : 312;
    c.height = Perf.isEco ? 338 : 450;
    paintLabel(c, false, true, key);
    cachePut(packThumbs, key, c.toDataURL(), Perf.isEco ? 16 : 36);
  }
  return packThumbs.get(key);
}

/* Small packs (tray, market): rendered once each and cached as 2D bitmaps (zero continuous GPU cost). */
const miniPack = { ok: false, items: new Set(), tex: new Map(), raf: 0, W: 240, H: 320 };
function initMiniPack() {
  if (!Perf.useWebGL) { miniPack.ok = false; return false; }
  if (miniPack.tried) return miniPack.ok;
  miniPack.tried = true;
  try {
    const canvas = miniPack.canvas || document.createElement('canvas');
    miniPack.W = Perf.isEco ? 196 : 260;
    miniPack.H = Perf.isEco ? 260 : 346;
    canvas.width = miniPack.W;
    canvas.height = miniPack.H;
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: !Perf.isEco,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'low-power',
    });
    if (!gl) return false;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, PACK_VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, PACK_FS));
    gl.bindAttribLocation(prog, 0, 'aP');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const [NU, NV] = Perf.miniMesh;
    const verts = buildPackMesh(NU, NV);
    miniPack.count = verts.length / 3;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    miniPack.u = {};
    for (const name of ['uM','uTear','uPass','uFly','uAspect','uKappa','uScale','uTime','uAlpha','uGlow','uTex','uTexB','uTexE','uSpin']) {
      miniPack.u[name] = gl.getUniformLocation(prog, name);
    }
    gl.uniform1i(miniPack.u.uTex, 0);
    gl.uniform1i(miniPack.u.uTexB, 1);
    gl.uniform1i(miniPack.u.uTexE, 2);
    const earth = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, earth);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintEarth());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    Object.assign(miniPack, { ok: true, gl, canvas });
    if (!canvas._recoverBound) {
      canvas._recoverBound = true;
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); miniPack.ok = false; miniPack.tex.clear(); });
      canvas.addEventListener('webglcontextrestored', () => {
        miniPack.tried = false;
        miniPack.ok = false;
        miniPack.tex.clear();
        if (initMiniPack()) {
          for (const item of miniPack.items) if (item.fallback || !item.drawnAt) item.drawnAt = 0;
          kickMini();
        }
      });
    }
    return true;
  } catch (error) {
    miniPack.ok = false;
    return false;
  }
}

function miniTextures(key) {
  if (miniPack.tex.has(key)) return cacheGet(miniPack.tex, key);
  const gl = miniPack.gl, sz = Perf.isEco ? 256 : 512;
  const pair = [false, true].map(back => {
    const c = document.createElement('canvas');
    c.width = c.height = sz;
    paintLabelSquare(c, back, key);
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    uploadPackTexture(gl, t, c);
    return t;
  });
  cachePut(miniPack.tex, key, pair, Perf.isEco ? 6 : 14, old => old.forEach(t => gl.deleteTexture(t)));
  return pair;
}

function drawMini(item, now) {
  const gl = miniPack.gl, u = miniPack.u, t = now / 1000, ph = item.phase, still = motion.matches;
  const [front, back] = miniTextures(item.key);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, front);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, back);
  const yaw = still ? 0 : .38 * Math.sin(t * .8 + ph), pitch = still ? -.05 : .08 * Math.sin(t * .55 + ph * 1.7) - .05, roll = item.roll;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
  gl.viewport(0, 0, miniPack.W, miniPack.H);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix3fv(u.uM, false, [cy*cz+sy*sx*sz, cx*sz, -sy*cz+cy*sx*sz, -cy*sz+sy*sx*cz, cx*cz, sy*sz+cy*sx*cz, sy*cx, -sx, cy*cx]);
  gl.uniform1f(u.uAspect, miniPack.W / miniPack.H);
  gl.uniform1f(u.uTear, 0);
  gl.uniform1f(u.uKappa, .55);
  gl.uniform1f(u.uScale, 1.32);
  gl.uniform1f(u.uTime, t + ph * 3);
  gl.uniform3f(u.uGlow, 0, 0, 0);
  gl.uniform1f(u.uPass, 0);
  gl.uniform1f(u.uFly, 0);
  gl.uniform1f(u.uAlpha, 1);
  gl.uniform1f(u.uSpin, packSpin(item.key));
  gl.drawArrays(gl.TRIANGLES, 0, miniPack.count);
  const c = item.canvas, ctx = item.ctx, mdpr = Math.min(2, Perf.dpr(1.5));
  const tw = Math.max(1, Math.round(c.clientWidth * mdpr)), th = Math.max(1, Math.round(c.clientHeight * mdpr));
  if (c.width !== tw || c.height !== th) { c.width = tw; c.height = th; }
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.drawImage(miniPack.canvas, 0, 0, c.width, c.height);
  const keep = document.createElement('canvas');
  keep.width = c.width;
  keep.height = c.height;
  keep.getContext('2d').drawImage(c, 0, 0);
  cachePut(miniCache, item.key + '|' + item.phase + '|' + c.width, keep, Perf.isEco ? 20 : 48);
}

const miniSeen = new WeakMap();
const miniWatch = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      for (const e of entries) miniSeen.set(e.target, e.isIntersecting);
      kickMini();
    })
  : null;
const miniCache = new Map();
let miniInputUntil = 0, miniInputTimer = 0;
for (const event of ['touchstart','touchend','pointerdown','pointerup']) {
  document.addEventListener(event, () => { miniInputUntil = performance.now() + 140; }, { capture: true, passive: true });
}

function kickMini() {
  if (!miniPack.raf && miniPack.items.size && !document.hidden) miniPack.raf = requestAnimationFrame(miniLoop);
}

function miniLoop() {
  miniPack.raf = 0;
  let left = false, rendered = 0, more = false;
  const mdpr = Math.min(2, Perf.dpr(1.5));
  for (const item of [...miniPack.items]) {
    if (!item.canvas.isConnected) { miniPack.items.delete(item); miniWatch?.unobserve(item.canvas); continue; }
    const c = item.canvas;
    if (c.closest('[hidden]')) continue;
    if (miniSeen.get(c) === false) { left = true; continue; }
    const w = Math.round(c.clientWidth * mdpr);
    if (item.drawnAt === w && w) continue;
    if (c.offsetParent === null || !w) { left = true; continue; }
    if (performance.now() < miniInputUntil) {
      clearTimeout(miniInputTimer);
      miniInputTimer = setTimeout(kickMini, Math.ceil(miniInputUntil - performance.now()) + 1);
      continue;
    }
    const kept = cacheGet(miniCache, item.key + '|' + item.phase + '|' + w);
    if (kept) {
      const h = Math.round(c.clientHeight * mdpr);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      item.ctx.clearRect(0, 0, c.width, c.height);
      item.ctx.drawImage(kept, 0, 0);
      item.fallback = false;
    } else if (rendered >= (Perf.isEco ? 1 : 2)) {
      more = true;
      continue;
    } else {
      rendered++;
      if (Perf.useWebGL && !miniPack.tried) initMiniPack();
      if (Perf.useWebGL && miniPack.ok && !miniPack.gl.isContextLost()) {
        drawMini(item, (item.phase * 1.3 + .6) * 1000);
        item.fallback = false;
      } else {
        const img = new Image(), key = item.key, h = Math.round(c.clientHeight * mdpr);
        item.fallback = true;
        img.onload = () => {
          if (c.isConnected && item.key === key && key === c.dataset.mini && item.fallback) {
            if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
            item.ctx.clearRect(0, 0, c.width, c.height);
            item.ctx.drawImage(img, c.width * .10, c.height * .05, c.width * .8, c.height * .9);
          }
        };
        img.src = packThumb(key);
      }
    }
    item.drawnAt = w;
  }
  if (more) kickMini();
  if (left && !miniWatch && !document.hidden) {
    clearTimeout(miniPack.retry);
    miniPack.retry = setTimeout(kickMini, 400);
  }
}

document.addEventListener('visibilitychange', kickMini);
addEventListener('resize', kickMini);

function unmountMiniPack(canvas) {
  if (!canvas) return;
  for (const item of miniPack.items) {
    if (item.canvas === canvas) { miniPack.items.delete(item); miniWatch?.unobserve(canvas); break; }
  }
}

function mountMiniPack(canvas, key, phase = 0, roll = 0) {
  miniPack.items.add({ canvas, ctx: canvas.getContext('2d'), key, phase, roll });
  miniWatch?.observe(canvas);
  canvas.classList.add('mini-sway');
  canvas.style.setProperty('--ph', (-phase * 1.7 % 5).toFixed(2) + 's');
  if (!miniPack.raf) miniPack.raf = requestAnimationFrame(miniLoop);
}

/* ---------- Single shared WebGL overlay (replaces 3 separate full-screen WebGL contexts!) ---------- */
/* On Eco/Lite modes, pack swaps & chest flights use zero-WebGL GPU-composited CSS transforms. */
const swap3d = { overlay: null, busy: false };

function getSharedOverlay() {
  if (!Perf.useWebGLOverlays) return null;
  if (swap3d.overlay !== null) return swap3d.overlay || null;
  const canvas = document.createElement('canvas');
  canvas.className = 'swap-layer';
  canvas.hidden = true;
  document.body.appendChild(canvas);
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: !Perf.isEco,
    premultipliedAlpha: true,
    powerPreference: Perf.isEco ? 'low-power' : 'default',
  });
  if (!gl) { canvas.remove(); swap3d.overlay = false; return null; }
  try {
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, PACK_VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, PACK_FS));
    gl.bindAttribLocation(prog, 0, 'aP');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const [NU, NV] = Perf.packMesh;
    const verts = buildPackMesh(NU, NV);
    const count = verts.length / 3;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const u = {};
    for (const name of ['uM','uTear','uPass','uFly','uAspect','uKappa','uScale','uTime','uAlpha','uGlow','uTex','uTexB','uTexE','uSpin']) {
      u[name] = gl.getUniformLocation(prog, name);
    }
    gl.uniform1i(u.uTex, 0);
    gl.uniform1i(u.uTexB, 1);
    gl.uniform1i(u.uTexE, 2);
    const earth = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, earth);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintEarth());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    const slotTex = [
      { key: null, tex: [gl.createTexture(), gl.createTexture()] },
      { key: null, tex: [gl.createTexture(), gl.createTexture()] },
    ];
    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      if (typeof cancelChestFlights === 'function') cancelChestFlights();
      swap3d.finish?.();
      canvas.remove();
      swap3d.overlay = null;
      if (typeof chestFx !== 'undefined') chestFx.layer = null;
    });
    swap3d.overlay = { canvas, gl, u, count, slotTex };
    return swap3d.overlay;
  } catch (error) {
    canvas.remove();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    swap3d.overlay = false;
    return null;
  }
}

function swapSlotTex(L, slotIndex, key) {
  const slot = L.slotTex[slotIndex];
  if (slot.key === key) return slot.tex;
  const gl = L.gl, pair = packLabelPair(key);
  pair.forEach((c, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    uploadPackTexture(gl, slot.tex[i], c);
  });
  slot.key = key;
  return slot.tex;
}

const bigPose = t => ({ yaw: .44 * Math.sin(t * .85), pitch: .09 * Math.sin(t * .6 + 1) - .05, roll: -.07, scale: 1, time: t });
const miniPose = (t, mini, lift) => ({ yaw: .38 * Math.sin(t * .8 + mini.phase), pitch: .08 * Math.sin(t * .55 + mini.phase * 1.7) - .05, roll: mini.roll, scale: 1.32 + lift * .05, time: t + mini.phase * 3 });

function drawOverlayPack(L, rect, aspect, pose, key, texPair) {
  const { gl, u, canvas, count } = L, dpr = canvas.width / Math.max(1, innerWidth);
  const { yaw, pitch, roll } = pose;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texPair[0]);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texPair[1]);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.viewport(Math.round(rect.x * dpr), Math.round(canvas.height - (rect.y + rect.h) * dpr), Math.max(1, Math.round(rect.w * dpr)), Math.max(1, Math.round(rect.h * dpr)));
  gl.uniformMatrix3fv(u.uM, false, [cy*cz+sy*sx*sz, cx*sz, -sy*cz+cy*sx*sz, -cy*sz+sy*sx*cz, cx*cz, sy*sz+cy*sx*cz, sy*cx, -sx, cy*cx]);
  gl.uniform1f(u.uAspect, aspect);
  gl.uniform1f(u.uTear, 0);
  gl.uniform1f(u.uKappa, .55);
  gl.uniform1f(u.uScale, pose.scale);
  gl.uniform1f(u.uTime, pose.time);
  gl.uniform3f(u.uGlow, 0, 0, 0);
  gl.uniform1f(u.uPass, 0);
  gl.uniform1f(u.uFly, 0);
  gl.uniform1f(u.uAlpha, 1);
  gl.uniform1f(u.uSpin, packSpin(key));
  gl.drawArrays(gl.TRIANGLES, 0, count);
}

// Fast zero-WebGL CSS swap animation for Eco/Lite modes
function runPackSwapCss({ outKey, inKey, bigCanvas, trayRect, onStart, onEnd }) {
  const big = bigCanvas.getBoundingClientRect();
  const makeFlyer = (key, from, to, side) => {
    const img = document.createElement('img');
    img.className = 'pack-flyer';
    img.alt = '';
    img.src = packThumb(key);
    img.style.left = from.x + 'px';
    img.style.top = from.y + 'px';
    img.style.width = from.w + 'px';
    img.style.height = from.h + 'px';
    document.body.appendChild(img);
    const dx = to.x - from.x, dy = to.y - from.y;
    const sx = to.w / Math.max(1, from.w), sy = to.h / Math.max(1, from.h);
    const anim = img.animate([
      { transform: 'translate3d(0,0,0) scale(1,1) rotate(0deg)' },
      { offset: .5, transform: `translate3d(${dx * .5 + side}px,${dy * .5}px,0) scale(${(1 + sx) * .5},${(1 + sy) * .5}) rotate(${side > 0 ? 8 : -8}deg)` },
      { transform: `translate3d(${dx}px,${dy}px,0) scale(${sx},${sy}) rotate(0deg)` },
    ], { duration: 420, easing: 'cubic-bezier(.22,.78,.28,1)', fill: 'forwards' });
    return { img, anim };
  };
  const bigBox = { x: big.x + big.width * .18, y: big.y + big.height * .12, w: big.width * .64, h: big.height * .76 };
  const trayBox = { x: trayRect.x, y: trayRect.y, w: trayRect.width, h: trayRect.height };
  const side = Math.min(54, innerWidth * .12);
  swap3d.busy = true;
  onStart();
  const a = makeFlyer(outKey, bigBox, trayBox, -side);
  const b = makeFlyer(inKey, trayBox, bigBox, side);
  const finish = () => {
    if (!swap3d.busy) return;
    swap3d.busy = false;
    swap3d.finish = null;
    try { a.anim.cancel(); b.anim.cancel(); } catch {}
    a.img.remove();
    b.img.remove();
    onEnd();
  };
  swap3d.finish = finish;
  Promise.all([a.anim.finished, b.anim.finished]).then(finish, finish);
  return true;
}

function runPackSwap({ outKey, inKey, bigCanvas, trayCanvas, trayRect, fromMini, toMini, onStart, onEnd }) {
  if (!Perf.useWebGLOverlays) {
    return runPackSwapCss({ outKey, inKey, bigCanvas, trayRect, onStart, onEnd });
  }
  const L = getSharedOverlay();
  if (!L) return runPackSwapCss({ outKey, inKey, bigCanvas, trayRect, onStart, onEnd });
  swap3d.busy = true;
  const finish = () => {
    if (!swap3d.busy) return;
    swap3d.busy = false;
    swap3d.finish = null;
    if (!chestFx?.flights?.length) {
      L.canvas.hidden = true;
      L.canvas.width = L.canvas.height = 1;
    }
    onEnd();
  };
  swap3d.finish = finish;
  let outTex, inTex;
  try {
    outTex = swapSlotTex(L, 0, outKey);
    inTex = swapSlotTex(L, 1, inKey);
  } catch (e) { finish(); return false; }
  const dpr = Perf.dpr();
  const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (L.canvas.width !== w || L.canvas.height !== h) { L.canvas.width = w; L.canvas.height = h; }
  const start = performance.now(), total = swap3d.total || 680;
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const box = r => ({ x: r.x, y: r.y, w: r.width, h: r.height });
  const lerpRect = (a, b, e, side) => ({
    x: a.x + (b.x - a.x) * e + Math.sin(Math.PI * e) * side,
    y: a.y + (b.y - a.y) * e,
    w: a.w + (b.w - a.w) * e,
    h: a.h + (b.h - a.h) * e,
  });
  const lerpPose = (a, b, e, turn) => ({
    yaw: a.yaw + (b.yaw - a.yaw) * e + turn * Math.PI * 2 * e,
    pitch: a.pitch + (b.pitch - a.pitch) * e,
    roll: a.roll + (b.roll - a.roll) * e,
    scale: a.scale + (b.scale - a.scale) * e,
    time: a.time + (b.time - a.time) * e,
  });
  let started = false;
  const frame = now => {
    if (swap3d.finish !== finish) return;
    if (activeScreen !== 'home' || document.hidden || L.gl.isContextLost()) { finish(); return; }
    try {
      const T = swap3d.forceT ?? Math.min(1, (performance.now() - start) / total), e = ease(T), t = now / 1000;
      const big = box(bigCanvas.getBoundingClientRect()), bigAspect = big.w / big.h, tray = box(trayCanvas.getBoundingClientRect());
      const side = Math.min(90, innerWidth * .18);
      L.gl.viewport(0, 0, L.canvas.width, L.canvas.height);
      L.gl.clear(L.gl.COLOR_BUFFER_BIT | L.gl.DEPTH_BUFFER_BIT);
      drawOverlayPack(L, lerpRect(big, tray, e, -side), bigAspect + (.75 - bigAspect) * e, lerpPose(bigPose(t), miniPose(t, toMini, 0), e, -1), outKey, outTex);
      drawOverlayPack(L, lerpRect(box(trayRect), big, e, side), .75 + (bigAspect - .75) * e, lerpPose(miniPose(t, fromMini, 0), bigPose(t), e, 1), inKey, inTex);
      if (!started) { started = true; L.canvas.hidden = false; onStart(); }
      if (T < 1) { requestAnimationFrame(frame); return; }
      finish();
    } catch (e) { console.warn('Pack swap interrupted', e); finish(); }
  };
  requestAnimationFrame(frame);
  return true;
}

document.addEventListener('perfmodechange', () => {
  earthCanvas = null;
  packLabels.clear();
  packThumbs.clear();
  miniCache.clear();
  stopPackLoop();
  if (!Perf.useWebGL) {
    showPackFallback();
  } else {
    hidePackFallback();
    if (!pack3d.ok) initPack3d();
    else { paintPackTextures(); sizePack3d(); }
    wakePack();
  }
  for (const item of miniPack.items) item.drawnAt = 0;
  kickMini();
});

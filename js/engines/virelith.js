// Virelith — Living Currents (extracted from VIRELITH.html)
// Pure art engine: no UI, no DOM, no download code. Original was a 900x1200
// (3:4) canvas. Aspect: W/H are the frame riverWidth/height, pixel parameters
// scale by S=shortEdge/900, positions/extents use W and H separately, and
// field counts (strata, streams, trees, branches, contours, microcells,
// filaments, eddies) scale by long/short so density per short-edge square
// is constant. At 1:1 S and every count are exactly as before.
(function () {
'use strict';
const palettes={
p1:{name:'Night · Kiwi · Soft Ivory',colors:['#222222', '#89E900', '#F2F0E8'],water:['#222222', '#89E900', '#F2F0E8'],land:['#222222', '#89E900', '#F2F0E8']},
p2:{name:'Night · Imperial · Warm Cream',colors:['#000F08', '#FB3640', '#F4E8D8'],water:['#000F08', '#FB3640', '#F4E8D8'],land:['#000F08', '#FB3640', '#F4E8D8']},
p3:{name:'Cyprus · Sand · Muted Gold',colors:['#004643', '#F0EDE5', '#D6A84F'],water:['#004643', '#F0EDE5', '#D6A84F'],land:['#004643', '#F0EDE5', '#D6A84F']},
p4:{name:'Plum · Milk · Dusty Rose',colors:['#381932', '#FFF3E6', '#B87991'],water:['#381932', '#FFF3E6', '#B87991'],land:['#381932', '#FFF3E6', '#B87991']},
p5:{name:'Coffee · Ecru · Deep Forest',colors:['#6F4E37', '#C2B280', '#34483B'],water:['#6F4E37', '#C2B280', '#34483B'],land:['#6F4E37', '#C2B280', '#34483B']},
p6:{name:'Light Almond · Deep Charcoal · Muted Terracotta',colors:['#EEE5DA', '#262424', '#A96F58'],water:['#EEE5DA', '#262424', '#A96F58'],land:['#EEE5DA', '#262424', '#A96F58']},
p7:{name:'Olive Gold · Off White · Charcoal Olive',colors:['#B5B25C', '#F9F9F9', '#34382C'],water:['#B5B25C', '#F9F9F9', '#34382C'],land:['#B5B25C', '#F9F9F9', '#34382C']},
p8:{name:'Paynes Grey · Pearl · Muted Rust',colors:['#536878', '#EAE0C8', '#B66D4A'],water:['#536878', '#EAE0C8', '#B66D4A'],land:['#536878', '#EAE0C8', '#B66D4A']},
p9:{name:'Soft Ivory · Tropical Teal · Deep Navy',colors:['#EFE9E0', '#0F9E99', '#233D4D'],water:['#EFE9E0', '#0F9E99', '#233D4D'],land:['#EFE9E0', '#0F9E99', '#233D4D']},
p10:{name:'Burnt Copper · Sea Mist · Dark Slate Blue',colors:['#A0430A', '#DFE8E6', '#344E5A'],water:['#A0430A', '#DFE8E6', '#344E5A'],land:['#A0430A', '#DFE8E6', '#344E5A']},
p11:{name:'Bright Orange · Deep Olive Green · Warm Cream',colors:['#FBA002', '#313B2F', '#F2E5C4'],water:['#FBA002', '#313B2F', '#F2E5C4'],land:['#FBA002', '#313B2F', '#F2E5C4']},
p12:{name:'Dutch White · Wine · Dusty Rose',colors:['#EFDDBB', '#722F37', '#C58F8D'],water:['#EFDDBB', '#722F37', '#C58F8D'],land:['#EFDDBB', '#722F37', '#C58F8D']},
p13:{name:'Mauve Bark · Dark Amaranth · Pale Blush',colors:['#674C47', '#800F2F', '#D9B6AD'],water:['#674C47', '#800F2F', '#D9B6AD'],land:['#674C47', '#800F2F', '#D9B6AD']},
p14:{name:'Charcoal Brown · Olive Leaf · Parchment',colors:['#241A16', '#464D2D', '#D9CBA3'],water:['#241A16', '#464D2D', '#D9CBA3'],land:['#241A16', '#464D2D', '#D9CBA3']},
p15:{name:'Charcoal Blue · Velvet Purple · Pale Lavender',colors:['#3C474D', '#5C2A6B', '#D9D0E2'],water:['#3C474D', '#5C2A6B', '#D9D0E2'],land:['#3C474D', '#5C2A6B', '#D9D0E2']},
p16:{name:'Black Cherry · Dark Teal · Antique Gold',colors:['#65000B', '#0E4243', '#D1A45C'],water:['#65000B', '#0E4243', '#D1A45C'],land:['#65000B', '#0E4243', '#D1A45C']}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rgb(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function alpha(h,a){const c=rgb(h);return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'}
window.GenesisEngines = window.GenesisEngines || {};
// Families (12). Added 13 Dec 2026 for the 12-family minimum — same flow
// lines, tree islands, contours, microcells and filaments; each new mode
// reshapes the corridor (centreline, width profile, arm offsets) or the
// island layout, and adds its own mapping term to the flow field:
//   Oxbow Meanders — looping meanders with abandoned crescent oxbow lakes
//   Confluence     — two rivers enter at the top and merge mid-frame
//   Alluvial Fan   — a narrow head that spreads into a wide fan downstream
//   Lake Basin     — the river swells into a lake and narrows again
//   Cataracts      — rock bars across the channel pinch it into rapids
//   Sandbar Islands— a few large islands split a broad channel
//   Fault Line     — a fault-controlled river with sharp angular bends
//   Anabranch      — twin channels round a spine of wooded islands
// The original four keep their exact code paths and rng order.
const FAMILY_IDS=['braided','meandering','delta','canyon','oxbow','confluence','fan','lake','cataract','islands','fault','anabranch'], FAMILY_NAMES=['Braided River','Meandering River','Delta','Canyon','Oxbow Meanders','Confluence','Alluvial Fan','Lake Basin','Cataracts','Sandbar Islands','Fault Line','Anabranch'];
const NEW_MODES={oxbow:1,confluence:1,fan:1,lake:1,cataract:1,islands:1,fault:1,anabranch:1};
window.GenesisEngines['virelith'] = {
 id:'virelith', name:'Virelith — Living Currents', supportsExternalPalette:true,
 families:FAMILY_IDS.map((id,i)=>({id:id,name:FAMILY_NAMES[i]})), /* one-per-family export; options.forcePattern = id */
 // density: the original continuous `detail` parameter (0.42-0.98) that drives
 // stream widths/counts, major ribbons, microcells, filaments and eddies.
 // disc: tree-islands are many discs of varying radius; there is no single
 // disc diameter, so disc is honestly false/null.
 traits:{density:true, disc:false},
 render(ctx,width,height,rng,options){
  const W=width,H=height,S=Math.min(width,height)/900;
  const areaFactor=Math.max(W,H)/Math.min(W,H), scaled=n=>Math.round(n*areaFactor);
  const rr=(a,b)=>a+rng()*(b-a), pick=a=>a[Math.floor(rng()*a.length)];
  // Balanced colour deck: shuffled cycle through a colour list so every
  // colour in it is visibly used (instead of uniform random picks that can
  // miss a colour). Distribution stays even; geometry is untouched.
  const decks=new Map();
  const usedColours=new Set();
  function pickCol(arr){
   let d=decks.get(arr);
   if(!d||d.i>=d.list.length){
    const list=[...arr];
    for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const t=list[i];list[i]=list[j];list[j]=t;}
    d={list:list,i:0}; decks.set(arr,d);
   }
   const c=d.list[d.i++]; usedColours.add(c); return c;
  }
  function makeTrees(count,maxSize,ground){
   const trees=[], tries=count*100; 
   for(let i=0;i<tries&&trees.length<count;i++){
    let y=rr(-18*S,H+18*S),x=rr(-18*S,W+18*S);
    // Leave a loose, varied corridor; trees may sit beside or within the river's eventual route.
    const r=rr(4*S,(4+maxSize*5)*S);
    if(trees.every(t=>Math.hypot(t.x-x,t.y-y)>t.r+r+rr(3*S,13*S)))trees.push({x,y,r,seed:rng(),tone:pickCol(ground)});
   }
   return trees;
  }
  // A smooth centreline supplies a broad, top-to-bottom river corridor.
  function centerAt(y,phase,meander,mode){
   const t=y/H, amp=meander*(mode==='canyon'?.48:1.12);
   let x=W*.5+Math.sin(t*5.5+phase)*amp+Math.sin(t*12.7+phase*1.8)*amp*.26+Math.sin(t*2.1+phase*.7)*amp*.65;
   if(mode==='meandering')x=W*.5+Math.sin(t*4.3+phase)*amp*1.6+Math.sin(t*8.5+phase)*amp*.22;
   if(mode==='delta')x=W*.5+Math.sin(t*4+phase)*amp*.8;
   if(mode==='canyon')x=W*.5+Math.sin(t*4+phase)*amp*.5;
   if(NEW_MODES[mode]===1){
    const a2=meander*1.12;
    if(mode==='oxbow')x=W*.5+Math.sin(t*3.4+phase)*a2*1.85+Math.sin(t*10.2+phase*1.3)*a2*.22;
    else if(mode==='confluence'||mode==='lake'||mode==='anabranch')x=W*.5+Math.sin(t*3.6+phase)*a2*.55;
    else if(mode==='fan')x=W*.5+Math.sin(t*2.6+phase)*a2*.35;
    else if(mode==='cataract')x=W*.5+Math.sin(t*4.4+phase)*a2*.7;
    else if(mode==='islands')x=W*.5+Math.sin(t*3+phase)*a2*.5;
    else{const u=t*2.6+phase/6.28;x=W*.5+a2*1.25*(1-4*Math.abs(u-Math.floor(u)-.5))+Math.sin(t*9+phase)*a2*.08;}
   }
   return x;
  }
  // New modes: width profile b(y) and arm offset off(y) of the corridor.
  function widthAt(y){
   const t=y/H;
   if(mode==='fan'){const tc=clamp(t,0,1.05);return .32+2.3*tc*Math.sqrt(tc);}
   if(mode==='lake'){const d=(t-lakeY)/.15;return 1+2.3*Math.exp(-d*d);}
   if(mode==='cataract'){let b=1;for(const c of cataY){const d=(t-c)/.045;b-=.42*Math.exp(-d*d);}return b;}
   if(mode==='confluence')return .55+.45*clamp((t-.2)/.4,0,1);
   if(mode==='islands')return 1.45;
   return 1;
  }
  function armAt(y){
   if(mode==='confluence'){const t=clamp((y/H-.18)/.42,0,1);return W*.25*(1-t*t*(3-2*t));}
   if(mode==='anabranch')return riverWidth*1.5;
   return 0;
  }
  function corridorX(y,u){const c=centerAt(y,phase,meander,mode),a=armAt(y);return c+(a?(u<0?-a:a):0)+u*riverWidth*2.7*widthAt(y)*(a?.55:1);}
  function corridorDistance(x,y,phase,meander){
   if(NEW_MODES[mode]===1){const c=centerAt(y,phase,meander,mode),a=armAt(y);let d=Math.abs(x-c);if(a)d=Math.abs(d-a)+riverWidth*.8;return d/widthAt(y);}
   return Math.abs(x-centerAt(y,phase,meander,mode))}
 // --- Universal palette adapter ---
 // External palette (universal, GENARTLAB palette adjustment): preserve the
 // original ground hierarchy — darkest colour is background 82% of the time,
 // lightest 18% — every remaining colour is used for water/land via deck cycling,
 // so no palette colour is missing. Without an external palette the engine's
 // own 16 three-colour palettes are used exactly as in the original.
 const luminance=hx=>{const c=rgb(hx);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
 let bg,water,land,light,paletteName,paletteColours;
 const externalPalette=(options&&Array.isArray(options.palette)&&options.palette.length)?options.palette:null;
 if(externalPalette){
  const ordered=[...externalPalette].sort((a,c)=>luminance(a)-luminance(c));
  const darkGround=rng()<.82;
  bg=darkGround?ordered[0]:ordered[ordered.length-1];
  const bgIndex=darkGround?0:ordered.length-1;
  const rest=ordered.filter((c,i)=>i!==bgIndex);
  water=rest.length?rest:[bg]; land=water;
  light=darkGround?ordered[ordered.length-1]:ordered[0];
  paletteName=(options&&options.paletteName)||null;
  paletteColours=[...externalPalette];
 }else{
  const paletteKey=pick(Object.keys(palettes));
  const P={key:paletteKey,...palettes[paletteKey]};
  const ordered=[...P.colors].sort((a,c)=>luminance(a)-luminance(c));
  const dark=ordered[0],mid=ordered[1]; light=ordered[2];
  bg=rng()<.18?light:dark;
  water=[mid,light,dark]; land=[mid,dark,light];
  paletteName=P.name; paletteColours=[...P.colors];
 }
const riverWidth=rr(24,76)*S, streamCount=scaled(Math.floor(rr(65,125))), meander=rr(24,105)*1.25*S;
 const detail=rr(.42,.98), treeCount=scaled(Math.floor(rr(24,67))), maxTree=Math.floor(rr(2,8)), branch=rr(.32,.82), clearance=rr(7,22)*S;
 const mode0=pick(FAMILY_IDS), mode=(options&&FAMILY_IDS.indexOf(options.forcePattern)>=0)?options.forcePattern:mode0, phase=rr(0,6.28), showContours=rng()<.72, showFilaments=rng()<.88;
 const isNewMode=NEW_MODES[mode]===1, lakeY=.4+.2*(phase/6.28), cataY=[.28+.05*Math.sin(phase),.55,.8-.04*Math.cos(phase)];
 usedColours.add(bg);usedColours.add(light);ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 // Watershed strata: broad tilted geological bands bleed off every edge
 // behind the river, so the land itself (not a flat ground) fills the frame.
 // Each band is a wavy-edged terrace mixed from a land colour toward the
 // ground; band width, tilt, phase and mix are seeded.
 {
  const tilt=rr(-.32,.32), bw=rr(64,110)*S, ph=rr(0,6.28), diag=Math.hypot(W,H);
  const ux=Math.cos(tilt), uy=Math.sin(tilt), nx=-uy, ny=ux;
  const mix=(hx,t)=>{const a=rgb(bg),b=rgb(hx);return 'rgb('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+')';};
  const nB=Math.ceil(diag/bw)+2;
  for(let i=-1;i<nB;i++){
   const d0=i*bw-diag/2, wob=rr(6,20)*S, wf=rr(.004,.009)/Math.max(S,.001);
   const col=pickCol(land), t=rr(.3,.52);
   ctx.beginPath();
   for(let s=-diag/2;s<=diag/2;s+=Math.max(8*S,diag/48)){
    const d=d0+Math.sin(s*wf+ph+i*1.7)*wob;
    const x=W/2+ux*s+nx*d, y=H/2+uy*s+ny*d;
    if(s===-diag/2)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }
   for(let s=diag/2;s>=-diag/2;s-=Math.max(8*S,diag/48)){
    const d=d0+bw+Math.sin(s*wf+ph+(i+1)*1.7)*wob;
    ctx.lineTo(W/2+ux*s+nx*d,H/2+uy*s+ny*d);
   }
   ctx.closePath();ctx.fillStyle=mix(col,t);ctx.fill();
  }
 }
 // Fine strata filaments over the terraces, running the full width.
 for(let i=0;i<scaled(235);i++){
  const y=rr(-20*S,H+20*S), x=rr(-100*S,W), len=rr(120,420)*S;
  ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+len*.3,y+rr(-28,28)*S,x+len*.7,y+rr(-28,28)*S,x+len,y+rr(-12,12)*S);
  ctx.strokeStyle=alpha(pickCol(land),rr(.12,.3));ctx.lineWidth=Math.max(1,rr(.5,1.6)*S);ctx.stroke();
 }
 // No broad filled underlay: the river is defined by individual flow lines only.
 // This removes the oversized ribbon that ignored the tree-island and branching rules.
 let trees=makeTrees(treeCount,maxTree,land);
 // New modes: island layouts (rng drawn only on these paths).
 if(isNewMode){
  const fits=(x,y,r)=>trees.every(t=>Math.hypot(t.x-x,t.y-y)>t.r+r+6*S);
  const clearOf=(x,y,r)=>{trees=trees.filter(t=>Math.hypot(t.x-x,t.y-y)>t.r+r+(clearance+2)*.5+4*S);};
  if(mode==='islands'){
   const n=scaled(4+Math.floor(rng()*4));
   for(let i=0;i<n;i++){const y=H*(i+.5)/n+rr(-H*.04,H*.04),r=rr(22,44)*S,x=centerAt(y,phase,meander,mode)+rr(-riverWidth*1.6,riverWidth*1.6);clearOf(x,y,r);trees.push({x,y,r,seed:rng(),tone:pickCol(land)});}
  }else if(mode==='cataract'){
   for(const c of cataY){const y=H*c,cx=centerAt(y,phase,meander,mode),half=riverWidth*2.6*widthAt(y)+30*S;let x=cx-half;
    while(x<cx+half){const r=rr(5,11)*S;x+=r;const yy=y+rr(-6,6)*S;clearOf(x,yy,r);trees.push({x,y:yy,r,seed:rng(),tone:pickCol(land)});x+=r+rr(9,20)*S+(clearance+2)*2;}}
  }else if(mode==='anabranch'){
   let y=rr(10,40)*S;while(y<H){const r=rr(9,20)*S,x=centerAt(y,phase,meander,mode)+rr(-6,6)*S;clearOf(x,y,r);trees.push({x,y,r,seed:rng(),tone:pickCol(land)});y+=2*r+rr(18,40)*S;}
  }else if(mode==='lake'){
   const n=scaled(2+Math.floor(rng()*3));for(let i=0;i<n;i++){const y=H*(lakeY+rr(-.06,.06)),r=rr(10,20)*S,x=centerAt(y,phase,meander,mode)+rr(-1,1)*riverWidth*3.5;if(fits(x,y,r)){clearOf(x,y,r);trees.push({x,y,r,seed:rng(),tone:pickCol(land)});}}
  }
 }
 const obstacleGap=clearance+2;
 for(const t of trees){
   ctx.beginPath();ctx.arc(t.x,t.y,t.r+obstacleGap+1*S,0,Math.PI*2);
   ctx.fillStyle=alpha(bg,.5);ctx.fill();
   ctx.strokeStyle=alpha(t.tone,.35);ctx.lineWidth=.8*S;ctx.stroke();
 }
 // Water paths route around each tree's expanded collision disc.
 const cellSize=110*S, treeGrid=new Map();
 function cellKey(cx,cy){return cx+','+cy}
 function addTreeToGrid(t){
   const cx=Math.floor(t.x/cellSize),cy=Math.floor(t.y/cellSize),key=cellKey(cx,cy);
   if(!treeGrid.has(key))treeGrid.set(key,[]);
   treeGrid.get(key).push(t);
 }
 trees.forEach(addTreeToGrid);
 function nearbyTrees(x,y){
   const out=[],cx=Math.floor(x/cellSize),cy=Math.floor(y/cellSize);
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
     const a=treeGrid.get(cellKey(cx+ox,cy+oy));if(a)out.push(...a);
   }
   return out;
 }
 function flowAt(x,y,localPhase){
  const dy=1, baseX=centerAt(y+dy,phase,meander,mode)-centerAt(y,phase,meander,mode);
  let vx=baseX*.72+Math.sin(y*.018/S+localPhase)*.8+Math.sin(x*.012/S+localPhase*1.7)*.28;
  let vy=1.65;
  if(isNewMode){
   // streamline mapping: x = c(y) + s*off(y) + v*b(y)  =>  dx/dy term
   const c0=centerAt(y,phase,meander,mode),a0=armAt(y),s=x<c0?-1:1,b0=widthAt(y),db=(widthAt(y+4*S)-b0)/(4*S),da=(armAt(y+4*S)-a0)/(4*S);
   vx+=(s*da+(x-c0-s*a0)*db/b0)*vy;
   if(mode==='fault')vx+=baseX*.6;
  }
  // Repulsion is smooth at range and hard at the exclusion boundary.
  for(const t of nearbyTrees(x,y)){
   const dx=x-t.x, yy=y-t.y, d=Math.hypot(dx,yy)||.001, min=t.r+obstacleGap;
   const influence=min+38*S;
   if(d<influence){
    const strength=(1-(d-min)/(influence-min));
    const push=strength*strength*2.8;
    vx+=(dx/d)*push*2.2;
    vy+=(yy/d)*push*1.0;
    // Tangential component guides streamlines around rather than directly away from trees.
    const sign=(x-t.x)>0?1:-1;
    vx+=(-yy/d)*strength*.9*sign;
    vy+=(dx/d)*strength*.32*sign;
   }
  }
  return {vx,vy};
 }
 // New modes: map a start offset onto the corridor head.
 function startAt(x){if(!isNewMode)return x;const u=(x-W*.5)/(riverWidth*2.9);return corridorX(0,clamp(u,-1,1));}
 function trace(startX,lineWidth,seedPhase,offset=0){
  let x=startX,y=-4*S,pts=[{x,y}],steps=0;
  while(y<H+5*S&&steps<700*areaFactor){
   const f=flowAt(x,y,seedPhase), mag=Math.hypot(f.vx,f.vy)||1;
   let nx=x+f.vx/mag*3.4*S, ny=y+f.vy/mag*3.4*S;
   // Hard projection: inspect only nearby tree obstacles and keep the path outside each exclusion disc.
   for(let pass=0;pass<2;pass++)for(const t of nearbyTrees(nx,ny)){
    const min=t.r+lineWidth*.5+obstacleGap, dx=nx-t.x,dy=ny-t.y,d=Math.hypot(dx,dy)||.001;
    if(d<min){
     const ux=dx/d,uy=dy/d;
     nx=t.x+ux*min;ny=t.y+uy*min;
     // Nudge downstream around the obstacle to avoid stagnation.
     nx+=(-uy)*.85*S;ny+=Math.max(.45,ux*.25)*S;
    }
   }
   // Avoid sudden sideways jumps from dense obstacle interactions.
   nx=clamp(nx,-12*S,W+12*S);ny=Math.max(y+.25*S,ny);
   x=nx;y=ny;pts.push({x,y});steps++;
  }
  return pts;
 }
 // Water paths use multiple widths and nested lines; all flow downward from the top.
 const streams=[];
 for(let i=0;i<streamCount;i++){
  const x=W*.5+rr(-riverWidth*2.9,riverWidth*2.9);
  const lw=rr(.55,2.8)*(0.45+detail)*S;
  const pts=trace(startAt(x),lw,rr(0,6.28));
  streams.push({pts,lw,col:pickCol(water),a:rr(.2,.72)});
 }
 // The main river's fine filaments are layered in groups for density and a sense of velocity.
 for(let i=0;i<streams.length;i++){
  const s=streams[i];ctx.beginPath();s.pts.forEach((p,j)=>{if(j===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)});
  ctx.strokeStyle=alpha(s.col,s.a);ctx.lineWidth=s.lw;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
 }
 // Larger parallel ribbons ride the current field. These are also traced as collision-aware centre lines.
 const majors=scaled(Math.floor(18+detail*26));
 for(let i=0;i<majors;i++){
  const x=W*.5+rr(-riverWidth*2.3,riverWidth*2.3), lw=rr(3,10)*(riverWidth/(42*S))*S;
  const pts=trace(startAt(x),lw,rr(0,6.28));
  ctx.beginPath();pts.forEach((p,j)=>{if(j===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)});
  ctx.strokeStyle=alpha(pickCol(water),rr(.09,.28));ctx.lineWidth=lw;ctx.lineCap='round';ctx.stroke();
  // Inner highlight follows a subset of the large ribbons.
  if(rng()<.7){ctx.beginPath();pts.forEach((p,j)=>{if(j===0)ctx.moveTo(p.x+lw*.12,p.y);else ctx.lineTo(p.x+lw*.12,p.y)});ctx.strokeStyle=alpha(water[water.length-1],.22);ctx.lineWidth=Math.max(.5*S,lw*.12);ctx.stroke()}
 }
 // Branching tributaries split from the main current and rejoin downstream, never crossing tree exclusion zones.
 const branchCount=scaled(Math.floor(15+branch*95));
 for(let i=0;i<branchCount;i++){
  const y0=rr(0,H*.94), cx=centerAt(y0,phase,meander,mode), side=rng()<.5?-1:1;
  const bw0=rr(riverWidth*.35,riverWidth*2.4);
  const x0=clamp(isNewMode?corridorX(y0,side*bw0/(riverWidth*2.7)):cx+side*bw0,-30*S,W+30*S);
  const pts=trace(x0,rr(.5,1.6)*S,rr(0,6.28));
  // Keep branch strokes local: fade their effective prominence through alpha rather than stopping the downstream path.
  ctx.beginPath();pts.forEach((p,j)=>{if(j===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)});
  ctx.strokeStyle=alpha(pickCol(water),rr(.12,.36)*branch);ctx.lineWidth=rr(.6,1.8)*S;ctx.lineCap='round';ctx.stroke();
 }
 // Terrain contours wrap around tree discs and the channel edges, suggesting watershed elevation.
 if(showContours){
  for(let i=0;i<scaled(205);i++){
   const x0=rr(0,W),y0=rr(0,H), rx=rr(14,145)*S,ry=rx*rr(.48,1.8), rot=rr(-.65,.65);
   // Do not draw terrain contours through the river's broad central corridor.
   if(corridorDistance(x0,y0,phase,meander)<riverWidth*2.9)continue;
   ctx.beginPath();
   for(let j=0;j<=100;j++){
    const a=j/100*Math.PI*2, ex=Math.cos(a)*rx,ey=Math.sin(a)*ry;
    const x=x0+ex*Math.cos(rot)-ey*Math.sin(rot),y=y0+ex*Math.sin(rot)+ey*Math.cos(rot);
    if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }
   ctx.strokeStyle=alpha(pickCol(land),rr(.16,.34));ctx.lineWidth=Math.max(1,rr(.5,1.2)*S);ctx.stroke();
  }
  // Fine nested isobaths cluster around selected islands, like engraved elevation rings.
  for(const t of trees){
   if(rng()>.72)continue;
   const rings=Math.floor(rr(3,8));
   for(let q=1;q<=rings;q++){
    const rx=t.r+obstacleGap+q*rr(2.0,3.6)*S, ry=rx*rr(.72,1.28), rot=rr(-.25,.25);
    ctx.beginPath();
    for(let j=0;j<=72;j++){
     const a=j/72*Math.PI*2, ex=Math.cos(a)*rx, ey=Math.sin(a)*ry;
     const x=t.x+ex*Math.cos(rot)-ey*Math.sin(rot), y=t.y+ex*Math.sin(rot)+ey*Math.cos(rot);
     if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.strokeStyle=alpha(pickCol(land),rr(.12,.26));ctx.lineWidth=Math.max(1,rr(.5,.9)*S);ctx.stroke();
   }
  }
 }
 // Oxbow Meanders: abandoned crescent lakes beside the meander apexes.
 if(mode==='oxbow'){
  const n=scaled(3+Math.floor(rng()*3));
  for(let i=0;i<n;i++){
   const y=H*(i+.5)/n+rr(-H*.05,H*.05), cx=centerAt(y,phase,meander,mode), side=cx<W*.5?1:-1;
   const R=rr(38,78)*S, ox=clamp(cx+side*(riverWidth*3.2+R*.6),R*.4,W-R*.4), a0=side>0?Math.PI*.55:-Math.PI*.45, sw=rr(2.2,3.6);
   const col=pickCol(water), rings=6+Math.floor(rng()*6);
   for(let q=0;q<rings;q++){const r=R-q*rr(1.6,3.2)*S;if(r<6*S)break;ctx.beginPath();ctx.arc(ox,y,r,a0,a0+sw);ctx.strokeStyle=alpha(q%3?col:light,rr(.25,.6));ctx.lineWidth=rr(.6,2.2)*S;ctx.lineCap='round';ctx.stroke();}
  }
 }
 // Fault Line: straight scarp traces through the angular bends.
 if(mode==='fault'){
  for(let i=0;i<scaled(9);i++){const y=rr(0,H),cx=centerAt(y,phase,meander,mode),ang=rr(-.5,.5)+(rng()<.5?0:Math.PI),len=rr(120,420)*S;
   ctx.beginPath();ctx.moveTo(cx-Math.cos(ang)*len,y-Math.sin(ang)*len*.3);ctx.lineTo(cx+Math.cos(ang)*len,y+Math.sin(ang)*len*.3);
   ctx.setLineDash([6*S,5*S]);ctx.strokeStyle=alpha(light,rr(.18,.38));ctx.lineWidth=rr(.6,1.2)*S;ctx.stroke();ctx.setLineDash([]);}
 }
 // Tree circles are land forms / canopy symbols. A generous clear halo keeps them visually separated from water.
 for(const t of trees){
  const r=t.r;
  // Subtle outer contour and land ring.
  for(let k=3;k>=1;k--){
   ctx.beginPath();ctx.arc(t.x,t.y,r+obstacleGap+k*2.2*S,0,Math.PI*2);
   ctx.strokeStyle=alpha(t.tone,.15+k*.035);ctx.lineWidth=.9*S;ctx.stroke();
  }
  ctx.beginPath();ctx.arc(t.x,t.y,r,0,Math.PI*2);ctx.fillStyle=t.tone;ctx.fill();
  ctx.strokeStyle=alpha(light,.82);ctx.lineWidth=Math.max(.8*S,r*.055);ctx.stroke();
  // Canopy structure: varied nested rings, radial branches and clustered leaf marks,
  // clipped to the original circular island so no details escape its boundary.
  ctx.save();ctx.beginPath();ctx.arc(t.x,t.y,Math.max(1,r-1*S),0,Math.PI*2);ctx.clip();
  if(r>8*S){
   for(let ring=1;ring<=Math.min(4,Math.floor(r/7));ring++){
    ctx.beginPath();ctx.arc(t.x+rr(-r*.08,r*.08),t.y+rr(-r*.08,r*.08),r*ring/(Math.min(4,Math.floor(r/7))+1),rr(0,Math.PI*.25),rr(Math.PI*1.5,Math.PI*2));
    ctx.strokeStyle=alpha(pickCol(land),rr(.28,.62));ctx.lineWidth=rr(.45,1.0)*S;ctx.stroke();
   }
   const spokes=Math.floor(rr(5,Math.min(18,r*1.2)));
   for(let s=0;s<spokes;s++){
    const a=rng()*Math.PI*2, reach=rr(.25,.82)*r;
    ctx.beginPath();ctx.moveTo(t.x+Math.cos(a)*r*.12,t.y+Math.sin(a)*r*.12);
    ctx.quadraticCurveTo(t.x+Math.cos(a+.28)*reach*.65,t.y+Math.sin(a+.28)*reach*.65,t.x+Math.cos(a)*reach,t.y+Math.sin(a)*reach);
    ctx.strokeStyle=alpha(pickCol(land),rr(.25,.62));ctx.lineWidth=rr(.35,.9)*S;ctx.stroke();
   }
  }
  const marks=Math.max(3,Math.floor(r*1.15));
  for(let k=0;k<marks;k++){
   const a=rng()*Math.PI*2, rr0=rr(0,r*.76), x=t.x+Math.cos(a)*rr0,y=t.y+Math.sin(a)*rr0;
   const mr=rr(.45*S,Math.max(.8*S,r*.12));
   ctx.beginPath();
   if(rng()<.55)ctx.ellipse(x,y,mr*rr(1,1.8),mr*.65,a,0,Math.PI*2);
   else ctx.arc(x,y,mr,0,Math.PI*2);
   ctx.fillStyle=alpha(pickCol(land),rr(.35,.78));ctx.fill();
  }
  ctx.restore();
 }
 // Bank foam and microcells are restricted to the water corridor and avoid every tree.
 const micro=scaled(Math.floor(800+detail*2600));
 for(let i=0;i<micro;i++){
  const y=rr(0,H), cx=centerAt(y,phase,meander,mode), half=riverWidth*2.7;
  let x=cx+rr(-half,half);
  if(Math.abs(x-cx)>half)continue;
  if(isNewMode)x=corridorX(y,(x-cx)/half);
  const tree=nearbyTrees(x,y).find(t=>Math.hypot(x-t.x,y-t.y)<t.r+obstacleGap+2*S);
  if(tree)continue;
  const r=rr(.45,2.4)*(0.3+detail)*S, col=pickCol(water);
  ctx.beginPath();
  if(rng()<.68){ctx.ellipse(x,y,r*rr(1,3.5),r*.45,rr(-.4,.4),0,Math.PI*2)}
  else ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fillStyle=alpha(col,rr(.15,.62));ctx.fill();
 }
 // Optional continuous, hairline currents create an engraving-like surface.
 if(showFilaments){
  for(let i=0;i<scaled(Math.floor(42+detail*62));i++){
   let x=W*.5+rr(-riverWidth*2.65,riverWidth*2.65); const y=rr(0,H);
   if(isNewMode)x=corridorX(y,(x-W*.5)/(riverWidth*2.65));
   if(nearbyTrees(x,y).some(t=>Math.hypot(x-t.x,y-t.y)<t.r+obstacleGap+2*S))continue;
   const pts=trace(x,.5*S,rr(0,6.28));
   ctx.beginPath();pts.forEach((p,j)=>{if(j===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)});
   ctx.strokeStyle=alpha(pickCol(water),rr(.16,.32));ctx.lineWidth=Math.max(1,.7*S);ctx.stroke();
  }
  // Short current curls add local turbulence. Each mark is clipped away from every tree-island.
  const eddies=scaled(Math.floor(45+detail*95));
  for(let i=0;i<eddies;i++){
   const y=rr(18*S,H-18*S), cx=centerAt(y,phase,meander,mode); let x=cx+rr(-riverWidth*2.5,riverWidth*2.5);
   if(isNewMode)x=corridorX(y,(x-cx)/(riverWidth*2.7));
   if(nearbyTrees(x,y).some(t=>Math.hypot(x-t.x,y-t.y)<t.r+obstacleGap+5*S))continue;
   const rad=rr(2.5,12)*(0.45+detail)*S, start=rr(0,Math.PI*2), sweep=rr(.65,2.4);
   ctx.beginPath();ctx.arc(x,y,rad,start,start+sweep);
   ctx.strokeStyle=alpha(pickCol(water),rr(.12,.34));ctx.lineWidth=rr(.4,1.15)*S;ctx.stroke();
   if(rng()<.45){
    ctx.beginPath();ctx.arc(x+rad*.45,y+rad*.2,rad*.42,start+.3,start+sweep*.72);
    ctx.strokeStyle=alpha(light,rr(.12,.3));ctx.lineWidth=.45*S;ctx.stroke();
   }
  }
 }
 // Clean editorial edge registration; background is fully opaque by construction.
 ctx.strokeStyle=alpha(light,.55);ctx.lineWidth=1*S;
 const m=22*S,l=14*S;
 [[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]].forEach(([x,y,sx,sy])=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+sx*l,y);ctx.moveTo(x,y);ctx.lineTo(x,y+sy*l);ctx.stroke()});
  return {density:detail, discPercent:null, pattern:mode, paletteName:paletteName, coloursUsed:paletteColours.filter(c=>usedColours.has(c)), traitList:[{name:'Mode',value:mode},{name:'Palette',value:paletteName},{name:'Detail',value:Number(detail.toFixed(2))},{name:'Tree Islands',value:isNewMode?trees.length:treeCount}]};
 }
};
})();

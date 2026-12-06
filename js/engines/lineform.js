// LINEFORM — pure art engine extracted from ~/workspace/user/files/LINEFORM.html
// Universal Genesis adapter. No UI/DOM/download/event code; no external deps.
// Geometry: the 23 original composition families + signature finish, verbatim
// except colour-role resolution (see inventory-parts/lineform.md).
// External palette (GENARTLAB palette adjustment): darkest colour =
// background when the palette has a genuinely dark colour (preserving
// dark-ground originals), otherwise lightest = background; remaining
// colours cycled in order for strokes; opposite extreme = ink (gradients /
// signature), first non-ink remaining = accent (signature). With no external
// palette, one of the 30 original internal palettes is used with its original
// bg/ink/accent/colors roles and stroke hierarchy.
// All randomness goes through the supplied seeded rng.
(function () {
'use strict';
// Aspect: logical space expands along the long axis (short edge stays
// 1800, uniform ctx scale), so the centred radial motif is never stretched
// or cropped. W/H/CX/CY are per-render state reset in render(). A
// non-square frame also gets an elliptical contour backdrop field (radii
// from W and H separately, ring count scaled by area) filling the long-axis
// bands the circular motif does not reach; at 1:1 no backdrop is drawn and
// output/rng consumption are exactly as before.
let W = 1800, H = 1800, CX = W / 2, CY = H / 2;
const families=[
 {name:'Radial Field',desc:'Radial interference · graphite on warm paper',draw:radialSpokes},
 {name:'Quiet Orbit',desc:'Sparse circular contours · porcelain and graphite',draw:orbit},
 {name:'Ribbon Bloom',desc:'Overlapping curves · transparent ink on ochre',draw:ribbonBloom},
 {name:'Eclipse',desc:'Half-field radial lines · soft tonal gradient',draw:eclipse},
 {name:'Woven Lattice',desc:'Interlaced waveforms · translucent mesh',draw:lattice},
 {name:'Interference',desc:'Dense circular moiré · red ground',draw:interference},
 {name:'Folded Petals',desc:'Rotational folds · layered line shells',draw:petals},
 {name:'Orbital Mesh',desc:'Nested spherical paths · mist green',draw:orbitalMesh},
 {name:'Concentric Dust',desc:'Fine circular traces · charcoal on ivory',draw:concentricDust},
 {name:'Tidal Topography',desc:'Layered contour currents · electric ink on luminous ground',draw:tidalTopography},
 {name:'Fracture Bloom',desc:'Radial shards and curved fractures · saturated line study',draw:fractureBloom},
 {name:'Helix Corridor',desc:'Crossing elliptical paths · orbital line architecture',draw:helixCorridor},
 {name:'Sonic Fan',desc:'Expanding wavefronts · dense directional interference',draw:sonicFan},
 {name:'Drifting Rosette',desc:'Offset radial contours · layered line interference',draw:driftingRosette},
 {name:'Recursive Passage',desc:'Nested circular apertures · deep line-space recursion',draw:recursivePassage},
 {name:'Harmonic Mandala',desc:'Symmetric harmonic waves · radial ornament',draw:harmonicMandala},
 {name:'Vortex Lace',desc:'Spiral trajectories · dense circular filaments',draw:vortexLace},
 {name:'Polar Interference',desc:'Polar wave fields · fine radial moiré',draw:polarInterference},
 {name:'Orbital Flower',desc:'Layered petal contours · rotational geometry',draw:orbitalFlower},
 {name:'Phase Halo',desc:'Oscillating ring systems · circular phase patterns',draw:phaseHalo},
 {name:'Möbius Strip',desc:'A half-twisted continuous band · projected ruled contours',draw:mobiusStrip},
 {name:'Hopf Link',desc:'Two linked closed loops · paired orbital contours',draw:hopfLink},
 {name:'Borromean Rings',desc:'Three mutually interlocked loops · linked ring projection',draw:borromeanRings}
];

const internalPalettes = [
 {name:'Atelier',bg:'#EDEAE2',ink:'#4B413A',accent:'#708DAF',colors:['#F8F7F4', '#4B413A', '#708DAF', '#B17B60', '#DCC379']},
 {name:'Harbor Mist',bg:'#2F3A45',ink:'#CED4D9',accent:'#A4584A',colors:['#6A7C89', '#CED4D9', '#4F594A', '#A4584A', '#E1D8C9']},
 {name:'Spice Route',bg:'#EAE2D6',ink:'#54463A',accent:'#B4543E',colors:['#54463A', '#DDA64A', '#B4543E', '#7C9A7F', '#F4F0E9']},
 {name:'Nocturne',bg:'#1F222B',ink:'#DDE2E7',accent:'#674B59',colors:['#2C364F', '#5B697A', '#DDE2E7', '#674B59']},
 {name:'Quarry',bg:'#D9D7D3',ink:'#414141',accent:'#C6A48D',colors:['#F3F3F2', '#8C8C8C', '#414141', '#C6A48D', '#8FA39A']},
 {name:'ESOR',bg:'#F2E9E7',ink:'#495251',accent:'#B1374A',colors:['#495251', '#6E7774', '#B1374A', '#D16371', '#E9C8C1']},
 {name:'Earthenware',bg:'#F0EBE0',ink:'#493D34',accent:'#C27352',colors:['#FBF8F3', '#493D34', '#745A6A', '#C27352', '#8F9274']},
 {name:'Night Market',bg:'#21293B',ink:'#EAE3D9',accent:'#DDAF41',colors:['#5D7593', '#DDAF41', '#AA5441', '#5A483B', '#EAE3D9']},
 {name:'Forest Floor',bg:'#2E3A33',ink:'#EDECE7',accent:'#8E423A',colors:['#546D5D', '#9BAA9E', '#8E423A', '#EDECE7']},
 {name:'Stonewash',bg:'#EAE5D8',ink:'#51453F',accent:'#F0C4AC',colors:['#F6F4EE', '#4D627B', '#A59CB1', '#51453F', '#F0C4AC']},
 {name:'Midnight Study',bg:'#2B2523',ink:'#EFEAE2',accent:'#7B383F',colors:['#7B383F', '#3E5641', '#6D635C', '#EFEAE2']},
 {name:'Coastal Fog',bg:'#E4E0D8',ink:'#5F554C',accent:'#8AAEA9',colors:['#F7F5F1', '#5F554C', '#8AAEA9', '#9BB0C7']},
 {name:'Burnt Sienna',bg:'#6B3B2F',ink:'#F3EFEA',accent:'#C06C59',colors:['#4A4543', '#C06C59', '#EED8CD', '#F3EFEA']},
 {name:'Winter Pine',bg:'#24312A',ink:'#EAE6DA',accent:'#D6B05D',colors:['#4A6055', '#D6B05D', '#594A42', '#EAE6DA']},
 {name:'Faded Tapestry',bg:'#E8E1D3',ink:'#51483D',accent:'#C99FA3',colors:['#51483D', '#C99FA3', '#9FA8C7', '#7C8B7A']},
 {name:'Hearthside',bg:'#423E3B',ink:'#EDE7DF',accent:'#B95F44',colors:['#756F6C', '#B95F44', '#C9A85A', '#EDE7DF']},
 {name:'Misty Morning',bg:'#E9EAEB',ink:'#464C59',accent:'#C1BBD4',colors:['#F7F7F8', '#464C59', '#B8C4D0', '#C1BBD4']},
 {name:'Old Library',bg:'#202533',ink:'#E4DCD0',accent:'#B08C4A',colors:['#4D4038', '#8A3B45', '#3C6A5A', '#B08C4A', '#E4DCD0']},
 {name:'Botanist',bg:'#E8E1D3',ink:'#5B472E',accent:'#5E694A',colors:['#5B472E', '#5E694A', '#9FAA90', '#F5F2EC']},
 {name:'City Rain',bg:'#292D33',ink:'#D6D9DC',accent:'#D9C378',colors:['#1E2024', '#525A65', '#D9C378', '#D6D9DC']},
 {name:'Sandstone & Shale',bg:'#EAE4D7',ink:'#5A5954',accent:'#D1A38B',colors:['#F4F1EA', '#5A5954', '#6B584C', '#9EB2BF', '#D1A38B']},
 {name:'Deep Harbor',bg:'#253840',ink:'#CED6DA',accent:'#B24C41',colors:['#3E535C', '#939CA1', '#B24C41', '#CED6DA', '#4A433F']},
 {name:'Vineyard',bg:'#5C3740',ink:'#EDE8DE',accent:'#D4AFB6',colors:['#7A6C5F', '#EDE8DE', '#8D835C', '#D4AFB6']},
 {name:'Charcoal & Ochre',bg:'#222224',ink:'#D1D1D1',accent:'#E4B43B',colors:['#3A3A3D', '#5F5F61', '#D1D1D1', '#E4B43B']},
 {name:'Worn Leather',bg:'#EBE4D9',ink:'#4F3F2F',accent:'#6E807C',colors:['#4F3F2F', '#7A6652', '#F6F3ED', '#6E807C', '#A4B4C4']},
 {name:'Smoked Paprika',bg:'#332E2D',ink:'#EAE4DE',accent:'#CC6E4F',colors:['#8C4334', '#CC6E4F', '#7A6F68', '#EAE4DE']},
 {name:'Iron & Ivy',bg:'#2D3234',ink:'#D4D6D5',accent:'#9BA99F',colors:['#315444', '#9BA99F', '#5A524C', '#D4D6D5']},
 {name:'North Sea',bg:'#283C48',ink:'#F0F2F3',accent:'#DBCFBB',colors:['#5B788A', '#8A98A1', '#DBCFBB', '#F0F2F3']},
 {name:'Dried Flowers',bg:'#F1ECE2',ink:'#554B40',accent:'#B19CA8',colors:['#FAF8F5', '#B19CA8', '#A9B0A3', '#D4BF7D', '#554B40']},
 {name:"Scribe's Desk",bg:'#4A3F35',ink:'#E9E3D8',accent:'#793D44',colors:['#3B516F', '#E9E3D8', '#793D44', '#777068']},
];
let ctx = null, rng = null, activePalette = null, params = {};
let densityFactor = 1, asymmetryFactor = 0.35, voidFactor = 1, thicknessFactor = 1;
let strokeCycle = 0, coloursUsed = new Set();
function rr(a, b) { return rng.range ? rng.range(a, b) : a + (b - a) * rng(); }
function ri(a, b) { return rng.int ? rng.int(a, b) : Math.floor(a + (b + 1 - a) * rng()); }
function track(colour) { if (colour) coloursUsed.add(colour); return colour; }
function luminance(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
  const n = parseInt(h, 16);
  if (!isFinite(n)) return 0;
  const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(n >> 16 & 255) + 0.7152 * f(n >> 8 & 255) + 0.0722 * f(n & 255);
}
function resolvePalette(options) {
  if (options && Array.isArray(options.palette) && options.palette.length) {
    const cols = Array.from(new Set(options.palette));
    let lightest = cols[0], darkest = cols[0];
    cols.forEach(function (c) {
      if (luminance(c) > luminance(lightest)) lightest = c;
      if (luminance(c) < luminance(darkest)) darkest = c;
    });
    const darkGround = luminance(darkest) < 0.08;
    const bg = darkGround ? darkest : lightest;
    const rest = cols.filter(function (c) { return c !== bg; });
    const cycle = rest.length ? rest : [bg];
    const ink = darkGround ? lightest : darkest;
    const accent = cycle.find(function (c) { return c !== ink; }) || ink;
    return { name: options.paletteName || null, bg: bg, ink: ink, accent: accent, colors: cycle, external: true };
  }
  const p = internalPalettes[ri(0, internalPalettes.length - 1)];
  return { name: p.name, bg: p.bg, ink: p.ink, accent: p.accent, colors: p.colors, external: false };
}
function hexAlpha(hex, a) {
  if (a > 0) track(hex);
  const h = String(hex).replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(function (c) { return c + c; }).join('') : h, 16);
  return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
}
function lineStyle(alpha, width) {
  if (alpha === undefined) alpha = 1;
  if (width === undefined) width = 1;
  let col;
  if (activePalette.external) {
    // Cycle every non-background colour in order so all are used.
    col = activePalette.colors[strokeCycle % activePalette.colors.length];
    strokeCycle++;
  } else {
    // Original hierarchy: accent for a smaller share, ink anchors, else pool.
    const p = activePalette, pool = p.colors;
    col = rng() < (0.16 + asymmetryFactor * 0.12) ? p.accent
      : (rng() < 0.48 ? p.ink : pool[ri(0, pool.length - 1)]);
  }
  track(col);
  ctx.strokeStyle = hexAlpha(col, Math.min(1, alpha));
  ctx.lineWidth = width * thicknessFactor * (0.92 + 0.08 * densityFactor);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
}
function bg() { track(activePalette.bg); ctx.fillStyle = activePalette.bg; ctx.fillRect(0, 0, W, H); }
function centered() { ctx.save(); ctx.translate(CX, CY); }
function finish() { ctx.restore(); }
function circle(r) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); }
function setup() {
  // Original setup() parameter set (only phase is read by the draw families;
  // the rest kept so the rng stream shape matches the original setup).
  params = { n: ri(150, 520), rings: ri(24, 110), loops: ri(3, 12), amp: rr(30, 175),
    phase: rr(0, Math.PI * 2), sym: ri(3, 13), scale: rr(0.65, 1.2), tilt: rr(-0.3, 0.3), noise: rr(0, 1) };
}
function radialSpokes(){
 centered();const R=rr(530,700),n=ri(180,520),inner=rr(55,170),phase=rr(0,6.28),bias=rr(.2,1.5);
 for(let i=0;i<n;i++){const a=phase+i*Math.PI*2/n,mod=Math.sin(i*.19+phase)*rr(10,90),r=R+mod;
  ctx.beginPath();ctx.moveTo(Math.cos(a)*inner*.4,Math.sin(a)*inner*.4);ctx.lineTo(Math.cos(a+rr(-.008,.008))*(r),Math.sin(a+rr(-.008,.008))*r);
  lineStyle(rr(.12,.48),rr(1,3));ctx.stroke();}
 for(let j=0;j<ri(12,32);j++){const r=inner+j*rr(1.8,4);circle(r);lineStyle(rr(.08,.26),rr(1,2));ctx.stroke()}
 const g=ctx.createRadialGradient(0,0,5,0,0,inner*1.3);g.addColorStop(0,hexAlpha(activePalette.ink,.65));g.addColorStop(.2,hexAlpha(activePalette.ink,.16));g.addColorStop(1,hexAlpha(activePalette.bg,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,inner*1.3,0,Math.PI*2);ctx.fill();finish();
}
function orbit(){
 centered();const R=rr(560,690);circle(R);lineStyle(.92,5);ctx.stroke();
 for(let i=0;i<ri(9,30);i++){const r=R*(.72+i/ri(35,80)*.26);ctx.beginPath();ctx.arc(0,0,r,rr(-2.7,-.1),rr(2.9,5.8));lineStyle(rr(.07,.25),rr(1,2));ctx.stroke()}
 for(let i=0;i<ri(1,5);i++){ctx.beginPath();ctx.arc(0,0,R*rr(.95,1.02),rr(0,6),rr(1,6.28));lineStyle(rr(.2,.6),rr(1,3));ctx.stroke()}
 ctx.fillStyle=hexAlpha(activePalette.ink,.65);ctx.beginPath();ctx.arc(0,0,2.5,0,7);ctx.fill();finish();
}
function ribbonBloom(){
 centered();const rows=ri(9,17),layers=ri(5,11),base=rr(250,360);
 for(let k=layers;k>0;k--){const size=base+k*rr(12,28),phase=rr(0,6.28);
 ctx.beginPath();for(let i=0;i<=1200;i++){const t=i/1200*Math.PI*2*k/Math.max(3,layers)+phase;const r=size*(.28+.72*Math.abs(Math.sin(t*rr(1.4,2.4))))+Math.cos(t*rows)*rr(12,50);const x=Math.sin(t)*r*.76,y=Math.cos(t*rr(.8,1.2))*r*.8;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
 lineStyle(rr(.08,.22),rr(1,3));ctx.stroke();}
 for(let j=0;j<rows;j++){const a=j*Math.PI*2/rows;ctx.save();ctx.rotate(a);ctx.beginPath();ctx.ellipse(0,-base*.34,rr(45,85),rr(190,320),0,0,Math.PI*2);lineStyle(.23,2);ctx.stroke();ctx.restore()}
 const g=ctx.createRadialGradient(0,base*.13,1,0,base*.13,base*.25);g.addColorStop(0,hexAlpha(activePalette.ink,.6));g.addColorStop(1,hexAlpha(activePalette.ink,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,base*.13,base*.25,0,7);ctx.fill();finish();
}
function eclipse(){
 centered();const R=rr(590,700),inner=rr(100,240),count=ri(240,480),cut=rr(.32,.55);
 const g=ctx.createRadialGradient(0,0,2,0,0,inner*1.6);g.addColorStop(0,hexAlpha(activePalette.accent,.34));g.addColorStop(.45,hexAlpha(activePalette.ink,.18));g.addColorStop(1,hexAlpha(activePalette.bg,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,inner*1.6,0,Math.PI*2);ctx.fill();
 for(let i=0;i<count;i++){const a=i/count*Math.PI*2;ctx.beginPath();ctx.moveTo(Math.cos(a)*inner*.6,Math.sin(a)*inner*.6);const end=R+Math.sin(i*.023)*35;ctx.lineTo(Math.cos(a)*end,Math.sin(a)*end);lineStyle(rr(.08,.3),rr(1,2));ctx.stroke()}
 ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);lineStyle(.55,2);ctx.stroke();
 // A second inner orbital arc adds the eclipse motif without painting over the drawing.
 ctx.beginPath();ctx.arc(0,0,R*.72,-Math.PI*.72,Math.PI*.72);lineStyle(.7,2.2);ctx.stroke();
 finish();
}
function lattice(){
 centered();const rings=ri(22,44),spokes=ri(90,180),R=rr(520,690),amp=rr(10,34),phase=rr(0,6.28);
 ctx.save();ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.clip();
 for(let layer=0;layer<ri(3,6);layer++){
  const rot=layer*Math.PI/ri(4,9),twist=rr(1.5,5.5);
  ctx.save();ctx.rotate(rot);
  for(let j=1;j<=rings;j++){
   const base=R*j/rings;ctx.beginPath();
   for(let i=0;i<=900;i++){const t=i/900*Math.PI*2;const r=base+Math.sin(t*twist+phase+layer*.8+j*.12)*amp;const x=Math.cos(t)*r,y=Math.sin(t)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
   lineStyle(rr(.07,.2),rr(.7,2));ctx.stroke();
  }
  for(let j=0;j<spokes;j++){
   const a=j*Math.PI*2/spokes;ctx.beginPath();
   for(let i=0;i<=220;i++){const r=R*i/220,t=a+Math.sin(r/70+phase+layer)*.035+Math.sin(r/115+phase)*.018;const x=Math.cos(t)*r,y=Math.sin(t)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
   lineStyle(rr(.06,.16),rr(.6,1.6));ctx.stroke();
  }
  ctx.restore();
 }
 ctx.restore();finish();
}
function interference(){
 centered();const R=rr(600,700),n=ri(80,170),twist=rr(8,22),layers=ri(5,12);
 for(let l=0;l<layers;l++){const delta=l*rr(2,8);ctx.beginPath();for(let i=0;i<=1800;i++){const t=i/1800*Math.PI*2;const r=R*(.62+.24*Math.sin(t*twist+params.phase+l*.4))+delta;const x=Math.cos(t+Math.sin(t*3+l)*.035)*r,y=Math.sin(t)*r;if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.1,.24),rr(.8,2));ctx.stroke()}
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2;ctx.beginPath();for(let j=0;j<=180;j++){const r=R*j/180;const aa=a+Math.sin(j*.07+i*.02)*.024;const x=Math.cos(aa)*r,y=Math.sin(aa)*r;if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.08,.23),1);ctx.stroke()}
 for(let j=0;j<22;j++){circle(ri(28,135));lineStyle(rr(.06,.18),1);ctx.stroke()}finish();
}
function petals(){
 centered();const lobes=ri(5,10),layers=ri(13,26),R=rr(440,580);
 for(let l=layers;l>0;l--){const scale=l/layers;ctx.beginPath();for(let i=0;i<=1200;i++){const t=i/1200*Math.PI*2;const r=R*scale*(.52+.48*Math.abs(Math.cos(lobes*t/2+params.phase)))+Math.sin(t*lobes*2+l*.17)*12;const x=Math.cos(t)*r*rr(.98,1.02),y=Math.sin(t)*r;if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.06,.17),rr(1,2.3));ctx.stroke()}
 for(let k=0;k<lobes;k++){ctx.save();ctx.rotate(k*2*Math.PI/lobes);ctx.beginPath();ctx.ellipse(0,-R*.32,R*.22,R*.63,0,0,Math.PI*2);lineStyle(.12,2);ctx.stroke();ctx.restore()}
 const g=ctx.createRadialGradient(0,0,5,0,0,R*.62);g.addColorStop(0,hexAlpha(activePalette.ink,.8));g.addColorStop(.25,hexAlpha(activePalette.ink,.2));g.addColorStop(1,hexAlpha(activePalette.bg,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*.62,0,7);ctx.fill();finish();
}
function orbitalMesh(){
 centered();const R=rr(520,680),layers=ri(14,40),tilt=rr(.15,.6);
 for(let k=0;k<layers;k++){const r=R*(.48+.5*k/layers);ctx.save();ctx.rotate(k*Math.PI/layers*tilt);ctx.beginPath();for(let i=0;i<=800;i++){const t=i/800*Math.PI*2;const wobble=1+Math.sin(t*ri(2,6)+k*.18)*.02;const x=Math.cos(t)*r*wobble,y=Math.sin(t)*r*rr(.74,.9)+Math.sin(t*3+k*.09)*R*.035;if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.08,.22),rr(1,2));ctx.stroke();ctx.restore()}
 for(let l=0;l<ri(8,22);l++){ctx.beginPath();const r=R*rr(.45,.95),a=rr(0,6.28);ctx.ellipse(0,0,r,r*rr(.35,.85),a,0,Math.PI*2);lineStyle(.15,1.5);ctx.stroke()}
 finish();
}
function concentricDust(){
 centered();const R=rr(570,690),layers=ri(70,150),base=ri(80,180);
 for(let l=0;l<layers;l++){const r=base+l*(R-base)/layers;ctx.beginPath();const offset=rr(0,Math.PI*2),span=rr(4.5,6.28);ctx.arc(0,0,r,offset,offset+span);lineStyle(rr(.06,.22),rr(.6,1.8));ctx.stroke()}
 for(let i=0;i<ri(80,220);i++){const a=rr(0,6.28),r=rr(60,R);ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+rr(4,40)),Math.sin(a)*(r+rr(4,40)));lineStyle(rr(.03,.15),1);ctx.stroke()}
 for(let i=0;i<ri(20,70);i++){circle(i*rr(2,5));lineStyle(rr(.04,.12),1);ctx.stroke()}finish();
}
function tidalTopography(){
 centered();const R=rr(560,760),layers=ri(85,145),phase=rr(0,6.28),lobes=ri(3,9);
 for(let l=0;l<layers;l++){const base=R*l/layers;ctx.beginPath();for(let i=0;i<=1100;i++){const t=i/1100*Math.PI*2;const r=base+Math.sin(t*lobes+phase+l*.035)*rr(8,30)+Math.sin(t*3+phase*.7)*rr(3,14);const x=Math.cos(t)*r*rr(.94,1.04),y=Math.sin(t)*r*rr(.92,1.08);if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.08,.27),rr(.7,2.2));ctx.stroke()}finish();
}
function fractureBloom(){
 centered();const spokes=ri(70,150),rings=ri(18,42),R=rr(560,700),phase=rr(0,6.28);
 for(let k=0;k<rings;k++){const r=R*k/rings;ctx.beginPath();for(let i=0;i<=900;i++){const t=i/900*Math.PI*2,rrr=r+Math.sin(t*ri(4,11)+phase+k*.2)*rr(5,24);const x=Math.cos(t)*rrr,y=Math.sin(t)*rrr;if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.06,.22),rr(.7,2));ctx.stroke()}
 for(let i=0;i<spokes;i++){const a=phase+i*Math.PI*2/spokes+rr(-.04,.04),r0=rr(30,180),r1=R*rr(.7,1.08);ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a+rr(-.06,.06))*r1,Math.sin(a+rr(-.06,.06))*r1);lineStyle(rr(.1,.35),rr(.8,2.5));ctx.stroke()}finish();
}
function helixCorridor(){
 centered();const layers=ri(22,55),R=rr(480,680),turns=ri(3,8),phase=rr(0,6.28);
 for(let l=0;l<layers;l++){ctx.beginPath();for(let i=0;i<=1400;i++){const t=i/1400*Math.PI*2,rad=R*(.25+.72*l/layers),a=t*turns+phase+l*.075;const x=Math.cos(t)*rad*.82+Math.cos(a)*R*.13,y=Math.sin(t)*rad*.82+Math.sin(a)*R*.13;if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.06,.2),rr(.8,2));ctx.stroke()}
 for(let j=0;j<ri(10,28);j++){ctx.beginPath();ctx.ellipse(0,0,R*rr(.3,.95),R*rr(.16,.55),rr(0,Math.PI),0,Math.PI*2);lineStyle(rr(.05,.16),1);ctx.stroke()}finish();
}
function sonicFan(){
 centered();const rays=ri(180,420),R=rr(580,720),cx=rr(-120,120),cy=rr(-120,120),phase=rr(0,6.28);
 for(let i=0;i<rays;i++){const a=phase+i*Math.PI*2/rays,inner=rr(10,170),end=R*rr(.65,1.12);ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);ctx.bezierCurveTo(cx+Math.cos(a+.16)*end*.35,cy+Math.sin(a+.16)*end*.35,cx+Math.cos(a-.12)*end*.72,cy+Math.sin(a-.12)*end*.72,cx+Math.cos(a)*end,cy+Math.sin(a)*end);lineStyle(rr(.06,.26),rr(.6,2.2));ctx.stroke()}
 for(let j=0;j<ri(25,65);j++){ctx.beginPath();ctx.arc(cx,cy,rr(40,R*.95),phase+rr(-.4,.4),phase+rr(1,6.2));lineStyle(rr(.04,.14),1);ctx.stroke()}finish();
}
function driftingRosette(){
 centered();
 const lobes=ri(5,13),layers=ri(65,125),R=rr(500,690),phase=rr(0,6.28);
 const ox=rr(-90,90),oy=rr(-90,90),drift=rr(.08,.24);
 for(let l=0;l<layers;l++){
  const scale=.12+.88*l/layers;
  ctx.beginPath();
  for(let i=0;i<=1200;i++){
   const t=i/1200*Math.PI*2;
   const wave=Math.sin(t*lobes+phase+l*drift)*rr(10,26);
   const secondary=Math.sin(t*(lobes*2)+phase*.7-l*.11)*rr(3,13);
   const r=R*scale+wave+secondary;
   const x=Math.cos(t)*r+ox*scale;
   const y=Math.sin(t)*r+oy*scale;
   if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  lineStyle(rr(.06,.23),rr(.7,2));
  ctx.stroke();
 }
 for(let k=0;k<ri(7,18);k++){
  const a=phase+k*Math.PI*2/18+rr(-.12,.12),r0=rr(70,230),r1=R*rr(.72,1.08);
  ctx.beginPath();
  ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);
  ctx.bezierCurveTo(Math.cos(a+.12)*r1*.38,Math.sin(a+.12)*r1*.38,
                    Math.cos(a-.08)*r1*.72,Math.sin(a-.08)*r1*.72,
                    Math.cos(a)*r1,Math.sin(a)*r1);
  lineStyle(rr(.07,.2),rr(.7,1.8));ctx.stroke();
 }
 finish();
}
function recursivePassage(){
 centered();const R=rr(570,700),depth=ri(28,58),phase=rr(0,6.28),twist=rr(.018,.06);
 for(let i=0;i<depth;i++){
  const r=R*Math.pow(.945,i),x=Math.cos(phase+i*twist)*r*.12,y=Math.sin(phase+i*twist)*r*.12;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);lineStyle(rr(.06,.22),rr(.7,2.1));ctx.stroke();
 }
 for(let k=0;k<ri(12,28);k++){
  const a=phase+k*Math.PI*2/28+rr(-.08,.08),r0=rr(45,160),r1=R*rr(.75,1.04);
  ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);
  ctx.bezierCurveTo(Math.cos(a+.22)*r1*.35,Math.sin(a+.22)*r1*.35,Math.cos(a-.15)*r1*.72,Math.sin(a-.15)*r1*.72,Math.cos(a)*r1,Math.sin(a)*r1);
  lineStyle(rr(.05,.17),rr(.7,1.7));ctx.stroke();
 }
 finish();
}
function harmonicMandala(){
 centered();const R=rr(530,690),arms=ri(7,18),layers=ri(70,125),phase=rr(0,6.28);
 for(let l=0;l<layers;l++){const base=R*l/layers;ctx.beginPath();for(let i=0;i<=1000;i++){const t=i/1000*Math.PI*2;const r=base+Math.sin(t*arms+phase)*rr(4,20)+Math.sin(t*(arms+3)-phase)*rr(2,10);const x=Math.cos(t)*r,y=Math.sin(t)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.05,.2),rr(.65,1.8));ctx.stroke()}
 for(let j=0;j<arms*2;j++){const a=j*Math.PI/arms+phase;ctx.beginPath();ctx.ellipse(Math.cos(a)*R*.32,Math.sin(a)*R*.32,R*.24,R*.09,a,0,Math.PI*2);lineStyle(rr(.04,.13),1);ctx.stroke()}finish();
}
function vortexLace(){
 centered();const R=rr(540,700),paths=ri(120,240),turns=rr(5,13),phase=rr(0,6.28),cx=rr(-70,70),cy=rr(-70,70);
 for(let j=0;j<paths;j++){const offset=j/paths*Math.PI*2;ctx.beginPath();for(let i=0;i<=900;i++){const t=i/900*Math.PI*2,r=R*(.12+.86*i/900),a=t*turns+offset+Math.sin(t*3+phase)*.12;const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.04,.18),rr(.6,1.6));ctx.stroke()}
 for(let j=0;j<ri(20,42);j++){ctx.beginPath();ctx.arc(cx,cy,R*(j+1)/45,phase,phase+Math.PI*rr(1.2,2));lineStyle(rr(.04,.14),1);ctx.stroke()}finish();
}
function polarInterference(){
 centered();const R=rr(560,700),spokes=ri(220,480),waves=ri(8,20),phase=rr(0,6.28);
 for(let j=0;j<spokes;j++){const a=j/spokes*Math.PI*2;ctx.beginPath();for(let i=0;i<=300;i++){const r=R*i/300;const t=a+Math.sin(r/35+phase)*.028+Math.sin(r/13+j*.04)*.009;const x=Math.cos(t)*r,y=Math.sin(t)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.04,.19),rr(.6,1.7));ctx.stroke()}
 for(let k=1;k<=waves;k++){const r=R*k/waves;ctx.beginPath();for(let i=0;i<=1100;i++){const t=i/1100*Math.PI*2,rrr=r+Math.sin(t*ri(5,15)+phase+k*.2)*rr(3,15);const x=Math.cos(t)*rrr,y=Math.sin(t)*rrr;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.05,.17),rr(.7,1.7));ctx.stroke()}finish();
}
function orbitalFlower(){
 centered();const R=rr(490,650),petals=ri(6,15),layers=ri(50,100),phase=rr(0,6.28);
 for(let l=1;l<=layers;l++){const scale=l/layers;ctx.beginPath();for(let i=0;i<=1200;i++){const t=i/1200*Math.PI*2;const r=R*scale*(.58+.42*Math.cos(petals*t+phase));const x=Math.cos(t)*r,y=Math.sin(t)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.05,.19),rr(.7,1.8));ctx.stroke()}
 for(let k=0;k<petals;k++){const a=k*Math.PI*2/petals;ctx.beginPath();ctx.ellipse(Math.cos(a)*R*.22,Math.sin(a)*R*.22,R*.29,R*.105,a,0,Math.PI*2);lineStyle(rr(.05,.15),1);ctx.stroke()}finish();
}
function phaseHalo(){
 centered();const R=rr(550,700),rings=ri(80,150),phase=rr(0,6.28),harm=ri(3,12);
 for(let j=0;j<rings;j++){const base=R*j/rings;ctx.beginPath();for(let i=0;i<=1100;i++){const t=i/1100*Math.PI*2;const r=base+Math.sin(t*harm+phase+j*.08)*rr(4,18)+Math.cos(t*(harm+2)-j*.05)*rr(2,8);const x=Math.cos(t)*r,y=Math.sin(t)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.04,.18),rr(.6,1.8));ctx.stroke()}
 for(let j=0;j<ri(18,42);j++){const a=j*Math.PI*2/42;ctx.beginPath();ctx.arc(0,0,R*rr(.35,.96),a,a+rr(.2,1.4));lineStyle(rr(.04,.14),1);ctx.stroke()}finish();
}

function mobiusStrip(){
 centered();
 const R=rr(390,470),halfWidth=rr(78,112),rails=ri(35,65),steps=1200,phase=rr(0,Math.PI*2),tilt=rr(.38,.52);
 // A Möbius band projected from its standard half-twist parameterization.
 function project(u,v){
  const x=(R+v*Math.cos(u/2))*Math.cos(u),
        y=(R+v*Math.cos(u/2))*Math.sin(u),
        z=v*Math.sin(u/2);
  const yy=y*Math.cos(tilt)-z*Math.sin(tilt), zz=y*Math.sin(tilt)+z*Math.cos(tilt);
  // Slight oblique view reveals the full twisted band without cropping its silhouette.
  return [x*.82+zz*.22, yy*.76-zz*.12];
 }
 // Each longitudinal contour follows the half-twist: its transverse coordinate
 // changes sign over one revolution, so the projected path closes exactly at
 // the Möbius identification instead of leaving a gap at the seam.
 for(let j=0;j<=rails;j++){
  const amp=halfWidth*j/rails,offset=phase*.08;ctx.beginPath();
  for(let i=0;i<=steps;i++){
   const u=i/steps*Math.PI*2,v=amp*Math.cos(u/2+offset);
   const [x,y]=project(u,v);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  lineStyle(rr(.06,.18),rr(.7,1.7));ctx.stroke();
 }
 // Cross-band contours span the width; their endpoints lie on the band edges.
 const crossCount=ri(12,20);
 for(let k=0;k<crossCount;k++){
  const u=phase+k*Math.PI*2/crossCount;ctx.beginPath();
  for(let j=0;j<=160;j++){
   const v=-halfWidth+2*halfWidth*j/160,[x,y]=project(u,v);
   if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  lineStyle(rr(.08,.2),rr(.8,1.8));ctx.stroke();
 }
 finish();
}
function hopfLink(){
 centered();const R=rr(350,430),steps=1600,tilt=rr(.7,1.05),phase=rr(0,Math.PI*2),layers=ri(8,16);
 // Two spatially linked circles, orthogonal in 3D and projected onto the plane.
 for(let layer=layers;layer>=1;layer--){const r=R*(.78+.22*layer/layers),offset=(layer-(layers+1)/2)*2.3;
  for(let loop=0;loop<2;loop++){ctx.beginPath();
   for(let i=0;i<=steps;i++){const t=i/steps*Math.PI*2+phase;
    let x,y,z;
    if(loop===0){x=(r+offset)*Math.cos(t);y=(r+offset)*Math.sin(t);z=0}
    else{x=0;y=(r+offset)*Math.cos(t)*Math.cos(tilt)-(r+offset)*Math.sin(t)*Math.sin(tilt);z=(r+offset)*Math.cos(t)*Math.sin(tilt)+(r+offset)*Math.sin(t)*Math.cos(tilt)}
    const px=x+z*.34,py=y-z*.12;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)
   }
   lineStyle(rr(.05,.17),rr(.7,1.6));ctx.stroke();
  }
 }
 finish();
}
function borromeanRings(){
 centered();const R=rr(400,490),steps=2400,layers=ri(5,10),phase=rr(0,Math.PI*2),tilt=rr(.72,1.02);
 // Three symmetric closed curves using a standard trigonometric projection of Borromean rings.
 function borromean(t,which,scale){
  const a=t+phase;
  let x,y,z;
  if(which===0){x=Math.cos(a);y=Math.sin(a)*Math.cos(tilt);z=Math.sin(a)*Math.sin(tilt)}
  else if(which===1){x=Math.cos(a+Math.PI*2/3);y=Math.sin(a+Math.PI*2/3)*Math.cos(tilt);z=Math.sin(a+Math.PI*2/3)*Math.sin(tilt)}
  else{x=Math.cos(a+Math.PI*4/3);y=Math.sin(a+Math.PI*4/3)*Math.cos(tilt);z=Math.sin(a+Math.PI*4/3)*Math.sin(tilt)}
  // A gentle three-lobed deformation separates the projected loops while retaining circular silhouettes.
  const d=1+.12*Math.cos(3*a+which*Math.PI*2/3);return [R*scale*x*d+z*R*.18,R*scale*y*d-z*R*.1];
 }
 for(let layer=layers;layer>=1;layer--){const scale=.78+.22*layer/layers;
  for(let which=0;which<3;which++){ctx.beginPath();for(let i=0;i<=steps;i++){const t=i/steps*Math.PI*2,[x,y]=borromean(t,which,scale);if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)}lineStyle(rr(.045,.15),rr(.7,1.5));ctx.stroke()}
 }
 finish();
}

function drawSignatureFinish(){
 // A restrained signature layer: organic contour drift, interference, intentional gaps,
 // selective accents and occasional over-under interruptions. All values are random and seed-driven.
 const p=activePalette,ink=p.ink,accent=p.accent;track(ink);track(accent);
 ctx.save();ctx.translate(CX,CY);
 const scale=rr(.66,.91),lobes=ri(3,8),phase=rr(0,Math.PI*2),amp=rr(5,24),rings=ri(5,11);
 // Organic contour field: correlated radial modulation keeps neighbouring contours related.
 ctx.globalAlpha=rr(.10,.24);ctx.strokeStyle=ink;ctx.lineWidth=rr(.55,1.1);
 for(let k=0;k<rings;k++){
  const base=rr(180,570)+k*rr(7,18);ctx.beginPath();
  for(let i=0;i<=480;i++){
   const a=i/480*Math.PI*2;
   const r=base+Math.sin(a*lobes+phase)*amp+Math.sin(a*(lobes+2)+phase*.7)*amp*.28;
   const x=Math.cos(a)*r*scale,y=Math.sin(a)*r*scale;
   if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }ctx.closePath();ctx.stroke();
 }
 // Moiré field: lightly offset wave contours create interference without gradients or depth shading.
 ctx.globalAlpha=rr(.07,.16);ctx.lineWidth=rr(.45,.85);ctx.strokeStyle=rr(0,1)<.5?ink:accent;
 const centerX=rr(-90,90),centerY=rr(-90,90),step=rr(13,23);
 for(let k=0;k<ri(9,17);k++){
  const r=230+k*step;ctx.beginPath();ctx.ellipse(centerX,centerY,r,r*rr(.92,1.04),rr(-.12,.12),rr(0,.2),Math.PI*2-rr(0,.2));ctx.stroke();
 }
 // Negative-space interruption: remove a small, organically bounded region with the palette ground.
 if(rr(0,1)<.72){
  const a=rr(0,Math.PI*2),r=rr(190,430),x=Math.cos(a)*r,y=Math.sin(a)*r;
  ctx.globalAlpha=rr(.86,.98);ctx.fillStyle=p.bg;ctx.beginPath();ctx.ellipse(x,y,rr(24,68),rr(18,54),a+rr(-.3,.3),0,Math.PI*2);ctx.fill();
  // A few open contour fragments frame the void, rather than making a hard badge-like shape.
  ctx.globalAlpha=rr(.22,.48);ctx.strokeStyle=accent;ctx.lineWidth=rr(.7,1.2);
  for(let j=0;j<ri(2,4);j++){ctx.beginPath();ctx.ellipse(x,y,35+j*rr(8,14),27+j*rr(7,12),a,rr(-1.9,-1.2),rr(.3,1.2));ctx.stroke()}
 }
 // Signature contour fragments: a sparse set of deliberate arcs in the palette accent.
 ctx.globalAlpha=rr(.28,.58);ctx.strokeStyle=accent;ctx.lineWidth=rr(.7,1.35);
 const fragments=ri(4,9);
 for(let i=0;i<fragments;i++){
  const a=rr(0,Math.PI*2),r=rr(270,630),span=rr(.08,.3);
  ctx.beginPath();ctx.arc(0,0,r,a,a+span);ctx.stroke();
 }
 // Apparent over-under weaving: short background-coloured knockouts crossed by accent bridges.
 if(rr(0,1)<.65){
  const count=ri(3,7);for(let i=0;i<count;i++){
   const a=rr(0,Math.PI*2),r=rr(210,560),x=Math.cos(a)*r,y=Math.sin(a)*r,ang=a+Math.PI/2+rr(-.35,.35),len=rr(9,21);
   ctx.globalAlpha=.96;ctx.strokeStyle=p.bg;ctx.lineWidth=rr(3.5,6.5);ctx.beginPath();ctx.moveTo(x-Math.cos(ang)*len,y-Math.sin(ang)*len);ctx.lineTo(x+Math.cos(ang)*len,y+Math.sin(ang)*len);ctx.stroke();
   ctx.globalAlpha=rr(.35,.7);ctx.strokeStyle=accent;ctx.lineWidth=rr(.65,1.1);ctx.beginPath();ctx.moveTo(x-Math.cos(ang)*len*.8,y-Math.sin(ang)*len*.8);ctx.lineTo(x+Math.cos(ang)*len*.8,y+Math.sin(ang)*len*.8);ctx.stroke();
  }
 }
 ctx.restore();ctx.globalAlpha=1;
}

function drawAspectBackdrop() {
  if (W === H) return;
  ctx.save(); ctx.translate(CX, CY);
  const rings = Math.round(34 * (W * H) / (1800 * 1800));
  const phase = rr(0, Math.PI * 2), lobes = ri(3, 8);
  for (let k = 1; k <= rings; k++) {
    const f = k / rings;
    const rx = (W / 2 - 30) * f, ry = (H / 2 - 30) * f;
    ctx.beginPath();
    for (let i = 0; i <= 360; i++) {
      const a = i / 360 * Math.PI * 2;
      const wob = 1 + Math.sin(a * lobes + phase + k * 0.07) * 0.012;
      const x = Math.cos(a) * rx * wob, y = Math.sin(a) * ry * wob;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    lineStyle(0.05 + 0.13 * f, rr(0.6, 1.6));
    ctx.stroke();
  }
  ctx.restore();
}
function render(ctxIn, width, height, rngIn, options) {
  ctx = ctxIn; rng = rngIn;
  W = 1800 * Math.max(1, width / height);
  H = 1800 * Math.max(1, height / width);
  CX = W / 2; CY = H / 2;
  coloursUsed = new Set(); strokeCycle = 0;
  const family = families[ri(0, families.length - 1)];
  activePalette = resolvePalette(options || {});
  // Original: one of 5 discrete thickness levels [1, 1.45, 2.05, 2.9, 4.0].
  // Adapted to a continuous log-scale factor over the same 1..4 range.
  thicknessFactor = Math.exp(rr(0, Math.log(4)));
  densityFactor = rr(0.65, 1.4);
  asymmetryFactor = rr(0, 1);
  voidFactor = rr(0.75, 1.15);
  setup();
  ctx.save();
  try {
    ctx.scale(Math.min(width, height) / 1800, Math.min(width, height) / 1800);
    bg();
    ctx.save();
    ctx.translate(CX, CY); ctx.scale(voidFactor, voidFactor); ctx.translate(-CX, -CY);
    ctx.transform(1, 0, asymmetryFactor * 0.12, 1, 0, 0);
    ctx.beginPath(); ctx.ellipse(CX, CY, W === H ? 820 : W / 2 - 20, W === H ? 820 : H / 2 - 20, 0, 0, Math.PI * 2); ctx.clip();
    drawAspectBackdrop();
    family.draw();
    drawSignatureFinish();
    ctx.restore();
  } finally { ctx.restore(); }
  return {
    // Original metadata densityPercent = round(densityFactor * 100), 65..140.
    density: Math.round(densityFactor * 100),
    discPercent: null,
    pattern: family.name,
    paletteName: activePalette.name,
    coloursUsed: Array.from(coloursUsed),
    traitList: [
      { name: 'Family', value: family.name },
      { name: 'Palette', value: activePalette.name },
      { name: 'Density', value: Math.round(densityFactor * 100) + '%' },
      { name: 'Thickness', value: Number(thicknessFactor.toFixed(2)) }
    ]
  };
}
window.GenesisEngines = window.GenesisEngines || {};
window.GenesisEngines['lineform'] = {
  id: 'lineform',
  name: 'LINEFORM',
  supportsExternalPalette: true,
  traits: { density: true, disc: false },
  render: render
};
})();

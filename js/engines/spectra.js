/* SPECTRA — extracted pure art engine (Bauhaus geometric composition).
   Source: SPECTRA_Unlimited_Random_Palettes.html (procedural SVG card).
   Universal-palette adaptation: an external palette replaces SPECTRA's own
   unlimited random palette generation (see inventory); with no external
   palette the original Oklch/Oklab palette generator runs unchanged.
   Card frame, titles, swatches, rarity text and exports were shell and are
   not included. Aspect: the logical composition space expands along the
   long axis from its 860x785 square-frame size (landscape: H=785,
   W=785*aspect; portrait: W=860, H=860/aspect) and is drawn with a uniform
   scale, so circles/squares are never stretched. Anchors spread with W/H,
   grid-like motifs gain columns/rows along the long axis, and the shape
   budget scales with logical area. At 1:1 W/H, budget, anchors and the
   original scale are exactly as before. */
(function () {
"use strict";
const RARITY=[{name:"Common",family:1,weight:40},{name:"Uncommon",family:2,weight:25},{name:"Rare",family:3,weight:18},{name:"Epic",family:4,weight:12},{name:"Legendary",family:5,weight:5}];
const CFG={rarity:RARITY};
const pick=(r,a)=>r.pick(a);
const between=(r,min,max)=>r.range(min,max);
const integer=(r,min,max)=>r.int(min,max);
const PALETTE_NAME_VOCAB={
 red:{words:["CRIMSON","RUBY","SCARLET","GARNET","VERMILION"],nouns:["EMBER","PULSE","BLOOM","SIGNAL"]},
 orange:{words:["AMBER","CINNABAR","TANGERINE","COPPER","PERSIMMON"],nouns:["GLOW","FURNACE","DUSK","FLARE"]},
 yellow:{words:["SAFFRON","GOLDEN","CITRINE","MARIGOLD","SOLAR"],nouns:["HALO","RADIANCE","FIELD","LIGHT"]},
 green:{words:["VERDANT","JADE","MOSS","FERN","VIRIDIAN","CYPRESS","OLIVE","LAUREL"],nouns:["CANOPY","GROVE","GARDEN","FOLIAGE","MEADOW"]},
 teal:{words:["TEAL","LAGOON","JADE","AQUAMARINE","TURQUOISE"],nouns:["TIDE","CURRENT","REEF","ESTUARY"]},
 blue:{words:["COBALT","CERULEAN","AZURE","SAPPHIRE","GLACIAL","ARCTIC","POLAR","ULTRAMARINE"],nouns:["HORIZON","TIDE","MIRAGE","DEPTH","ICEFIELD"]},
 violet:{words:["VIOLET","IRIS","AMETHYST","INDIGO","ORCHID"],nouns:["VEIL","DUSK","ECHO","AFTERGLOW"]},
 magenta:{words:["FUCHSIA","MAGENTA","ORCHID","MULBERRY","RASPBERRY"],nouns:["STATIC","BLOOM","NEBULA","PULSE"]},
 neutral:{words:["MINERAL","ASHEN","SILVER","STONE","SMOKE","PEARL"],nouns:["FORM","MATTER","HORIZON","STUDY"]}
};
const BAUHAUS_BLUEPRINTS=[
 "Quarter-circle fields","Monumental arches","Hairpin corridors","Concentric discs",
 "Vesica intersections","Parallel wave bands","Radial fan","Checkerboard blocks",
 "Modular mosaic","Rotated diamonds","Orthogonal grid","Crosshatch structure",
 "Triangular tessellation","Rosette system","Stepped geometry","Disc and stripe",
 "Semicircle stacks","Offset circle matrix","Nested arc corridors","Nested squares",
 "Interlocking rings","Chevron rhythm","Sunburst geometry","Circular grid",
 "Semicircle modules","Diagonal band system","Overlapping rectangles","Orbital geometry",
 "Scalloped modules","Geometric labyrinth","Stepped fields","Split-plane geometry"
];
const COMPOSITION_SYSTEMS = [
 "Concentric","Radial","Linear","Modular",
 "Interlocking","Architectural","Directional","Field-based"
];
const MOTIF_SYSTEM = [
 7,5,0,0,4,2,1,3,3,7,3,2,3,1,5,2,
 3,7,0,5,4,6,1,7,3,2,5,4,0,0,6,7
];
function weightedRarity(r){let n=r()*100;for(const item of CFG.rarity){n-=item.weight;if(n<0)return item}return CFG.rarity[0]}
function hexToRgb(hex){return{r:parseInt(hex.slice(1,3),16),g:parseInt(hex.slice(3,5),16),b:parseInt(hex.slice(5,7),16)}}
function luminance(hex){const c=hexToRgb(hex),v=[c.r,c.g,c.b].map(x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)});return.2126*v[0]+.7152*v[1]+.0722*v[2]}
function srgbToLinear(v){v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
function linearToSrgb(v){return 255*(v<=.0031308?12.92*v:1.055*Math.pow(Math.max(0,v),1/2.4)-.055)}
function hexToOklab(hex){
 const {r,g,b}=hexToRgb(hex),R=srgbToLinear(r),G=srgbToLinear(g),B=srgbToLinear(b);
 const l=Math.cbrt(.4122214708*R+.5363325363*G+.0514459929*B);
 const m=Math.cbrt(.2119034982*R+.6806995451*G+.1073969566*B);
 const ss=Math.cbrt(.0883024619*R+.2817188376*G+.6299787005*B);
 return {L:.2104542553*l+.793617785*m-.0040720468*ss,a:1.9779984951*l-2.428592205*m+.4505937099*ss,b:.0259040371*l+.7827717662*m-.808675766*ss};
}
function oklabToHex({L,a,b}){
 const l=Math.pow(L+.3963377774*a+.2158037573*b,3),m=Math.pow(L-.1055613458*a-.0638541728*b,3),ss=Math.pow(L-.0894841775*a-1.291485548*b,3);
 const rgb=[4.0767416621*l-3.3077115913*m+.2309699292*ss,-1.2684380046*l+2.6097574011*m-.3413193965*ss,-.0041960863*l-.7034186147*m+1.707614701*ss].map(linearToSrgb);
 return '#'+rgb.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('').toUpperCase();
}
function oklchToHexGamutMapped(L,C,h){
 const rad=h*Math.PI/180;let a=C*Math.cos(rad),b=C*Math.sin(rad),hex=oklabToHex({L,a,b});
 // Binary-search chroma toward the sRGB gamut boundary; preserve hue/lightness.
 const lab=hexToOklab(hex),err=Math.hypot(lab.L-L,lab.a-a,lab.b-b);
 if(err<.012)return hex;
 let lo=0,hi=C,best=oklabToHex({L,a:0,b:0});
 for(let i=0;i<16;i++){const mid=(lo+hi)/2,candidate=oklabToHex({L,a:mid*Math.cos(rad),b:mid*Math.sin(rad)}),actual=hexToOklab(candidate);if(Math.hypot(actual.L-L,actual.a-mid*Math.cos(rad),actual.b-mid*Math.sin(rad))<.012){lo=mid;best=candidate}else hi=mid;}
 return best;
}
function oklabDistance(a,b){return Math.hypot(a.L-b.L,a.a-b.a,a.b-b.b)}
function oklabToOklch(c){return{L:c.L,C:Math.hypot(c.a,c.b),h:(Math.atan2(c.b,c.a)*180/Math.PI+360)%360}}
function paletteAreaWeights(n){const sets={2:[.72,.28],3:[.56,.29,.15],4:[.50,.25,.15,.10],5:[.48,.24,.14,.09,.05]};return sets[n].slice()}
function harmonyStrategies(){return ['analogous','complementary','split-complementary','triadic','tetradic','monochromatic','layered-tonal','controlled-dissonance','unconstrained-discovery']}
function buildOklchCandidate(r,count,strategy){
 const base=between(r,0,360),offsets=[];
 if(strategy==='analogous'){for(let i=0;i<count;i++)offsets.push((i-(count-1)/2)*between(r,13,24));}
 else if(strategy==='complementary')offsets.push(...Array.from({length:count},(_,i)=>i%2?180+(r()-.5)*18:(r()-.5)*12));
 else if(strategy==='split-complementary')offsets.push(...Array.from({length:count},(_,i)=>i===0?0:i%2?150+(r()-.5)*14:210+(r()-.5)*14));
 else if(strategy==='triadic')offsets.push(...Array.from({length:count},(_,i)=>[0,120,240,120,240][i]+(r()-.5)*14));
 else if(strategy==='tetradic')offsets.push(...Array.from({length:count},(_,i)=>[0,90,180,270,90][i]+(r()-.5)*12));
 else if(strategy==='monochromatic')offsets.push(...Array.from({length:count},()=> (r()-.5)*5));
 else if(strategy==='layered-tonal')offsets.push(...Array.from({length:count},()=> (r()-.5)*55));
 else if(strategy==='controlled-dissonance')offsets.push(...Array.from({length:count},(_,i)=>i===count-1?between(r,165,245):(i*between(r,18,42))));
 else offsets.push(...Array.from({length:count},()=>between(r,0,360)));
 const weights=paletteAreaWeights(count),colours=[];
 for(let i=0;i<count;i++){
   let L,C,h=(base+offsets[i]+360)%360;
   if(strategy==='monochromatic'||strategy==='layered-tonal')L=[.34,.49,.63,.77,.88][i]??between(r,.35,.86);
   else L=between(r,.30,.88);
   if(strategy==='layered-tonal')C=between(r,.035,.14);
   else C=between(r,.07,.24);
   if(strategy==='unconstrained-discovery')C=between(r,.035,.27);
   if(strategy==='controlled-dissonance'&&i===count-1){L=between(r,.38,.78);C=between(r,.18,.28)}
   colours.push(oklchToHexGamutMapped(L,C,h));
 }
 return {colours,weights,strategy};
}
function scoreOklchCandidate(candidate){
 const labs=candidate.colours.map(hexToOklab),lch=labs.map(oklabToOklch),Ls=labs.map(c=>c.L),Cs=lch.map(c=>c.C);
 const range=Math.max(...Ls)-Math.min(...Ls),meanC=Cs.reduce((a,b)=>a+b,0)/Cs.length;
 const distances=[];for(let i=0;i<labs.length;i++)for(let j=i+1;j<labs.length;j++)distances.push(oklabDistance(labs[i],labs[j]));
 const minD=distances.length?Math.min(...distances):.2;
 const tonal=Math.max(0,1-Math.abs(range-.34)/.42),spacing=Math.max(0,Math.min(1,minD/.12));
 const chroma=Math.max(0,1-Math.abs(meanC-.13)/.19);
 const strategy=candidate.strategy;
 let harmony=1;
 if(strategy==='monochromatic')harmony=Math.max(0,1-(Math.max(...lch.map(x=>x.h))-Math.min(...lch.map(x=>x.h)))/70);
 else if(strategy==='analogous')harmony=.8;
 else if(strategy==='unconstrained-discovery')harmony=.55;
 else if(strategy==='controlled-dissonance')harmony=.68;
 const roleBalance=candidate.weights[0]>.45&&candidate.weights[0]<.65?1:.72;
 return .29*tonal+.24*spacing+.18*chroma+.19*harmony+.10*roleBalance;
}
function generateAlgorithmicPalette(r){
 const count=integer(r,2,5),strategies=harmonyStrategies();
 // A candidate pool avoids treating one hue-wheel formula as the definition of harmony.
 const candidates=[];
 for(let i=0;i<30;i++){
   let strategy;
   const roll=r();
   if(roll<.18)strategy='analogous';else if(roll<.34)strategy='complementary';else if(roll<.48)strategy='split-complementary';else if(roll<.60)strategy='triadic';else if(roll<.67)strategy='tetradic';else if(roll<.73)strategy='monochromatic';else if(roll<.83)strategy='layered-tonal';else if(roll<.93)strategy='controlled-dissonance';else strategy='unconstrained-discovery';
   const candidate=buildOklchCandidate(r,count,strategy);
   const unique=candidate.colours.every((c,j)=>candidate.colours.slice(j+1).every(other=>oklabDistance(hexToOklab(c),hexToOklab(other))>.035));
   if(unique)candidates.push({...candidate,score:scoreOklchCandidate(candidate)});
 }
 if(!candidates.length)throw new Error('Unable to construct a valid perceptual palette. Generate again.');
 candidates.sort((a,b)=>b.score-a.score);
 // Select from the upper scoring band, retaining controlled diversity rather than a single optimum.
 const shortlist=candidates.slice(0,Math.max(3,Math.ceil(candidates.length*.35)));
 const chosen=pick(r,shortlist),palette=chosen.colours;
 palette.profile={strategy:chosen.strategy,score:Number(chosen.score.toFixed(3)),roles:count===2?['dominant','accent']:count===3?['dominant','secondary','accent']:count===4?['dominant','secondary','bridge','accent']:['dominant','secondary','bridge','accent','highlight'],areas:chosen.weights,space:'Oklch generation / Oklab comparison'};
 return palette;
}
function paletteColourProfile(palette){
 const labs=palette.map(hexToOklab),weights=palette.profile?.areas||paletteAreaWeights(palette.length);
 let L=0,C=0,aa=0,bb=0,total=0;
 labs.forEach((lab,i)=>{const w=weights[i]??1/palette.length;L+=lab.L*w;C+=Math.hypot(lab.a,lab.b)*w;aa+=lab.a*w;bb+=lab.b*w;total+=w});
 L/=total;C/=total;aa/=total;bb/=total;
 const hue=(Math.atan2(bb,aa)*180/Math.PI+360)%360;
 let family="neutral";
 if(C>=.025){
   if(hue>=345||hue<22)family="red";
   else if(hue<62)family="orange";
   else if(hue<108)family="yellow";
   else if(hue<170)family="green";
   else if(hue<205)family="teal";
   else if(hue<265)family="blue";
   else if(hue<315)family="violet";
   else family="magenta";
 }
 return {L,C,hue,family};
}
function paletteNameAndMood(r,palette){
 const p=paletteColourProfile(palette),v=PALETTE_NAME_VOCAB[p.family]||PALETTE_NAME_VOCAB.neutral;
 let mood;
 if(p.L<.38)mood=["DEEP","NOCTURNAL","SHADOWED","DUSK-LIT"];
 else if(p.L>.76)mood=["PALE","AIRY","SUNLIT","SOFT"];
 else if(p.C>.17)mood=["VIVID","RADIANT","ELECTRIC","SATURATED"];
 else if(p.C<.065)mood=["MUTED","QUIET","DUSTED","SUBTLE"];
 else mood=["BALANCED","RICH","NATURAL","TONAL"];
 const first=pick(r,v.words),second=pick(r,v.nouns);
 return {name:first+" "+second,descriptor:[pick(r,mood),p.family.toUpperCase(),p.C>.17?"HIGH CHROMA":p.C<.065?"LOW CHROMA":"CONTROLLED CHROMA"],profile:p};
}
function makeComposition(r,family,palette,aspect){
 aspect=aspect||1;
 const W=aspect>=1?785*aspect:860,H=aspect>=1?785:860/aspect;
 const fx=W/860,fy=H/785; // anchor spread factors; 1,1 at 1:1
 const C=i=>palette[i%palette.length];
 const motif=integer(r,0,30); // 31 valid motif functions: indices 0–30.
 const budget=Math.round([8,11,16,31,40][family-1]*fx*fy); // +2 geometry elements at every rarity tier, scaled by logical area
 const shapes=[],strokes=[];
 const addShape=(type,attrs)=>{if(shapes.length<budget)shapes.push({type,...attrs})};
 const R=(x,y,w,h,c,rx=0)=>addShape("rect",{x,y,w,h,fill:C(c),rx});
 const D=(x,y,rad,c)=>addShape("circle",{x,y,r:rad,fill:C(c)});
 const P=(d,c)=>addShape("path",{d,fill:C(c)});
 const L=(x1,y1,x2,y2,c,width=3)=>strokes.push({x1,y1,x2,y2,stroke:C(c),width});
 const x=between(r,230*fx,630*fx),y=between(r,190*fy,590*fy),rad=between(r,145,255);
 const left=between(r,90*fx,330*fx),right=between(r,510*fx,770*fx),top=between(r,90*fy,290*fy),bottom=between(r,490*fy,690*fy);
 const colsX=n=>Math.max(n,Math.round(n*fx)),rowsY=n=>Math.max(n,Math.round(n*fy));
 const half=(side,cx,cy,rr,colour)=>{
   if(side===0)P(`M ${cx-rr} ${cy} A ${rr} ${rr} 0 0 1 ${cx+rr} ${cy} L ${cx-rr} ${cy} Z`,colour);
   if(side===1)P(`M ${cx} ${cy-rr} A ${rr} ${rr} 0 0 1 ${cx} ${cy+rr} L ${cx} ${cy-rr} Z`,colour);
   if(side===2)P(`M ${cx+rr} ${cy} A ${rr} ${rr} 0 0 1 ${cx-rr} ${cy} L ${cx+rr} ${cy} Z`,colour);
   if(side===3)P(`M ${cx} ${cy+rr} A ${rr} ${rr} 0 0 1 ${cx} ${cy-rr} L ${cx} ${cy+rr} Z`,colour);
 };
 const arcBand=(cx,cy,outer,inner,side,c)=>{
   // SVG arc radii must be finite and positive. Several low-radius seeds
   // previously produced zero/negative inner radii and malformed path data.
   outer=Math.max(8,Math.min(420,Math.abs(Number(outer)||8)));
   inner=Math.max(4,Math.min(outer-2,Math.abs(Number(inner)||4)));
   const a=side*Math.PI/2-Math.PI/2,b=a+Math.PI;
   const x1=cx+outer*Math.cos(a),y1=cy+outer*Math.sin(a);
   const x2=cx+outer*Math.cos(b),y2=cy+outer*Math.sin(b);
   const x3=cx+inner*Math.cos(b),y3=cy+inner*Math.sin(b);
   const x4=cx+inner*Math.cos(a),y4=cy+inner*Math.sin(a);
   P(`M${x1} ${y1} A${outer} ${outer} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${inner} ${inner} 0 0 0 ${x4} ${y4}Z`,c);
 };
 const diamond=(cx,cy,rx,ry,c)=>P(`M${cx} ${cy-ry} L${cx+rx} ${cy} L${cx} ${cy+ry} L${cx-rx} ${cy}Z`,c);
 const motifs=[
  ()=>{R(0,top,W/2,H-top,1);half(0,right,top+120,rad,2);D(left+100,bottom-80,rad*.62,1);},
  ()=>{R(0,0,W,top,1);P(`M${left} ${H} V${bottom} Q${left} ${top} ${left+rad} ${top} H${right-rad} Q${right} ${top} ${right} ${bottom} V${H}Z`,2);},
  ()=>{arcBand(x,y,rad,rad-42,0,1);arcBand(x,y,rad-62,rad-104,0,2);arcBand(x,y,rad-124,rad-166,0,1);},
  ()=>{D(x,y,rad,1);D(x,y,rad*.68,2);D(x,y,rad*.34,1);},
  ()=>{D(x-rad*.36,y,rad*.64,1);D(x+rad*.36,y,rad*.64,2);},
  ()=>{for(let i=0;i<3;i++)P(`M0 ${top+i*105} Q${x} ${top-110+i*105} ${W} ${top+i*105} L${W} ${top+38+i*105} Q${x} ${top-72+i*105} 0 ${top+143+i*105}Z`,i+1);},
  ()=>{D(x,y,rad,1);for(let i=0;i<3;i++){const a=i*Math.PI/3;L(x,y,x+rad*1.55*Math.cos(a),y+rad*1.55*Math.sin(a),2,5);}},
  ()=>{for(let row=0;row<rowsY(2);row++)for(let col=0;col<colsX(3);col++)R(left+col*150,top+row*150,150,150,(row+col)%2+1);},
  ()=>{for(let i=0;i<colsX(3);i++)R(left+i*145,top+(i%2)*120,145,270-(i%3)*35,i+1);},
  ()=>{diamond(x,y,rad,rad,1);diamond(x,y,rad*.68,rad*.68,2);},
  ()=>{for(let i=0;i<colsX(3);i++)L(left+i*150,0,left+i*150,H,i+1,4);for(let i=0;i<rowsY(2);i++)L(0,top+i*220,W,top+i*220,2,4);},
  ()=>{for(let i=0;i<3;i++){L(left+i*80,top,left+i*80+210,bottom,1,4);L(left+i*80+210,top,left+i*80,bottom,2,4);}},
  ()=>{for(let i=0;i<colsX(3);i++)P(`M${left+i*160} ${bottom} L${left+80+i*160} ${top} L${left+160+i*160} ${bottom}Z`,i+1);},
  ()=>{D(x,y,rad,1);for(let i=0;i<6;i++){const a=i*Math.PI/3;D(x+Math.cos(a)*rad*.72,y+Math.sin(a)*rad*.72,rad*.32,i%2+1);}},
  ()=>{for(let i=0;i<3;i++)R(left+i*90,top+i*90,430-i*180,110, i%2+1);},
  ()=>{D(left+100,y,rad*.7,1);for(let i=0;i<3;i++)L(right-240+i*55,top,right-240+i*55,bottom,2,7);},
  ()=>{for(let i=0;i<colsX(3);i++)half(i%2,left+120+i*210,bottom-80,rad*.62,i+1);},
  ()=>{for(let row=0;row<rowsY(2);row++)for(let col=0;col<colsX(3);col++)D(left+col*150,top+row*230,rad*.34,(row+col)%2+1);},
  ()=>{for(let i=0;i<4;i++)arcBand(x,y,rad-i*34,rad-i*34-17,i%4,i%2+1);},
  ()=>{for(let i=0;i<3;i++)R(left+i*100,top+i*85,430-i*200,430-i*170,i%2+1);},
  ()=>{for(let i=0;i<3;i++){D(x,y,rad-i*55,1+i%2);D(x+rad*.48,y,rad*.34,2);}},
  ()=>{for(let i=0;i<colsX(4);i++)P(`M${left+i*75} ${top} L${left+150+i*75} ${top} L${left+225+i*75} ${top+90} L${left+150+i*75} ${top+180} L${left+i*75} ${top+180} L${left-75+i*75} ${top+90}Z`,i%2+1);},
  ()=>{D(x,y,rad,1);for(let i=0;i<8;i++){const a=i*Math.PI/4;P(`M${x} ${y} L${x+rad*1.45*Math.cos(a-.12)} ${y+rad*1.45*Math.sin(a-.12)} L${x+rad*1.45*Math.cos(a+.12)} ${y+rad*1.45*Math.sin(a+.12)}Z`,i%2+1);}},
  ()=>{for(let i=0;i<colsX(3);i++)for(let j=0;j<rowsY(3);j++)D(left+100+i*190,top+75+j*190,38,(i+j)%2+1);},
  ()=>{for(let i=0;i<colsX(3);i++)half(i%2,left+120+i*230,bottom-40,rad*.7,i%2+1);},
  ()=>{for(let i=0;i<colsX(4);i++)P(`M${left+i*75} 0 L${left+35+i*75} 0 L${right+35+i*75} ${H} L${right+i*75} ${H}Z`,i%2+1);},
  ()=>{R(left,top,280,280,1);R(left+280,top+150,300,300,2);R(left+120,top+300,250,180,1);},
  ()=>{D(x,y,rad,1);D(x+rad*.8,y,rad*.45,2);D(x-rad*.8,y,rad*.3,2);},
  ()=>{for(let i=0;i<4;i++)arcBand(x,y,rad-i*40,rad-i*40-20,i%2,i%2+1);},
  ()=>{for(let i=0;i<3;i++)R(left+i*130,top+i*100,400-i*150,90,1+i%2);},
  ()=>{R(0,0,W/2,H,1);R(W/2,0,W/2,H,2);D(W/2,top+180,rad,1);D(W/2,bottom-120,rad*.55,2);}
 ];
 if(typeof motifs[motif]!=="function"){
   throw new Error(`Invalid geometric blueprint index ${motif}. Check the motif catalogue.`);
 }
 motifs[motif]();

 // Add structured secondary geometry until the +50% family-specific density budget is met.
 // Details reinforce the selected blueprint instead of introducing unrelated random clutter.
 let detail=0;
 const detailLimit=budget*4;
 while(shapes.length<budget && detail<detailLimit){
   const k=detail++;
   if(motif===2||motif===18||motif===28){
     // Nested arc contours: consistent spacing creates a measured optical rhythm.
     const rr=Math.max(30,rad-25*(k+1));
     arcBand(x,y,rr,Math.max(12,rr-10),k%4,k%2+1);
   }else if(motif===3||motif===4||motif===13||motif===20||motif===22||motif===27){
     // Concentric and interlocking systems gain smaller counter-forms.
     const rr=Math.max(18,rad-(k+1)*27);
     D(x+(k%2?rad*.48:0),y+(k%3===0?rad*.12:0),rr,k%2+1);
   }else if(motif===7||motif===8||motif===10||motif===11||motif===12||motif===23){
     // Modular systems use repeated subdivisions and alternating diagonals.
     const xx=left+(k%5)*92*fx, yy=top+Math.floor(k/5)*82*fy;
     if(k%3===0)L(xx,yy,xx+82,yy+82,k%2+1,2.5);
     else if(k%3===1)R(xx,yy,72,72,k%2+1);
     else R(xx+18,yy+18,36,36,k%2+1,0);
   }else if(motif===9||motif===21||motif===25){
     // Diamond systems build nested lozenges and directional repetition.
     diamond(left+85+(k%4)*145*fx,top+85+Math.floor(k/4)*112*fy,42+(k%2)*12,58+(k%3)*9,k%2+1);
   }else if(motif===5){
     // Parallel wave bands must add drawable shapes here. Adding only strokes
     // leaves shapes.length unchanged and causes the detail loop to run forever.
     const yy=top+65+(k%8)*48*fy;
     P(`M0 ${yy} Q${x} ${yy-28} ${W} ${yy} L${W} ${yy+12} Q${x} ${yy-16} 0 ${yy+12}Z`,k%2+1);
   }else{
     // General systems use paired geometric modules with controlled scale shifts.
     const xx=left+(k%4)*125*fx,yy=top+Math.floor(k/4)*112*fy;
     if(k%3===0)D(xx,yy,Math.max(18,rad*.18),k%2+1);
     else if(k%3===1)R(xx,yy,Math.max(42,rad*.28),Math.max(42,rad*.28),k%2+1);
     else diamond(xx,yy,Math.max(28,rad*.16),Math.max(38,rad*.2),k%2+1);
   }
 }
 // Fail safely rather than allowing a future motif bug to lock the browser.
 while(shapes.length<budget){
   const k=shapes.length;
   const xx=left+(k%4)*125*fx,yy=top+Math.floor(k/4)*112*fy;
   D(xx,yy,Math.max(18,rad*.16),k%2+1);
 }
 // Fine construction lines: +50% linework density, rounded up at each rarity tier.
 const lineCount=Math.round([2,3,5,8,11][family-1]*Math.sqrt(fx*fy));
 for(let i=0;i<lineCount;i++){
   const yy=between(r,top,Math.min(H-40,bottom+80));
   const xx=between(r,35*fx,620*fx);
   const span=between(r,130*fx,360*fx);
   L(xx,yy,Math.min(W-20,xx+span),yy,i+1,family>=4?3:2);
   // Selected parallel companion lines strengthen rhythm without adding clutter.
   if(i%3===0 && strokes.length < lineCount+Math.ceil(lineCount/3)){
     const offset=between(r,8,18);
     L(xx,yy+offset,Math.min(W-20,xx+span),yy+offset,i+1,family>=4?1.8:1.4);
   }
 }

 // PALETTE COVERAGE LOCK:
 // Every generated palette colour must appear in the central Bauhaus artwork.
 // Preserve the selected motif, shape geometry, stroke count and family density.
 // Distribute colours across the existing shapes first, then existing strokes.
 const artElements = [
   ...shapes.map((shape,index)=>({kind:"shape",index})),
   ...strokes.map((stroke,index)=>({kind:"stroke",index}))
 ];
 if(artElements.length < palette.length){
   throw new Error("Composition does not contain enough drawable elements to use every palette colour.");
 }
 const targetWeights=palette.profile?.areas||palette.map(()=>1/palette.length);
 // Allocate existing geometry by palette role weights, with at least one
 // occurrence of every colour. This controls element allocation, not measured
 // pixel coverage; rendered-area calibration remains a separate future test.
 const shapeCounts=targetWeights.map((weight,i)=>Math.max(1,Math.floor(weight*shapes.length)));
 while(shapeCounts.reduce((a,b)=>a+b,0)>shapes.length){
   let largest=shapeCounts.indexOf(Math.max(...shapeCounts));
   if(shapeCounts[largest]>1)shapeCounts[largest]--;else break;
 }
 while(shapeCounts.reduce((a,b)=>a+b,0)<shapes.length){
   let largest=targetWeights.indexOf(Math.max(...targetWeights));shapeCounts[largest]++;
 }
 let shapeCursor=0;
 shapeCounts.forEach((count,colourIndex)=>{
   for(let n=0;n<count&&shapeCursor<shapes.length;n++,shapeCursor++)shapes[shapeCursor].fill=palette[colourIndex];
 });
 strokes.forEach((stroke,index)=>{stroke.stroke=palette[(index+1)%palette.length]});

 const compositionMode=MOTIF_SYSTEM[motif];
 // QUZENU ART DNA quality gate: the primary geometric system must remain
 // identifiable, all geometry stays flat/crisp, and the selected palette
 // must be the only colour source for the central artwork.
 const usedColours=new Set([
   ...shapes.map(shape=>shape.fill),
   ...strokes.map(stroke=>stroke.stroke)
 ]);
 if(palette.some(colour=>!usedColours.has(colour))){
   throw new Error("ART DNA palette coverage check failed. Generate another composition.");
 }
 return {
   shapes,strokes,motif,
   motifName:BAUHAUS_BLUEPRINTS[motif],
   mode:compositionMode,
   compositionFamily:COMPOSITION_SYSTEMS[compositionMode],
   artDirection:"QUZENU — Bauhaus-inspired geometric abstraction / Mid-Century Modernist poster art",
   fingerprint:JSON.stringify({family,motif,shapes,strokes})
 };
}

function normalisePalette(palette){
  if(!Array.isArray(palette))return null;
  const seen=new Set(),out=[];
  for(const c of palette){
    if(typeof c!=="string")continue;
    const hex=c.trim().toUpperCase();
    if(/^#[0-9A-F]{6}$/.test(hex)&&!seen.has(hex)){seen.add(hex);out.push(hex);}
  }
  return out.length?out:null;
}
function render(ctx,width,height,rng,options){
  const opts=options||{};
  const rarity=weightedRarity(rng);
  let family=rarity.family;
  const external=normalisePalette(opts.palette);
  let palette,paletteName;
  if(external){
    // GENARTLAB palette adjustment: darkest colour is the dominant
    // background/ground (preserving poster contrast); the rest keep
    // supplied order. makeComposition's coverage lock then distributes
    // every colour (darkest included) across the shapes.
    let darkestIndex=0;
    external.forEach((c,i)=>{if(luminance(c)<luminance(external[darkestIndex]))darkestIndex=i;});
    palette=[external[darkestIndex],...external.filter((c,i)=>i!==darkestIndex)];
    paletteName=typeof opts.paletteName==="string"&&opts.paletteName?opts.paletteName:null;
    // Guarantee enough drawable elements for the coverage lock.
    const budgets=[8,11,16,31,40];
    while(family<5&&budgets[family-1]<palette.length)family++;
  }else{
    palette=generateAlgorithmicPalette(rng);
    paletteName=paletteNameAndMood(rng,palette).name;
  }
  const composition=makeComposition(rng,family,palette,width/height);
  ctx.save();
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  ctx.fillStyle=palette[0];ctx.fillRect(0,0,width,height);
  ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();
  // Uniform scale from the expanded logical space (original 860x785
  // mapping preserved exactly at 1:1).
  if(width===height)ctx.scale(width/860,height/785);
  else{const s=width>=height?height/785:width/860;ctx.scale(s,s);}
  for(const s of composition.shapes){
    ctx.fillStyle=s.fill;
    if(s.type==="rect"){
      if(s.rx&&typeof ctx.roundRect==="function"){ctx.beginPath();ctx.roundRect(s.x,s.y,s.w,s.h,s.rx);ctx.fill();}
      else ctx.fillRect(s.x,s.y,s.w,s.h);
    }else if(s.type==="circle"){
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
    }else if(s.type==="path"){
      ctx.fill(new Path2D(s.d));
    }
  }
  ctx.lineCap="butt";ctx.lineJoin="miter";
  for(const l of composition.strokes){
    ctx.strokeStyle=l.stroke;ctx.lineWidth=l.width;
    ctx.beginPath();ctx.moveTo(l.x1,l.y1);ctx.lineTo(l.x2,l.y2);ctx.stroke();
  }
  ctx.restore();
  return {
    density:composition.shapes.length,
    discPercent:null,
    pattern:composition.motifName,
    paletteName:paletteName,
    coloursUsed:(external||palette).slice(),
    traitList:[
      {name:'Motif',value:composition.motifName},
      {name:'Palette',value:paletteName},
      {name:'Shapes',value:composition.shapes.length},
      {name:'System',value:composition.compositionFamily}
    ]
  };
}
window.GenesisEngines=window.GenesisEngines||{};
window.GenesisEngines['spectra']={id:'spectra',name:'SPECTRA',supportsExternalPalette:true,traits:{density:true,disc:false},render:render};
})();

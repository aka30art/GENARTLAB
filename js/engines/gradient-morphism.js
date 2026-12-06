/* GRADIENT MORPHISM — extracted pure art engine.
   Source: gradient_morphism_engine_v1.html (Canvas 2D).
   External palette is native to the original (palette textarea); here it
   arrives via options.palette and every colour is a stop of the base
   gradient. Controls, metadata, quality check and exports were shell.
   Note: makeCanvas uses document.createElement for offscreen passes,
   exactly as the original did. */
(function () {
"use strict";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rand=(r,a,b)=>r.range(a,b);
const pick=(r,a)=>r.pick(a);
const weighted=(r,items)=>{let n=r()*items.reduce((s,x)=>s+x[1],0);for(const x of items){n-=x[1];if(n<=0)return x[0];}return items[items.length-1][0];};
function hexRGB(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function cssColor(h,a=1){return `rgba(${hexRGB(h).join(",")},${clamp(a)})`;}
const DEFAULT_PALETTE={name:"Chromatic Atmosphere",hex:["#182B55","#386A91","#77A6B8","#C4C9B8","#E8B98B","#B76D66"]};
const FAMILIES=[
 ["CHROMATIC CLOUDS",18],["FROSTED ARCHITECTURE",15],["OPTICAL FLUIDITY",14],["DIFFUSION FIELDS",13],
 ["LIQUID TRANSPARENCY",13],["CHROMATIC FRAGMENTS",10],["DEPTH COMPRESSION",9],["ATMOSPHERIC HORIZONS",8]
];
function buildConfig(r,palette){
 const family=weighted(r,FAMILIES);
 const count=r.int(4,9);
 const fields=[];
 for(let i=0;i<count;i++){
   const angle=rand(r,0,Math.PI*2),elong=rand(r,1.05,2.5),scale=rand(r,.17,.48);
   fields.push({x:rand(r,-.08,1.08),y:rand(r,-.08,1.08),rx:scale*(r()<.5?elong:1),ry:scale*(r()<.5?1:elong),
     angle,colour:r.int(0,palette.hex.length-1),secondary:r.int(0,palette.hex.length-1),
     opacity:rand(r,.24,.76),falloff:rand(r,1.3,3.4),kind:pick(r,["radial","elliptical","linear","bloom","organic"]),phase:rand(r,0,Math.PI*2),intensity:rand(r,.55,1.25)});
 }
 const forms=[],formCount=r.int(3,7);
 for(let i=0;i<formCount;i++)forms.push({x:rand(r,.08,.92),y:rand(r,.08,.92),rx:rand(r,.09,.35),ry:rand(r,.035,.22),rotation:rand(r,0,Math.PI),colour:r.int(0,palette.hex.length-1),alpha:rand(r,.09,.34),lobes:r.int(5,9),warp:rand(r,.04,.2),kind:pick(r,["membrane","ribbon","ellipse","contour"])});
 const glass=[],glassCount=r.int(3,7);
 for(let i=0;i<glassCount;i++)glass.push({x:rand(r,.1,.9),y:rand(r,.1,.9),w:rand(r,.16,.55),h:rand(r,.12,.46),rotation:rand(r,-1.1,1.1),material:weighted(r,[["clear",22],["frosted",24],["milky",16],["diffused",15],["layered",13],["refractive",10]]),alpha:rand(r,.12,.38),blur:rand(r,.8,5),refraction:rand(r,.5,3.8),edge:rand(r,.08,.25),colour:r.int(0,palette.hex.length-1),phase:rand(r,0,Math.PI*2)});
 const blur={sharp:rand(r,.12,.3),diffused:rand(r,.28,.58),deep:rand(r,.08,.24),grain:rand(r,.012,.04),grainScale:rand(r,.7,1.8)};
 const lighting=Array.from({length:r.int(2,4)},()=>({x:rand(r,0,1),y:rand(r,0,1),radius:rand(r,.12,.4),colour:r.int(0,palette.hex.length-1),alpha:rand(r,.05,.18)}));
 const cfg={family,fields,forms,glass,blur,lighting,grain:{amount:rand(r,.012,.035),scale:rand(r,.8,1.8)},composition:{density:rand(r,.38,.78),asymmetry:rand(r,.12,.34),negativeSpace:rand(r,.18,.42),flow:rand(r,0,Math.PI*2)}};
 return cfg;
}
function makeCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function releaseCanvas(c){try{c.width=0;c.height=0;}catch(e){}} // free backing store now (iOS canvas-memory budget)
function pathOrganic(ctx,x,y,rx,ry,rot,lobes,warp,phase){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);const pts=[];
 for(let i=0;i<lobes*3;i++){const a=i/(lobes*3)*Math.PI*2;const mod=1+warp*(Math.sin(a*3+phase)*.55+Math.cos(a*5-phase)*.3+Math.sin(a*7+phase*.4)*.15);pts.push([Math.cos(a)*rx*mod,Math.sin(a)*ry*mod]);}
 ctx.beginPath();ctx.moveTo((pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2);
 for(let i=0;i<pts.length;i++){const p=pts[i],n=pts[(i+1)%pts.length],mid=[(p[0]+n[0])/2,(p[1]+n[1])/2];ctx.quadraticCurveTo(p[0],p[1],mid[0],mid[1]);}
 ctx.closePath();ctx.restore();
}
function drawField(ctx,f,cfg,pal,w,h){
 // Aspect: centres spread over w x h; radii use the area scale
 // sqrt(w*h) (= w = h at 1:1) so field shapes keep their proportions
 // instead of stretching with the frame.
 const base=Math.sqrt(w*h),x=f.x*w,y=f.y*h,rx=f.rx*base,ry=f.ry*base;
 ctx.save();ctx.translate(x,y);ctx.rotate(f.angle);
 const grad=ctx.createRadialGradient(0,0,0,0,0,Math.max(rx,ry));
 const c1=pal.hex[f.colour],c2=pal.hex[f.secondary];
 grad.addColorStop(0,cssColor(c1,f.opacity));grad.addColorStop(.38,cssColor(c1,f.opacity*.76));grad.addColorStop(.72,cssColor(c2,f.opacity*.34));grad.addColorStop(1,cssColor(c2,0));
 ctx.globalCompositeOperation="screen";ctx.fillStyle=grad;
 if(f.kind==="linear"){const g=ctx.createLinearGradient(-rx,-ry,rx,ry);g.addColorStop(0,cssColor(c1,0));g.addColorStop(.45,cssColor(c1,f.opacity));g.addColorStop(1,cssColor(c2,0));ctx.fillStyle=g;ctx.fillRect(-rx,-ry,rx*2,ry*2);}
 else if(f.kind==="organic"){pathOrganic(ctx,0,0,rx,ry,0,9,.2,f.phase);ctx.fill();}
 else{ctx.scale(rx/Math.max(rx,ry),ry/Math.max(rx,ry));ctx.beginPath();ctx.arc(0,0,Math.max(rx,ry),0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
function drawBackground(ctx,cfg,pal,w,h){
 ctx.fillStyle=cssColor(pal.hex[0]);ctx.fillRect(0,0,w,h);
 const dx=Math.cos(cfg.composition.flow),dy=Math.sin(cfg.composition.flow),half=Math.hypot(w,h)/2;
 const base=ctx.createLinearGradient(w/2-dx*half,h/2-dy*half,w/2+dx*half,h/2+dy*half);
 pal.hex.forEach((hex,i)=>base.addColorStop(pal.hex.length===1?0:i/(pal.hex.length-1),cssColor(hex)));
 ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
 for(const f of cfg.fields)drawField(ctx,f,cfg,pal,w,h);
 // A very soft field-level diffusion pass, performed at reduced resolution.
 const small=makeCanvas(Math.max(2,Math.round(w/5)),Math.max(2,Math.round(h/5))),s=small.getContext("2d");
 s.filter="blur(5px)";s.drawImage(ctx.canvas,0,0,small.width,small.height);s.filter="none";
 ctx.save();ctx.globalAlpha=.28;ctx.globalCompositeOperation="screen";ctx.drawImage(small,0,0,w,h);ctx.restore();releaseCanvas(small);
}
function drawForms(ctx,cfg,pal,w,h){
 for(const f of cfg.forms){
  const base=Math.sqrt(w*h),x=f.x*w,y=f.y*h,rx=f.rx*base,ry=f.ry*base;ctx.save();ctx.translate(x,y);ctx.rotate(f.rotation);
  const col=pal.hex[f.colour];ctx.globalCompositeOperation="screen";
  const grad=ctx.createRadialGradient(-rx*.2,-ry*.2,0,0,0,Math.max(rx,ry)*1.2);
  grad.addColorStop(0,cssColor(col,f.alpha));grad.addColorStop(.65,cssColor(col,f.alpha*.52));grad.addColorStop(1,cssColor(col,0));
  ctx.fillStyle=grad;
  if(f.kind==="ribbon"){
   ctx.beginPath();ctx.moveTo(-rx,-ry*.2);ctx.bezierCurveTo(-rx*.2,-ry*1.2,rx*.1,ry*1.2,rx,ry*.12);ctx.bezierCurveTo(rx*.4,ry*.5,-rx*.4,-ry*.6,-rx,-ry*.2);ctx.fill();
  }else if(f.kind==="ellipse"){ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();}
  else{pathOrganic(ctx,0,0,rx,ry,0,f.lobes,f.warp,f.rotation);ctx.fill();}
  // Fine internal contour: restrained and palette-derived.
  ctx.globalAlpha=.16;ctx.strokeStyle=cssColor(col,.5);ctx.lineWidth=Math.max(1,Math.sqrt(w*h)*.0008);
  ctx.beginPath();ctx.ellipse(0,0,rx*.76,ry*.72,0,.15,Math.PI*1.7);ctx.stroke();
  ctx.restore();
 }
}
function applyGlass(ctx,g,cfg,pal,w,h){
 const base=Math.sqrt(w*h),x=g.x*w,y=g.y*h,ww=g.w*base,hh=g.h*base;
 const pad=Math.ceil(Math.max(ww,hh)*.12),sx=Math.max(0,Math.floor(x-ww/2-pad)),sy=Math.max(0,Math.floor(y-hh/2-pad));
 const sw=Math.min(w-sx,Math.ceil(ww+pad*2)),sh=Math.min(h-sy,Math.ceil(hh+pad*2));
 if(sw<2||sh<2)return;
 const snap=makeCanvas(sw,sh),sc=snap.getContext("2d");
 sc.drawImage(ctx.canvas,sx,sy,sw,sh,0,0,sw,sh);
 const blurCanvas=makeCanvas(Math.max(2,Math.round(sw/2)),Math.max(2,Math.round(sh/2))),bc=blurCanvas.getContext("2d");
 bc.filter=`blur(${Math.max(1,g.blur*Math.sqrt(w*h)/1000)}px)`;bc.drawImage(snap,0,0,blurCanvas.width,blurCanvas.height);bc.filter="none";
 const refr=makeCanvas(sw,sh),rc=refr.getContext("2d");
 // Low-cost deterministic displacement: shifted, differently scaled local samples.
 rc.drawImage(snap,g.refraction*1.7,-g.refraction*.8,sw,sh);
 rc.globalAlpha=.42;rc.drawImage(snap,-g.refraction*1.3,g.refraction*.9,sw,sh);
 rc.globalAlpha=1;rc.drawImage(blurCanvas,0,0,sw,sh);
 ctx.save();ctx.translate(x,y);ctx.rotate(g.rotation);
 const pathCanvas=makeCanvas(Math.max(2,Math.ceil(ww)),Math.max(2,Math.ceil(hh))),pc=pathCanvas.getContext("2d");
 const off=makeCanvas(Math.max(2,Math.ceil(ww)),Math.max(2,Math.ceil(hh))),oc=off.getContext("2d");
 oc.drawImage(refr,Math.max(0,Math.floor((x-ww/2)-sx)),Math.max(0,Math.floor((y-hh/2)-sy)),Math.min(sw,Math.ceil(ww)),Math.min(sh,Math.ceil(hh)),0,0,off.width,off.height);
 oc.globalCompositeOperation="destination-in";
 const shape=new Path2D();shape.moveTo(-ww*.27,-hh*.5);shape.bezierCurveTo(-ww*.05,-hh*.58,ww*.36,-hh*.4,ww*.5,-hh*.28);shape.lineTo(ww*.5,hh*.28);shape.bezierCurveTo(ww*.12,hh*.56,-ww*.32,hh*.38,-ww*.5,hh*.25);shape.closePath();
 pc.save();pc.translate(pathCanvas.width/2,pathCanvas.height/2);pc.fill(shape);pc.restore();
 oc.drawImage(pathCanvas,0,0,off.width,off.height);oc.globalCompositeOperation="source-over";
 ctx.globalCompositeOperation="screen";ctx.globalAlpha=g.alpha;
 ctx.drawImage(off,-ww/2,-hh/2,ww,hh);
 ctx.globalCompositeOperation="screen";ctx.globalAlpha=g.alpha*.55;
 const tint=ctx.createLinearGradient(-ww/2,-hh/2,ww/2,hh/2);tint.addColorStop(0,cssColor(pal.hex[g.colour],.2));tint.addColorStop(.5,cssColor(pal.hex[g.colour],.02));tint.addColorStop(1,cssColor(pal.hex[g.colour],.13));
 ctx.fillStyle=tint;ctx.fillRect(-ww/2,-hh/2,ww,hh);
 ctx.globalAlpha=g.edge;ctx.lineWidth=Math.max(1,Math.sqrt(w*h)*.0012);ctx.strokeStyle=cssColor(pal.hex[g.colour],.6);ctx.stroke(shape);
 // broad, soft edge illumination rather than a neon outline
 ctx.globalAlpha=g.edge*.45;ctx.lineWidth=Math.max(2,Math.sqrt(w*h)*.004);ctx.filter=`blur(${Math.max(1,Math.sqrt(w*h)*.0015)}px)`;ctx.stroke(shape);ctx.filter="none";
 ctx.restore();
 releaseCanvas(snap);releaseCanvas(blurCanvas);releaseCanvas(refr);releaseCanvas(pathCanvas);releaseCanvas(off);
}
function applyLighting(ctx,cfg,pal,w,h){
 ctx.save();ctx.globalCompositeOperation="screen";
 for(const l of cfg.lighting){const x=l.x*w,y=l.y*h,rad=l.radius*Math.sqrt(w*h),g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,cssColor(pal.hex[l.colour],l.alpha));g.addColorStop(.5,cssColor(pal.hex[l.colour],l.alpha*.34));g.addColorStop(1,cssColor(pal.hex[l.colour],0));ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
 ctx.restore();
}
function diffuseZones(ctx,cfg,w,h){
 // Multi-scale low-resolution diffusion, blended conservatively to preserve focal definition.
 const low=makeCanvas(Math.max(2,Math.round(w*.18)),Math.max(2,Math.round(h*.18))),lc=low.getContext("2d");
 lc.filter="blur(2px)";lc.drawImage(ctx.canvas,0,0,low.width,low.height);lc.filter="none";
 ctx.save();ctx.globalCompositeOperation="screen";ctx.globalAlpha=.13;ctx.drawImage(low,0,0,w,h);ctx.restore();releaseCanvas(low);
}
function addGrain(ctx,cfg,w,h,r){
 const step=Math.max(1,Math.round(Math.min(w,h)/900));
 // Pixel-level grain uses a seeded buffer and restrained alpha; no unseeded randomness.
 const gw=Math.ceil(w/step),gh=Math.ceil(h/step),c=makeCanvas(gw,gh),cc=c.getContext("2d"),im=cc.createImageData(gw,gh);
 for(let i=0;i<im.data.length;i+=4){const n=(r()-.5)*255*cfg.grain.amount*4;im.data[i]=128+n;im.data[i+1]=128+n;im.data[i+2]=128+n;im.data[i+3]=Math.round(255*cfg.grain.amount*2.2);}
 cc.putImageData(im,0,0);ctx.save();ctx.globalCompositeOperation="soft-light";ctx.globalAlpha=.42;ctx.imageSmoothingEnabled=true;ctx.drawImage(c,0,0,w,h);ctx.restore();releaseCanvas(c);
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
  const external=normalisePalette(opts.palette);
  const pal=external
    ?{name:(typeof opts.paletteName==="string"&&opts.paletteName)?opts.paletteName:null,hex:external}
    :DEFAULT_PALETTE;
  const cfg=buildConfig(rng,pal);
  ctx.save();
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  drawBackground(ctx,cfg,pal,width,height);
  drawForms(ctx,cfg,pal,width,height);
  for(const g of cfg.glass)applyGlass(ctx,g,cfg,pal,width,height);
  diffuseZones(ctx,cfg,width,height);
  applyLighting(ctx,cfg,pal,width,height);
  addGrain(ctx,cfg,width,height,rng);
  ctx.restore();
  return {
    density:cfg.fields.length+cfg.forms.length+cfg.glass.length,
    discPercent:null,
    pattern:cfg.family,
    paletteName:pal.name,
    coloursUsed:pal.hex.slice(),
    traitList:[
      {name:'Family',value:cfg.family},
      {name:'Palette',value:pal.name},
      {name:'Elements',value:cfg.fields.length+cfg.forms.length+cfg.glass.length},
      {name:'Glass Panels',value:cfg.glass.length}
    ]
  };
}
window.GenesisEngines=window.GenesisEngines||{};
window.GenesisEngines['gradient-morphism']={id:'gradient-morphism',name:'Gradient Morphism',supportsExternalPalette:true,traits:{density:true,disc:false},render:render};
})();

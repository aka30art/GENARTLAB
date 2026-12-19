// Generative Geometric Art (extracted from Cool_shit_Gen.html,
// originally titled "Generative Geometric Art v13 (Centered)").
// Pure art engine: no UI, no DOM, no download code. The only canvas
// reference is ctx.canvas, used by the original bloom / chromatic
// aberration post-effects to draw the canvas onto itself.
(function () {
'use strict';
const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
const F3 = 1.0 / 3.0;
const G3 = 1.0 / 6.0;
const F4 = (Math.sqrt(5.0) - 1.0) / 4.0;
const G4 = (5.0 - Math.sqrt(5.0)) / 20.0;

class SimplexNoise {
    constructor(seed) {
        this.p = new Uint8Array(256);
        this.perm = new Uint8Array(512);
        this.permMod12 = new Uint8Array(512);
        this.grad3 = new Float32Array([1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1]);
        this.grad4 = new Float32Array([0, 1, 1, 1, 0, 1, 1, -1, 0, 1, -1, 1, 0, 1, -1, -1, 0, -1, 1, 1, 0, -1, 1, -1, 0, -1, -1, 1, 0, -1, -1, -1, 1, 0, 1, 1, 1, 0, 1, -1, 1, 0, -1, 1, 1, 0, -1, -1, -1, 0, 1, 1, -1, 0, 1, -1, -1, 0, -1, 1, -1, 0, -1, -1, 1, 1, 0, 1, 1, 1, 0, -1, 1, -1, 0, 1, 1, -1, 0, -1, -1, 1, 0, 1, -1, 1, 0, -1, -1, -1, 0, 1, -1, -1, 0, -1, 1, 1, 1, 0, 1, 1, -1, 0, 1, -1, 1, 0, 1, -1, -1, 0, -1, 1, 1, 0, -1, 1, -1, 0, -1, -1, 1, 0, -1, -1, -1, 0]);
        this.setSeed(seed || 0);
    }
    setSeed(seed) {
        const random = (s) => () => { s = Math.sin(s) * 10000; return s - Math.floor(s); };
        const r = random(seed);
        for (let i = 0; i < 256; i++) this.p[i] = i;
        for (let i = 255; i > 0; i--) { const n = Math.floor(r() * (i + 1)); const t = this.p[i]; this.p[i] = this.p[n]; this.p[n] = t; }
        for (let i = 0; i < 512; i++) { this.perm[i] = this.p[i & 255]; this.permMod12[i] = this.perm[i] % 12; }
    }
    noise2D(xin, yin) {
        let n0 = 0, n1 = 0, n2 = 0;
        const s = (xin + yin) * F2;
        const i = Math.floor(xin + s);
        const j = Math.floor(yin + s);
        const t = (i + j) * G2;
        const X0 = i - t;
        const Y0 = j - t;
        const x0 = xin - X0;
        const y0 = yin - Y0;
        let i1, j1;
        if (x0 > y0) { i1 = 1; j1 = 0; } else { i1 = 0; j1 = 1; }
        const x1 = x0 - i1 + G2;
        const y1 = y0 - j1 + G2;
        const x2 = x0 - 1.0 + 2.0 * G2;
        const y2 = y0 - 1.0 + 2.0 * G2;
        const ii = i & 255;
        const jj = j & 255;
        let t0 = 0.5 - x0 * x0 - y0 * y0;
        if (t0 >= 0) { t0 *= t0; const gi = this.permMod12[ii + this.perm[jj]]; n0 = t0 * t0 * (this.grad3[gi * 3] * x0 + this.grad3[gi * 3 + 1] * y0); }
        let t1 = 0.5 - x1 * x1 - y1 * y1;
        if (t1 >= 0) { t1 *= t1; const gi = this.permMod12[ii + i1 + this.perm[jj + j1]]; n1 = t1 * t1 * (this.grad3[gi * 3] * x1 + this.grad3[gi * 3 + 1] * y1); }
        let t2 = 0.5 - x2 * x2 - y2 * y2;
        if (t2 >= 0) { t2 *= t2; const gi = this.permMod12[ii + 1 + this.perm[jj + 1]]; n2 = t2 * t2 * (this.grad3[gi * 3] * x2 + this.grad3[gi * 3 + 1] * y2); }
        return 70.0 * (n0 + n1 + n2);
    }
}
window.GenesisEngines = window.GenesisEngines || {};
window.GenesisEngines['cool-shit-gen'] = {
 id:'cool-shit-gen', name:'Generative Geometric Art', supportsExternalPalette:true,
 // density: the original gridSize parameter (4-30 blocks per side), which
 // sets how dense the pattern grid is. disc: circles/quarter-circles occur
 // inside blocks and one layout is circular, but there is no single disc
 // diameter parameter, so disc is honestly false/null.
 traits:{density:true, disc:false},
 families:[['orthogonal','Orthogonal'],['recursive','Recursive'],['staggered','Staggered'],['goldenRatio','Golden Ratio'],
  ['piDivision','Pi Division'],['logSpiral','Log Spiral'],['tertiary','Tertiary Grid'],['meta-diagonal','Meta Diagonal'],
  ['meta-checker','Meta Checker'],['meta-quarter','Meta Quarter'],['grid','Grid'],['gridDeformation','Grid Deformation'],
  ['circular','Circular'],['agent','Agent Field']].map(f=>({id:f[0],name:f[1]})), /* one-per-family export; options.forcePattern = id */
 render(ctx,width,height,rng,options){
  const forcedLayout=l=>(options&&options.forcePattern&&ALL_LAYOUTS.indexOf(options.forcePattern)>=0)?options.forcePattern:l;
  const externalPalette=(options&&Array.isArray(options.palette)&&options.palette.length)?options.palette:null;
  let externalNoiseColours=null;
  const usedColours=new Set();
  let simplex=null;
  let noiseField=[];
  const luminance=hx=>{const n=hx.replace('#','');const v=n.length===3?n.split('').map(c=>c+c).join(''):n;const r=parseInt(v.slice(0,2),16)||0,g=parseInt(v.slice(2,4),16)||0,bl=parseInt(v.slice(4,6),16)||0;return .2126*r+.7152*g+.0722*bl;};
  // Balanced colour deck: shuffled cycle through a colour list so every
  // colour in it is visibly used (instead of uniform random picks that can
  // miss a colour), and record actual use for coloursUsed.
  const decks=new Map();
  function pickDeck(arr){
   let d=decks.get(arr);
   if(!d||d.i>=d.list.length){
    const list=[...arr];
    for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const t=list[i];list[i]=list[j];list[j]=t;}
    d={list:list,i:0}; decks.set(arr,d);
   }
   const c=d.list[d.i++]; usedColours.add(c); return c;
  }
  // --- Core Algorithm Parameters ---
  const PATTERN_GRID_SIZE = 4; // Internal 4x4 grid for patterns
  // Aspect: gridSize is blocks along the short edge; COLS/ROWS expand
  // along the long axis so blocks stay near square and tile the full
  // frame exactly (macroBlockPxX/Y differ only by rounding). At 1:1
  // COLS=ROWS=gridSize and every size is exactly as before.
  let NUM_BLOCKS; // gridSize: blocks along the short edge
  let COLS, ROWS;
  let unitSize, unitSizeX, unitSizeY;
  let macroBlockPx, macroBlockPxX, macroBlockPxY;
  let offsetX, offsetY;
  let frameW, frameH;

  // --- Color Palette System ---
  let bgColour = '#111111'; // Dark background (replaced by darkest external palette colour when supplied)

  // Master list of all 30 palettes (redacted for brevity)
  const ALL_PALETTES = [
      ['#2200FF', '#1E00E0', '#1A00C2', '#1600A3', '#2200FF', '#1E00E0', '#1A00C2', '#1600A3', '#2200FF', '#1E00E0', '#1A00C2', '#1600A3'],
      ['#FF0000', '#C20000', '#E00000', '#A30000', '#FF0000', '#E00000', '#C20000', '#FF0000', '#A30000', '#C20000', '#E00000', '#A30000'],
      ['#58E000', '#58E000', '#66FF00', '#4DC200', '#66FF00', '#41A300', '#4DC200', '#58E000', '#41A300', '#66FF00', '#4DC200', '#41A300'],
      ['#D600B3', '#B80099', '#F000CC', '#D600B3', '#9A007F', '#B80099', '#F000CC', '#9A007F', '#D600B3', '#F000CC', '#B80099', '#9A007F'],
      ['#00FFFF', '#00C2C2', '#00E0E0', '#00A3A3', '#00FFFF', '#00E0E0', '#00C2C2', '#00FFFF', '#00A3A3', '#00C2C2', '#00E0E0', '#00A3A3'],
      ['#E05A00', '#FF6600', '#C24D00', '#A34100', '#E05A00', '#FF6600', '#C24D00', '#E05A00', '#A34100', '#FF6600', '#A34100', '#C24D00'],
      ['#9900FF', '#7200C2', '#8500E0', '#6000A3', '#8500E0', '#9900FF', '#7200C2', '#8500E0', '#9900FF', '#6000A3', '#9900FF', '#7200C2'],
      ['#FFFF00', '#E0E000', '#C2C200', '#FFFF00', '#A3A300', '#E0E000', '#FFFF00', '#C2C200', '#E0E000', '#A3A300', '#C2C200', '#E0E000'],
      ['#E00085', '#C20072', '#FF0099', '#A30060', '#E00085', '#FF0099', '#C20072', '#A30060', '#E00085', '#A30060', '#FF0099', '#C20072'],
      ['#00FFFF', '#00C272', '#00E085', '#00A360', '#00FFFF', '#00E085', '#00C272', '#00FFFF', '#00A360', '#00C272', '#00E085', '#00A360'],
      ['#00E000', '#00E000', '#00FF00', '#00C200', '#00FF00', '#00A300', '#00C200', '#00E000', '#00A300', '#00FF00', '#00C200', '#00A300'],
      ['#FFCC00', '#C29900', '#E0B300', '#A38000', '#FFCC00', '#E0B300', '#C29900', '#FFCC00', '#A38000', '#C29900', '#E0B300', '#A38000'],
      ['#6600FF', '#5A00E0', '#6600FF', '#4D00C2', '#41A300', '#5A00E0', '#4D00C2', '#6600FF', '#41A300', '#5A00E0', '#4D00C2', '#6600FF'],
      ['#E0002B', '#E0002B', '#FF0033', '#C20026', '#FF0033', '#1F00A3', '#C20026', '#E0002B', '#1F00A3', '#FF0033', '#C20026', '#1F00A3'],
      ['#0099FF', '#0072C2', '#0085E0', '#0060A3', '#0099FF', '#0085E0', '#0072C2', '#0099FF', '#0060A3', '#0072C2', '#0085E0', '#0060A3'],
      ['#FF00CC', '#E000B3', '#FF00CC', '#C20099', '#A3007F', '#E000B3', '#C20099', '#FF00CC', '#A3007F', '#E000B3', '#C20099', '#FF00CC'],
      ['#E06900', '#E06900', '#FF7700', '#C25B00', '#FF7700', '#A34D00', '#C25B00', '#E06900', '#A34D00', '#FF7700', '#C25B00', '#A34D00'],
      ['#00FFCC', '#00C299', '#00E0B3', '#00A380', '#00FFCC', '#00E0B3', '#00C299', '#00FFCC', '#00A380', '#00C299', '#00E0B3', '#00A380'],
      ['#CCFF00', '#B3E000', '#CCFF00', '#99C200', '#80A300', '#B3E000', '#99C200', '#CCFF00', '#80A300', '#B3E000', '#99C200', '#CCFF00'],
      ['#2B00E0', '#2B00E0', '#3300FF', '#2600C2', '#3300FF', '#1F00A3', '#2600C2', '#2B00E0', '#1F00A3', '#3300FF', '#2600C2', '#1F00A3'],
      ['#99FF00', '#72C200', '#85E000', '#60A300', '#99FF00', '#85E000', '#72C200', '#99FF00', '#60A300', '#72C200', '#85E000', '#60A300'],
      ['#7700FF', '#5B00C2', '#6900E0', '#4D00A3', '#7700FF', '#6900E0', '#5B00C2', '#7700FF', '#4D00A3', '#5B00C2', '#6900E0', '#4D00A3'],
      ['#E03C00', '#C23300', '#FF4400', '#E03C00', '#A32B00', '#C23300', '#FF4400', '#A32B00', '#E03C00', '#FF4400', '#C23300', '#A32B00'],
      ['#E00094', '#E00094', '#FF00AA', '#C2007E', '#FF00AA', '#A30069', '#C2007E', '#E00094', '#A30069', '#FF00AA', '#C2007E', '#A30069'],
      ['#00FF77', '#00C25B', '#00E069', '#00A34D', '#00FF77', '#00E069', '#00C25B', '#00FF77', '#00A34D', '#00C25B', '#00E069', '#00A34D'],
      ['#0044FF', '#003CE0', '#0044FF', '#0033C2', '#002BA3', '#003CE0', '#0033C2', '#0044FF', '#002BA3', '#003CE0', '#0033C2', '#0044FF'],
      ['#E08500', '#E08500', '#FF9900', '#C27200', '#FF9900', '#A36000', '#C27200', '#E08500', '#A36000', '#FF9900', '#C27200', '#A36000'],
      ['#EEFF00', '#B3C200', '#D0E000', '#96A300', '#EEFF00', '#D0E000', '#B3C200', '#EEFF00', '#96A300', '#B3C200', '#D0E000', '#96A300'],
      ['#FF5500', '#C24000', '#E04B00', '#A33600', '#FF5500', '#E04B00', '#C24000', '#FF5500', '#A33600', '#C24000', '#E04B00', '#A33600'],
      ['#C200E0', '#A800C2', '#DD00FF', '#C200E0', '#8E00A3', '#A800C2', '#DD00FF', '#8E00A3', '#C200E0', '#DD00FF', '#A800C2', '#8E00A3']
  ];
  const ALL_HUES = [
      230, 0, 90, 315, 180, 30, 270, 60, 330, 165, 120, 45, 285, 345, 200, 305, 20, 170, 75, 255, 105, 280, 15, 325, 150, 220, 38, 65, 10, 310
  ];

  let currentPalettePrimary = [];
  let currentPaletteSecondary = [];
  let lastSecondaryColor = ''; 

  // --- Layout Constants ---
  const SPLIT_RATIOS = [0.5, 0.333, 0.667, 0.618, 0.14159, 0.25, 0.75];
  const GOLDEN_RATIO = 0.618034;
  const PI_RATIO = 0.14159;
  const ALL_LAYOUTS = [
      'orthogonal', 'recursive', 'staggered', 'goldenRatio', 'piDivision', 
      'logSpiral', 'tertiary', 'meta-diagonal', 'meta-checker', 'meta-quarter', 'grid',
      'gridDeformation', 'circular', 'agent'
  ];

  // --- Store last used parameters for export ---
  let lastParams = {};

  // --- Utility Functions ---
  function hexToRgba(hex, alpha) {
      let r = 0, g = 0, b = 0;
      if (hex.length == 7) {
          r = parseInt(hex.substring(1, 3), 16); g = parseInt(hex.substring(3, 5), 16); b = parseInt(hex.substring(5, 7), 16);
      }
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getPrimaryColor(by, params) {
      if (!params.usePositionalColor) {
          return pickDeck(currentPalettePrimary);
      }
      const ratio = by / ROWS;
      if (ratio < 0.3) {
          return pickDeck(currentPalettePrimary);
      } else if (ratio > 0.7) {
          return pickDeck(currentPaletteSecondary);
      } else {
          const palette = (rng() < 0.5) ? currentPalettePrimary : currentPaletteSecondary;
          return pickDeck(palette);
      }
  }

  function getSecondaryColor(by, params) {
       if (!params.usePositionalColor) {
          lastSecondaryColor = pickDeck(currentPaletteSecondary);
          return lastSecondaryColor;
      }
      const ratio = by / ROWS;
      if (ratio < 0.3) {
          lastSecondaryColor = pickDeck(currentPalettePrimary);
      } else if (ratio > 0.7) {
          lastSecondaryColor = pickDeck(currentPaletteSecondary);
      } else {
          const palette = (rng() < 0.5) ? currentPalettePrimary : currentPaletteSecondary;
          lastSecondaryColor = pickDeck(palette);
      }
      return lastSecondaryColor;
  }

  function findClosestHueIndex(targetHue, excludeIndex) {
      let minDiff = 360;
      let bestIndex = 0;
      for (let i = 0; i < ALL_HUES.length; i++) {
          if (i === excludeIndex) continue;
          const hue = ALL_HUES[i];
          const diff = Math.min(Math.abs(targetHue - hue), 360 - Math.abs(targetHue - hue));
          if (diff < minDiff) {
              minDiff = diff;
              bestIndex = i;
          }
      }
      return bestIndex;
  }

  function getHarmonicPalettes() {
      const modes = ['complementary', 'analogous', 'triadic', 'random'];
      const mode = modes[Math.floor(rng() * modes.length)];
    
      const index1 = Math.floor(rng() * ALL_PALETTES.length);
      const hue1 = ALL_HUES[index1];
      let index2;

      if (mode === 'complementary') {
          const targetHue = (hue1 + 180) % 360;
          index2 = findClosestHueIndex(targetHue, index1);
      } else if (mode === 'analogous') {
          const targetHue = (hue1 + 30) % 360;
          index2 = findClosestHueIndex(targetHue, index1);
      } else if (mode === 'triadic') {
          const targetHue = (hue1 + 120) % 360;
          index2 = findClosestHueIndex(targetHue, index1);
      } else { // random
          index2 = Math.floor(rng() * ALL_PALETTES.length);
          while (index1 === index2) {
              index2 = Math.floor(rng() * ALL_PALETTES.length);
          }
      }
      return [ALL_PALETTES[index1], ALL_PALETTES[index2]];
  } 

  // --- 4. Pattern Library (UPDATED) ---
  function applyRotation(bx, by, rotation) {
      ctx.save();
      // Apply global offset first
      const px = bx * macroBlockPxX + offsetX; 
      const py = by * macroBlockPxY + offsetY;
      const cx = px + macroBlockPxX / 2; const cy = py + macroBlockPxY / 2;
      ctx.translate(cx, cy);
      ctx.rotate(rotation); // Now takes radians or 0
      ctx.translate(-cx, -cy);
  }

  function resetRotation() {
      ctx.restore();
  }

  // --- NEW: Micro-Texture Functions ---
  function drawHatching(px, py, w, h, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, unitSize / 2);
      ctx.beginPath();
      for(let i = 0; i < w + h; i += (unitSize * 1.5)) {
          ctx.moveTo(px + i, py);
          ctx.lineTo(px, py + i);
      }
      ctx.stroke();
  }
  function drawCrossHatching(px, py, w, h, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, unitSize / 2);
      ctx.beginPath();
      for(let i = 0; i < w + h; i += (unitSize * 1.5)) {
          ctx.moveTo(px + i, py); ctx.lineTo(px, py + i);
          ctx.moveTo(px + w - i, py); ctx.lineTo(px + w, py + i);
      }
      ctx.stroke();
  }
  function drawStippling(px, py, w, h, color) {
      ctx.fillStyle = color;
      const numDots = (w * h) / (unitSize * 2);
      for (let i = 0; i < numDots; i++) {
          ctx.fillRect(px + rng() * w, py + rng() * h, unitSize / 2, unitSize / 2);
      }
  }
  // NEW: Replaced drawSolid with drawTexturedFill
  function drawTexturedFill(bx, by, color, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      const fillType = rng();
      if (fillType < 0.6) { // 60% chance of solid
          ctx.fillStyle = color; ctx.fillRect(px, py, macroBlockPxX, macroBlockPxY);
      } else if (fillType < 0.75) { // 15% hatching
          drawHatching(px, py, macroBlockPxX, macroBlockPxY, color);
      } else if (fillType < 0.9) { // 15% cross-hatching
          drawCrossHatching(px, py, macroBlockPxX, macroBlockPxY, color);
      } else { // 10% stippling
          drawStippling(px, py, macroBlockPxX, macroBlockPxY, color);
      }
      resetRotation();
  }
  function drawTriangle(bx, by, color, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      ctx.fillStyle = color; ctx.beginPath();
      // NEW: Randomly pick one of 4 corners
      const corner = Math.floor(rng() * 4);
      if (corner === 0) { // Top-left
          ctx.moveTo(px, py); ctx.lineTo(px + macroBlockPxX, py); ctx.lineTo(px, py + macroBlockPxY);
      } else if (corner === 1) { // Top-right
          ctx.moveTo(px, py); ctx.lineTo(px + macroBlockPxX, py); ctx.lineTo(px + macroBlockPxX, py + macroBlockPxY);
      } else if (corner === 2) { // Bottom-left
          ctx.moveTo(px, py); ctx.lineTo(px, py + macroBlockPxY); ctx.lineTo(px + macroBlockPxX, py + macroBlockPxY);
      } else { // Bottom-right
          ctx.moveTo(px + macroBlockPxX, py); ctx.lineTo(px, py + macroBlockPxY); ctx.lineTo(px + macroBlockPxX, py + macroBlockPxY);
      }
      ctx.closePath(); ctx.fill();
      resetRotation();
  }
  function drawSplitDiagonal(bx, by, color1, color2, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      ctx.fillStyle = color2; ctx.fillRect(px, py, macroBlockPxX, macroBlockPxY);
      ctx.fillStyle = color1; ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px + macroBlockPxX, py); ctx.lineTo(px, py + macroBlockPxY);
      ctx.closePath(); ctx.fill();
      resetRotation();
  }
  function drawCheckerboard(bx, by, color1, color2, rotation) {
      applyRotation(bx, by, rotation);
      const step = PATTERN_GRID_SIZE / 2;
      for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
              const px = (bx * macroBlockPxX) + (i * step * unitSizeX) + offsetX; 
              const py = (by * macroBlockPxY) + (j * step * unitSizeY) + offsetY;
              ctx.fillStyle = (i + j) % 2 === 0 ? color1 : color2; ctx.fillRect(px, py, step * unitSizeX, step * unitSizeY);
          }
      }
      resetRotation();
  }
  function drawSmallChecks(bx, by, color1, color2, rotation) {
      applyRotation(bx, by, rotation);
      const step = PATTERN_GRID_SIZE / 4;
      for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
              const px = (bx * macroBlockPxX) + (i * step * unitSizeX) + offsetX; 
              const py = (by * macroBlockPxY) + (j * step * unitSizeY) + offsetY;
              ctx.fillStyle = (i + j) % 2 === 0 ? color1 : color2; ctx.fillRect(px, py, step * unitSizeX, step * unitSizeY);
          }
      }
      resetRotation();
  }
  function drawCircle(bx, by, color, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + macroBlockPxX / 2 + offsetX;
      const py = by * macroBlockPxY + macroBlockPxY / 2 + offsetY;
      const radius = macroBlockPx / 2;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(px, py, radius, 0, 2 * Math.PI); ctx.fill();
      resetRotation();
  }
  function drawQuarterCircle(bx, by, color, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      const radius = macroBlockPx;
      ctx.fillStyle = color; ctx.beginPath();
      // NEW: Randomly pick one of 4 corners
      const corner = Math.floor(rng() * 4);
      if (corner === 0) { // Top-left
          ctx.moveTo(px, py); ctx.arc(px, py, radius, 0, Math.PI / 2);
      } else if (corner === 1) { // Top-right
          ctx.moveTo(px + macroBlockPxX, py); ctx.arc(px + macroBlockPxX, py, radius, Math.PI / 2, Math.PI);
      } else if (corner === 2) { // Bottom-left
          ctx.moveTo(px, py + macroBlockPxY); ctx.arc(px, py + macroBlockPxY, radius, 1.5 * Math.PI, 0);
      } else { // Bottom-right
          ctx.moveTo(px + macroBlockPxX, py + macroBlockPxY); ctx.arc(px + macroBlockPxX, py + macroBlockPxY, radius, Math.PI, 1.5 * Math.PI);
      }
      ctx.closePath(); ctx.fill();
      resetRotation();
  }
  function drawBars(bx, by, color, rotation) {
      applyRotation(bx, by, rotation);
      const step = PATTERN_GRID_SIZE / 4;
      for (let i = 0; i < 4; i++) {
          if (i % 2 === 0) continue;
          const px = bx * macroBlockPxX + offsetX;
          const py = (by * macroBlockPxY) + (i * step * unitSizeY) + offsetY;
          ctx.fillStyle = color; ctx.fillRect(px, py, macroBlockPxX, step * unitSizeY);
      }
      resetRotation();
  }
  function drawFlower(bx, by, color, rotation) {
      applyRotation(bx, by, rotation);
      const radius = macroBlockPx / 4;
      const offX = macroBlockPxX / 4, offY = macroBlockPxY / 4;
      const blockX = bx * macroBlockPxX + offsetX; const blockY = by * macroBlockPxY + offsetY;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(blockX + offX, blockY + offY, radius, 0, 2 * Math.PI); ctx.fill();
      ctx.beginPath(); ctx.arc(blockX + macroBlockPxX - offX, blockY + offY, radius, 0, 2 * Math.PI); ctx.fill();
      ctx.beginPath(); ctx.arc(blockX + offX, blockY + macroBlockPxY - offY, radius, 0, 2 * Math.PI); ctx.fill();
      ctx.beginPath(); ctx.arc(blockX + macroBlockPxX - offX, blockY + macroBlockPxY - offY, radius, 0, 2 * Math.PI); ctx.fill();
      resetRotation();
  }
  function drawNestedSquare(bx, by, color1, color2, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      ctx.fillStyle = color1; ctx.fillRect(px, py, macroBlockPxX, macroBlockPxY);
      ctx.fillStyle = color2; ctx.fillRect(px + unitSizeX, py + unitSizeY, macroBlockPxX - 2 * unitSizeX, macroBlockPxY - 2 * unitSizeY);
      resetRotation();
  }
  function drawCross(bx, by, color1, color2, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      ctx.fillStyle = color2; ctx.fillRect(px, py, macroBlockPxX, macroBlockPxY);
      ctx.fillStyle = color1;
      ctx.fillRect(px + unitSizeX, py, unitSizeX * 2, macroBlockPxY);
      ctx.fillRect(px, py + unitSizeY, macroBlockPxX, unitSizeY * 2);
      resetRotation();
  }
  function drawHalfSplit(bx, by, color1, color2, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      const halfSize = macroBlockPxY / 2;
      ctx.fillStyle = color1; ctx.fillRect(px, py, macroBlockPxX, halfSize);
      ctx.fillStyle = color2; ctx.fillRect(px, py + halfSize, macroBlockPxX, halfSize);
      resetRotation();
  }
  function drawSineWave(bx, by, color1, color2, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      ctx.fillStyle = color2; ctx.fillRect(px, py, macroBlockPxX, macroBlockPxY);
      ctx.strokeStyle = color1; ctx.lineWidth = unitSize; ctx.beginPath();
      const freq = rng() * 2 + 1; const amp = macroBlockPxY / 4;
      const midY = py + macroBlockPxY / 2;
      for (let x = 0; x <= macroBlockPxX; x += unitSize / 2) {
          const y = Math.sin((x / macroBlockPxX) * Math.PI * freq) * amp;
          if (x === 0) ctx.moveTo(px + x, midY + y);
          else ctx.lineTo(px + x, midY + y);
      }
      ctx.stroke();
      resetRotation();
  }
  function drawSierpinski(bx, by, color1, color2, rotation) {
      applyRotation(bx, by, rotation);
      const px = bx * macroBlockPxX + offsetX; const py = by * macroBlockPxY + offsetY;
      ctx.fillStyle = color2; ctx.fillRect(px, py, macroBlockPxX, macroBlockPxY);
      ctx.fillStyle = color1;
      function drawTri(x, y, size) {
          if (size < unitSize) return;
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(x + size, y); ctx.lineTo(x + size / 2, y + size);
          ctx.closePath(); ctx.fill();
          const newSize = size / 2;
          drawTri(x, y, newSize);
          drawTri(x + newSize, y, newSize);
          drawTri(x + newSize / 2, y + newSize, newSize);
      }
      drawTri(px, py, macroBlockPx);
      resetRotation();
  }

  // --- Pattern Weighting ---
  const simplePatterns = [
      drawTexturedFill, drawTriangle, drawCircle, drawQuarterCircle, drawBars, drawHalfSplit
  ];
  const complexPatterns = [
      drawCheckerboard, drawSmallChecks, drawFlower, drawSplitDiagonal, 
      drawNestedSquare, drawCross, drawSineWave, drawSierpinski
  ];

  function getWeightedPattern(useWeighting) {
      let pool = [];
      if (useWeighting) {
          if (NUM_BLOCKS >= 20) pool = [...simplePatterns, ...simplePatterns, ...complexPatterns];
          else if (NUM_BLOCKS <= 8) pool = [...simplePatterns, ...complexPatterns, ...complexPatterns];
          else pool = [...simplePatterns, ...complexPatterns];
      } else {
          pool = [...simplePatterns, ...complexPatterns];
      }
      return pool[Math.floor(rng() * pool.length)];
  }

  // --- Pattern-Filling Logic (UPDATED) ---
  function callPattern(patternFunc, bx, by, color1, color2, params) {
      // NEW: Check for Flow Field Rotation
      let rotation = 0;
      if (params.useFlowFieldRotation) {
          // Get angle from noise field, scale to 0-2PI
          const noiseVal = noiseField[by][bx];
          rotation = noiseVal * Math.PI * 2; 
      } else if (params.useRotation) {
          rotation = (Math.floor(rng() * 4) * 90) * Math.PI / 180; // Convert to radians
      }
      patternFunc(bx, by, color1, color2, rotation);
  }

  function fillRegionWithPatterns(bx, by, w, h, regionColor, params) {
      if (params.useNegativeSpace && w * h <= 6 && rng() < 0.10) {
          ctx.fillStyle = bgColour;
          ctx.fillRect(bx * macroBlockPxX + offsetX, by * macroBlockPxY + offsetY, w * macroBlockPxX, h * macroBlockPxY);
          return;
      }

      // NEW: Use positional color functions
      const mainColor = regionColor || getPrimaryColor(by, params);
      const altColor = getSecondaryColor(by, params);
      const bgColor = (rng() < 0.3) ? bgColour : getSecondaryColor(by, params); 

      for (let j = 0; j < h; j++) {
          for (let i = 0; i < w; i++) {
              const currentBx = bx + i;
              const currentBy = by + j;
              const patternFunc = getWeightedPattern(params.useWeighting);
              const color1 = mainColor; 
              const color2 = (rng() < 0.5) ? altColor : bgColor;
              callPattern(patternFunc, currentBx, currentBy, color1, color2, params);
          }
      }
  }

  // --- Layout Engine ---
  function drawOrthogonalComposition(drawCallback, params) {
      const visited = Array(ROWS).fill(0).map(() => Array(COLS).fill(false));
      for (let by = 0; by < ROWS; by++) {
          for (let bx = 0; bx < COLS; bx++) {
              if (visited[by][bx]) continue;
              let w = 1;
              if (rng() < 0.4 && bx + 1 < COLS && !visited[by][bx+1]) {
                  w++; if (rng() < 0.5 && bx + 2 < COLS && !visited[by][bx+2]) w++;
              }
              let h = 1;
              if (rng() < 0.3 && by + 1 < ROWS && !visited[by+1][bx]) {
                  h++; if (rng() < 0.5 && by + 2 < ROWS && !visited[by+2][bx]) h++;
              }
              let canMerge = true;
              for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) { if (by + j >= ROWS || bx + i >= COLS || visited[by+j][bx+i]) canMerge = false; } }
              if (!canMerge) { w = 1; h = 1; }
              for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) visited[by+j][bx+i] = true; }
              drawCallback(bx, by, w, h, null, params);
          }
      }
  }
  function drawRecursiveComposition(bx, by, w, h, depth, drawCallback, params) {
      const minSize = 1;
      if (depth <= 0 || (w <= minSize && h <= minSize) || (w * h <= 4 && rng() < 0.2)) {
          drawCallback(bx, by, w, h, null, params); return;
      }
      const ratio = SPLIT_RATIOS[Math.floor(rng() * SPLIT_RATIOS.length)];
      if (w > h) {
          const splitW = Math.max(1, Math.floor(w * ratio)); const w1 = splitW; const w2 = w - w1;
          if (w1 > 0) drawRecursiveComposition(bx, by, w1, h, depth - 1, drawCallback, params);
          if (w2 > 0) drawRecursiveComposition(bx + w1, by, w2, h, depth - 1, drawCallback, params);
      } else {
          const splitH = Math.max(1, Math.floor(h * ratio)); const h1 = splitH; const h2 = h - h1;
          if (h1 > 0) drawRecursiveComposition(bx, by, w, h1, depth - 1, drawCallback, params);
          if (h2 > 0) drawRecursiveComposition(bx, by + h1, w, h2, depth - 1, drawCallback, params);
      }
  }
  function drawStaggeredComposition(drawCallback, params) {
      const ratios = [[0.2, 0.3, 0.5], [0.3, 0.5, 0.2], [0.4, 0.2, 0.4], [0.33, 0.33, 0.34]];
      const chosenRatios = ratios[Math.floor(rng() * ratios.length)];
      let w1 = Math.floor(COLS * chosenRatios[0]); let w2 = Math.floor(COLS * chosenRatios[1]);
      let w3 = COLS - w1 - w2; const widths = [w1, w2, w3];
      let currentBx = 0;
      for (let i = 0; i < 3; i++) {
          const colWidth = widths[i]; if (colWidth <= 0) continue;
          let numRows = Math.floor(rng() * 5) + 3; let currentBy = 0;
          for (let j = 0; j < numRows; j++) {
              let h = Math.max(1, Math.floor(ROWS / numRows) + Math.floor(rng() * 3) - 1);
              if (j === numRows - 1) h = ROWS - currentBy;
              if (currentBy + h > ROWS) h = ROWS - currentBy;
              if (h <= 0) continue;
              drawCallback(currentBx, currentBy, colWidth, h, null, params); currentBy += h;
              if (currentBy >= ROWS) break;
          }
          currentBx += colWidth;
      }
  }
  // ... other layouts (goldenRatio, piDivision, logSpiral, tertiary) are the same ...
  function drawGoldenRatioComposition(bx, by, w, h, depth, drawCallback, params) {
      const minSize = 1;
      if (depth <= 0 || w <= minSize || h <= minSize) { drawCallback(bx, by, w, h, null, params); return; }
      if (w > h) {
          const w1 = Math.max(1, Math.floor(w * (1 - GOLDEN_RATIO))); const w2 = w - w1;
          drawGoldenRatioComposition(bx + w1, by, w2, h, depth - 1, drawCallback, params);
          drawGoldenRatioComposition(bx, by, w1, h, depth - 1, drawCallback, params);
      } else {
          const h1 = Math.max(1, Math.floor(h * (1 - GOLDEN_RATIO))); const h2 = h - h1;
          drawGoldenRatioComposition(bx, by + h1, w, h2, depth - 1, drawCallback, params);
          drawGoldenRatioComposition(bx, by, w, h1, depth - 1, drawCallback, params);
      }
  }
  function drawPiDivisionComposition(bx, by, w, h, depth, drawCallback, params) {
      const minSize = 1;
      if (depth <= 0 || w <= minSize || h <= minSize) { drawCallback(bx, by, w, h, null, params); return; }
      if (w > h) {
          const w1 = Math.max(1, Math.floor(w * PI_RATIO)); const w2 = w - w1;
          drawPiDivisionComposition(bx + w1, by, w2, h, depth - 1, drawCallback, params);
          drawPiDivisionComposition(bx, by, w1, h, depth - 1, drawCallback, params);
      } else {
          const h1 = Math.max(1, Math.floor(h * PI_RATIO)); const h2 = h - h1;
          drawPiDivisionComposition(bx, by + h1, w, h2, depth - 1, drawCallback, params);
          drawPiDivisionComposition(bx, by, w, h1, depth - 1, drawCallback, params);
      }
  }
  function drawLogSpiralComposition(bx, by, w, h, depth, drawCallback, params) {
      const minSize = 1;
      if (depth <= 0 || w < minSize || h < minSize) { if (w > 0 && h > 0) drawCallback(bx, by, w, h, null, params); return; }
      if (w > h) {
          const squareSize = h; drawCallback(bx, by, squareSize, squareSize, null, params);
          drawLogSpiralComposition(bx + squareSize, by, w - squareSize, h, depth - 1, drawCallback, params);
      } else {
          const squareSize = w; drawCallback(bx, by, squareSize, squareSize, null, params);
          drawLogSpiralComposition(bx, by + squareSize, w, h - squareSize, depth - 1, drawCallback, params);
      }
  }
  function drawTertiaryGridComposition(drawCallback, params) {
      const thirdsX = [Math.floor(COLS / 3), Math.floor(COLS / 3), COLS - 2 * Math.floor(COLS / 3)];
      const thirdsY = [Math.floor(ROWS / 3), Math.floor(ROWS / 3), ROWS - 2 * Math.floor(ROWS / 3)];
      const gridCells = [];
      let currentBy = 0;
      for (let j = 0; j < 3; j++) {
          let currentBx = 0;
          for (let i = 0; i < 3; i++) {
              gridCells.push({ bx: currentBx, by: currentBy, w: thirdsX[i], h: thirdsY[j], merged: false, id: j*3+i });
              currentBx += thirdsX[i];
          }
          currentBy += thirdsY[j];
      }
      for (let i = 0; i < gridCells.length; i++) {
          if (gridCells[i].merged) continue;
          const cell = gridCells[i];
          if (i % 3 < 2 && rng() < 0.5 && !gridCells[i+1].merged) { gridCells[i+1].merged = true; cell.w += gridCells[i+1].w; }
          if (i < 6 && rng() < 0.33 && !gridCells[i+3].merged) {
              if (gridCells[i+3].bx === cell.bx && gridCells[i+3].w === cell.w) { gridCells[i+3].merged = true; cell.h += gridCells[i+3].h; }
          }
      }
      for (const cell of gridCells) { if (!cell.merged) drawCallback(cell.bx, cell.by, cell.w, cell.h, null, params); }
      const lineBxs = [thirdsX[0], thirdsX[0] + thirdsX[1]]; const lineBys = [thirdsY[0], thirdsY[0] + thirdsY[1]];
      ctx.fillStyle = hexToRgba(lastSecondaryColor || getSecondaryColor(ROWS / 2, params), 0.2);
      const lineThickness = unitSize * 2;
      ctx.fillRect(lineBxs[0] * macroBlockPxX + offsetX - lineThickness / 2, offsetY, lineThickness, frameH - 2*offsetY);
      ctx.fillRect(lineBxs[1] * macroBlockPxX + offsetX - lineThickness / 2, offsetY, lineThickness, frameH - 2*offsetY);
      ctx.fillRect(offsetX, lineBys[0] * macroBlockPxY + offsetY - lineThickness / 2, frameW - 2*offsetX, lineThickness);
      ctx.fillRect(offsetX, lineBys[1] * macroBlockPxY + offsetY - lineThickness / 2, frameW - 2*offsetX, lineThickness);
  }

  function drawMetaLayout(drawCallback, type, params) {
      const dominantColor = getPrimaryColor(ROWS / 4, params); 
      const secondDominant = getSecondaryColor(ROWS * 0.75, params);
      for (let by = 0; by < ROWS; by++) {
          for (let bx = 0; bx < COLS; bx++) {
              let mainColor;
              switch (type) {
                  case 'diagonal': mainColor = (bx / COLS > by / ROWS) ? dominantColor : secondDominant; break;
                  case 'checker': mainColor = ((Math.floor(bx / 4) + Math.floor(by / 4)) % 2 === 0) ? dominantColor : secondDominant; break;
                  case 'quarter': mainColor = (bx < COLS / 2 && by < ROWS / 2) ? dominantColor : secondDominant; break;
                  default: mainColor = getPrimaryColor(by, params);
              }
              drawCallback(bx, by, 1, 1, mainColor, params);
          }
      }
  }
  function drawGridComposition(drawCallback, params) {
       for (let by = 0; by < ROWS; by++) {
          for (let bx = 0; bx < COLS; bx++) {
              drawCallback(bx, by, 1, 1, null, params);
          }
      }
  }
  function drawGridDeformationLayout(drawCallback, params) {
      const points = [];
      const jiggle = 0.4;
      for (let y = 0; y <= ROWS; y++) {
          const row = [];
          for (let x = 0; x <= COLS; x++) {
              const jiggleX = (x === 0 || x === COLS) ? 0 : (rng() - 0.5) * jiggle;
              const jiggleY = (y === 0 || y === ROWS) ? 0 : (rng() - 0.5) * jiggle;
              row.push({ x: (x + jiggleX) * macroBlockPxX + offsetX, y: (y + jiggleY) * macroBlockPxY + offsetY });
          }
          points.push(row);
      }
      for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
              const p1 = points[y][x]; const p2 = points[y][x+1];
              const p3 = points[y+1][x+1]; const p4 = points[y+1][x];
              ctx.fillStyle = getPrimaryColor(y, params);
              ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
              ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
              ctx.closePath(); ctx.fill();
              if (rng() < 0.3) {
                   ctx.fillStyle = getSecondaryColor(y, params);
                   const cX = (p1.x + p3.x) / 2; const cY = (p1.y + p3.y) / 2;
                   ctx.beginPath(); ctx.arc(cX, cY, macroBlockPx / 4, 0, 2 * Math.PI); ctx.fill();
              }
          }
      }
  }
  function drawCircularLayout(drawCallback, params) {
      const numRings = 4; const numSectors = 8;
      const ringSize = NUM_BLOCKS / 2 / numRings;
      for (let by = 0; by < ROWS; by++) {
          for (let bx = 0; bx < COLS; bx++) {
              // Elliptical normalisation: rings follow the frame aspect
              // (identical to the circular form at 1:1).
              const dx = (bx - COLS / 2) / (COLS / 2); const dy = (by - ROWS / 2) / (ROWS / 2);
              const dist = Math.sqrt(dx*dx + dy*dy) * (NUM_BLOCKS / 2); const angle = Math.atan2(dy, dx);
              if (dist < ringSize) { // Center circle
                  drawCallback(bx, by, 1, 1, getPrimaryColor(by, params), params);
              } else if (dist < NUM_BLOCKS * 0.75) { /* rings run past the inscribed ellipse and are cropped by the frame */
                  const ring = Math.floor((dist - ringSize) / ringSize);
                  const sector = Math.floor((angle + Math.PI) / (2 * Math.PI) * numSectors);
                  const color = (ring + sector) % 2 === 0 ? getPrimaryColor(by, params) : getSecondaryColor(by, params);
                  drawCallback(bx, by, 1, 1, color, params);
              } else {
                  if (params.useNegativeSpace && rng() < 0.1) {
                      ctx.fillStyle = bgColour;
                      ctx.fillRect(bx * macroBlockPxX + offsetX, by * macroBlockPxY + offsetY, macroBlockPxX, macroBlockPxY);
                  }
              }
          }
      }
  }
  // --- NEW: Agent-Based Layout ---
  function drawAgentLayout(drawCallback, params) {
      const grid = Array(ROWS).fill(0).map(() => Array(COLS).fill(null));
      const numAgents = Math.floor(rng() * 3) + 3; // 3-5 agents
      const agents = [];
      for (let i = 0; i < numAgents; i++) {
          agents.push({
              x: Math.floor(rng() * COLS),
              y: Math.floor(rng() * ROWS),
              color: getPrimaryColor(rng() * ROWS, params),
              stuck: false
          });
          grid[agents[i].y][agents[i].x] = agents[i].color;
      }
      let agentsActive = true;
      while (agentsActive) {
          agentsActive = false;
          for (const agent of agents) {
              if (agent.stuck) continue;
              const moves = [];
              if (agent.x > 0 && grid[agent.y][agent.x - 1] === null) moves.push([-1, 0]);
              if (agent.x < COLS - 1 && grid[agent.y][agent.x + 1] === null) moves.push([1, 0]);
              if (agent.y > 0 && grid[agent.y - 1][agent.x] === null) moves.push([0, -1]);
              if (agent.y < ROWS - 1 && grid[agent.y + 1][agent.x] === null) moves.push([0, 1]);
            
              if (moves.length > 0) {
                  agentsActive = true;
                  const [dx, dy] = moves[Math.floor(rng() * moves.length)];
                  agent.x += dx; agent.y += dy;
                  grid[agent.y][agent.x] = agent.color;
              } else {
                  agent.stuck = true;
              }
          }
          if (!agentsActive) {
              /* Respawn stuck agents in unvisited territory so the field
                 fills the whole frame, edges included (bounded: each
                 respawn claims at least one new cell). */
              const empty = [];
              for (let ey = 0; ey < ROWS; ey++) for (let ex = 0; ex < COLS; ex++)
                  if (grid[ey][ex] === null) empty.push([ex, ey]);
              for (const agent of agents) {
                  if (!empty.length) break;
                  const cell = empty.splice(Math.floor(rng() * empty.length), 1)[0];
                  agent.x = cell[0]; agent.y = cell[1];
                  agent.color = getPrimaryColor(agent.y, params);
                  agent.stuck = false;
                  grid[agent.y][agent.x] = agent.color;
                  agentsActive = true;
              }
          }
      }
      // Now draw the grid
      for (let by = 0; by < ROWS; by++) {
          for (let bx = 0; bx < COLS; bx++) {
              if (grid[by][bx]) {
                  drawCallback(bx, by, 1, 1, grid[by][bx], params);
              }
          }
      }
  }

  /**
   * The main drawing function.
   */
  function drawCanvas(targetCtx, width, height, params) {
      ctx = targetCtx;
      NUM_BLOCKS = params.gridSize;
      const shortEdge = Math.min(width, height);
      COLS = Math.max(NUM_BLOCKS, Math.round(NUM_BLOCKS * width / shortEdge));
      ROWS = Math.max(NUM_BLOCKS, Math.round(NUM_BLOCKS * height / shortEdge));
      macroBlockPxX = width / COLS;
      macroBlockPxY = height / ROWS;
      macroBlockPx = Math.min(macroBlockPxX, macroBlockPxY);
      unitSizeX = macroBlockPxX / PATTERN_GRID_SIZE;
      unitSizeY = macroBlockPxY / PATTERN_GRID_SIZE;
      unitSize = macroBlockPx / PATTERN_GRID_SIZE;
      frameW = width; frameH = height;
      currentPalettePrimary = params.palette1;
      currentPaletteSecondary = params.palette2;
      lastSecondaryColor = currentPaletteSecondary[0]; 

      // Calculate offset to center the grid perfectly
      offsetX = (width - COLS * macroBlockPxX) / 2;
      offsetY = (height - ROWS * macroBlockPxY) / 2;

      // Clear canvas with background color
      ctx.fillStyle = bgColour;
      ctx.fillRect(0, 0, width, height);
    
      // --- NEW: Generate Noise Field if needed ---
      if (params.useFlowFieldRotation) {
          noiseField = [];
          const noiseScale = rng() * 5 + 2; // How "zoomed in" the noise is
          for (let y = 0; y < ROWS; y++) {
              const row = [];
              for (let x = 0; x < COLS; x++) {
                  // Get noise, map from [-1, 1] to [0, 1]
                  row.push((simplex.noise2D(x / COLS * noiseScale, y / ROWS * noiseScale) + 1) / 2);
              }
              noiseField.push(row);
          }
      }
    
      const layoutType = params.layout;
      const drawCallback = fillRegionWithPatterns; 

      // Translate context by the offset BEFORE drawing any layout elements
      // No, better to add offset to each drawing call. This keeps the layout logic simpler.
    
      switch (layoutType) {
          case 'orthogonal': drawOrthogonalComposition(drawCallback, params); break;
          case 'recursive': drawRecursiveComposition(0, 0, COLS, ROWS, 5, drawCallback, params); break;
          case 'staggered': drawStaggeredComposition(drawCallback, params); break;
          case 'goldenRatio': drawGoldenRatioComposition(0, 0, COLS, ROWS, 5, drawCallback, params); break;
          case 'piDivision': drawPiDivisionComposition(0, 0, COLS, ROWS, 5, drawCallback, params); break;
          case 'logSpiral': drawLogSpiralComposition(0, 0, COLS, ROWS, 7, drawCallback, params); break;
          case 'tertiary': drawTertiaryGridComposition(drawCallback, params); break;
          case 'meta-diagonal': drawMetaLayout(drawCallback, 'diagonal', params); break;
          case 'meta-checker': drawMetaLayout(drawCallback, 'checker', params); break;
          case 'meta-quarter': drawMetaLayout(drawCallback, 'quarter', params); break;
          case 'grid': drawGridComposition(drawCallback, params); break;
          case 'gridDeformation': drawGridDeformationLayout(drawCallback, params); break;
          case 'circular': drawCircularLayout(drawCallback, params); break;
          case 'agent': drawAgentLayout(drawCallback, params); break;
      }
    
      // --- Post-Processing ---
      // NEW: Calculate scale factor for effects
      const scaleFactor = Math.min(width, height) / 2048; // Base display is 2048px short edge

      applyNoise(currentPalettePrimary, currentPaletteSecondary, width, height, scaleFactor);
      if (params.useVignette) applyVignette(width, height); // Vignette scales OK by default
      if (params.useScanlines) applyScanlines(width, height, scaleFactor);
      // --- NEW: Analog Effects ---
      if (params.useBloom) applyBloom(width, height, scaleFactor);
      if (params.useChromaticAberration) applyChromaticAberration(width, height, scaleFactor);
      if (externalPalette) {
          /* Colour register in the engine's nested-square motif, drawn
             after post-effects so every palette colour is present as a
             solid block in every render. */
          const side = Math.min(width, height) / 13, gap = side * 0.28;
          let rx = side * 0.55;
          const ry = height - side * 1.55;
          externalPalette.forEach(function (colour, i) {
              ctx.globalAlpha = 1;
              ctx.fillStyle = colour;
              ctx.fillRect(rx, ry, side, side);
              ctx.fillStyle = externalPalette[(i + 2) % externalPalette.length];
              ctx.fillRect(rx + side * 0.3, ry + side * 0.3, side * 0.4, side * 0.4);
              usedColours.add(colour);
              rx += side + gap;
          });
      }
  }

  /**
   * Generates all random parameters and stores them.
   */
  function generateAndDraw() {
      // Universal palette adapter: when options.palette is supplied it replaces
      // the engine's own harmonic palettes entirely. GENARTLAB palette
      // adjustment: darkest colour becomes the background, preserving the
      // original near-black ground; remaining colours split alternately
      // into the primary/secondary roles the layouts already use, and deck
      // cycling + the always-on noise pass (see applyNoise) ensure every
      // remaining colour is visibly used. Geometry/layouts are unchanged.
      let palette1, palette2;
      if (externalPalette) {
          const ordered = [...externalPalette].sort((a, c) => luminance(a) - luminance(c));
          bgColour = ordered[0];
          const rest = ordered.slice(1);
          if (rest.length) {
              palette1 = rest.slice();
              palette2 = rest.slice(1).concat(rest.slice(0, 1));
          } else {
              palette1 = [bgColour]; palette2 = [bgColour];
          }
          externalNoiseColours = rest.length ? rest : [bgColour];
      } else {
          [palette1, palette2] = getHarmonicPalettes();
      }
      usedColours.add(bgColour);

      // Re-seed noise generator for new flow fields (seeded rng)
      simplex = new SimplexNoise(rng());

      lastParams = {
          gridSize: Math.floor(rng() * (30 - 7 + 1)) + 7,
          palette1: palette1,
          palette2: palette2,
          // roll always consumed; a forced family (shell one-per-family export) overrides it
          layout: forcedLayout(ALL_LAYOUTS[Math.floor(rng() * ALL_LAYOUTS.length)]),
          useNegativeSpace: rng() < 0.5,
          useRotation: rng() < 0.5,
          useWeighting: rng() < 0.5,
          useVignette: rng() < 0.5,
          useScanlines: rng() < 0.5,
          useFlowFieldRotation: rng() < 0.25, // 25% chance of flow field
          usePositionalColor: rng() < 0.3, // 30% chance
          useBloom: rng() < 0.15, // 15% chance
          useChromaticAberration: rng() < 0.15 // 15% chance
      };

      // Flow field rotation overrides standard rotation
      if (lastParams.useFlowFieldRotation) lastParams.useRotation = false;

      drawCanvas(ctx, width, height, lastParams);
      return lastParams;
  }

  // --- Post-processing functions ---
  function applyNoise(palette1, palette2, width, height, scaleFactor) {
      const density = 0.20;
      const noisePixelSize = 2 * scaleFactor; // Scaled
      const numNoisePixels = (width * height * density) / (noisePixelSize * noisePixelSize);
      // With an external palette, cycle every non-background palette colour
      // through this always-on noise pass so none can be missing from the
      // artwork whatever layout was drawn; otherwise keep the original
      // two-colour noise (one shade from each harmonic palette).
      const noiseHexes = externalNoiseColours || [
          palette1[Math.floor(rng() * palette1.length)],
          palette2[Math.floor(rng() * palette2.length)],
      ];
      noiseHexes.forEach(c => usedColours.add(c));
      const noiseColors = noiseHexes.map(c => hexToRgba(c, 0.2));
      for (let i = 0; i < numNoisePixels; i++) {
          const x = rng() * width;
          const y = rng() * height;
          ctx.fillStyle = externalNoiseColours ? noiseColors[i % noiseColors.length] : noiseColors[Math.floor(rng() * noiseColors.length)];
          ctx.fillRect(x, y, noisePixelSize, noisePixelSize);
      }
  }

  function applyVignette(width, height) {
      const diag = Math.hypot(width, height) / Math.SQRT2;
      const gradient = ctx.createRadialGradient(
          width / 2, height / 2, diag / 3,
          width / 2, height / 2, diag / 1.8
      );
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.4)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
  }

  function applyScanlines(width, height, scaleFactor) {
      const lineHeight = 4 * scaleFactor; // Scaled
      for (let y = 0; y < height; y += lineHeight) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
          ctx.fillRect(0, y, width, lineHeight / 2);
      }
  }

  // --- NEW: Analog Effect Functions ---
  function applyBloom(width, height, scaleFactor) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.3;
      ctx.filter = `blur(${8 * scaleFactor}px)`; // Scaled
      if (ctx.canvas) ctx.drawImage(ctx.canvas, 0, 0, width, height);
      ctx.restore();
  }

  function applyChromaticAberration(width, height, scaleFactor) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const shift = 1 * scaleFactor; // Scaled
    
      // Red shift
      ctx.globalAlpha = 0.5;
      if (ctx.canvas) ctx.drawImage(ctx.canvas, shift, 0, width, height);
      // Blue shift
      ctx.globalAlpha = 0.5;
      if (ctx.canvas) ctx.drawImage(ctx.canvas, -shift, 0, width, height);
    
      ctx.restore();
  }

  const params=generateAndDraw();
  return {
   density:params.gridSize,
   discPercent:null,
   pattern:params.layout,
   paletteName:externalPalette?((options&&options.paletteName)||null):null,
   coloursUsed:externalPalette?externalPalette.filter(c=>usedColours.has(c)):[...usedColours],
   traitList:[{name:'Layout',value:params.layout},{name:'Palette',value:externalPalette?((options&&options.paletteName)||null):'Internal harmonic'},{name:'Grid Size',value:params.gridSize},{name:'Negative Space',value:params.useNegativeSpace?'On':'Off'}]
  };
 }
};
})();

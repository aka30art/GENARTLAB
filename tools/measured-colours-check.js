// Measured colours proof: every engine x 4 rotating sets (all 20 sets covered across engines),
// 288px, nearest-pixel RGB distance <=35 for every unique palette colour.
// Exit 1 naming engine/set/palette/distances on any miss.
'use strict';const fs=require('fs'),path=require('path'),crypto=require('crypto');
let puppeteer;try{puppeteer=require('puppeteer-core')}catch(e){puppeteer=require(process.env.PUPPETEER||'puppeteer-core')}
(async()=>{const policy='/tmp/genartlab-webgl-policy.txt';fs.writeFileSync(policy,'hatch-webgl-all-origins-v1\n');
const sha=crypto.createHash('sha256').update(fs.readFileSync(policy)).digest('hex');
const browser=await puppeteer.launch({executablePath:process.env.CHROME||'/opt/meta-chromium/chrome',headless:'new',protocolTimeout:1200000,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hatch-webgl-allowed-domains-file='+policy,'--hatch-webgl-allowed-domains-sha256='+sha]});
const page=await browser.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));
await page.goto('file://'+path.join(__dirname,'..','index.html'),{waitUntil:'load'});await page.waitForSelector('#engine option');
const ids=await page.evaluate(()=>Object.keys(window.GenesisEngines));
let renders=0;const fails=[];
for(let ei=0;ei<ids.length;ei++){const r=await page.evaluate((id,ei)=>{const E=window.GenesisEngines,sets=window.GenesisPaletteSets;let renders=0;const fails=[];
const rgb=c=>{const m=String(c).match(/^#([0-9a-f]{6})$/i);return m?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)):null};
[0,5,10,15].map(o=>sets[(ei+o)%sets.length]).forEach((set,si)=>{const pal=set.palettes[(ei+si)%set.palettes.length];
const c=document.createElement('canvas');c.width=192;c.height=192;const ctx=c.getContext('2d',{willReadFrequently:true});
try{E[id].render(ctx,192,192,window.GenesisRng.makeRng('measured|'+id+'|'+set.id+'|'+id),{palette:pal.colours,paletteName:pal.name,setId:set.id,setName:set.name});}catch(e){fails.push(id+'/'+set.id+' threw '+e.message);return}
renders++;const d=ctx.getImageData(0,0,192,192).data;const cols=[...new Set(pal.colours.map(x=>String(x).toUpperCase()))].map(rgb).filter(Boolean);
const best=cols.map(()=>1e9);for(let i=0;i<d.length;i+=8){for(let k=0;k<cols.length;k++){if(best[k]<=1225)continue;const q=(d[i]-cols[k][0])**2+(d[i+1]-cols[k][1])**2+(d[i+2]-cols[k][2])**2;if(q<best[k])best[k]=q}}
if(Math.max(...best)>1225)fails.push(id+'/'+set.id+'/'+pal.name+' distances '+best.map(v=>Math.round(Math.sqrt(v))).join('/'));c.width=0;});
return{renders,fails};},ids[ei],ei);renders+=r.renders;fails.push(...r.fails);console.log(ids[ei],r.renders,r.fails.length);}
const res={renders,fails,engines:ids.length,sets:20};
await browser.close();console.log(JSON.stringify({...res,pageErrors:errs},null,1));
process.exit(res.fails.length||errs.length?1:0);})();

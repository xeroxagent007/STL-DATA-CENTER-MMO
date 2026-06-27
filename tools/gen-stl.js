// Sol·Terra·Luna themed polish art — grayscale cinematic, fal FLUX (HF fallback). Reads env keys.
const fs=require('fs'),path=require('path');
const FAL_KEY=process.env.FAL_KEY||"";
const HF=(process.env.HF_TOKENS||"").split(",").map(s=>s.trim()).filter(Boolean);
const OUT=path.join(__dirname,"..","assets","ui"); fs.mkdirSync(OUT,{recursive:true});
const S="monochrome black and white, cinematic, ultra detailed, dramatic volumetric lighting, deep shadows, atmospheric haze, grayscale only, no text, no logos";
const JOBS=[
 {name:"menu-hero-stl", w:1344,h:768, p:`epic frontier AI datacenter beneath a vast sky with the sun, earth and moon aligned as three luminous orbs, cathedral scale server halls, awe and grandeur, ${S}`},
 {name:"scene-sol",  w:1344,h:768, p:`SOL — a sun-drenched solar AI datacenter, brilliant overhead light, heat shimmer, radiant power, golden-grey haze rendered in grayscale, ${S}`},
 {name:"scene-terra",w:1344,h:768, p:`TERRA — an AI datacenter rooted in living earth, moss and water and trees woven through server rows, grounded and serene, ${S}`},
 {name:"scene-luna", w:1344,h:768, p:`LUNA — a moonlit night AI datacenter, cold silver light, calm and silent, long shadows, lunar stillness, ${S}`},
 {name:"orb-sol",   w:768,h:768, p:`a single radiant sun orb, intense corona, solar flares, dramatic, centered on black, ${S}`},
 {name:"orb-terra", w:768,h:768, p:`a single earth-like planet orb, swirling clouds and continents, centered on black, ${S}`},
 {name:"orb-luna",  w:768,h:768, p:`a single detailed full moon orb, craters and soft glow, centered on black, ${S}`},
];
async function fal(j){ const r=await fetch("https://fal.run/fal-ai/flux/dev",{method:"POST",
  headers:{"Authorization":"Key "+FAL_KEY,"Content-Type":"application/json"},
  body:JSON.stringify({prompt:j.p,image_size:{width:j.w,height:j.h},num_images:1,num_inference_steps:28})});
 if(!r.ok)throw new Error("fal "+r.status); const d=await r.json(); const u=d.images&&d.images[0]&&d.images[0].url; if(!u)throw new Error("no url");
 const img=await fetch(u); fs.writeFileSync(path.join(OUT,j.name+".png"),Buffer.from(await img.arrayBuffer())); return "fal"; }
async function hf(j){ for(const t of HF){ try{ const r=await fetch("https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",
   {method:"POST",headers:{"Authorization":"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({inputs:j.p})});
   if(!r.ok)continue; const b=Buffer.from(await r.arrayBuffer()); if(b.length<2000)continue;
   fs.writeFileSync(path.join(OUT,j.name+".png"),b); return "hf"; }catch(e){} } throw new Error("HF failed"); }
(async()=>{ if(!FAL_KEY){console.log("NO FAL_KEY env set");process.exit(1);} for(const j of JOBS){ let via,err;
  try{via=await fal(j);}catch(e){err=e.message;try{via=await hf(j);}catch(e2){err+=" | "+e2.message;}}
  console.log(`[${j.name}] ${via?"OK "+via:"FAIL "+err}`);} console.log("DONE"); })();

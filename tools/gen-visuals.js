// Full visual upgrade batch — cinematic grayscale, fal FLUX (primary) + HF FLUX (fallback).
const fs=require('fs'),path=require('path');
const FAL_KEY=process.env.FAL_KEY||""; // set FAL_KEY + HF_TOKENS (comma-separated) env vars
const HF=(process.env.HF_TOKENS||"").split(",").map(s=>s.trim()).filter(Boolean);
const OUT=path.join(__dirname,"..","assets","ui"); fs.mkdirSync(OUT,{recursive:true});
const S="monochrome black and white, cinematic, ultra detailed, dramatic volumetric lighting, deep soft shadows, atmospheric fog, luxury command-center mood, grayscale only, no text, no logos";
const W=1344,H=768;
const JOBS=[
 {name:"founder", w:640,h:640, p:`portrait of a frontier-AI datacenter founder-operator, confident composed tech executive in a dark high-collar jacket, dramatic chiaroscuro rim light, dark background, ${S}`},
 {name:"hall-mega", w:W,h:H, p:`colossal multi-wing AI datacenter interior, endless rows of black server racks, suspended catwalks, immense cathedral scale, beams of light through haze, ${S}`},
 {name:"hall-green", w:W,h:H, p:`AI datacenter hall integrated with living greenery and a water reservoir, clean serene calm atmosphere, soft mist, reflective floor, sustainability, ${S}`},
 {name:"hall-hot", w:W,h:H, p:`AI datacenter under severe thermal stress, heat shimmer distortion, dense emergency haze, tense ominous overheating server rows, ${S}`},
 {name:"end-extractive", w:W,h:H, p:`abandoned shut-down AI datacenter, dark dead server rows, dust and debris, broken hardware, bleak corporate collapse, ${S}`},
 {name:"end-fragile", w:W,h:H, p:`a small modest datacenter building at dusk, lonely but still running, melancholy quiet survival, ${S}`},
 {name:"end-trusted", w:W,h:H, p:`a gleaming prestigious AI compute campus at night, established respected headquarters, refined and powerful, ${S}`},
 {name:"end-steward", w:W,h:H, p:`an AI datacenter in harmony with a restored forest and clean flowing water at dawn, triumphant enduring legacy, hopeful light, ${S}`},
];
async function fal(j){
 const r=await fetch("https://fal.run/fal-ai/flux/dev",{method:"POST",headers:{"Authorization":"Key "+FAL_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({prompt:j.p,image_size:{width:j.w,height:j.h},num_images:1,num_inference_steps:28})});
 if(!r.ok)throw new Error("fal "+r.status+" "+(await r.text()).slice(0,140));
 const d=await r.json(); const u=d.images&&d.images[0]&&d.images[0].url; if(!u)throw new Error("no url");
 const img=await fetch(u); fs.writeFileSync(path.join(OUT,j.name+".png"),Buffer.from(await img.arrayBuffer())); return "fal";
}
async function hf(j){
 for(const t of HF){ try{
   const r=await fetch("https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",{method:"POST",
     headers:{"Authorization":"Bearer "+t,"Content-Type":"application/json"},
     body:JSON.stringify({inputs:j.p,parameters:{width:j.w>900?1024:640,height:j.w>900?576:640}})});
   if(!r.ok)continue; const b=Buffer.from(await r.arrayBuffer()); if(b.length<2000)continue;
   fs.writeFileSync(path.join(OUT,j.name+".png"),b); return "hf";
 }catch(e){} } throw new Error("HF all failed");
}
(async()=>{ for(const j of JOBS){ let via,err;
  try{via=await fal(j);}catch(e){err=e.message;try{via=await hf(j);}catch(e2){err+=" | "+e2.message;}}
  console.log(`[${j.name}] ${via?"OK "+via:"FAIL "+err}`);
 } console.log("DONE"); })();

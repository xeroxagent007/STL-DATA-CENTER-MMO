// Rival operator "center" visuals for the S.T.L Network leaderboard. Grayscale FLUX.
const fs=require('fs'),path=require('path');
const FAL_KEY=process.env.FAL_KEY||""; // set FAL_KEY + HF_TOKENS (comma-separated) env vars
const HF=(process.env.HF_TOKENS||"").split(",").map(s=>s.trim()).filter(Boolean);
const OUT=path.join(__dirname,"..","assets","ui"); fs.mkdirSync(OUT,{recursive:true});
const S="monochrome black and white, cinematic, ultra detailed, dramatic lighting, atmospheric haze, grayscale only, no text, no logos";
const JOBS=[
 {name:"rival-aerial", p:`aerial view of a vast futuristic AI datacenter campus at night, cold geometric architecture, sprawling, ${S}`},
 {name:"rival-solar",  p:`a desert AI datacenter surrounded by endless solar panel fields, sustainable compute, wide horizon, ${S}`},
 {name:"rival-bunker", p:`an underground bunker AI datacenter, reinforced concrete vault, secure ominous, ${S}`},
 {name:"rival-ocean",  p:`an offshore floating AI datacenter platform on the open sea, industrial, dramatic clouds, ${S}`},
 {name:"rival-arctic", p:`an arctic AI datacenter in snow and ice, frozen cooling, isolated remote, ${S}`},
 {name:"rival-tower",  p:`a towering vertical skyscraper AI datacenter in a dense future city, imposing, ${S}`},
];
async function fal(j){
 const r=await fetch("https://fal.run/fal-ai/flux/dev",{method:"POST",headers:{"Authorization":"Key "+FAL_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({prompt:j.p,image_size:{width:768,height:512},num_images:1,num_inference_steps:26})});
 if(!r.ok)throw new Error("fal "+r.status); const d=await r.json(); const u=d.images&&d.images[0]&&d.images[0].url; if(!u)throw new Error("no url");
 const img=await fetch(u); fs.writeFileSync(path.join(OUT,j.name+".png"),Buffer.from(await img.arrayBuffer())); return "fal";
}
async function hf(j){ for(const t of HF){ try{
   const r=await fetch("https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",{method:"POST",
     headers:{"Authorization":"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({inputs:j.p})});
   if(!r.ok)continue; const b=Buffer.from(await r.arrayBuffer()); if(b.length<2000)continue;
   fs.writeFileSync(path.join(OUT,j.name+".png"),b); return "hf"; }catch(e){} } throw new Error("HF failed"); }
(async()=>{ for(const j of JOBS){ let via,err; try{via=await fal(j);}catch(e){err=e.message;try{via=await hf(j);}catch(e2){err+=" | "+e2.message;}}
  console.log(`[${j.name}] ${via?"OK "+via:"FAIL "+err}`);} console.log("DONE"); })();

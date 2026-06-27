// Advisor character portraits + extra scene — grayscale, via fal FLUX. Lean batch.
const fs=require('fs'),path=require('path');
const FAL_KEY=process.env.FAL_KEY||""; // set FAL_KEY env var before running
const OUT=path.join(__dirname,"..","assets","ui"); fs.mkdirSync(OUT,{recursive:true});
const S="monochrome black and white portrait, dramatic chiaroscuro rim lighting, head and shoulders, dark charcoal background, serious composed expression, cinematic, ultra detailed, grayscale only, no text, no logos";
const JOBS=[
 {name:"adv-ops",       p:`a composed operations engineer in a dark technical jacket, faint datacenter rack bokeh behind, ${S}`},
 {name:"adv-sustain",   p:`a thoughtful sustainability director, calm and principled, a single dark leaf silhouette in shadow, ${S}`},
 {name:"adv-security",  p:`a sharp cybersecurity lead, intense focused gaze, dark tactical jacket, ${S}`},
 {name:"adv-cfo",       p:`a sleek chief financial officer in a tailored dark suit, confident and shrewd, ${S}`},
 {name:"adv-regulator", p:`a stern government regulator in a formal dark suit, imposing and official, ${S}`},
 {name:"adv-activist",  p:`a determined environmental advocate, passionate resolute expression, ${S}`},
];
async function gen(j){
 const r=await fetch("https://fal.run/fal-ai/flux/dev",{method:"POST",
   headers:{"Authorization":"Key "+FAL_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({prompt:j.p,image_size:{width:640,height:640},num_images:1,num_inference_steps:26})});
 if(!r.ok) throw new Error("fal "+r.status+" "+(await r.text()).slice(0,150));
 const d=await r.json(); const u=d.images&&d.images[0]&&d.images[0].url; if(!u)throw new Error("no url");
 const img=await fetch(u); fs.writeFileSync(path.join(OUT,j.name+".png"),Buffer.from(await img.arrayBuffer()));
}
(async()=>{ for(const j of JOBS){ try{ await gen(j); console.log("[OK] "+j.name);}catch(e){ console.log("[FAIL] "+j.name+": "+e.message);} } console.log("DONE"); })();

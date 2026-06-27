// One-shot grayscale art generator for OpenAI Datacenter Tycoon
// Uses fal.ai FLUX (primary) -> HuggingFace FLUX (fallback). Saves PNGs to assets/ui.
const fs = require('fs');
const path = require('path');

// Keys from env. Set them before running, e.g.:
//   FAL_KEY=... HF_TOKENS=hf_a,hf_b node gen-art.js
const FAL_KEY = process.env.FAL_KEY || "";
const HF_TOKENS = (process.env.HF_TOKENS || "").split(",").map(s=>s.trim()).filter(Boolean);
const OUT = path.join(__dirname, "..", "assets", "ui");
fs.mkdirSync(OUT, { recursive: true });

const STYLE = "monochrome black and white, cinematic, ultra high detail, dramatic volumetric lighting, deep soft shadows, fog haze, luxury command-center aesthetic, architectural, no text, no logos, grayscale only";

const JOBS = [
  { name: "menu-hero", w: 1344, h: 768, prompt: `vast frontier AI datacenter server hall seen from a low dramatic angle, endless rows of black server racks with tiny white status lights receding into fog, ${STYLE}` },
  { name: "datacenter-hall", w: 1344, h: 768, prompt: `interior of a massive AI compute hall, glossy dark floor reflections, cold mist between rack rows, white indicator LEDs, overhead light beams cutting through haze, ${STYLE}` },
  { name: "sustainability", w: 1024, h: 1024, prompt: `abstract grayscale image of a datacenter merging with a misty forest and water reservoir, environmental restoration, serene calm, soft fog, ${STYLE}` },
];

async function falGen(job) {
  const res = await fetch("https://fal.run/fal-ai/flux/dev", {
    method: "POST",
    headers: { "Authorization": "Key " + FAL_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: job.prompt, image_size: { width: job.w, height: job.h }, num_images: 1, num_inference_steps: 28 })
  });
  if (!res.ok) throw new Error("fal " + res.status + " " + (await res.text()).slice(0,200));
  const data = await res.json();
  const url = data.images && data.images[0] && data.images[0].url;
  if (!url) throw new Error("fal no image url");
  const img = await fetch(url);
  const buf = Buffer.from(await img.arrayBuffer());
  fs.writeFileSync(path.join(OUT, job.name + ".png"), buf);
  return "fal";
}

async function hfGen(job) {
  for (const tok of HF_TOKENS) {
    try {
      const res = await fetch("https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell", {
        method: "POST",
        headers: { "Authorization": "Bearer " + tok, "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: job.prompt, parameters: { width: 1024, height: job.h === job.w ? 1024 : 576 } })
      });
      if (!res.ok) { continue; }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) continue;
      fs.writeFileSync(path.join(OUT, job.name + ".png"), buf);
      return "hf";
    } catch (e) { /* try next token */ }
  }
  throw new Error("all HF tokens failed");
}

(async () => {
  for (const job of JOBS) {
    let via = null, err = null;
    try { via = await falGen(job); }
    catch (e1) { err = e1.message; try { via = await hfGen(job); } catch (e2) { err += " | " + e2.message; } }
    console.log(`[${job.name}] ${via ? "OK via " + via : "FAILED: " + err}`);
  }
  console.log("DONE");
})();

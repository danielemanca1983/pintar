// Higgsfield generator: still (Soul v2) -> 5s clip (Kling 2.5 Turbo Pro).
// Reads HF_KEY ("id:secret") from ../.env. Never commit .env.
//
//   node tools/hf-generate.mjs --estimate          price everything, spend nothing
//   node tools/hf-generate.mjs                      generate all missing shots
//   node tools/hf-generate.mjs hero-showreel        generate one shot (re-run to redo)
//
// Raw outputs land in source-media/higgsfield/<id>.(jpg|mp4) with a log in log.json.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env'), 'utf8')
  .split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const KEY = env.HF_KEY;
if (!KEY) throw new Error('HF_KEY missing from .env');

const API = 'https://api.higgsfield.ai';
const IMAGE_MODEL = 'higgsfield-ai/soul/v2/standard';
const VIDEO_MODEL = 'kling-video/v2.5-turbo/pro/image-to-video';
const VIDEO_USD_PER_SEC = 0.0525; // from the estimate endpoint, 1080p
const BUDGET_USD = 5;
const OUT = path.join(ROOT, 'source-media', 'higgsfield');
fs.mkdirSync(OUT, { recursive: true });

const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'shots.json'), 'utf8'));
const args = process.argv.slice(2);
const estimateOnly = args.includes('--estimate');
const only = args.filter(a => !a.startsWith('--'));
// A shot without `motion` is a still only. `style` overrides the shared style line.
const done = s => fs.existsSync(path.join(OUT, `${s.id}.${s.motion ? 'mp4' : 'jpg'}`));
const shots = cfg.shots.filter(s => only.length ? only.includes(s.id) : !done(s));

const headers = { Authorization: `Key ${KEY}`, 'Content-Type': 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const logPath = path.join(OUT, 'log.json');
const log = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, 'utf8')) : {};
const saveLog = () => fs.writeFileSync(logPath, JSON.stringify(log, null, 2));

async function call(method, url, body, extra = {}) {
  const res = await fetch(url, { method, headers: { ...headers, ...extra }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = { raw: text }; }
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${text.slice(0, 300)}`);
  return json;
}

async function submitAndWait(model, input, label) {
  const sub = await call('POST', `${API}/${model}`, input, { 'Idempotency-Key': crypto.randomUUID() });
  console.log(`  ${label}: queued ${sub.request_id}`);
  const t0 = Date.now();
  let delay = 4000;
  while (true) {
    await sleep(delay);
    const st = await call('GET', `${API}/requests/${sub.request_id}/status`);
    if (st.status === 'completed') { console.log(`  ${label}: done in ${Math.round((Date.now() - t0) / 1000)}s`); return st; }
    if (['failed', 'nsfw', 'canceled'].includes(st.status)) throw new Error(`${label} ended ${st.status}: ${JSON.stringify(st).slice(0, 300)}`);
    if (Date.now() - t0 > 15 * 60 * 1000) throw new Error(`${label} timed out (request ${sub.request_id})`);
    delay = Math.min(delay * 1.4, 15000);
  }
}

async function download(url, file) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status} ${url}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

async function estimate() {
  let total = 0;
  const img = await call('POST', `${API}/estimate/${IMAGE_MODEL}`, { prompt: 'x', resolution: '1080p', aspect_ratio: '16:9', batch_size: 1 });
  const imgUsd = Number(img.usd || 0);
  const clips = shots.filter(s => s.motion).length;
  total = shots.length * imgUsd + clips * VIDEO_USD_PER_SEC * 5;
  console.log(`${shots.length} still(s) at ~$${imgUsd.toFixed(3)} + ${clips} clip(s) at ~$${(VIDEO_USD_PER_SEC * 5).toFixed(3)} = ~$${total.toFixed(2)} (budget $${BUDGET_USD})`);
  return total;
}

async function runShot(s) {
  console.log(`> ${s.id}`);
  log[s.id] = { started: new Date().toISOString() };
  const still = await submitAndWait(IMAGE_MODEL, {
    prompt: `${s.image}. ${s.style || cfg.style}`,
    resolution: '1080p',
    aspect_ratio: s.aspect,
    enhance_prompt: false,
    batch_size: 1
  }, `${s.id} still`);
  const imgUrl = still.images?.[0]?.url;
  if (!imgUrl) throw new Error(`${s.id}: no image url in ${JSON.stringify(still).slice(0, 200)}`);
  await download(imgUrl, path.join(OUT, `${s.id}.jpg`));
  log[s.id].image = { request: still.request_id };
  if (!s.motion) { log[s.id].finished = new Date().toISOString(); saveLog(); return; }

  const clip = await submitAndWait(VIDEO_MODEL, {
    prompt: `${s.motion}. Cinematic, smooth, realistic motion, consistent lighting.`,
    image_url: imgUrl,
    duration: 5,
    cfg_scale: 0.5,
    negative_prompt: cfg.negative
  }, `${s.id} clip`);
  const vidUrl = clip.video?.url;
  if (!vidUrl) throw new Error(`${s.id}: no video url in ${JSON.stringify(clip).slice(0, 200)}`);
  await download(vidUrl, path.join(OUT, `${s.id}.mp4`));
  log[s.id].video = { request: clip.request_id };
  log[s.id].finished = new Date().toISOString();
  saveLog();
}

const total = await estimate();
if (estimateOnly || !shots.length) { process.exitCode = 0; } else {
if (total > BUDGET_USD) { console.error('Over budget, aborting.'); process.exitCode = 1; } else {

// Three at a time keeps us well inside rate limits
const queue = [...shots];
const failures = [];
await Promise.all(Array.from({ length: 3 }, async () => {
  while (queue.length) {
    const s = queue.shift();
    try { await runShot(s); } catch (e) { failures.push(s.id); console.error(`! ${s.id}: ${e.message}`); log[s.id] = { ...log[s.id], error: e.message }; saveLog(); }
  }
}));
console.log(failures.length ? `Finished with failures: ${failures.join(', ')}` : 'All shots finished.');
}}

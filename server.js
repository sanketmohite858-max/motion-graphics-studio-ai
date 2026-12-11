// MOTION GRAPHICS STUDIO AI — Build 0.11
// Secure server-side OpenAI Responses API integration. API keys never reach the browser.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-6.2-astra';
const OPENAI_IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-flare';
const GENERATED_DIR = path.join(ROOT, 'generated');
fs.mkdirSync(GENERATED_DIR, { recursive: true });
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';
const MAX_BODY = 12000;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;
const rateBuckets = new Map();
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp' };

function send(res, status, payload, extraHeaders={}) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', ...extraHeaders });
  res.end(JSON.stringify(payload));
}
function corsHeaders(origin) {
  if (!origin) return {};
  if (ALLOWED_ORIGIN && origin === ALLOWED_ORIGIN) return { 'Access-Control-Allow-Origin': ALLOWED_ORIGIN, 'Vary':'Origin', 'Access-Control-Allow-Methods':'GET, POST, OPTIONS', 'Access-Control-Allow-Headers':'Content-Type' };
  return {};
}
function readJson(req, res) {
  return new Promise((resolve, reject) => {
    let body = '', tooLarge = false;
    req.on('data', chunk => { body += chunk; if (Buffer.byteLength(body) > MAX_BODY) { tooLarge = true; req.destroy(); } });
    req.on('end', () => {
      if (tooLarge) return reject(Object.assign(new Error('Request too large.'), { status:413 }));
      try { resolve(JSON.parse(body || '{}')); } catch { reject(Object.assign(new Error('Invalid JSON request.'), { status:400 })); }
    });
    req.on('error', err => reject(err));
  });
}
function allowedRate(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip) || { start:now, count:0 };
  if (now - bucket.start >= WINDOW_MS) { bucket.start = now; bucket.count = 0; }
  bucket.count++;
  rateBuckets.set(ip, bucket);
  if (rateBuckets.size > 2000) for (const [key,value] of rateBuckets) if (now-value.start > WINDOW_MS) rateBuckets.delete(key);
  return bucket.count <= MAX_REQUESTS_PER_WINDOW;
}
function outputText(data) {
  if (typeof data.output_text === 'string') return data.output_text;
  for (const item of (data.output || [])) for (const part of (item.content || [])) if (part.type === 'output_text' && part.text) return part.text;
  return '';
}
function parseModelJson(text) {
  const cleaned = String(text).trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  try { return JSON.parse(cleaned); } catch {}
  const first = cleaned.indexOf('{'), last = cleaned.lastIndexOf('}');
  if (first >= 0 && last > first) return JSON.parse(cleaned.slice(first,last+1));
  throw new Error('AI response was not valid JSON. Please try again.');
}
function cleanScene(scene, index, duration) {
  const str = (v, max) => String(v ?? '').trim().slice(0,max);
  const motions = new Set(['rise','wipe','zoom','reveal','glitch','fade','stagger','focus']);
  return {
    title: str(scene.title,100) || `SCENE ${index+1}`,
    kicker: str(scene.kicker,70) || `SCENE ${index+1}`,
    subtitle: str(scene.subtitle,180),
    voice: str(scene.voice,1200),
    visual: str(scene.visual,1000),
    motion: motions.has(scene.motion) ? scene.motion : ['rise','wipe','reveal','zoom','focus'][index%5],
    typeMotion: ['words','fade','slide','scale','letters'].includes(scene.typeMotion) ? scene.typeMotion : 'words',
    transition: ['crossfade','wipe','zoom','cut','circle','diagonal','blur','flip'].includes(scene.transition) ? scene.transition : 'crossfade',
    transitionDuration: 0.8,
    transitionEase: 'power3.inOut',
    keyframes: [],
    duration,
    url:null,
    type:null
  };
}
async function generateStoryboard(req, res, headers) {
  if (!process.env.OPENAI_API_KEY) return send(res,503,{ error:'ai_not_configured', message:'Backend is running, but OPENAI_API_KEY is not configured on the server.' },headers);
  const ip = req.socket.remoteAddress || 'unknown';
  if (!allowedRate(ip)) return send(res,429,{ error:'rate_limited', message:'Too many AI requests. Please wait one minute and try again.' },headers);
  let body;
  try { body = await readJson(req,res); } catch (err) { return send(res,err.status || 400,{ error:'bad_request',message:err.message },headers); }
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const brief = typeof body.brief === 'string' ? body.brief.trim() : '';
  const language = typeof body.language === 'string' ? body.language.slice(0,40) : 'Marathi';
  const count = Math.max(3,Math.min(8,Number(body.count) || 5));
  const totalDuration = Math.max(15,Math.min(120,Number(body.duration) || 30));
  if (!topic || topic.length > 300 || brief.length > 7000) return send(res,400,{ error:'invalid_input',message:'Enter a topic (up to 300 characters) and keep the brief under 7,000 characters.' },headers);
  const perScene = Math.floor(totalDuration / count);
  const remainder = totalDuration - perScene * count;
  const durations = Array.from({length:count},(_,i)=>perScene+(i<remainder?1:0));
  const prompt = `Create a production-ready ${language} documentary/reel storyboard for the following topic.\nTOPIC: ${topic}\nUSER BRIEF / SOURCE MATERIAL: ${brief || 'No additional source material supplied.'}\nTARGET: exactly ${count} scenes; total duration ${totalDuration} seconds.\n\nReturn ONLY valid JSON with this shape: {"title":"short project title","creative_direction":"one sentence","scenes":[{"title":"short visual headline","kicker":"short section label","subtitle":"short supporting line","voice":"spoken narration for this scene in ${language}","visual":"specific scene visual direction / shot plan","motion":"one of rise|wipe|zoom|reveal|glitch|fade|stagger|focus","typeMotion":"one of words|fade|slide|scale|letters","transition":"one of crossfade|wipe|zoom|cut|circle|diagonal|blur|flip"}]}\nRules: produce exactly ${count} scenes, in the order of a coherent story. Write natural, speakable ${language}. Give concise headlines and meaningful narration. Match each visual direction to the narration and suggest varied motion choices. Do not invent statistics, quotations, scientific facts, market prices, or claims not present in the user's brief. If a factual detail is essential but absent, phrase it as a question for the creator to verify, or mark it [VERIFY] in the visual/narration. Do not claim that you researched or verified anything. Do not include markdown fences or commentary.`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 75_000);
  try {
    const apiResponse = await fetch('https://api.openai.com/v1/responses', {
      method:'POST', signal:controller.signal,
      headers:{ 'Authorization':`Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type':'application/json' },
      body:JSON.stringify({ model:OPENAI_MODEL, input:prompt, max_output_tokens:6500 })
    });
    const data = await apiResponse.json().catch(()=>({}));
    if (!apiResponse.ok) {
      const apiMessage = data?.error?.message || `OpenAI API returned HTTP ${apiResponse.status}.`;
      const status = apiResponse.status === 401 || apiResponse.status === 403 ? 502 : apiResponse.status === 429 ? 503 : 502;
      return send(res,status,{ error:'ai_provider_error',message:apiMessage.slice(0,500) },headers);
    }
    const text = outputText(data);
    if (!text) return send(res,502,{ error:'empty_ai_response',message:'The AI returned no text. Please try again.' },headers);
    const parsed = parseModelJson(text);
    if (!Array.isArray(parsed.scenes) || parsed.scenes.length !== count) return send(res,502,{ error:'invalid_storyboard',message:'AI did not return the requested number of scenes. Please generate again.' },headers);
    const scenes = parsed.scenes.map((scene,i)=>cleanScene(scene,i,durations[i]));
    return send(res,200,{ ok:true, provider:'OpenAI Responses API', model:OPENAI_MODEL, title:String(parsed.title||topic).slice(0,120), creativeDirection:String(parsed.creative_direction||'').slice(0,300), scenes },headers);
  } catch (err) {
    const message = err.name === 'AbortError' ? 'AI request timed out. Please try again.' : err.message || 'AI request failed.';
    return send(res,502,{ error:'ai_request_failed',message:message.slice(0,300) },headers);
  } finally { clearTimeout(timeout); }
}


async function generateImage(req,res,headers) {
  if (!process.env.OPENAI_API_KEY) return send(res,503,{error:'image_not_configured',message:'Backend is running, but OPENAI_API_KEY is not configured on the server.'},headers);
  const ip=req.socket.remoteAddress||'unknown';
  if(!allowedRate(ip)) return send(res,429,{error:'rate_limited',message:'Too many AI requests. Please wait one minute and try again.'},headers);
  let body;try{body=await readJson(req,res)}catch(err){return send(res,err.status||400,{error:'bad_request',message:err.message},headers)}
  const prompt=typeof body.prompt==='string'?body.prompt.trim():'';
  const style=typeof body.style==='string'?body.style.slice(0,120):'cinematic documentary photography';
  const title=typeof body.sceneTitle==='string'?body.sceneTitle.slice(0,120):'';
  const size=['1024x1536','1024x1024','1536x1024'].includes(body.size)?body.size:'1024x1536';
  const quality=['low','medium','high'].includes(body.quality)?body.quality:'medium';
  const model=['gpt-image-2.6-flare','gpt-image-2.6-sunburst'].includes(body.model)?body.model:OPENAI_IMAGE_MODEL;
  if(!prompt||prompt.length>5000)return send(res,400,{error:'invalid_prompt',message:'Enter an image prompt up to 5,000 characters.'},headers);
  const finalPrompt=`Scene: ${title}\nVisual style: ${style}\n${prompt}`;
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),180000);
  try{
    const apiResponse=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',signal:controller.signal,headers:{'Authorization':`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model,prompt:finalPrompt,size,quality,n:1,output_format:'jpeg',output_compression:88,safety_identifier:crypto.createHash('sha256').update(ip).digest('hex').slice(0,32)})});
    const data=await apiResponse.json().catch(()=>({}));
    if(!apiResponse.ok){const msg=data?.error?.message||`Image API returned HTTP ${apiResponse.status}.`;const status=apiResponse.status===401||apiResponse.status===403?502:apiResponse.status===429?503:502;return send(res,status,{error:'image_provider_error',message:msg.slice(0,500)},headers)}
    const b64=data?.data?.[0]?.b64_json;if(typeof b64!=='string'||!b64)return send(res,502,{error:'empty_image',message:'Image API returned no image data.'},headers);
    const bytes=Buffer.from(b64,'base64');if(bytes.length>20*1024*1024)return send(res,502,{error:'image_too_large',message:'Generated image exceeded the 20 MB storage limit.'},headers);
    const filename=`scene-${crypto.randomUUID()}.jpg`;await fs.promises.writeFile(path.join(GENERATED_DIR,filename),bytes,{flag:'wx'});
    return send(res,200,{ok:true,model,imageUrl:`/generated/${filename}`,size,quality,bytes:bytes.length},headers);
  }catch(err){const message=err.name==='AbortError'?'Image generation timed out. Please try again.':err.message||'Image generation failed.';return send(res,502,{error:'image_request_failed',message:message.slice(0,300)},headers)}finally{clearTimeout(timeout)}
}

const server = http.createServer(async (req,res) => {
  const url = new URL(req.url,`http://${req.headers.host || 'localhost'}`);
  const origin = req.headers.origin || '';
  const headers = corsHeaders(origin);
  if (origin && ALLOWED_ORIGIN && origin !== ALLOWED_ORIGIN) return send(res,403,{error:'origin_not_allowed',message:'This website origin is not allowed to use the AI backend.'});
  if (req.method === 'OPTIONS' && url.pathname.startsWith('/api/')) { res.writeHead(204,headers); return res.end(); }
  if (req.method === 'GET' && url.pathname === '/api/health') return send(res,200,{ app:'MOTION GRAPHICS STUDIO AI',build:'0.11',status:'ok',aiProviderConfigured:Boolean(process.env.OPENAI_API_KEY),aiGenerationEnabled:Boolean(process.env.OPENAI_API_KEY),imageGenerationEnabled:Boolean(process.env.OPENAI_API_KEY),imageModel:OPENAI_IMAGE_MODEL,model:OPENAI_MODEL },headers);
  if (req.method === 'POST' && url.pathname === '/api/storyboard') return generateStoryboard(req,res,headers);
  if (req.method === 'POST' && url.pathname === '/api/image') return generateImage(req,res,headers);
  if (url.pathname.startsWith('/api/')) return send(res,404,{error:'not_found',message:'API route not found.'},headers);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res,405,{error:'method_not_allowed'});
  let requested;
  try { requested = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname); } catch { return send(res,400,{error:'bad_path'}); }
  const filePath = path.resolve(ROOT,'.'+requested);
  if (!filePath.startsWith(ROOT + path.sep)) return send(res,403,{error:'forbidden'});
  fs.readFile(filePath,(err,data)=>{ if(err){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Not found');} res.writeHead(200,{'Content-Type':MIME[path.extname(filePath)]||'application/octet-stream','X-Content-Type-Options':'nosniff'}); if(req.method==='HEAD')return res.end();res.end(data); });
});
server.listen(PORT,HOST,()=>console.log(`Motion Graphics Studio AI Build 0.11 running on ${HOST}:${PORT}`));

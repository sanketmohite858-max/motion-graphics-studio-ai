// MOTION GRAPHICS STUDIO AI — Build 0.28
// Secure server-side OpenAI Responses API integration. API keys never reach the browser.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-6.2-astra';
const OPENAI_IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-flare';
const RUNWAY_API_BASE = 'https://api.dev.runwayml.com/v1';
const RUNWAY_VERSION = '2024-11-06';
const RUNWAY_MODEL = process.env.RUNWAY_VIDEO_MODEL || 'seedance2_5';
const videoTasks = new Map();
const GENERATED_DIR = path.join(ROOT, 'generated');
fs.mkdirSync(GENERATED_DIR, { recursive: true });
const VIDEO_DIR = path.join(GENERATED_DIR, 'videos');
fs.mkdirSync(VIDEO_DIR, { recursive: true });
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';
const MAX_BODY = 12000;
const MAX_AUDIO_UPLOAD = 26 * 1024 * 1024;
const AUDIO_DIR = path.join(GENERATED_DIR, 'audio');
fs.mkdirSync(AUDIO_DIR, { recursive: true });
const RENDER_ASSET_DIR = path.join(GENERATED_DIR, 'render-assets');
fs.mkdirSync(RENDER_ASSET_DIR, { recursive: true });
const MAX_RENDER_ASSET = 150 * 1024 * 1024;
const RENDER_EXTENSIONS = new Set(['.jpg','.jpeg','.png','.webp','.mp4','.mov','.webm','.mp3','.wav','.m4a','.ogg','.srt']);
const RENDER_MIME = {'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.mp4':'video/mp4','.mov':'video/quicktime','.webm':'video/webm','.mp3':'audio/mpeg','.wav':'audio/wav','.m4a':'audio/mp4','.ogg':'audio/ogg','.srt':'application/x-subrip'};
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;
const rateBuckets = new Map();
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.mp4':'video/mp4', '.mov':'video/quicktime', '.webm':'video/webm', '.mp3':'audio/mpeg', '.wav':'audio/wav', '.m4a':'audio/mp4', '.ogg':'audio/ogg', '.srt':'application/x-subrip; charset=utf-8' };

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
    imagePrompt: str(scene.imagePrompt,4000),
    videoPrompt: str(scene.videoPrompt,4000),
    camera: str(scene.camera,300),
    lighting: str(scene.lighting,300),
    soundDesign: str(scene.soundDesign,500),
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
  const prompt = `Create a production-ready ${language} documentary/reel storyboard for the following topic.\nTOPIC: ${topic}\nUSER BRIEF / SOURCE MATERIAL: ${brief || 'No additional source material supplied.'}\nTARGET: exactly ${count} scenes; total duration ${totalDuration} seconds.\n\nReturn ONLY valid JSON with this shape: {"title":"short project title","creative_direction":"one sentence","scenes":[{"title":"short visual headline","kicker":"short section label","subtitle":"short supporting line","voice":"spoken narration for this scene in ${language}","visual":"specific scene visual direction / shot plan","imagePrompt":"detailed standalone image-generation prompt, composition, subject, environment, lens, lighting, realism; no text/logos/watermarks","videoPrompt":"standalone image-to-video or text-to-video prompt describing visible subject action, environmental motion and camera movement","camera":"camera framing and movement","lighting":"lighting and colour treatment","soundDesign":"suggested ambience or sound effect, no factual claims","motion":"one of rise|wipe|zoom|reveal|glitch|fade|stagger|focus","typeMotion":"one of words|fade|slide|scale|letters","transition":"one of crossfade|wipe|zoom|cut|circle|diagonal|blur|flip"}]}\nRules: produce exactly ${count} scenes, in the order of a coherent story. Write natural, speakable ${language}. Give concise headlines and meaningful narration. Match each visual direction to the narration and suggest varied motion choices. Each imagePrompt and videoPrompt must be independently usable and specific to that scene; vary shots and avoid repeating the same composition. Keep all prompts consistent with the same documentary visual identity. Do not put written words, captions, logos or watermarks inside generated visuals. Do not invent statistics, quotations, scientific facts, market prices, or claims not present in the user's brief. If a factual detail is essential but absent, phrase it as a question for the creator to verify, or mark it [VERIFY] in the visual/narration. Do not claim that you researched or verified anything. Do not include markdown fences or commentary.`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 75_000);
  try {
    const apiResponse = await fetch('https://api.openai.com/v1/responses', {
      method:'POST', signal:controller.signal,
      headers:{ 'Authorization':`Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type':'application/json' },
      body:JSON.stringify({ model:OPENAI_MODEL, input:prompt, max_output_tokens:9000 })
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



function readRaw(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks=[]; let size=0;
    req.on('data', chunk => { size += chunk.length; if(size>limit){ reject(Object.assign(new Error('Audio upload exceeds the 25 MB limit.'),{status:413})); req.destroy(); return; } chunks.push(chunk); });
    req.on('end',()=>resolve(Buffer.concat(chunks)));
    req.on('error',reject);
  });
}
function multipartFile(buffer, contentType) {
  const boundaryMatch=/boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType||'');
  if(!boundaryMatch) throw Object.assign(new Error('Expected multipart/form-data audio upload.'),{status:400});
  const boundary=Buffer.from('--'+(boundaryMatch[1]||boundaryMatch[2]));
  let cursor=0;
  while((cursor=buffer.indexOf(boundary,cursor))!==-1){
    const headerStart=cursor+boundary.length+2;
    const headerEnd=buffer.indexOf(Buffer.from('\r\n\r\n'),headerStart);
    if(headerEnd<0)break;
    const headers=buffer.subarray(headerStart,headerEnd).toString('utf8');
    const next=buffer.indexOf(boundary,headerEnd+4);
    if(next<0)break;
    const disposition=/content-disposition:\s*form-data;[^\r\n]*name="([^"]+)"(?:;\s*filename="([^"]*)")?/i.exec(headers);
    if(disposition&&disposition[1]==='file'&&disposition[2]){
      const raw=buffer.subarray(headerEnd+4,next-2);
      const type=(/content-type:\s*([^\r\n]+)/i.exec(headers)||[])[1]||'application/octet-stream';
      return {name:path.basename(disposition[2]).slice(0,120),type:type.trim(),data:raw};
    }
    cursor=next;
  }
  throw Object.assign(new Error('No audio file was found in the upload.'),{status:400});
}
async function generateSpeech(req,res,headers){
  if(!process.env.ELEVENLABS_API_KEY)return send(res,503,{error:'tts_not_configured',message:'Set ELEVENLABS_API_KEY on the backend host.'},headers);
  const ip=req.socket.remoteAddress||'unknown';if(!allowedRate(ip))return send(res,429,{error:'rate_limited',message:'Too many audio requests. Wait one minute and try again.'},headers);
  let body;try{body=await readJson(req,res)}catch(err){return send(res,err.status||400,{error:'bad_request',message:err.message},headers)}
  const text=typeof body.text==='string'?body.text.trim():'';
  const voiceId=typeof body.voiceId==='string'?body.voiceId.trim():'';
  const modelId=['eleven_multilingual_v2','eleven_flash_v2_5','eleven_v4'].includes(body.modelId)?body.modelId:'eleven_multilingual_v2';
  if(!text||text.length>4500)return send(res,400,{error:'invalid_text',message:'Narration must contain 1–4,500 characters.'},headers);
  if(!/^[A-Za-z0-9_-]{10,80}$/.test(voiceId))return send(res,400,{error:'invalid_voice_id',message:'Enter a valid ElevenLabs Voice ID from your voice library.'},headers);
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000);
  try{
    const response=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,{method:'POST',signal:controller.signal,headers:{'xi-api-key':process.env.ELEVENLABS_API_KEY,'Content-Type':'application/json','Accept':'audio/mpeg'},body:JSON.stringify({text,model_id:modelId})});
    if(!response.ok){const detail=await response.text();return send(res,response.status===401||response.status===403?502:response.status===429?503:502,{error:'elevenlabs_error',message:(detail||`ElevenLabs returned HTTP ${response.status}.`).slice(0,400)},headers)}
    const bytes=Buffer.from(await response.arrayBuffer());if(!bytes.length||bytes.length>20*1024*1024)return send(res,502,{error:'invalid_audio',message:'Provider returned empty or oversized audio.'},headers);
    const filename=`voice-${Date.now()}-${crypto.randomBytes(5).toString('hex')}.mp3`;await fs.promises.writeFile(path.join(AUDIO_DIR,filename),bytes);
    return send(res,200,{ok:true,audioUrl:`/generated/audio/${filename}`,bytes:bytes.length,provider:'ElevenLabs',model:modelId},headers);
  }catch(err){return send(res,502,{error:'tts_failed',message:(err.name==='AbortError'?'Voice generation timed out.':err.message||'Voice generation failed.').slice(0,300)},headers)}finally{clearTimeout(timer)}
}
async function transcribeAudio(req,res,headers){
  if(!process.env.OPENAI_API_KEY)return send(res,503,{error:'transcription_not_configured',message:'Set OPENAI_API_KEY on the backend host.'},headers);
  const ip=req.socket.remoteAddress||'unknown';if(!allowedRate(ip))return send(res,429,{error:'rate_limited',message:'Too many audio requests. Wait one minute and try again.'},headers);
  let raw,file;try{raw=await readRaw(req,MAX_AUDIO_UPLOAD);file=multipartFile(raw,req.headers['content-type']);}catch(err){return send(res,err.status||400,{error:'bad_audio_upload',message:err.message},headers)}
  const allowed=/\.(mp3|mp4|mpeg|mpga|m4a|wav|webm|ogg|flac)$/i.test(file.name);
  if(!allowed)return send(res,400,{error:'unsupported_audio',message:'Use MP3, MP4, M4A, WAV, WEBM, OGG or FLAC.'},headers);
  if(file.data.length>25*1024*1024)return send(res,413,{error:'audio_too_large',message:'Audio file must be 25 MB or smaller.'},headers);
  const form=new FormData();form.append('file',new Blob([file.data],{type:file.type}),file.name);form.append('model','whisper-1');form.append('response_format','verbose_json');form.append('timestamp_granularities[]','segment');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),120000);
  try{
    const response=await fetch('https://api.openai.com/v1/audio/transcriptions',{method:'POST',signal:controller.signal,headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`},body:form});
    const data=await response.json().catch(()=>({}));if(!response.ok)return send(res,response.status===429?503:502,{error:'transcription_provider_error',message:(data?.error?.message||`Transcription returned HTTP ${response.status}.`).slice(0,400)},headers);
    const segments=Array.isArray(data.segments)?data.segments.map(x=>({start:Number(x.start)||0,end:Number(x.end)||0,text:String(x.text||'').trim()})):[];
    return send(res,200,{ok:true,provider:'OpenAI Whisper',model:'whisper-1',text:String(data.text||''),language:data.language||null,duration:Number(data.duration)||null,segments},headers);
  }catch(err){return send(res,502,{error:'transcription_failed',message:(err.name==='AbortError'?'Transcription timed out.':err.message||'Transcription failed.').slice(0,300)},headers)}finally{clearTimeout(timer)}
}

async function generateVideo(req,res,headers){
  if(!process.env.RUNWAYML_API_SECRET)return send(res,503,{error:'video_not_configured',message:'Backend is running, but RUNWAYML_API_SECRET is not configured.'},headers);
  const ip=req.socket.remoteAddress||'unknown';
  if(!allowedRate(ip))return send(res,429,{error:'rate_limited',message:'Too many AI requests. Please wait one minute and try again.'},headers);
  let body;try{body=await readJson(req,res)}catch(err){return send(res,err.status||400,{error:'bad_request',message:err.message},headers)}
  const prompt=typeof body.prompt==='string'?body.prompt.trim():'';
  const mode=body.mode==='image'?'image':'text';
  const duration=[5,10].includes(Number(body.duration))?Number(body.duration):5;
  const ratio=['720:1280','1280:720'].includes(body.ratio)?body.ratio:'720:1280';
  const model=typeof body.model==='string'&&body.model==='seedance2_5'?body.model:RUNWAY_MODEL;
  if(!prompt||prompt.length>5000)return send(res,400,{error:'invalid_prompt',message:'Enter a video prompt up to 5,000 characters.'},headers);
  const payload={model,promptText:prompt,ratio,duration};
  if(mode==='image'){
    const imageUrl=typeof body.imageUrl==='string'?body.imageUrl:'';
    let pathname='';try{pathname=new URL(imageUrl,'http://backend.local').pathname}catch{}
    if(!pathname.startsWith('/generated/'))return send(res,400,{error:'invalid_reference_image',message:'Image-to-video can use only an image generated and stored by this backend. Generate a scene image first.'},headers);
    const imagePath=path.resolve(ROOT,'.'+pathname);
    if(!imagePath.startsWith(GENERATED_DIR+path.sep))return send(res,403,{error:'forbidden_image',message:'Reference image path is not allowed.'},headers);
    try{const bytes=await fs.promises.readFile(imagePath);if(bytes.length>5*1024*1024)return send(res,413,{error:'reference_too_large',message:'Reference image must be 5 MB or smaller for this video provider.'},headers);const ext=path.extname(imagePath).toLowerCase();const mime=ext==='.png'?'image/png':ext==='.webp'?'image/webp':'image/jpeg';payload.promptImage=`data:${mime};base64,${bytes.toString('base64')}`;}catch(err){return send(res,404,{error:'reference_not_found',message:'The selected generated image could not be found on the backend. Generate it again.'},headers)}
  }
  const endpoint=mode==='image'?'/image_to_video':'/text_to_video';
  try{
    const apiResponse=await fetch(RUNWAY_API_BASE+endpoint,{method:'POST',headers:{Authorization:`Bearer ${process.env.RUNWAYML_API_SECRET}`,'Content-Type':'application/json','X-Runway-Version':RUNWAY_VERSION},body:JSON.stringify(payload)});
    const data=await apiResponse.json().catch(()=>({}));
    if(!apiResponse.ok){const msg=data?.error?.message||data?.message||`Runway API returned HTTP ${apiResponse.status}.`;return send(res,apiResponse.status===429?503:502,{error:'video_provider_error',message:String(msg).slice(0,500)},headers)}
    const taskId=data.id||data.taskId;if(!taskId)return send(res,502,{error:'empty_video_task',message:'Runway did not return a task ID.'},headers);
    videoTasks.set(taskId,{status:data.status||'PENDING',createdAt:Date.now(),videoUrl:null,message:null});
    return send(res,202,{ok:true,provider:'Runway Dev',model,taskId,status:data.status||'PENDING',estimatedCost:data.estimatedCost||null},headers);
  }catch(err){return send(res,502,{error:'video_request_failed',message:String(err.message||'Runway request failed.').slice(0,300)},headers)}
}
async function getVideoStatus(req,res,headers,taskId){
  if(!process.env.RUNWAYML_API_SECRET)return send(res,503,{error:'video_not_configured',message:'RUNWAYML_API_SECRET is not configured.'},headers);
  if(!/^[a-zA-Z0-9_-]{8,100}$/.test(taskId))return send(res,400,{error:'invalid_task_id',message:'Invalid video task ID.'},headers);
  const cached=videoTasks.get(taskId);if(cached?.status==='SUCCEEDED'&&cached.videoUrl)return send(res,200,{ok:true,status:'SUCCEEDED',videoUrl:cached.videoUrl},headers);
  try{
    const apiResponse=await fetch(`${RUNWAY_API_BASE}/tasks/${encodeURIComponent(taskId)}`,{headers:{Authorization:`Bearer ${process.env.RUNWAYML_API_SECRET}`,'X-Runway-Version':RUNWAY_VERSION}});
    const data=await apiResponse.json().catch(()=>({}));if(!apiResponse.ok)return send(res,apiResponse.status===429?503:502,{error:'video_status_error',message:String(data?.error?.message||data?.message||`Runway status returned HTTP ${apiResponse.status}.`).slice(0,400)},headers);
    const status=String(data.status||'PENDING').toUpperCase();
    if(status==='SUCCEEDED'){
      const output=Array.isArray(data.output)?data.output[0]:(data.output?.video||data.output?.url||data.output);
      if(typeof output!=='string'||!/^https:\/\//i.test(output))return send(res,502,{error:'video_output_missing',message:'Runway task succeeded but did not return a downloadable MP4 URL.'},headers);
      const fileResponse=await fetch(output);if(!fileResponse.ok)return send(res,502,{error:'video_download_failed',message:`Could not download generated video (HTTP ${fileResponse.status}).`},headers);
      const bytes=Buffer.from(await fileResponse.arrayBuffer());if(bytes.length>150*1024*1024)return send(res,502,{error:'video_too_large',message:'Generated video exceeded the 150 MB storage limit.'},headers);
      const filename=`scene-${crypto.randomUUID()}.mp4`;await fs.promises.writeFile(path.join(VIDEO_DIR,filename),bytes,{flag:'wx'});
      const videoUrl=`/generated/videos/${filename}`;videoTasks.set(taskId,{status,videoUrl,createdAt:cached?.createdAt||Date.now(),message:null});return send(res,200,{ok:true,status,videoUrl,bytes:bytes.length},headers);
    }
    if(status==='FAILED'||status==='CANCELED'){const message=data.failure||data.error?.message||`Video task ${status.toLowerCase()}.`;videoTasks.set(taskId,{status,message,createdAt:cached?.createdAt||Date.now()});return send(res,200,{ok:true,status,message:String(message).slice(0,400)},headers)}
    videoTasks.set(taskId,{status,createdAt:cached?.createdAt||Date.now()});return send(res,200,{ok:true,status},headers);
  }catch(err){return send(res,502,{error:'video_status_failed',message:String(err.message||'Could not check video status.').slice(0,300)},headers)}
}


async function ffmpegStatus() {
  try {
    const { stdout } = await execFileAsync('ffmpeg', ['-version'], { timeout: 5000, maxBuffer: 1024 * 1024 });
    const version = String(stdout).split('\n')[0].slice(0,180);
    return { available:true, version, message:'FFmpeg is available on this backend.' };
  } catch (err) {
    return { available:false, version:null, message:'FFmpeg executable was not found. Install FFmpeg on the backend host before rendering.', detail:err.code || err.message || 'not_available' };
  }
}

// Build 0.28 — production preflight: verify source media, audio assets and render prerequisites before final export.
async function productionPreflight(req,res,headers){
  let body; try{body=await readJson(req,res);}catch(err){return send(res,err.status||400,{error:'bad_request',message:err.message},headers)}
  const checks=[]; const add=(name,ok,detail)=>checks.push({name,ok:Boolean(ok),detail});
  const ffmpeg=await ffmpegStatus(); add('FFmpeg installed',ffmpeg.available,ffmpeg.message);
  const assets=Array.isArray(body.assets)?body.assets:[];
  add('Sequence clips',assets.length>=1&&assets.length<=8,`${assets.length} clips selected; limit is 1–8.`);
  const durations=assets.map(a=>Math.max(1,Math.min(30,Number(a?.duration)||5)));
  const sourceDuration=durations.reduce((a,b)=>a+b,0);
  add('Source duration',sourceDuration<=120,`${sourceDuration.toFixed(1)} seconds total source duration; limit is 120 seconds.`);
  let validAssets=0;
  for(let i=0;i<assets.length;i++){
    const filename=String(assets[i]?.filename||'');
    if(!/^[0-9a-f-]{36}\.(jpg|jpeg|png|webp|mp4|mov|webm)$/i.test(filename)){checks.push({name:`Clip ${i+1}`,ok:false,detail:'Invalid filename or unsupported media type.'});continue;}
    try{const st=await fs.promises.stat(path.join(RENDER_ASSET_DIR,filename));if(!st.isFile()||st.size>MAX_RENDER_ASSET)throw new Error();validAssets++;checks.push({name:`Clip ${i+1}`,ok:true,detail:`Uploaded and available (${(st.size/1024/1024).toFixed(1)} MB).`});}
    catch{checks.push({name:`Clip ${i+1}`,ok:false,detail:'File is missing from backend render storage. Upload it again.'});}
  }
  add('All clips available',assets.length>0&&validAssets===assets.length,`${validAssets}/${assets.length} source files found on backend.`);
  const tracks=body.tracks&&typeof body.tracks==='object'?body.tracks:{};
  const voiceRows=Array.isArray(body.sceneVoiceTracks)?body.sceneVoiceTracks:[];
  let audioFound=0;
  for(const key of ['voice','bgm','sfx']){const t=tracks[key];if(!t?.filename)continue;const filename=String(t.filename);if(!/^[0-9a-f-]{36}\.(mp3|wav|m4a|ogg)$/i.test(filename)){checks.push({name:`${key.toUpperCase()} audio`,ok:false,detail:'Invalid audio filename.'});continue;}try{const st=await fs.promises.stat(path.join(RENDER_ASSET_DIR,filename));if(!st.isFile()||st.size>MAX_RENDER_ASSET)throw new Error();audioFound++;checks.push({name:`${key.toUpperCase()} audio`,ok:true,detail:'Uploaded audio file found.'});}catch{checks.push({name:`${key.toUpperCase()} audio`,ok:false,detail:'Audio file not found on backend. Upload it again.'});}}
  for(let i=0;i<Math.min(voiceRows.length,assets.length);i++){const filename=String(voiceRows[i]?.filename||'').trim();if(!filename)continue;if(!/^[0-9a-f-]{36}\.(mp3|wav|m4a|ogg)$/i.test(filename)){checks.push({name:`Scene ${i+1} voice`,ok:false,detail:'Invalid audio filename.'});continue;}try{const st=await fs.promises.stat(path.join(RENDER_ASSET_DIR,filename));if(!st.isFile()||st.size>MAX_RENDER_ASSET)throw new Error();audioFound++;checks.push({name:`Scene ${i+1} voice`,ok:true,detail:'Scene voice file found.'});}catch{checks.push({name:`Scene ${i+1} voice`,ok:false,detail:'Scene voice file not found on backend.'});}}
  add('At least one audio track',audioFound>0,'Add a global Voice/BGM/SFX track or one per-scene voice file.');
  if(body.subtitles?.filename){const filename=String(body.subtitles.filename);let ok=false;try{if(!/^[0-9a-f-]{36}\.srt$/i.test(filename))throw new Error();const file=path.join(RENDER_ASSET_DIR,filename),st=await fs.promises.stat(file),txt=await fs.promises.readFile(file,'utf8');ok=st.isFile()&&st.size<=2*1024*1024&&/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}/.test(txt);}catch{}add('SRT subtitles',ok,ok?'Subtitle file found and timestamp format detected.':'Subtitle file missing or invalid.');}
  const failed=checks.filter(c=>!c.ok);const warnings=[];
  if(body.titleOverlay?.lines?.length)warnings.push('Marathi title burn-in requires libass and a Devanagari font on the backend.');
  if(body.subtitles?.filename)warnings.push('Subtitle burn-in requires FFmpeg built with libass/subtitles support.');
  if(!body.subtitles?.filename)warnings.push('No subtitle file selected; video will render without burned-in captions.');
  return send(res,200,{ok:failed.length===0,build:'0.28',ready:failed.length===0,checks,failedCount:failed.length,warningCount:warnings.length,warnings,sourceDurationSeconds:Number(sourceDuration.toFixed(2)),estimatedOutputSeconds:Number((sourceDuration-Math.max(0.2,Math.min(1.5,Number(body.transitionDuration)||0.6))*Math.max(0,assets.length-1)).toFixed(2)),message:failed.length===0?'Preflight passed. Required media and render prerequisites are available.':'Preflight found issues. Fix failed checks before rendering.'},headers);
}

async function uploadRenderAsset(req,res,headers,url) {
  const ip=req.socket.remoteAddress || 'unknown';
  if (!allowedRate(ip)) return send(res,429,{error:'rate_limited',message:'Upload rate limit reached. Wait one minute before uploading again.'},headers);
  const rawName = url.searchParams.get('name') || 'upload.bin';
  const ext = path.extname(rawName).toLowerCase();
  if (!RENDER_EXTENSIONS.has(ext)) return send(res,415,{error:'unsupported_media_type',message:'Allowed files: JPG, PNG, WebP, MP4, MOV, WebM, MP3, WAV, M4A, OGG and SRT subtitles.'},headers);
  const contentType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (contentType && contentType !== 'application/octet-stream' && contentType !== RENDER_MIME[ext]) return send(res,415,{error:'content_type_mismatch',message:'The file extension and content type do not match.'},headers);
  const chunks=[]; let size=0;
  try {
    for await (const chunk of req) { size += chunk.length; if (size > MAX_RENDER_ASSET) { send(res,413,{error:'file_too_large',message:'Maximum upload size is 150 MB per file.'},headers); req.destroy(); return; } chunks.push(chunk); }
  } catch { return; }
  if (!size) return send(res,400,{error:'empty_file',message:'The uploaded file is empty.'},headers);
  if (ext === '.srt') {
    if (size > 2 * 1024 * 1024) return send(res,413,{error:'subtitle_too_large',message:'SRT subtitle files must be 2 MB or smaller.'},headers);
    const srtText=Buffer.concat(chunks).toString('utf8').replace(/^\uFEFF/,'');
    if (!/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}/.test(srtText)) return send(res,400,{error:'invalid_srt',message:'This does not look like a valid SRT file with subtitle timestamps.'},headers);
  }
  const id=crypto.randomUUID(), filename=id+ext, destination=path.join(RENDER_ASSET_DIR,filename);
  try {
    await fs.promises.writeFile(destination,Buffer.concat(chunks),{flag:'wx'});
    return send(res,201,{ok:true,id,filename,originalName:path.basename(rawName).slice(0,120),size,contentType:RENDER_MIME[ext],assetUrl:'/generated/render-assets/'+filename,stored:true},headers);
  } catch (err) { return send(res,500,{error:'asset_store_failed',message:'Could not save the uploaded media on the backend.'},headers); }
}

async function renderBasicStill(req,res,headers) {
  const ffmpeg=await ffmpegStatus();
  if(!ffmpeg.available) return send(res,503,{error:'ffmpeg_unavailable',message:'FFmpeg is not installed on this backend host.'},headers);
  let body; try { body=await readJson(req,res); } catch(err) { return send(res,err.status||400,{error:'bad_request',message:err.message},headers); }
  const items=Array.isArray(body.assets)?body.assets:[];
  if(items.length<1||items.length>8) return send(res,400,{error:'invalid_assets',message:'Choose between 1 and 8 uploaded still images.'},headers);
  const inputs=[]; let totalDuration=0;
  for(const item of items){
    const filename=String(item.filename||'');
    if(!/^[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/i.test(filename)) return send(res,400,{error:'invalid_asset_name',message:'Only uploaded JPG, PNG or WebP assets are accepted.'},headers);
    const duration=Math.max(1,Math.min(30,Number(item.duration)||5)); totalDuration+=duration;
    const file=path.join(RENDER_ASSET_DIR,filename);
    try { const st=await fs.promises.stat(file); if(!st.isFile()||st.size>MAX_RENDER_ASSET) throw new Error(); }
    catch { return send(res,404,{error:'asset_not_found',message:`Uploaded image ${filename} was not found on the backend.`},headers); }
    inputs.push({file,duration});
  }
  if(totalDuration>120) return send(res,400,{error:'duration_limit',message:'Total basic render duration must be 120 seconds or less.'},headers);
  const id=crypto.randomUUID(), outputName=`basic-render-${id}.mp4`, outputPath=path.join(VIDEO_DIR,outputName);
  const args=[]; inputs.forEach(x=>args.push('-loop','1','-t',String(x.duration),'-i',x.file));
  const filters=inputs.map((x,i)=>`[${i}:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p[v${i}]`).join(';');
  const concat=inputs.map((x,i)=>`[v${i}]`).join('')+`concat=n=${inputs.length}:v=1:a=0[outv]`;
  args.push('-filter_complex',filters+';'+concat,'-map','[outv]','-an','-c:v','libx264','-preset','veryfast','-crf','23','-movflags','+faststart','-t',String(totalDuration),'-y',outputPath);
  try {
    await execFileAsync('ffmpeg',args,{timeout:180000,maxBuffer:4*1024*1024});
    const st=await fs.promises.stat(outputPath);
    return send(res,201,{ok:true,build:'0.28',filename:outputName,url:'/generated/videos/'+outputName,size:st.size,duration:totalDuration,width:1080,height:1920,fps:30,videoCodec:'H.264',audioIncluded:false,message:'Basic still-image MP4 rendered successfully. Audio, transitions and animated overlays are not included in this build.'},headers);
  } catch(err) {
    await fs.promises.rm(outputPath,{force:true}).catch(()=>{});
    return send(res,500,{error:'render_failed',message:String(err.stderr||err.message||'FFmpeg render failed.').slice(-1200)},headers);
  }
}


async function renderMixedSequence(req,res,headers) {
  const ffmpeg=await ffmpegStatus();
  if(!ffmpeg.available) return send(res,503,{error:'ffmpeg_unavailable',message:'FFmpeg is not installed on this backend host.'},headers);
  let body; try { body=await readJson(req,res); } catch(err) { return send(res,err.status||400,{error:'bad_request',message:err.message},headers); }
  const items=Array.isArray(body.assets)?body.assets:[];
  if(items.length<1||items.length>8) return send(res,400,{error:'invalid_assets',message:'Choose between 1 and 8 uploaded images or video clips.'},headers);
  const inputs=[]; let totalDuration=0;
  for(const item of items){
    const filename=String(item.filename||'');
    if(!/^[0-9a-f-]{36}\.(jpg|jpeg|png|webp|mp4|mov|webm)$/i.test(filename)) return send(res,400,{error:'invalid_asset_name',message:'Only uploaded JPG, PNG, WebP, MP4, MOV or WebM assets are accepted.'},headers);
    const ext=path.extname(filename).toLowerCase();
    const duration=Math.max(1,Math.min(30,Number(item.duration)||5)); totalDuration+=duration;
    const file=path.join(RENDER_ASSET_DIR,filename);
    try { const st=await fs.promises.stat(file); if(!st.isFile()||st.size>MAX_RENDER_ASSET) throw new Error(); }
    catch { return send(res,404,{error:'asset_not_found',message:`Uploaded media ${filename} was not found on the backend.`},headers); }
    inputs.push({file,duration,kind:['.jpg','.jpeg','.png','.webp'].includes(ext)?'image':'video'});
  }
  const fade=0.5, outputDuration=totalDuration-fade*(inputs.length-1);
  if(totalDuration>120) return send(res,400,{error:'duration_limit',message:'Total source duration must be 120 seconds or less.'},headers);
  const id=crypto.randomUUID(), outputName=`sequence-render-${id}.mp4`, outputPath=path.join(VIDEO_DIR,outputName);
  const args=[];
  for(const x of inputs){ if(x.kind==='image') args.push('-loop','1','-t',String(x.duration),'-i',x.file); else args.push('-stream_loop','-1','-i',x.file); }
  const filters=inputs.map((x,i)=>`[${i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,trim=duration=${x.duration},setpts=PTS-STARTPTS,fps=30,format=yuv420p,settb=AVTB[v${i}]`).join(';');
  let chain='[v0]', elapsed=inputs[0].duration;
  for(let i=1;i<inputs.length;i++){
    const out=`xf${i}`, offset=Math.max(0,elapsed-fade);
    chain+=`[v${i}]xfade=transition=fade:duration=${fade}:offset=${offset}[${out}]`;
    if(i<inputs.length-1) chain+=';';
    chain=`[${out}]`;
    elapsed+=inputs[i].duration-fade;
  }
  const finalLabel=`xf${inputs.length-1}`;
  args.push('-filter_complex',filters+';'+inputs.slice(1).reduce((acc,x,i)=>acc, '')+inputs.slice(1).map((x,i)=>{const n=i+1;const offset=inputs.slice(0,n).reduce((a,b)=>a+b.duration,0)-fade*n;return n===1?`[v0][v1]xfade=transition=fade:duration=${fade}:offset=${offset}[xf1]`:`[xf${n-1}][v${n}]xfade=transition=fade:duration=${fade}:offset=${offset}[xf${n}]`;}).join(';'),'-map',`[${finalLabel}]`,'-an','-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart','-t',String(outputDuration),'-y',outputPath);
  try {
    await execFileAsync('ffmpeg',args,{timeout:240000,maxBuffer:5*1024*1024});
    const st=await fs.promises.stat(outputPath);
    return send(res,201,{ok:true,build:'0.28',filename:outputName,url:'/generated/videos/'+outputName,size:st.size,duration:outputDuration,width:1080,height:1920,fps:30,videoCodec:'H.264',audioIncluded:false,transition:'0.5s fade between clips',clipCount:inputs.length,message:'Mixed image/video sequence rendered. Source clip audio is not included.'},headers);
  } catch(err) {
    await fs.promises.rm(outputPath,{force:true}).catch(()=>{});
    return send(res,500,{error:'sequence_render_failed',message:String(err.stderr||err.message||'FFmpeg sequence render failed.').slice(-1500)},headers);
  }
}


// Build 0.22 — final MP4 render with audio, captions, titles, vector overlays and infographic charts.
async function renderFinalMix(req,res,headers) {
  const ffmpeg=await ffmpegStatus();
  if(!ffmpeg.available) return send(res,503,{error:'ffmpeg_unavailable',message:'FFmpeg is not installed on this backend host.'},headers);
  let body; try { body=await readJson(req,res); } catch(err) { return send(res,err.status||400,{error:'bad_request',message:err.message},headers); }
  const items=Array.isArray(body.assets)?body.assets:[];
  if(items.length<1||items.length>8) return send(res,400,{error:'invalid_assets',message:'Choose between 1 and 8 uploaded image/video clips.'},headers);
  const inputs=[]; let totalDuration=0;
  for(const item of items){
    const filename=String(item.filename||'');
    if(!/^[0-9a-f-]{36}\.(jpg|jpeg|png|webp|mp4|mov|webm)$/i.test(filename)) return send(res,400,{error:'invalid_asset_name',message:'Invalid image/video asset filename.'},headers);
    const ext=path.extname(filename).toLowerCase(), duration=Math.max(1,Math.min(30,Number(item.duration)||5)); totalDuration+=duration;
    const file=path.join(RENDER_ASSET_DIR,filename);
    try { const st=await fs.promises.stat(file); if(!st.isFile()||st.size>MAX_RENDER_ASSET) throw new Error(); } catch { return send(res,404,{error:'asset_not_found',message:`Media ${filename} was not found.`},headers); }
    inputs.push({file,duration,kind:['.jpg','.jpeg','.png','.webp'].includes(ext)?'image':'video'});
  }
  if(totalDuration>120) return send(res,400,{error:'duration_limit',message:'Total source duration must be 120 seconds or less.'},headers);
  const sceneTransition=['fade','wipeleft','wiperight','slideleft','slideright','circleopen','diagtl','smoothleft','pixelize','radial'].includes(body.sceneTransition)?body.sceneTransition:'fade';
  const transitionDuration=Math.max(0.2,Math.min(1.5,Number(body.transitionDuration)||0.6));
  const cameraMotion=['none','slow-zoom-in','slow-zoom-out','pan-left','pan-right'].includes(body.cameraMotion)?body.cameraMotion:'none';
  // Build 0.26 — per-scene camera keyframes. One entry per clip; missing entries use the global fallback.
  const allowedCameraMotions=['none','slow-zoom-in','slow-zoom-out','pan-left','pan-right'];
  const sceneMotions=Array.isArray(body.sceneMotions)?body.sceneMotions.slice(0,inputs.length).map(v=>allowedCameraMotions.includes(v)?v:cameraMotion):inputs.map(()=>cameraMotion);
  while(sceneMotions.length<inputs.length) sceneMotions.push(cameraMotion);
  const outputDuration=totalDuration-transitionDuration*(inputs.length-1);
  if(outputDuration<=0) return send(res,400,{error:'transition_duration_invalid',message:'Transition duration is too long for the selected clips.'},headers);
  const tracks=body.tracks&&typeof body.tracks==='object'?body.tracks:{};
  const trackSpecs=[];
  for(const key of ['voice','bgm','sfx']){
    const t=tracks[key]; if(!t||!t.filename) continue;
    const filename=String(t.filename), ext=path.extname(filename).toLowerCase();
    if(!/^[0-9a-f-]{36}\.(mp3|wav|m4a|ogg)$/i.test(filename)) return send(res,400,{error:'invalid_audio_name',message:`Invalid ${key} audio filename.`},headers);
    const file=path.join(RENDER_ASSET_DIR,filename);
    try { const st=await fs.promises.stat(file); if(!st.isFile()||st.size>MAX_RENDER_ASSET) throw new Error(); } catch { return send(res,404,{error:'audio_not_found',message:`${key} track ${filename} was not found.`},headers); }
    const offset=Math.max(0,Math.min(outputDuration,Number(t.offset)||0));
    const volume=Math.max(0,Math.min(2,Number(t.volume??(key==='bgm'?0.22:1))));
    const fadeIn=Math.max(0,Math.min(10,Number(t.fadeIn)||0));
    const fadeOut=Math.max(0,Math.min(10,Number(t.fadeOut)||0));
    trackSpecs.push({key,file,offset,volume,fadeIn,fadeOut,loop:key==='bgm'&&Boolean(t.loop)});
  }
  // Build 0.28 — scene-aligned voice clips. Their global start time is derived from the clip order and transition overlap.
  const sceneVoiceSpecs=[];
  if(Array.isArray(body.sceneVoiceTracks)){
    for(let i=0;i<Math.min(body.sceneVoiceTracks.length,inputs.length);i++){
      const t=body.sceneVoiceTracks[i]; if(!t||!t.filename) continue;
      const filename=String(t.filename), ext=path.extname(filename).toLowerCase();
      if(!/^[0-9a-f-]{36}\.(mp3|wav|m4a|ogg)$/i.test(filename)) return send(res,400,{error:'invalid_scene_voice_name',message:`Invalid voice filename for scene ${i+1}.`},headers);
      const file=path.join(RENDER_ASSET_DIR,filename);
      try { const st=await fs.promises.stat(file); if(!st.isFile()||st.size>MAX_RENDER_ASSET) throw new Error(); } catch { return send(res,404,{error:'scene_voice_not_found',message:`Voice audio for scene ${i+1} was not found.`},headers); }
      const localOffset=Math.max(0,Math.min(inputs[i].duration,Number(t.offset)||0));
      const volume=Math.max(0,Math.min(2,Number(t.volume??1)));
      const fadeIn=Math.max(0,Math.min(10,Number(t.fadeIn)||0));
      const sceneStart=inputs.slice(0,i).reduce((a,b)=>a+b.duration,0)-transitionDuration*i;
      sceneVoiceSpecs.push({key:`scene-${i+1}-voice`,file,offset:sceneStart+localOffset,volume,fadeIn,fadeOut:0,loop:false,sceneIndex:i,localOffset,clipDuration:inputs[i].duration});
    }
  }
  if(!trackSpecs.length&&!sceneVoiceSpecs.length) return send(res,400,{error:'audio_required',message:'Upload at least one audio track (voice-over, BGM, SFX or per-scene voice) and select its filename.'},headers);
  let subtitleFile=null, subtitleStyle='classic';
  const titleOverlay=body.titleOverlay&&typeof body.titleOverlay==='object'?body.titleOverlay:null;
  const titleLines=titleOverlay&&Array.isArray(titleOverlay.lines)?titleOverlay.lines.slice(0,8).map(v=>String(v||'').replace(/[\r\n]+/g,' ').trim().slice(0,90)):[];
  const titleAnimation=['fade','rise','zoom','word'].includes(titleOverlay?.animation)?titleOverlay.animation:'fade';
  const titlePosition=['top','center','bottom'].includes(titleOverlay?.position)?titleOverlay.position:'center';
  const activeTitles=titleLines.some(Boolean)?titleLines:null;
  const motionGraphics=['none','lower-third','frame','scanline','corners'].includes(body.motionGraphics)?body.motionGraphics:'none';
  const infographic=body.infographic&&typeof body.infographic==='object'?body.infographic:null;
  const infographicValues=infographic&&Array.isArray(infographic.values)?infographic.values.slice(0,4).map(v=>Math.max(0,Math.min(100,Number(v)||0))):[];
  const infographicTitle=infographic?String(infographic.title||'').replace(/[\r\n]+/g,' ').trim().slice(0,70):'';
  const activeInfographic=Boolean(infographicTitle&&infographicValues.length===4);
  // Build 0.23 — schematic location/route overlay. This is a labeled route graphic,
  // not an official district-boundary map.
  const mapOverlay=body.mapOverlay&&typeof body.mapOverlay==='object'?body.mapOverlay:null;
  const mapTitle=mapOverlay?String(mapOverlay.title||'').replace(/[\\r\\n]+/g,' ').trim().slice(0,70):'';
  const mapPoints=mapOverlay&&Array.isArray(mapOverlay.points)?mapOverlay.points.slice(0,4).map((p,i)=>({
    label:String(p?.label||'').replace(/[\\r\\n]+/g,' ').trim().slice(0,32),
    x:Math.max(0.08,Math.min(0.92,Number(p?.x)||[0.28,0.48,0.68,0.78][i])),
    y:Math.max(0.12,Math.min(0.88,Number(p?.y)||[0.38,0.52,0.66,0.76][i]))
  })).filter(p=>p.label):[];
  const activeMap=Boolean(mapTitle&&mapPoints.length>=2);

  if(body.subtitles && body.subtitles.filename) {
    const filename=String(body.subtitles.filename);
    if(!/^[0-9a-f-]{36}\.srt$/i.test(filename)) return send(res,400,{error:'invalid_subtitle_name',message:'Invalid SRT subtitle filename.'},headers);
    subtitleFile=path.join(RENDER_ASSET_DIR,filename);
    try { const st=await fs.promises.stat(subtitleFile); if(!st.isFile()||st.size>2*1024*1024) throw new Error(); const txt=await fs.promises.readFile(subtitleFile,'utf8'); if(!/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}/.test(txt)) throw new Error(); } catch { return send(res,404,{error:'subtitle_not_found',message:'SRT file was not found or is invalid.'},headers); }
    subtitleStyle=['classic','yellow','boxed'].includes(body.subtitles.style)?body.subtitles.style:'classic';
  }
  const id=crypto.randomUUID(), outputName=`final-render-${id}.mp4`, outputPath=path.join(VIDEO_DIR,outputName);
  let titleTempDir=null; const titleTextFiles=[];
  const args=[];
  for(const x of inputs){ if(x.kind==='image') args.push('-loop','1','-t',String(x.duration),'-i',x.file); else args.push('-stream_loop','-1','-i',x.file); }
  const videoFilters=inputs.map((x,i)=>{
    let motion='';
    const clipMotion=sceneMotions[i];
    if(clipMotion==='slow-zoom-in') motion=`zoompan=z='min(1+on/${(x.duration*30).toFixed(3)}*0.08,1.08)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30,`;
    else if(clipMotion==='slow-zoom-out') motion=`zoompan=z='max(1.08-on/${(x.duration*30).toFixed(3)}*0.08,1.0)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30,`;
    else if(clipMotion==='pan-left') motion=`zoompan=z='1.08':x='(iw-iw/zoom)*(1-on/${(x.duration*30).toFixed(3)})':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30,`;
    else if(clipMotion==='pan-right') motion=`zoompan=z='1.08':x='(iw-iw/zoom)*on/${(x.duration*30).toFixed(3)}':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30,`;
    return `[${i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,${motion}trim=duration=${x.duration},setpts=PTS-STARTPTS,fps=30,format=yuv420p,settb=AVTB[v${i}]`;
  }).join(';');
  const transitions=inputs.slice(1).map((x,i)=>{const n=i+1,offset=inputs.slice(0,n).reduce((a,b)=>a+b.duration,0)-transitionDuration*n;return n===1?`[v0][v1]xfade=transition=${sceneTransition}:duration=${transitionDuration}:offset=${offset}[xf1]`:`[xf${n-1}][v${n}]xfade=transition=${sceneTransition}:duration=${transitionDuration}:offset=${offset}[xf${n}]`;}).join(';');
  const finalVideo=inputs.length===1?'v0':`xf${inputs.length-1}`;
  const allAudioSpecs=[...trackSpecs,...sceneVoiceSpecs];
  for(const t of allAudioSpecs){ if(t.loop) args.push('-stream_loop','-1'); args.push('-i',t.file); }
  const audioFilters=allAudioSpecs.map((t,i)=>{const inputIndex=inputs.length+i,delay=Math.round(t.offset*1000);let f=`[${inputIndex}:a]aresample=44100`;if(t.sceneIndex!==undefined)f+=`,atrim=duration=${Math.max(0.1,t.clipDuration-t.localOffset)}`;f+=`,adelay=${delay}|${delay},volume=${t.volume}`;if(t.fadeIn>0)f+=`,afade=t=in:st=${t.offset}:d=${t.fadeIn}`;if(t.fadeOut>0)f+=`,afade=t=out:st=${Math.max(t.offset,outputDuration-t.fadeOut)}:d=${t.fadeOut}`;f+=`,apad=pad_dur=${outputDuration}`;return f+`[a${i}]`;}).join(';');
  const mix=allAudioSpecs.map((t,i)=>`[a${i}]`).join('')+`amix=inputs=${allAudioSpecs.length}:duration=longest:dropout_transition=2,alimiter=limit=0.95[aout]`;
  const subtitleStyles={classic:'FontName=Noto Sans Devanagari,FontSize=20,PrimaryColour=&H00FFFFFF,OutlineColour=&H80000000,BorderStyle=1,Outline=2,Shadow=1,Alignment=2,MarginV=90',yellow:'FontName=Noto Sans Devanagari,FontSize=21,PrimaryColour=&H0000D7FF,OutlineColour=&H80000000,BorderStyle=1,Outline=2,Shadow=1,Alignment=2,MarginV=90',boxed:'FontName=Noto Sans Devanagari,FontSize=20,PrimaryColour=&H00FFFFFF,OutlineColour=&H80000000,BorderStyle=3,BackColour=&H90000000,Outline=1,Shadow=0,Alignment=2,MarginV=90'};
  let filters=videoFilters+';'+transitions+(transitions?';':'')+audioFilters+';'+mix;
  let videoLabel=finalVideo;
  if(subtitleFile){
    const safeSubtitlePath=subtitleFile.replace(/\\/g,'\\\\').replace(/:/g,'\\:').replace(/'/g,"\\'");
    filters+=`;[${videoLabel}]subtitles=filename='${safeSubtitlePath}':force_style='${subtitleStyles[subtitleStyle]}'[vsub]`;
    videoLabel='vsub';
  }
  if(activeTitles){
    const candidates=[process.env.MGS_DEVANAGARI_FONT,'/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf','/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf','/usr/share/fonts/truetype/noto/NotoSansDevanagariUI-Regular.ttf'].filter(Boolean);
    let fontFile=null;
    for(const candidate of candidates){try{if((await fs.promises.stat(candidate)).isFile()){fontFile=candidate;break;}}catch{}}
    if(!fontFile) return send(res,503,{error:'devanagari_font_missing',message:'Marathi title rendering needs Noto Sans Devanagari. Install the font or set MGS_DEVANAGARI_FONT to its .ttf path.'},headers);
    titleTempDir=path.join(GENERATED_DIR,'tmp',`titles-${id}`);
    await fs.promises.mkdir(titleTempDir,{recursive:true});
    const ffPath=v=>v.replace(/\\/g,'\\\\').replace(/:/g,'\\:').replace(/'/g,"\\'").replace(/,/g,'\\,');
    const specs=[]; let cumulative=0, fileIndex=0;
    for(let i=0;i<inputs.length;i++){
      const title=activeTitles[i]||'';
      const clipStart=Math.max(0,cumulative-transitionDuration*i);
      const clipEnd=Math.min(outputDuration,clipStart+inputs[i].duration);
      if(title){
        const displayEnd=Math.min(clipEnd,clipStart+Math.max(1,Math.min(4,inputs[i].duration*0.8)));
        const safeTitle=title.replace(/[\\r\\n]+/g,' ').trim();
        const words=titleAnimation==='word'?safeTitle.split(/\s+/).filter(Boolean):[safeTitle];
        const step=titleAnimation==='word'?Math.min(0.42,Math.max(0.22,(displayEnd-clipStart)/Math.max(words.length,1))):0;
        for(let w=0;w<words.length;w++){
          const content=titleAnimation==='word'?words.slice(0,w+1).join(' '):safeTitle;
          const textFile=path.join(titleTempDir,`title-${fileIndex++}.txt`);
          await fs.promises.writeFile(textFile,content,'utf8');
          titleTextFiles.push(textFile);
          specs.push({textFile,from:clipStart+w*step,to:displayEnd,animation:titleAnimation==='word'?'fade':titleAnimation});
        }
      }
      cumulative+=inputs[i].duration;
    }
    for(let i=0;i<specs.length;i++){
      const spec=specs[i], outputLabel=`vtitle${i+1}`;
      const x='(w-text_w)/2';
      let y=titlePosition==='top'?'h*0.20-text_h/2':titlePosition==='bottom'?'h*0.78-text_h/2':'(h-text_h)/2';
      let alpha='1',size='58';
      if(spec.animation==='fade') alpha=`if(lt(t\\,${spec.from+0.35})\\,(t-${spec.from})/0.35\\,if(gt(t\\,${spec.to-0.3})\\,(${spec.to}-t)/0.3\\,1))`;
      if(spec.animation==='rise') y=`(${y})+100*(1-min(max((t-${spec.from})/0.45\\,0)\\,1))`;
      if(spec.animation==='zoom') size=`58*(0.68+0.32*min(max((t-${spec.from})/0.45\\,0)\\,1))`;
      const filter=`[${videoLabel}]drawtext=fontfile='${ffPath(fontFile)}':textfile='${ffPath(spec.textFile)}':text_shaping=1:fontcolor=white:fontsize=${size}:borderw=3:bordercolor=black@0.78:shadowcolor=black@0.5:shadowx=2:shadowy=3:x=${x}:y=${y}:alpha='${alpha}':enable='between(t\\,${spec.from}\\,${spec.to})'[${outputLabel}]`;
      filters+=`;${filter}`;
      videoLabel=outputLabel;
    }
  }
  // Build 0.21 — per-scene compositing overlays, rendered by FFmpeg drawbox.
  // Presets are intentionally vector primitives so no external SVG/font asset is required.
  if(motionGraphics!=='none'){
    let cumulativeOverlay=0;
    for(let i=0;i<inputs.length;i++){
      const from=Math.max(0,cumulativeOverlay-transitionDuration*i);
      const to=Math.min(outputDuration,from+inputs[i].duration);
      const enable=`between(t\\,${from.toFixed(3)}\\,${to.toFixed(3)})`;
      const addBox=(expr)=>{const label=`vmg${++motionGraphicsIndex}`;filters+=`;[${videoLabel}]${expr}:enable='${enable}'[${label}]`;videoLabel=label;};
      if(i===0) var motionGraphicsIndex=0;
      if(motionGraphics==='lower-third'){
        addBox("drawbox=x=54:y=ih-360:w=972:h=220:color=black@0.48:t=fill");
        addBox("drawbox=x=54:y=ih-360:w=10:h=220:color=0xD7B56D@0.98:t=fill");
        addBox("drawbox=x=90:y=ih-158:w=650:h=3:color=white@0.72:t=fill");
      } else if(motionGraphics==='frame'){
        addBox("drawbox=x=34:y=34:w=iw-68:h=ih-68:color=0xD7B56D@0.92:t=5");
        addBox("drawbox=x=52:y=52:w=iw-104:h=ih-104:color=white@0.38:t=2");
      } else if(motionGraphics==='scanline'){
        const label=`vmg${++motionGraphicsIndex}`;
        filters+=`;[${videoLabel}]drawbox=x=0:y='mod(t*420\\,ih)':w=iw:h=5:color=0x55DDF2@0.62:t=fill:enable='${enable}'[${label}]`;
        videoLabel=label;
      } else if(motionGraphics==='corners'){
        addBox("drawbox=x=52:y=52:w=150:h=5:color=0xD7B56D@0.95:t=fill");
        addBox("drawbox=x=52:y=52:w=5:h=150:color=0xD7B56D@0.95:t=fill");
        addBox("drawbox=x=iw-202:y=52:w=150:h=5:color=0xD7B56D@0.95:t=fill");
        addBox("drawbox=x=iw-57:y=52:w=5:h=150:color=0xD7B56D@0.95:t=fill");
        addBox("drawbox=x=52:y=ih-57:w=150:h=5:color=0xD7B56D@0.95:t=fill");
        addBox("drawbox=x=52:y=ih-202:w=5:h=150:color=0xD7B56D@0.95:t=fill");
        addBox("drawbox=x=iw-202:y=ih-57:w=150:h=5:color=0xD7B56D@0.95:t=fill");
        addBox("drawbox=x=iw-57:y=ih-202:w=5:h=150:color=0xD7B56D@0.95:t=fill");
      }
      cumulativeOverlay+=inputs[i].duration;
    }
  }
  // Build 0.22 — animated four-bar agricultural infographic panel.
  if(activeInfographic){
    const candidates=[process.env.MGS_DEVANAGARI_FONT,'/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf','/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf','/usr/share/fonts/truetype/noto/NotoSansDevanagariUI-Regular.ttf'].filter(Boolean);
    let fontFile=null;
    for(const candidate of candidates){try{if((await fs.promises.stat(candidate)).isFile()){fontFile=candidate;break;}}catch{}}
    if(!fontFile) return send(res,503,{error:'devanagari_font_missing',message:'Infographic title rendering needs Noto Sans Devanagari. Install the font or set MGS_DEVANAGARI_FONT to its .ttf path.'},headers);
    if(!titleTempDir){titleTempDir=path.join(GENERATED_DIR,'tmp',`titles-${id}`);await fs.promises.mkdir(titleTempDir,{recursive:true});}
    const chartTitleFile=path.join(titleTempDir,'infographic-title.txt');
    await fs.promises.writeFile(chartTitleFile,infographicTitle,'utf8');titleTextFiles.push(chartTitleFile);
    const esc=v=>v.replace(/\\/g,'\\\\').replace(/:/g,'\\:').replace(/'/g,"\\'").replace(/,/g,'\\,');
    const chartStart=0.15;
    const addChart=(expr)=>{const label=`vchart${++chartIndex}`;filters+=`;[${videoLabel}]${expr}[${label}]`;videoLabel=label;};
    let chartIndex=0;
    addChart("drawbox=x=72:y=190:w=936:h=660:color=0x101820@0.84:t=fill");
    addChart("drawbox=x=72:y=190:w=936:h=5:color=0xD7B56D@0.98:t=fill");
    const titleLabel=`vchart${++chartIndex}`;
    filters+=`;[${videoLabel}]drawtext=fontfile='${esc(fontFile)}':textfile='${esc(chartTitleFile)}':text_shaping=1:fontcolor=white:fontsize=44:borderw=1:bordercolor=black@0.5:x=112:y=235:enable='gte(t\\,${chartStart})'[${titleLabel}]`;
    videoLabel=titleLabel;
    const barYs=[360,475,590,705];
    for(let i=0;i<4;i++){
      const value=infographicValues[i];
      addChart(`drawbox=x=170:y=${barYs[i]}:w=720:h=48:color=white@0.14:t=fill`);
      const label=`vchart${++chartIndex}`;
      const widthExpr=`max(2\\,${(value*7.2).toFixed(1)}*min(max((t-${chartStart})/0.9\\,0)\\,1))`;
      filters+=`;[${videoLabel}]drawbox=x=170:y=${barYs[i]}:w='${widthExpr}':h=48:color=0xD7B56D@0.96:t=fill:enable='gte(t\\,${chartStart})'[${label}]`;
      videoLabel=label;
      const valueLabel=`vchart${++chartIndex}`;
      filters+=`;[${videoLabel}]drawtext=fontfile='${esc(fontFile)}':text='${value.toFixed(0)}':fontcolor=white:fontsize=30:x=915:y=${barYs[i]+7}:enable='gte(t\\,${chartStart})'[${valueLabel}]`;
      videoLabel=valueLabel;
    }
  }

  // Animated route card: points and connecting route are schematic, not surveyed geography.
  if(activeMap){
    const candidates=[process.env.MGS_DEVANAGARI_FONT,'/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf','/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf'].filter(Boolean);
    let fontFile=null;
    for(const candidate of candidates){try{if((await fs.promises.stat(candidate)).isFile()){fontFile=candidate;break;}}catch{}}
    if(!fontFile) return send(res,503,{error:'devanagari_font_missing',message:'Map labels need Noto Sans Devanagari. Install it or set MGS_DEVANAGARI_FONT.'},headers);
    if(!titleTempDir){titleTempDir=path.join(GENERATED_DIR,'tmp',`titles-${id}`);await fs.promises.mkdir(titleTempDir,{recursive:true});}
    const esc=v=>v.replace(/\\/g,'\\\\').replace(/:/g,'\\:').replace(/'/g,"\\'").replace(/,/g,'\\,');
    const titleFile=path.join(titleTempDir,'map-title.txt');
    await fs.promises.writeFile(titleFile,mapTitle,'utf8');titleTextFiles.push(titleFile);
    let mi=0;
    const addMap=(expr,when='gte(t\\,0.25)')=>{const label=`vmap${++mi}`;filters+=`;[${videoLabel}]${expr}:enable='${when}'[${label}]`;videoLabel=label;};
    addMap("drawbox=x=64:y=ih-650:w=952:h=570:color=0x101820@0.88:t=fill");
    addMap("drawbox=x=64:y=ih-650:w=952:h=5:color=0xD7B56D@0.98:t=fill");
    addMap(`drawtext=fontfile='${esc(fontFile)}':textfile='${esc(titleFile)}':text_shaping=1:fontcolor=white:fontsize=38:x=100:y=1310`);
    // Route connectors use thin horizontal/vertical segments between schematic points.
    for(let i=0;i<mapPoints.length-1;i++){
      const a=mapPoints[i],b=mapPoints[i+1];
      const panelY=1920-650;
      const py1=Math.round(panelY+90+a.y*390), py2=Math.round(panelY+90+b.y*390);
      const px1=Math.round(120+a.x*800), px2=Math.round(120+b.x*800);
      const left=Math.min(px1,px2), top=Math.min(py1,py2);
      addMap(`drawbox=x=${left}:y=${top}:w=${Math.max(4,Math.abs(px2-px1))}:h=${Math.max(4,Math.abs(py2-py1))}:color=0xD7B56D@0.72:t=3`, `gte(t\\,${(0.45+i*0.35).toFixed(2)})`);
    }
    for(let i=0;i<mapPoints.length;i++){
      const p=mapPoints[i],px=Math.round(120+p.x*800),py=Math.round(1920-650+90+p.y*390);
      const labelFile=path.join(titleTempDir,`map-point-${i}.txt`);
      await fs.promises.writeFile(labelFile,p.label,'utf8');titleTextFiles.push(labelFile);
      addMap(`drawbox=x=${px-12}:y=${py-12}:w=24:h=24:color=0xF0C66A@0.98:t=fill`, `gte(t\\,${(0.7+i*0.35).toFixed(2)})`);
      addMap(`drawtext=fontfile='${esc(fontFile)}':textfile='${esc(labelFile)}':text_shaping=1:fontcolor=white:fontsize=27:borderw=2:bordercolor=black:x=${Math.min(850,px+24)}:y=${py-18}`, `gte(t\\,${(0.8+i*0.35).toFixed(2)})`);
    }
  }
  args.push('-filter_complex',filters,'-map',`[${videoLabel}]`,'-map','[aout]' ,'-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','44100','-t',String(outputDuration),'-movflags','+faststart','-y',outputPath);
  try {
    await execFileAsync('ffmpeg',args,{timeout:300000,maxBuffer:6*1024*1024});
    const st=await fs.promises.stat(outputPath);
    if(titleTempDir) await fs.promises.rm(titleTempDir,{recursive:true,force:true}).catch(()=>{});
    return send(res,201,{ok:true,build:'0.28',filename:outputName,url:'/generated/videos/'+outputName,size:st.size,duration:outputDuration,width:1080,height:1920,fps:30,videoCodec:'H.264',audioCodec:'AAC',audioIncluded:true,tracks:allAudioSpecs.map(t=>t.key),sceneVoiceCount:sceneVoiceSpecs.length,clipCount:inputs.length,transition:`${transitionDuration}s ${sceneTransition}`,cameraMotion,sceneMotions,subtitlesBurned:Boolean(subtitleFile),subtitleStyle:subtitleFile?subtitleStyle:null,titleOverlays:Boolean(activeTitles),titleAnimation:activeTitles?titleAnimation:null,motionGraphics,infographicRendered:activeInfographic,mapOverlayRendered:activeMap,message:'Final MP4 rendered with global audio tracks and scene-aligned voice tracks, selectable cinematic transitions, camera motion, optional SRT subtitles, animated scene titles, vector overlays and infographic chart.'},headers);
  } catch(err) { await fs.promises.rm(outputPath,{force:true}).catch(()=>{}); if(titleTempDir) await fs.promises.rm(titleTempDir,{recursive:true,force:true}).catch(()=>{}); return send(res,500,{error:'final_render_failed',message:String(err.stderr||err.message||'FFmpeg final render failed.').slice(-1800)},headers); }
}

const server = http.createServer(async (req,res) => {
  const url = new URL(req.url,`http://${req.headers.host || 'localhost'}`);
  const origin = req.headers.origin || '';
  const headers = corsHeaders(origin);
  if (origin && ALLOWED_ORIGIN && origin !== ALLOWED_ORIGIN) return send(res,403,{error:'origin_not_allowed',message:'This website origin is not allowed to use the AI backend.'});
  if (req.method === 'OPTIONS' && url.pathname.startsWith('/api/')) { res.writeHead(204,headers); return res.end(); }
  if (req.method === 'GET' && url.pathname === '/api/health') { const ffmpeg=await ffmpegStatus(); return send(res,200,{ app:'MOTION GRAPHICS STUDIO AI',build:'0.28',status:'ok',ffmpegAvailable:ffmpeg.available,aiProviderConfigured:Boolean(process.env.OPENAI_API_KEY),aiGenerationEnabled:Boolean(process.env.OPENAI_API_KEY),imageGenerationEnabled:Boolean(process.env.OPENAI_API_KEY),videoGenerationEnabled:Boolean(process.env.RUNWAYML_API_SECRET),videoProvider:'Runway Dev',videoModel:RUNWAY_MODEL,imageModel:OPENAI_IMAGE_MODEL,model:OPENAI_MODEL,elevenLabsConfigured:Boolean(process.env.ELEVENLABS_API_KEY),transcriptionConfigured:Boolean(process.env.OPENAI_API_KEY),audioStudioEnabled:Boolean(process.env.ELEVENLABS_API_KEY&&process.env.OPENAI_API_KEY),renderInfrastructure:true },headers); }
  if (req.method === 'GET' && url.pathname === '/api/render/capabilities') { const ffmpeg=await ffmpegStatus(); return send(res,200,{ok:true,build:'0.28',ffmpeg,assetUpload:{enabled:true,maxBytes:MAX_RENDER_ASSET,allowedExtensions:[...RENDER_EXTENSIONS]},rendering:{enabled:ffmpeg.available,basicStillImages:true,mixedImageVideoSequence:true,finalAudioVideoMix:true,perSceneVoiceSynchronization:true,productionPreflight:true,burnedInSrtSubtitles:true,animatedSceneTitleOverlays:true,vectorMotionGraphics:true,animatedInfographicBars:true,schematicMapRouteOverlay:true,cameraMotions:['none','slow-zoom-in','slow-zoom-out','pan-left','pan-right'],perSceneCameraKeyframes:true,sceneTransitions:['fade','wipeleft','wiperight','slideleft','slideright','circleopen','diagtl','smoothleft','pixelize','radial'],motionGraphicsPresets:['none','lower-third','frame','scanline','corners'],titleAnimations:['fade','rise','zoom','word'],maxClips:8,maxDurationSeconds:120,output:'1080x1920 H.264 30fps + AAC audio',audio:true}},headers); }
  if (req.method === 'POST' && url.pathname === '/api/production/preflight') return productionPreflight(req,res,headers);
  if (req.method === 'POST' && url.pathname === '/api/render/assets') return uploadRenderAsset(req,res,headers,url);
  if (req.method === 'POST' && url.pathname === '/api/render/basic') return renderBasicStill(req,res,headers);
  if (req.method === 'POST' && url.pathname === '/api/render/sequence') return renderMixedSequence(req,res,headers);
  if (req.method === 'POST' && url.pathname === '/api/render/final') return renderFinalMix(req,res,headers);
  if (req.method === 'POST' && url.pathname === '/api/video') return generateVideo(req,res,headers);
  if (req.method === 'POST' && url.pathname === '/api/audio/tts') return generateSpeech(req,res,headers);
  if (req.method === 'POST' && url.pathname === '/api/audio/transcribe') return transcribeAudio(req,res,headers);
  if (req.method === 'GET' && url.pathname.startsWith('/api/video/')) return getVideoStatus(req,res,headers,url.pathname.slice('/api/video/'.length));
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
server.listen(PORT,HOST,()=>console.log(`Motion Graphics Studio AI Build 0.26 running on ${HOST}:${PORT}`));

const initialScenes = [
  {title:"THE GOLD OF SANGLI", subtitle:"A story of soil, skill and turmeric.", kicker:"AGRICULTURE · MAHARASHTRA", index:"01 — ORIGIN", duration:8, animation:"rise"},
  {title:"THE RIGHT SOIL", subtitle:"Climate, soil and careful cultivation shape the crop.", kicker:"CULTIVATION · FIELD SCIENCE", index:"02 — CULTIVATION", duration:12, animation:"wipe"},
  {title:"FROM FARM TO MARKET", subtitle:"A regional crop with a wider trading story.", kicker:"VALUE CHAIN · TRADE", index:"03 — MARKET", duration:10, animation:"zoom"}
];
let scenes = structuredClone(initialScenes);
let selected = 0;
let sequence = null;
let sceneTween = null;
const $ = id => document.getElementById(id);
const hasGsap = () => typeof window.gsap !== "undefined";
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function totalDuration(){return scenes.reduce((n,s)=>n+Math.max(1,Number(s.duration)||1),0);}
function formatTime(t){const sec=Math.max(0,Math.floor(t));return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;}
function updateTimeline(t=0){const total=totalDuration();$('timelineProgress').style.width=`${Math.min(100,total?100*t/total:0)}%`;$('timelineTime').textContent=`${formatTime(t)} / ${formatTime(total)}`;}
function renderList(){
  $('sceneList').innerHTML=scenes.map((s,i)=>`<button class="scene-card ${i===selected?'active':''}" data-index="${i}"><span class="scene-number">${String(i+1).padStart(2,'0')}</span><span class="scene-info"><strong>${escapeHtml(s.title)}</strong><small>${escapeHtml(s.subtitle)}</small></span><span class="scene-duration">${s.duration}s</span></button>`).join('');
  document.querySelectorAll('.scene-card').forEach(el=>el.addEventListener('click',()=>selectScene(Number(el.dataset.index))));
  $('sceneCounter').textContent=`SCENE ${String(selected+1).padStart(2,'0')} / ${String(scenes.length).padStart(2,'0')}`;
  updateTimeline();
}
function selectScene(i){stopSequence();selected=Math.max(0,Math.min(i,scenes.length-1));const s=scenes[selected];$('sceneHeading').value=s.title;$('sceneSub').value=s.subtitle;$('animationType').value=s.animation;$('editSceneLabel').textContent=`SCENE ${String(selected+1).padStart(2,'0')}`;renderList();updatePreview(false);}
function resetPreview(){if(hasGsap())gsap.set(['#previewKicker','#previewTitle','#previewSubtitle','.preview-line','#previewIndex'],{clearProps:'all'});}
function updatePreview(animate=true){
  const s=scenes[selected];$('previewTitle').innerHTML=escapeHtml(s.title).replace(/\n/g,'<br>').replace(/ (OF|TO|THE) /g,' $1<br><i>');
  $('previewSubtitle').textContent=s.subtitle;$('previewKicker').textContent=s.kicker;$('previewIndex').textContent=s.index;
  const p=$('preview');p.className='preview';resetPreview();
  if(!animate)return;
  if(hasGsap()) animateScene(s.animation); else {p.classList.add('animate-'+s.animation);}
}
function animateScene(type){
  if(!hasGsap())return;
  if(sceneTween)sceneTween.kill();
  const title=$('#previewTitle'), kicker=$('#previewKicker'), sub=$('#previewSubtitle'), line=$('.preview-line'), idx=$('#previewIndex');
  const from={rise:{y:48,opacity:0},wipe:{x:-70,opacity:0,clipPath:'inset(0 100% 0 0)'},zoom:{scale:.78,opacity:0},reveal:{y:18,filter:'blur(12px)',opacity:0}}[type]||{y:36,opacity:0};
  gsap.set([title,kicker,sub,line,idx],{opacity:0});gsap.set(title,from);
  sceneTween=gsap.timeline();
  sceneTween.to(kicker,{y:0,opacity:1,duration:.55,ease:'power2.out'})
    .to(title,{...from,y:0,x:0,scale:1,clipPath:'inset(0 0% 0 0)',filter:'blur(0px)',opacity:1,duration:1.05,ease:'power3.out'},'-=.1')
    .to(sub,{y:0,opacity:1,duration:.65,ease:'power2.out'},'-=.45')
    .to(line,{width:42,opacity:1,duration:.5,ease:'power2.out'},'-=.25')
    .to(idx,{opacity:1,duration:.45},'-=.15')
    .to('#preview',{scale:1.025,duration:2.4,ease:'sine.inOut',yoyo:true,repeat:1},0);
}
function stopSequence(){if(sequence){sequence.kill();sequence=null;}if(sceneTween){sceneTween.kill();sceneTween=null;}if(hasGsap())gsap.set('#preview',{clearProps:'transform'});$('preview').classList.remove('is-playing');$('playAllBtn').textContent='▶ Play full sequence';}
function buildSequence(){
  const tl=gsap.timeline({paused:true,onUpdate:()=>updateTimeline(tl.time()),onComplete:()=>{$('preview').classList.remove('is-playing');$('playAllBtn').textContent='↻ Replay full sequence';}});
  let cursor=0;
  scenes.forEach((s,i)=>{
    const dur=Math.max(1,Number(s.duration)||1);
    tl.call(()=>{selected=i;$('sceneHeading').value=s.title;$('sceneSub').value=s.subtitle;$('animationType').value=s.animation;$('editSceneLabel').textContent=`SCENE ${String(i+1).padStart(2,'0')}`;renderList();$('previewTitle').innerHTML=escapeHtml(s.title).replace(/\n/g,'<br>');$('previewSubtitle').textContent=s.subtitle;$('previewKicker').textContent=s.kicker;$('previewIndex').textContent=s.index;gsap.set(['#previewKicker','#previewTitle','#previewSubtitle','.preview-line','#previewIndex'],{clearProps:'all'});},{},cursor);
    const titleType=s.animation;const titleFrom={rise:{y:60,opacity:0},wipe:{x:-90,opacity:0,clipPath:'inset(0 100% 0 0)'},zoom:{scale:.7,opacity:0},reveal:{y:22,filter:'blur(12px)',opacity:0}}[titleType]||{y:40,opacity:0};
    tl.fromTo('#previewKicker',{y:16,opacity:0},{y:0,opacity:1,duration:.55,ease:'power2.out'},cursor+.15)
      .fromTo('#previewTitle',titleFrom,{y:0,x:0,scale:1,clipPath:'inset(0 0% 0 0)',filter:'blur(0px)',opacity:1,duration:1.05,ease:'power3.out'},cursor+.35)
      .fromTo('#previewSubtitle',{y:18,opacity:0},{y:0,opacity:1,duration:.65,ease:'power2.out'},cursor+.9)
      .fromTo('.preview-line',{width:0,opacity:0},{width:42,opacity:1,duration:.5},cursor+1.25)
      .fromTo('#previewIndex',{opacity:0},{opacity:1,duration:.4},cursor+1.4)
      .fromTo('#preview',{scale:1},{scale:1.045,duration:dur-1.6,ease:'sine.inOut'},cursor+1.6);
    if(i<scenes.length-1)tl.to('#preview',{opacity:.25,duration:.35},cursor+dur-.35).set('#preview',{opacity:1},cursor+dur);
    cursor+=dur;
  });
  return tl;
}
$('applyBtn').addEventListener('click',()=>{scenes[selected].title=$('sceneHeading').value.trim()||'UNTITLED SCENE';scenes[selected].subtitle=$('sceneSub').value.trim();scenes[selected].animation=$('animationType').value;renderList();updatePreview(true);});
$('prevBtn').addEventListener('click',()=>selectScene((selected-1+scenes.length)%scenes.length));
$('nextBtn').addEventListener('click',()=>selectScene((selected+1)%scenes.length));
$('playBtn').addEventListener('click',()=>updatePreview(true));
$('playAllBtn').addEventListener('click',()=>{if(!hasGsap()){alert('GSAP could not load. Check your internet connection and reload the page.');return;}stopSequence();$('preview').classList.add('is-playing');$('playAllBtn').textContent='▶ Playing…';sequence=buildSequence();sequence.play(0);});
$('pauseAllBtn').addEventListener('click',()=>{if(sequence)sequence.pause();$('preview').classList.remove('is-playing');$('playAllBtn').textContent='▶ Resume sequence';});
$('restartAllBtn').addEventListener('click',()=>{if(!hasGsap())return;stopSequence();updateTimeline(0);sequence=buildSequence();$('preview').classList.add('is-playing');sequence.play(0);});
$('addSceneBtn').addEventListener('click',()=>{stopSequence();scenes.push({title:'NEW SCENE',subtitle:'Add your supporting line.',kicker:'NEW SEQUENCE',index:`${String(scenes.length+1).padStart(2,'0')} — NEW`,duration:8,animation:'reveal'});selectScene(scenes.length-1);});
$('themeBtn').addEventListener('click',()=>document.body.classList.toggle('light'));
$('projectTitle').addEventListener('input',e=>document.title=e.target.value+' · Motion Graphics Studio');
$('downloadProjectBtn').addEventListener('click',()=>{const data={app:'Motion Graphics Studio AI',version:'0.2',project:{title:$('projectTitle').value,topic:$('projectTopic').value,duration:$('duration').value,style:$('style').value},scenes};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='motion-graphics-project.json';a.click();URL.revokeObjectURL(a.href);});
if(hasGsap())$('gsapStatus').textContent='READY';else $('gsapStatus').textContent='OFFLINE';
renderList();selectScene(0);

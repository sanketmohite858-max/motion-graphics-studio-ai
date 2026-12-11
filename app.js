const initialScenes = [
  {title:"THE GOLD OF SANGLI", subtitle:"A story of soil, skill and turmeric.", kicker:"AGRICULTURE · MAHARASHTRA", index:"01 — ORIGIN", duration:8, animation:"rise"},
  {title:"THE RIGHT SOIL", subtitle:"Climate, soil and careful cultivation shape the crop.", kicker:"CULTIVATION · FIELD SCIENCE", index:"02 — CULTIVATION", duration:12, animation:"wipe"},
  {title:"FROM FARM TO MARKET", subtitle:"A regional crop with a wider trading story.", kicker:"VALUE CHAIN · TRADE", index:"03 — MARKET", duration:10, animation:"zoom"}
];
let scenes = structuredClone(initialScenes);
let selected = 0;
const $ = id => document.getElementById(id);
function renderList(){
  $("sceneList").innerHTML = scenes.map((s,i)=>`<button class="scene-card ${i===selected?'active':''}" data-index="${i}"><span class="scene-number">${String(i+1).padStart(2,'0')}</span><span class="scene-info"><strong>${escapeHtml(s.title)}</strong><small>${escapeHtml(s.subtitle)}</small></span><span class="scene-duration">${s.duration}s</span></button>`).join("");
  document.querySelectorAll(".scene-card").forEach(el=>el.addEventListener("click",()=>selectScene(Number(el.dataset.index))));
  $("sceneCounter").textContent = `SCENE ${String(selected+1).padStart(2,'0')} / ${String(scenes.length).padStart(2,'0')}`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function selectScene(i){selected=Math.max(0,Math.min(i,scenes.length-1));const s=scenes[selected];$("sceneHeading").value=s.title;$("sceneSub").value=s.subtitle;$("animationType").value=s.animation;$("editSceneLabel").textContent=`SCENE ${String(selected+1).padStart(2,'0')}`;renderList();updatePreview(false);}
function updatePreview(animate=true){
  const s=scenes[selected];$("previewTitle").innerHTML=escapeHtml(s.title).replace(/\n/g,"<br>").replace(/ (OF|TO|THE) /g," $1<br><i>").replace(/<br><i>/g,"<br><i>");
  $("previewSubtitle").textContent=s.subtitle;$("previewKicker").textContent=s.kicker;$("previewIndex").textContent=s.index;
  const p=$("preview");p.className="preview";if(animate){void p.offsetWidth;p.classList.add("animate-"+s.animation);}
}
$("applyBtn").addEventListener("click",()=>{scenes[selected].title=$("sceneHeading").value.trim()||"UNTITLED SCENE";scenes[selected].subtitle=$("sceneSub").value.trim();scenes[selected].animation=$("animationType").value;renderList();updatePreview(true);});
$("prevBtn").addEventListener("click",()=>selectScene((selected-1+scenes.length)%scenes.length));
$("nextBtn").addEventListener("click",()=>selectScene((selected+1)%scenes.length));
$("playBtn").addEventListener("click",()=>{updatePreview(true);$("playBtn").textContent="↻ Replay motion";});
$("addSceneBtn").addEventListener("click",()=>{scenes.push({title:"NEW SCENE",subtitle:"Add your supporting line.",kicker:"NEW SEQUENCE",index:`${String(scenes.length+1).padStart(2,'0')} — NEW`,duration:8,animation:"reveal"});selectScene(scenes.length-1);});
$("themeBtn").addEventListener("click",()=>document.body.classList.toggle("light"));
$("projectTitle").addEventListener("input",e=>document.title=e.target.value+" · Motion Graphics Studio");
$("downloadProjectBtn").addEventListener("click",()=>{const data={app:"Motion Graphics Studio AI",version:"0.1",project:{title:$("projectTitle").value,topic:$("projectTopic").value,duration:$("duration").value,style:$("style").value},scenes};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="motion-graphics-project.json";a.click();URL.revokeObjectURL(a.href);});
renderList();selectScene(0);

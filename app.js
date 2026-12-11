const templates=[
["THE STORY BEGINS","INTRODUCTION","ओळख, पार्श्वभूमी आणि महत्त्व","आज आपण जाणून घेणार आहोत या विषयाची महत्त्वाची माहिती.","विषयाशी संबंधित प्रभावी establishing shots आणि तपशीलवार close-ups.","rise"],
["WHERE IT GROWS","PLACE & CONDITIONS","प्रदेश, हवामान आणि नैसर्गिक परिस्थिती","या विषयामागे त्या प्रदेशातील भौगोलिक परिस्थिती आणि स्थानिक वैशिष्ट्यांचा महत्त्वाचा वाटा आहे.","प्रदेशाचा नकाशा, परिसर, जमीन किंवा संबंधित नैसर्गिक दृश्ये.","wipe"],
["HOW IT WORKS","PROCESS & PRACTICE","प्रक्रिया आणि महत्त्वाच्या पद्धती","योग्य पद्धती, नियोजन आणि प्रत्येक टप्प्याची काळजी घेतल्यास चांगले परिणाम साधता येतात.","प्रक्रियेचे क्रमवार footage, उपकरणे आणि कामाचे close-up shots.","reveal"],
["THE REAL CHALLENGE","FACTS & CHALLENGES","आव्हाने, गुणवत्ता आणि महत्त्वाचे मुद्दे","या प्रवासात गुणवत्ता, खर्च, व्यवस्थापन आणि बाजारातील बदल यांसारख्या बाबी लक्षात घेणे आवश्यक आहे.","तुलनात्मक माहितीग्राफिक्स, तपासणी आणि प्रत्यक्ष कामाची दृश्ये.","zoom"],
["FROM FIELD TO FUTURE","IMPACT & OUTLOOK","परिणाम, संधी आणि पुढील दिशा","माहितीपूर्ण निर्णय आणि योग्य नियोजनामुळे या क्षेत्रात अधिक चांगल्या संधी निर्माण होऊ शकतात.","अंतिम उत्पादन, बाजारपेठ, व्यापक cinematic closing shot.","rise"],
["KEY TAKEAWAY","CONCLUSION","मुख्य मुद्द्यांचा सारांश","या विषयातून मिळणारा मुख्य संदेश म्हणजे ज्ञान, गुणवत्ता आणि नियोजन यांना प्राधान्य द्यावे.","सर्वोत्तम दृश्यांचा montage आणि स्वच्छ closing title.","wipe"]];
let scenes=[],selected=0,urls=[],timer=null,elapsed=0;
const $=id=>document.getElementById(id), total=()=>scenes.reduce((a,s)=>a+s.duration,0);
function fmt(n){return "00:"+String(Math.floor(n)).padStart(2,"0")}
function renderList(){$("sceneList").innerHTML=scenes.map((s,i)=>`<button class="scene ${i===selected?'active':''}" data-i="${i}"><b>${String(i+1).padStart(2,"0")}</b><span><strong>${s.title}</strong><small>${s.duration}s · ${s.kicker}</small></span></button>`).join("");document.querySelectorAll(".scene").forEach(b=>b.onclick=()=>select(+b.dataset.i));$("counter").textContent=`SCENE ${String(selected+1).padStart(2,"0")} / ${String(scenes.length).padStart(2,"0")}`}
function select(i){selected=Math.max(0,Math.min(i,scenes.length-1));let s=scenes[selected];$("editTitle").value=s.title;$("editSub").value=s.subtitle;$("voice").value=s.voice;$("visual").value=s.visual;$("seconds").value=s.duration;$("motion").value=s.motion;renderList();preview(false)}
function preview(anim=true){let s=scenes[selected];$("title").innerHTML=s.title.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");$("sub").textContent=s.subtitle;$("kicker").textContent=s.kicker;$("index").textContent=String(selected+1).padStart(2,"0")+" — "+s.kicker;let p=$("preview");p.querySelectorAll("img,video").forEach(x=>x.remove());if(s.url){let m=document.createElement(s.type==="video"?"video":"img");m.src=s.url;if(s.type==="video"){m.autoplay=true;m.loop=true;m.muted=true;m.playsInline=true}p.prepend(m)}if(anim){let target=$("title");if(window.gsap){gsap.fromTo(target,{y:35,opacity:0,scale:s.motion==="zoom"?.8:1},{y:0,opacity:1,scale:1,duration:1,ease:"power3.out"})}else{target.animate([{opacity:0,transform:"translateY(25px)"},{opacity:1,transform:"translateY(0)"}],{duration:900})}}}
function stop(){if(timer){clearInterval(timer);timer=null}}
function updateTime(){let t=scenes.slice(0,selected).reduce((a,s)=>a+s.duration,0)+elapsed;$("bar").style.width=(100*t/total())+"%";$("time").textContent=fmt(t)+" / "+fmt(total())}
function gen(){let topic=$("topic").value.trim();if(!topic){$("feedback").textContent="Please enter a topic first.";return}let n=+$("count").value,d=Math.max(3,Math.round(+$("duration").value/n));scenes=templates.slice(0,n).map((t,i)=>({title:t[0],kicker:t[1],subtitle:t[2]+" · "+topic,voice:t[3].replace("या विषयाची",topic+"ची"),visual:t[4],motion:t[5],duration:d,url:null,type:null,motionPreset:"cinematic",motionSpeed:"normal",motionAccent:"line"}));stop();elapsed=0;select(0);$("feedback").textContent=`${n}-scene draft created for “${topic}”. Edit the Marathi narration and visual directions scene by scene. This is a template-generated draft, not live AI output.`;updateTime()}
$("generate").onclick=gen;
$("apply").onclick=()=>{let s=scenes[selected];s.title=$("editTitle").value.trim()||"UNTITLED SCENE";s.subtitle=$("editSub").value;s.voice=$("voice").value;s.visual=$("visual").value;s.duration=Math.max(3,+$("seconds").value||8);s.motion=$("motion").value;renderList();preview(true);updateTime()};
$("prev").onclick=()=>select((selected+scenes.length-1)%scenes.length);$("next").onclick=()=>select((selected+1)%scenes.length);$("animate").onclick=()=>preview(true);
$("add").onclick=()=>{scenes.push({title:"NEW SCENE",kicker:"NEW SEQUENCE",subtitle:"Supporting line",voice:"",visual:"",motion:"rise",duration:8,url:null,type:null,motionPreset:"cinematic",motionSpeed:"normal",motionAccent:"line"});select(scenes.length-1)};
$("media").onchange=e=>{let f=e.target.files[0];if(!f)return;if(f.size>80*1024*1024){alert("Choose a file under 80 MB.");return}let s=scenes[selected];if(s.url)URL.revokeObjectURL(s.url);s.url=URL.createObjectURL(f);s.type=f.type.startsWith("video")?"video":"image";$("mediaInfo").textContent="Selected: "+f.name+" · local preview only";preview(false)};
$("remove").onclick=()=>{let s=scenes[selected];if(s.url)URL.revokeObjectURL(s.url);s.url=null;s.type=null;$("media").value="";$("mediaInfo").textContent="No scene media selected.";preview(false)};
$("play").onclick=()=>{stop();let start=Date.now();timer=setInterval(()=>{let t=(Date.now()-start)/1000;if(t>=total()){stop();elapsed=0;select(0);updateTime();return}let sum=0,i=0;for(;i<scenes.length;i++){if(t<sum+scenes[i].duration)break;sum+=scenes[i].duration}if(i!==selected)select(i);elapsed=t-sum;preview(true);updateTime()},200)};
$("pause").onclick=()=>stop();$("restart").onclick=()=>{stop();elapsed=0;select(0);updateTime();$("play").click()};
$("export").onclick=()=>{let data={app:"Motion Graphics Studio AI",version:"0.6",project:{title:$("projectTitle").value,topic:$("topic").value,duration:$("duration").value},scenes:scenes.map(({url,...s})=>({...s,mediaIncludedInExport:false}))};let a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.href=u;a.download="motion-graphics-studio-project.json";a.click();URL.revokeObjectURL(u)};
gen();


// Build 0.5: optional secure-backend health check. No API key is ever read by the browser.
(async function setupBackendStatus(){
  const button = $("checkBackend");
  const status = $("backendStatus");
  const message = $("backendMessage");
  if(!button || !status || !message) return;
  async function check(){
    button.disabled = true;
    button.textContent = "Checking…";
    status.textContent = "CHECKING";
    try{
      const response = await fetch("/api/health", {headers:{"Accept":"application/json"}});
      if(!response.ok) throw new Error("Backend returned HTTP " + response.status);
      const data = await response.json();
      status.textContent = data.aiProviderConfigured ? "BACKEND READY" : "BACKEND CONNECTED";
      message.textContent = data.aiProviderConfigured
        ? "Secure backend is reachable and an AI provider key is configured. AI analysis endpoint will be enabled in a later build."
        : "Backend is reachable, but no AI provider key is configured. Existing local features continue to work; live AI is not active.";
    }catch(error){
      status.textContent = "OFFLINE";
      message.textContent = "No backend detected. This is expected on GitHub Pages until a separate backend is deployed. Existing Build 0.4 features remain available.";
    }finally{
      button.disabled = false;
      button.textContent = "↻ Check backend connection";
    }
  }
  button.addEventListener("click", check);
})();


// Build 0.6 — scene-level motion graphics preview controls.
(function initMotionStudio(){
  const preset=$("motionPreset"), speed=$("motionSpeed"), accent=$("motionAccent");
  const apply=$("applyMotion"), play=$("previewMotion"), feedback=$("motionFeedback");
  if(!preset || !speed || !accent || !apply || !play) return;
  const durations={slow:1.4,normal:0.9,fast:0.55};
  const labels={cinematic:"Cinematic title",editorial:"Editorial wipe",kinetic:"Kinetic typography",minimal:"Minimal fade",scale:"Dynamic scale",glitch:"Digital glitch",focus:"Focus reveal",rise:"Staggered rise"};
  function loadSettings(){
    const s=scenes[selected] || {};
    preset.value=s.motionPreset || "cinematic";
    speed.value=s.motionSpeed || "normal";
    accent.value=s.motionAccent || "line";
  }
  const originalSelect=select;
  select=function(i){originalSelect(i);loadSettings()};
  apply.addEventListener("click",()=>{
    const s=scenes[selected]; if(!s)return;
    s.motionPreset=preset.value;s.motionSpeed=speed.value;s.motionAccent=accent.value;
    feedback.textContent=`${labels[s.motionPreset]} · ${s.motionSpeed} speed · ${s.motionAccent} accent saved to Scene ${selected+1}.`;
    preview(true);
  });
  function accentLayer(){
    const host=$("preview");
    host.querySelectorAll(".motion-accent").forEach(el=>el.remove());
    const s=scenes[selected], kind=s.motionAccent || "line";
    if(kind==="none")return null;
    const el=document.createElement("div");el.className="motion-accent "+kind;
    el.setAttribute("aria-hidden","true");host.appendChild(el);return el;
  }
  const basePreview=preview;
  preview=function(animate=true){
    basePreview(false);
    const s=scenes[selected]; if(!s)return;
    const title=$("title"), sub=$("sub"), kicker=$("kicker"), index=$("index");
    const presetName=s.motionPreset || "cinematic";
    const duration=durations[s.motionSpeed || "normal"];
    const accentEl=accentLayer();
    if(!animate || !window.gsap){return}
    gsap.killTweensOf([title,sub,kicker,index,accentEl].filter(Boolean));
    gsap.set([title,sub,kicker,index].filter(Boolean),{clearProps:"all"});
    if(presetName==="kinetic"){
      const words=(s.title||"").split(/\s+/).filter(Boolean);
      title.innerHTML=words.map(w=>`<span class="kinetic-word">${w.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</span>`).join(" ");
      gsap.fromTo(title.querySelectorAll(".kinetic-word"),{y:42,opacity:0,rotateX:-35},{y:0,opacity:1,rotateX:0,duration:duration*.72,stagger:.12,ease:"back.out(1.5)"});
    }else if(presetName==="editorial"){
      gsap.fromTo(title,{clipPath:"inset(0 100% 0 0)",x:-18},{clipPath:"inset(0 0% 0 0)",x:0,duration,ease:"power4.out"});
    }else if(presetName==="minimal"){
      gsap.fromTo([title,sub,kicker,index],{opacity:0},{opacity:1,duration:duration*1.3,stagger:.12,ease:"power1.out"});
    }else if(presetName==="scale"){
      gsap.fromTo(title,{scale:.55,opacity:0,rotation:3},{scale:1,opacity:1,rotation:0,duration,ease:"elastic.out(1,.65)"});
      gsap.fromTo(sub,{y:15,opacity:0},{y:0,opacity:1,duration:duration*.8,delay:.2});
    }else if(presetName==="glitch"){
      gsap.fromTo(title,{x:12,skewX:12,opacity:0,filter:"blur(8px)"},{x:0,skewX:0,opacity:1,filter:"blur(0px)",duration:.18,repeat:2,yoyo:true,ease:"steps(2)"});
      gsap.fromTo(sub,{opacity:0},{opacity:1,duration:.35,delay:.25});
    }else if(presetName==="focus"){
      gsap.fromTo(title,{filter:"blur(18px)",scale:1.08,opacity:0},{filter:"blur(0px)",scale:1,opacity:1,duration:duration*1.25,ease:"power2.out"});
      gsap.fromTo(sub,{opacity:0,y:8},{opacity:1,y:0,duration:.6,delay:.25});
    }else if(presetName==="rise"){
      gsap.fromTo([kicker,title,sub,index],{y:24,opacity:0},{y:0,opacity:1,duration:duration,stagger:.14,ease:"power3.out"});
    }else{
      gsap.fromTo(title,{y:34,opacity:0,scale:.94},{y:0,opacity:1,scale:1,duration,ease:"power3.out"});
      gsap.fromTo([kicker,sub,index],{y:12,opacity:0},{y:0,opacity:1,duration:.7,stagger:.12,delay:.12});
    }
    if(accentEl){
      gsap.fromTo(accentEl,{opacity:0,scaleX:.15,scaleY:.15,rotation:-12},{opacity:1,scaleX:1,scaleY:1,rotation:0,duration:duration,ease:"power2.out"});
    }
  };
  play.addEventListener("click",()=>{if(!scenes.length)return;preview(true);feedback.textContent=`Previewing ${labels[(scenes[selected]||{}).motionPreset||"cinematic"]} on Scene ${selected+1}.`});
  loadSettings();
})();

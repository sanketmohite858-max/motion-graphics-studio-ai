const templates=[
["THE STORY BEGINS","INTRODUCTION","ओळख, पार्श्वभूमी आणि महत्त्व","आज आपण जाणून घेणार आहोत या विषयाची महत्त्वाची माहिती.","विषयाशी संबंधित प्रभावी establishing shots आणि तपशीलवार close-ups.","rise"],
["WHERE IT GROWS","PLACE & CONDITIONS","प्रदेश, हवामान आणि नैसर्गिक परिस्थिती","या विषयामागे त्या प्रदेशातील भौगोलिक परिस्थिती आणि स्थानिक वैशिष्ट्यांचा महत्त्वाचा वाटा आहे.","प्रदेशाचा नकाशा, परिसर, जमीन किंवा संबंधित नैसर्गिक दृश्ये.","wipe"],
["HOW IT WORKS","PROCESS & PRACTICE","प्रक्रिया आणि महत्त्वाच्या पद्धती","योग्य पद्धती, नियोजन आणि प्रत्येक टप्प्याची काळजी घेतल्यास चांगले परिणाम साधता येतात.","प्रक्रियेचे क्रमवार footage, उपकरणे आणि कामाचे close-up shots.","reveal"],
["THE REAL CHALLENGE","FACTS & CHALLENGES","आव्हाने, गुणवत्ता आणि महत्त्वाचे मुद्दे","या प्रवासात गुणवत्ता, खर्च, व्यवस्थापन आणि बाजारातील बदल यांसारख्या बाबी लक्षात घेणे आवश्यक आहे.","तुलनात्मक माहितीग्राफिक्स, तपासणी आणि प्रत्यक्ष कामाची दृश्ये.","zoom"],
["FROM FIELD TO FUTURE","IMPACT & OUTLOOK","परिणाम, संधी आणि पुढील दिशा","माहितीपूर्ण निर्णय आणि योग्य नियोजनामुळे या क्षेत्रात अधिक चांगल्या संधी निर्माण होऊ शकतात.","अंतिम उत्पादन, बाजारपेठ, व्यापक cinematic closing shot.","rise"],
["KEY TAKEAWAY","CONCLUSION","मुख्य मुद्द्यांचा सारांश","या विषयातून मिळणारा मुख्य संदेश म्हणजे ज्ञान, गुणवत्ता आणि नियोजन यांना प्राधान्य द्यावे.","सर्वोत्तम दृश्यांचा montage आणि स्वच्छ closing title.","wipe"]];
let scenes=[],selected=0,sequence=null,sequenceStart=0,sequencePaused=false;
const $=id=>document.getElementById(id), total=()=>scenes.reduce((a,s)=>a+s.duration,0);
function fmt(n){return "00:"+String(Math.floor(n)).padStart(2,"0")}
function safeText(el,value){el.textContent=value??""}
function renderList(){$("sceneList").innerHTML=scenes.map((s,i)=>`<button class="scene ${i===selected?'active':''}" data-i="${i}"><b>${String(i+1).padStart(2,"0")}</b><span><strong>${escapeHTML(s.title)}</strong><small>${s.duration}s · ${escapeHTML(s.kicker)}</small></span></button>`).join("");document.querySelectorAll(".scene").forEach(b=>b.onclick=()=>select(+b.dataset.i));$("counter").textContent=`SCENE ${String(selected+1).padStart(2,"0")} / ${String(scenes.length).padStart(2,"0")}`}
function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function stopSequence(){if(sequence){sequence.kill();sequence=null}sequencePaused=false}
function drawScene(s,animate=true){if(!s)return;safeText($("title"),s.title);safeText($("sub"),s.subtitle);safeText($("kicker"),s.kicker);safeText($("index"),String(selected+1).padStart(2,"0")+" — "+s.kicker);let p=$("preview");p.querySelectorAll("img,video").forEach(x=>x.remove());if(s.url){let m=document.createElement(s.type==="video"?"video":"img");m.src=s.url;if(s.type==="video"){m.autoplay=true;m.loop=true;m.muted=true;m.playsInline=true}p.prepend(m)}if(animate)animateCurrentScene(s)}
function animateCurrentScene(s){
 const title=$("title"),sub=$("sub"),kicker=$("kicker"),index=$("index"),orb=$("motionOrb"),path=$("motionPath");
 const speed=+$ ("speed").value||1, style=s.motion||"rise", type=s.typeMotion||"words";
 if(window.gsap){
  gsap.killTweensOf([title,sub,kicker,index,orb,path]);
  gsap.set([title,sub,kicker,index],{clearProps:"all",transformOrigin:"50% 50%"});
  gsap.set(orb,{opacity:0,scale:.35,x:0,y:0});
  gsap.set(path,{strokeDasharray:600,strokeDashoffset:600});
  const tl=gsap.timeline();
  const dur=.85/speed;
  // Every motion treatment has its own visible title entrance.
  if(style==="rise") tl.fromTo(title,{opacity:0,y:90},{opacity:1,y:0,duration:dur,ease:"power4.out"});
  else if(style==="wipe") tl.fromTo(title,{opacity:1,clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0% 0 0)",duration:dur,ease:"power3.inOut"});
  else if(style==="zoom") tl.fromTo(title,{opacity:0,scale:.48,rotation:-5},{opacity:1,scale:1,rotation:0,duration:dur,ease:"back.out(1.6)"});
  else if(style==="reveal") tl.fromTo(title,{opacity:0,y:35,clipPath:"inset(0 0 100% 0)"},{opacity:1,y:0,clipPath:"inset(0 0 0% 0)",duration:dur,ease:"power3.out"});
  else if(style==="glitch") tl.fromTo(title,{opacity:0,x:-18,skewX:-12,filter:"blur(5px)"},{opacity:1,x:0,skewX:0,filter:"blur(0px)",duration:.55/speed,ease:"power2.out"}).to(title,{x:4,skewX:2,duration:.055,repeat:5,yoyo:true}).to(title,{x:0,skewX:0,duration:.12});
  else if(style==="fade") tl.fromTo(title,{opacity:0},{opacity:1,duration:1.1/speed,ease:"power1.out"});
  else if(style==="stagger") tl.fromTo([kicker,title,sub,index],{opacity:0,y:30},{opacity:1,y:0,stagger:.17/speed,duration:.65/speed,ease:"power3.out"});
  else if(style==="focus") tl.fromTo(title,{opacity:0,filter:"blur(18px)",scale:1.08},{opacity:1,filter:"blur(0px)",scale:1,duration:1.15/speed,ease:"power2.out"});
  if(style!=="stagger"){
   const secondaryEase="power3.out";
   tl.fromTo(kicker,{opacity:0,x:-22},{opacity:1,x:0,duration:.48/speed,ease:secondaryEase},"<.12")
    .fromTo(sub,{opacity:0,y:type==="slide"?34:18,filter:type==="fade"?"none":"blur(3px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.65/speed,ease:secondaryEase},"<.18")
    .fromTo(index,{opacity:0,y:10},{opacity:1,y:0,duration:.42/speed},"<.15");
  }
  tl.to(orb,{opacity:.72,scale:1,duration:.75/speed,ease:"power2.out"},0)
    .to(path,{strokeDashoffset:0,duration:1.15/speed,ease:"power2.out"},.12);
 }else{
  // Lightweight browser-native fallback when the GSAP CDN cannot load.
  [title,sub,kicker,index].forEach(el=>{el.getAnimations().forEach(a=>a.cancel());});
  const presets={rise:[{opacity:0,transform:"translateY(90px)"},{opacity:1,transform:"translateY(0)"}],wipe:[{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}],zoom:[{opacity:0,transform:"scale(.48)"},{opacity:1,transform:"scale(1)"}],reveal:[{opacity:0,clipPath:"inset(0 0 100% 0)"},{opacity:1,clipPath:"inset(0 0 0 0)"}],glitch:[{opacity:0,transform:"translateX(-18px) skewX(-12deg)"},{opacity:1,transform:"none"}],fade:[{opacity:0},{opacity:1}],stagger:[{opacity:0,transform:"translateY(30px)"},{opacity:1,transform:"translateY(0)"}],focus:[{opacity:0,filter:"blur(18px)"},{opacity:1,filter:"blur(0)"}]};
  title.animate(presets[style]||presets.rise,{duration:900/speed,easing:"cubic-bezier(.2,.8,.2,1)",fill:"both"});
  [kicker,sub,index].forEach((el,i)=>el.animate([{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"translateY(0)"}],{duration:550/speed,delay:(i+1)*100/speed,fill:"both"}));
  if(orb)orb.animate([{opacity:0,transform:"scale(.35)"},{opacity:.72,transform:"scale(1)"}],{duration:750/speed,fill:"both"});
  if(path)path.animate([{strokeDashoffset:600},{strokeDashoffset:0}],{duration:1150/speed,fill:"both"});
 }
}
function select(i){stopSequence();selected=Math.max(0,Math.min(i,scenes.length-1));let s=scenes[selected];if(!s)return;$("editTitle").value=s.title;$("editSub").value=s.subtitle;$("voice").value=s.voice;$("visual").value=s.visual;$("seconds").value=s.duration;$("motion").value=s.motion;$("typeMotion").value=s.typeMotion||"words";$("transition").value=s.transition||"crossfade";renderList();drawScene(s,false);updateTime()}
function preview(){drawScene(scenes[selected],true)}
function updateTime(t=0){let elapsed=Math.max(0,Math.min(total(),t));$("bar").style.width=(total()?100*elapsed/total():0)+"%";$("time").textContent=fmt(elapsed)+" / "+fmt(total())}
function gen(){let topic=$("topic").value.trim();if(!topic){$("feedback").textContent="Please enter a topic first.";return}let n=+$ ("count").value,d=Math.max(3,Math.round(+$ ("duration").value/n));scenes=templates.slice(0,n).map(t=>({title:t[0],kicker:t[1],subtitle:t[2]+" · "+topic,voice:t[3].replace("या विषयाची",topic+"ची"),visual:t[4],motion:t[5],typeMotion:"words",transition:"crossfade",duration:d,url:null,type:null}));select(0);$("feedback").textContent=`${n}-scene template draft created for “${topic}”. Edit the Marathi narration and visual directions scene by scene. This is not live AI output.`;updateTime()}
$("generate").onclick=gen;
$("apply").onclick=()=>{let s=scenes[selected];if(!s)return;s.title=$("editTitle").value.trim()||"UNTITLED SCENE";s.subtitle=$("editSub").value;s.voice=$("voice").value;s.visual=$("visual").value;s.duration=Math.max(3,Math.min(60,+$("seconds").value||8));s.motion=$("motion").value;s.typeMotion=$("typeMotion").value;s.transition=$("transition").value;renderList();drawScene(s,true);updateTime()};
// Apply motion controls immediately so the user can see the selected treatment without an extra Apply click.
["motion","typeMotion","speed"].forEach(id=>$(id).addEventListener("change",()=>{const s=scenes[selected];if(!s)return;if(id==="motion")s.motion=$("motion").value;if(id==="typeMotion")s.typeMotion=$("typeMotion").value;drawScene(s,true)}));
$("transition").addEventListener("change",()=>{const s=scenes[selected];if(s)s.transition=$("transition").value});
$("prev").onclick=()=>select((selected+scenes.length-1)%scenes.length);$("next").onclick=()=>select((selected+1)%scenes.length);$("animate").onclick=preview;
$("add").onclick=()=>{scenes.push({title:"NEW SCENE",kicker:"NEW SEQUENCE",subtitle:"Supporting line",voice:"",visual:"",motion:"rise",typeMotion:"words",transition:"crossfade",duration:8,url:null,type:null});select(scenes.length-1)};
$("media").onchange=e=>{let f=e.target.files[0];if(!f)return;if(f.size>80*1024*1024){alert("Choose a file under 80 MB.");e.target.value="";return}let s=scenes[selected];if(s.url)URL.revokeObjectURL(s.url);s.url=URL.createObjectURL(f);s.type=f.type.startsWith("video")?"video":"image";$("mediaInfo").textContent="Selected: "+f.name+" · local preview only";drawScene(s,false)};
$("remove").onclick=()=>{let s=scenes[selected];if(!s)return;if(s.url)URL.revokeObjectURL(s.url);s.url=null;s.type=null;$("media").value="";$("mediaInfo").textContent="No scene media selected.";drawScene(s,false)};
function buildSequence(){stopSequence();if(!scenes.length)return;if(!window.gsap){$("feedback").textContent="GSAP CDN is unavailable. Check your internet connection for timeline playback.";return}const speed=+$ ("speed").value||1;let tl=gsap.timeline({onUpdate:()=>updateTime(tl.time()),onComplete:()=>{sequence=null;select(0);updateTime(0)}});let cursor=0;scenes.forEach((s,i)=>{tl.call(()=>{selected=i;$("counter").textContent=`SCENE ${String(i+1).padStart(2,"0")} / ${String(scenes.length).padStart(2,"0")}`;drawScene(s,true);renderList();let title=$("title"),sub=$("sub"),k=$("kicker"),idx=$("index");let transition=s.transition||"crossfade";if(transition==="wipe")gsap.fromTo(title,{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",duration:.7/speed,ease:"power2.inOut"});else if(transition==="zoom")gsap.fromTo(title,{scale:1.2,opacity:0},{scale:1,opacity:1,duration:.7/speed,ease:"power3.out"});else if(transition==="cut")gsap.set(title,{opacity:1});else gsap.fromTo(title,{opacity:0,y:25},{opacity:1,y:0,duration:.65/speed,ease:"power3.out"});gsap.fromTo([k,sub,idx],{opacity:0,y:12},{opacity:1,y:0,duration:.5/speed,stagger:.12});},[],cursor);tl.to({}, {duration:Math.max(3,s.duration)} ,cursor);cursor+=Math.max(3,s.duration)});sequence=tl;tl.play()}
$("play").onclick=buildSequence;$("pause").onclick=()=>{if(sequence){sequence.pause();sequencePaused=true}};$("restart").onclick=()=>{if(sequence){sequence.restart()}else{select(0);buildSequence()}};
$("export").onclick=()=>{let data={app:"Motion Graphics Studio AI",version:"0.6.1",project:{title:$("projectTitle").value,topic:$("topic").value,duration:$("duration").value},scenes:scenes.map(({url,...s})=>({...s,mediaIncludedInExport:false}))};let a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.href=u;a.download="motion-graphics-studio-project.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
(async function setupBackendStatus(){const button=$("checkBackend"),status=$("backendStatus"),message=$("backendMessage");if(!button||!status||!message)return;async function check(){button.disabled=true;button.textContent="Checking…";status.textContent="CHECKING";try{const response=await fetch("/api/health",{headers:{Accept:"application/json"}});if(!response.ok)throw new Error("HTTP "+response.status);const data=await response.json();status.textContent=data.aiProviderConfigured?"BACKEND READY":"BACKEND CONNECTED";message.textContent=data.aiProviderConfigured?"Backend reachable; AI provider key configured. AI generation endpoint is not implemented yet.":"Backend reachable; no AI provider key configured. Live AI is not active."}catch(e){status.textContent="OFFLINE";message.textContent="No backend detected. This is expected on GitHub Pages until a separate backend is deployed. Local editor features remain available."}finally{button.disabled=false;button.textContent="↻ Check backend connection"}}button.addEventListener("click",check)})();
gen();

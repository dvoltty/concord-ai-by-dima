(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const safe=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const notify=m=>typeof toast==="function"?toast(m):console.info(m);
const promptFor=(label,detail)=>"Act as my "+label+". "+detail+" Ask any essential clarifying question, then help me complete the task using accurate information. Do not invent sources, official exam questions or capabilities.";
function landing(){
 const home=$("#home");if(!home||home.dataset.concordRedesigned==="1")return;
 home.dataset.concordRedesigned="1";
 home.innerHTML=`
 <section class="hero" id="product"><div class="hero-inner">
  <div class="hero-copy"><div class="eyebrow">CONCORD AI BY DIMA · YOUR LEARNING INTELLIGENCE</div>
   <h1>Think Smarter.<br><em>Learn Faster.</em><br>Achieve More.</h1>
   <p>Meet CONCORD AI, your intelligent learning and productivity companion. Research, understand difficult concepts, prepare for examinations and accomplish more with artificial intelligence.</p>
   <div class="hero-buttons"><button class="btn btn-orange" data-view="signup">Get started for free</button><a class="btn btn-outline" href="#how-it-works">Explore CONCORD AI</a></div>
   <div class="hero-proof"><span><i></i> Built for learning and productivity</span><span><i></i> JAMB · WAEC · NECO · Post-UTME</span></div>
  </div>
  <div class="hero-art" aria-label="Preview of the CONCORD AI learning workspace">
   <div class="preview-window"><div class="preview-top"><span class="preview-dot"></span><span class="preview-dot"></span><span class="preview-dot"></span><strong>CONCORD AI WORKSPACE</strong></div>
    <div class="preview-body"><aside class="preview-side"><div class="preview-brand">CONCORD AI</div><div class="preview-nav active">＋ New chat</div><div class="preview-nav">✧ AI Tutor</div><div class="preview-nav">▤ Study mode</div><div class="preview-nav">◷ History</div><div class="preview-nav">▣ Exam centre</div></aside>
     <div class="preview-main"><div class="preview-greeting">What would you like to learn?</div><div class="preview-sub">Your Intelligence. Your Learning. Your Future.</div>
      <div class="preview-suggestions"><button class="preview-suggestion" type="button" data-prompt="Teach me a difficult topic step by step, using simple examples."><b>✧ Understand a topic</b>Break down a difficult concept.</button><button class="preview-suggestion" type="button" data-prompt="Help me prepare for my examination with guided explanations and clearly labelled practice questions."><b>▤ Exam preparation</b>Practise with guided explanations.</button><button class="preview-suggestion" type="button" data-prompt="Solve my problem step by step and show the calculations."><b>∑ Solve a problem</b>Work through each calculation.</button><button class="preview-suggestion" type="button" data-prompt="Help me structure research on my topic and separate verified facts from uncertainty. Do not invent citations."><b>⌕ Research assistance</b>Organise ideas and evidence.</button></div>
      <div class="preview-compose">Ask CONCORD anything… <span>↑</span></div>
     </div></div>
   </div><div class="hero-float"><strong>Learning, organised.</strong>One workspace for your ideas.</div>
  </div>
 </div></section>
 <section class="section" id="features"><div class="eyebrow">ONE INTELLIGENT WORKSPACE</div><h2 class="section-title">Everything you need to move your learning forward.</h2><p class="sub">A connected set of AI-assisted learning experiences, study tools and productivity features, built around the real CONCORD AI application.</p>
  <div class="feature-grid">
   <article class="feature"><div class="feature-icon">✧</div><b>AI conversations</b><p>Ask questions and work through ideas with the configured AI providers.</p></article>
   <article class="feature"><div class="feature-icon">◈</div><b>Academic assistance</b><p>Explore school subjects, examination topics and learning challenges.</p></article>
   <article class="feature"><div class="feature-icon">↗</div><b>Step-by-step explanations</b><p>Choose beginner, intermediate, advanced or examination-focused guidance.</p></article>
   <article class="feature"><div class="feature-icon">∑</div><b>Mathematics and science</b><p>Get worked calculations and clear explanations for scientific concepts.</p></article>
   <article class="feature"><div class="feature-icon">◎</div><b>Exam preparation</b><p>Explore JAMB, WAEC, NECO and Post-UTME subject catalogues.</p></article>
   <article class="feature"><div class="feature-icon">⌕</div><b>Research assistance</b><p>Structure research questions, evaluate claims and distinguish uncertainty.</p></article>
   <article class="feature"><div class="feature-icon">✎</div><b>Writing assistance</b><p>Draft, clarify, summarise and improve written work with AI guidance.</p></article>
   <article class="feature"><div class="feature-icon">▤</div><b>Study materials</b><p>Build revision notes and organise study tasks in your productivity workspace.</p></article>
   <article class="feature"><div class="feature-icon">☷</div><b>Practice questions</b><p>Generate clearly labelled practice questions and review explanations.</p></article>
   <article class="feature"><div class="feature-icon">◷</div><b>Learning history</b><p>Return to saved conversations, pinned chats and previous learning sessions.</p></article>
   <article class="feature"><div class="feature-icon">▦</div><b>Projects and organisation</b><p>Group related conversations and keep your work organised.</p></article>
   <article class="feature"><div class="feature-icon">◉</div><b>Dictionary and English</b><p>Explore vocabulary, pronunciation, translation and English practice.</p></article>
  </div>
 </section>
 <section class="section" id="how-it-works" style="padding-top:8px"><div class="eyebrow">A SIMPLE WAY TO START</div><h2 class="section-title">From question to understanding.</h2><p class="sub">A practical learning flow that keeps your work organised and gives you room to continue.</p>
  <div class="landing-how">
   <article class="landing-step"><span>01</span><b>Access your workspace</b><p>Sign in or create your account through the existing CONCORD account options and DIMA ONE.</p></article>
   <article class="landing-step"><span>02</span><b>Ask or attach</b><p>Ask a question or attach a supported image to provide context.</p></article>
   <article class="landing-step"><span>03</span><b>Learn with clarity</b><p>Receive structured explanations from your configured AI service.</p></article>
   <article class="landing-step"><span>04</span><b>Save your progress</b><p>Keep conversations, notes, tasks and useful responses together.</p></article>
   <article class="landing-step"><span>05</span><b>Continue learning</b><p>Return to your history, projects and learning tools whenever you need them.</p></article>
  </div>
 </section>
 <section class="section" id="learning" style="padding-top:8px"><div class="eyebrow">BUILT AROUND YOUR GOALS</div><h2 class="section-title">Learning support for every stage.</h2><p class="sub">Choose a learning focus to start a guided session inside the actual CONCORD AI chat workspace.</p>
  <div class="feature-grid">
   ${["JAMB / UTME","WAEC","NECO","POST-UTME","University studies","Secondary school"].map((x,i)=>'<button class="feature" type="button" data-prompt="'+safe("Help me prepare for "+x+". Ask which subject and topic I want to study, then guide me with clear explanations and clearly labelled practice questions.")+'"><div class="feature-icon">'+["◎","▣","▤","⌂","⌘","◈"][i]+'</div><b>'+x+'</b><p>Open a guided learning conversation for this study focus.</p></button>').join("")}
  </div>
  <p class="sub" style="font-size:11px;margin-top:15px">Generated practice questions are not represented as official past examination questions. Verified past-question CBT banks are not currently enabled.</p>
 </section>
 <section class="section" id="ai-tools" style="padding-top:8px"><div class="eyebrow">AI TOOLS DIRECTORY</div><h2 class="section-title">Choose a focused way to work.</h2><p class="sub">These assistants use CONCORD's existing AI conversation service and learning modes. They are guided workflows, not separate unconnected AI backends.</p>
  <div class="feature-grid">
   ${[
    ["AI Tutor","Teach a subject step by step.",promptFor("AI tutor","Teach me the topic I provide in clear stages, use a worked example, then check my understanding.")],
    ["Research Assistant","Organise questions, evidence and uncertainty.",promptFor("research assistant","Help me define a research question, organise relevant concepts and separate established facts from claims that need source verification. Do not invent citations.")],
    ["Writing Assistant","Plan, draft and improve written work.",promptFor("writing assistant","Help me plan, draft or revise the text I provide while preserving my meaning and requested tone.")],
    ["Summarizer","Turn supplied text into concise notes.",promptFor("summarization assistant","Summarise only the text I provide, preserving key facts, definitions and important qualifications.")],
    ["Quiz Generator","Create labelled practice questions.",promptFor("quiz generator","Ask for subject, topic, question count and difficulty. Generate practice questions with answers and explanations; never call them official past questions.")],
    ["Mathematics Solver","Show formulas and calculation steps.",promptFor("mathematics tutor","Solve the mathematics problem I provide. Show formulas, substitutions, steps and a check of the final result.")],
    ["Code Assistant","Explain, write and review code.",promptFor("coding assistant","Help me understand, write, debug or review code. Explain assumptions and include tests when useful.")],
    ["Study Planner","Build a realistic revision plan.",promptFor("study planner","Ask about my exam, subjects, available study time and target date, then create a realistic revision schedule.")],
    ["Flashcard Creator","Create recall prompts from supplied notes.",promptFor("flashcard creator","Turn the notes or topic I provide into concise question-and-answer revision cards, grouped by subtopic.")],
    ["Translation Assistant","Use the existing English and translation centre.", "Use the translation and vocabulary tools in CONCORD AI's English centre."]
   ].map(([name,desc,prompt],i)=>'<article class="feature"><div class="feature-icon">'+["✧","⌕","✎","≡","☷","∑","⌘","▦","▤","文"][i]+'</div><b>'+name+'</b><p>'+desc+'</p><button class="concord-vnext-action" type="button" '+(i===9?'data-view="dictionary"':'data-prompt="'+safe(prompt)+'"')+'>Open tool →</button></article>').join("")}
  </div>
 </section>
 <section class="section" id="about" style="padding-top:8px"><div class="landing-cta"><div><div class="eyebrow">CONCORD AI BY DIMA</div><h2>Your Intelligence. Your Learning. Your Future.</h2><p>Start with a question. Build understanding. Keep moving forward.</p></div><button class="btn btn-orange" data-view="signup">Get started for free</button></div></section>`;
}
function enhanceHeader(){
 const header=$(".topbar");if(!header||header.dataset.cdHeader==="1")return;header.dataset.cdHeader="1";
 const nav=header.querySelector(".toplinks");if(nav)nav.innerHTML='<a href="#product">Product</a><a href="#features">Features</a><div class="cd-nav-group"><button type="button" class="cd-nav-toggle" aria-expanded="false">AI Tools⌄</button><div class="cd-nav-menu"><a href="#ai-tools">Explore AI tools</a><a href="#features">Core capabilities</a></div></div><div class="cd-nav-group"><button type="button" class="cd-nav-toggle" aria-expanded="false">Learning⌄</button><div class="cd-nav-menu"><a href="#learning">Exam preparation</a><a href="#how-it-works">How it works</a></div></div><a href="#about">About</a>';
 const brand=header.querySelector(".brand span");if(brand)brand.innerHTML='CONCORD AI<small>BY DIMA</small>';
 const toggle=document.createElement("button");toggle.type="button";toggle.className="cd-mobile-menu";toggle.setAttribute("aria-label","Open navigation");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰";toggle.addEventListener("click",()=>{const open=header.classList.toggle("mobile-nav-open");toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");});
 header.append(toggle);
 nav?.addEventListener("click",e=>{const drop=e.target.closest(".cd-nav-toggle");if(drop){const group=drop.closest(".cd-nav-group"),open=group.classList.toggle("open");drop.setAttribute("aria-expanded",String(open));nav.querySelectorAll(".cd-nav-group").forEach(other=>{if(other!==group){other.classList.remove("open");other.querySelector(".cd-nav-toggle")?.setAttribute("aria-expanded","false");}});return;}if(e.target.closest("a")){header.classList.remove("mobile-nav-open");toggle.setAttribute("aria-expanded","false");nav.querySelectorAll(".cd-nav-group").forEach(g=>g.classList.remove("open"));}});
 document.addEventListener("click",e=>{if(!header.contains(e.target)){header.classList.remove("mobile-nav-open");toggle.setAttribute("aria-expanded","false");header.querySelectorAll(".cd-nav-group").forEach(g=>{g.classList.remove("open");g.querySelector(".cd-nav-toggle")?.setAttribute("aria-expanded","false");});}});
}
function workspace(){
 const app=$("#appPage"),shell=app?.querySelector(".app");if(!shell||shell.dataset.cdReady==="1")return;shell.dataset.cdReady="1";
 const side=shell.querySelector(".sidebar"),main=shell.querySelector(".mainpanel");if(!side||!main)return;
 const search=document.createElement("input");search.className="workspace-search";search.type="search";search.placeholder="Search navigation and conversations…";search.setAttribute("aria-label","Search navigation and conversations");
 const top=side.querySelector(".sidebar-top");top?.after(search);
 const recents=document.createElement("div");recents.className="workspace-recents";recents.setAttribute("aria-label","Recent conversations");search.after(recents);
 const recentTitle=document.createElement("div");recentTitle.className="side-label";recentTitle.textContent="RECENT CONVERSATIONS";recents.before(recentTitle);
 const draw=()=>{const list=Array.isArray(conversations)?conversations:[];const q=search.value.trim().toLowerCase();const visible=list.filter(c=>!q||String(c.title||"").toLowerCase().includes(q)).slice(0,7);recents.innerHTML=visible.length?visible.map(c=>'<button type="button" class="workspace-recent" data-open-conversation="'+safe(c.id)+'" title="'+safe(c.title)+'"><span>◷</span><span>'+safe(c.title||"Untitled conversation")+'</span></button>').join(""):'<div class="workspace-recent" style="cursor:default">No matching recent chats</div>';};
 draw();search.addEventListener("input",()=>{const q=search.value.toLowerCase();side.querySelectorAll(".side-link").forEach(b=>{b.hidden=!!q&&!b.textContent.toLowerCase().includes(q)});draw();});
 search.addEventListener("keydown",e=>{if(e.key==="Escape"){search.value="";side.querySelectorAll(".side-link").forEach(b=>b.hidden=false);draw();}});
 
 const trigger=main.querySelector("#sidebarOpenToggle");if(trigger){trigger.innerHTML="☰ <span>Menu</span>";trigger.setAttribute("aria-label","Open workspace navigation");}
 const header=document.createElement("div");header.className="workspace-topline";header.innerHTML='<div><strong>CONCORD AI WORKSPACE</strong><br><span>Your Intelligence. Your Learning. Your Future.</span></div><div class="workspace-top-actions"><button type="button" data-view="dashboard">Overview</button><button type="button" data-view="chat">＋ New chat</button><button type="button" id="cd-theme">◐ Appearance</button></div>';
 main.insertBefore(header,main.querySelector(".mobile-nav-trigger")?.nextSibling||main.firstChild);
 header.querySelector("#cd-theme")?.addEventListener("click",()=>{if(typeof setTheme==="function")setTheme();});
 const insights=document.createElement("section");insights.className="concord-dashboard-insights";insights.hidden=true;
 const dashboard=main.querySelector(".dashboard-welcome-shell");
 const renderInsights=()=>{if(!main.querySelector(".dashboard-welcome-shell")){insights.hidden=true;return;}insights.hidden=false;const list=Array.isArray(conversations)?conversations:[];const pinned=list.filter(c=>Number(c.pinned)===1).length;const totalMessages=list.reduce((n,c)=>n+Number(c.message_count||0),0);const recent=list.slice().sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||""))).slice(0,4);insights.innerHTML='<div class="concord-dashboard-stat"><small>CONVERSATIONS</small><strong>'+list.length+'</strong></div><div class="concord-dashboard-stat"><small>MESSAGES SAVED</small><strong>'+totalMessages+'</strong></div><div class="concord-dashboard-stat"><small>PINNED CHATS</small><strong>'+pinned+'</strong></div><div class="concord-dashboard-recent"><h3>RECENT LEARNING</h3>'+(recent.length?recent.map(c=>'<button type="button" data-open-conversation="'+safe(c.id)+'"><span>'+safe(c.title||"Untitled conversation")+'</span><small>'+Number(c.message_count||0)+' messages</small></button>').join(""):'<p style="color:#92a6c5;font-size:11px;margin:0">Your recent conversations will appear here as you learn.</p>')+'</div>';};
 if(dashboard){dashboard.after(insights);renderInsights();}
 const update=()=>{draw();renderInsights();};window.__concordRefreshWorkspace=update;
 const oldLoad=window.loadConversations;
 if(typeof oldLoad==="function"&&!oldLoad.__cdWrapped){const wrapped=async function(...args){const r=await oldLoad.apply(this,args);window.__concordRefreshWorkspace?.();return r;};wrapped.__cdWrapped=true;window.loadConversations=wrapped;}
}
async function messageAction(e){
 const b=e.target.closest("[data-msg-action]");if(!b)return;
 const kind=b.dataset.msgAction;if(!["copy","like","dislike","save","delete","regenerate"].includes(kind))return;
 const i=Number(b.dataset.index),m=Array.isArray(activeChat)?activeChat[i]:null;if(!m)return;
 if(kind==="copy"){e.preventDefault();e.stopImmediatePropagation();try{await navigator.clipboard.writeText(String(m.content||""));notify("Copied to clipboard.");}catch{notify("Clipboard access is unavailable in this browser.");}return;}
 if(!m.id||!window.currentConversationId){return;}
 e.preventDefault();e.stopImmediatePropagation();
 const cid=window.currentConversationId,mode=$("#concordMode")?.value||sessionStorage.getItem("concord_mode")||"general";
 const api=async(path,body)=>{if(typeof accountApi!=="function")throw new Error("Please sign in again.");return accountApi(path,body);};
 try{
  b.disabled=true;
  if(kind==="like"||kind==="dislike"){await api("/messages/feedback",{messageId:m.id,conversationId:cid,rating:kind});notify("Feedback saved to your account.");}
  if(kind==="save"){await api("/messages/save",{messageId:m.id,conversationId:cid});notify("Response saved to your CONCORD account.");}
  if(kind==="delete"){if(!confirm("Delete this message from the conversation?"))return;await api("/messages/delete",{messageId:m.id,conversationId:cid});activeChat.splice(i,1);if(typeof renderMessages==="function")renderMessages();notify("Message deleted.");}
  if(kind==="regenerate"){if(m.role!=="assistant")throw new Error("Only an AI response can be regenerated.");const data=await api("/chat/regenerate",{messageId:m.id,conversationId:cid,level:$("#explanationLevel")?.value||"examination-focused",mode});m.content=data.answer;if(typeof renderMessages==="function")renderMessages();notify("A new response has been generated.");}
 }catch(err){notify(err.message||"This action could not be completed.");}
 finally{b.disabled=false;}
}
function globalActions(){
 document.addEventListener("click",messageAction,true);
 document.addEventListener("click",e=>{
  const b=e.target.closest("[data-prompt]");if(b){document.body.classList.remove("mobile-sidebar-open");if(typeof currentUser==="undefined"||!currentUser){e.preventDefault();if(typeof show==="function")show("signup");}}
  const item=e.target.closest("[data-open-conversation]");if(item&&typeof openConversation==="function"){e.preventDefault();openConversation(item.dataset.openConversation);}
  if(e.target.closest("#sidebarOverlay"))document.body.classList.remove("mobile-sidebar-open");
  if(e.target.closest(".app .sidebar [data-view],.app .sidebar [data-prompt]"))document.body.classList.remove("mobile-sidebar-open");
 });
 document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();const s=$(".workspace-search");if(s){s.focus();s.select();}}
  if(e.key==="Escape")document.body.classList.remove("mobile-sidebar-open");
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="j"){e.preventDefault();if(typeof currentUser!=="undefined"&&currentUser){if(typeof show==="function")show("chat");}}
 });
}
function observeApp(){
 const host=$("#appPage");if(!host)return;
 const observer=new MutationObserver(()=>{workspace();});
 observer.observe(host,{childList:true,subtree:true});
 workspace();
}
function start(){
 landing();enhanceHeader();observeApp();globalActions();const authObserver=new MutationObserver(()=>{const form=$("#authForm"),sso=form?.querySelector('button[type="button"]');if(form&&sso&&sso.textContent.includes("DIMA ONE")){sso.textContent="Continue securely with DIMA ONE";sso.classList.add("cd-sso-primary");sso.setAttribute("aria-label","Continue with DIMA ONE single sign-on");}});
 const authHost=$("#authPage");if(authHost)authObserver.observe(authHost,{childList:true,subtree:true});
 const shared=new URLSearchParams(location.search).get("shared");if(shared){notify("A shared conversation link was detected. Shared-view access depends on the sharing endpoint.");}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
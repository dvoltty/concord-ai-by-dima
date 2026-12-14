(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const promptMap={
"AI Tutor":"Teach me a topic as my AI tutor. Ask which subject and topic I want to learn, explain it step by step with examples, then check my understanding.",
"Deep Research":"Help me research a topic carefully. Structure the question, distinguish established facts from uncertainty, and never invent citations or sources.",
"Homework Helper":"Help me solve my homework step by step. Ask me to share the question, explain the method, and check the final answer.",
"Writing Assistant":"Act as my writing assistant. Help me plan, draft or improve my writing while preserving my meaning and requested tone.",
"Mathematics Solver":"Act as a mathematics tutor. Solve my problem step by step, show formulas and substitutions, and verify the answer.",
"Code Assistant":"Act as my code assistant. Help me write, understand, debug or review code, explaining assumptions and tests.",
"Study Mode":"Start an interactive study session. Ask for my subject and topic, teach one concept at a time, and check my understanding.",
"Quiz Generator":"You are CONCORD AI’s interactive multiple-choice quiz generator. First ask me for the subject, topic, exam (optional), number of questions and difficulty if I have not supplied them. Then generate the requested number of original, accurate practice questions. Every question MUST have four clearly labelled answer options A, B, C and D, with exactly one best answer unless I explicitly request select-all-that-apply. Present one question at a time so I can answer by tapping or typing A, B, C or D; do not reveal the correct answer before I respond. After each answer, tell me whether it is correct, show the correct option, explain why it is correct, briefly explain the distractors where useful, update my score, and move to the next question. At the end show my score, percentage, questions I missed, and revision advice. If the chat interface cannot render clickable choices, display the options clearly as A–D and accept a typed letter. Label all questions as practice questions; never claim they are official past questions unless verified.",
"Exam Preparation":"Help me prepare for my examination. Ask which exam, subjects and target date, then create a focused revision plan.",
"Study Planner":"Create a realistic study plan based on my exam, subjects, available study hours and target date.",
"Flashcards":"Help me create concise question-and-answer flashcards from my topic or notes.",
"Learning Materials":"Help me create organised revision notes and learning materials for my subject.",
"Physics Solver":"Act as a Physics tutor. Explain the concept, identify formulas, show calculations and include units.",
"Chemistry Assistant":"Act as a Chemistry tutor. Explain the topic, equations, reactions and worked examples clearly.",
"English Assistant":"Help me improve my English grammar, vocabulary, comprehension and Use of English skills.",
"JAMB Preparation":"Help me prepare for JAMB/UTME. Ask for my subjects and topics, then teach and give clearly labelled JAMB-style practice questions.",
"WAEC Preparation":"Help me prepare for WAEC. Ask for my subjects and topics, then teach and give clearly labelled WAEC-style practice questions.",
"NECO Preparation":"Help me prepare for NECO. Ask for my subjects and topics, then teach and give clearly labelled NECO-style practice questions.",
"Post-UTME Preparation":"Help me prepare for Post-UTME. Ask for my target institution and subjects, then create guided practice."
};
function firstName(){const n=String(currentUser?.name||"").trim().split(/\s+/)[0]||"there";return /^(student|user|admin|unknown|test)$/i.test(n)?"there":n.charAt(0).toUpperCase()+n.slice(1);}
function startPrompt(prompt){if(!currentUser){if(typeof show==="function")show("signin");return;}activeChat=[];window.currentConversationId=null;if(typeof show==="function")show("chat");requestAnimationFrame(()=>{const input=$("#chatInput");if(input){input.value=prompt;input.dispatchEvent(new Event("input",{bubbles:true}));$("#chatForm")?.requestSubmit();}});}
// Handle dashboard and sidebar learning cards in the capture phase so other page handlers cannot swallow their clicks.
document.addEventListener("click",function(e){const target=e.target instanceof Element?e.target:e.target?.parentElement;const card=target?.closest("#appPage [data-prompt]");if(!card)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();startPrompt(card.dataset.prompt||"");},true);
function iconButton(label,icon,attrs={}){const b=document.createElement("button");b.type="button";b.className="ca-nav-item";b.innerHTML='<span class="ca-nav-icon" aria-hidden="true">'+icon+'</span><span class="ca-nav-label">'+esc(label)+'</span>';b.title=label;Object.entries(attrs).forEach(([k,v])=>b.setAttribute(k,v));return b;}
function section(title,items,key,icon,expanded=false){
 const group=document.createElement("section");group.className="ca-nav-group"+(expanded?"":" is-collapsed");group.dataset.navGroup=key;
 const h=document.createElement("button");h.type="button";h.className="ca-nav-heading";h.title=title;h.innerHTML='<span class="ca-nav-heading-icon" aria-hidden="true">'+icon+'</span><span class="ca-nav-heading-label">'+esc(title)+'</span><span class="ca-nav-chevron" aria-hidden="true">⌄</span>';h.setAttribute("aria-expanded",String(expanded));h.setAttribute("aria-controls","ca-nav-"+key);
 const list=document.createElement("div");list.className="ca-nav-list";list.id="ca-nav-"+key;
 items.forEach(item=>{const b=iconButton(item.label,item.icon,item.attrs||{});b.dataset.navId=item.id;b.dataset.navGroup=key;if(item.prompt)b.dataset.prompt=item.prompt;if(item.view)b.dataset.view=item.view;if(item.action)b.dataset.caAction=item.action;list.append(b);});
 h.addEventListener("click",()=>{const willOpen=group.classList.contains("is-collapsed");document.querySelectorAll("#appPage .ca-nav-group").forEach(g=>{g.classList.add("is-collapsed");g.querySelector(".ca-nav-heading")?.setAttribute("aria-expanded","false");});if(willOpen){group.classList.remove("is-collapsed");h.setAttribute("aria-expanded","true");localStorage.setItem("concord_workspace_expanded_group",key);}else{localStorage.removeItem("concord_workspace_expanded_group");}});
 group.append(h,list);return group;
}
function injectSidebarStyles(){
 if(document.getElementById("concord-smart-sidebar-styles"))return;
 const style=document.createElement("style");style.id="concord-smart-sidebar-styles";
 style.textContent=`
 #appPage .app .sidebar{width:260px;min-width:0;min-height:0;height:calc(100vh - 62px);max-height:calc(100vh - 62px);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;-ms-overflow-style:none;display:flex;flex-direction:column;gap:9px;padding:14px 12px 12px}
 #appPage .app .sidebar::-webkit-scrollbar{display:none;width:0;height:0}
 #appPage .app .ca-sidebar-brand{display:flex;align-items:center;gap:10px;min-height:48px;padding:2px 3px 12px;border-bottom:1px solid #26344d;flex:0 0 auto}
 #appPage .app .ca-mark{width:34px;height:34px;display:grid;place-items:center;border-radius:11px;background:linear-gradient(145deg,#3978f6,#1e4fb9);color:#fff;font-weight:900;font-size:17px;box-shadow:0 5px 18px #3978f633}
 #appPage .app .ca-brand-copy{display:flex;flex-direction:column;gap:2px;min-width:0}
 #appPage .app .ca-brand-copy b{font-size:12px;letter-spacing:.08em;color:#f4f7ff}
 #appPage .app .ca-brand-copy small{font-size:9px;letter-spacing:.18em;color:#8ea3c5}
 #appPage .app .ca-collapse{margin-left:auto;width:30px;height:30px;border:1px solid #2b3b56;background:#111b2d;color:#c8d8f5;border-radius:9px;font-size:18px;line-height:1}
 #appPage .app .ca-sidebar-search{width:100%;height:34px;flex:0 0 auto;border:1px solid #273750;border-radius:10px;background:#0d1729;color:#eaf1ff;padding:0 11px;font-size:11px;outline:none}
 #appPage .app .ca-sidebar-search:focus{border-color:#3978f6;box-shadow:0 0 0 2px #3978f622}
 #appPage .app .ca-sidebar-nav{display:flex;flex-direction:column;gap:5px;min-height:0;flex:1 1 auto}
 #appPage .app .ca-nav-group{margin:0;flex:0 0 auto}
 #appPage .app .ca-nav-heading{width:100%;min-height:35px;display:flex;align-items:center;gap:9px;padding:0 9px;border:0;border-radius:9px;background:transparent;color:#9aabc6;text-align:left;font-size:10px;font-weight:850;letter-spacing:.105em;cursor:pointer;transition:background .16s,color .16s}
 #appPage .app .ca-nav-heading:hover{background:#111e33;color:#e8efff}
 #appPage .app .ca-nav-heading-icon{width:18px;flex:0 0 18px;text-align:center;font-size:13px;color:#82aaff;letter-spacing:0}
 #appPage .app .ca-nav-heading-label{flex:1;min-width:0}
 #appPage .app .ca-nav-chevron{font-size:14px;color:#7185a7;transition:transform .2s ease}
 #appPage .app .ca-nav-group.is-collapsed .ca-nav-chevron{transform:rotate(-90deg)}
 #appPage .app .ca-nav-list{display:flex;flex-direction:column;max-height:1000px;opacity:1;overflow:hidden;padding:2px 0 4px;transition:max-height .22s ease,opacity .18s ease,padding .18s ease}
 #appPage .app .ca-nav-group.is-collapsed .ca-nav-list{max-height:0;opacity:0;padding:0;visibility:hidden;pointer-events:none}#appPage .app .ca-nav-group:not(.is-collapsed) .ca-nav-list{visibility:visible;pointer-events:auto}
 #appPage .app .ca-nav-item{width:100%;min-height:33px;display:flex;align-items:center;gap:10px;padding:6px 10px;margin:1px 0;border:0;border-radius:9px;background:transparent;color:#aab8d0;text-align:left;font-size:11.5px;font-weight:620;line-height:1.35;cursor:pointer;transition:background .16s,color .16s}
 #appPage .app .ca-nav-item:hover{background:#14223a;color:#f5f8ff}
 #appPage .app .ca-nav-item.active{background:#172e53;color:#fff;box-shadow:inset 2px 0 #4b8cff}
 #appPage .app .ca-nav-icon{width:18px;flex:0 0 18px;display:inline-grid;place-items:center;color:#91a9d0;font-size:14px;line-height:1}
 #appPage .app .ca-nav-item.active .ca-nav-icon{color:#8db6ff}
 #appPage .app .ca-nav-item[hidden],#appPage .app .ca-nav-group[hidden]{display:none!important}
 #appPage .app .ca-sidebar-bottom{margin-top:auto;padding-top:9px;border-top:1px solid #26344d;display:flex;flex-direction:column;gap:4px;flex:0 0 auto}
 #appPage .app .ca-sidebar-bottom .ca-nav-item{min-height:36px}
 #appPage .app .ca-signout{color:#aab8d0}
 #appPage .app .ca-recent-group{display:none}
 body.ca-sidebar-collapsed #appPage .app{grid-template-columns:72px minmax(0,1fr)!important}
 body.ca-sidebar-collapsed #appPage .app .sidebar{width:72px;min-width:72px;padding:12px 8px}
 body.ca-sidebar-collapsed #appPage .app .ca-brand-copy,body.ca-sidebar-collapsed #appPage .app .ca-sidebar-search,body.ca-sidebar-collapsed #appPage .app .ca-nav-heading-label,body.ca-sidebar-collapsed #appPage .app .ca-nav-chevron,body.ca-sidebar-collapsed #appPage .app .ca-nav-label{display:none!important}
 body.ca-sidebar-collapsed #appPage .app .ca-sidebar-brand{justify-content:center;padding-left:0;padding-right:0}
 body.ca-sidebar-collapsed #appPage .app .ca-collapse{margin:7px auto 0;transform:rotate(180deg)}
 body.ca-sidebar-collapsed #appPage .app .ca-nav-heading{justify-content:center;padding:0;min-height:34px}
 body.ca-sidebar-collapsed #appPage .app .ca-nav-heading-icon{font-size:15px}
 body.ca-sidebar-collapsed #appPage .app .ca-nav-list{padding:0}
 body.ca-sidebar-collapsed #appPage .app .ca-nav-item{justify-content:center;padding:7px 0;min-height:36px}
 body.ca-sidebar-collapsed #appPage .app .ca-nav-icon{font-size:16px}
 body.ca-sidebar-collapsed #appPage .app .ca-nav-group.is-collapsed .ca-nav-list{display:none}
 body.ca-sidebar-collapsed #appPage .app .ca-nav-group:not(.is-collapsed) .ca-nav-list{display:flex}
 #appPage .app .sidebar-overlay{display:none}
 @media(max-width:820px){
  #appPage .app{grid-template-columns:minmax(0,1fr)!important}
  #appPage .app .sidebar{position:fixed!important;inset:0 auto 0 0!important;width:min(300px,86vw)!important;min-width:0!important;height:100dvh!important;max-height:100dvh!important;z-index:1001!important;transform:translateX(-110%);transition:transform .24s ease;box-shadow:20px 0 60px #0008;padding:16px 13px!important;background:#080d19!important}
  body.ca-drawer-open #appPage .app .sidebar{transform:translateX(0)}
  #appPage .app .sidebar-overlay{display:block;position:fixed!important;inset:0!important;background:#020713a8!important;z-index:1000!important;opacity:0;visibility:hidden;transition:opacity .2s ease,visibility .2s ease}
  body.ca-drawer-open #appPage .app .sidebar-overlay{opacity:1;visibility:visible}
  body.ca-sidebar-collapsed #appPage .app{grid-template-columns:minmax(0,1fr)!important}
  body.ca-sidebar-collapsed #appPage .app .sidebar{width:min(300px,86vw)!important}
  body.ca-sidebar-collapsed #appPage .app .ca-brand-copy,body.ca-sidebar-collapsed #appPage .app .ca-sidebar-search,body.ca-sidebar-collapsed #appPage .app .ca-nav-heading-label,body.ca-sidebar-collapsed #appPage .app .ca-nav-label{display:initial!important}
  body.ca-sidebar-collapsed #appPage .app .ca-nav-chevron{display:inline!important}
  body.ca-sidebar-collapsed #appPage .app .ca-nav-heading{justify-content:flex-start}
  body.ca-sidebar-collapsed #appPage .app .ca-nav-item{justify-content:flex-start;padding:6px 10px}
 }
 `;
 document.head.append(style);
}
function syncNavigation(view){
 const side=$("#appPage .sidebar");if(!side)return;
 const current=localStorage.getItem("concord_workspace_active_nav")||"";
 const routeGroup={dashboard:"personal",chat:"main",history:"main",profile:"personal",exams:"exams",dictionary:"language"}[view]||"main";
 const defaults={dashboard:"my-progress",chat:"new-chat",history:"recent-conversations",profile:"settings",exams:"exam-overview",dictionary:"dictionary"};
 const currentEl=current?side.querySelector('[data-nav-id="'+current+'"]'):null;
 const currentFits=!!currentEl&&(currentEl.dataset.view===view||(!!currentEl.dataset.prompt&&view==="chat")||(!!currentEl.dataset.caAction&&(view==="history"||view==="chat")));
 const activeId=currentFits?current:(defaults[view]||"new-chat");
 if(!currentFits)localStorage.setItem("concord_workspace_active_nav",activeId);
 side.querySelectorAll(".ca-nav-item[data-nav-id]").forEach(b=>b.classList.toggle("active",b.dataset.navId===activeId));
 const savedGroup=localStorage.getItem("concord_workspace_expanded_group");const groupKey=currentFits?(savedGroup||currentEl.dataset.navGroup||routeGroup):(side.querySelector('[data-nav-id="'+activeId+'"]')?.dataset.navGroup||routeGroup);
 localStorage.setItem("concord_workspace_expanded_group",groupKey);
 side.querySelectorAll(".ca-nav-group").forEach(g=>{const open=g.dataset.navGroup===groupKey;g.classList.toggle("is-collapsed",!open);g.querySelector(".ca-nav-heading")?.setAttribute("aria-expanded",String(open));});
}
function buildSidebar(side){
 const oldSignout=side.querySelector("#signout");
 const sideTop=document.createElement("div");sideTop.className="ca-sidebar-brand";sideTop.innerHTML='<span class="ca-mark" aria-label="Concord AI">C</span><span class="ca-brand-copy"><b>CONCORD AI</b><small>BY DIMA</small></span><button type="button" class="ca-collapse" id="caCollapse" aria-label="Collapse navigation" title="Collapse navigation">‹</button>';
 const search=document.createElement("input");search.type="search";search.className="ca-sidebar-search";search.placeholder="Search workspace";search.setAttribute("aria-label","Search workspace");
 const nav=document.createElement("nav");nav.className="ca-sidebar-nav";nav.setAttribute("aria-label","Workspace navigation");
 nav.append(section("MAIN WORKSPACE",[
  {id:"new-chat",label:"New Chat",icon:"＋",view:"chat"},{id:"recent-conversations",label:"Recent Conversations",icon:"◷",view:"history"},{id:"saved-conversations",label:"Saved Conversations",icon:"▣",view:"history"},{id:"search-conversations",label:"Search Conversations",icon:"⌕",action:"search-chats"},{id:"pinned-conversations",label:"Pinned Conversations",icon:"⌖",action:"pinned-chats"}
 ],"main","⌂",true));
 nav.append(section("AI ASSISTANTS",[
  {id:"ai-tutor",label:"AI Tutor",icon:"✧",prompt:promptMap["AI Tutor"]},{id:"deep-research",label:"Deep Research",icon:"⌕",prompt:promptMap["Deep Research"]},{id:"homework-helper",label:"Homework Helper",icon:"✎",prompt:promptMap["Homework Helper"]},{id:"ai-study-tools",label:"AI Study Tools",icon:"⚒",prompt:"Recommend and launch the best AI study tools for my subject, including writing support, mathematics solving, coding help and subject-specific tutoring."},{id:"writing-assistant",label:"Writing Assistant",icon:"A",prompt:promptMap["Writing Assistant"]},{id:"mathematics-solver",label:"Mathematics Solver",icon:"∑",prompt:promptMap["Mathematics Solver"]},{id:"code-assistant",label:"Code Assistant",icon:"⌘",prompt:promptMap["Code Assistant"]}
 ],"assistants","✧"));
 nav.append(section("LEARNING CENTRE",[
  {id:"study-mode",label:"Study Mode",icon:"◈",prompt:promptMap["Study Mode"]},{id:"quiz-generator",label:"Quiz Generator",icon:"☷",prompt:promptMap["Quiz Generator"]},{id:"practice-tests",label:"Practice Tests",icon:"◷",prompt:"Help me prepare a timed practice test for my examination and subject."},{id:"study-planner",label:"Study Planner",icon:"▦",prompt:promptMap["Study Planner"]},{id:"digital-library",label:"Digital Library",icon:"▣",prompt:promptMap["Learning Materials"]},{id:"exam-preparation",label:"Exam Preparation",icon:"◎",prompt:promptMap["Exam Preparation"]},{id:"flashcards",label:"Flashcards",icon:"▤",prompt:promptMap["Flashcards"]},{id:"learning-materials",label:"Learning Materials",icon:"▧",prompt:promptMap["Learning Materials"]},{id:"study-notes",label:"Study Notes",icon:"✎",prompt:"Help me create and organise revision notes for my current subject."},{id:"saved-answers",label:"Saved Answers",icon:"★",action:"saved-answers"},{id:"physics-solver",label:"Physics Solver",icon:"⚛",prompt:promptMap["Physics Solver"]},{id:"chemistry-assistant",label:"Chemistry Assistant",icon:"⚗",prompt:promptMap["Chemistry Assistant"]}
 ],"learning","▤"));
 nav.append(section("LANGUAGE CENTRE",[
  {id:"dictionary",label:"Dictionary & English Centre",icon:"文",view:"dictionary"},{id:"english-assistant",label:"English Assistant",icon:"Aa",prompt:promptMap["English Assistant"]}
 ],"language","文"));
 nav.append(section("EXAMINATION CENTRE",[
  {id:"exam-overview",label:"Overview",icon:"⌂",view:"exams"},{id:"ask-concord",label:"Ask CONCORD",icon:"✧",view:"chat"},{id:"jamb-preparation",label:"JAMB Preparation",icon:"J",prompt:promptMap["JAMB Preparation"]},{id:"waec-preparation",label:"WAEC Preparation",icon:"W",prompt:promptMap["WAEC Preparation"]},{id:"neco-preparation",label:"NECO Preparation",icon:"N",prompt:promptMap["NECO Preparation"]},{id:"post-utme-preparation",label:"Post-UTME Preparation",icon:"P",prompt:promptMap["Post-UTME Preparation"]}
 ],"exams","◎"));
 nav.append(section("PERSONAL",[
  {id:"learning-history",label:"Learning History",icon:"◷",view:"history"},{id:"recent-activities",label:"Recent Activities",icon:"◌",view:"history"},{id:"my-progress",label:"My Progress",icon:"↗",view:"dashboard"},{id:"settings",label:"Settings",icon:"⚙",view:"profile"}
 ],"personal","◉"));
 const bottom=document.createElement("div");bottom.className="ca-sidebar-bottom";
 const account=iconButton("Account","◉",{"data-view":"profile"});account.title="Account settings";bottom.append(account);
 if(oldSignout){oldSignout.className="ca-nav-item ca-signout";oldSignout.innerHTML='<span class="ca-nav-icon">↪</span><span class="ca-nav-label">Sign out</span>';oldSignout.title="Sign out";bottom.append(oldSignout);}
 side.replaceChildren(sideTop,search,nav,bottom);
 side.querySelector("#caCollapse").addEventListener("click",()=>{if(matchMedia("(max-width: 820px)").matches){document.body.classList.remove("ca-drawer-open");return;}document.body.classList.toggle("ca-sidebar-collapsed");localStorage.setItem("concord_workspace_sidebar",document.body.classList.contains("ca-sidebar-collapsed")?"collapsed":"expanded");});
 search.addEventListener("input",()=>{const q=search.value.trim().toLowerCase();side.querySelectorAll(".ca-nav-group").forEach(g=>{let shown=0;g.querySelectorAll(".ca-nav-item").forEach(b=>{const yes=!q||b.textContent.toLowerCase().includes(q);b.hidden=!yes;if(yes)shown++;});g.hidden=!!q&&!shown;if(q&&shown){g.classList.remove("is-collapsed");g.querySelector(".ca-nav-heading")?.setAttribute("aria-expanded","true");}});drawRecent(side);});
 drawRecent(side);
 injectSidebarStyles();
 syncNavigation(typeof currentView==="string"?currentView:"dashboard");
}
function drawRecent(side){const host=side.querySelector(".ca-recent-list");if(!host)return;const list=Array.isArray(conversations)?conversations:[];const q=side.querySelector(".ca-sidebar-search")?.value.trim().toLowerCase()||"";const rows=list.filter(c=>!q||String(c.title||"").toLowerCase().includes(q)).slice(0,8);const html=rows.length?rows.map(c=>'<button class="ca-recent-chat" type="button" data-ca-open-conversation="'+esc(c.id)+'" title="'+esc(c.title||"Untitled conversation")+'"><span>◷</span><span>'+esc(c.title||"Untitled conversation")+'</span></button>').join(""):'<p class="ca-empty-recent">Your recent chats will appear here.</p>';if(host.dataset.signature!==html){host.dataset.signature=html;host.innerHTML=html;}}
function appHeader(app,main){let header=app.querySelector(".ca-app-header");if(header)return header;header=document.createElement("header");header.className="ca-app-header";header.innerHTML='<div class="ca-header-left"><button type="button" class="ca-mobile-menu" aria-label="Open navigation">☰</button><span class="ca-header-mark">C</span><div><b>CONCORD AI</b><small>LEARNING WORKSPACE</small></div></div><div class="ca-header-title" id="caWorkspaceTitle">Your learning workspace</div><div class="ca-header-actions"><button type="button" class="ca-header-btn" id="caSearchBtn" title="Search conversations">⌕<span>Search</span></button><button type="button" class="ca-header-btn ca-new-chat" id="caNewChat">＋<span>New chat</span></button><div class="ca-appearance-wrap"><button type="button" class="ca-header-btn" id="caAppearance" aria-expanded="false">◐<span>Appearance</span></button><div class="ca-appearance-menu" id="caAppearanceMenu"><button data-appearance="system">System</button><button data-appearance="light">Light</button><button data-appearance="dark">Dark</button></div></div><button type="button" class="ca-profile-btn" id="caProfile"><span class="ca-avatar">'+esc(firstName().slice(0,1).toUpperCase())+'</span><span>'+esc(firstName())+'</span><span>⌄</span></button></div>';
 app.insertBefore(header,app.firstChild);header.querySelector(".ca-mobile-menu").addEventListener("click",()=>document.body.classList.add("ca-drawer-open"));header.querySelector("#caNewChat").addEventListener("click",()=>{activeChat=[];window.currentConversationId=null;show("chat");});header.querySelector("#caSearchBtn").addEventListener("click",()=>{const s=$(".ca-sidebar-search");if(s){s.focus();s.scrollIntoView({block:"nearest"});}});header.querySelector("#caProfile").addEventListener("click",()=>show("profile"));header.querySelector("#caAppearance").addEventListener("click",()=>{const m=$("#caAppearanceMenu"),open=m.classList.toggle("open");header.querySelector("#caAppearance").setAttribute("aria-expanded",String(open));});header.querySelector("#caAppearanceMenu").addEventListener("click",e=>{const b=e.target.closest("[data-appearance]");if(b)applyAppearance(b.dataset.appearance);});return header;}
function applyAppearance(mode){localStorage.setItem("concord_workspace_appearance",mode);const light=mode==="light"||(mode==="system"&&matchMedia("(prefers-color-scheme: light)").matches);document.body.classList.toggle("light-theme",light);document.body.classList.toggle("ca-system-theme",mode==="system");$("#caAppearanceMenu")?.classList.remove("open");$("#caAppearance")?.setAttribute("aria-expanded","false");}
function titleFor(view){return ({dashboard:"Overview",chat:"AI conversation",history:"Conversation history",profile:"Account settings",exams:"Exam preparation",dictionary:"English & vocabulary"})[view]||"Learning workspace";}
function dashboardHTML(){const name=esc(firstName());const list=Array.isArray(conversations)?conversations:[];const pinned=list.filter(c=>Number(c.pinned)===1);const recent=list.slice().sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||""))).slice(0,5);const suggestions=[["📚","Teach me a topic","Understand a subject with a guided explanation.","Teach me a topic step by step. Ask my subject and topic, then explain it with simple examples and check my understanding."],["📝","Practise exam questions","Try focused questions with clear explanations.","Help me practise examination-style questions. Ask my exam, subject and topic, then give one practice question at a time with explanations."],["∑","Solve mathematics","Work through a problem, one step at a time.","Act as my mathematics tutor. Ask me to provide a problem, then solve it step by step and verify the result."],["🧠","Explain a concept","Make a difficult idea easier to understand.","Explain a difficult concept in simple language, use an everyday example and check my understanding."],["🎯","Prepare for JAMB","Build confidence with guided UTME revision.","Help me prepare for JAMB. Ask for my subjects and topics, then guide me with revision and clearly labelled practice questions."],["📘","Prepare for WAEC","Organise your WAEC revision.","Help me prepare for WAEC. Ask for my subjects and topics, then teach and give clearly labelled practice questions."],["⌕","Research a topic","Explore an idea with structured reasoning.","Help me research a topic. Organise key questions, explain what is established and identify claims that need verification. Do not invent sources."],["✎","Create revision notes","Turn a topic into organised study notes.","Create clear revision notes for my topic with definitions, key points, examples and a short self-test."]];return '<section class="ca-welcome"><div class="ca-welcome-intro"><div class="ca-eyebrow"><span></span> YOUR INTELLIGENT LEARNING COMPANION</div><h1>Hello, '+name+'. <span>What shall we explore today?</span></h1><p>Learn something new, solve difficult problems, explore ideas and prepare for your examinations with Concord AI.</p></div><div class="ca-welcome-mark" aria-hidden="true"><div class="ca-orbit ca-orbit-one"></div><div class="ca-orbit ca-orbit-two"></div><div class="ca-core">C</div></div></section><section class="ca-prompt-discovery"><div class="ca-section-heading"><div><span>GET STARTED</span><h2>What would you like to do?</h2></div><small>Choose an activity to begin</small></div><div class="ca-prompt-grid">'+suggestions.map(x=>'<button type="button" class="ca-prompt-card" data-prompt="'+esc(x[3])+'"><span class="ca-prompt-icon">'+x[0]+'</span><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span><span class="ca-card-arrow">↗</span></button>').join("")+'</div></section><section class="ca-dashboard-bottom"><div class="ca-dashboard-panel"><div class="ca-section-heading"><div><span>YOUR WORKSPACE</span><h2>Recent conversations</h2></div><button type="button" data-view="history">View all ↗</button></div>'+(recent.length?recent.map(c=>'<button class="ca-conversation-row" type="button" data-ca-open-conversation="'+esc(c.id)+'"><span class="ca-conversation-icon">◷</span><span><b>'+esc(c.title||"Untitled conversation")+'</b><small>'+Number(c.message_count||0)+' messages</small></span><span>›</span></button>').join(""):'<div class="ca-empty-state">Your conversations will appear here when you start learning.</div>')+'</div><div class="ca-dashboard-panel"><div class="ca-section-heading"><div><span>QUICK ACCESS</span><h2>Continue learning</h2></div></div>'+(pinned.length?pinned.slice(0,4).map(c=>'<button class="ca-conversation-row" type="button" data-ca-open-conversation="'+esc(c.id)+'"><span class="ca-conversation-icon">⌖</span><span><b>'+esc(c.title||"Pinned conversation")+'</b><small>Pinned conversation</small></span><span>›</span></button>').join(""):'<div class="ca-empty-state">Pin important chats to keep them close.</div>')+'<button class="ca-quick-link" type="button" data-ca-action="saved-answers">★ Open saved answers</button></div></section>';}
function addResponseExports(main){main.querySelectorAll("#messages .message-row").forEach((row,i)=>{const actions=row.querySelector(".message-actions");if(!actions||actions.querySelector("[data-ca-response-download]"))return;const download=document.createElement("button");download.type="button";download.dataset.caResponseDownload=String(i);download.textContent="Download";download.title="Download this response as a text file";const pdf=document.createElement("button");pdf.type="button";pdf.dataset.caResponsePdf=String(i);pdf.textContent="PDF";pdf.title="Print this response or save it as PDF";actions.append(download,pdf);});}function downloadResponse(index){const message=activeChat[Number(index)];if(!message||message.role!=="assistant")return;const blob=new Blob([String(message.content||"")],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="concord-ai-response.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}function printResponse(index){const message=activeChat[Number(index)];if(!message||message.role!=="assistant")return;const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print or save this response as PDF.");return;}w.document.write("<!doctype html><html><head><meta charset=utf-8><title>CONCORD AI response</title><style>body{font:14px/1.75 Arial,sans-serif;color:#17243a;max-width:820px;margin:35px auto;padding:0 24px}header{border-bottom:2px solid #2866cb;padding-bottom:14px;margin-bottom:24px}header b{font-size:19px;color:#16417e}header small{display:block;color:#64748b;margin-top:5px}main{white-space:pre-wrap;overflow-wrap:anywhere}footer{margin-top:30px;padding-top:12px;border-top:1px solid #dbe3ee;color:#64748b;font-size:10px}@media print{body{margin:15mm auto}}</style></head><body><header><b>CONCORD AI BY DIMA</b><small>Saved response · "+new Date().toLocaleString()+"</small></header><main>"+esc(message.content||"")+"</main><footer>Your Intelligence. Your Learning. Your Future.</footer><script>window.onload=()=>window.print()<\\/script></body></html>");w.document.close();}document.addEventListener("click",e=>{const d=e.target.closest("[data-ca-response-download]"),p=e.target.closest("[data-ca-response-pdf]");if(d){e.preventDefault();downloadResponse(d.dataset.caResponseDownload);}if(p){e.preventDefault();printResponse(p.dataset.caResponsePdf);}});
function installConversationViewport(app,side,main,view){
 if(!document.getElementById("concord-viewport-repair")){
  const css=document.createElement("style");css.id="concord-viewport-repair";
  css.textContent=`
   #appPage{height:100dvh!important;min-height:0!important;overflow:hidden!important}
    #appPage .app{height:100dvh!important;min-height:0!important;overflow:hidden!important;grid-template-rows:62px minmax(0,1fr)!important}
   #appPage .app>.ca-app-header{grid-column:1/-1!important;grid-row:1!important;position:relative!important;top:auto!important;min-width:0;z-index:8}
   #appPage .app>.sidebar{grid-column:1!important;grid-row:2!important;align-self:stretch!important;height:auto!important;max-height:none!important;min-height:0!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior-y:contain!important;scrollbar-width:thin!important;scrollbar-color:#405577 transparent!important}
   #appPage .app>.mainpanel{grid-column:2!important;grid-row:2!important;min-width:0!important;min-height:0!important;height:100%!important;max-height:100%!important;overflow:hidden!important}
   #appPage .app .chat-shell{height:100%!important;min-height:0!important;max-height:100%!important;grid-template-rows:auto minmax(0,1fr) auto!important;overflow:hidden!important}
   #appPage .app #messages.chat-messages{display:flex!important;min-height:0!important;height:auto!important;max-height:none!important;flex:initial!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior-y:contain!important;scroll-behavior:auto!important;overflow-anchor:auto}
    #appPage .app #chatForm.chat-compose{display:block!important;visibility:visible!important;position:relative!important;z-index:12!important;width:100%!important;min-height:0!important;flex:0 0 auto!important}
    #appPage .app #chatForm .compose-row{display:flex!important;align-items:flex-end!important;min-width:0!important}
    #appPage .app #chatForm #chatInput{display:block!important;visibility:visible!important;flex:1 1 auto!important;width:100%!important;min-width:0!important;min-height:44px!important;max-height:180px!important;opacity:1!important}
    #appPage .app #chatForm #sendBtn{display:inline-flex!important;visibility:visible!important;flex:0 0 auto!important;min-width:74px!important;min-height:42px!important;align-items:center!important;justify-content:center!important;opacity:1!important}
   #appPage .app #chatForm.chat-compose{min-height:0!important;flex:0 0 auto!important}
   #appPage .app .ca-sidebar-nav{min-height:min-content!important;flex:0 0 auto!important}
   #appPage .app .ca-sidebar-bottom{margin-top:10px!important}
   @media(max-width:820px){
    #appPage .app{height:100dvh!important;min-height:0!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:54px minmax(0,1fr)!important}
    #appPage .app>.ca-app-header{grid-row:1!important}
    #appPage .app>.mainpanel{grid-column:1!important;grid-row:2!important}
    #appPage .app>.sidebar{grid-column:1!important;grid-row:1/3!important;height:100dvh!important;max-height:100dvh!important;overflow-y:auto!important;overscroll-behavior:contain!important}
     #appPage .app #messages.chat-messages{height:auto!important;max-height:none!important}
     #appPage .app #chatForm.chat-compose{display:block!important;visibility:visible!important}
    #appPage .app .chat-shell{height:100%!important;min-height:0!important}
   }
   @media(max-width:560px){#appPage .app .chat-messages{padding:14px!important}}
  `;
  document.head.append(css);
 }
 if(side&&!side.dataset.caScrollBound){
  side.dataset.caScrollBound="1";
  side.addEventListener("wheel",e=>{if(side.scrollHeight>side.clientHeight)e.stopPropagation();},{passive:true});
 }
 if(view!=="chat")return;
 const box=main?.querySelector("#messages");if(!box)return;
 const toBottom=()=>{if(box.isConnected)box.scrollTop=box.scrollHeight;};
 if(box.dataset.caAutoScroll!=="1"){
  box.dataset.caAutoScroll="1";
  const observer=new MutationObserver(()=>requestAnimationFrame(toBottom));
  observer.observe(box,{childList:true,subtree:true,characterData:true});
 }
 requestAnimationFrame(()=>requestAnimationFrame(toBottom));
}
function enhance(view){const host=$("#appPage"),app=host?.querySelector(".app"),side=app?.querySelector(".sidebar"),main=app?.querySelector(".mainpanel");if(!app||!side||!main)return;injectSidebarStyles();document.body.classList.add("concord-app-active");appHeader(app,main);installConversationViewport(app,side,main,view);if(side.dataset.caReady!=="1"){side.dataset.caReady="1";buildSidebar(side);}side.querySelectorAll("#concordProductivityBtn,#concordProjectsBtn,#concordSavedBtn,#concordChatsBtn").forEach(b=>b.style.display="none");side.querySelectorAll(".side-link").forEach(b=>{if(!b.closest(".ca-sidebar-bottom")&&!b.closest(".ca-sidebar-nav"))b.style.display="none";});main.querySelectorAll(".workspace-topline,.concord-dashboard-insights").forEach(n=>n.remove());const title=$("#caWorkspaceTitle");if(title&&title.textContent!==titleFor(view))title.textContent=titleFor(view);syncNavigation(view);main.querySelector(".mobile-nav-trigger")?.remove();if(view==="dashboard"){const content=main.querySelector(".dashboard-welcome-shell");if(content&&content.dataset.caReady!=="1"){content.dataset.caReady="1";content.innerHTML=dashboardHTML();}}if(view==="chat"){addResponseExports(main);const shell=main.querySelector(".chat-shell");if(shell){shell.classList.add("ca-chat-shell");const head=shell.querySelector(".chat-head");if(head){const old=head.querySelector(".ca-chat-subtitle");if(!old){const d=document.createElement("div");d.className="ca-chat-subtitle";d.innerHTML='<b>Ask, explore and learn</b><small>Your conversation is private to your account unless you choose to share it.</small>';head.prepend(d);}const actions=document.createElement("div");actions.className="ca-chat-header-actions";if(!head.querySelector("#caChatExport")){const pdf=document.createElement("button");pdf.id="caChatExport";pdf.type="button";pdf.textContent="Export PDF";pdf.addEventListener("click",()=>$("#concordPrint")?.click());actions.append(pdf);}if(!head.querySelector("#caChatShare")){const share=document.createElement("button");share.id="caChatShare";share.type="button";share.textContent="Share";share.addEventListener("click",()=>$("#concordShareChat")?.click());actions.append(share);}if(actions.children.length)head.append(actions);}}}drawRecent(side);}
document.addEventListener("click",e=>{const nav=e.target.closest("#appPage .sidebar [data-nav-id]");if(nav){localStorage.setItem("concord_workspace_active_nav",nav.dataset.navId);if(nav.dataset.navGroup)localStorage.setItem("concord_workspace_expanded_group",nav.dataset.navGroup);const side=$("#appPage .sidebar");side?.querySelectorAll(".ca-nav-item[data-nav-id]").forEach(b=>b.classList.toggle("active",b===nav));side?.querySelectorAll(".ca-nav-group").forEach(g=>{const open=g.dataset.navGroup===nav.dataset.navGroup;g.classList.toggle("is-collapsed",!open);g.querySelector(".ca-nav-heading")?.setAttribute("aria-expanded",String(open));});}if(nav&&matchMedia("(max-width: 820px)").matches)document.body.classList.remove("ca-drawer-open");});
document.addEventListener("click",e=>{const open=e.target.closest("[data-ca-open-conversation]");if(open){e.preventDefault();if(typeof openConversation==="function")openConversation(open.dataset.caOpenConversation);return;}const b=e.target.closest("[data-ca-action]");if(!b)return;const action=b.dataset.caAction;if(action==="search-chats"){if($("#concordChatsBtn"))$("#concordChatsBtn").click();else show("history");}if(action==="saved-answers"){if($("#concordSavedBtn"))$("#concordSavedBtn").click();else toast("Saved answers are available from your workspace library.");}if(action==="pinned-chats"){const pinned=(conversations||[]).filter(c=>Number(c.pinned)===1);if(!pinned.length){toast("You have no pinned conversations yet.");return;}const id=pinned[0].id;openConversation(id);}});
document.addEventListener("click",e=>{if(e.target.closest(".sidebar-overlay"))document.body.classList.remove("ca-drawer-open");if(e.target.closest(".ca-sidebar-search")===null&&e.target.closest("#caSearchBtn")===null&&e.target.closest(".ca-header-actions")===null)$("#caAppearanceMenu")?.classList.remove("open");if(e.target.closest("#appPage .sidebar [data-view],#appPage .sidebar [data-prompt],#appPage .sidebar [data-ca-action]"))document.body.classList.remove("ca-drawer-open");});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.body.classList.remove("ca-drawer-open");if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$(".ca-sidebar-search")?.focus();}});
// Reliable delegated controls for the workspace menu and navigation search.
document.addEventListener("click",function(e){
 const t=e.target instanceof Element?e.target:e.target?.parentElement;if(!t)return;
 const collapse=t.closest("#caCollapse");
 if(collapse){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(matchMedia("(max-width: 820px)").matches)document.body.classList.remove("ca-drawer-open");
  else{document.body.classList.toggle("ca-sidebar-collapsed");localStorage.setItem("concord_workspace_sidebar",document.body.classList.contains("ca-sidebar-collapsed")?"collapsed":"expanded");}return;}
 const mobile=t.closest(".ca-mobile-menu");
 if(mobile){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();document.body.classList.toggle("ca-drawer-open");return;}
 const searchButton=t.closest("#caSearchBtn");
 if(searchButton){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(matchMedia("(max-width: 820px)").matches)document.body.classList.add("ca-drawer-open");
  document.body.classList.remove("ca-sidebar-collapsed");localStorage.setItem("concord_workspace_sidebar","expanded");
  requestAnimationFrame(()=>{const input=document.querySelector("#appPage .ca-sidebar-search");input?.focus();input?.scrollIntoView({block:"nearest"});});}
},true);

// Make every dashboard action explicit and reliable, including controls outside the sidebar.
document.addEventListener("click",function(e){
 const t=e.target instanceof Element?e.target:e.target?.parentElement;if(!t)return;
 const viewButton=t.closest("#appPage .ca-dashboard-bottom [data-view],#appPage .dashboard-welcome-shell [data-view]");
 if(viewButton){const view=viewButton.dataset.view;if(["dashboard","chat","history","profile","exams","dictionary"].includes(view)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(typeof show==="function")show(view);}return;}
 const conversation=t.closest("#appPage [data-ca-open-conversation]");
 if(conversation){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(typeof openConversation==="function")openConversation(conversation.dataset.caOpenConversation);return;}
 const action=t.closest("#appPage [data-ca-action]");
 if(action&&action.dataset.caAction==="saved-answers"){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if($("#concordSavedBtn"))$("#concordSavedBtn").click();else if(typeof toast==="function")toast("Saved answers are available from your workspace library.");}
},true);
const baseRender=window.renderApp;if(typeof baseRender==="function"){window.renderApp=function(view){baseRender(view);requestAnimationFrame(()=>enhance(view));};}const baseShow=window.show;if(typeof baseShow==="function"){window.show=function(view){baseShow(view);if(["dashboard","chat","history","profile","exams","dictionary"].includes(view)){requestAnimationFrame(()=>enhance(view));}else{document.body.classList.remove("concord-app-active","ca-drawer-open","ca-sidebar-collapsed");}};}
const observer=new MutationObserver(()=>{const view=typeof currentView==="string"?currentView:"dashboard";if($("#appPage:not(.hidden) .app"))requestAnimationFrame(()=>enhance(view));else document.body.classList.remove("concord-app-active");});observer.observe($("#appPage")||document.body,{childList:true,subtree:true});
if(localStorage.getItem("concord_workspace_sidebar")==="collapsed"&&!matchMedia("(max-width: 820px)").matches)document.body.classList.add("ca-sidebar-collapsed");
if(localStorage.getItem("concord_workspace_sidebar")!=="collapsed")document.body.classList.remove("ca-sidebar-collapsed");
const appearance=localStorage.getItem("concord_workspace_appearance")||"dark";applyAppearance(appearance);matchMedia("(prefers-color-scheme: light)").addEventListener?.("change",()=>{if(localStorage.getItem("concord_workspace_appearance")==="system")applyAppearance("system");});
if($("#appPage:not(.hidden) .app"))enhance(typeof currentView==="string"?currentView:"dashboard");
})();
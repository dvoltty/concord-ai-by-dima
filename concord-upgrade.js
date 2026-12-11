(()=>{"use strict";
const API=window.CONCORD_API_BASE||"https://concord-ai-api.dvoltty.workers.dev/api";
const token=()=>sessionStorage.getItem("concord_token")||"";
const call=async(path,body={})=>{const r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token()},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"The request could not be completed.");return d};
const toast=m=>{if(typeof window.toast==="function")window.toast(m);else{let n=document.getElementById("toast");if(n){n.textContent=m;n.classList.remove("hidden");setTimeout(()=>n.classList.add("hidden"),2600);}}};
const extractResponseText=el=>{if(!el)return"";const copy=el.cloneNode(true);copy.querySelector(".msg-meta")?.remove();return copy.innerText.trim();};
const copyText=async value=>{if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(value);return;}catch{}}const area=document.createElement("textarea");area.value=value;area.setAttribute("readonly","");area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();const ok=document.execCommand("copy");area.remove();if(!ok)throw new Error("Clipboard access failed. Select and copy the response manually.");};
const getAnswer=i=>extractResponseText(document.querySelectorAll("#messages .message-row .msg.ai")[Math.floor(i/2)]);
const conversation=()=>window.currentConversationId||null;
document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-msg-action]");if(!b)return;
 const action=b.dataset.msgAction,index=Number(b.dataset.index),row=b.closest(".message-row");
 const answer=extractResponseText(row?.querySelector(".msg.ai"))||"";
 if(!answer||!["copy","like","dislike","save","regenerate","read","share","report","note","flashcards","quiz","simple","detail"].includes(action))return;
 e.preventDefault();e.stopImmediatePropagation();
 b.disabled=true;
 try{
  if(action==="copy"){
   await copyText(answer);
   const originalIcon=b.innerHTML;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
   b.dataset.tooltip="Copied";b.classList.add("is-copied");
   clearTimeout(b._tooltipTimer);b._tooltipTimer=setTimeout(()=>{b.dataset.tooltip="Copy";b.innerHTML=originalIcon;b.classList.remove("is-copied");},1400);
   toast("Response copied.");
  }
  if(action==="like"||action==="dislike"){
   const feedbackKey="concord_feedback_"+(conversation()||"new")+"_"+index,wasSelected=b.getAttribute("aria-pressed")==="true",rating=wasSelected?"none":action;
   await call("/responses/feedback",{conversationId:conversation(),messageIndex:index,rating,reason:""});
   if(wasSelected)localStorage.removeItem(feedbackKey);else localStorage.setItem(feedbackKey,action);
   row.querySelectorAll('[data-msg-action="like"],[data-msg-action="dislike"]').forEach(x=>x.setAttribute("aria-pressed",String(!wasSelected&&x.dataset.msgAction===action)));
   toast("Thank you for your feedback.");
  }
  if(action==="save"){
   const data=await call("/responses/list",{});
   const existing=(data.responses||[]).find(x=>String(x.conversation_id||"")===String(conversation()||"")&&x.content===answer);
   if(existing){await call("/responses/remove",{id:existing.id});b.setAttribute("aria-pressed","false");toast("Removed from your saved responses.");}
   else{const saved=await call("/responses/save",{conversationId:conversation(),title:"Saved CONCORD response",content:answer,notes:"",tags:["General"]});b.setAttribute("aria-pressed","true");b.dataset.savedId=saved.id||"";toast("Saved to your CONCORD collection.");}
   localStorage.setItem("concord_saved_"+(conversation()||"new")+"_"+index,existing?"":"1");
  }
  if(action==="regenerate"){
   if(!conversation())throw new Error("Save this conversation before regenerating its response.");
   const originalLabel=b.dataset.tooltip;b.dataset.tooltip="Regenerating…";
   const result=await call("/chat/regenerate",{conversationId:conversation(),messageIndex:index,level:document.querySelector("#explanationLevel")?.value||"examination-focused"});
   if(!Array.isArray(activeChat)||!activeChat[index]||activeChat[index].role!=="assistant")throw new Error("The response view changed. Reopen the conversation to see the updated answer.");
   activeChat[index].content=result.answer;renderMessages();toast("Response regenerated.");
  }
  if(action==="read"){if(!("speechSynthesis"in window))throw new Error("Read aloud is unavailable in this browser.");speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(answer);u.rate=1;speechSynthesis.speak(u);}
  if(action==="share"){if(navigator.share)await navigator.share({title:"CONCORD AI response",text:answer});else{await navigator.clipboard.writeText(answer);toast("Response copied for sharing.");}}
  if(action==="report"){const reason=window.prompt("Briefly describe the issue with this response:","");if(reason!==null){await call("/responses/report",{conversationId:conversation(),messageIndex:index,reason});toast("Report submitted.");}}
  if(action==="note"){const title=window.prompt("Note title","Learning note")||"Learning note";await call("/responses/save",{conversationId:conversation(),title,content:answer,notes:"Created from an AI response",tags:["note"]});toast("Added to your saved notes.");}
  if(action==="flashcards"||action==="quiz"||action==="simple"||action==="detail"){
   const prompts={flashcards:"Create 8 concise question-and-answer flashcards from this explanation. Keep every answer accurate.",quiz:"Create a 5-question multiple-choice quiz based only on this explanation. Give the answer key and explanations after the questions.",simple:"Explain the same topic more simply for a beginner, using a short example.",detail:"Expand this explanation with more depth, examples, and important exceptions."};
   const input=document.querySelector("#chatInput");if(!input)throw new Error("Open the chat to use this action.");input.value=prompts[action]+"\n\n"+answer;document.querySelector("#chatForm")?.requestSubmit();
  }
 }catch(err){toast(err.message||"Action failed.");}
 finally{b.disabled=false;}
},true);;

let concordSavedSyncKey="";
let concordSavedSyncBusy=false;
async function syncResponseToolbar(){
 const rows=[...document.querySelectorAll("#messages .message-row")];
 rows.forEach(row=>{
  const buttons=row.querySelectorAll(".message-actions [data-msg-action]"),ai=row.querySelector(".msg.ai");if(!buttons.length||!ai)return;
  const index=Number(buttons[0].dataset.index),key="concord_feedback_"+(conversation()||"new")+"_"+index,rating=localStorage.getItem(key);
  buttons.forEach(btn=>{
   if(btn.dataset.msgAction==="like"||btn.dataset.msgAction==="dislike")btn.setAttribute("aria-pressed",String(btn.dataset.msgAction===rating));
   if(btn.dataset.msgAction==="save")btn.setAttribute("aria-pressed",localStorage.getItem("concord_saved_"+(conversation()||"new")+"_"+index)==="1");
  });
 });
 const cid=conversation(),tokenValue=token();
 const syncKey=cid+"|"+rows.length;
 if(!cid||!tokenValue||concordSavedSyncBusy||concordSavedSyncKey===syncKey||!rows.length)return;
 concordSavedSyncBusy=true;
 try{
  const data=await call("/responses/list",{});
  const saved=data.responses||[];
  const feedbackData=await call("/responses/feedback/list",{conversationId:cid});
  const feedbackMap=new Map((feedbackData.feedback||[]).map(x=>[Number(x.message_index),x.rating]));
  rows.forEach(row=>{
   const button=row.querySelector('[data-msg-action="save"]'),ai=row.querySelector(".msg.ai");if(!button||!ai)return;
   const index=Number(button.dataset.index),exists=saved.some(item=>String(item.conversation_id||"")===String(cid)&&item.content===extractResponseText(ai)),rating=feedbackMap.get(index);
   button.setAttribute("aria-pressed",String(exists));
   row.querySelectorAll('[data-msg-action="like"],[data-msg-action="dislike"]').forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.msgAction===rating)));
   localStorage.setItem("concord_saved_"+cid+"_"+index,exists?"1":"");
  });
  concordSavedSyncKey=syncKey;
 }catch(err){console.warn("Could not sync saved response states",err.message);}
 finally{concordSavedSyncBusy=false;}
}
let concordToolbarSyncTimer;
new MutationObserver(()=>{clearTimeout(concordToolbarSyncTimer);concordToolbarSyncTimer=setTimeout(syncResponseToolbar,100);}).observe(document.body,{childList:true,subtree:true});
const langs=["Auto-detect","English","Yoruba","Hausa","Igbo","Nigerian Pidgin","French","Spanish","Portuguese","German","Arabic","Chinese","Japanese","Korean","Swahili","Hindi"];
function addTranslationPanel(){
 const host=document.querySelector("#dictionaryContent");if(!host||document.querySelector("#concordTranslationPanel"))return;
 const panel=document.createElement("section");panel.id="concordTranslationPanel";panel.className="concord-language-panel";
 panel.innerHTML='<h2>Multilingual Translation Centre</h2><p>Translate words, phrases and longer text. AI-generated translations may be ambiguous; check the context and regional usage.</p><div class="concord-language-grid"><label>Translate from<select id="concordFrom">'+langs.map((x,i)=>'<option value="'+(i===0?"auto":x)+'">'+x+'</option>').join("")+'</select></label><label>Translate to<select id="concordTo">'+langs.slice(1).map(x=>'<option value="'+x+'" '+(x==="Yoruba"?"selected":"")+'>'+x+'</option>').join("")+'</select></label></div><label style="display:block;margin-top:12px">Text to translate<textarea id="concordTranslateInput" placeholder="Enter a word, sentence, phrase or paragraph…"></textarea></label><div class="concord-language-actions"><button class="btn btn-orange" id="concordTranslate">Translate</button><button class="btn btn-light" id="concordSwap">Swap languages</button><button class="btn btn-light" id="concordSpeakTranslation">Listen</button><button class="btn btn-light" id="concordCopyTranslation">Copy</button></div><div id="concordTranslationResult" class="concord-language-result" aria-live="polite">Your translation will appear here.</div><div class="concord-practice-status" id="concordTranslationMeta"></div><hr style="border:0;border-top:1px solid var(--line);margin:22px 0"><h2>Speech transcription</h2><p>Use browser speech recognition when supported. This converts speech to text; it does not score pronunciation accuracy.</p><div class="concord-language-actions"><button class="btn btn-light" id="concordStartSpeech">Start microphone</button><button class="btn btn-light" id="concordStopSpeech">Stop</button></div><textarea id="concordSpeechText" placeholder="Your speech transcription appears here…" style="width:100%;min-height:90px;margin-top:10px"></textarea><div class="concord-practice-status" id="concordSpeechStatus">Microphone access is requested only when you start recording.</div>';
 host.appendChild(panel);
}
document.addEventListener("click",async e=>{
 if(e.target.id==="concordTranslate"){const input=document.querySelector("#concordTranslateInput"),out=document.querySelector("#concordTranslationResult"),meta=document.querySelector("#concordTranslationMeta");if(!input.value.trim())return;out.textContent="Translating…";try{const d=await call("/dictionary/translate",{text:input.value,source:document.querySelector("#concordFrom").value,target:document.querySelector("#concordTo").value});out.textContent=d.translation?.natural||d.translation?.translatedText||"No translation returned.";meta.textContent=(d.translation?.literal?"Literal: "+d.translation.literal+" · ":"")+(d.translation?.notes||"AI translation; verify idioms and regional expressions in context.");}catch(err){out.textContent=err.message;}}
 if(e.target.id==="concordSwap"){const a=document.querySelector("#concordFrom"),b=document.querySelector("#concordTo");if(a.value==="auto"){toast("Choose a source language before swapping.");return;}const v=a.value;a.value=b.value;b.value=v;}
 if(e.target.id==="concordSpeakTranslation"){const text=document.querySelector("#concordTranslationResult").innerText;if(!text||text==="Your translation will appear here.")return;if(!("speechSynthesis"in window)){toast("Speech synthesis is unavailable.");return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);const target=document.querySelector("#concordTo").value;const map={"English":"en-US","Yoruba":"yo-NG","Hausa":"ha-NG","Igbo":"ig-NG","French":"fr-FR","Spanish":"es-ES","Arabic":"ar","Chinese":"zh-CN","Japanese":"ja-JP","Korean":"ko-KR","Swahili":"sw","Hindi":"hi-IN"};u.lang=map[target]||"en-US";speechSynthesis.speak(u);}
 if(e.target.id==="concordCopyTranslation"){const text=document.querySelector("#concordTranslationResult").innerText;try{await navigator.clipboard.writeText(text);toast("Translation copied.");}catch{toast("Clipboard unavailable.");}}
 if(e.target.id==="concordStartSpeech"){const status=document.querySelector("#concordSpeechStatus"),out=document.querySelector("#concordSpeechText"),SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){status.textContent="Speech recognition is not supported in this browser.";return;}const rec=new SR();rec.lang="en-NG";rec.interimResults=true;rec.continuous=true;rec.onstart=()=>status.textContent="Listening… Speak clearly.";rec.onerror=e=>status.textContent="Microphone error: "+e.error;rec.onresult=e=>{let text="";for(let i=0;i<e.results.length;i++)text+=e.results[i][0].transcript+(e.results[i].isFinal?" ":"");out.value=text;};rec.onend=()=>status.textContent="Recording stopped. Transcription is ready to edit.";window.concordSpeechRecognition=rec;rec.start();}
 if(e.target.id==="concordStopSpeech"){window.concordSpeechRecognition?.stop();}
});
const observer=new MutationObserver(()=>{if(document.querySelector('[data-view="dictionary"].active'))addTranslationPanel();});
observer.observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",e=>{if(e.target.closest('[data-view="dictionary"]'))setTimeout(addTranslationPanel,60);});

function installSavedCollection(){
 const side=document.querySelector(".sidebar");if(!side||document.querySelector("#concordSavedCollectionBtn"))return;
 const btn=document.createElement("button");btn.id="concordSavedCollectionBtn";btn.className="side-link";btn.type="button";btn.textContent="▤  Saved responses";side.appendChild(btn);
 btn.addEventListener("click",openSavedCollection);
}
async function openSavedCollection(){
 let modal=document.querySelector("#concordSavedCollectionModal");
 if(!modal){modal=document.createElement("div");modal.id="concordSavedCollectionModal";modal.style.cssText="position:fixed;inset:0;z-index:9999;background:#020817bb;display:grid;place-items:center;padding:16px";
 modal.innerHTML='<section style="width:min(850px,100%);max-height:88vh;overflow:auto;background:var(--white,#111a2d);color:var(--ink,#f5f7ff);border:1px solid var(--line,#26344d);border-radius:18px;padding:20px"><header style="display:flex;justify-content:space-between;gap:12px;align-items:center"><div><h2 style="margin:0">My saved responses</h2><p style="margin:5px 0;color:var(--muted)">Your personal learning collection</p></div><button id="concordSavedClose" class="btn btn-light">Close</button></header><input id="concordSavedSearch" placeholder="Search saved responses…" style="width:100%;padding:12px;border:1px solid var(--line);border-radius:10px;background:transparent;color:inherit;margin:12px 0"><div id="concordSavedList">Loading your collection…</div></section>';
 document.body.appendChild(modal);modal.addEventListener("click",e=>{if(e.target===modal||e.target.id==="concordSavedClose")modal.remove();});}
 const list=modal.querySelector("#concordSavedList");
 try{const data=await call("/responses/list",{});const items=data.responses||[];const render=(filter="")=>{const rows=items.filter(x=>(x.title+" "+x.content+" "+x.notes+" "+(x.tags||[]).join(" ")).toLowerCase().includes(filter.toLowerCase()));list.innerHTML=rows.length?rows.map(x=>'<article style="border:1px solid var(--line);border-radius:12px;padding:14px;margin:10px 0"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>'+esc(x.title)+'</b><span style="font-size:11px;color:var(--muted)">'+esc((x.tags||[]).join(", ")||"General")+'</span></div><p style="white-space:pre-wrap;max-height:130px;overflow:auto;font-size:13px;line-height:1.6">'+esc(x.content.slice(0,1800))+'</p><p style="font-size:12px;color:var(--muted)">'+esc(x.notes||"No personal note")+'</p><div style="display:flex;gap:7px;flex-wrap:wrap"><button class="btn btn-light" data-saved-edit="'+x.id+'">Edit title / notes</button><button class="btn btn-light" data-saved-copy="'+x.id+'">Copy</button><button class="btn btn-light" data-saved-remove="'+x.id+'">Remove</button></div></article>').join(""):'<p style="color:var(--muted)">No saved responses found.</p>';};
 render();modal.querySelector("#concordSavedSearch").oninput=e=>render(e.target.value);
 modal.querySelector("#concordSavedList").onclick=async e=>{const id=e.target.dataset.savedEdit||e.target.dataset.savedCopy||e.target.dataset.savedRemove;if(!id)return;const item=items.find(x=>x.id===id);if(!item)return;try{if(e.target.dataset.savedCopy){await navigator.clipboard.writeText(item.content);toast("Saved response copied.");}if(e.target.dataset.savedRemove){if(!confirm("Remove this saved response?"))return;await call("/responses/remove",{id});items.splice(items.indexOf(item),1);render(modal.querySelector("#concordSavedSearch").value);toast("Removed from your collection.");}if(e.target.dataset.savedEdit){const title=prompt("Update title",item.title);if(title===null)return;const notes=prompt("Update personal notes",item.notes||"");if(notes===null)return;const folder=prompt("Collection folder",item.tags?.[0]||"General")||"General";await call("/responses/update",{id,title,notes,tags:[folder]});item.title=title;item.notes=notes;item.tags=[folder];render(modal.querySelector("#concordSavedSearch").value);toast("Saved response updated.");}}catch(err){toast(err.message);}};
 }catch(err){list.textContent=err.message;}
}
const sideObserver=new MutationObserver(installSavedCollection);sideObserver.observe(document.body,{childList:true,subtree:true});

function esc(v){return String(v||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
})();
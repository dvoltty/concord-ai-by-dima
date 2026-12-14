const { chromium } = require("playwright");
(async () => {
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];
 await page.addInitScript(()=>{window.__globalScriptErrors=[];window.addEventListener("error",e=>window.__globalScriptErrors.push({message:e.message,filename:e.filename,line:e.lineno,column:e.colno}));});
 const health=await page.request.get("https://concord-ai-api.dvoltty.workers.dev/health",{timeout:30000});
 if(!health.ok())throw new Error("CONCORD API health endpoint returned HTTP "+health.status());
 const healthData=await health.json();
 if(!healthData.ok||!Object.values(healthData.providers||{}).some(Boolean))throw new Error("CONCORD API is reachable but no AI provider is configured.");
 const authCheck=await page.request.post("https://concord-ai-api.dvoltty.workers.dev/api/chat",{data:{message:"smoke test"}});
 if(authCheck.status()!==401)throw new Error("Chat API authentication check expected HTTP 401, received "+authCheck.status());
 console.log("API PASS: health endpoint and protected chat route respond; configured provider flags: "+JSON.stringify(healthData.providers));
 page.on("pageerror",e=>errors.push(e.stack||e.message));
 page.on("console",m=>{if(m.type()==="error"&&!/tawk\\.to/i.test((m.location().url||"")+" "+m.text()))errors.push(m.text()+" @ "+JSON.stringify(m.location()));});
 try{
  await page.goto("https://dvoltty.github.io/concord-ai-by-dima/?smoke="+Date.now(),{waitUntil:"domcontentloaded",timeout:60000});
  await page.waitForTimeout(6000);
  await page.locator('#publicActions [data-view="signin"]').click();
  await page.waitForTimeout(1000);
  if(!(await page.locator("#concordAuthForm").count())){const state=await page.evaluate(()=>({showType:typeof show,windowShow:typeof window.show,view:typeof currentView!=="undefined"?currentView:null,authText:document.querySelector("#authPage")?.innerText||"",scriptErrors:window.__globalScriptErrors||[],scripts:Array.from(document.scripts).map(x=>({src:x.src,type:x.type,inlineLength:x.src?0:x.textContent.length,head:x.src?"":x.textContent.slice(0,35)})),bodyText:document.body.innerText.slice(0,1200)}));throw new Error("Sign-in view did not render. Browser errors: "+errors.join(" | ")+" State: "+JSON.stringify(state));}
  await page.waitForSelector("#concordAuthForm");
  await page.locator("#switchSignup").click();
  await page.waitForSelector("#concordAuthForm");
  await page.locator("#switchLogin").click();
  await page.waitForSelector("#concordAuthForm");
  // Simulate an authenticated account in the real page runtime so we can exercise the signed-in UI without using a customer's credentials.
  await page.evaluate(()=>{currentUser={name:"Browser Test",email:"browser-test@example.invalid",focus:"JAMB / UTME"};localStorage.setItem("concord_token","browser-smoke-token");conversations=[];activeChat=[];window.currentConversationId=null;show("dashboard");});
  await page.waitForSelector("#appPage .ca-prompt-card");
  // Verify remembered sessions survive a reload and restore the signed-in workspace.
  await page.route("https://concord-ai-api.dvoltty.workers.dev/api/auth/me",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({user:{name:"Browser Test",email:"browser-test@example.invalid",focus:"JAMB / UTME"}})}));
  await page.route("https://concord-ai-api.dvoltty.workers.dev/api/conversations",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({conversations:[]})}));
  await page.evaluate(()=>restoreSession());
  await page.waitForFunction(()=>currentView==="dashboard");
  if(!(await page.locator("body").evaluate(el=>el.classList.contains("concord-app-active"))))throw new Error("Remembered session did not restore workspace layout.");
  if(!(await page.locator("body").evaluate(el=>el.classList.contains("concord-app-active"))))throw new Error("Signed-in workspace did not activate its layout theme.");
  const appBg=await page.locator("#appPage .mainpanel").evaluate(el=>getComputedStyle(el).backgroundColor);
  if(appBg!=="rgb(11, 18, 32)")throw new Error("Signed-in workspace is not using the dark theme: "+appBg);
  const assertView=async view=>{
   await page.waitForFunction(expected=>typeof currentView!=="undefined"&&currentView===expected,view);
   await page.waitForTimeout(150);
   if(!(await page.locator("#appPage").isVisible()))throw new Error("Workspace hidden after navigating to "+view);
  };
  await page.locator('#appPage .ca-nav-heading[title="MAIN WORKSPACE"]').click();
  await page.locator('#appPage [data-nav-id="recent-conversations"]').click();await assertView("history");
  await page.locator('#appPage .ca-nav-heading[title="PERSONAL"]').click();
  await page.locator('#appPage [data-nav-id="my-progress"]').click();await assertView("dashboard");
  await page.locator('#appPage [data-nav-id="settings"]').click();await assertView("profile");
  await page.locator("#caProfile").click();await assertView("profile");
  await page.locator("#caNewChat").evaluate(el=>el.click());await assertView("chat");
  if(!(await page.locator("#chatInput").isVisible())||!(await page.locator("#sendBtn").isVisible()))throw new Error("Chat composer or send button is not visible.");
  const composerBox=await page.locator("#chatForm").boundingBox();
  if(!composerBox||composerBox.y+composerBox.height>900||composerBox.y<0)throw new Error("Chat composer is outside the visible browser viewport: "+JSON.stringify(composerBox));
  await page.evaluate(()=>{activeChat=Array.from({length:35},(_,i)=>({role:i%2?"assistant":"user",content:"Scroll verification message "+i+" with enough text to occupy several lines. ".repeat(4)}));renderMessages();});
  const scrollState=await page.locator("#messages").evaluate(el=>({scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,scrollTop:el.scrollTop}));
  if(scrollState.scrollHeight<=scrollState.clientHeight)throw new Error("Chat history does not provide its own scrollable region.");
  if(scrollState.scrollTop+scrollState.clientHeight<scrollState.scrollHeight-10)throw new Error("Chat history did not automatically scroll to the newest message.");
  await page.evaluate(()=>{activeChat=[];renderMessages();});
  await page.locator("#caSearchBtn").click();
  if(!(await page.locator(".ca-sidebar-search").evaluate(el=>document.activeElement===el)))throw new Error("Workspace search button did not focus search.");
  await page.locator("#caAppearance").click();
  if(!(await page.locator("#caAppearanceMenu").evaluate(el=>el.classList.contains("open"))))throw new Error("Appearance menu did not open.");
  await page.locator('#caAppearanceMenu [data-appearance="light"]').click();
  if(!(await page.locator("body").evaluate(el=>el.classList.contains("light-theme"))))throw new Error("Light appearance did not apply.");
  await page.locator('#appPage [data-nav-id="my-progress"]').click();await assertView("dashboard");
  await page.locator("#appPage .ca-prompt-card").first().click();await assertView("chat");
  if(!(await page.locator("#chatInput").inputValue()).includes("Teach me a topic"))throw new Error("Dashboard learning card did not populate the chat composer.");
  await page.route("https://concord-ai-api.dvoltty.workers.dev/api/chat",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({answer:"Browser test reply: chat sending works.",conversationId:"browser-smoke-chat",userMessageId:"browser-user-1",assistantMessageId:"browser-assistant-1"})}));
  await page.locator("#chatInput").fill("Please test sending a new chat message.");
  if(await page.locator("#sendBtn").isDisabled())throw new Error("Send button stayed disabled after typing a message.");
  await page.locator("#sendBtn").click();
  await page.waitForFunction(()=>document.querySelector("#messages")?.innerText.includes("Browser test reply: chat sending works."),{timeout:10000});
  if(!(await page.locator("#messages").innerText()).includes("Please test sending a new chat message."))throw new Error("Submitted user message was not added to the conversation.");

  await page.evaluate(()=>{activeChat=[{role:"assistant",content:"CONCORD PDF smoke test answer."},{role:"user",content:"Attached image",image:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jYuoAAAAASUVORK5CYII="},{role:"assistant",content:"Here is an image: ![sample](https://example.com/sample.png)"}];renderMessages();});
  if(!(await page.locator('[data-msg-action="pdf"]').count()))throw new Error("Assistant PDF export action is missing.");
  if(!(await page.locator("#messages .message-image").count()))throw new Error("Attached image preview is missing.");
  if(!(await page.locator("#messages .msg img:not(.message-image)").count()))throw new Error("Inline assistant images are not rendered.");
  const downloadPromise=page.waitForEvent("download");
  await page.locator('[data-msg-action="pdf"]').first().click();
  const pdfDownload=await downloadPromise;
  if(!pdfDownload.suggestedFilename().endsWith(".pdf"))throw new Error("PDF export did not produce a PDF download.");
  if(errors.length)throw new Error("JavaScript errors: "+errors.join(" | "));
  console.log("PASS: signed-in dashboard navigation, profile, new chat, search, appearance, learning cards, and composer.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

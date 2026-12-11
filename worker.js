const cors={"Access-Control-Allow-Origin":"https://dvoltty.github.io","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization","Vary":"Origin"};
const json=(v,s=200)=>new Response(JSON.stringify(v),{status:s,headers:{...cors,"Content-Type":"application/json"}});
const enc=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""),random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
async function hash(p,s){const salt=new Uint8Array(s.match(/.{2}/g).map(x=>parseInt(x,16))),k=await crypto.subtle.importKey("raw",enc.encode(p),"PBKDF2",false,["deriveBits"]);return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"},k,256));}
async function init(db){
 await db.prepare("CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,password_salt TEXT NOT NULL,focus TEXT DEFAULT 'Secondary school',created_at TEXT NOT NULL)").run();
 await db.prepare("CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY,user_id TEXT NOT NULL,created_at TEXT NOT NULL,expires_at TEXT NOT NULL)").run();
 await db.prepare("CREATE TABLE IF NOT EXISTS conversations (id TEXT PRIMARY KEY,user_id TEXT NOT NULL,title TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE)").run();
 await db.prepare("CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY,conversation_id TEXT NOT NULL,user_id TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('user','assistant')),content TEXT NOT NULL,created_at TEXT NOT NULL,FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE)").run();
}
async function auth(req,db){const t=(req.headers.get("Authorization")||"").replace("Bearer ","");return t?db.prepare("SELECT u.id,u.name,u.email,u.focus FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires_at>?").bind(t,new Date().toISOString()).first():null;}
function imageParts(dataUrl){const m=dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);return m?{mime:m[1],data:m[2]}:null;}
function cleanConversationRows(rows){const out=[];for(let i=0;i<rows.length;){if(out.length&&rows[i].role===out[0].role&&rows[i].content===out[0].content){let j=0;while(j<out.length&&i+j<rows.length&&rows[i+j].role===out[j].role&&rows[i+j].content===out[j].content)j++;if(j===out.length){i+=j;continue;}}out.push(rows[i]);i++;}return out;}
async function askProvider(provider,history,image,env){
 const last=history[history.length-1];const prompt=last.content;
 if(provider==="workers-ai"){
  if(!env.AI)return {error:"Cloudflare Workers AI binding is not configured."};
  // Use a currently supported GPT-OSS model; the previous Llama 3.1 model was deprecated.
  const model="@cf/openai/gpt-oss-20b";
  const r=await env.AI.run(model,{messages:history.map(m=>({role:m.role,content:m.content})),max_tokens:2048});
  const answer=r?.response||r?.result?.response||r?.choices?.[0]?.message?.content;
  if(r?.errors?.length||r?.success===false)return {error:r.errors.map(x=>x.message||String(x)).join("; ")||"Cloudflare AI returned an unsuccessful response."};
  if(typeof answer!=="string"||!answer.trim())return {error:"Cloudflare AI returned an empty response: "+JSON.stringify(r).slice(0,500)};
  return {answer,model,provider};
 }
 if(provider==="gemini"){
  if(!env.GEMINI_API_KEY)return {error:"GEMINI_API_KEY is not configured in Worker secrets."};
  const model="gemini-2.5-flash";
  const contents=history.map((m,i)=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content},...(i===history.length-1&&image?[{inlineData:{mimeType:image.mime,data:image.data}}]:[])]}));
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents,generationConfig:{temperature:.7,maxOutputTokens:2048}})});
  const d=await r.json();if(!r.ok)return {error:d.error?.message||"Gemini request failed."};
  return {answer:(d.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("\n"),model,provider};
 }
 const config={
  groq:{key:env.GROQ_API_KEY,url:"https://api.groq.com/openai/v1/chat/completions",model:image?"qwen/qwen3.8-27b":"openai/gpt-oss-120b"},
  openrouter:{key:env.OPENROUTER_API_KEY,url:"https://openrouter.ai/api/v1/chat/completions",model:"openrouter/free"},
  nvidia:{key:env.NVIDIA_API_KEY,url:"https://integrate.api.nvidia.com/v1/chat/completions",model:"meta/llama-3.3-70b-instruct"},
  sambanova:{key:env.SAMBANOVA_API_KEY,url:"https://api.sambanova.ai/v1/chat/completions",model:"Meta-Llama-3.3-70B-Instruct"},
  cohere:{key:env.COHERE_API_KEY,url:"https://api.cohere.com/v2/chat",model:"command-r-08-2024"}
 }[provider];
 if(!config)return {error:"Choose a supported AI provider."};
 if(!config.key)return {error:provider.toUpperCase()+" API key is not configured in Worker secrets."};
 if(image&&provider==="cohere")return {error:"Cohere text chat is enabled here; choose Gemini or Groq for image understanding."};
 if(provider==="cohere"){
  const r=await fetch(config.url,{method:"POST",headers:{"Authorization":"Bearer "+config.key,"Content-Type":"application/json"},body:JSON.stringify({model:config.model,messages:history.map(m=>({role:m.role==="assistant"?"assistant":"user",content:m.content})),temperature:.7,max_tokens:2048})});
  const d=await r.json();if(!r.ok)return {error:d.message||"Cohere request failed."};
  return {answer:(d.message?.content||[]).map(x=>x.text||"").join("\n"),model:config.model,provider};
 }
 const messages=history.map((m,i)=>({role:m.role,content:(i===history.length-1&&image)?[{type:"text",text:m.content},{type:"image_url",image_url:{url:"data:"+image.mime+";base64,"+image.data}}]:m.content}));
 const r=await fetch(config.url,{method:"POST",headers:{"Authorization":"Bearer "+config.key,"Content-Type":"application/json"},body:JSON.stringify({model:config.model,messages,temperature:.7,max_tokens:2048})});
 const d=await r.json();if(!r.ok)return {error:d.error?.message||d.message||provider+" request failed."};
 return {answer:d.choices?.[0]?.message?.content||"",model:config.model,provider};
}
async function askAutomatically(history,image,env){
 const order=image?["gemini","groq","openrouter","nvidia","sambanova"]:["groq","workers-ai","gemini","openrouter","nvidia","sambanova","cohere"];
 const ready={groq:!!env.GROQ_API_KEY,gemini:!!env.GEMINI_API_KEY,openrouter:!!env.OPENROUTER_API_KEY,"workers-ai":!!env.AI,nvidia:!!env.NVIDIA_API_KEY,sambanova:!!env.SAMBANOVA_API_KEY,cohere:!!env.COHERE_API_KEY};
 const failures=[];
 for(const provider of order){
  if(!ready[provider])continue;
  try{const result=await askProvider(provider,history,image,env);if(result.answer&&result.answer.trim())return result;failures.push(provider+": "+(result.error||"empty response"));}
  catch(e){failures.push(provider+": "+String(e?.message||e));}
 }
 return {error:failures.length?"CONCORD tried its available AI services but none completed the request. "+failures.join(" | "):"CONCORD AI is not fully connected yet. Add the provider API keys in Cloudflare Worker secrets, or use the configured Cloudflare AI service."};
}
export default {async fetch(req,env){if(req.method==="OPTIONS")return new Response(null,{headers:cors});const u=new URL(req.url);if(u.pathname==="/health")return json({ok:true,providers:{groq:!!env.GROQ_API_KEY,gemini:!!env.GEMINI_API_KEY,openrouter:!!env.OPENROUTER_API_KEY,workersAI:!!env.AI,nvidia:!!env.NVIDIA_API_KEY,cohere:!!env.COHERE_API_KEY,sambanova:!!env.SAMBANOVA_API_KEY}});if(!u.pathname.startsWith("/api/"))return json({error:"Not found"},404);if(!env.DB)return json({error:"Database binding missing"},503);try{await init(env.DB);if(req.method!=="POST")return json({error:"Method not allowed"},405);const b=await req.json();
if(u.pathname==="/api/auth/signup"){const name=String(b.name||"").trim(),email=String(b.email||"").trim().toLowerCase(),pass=String(b.password||""),focus=String(b.focus||"Secondary school");if(!name||!email||pass.length<8)return json({error:"Enter your name, email and a password of at least 8 characters."},400);if(await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first())return json({error:"Email already registered."},409);const id=crypto.randomUUID(),salt=random(16),ph=await hash(pass,salt),now=new Date().toISOString(),token=random(32);await env.DB.prepare("INSERT INTO users(id,name,email,password_hash,password_salt,focus,created_at) VALUES(?,?,?,?,?,?,?)").bind(id,name,email,ph,salt,focus,now).run();await env.DB.prepare("INSERT INTO sessions(token,user_id,created_at,expires_at) VALUES(?,?,?,?)").bind(token,id,now,new Date(Date.now()+2592000000).toISOString()).run();return json({token,user:{id,name,email,focus}});}
if(u.pathname==="/api/auth/login"){const email=String(b.email||"").trim().toLowerCase(),pass=String(b.password||""),x=await env.DB.prepare("SELECT id,name,email,password_hash,password_salt,focus FROM users WHERE email=?").bind(email).first();if(!x||await hash(pass,x.password_salt)!==x.password_hash)return json({error:"Email or password is incorrect."},401);const token=random(32),now=new Date().toISOString();await env.DB.prepare("INSERT INTO sessions(token,user_id,created_at,expires_at) VALUES(?,?,?,?)").bind(token,x.id,now,new Date(Date.now()+2592000000).toISOString()).run();return json({token,user:{id:x.id,name:x.name,email:x.email,focus:x.focus}});}
if(u.pathname==="/api/auth/me"){const user=await auth(req,env.DB);if(!user)return json({error:"Please sign in again."},401);return json({user});}
if(u.pathname==="/api/auth/forgot-password")return json({error:"Password recovery needs an email delivery service. Contact the administrator."},501);
if(u.pathname==="/api/chat"){const user=await auth(req,env.DB);if(!user)return json({error:"Please sign in again."},401);const message=String(b.message||"").trim(),rawImage=b.image?.dataUrl,image=rawImage?imageParts(rawImage):null;if(!message&&!image)return json({error:"Enter a prompt or attach an image."},400);if(rawImage&&!image)return json({error:"Use a PNG, JPG or WebP image."},400);if(rawImage&&rawImage.length>20*1024*1024)return json({error:"Image must be under 15 MB."},400);const cid=String(b.conversationId||crypto.randomUUID());const existing=await env.DB.prepare("SELECT id FROM conversations WHERE id=? AND user_id=?").bind(cid,user.id).first();if(b.conversationId&&!existing)return json({error:"This conversation was not found in your account. Please start a new chat."},404);const prior=existing?await env.DB.prepare("SELECT role,content FROM messages WHERE conversation_id=? AND user_id=? ORDER BY rowid ASC").bind(cid,user.id).all():{results:[]};const history=cleanConversationRows(prior.results||[]).slice(-12).filter(m=>["user","assistant"].includes(m.role)).map(m=>({role:m.role,content:m.content}));const prompt=message||"Please analyse the attached image.";history.push({role:"user",content:prompt});const result=await askAutomatically(history,image,env);if(result.error)return json({error:result.error},503);if(!result.answer)return json({error:"The selected AI provider returned an empty answer."},502);const now=new Date().toISOString();if(!existing)await env.DB.prepare("INSERT INTO conversations(id,user_id,title,created_at,updated_at) VALUES(?,?,?,?,?)").bind(cid,user.id,prompt.slice(0,80)||"Image question",now,now).run();else await env.DB.prepare("UPDATE conversations SET updated_at=? WHERE id=? AND user_id=?").bind(now,cid,user.id).run();await env.DB.prepare("INSERT INTO messages(id,conversation_id,user_id,role,content,created_at) VALUES(?,?,?,?,?,?)").bind(crypto.randomUUID(),cid,user.id,"user",prompt+(image?" [Image attached]":""),now).run();await env.DB.prepare("INSERT INTO messages(id,conversation_id,user_id,role,content,created_at) VALUES(?,?,?,?,?,?)").bind(crypto.randomUUID(),cid,user.id,"assistant",result.answer,now).run();return json({answer:result.answer,conversationId:cid,mode:image?"vision":"text"});}
if(u.pathname==="/api/conversations"||u.pathname==="/api/conversations/list"){const user=await auth(req,env.DB);if(!user)return json({error:"Please sign in again."},401);const r=await env.DB.prepare("SELECT id,title,created_at,updated_at FROM conversations WHERE user_id=? ORDER BY updated_at DESC LIMIT 100").bind(user.id).all();return json({conversations:r.results||[]});}
if(u.pathname==="/api/conversations/get"){const user=await auth(req,env.DB);if(!user)return json({error:"Please sign in again."},401);const cid=String(b.conversationId||"");if(!cid)return json({error:"Conversation ID is required."},400);const c=await env.DB.prepare("SELECT id,title,created_at,updated_at FROM conversations WHERE id=? AND user_id=?").bind(cid,user.id).first();if(!c)return json({error:"Conversation not found."},404);const r=await env.DB.prepare("SELECT role,content,created_at FROM messages WHERE conversation_id=? AND user_id=? ORDER BY rowid ASC").bind(cid,user.id).all();const messages=cleanConversationRows(r.results||[]).map(m=>({role:m.role,content:m.content,created_at:m.created_at}));return json({conversation:c,messages});}return json({error:"Unknown API route"},404);}catch(e){const reference=crypto.randomUUID();console.error("CONCORD AI API failure",{path:u.pathname,reference,error:String(e),stack:e&&e.stack?String(e.stack):""});return json({error:"The service could not complete this request. Please try again. Reference: "+reference},500);}}};
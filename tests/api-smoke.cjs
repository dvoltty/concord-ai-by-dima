(async () => {
 const base="https://concord-ai-api.dvoltty.workers.dev";
 const healthResponse=await fetch(base+"/health",{signal:AbortSignal.timeout(20000)});
 if(!healthResponse.ok)throw new Error("Health endpoint returned HTTP "+healthResponse.status);
 const health=await healthResponse.json();
 if(!health.ok)throw new Error("Health endpoint did not report ok=true");
 const configured=Object.entries(health.providers||{}).filter(([,enabled])=>enabled).map(([name])=>name);
 if(!configured.length)throw new Error("No AI provider is configured.");
 const chatResponse=await fetch(base+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:"health check"})});
 if(chatResponse.status!==401)throw new Error("Protected chat route returned HTTP "+chatResponse.status+" instead of 401.");
 console.log("PASS: API health is OK; configured providers: "+configured.join(", ")+". Chat endpoint is reachable and enforces authentication.");
})().catch(error=>{console.error("API SMOKE TEST FAILED:",error);process.exit(1);});
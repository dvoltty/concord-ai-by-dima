(function () {
  "use strict";
  const API = window.CONCORD_API_BASE || "https://concord-ai-api.dvoltty.workers.dev/api";
  const KEY = "concord_explain_level_v1";
  const valid = ["beginner", "intermediate", "advanced", "examination-focused", "expert-level"];
  const token = () => sessionStorage.getItem("concord_token") || "";
  let serverProfile = null, loadedToken = "";
  async function api(path, body) {
    const response = await fetch(API + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token() },
      body: JSON.stringify(body || {})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Could not save your learning preference.");
    return data;
  }
  async function loadProfile() {
    const currentToken = token();
    if (!currentToken || loadedToken === currentToken) return;
    const data = await api("/learning/profile", { action: "get" });
    serverProfile = data.profile && typeof data.profile === "object" ? data.profile : {};
    loadedToken = currentToken;
  }
  async function savePreference(level) {
    localStorage.setItem(KEY, level);
    if (!token()) return;
    try {
      await loadProfile();
      serverProfile = Object.assign({}, serverProfile || {}, { explanationLevel: level });
      await api("/learning/profile", { action: "save", profile: serverProfile });
    } catch (error) {
      if (typeof window.toast === "function") window.toast("Saved on this device. Account sync will retry when available.");
    }
  }
  async function enhance() {
    const select = document.getElementById("explanationLevel");
    if (!select) return;
    if (!select.querySelector('option[value="expert-level"]')) {
      const option = document.createElement("option");
      option.value = "expert-level"; option.textContent = "Expert-level"; select.appendChild(option);
    }
    if (!select.dataset.explainBound) {
      select.dataset.explainBound = "true";
      select.addEventListener("change", () => savePreference(select.value));
    }
    let saved = localStorage.getItem(KEY);
    try {
      await loadProfile();
      if (serverProfile && valid.includes(serverProfile.explanationLevel)) saved = serverProfile.explanationLevel;
    } catch (_) {}
    if (valid.includes(saved)) select.value = saved;
    if (!valid.includes(select.value)) select.value = "examination-focused";
  }
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; enhance(); });
  };
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", event => {
    if (event.target.closest('[data-view="chat"]')) setTimeout(schedule, 80);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule, { once: true });
  else schedule();
})();
(function () {
  "use strict";
  const $ = (selector, root) => (root || document).querySelector(selector);
  const clean = value => String(value || "").replace(/\s+/g, " ").trim();
  let lastWord = "";
  function context(host) {
    const word = clean($(".dict-word", host)?.textContent);
    const pronunciation = clean($(".dict-pron", host)?.textContent);
    const definition = clean($(".dict-answer p", host)?.textContent);
    const synonyms = clean($(".dict-section:nth-of-type(3)", host)?.innerText);
    const antonyms = clean($(".dict-section:nth-of-type(4)", host)?.innerText);
    return { word, pronunciation, definition, synonyms, antonyms };
  }
  function ask(action, ctx) {
    const intro = "Keep this dictionary word as the context for the current conversation. Word: " + ctx.word +
      (ctx.definition ? ". Meaning from the dictionary entry: " + ctx.definition : "") +
      (ctx.pronunciation ? ". Pronunciation supplied by the entry: " + ctx.pronunciation : "") + ". ";
    const prompts = {
      examples: "Give me five natural example sentences using this word, from simple to more advanced, and explain each briefly.",
      synonyms: "Give me useful synonyms for this word, explain subtle differences and show examples.",
      antonyms: "Give me the antonyms of this word and explain when each opposite is appropriate.",
      quiz: "Test my understanding of this word with five short questions. Ask one at a time and explain my answers.",
      simple: "Explain this word more simply using everyday Nigerian examples. Do not change its meaning.",
      translate: "Help me translate this word. Ask me which target language I want before translating, and explain if there is no exact equivalent."
    };
    const nav = $('.sidebar [data-view="chat"]') || $('[data-view="chat"]');
    if (nav) nav.click();
    setTimeout(() => window.dispatchEvent(new CustomEvent("concord:learning-prompt", {
      detail: { prompt: intro + prompts[action] }
    })), 140);
  }
  function enhance() {
    const host = $("#dictionaryContent");
    if (!host) return;
    const ctx = context(host);
    if (!ctx.word) return;
    lastWord = ctx.word;
    try { localStorage.setItem("concord_last_dictionary_word", lastWord); } catch (_) {}
    const pron = $(".dict-pron", host);
    if (pron && !$(".concord-dict-speaker", pron)) {
      const speaker = document.createElement("button");
      speaker.type = "button"; speaker.className = "concord-dict-speaker";
      speaker.title = "Listen to pronunciation"; speaker.setAttribute("aria-label", "Listen to pronunciation");
      speaker.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M16 9a5 5 0 0 1 0 6m2.5-8.5a9 9 0 0 1 0 11"/></svg>';
      pron.appendChild(speaker);
    }
    const actions = $(".dict-inline-actions", host);
    if (actions && !$(".concord-dict-context-actions", host)) {
      const row = document.createElement("div");
      row.className = "concord-dict-context-actions";
      const buttons = [
        ["examples", "More examples"], ["synonyms", "Synonyms"], ["antonyms", "Antonyms"],
        ["quiz", "Test me"], ["simple", "Explain simply"], ["translate", "Translate"]
      ];
      buttons.forEach(([action, label]) => {
        const button = document.createElement("button");
        button.type = "button"; button.dataset.concordWordAction = action; button.textContent = label;
        row.appendChild(button);
      });
      actions.insertAdjacentElement("afterend", row);
    }
  }
  document.addEventListener("click", event => {
    const speaker = event.target.closest(".concord-dict-speaker");
    if (speaker) {
      const host = $("#dictionaryContent");
      const recorded = $("#clPronunciation [data-cl-recorded]", host);
      const generated = $('#clPronunciation [data-cl-say="normal"]', host);
      if (recorded) recorded.click();
      else if (generated) generated.click();
      else {
        const word = clean($(".dict-word", host)?.textContent);
        if (window.speechSynthesis && word) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(word);
          utterance.lang = "en-GB";
          window.speechSynthesis.speak(utterance);
        } else if (typeof window.toast === "function") window.toast("Pronunciation audio is unavailable in this browser.");
      }
      return;
    }
    const action = event.target.closest("[data-concord-word-action]");
    if (action) {
      const host = $("#dictionaryContent"), ctx = context(host);
      if (action.dataset.concordWordAction === "save") {
        const save = $("[data-save-word]", host); if (save) save.click(); return;
      }
      ask(action.dataset.concordWordAction, ctx);
    }
  });
  const observer = new MutationObserver(enhance);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => {
    const host = $("#dictionaryContent"); if (host) observer.observe(host, { childList: true, subtree: true });
    enhance();
  }, { once: true });
  else {
    const host = $("#dictionaryContent"); if (host) observer.observe(host, { childList: true, subtree: true });
    enhance();
  }
})();
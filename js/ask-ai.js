(function () {
  "use strict";
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const PREF_KEY = "bugnex-ask-ai-prefs";
  const MAX_URL = 6500;      // longest URL we try to pre-fill; longer code goes via clipboard

  const LANGS = { c: "C", cpp: "C++", python: "Python", java: "Java" };
  const FENCE = { c: "c", cpp: "cpp", python: "python", java: "java" };

  const TASKS = {
    fix: "Find every bug or mistake in this code. Explain each one in simple words, then give the full corrected code.",
    explain: "Explain this code line by line for a beginner, including what it prints and why.",
    solve: "If this code is unfinished, or the comments describe a problem, complete it with a clean working solution. Explain the approach and the time and space complexity.",
    optimize: "Review this code for performance and readability, then show an improved version and explain what changed."
  };

  const PROVIDERS = {
    chatgpt: { name: "ChatGPT", base: "https://chatgpt.com/?q=", home: "https://chatgpt.com/", prefill: true },
    copilot: { name: "Copilot", base: "https://copilot.microsoft.com/?q=", home: "https://copilot.microsoft.com/", prefill: true },
    claude: { name: "Claude", home: "https://claude.ai/new", prefill: false },
    gemini: { name: "Gemini", home: "https://gemini.google.com/app", prefill: false }
  };

  const EDITORS = [
    { key: "debug", code: "#debug-code", lang: "#debug-language", stdin: "#debug-stdin", anchor: "#clear-debugger", where: "after", task: "fix" },
    { key: "playground", code: "#playground-code", lang: "#playground-language", anchor: "#playground-insert-template", where: "after", task: "explain" },
    { key: "flow", code: "#flow-code", lang: "#flow-language", anchor: "#flow-trace", where: "before", task: "explain" }
  ];

  /* ---------- remember the last run result (Debugger) ---------- */
  let lastRun = null;
  const nativeFetch = window.fetch;
  if (typeof nativeFetch === "function") {
    window.fetch = function (input, init) {
      const promise = nativeFetch.apply(this, arguments);
      try {
        const url = typeof input === "string" ? input : (input && input.url) || "";
        if (url.indexOf("/api/submit") !== -1) {
          let sent = {};
          try { sent = JSON.parse((init && init.body) || "{}"); } catch (e) { /* ignore */ }
          promise.then(function (r) { return r.clone().json(); }).then(function (j) {
            lastRun = { code: sent.code, language: sent.language, status: j && j.status, output: String((j && (j.output || j.message)) || "") };
          }).catch(function () { /* ignore */ });
        }
      } catch (e) { /* never break the app */ }
      return promise;
    };
  }

  /* ---------- preferences ---------- */
  function loadPrefs() { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; } }
  function savePrefs(p) { try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) { /* ignore */ } }

  function toast(message, type) { if (window.BugNexToast) window.BugNexToast(message, type); }

  /* ---------- prompt builder ---------- */
  function buildPrompt(editor, task, bangla) {
    const code = $(editor.code).value.replace(/\s+$/, "");
    const langKey = (editor.lang && $(editor.lang) && $(editor.lang).value) || "c";
    const lang = LANGS[langKey] || langKey;
    let text = "You are an expert " + lang + " tutor. " + TASKS[task] + "\n\nLanguage: " + lang + "\n\nCode:\n```" + (FENCE[langKey] || "") + "\n" + code + "\n```\n";

    const stdin = editor.stdin && $(editor.stdin) ? $(editor.stdin).value.trim() : "";
    if (stdin) text += "\nInput (stdin):\n```\n" + stdin.slice(0, 1500) + "\n```\n";

    if (editor.key === "debug" && lastRun && lastRun.output && lastRun.language === langKey && lastRun.code === $(editor.code).value) {
      const label = lastRun.status === "error" ? "Compiler / runtime error output" : "Program output";
      text += "\n" + label + " from my last run:\n```\n" + lastRun.output.trim().slice(0, 2000) + "\n```\n";
    }
    text += bangla
      ? "\nPlease reply in Bangla (Bengali), but keep programming terms and code in English."
      : "\nPlease keep the explanation short and clear.";
    return text;
  }

  /* ---------- clipboard ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* ---------- menu ---------- */
  const menu = document.createElement("div");
  menu.className = "ask-ai-menu";
  menu.hidden = true;
  menu.setAttribute("role", "dialog");
  menu.setAttribute("aria-label", "Ask an AI about this code");
  menu.innerHTML =
    '<div class="ask-ai-head"><strong>Ask an AI about this code</strong><button type="button" class="ask-ai-x" data-ai-close aria-label="Close">×</button></div>' +
    '<label class="ask-ai-field">What do you need?<select data-ai-task>' +
      '<option value="fix">Find &amp; fix bugs</option><option value="explain">Explain line by line</option>' +
      '<option value="solve">Solve / complete it</option><option value="optimize">Improve &amp; optimize</option></select></label>' +
    '<label class="ask-ai-check"><input type="checkbox" data-ai-bn> Reply in Bangla (বাংলায় উত্তর)</label>' +
    '<div class="ask-ai-list">' +
      '<button type="button" data-ai="chatgpt">ChatGPT<small>opens with your code in the chat box</small></button>' +
      '<button type="button" data-ai="claude">Claude<small>copies your code, then paste (Ctrl+V)</small></button>' +
      '<button type="button" data-ai="gemini">Gemini<small>copies your code, then paste (Ctrl+V)</small></button>' +
      '<button type="button" data-ai="copilot">Copilot<small>opens with your code in the chat box</small></button>' +
    '</div>' +
    '<button type="button" class="ask-ai-copy" data-ai="copy">Copy prompt only</button>' +
    '<p class="ask-ai-note">Your code is sent to the AI service you pick. Don’t include passwords or secrets.</p>';
  document.body.appendChild(menu);

  const taskSelect = $("[data-ai-task]", menu);
  const bnBox = $("[data-ai-bn]", menu);
  let current = null, currentButton = null;

  function closeMenu() { menu.hidden = true; if (currentButton) currentButton.setAttribute("aria-expanded", "false"); current = null; currentButton = null; }

  function openMenu(editor, button) {
    if (!menu.hidden && current === editor) return closeMenu();
    current = editor; currentButton = button;
    const prefs = loadPrefs();
    taskSelect.value = prefs["task-" + editor.key] || editor.task;
    bnBox.checked = !!prefs.bn;
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    const r = button.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    let left = Math.min(r.left, window.innerWidth - w - 10); left = Math.max(10, left);
    let top = r.bottom + 8;
    if (top + h > window.innerHeight - 10) top = Math.max(10, r.top - h - 8);
    menu.style.left = left + "px"; menu.style.top = top + "px";
  }

  function go(provider) {
    if (!current) return;
    const editor = current;
    const codeEl = $(editor.code);
    if (!codeEl || !codeEl.value.trim()) { toast("Write or paste some code first.", "warning"); return; }
    const task = taskSelect.value, bangla = bnBox.checked;
    const prefs = loadPrefs(); prefs.bn = bangla; prefs["task-" + editor.key] = task; savePrefs(prefs);
    const prompt = buildPrompt(editor, task, bangla);

    if (provider === "copy") {
      copyText(prompt).then(function (ok) { toast(ok ? "Prompt copied. Paste it into any AI chat." : "Could not copy. Select the code and copy it manually.", ok ? undefined : "warning"); });
      closeMenu(); return;
    }
    const p = PROVIDERS[provider];
    const url = p.prefill ? p.base + encodeURIComponent(prompt) : "";
    const direct = p.prefill && url.length <= MAX_URL;
    const copied = copyText(prompt);              // always copy too, as a safety net
    const win = window.open(direct ? url : p.home, "_blank", "noopener");
    closeMenu();
    if (!win) { toast("Your browser blocked the new tab. Allow pop-ups for this site and try again.", "warning"); return; }
    copied.then(function (ok) {
      if (direct) toast("Opening " + p.name + " with your code. Press Enter if it doesn’t send by itself.");
      else toast(ok ? "Prompt copied. Click the " + p.name + " chat box and press Ctrl+V (Cmd+V on Mac)." : "Opened " + p.name + ". Copy your code and paste it there.");
    });
  }

  menu.addEventListener("click", function (event) {
    const t = event.target.closest("button");
    if (!t) return;
    if (t.hasAttribute("data-ai-close")) return closeMenu();
    if (t.dataset.ai) go(t.dataset.ai);
  });
  document.addEventListener("mousedown", function (e) { if (!menu.hidden && !menu.contains(e.target) && !e.target.closest(".ask-ai-btn")) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) closeMenu(); });
  window.addEventListener("resize", closeMenu);
  window.addEventListener("scroll", function (e) { if (!menu.hidden && !menu.contains(e.target)) closeMenu(); }, true);

  /* ---------- add the button to each editor toolbar ---------- */
  EDITORS.forEach(function (editor) {
    const anchor = $(editor.anchor);
    if (!anchor || !$(editor.code)) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "small-button ask-ai-btn";
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", "false");
    button.innerHTML = '<span aria-hidden="true">✨</span> Ask AI';
    button.title = "Send this code to ChatGPT, Claude or Gemini";
    button.addEventListener("click", function () { openMenu(editor, button); });
    anchor.parentNode.insertBefore(button, editor.where === "before" ? anchor : anchor.nextSibling);
  });

  window.BugnexAskAI = { buildPrompt: buildPrompt };
})();

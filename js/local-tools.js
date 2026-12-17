(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const $$ = function (selector, root) { return Array.from((root || document).querySelectorAll(selector)); };
  const snippetKey = "bugnex-saved-snippets";
  const draftKey = "bugnex-feedback-draft";
  const samples = {
    "buggy-loop": [
      "#include <iostream>",
      "",
      "int main() {",
      "    int values[3] = {4, 7, 9};",
      "    // Bug: starting at 1 skips values[0].",
      "    for (int i = 1; i < 3; i++) {",
      "        std::cout << values[i] << std::endl;",
      "    }",
      "    return 0;",
      "}"
    ].join("\n"),
    "sum-trace": [
      "#include <iostream>",
      "",
      "int main() {",
      "    int total = 0;",
      "    for (int i = 1; i <= 5; i++) {",
      "        total += i;",
      "    }",
      "    std::cout << total << std::endl;",
      "    return 0;",
      "}"
    ].join("\n"),
    "array-condition": [
      "#include <iostream>",
      "",
      "int main() {",
      "    int values[4] = {2, 4, 6, 8};",
      "    int total = 0;",
      "    for (int i = 0; i < 4; i++) {",
      "        if (values[i] > 4) {",
      "            total += values[i];",
      "        }",
      "    }",
      "    std::cout << total << std::endl;",
      "    return 0;",
      "}"
    ].join("\n")
  };
  const status = function (id, message, isError) {
    const node = $("#" + id);
    if (!node) return;
    node.textContent = message;
    node.classList.toggle("error", !!isError);
  };
  const toast = function (message, type) {
    if (window.BugNexToast) window.BugNexToast(message, type);
  };
  function readSnippets() {
    try {
      const value = JSON.parse(localStorage.getItem(snippetKey) || "[]");
      if (!Array.isArray(value)) throw new Error("Saved snippets have an invalid format.");
      return value.filter(function (item) {
        return item && typeof item.id === "string" && typeof item.name === "string" &&
          typeof item.code === "string" && typeof item.language === "string";
      });
    } catch (error) {
      status("snippet-status", "Could not read saved snippets: " + error.message, true);
      return [];
    }
  }

  function renderSnippets(selectedId) {
    const select = $("#saved-snippets-list");
    const snippets = readSnippets();
    select.replaceChildren();
    if (!snippets.length) {
      const empty = document.createElement("option");
      empty.value = "";
      empty.textContent = "No saved snippets";
      select.appendChild(empty);
    } else {
      snippets.forEach(function (snippet) {
        const option = document.createElement("option");
        option.value = snippet.id;
        option.textContent = snippet.name + " · " + snippet.language.toUpperCase();
        select.appendChild(option);
      });
      if (selectedId && snippets.some(function (item) { return item.id === selectedId; })) select.value = selectedId;
    }
    const hasSelection = !!select.value;
    $("#load-snippet").disabled = !hasSelection;
    $("#delete-snippet").disabled = !hasSelection;
  }

  function updateEditor(code, language) {
    const editor = $("#debug-code");
    const languageSelect = $("#debug-language");
    languageSelect.value = language;
    languageSelect.dispatchEvent(new Event("change", { bubbles: true }));
    editor.value = code;
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    $("#debug-results").innerHTML = "";
    editor.focus();
  }

  $$("[data-code-sample]").forEach(function (button) {
    button.addEventListener("click", function () {
      updateEditor(samples[button.dataset.codeSample], "cpp");
      status("snippet-status", "Sample loaded. The previous trace was cleared.");
      toast("C++ sample loaded; the visualizer trace was reset.");
    });
  });

  $("#save-snippet").addEventListener("click", function () {
    const name = $("#snippet-name").value.trim();
    const code = $("#debug-code").value;
    if (!name || !code.trim()) {
      status("snippet-status", "Enter a name and some code before saving.", true);
      return;
    }
    const snippets = readSnippets();
    const snippet = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      name: name,
      code: code,
      language: $("#debug-language").value,
      savedAt: new Date().toISOString()
    };
    snippets.unshift(snippet);
    try {
      localStorage.setItem(snippetKey, JSON.stringify(snippets));
      $("#snippet-name").value = "";
      renderSnippets(snippet.id);
      status("snippet-status", "Snippet saved in this browser.");
    } catch (error) {
      status("snippet-status", "Could not save snippet: " + error.message, true);
    }
  });

  $("#saved-snippets-list").addEventListener("change", function () {
    const enabled = !!this.value;
    $("#load-snippet").disabled = !enabled;
    $("#delete-snippet").disabled = !enabled;
  });
  $("#load-snippet").addEventListener("click", function () {
    const selected = readSnippets().find(function (snippet) { return snippet.id === $("#saved-snippets-list").value; });
    if (!selected) {
      status("snippet-status", "Choose a saved snippet to load.", true);
      return;
    }
    updateEditor(selected.code, selected.language);
    status("snippet-status", "Snippet loaded. The previous trace was cleared.");
  });
  $("#delete-snippet").addEventListener("click", function () {
    const id = $("#saved-snippets-list").value;
    const selected = readSnippets().find(function (snippet) { return snippet.id === id; });
    if (!selected) return;
    if (!window.confirm('Delete the saved snippet "' + selected.name + '"?')) return;
    try {
      const snippets = readSnippets().filter(function (snippet) { return snippet.id !== id; });
      localStorage.setItem(snippetKey, JSON.stringify(snippets));
      renderSnippets();
      status("snippet-status", "Saved snippet deleted.");
    } catch (error) {
      status("snippet-status", "Could not delete snippet: " + error.message, true);
    }
  });
  renderSnippets();

  function setExplanationLanguage(language) {
    const selected = language === "bn" ? "bn" : "en";
    try {
      localStorage.setItem("bugnex-explanation-language", selected);
    } catch (error) {
      status("trace-copy-status", "Could not save language preference: " + error.message, true);
    }
    $$("[data-local-language]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.localLanguage === selected));
    });
    window.dispatchEvent(new CustomEvent("bugnex-explanation-language-change"));
    const resultButton = $("#debug-results [data-explanation-language='" + selected + "']");
    if (resultButton && resultButton.getAttribute("aria-pressed") !== "true") resultButton.click();
  }

  $$("[data-local-language]").forEach(function (button) {
    button.addEventListener("click", function () { setExplanationLanguage(button.dataset.localLanguage); });
  });
  try {
    setExplanationLanguage(localStorage.getItem("bugnex-explanation-language"));
  } catch (error) {
    setExplanationLanguage("en");
    status("trace-copy-status", "Could not read language preference: " + error.message, true);
  }

  let fontSize = 12;
  try {
    const storedSize = Number(localStorage.getItem("bugnex-debug-font-size"));
    if (Number.isFinite(storedSize) && storedSize >= 9 && storedSize <= 20) fontSize = storedSize;
  } catch (error) {
    status("snippet-status", "Could not read editor preference: " + error.message, true);
  }
  function applyFontSize() {
    $("#debug-code").style.fontSize = fontSize + "px";
    $("#debug-gutter").style.fontSize = fontSize + "px";
  }
  function changeFontSize(delta) {
    fontSize = Math.max(9, Math.min(20, fontSize + delta));
    applyFontSize();
    try {
      localStorage.setItem("bugnex-debug-font-size", String(fontSize));
    } catch (error) {
      status("snippet-status", "Could not save editor preference: " + error.message, true);
    }
  }
  $("#debug-font-down").addEventListener("click", function () { changeFontSize(-1); });
  $("#debug-font-up").addEventListener("click", function () { changeFontSize(1); });
  applyFontSize();

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
    helper.remove();
    return copied;
  }

  $("#line-copy-state").addEventListener("click", function () {
    const snapshot = window.CodeBugDebugger.getExecutionVisualizerSnapshot();
    copyText(JSON.stringify(snapshot, null, 2)).then(function (copied) {
      const message = copied ? "Trace/state copied to clipboard." : "Clipboard unavailable; trace/state could not be copied.";
      status("trace-copy-status", message, !copied);
      toast(message, copied ? "" : "warning");
    });
  });
  $("#line-clear-output").addEventListener("click", function () {
    window.CodeBugDebugger.invalidateExecutionVisualizer("Trace and output cleared. Select Next Step to build a new trace.");
    status("trace-copy-status", "Trace and output cleared.");
  });

  const draftFields = ["feedback-kind", "feedback-title", "feedback-description"];
  function saveFeedbackDraft() {
    const saveDraft = $("#feedback-save-draft").checked;
    try {
      if (!saveDraft) {
        localStorage.removeItem(draftKey);
        status("feedback-status", "Draft saving is off; the saved draft was removed.");
        return;
      }
      const draft = {};
      draftFields.forEach(function (id) { draft[id] = $("#" + id).value; });
      localStorage.setItem(draftKey, JSON.stringify(draft));
      status("feedback-status", "Draft saved in this browser.");
    } catch (error) {
      status("feedback-status", "Could not save draft: " + error.message, true);
    }
  }
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey) || "null");
    if (draft && typeof draft === "object") {
      draftFields.forEach(function (id) {
        if (typeof draft[id] === "string") $("#" + id).value = draft[id];
      });
    }
  } catch (error) {
    status("feedback-status", "Could not load draft: " + error.message, true);
  }
  draftFields.forEach(function (id) {
    $("#" + id).addEventListener("input", saveFeedbackDraft);
    $("#" + id).addEventListener("change", saveFeedbackDraft);
  });
  $("#feedback-save-draft").addEventListener("change", saveFeedbackDraft);
  $("#copy-feedback-report").addEventListener("click", function () {
    const title = $("#feedback-title").value.trim() || "(add a short title)";
    const report = "## " + $("#feedback-kind").value + ": " + title + "\n\n" +
      $("#feedback-description").value.trim() + "\n\n---\nReported from BugNex.";
    copyText(report).then(function (copied) {
      status("feedback-status", copied ? "Formatted report copied. You can paste it into a project issue." : "Clipboard unavailable; could not copy the report.", !copied);
    });
  });
  $("#copy-developer-email").addEventListener("click", function () {
    copyText("abuyousuftamim0@gmail.com").then(function (copied) {
      status("feedback-status", copied ? "Developer email copied: abuyousuftamim0@gmail.com" : "Clipboard unavailable; could not copy the developer email.", !copied);
    });
  });

  $("#reset-local-data").addEventListener("click", function () {
    const confirmed = window.confirm("Reset all BugNex data saved in this browser? This cannot be undone.");
    if (!confirmed) return;
    const prefixes = ["bugnex_", "bugnex-", "codebug-"];
    try {
      const keys = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && prefixes.some(function (prefix) { return key.indexOf(prefix) === 0; })) keys.push(key);
      }
      keys.forEach(function (key) { localStorage.removeItem(key); });
      status("reset-data-status", "BugNex local data reset. Reloading this page…");
      window.setTimeout(function () { window.location.reload(); }, 1200);
    } catch (error) {
      status("reset-data-status", "Could not reset all local data: " + error.message, true);
    }
  });
})();

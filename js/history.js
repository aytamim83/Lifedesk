(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const STORAGE_PREFIX = "bugnex_debugging_history:";
  const pageSize = 10;
  const historyLimit = 50;
  let page = 0;

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function getEmail() {
    const profile = window.BugnexAuth && window.BugnexAuth.getLocalProfile();
    return profile ? profile.email : "";
  }

  function getStorageKey(email) {
    return STORAGE_PREFIX + encodeURIComponent(email);
  }

  function readRows(email) {
    const raw = localStorage.getItem(getStorageKey(email));
    if (!raw) return [];
    let rows;
    try {
      rows = JSON.parse(raw);
    } catch (error) {
      throw new Error("Saved history is unreadable. Clear this browser's site data to reset it.");
    }
    if (!Array.isArray(rows)) {
      throw new Error("Saved history has an invalid format. Clear this browser's site data to reset it.");
    }
    return rows;
  }

  function getEntries() {
    const email = getEmail();
    return email ? readRows(email) : [];
  }

  function saveReview(review) {
    const email = getEmail();
    if (!email) return { skipped: true };

    const rows = readRows(email);
    const timestamp = new Date().toISOString();
    const status = review.executionStatus === "success" ? "clean" : "error";
    const record = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      language: review.language,
      status: status,
      timestamp: timestamp,
      code: review.submittedCode,
      stdin: review.stdin || "",
      submitted_code: review.submittedCode,
      detected_errors: review.detectedErrors || "",
      error_explanations: review.errorExplanations || "",
      suggested_solutions: review.suggestedSolutions || "",
      execution_status: review.executionStatus,
      execution_output: review.executionOutput || "",
      created_at: timestamp
    };
    rows.unshift(record);
    try {
      localStorage.setItem(getStorageKey(email), JSON.stringify(rows.slice(0, historyLimit)));
    } catch (error) {
      if (error && (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED")) {
        throw new Error("Browser storage is full. Delete some local history and try again.");
      }
      throw error;
    }
    window.dispatchEvent(new CustomEvent("bugnex-review-saved", { detail: record }));
    return { data: record };
  }

  function renderRows(rows, total) {
    $("#history-content").innerHTML = rows.length ? '<div class="history-list">' + rows.map(function (row) {
      const code = String(row.submitted_code || "");
      const visibleCode = code.length > 1200 ? code.slice(0, 1200) + "\n…" : code;
      const successful = row.execution_status === "success";
      const structure = successful && window.CodeBugDebugger
        ? window.CodeBugDebugger.analyzeCodeStructure(code, row.language)
        : null;
      const mainLines = structure ? structure.mainLines : [];
      const lineByLine = structure ? structure.lineByLine : [];
      const mainMarkup = mainLines.length
        ? '<section class="history-explanation"><h4>Main line' + (mainLines.length === 1 ? "" : "s") + '</h4><ul>' + mainLines.map(function (line) {
          return '<li><strong>Line ' + line.lineNumber + ':</strong> <code>' + esc(line.code) + '</code><p>' + esc(line.reason) + '</p></li>';
        }).join("") + '</ul></section>'
        : "";
      const breakdownMarkup = lineByLine.length
        ? '<details class="history-explanation"><summary>Line-by-line explanation</summary><ol>' + lineByLine.map(function (line) {
          return '<li><strong>Line ' + line.lineNumber + ':</strong> <code>' + esc(line.code) + '</code><p>' + esc(line.explanation) + '</p></li>';
        }).join("") + '</ol></details>'
        : "";
      const outputMarkup = row.execution_output
        ? '<section class="history-explanation"><h4>' + (successful ? "Program output" : "Execution error") + '</h4><pre><code>' + esc(row.execution_output) + '</code></pre></section>'
        : "";
      return '<article class="panel history-card"><div class="history-card-head"><span class="language-tag lang-' + esc(row.language) + '">' + esc(String(row.language || "").toUpperCase()) +
        '</span><button class="small-button history-delete" data-delete-history="' + esc(row.id) + '">Delete</button></div><h3>' +
        esc(row.detected_errors || "No common issues detected") + '</h3><p>' + esc(row.error_explanations || "Local heuristic review") +
        '</p><pre><code>' + esc(visibleCode) + '</code></pre>' + outputMarkup + mainMarkup + breakdownMarkup +
        '<p><strong>Suggested solution:</strong> ' + esc(row.suggested_solutions || "Review the code and compiler output.") +
        '</p><p><small>' + esc(new Date(row.created_at).toLocaleString()) + '</small></p></article>';
    }).join("") + "</div>" : '<p class="empty-state">No debugging sessions saved for this local profile yet.</p>';

    const pages = Math.ceil(total / pageSize);
    $("#history-pagination").innerHTML = Array.from({ length: pages }, function (_, index) {
      return '<button class="' + (index === page ? "active" : "") + '" data-history-page="' + index + '">' + (index + 1) + '</button>';
    }).join("");
  }

  function loadHistory() {
    if (!getEmail()) {
      $("#history-content").innerHTML = '<article class="panel account-card"><h2>Choose a local profile</h2><p class="lead">Enter an email to save and view debugging history in this browser. No email is sent and the address is not verified.</p><button class="button button-primary" id="history-login" type="button">Continue with email</button></article>';
      $("#history-pagination").innerHTML = "";
      $("#history-login").addEventListener("click", window.BugnexAuth.openModal);
      return;
    }

    const query = $("#history-search").value.trim().toLowerCase();
    let rows;
    try {
      rows = readRows(getEmail());
    } catch (error) {
      $("#history-content").textContent = error.message || "Could not load local debugging history.";
      $("#history-pagination").innerHTML = "";
      if (window.BugNexToast) window.BugNexToast(error.message || "Could not load local debugging history.", "warning");
      return;
    }
    const filteredRows = query ? rows.filter(function (row) {
      return [row.language, row.detected_errors, row.error_explanations, row.execution_output]
        .join(" ").toLowerCase().includes(query);
    }) : rows;
    const start = page * pageSize;
    renderRows(filteredRows.slice(start, start + pageSize), filteredRows.length);
  }

  function deleteOne(id) {
    const email = getEmail();
    const rows = readRows(email).filter(function (row) { return row.id !== id; });
    localStorage.setItem(getStorageKey(email), JSON.stringify(rows));
  }

  $("#history-search").addEventListener("input", function () {
    page = 0;
    window.clearTimeout($("#history-search").timer);
    $("#history-search").timer = window.setTimeout(loadHistory, 250);
  });
  $("#history-content").addEventListener("click", function (event) {
    const button = event.target.closest("[data-delete-history]");
    if (!button) return;
    if (!confirm("Delete this debugging session from this browser?")) return;
    try {
      deleteOne(button.dataset.deleteHistory);
      loadHistory();
      if (window.BugNexToast) window.BugNexToast("Local session deleted.");
    } catch (error) {
      if (window.BugNexToast) window.BugNexToast(error.message || "Could not delete the local session.", "warning");
    }
  });
  $("#history-pagination").addEventListener("click", function (event) {
    const button = event.target.closest("[data-history-page]");
    if (!button) return;
    page = Number(button.dataset.historyPage);
    loadHistory();
  });
  $("#clear-history").addEventListener("click", function () {
    const email = getEmail();
    if (!email) {
      window.BugnexAuth.openModal();
      return;
    }
    if (!confirm("Clear all debugging history for this local profile in this browser?")) return;
    try {
      localStorage.removeItem(getStorageKey(email));
      page = 0;
      loadHistory();
      if (window.BugNexToast) window.BugNexToast("Local debugging history cleared.");
    } catch (error) {
      if (window.BugNexToast) window.BugNexToast(error.message || "Could not clear local history.", "warning");
    }
  });

  window.addEventListener("bugnex-local-profile-change", function () {
    page = 0;
    if (window.location.hash === "#history") loadHistory();
  });

  window.BugNexHistory = {
    getEntries: getEntries,
    loadHistory: loadHistory,
    saveReview: saveReview
  };
})();

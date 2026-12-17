(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const STORAGE_PREFIX = "bugnex_bug_reports:";
  const pageSize = 10;
  const severityValues = ["low", "medium", "high", "critical"];
  const statusValues = ["open", "in_progress", "resolved"];
  const languageValues = ["general", "c", "cpp", "python", "java", "javascript", "typescript", "other"];
  const severityLabels = { low: "Low", medium: "Medium", high: "High", critical: "Critical" };
  const statusLabels = { open: "Open", in_progress: "In progress", resolved: "Resolved" };
  const languageLabels = { general: "General", c: "C", cpp: "C++", python: "Python", java: "Java", javascript: "JavaScript", typescript: "TypeScript", other: "Other" };
  let page = 0;
  let currentRows = [];
  let searchTimer = 0;

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function notify(message, type) {
    if (window.BugNexToast) window.BugNexToast(message, type);
    else console.error(message);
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
      throw new Error("Saved bug notes are unreadable. Clear this browser's site data to reset them.");
    }
    if (!Array.isArray(rows)) {
      throw new Error("Saved bug notes have an invalid format. Clear this browser's site data to reset them.");
    }
    return rows;
  }

  function writeRows(email, rows) {
    try {
      localStorage.setItem(getStorageKey(email), JSON.stringify(rows));
    } catch (error) {
      if (error && (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED")) {
        throw new Error("Browser storage is full. Delete some bug notes and try again.");
      }
      throw error;
    }
  }

  function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  function showProfilePrompt() {
    currentRows = [];
    $("#bug-report-list").innerHTML =
      '<article class="panel bug-report-empty"><h2>Choose a local profile</h2><p>Bug notes are saved in this browser under the active email profile. No sign-in or email verification is used.</p><button class="button button-primary" id="bug-report-profile" type="button">Choose local profile</button></article>';
    $("#bug-report-pagination").innerHTML = "";
    $("#bug-report-profile").addEventListener("click", window.BugnexAuth.openModal);
  }

  function renderReports(rows, hasFilters) {
    currentRows = rows;
    if (!rows.length) {
      const emptyTitle = hasFilters ? "No matching bug reports" : "No bug notes yet";
      const emptyMessage = hasFilters
        ? "Adjust your search or filters to see more notes."
        : "Create a personal bug note to keep track of issues in this browser.";
      $("#bug-report-list").innerHTML = '<div class="panel bug-report-empty"><span class="bug-empty-icon">⌁</span><h2>' +
        emptyTitle + '</h2><p>' + emptyMessage + "</p></div>";
      return;
    }
    $("#bug-report-list").innerHTML = rows.map(function (report) {
      const title = escapeHtml(report.title);
      const description = escapeHtml(report.description);
      const severity = severityValues.includes(report.severity) ? report.severity : "medium";
      const status = statusValues.includes(report.status) ? report.status : "open";
      const language = languageLabels[report.language] || "Other";
      const resolveButton = status === "resolved" ? "" :
        '<button class="small-button" type="button" data-resolve-report="' + escapeHtml(report.id) + '">Resolve</button>';
      return '<article class="panel bug-report-card"><div class="bug-report-card-top"><div class="bug-report-tags"><span class="bug-severity severity-' + severity + '">' + severityLabels[severity] +
        '</span><span class="bug-status status-' + status + '">' + statusLabels[status] + '</span><span class="bug-language">' + escapeHtml(language) +
        '</span></div><div class="bug-report-actions"><button class="small-button" type="button" data-edit-report="' + escapeHtml(report.id) + '">Edit</button>' +
        resolveButton + '<button class="small-button danger-button" type="button" data-delete-report="' + escapeHtml(report.id) + '">Delete</button></div></div><h2>' +
        title + '</h2><p class="bug-report-description">' + description + '</p><small class="bug-report-date">Updated ' +
        escapeHtml(formatDate(report.updated_at || report.created_at)) + '</small></article>';
    }).join("");
  }

  function renderPagination(total) {
    const pages = Math.ceil(total / pageSize);
    $("#bug-report-pagination").innerHTML = Array.from({ length: pages }, function (_, index) {
      return '<button type="button" class="' + (index === page ? "active" : "") + '" data-bug-report-page="' + index +
        '" aria-label="Go to page ' + (index + 1) + '"' + (index === page ? ' aria-current="page"' : "") + '>' + (index + 1) + "</button>";
    }).join("");
  }

  function loadBugReports() {
    const email = getEmail();
    if (!email) {
      showProfilePrompt();
      return;
    }

    const search = $("#bug-report-search").value.trim().toLowerCase();
    const status = $("#bug-report-status-filter").value;
    const severity = $("#bug-report-severity-filter").value;
    const language = $("#bug-report-language-filter").value;
    let rows;
    try {
      rows = readRows(email).sort(function (left, right) {
        return new Date(right.updated_at || right.created_at) - new Date(left.updated_at || left.created_at);
      });
    } catch (error) {
      currentRows = [];
      $("#bug-report-list").innerHTML = '<div class="panel bug-report-empty"><h2>Could not load local bug notes</h2><p>' +
        escapeHtml(error.message || "Check this browser's saved data and try again.") + "</p></div>";
      $("#bug-report-pagination").innerHTML = "";
      notify(error.message || "Could not load local bug notes.", "warning");
      return;
    }

    const filteredRows = rows.filter(function (report) {
      const matchesSearch = !search || [report.title, report.description].join(" ").toLowerCase().includes(search);
      return matchesSearch &&
        (status === "all" || report.status === status) &&
        (severity === "all" || report.severity === severity) &&
        (language === "all" || report.language === language);
    });
    const hasFilters = !!search || status !== "all" || severity !== "all" || language !== "all";
    const pageCount = Math.ceil(filteredRows.length / pageSize);
    page = Math.min(page, Math.max(0, pageCount - 1));
    const start = page * pageSize;
    renderReports(filteredRows.slice(start, start + pageSize), hasFilters);
    renderPagination(filteredRows.length);
  }

  function resetForm() {
    $("#bug-report-form").reset();
    $("#bug-report-id").value = "";
    $("#bug-report-form-heading").textContent = "Create a bug note";
    $("#bug-report-submit").innerHTML = 'Save bug note <span>→</span>';
    $("#bug-report-cancel").classList.add("hidden");
  }

  function beginEdit(id) {
    const report = currentRows.find(function (item) { return item.id === id; });
    if (!report) {
      notify("That bug note is no longer on this page. Reload the list and try again.", "warning");
      return;
    }
    $("#bug-report-id").value = report.id;
    $("#bug-report-title").value = report.title;
    $("#bug-report-description").value = report.description;
    $("#bug-report-severity").value = report.severity;
    $("#bug-report-status").value = report.status;
    $("#bug-report-language").value = report.language;
    $("#bug-report-form-heading").textContent = "Edit bug note";
    $("#bug-report-submit").innerHTML = 'Save changes <span>→</span>';
    $("#bug-report-cancel").classList.remove("hidden");
    $("#bug-report-title").focus();
    $("#bug-report-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function reportPayload() {
    const title = $("#bug-report-title").value.trim();
    const description = $("#bug-report-description").value.trim();
    const severity = $("#bug-report-severity").value;
    const status = $("#bug-report-status").value;
    const language = $("#bug-report-language").value;
    if (title.length < 3 || title.length > 120) throw new Error("Title must be 3–120 characters.");
    if (description.length < 5 || description.length > 4000) throw new Error("Description must be 5–4000 characters.");
    if (!severityValues.includes(severity) || !statusValues.includes(status) || !languageValues.includes(language)) {
      throw new Error("Choose a valid severity, status, and language.");
    }
    return { title: title, description: description, severity: severity, status: status, language: language };
  }

  function saveReport(event) {
    event.preventDefault();
    const email = getEmail();
    if (!email) {
      showProfilePrompt();
      window.BugnexAuth.openModal();
      return;
    }
    const form = $("#bug-report-form");
    if (!form.reportValidity()) return;

    const button = $("#bug-report-submit");
    button.disabled = true;
    try {
      const rows = readRows(email);
      const payload = reportPayload();
      const reportId = $("#bug-report-id").value;
      const now = new Date().toISOString();
      if (reportId) {
        const index = rows.findIndex(function (item) { return item.id === reportId; });
        if (index < 0) throw new Error("That bug note no longer exists. Reload the list and try again.");
        rows[index] = Object.assign({}, rows[index], payload, { updated_at: now });
      } else {
        rows.unshift(Object.assign({
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
          created_at: now,
          updated_at: now
        }, payload));
      }
      writeRows(email, rows);
      resetForm();
      page = 0;
      loadBugReports();
      notify(reportId ? "Bug note updated." : "Bug note saved in this browser.");
    } catch (error) {
      notify(error.message || "Could not save the bug note.", "warning");
    } finally {
      button.disabled = false;
    }
  }

  function deleteReport(id) {
    const email = getEmail();
    if (!email) {
      showProfilePrompt();
      return;
    }
    if (!confirm("Permanently delete this local bug note?")) return;
    try {
      const rows = readRows(email);
      const remaining = rows.filter(function (report) { return report.id !== id; });
      if (remaining.length === rows.length) throw new Error("That bug note no longer exists.");
      writeRows(email, remaining);
      if (page > 0 && currentRows.length === 1) page -= 1;
      loadBugReports();
      notify("Bug note deleted.");
    } catch (error) {
      notify(error.message || "Could not delete the bug note.", "warning");
    }
  }

  function resolveReport(id) {
    const email = getEmail();
    if (!email) return;
    try {
      const rows = readRows(email);
      const report = rows.find(function (item) { return item.id === id; });
      if (!report) throw new Error("That bug note no longer exists.");
      report.status = "resolved";
      report.updated_at = new Date().toISOString();
      writeRows(email, rows);
      loadBugReports();
      notify("Bug note marked resolved.");
    } catch (error) {
      notify(error.message || "Could not resolve the bug note.", "warning");
    }
  }

  $("#bug-report-form").addEventListener("submit", saveReport);
  $("#bug-report-cancel").addEventListener("click", resetForm);
  $("#bug-report-search").addEventListener("input", function () {
    page = 0;
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(loadBugReports, 250);
  });
  ["status", "severity", "language"].forEach(function (filter) {
    $("#bug-report-" + filter + "-filter").addEventListener("change", function () {
      page = 0;
      loadBugReports();
    });
  });
  $("#bug-report-list").addEventListener("click", function (event) {
    const editButton = event.target.closest("[data-edit-report]");
    if (editButton) {
      beginEdit(editButton.dataset.editReport);
      return;
    }
    const resolveButton = event.target.closest("[data-resolve-report]");
    if (resolveButton) {
      resolveReport(resolveButton.dataset.resolveReport);
      return;
    }
    const deleteButton = event.target.closest("[data-delete-report]");
    if (deleteButton) deleteReport(deleteButton.dataset.deleteReport);
  });
  $("#bug-report-pagination").addEventListener("click", function (event) {
    const pageButton = event.target.closest("[data-bug-report-page]");
    if (!pageButton) return;
    page = Number(pageButton.dataset.bugReportPage);
    loadBugReports();
  });
  window.addEventListener("bugnex-local-profile-change", function () {
    page = 0;
    resetForm();
    if ($("#view-bug-reports").classList.contains("active")) loadBugReports();
  });

  window.BugNexBugReports = { load: loadBugReports };
})();

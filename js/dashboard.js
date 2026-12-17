(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };

  function displayName(profile) {
    return profile && profile.email ? profile.email.split("@")[0] : "BugNex developer";
  }

  function renderWelcome(profile) {
    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    $("#welcome-title").textContent = profile ? "Welcome back, " + displayName(profile) + "!" : "Welcome to BugNex.";
    $("#welcome-message").textContent = profile
      ? greeting + ". Here’s your recent review activity and developer progress."
      : "Your focused workspace for clearer debugging and steady progress.";
    $("#welcome-date").textContent = now.toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric"
    });
  }

  function dateKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function renderActivity(rows, total) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 7 }, function (_, index) {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      return { date: date, key: dateKey(date), count: 0 };
    });
    const counts = {};
    days.forEach(function (day) { counts[day.key] = day; });
    rows.forEach(function (row) {
      const date = new Date(row.timestamp || row.created_at);
      if (Number.isNaN(date.getTime())) return;
      const day = counts[dateKey(date)];
      if (day) day.count += 1;
    });
    const max = Math.max(1, ...days.map(function (day) { return day.count; }));
    $("#activity-chart").innerHTML = days.map(function (day) {
      const height = day.count ? Math.max(10, Math.round(day.count / max * 100)) : 3;
      return '<div class="activity-day"><div class="activity-bar-wrap" style="--bar-height:' + height + '%"><span class="activity-count">' + day.count + '</span><span class="activity-bar' +
        (day.count ? " has-activity" : "") + '"></span></div><small>' +
        escapeHtml(day.date.toLocaleDateString([], { weekday: "short" })) + "</small></div>";
    }).join("");
    $("#activity-summary").textContent = total + (total === 1 ? " saved review session" : " saved review sessions") + " in this browser";
  }

  const languageLabels = { c: "C", cpp: "C++", python: "Python", java: "Java", javascript: "JavaScript", typescript: "TypeScript" };

  function getTimestamp(row) {
    const date = new Date(row.timestamp || row.created_at);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function isCleanRun(row) {
    const status = String(row.status || row.execution_status || "").toLowerCase();
    return status === "clean" || status === "success" || (row.errorOccurred === false && !status);
  }

  function renderRecentReviews(rows) {
    const target = $("#recent-local-reviews");
    if (!rows.length) {
      target.innerHTML = '<p class="empty-state">No local reviews yet — run your first snippet in the debugger</p>';
      return;
    }
    const recent = rows.slice().sort(function (left, right) {
      return (getTimestamp(right) || 0) - (getTimestamp(left) || 0);
    }).slice(0, 4);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    target.innerHTML = recent.map(function (row) {
      const date = getTimestamp(row);
      let formattedDate = "Date unavailable";
      if (date) {
        const sameDay = dateKey(date) === dateKey(today);
        const yesterdayDate = dateKey(date) === dateKey(yesterday);
        const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        formattedDate = sameDay ? "Today · " + time : yesterdayDate ? "Yesterday · " + time : date.toLocaleDateString([], { month: "short", day: "numeric", year: date.getFullYear() === today.getFullYear() ? undefined : "numeric" });
      }
      const languageKey = String(row.language || "").toLowerCase();
      const language = languageLabels[languageKey] || String(row.language || "Other");
      const clean = isCleanRun(row);
      return '<a class="report-item" href="#debugger" data-review-id="' + escapeHtml(row.id || "") +
        '" aria-label="Open saved ' + escapeHtml(language) + ' review from ' + escapeHtml(formattedDate) + '">' +
        '<span class="report-language">' + escapeHtml(language) + '</span><span class="report-copy"><strong>' +
        escapeHtml(language) + ' review</strong><small>' + escapeHtml(formattedDate) + '</small></span>' +
        '<span class="report-status report-state-' + (clean ? "clean" : "error") + '">' + (clean ? "Clean" : "Error") +
        '</span><i>→</i></a>';
    }).join("");
  }

  function renderActivityUnavailable(message, summary) {
    $("#activity-chart").innerHTML = '<p class="empty-state chart-empty">' + escapeHtml(message) + "</p>";
    $("#activity-summary").textContent = summary || "Activity data unavailable";
  }

  function renderCodingStreak(rows) {
    const activeDays = new Set();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    rows.forEach(function (row) {
      const timestamp = getTimestamp(row);
      if (!timestamp || timestamp > new Date()) return;
      activeDays.add(dateKey(timestamp));
    });

    let start = new Date(today);
    if (!activeDays.has(dateKey(start))) {
      start.setDate(start.getDate() - 1);
      if (!activeDays.has(dateKey(start))) return 0;
    }

    let streak = 0;
    while (activeDays.has(dateKey(start))) {
      streak += 1;
      start.setDate(start.getDate() - 1);
    }
    return streak;
  }

  function renderLocalDashboard(rows) {
    const cleanRuns = rows.filter(isCleanRun).length;
    const cleanRate = rows.length ? Math.round(cleanRuns / rows.length * 100) : null;
    $("#stat-clean-run-rate").textContent = cleanRate === null ? "—" : cleanRate + "%";
    $("#stat-clean-run-rate-note").textContent = rows.length
      ? cleanRuns + " of " + rows.length + " clean runs"
      : "No saved runs yet";

    const languages = {};
    rows.forEach(function (row) {
      const language = String(row.language || "").toLowerCase();
      if (language) languages[language] = (languages[language] || 0) + 1;
    });
    const topLanguage = Object.keys(languages).sort(function (left, right) {
      return languages[right] - languages[left];
    })[0];
    $("#stat-top-language").textContent = topLanguage ? languageLabels[topLanguage] || topLanguage : "—";
    $("#stat-top-language-note").textContent = topLanguage
      ? languages[topLanguage] + (languages[topLanguage] === 1 ? " saved run" : " saved runs")
      : "No saved reviews yet";

    const streak = renderCodingStreak(rows);
    $("#stat-coding-streak").textContent = streak + (streak === 1 ? " Day" : " Days");
    $("#stat-coding-streak-note").textContent = streak ? "Consecutive days" : rows.length ? "No current streak" : "No reviews yet";
    $("#stat-coding-sessions").textContent = String(rows.length);
    $("#stat-coding-sessions-note").textContent = "Saved in this browser";
    renderRecentReviews(rows);
    renderActivity(rows, rows.length);
  }

  function loadDashboard() {
    const profile = window.BugnexAuth && window.BugnexAuth.getLocalProfile();
    renderWelcome(profile);
    try {
      const rows = window.BugNexHistory ? window.BugNexHistory.getEntries() : [];
      renderLocalDashboard(rows);
    } catch (error) {
      $("#stat-clean-run-rate").textContent = "—";
      $("#stat-clean-run-rate-note").textContent = "Local history unavailable";
      $("#stat-top-language").textContent = "—";
      $("#stat-top-language-note").textContent = "Local history unavailable";
      $("#stat-coding-streak").textContent = "—";
      $("#stat-coding-streak-note").textContent = "Local history unavailable";
      $("#stat-coding-sessions").textContent = "—";
      $("#stat-coding-sessions-note").textContent = "Local history unavailable";
      $("#recent-local-reviews").innerHTML = '<p class="empty-state">' + escapeHtml(error.message || "Could not load local reviews.") + "</p>";
      renderActivityUnavailable("Could not load saved debugging activity.", "Local history unavailable");
      if (window.BugNexToast) window.BugNexToast(error.message || "Could not load local review activity.", "warning");
      else console.error(error);
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function getLocalQuizAttempts() {
    const raw = localStorage.getItem("bugnex-quiz-attempts");
    if (!raw) return [];
    let rows;
    try {
      rows = JSON.parse(raw);
    } catch (error) {
      throw new Error("Saved quiz history is unreadable. Clear this browser's site data to reset it.");
    }
    if (!Array.isArray(rows)) throw new Error("Saved quiz history has an invalid format.");
    return rows.sort(function (left, right) {
      return new Date(right.completed_at || right.timestamp) - new Date(left.completed_at || left.timestamp);
    });
  }

  function loadQuizHistory() {
    let rows;
    try {
      rows = getLocalQuizAttempts();
    } catch (error) {
      $("#quiz-summary").innerHTML = "";
      $("#quiz-history-content").innerHTML = '<tr><td colspan="5">' + escapeHtml(error.message || "Could not load local quiz history.") + "</td></tr>";
      if (window.BugNexToast) window.BugNexToast(error.message || "Could not load local quiz history.", "warning");
      return;
    }
    const totalScore = rows.reduce(function (sum, row) { return sum + Number(row.score); }, 0);
    const highest = rows.length ? Math.max.apply(null, rows.map(function (row) { return Number(row.score); })) : 0;
    const average = rows.length ? Math.round(totalScore / rows.length) : 0;
    const progress = rows.length ? Math.min(100, Math.round(rows.reduce(function (sum, row) {
      const total = Number(row.total_questions) || 0;
      return sum + (total ? Number(row.correct_answers || 0) / total : 0);
    }, 0) / rows.length * 100)) : 0;
    $("#quiz-summary").innerHTML =
      '<article class="stat-card"><span class="stat-icon cyan">◇</span><div><small>TOTAL ATTEMPTS</small><strong>' + rows.length + '</strong><span>Saved quiz runs</span></div></article>' +
      '<article class="stat-card"><span class="stat-icon violet">↗</span><div><small>HIGHEST SCORE</small><strong>' + highest + '</strong><span>Best attempt</span></div></article>' +
      '<article class="stat-card"><span class="stat-icon blue">◷</span><div><small>AVERAGE SCORE</small><strong>' + average + '</strong><span>Across attempts</span></div></article>' +
      '<article class="stat-card"><span class="stat-icon green">✓</span><div><small>LEARNING PROGRESS</small><strong>' + progress + '%</strong><span>Average accuracy</span></div></article>';
    $("#quiz-history-content").innerHTML = rows.length ? rows.map(function (row) {
      return '<tr><td>' + escapeHtml(row.category || "Local quiz") + '</td><td>' + (Number(row.total_questions) || 0) +
        '</td><td>' + (Number(row.correct_answers) || 0) + '</td><td><strong>' + (Number(row.score) || 0) +
        '</strong></td><td>' + escapeHtml(formatDate(row.completed_at || row.timestamp)) + '</td></tr>';
    }).join("") : '<tr><td colspan="5">No quiz attempts saved yet.</td></tr>';
  }

  $("#recent-local-reviews").addEventListener("click", function (event) {
    const item = event.target.closest("[data-review-id]");
    if (!item) return;
    event.preventDefault();
    try {
      const row = window.BugNexHistory.getEntries().find(function (entry) {
        return String(entry.id) === item.dataset.reviewId;
      });
      if (!row) {
        loadDashboard();
        if (window.BugNexToast) window.BugNexToast("That local review is no longer available.", "warning");
        return;
      }
      if (window.BugNexApp) window.BugNexApp.restoreReview(row);
    } catch (error) {
      if (window.BugNexToast) window.BugNexToast(error.message || "Could not open the saved review.", "warning");
    }
  });

  window.addEventListener("bugnex-review-saved", loadDashboard);
  window.addEventListener("bugnex-local-profile-change", loadDashboard);
  window.addEventListener("bugnex-local-activity-updated", function () {
    if ($("#view-quiz-history").classList.contains("active")) loadQuizHistory();
  });
  window.addEventListener("bugnex-auth-change", function () {
    loadDashboard();
    loadQuizHistory();
  });
  window.BugNexDashboard = { loadDashboard: loadDashboard, loadQuizHistory: loadQuizHistory, getLocalQuizAttempts: getLocalQuizAttempts };
})();

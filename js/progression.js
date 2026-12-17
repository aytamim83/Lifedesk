(function () {
  const $ = function (selector) { return document.querySelector(selector); };
  const levels = [
    { level: 1, rank: "Novice", minXp: 0 },
    { level: 2, rank: "Beginner", minXp: 100 },
    { level: 3, rank: "Apprentice", minXp: 300 },
    { level: 4, rank: "Intermediate", minXp: 600 },
    { level: 5, rank: "Advanced", minXp: 1000 },
    { level: 6, rank: "Expert", minXp: 1600 },
    { level: 7, rank: "Master", minXp: 2500 },
    { level: 8, rank: "Elite Developer", minXp: 4000 }
  ];
  const learningTopics = [
    "Syntax errors", "Logical errors", "Runtime errors", "Variables", "Loops",
    "Functions", "Arrays", "Pointers", "Recursion"
  ];
  const achievementDefinitions = [
    { key: "first-review", name: "First Review", icon: "⌘", description: "Save your first local code review.", condition: "Save one code review.", metric: "reviews", threshold: 1 },
    { key: "ten-reviews", name: "Steady Reviewer", icon: "✦", description: "Save ten local code reviews.", condition: "Save ten code reviews.", metric: "reviews", threshold: 10 },
    { key: "first-challenge", name: "First Challenge", icon: "◇", description: "Correctly solve your first coding challenge.", condition: "Solve one unique challenge.", metric: "challenges", threshold: 1 },
    { key: "five-challenges", name: "Five Clears", icon: "✧", description: "Correctly solve five different challenges.", condition: "Solve five unique challenges.", metric: "challenges", threshold: 5 },
    { key: "challenge-master", name: "Challenge Master", icon: "♛", description: "Correctly solve every available coding challenge.", condition: "Solve all available challenges.", metric: "allChallenges" },
    { key: "learning-explorer", name: "Learning Explorer", icon: "▧", description: "Complete five learning topics.", condition: "Complete five unique topics.", metric: "lessons", threshold: 5 },
    { key: "curious-mind", name: "Curious Mind", icon: "▤", description: "Complete every learning topic.", condition: "Complete all learning topics.", metric: "allLessons" },
    { key: "quiz-taker", name: "Quiz Taker", icon: "✓", description: "Record your first local quiz attempt.", condition: "Complete one quiz attempt.", metric: "quizzes", threshold: 1 },
    { key: "perfect-score", name: "Perfect Score", icon: "★", description: "Get a perfect score on a local quiz attempt.", condition: "Earn 100% on one quiz attempt.", metric: "perfectQuizzes", threshold: 1 },
    { key: "level-two", name: "Level Up", icon: "↑", description: "Reach Developer Level 2.", condition: "Earn 100 local XP.", metric: "xp", threshold: 100 }
  ];

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function readArray(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    let rows;
    try {
      rows = JSON.parse(raw);
    } catch (error) {
      throw new Error("Local activity data is unreadable for " + key + ".");
    }
    if (!Array.isArray(rows)) throw new Error("Local activity data has an invalid format for " + key + ".");
    return rows;
  }

  function parseDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatDate(value) {
    const date = parseDate(value);
    return date ? date.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }) : "Date not recorded";
  }

  function unique(values) {
    return Array.from(new Set(values));
  }

  function loadLocalSnapshot() {
    const reviewRows = window.BugNexHistory ? window.BugNexHistory.getEntries() : [];
    const challengeIds = unique(readArray("codebug-challenges").filter(function (value) {
      return typeof value === "string";
    }));
    const lessonIndexes = unique(readArray("codebug-progress").filter(function (value) {
      return Number.isInteger(value) && value >= 0 && value < learningTopics.length;
    }));
    const quizRows = readArray("bugnex-quiz-attempts");
    const challengeHistory = readArray("codebug-challenge-history");
    const lessonHistory = readArray("codebug-learning-history");

    const events = [];
    reviewRows.forEach(function (row) {
      events.push({
        kind: "review",
        description: "Saved " + String(row.language || "code").toUpperCase() + " code review",
        xp: 10,
        created_at: row.timestamp || row.created_at || null
      });
    });
    challengeIds.forEach(function (id) {
      const saved = challengeHistory.find(function (item) { return item.challenge_id === id; });
      const challenge = (window.DEBUG_CHALLENGES || []).find(function (item) { return item.id === id; });
      events.push({
        kind: "challenge",
        description: "Solved " + (challenge ? challenge.language + " challenge" : "coding challenge"),
        xp: 30,
        created_at: saved && saved.completed_at || null
      });
    });
    lessonIndexes.forEach(function (index) {
      const saved = lessonHistory.find(function (item) { return item.topic_index === index; });
      events.push({
        kind: "lesson",
        description: "Completed " + learningTopics[index] + " lesson",
        xp: 15,
        created_at: saved && saved.completed_at || null
      });
    });
    quizRows.forEach(function (row) {
      const score = Math.max(0, Math.min(100, Number(row.score) || 0));
      events.push({
        kind: "quiz",
        description: (score === 100 ? "Perfect " : "") + "quiz attempt · " + (row.category || "Local quiz"),
        xp: 5 + (score === 100 ? 10 : 0),
        created_at: row.completed_at || row.timestamp || null
      });
    });

    const totalXp = events.reduce(function (sum, item) { return sum + item.xp; }, 0);
    const currentLevel = levels.reduce(function (selected, item) {
      return totalXp >= item.minXp ? item : selected;
    }, levels[0]);
    const nextLevel = levels.find(function (item) { return item.level === currentLevel.level + 1; }) || null;
    const levelSpan = nextLevel ? nextLevel.minXp - currentLevel.minXp : 0;
    const progressPercent = nextLevel
      ? Math.max(0, Math.min(100, Math.round((totalXp - currentLevel.minXp) / levelSpan * 100)))
      : 100;
    const orderedEvents = events.slice().sort(function (left, right) {
      return (parseDate(right.created_at) || 0) - (parseDate(left.created_at) || 0);
    });
    const metrics = {
      reviews: reviewRows.length,
      challenges: challengeIds.length,
      lessons: lessonIndexes.length,
      quizzes: quizRows.length,
      perfectQuizzes: quizRows.filter(function (row) { return Number(row.score) === 100; }).length,
      totalChallenges: (window.DEBUG_CHALLENGES || []).length,
      totalLessons: learningTopics.length,
      totalXp: totalXp,
      level: currentLevel,
      nextLevel: nextLevel,
      progressPercent: progressPercent,
      xpToNext: nextLevel ? Math.max(0, nextLevel.minXp - totalXp) : 0,
      events: orderedEvents
    };
    metrics.achievements = achievementDefinitions.map(function (definition) {
      let progress;
      if (definition.metric === "allChallenges") progress = metrics.challenges;
      else if (definition.metric === "allLessons") progress = metrics.lessons;
      else if (definition.metric === "xp") progress = metrics.totalXp;
      else progress = metrics[definition.metric];
      const threshold = definition.metric === "allChallenges" ? metrics.totalChallenges
        : definition.metric === "allLessons" ? metrics.totalLessons
          : definition.threshold;
      const unlocked = threshold > 0 && progress >= threshold;
      return Object.assign({}, definition, {
        progress: progress,
        threshold: threshold,
        unlocked: unlocked,
        unlockedAt: unlocked ? findUnlockDate(definition, metrics) : null
      });
    });
    return metrics;
  }

  function findUnlockDate(definition, metrics) {
    if (definition.metric === "xp") {
      let earned = 0;
      for (let index = metrics.events.length - 1; index >= 0; index -= 1) {
        earned += metrics.events[index].xp;
        if (earned >= definition.threshold) return metrics.events[index].created_at;
      }
      return null;
    }
    let matching = [];
    if (definition.metric === "reviews") matching = metrics.events.filter(function (item) { return item.kind === "review"; });
    if (definition.metric === "challenges" || definition.metric === "allChallenges") matching = metrics.events.filter(function (item) { return item.kind === "challenge"; });
    if (definition.metric === "lessons" || definition.metric === "allLessons") matching = metrics.events.filter(function (item) { return item.kind === "lesson"; });
    if (definition.metric === "quizzes") matching = metrics.events.filter(function (item) { return item.kind === "quiz"; });
    if (definition.metric === "perfectQuizzes") matching = metrics.events.filter(function (item) {
      return item.kind === "quiz" && item.description.indexOf("Perfect ") === 0;
    });
    const target = definition.metric === "allChallenges" ? metrics.totalChallenges
      : definition.metric === "allLessons" ? metrics.totalLessons
        : definition.threshold;
    const dated = matching.filter(function (item) { return parseDate(item.created_at); });
    return dated.length >= target ? dated[dated.length - target].created_at : null;
  }

  function progressMeter(metrics) {
    const hasNext = !!metrics.nextLevel;
    const label = hasNext
      ? metrics.totalXp + " / " + metrics.nextLevel.minXp + " XP to Level " + metrics.nextLevel.level
      : "Maximum level achieved";
    return '<div class="xp-progress-label"><span>' + escapeHtml(label) + '</span><strong>' +
      metrics.progressPercent + '%</strong></div><div class="xp-progress-track" role="progressbar" aria-label="Progress to next developer level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      metrics.progressPercent + '" aria-valuetext="' + metrics.progressPercent + '%"><span class="xp-progress-fill" style="--xp-progress:' +
      metrics.progressPercent + '%"></span></div>';
  }

  function renderCompact(metrics) {
    return '<div class="developer-progress-overview"><div class="developer-level-identity"><span class="level-emblem"><small>LVL</small><strong>' +
      metrics.level.level + '</strong></span><div><small>LOCAL DEVELOPER RANK</small><strong>' + escapeHtml(metrics.level.rank) +
      '</strong><span>' + metrics.totalXp.toLocaleString() + ' XP earned on this browser</span></div></div><div class="developer-xp-next"><strong>' +
      (metrics.nextLevel ? metrics.xpToNext.toLocaleString() + " XP" : "MAX") + '</strong><span>' +
      (metrics.nextLevel ? "to next level" : "level reached") + '</span></div></div>' + progressMeter(metrics) +
      '<div class="developer-progress-stats"><div><strong>' + metrics.challenges + '</strong><span>challenges solved</span></div><div><strong>' +
      metrics.lessons + ' / ' + metrics.totalLessons + '</strong><span>lessons completed</span></div><div><strong>' +
      metrics.reviews + '</strong><span>saved code reviews</span></div></div>' +
      '<div class="recent-achievements"><div class="recent-achievements-heading"><strong>Recently unlocked</strong><a class="text-link" href="#progression">View badges →</a></div>' +
      recentAchievements(metrics.achievements) + '</div>';
  }

  function renderLevel(metrics) {
    return '<div class="progression-level-header"><div class="developer-level-identity"><span class="level-emblem"><small>LVL</small><strong>' +
      metrics.level.level + '</strong></span><div><small>LOCAL DEVELOPER RANK</small><h2>' + escapeHtml(metrics.level.rank) +
      '</h2><span>Level ' + metrics.level.level + ' · ' + metrics.totalXp.toLocaleString() + ' XP earned</span></div></div><div class="developer-xp-next">' +
      '<small>LOCAL EXPERIENCE</small><strong>' + metrics.totalXp.toLocaleString() + ' XP</strong></div></div>' + progressMeter(metrics) +
      '<div class="progression-metrics"><div><small>SAVED CODE REVIEWS</small><strong>' + metrics.reviews +
      '</strong><span>10 XP per saved review</span></div><div><small>CHALLENGES SOLVED</small><strong>' + metrics.challenges +
      '</strong><span>30 XP per unique challenge</span></div><div><small>LESSONS COMPLETED</small><strong>' + metrics.lessons + ' / ' + metrics.totalLessons +
      '</strong><span>15 XP per completed topic</span></div><div><small>QUIZ ATTEMPTS</small><strong>' + metrics.quizzes +
      '</strong><span>5 XP per attempt, plus 10 for a perfect score</span></div></div>';
  }

  function recentAchievements(rows) {
    const unlocked = rows.filter(function (item) { return item.unlocked; }).slice(-3).reverse();
    if (!unlocked.length) return '<p class="progression-subtle">Your first local achievement will appear here.</p>';
    return '<div class="recent-achievement-list">' + unlocked.map(function (item) {
      return '<span class="achievement-chip"><i>' + escapeHtml(item.icon) + '</i><span><strong>' +
        escapeHtml(item.name) + '</strong><small>' + escapeHtml(formatDate(item.unlockedAt)) + '</small></span></span>';
    }).join("") + '</div>';
  }

  function renderIdentity() {
    const profile = window.BugnexAuth && window.BugnexAuth.getLocalProfile();
    const name = profile && profile.email ? profile.email.split("@")[0] : "Guest developer";
    const initials = name.trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0);
    }).join("").toUpperCase();
    $("#progression-identity").innerHTML =
      '<span class="avatar progression-avatar">' + escapeHtml(initials || "BN") + '</span><div class="progression-identity-copy"><small>LOCAL DEVELOPER</small><h2>' +
      escapeHtml(name) + '</h2><p>' + escapeHtml(profile && profile.email || "Progress is saved in this browser") +
      '</p></div><span class="profile-sync-badge">SAVED LOCALLY</span>';
  }

  function renderAchievements(rows) {
    $("#progression-achievements").innerHTML = rows.map(function (item) {
      const percentage = item.threshold ? Math.min(100, Math.round(item.progress / item.threshold * 100)) : 0;
      return '<article class="achievement-card ' + (item.unlocked ? "unlocked" : "locked") + '"><span class="achievement-icon">' +
        escapeHtml(item.icon) + '</span><div class="achievement-copy"><div class="achievement-title-row"><h3>' +
        escapeHtml(item.name) + '</h3><span>' + (item.unlocked ? "UNLOCKED" : "LOCKED") + '</span></div><p>' +
        escapeHtml(item.description) + '</p><small>' + (item.unlocked
          ? "Unlocked " + escapeHtml(formatDate(item.unlockedAt))
          : escapeHtml(item.condition)) + '</small>' + (!item.unlocked
          ? '<div class="achievement-progress" aria-label="' + percentage + '% complete"><span style="--achievement-progress:' + percentage + '%"></span></div><small class="achievement-progress-copy">' +
            item.progress + ' / ' + item.threshold + ' progress</small>'
          : "") + '</div></article>';
    }).join("");
  }

  function renderHistory(events) {
    const rows = events.slice(0, 50);
    if (!rows.length) {
      $("#xp-history-list").innerHTML = '<p class="empty-state">Local XP activity will appear here as you save reviews, solve challenges, complete lessons, and take quizzes.</p>';
      return;
    }
    $("#xp-history-list").innerHTML = rows.map(function (item) {
      return '<article class="xp-history-entry"><span class="xp-history-icon">+' + item.xp +
        '</span><div><strong>' + escapeHtml(item.description) + '</strong><small>' +
        escapeHtml(formatDate(item.created_at)) + '</small></div><b>+' + item.xp + ' XP</b></article>';
    }).join("");
  }

  function render() {
    try {
      const metrics = loadLocalSnapshot();
      renderIdentity();
      $("#developer-progress-content").innerHTML = renderCompact(metrics);
      $("#progression-level-content").innerHTML = renderLevel(metrics);
      renderAchievements(metrics.achievements);
      renderHistory(metrics.events);
    } catch (error) {
      const message = escapeHtml(error.message || "Could not read local progress.");
      $("#developer-progress-content").innerHTML = '<div class="progression-empty"><strong>Local progress is unavailable.</strong><p>' + message + '</p></div>';
      $("#progression-identity").innerHTML = '<p class="empty-state">Local profile data could not be loaded.</p>';
      $("#progression-level-content").innerHTML = "";
      $("#progression-achievements").innerHTML = "";
      $("#xp-history-list").innerHTML = "";
      if (window.BugNexToast) window.BugNexToast(error.message || "Could not load local progress.", "warning");
      else console.error(error);
    }
  }

  window.addEventListener("bugnex-review-saved", render);
  window.addEventListener("bugnex-local-activity-updated", render);
  window.addEventListener("bugnex-local-profile-change", render);
  window.addEventListener("bugnex-auth-change", render);

  window.BugNexProgression = {
    load: render,
    renderProfile: render
  };
  render();
})();

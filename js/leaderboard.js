(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function loadLeaderboard() {
    let rows;
    try {
      rows = window.BugNexDashboard.getLocalQuizAttempts()
        .slice()
        .sort(function (left, right) {
          const scoreDifference = (Number(right.score) || 0) - (Number(left.score) || 0);
          if (scoreDifference) return scoreDifference;
          return new Date(right.completed_at || right.timestamp) - new Date(left.completed_at || left.timestamp);
        })
        .slice(0, 20);
    } catch (error) {
      $("#leaderboard-content").innerHTML = '<tr><td colspan="4">' +
        escapeHtml(error.message || "Could not load local scores.") + "</td></tr>";
      return;
    }

    $("#leaderboard-content").innerHTML = rows.length ? rows.map(function (row, index) {
      const completedAt = new Date(row.completed_at || row.timestamp);
      const formattedDate = Number.isNaN(completedAt.getTime())
        ? "Date unavailable"
        : completedAt.toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" });
      return '<tr><td><span class="rank-medal">#' + (index + 1) + '</span></td><td>' +
        escapeHtml(row.category || "Local quiz") + '</td><td><strong>' + (Number(row.score) || 0) +
        '%</strong></td><td>' + escapeHtml(formattedDate) + "</td></tr>";
    }).join("") : '<tr><td colspan="4">No local quiz attempts yet. Complete a debugging challenge to start your personal score history.</td></tr>';
  }

  window.addEventListener("bugnex-local-activity-updated", function () {
    if ($("#view-leaderboard").classList.contains("active")) loadLeaderboard();
  });
  window.BugNexLeaderboard = { loadLeaderboard: loadLeaderboard };
})();

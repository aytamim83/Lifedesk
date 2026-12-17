(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const snippets = {
    c: "int sum(const int values[], int length) {\n    int total = 0;\n    for (int i = 0; i < length; ++i) {\n        total += values[i];\n    }\n    return total;\n}",
    cpp: "int sum(const std::vector<int>& values) {\n    int total = 0;\n    for (int value : values) {\n        total += value;\n    }\n    return total;\n}",
    python: "def sum_values(values):\n    total = 0\n    for value in values:\n        total += value\n    return total",
    java: "static int sumValues(int[] values) {\n    int total = 0;\n    for (int value : values) {\n        total += value;\n    }\n    return total;\n}"
  };
  const durations = { "1": 60, "3": 180, "5": 300 };
  let interval = null;
  let activeDuration = 60;
  let startedAt = 0;
  let remaining = 60;
  let running = false;
  let completed = false;

  function readArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      $("#speed-status").textContent = "Saved speed-test data could not be read: " + error.message;
      $("#speed-status").className = "speed-status error";
      return [];
    }
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }
  function calculate() {
    const target = $("#speed-source").textContent;
    const typed = $("#speed-input").value;
    let correct = 0, incorrect = 0;
    for (let index = 0; index < typed.length; index += 1) {
      if (target[index] === typed[index]) correct += 1;
      else incorrect += 1;
    }
    const elapsedSeconds = Math.max(0, Math.min(activeDuration, running
      ? (Date.now() - startedAt) / 1000
      : activeDuration - remaining));
    const minutes = elapsedSeconds / 60;
    const wpm = minutes > 0 ? Math.round(correct / 5 / minutes) : 0;
    const accuracy = typed.length ? Math.round(correct / typed.length * 100) : 100;
    const completion = target.length ? Math.min(100, Math.round(correct / target.length * 100)) : 0;
    $("#speed-live-wpm").textContent = String(wpm);
    $("#speed-live-accuracy").textContent = accuracy + "%";
    $("#speed-live-correct").textContent = String(correct);
    $("#speed-live-incorrect").textContent = String(incorrect);
    $("#speed-live-completion").textContent = completion + "%";
    return { correct: correct, incorrect: incorrect, accuracy: accuracy, completion: completion, wpm: wpm, elapsedSeconds: elapsedSeconds };
  }
  function formatTime(seconds) {
    return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  }
  function persist(result) {
    const key = "bugnex-speed-history";
    const bestKey = "bugnex-speed-best";
    const history = readArray(key);
    const entry = {
      duration: activeDuration,
      language: $("#speed-language").value,
      wpm: result.wpm,
      accuracy: result.accuracy,
      completion: result.completion,
      correct_characters: result.correct,
      incorrect_characters: result.incorrect,
      completed_at: new Date().toISOString()
    };
    history.unshift(entry);
    const best = readArray(bestKey);
    const existing = best.find(function (item) { return Number(item.duration) === activeDuration; });
    const updated = best.filter(function (item) { return Number(item.duration) !== activeDuration; });
    if (!existing || result.wpm > Number(existing.wpm)) updated.push({ duration: activeDuration, wpm: result.wpm, accuracy: result.accuracy, completed_at: entry.completed_at });
    try {
      localStorage.setItem(key, JSON.stringify(history.slice(0, 30)));
      localStorage.setItem(bestKey, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("bugnex-local-activity-updated"));
      renderHistory();
      renderBest();
    } catch (error) {
      $("#speed-status").textContent = "The result could not be saved: " + error.message;
      $("#speed-status").className = "speed-status error";
    }
  }
  function finish() {
    if (completed) return;
    window.clearInterval(interval);
    interval = null;
    running = false;
    completed = true;
    remaining = 0;
    $("#speed-timer").textContent = "00:00";
    const result = calculate();
    $("#speed-input").disabled = true;
    $("#speed-start").disabled = true;
    $("#speed-retry").classList.remove("hidden");
    $("#speed-status").textContent = "Test complete. WPM = correctly typed characters ÷ 5 ÷ elapsed minutes.";
    $("#speed-status").className = "speed-status success";
    persist(result);
  }
  function reset() {
    window.clearInterval(interval);
    interval = null;
    running = false;
    completed = false;
    activeDuration = durations[$("#speed-duration").value];
    remaining = activeDuration;
    $("#speed-input").value = "";
    $("#speed-input").disabled = true;
    $("#speed-start").disabled = false;
    $("#speed-retry").classList.add("hidden");
    $("#speed-timer").textContent = formatTime(remaining);
    $("#speed-status").textContent = "Choose a duration and language, then begin typing when the timer starts.";
    $("#speed-status").className = "speed-status";
    calculate();
  }
  function start() {
    if (running) return;
    if (completed) reset();
    running = true;
    activeDuration = durations[$("#speed-duration").value];
    remaining = activeDuration;
    startedAt = Date.now();
    $("#speed-input").disabled = false;
    $("#speed-start").disabled = true;
    $("#speed-input").focus();
    $("#speed-status").textContent = "Timer running. Accuracy compares each typed character to the target position.";
    interval = window.setInterval(function () {
      remaining = Math.max(0, activeDuration - Math.floor((Date.now() - startedAt) / 1000));
      $("#speed-timer").textContent = formatTime(remaining);
      calculate();
      if (remaining <= 0) finish();
    }, 100);
  }
  function renderBest() {
    const best = readArray("bugnex-speed-best");
    $("#speed-personal-best").innerHTML = ["1", "3", "5"].map(function (minutes) {
      const seconds = Number(minutes) * 60;
      const item = best.find(function (entry) { return Number(entry.duration) === seconds; });
      return '<div><small>' + minutes + '-MIN BEST</small><strong>' + (item ? escapeHtml(item.wpm) + " WPM" : "—") + '</strong><span>' + (item ? escapeHtml(item.accuracy) + "% accuracy" : "No completed test") + '</span></div>';
    }).join("");
  }
  function renderHistory() {
    const history = readArray("bugnex-speed-history");
    $("#speed-history").innerHTML = history.length ? history.slice(0, 10).map(function (item) {
      return '<div class="speed-history-row"><span>' + (Number(item.duration) / 60) + ' min · ' + escapeHtml(item.language.toUpperCase()) + '</span><strong>' +
        escapeHtml(item.wpm) + ' WPM</strong><small>' + escapeHtml(item.accuracy) + '% · ' + escapeHtml(item.completion) + '% complete · ' +
        escapeHtml(new Date(item.completed_at).toLocaleString()) + '</small></div>';
    }).join("") : '<p class="flow-empty">Complete a test to save your local history.</p>';
  }
  $("#speed-language").addEventListener("change", function () {
    $("#speed-source").textContent = snippets[this.value];
    reset();
  });
  $("#speed-duration").addEventListener("change", reset);
  $("#speed-start").addEventListener("click", start);
  $("#speed-retry").addEventListener("click", function () { reset(); start(); });
  $("#speed-reset").addEventListener("click", reset);
  $("#speed-input").addEventListener("input", calculate);
  $("#speed-input").addEventListener("paste", function (event) { event.preventDefault(); });
  $("#speed-input").addEventListener("drop", function (event) { event.preventDefault(); });
  window.addEventListener("beforeunload", function () { window.clearInterval(interval); });
  window.BugNexSpeedTest = { load: renderHistory, snippets: snippets };
  $("#speed-source").textContent = snippets.c;
  reset();
  renderBest();
  renderHistory();
})();

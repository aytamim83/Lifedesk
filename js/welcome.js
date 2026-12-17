(function () {
  "use strict";
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  let running = false;
  let resizeBound = false;

  /* ---------- floating network particles ---------- */
  function particles() {
    const canvas = document.getElementById("gate-particles");
    if (!canvas || reduced) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dots = [], dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(18, Math.min(52, Math.round(w * h / 26000)));
      dots = Array.from({ length: n }, function () {
        return { x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.4 + .6 };
      });
    }
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283);
        ctx.fillStyle = "rgba(122,200,255,.65)"; ctx.fill();
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < 14400) {
            ctx.strokeStyle = "rgba(122,170,255," + (0.22 * (1 - d / 14400)).toFixed(3) + ")";
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      requestAnimationFrame(frame);
    }
    resize();
    if (!resizeBound) { resizeBound = true; window.addEventListener("resize", resize); }
    requestAnimationFrame(frame);
  }

  /* ---------- typing code window ---------- */
  const SNIPPETS = [
    { file: "main.cpp", bug: 2, fix: "for (int i = 0; i < 5; i++)", note: "Off-by-one: arr[5] is out of bounds (line 3)",
      lines: ["int arr[5] = {1, 2, 3, 4, 5};", "int sum = 0;", "for (int i = 0; i <= 5; i++)", "    sum += arr[i];"] },
    { file: "stats.py", bug: 2, fix: "    return total / len(nums) if nums else 0", note: "ZeroDivisionError when the list is empty (line 3)",
      lines: ["def average(nums):", "    total = sum(nums)", "    return total / len(nums)"] },
    { file: "Main.java", bug: 1, fix: "if (\"bug\".equals(name)) {", note: "NullPointerException risk: name can be null (line 2)",
      lines: ["String name = null;", "if (name.equals(\"bug\")) {", "    System.out.println(\"found\");", "}"] }
  ];
  const TOKEN = /(\/\/.*)|("(?:[^"\\]|\\.)*"?)|\b(int|for|if|else|return|def|String|null|public|static|void|class|new)\b|\b(\d+)\b/g;
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function hl(t) {
    let out = "", last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(t))) {
      out += esc(t.slice(last, m.index));
      out += '<span class="t-' + (m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "n") + '">' + esc(m[0]) + "</span>";
      last = TOKEN.lastIndex;
    }
    return out + esc(t.slice(last));
  }

  async function play(s, body, status, fileEl) {
    fileEl.textContent = s.file;
    body.innerHTML = "";
    status.className = "cw-status"; status.textContent = "Analyzing your code…";
    const rows = s.lines.map(function (_, i) {
      const row = document.createElement("div"); row.className = "cl";
      row.innerHTML = '<span class="ln">' + (i + 1) + '</span><span class="tx"></span>';
      body.appendChild(row); return row.lastChild;
    });
    const caret = document.createElement("span"); caret.className = "caret";

    if (reduced) {
      s.lines.forEach(function (t, i) { rows[i].innerHTML = hl(t); });
      rows[s.bug].parentNode.classList.add("bug");
      status.className = "cw-status warn"; status.textContent = s.note;
      return;
    }
    for (let i = 0; i < s.lines.length && running; i++) {
      const t = s.lines[i];
      for (let c = 1; c <= t.length && running; c++) {
        rows[i].innerHTML = hl(t.slice(0, c)); rows[i].appendChild(caret);
        await sleep(t[c - 1] === " " ? 12 : 22 + Math.random() * 22);
      }
      rows[i].innerHTML = hl(t);
      await sleep(140);
    }
    if (!running) return;
    caret.remove();
    rows[s.bug].parentNode.classList.add("bug");
    status.className = "cw-status warn"; status.textContent = s.note;
    await sleep(2000);
    if (!running) return;
    rows[s.bug].innerHTML = hl(s.fix);
    rows[s.bug].parentNode.classList.remove("bug");
    rows[s.bug].parentNode.classList.add("fixed");
    status.className = "cw-status ok"; status.textContent = "Fixed — ready to run";
    await sleep(2600);
  }

  async function typing() {
    const body = document.getElementById("gate-code"), status = document.getElementById("gate-status"), file = document.getElementById("gate-file");
    if (!body || !status || !file) return;
    let i = 0;
    do { await play(SNIPPETS[i % SNIPPETS.length], body, status, file); i++; } while (running && !reduced);
  }

  window.BugnexGateFX = {
    start: function () { if (running) return; running = true; particles(); typing(); },
    stop: function () { running = false; }
  };
})();

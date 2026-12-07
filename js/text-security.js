/* ==========================================================================
   LifeDesk — Text & Security Tools Module (js/text-security.js)
   100% client-side: Word/Char counter, Case converter, Space remover,
   Crypto Password generator, QR Code generator (qrcodejs), Unit converter.
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  function init() {
    const tabBtns = document.querySelectorAll('[data-ts-tab]');
    const panels = document.querySelectorAll('[data-ts-panel]');
    if (!tabBtns.length) return;

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tsTab;
        tabBtns.forEach((b) => {
          const active = b.dataset.tsTab === target;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => {
          const active = panel.dataset.tsPanel === target;
          panel.hidden = !active;
          panel.classList.toggle('is-active', active);
        });
      });
    });

    initTextTools();
    initPasswordGenerator();
    initQrGenerator();
    initUnitConverter();
  }

  /* 1. Word/Char Counter & Case Converter */
  function initTextTools() {
    const input = document.getElementById('ts-text-input');
    const wordsEl = document.getElementById('ts-stat-words');
    const charsEl = document.getElementById('ts-stat-chars');
    const charsNoSpaceEl = document.getElementById('ts-stat-chars-no-space');
    const sentencesEl = document.getElementById('ts-stat-sentences');
    const paragraphsEl = document.getElementById('ts-stat-paragraphs');
    const readTimeEl = document.getElementById('ts-stat-readtime');
    const copyBtn = document.getElementById('ts-text-copy-btn');
    const clearBtn = document.getElementById('ts-text-clear-btn');

    function updateStats() {
      const text = input.value;
      const trimmed = text.trim();
      const words = trimmed ? trimmed.split(/\s+/).length : 0;
      const chars = text.length;
      const charsNoSpace = text.replace(/\s/g, '').length;
      const sentences = trimmed
        ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length
        : 0;
      const paragraphs = trimmed
        ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
        : 0;
      const seconds = Math.ceil((words / 200) * 60);
      const readLabel = seconds < 60 ? `${seconds}s` : `${Math.ceil(seconds / 60)}m`;

      wordsEl.textContent = String(words);
      charsEl.textContent = String(chars);
      charsNoSpaceEl.textContent = String(charsNoSpace);
      sentencesEl.textContent = String(sentences);
      paragraphsEl.textContent = String(paragraphs);
      readTimeEl.textContent = words === 0 ? '0s' : readLabel;
    }

    function toTitleCase(str) {
      return str.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());
    }

    function toSentenceCase(str) {
      return str
        .toLowerCase()
        .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
    }

    function removeExtraSpaces(str) {
      return str
        .split('\n')
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    document.querySelectorAll('[data-text-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.textAction;
        if (action === 'upper') input.value = input.value.toUpperCase();
        else if (action === 'lower') input.value = input.value.toLowerCase();
        else if (action === 'title') input.value = toTitleCase(input.value);
        else if (action === 'sentence') input.value = toSentenceCase(input.value);
        else if (action === 'spaces') input.value = removeExtraSpaces(input.value);
        updateStats();
      });
    });

    copyBtn.addEventListener('click', () => copyText(input.value, 'Text copied to clipboard!'));
    clearBtn.addEventListener('click', () => {
      input.value = '';
      updateStats();
    });
    input.addEventListener('input', updateStats);
    updateStats();
  }

  /* 2. Strong Password Generator */
  function initPasswordGenerator() {
    const output = document.getElementById('pw-output');
    const regenBtn = document.getElementById('pw-regen-btn');
    const copyBtn = document.getElementById('pw-copy-btn');
    const slider = document.getElementById('pw-length-slider');
    const lenVal = document.getElementById('pw-length-value');
    const optUpper = document.getElementById('pw-opt-upper');
    const optLower = document.getElementById('pw-opt-lower');
    const optNumbers = document.getElementById('pw-opt-numbers');
    const optSymbols = document.getElementById('pw-opt-symbols');
    const optAmbiguous = document.getElementById('pw-opt-ambiguous');
    const strengthFill = document.getElementById('pw-strength-fill');
    const strengthLabel = document.getElementById('pw-strength-label');

    function randomInt(max) {
      const buf = new Uint32Array(1);
      const limit = Math.floor(0xffffffff / max) * max;
      let val;
      do {
        window.crypto.getRandomValues(buf);
        val = buf[0];
      } while (val >= limit);
      return val % max;
    }

    function generate() {
      const length = parseInt(slider.value, 10) || 16;
      lenVal.textContent = String(length);

      let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      let lower = 'abcdefghijklmnopqrstuvwxyz';
      let numbers = '0123456789';
      let symbols = '!@#$%^&*()-_=+[]{};:,.<>?';

      if (optAmbiguous.checked) {
        const strip = (s) => s.replace(/[0O1lI]/g, '');
        upper = strip(upper);
        lower = strip(lower);
        numbers = strip(numbers);
      }

      const activeSets = [];
      if (optUpper.checked) activeSets.push(upper);
      if (optLower.checked) activeSets.push(lower);
      if (optNumbers.checked) activeSets.push(numbers);
      if (optSymbols.checked) activeSets.push(symbols);

      if (activeSets.length === 0) {
        optLower.checked = true;
        activeSets.push(lower);
        LifeDesk.toast('At least one character set must be active.', 'warning');
      }

      const pool = activeSets.join('');
      const chars = [];

      // Ensure at least one character from each chosen set
      activeSets.forEach((set) => {
        if (chars.length < length) {
          chars.push(set[randomInt(set.length)]);
        }
      });

      while (chars.length < length) {
        chars.push(pool[randomInt(pool.length)]);
      }

      // Fisher-Yates shuffle with crypto RNG
      for (let i = chars.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }

      output.value = chars.join('');
      updateStrength(length, pool.length);
    }

    function updateStrength(length, poolSize) {
      const entropy = Math.round(length * Math.log2(Math.max(poolSize, 2)));
      let label = 'Weak';
      let pct = 25;
      let color = 'var(--danger)';

      if (entropy >= 95) {
        label = `Very Strong (${entropy} bits)`;
        pct = 100;
        color = 'var(--success)';
      } else if (entropy >= 70) {
        label = `Strong (${entropy} bits)`;
        pct = 80;
        color = 'var(--success)';
      } else if (entropy >= 50) {
        label = `Good (${entropy} bits)`;
        pct = 55;
        color = 'var(--warning)';
      } else {
        label = `Weak (${entropy} bits)`;
        pct = 28;
        color = 'var(--danger)';
      }

      strengthFill.style.width = `${pct}%`;
      strengthFill.style.background = color;
      strengthLabel.textContent = label;
    }

    slider.addEventListener('input', generate);
    [optUpper, optLower, optNumbers, optSymbols, optAmbiguous].forEach((cb) =>
      cb.addEventListener('change', generate)
    );
    regenBtn.addEventListener('click', generate);
    copyBtn.addEventListener('click', () => copyText(output.value, 'Password copied!'));
    generate();
  }

  /* 3. QR Code Generator */
  function initQrGenerator() {
    const input = document.getElementById('qr-text-input');
    const sizeSelect = document.getElementById('qr-size-select');
    const eccSelect = document.getElementById('qr-ecc-select');
    const generateBtn = document.getElementById('qr-generate-btn');
    const downloadBtn = document.getElementById('qr-download-btn');
    const outputBox = document.getElementById('qr-output-box');
    const statusNote = document.getElementById('qr-status-note');

    function renderQR() {
      const text = input.value.trim();
      const size = parseInt(sizeSelect.value, 10) || 240;
      const eccKey = eccSelect.value || 'M';

      outputBox.innerHTML = '';
      if (!text) {
        outputBox.innerHTML = '<span class="muted">Enter text or URL</span>';
        return;
      }

      if (typeof window.QRCode === 'undefined') {
        outputBox.innerHTML =
          '<span style="color:#111;font-size:12px;text-align:center;padding:8px;">QR library (qrcodejs) unavailable offline. Connect to internet and reload.</span>';
        statusNote.textContent = 'CDN library failed to load';
        return;
      }

      const eccMap = {
        L: window.QRCode.CorrectLevel.L,
        M: window.QRCode.CorrectLevel.M,
        Q: window.QRCode.CorrectLevel.Q,
        H: window.QRCode.CorrectLevel.H
      };

      try {
        new window.QRCode(outputBox, {
          text,
          width: size,
          height: size,
          colorDark: '#000000',
          colorLight: '#ffffff',
          correctLevel: eccMap[eccKey] ?? window.QRCode.CorrectLevel.M
        });
        statusNote.textContent = `${size}×${size} px · Error Correction ${eccKey}`;
      } catch (err) {
        outputBox.innerHTML = '<span style="color:#b91c1c;font-size:12px;">Input too long for selected error correction level.</span>';
      }
    }

    function downloadQR() {
      const canvas = outputBox.querySelector('canvas');
      const img = outputBox.querySelector('img');

      if (canvas) {
        triggerDownload(canvas.toDataURL('image/png'), 'lifedesk-qr.png');
        LifeDesk.toast('QR PNG downloaded.', 'success');
        return;
      }
      if (img && img.src) {
        triggerDownload(img.src, 'lifedesk-qr.png');
        LifeDesk.toast('QR PNG downloaded.', 'success');
        return;
      }
      LifeDesk.toast('Generate a QR code first.', 'warning');
    }

    generateBtn.addEventListener('click', renderQR);
    sizeSelect.addEventListener('change', renderQR);
    eccSelect.addEventListener('change', renderQR);
    downloadBtn.addEventListener('click', downloadQR);

    // Wait briefly in case deferred qrcodejs loads right around DOMContentLoaded
    if (typeof window.QRCode !== 'undefined') {
      renderQR();
    } else {
      window.addEventListener('load', renderQR, { once: true });
    }
  }

  /* 4. Unit Converter */
  function initUnitConverter() {
    const categorySel = document.getElementById('unit-category-select');
    const fromVal = document.getElementById('unit-from-value');
    const fromUnit = document.getElementById('unit-from-unit');
    const toVal = document.getElementById('unit-to-value');
    const toUnit = document.getElementById('unit-to-unit');
    const swapBtn = document.getElementById('unit-swap-btn');
    const summaryEl = document.getElementById('unit-formula-summary');

    const CATEGORIES = {
      length: {
        base: 'm',
        units: {
          mm: { label: 'Millimeter (mm)', factor: 0.001 },
          cm: { label: 'Centimeter (cm)', factor: 0.01 },
          m: { label: 'Meter (m)', factor: 1 },
          km: { label: 'Kilometer (km)', factor: 1000 },
          in: { label: 'Inch (in)', factor: 0.0254 },
          ft: { label: 'Foot (ft)', factor: 0.3048 },
          yd: { label: 'Yard (yd)', factor: 0.9144 },
          mi: { label: 'Mile (mi)', factor: 1609.344 }
        },
        defaults: ['km', 'mi']
      },
      weight: {
        base: 'kg',
        units: {
          mg: { label: 'Milligram (mg)', factor: 0.000001 },
          g: { label: 'Gram (g)', factor: 0.001 },
          kg: { label: 'Kilogram (kg)', factor: 1 },
          t: { label: 'Metric Ton (t)', factor: 1000 },
          oz: { label: 'Ounce (oz)', factor: 0.028349523125 },
          lb: { label: 'Pound (lb)', factor: 0.45359237 }
        },
        defaults: ['kg', 'lb']
      },
      temperature: {
        units: {
          C: { label: 'Celsius (°C)' },
          F: { label: 'Fahrenheit (°F)' },
          K: { label: 'Kelvin (K)' }
        },
        defaults: ['C', 'F']
      },
      storage: {
        base: 'B',
        units: {
          B: { label: 'Bytes (B)', factor: 1 },
          KB: { label: 'Kilobytes (KB · 10³)', factor: 1e3 },
          MB: { label: 'Megabytes (MB · 10⁶)', factor: 1e6 },
          GB: { label: 'Gigabytes (GB · 10⁹)', factor: 1e9 },
          TB: { label: 'Terabytes (TB · 10¹²)', factor: 1e12 },
          KiB: { label: 'Kibibytes (KiB · 2¹⁰)', factor: 1024 },
          MiB: { label: 'Mebibytes (MiB · 2²⁰)', factor: 1024 ** 2 },
          GiB: { label: 'Gibibytes (GiB · 2³⁰)', factor: 1024 ** 3 }
        },
        defaults: ['GB', 'MB']
      }
    };

    function convertTemp(val, from, to) {
      if (from === to) return val;
      let c = val;
      if (from === 'F') c = (val - 32) * (5 / 9);
      else if (from === 'K') c = val - 273.15;

      if (to === 'C') return c;
      if (to === 'F') return c * (9 / 5) + 32;
      return c + 273.15;
    }

    function convert(val, from, to, catKey) {
      if (!Number.isFinite(val)) return NaN;
      if (catKey === 'temperature') return convertTemp(val, from, to);
      const units = CATEGORIES[catKey].units;
      const inBase = val * units[from].factor;
      return inBase / units[to].factor;
    }

    function formatNum(num) {
      if (!Number.isFinite(num)) return '';
      return Number(num.toPrecision(10)).toString();
    }

    function populateUnits() {
      const catKey = categorySel.value;
      const cat = CATEGORIES[catKey];
      const optionsHtml = Object.entries(cat.units)
        .map(([code, meta]) => `<option value="${code}">${meta.label}</option>`)
        .join('');
      fromUnit.innerHTML = optionsHtml;
      toUnit.innerHTML = optionsHtml;
      fromUnit.value = cat.defaults[0];
      toUnit.value = cat.defaults[1];
      updateFromLeft();
    }

    function updateSummary(left, right) {
      const l = Number.isFinite(left) ? left : 0;
      const r = Number.isFinite(right) ? formatNum(right) : '--';
      summaryEl.textContent = `${l} ${fromUnit.value} = ${r} ${toUnit.value}`;
    }

    function updateFromLeft() {
      const val = parseFloat(fromVal.value);
      const out = convert(val, fromUnit.value, toUnit.value, categorySel.value);
      toVal.value = formatNum(out);
      updateSummary(val, out);
    }

    function updateFromRight() {
      const val = parseFloat(toVal.value);
      const out = convert(val, toUnit.value, fromUnit.value, categorySel.value);
      fromVal.value = formatNum(out);
      updateSummary(out, val);
    }

    categorySel.addEventListener('change', populateUnits);
    fromVal.addEventListener('input', updateFromLeft);
    fromUnit.addEventListener('change', updateFromLeft);
    toUnit.addEventListener('change', updateFromLeft);
    toVal.addEventListener('input', updateFromRight);

    swapBtn.addEventListener('click', () => {
      const tmpUnit = fromUnit.value;
      fromUnit.value = toUnit.value;
      toUnit.value = tmpUnit;
      updateFromLeft();
    });

    populateUnits();
  }

  function copyText(text, successMsg) {
    if (!text) {
      LifeDesk.toast('Nothing to copy.', 'info');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => LifeDesk.toast(successMsg, 'success'),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      LifeDesk.toast(successMsg, 'success');
    } catch {
      LifeDesk.toast('Copy failed.', 'error');
    }
    ta.remove();
  }

  function triggerDownload(dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  LifeDesk.TextSecurity = { init, copyText };
})(window.LifeDesk = window.LifeDesk || {});

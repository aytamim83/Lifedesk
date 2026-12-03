/* ==========================================================================
   LifeDesk — Image Tools Module (js/image-tools.js)
   100% client-side via HTML5 Canvas API:
   1) Compressor & Resizer  2) Format Converter  3) Image to Base64
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;

  function init() {
    const tabBtns = document.querySelectorAll('[data-img-tab]');
    const panels = document.querySelectorAll('[data-img-panel]');
    if (!tabBtns.length) return;

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.imgTab;
        tabBtns.forEach((b) => {
          const active = b.dataset.imgTab === target;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => {
          const active = panel.dataset.imgPanel === target;
          panel.hidden = !active;
          panel.classList.toggle('is-active', active);
        });
      });
    });

    initCompressor();
    initConverter();
    initBase64();
  }

  function wireDropzone(dropzoneEl, fileInputEl, onFile) {
    dropzoneEl.addEventListener('click', () => fileInputEl.click());
    dropzoneEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInputEl.click();
      }
    });

    fileInputEl.addEventListener('change', () => {
      if (fileInputEl.files && fileInputEl.files[0]) {
        onFile(fileInputEl.files[0]);
      }
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      dropzoneEl.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzoneEl.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      dropzoneEl.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzoneEl.classList.remove('is-dragover');
      });
    });

    dropzoneEl.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) onFile(file);
    });
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('Please select a valid image file.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve({ img, dataUrl: reader.result, file });
        img.onerror = () => reject(new Error('Could not decode image.'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
  }

  function extFromMime(mime) {
    if (mime === 'image/jpeg') return 'jpg';
    if (mime === 'image/webp') return 'webp';
    return 'png';
  }

  function baseFilename(name) {
    return (name || 'image').replace(/\.[^.]+$/, '');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* 1. Compressor & Resizer */
  function initCompressor() {
    const dropzone = document.getElementById('img-comp-dropzone');
    const fileInput = document.getElementById('img-comp-input');
    const workspace = document.getElementById('img-comp-workspace');
    const widthInput = document.getElementById('img-comp-width');
    const heightInput = document.getElementById('img-comp-height');
    const aspectCb = document.getElementById('img-comp-aspect');
    const formatSel = document.getElementById('img-comp-format');
    const qualitySlider = document.getElementById('img-comp-quality');
    const qualityVal = document.getElementById('img-comp-quality-val');
    const origInfo = document.getElementById('img-comp-orig-info');
    const newInfo = document.getElementById('img-comp-new-info');
    const savingsEl = document.getElementById('img-comp-savings');
    const previewImg = document.getElementById('img-comp-preview');
    const downloadBtn = document.getElementById('img-comp-download-btn');

    let currentImg = null;
    let currentFile = null;
    let currentBlob = null;
    let previewUrl = null;
    let aspectRatio = 1;

    wireDropzone(dropzone, fileInput, async (file) => {
      try {
        const loaded = await loadImageFromFile(file);
        currentImg = loaded.img;
        currentFile = loaded.file;
        aspectRatio = currentImg.naturalWidth / Math.max(1, currentImg.naturalHeight);

        widthInput.value = currentImg.naturalWidth;
        heightInput.value = currentImg.naturalHeight;
        origInfo.textContent = `${Storage.formatBytes(file.size)} (${currentImg.naturalWidth}×${currentImg.naturalHeight})`;
        workspace.hidden = false;
        renderCompressed();
      } catch (err) {
        LifeDesk.toast(err.message, 'error');
      }
    });

    function renderCompressed() {
      if (!currentImg || !currentFile) return;
      const w = Math.max(1, parseInt(widthInput.value, 10) || currentImg.naturalWidth);
      const h = Math.max(1, parseInt(heightInput.value, 10) || currentImg.naturalHeight);
      const mime = formatSel.value;
      const quality = Math.min(1, Math.max(0.1, (parseInt(qualitySlider.value, 10) || 80) / 100));
      qualityVal.textContent = mime === 'image/png' ? 'Lossless' : `${Math.round(quality * 100)}%`;

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(currentImg, 0, 0, w, h);

      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          currentBlob = blob;
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          previewUrl = URL.createObjectURL(blob);
          previewImg.src = previewUrl;

          newInfo.textContent = `${Storage.formatBytes(blob.size)} (${w}×${h})`;
          const diffPct = ((currentFile.size - blob.size) / currentFile.size) * 100;
          savingsEl.textContent =
            diffPct >= 0 ? `-${diffPct.toFixed(1)}% smaller` : `+${Math.abs(diffPct).toFixed(1)}% larger`;
          savingsEl.className = `mono ${diffPct >= 0 ? 'text-success' : 'text-warning'}`;
        },
        mime,
        quality
      );
    }

    widthInput.addEventListener('input', () => {
      if (aspectCb.checked && currentImg) {
        const w = Math.max(1, parseInt(widthInput.value, 10) || 1);
        heightInput.value = Math.max(1, Math.round(w / aspectRatio));
      }
      renderCompressed();
    });

    heightInput.addEventListener('input', () => {
      if (aspectCb.checked && currentImg) {
        const h = Math.max(1, parseInt(heightInput.value, 10) || 1);
        widthInput.value = Math.max(1, Math.round(h * aspectRatio));
      }
      renderCompressed();
    });

    formatSel.addEventListener('change', renderCompressed);
    qualitySlider.addEventListener('input', renderCompressed);

    downloadBtn.addEventListener('click', () => {
      if (!currentBlob || !currentFile) return;
      const ext = extFromMime(formatSel.value);
      downloadBlob(currentBlob, `${baseFilename(currentFile.name)}-compressed.${ext}`);
      LifeDesk.toast('Compressed image downloaded.', 'success');
    });
  }

  /* 2. Format Converter */
  function initConverter() {
    const dropzone = document.getElementById('img-conv-dropzone');
    const fileInput = document.getElementById('img-conv-input');
    const workspace = document.getElementById('img-conv-workspace');
    const formatSel = document.getElementById('img-conv-format');
    const qualitySlider = document.getElementById('img-conv-quality');
    const qualityVal = document.getElementById('img-conv-quality-val');
    const bgWrap = document.getElementById('img-conv-bg-wrap');
    const bgInput = document.getElementById('img-conv-bg');
    const infoEl = document.getElementById('img-conv-info');
    const previewImg = document.getElementById('img-conv-preview');
    const downloadBtn = document.getElementById('img-conv-download-btn');

    let currentImg = null;
    let currentFile = null;
    let currentBlob = null;
    let previewUrl = null;

    wireDropzone(dropzone, fileInput, async (file) => {
      try {
        const loaded = await loadImageFromFile(file);
        currentImg = loaded.img;
        currentFile = loaded.file;
        workspace.hidden = false;
        renderConverted();
      } catch (err) {
        LifeDesk.toast(err.message, 'error');
      }
    });

    function renderConverted() {
      if (!currentImg || !currentFile) return;
      const mime = formatSel.value;
      const quality = Math.min(1, Math.max(0.1, (parseInt(qualitySlider.value, 10) || 92) / 100));
      qualityVal.textContent = mime === 'image/png' ? 'Lossless' : `${Math.round(quality * 100)}%`;
      bgWrap.hidden = mime !== 'image/jpeg';

      const canvas = document.createElement('canvas');
      canvas.width = currentImg.naturalWidth;
      canvas.height = currentImg.naturalHeight;
      const ctx = canvas.getContext('2d');

      if (mime === 'image/jpeg') {
        ctx.fillStyle = bgInput.value || '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(currentImg, 0, 0);

      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          currentBlob = blob;
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          previewUrl = URL.createObjectURL(blob);
          previewImg.src = previewUrl;
          infoEl.textContent = `${extFromMime(mime).toUpperCase()} · ${currentImg.naturalWidth}×${currentImg.naturalHeight} · ${Storage.formatBytes(blob.size)}`;
        },
        mime,
        quality
      );
    }

    formatSel.addEventListener('change', renderConverted);
    qualitySlider.addEventListener('input', renderConverted);
    bgInput.addEventListener('input', renderConverted);

    downloadBtn.addEventListener('click', () => {
      if (!currentBlob || !currentFile) return;
      const ext = extFromMime(formatSel.value);
      downloadBlob(currentBlob, `${baseFilename(currentFile.name)}.${ext}`);
      LifeDesk.toast(`Downloaded ${ext.toUpperCase()} image.`, 'success');
    });
  }

  /* 3. Image to Base64 */
  function initBase64() {
    const dropzone = document.getElementById('img-b64-dropzone');
    const fileInput = document.getElementById('img-b64-input');
    const workspace = document.getElementById('img-b64-workspace');
    const previewImg = document.getElementById('img-b64-preview');
    const metaEl = document.getElementById('img-b64-meta');
    const stripCb = document.getElementById('img-b64-strip-prefix');
    const outputEl = document.getElementById('img-b64-output');
    const copyBtn = document.getElementById('img-b64-copy-btn');
    const downloadBtn = document.getElementById('img-b64-download-btn');

    let fullDataUri = '';
    let currentFilename = 'image';

    wireDropzone(dropzone, fileInput, async (file) => {
      try {
        const loaded = await loadImageFromFile(file);
        fullDataUri = loaded.dataUrl;
        currentFilename = baseFilename(file.name);
        previewImg.src = fullDataUri;
        metaEl.textContent = `${file.name} · ${loaded.img.naturalWidth}×${loaded.img.naturalHeight} · ${Storage.formatBytes(file.size)}`;
        workspace.hidden = false;
        updateOutput();
      } catch (err) {
        LifeDesk.toast(err.message, 'error');
      }
    });

    function updateOutput() {
      if (!fullDataUri) return;
      if (stripCb.checked) {
        const idx = fullDataUri.indexOf(',');
        outputEl.value = idx >= 0 ? fullDataUri.slice(idx + 1) : fullDataUri;
      } else {
        outputEl.value = fullDataUri;
      }
    }

    stripCb.addEventListener('change', updateOutput);

    copyBtn.addEventListener('click', () => {
      if (LifeDesk.TextSecurity && typeof LifeDesk.TextSecurity.copyText === 'function') {
        LifeDesk.TextSecurity.copyText(outputEl.value, 'Base64 string copied!');
      }
    });

    downloadBtn.addEventListener('click', () => {
      if (!outputEl.value) return;
      const blob = new Blob([outputEl.value], { type: 'text/plain;charset=utf-8' });
      downloadBlob(blob, `${currentFilename}-base64.txt`);
      LifeDesk.toast('Base64 text file downloaded.', 'success');
    });
  }

  LifeDesk.ImageTools = { init };
})(window.LifeDesk = window.LifeDesk || {});

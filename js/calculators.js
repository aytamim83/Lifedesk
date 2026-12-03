/* ==========================================================================
   LifeDesk — Smart Calculators Module (js/calculators.js)
   Age, Percentage & Discount, BMI, Date Difference, and Loan EMI calculators.
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;

  function init() {
    const tabBtns = document.querySelectorAll('[data-calc-tab]');
    const panels = document.querySelectorAll('[data-calc-panel]');
    if (!tabBtns.length) return;

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.calcTab;
        tabBtns.forEach((b) => {
          const active = b.dataset.calcTab === target;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => {
          const active = panel.dataset.calcPanel === target;
          panel.hidden = !active;
          panel.classList.toggle('is-active', active);
        });
      });
    });

    initAgeCalculator();
    initPercentageCalculator();
    initBmiCalculator();
    initDateDiffCalculator();
    initEmiCalculator();
  }

  function parseLocalDate(str) {
    if (!str) return null;
    const [y, m, d] = str.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }

  function exactYMD(startDate, endDate) {
    let start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    let end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
    if (end < start) {
      const tmp = start;
      start = end;
      end = tmp;
    }

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
      days += prevMonthLastDay;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    const totalDays = Math.round((end - start) / 86400000);
    return { years, months, days, totalDays };
  }

  /* 1. Age Calculator */
  function initAgeCalculator() {
    const dobInput = document.getElementById('calc-age-dob');
    const targetInput = document.getElementById('calc-age-target');
    const btn = document.getElementById('calc-age-btn');
    const resultBox = document.getElementById('calc-age-result');

    targetInput.value = Storage.todayISO();

    function calculate() {
      const dob = parseLocalDate(dobInput.value);
      const target = parseLocalDate(targetInput.value) || new Date();
      if (!dob) {
        resultBox.innerHTML = '<p class="muted">Please choose a valid date of birth.</p>';
        return;
      }
      if (dob > target) {
        resultBox.innerHTML = '<p class="text-danger">Date of birth cannot be after the target date.</p>';
        return;
      }

      const { years, months, days, totalDays } = exactYMD(dob, target);
      const totalMonths = years * 12 + months;
      const totalWeeks = Math.floor(totalDays / 7);

      let nextBday = new Date(target.getFullYear(), dob.getMonth(), dob.getDate());
      if (nextBday < target) {
        nextBday = new Date(target.getFullYear() + 1, dob.getMonth(), dob.getDate());
      }
      const daysUntilBday = Math.round((nextBday - target) / 86400000);

      resultBox.innerHTML = `
        <div class="result-grid">
          <div class="result-stat"><small>Exact Age</small><strong>${years}y ${months}m ${days}d</strong></div>
          <div class="result-stat"><small>Total Months</small><strong>${totalMonths.toLocaleString()}</strong></div>
          <div class="result-stat"><small>Total Weeks</small><strong>${totalWeeks.toLocaleString()}</strong></div>
          <div class="result-stat"><small>Total Days</small><strong>${totalDays.toLocaleString()}</strong></div>
        </div>
        <p class="muted mt-sm">${
          daysUntilBday === 0
            ? 'Happy Birthday! Today is the birthday.'
            : `Next birthday in <strong>${daysUntilBday}</strong> day(s).`
        }</p>
      `;
    }

    btn.addEventListener('click', calculate);
    dobInput.addEventListener('change', calculate);
    targetInput.addEventListener('change', calculate);
  }

  /* 2. Percentage & Discount Calculator */
  function initPercentageCalculator() {
    const rate = document.getElementById('calc-pct-rate');
    const base = document.getElementById('calc-pct-base');
    const pctResult = document.getElementById('calc-pct-result');

    const fromVal = document.getElementById('calc-pct-from');
    const toVal = document.getElementById('calc-pct-to');
    const changeResult = document.getElementById('calc-pct-change-result');

    const discPrice = document.getElementById('calc-disc-price');
    const discPct = document.getElementById('calc-disc-pct');
    const discTax = document.getElementById('calc-disc-tax');
    const discResult = document.getElementById('calc-disc-result');

    function updatePct() {
      const r = parseFloat(rate.value) || 0;
      const b = parseFloat(base.value) || 0;
      const res = (r / 100) * b;
      pctResult.innerHTML = `${r}% of ${b} = <strong>${res.toLocaleString(undefined, { maximumFractionDigits: 4 })}</strong>`;
    }

    function updateChange() {
      const a = parseFloat(fromVal.value);
      const b = parseFloat(toVal.value);
      if (!Number.isFinite(a) || a === 0 || !Number.isFinite(b)) {
        changeResult.innerHTML = 'Change: <strong>N/A (base cannot be 0)</strong>';
        return;
      }
      const diff = ((b - a) / Math.abs(a)) * 100;
      const sign = diff > 0 ? '+' : '';
      changeResult.innerHTML = `Change: <strong class="${diff >= 0 ? 'text-success' : 'text-danger'}">${sign}${diff.toFixed(2)}%</strong>`;
    }

    function updateDiscount() {
      const price = Math.max(0, parseFloat(discPrice.value) || 0);
      const pct = Math.min(100, Math.max(0, parseFloat(discPct.value) || 0));
      const tax = Math.max(0, parseFloat(discTax.value) || 0);

      const saved = (price * pct) / 100;
      const afterDiscount = price - saved;
      const taxAmount = (afterDiscount * tax) / 100;
      const finalPrice = afterDiscount + taxAmount;

      discResult.innerHTML = `
        <div class="result-grid">
          <div class="result-stat"><small>Final Price</small><strong>${Storage.formatCurrency(finalPrice)}</strong></div>
          <div class="result-stat"><small>You Save</small><strong class="text-success">${Storage.formatCurrency(saved)}</strong></div>
          <div class="result-stat"><small>Tax Added</small><strong>${Storage.formatCurrency(taxAmount)}</strong></div>
        </div>
      `;
    }

    [rate, base].forEach((el) => el.addEventListener('input', updatePct));
    [fromVal, toVal].forEach((el) => el.addEventListener('input', updateChange));
    [discPrice, discPct, discTax].forEach((el) => el.addEventListener('input', updateDiscount));

    updatePct();
    updateChange();
    updateDiscount();
  }

  /* 3. BMI Calculator */
  function initBmiCalculator() {
    const unitRadios = document.querySelectorAll('input[name="bmi-unit"]');
    const metricBox = document.getElementById('bmi-metric-inputs');
    const imperialBox = document.getElementById('bmi-imperial-inputs');
    const heightCm = document.getElementById('bmi-height-cm');
    const weightKg = document.getElementById('bmi-weight-kg');
    const heightFt = document.getElementById('bmi-height-ft');
    const heightIn = document.getElementById('bmi-height-in');
    const weightLbs = document.getElementById('bmi-weight-lbs');
    const btn = document.getElementById('calc-bmi-btn');
    const resultBox = document.getElementById('calc-bmi-result');

    function currentMode() {
      const checked = document.querySelector('input[name="bmi-unit"]:checked');
      return checked ? checked.value : 'metric';
    }

    function toggleUnitInputs() {
      const mode = currentMode();
      metricBox.hidden = mode !== 'metric';
      imperialBox.hidden = mode !== 'imperial';
      calculate();
    }

    function calculate() {
      let meters = 0;
      let kg = 0;

      if (currentMode() === 'metric') {
        meters = (parseFloat(heightCm.value) || 0) / 100;
        kg = parseFloat(weightKg.value) || 0;
      } else {
        const totalInches = (parseFloat(heightFt.value) || 0) * 12 + (parseFloat(heightIn.value) || 0);
        meters = totalInches * 0.0254;
        kg = (parseFloat(weightLbs.value) || 0) * 0.45359237;
      }

      if (meters <= 0 || kg <= 0) {
        resultBox.innerHTML = '<p class="muted">Enter positive height and weight values.</p>';
        return;
      }

      const bmi = kg / (meters * meters);
      let category = 'Normal Weight';
      let colorClass = 'text-success';

      if (bmi < 18.5) {
        category = 'Underweight';
        colorClass = 'text-warning';
      } else if (bmi < 25) {
        category = 'Normal Weight';
        colorClass = 'text-success';
      } else if (bmi < 30) {
        category = 'Overweight';
        colorClass = 'text-warning';
      } else {
        category = 'Obese';
        colorClass = 'text-danger';
      }

      const minHealthyKg = 18.5 * meters * meters;
      const maxHealthyKg = 24.9 * meters * meters;
      const markerPct = Math.min(98, Math.max(2, ((bmi - 12) / (40 - 12)) * 100));

      resultBox.innerHTML = `
        <div class="result-grid">
          <div class="result-stat"><small>Your BMI</small><strong>${bmi.toFixed(1)}</strong></div>
          <div class="result-stat"><small>Health Category</small><strong class="${colorClass}">${category}</strong></div>
          <div class="result-stat"><small>Healthy Weight Range</small><strong>${minHealthyKg.toFixed(1)} – ${maxHealthyKg.toFixed(1)} kg</strong></div>
        </div>
        <div class="bmi-scale" aria-label="BMI scale from underweight to obese">
          <div class="bmi-marker" style="left: ${markerPct}%" title="BMI ${bmi.toFixed(1)}"></div>
        </div>
        <div class="progress-top muted">
          <span>Underweight (&lt;18.5)</span>
          <span>Normal (18.5–24.9)</span>
          <span>Overweight (25–29.9)</span>
          <span>Obese (30+)</span>
        </div>
      `;
    }

    unitRadios.forEach((r) => r.addEventListener('change', toggleUnitInputs));
    btn.addEventListener('click', calculate);
    [heightCm, weightKg, heightFt, heightIn, weightLbs].forEach((el) =>
      el.addEventListener('input', calculate)
    );
    calculate();
  }

  /* 4. Date Difference Calculator */
  function initDateDiffCalculator() {
    const startInput = document.getElementById('calc-dd-start');
    const endInput = document.getElementById('calc-dd-end');
    const btn = document.getElementById('calc-dd-btn');
    const resultBox = document.getElementById('calc-dd-result');

    const today = Storage.todayISO();
    startInput.value = today;
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);
    endInput.value = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-${String(nextMonth.getDate()).padStart(2, '0')}`;

    function countWeekdays(a, b) {
      let start = new Date(a);
      let end = new Date(b);
      if (end < start) [start, end] = [end, start];
      let count = 0;
      const cur = new Date(start);
      while (cur < end) {
        const day = cur.getDay();
        if (day !== 0 && day !== 6) count++;
        cur.setDate(cur.getDate() + 1);
      }
      return count;
    }

    function calculate() {
      const start = parseLocalDate(startInput.value);
      const end = parseLocalDate(endInput.value);
      if (!start || !end) {
        resultBox.innerHTML = '<p class="muted">Select both start and end dates.</p>';
        return;
      }
      const { years, months, days, totalDays } = exactYMD(start, end);
      const weeks = Math.floor(totalDays / 7);
      const remDays = totalDays % 7;
      const weekdays = totalDays <= 20000 ? countWeekdays(start, end) : 'N/A';

      resultBox.innerHTML = `
        <div class="result-grid">
          <div class="result-stat"><small>Calendar Span</small><strong>${years}y ${months}m ${days}d</strong></div>
          <div class="result-stat"><small>Total Days</small><strong>${totalDays.toLocaleString()}</strong></div>
          <div class="result-stat"><small>Weeks &amp; Days</small><strong>${weeks}w ${remDays}d</strong></div>
          <div class="result-stat"><small>Weekdays (Mon–Fri)</small><strong>${typeof weekdays === 'number' ? weekdays.toLocaleString() : weekdays}</strong></div>
        </div>
      `;
    }

    btn.addEventListener('click', calculate);
    startInput.addEventListener('change', calculate);
    endInput.addEventListener('change', calculate);
    calculate();
  }

  /* 5. Loan EMI Calculator */
  function initEmiCalculator() {
    const principalInput = document.getElementById('calc-emi-principal');
    const rateInput = document.getElementById('calc-emi-rate');
    const tenureInput = document.getElementById('calc-emi-tenure');
    const unitSelect = document.getElementById('calc-emi-unit');
    const btn = document.getElementById('calc-emi-btn');
    const resultBox = document.getElementById('calc-emi-result');

    function calculate() {
      const P = parseFloat(principalInput.value) || 0;
      const annualRate = parseFloat(rateInput.value) || 0;
      const rawTenure = parseInt(tenureInput.value, 10) || 0;
      const n = unitSelect.value === 'years' ? rawTenure * 12 : rawTenure;

      if (P <= 0 || n <= 0 || annualRate < 0) {
        resultBox.innerHTML = '<p class="muted">Enter valid loan amount, interest rate, and tenure.</p>';
        return;
      }

      const r = annualRate / 12 / 100;
      let emi = 0;
      if (r === 0) {
        emi = P / n;
      } else {
        const factor = Math.pow(1 + r, n);
        emi = (P * r * factor) / (factor - 1);
      }

      const totalPayment = emi * n;
      const totalInterest = totalPayment - P;
      const principalPct = Math.round((P / totalPayment) * 100);

      resultBox.innerHTML = `
        <div class="result-grid">
          <div class="result-stat"><small>Monthly EMI</small><strong>${Storage.formatCurrency(emi)}</strong></div>
          <div class="result-stat"><small>Total Interest</small><strong class="text-warning">${Storage.formatCurrency(totalInterest)}</strong></div>
          <div class="result-stat"><small>Total Payable (${n} mo)</small><strong>${Storage.formatCurrency(totalPayment)}</strong></div>
        </div>
        <div class="emi-ratio-bar" title="Principal ${principalPct}% / Interest ${100 - principalPct}%">
          <div class="emi-ratio-principal" style="width: ${principalPct}%"></div>
        </div>
        <div class="progress-top muted mt-sm">
          <span>Principal (${principalPct}%)</span>
          <span>Interest (${100 - principalPct}%)</span>
        </div>
      `;
    }

    btn.addEventListener('click', calculate);
    [principalInput, rateInput, tenureInput, unitSelect].forEach((el) =>
      el.addEventListener('input', calculate)
    );
    calculate();
  }

  LifeDesk.Calculators = { init };
})(window.LifeDesk = window.LifeDesk || {});

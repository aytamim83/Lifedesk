/* ==========================================================================
   LifeDesk — Focus & Habits Module (js/focus.js)
   1) Optional Muslim Prayer Time Countdown (Visual only — no audio)
   2) Pomodoro Focus Timer (Focus, Short Break, Long Break, Custom)
   3) Daily Habit & Streak Tracker (Active streak, Best streak, 7-day bar)
   4) Important Dates & Countdown Tracker (Nearest countdown on Dashboard)
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const { Storage } = LifeDesk;

  const CITY_PRESETS = {
    dhaka: { label: 'Dhaka, BD', lat: 23.8103, lon: 90.4125 },
    chittagong: { label: 'Chattogram, BD', lat: 22.3569, lon: 91.7832 },
    sylhet: { label: 'Sylhet, BD', lat: 24.8949, lon: 91.8687 },
    makkah: { label: 'Makkah, SA', lat: 21.4225, lon: 39.8262 },
    madinah: { label: 'Madinah, SA', lat: 24.5247, lon: 39.5692 },
    istanbul: { label: 'Istanbul, TR', lat: 41.0082, lon: 28.9784 },
    dubai: { label: 'Dubai, AE', lat: 25.2048, lon: 55.2708 },
    kuala_lumpur: { label: 'Kuala Lumpur, MY', lat: 3.139, lon: 101.6869 },
    jakarta: { label: 'Jakarta, ID', lat: -6.2088, lon: 106.8456 },
    london: { label: 'London, UK', lat: 51.5072, lon: -0.1276 },
    new_york: { label: 'New York, US', lat: 40.7128, lon: -74.006 }
  };

  const PRAYER_ARRIVAL_WINDOW_MS = 5 * 60 * 1000; // 5-minute quiet visual banner window

  const dom = {};

  function t(key) {
    return LifeDesk.I18n ? LifeDesk.I18n.t(key) : key;
  }

  // Ephemeral Pomodoro runtime state (reset cleanly if needed)
  const pomRuntime = {
    mode: 'focus', // 'focus' | 'short' | 'long' | 'custom'
    totalSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    running: false,
    intervalId: null,
    endTimestamp: null
  };

  let prayerIntervalId = null;

  /* ========================================================================
     Astronomical Prayer Time Calculation (Karachi / MWL 18° Fajr & Isha)
     ======================================================================== */
  function deg2rad(d) {
    return (d * Math.PI) / 180;
  }

  function rad2deg(r) {
    return (r * 180) / Math.PI;
  }

  function fixAngle(a) {
    return a - 360 * Math.floor(a / 360);
  }

  function fixHour(h) {
    return h - 24 * Math.floor(h / 24);
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function julianDate(year, month, day) {
    let y = year;
    let m = month;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
  }

  function computePrayerTimesForDate(dateObj, lat, lon, asrMethod = 'standard') {
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();
    const tz = -dateObj.getTimezoneOffset() / 60;

    const jd = julianDate(year, month, day) + 0.5 - lon / 360;
    const d = jd - 2451545.0;

    const g = deg2rad(fixAngle(357.529 + 0.98560028 * d));
    const q = fixAngle(280.459 + 0.98564736 * d);
    const L = deg2rad(fixAngle(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)));
    const e = deg2rad(23.439 - 0.00000036 * d);

    const RA = rad2deg(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15;
    const EqT = q / 15 - fixHour(RA);
    const decl = Math.asin(Math.sin(e) * Math.sin(L));
    const latRad = deg2rad(lat);

    const dhuhrHour = fixHour(12 + tz - lon / 15 - EqT) + 1 / 60;

    function hourAngleForAltitude(altRad) {
      const cosHA =
        (Math.sin(altRad) - Math.sin(latRad) * Math.sin(decl)) /
        (Math.cos(latRad) * Math.cos(decl));
      return rad2deg(Math.acos(clamp(cosHA, -1, 1))) / 15;
    }

    const fajrHA = hourAngleForAltitude(deg2rad(-18));
    const maghribHA = hourAngleForAltitude(deg2rad(-0.833));
    const ishaHA = hourAngleForAltitude(deg2rad(-18));

    const asrFactor = asrMethod === 'hanafi' ? 2 : 1;
    const asrAltRad = Math.atan(1 / (asrFactor + Math.tan(Math.abs(latRad - decl))));
    const asrHA = hourAngleForAltitude(asrAltRad);

    function hoursToDate(hrs) {
      const normalized = fixHour(hrs);
      const h = Math.floor(normalized);
      const minFloat = (normalized - h) * 60;
      const m = Math.floor(minFloat);
      const s = Math.round((minFloat - m) * 60);
      return new Date(year, month - 1, day, h, m, s, 0);
    }

    return [
      { name: 'Fajr', time: hoursToDate(dhuhrHour - fajrHA) },
      { name: 'Dhuhr', time: hoursToDate(dhuhrHour) },
      { name: 'Asr', time: hoursToDate(dhuhrHour + asrHA) },
      { name: 'Maghrib', time: hoursToDate(dhuhrHour + maghribHA) },
      { name: 'Isha', time: hoursToDate(dhuhrHour + ishaHA) }
    ];
  }

  function formatHMS(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  }

  function formatShortTime(dateObj) {
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit'
    }).format(dateObj);
  }

  function getPrayerSnapshot(now = new Date()) {
    const prayerCfg = Storage.getState().focus.prayer;
    const todayList = computePrayerTimesForDate(now, prayerCfg.lat, prayerCfg.lon, prayerCfg.asrMethod);

    // Check if any prayer time arrived within the last 5 minutes (quiet visual banner)
    let activeBannerPrayer = null;
    for (let i = todayList.length - 1; i >= 0; i--) {
      const diff = now.getTime() - todayList[i].time.getTime();
      if (diff >= 0 && diff < PRAYER_ARRIVAL_WINDOW_MS) {
        activeBannerPrayer = todayList[i];
        break;
      }
    }

    let nextPrayer = todayList.find((p) => p.time.getTime() > now.getTime());
    let isTomorrow = false;

    if (!nextPrayer) {
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const tomorrowList = computePrayerTimesForDate(
        tomorrow,
        prayerCfg.lat,
        prayerCfg.lon,
        prayerCfg.asrMethod
      );
      nextPrayer = tomorrowList[0]; // Fajr tomorrow
      isTomorrow = true;
    }

    const remainingMs = Math.max(0, nextPrayer.time.getTime() - now.getTime());

    return {
      todayList,
      nextPrayer,
      isTomorrow,
      remainingMs,
      countdownText: formatHMS(remainingMs),
      activeBannerPrayer
    };
  }

  /* ========================================================================
     Initialization
     ======================================================================== */
  function init() {
    // First-time prompt & Dashboard elements
    dom.dashWelcomePrompt = document.getElementById('dash-prayer-welcome');
    dom.dashWelcomeYes = document.getElementById('dash-prayer-yes');
    dom.dashWelcomeNo = document.getElementById('dash-prayer-no');
    dom.dashPrayerCard = document.getElementById('dash-prayer-card');
    dom.dashPrayerBanner = document.getElementById('dash-prayer-banner');
    dom.dashPrayerNextName = document.getElementById('dash-prayer-next-name');
    dom.dashPrayerNextTime = document.getElementById('dash-prayer-next-time');
    dom.dashPrayerCountdown = document.getElementById('dash-prayer-countdown');
    dom.dashPrayerLocation = document.getElementById('dash-prayer-location');

    dom.dashFocusSessions = document.getElementById('dash-focus-sessions');
    dom.dashFocusHabits = document.getElementById('dash-focus-habits');
    dom.dashNearestCountdown = document.getElementById('dash-nearest-countdown');

    // Focus Page — Prayer Card
    dom.focusPrayerCard = document.getElementById('focus-prayer-card');
    dom.focusPrayerDisabledNote = document.getElementById('focus-prayer-disabled-note');
    dom.focusPrayerEnableBtn = document.getElementById('focus-prayer-enable-btn');
    dom.focusPrayerBanner = document.getElementById('focus-prayer-banner');
    dom.focusPrayerNextName = document.getElementById('focus-prayer-next-name');
    dom.focusPrayerNextTime = document.getElementById('focus-prayer-next-time');
    dom.focusPrayerCountdown = document.getElementById('focus-prayer-countdown');
    dom.focusPrayerSchedule = document.getElementById('focus-prayer-schedule');
    dom.focusPrayerCity = document.getElementById('focus-prayer-city');
    dom.focusPrayerGeoBtn = document.getElementById('focus-prayer-geo-btn');
    dom.focusPrayerAsr = document.getElementById('focus-prayer-asr');

    // Focus Page — Pomodoro
    dom.pomModeBtns = document.querySelectorAll('[data-pom-mode]');
    dom.pomCustomWrap = document.getElementById('pom-custom-wrap');
    dom.pomCustomInput = document.getElementById('pom-custom-minutes');
    dom.pomCustomApply = document.getElementById('pom-custom-apply');
    dom.pomClockStage = document.getElementById('pom-clock-stage');
    dom.pomDisplay = document.getElementById('pom-time-display');
    dom.pomModeLabel = document.getElementById('pom-mode-label');
    dom.pomProgressFill = document.getElementById('pom-progress-fill');
    dom.pomStartBtn = document.getElementById('pom-start-btn');
    dom.pomPauseBtn = document.getElementById('pom-pause-btn');
    dom.pomResetBtn = document.getElementById('pom-reset-btn');
    dom.pomTodayCount = document.getElementById('pom-today-count');

    // Focus Page — Habits
    dom.habitForm = document.getElementById('habit-form');
    dom.habitName = document.getElementById('habit-name');
    dom.habitIcon = document.getElementById('habit-icon');
    dom.habitFreq = document.getElementById('habit-frequency');
    dom.habitList = document.getElementById('habit-list');
    dom.navBadgeFocus = document.getElementById('nav-badge-focus');

    // Focus Page — Countdowns
    dom.countdownForm = document.getElementById('countdown-form');
    dom.countdownTitle = document.getElementById('countdown-title');
    dom.countdownCategory = document.getElementById('countdown-category');
    dom.countdownDate = document.getElementById('countdown-date');
    dom.countdownList = document.getElementById('countdown-list');

    // Settings Controls
    dom.settingsPrayerToggle = document.getElementById('settings-prayer-toggle');
    dom.settingsPrayerCity = document.getElementById('settings-prayer-city');
    dom.settingsPrayerStatus = document.getElementById('settings-prayer-status');

    if (!dom.pomDisplay) return;

    wireWelcomePrompt();
    wirePrayerControls();
    wirePomodoro();
    wireHabits();
    wireCountdowns();
    wireSettingsControls();

    rolloverPomodoroDayIfNeeded();
    render();
    startPrayerTicker();
  }

  /* ========================================================================
     1. Prayer Welcome Prompt & Controls
     ======================================================================== */
  function wireWelcomePrompt() {
    if (dom.dashWelcomeYes) {
      dom.dashWelcomeYes.addEventListener('click', () => {
        const prayer = Storage.getState().focus.prayer;
        prayer.promptAnswered = true;
        prayer.enabled = true;
        Storage.logActivity('Focus', 'Enabled live Prayer (Namaz) countdown');
        Storage.save();
        renderPrayerUI();
        LifeDesk.toast('Prayer countdown enabled (Dhaka default; you can use GPS or switch city).', 'success');
        requestGeolocation(true);
      });
    }

    if (dom.dashWelcomeNo) {
      dom.dashWelcomeNo.addEventListener('click', () => {
        const prayer = Storage.getState().focus.prayer;
        prayer.promptAnswered = true;
        prayer.enabled = false;
        Storage.save();
        renderPrayerUI();
        LifeDesk.toast('Skipped Prayer countdown. You can enable it anytime in Settings.', 'info');
      });
    }
  }

  function wirePrayerControls() {
    if (dom.focusPrayerEnableBtn) {
      dom.focusPrayerEnableBtn.addEventListener('click', () => {
        const prayer = Storage.getState().focus.prayer;
        prayer.promptAnswered = true;
        prayer.enabled = true;
        Storage.save();
        renderPrayerUI();
        LifeDesk.toast('Prayer countdown enabled.', 'success');
      });
    }

    if (dom.focusPrayerCity) {
      dom.focusPrayerCity.addEventListener('change', () => {
        applyCitySelection(dom.focusPrayerCity.value);
      });
    }

    if (dom.focusPrayerAsr) {
      dom.focusPrayerAsr.addEventListener('change', () => {
        Storage.getState().focus.prayer.asrMethod = dom.focusPrayerAsr.value;
        Storage.save();
        renderPrayerUI();
      });
    }

    if (dom.focusPrayerGeoBtn) {
      dom.focusPrayerGeoBtn.addEventListener('click', () => requestGeolocation(false));
    }
  }

  function applyCitySelection(cityKey) {
    const preset = CITY_PRESETS[cityKey];
    if (!preset) return;
    const prayer = Storage.getState().focus.prayer;
    prayer.cityKey = cityKey;
    prayer.lat = preset.lat;
    prayer.lon = preset.lon;
    prayer.locationLabel = preset.label;
    Storage.save();
    renderPrayerUI();
    LifeDesk.toast(`Prayer location set to ${preset.label}.`, 'info');
  }

  function requestGeolocation(silentOnDeny) {
    if (!navigator.geolocation) {
      if (!silentOnDeny) LifeDesk.toast('Geolocation is not supported in this browser.', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const prayer = Storage.getState().focus.prayer;
        prayer.cityKey = 'geo';
        prayer.lat = Number(pos.coords.latitude.toFixed(4));
        prayer.lon = Number(pos.coords.longitude.toFixed(4));
        prayer.locationLabel = `My Location (${prayer.lat.toFixed(2)}, ${prayer.lon.toFixed(2)})`;
        Storage.save();
        renderPrayerUI();
        LifeDesk.toast('Updated prayer times using browser location.', 'success');
      },
      () => {
        if (!silentOnDeny) {
          LifeDesk.toast('Location permission denied — using selected city fallback.', 'info');
        }
      },
      { timeout: 6000, maximumAge: 600000 }
    );
  }

  function startPrayerTicker() {
    if (prayerIntervalId) clearInterval(prayerIntervalId);
    prayerIntervalId = setInterval(() => {
      if (Storage.getState().focus.prayer.enabled) {
        updatePrayerCountdownsOnly();
      }
    }, 1000);
  }

  function updatePrayerCountdownsOnly() {
    const snap = getPrayerSnapshot(new Date());
    const nextLabel = `${snap.nextPrayer.name}${snap.isTomorrow ? ' (Tomorrow)' : ''}`;
    const nextTimeStr = formatShortTime(snap.nextPrayer.time);

    if (dom.dashPrayerNextName) dom.dashPrayerNextName.textContent = nextLabel;
    if (dom.dashPrayerNextTime) dom.dashPrayerNextTime.textContent = nextTimeStr;
    if (dom.dashPrayerCountdown) dom.dashPrayerCountdown.textContent = snap.countdownText;

    if (dom.focusPrayerNextName) dom.focusPrayerNextName.textContent = nextLabel;
    if (dom.focusPrayerNextTime) dom.focusPrayerNextTime.textContent = nextTimeStr;
    if (dom.focusPrayerCountdown) dom.focusPrayerCountdown.textContent = snap.countdownText;

    const bannerText = snap.activeBannerPrayer ? `Time for ${snap.activeBannerPrayer.name}` : '';
    [dom.dashPrayerBanner, dom.focusPrayerBanner].forEach((el) => {
      if (!el) return;
      el.hidden = !bannerText;
      if (bannerText) el.textContent = bannerText;
    });
  }

  function renderPrayerUI() {
    const prayer = Storage.getState().focus.prayer;

    if (dom.dashWelcomePrompt) {
      dom.dashWelcomePrompt.hidden = Boolean(prayer.promptAnswered);
    }
    if (dom.dashPrayerCard) {
      dom.dashPrayerCard.hidden = !prayer.enabled;
    }
    if (dom.focusPrayerCard) {
      dom.focusPrayerCard.hidden = !prayer.enabled;
    }
    if (dom.focusPrayerDisabledNote) {
      dom.focusPrayerDisabledNote.hidden = Boolean(prayer.enabled);
    }

    if (dom.settingsPrayerToggle) {
      dom.settingsPrayerToggle.textContent = prayer.enabled ? 'Disable Prayer Countdown' : 'Enable Prayer Countdown';
    }
    if (dom.settingsPrayerStatus) {
      dom.settingsPrayerStatus.textContent = prayer.enabled
        ? `Enabled · Location: ${prayer.locationLabel}`
        : 'Disabled (Visual only — enable anytime)';
    }
    if (dom.settingsPrayerCity && CITY_PRESETS[prayer.cityKey]) {
      dom.settingsPrayerCity.value = prayer.cityKey;
    }
    if (dom.focusPrayerCity) {
      if (CITY_PRESETS[prayer.cityKey]) {
        dom.focusPrayerCity.value = prayer.cityKey;
      } else {
        dom.focusPrayerCity.value = 'geo';
      }
    }
    if (dom.focusPrayerAsr) {
      dom.focusPrayerAsr.value = prayer.asrMethod || 'standard';
    }

    if (!prayer.enabled) return;

    if (dom.dashPrayerLocation) dom.dashPrayerLocation.textContent = prayer.locationLabel;

    const snap = getPrayerSnapshot(new Date());
    updatePrayerCountdownsOnly();

    if (dom.focusPrayerSchedule) {
      dom.focusPrayerSchedule.innerHTML = snap.todayList
        .map((p) => {
          const isNext = !snap.isTomorrow && snap.nextPrayer.name === p.name;
          const isArrived = snap.activeBannerPrayer && snap.activeBannerPrayer.name === p.name;
          return `
            <div class="prayer-pill ${isNext ? 'is-next' : ''} ${isArrived ? 'is-arrived' : ''}">
              <span class="prayer-pill-name">${Storage.escapeHtml(p.name)}</span>
              <strong class="mono">${Storage.escapeHtml(formatShortTime(p.time))}</strong>
            </div>
          `;
        })
        .join('');
    }
  }

  /* ========================================================================
     2. Pomodoro Focus Timer (Visual Progress + Toast, No Audio)
     ======================================================================== */
  function rolloverPomodoroDayIfNeeded() {
    const pom = Storage.getState().focus.pomodoro;
    const today = Storage.todayISO();
    if (pom.completedDate !== today) {
      pom.completedDate = today;
      pom.completedToday = 0;
      Storage.save();
    }
  }

  function wirePomodoro() {
    dom.pomModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setPomodoroMode(btn.dataset.pomMode);
      });
    });

    if (dom.pomCustomApply) {
      dom.pomCustomApply.addEventListener('click', () => {
        const mins = Math.min(180, Math.max(1, parseInt(dom.pomCustomInput.value, 10) || 25));
        dom.pomCustomInput.value = String(mins);
        setPomodoroMode('custom', mins);
      });
    }

    dom.pomStartBtn.addEventListener('click', startPomodoro);
    dom.pomPauseBtn.addEventListener('click', pausePomodoro);
    dom.pomResetBtn.addEventListener('click', resetPomodoro);

    setPomodoroMode('focus');
  }

  function setPomodoroMode(mode, customMinutes) {
    pausePomodoro();
    pomRuntime.mode = mode;

    const cfg = Storage.getState().focus.pomodoro;
    let mins = cfg.focusMinutes || 25;
    let label = 'Focus Session';

    if (mode === 'short') {
      mins = cfg.shortBreakMinutes || 5;
      label = 'Short Break';
    } else if (mode === 'long') {
      mins = cfg.longBreakMinutes || 15;
      label = 'Long Break';
    } else if (mode === 'custom') {
      mins = customMinutes || Math.min(180, Math.max(1, parseInt(dom.pomCustomInput.value, 10) || 25));
      label = `Custom (${mins} min)`;
    }

    dom.pomCustomWrap.hidden = mode !== 'custom';
    dom.pomModeBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.pomMode === mode));

    pomRuntime.totalSeconds = mins * 60;
    pomRuntime.remainingSeconds = mins * 60;
    dom.pomModeLabel.textContent = label;
    renderPomodoro();
  }

  function startPomodoro() {
    if (pomRuntime.running) return;
    if (pomRuntime.remainingSeconds <= 0) {
      pomRuntime.remainingSeconds = pomRuntime.totalSeconds;
    }
    pomRuntime.running = true;
    pomRuntime.endTimestamp = Date.now() + pomRuntime.remainingSeconds * 1000;

    pomRuntime.intervalId = setInterval(() => {
      const diffSec = Math.max(0, Math.ceil((pomRuntime.endTimestamp - Date.now()) / 1000));
      pomRuntime.remainingSeconds = diffSec;
      renderPomodoro();

      if (diffSec <= 0) {
        completePomodoro();
      }
    }, 250);

    renderPomodoro();
  }

  function pausePomodoro() {
    if (pomRuntime.intervalId) {
      clearInterval(pomRuntime.intervalId);
      pomRuntime.intervalId = null;
    }
    pomRuntime.running = false;
    pomRuntime.endTimestamp = null;
    renderPomodoro();
  }

  function resetPomodoro() {
    pausePomodoro();
    pomRuntime.remainingSeconds = pomRuntime.totalSeconds;
    renderPomodoro();
  }

  function completePomodoro() {
    pausePomodoro();
    rolloverPomodoroDayIfNeeded();

    if (pomRuntime.mode === 'focus' || pomRuntime.mode === 'custom') {
      const pom = Storage.getState().focus.pomodoro;
      pom.completedToday += 1;
      Storage.logActivity('Focus', `Completed ${dom.pomModeLabel.textContent}`);
      Storage.save();
      LifeDesk.toast(`${dom.pomModeLabel.textContent} complete! Great focus.`, 'success');
    } else {
      LifeDesk.toast(`${dom.pomModeLabel.textContent} finished. Ready to focus!`, 'info');
    }

    pomRuntime.remainingSeconds = pomRuntime.totalSeconds;
    renderPomodoro();
    renderDashboardSummary();
  }

  function renderPomodoro() {
    rolloverPomodoroDayIfNeeded();
    const mins = Math.floor(pomRuntime.remainingSeconds / 60);
    const secs = pomRuntime.remainingSeconds % 60;
    dom.pomDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const elapsed = pomRuntime.totalSeconds - pomRuntime.remainingSeconds;
    const pct = pomRuntime.totalSeconds > 0 ? Math.min(100, Math.round((elapsed / pomRuntime.totalSeconds) * 100)) : 0;
    dom.pomProgressFill.style.width = `${pct}%`;

    dom.pomStartBtn.disabled = pomRuntime.running;
    dom.pomPauseBtn.disabled = !pomRuntime.running;
    dom.pomTodayCount.textContent = String(Storage.getState().focus.pomodoro.completedToday);
    if (dom.pomClockStage) {
      dom.pomClockStage.classList.toggle('is-running', pomRuntime.running);
    }
  }

  /* ========================================================================
     3. Daily Habit & Streak Tracker
     ======================================================================== */
  function wireHabits() {
    if (!dom.habitForm) return;

    dom.habitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = dom.habitName.value.trim();
      const icon = dom.habitIcon.value.trim() || '✨';
      const targetFreq = dom.habitFreq.value || 'Daily';

      if (!name) {
        LifeDesk.toast('Enter a habit name.', 'warning');
        return;
      }

      Storage.getState().focus.habits.unshift({
        id: Storage.uid('hab'),
        name,
        icon,
        targetFreq,
        checkIns: [],
        createdAt: new Date().toISOString()
      });

      Storage.logActivity('Habits', `Added habit "${icon} ${name}"`);
      Storage.save();
      dom.habitName.value = '';
      renderHabits();
      renderDashboardSummary();
      LifeDesk.toast('Habit added!', 'success');
    });

    dom.habitList.addEventListener('click', (e) => {
      if (e.target.closest('[data-empty-action="habit"]')) {
        dom.habitName.scrollIntoView({ behavior: 'smooth', block: 'center' });
        dom.habitName.focus();
        return;
      }
      const toggleBtn = e.target.closest('[data-habit-toggle]');
      if (toggleBtn) {
        toggleHabitToday(toggleBtn.dataset.habitToggle);
        return;
      }
      const delBtn = e.target.closest('[data-habit-delete]');
      if (delBtn) {
        const id = delBtn.dataset.habitDelete;
        const focus = Storage.getState().focus;
        const target = focus.habits.find((h) => h.id === id);
        focus.habits = focus.habits.filter((h) => h.id !== id);
        if (target) Storage.logActivity('Habits', `Removed habit "${target.name}"`);
        Storage.save();
        renderHabits();
        renderDashboardSummary();
        LifeDesk.toast('Habit deleted.', 'info');
      }
    });
  }

  function toggleHabitToday(id) {
    const habit = Storage.getState().focus.habits.find((h) => h.id === id);
    if (!habit) return;
    if (!Array.isArray(habit.checkIns)) habit.checkIns = [];

    const today = Storage.todayISO();
    const idx = habit.checkIns.indexOf(today);
    if (idx >= 0) {
      habit.checkIns.splice(idx, 1);
    } else {
      habit.checkIns.push(today);
      Storage.logActivity('Habits', `Checked in "${habit.icon || ''} ${habit.name}"`);
    }

    Storage.save();
    renderHabits();
    renderDashboardSummary();
  }

  function isoOffsetDays(daysDelta) {
    const d = new Date();
    d.setDate(d.getDate() + daysDelta);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function calculateHabitStreaks(checkIns) {
    const set = new Set(Array.isArray(checkIns) ? checkIns : []);
    if (set.size === 0) return { current: 0, best: 0 };

    // Current active streak (today if checked, otherwise from yesterday backwards)
    let current = 0;
    let offset = set.has(isoOffsetDays(0)) ? 0 : -1;
    while (set.has(isoOffsetDays(offset))) {
      current += 1;
      offset -= 1;
    }

    // Best streak across sorted unique dates
    const sorted = [...set].sort();
    let best = 1;
    let run = 1;
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(`${sorted[i - 1]}T00:00:00`);
      const curr = new Date(`${sorted[i]}T00:00:00`);
      const diffDays = Math.round((curr - prev) / 86400000);
      if (diffDays === 1) {
        run += 1;
        if (run > best) best = run;
      } else if (diffDays > 1) {
        run = 1;
      }
    }

    return { current, best: Math.max(best, current) };
  }

  function renderHabits() {
    if (!dom.habitList) return;
    const habits = Storage.getState().focus.habits;
    const today = Storage.todayISO();

    const completedToday = habits.filter((h) => (h.checkIns || []).includes(today)).length;
    if (dom.navBadgeFocus) {
      dom.navBadgeFocus.textContent = `${completedToday}/${habits.length}`;
    }

    if (!habits.length) {
      dom.habitList.innerHTML =
        `<div class="empty-state"><p>${Storage.escapeHtml(t('habit_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-empty-action="habit">${Storage.escapeHtml(t('habit_empty_cta'))}</button></div>`;
      return;
    }

    // Last 7 days labels (oldest to today)
    const last7 = [];
    for (let d = -6; d <= 0; d++) {
      const iso = isoOffsetDays(d);
      const dt = new Date(`${iso}T00:00:00`);
      const dayChar = new Intl.DateTimeFormat(undefined, { weekday: 'narrow' }).format(dt);
      last7.push({ iso, dayChar, isToday: d === 0 });
    }

    dom.habitList.innerHTML = habits
      .map((h) => {
        const checkSet = new Set(h.checkIns || []);
        const doneToday = checkSet.has(today);
        const { current, best } = calculateHabitStreaks(h.checkIns);

        const barHtml = last7
          .map(
            (day) => `
              <span class="habit-day-pip ${checkSet.has(day.iso) ? 'is-done' : ''} ${day.isToday ? 'is-today' : ''}" title="${day.iso}">
                ${day.dayChar}
              </span>
            `
          )
          .join('');

        return `
          <div class="habit-card ${doneToday ? 'is-checked-today' : ''}">
            <div class="habit-card-top">
              <div class="habit-title-wrap">
                <span class="habit-emoji">${Storage.escapeHtml(h.icon || '✨')}</span>
                <div>
                  <strong>${Storage.escapeHtml(h.name)}</strong>
                  <div class="row-meta">
                    <span class="badge">${Storage.escapeHtml(h.targetFreq || 'Daily')}</span>
                    <span class="mono">🔥 ${current}d streak</span>
                    <span class="mono">🏆 Best: ${best}d</span>
                  </div>
                </div>
              </div>
              <div class="row-actions">
                <button type="button" class="btn btn-sm ${doneToday ? 'btn-primary' : 'btn-secondary'}" data-habit-toggle="${Storage.escapeHtml(h.id)}">
                  ${doneToday ? '✓ Done Today' : 'Check In'}
                </button>
                <button type="button" class="btn btn-danger-ghost btn-sm" data-habit-delete="${Storage.escapeHtml(h.id)}">Delete</button>
              </div>
            </div>
            <div class="habit-week-bar" aria-label="Last 7 days completion">${barHtml}</div>
          </div>
        `;
      })
      .join('');
  }

  /* ========================================================================
     4. Important Dates & Countdown Tracker
     ======================================================================== */
  function wireCountdowns() {
    if (!dom.countdownForm) return;
    dom.countdownDate.value = isoOffsetDays(7);

    dom.countdownForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = dom.countdownTitle.value.trim();
      const category = dom.countdownCategory.value || 'Event';
      const targetDate = dom.countdownDate.value;

      if (!title || !targetDate) {
        LifeDesk.toast('Enter an event title and target date.', 'warning');
        return;
      }

      Storage.getState().focus.countdowns.push({
        id: Storage.uid('cnt'),
        title,
        category,
        targetDate,
        createdAt: new Date().toISOString()
      });

      Storage.logActivity('Countdowns', `Added "${title}" (${targetDate})`);
      Storage.save();
      dom.countdownTitle.value = '';
      renderCountdowns();
      renderDashboardSummary();
      LifeDesk.toast('Countdown added.', 'success');
    });

    dom.countdownList.addEventListener('click', (e) => {
      if (e.target.closest('[data-empty-action="countdown"]')) {
        dom.countdownTitle.scrollIntoView({ behavior: 'smooth', block: 'center' });
        dom.countdownTitle.focus();
        return;
      }
      const del = e.target.closest('[data-countdown-delete]');
      if (!del) return;
      const id = del.dataset.countdownDelete;
      const focus = Storage.getState().focus;
      const target = focus.countdowns.find((c) => c.id === id);
      focus.countdowns = focus.countdowns.filter((c) => c.id !== id);
      if (target) Storage.logActivity('Countdowns', `Removed "${target.title}"`);
      Storage.save();
      renderCountdowns();
      renderDashboardSummary();
      LifeDesk.toast('Countdown removed.', 'info');
    });
  }

  function daysRemainingFromToday(targetISO) {
    const today = new Date(`${Storage.todayISO()}T00:00:00`);
    const target = new Date(`${targetISO}T00:00:00`);
    return Math.round((target - today) / 86400000);
  }

  function getSortedCountdowns() {
    const list = [...Storage.getState().focus.countdowns].map((item) => ({
      ...item,
      daysLeft: daysRemainingFromToday(item.targetDate)
    }));

    return list.sort((a, b) => {
      const aPast = a.daysLeft < 0 ? 1 : 0;
      const bPast = b.daysLeft < 0 ? 1 : 0;
      if (aPast !== bPast) return aPast - bPast; // Upcoming/today first, past later
      return a.daysLeft - b.daysLeft;
    });
  }

  function getNearestCountdown() {
    const sorted = getSortedCountdowns();
    return sorted.find((c) => c.daysLeft >= 0) || sorted[0] || null;
  }

  function formatCountdownBadge(daysLeft) {
    if (daysLeft === 0) return { text: 'Today!', cls: 'badge-high' };
    if (daysLeft === 1) return { text: '1 day left', cls: 'badge-medium' };
    if (daysLeft > 1) return { text: `${daysLeft} days left`, cls: '' };
    return { text: `${Math.abs(daysLeft)}d ago`, cls: 'badge-overdue' };
  }

  function renderCountdowns() {
    if (!dom.countdownList) return;
    const sorted = getSortedCountdowns();

    if (!sorted.length) {
      dom.countdownList.innerHTML =
        `<div class="empty-state"><p>${Storage.escapeHtml(t('countdown_empty'))}</p><button type="button" class="btn btn-primary btn-sm" data-empty-action="countdown">${Storage.escapeHtml(t('countdown_empty_cta'))}</button></div>`;
      return;
    }

    dom.countdownList.innerHTML = sorted
      .map((item) => {
        const badge = formatCountdownBadge(item.daysLeft);
        return `
          <div class="list-row">
            <div class="row-main">
              <div class="row-content">
                <div class="row-title">${Storage.escapeHtml(item.title)}</div>
                <div class="row-meta">
                  <span class="badge">${Storage.escapeHtml(item.category)}</span>
                  <span class="mono">${Storage.escapeHtml(item.targetDate)}</span>
                </div>
              </div>
            </div>
            <div class="row-actions">
              <span class="badge ${badge.cls} mono">${badge.text}</span>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-countdown-delete="${Storage.escapeHtml(item.id)}">Delete</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  /* ========================================================================
     Settings Controls & Dashboard Summary
     ======================================================================== */
  function wireSettingsControls() {
    if (dom.settingsPrayerToggle) {
      dom.settingsPrayerToggle.addEventListener('click', () => {
        const prayer = Storage.getState().focus.prayer;
        prayer.promptAnswered = true;
        prayer.enabled = !prayer.enabled;
        Storage.logActivity('Settings', `${prayer.enabled ? 'Enabled' : 'Disabled'} Prayer countdown`);
        Storage.save();
        renderPrayerUI();
        LifeDesk.toast(`Prayer countdown ${prayer.enabled ? 'enabled' : 'disabled'}.`, 'info');
      });
    }

    if (dom.settingsPrayerCity) {
      dom.settingsPrayerCity.addEventListener('change', () => {
        applyCitySelection(dom.settingsPrayerCity.value);
      });
    }
  }

  function renderDashboardSummary() {
    rolloverPomodoroDayIfNeeded();
    const state = Storage.getState();
    const today = Storage.todayISO();
    const habits = state.focus.habits;
    const doneToday = habits.filter((h) => (h.checkIns || []).includes(today)).length;

    if (dom.dashFocusSessions) {
      dom.dashFocusSessions.textContent = `${state.focus.pomodoro.completedToday} Pomodoro session(s) today`;
    }
    if (dom.dashFocusHabits) {
      dom.dashFocusHabits.textContent = habits.length
        ? `${doneToday} / ${habits.length} habits checked in today`
        : t('dash_empty_habits');
    }
    if (dom.dashNearestCountdown) {
      const nearest = getNearestCountdown();
      if (!nearest) {
        dom.dashNearestCountdown.textContent = t('dash_empty_countdowns');
      } else {
        const badge = formatCountdownBadge(nearest.daysLeft);
        dom.dashNearestCountdown.textContent = `${nearest.title} (${badge.text})`;
      }
    }
  }

  function render() {
    renderPrayerUI();
    renderPomodoro();
    renderHabits();
    renderCountdowns();
    renderDashboardSummary();
  }

  LifeDesk.Focus = { init, render };
})(window.LifeDesk = window.LifeDesk || {});

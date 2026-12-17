(function () {
  const media = window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px) and (prefers-reduced-motion: no-preference)");
  if (!media || !media.matches) return;

  const cursor = document.createElement("div");
  cursor.className = "bugnex-custom-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = '<span class="bugnex-cursor-trail"></span><span class="bugnex-cursor-ring"></span><svg class="bugnex-cursor-pointer" viewBox="0 0 20 30" aria-hidden="true"><path d="M1 1 17 20 9 18 5 28Z"></path></svg>';
  document.body.appendChild(cursor);

  let pointerX = -100;
  let pointerY = -100;
  let trailX = -100;
  let trailY = -100;
  let trailFrame = 0;

  function isTextTarget(target) {
    return target instanceof Element && !!target.closest(
      'input, textarea, [contenteditable="true"], [role="textbox"]'
    );
  }

  function isInteractiveTarget(target) {
    return target instanceof Element && !!target.closest(
      'a, button, summary, select, [role="button"], .panel, .achievement-card, .bug-report-card'
    );
  }

  function moveTrail() {
    trailX += (pointerX - trailX) * 0.24;
    trailY += (pointerY - trailY) * 0.24;
    cursor.style.setProperty("--cursor-trail-x", trailX + "px");
    cursor.style.setProperty("--cursor-trail-y", trailY + "px");
    if (Math.abs(pointerX - trailX) > 0.25 || Math.abs(pointerY - trailY) > 0.25) {
      trailFrame = window.requestAnimationFrame(moveTrail);
    } else {
      trailFrame = 0;
    }
  }

  function onPointerMove(event) {
    if (!media.matches || event.pointerType !== "mouse") return;
    if (isTextTarget(event.target)) {
      cursor.classList.remove("is-visible", "is-interactive", "is-pressed");
      return;
    }
    pointerX = event.clientX;
    pointerY = event.clientY;
    cursor.style.setProperty("--cursor-x", pointerX + "px");
    cursor.style.setProperty("--cursor-y", pointerY + "px");
    cursor.classList.add("is-visible");
    if (!trailFrame) trailFrame = window.requestAnimationFrame(moveTrail);
  }

  function syncInteractiveState(event) {
    if (event.pointerType && event.pointerType !== "mouse") return;
    const hovering = isInteractiveTarget(event.target) && !isTextTarget(event.target);
    const nextTarget = event.relatedTarget instanceof Element ? event.relatedTarget : null;
    if (event.type === "pointerout" && isInteractiveTarget(event.target) && isInteractiveTarget(nextTarget)) return;
    cursor.classList.toggle("is-interactive", hovering);
  }

  function syncEnabled() {
    const enabled = media.matches;
    document.documentElement.classList.toggle("custom-cursor-enabled", enabled);
    if (!enabled) {
      cursor.classList.remove("is-visible", "is-interactive", "is-pressed");
      if (trailFrame) {
        window.cancelAnimationFrame(trailFrame);
        trailFrame = 0;
      }
    }
  }

  document.addEventListener("pointermove", onPointerMove);
  document.addEventListener("pointerover", syncInteractiveState);
  document.addEventListener("pointerout", syncInteractiveState);
  document.addEventListener("pointerdown", function (event) {
    if (media.matches && event.pointerType === "mouse") cursor.classList.add("is-pressed");
  });
  document.addEventListener("pointerup", function (event) {
    if (event.pointerType === "mouse") cursor.classList.remove("is-pressed");
  });
  window.addEventListener("blur", function () {
    cursor.classList.remove("is-visible", "is-interactive", "is-pressed");
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) cursor.classList.remove("is-visible", "is-interactive", "is-pressed");
  });
  if (media.addEventListener) media.addEventListener("change", syncEnabled);
  else if (media.addListener) media.addListener(syncEnabled);
  syncEnabled();
})();

// mobileControls.js — virtual joystick + touch buttons for phones/tablets
window.ZNS = window.ZNS || {};

ZNS.mobileControls = (function () {
  let joyZone, joyBase, joyKnob, shootBtn, reloadBtn, pauseBtn;
  let active = false;
  let joyCenter = { x: 0, y: 0 };
  let moveX = 0, moveY = 0;
  let shooting = false;
  let touchId = null;
  let onReloadPressed = null;
  let onPausePressed = null;

  const isTouchDevice = () =>
    'ontouchstart' in window || navigator.maxTouchPoints > 0;

  function init(callbacks = {}) {
    joyZone = document.getElementById('joystick-zone');
    joyBase = document.getElementById('joystick-base');
    joyKnob = document.getElementById('joystick-knob');
    shootBtn = document.getElementById('btn-mobile-shoot');
    reloadBtn = document.getElementById('btn-mobile-reload');
    pauseBtn = document.getElementById('btn-pause');
    onReloadPressed = callbacks.onReload || null;
    onPausePressed = callbacks.onPause || null;

    if (!isTouchDevice()) return;

    joyZone.addEventListener('touchstart', onJoyStart, { passive: false });
    joyZone.addEventListener('touchmove', onJoyMove, { passive: false });
    joyZone.addEventListener('touchend', onJoyEnd, { passive: false });
    joyZone.addEventListener('touchcancel', onJoyEnd, { passive: false });

    shootBtn.addEventListener('touchstart', (e) => { e.preventDefault(); shooting = true; }, { passive: false });
    shootBtn.addEventListener('touchend', (e) => { e.preventDefault(); shooting = false; }, { passive: false });
    shootBtn.addEventListener('touchcancel', () => { shooting = false; });

    reloadBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (onReloadPressed) onReloadPressed();
    }, { passive: false });
  }

  function onJoyStart(e) {
    e.preventDefault();
    const touch = e.changedTouches[0];
    touchId = touch.identifier;
    const rect = joyZone.getBoundingClientRect();
    joyCenter = { x: touch.clientX, y: touch.clientY };
    joyBase.style.display = 'flex';
    joyBase.style.left = (touch.clientX - rect.left - 48) + 'px';
    joyBase.style.top = (touch.clientY - rect.top - 48) + 'px';
    active = true;
    updateKnob(0, 0);
  }

  function onJoyMove(e) {
    if (!active) return;
    e.preventDefault();
    const touch = Array.from(e.changedTouches).find(t => t.identifier === touchId);
    if (!touch) return;
    let dx = touch.clientX - joyCenter.x;
    let dy = touch.clientY - joyCenter.y;
    const maxR = 48;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    updateKnob(dx, dy);
    moveX = dx / maxR;
    moveY = dy / maxR;
  }

  function onJoyEnd(e) {
    e.preventDefault();
    active = false;
    moveX = 0; moveY = 0;
    joyBase.style.display = 'none';
    updateKnob(0, 0);
  }

  function updateKnob(dx, dy) {
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  function getInput() {
    return {
      moveX, moveY,
      aimX: null, aimY: null, // player.js falls back to movement-direction aim
      shooting,
    };
  }

  function isActive() { return isTouchDevice(); }

  return { init, getInput, isActive };
})();

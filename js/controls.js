// controls.js — desktop keyboard + mouse input, normalized into ZNS.input
window.ZNS = window.ZNS || {};

ZNS.controls = (function () {
  const keys = {};
  let mouseX = null, mouseY = null;
  let mouseDown = false;
  let canvas = null;
  let onReloadPressed = null;
  let onPausePressed = null;

  function init(canvasEl, callbacks = {}) {
    canvas = canvasEl;
    onReloadPressed = callbacks.onReload || null;
    onPausePressed = callbacks.onPause || null;

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function handleKeyDown(e) {
    keys[e.code] = true;
    if (e.code === 'KeyR' && onReloadPressed) onReloadPressed();
    if ((e.code === 'KeyP' || e.code === 'Escape') && onPausePressed) onPausePressed();
  }
  function handleKeyUp(e) { keys[e.code] = false; }

  function handleMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  }
  function handleMouseDown(e) {
    if (e.button === 0) mouseDown = true;
  }
  function handleMouseUp(e) {
    if (e.button === 0) mouseDown = false;
  }

  function isDown(...codes) {
    return codes.some(c => keys[c]);
  }

  function getInput() {
    let moveX = 0, moveY = 0;
    if (isDown('KeyW', 'ArrowUp')) moveY -= 1;
    if (isDown('KeyS', 'ArrowDown')) moveY += 1;
    if (isDown('KeyA', 'ArrowLeft')) moveX -= 1;
    if (isDown('KeyD', 'ArrowRight')) moveX += 1;

    return {
      moveX, moveY,
      aimX: mouseX,
      aimY: mouseY,
      shooting: mouseDown,
    };
  }

  function reset() {
    for (const k in keys) keys[k] = false;
    mouseDown = false;
  }

  return { init, getInput, reset };
})();

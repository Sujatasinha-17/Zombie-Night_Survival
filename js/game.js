// game.js — main game loop: wires every module together each frame
window.ZNS = window.ZNS || {};

ZNS.game = (function () {
  let canvas, ctx;
  let player = null;
  let state = 'idle'; // idle | playing | paused | gameover
  let lastTime = null;
  let rafId = null;

  function resizeCanvas() {
    if (!canvas) return;
    // Use window dimensions rather than canvas.clientWidth/Height — the game
    // screen may still be `display:none` at this point (about to be shown),
    // in which case clientWidth/Height would read 0 and produce a black canvas.
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function init() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');

    ZNS.controls.init(canvas, {
      onReload: () => { if (player && state === 'playing') ZNS.player.startReload(player); },
      onPause: () => togglePause(),
    });
    ZNS.mobileControls.init({
      onReload: () => { if (player && state === 'playing') ZNS.player.startReload(player); },
      onPause: () => togglePause(),
    });

    window.addEventListener('resize', () => {
      if (!canvas) return;
      resizeCanvas();
    });
  }

  function startNewGame(characterId, weaponId) {
    ZNS.ui.show('screen-game');
    resizeCanvas();
    ZNS.map.generate(canvas.width, canvas.height);

    player = ZNS.player.create(characterId, weaponId, ZNS.map.getBounds());

    ZNS.zombie.clear();
    ZNS.bullet.clear();
    ZNS.particles.clear();
    ZNS.powerups.reset();
    ZNS.coins.reset();
    ZNS.score.reset();
    ZNS.waves.reset();
    ZNS.controls.reset();

    state = 'playing';
    lastTime = null;
    ZNS.audio.init();
    ZNS.audio.startAmbient();

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function loop(timestamp) {
    if (state === 'idle' || state === 'gameover') return;

    if (lastTime === null) lastTime = timestamp;
    let dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;
    dt = Math.min(dt, 0.05); // clamp huge jumps (tab switch, etc.)

    if (state === 'playing') {
      update(dt);
    }
    draw();

    rafId = requestAnimationFrame(loop);
  }

  function getInput() {
    if (ZNS.mobileControls.isActive()) {
      const mi = ZNS.mobileControls.getInput();
      // still allow keyboard as a fallback on hybrid (touch laptop) devices
      const ki = ZNS.controls.getInput();
      return {
        moveX: mi.moveX || ki.moveX,
        moveY: mi.moveY || ki.moveY,
        aimX: ki.aimX,
        aimY: ki.aimY,
        shooting: mi.shooting || ki.shooting,
      };
    }
    return ZNS.controls.getInput();
  }

  function update(dt) {
    const bounds = ZNS.map.getBounds();
    const input = getInput();

    ZNS.player.update(player, dt, input, bounds);

    ZNS.zombie.update(dt, player, bounds, (z) => {
      ZNS.player.takeDamage(player, z.damage);
    });

    ZNS.bullet.update(dt, bounds);
    ZNS.bullet.removeObstacleHits(ZNS.map.getObstacles());

    ZNS.collision.checkBulletZombieCollisions();
    ZNS.collision.checkPlayerPowerupCollisions(player);

    ZNS.powerups.trySpawn(dt, bounds);
    ZNS.powerups.update(dt);

    ZNS.coins.update(dt, player);
    ZNS.particles.update(dt);

    ZNS.waves.update(dt, bounds);

    ZNS.ui.updateHUD(
      player,
      ZNS.waves.getWaveNumber(),
      ZNS.zombie.aliveCount(),
      ZNS.score.getCurrent(),
      ZNS.storage.getCoins()
    );

    if (!player.alive) {
      triggerGameOver();
    }
  }

  function draw() {
    const bounds = ZNS.map.getBounds();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ZNS.map.draw(ctx);
    ZNS.coins.draw(ctx);
    ZNS.powerups.draw(ctx);

    for (const z of ZNS.zombie.getAll()) ZNS.zombie.draw(ctx, z);

    ZNS.bullet.draw(ctx);
    ZNS.particles.draw(ctx);

    if (player && player.alive) ZNS.player.draw(ctx, player);
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      ZNS.ui.showModal('screen-pause');
    } else if (state === 'paused') {
      state = 'playing';
      lastTime = null;
      ZNS.ui.hideModal('screen-pause');
    }
  }

  function resume() {
    if (state === 'paused') togglePause();
  }

  function triggerGameOver() {
    if (state === 'gameover') return;
    state = 'gameover';
    ZNS.audio.playGameOver();
    ZNS.audio.stopAmbient();
    const isNewBest = ZNS.score.commitIfHighScore();

    ZNS.ui.showGameOver({
      score: ZNS.score.getCurrent(),
      kills: ZNS.score.getKills(),
      coins: ZNS.coins.getRunTotal(),
      wave: ZNS.waves.getWaveNumber(),
      best: ZNS.score.getHighScore(),
    });
  }

  function backToMenu() {
    state = 'idle';
    ZNS.audio.stopAmbient();
    if (rafId) cancelAnimationFrame(rafId);
  }

  return { init, startNewGame, togglePause, resume, backToMenu };
})();

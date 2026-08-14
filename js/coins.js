// coins.js — in-world coin pickups dropped by zombies + run/persistent totals
window.ZNS = window.ZNS || {};

ZNS.coins = (function () {
  let worldCoins = [];
  let runTotal = 0;

  function reset() {
    worldCoins = [];
    runTotal = 0;
  }

  function dropAt(x, y, amountRange) {
    const amount = Math.floor(amountRange[0] + Math.random() * (amountRange[1] - amountRange[0] + 1));
    for (let i = 0; i < Math.min(amount, 4); i++) {
      worldCoins.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 20,
        value: Math.ceil(amount / Math.min(amount, 4)),
        radius: 6,
        life: 0,
        maxLife: 10,
        bob: Math.random() * Math.PI * 2,
      });
    }
  }

  function update(dt, player) {
    for (let i = worldCoins.length - 1; i >= 0; i--) {
      const c = worldCoins[i];
      c.life += dt;
      c.bob += dt * 4;

      // simple magnet effect when player is close
      const dx = player.x - c.x, dy = player.y - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 90) {
        c.x += (dx / dist) * 260 * dt;
        c.y += (dy / dist) * 260 * dt;
      }

      if (dist < player.radius + c.radius) {
        runTotal += c.value;
        ZNS.storage.addCoins(c.value);
        ZNS.audio.playCoin();
        ZNS.particles.sparkle(c.x, c.y, '#ffcf4d', 6);
        worldCoins.splice(i, 1);
        continue;
      }

      if (c.life > c.maxLife) worldCoins.splice(i, 1);
    }
  }

  function draw(ctx) {
    for (const c of worldCoins) {
      const bobY = Math.sin(c.bob) * 3;
      ctx.save();
      ctx.translate(c.x, c.y + bobY);
      ctx.fillStyle = '#ffcf4d';
      ctx.beginPath();
      ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87a12';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  function getRunTotal() { return runTotal; }

  return { reset, dropAt, update, draw, getRunTotal };
})();

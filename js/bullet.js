// bullet.js — bullet entities: creation, movement, offscreen cleanup
window.ZNS = window.ZNS || {};

ZNS.bullet = (function () {
  let bullets = [];

  function fire(x, y, angle, weapon) {
    const spread = weapon.spread || 0;
    const pellets = weapon.pellets || 1;
    for (let i = 0; i < pellets; i++) {
      const a = angle + (Math.random() - 0.5) * 2 * spread + (pellets > 1 ? (i - (pellets - 1) / 2) * (spread * 0.6) : 0);
      bullets.push({
        x, y,
        dx: Math.cos(a) * weapon.bulletSpeed,
        dy: Math.sin(a) * weapon.bulletSpeed,
        damage: weapon.damage,
        radius: 3.5,
        color: weapon.color,
        life: 0,
        maxLife: 1.4,
        alive: true,
      });
    }
  }

  function update(dt, bounds) {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.dx * dt;
      b.y += b.dy * dt;
      b.life += dt;
      if (
        b.life > b.maxLife ||
        b.x < -20 || b.y < -20 || b.x > bounds.width + 20 || b.y > bounds.height + 20 ||
        !b.alive
      ) {
        bullets.splice(i, 1);
      }
    }
  }

  function draw(ctx) {
    for (const b of bullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const angle = Math.atan2(b.dy, b.dx);
      ctx.rotate(angle);
      ctx.fillStyle = b.color || '#ffe9a8';
      ctx.shadowColor = b.color || '#ffe9a8';
      ctx.shadowBlur = 6;
      ctx.fillRect(-6, -1.5, 10, 3);
      ctx.restore();
    }
    ctx.shadowBlur = 0;
  }

  function getAll() { return bullets; }
  function clear() { bullets = []; }
  function removeObstacleHits(obstacles) {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      for (const o of obstacles) {
        if (b.x > o.x && b.x < o.x + o.w && b.y > o.y && b.y < o.y + o.h) {
          bullets.splice(i, 1);
          break;
        }
      }
    }
  }

  return { fire, update, draw, getAll, clear, removeObstacleHits };
})();

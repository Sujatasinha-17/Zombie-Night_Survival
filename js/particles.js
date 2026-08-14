// particles.js — lightweight particle effects (blood, muzzle flash, smoke, coin sparkle)
window.ZNS = window.ZNS || {};

ZNS.particles = (function () {
  let list = [];

  function spawn(x, y, opts = {}) {
    const angle = opts.angle !== undefined ? opts.angle : Math.random() * Math.PI * 2;
    const speed = opts.speed !== undefined ? opts.speed : 60 + Math.random() * 120;
    list.push({
      x, y,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      life: 0,
      maxLife: opts.maxLife || (0.3 + Math.random() * 0.4),
      size: opts.size || (2 + Math.random() * 3),
      color: opts.color || '#7a1319',
      gravity: opts.gravity || 0,
      friction: opts.friction !== undefined ? opts.friction : 0.92,
      shape: opts.shape || 'circle',
      fade: opts.fade !== undefined ? opts.fade : true,
    });
  }

  function burst(x, y, color, count = 10, opts = {}) {
    for (let i = 0; i < count; i++) {
      spawn(x, y, { color, ...opts });
    }
  }

  function bloodSplatter(x, y, count = 12) {
    burst(x, y, '#b5121c', count, { maxLife: 0.5, speed: 90, size: 3, gravity: 40 });
  }

  function muzzleFlash(x, y, angle) {
    for (let i = 0; i < 5; i++) {
      spawn(x, y, {
        angle: angle + (Math.random() - 0.5) * 0.6,
        speed: 200 + Math.random() * 100,
        color: '#ffd35c',
        maxLife: 0.08,
        size: 3,
        friction: 0.8,
      });
    }
  }

  function smokePuff(x, y, count = 6) {
    burst(x, y, 'rgba(150,150,150,0.5)', count, { maxLife: 0.6, speed: 30, size: 5, friction: 0.95 });
  }

  function sparkle(x, y, color = '#ffcf4d', count = 8) {
    burst(x, y, color, count, { maxLife: 0.4, speed: 70, size: 2, friction: 0.9 });
  }

  function update(dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life += dt;
      if (p.life >= p.maxLife) { list.splice(i, 1); continue; }
      p.dx *= p.friction;
      p.dy *= p.friction;
      p.dy += p.gravity * dt;
      p.x += p.dx * dt;
      p.y += p.dy * dt;
    }
  }

  function draw(ctx) {
    for (const p of list) {
      const t = p.life / p.maxLife;
      const alpha = p.fade ? (1 - t) : 1;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function clear() { list = []; }
  function count() { return list.length; }

  return { spawn, burst, bloodSplatter, muzzleFlash, smokePuff, sparkle, update, draw, clear, count };
})();

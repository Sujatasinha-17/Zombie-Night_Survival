// map.js — game environment: ground texture, static obstacles, world bounds
window.ZNS = window.ZNS || {};

ZNS.map = (function () {
  let width = 800, height = 600;
  let obstacles = [];
  let groundDots = [];

  function generate(w, h) {
    width = w; height = h;
    obstacles = [];

    // scatter a handful of static obstacles (rubble/crates) away from center spawn
    const cx = width / 2, cy = height / 2;
    const count = Math.max(4, Math.floor((w * h) / 180000));
    let attempts = 0;
    while (obstacles.length < count && attempts < 200) {
      attempts++;
      const ow = 40 + Math.random() * 50;
      const oh = 40 + Math.random() * 50;
      const ox = 30 + Math.random() * (width - 60 - ow);
      const oy = 30 + Math.random() * (height - 60 - oh);
      // keep clear zone around center so player doesn't spawn inside a wall
      const dist = Math.hypot(ox + ow / 2 - cx, oy + oh / 2 - cy);
      if (dist < 140) continue;
      obstacles.push({ x: ox, y: oy, w: ow, h: oh });
    }

    // decorative ground clutter (non-colliding dots for texture)
    groundDots = [];
    const dotCount = Math.floor((w * h) / 9000);
    for (let i = 0; i < dotCount; i++) {
      groundDots.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2,
        a: 0.03 + Math.random() * 0.05,
      });
    }
  }

  function getObstacles() { return obstacles; }
  function getBounds() { return { width, height }; }

  // resolve a moving circle against all obstacles (simple AABB push-out)
  function resolveObstacleCollisions(entity) {
    for (const o of obstacles) {
      const closestX = Math.max(o.x, Math.min(entity.x, o.x + o.w));
      const closestY = Math.max(o.y, Math.min(entity.y, o.y + o.h));
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;
      const r = entity.radius || 10;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq) || 0.01;
        const overlap = r - dist;
        entity.x += (dx / dist) * overlap;
        entity.y += (dy / dist) * overlap;
      }
    }
  }

  function clampToBounds(entity, margin = 0) {
    const r = (entity.radius || 0) + margin;
    entity.x = Math.max(r, Math.min(width - r, entity.x));
    entity.y = Math.max(r, Math.min(height - r, entity.y));
  }

  function draw(ctx) {
    // base ground
    const grad = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.max(width, height) / 1.2);
    grad.addColorStop(0, '#131a10');
    grad.addColorStop(1, '#070907');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // subtle grid
    ctx.strokeStyle = 'rgba(140,255,60,0.035)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = 0; x < width; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // ground clutter dots
    for (const d of groundDots) {
      ctx.fillStyle = `rgba(140,255,60,${d.a})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // obstacles (rubble/crates)
    for (const o of obstacles) {
      ctx.fillStyle = '#1c2417';
      ctx.strokeStyle = '#3a4a2e';
      ctx.lineWidth = 2;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeRect(o.x, o.y, o.w, o.h);
      // a couple of cracks for texture
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.moveTo(o.x + o.w * 0.2, o.y);
      ctx.lineTo(o.x + o.w * 0.4, o.y + o.h);
      ctx.stroke();
    }
  }

  return { generate, getObstacles, getBounds, resolveObstacleCollisions, clampToBounds, draw };
})();

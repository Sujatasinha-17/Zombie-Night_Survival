// zombie.js — zombie entity: types, spawn, movement AI, attack, health, drawing
window.ZNS = window.ZNS || {};

ZNS.zombie = (function () {
  const TYPES = {
    normal: { color: '#5c8f3c', speed: 65, health: 40, damage: 10, radius: 15, coinDrop: [1, 3], scoreValue: 10 },
    fast: { color: '#c9c93c', speed: 120, health: 25, damage: 8, radius: 12, coinDrop: [1, 2], scoreValue: 15 },
    tank: { color: '#7a3c8f', speed: 40, health: 120, damage: 20, radius: 21, coinDrop: [3, 6], scoreValue: 30 },
  };

  let zombies = [];

  function pickType(wave) {
    const r = Math.random();
    if (wave >= 3 && r < 0.15) return 'tank';
    if (wave >= 2 && r < 0.4) return 'fast';
    return 'normal';
  }

  function spawnAtEdge(bounds, wave, forcedType) {
    const type = forcedType || pickType(wave);
    const t = TYPES[type];
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) { x = Math.random() * bounds.width; y = -30; }
    else if (edge === 1) { x = bounds.width + 30; y = Math.random() * bounds.height; }
    else if (edge === 2) { x = Math.random() * bounds.width; y = bounds.height + 30; }
    else { x = -30; y = Math.random() * bounds.height; }

    const healthScale = 1 + (wave - 1) * 0.18;
    const speedScale = 1 + (wave - 1) * 0.03;

    zombies.push({
      x, y,
      type,
      radius: t.radius,
      speed: t.speed * speedScale,
      health: t.health * healthScale,
      maxHealth: t.health * healthScale,
      damage: t.damage,
      color: t.color,
      coinDrop: t.coinDrop,
      scoreValue: t.scoreValue,
      attackCooldown: 0,
      alive: true,
      hitFlash: 0,
      wobble: Math.random() * Math.PI * 2,
    });

    if (Math.random() < 0.3) ZNS.audio.playZombieGrowl();
  }

  function update(dt, target, bounds, onAttack) {
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      if (!z.alive) { zombies.splice(i, 1); continue; }

      const dx = target.x - z.x;
      const dy = target.y - z.y;
      const dist = Math.hypot(dx, dy) || 1;
      z.wobble += dt * 8;
      const wobbleOffset = Math.sin(z.wobble) * 6;

      if (dist > z.radius + target.radius - 2) {
        z.x += (dx / dist) * z.speed * dt + Math.cos(z.wobble) * wobbleOffset * dt * 0.3;
        z.y += (dy / dist) * z.speed * dt + Math.sin(z.wobble) * wobbleOffset * dt * 0.3;
      }

      ZNS.map.resolveObstacleCollisions(z);

      if (z.attackCooldown > 0) z.attackCooldown -= dt * 1000;
      if (z.hitFlash > 0) z.hitFlash -= dt;

      if (dist <= z.radius + target.radius && z.attackCooldown <= 0 && target.alive) {
        onAttack(z);
        z.attackCooldown = 800;
      }
    }
  }

  function damage(z, amount) {
    z.health -= amount;
    z.hitFlash = 0.12;
    ZNS.particles.bloodSplatter(z.x, z.y, 5);
    if (z.health <= 0 && z.alive) {
      z.alive = false;
      return true; // killed
    }
    return false;
  }

  function draw(ctx, z) {
    ctx.save();
    ctx.translate(z.x, z.y);
    ctx.fillStyle = z.hitFlash > 0 ? '#ffffff' : z.color;
    ctx.beginPath();
    ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // eyes
    ctx.fillStyle = '#ff3030';
    ctx.beginPath();
    ctx.arc(-z.radius * 0.3, -z.radius * 0.2, 2.2, 0, Math.PI * 2);
    ctx.arc(z.radius * 0.3, -z.radius * 0.2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // health bar above zombie (only if damaged)
    if (z.health < z.maxHealth) {
      const w = z.radius * 2;
      const pct = Math.max(0, z.health / z.maxHealth);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(z.x - w / 2, z.y - z.radius - 10, w, 4);
      ctx.fillStyle = '#d3212c';
      ctx.fillRect(z.x - w / 2, z.y - z.radius - 10, w * pct, 4);
    }
  }

  function getAll() { return zombies; }
  function aliveCount() { return zombies.filter(z => z.alive).length; }
  function clear() { zombies = []; }

  return { TYPES, spawnAtEdge, update, damage, draw, getAll, aliveCount, clear };
})();

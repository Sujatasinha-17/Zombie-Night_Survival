// powerups.js — health / ammo / speed pickups: spawning, effect application, drawing
window.ZNS = window.ZNS || {};

ZNS.powerups = (function () {
  const TYPES = {
    health: { color: '#ff5c5c', icon: '➕', label: 'Health' },
    ammo: { color: '#ffd35c', icon: '🔫', label: 'Ammo' },
    speed: { color: '#5cc9ff', icon: '⚡', label: 'Speed' },
  };

  let items = [];
  let spawnTimer = 6;

  function reset() {
    items = [];
    spawnTimer = 6;
  }

  function randomType() {
    const keys = Object.keys(TYPES);
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function trySpawn(dt, bounds) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = 9 + Math.random() * 6;
      if (items.length < 3) {
        const type = randomType();
        items.push({
          type,
          x: 60 + Math.random() * (bounds.width - 120),
          y: 60 + Math.random() * (bounds.height - 120),
          radius: 14,
          life: 0,
          maxLife: 12,
        });
      }
    }
  }

  function update(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      items[i].life += dt;
      if (items[i].life > items[i].maxLife) items.splice(i, 1);
    }
  }

  function applyEffect(item, player) {
    switch (item.type) {
      case 'health':
        ZNS.player.heal(player, 35);
        break;
      case 'ammo': {
        const weapon = ZNS.player.currentWeapon(player);
        player.ammoInMag = weapon.magSize;
        player.reserveAmmo += weapon.magSize * 3;
        break;
      }
      case 'speed':
        ZNS.player.applySpeedBoost(player, 6);
        break;
    }
    ZNS.audio.playPowerup();
    ZNS.particles.sparkle(item.x, item.y, TYPES[item.type].color, 12);
  }

  function draw(ctx) {
    for (const item of items) {
      const t = TYPES[item.type];
      const pulse = 1 + Math.sin(item.life * 5) * 0.12;
      const fadeOut = item.life > item.maxLife - 3 ? (item.maxLife - item.life) / 3 : 1;
      ctx.globalAlpha = Math.max(0, fadeOut);
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.radius * pulse, 0, Math.PI * 2);
      ctx.fillStyle = t.color + '33';
      ctx.fill();
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(t.icon, item.x, item.y + 1);
      ctx.globalAlpha = 1;
    }
  }

  function getAll() { return items; }
  function remove(item) {
    const idx = items.indexOf(item);
    if (idx >= 0) items.splice(idx, 1);
  }

  return { TYPES, reset, trySpawn, update, applyEffect, draw, getAll, remove };
})();

// player.js — character definitions + player entity (movement, health, shooting, reload)
window.ZNS = window.ZNS || {};

ZNS.player = (function () {
  const CHARACTERS = [
    { id: 'rookie', name: 'Rookie', color: '#8CFF3C', speed: 190, maxHealth: 100, unlockCost: 0 },
    { id: 'medic', name: 'Medic', color: '#5cc9ff', speed: 175, maxHealth: 130, unlockCost: 180 },
    { id: 'scout', name: 'Scout', color: '#ffd35c', speed: 230, maxHealth: 80, unlockCost: 220 },
    { id: 'brute', name: 'Brute', color: '#ff6b6b', speed: 160, maxHealth: 160, unlockCost: 320 },
  ];

  function allCharacters() { return CHARACTERS; }
  function getCharacterById(id) { return CHARACTERS.find(c => c.id === id) || CHARACTERS[0]; }

  function isUnlocked(id) {
    if (id === 'rookie') return true;
    return ZNS.storage.getUnlockedCharacters().includes(id);
  }

  function tryUnlock(id) {
    const c = getCharacterById(id);
    if (isUnlocked(id)) return { ok: true, already: true };
    const coins = ZNS.storage.getCoins();
    if (coins < c.unlockCost) return { ok: false, reason: 'not_enough_coins' };
    ZNS.storage.addCoins(-c.unlockCost);
    const unlocked = ZNS.storage.getUnlockedCharacters();
    unlocked.push(id);
    ZNS.storage.setUnlockedCharacters(unlocked);
    return { ok: true };
  }

  function create(characterId, weaponId, bounds) {
    const char = getCharacterById(characterId);
    const weapon = ZNS.weapon.getById(weaponId);
    return {
      x: bounds.width / 2,
      y: bounds.height / 2,
      radius: 16,
      speed: char.speed,
      baseSpeed: char.speed,
      speedBoostTimer: 0,
      color: char.color,
      health: char.maxHealth,
      maxHealth: char.maxHealth,
      angle: 0,
      weaponId: weapon.id,
      ammoInMag: weapon.magSize,
      reserveAmmo: weapon.magSize * 4,
      isReloading: false,
      reloadTimer: 0,
      fireCooldown: 0,
      alive: true,
      invulnTimer: 0,
      hitFlash: 0,
    };
  }

  function currentWeapon(p) { return ZNS.weapon.getById(p.weaponId); }

  function update(p, dt, input, bounds) {
    if (!p.alive) return;

    // movement
    let mx = input.moveX, my = input.moveY;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }

    if (p.speedBoostTimer > 0) {
      p.speedBoostTimer -= dt;
      p.speed = p.baseSpeed * 1.6;
    } else {
      p.speed = p.baseSpeed;
    }

    p.x += mx * p.speed * dt;
    p.y += my * p.speed * dt;

    ZNS.map.clampToBounds(p);
    ZNS.map.resolveObstacleCollisions(p);

    // aim angle
    if (input.aimX !== null && input.aimY !== null) {
      p.angle = Math.atan2(input.aimY - p.y, input.aimX - p.x);
    } else if (len > 0.1) {
      p.angle = Math.atan2(my, mx);
    }

    // timers
    if (p.fireCooldown > 0) p.fireCooldown -= dt * 1000;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;

    // reload handling
    if (p.isReloading) {
      p.reloadTimer -= dt * 1000;
      if (p.reloadTimer <= 0) finishReload(p);
    }

    // shooting
    const weapon = currentWeapon(p);
    if (input.shooting && !p.isReloading && p.fireCooldown <= 0) {
      if (p.ammoInMag > 0) {
        ZNS.bullet.fire(p.x, p.y, p.angle, weapon);
        ZNS.particles.muzzleFlash(
          p.x + Math.cos(p.angle) * p.radius,
          p.y + Math.sin(p.angle) * p.radius,
          p.angle
        );
        ZNS.audio.playShoot(weapon.id);
        p.ammoInMag--;
        p.fireCooldown = weapon.fireRate;
      } else {
        startReload(p);
      }
    }
  }

  function startReload(p) {
    if (p.isReloading || p.reserveAmmo <= 0) return;
    const weapon = currentWeapon(p);
    if (p.ammoInMag >= weapon.magSize) return;
    p.isReloading = true;
    p.reloadTimer = weapon.reloadTime;
    ZNS.audio.playReload();
  }

  function finishReload(p) {
    const weapon = currentWeapon(p);
    const needed = weapon.magSize - p.ammoInMag;
    const take = Math.min(needed, p.reserveAmmo);
    p.ammoInMag += take;
    p.reserveAmmo -= take;
    p.isReloading = false;
  }

  function switchWeapon(p, weaponId) {
    if (!ZNS.weapon.isUnlocked(weaponId)) return;
    const weapon = ZNS.weapon.getById(weaponId);
    p.weaponId = weaponId;
    p.ammoInMag = weapon.magSize;
    p.reserveAmmo = weapon.magSize * 4;
    p.isReloading = false;
  }

  function takeDamage(p, amount) {
    if (!p.alive || p.invulnTimer > 0) return;
    p.health -= amount;
    p.hitFlash = 0.2;
    p.invulnTimer = 0.4;
    ZNS.audio.playPlayerHurt();
    ZNS.particles.bloodSplatter(p.x, p.y, 6);
    if (p.health <= 0) {
      p.health = 0;
      p.alive = false;
    }
  }

  function heal(p, amount) {
    p.health = Math.min(p.maxHealth, p.health + amount);
  }

  function applySpeedBoost(p, seconds) {
    p.speedBoostTimer = seconds;
  }

  function draw(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);

    // invuln flicker
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 20) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    // body
    ctx.rotate(p.angle);
    ctx.fillStyle = p.hitFlash > 0 ? '#ffffff' : p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // direction indicator (gun barrel)
    ctx.fillStyle = '#222';
    ctx.fillRect(p.radius - 4, -3, 14, 6);

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  return {
    allCharacters, getCharacterById, isUnlocked, tryUnlock,
    create, update, draw, currentWeapon,
    startReload, switchWeapon, takeDamage, heal, applySpeedBoost,
  };
})();

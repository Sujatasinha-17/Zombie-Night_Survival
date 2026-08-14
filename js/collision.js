// collision.js — circle-circle collision checks between bullets, zombies, player, powerups
window.ZNS = window.ZNS || {};

ZNS.collision = (function () {
  function circlesHit(a, b) {
    const dx = a.x - b.x, dy = a.y - b.y;
    const r = (a.radius || 0) + (b.radius || 0);
    return (dx * dx + dy * dy) <= r * r;
  }

  function checkBulletZombieCollisions(onKill) {
    const bullets = ZNS.bullet.getAll();
    const zombies = ZNS.zombie.getAll();

    for (let bi = bullets.length - 1; bi >= 0; bi--) {
      const b = bullets[bi];
      if (!b.alive) continue;
      for (let zi = 0; zi < zombies.length; zi++) {
        const z = zombies[zi];
        if (!z.alive) continue;
        if (circlesHit(b, z)) {
          const killed = ZNS.zombie.damage(z, b.damage);
          b.alive = false;
          ZNS.audio.playHit();
          if (killed) {
            ZNS.audio.playZombieDeath();
            ZNS.coins.dropAt(z.x, z.y, z.coinDrop);
            ZNS.score.addKill(z.scoreValue);
            if (onKill) onKill(z);
          }
          break;
        }
      }
    }
  }

  // Note: player <-> zombie contact damage is resolved inside ZNS.zombie.update()
  // (it already walks every zombie each frame, so a second pass here would be redundant).
  // game.js supplies the onAttack callback that calls ZNS.player.takeDamage().

  function checkPlayerPowerupCollisions(player) {
    const items = ZNS.powerups.getAll().slice();
    for (const item of items) {
      const dx = player.x - item.x, dy = player.y - item.y;
      const r = player.radius + item.radius;
      if (dx * dx + dy * dy <= r * r) {
        ZNS.powerups.applyEffect(item, player);
        ZNS.powerups.remove(item);
      }
    }
  }

  return { circlesHit, checkBulletZombieCollisions, checkPlayerPowerupCollisions };
})();

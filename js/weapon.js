// weapon.js — weapon definitions, unlock/purchase logic
window.ZNS = window.ZNS || {};

ZNS.weapon = (function () {
  const WEAPONS = [
    {
      id: 'pistol', name: 'Pistol', color: '#c9d6c1',
      damage: 18, fireRate: 280, magSize: 12, reloadTime: 900,
      bulletSpeed: 620, spread: 0.03, pellets: 1, unlockCost: 0,
    },
    {
      id: 'smg', name: 'SMG', color: '#9fd6ff',
      damage: 11, fireRate: 100, magSize: 30, reloadTime: 1200,
      bulletSpeed: 680, spread: 0.08, pellets: 1, unlockCost: 150,
    },
    {
      id: 'shotgun', name: 'Shotgun', color: '#ffb37a',
      damage: 9, fireRate: 700, magSize: 6, reloadTime: 1500,
      bulletSpeed: 560, spread: 0.28, pellets: 5, unlockCost: 250,
    },
    {
      id: 'rifle', name: 'Rifle', color: '#ff8a8a',
      damage: 34, fireRate: 450, magSize: 10, reloadTime: 1400,
      bulletSpeed: 780, spread: 0.015, pellets: 1, unlockCost: 400,
    },
  ];

  function all() { return WEAPONS; }
  function getById(id) { return WEAPONS.find(w => w.id === id) || WEAPONS[0]; }

  function isUnlocked(id) {
    if (id === 'pistol') return true;
    return ZNS.storage.getUnlockedWeapons().includes(id);
  }

  function tryUnlock(id) {
    const w = getById(id);
    if (isUnlocked(id)) return { ok: true, already: true };
    const coins = ZNS.storage.getCoins();
    if (coins < w.unlockCost) return { ok: false, reason: 'not_enough_coins' };
    ZNS.storage.addCoins(-w.unlockCost);
    const unlocked = ZNS.storage.getUnlockedWeapons();
    unlocked.push(id);
    ZNS.storage.setUnlockedWeapons(unlocked);
    return { ok: true };
  }

  return { all, getById, isUnlocked, tryUnlock };
})();

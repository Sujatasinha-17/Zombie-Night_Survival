// ui.js — screen navigation, HUD updates, selection grids, game-over stats
window.ZNS = window.ZNS || {};

ZNS.ui = (function () {
  let selectedCharacter = null;
  let selectedWeapon = null;

  const screens = {};
  function cacheScreens() {
    document.querySelectorAll('.screen').forEach(el => { screens[el.id] = el; });
  }

  function show(id) {
    Object.values(screens).forEach(el => el.classList.remove('active'));
    screens[id].classList.add('active');
  }

  function showModal(id) { screens[id].classList.add('active'); }
  function hideModal(id) { screens[id].classList.remove('active'); }

  function refreshHomeStats() {
    document.getElementById('home-highscore').textContent = ZNS.score.getHighScore();
    document.getElementById('home-coins').textContent = ZNS.storage.getCoins();
  }

  function buildSelectScreen() {
    document.getElementById('select-coins').textContent = ZNS.storage.getCoins();
    selectedCharacter = ZNS.storage.getSelectedCharacter();
    selectedWeapon = ZNS.storage.getSelectedWeapon();

    const charList = document.getElementById('character-list');
    charList.innerHTML = '';
    ZNS.player.allCharacters().forEach(c => {
      const unlocked = ZNS.player.isUnlocked(c.id);
      const card = document.createElement('div');
      card.className = 'item-card' + (c.id === selectedCharacter ? ' selected' : '') + (!unlocked ? ' locked' : '');
      card.innerHTML = `
        <div class="item-swatch" style="background:${c.color}"></div>
        <div class="item-name">${c.name}</div>
        <div class="item-sub ${unlocked ? '' : 'gold'}">${unlocked ? `❤️ ${c.maxHealth} · 🏃 ${c.speed}` : `🔒 ${c.unlockCost} coins`}</div>
      `;
      card.addEventListener('click', () => {
        ZNS.audio.playUiClick();
        if (!unlocked) {
          const res = ZNS.player.tryUnlock(c.id);
          if (!res.ok) return flashCoinsShort();
        }
        selectedCharacter = c.id;
        ZNS.storage.setSelectedCharacter(c.id);
        buildSelectScreen();
      });
      charList.appendChild(card);
    });

    const weaponList = document.getElementById('weapon-list');
    weaponList.innerHTML = '';
    ZNS.weapon.all().forEach(w => {
      const unlocked = ZNS.weapon.isUnlocked(w.id);
      const card = document.createElement('div');
      card.className = 'item-card' + (w.id === selectedWeapon ? ' selected' : '') + (!unlocked ? ' locked' : '');
      card.innerHTML = `
        <div class="item-swatch" style="background:${w.color}"></div>
        <div class="item-name">${w.name}</div>
        <div class="item-sub ${unlocked ? '' : 'gold'}">${unlocked ? `💥 ${w.damage} · 🔁 ${w.magSize}` : `🔒 ${w.unlockCost} coins`}</div>
      `;
      card.addEventListener('click', () => {
        ZNS.audio.playUiClick();
        if (!unlocked) {
          const res = ZNS.weapon.tryUnlock(w.id);
          if (!res.ok) return flashCoinsShort();
        }
        selectedWeapon = w.id;
        ZNS.storage.setSelectedWeapon(w.id);
        buildSelectScreen();
      });
      weaponList.appendChild(card);
    });
  }

  function flashCoinsShort() {
    const pill = document.getElementById('select-coins');
    pill.style.color = 'var(--blood)';
    setTimeout(() => { pill.style.color = ''; }, 300);
  }

  function updateHUD(player, wave, zombiesAlive, score, coins) {
    document.getElementById('hud-wave').textContent = wave;
    document.getElementById('hud-zombies').textContent = zombiesAlive;
    document.getElementById('hud-score').textContent = score;
    document.getElementById('hud-coins').textContent = coins;

    const pct = Math.max(0, (player.health / player.maxHealth) * 100);
    document.getElementById('health-bar').style.width = pct + '%';

    document.getElementById('hud-ammo').textContent = player.ammoInMag;
    document.getElementById('hud-reserve').textContent = player.reserveAmmo;

    const reloadEl = document.getElementById('reload-indicator');
    reloadEl.classList.toggle('hidden', !player.isReloading);
  }

  function showGameOver(stats) {
    document.getElementById('go-score').textContent = stats.score;
    document.getElementById('go-kills').textContent = stats.kills;
    document.getElementById('go-coins').textContent = stats.coins;
    document.getElementById('go-wave').textContent = stats.wave;
    document.getElementById('go-best').textContent = stats.best;
    show('screen-gameover');
  }

  function getSelection() {
    return {
      characterId: ZNS.storage.getSelectedCharacter(),
      weaponId: ZNS.storage.getSelectedWeapon(),
    };
  }

  function syncSoundButtons() {
    const label = ZNS.audio.isMuted() ? 'OFF' : 'ON';
    const b1 = document.getElementById('btn-toggle-sound');
    const b2 = document.getElementById('btn-toggle-sound-pause');
    if (b1) b1.textContent = label;
    if (b2) b2.textContent = 'Sound: ' + label;
  }

  function init() {
    cacheScreens();
  }

  return {
    init, show, showModal, hideModal,
    refreshHomeStats, buildSelectScreen, updateHUD, showGameOver,
    getSelection, syncSoundButtons,
  };
})();

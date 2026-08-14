// storage.js — all localStorage read/write goes through here
window.ZNS = window.ZNS || {};

ZNS.storage = (function () {
  const KEYS = {
    HIGH_SCORE: 'zns_high_score',
    COINS: 'zns_coins',
    UNLOCKED_WEAPONS: 'zns_unlocked_weapons',
    UNLOCKED_CHARACTERS: 'zns_unlocked_characters',
    SELECTED_WEAPON: 'zns_selected_weapon',
    SELECTED_CHARACTER: 'zns_selected_character',
    MUTED: 'zns_muted',
  };

  function get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage unavailable (private mode etc.) — fail silently */
    }
  }

  return {
    KEYS,

    getHighScore() { return get(KEYS.HIGH_SCORE, 0); },
    setHighScore(v) { set(KEYS.HIGH_SCORE, v); },

    getCoins() { return get(KEYS.COINS, 0); },
    setCoins(v) { set(KEYS.COINS, Math.max(0, v)); },
    addCoins(amount) {
      const total = this.getCoins() + amount;
      this.setCoins(total);
      return total;
    },

    getUnlockedWeapons() { return get(KEYS.UNLOCKED_WEAPONS, ['pistol']); },
    setUnlockedWeapons(arr) { set(KEYS.UNLOCKED_WEAPONS, arr); },

    getUnlockedCharacters() { return get(KEYS.UNLOCKED_CHARACTERS, ['rookie']); },
    setUnlockedCharacters(arr) { set(KEYS.UNLOCKED_CHARACTERS, arr); },

    getSelectedWeapon() { return get(KEYS.SELECTED_WEAPON, 'pistol'); },
    setSelectedWeapon(id) { set(KEYS.SELECTED_WEAPON, id); },

    getSelectedCharacter() { return get(KEYS.SELECTED_CHARACTER, 'rookie'); },
    setSelectedCharacter(id) { set(KEYS.SELECTED_CHARACTER, id); },

    isMuted() { return get(KEYS.MUTED, false); },
    setMuted(v) { set(KEYS.MUTED, v); },

    resetAll() {
      Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    },
  };
})();

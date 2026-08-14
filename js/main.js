// main.js — app bootstrap: wires up every screen's buttons and starts the game
(function () {
  function unlockAudioOnce() {
    ZNS.audio.init();
    ZNS.audio.setMuted(ZNS.storage.isMuted());
    window.removeEventListener('pointerdown', unlockAudioOnce);
  }

  document.addEventListener('DOMContentLoaded', () => {
    ZNS.ui.init();
    ZNS.game.init();
    ZNS.ui.syncSoundButtons();
    ZNS.ui.refreshHomeStats();
    ZNS.ui.show('screen-home');

    window.addEventListener('pointerdown', unlockAudioOnce, { once: true });

    // ---------- Home screen ----------
    document.getElementById('btn-play').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      ZNS.ui.buildSelectScreen();
      ZNS.ui.show('screen-select');
    });

    document.getElementById('btn-instructions').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      ZNS.ui.showModal('screen-instructions');
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      ZNS.ui.syncSoundButtons();
      ZNS.ui.showModal('screen-settings');
    });

    document.querySelectorAll('.btn-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        ZNS.audio.playUiClick();
        e.target.closest('.modal-screen').classList.remove('active');
      });
    });

    document.getElementById('btn-toggle-sound').addEventListener('click', () => {
      ZNS.audio.toggleMuted();
      ZNS.ui.syncSoundButtons();
    });

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (confirm('Reset all progress? High score, coins, and unlocks will be erased.')) {
        ZNS.storage.resetAll();
        ZNS.ui.refreshHomeStats();
        ZNS.ui.syncSoundButtons();
      }
    });

    // ---------- Select screen ----------
    document.getElementById('btn-back-home').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      ZNS.ui.refreshHomeStats();
      ZNS.ui.show('screen-home');
    });

    document.getElementById('btn-start-game').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      const sel = ZNS.ui.getSelection();
      ZNS.game.startNewGame(sel.characterId, sel.weaponId);
    });

    // ---------- In-game HUD ----------
    document.getElementById('btn-pause').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      ZNS.game.togglePause();
    });

    // ---------- Pause overlay ----------
    document.getElementById('btn-resume').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      ZNS.game.resume();
    });

    document.getElementById('btn-toggle-sound-pause').addEventListener('click', () => {
      ZNS.audio.toggleMuted();
      ZNS.ui.syncSoundButtons();
    });

    document.getElementById('btn-pause-mainmenu').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      document.getElementById('screen-pause').classList.remove('active');
      ZNS.game.backToMenu();
      ZNS.ui.refreshHomeStats();
      ZNS.ui.show('screen-home');
    });

    // ---------- Game over screen ----------
    document.getElementById('btn-restart').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      const sel = ZNS.ui.getSelection();
      ZNS.game.startNewGame(sel.characterId, sel.weaponId);
    });

    document.getElementById('btn-gameover-menu').addEventListener('click', () => {
      ZNS.audio.playUiClick();
      ZNS.ui.refreshHomeStats();
      ZNS.ui.show('screen-home');
    });
  });
})();

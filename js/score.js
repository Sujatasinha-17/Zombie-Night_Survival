// score.js — current run score + persisted high score
window.ZNS = window.ZNS || {};

ZNS.score = (function () {
  let current = 0;
  let kills = 0;

  function reset() {
    current = 0;
    kills = 0;
  }

  function addKill(points) {
    current += points;
    kills += 1;
  }

  function addBonus(points) {
    current += points;
  }

  function getCurrent() { return current; }
  function getKills() { return kills; }

  function commitIfHighScore() {
    const best = ZNS.storage.getHighScore();
    if (current > best) {
      ZNS.storage.setHighScore(current);
      return true;
    }
    return false;
  }

  function getHighScore() { return ZNS.storage.getHighScore(); }

  return { reset, addKill, addBonus, getCurrent, getKills, commitIfHighScore, getHighScore };
})();

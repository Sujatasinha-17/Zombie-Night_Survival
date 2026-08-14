// waves.js — zombie wave manager: spawn schedule, difficulty scaling, wave transitions
window.ZNS = window.ZNS || {};

ZNS.waves = (function () {
  let waveNumber = 1;
  let zombiesToSpawn = 0;
  let spawnTimer = 0;
  let spawnInterval = 1.1;
  let waveActive = false;
  let interWaveTimer = 0;
  let onWaveStart = null;

  function reset(callback) {
    waveNumber = 0;
    waveActive = false;
    interWaveTimer = 1.5;
    onWaveStart = callback || null;
  }

  function zombiesForWave(n) {
    return 4 + Math.floor(n * 2.4);
  }

  function beginWave(bounds) {
    waveNumber++;
    zombiesToSpawn = zombiesForWave(waveNumber);
    spawnInterval = Math.max(0.35, 1.1 - waveNumber * 0.04);
    spawnTimer = 0;
    waveActive = true;
    ZNS.audio.playWaveStart();
    if (onWaveStart) onWaveStart(waveNumber);
  }

  function update(dt, bounds) {
    if (!waveActive) {
      interWaveTimer -= dt;
      if (interWaveTimer <= 0) beginWave(bounds);
      return;
    }

    if (zombiesToSpawn > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = spawnInterval;
        ZNS.zombie.spawnAtEdge(bounds, waveNumber);
        zombiesToSpawn--;
      }
    } else if (ZNS.zombie.aliveCount() === 0) {
      // wave cleared
      waveActive = false;
      interWaveTimer = 3;
      ZNS.score.addBonus(waveNumber * 25);
    }
  }

  function getWaveNumber() { return waveNumber; }
  function isWaveActive() { return waveActive; }
  function getZombiesRemainingToSpawn() { return zombiesToSpawn; }

  return { reset, update, getWaveNumber, isWaveActive, getZombiesRemainingToSpawn };
})();

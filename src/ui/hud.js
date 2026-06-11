// src/ui/hud.js — HUD 更新与界面切换
export function createHUD() {
  const $ = (id) => document.getElementById(id);
  let hitT = null;

  return {
    update(player) {
      $('hp-bar').style.width = Math.max(0, player.hp) + '%';
      $('hp-num').textContent = Math.max(0, Math.round(player.hp));
      $('ammo-num').innerHTML = `${player.ammo} <small>/ ${player.reserve}</small>`;
    },
    setWave(w) { $('wave-label').textContent = `第 ${w} 波 · WAVE`; },
    setKills(k) { $('kills').textContent = `击杀 ${k}`; },
    setReloadHint(text) { $('reload-hint').textContent = text; },
    showHitmarker() {
      $('hitmarker').style.opacity = 1;
      clearTimeout(hitT);
      hitT = setTimeout(() => ($('hitmarker').style.opacity = 0), 90);
    },
    flashDamage() {
      const v = $('damage-vignette');
      v.style.opacity = 1;
      setTimeout(() => (v.style.opacity = 0), 250);
    },
    showGame() {
      $('menu').style.display = 'none';
      $('gameover').style.display = 'none';
      $('hud').style.display = 'block';
    },
    showGameOver(wave, kills) {
      $('hud').style.display = 'none';
      $('final-stats').textContent = `坚守至第 ${wave} 波 · 共击杀 ${kills} 名敌人`;
      $('gameover').style.display = 'flex';
    },
  };
}

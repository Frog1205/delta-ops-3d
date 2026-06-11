// src/main.js — 游戏主入口与循环
import { createEngine } from './core/engine.js';
import { createInput } from './core/input.js';
import { initAudio, playSound } from './core/audio.js';
import { buildMap } from './game/map.js';
import { createPlayer } from './game/player.js';
import { createEnemyManager } from './game/enemies.js';
import { createWeapon } from './game/weapon.js';
import { createHUD } from './ui/hud.js';

const { renderer, scene, camera, canvas } = createEngine();
const obstacles = buildMap(scene);
const player = createPlayer(camera);
const hud = createHUD();
const enemyMgr = createEnemyManager(scene, obstacles);
const weapon = createWeapon(scene, camera, player, obstacles, enemyMgr, hud);
const input = createInput(canvas, { onReload: () => weapon.reload() });

function onKill() {
  player.kills++;
  hud.setKills(player.kills);
  if (enemyMgr.allDead()) {
    player.wave++;
    player.reserve += 60; // 波次奖励弹药
    hud.setWave(player.wave);
    hud.update(player);
    setTimeout(() => enemyMgr.spawnWave(player.wave), 2200);
  }
}

function damagePlayer(d) {
  player.hp -= d;
  playSound('hurt');
  hud.flashDamage();
  hud.update(player);
  if (player.hp <= 0) gameOver();
}

function startGame() {
  enemyMgr.clear();
  player.reset();
  hud.showGame();
  hud.setWave(1);
  hud.setKills(0);
  hud.setReloadHint('');
  hud.update(player);
  enemyMgr.spawnWave(1);
  input.lock();
}

function gameOver() {
  player.alive = false;
  document.exitPointerLock();
  hud.showGameOver(player.wave, player.kills);
}

document.getElementById('start-btn').onclick = () => { initAudio(); startGame(); };
document.getElementById('retry-btn').onclick = startGame;
canvas.addEventListener('click', () => {
  if (player.alive && !input.locked()) input.lock();
});

// ============ 主循环 ============
let last = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min((t - last) / 1000, 0.05);
  last = t;

  if (player.alive) {
    player.update(dt, input, camera, obstacles, t);
    weapon.update(dt, input, onKill);
    enemyMgr.update(dt, player.pos, damagePlayer);
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(loop);

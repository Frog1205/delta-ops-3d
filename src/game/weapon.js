// src/game/weapon.js — 射击、命中检测、曳光弹
import * as THREE from 'three';
import { playSound } from '../core/audio.js';

const MAG_SIZE = 30;
const RELOAD_TIME = 1600;
const FIRE_INTERVAL = 0.1; // 600 RPM

export function createWeapon(scene, camera, player, obstacles, enemyMgr, hud) {
  const raycaster = new THREE.Raycaster();
  const tracers = [];
  let fireCD = 0;

  function shoot(onKill) {
    if (player.ammo <= 0) { reload(); return; }
    player.ammo--;
    fireCD = FIRE_INTERVAL;
    player.pitch += 0.008 + Math.random() * 0.005; // 后坐力
    player.muzzleFlash();
    playSound('shot');

    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const start = camera.localToWorld(new THREE.Vector3(0.28, -0.22, -1));
    const dir = raycaster.ray.direction.clone();

    let hitPoint = start.clone().add(dir.clone().multiplyScalar(120));
    let hitEnemy = null, minD = Infinity;
    for (const e of enemyMgr.list) {
      if (!e.alive) continue;
      const box = new THREE.Box3().setFromObject(e.mesh);
      const t = raycaster.ray.intersectBox(box, new THREE.Vector3());
      if (t) {
        const d = t.distanceTo(camera.position);
        if (d < minD) { minD = d; hitEnemy = e; hitPoint = t; }
      }
    }
    // 障碍物遮挡
    for (const ob of obstacles) {
      const t = raycaster.ray.intersectBox(ob, new THREE.Vector3());
      if (t && t.distanceTo(camera.position) < minD) {
        hitEnemy = null; hitPoint = t; minD = t.distanceTo(camera.position);
      }
    }

    if (hitEnemy) {
      const headY = hitEnemy.mesh.position.y + 1.6;
      const dmg = hitPoint.y > headY ? 100 : 34; // 爆头一击必杀
      hitEnemy.hp -= dmg;
      hud.showHitmarker();
      if (hitEnemy.hp <= 0) {
        enemyMgr.kill(hitEnemy);
        onKill();
      }
    }

    // 曳光弹
    const geo = new THREE.BufferGeometry().setFromPoints([start, hitPoint]);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffe09a, transparent: true, opacity: 0.9 }));
    scene.add(line);
    tracers.push({ line, life: 0.06 });
    hud.update(player);
  }

  function reload() {
    if (player.reloading || player.ammo === MAG_SIZE || player.reserve <= 0) return;
    player.reloading = true;
    hud.setReloadHint('换弹中…');
    playSound('reload');
    setTimeout(() => {
      const need = MAG_SIZE - player.ammo;
      const take = Math.min(need, player.reserve);
      player.ammo += take;
      player.reserve -= take;
      player.reloading = false;
      hud.setReloadHint('');
      hud.update(player);
    }, RELOAD_TIME);
  }

  function update(dt, input, onKill) {
    fireCD -= dt;
    if (input.mouseDown && fireCD <= 0 && !player.reloading && input.locked()) {
      shoot(onKill);
    }
    for (let i = tracers.length - 1; i >= 0; i--) {
      tracers[i].life -= dt;
      if (tracers[i].life <= 0) {
        scene.remove(tracers[i].line);
        tracers.splice(i, 1);
      }
    }
  }

  return { update, reload };
}

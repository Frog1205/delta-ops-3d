// src/game/enemies.js — 敌人生成、AI 追击与开火
import * as THREE from 'three';
import { collide } from './map.js';

export function createEnemyManager(scene, obstacles) {
  const enemies = [];

  function makeEnemy(x, z, wave) {
    const g = new THREE.Group();
    const uniform = new THREE.MeshLambertMaterial({ color: 0x5a5444 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.4), uniform);
    body.position.y = 1.05; body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), new THREE.MeshLambertMaterial({ color: 0xc9a07a }));
    head.position.y = 1.72; head.castShadow = true;
    const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.4), new THREE.MeshLambertMaterial({ color: 0x3a3d32 }));
    helmet.position.y = 1.92;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6, 0.22), new THREE.MeshLambertMaterial({ color: 0x44402f }));
    legL.position.set(-0.18, 0.3, 0);
    const legR = legL.clone(); legR.position.x = 0.18;
    const armGun = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.7), new THREE.MeshLambertMaterial({ color: 0x222222 }));
    armGun.position.set(0.3, 1.2, -0.3);
    g.add(body, head, helmet, legL, legR, armGun);
    g.position.set(x, 0, z);
    scene.add(g);
    return {
      mesh: g, hp: 100, legs: [legL, legR], walkT: Math.random() * 10,
      fireCD: 1 + Math.random() * 2, alive: true,
      speed: 2.6 + Math.random() * 1.2 + wave * 0.15,
    };
  }

  return {
    list: enemies,

    spawnWave(wave) {
      const n = 3 + wave * 2;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 55 + Math.random() * 25;
        enemies.push(makeEnemy(Math.cos(a) * r, Math.sin(a) * r, wave));
      }
    },

    clear() {
      for (const e of enemies) scene.remove(e.mesh);
      enemies.length = 0;
    },

    allDead() {
      return enemies.every((e) => !e.alive);
    },

    kill(e) {
      e.alive = false;
      const fall = setInterval(() => {
        e.mesh.rotation.x += 0.25;
        if (e.mesh.rotation.x >= Math.PI / 2) {
          clearInterval(fall);
          setTimeout(() => scene.remove(e.mesh), 2000);
        }
      }, 16);
    },

    update(dt, playerPos, onPlayerHit) {
      for (const e of enemies) {
        if (!e.alive) continue;
        const toP = new THREE.Vector3().subVectors(playerPos, e.mesh.position);
        toP.y = 0;
        const dist = toP.length();
        e.mesh.rotation.y = Math.atan2(toP.x, toP.z);

        if (dist > 14) {
          toP.normalize();
          e.mesh.position.x += toP.x * e.speed * dt;
          e.mesh.position.z += toP.z * e.speed * dt;
          collide(e.mesh.position, obstacles, 0);
          e.mesh.position.y = 0;
          e.walkT += dt * 8;
          e.legs[0].rotation.x = Math.sin(e.walkT) * 0.6;
          e.legs[1].rotation.x = -Math.sin(e.walkT) * 0.6;
        } else {
          e.legs[0].rotation.x = e.legs[1].rotation.x = 0;
          e.fireCD -= dt;
          if (e.fireCD <= 0) {
            e.fireCD = 1.4 + Math.random();
            // 视线遮挡检测
            const origin = e.mesh.position.clone().setY(1.5);
            const d = new THREE.Vector3().subVectors(playerPos, origin).normalize();
            const ray = new THREE.Ray(origin, d);
            const pdist = origin.distanceTo(playerPos);
            let blocked = false;
            for (const ob of obstacles) {
              const hit = ray.intersectBox(ob, new THREE.Vector3());
              if (hit && hit.distanceTo(origin) < pdist) { blocked = true; break; }
            }
            if (!blocked && Math.random() < 0.65) onPlayerHit(8 + Math.random() * 8);
          }
        }
      }
    },
  };
}

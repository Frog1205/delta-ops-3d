// src/game/map.js — 沙漠小镇地图与碰撞体
import * as THREE from 'three';

export const MAP_RADIUS = 90;

export function buildMap(scene) {
  const obstacles = []; // THREE.Box3 列表，用于碰撞与子弹遮挡

  // 地面
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshLambertMaterial({ color: 0xc2a36b })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  function addBox(x, z, w, h, d, color, rotY = 0) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color })
    );
    m.position.set(x, h / 2, z);
    m.rotation.y = rotY;
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    m.updateMatrixWorld();
    obstacles.push(new THREE.Box3().setFromObject(m));
    return m;
  }

  // 建筑群
  addBox(-20, -25, 14, 8, 10, 0x9a8c6a);
  addBox(18, -30, 10, 6, 12, 0xa89878);
  addBox(25, 15, 12, 10, 8, 0x8f8164);
  addBox(-30, 20, 8, 5, 14, 0xa39372);
  addBox(0, -50, 20, 7, 8, 0x97896b);
  addBox(-45, -10, 8, 6, 8, 0xa08f6e);
  addBox(40, -12, 8, 9, 8, 0x93855f);
  // 围墙残骸
  addBox(-8, 8, 12, 2.4, 1, 0xb0a07c, 0.4);
  addBox(10, -8, 10, 2.2, 1, 0xb0a07c, -0.7);
  addBox(-15, 40, 14, 2.6, 1, 0xb0a07c, 0.2);
  // 集装箱
  addBox(8, 30, 6, 2.6, 2.5, 0x6b4a3a);
  addBox(-5, -38, 6, 2.6, 2.5, 0x3d5a6b, 0.9);
  addBox(34, 32, 6, 2.6, 2.5, 0x556b3d, -0.5);
  // 木箱散布
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2, r = 12 + Math.random() * 55;
    addBox(Math.cos(a) * r, Math.sin(a) * r, 1.6, 1.6, 1.6, 0x8a6f4d, Math.random());
  }
  // 环形沙丘（视觉边界）
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const dune = new THREE.Mesh(
      new THREE.SphereGeometry(10 + Math.random() * 8, 8, 6),
      new THREE.MeshLambertMaterial({ color: 0xbfa06a })
    );
    dune.position.set(Math.cos(a) * (MAP_RADIUS + 12), -3, Math.sin(a) * (MAP_RADIUS + 12));
    dune.scale.y = 0.45;
    scene.add(dune);
  }
  // 棕榈树
  for (let i = 0; i < 10; i++) {
    const a = Math.random() * Math.PI * 2, r = 20 + Math.random() * 60;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.4, 5, 6),
      new THREE.MeshLambertMaterial({ color: 0x6e5436 })
    );
    trunk.position.set(x, 2.5, z); trunk.castShadow = true; scene.add(trunk);
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 1.6, 7),
      new THREE.MeshLambertMaterial({ color: 0x4f7a3a })
    );
    leaves.position.set(x, 5.4, z); leaves.castShadow = true; scene.add(leaves);
  }

  return obstacles;
}

// 圆柱近似碰撞：把位置推出障碍物与地图边界
export function collide(pos, obstacles, eyeHeight = 1.7, radius = 0.45) {
  const r = Math.hypot(pos.x, pos.z);
  if (r > MAP_RADIUS) {
    const s = MAP_RADIUS / r;
    pos.x *= s; pos.z *= s;
  }
  for (const b of obstacles) {
    if (pos.y - eyeHeight > b.max.y) continue;
    const cx = Math.max(b.min.x, Math.min(pos.x, b.max.x));
    const cz = Math.max(b.min.z, Math.min(pos.z, b.max.z));
    const dx = pos.x - cx, dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < radius * radius && d2 > 1e-8) {
      const d = Math.sqrt(d2);
      pos.x = cx + (dx / d) * radius;
      pos.z = cz + (dz / d) * radius;
    } else if (d2 <= 1e-8) {
      pos.x += radius;
    }
  }
}

// src/game/player.js — 玩家状态、移动、武器视图模型
import * as THREE from 'three';
import { collide } from './map.js';

export const EYE = 1.7;
const SPEED = 7, SPRINT = 11, JUMP = 7.5, GRAV = 22;

export function createPlayer(camera) {
  // 枪械视图模型
  const gun = new THREE.Group();
  const gunMat = new THREE.MeshLambertMaterial({ color: 0x2c2f2a });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.55), gunMat);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), gunMat);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.4);
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.1), new THREE.MeshLambertMaterial({ color: 0x1c1e1a }));
  mag.position.set(0, -0.13, 0.05); mag.rotation.x = 0.15;
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.25), gunMat);
  stock.position.set(0, -0.02, 0.35);
  gun.add(body, barrel, mag, stock);
  gun.position.set(0.28, -0.24, -0.55);
  camera.add(gun);

  const flash = new THREE.PointLight(0xffc24a, 0, 4);
  flash.position.set(0.28, -0.2, -1.0);
  camera.add(flash);
  const flashMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd87a })
  );
  flashMesh.position.set(0.28, -0.22, -0.92);
  flashMesh.visible = false;
  camera.add(flashMesh);

  return {
    pos: new THREE.Vector3(0, EYE, 45),
    vel: new THREE.Vector3(),
    yaw: Math.PI, pitch: 0,
    hp: 100, onGround: true,
    ammo: 30, reserve: 90, reloading: false,
    kills: 0, wave: 1, alive: false,
    gun, flash, flashMesh,

    reset() {
      this.pos.set(0, EYE, 45);
      this.vel.set(0, 0, 0);
      Object.assign(this, {
        yaw: Math.PI, pitch: 0, hp: 100, onGround: true,
        ammo: 30, reserve: 90, reloading: false,
        kills: 0, wave: 1, alive: true,
      });
    },

    muzzleFlash() {
      this.flash.intensity = 2.5;
      this.flashMesh.visible = true;
      this.gun.position.z = -0.48;
      setTimeout(() => { this.flash.intensity = 0; this.flashMesh.visible = false; }, 45);
    },

    update(dt, input, camera, obstacles, time) {
      // 视角
      const { dx, dy } = input.consumeMouse();
      this.yaw -= dx * 0.0022;
      this.pitch -= dy * 0.0022;
      this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch));

      // 移动
      const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      const move = new THREE.Vector3();
      if (input.keys['KeyW']) move.add(fwd);
      if (input.keys['KeyS']) move.sub(fwd);
      if (input.keys['KeyD']) move.add(right);
      if (input.keys['KeyA']) move.sub(right);
      const sp = input.keys['ShiftLeft'] ? SPRINT : SPEED;
      if (move.lengthSq() > 0) move.normalize().multiplyScalar(sp);
      this.pos.x += move.x * dt;
      this.pos.z += move.z * dt;

      // 跳跃与重力
      if (input.keys['Space'] && this.onGround) { this.vel.y = JUMP; this.onGround = false; }
      this.vel.y -= GRAV * dt;
      this.pos.y += this.vel.y * dt;
      if (this.pos.y <= EYE) { this.pos.y = EYE; this.vel.y = 0; this.onGround = true; }

      collide(this.pos, obstacles, EYE);

      // 相机
      camera.position.copy(this.pos);
      camera.rotation.set(0, 0, 0);
      camera.rotateY(this.yaw);
      camera.rotateX(this.pitch);
      if (move.lengthSq() > 0 && this.onGround) {
        camera.position.y += Math.sin(time * 0.012 * (sp / SPEED)) * 0.04;
      }
      // 枪回位（后坐力恢复）
      this.gun.position.z += (-0.55 - this.gun.position.z) * 0.2;
    },
  };
}

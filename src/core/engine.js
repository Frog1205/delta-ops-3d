// src/core/engine.js — 渲染器、场景、相机、灯光
import * as THREE from 'three';

export function createEngine() {
  const canvas = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc8b88a);
  scene.fog = new THREE.Fog(0xc8b88a, 40, 160);

  const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 500);
  scene.add(camera);

  // 沙漠正午光照
  const sun = new THREE.DirectionalLight(0xfff3d6, 1.2);
  sun.position.set(40, 60, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -80; sun.shadow.camera.right = 80;
  sun.shadow.camera.top = 80; sun.shadow.camera.bottom = -80;
  scene.add(sun);
  scene.add(new THREE.AmbientLight(0xd9c9a0, 0.55));
  scene.add(new THREE.HemisphereLight(0xeae0c8, 0x8a7a55, 0.4));

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  return { renderer, scene, camera, canvas };
}

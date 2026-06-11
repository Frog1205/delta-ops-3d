// src/core/input.js — 键鼠输入与指针锁定
export function createInput(canvas, callbacks = {}) {
  const state = {
    keys: {},
    mouseDown: false,
    dx: 0,
    dy: 0,
  };

  addEventListener('keydown', (e) => {
    state.keys[e.code] = true;
    if (e.code === 'KeyR' && callbacks.onReload) callbacks.onReload();
  });
  addEventListener('keyup', (e) => (state.keys[e.code] = false));
  addEventListener('mousedown', (e) => { if (e.button === 0) state.mouseDown = true; });
  addEventListener('mouseup', (e) => { if (e.button === 0) state.mouseDown = false; });
  addEventListener('mousemove', (e) => {
    if (document.pointerLockElement !== canvas) return;
    state.dx += e.movementX;
    state.dy += e.movementY;
  });

  state.consumeMouse = () => {
    const r = { dx: state.dx, dy: state.dy };
    state.dx = 0; state.dy = 0;
    return r;
  };
  state.locked = () => document.pointerLockElement === canvas;
  state.lock = () => canvas.requestPointerLock();

  return state;
}

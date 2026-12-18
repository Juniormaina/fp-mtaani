// Turns keyboard, mouse and touch (pointer events) into an intent:
// read() -> {dir: -1|0|1, targetX: 0..1 | null}
const LEFT = new Set(['ArrowLeft', 'a', 'A']);
const RIGHT = new Set(['ArrowRight', 'd', 'D']);

export function createInput({ target, getWidth }) {
  const keys = { left: false, right: false };
  let pointerDir = 0;
  let targetX = null;
  let down = false;

  const posX = (e) => {
    const r = e.target && e.target.getBoundingClientRect ? e.target.getBoundingClientRect() : null;
    return e.clientX - (r ? r.left : 0);
  };
  const norm = (x) => {
    const w = getWidth() || 1;
    return Math.min(1, Math.max(0, x / w));
  };

  const onKeyDown = (e) => {
    if (LEFT.has(e.key)) keys.left = true;
    else if (RIGHT.has(e.key)) keys.right = true;
  };
  const onKeyUp = (e) => {
    if (LEFT.has(e.key)) keys.left = false;
    else if (RIGHT.has(e.key)) keys.right = false;
  };
  const clearPointer = () => { down = false; pointerDir = 0; targetX = null; };
  const onDown = (e) => {
    down = true;
    const x = posX(e);
    pointerDir = x < getWidth() / 2 ? -1 : 1;
    targetX = null;
  };
  const onMove = (e) => {
    if (!down) return;
    targetX = norm(posX(e));
    pointerDir = 0;
  };
  const onBlur = () => { keys.left = keys.right = false; clearPointer(); };

  const handlers = {
    keydown: onKeyDown, keyup: onKeyUp, pointerdown: onDown, pointermove: onMove,
    pointerup: clearPointer, pointercancel: clearPointer, blur: onBlur,
  };
  for (const [t, h] of Object.entries(handlers)) target.addEventListener(t, h);

  return {
    read() {
      const k = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      return { dir: k !== 0 ? k : pointerDir, targetX };
    },
    dispose() {
      for (const [t, h] of Object.entries(handlers)) target.removeEventListener(t, h);
    },
  };
}

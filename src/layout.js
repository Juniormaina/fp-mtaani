export function computeLayout(winW, winH, worldW = 360, worldH = 640) {
  const scale = Math.min(winW / worldW, winH / worldH);
  let cssWidth = Math.max(1, Math.floor(worldW * scale));
  let cssHeight = Math.max(1, Math.floor(worldH * scale));
  cssWidth = Math.min(cssWidth, Math.floor(winW));
  cssHeight = Math.min(cssHeight, Math.floor(winH));
  return { cssWidth, cssHeight, scale: cssWidth / worldW };
}

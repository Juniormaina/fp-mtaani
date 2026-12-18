const W = 360, H = 640;

function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRenderer(ctx, assets = {}) {
  const rnd = mulberry(12345);
  const layers = [
    { speed: 12, size: 1, alpha: 0.5, stars: [] },
    { speed: 30, size: 1.6, alpha: 0.75, stars: [] },
    { speed: 65, size: 2.2, alpha: 1, stars: [] },
  ];
  for (const l of layers) {
    for (let i = 0; i < 40; i++) l.stars.push({ x: rnd() * W, y: rnd() * H, tw: rnd() * 6 });
  }

  function drawBackground(time) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05061a');
    g.addColorStop(1, '#1a0f33');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (assets && assets.backdrop) ctx.drawImage(assets.backdrop, 0, 0, W, H);
    ctx.shadowBlur = 0;
    for (const l of layers) {
      for (const s of l.stars) {
        const y = (s.y + time * l.speed) % H;
        ctx.globalAlpha = l.alpha * (0.6 + 0.4 * Math.sin(time * 2 + s.tw));
        ctx.fillStyle = '#cfe4ff';
        ctx.beginPath();
        ctx.arc(s.x, y, l.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawShip(ship, time) {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    if (assets && assets.ship) {
      const s = ship.r * 2.6;
      ctx.drawImage(assets.ship, -s / 2, -s / 2, s, s);
      ctx.restore();
      return;
    }
    const r = ship.r;
    // engine flame
    const fl = r * (1 + 0.3 * Math.sin(time * 30));
    const fg = ctx.createLinearGradient(0, r * 0.6, 0, r * 0.6 + fl * 1.6);
    fg.addColorStop(0, 'rgba(255,220,120,0.95)');
    fg.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, r * 0.6);
    ctx.lineTo(r * 0.35, r * 0.6);
    ctx.lineTo(0, r * 0.6 + fl * 1.6);
    ctx.closePath();
    ctx.fill();
    // hull with glow
    ctx.shadowColor = '#4ff';
    ctx.shadowBlur = 18;
    const hg = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 1, 0, 0, r * 1.5);
    hg.addColorStop(0, '#ffffff');
    hg.addColorStop(0.45, '#5ce1ff');
    hg.addColorStop(1, '#1b5fd6');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.4);
    ctx.lineTo(r * 1.0, r * 0.9);
    ctx.lineTo(0, r * 0.5);
    ctx.lineTo(-r * 1.0, r * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    // cockpit
    const cg = ctx.createRadialGradient(0, -r * 0.3, 0, 0, -r * 0.3, r * 0.45);
    cg.addColorStop(0, '#fff');
    cg.addColorStop(1, '#ff4fa3');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, -r * 0.2, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAsteroid(a, time) {
    ctx.save();
    ctx.translate(a.x, a.y);
    if (assets && assets.asteroid) {
      ctx.rotate((a.rot || 0) + a.spin * time);
      ctx.drawImage(assets.asteroid, -a.r, -a.r, a.r * 2, a.r * 2);
      ctx.restore();
      return;
    }
    ctx.rotate((a.rot || 0) + (a.spin || 0) * time);
    const r = a.r;
    ctx.shadowColor = 'rgba(255,140,60,0.6)';
    ctx.shadowBlur = 10;
    const g = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
    g.addColorStop(0, '#c9b8a8');
    g.addColorStop(0.55, '#7a6258');
    g.addColorStop(1, '#2a1d22');
    ctx.fillStyle = g;
    ctx.beginPath();
    const n = 9;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const rr = r * (0.85 + 0.15 * Math.sin(i * 12.9898 + r));
      const x = Math.cos(ang) * rr, y = Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    // craters
    ctx.fillStyle = 'rgba(30,20,25,0.45)';
    ctx.beginPath();
    ctx.arc(r * 0.25, r * 0.2, r * 0.22, 0, Math.PI * 2);
    ctx.arc(-r * 0.3, r * 0.35, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function text(str, x, y, size, align, color) {
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function draw(state, time, layout, dpr = 1) {
    const k = layout.scale * dpr;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    drawBackground(time);
    for (const a of state.asteroids) drawAsteroid(a, time);
    drawShip(state.ship, time);
    ctx.shadowBlur = 0;
    text(`SCORE ${state.score}`, 14, 30, 20, 'left', '#fff');
    text(`LVL ${state.level}`, W - 14, 30, 16, 'right', '#9cf');
    if (state.state === 'over') {
      ctx.fillStyle = 'rgba(0,0,10,0.65)';
      ctx.fillRect(0, 0, W, H);
      text('GAME OVER', W / 2, H / 2 - 10, 36, 'center', '#ff6b8a');
      text(`Score ${state.score}`, W / 2, H / 2 + 28, 20, 'center', '#fff');
      text('Tap or press Enter to restart', W / 2, H / 2 + 62, 16, 'center', '#9cf');
    }
  }

  return { draw };
}

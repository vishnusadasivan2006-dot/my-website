/* ============================================================
   BUBBLE SHOOTER — script.js
   Compatible with Android, iOS & Desktop
   ============================================================ */

'use strict';

// ── Starfield ──────────────────────────────────────────────
(function generateStars() {
  const container = document.getElementById('stars');
  for (let i = 0; i < 90; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 2.2 + 0.4;
    star.style.cssText = [
      `width:${size}px`,
      `height:${size}px`,
      `left:${Math.random() * 100}%`,
      `top:${Math.random() * 100}%`,
      `animation-delay:${(Math.random() * 4).toFixed(2)}s`,
      `animation-duration:${(2 + Math.random() * 3).toFixed(2)}s`,
    ].join(';');
    container.appendChild(star);
  }
})();

// ── Canvas & Context ───────────────────────────────────────
const canvas     = document.getElementById('gameCanvas');
const ctx        = canvas.getContext('2d');
const nextCanvas = document.getElementById('nextCanvas');
const nextCtx    = nextCanvas.getContext('2d');
const wrap       = document.getElementById('canvasWrap');

// ── Game Constants ─────────────────────────────────────────
const COLORS = [
  '#ff4757', // red
  '#ffa502', // orange
  '#2ed573', // green
  '#1e90ff', // blue
  '#a55eea', // purple
  '#ff6b81', // pink
  '#eccc68', // yellow
  '#00d2d3', // cyan
];

// ── Dynamic layout variables (set in resize()) ─────────────
let W, H, R, COLS, ROW_H;

// ── Game state ─────────────────────────────────────────────
let grid          = [];
let currentBubble = null;
let nextBubble    = null;
let score         = 0;
let shots         = 0;
let level         = 1;
let gameOver      = false;
let gameWon       = false;
let combo         = 0;
let particles     = [];
let floatingTexts = [];
let aimX          = -1;
let aimY          = -1;

// ── Resize & Layout ────────────────────────────────────────
function resize() {
  const rect = wrap.getBoundingClientRect();
  W = Math.floor(rect.width);
  H = Math.floor(rect.height);
  canvas.width  = W;
  canvas.height = H;
  canvas.style.width  = W + 'px';
  canvas.style.height = H + 'px';

  COLS  = W < 360 ? 9 : 11;
  R     = Math.floor(W / (COLS * 2 + 1));
  ROW_H = R * 1.75;
}

// ── Initialise / Restart ───────────────────────────────────
function init() {
  score     = 0;
  shots     = 0;
  level     = 1;
  gameOver  = false;
  gameWon   = false;
  combo     = 0;
  particles = [];
  floatingTexts = [];
  aimX = -1;
  aimY = -1;

  buildGrid(5);
  currentBubble = makeBubble();
  nextBubble    = makeBubble();
  updateHUD();

  const toast = document.getElementById('comboToast');
  toast.style.opacity = '0';
}

// ── Build starting grid ────────────────────────────────────
function buildGrid(rows) {
  grid = [];
  for (let r = 0; r < rows; r++) {
    grid[r] = [];
    for (let c = 0; c < COLS; c++) {
      grid[r][c] = Math.random() < 0.82 ? { color: randColor() } : null;
    }
  }
}

// ── Helpers ────────────────────────────────────────────────
function randColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function makeBubble() {
  return { x: 0, y: 0, color: randColor(), vx: 0, vy: 0, moving: false };
}

/**
 * Pixel position of grid cell (r, c).
 * Odd rows are offset by one radius (hex-grid layout).
 */
function getBubblePos(r, c) {
  const offset  = r % 2 !== 0 ? R : 0;
  const totalW  = COLS * R * 2;
  const startX  = (W - totalW) / 2 + R;
  return {
    x: startX + c * R * 2 + offset,
    y: R + r * ROW_H + 30,
  };
}

/** Hex-grid neighbours for cell (r, c) */
function getNeighbors(r, c) {
  const odd = r % 2 !== 0;
  return [
    [r - 1, odd ? c     : c - 1],
    [r - 1, odd ? c + 1 : c    ],
    [r,     c - 1               ],
    [r,     c + 1               ],
    [r + 1, odd ? c     : c - 1],
    [r + 1, odd ? c + 1 : c    ],
  ];
}

// ── Colour utilities ───────────────────────────────────────
function lighten(hex, amt) {
  const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + amt);
  const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + amt);
  const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + amt);
  return `rgb(${r},${g},${b})`;
}

function darken(hex, amt) {
  const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - amt);
  const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - amt);
  const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - amt);
  return `rgb(${r},${g},${b})`;
}

// ── Draw one bubble ────────────────────────────────────────
function drawBubble(c2d, x, y, color, radius) {
  const r = radius || R;

  // Body gradient
  const grad = c2d.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
  grad.addColorStop(0,   lighten(color, 65));
  grad.addColorStop(0.5, color);
  grad.addColorStop(1,   darken(color, 45));
  c2d.beginPath();
  c2d.arc(x, y, r, 0, Math.PI * 2);
  c2d.fillStyle = grad;
  c2d.fill();

  // Shine highlight
  const shine = c2d.createRadialGradient(
    x - r * 0.3, y - r * 0.38, 0,
    x - r * 0.15, y - r * 0.2, r * 0.6
  );
  shine.addColorStop(0, 'rgba(255,255,255,0.55)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  c2d.beginPath();
  c2d.arc(x, y, r, 0, Math.PI * 2);
  c2d.fillStyle = shine;
  c2d.fill();

  // Rim
  c2d.beginPath();
  c2d.arc(x, y, r, 0, Math.PI * 2);
  c2d.strokeStyle = 'rgba(255,255,255,0.18)';
  c2d.lineWidth   = 1.5;
  c2d.stroke();
}

// ── Shoot ──────────────────────────────────────────────────
function shoot(tx, ty) {
  if (currentBubble.moving || gameOver || gameWon) return;

  const sx = W / 2;
  const sy = H - R * 2.5;
  const dx = tx - sx;
  const dy = ty - sy;

  if (dy >= -5) return; // must aim upward

  const dist  = Math.sqrt(dx * dx + dy * dy);
  const speed = Math.min(16, Math.max(10, W / 30));

  currentBubble.x  = sx;
  currentBubble.y  = sy;
  currentBubble.vx = (dx / dist) * speed;
  currentBubble.vy = (dy / dist) * speed;
  currentBubble.moving = true;

  shots++;
  updateHUD();
}

// ── Physics update ─────────────────────────────────────────
function update() {
  // Particles
  particles = particles.filter(p => {
    p.x   += p.vx;
    p.y   += p.vy;
    p.vy  += 0.15;          // gravity
    p.life -= p.decay;
    return p.life > 0;
  });

  // Floating score texts
  floatingTexts = floatingTexts.filter(t => {
    t.y   += t.vy;
    t.life -= 0.022;
    return t.life > 0;
  });

  if (!currentBubble.moving) return;

  currentBubble.x += currentBubble.vx;
  currentBubble.y += currentBubble.vy;

  // Wall bounce
  if (currentBubble.x - R < 0) {
    currentBubble.x  = R;
    currentBubble.vx *= -1;
  }
  if (currentBubble.x + R > W) {
    currentBubble.x  = W - R;
    currentBubble.vx *= -1;
  }

  // Reached top
  if (currentBubble.y - R < 10) {
    snapBubble();
    return;
  }

  // Collision with grid bubble
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!grid[r] || !grid[r][c]) continue;
      const pos = getBubblePos(r, c);
      if (Math.hypot(currentBubble.x - pos.x, currentBubble.y - pos.y) < R * 1.92) {
        snapBubble();
        return;
      }
    }
  }
}

// ── Snap bubble into grid ──────────────────────────────────
function snapBubble() {
  currentBubble.moving = false;

  // Find nearest empty cell
  let bestR = 0, bestC = 0, bestDist = Infinity;
  const maxRows = grid.length + 1;

  for (let r = 0; r < maxRows; r++) {
    for (let c = 0; c < COLS; c++) {
      if (r < grid.length && grid[r] && grid[r][c]) continue;
      const pos = getBubblePos(r, c);
      const d   = Math.hypot(currentBubble.x - pos.x, currentBubble.y - pos.y);
      if (d < bestDist) { bestDist = d; bestR = r; bestC = c; }
    }
  }

  // Extend grid if needed
  while (grid.length <= bestR) grid.push(new Array(COLS).fill(null));
  grid[bestR][bestC] = { color: currentBubble.color };

  // Check for matches (≥3 connected same-colour)
  const matched = findConnected(bestR, bestC, currentBubble.color);

  if (matched.length >= 3) {
    combo++;

    matched.forEach(([r, c]) => {
      const pos = getBubblePos(r, c);
      spawnParticles(pos.x, pos.y, grid[r][c].color);
      grid[r][c] = null;
    });

    const points = matched.length * 10 * combo;
    score += points;
    showFloatText(currentBubble.x, currentBubble.y - 20, `+${points}`, combo > 1 ? '#ffd700' : '#ffffff');

    if (combo > 1) showComboToast(`🔥 COMBO x${combo}`);
    removeFloating();
  } else {
    combo = 0;
  }

  checkWin();

  if (!gameOver && !gameWon) {
    checkGameOver();
    if (!gameOver) {
      advanceGrid();
      currentBubble = { ...nextBubble, x: W / 2, y: H - R * 2.5, vx: 0, vy: 0, moving: false };
      nextBubble    = makeBubble();
    }
  }

  updateHUD();
}

// ── BFS: find connected same-colour bubbles ────────────────
function findConnected(startR, startC, color) {
  const visited = new Set();
  const stack   = [[startR, startC]];
  const result  = [];

  while (stack.length) {
    const [r, c] = stack.pop();
    const key    = `${r},${c}`;

    if (visited.has(key)) continue;
    visited.add(key);

    if (r < 0 || r >= grid.length || c < 0 || c >= COLS) continue;
    if (!grid[r] || !grid[r][c] || grid[r][c].color !== color) continue;

    result.push([r, c]);
    getNeighbors(r, c).forEach(n => stack.push(n));
  }

  return result;
}

// ── Remove floating (disconnected) bubbles ─────────────────
function removeFloating() {
  const connected = new Set();

  // Flood-fill from every top-row bubble
  for (let c = 0; c < COLS; c++) {
    if (grid[0] && grid[0][c]) floodFill(0, c, connected);
  }

  let bonus = 0;

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r] && grid[r][c] && !connected.has(`${r},${c}`)) {
        const pos = getBubblePos(r, c);
        spawnParticles(pos.x, pos.y, grid[r][c].color);
        grid[r][c] = null;
        bonus += 20;
      }
    }
  }

  if (bonus > 0) {
    score += bonus;
    showFloatText(W / 2, H / 2, `DROP +${bonus}`, '#ff6b81');
  }
}

function floodFill(r, c, visited) {
  const key = `${r},${c}`;
  if (visited.has(key)) return;
  if (r < 0 || r >= grid.length || c < 0 || c >= COLS) return;
  if (!grid[r] || !grid[r][c]) return;
  visited.add(key);
  getNeighbors(r, c).forEach(([nr, nc]) => floodFill(nr, nc, visited));
}

// ── Win / Loss checks ──────────────────────────────────────
function checkWin() {
  if (!grid.some(row => row && row.some(b => b))) gameWon = true;
}

function checkGameOver() {
  if (grid.length === 0) return;
  const lastRow = grid.length - 1;
  const pos = getBubblePos(lastRow, 0);
  if (pos.y + R > H - R * 5) gameOver = true;
}

// ── Add new row every 12 shots ─────────────────────────────
function advanceGrid() {
  if (shots > 0 && shots % 12 === 0) {
    grid.unshift(
      Array.from({ length: COLS }, () =>
        Math.random() < 0.72 ? { color: randColor() } : null
      )
    );
    level++;
  }
}

// ── Particle burst ─────────────────────────────────────────
function spawnParticles(x, y, color) {
  for (let i = 0; i < 12; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 4;
    particles.push({
      x, y,
      vx:    Math.cos(angle) * speed,
      vy:    Math.sin(angle) * speed,
      r:     2 + Math.random() * 3,
      color,
      life:  1,
      decay: 0.03 + Math.random() * 0.03,
    });
  }
}

// ── Floating score text ────────────────────────────────────
function showFloatText(x, y, text, color) {
  floatingTexts.push({ x, y, text, color, life: 1, vy: -1.5 });
}

// ── Combo toast ────────────────────────────────────────────
function showComboToast(msg) {
  const el = document.getElementById('comboToast');
  el.textContent    = msg;
  el.style.opacity  = '1';
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.style.opacity = '0'; }, 1400);
}

// ── Update HUD ─────────────────────────────────────────────
function updateHUD() {
  document.getElementById('scoreDisplay').textContent = score;
  document.getElementById('levelDisplay').textContent = level;
  document.getElementById('shotsDisplay').textContent = shots;
}

// ── Render aim-line ────────────────────────────────────────
function drawAimLine(tx, ty) {
  if (currentBubble.moving || tx < 0) return;

  const sx = W / 2;
  const sy = H - R * 2.5;
  const dx = tx - sx;
  const dy = ty - sy;
  if (dy >= -5) return;

  const dist  = Math.sqrt(dx * dx + dy * dy);
  const speed = Math.min(16, Math.max(10, W / 30));
  const nx    = dx / dist;
  const ny    = dy / dist;

  ctx.save();
  ctx.setLineDash([5, 9]);
  ctx.lineDashOffset = -(Date.now() / 55) % 14;
  ctx.strokeStyle    = 'rgba(255,255,255,0.22)';
  ctx.lineWidth      = 2;
  ctx.beginPath();

  let bx = sx, by = sy, vx = nx * speed, vy = ny * speed;
  ctx.moveTo(bx, by);

  for (let i = 0; i < 80; i++) {
    bx += vx; by += vy;
    if (bx - R < 0)  { bx = R;     vx *= -1; }
    if (bx + R > W)  { bx = W - R; vx *= -1; }
    if (by < 10) break;
    ctx.lineTo(bx, by);
  }

  ctx.stroke();
  ctx.restore();
}

// ── Main draw ──────────────────────────────────────────────
function draw() {
  ctx.clearRect(0, 0, W, H);

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0d0d2b');
  bg.addColorStop(1, '#0a0a18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth   = 1;
  const gs = R * 2;
  for (let y = 0; y < H; y += gs) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let x = 0; x < W; x += gs) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }

  // Grid bubbles
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r] && grid[r][c]) {
        const pos = getBubblePos(r, c);
        drawBubble(ctx, pos.x, pos.y, grid[r][c].color);
      }
    }
  }

  // Danger line
  const dangerY = H - R * 5;
  const dg      = ctx.createLinearGradient(0, 0, W, 0);
  dg.addColorStop(0,   'transparent');
  dg.addColorStop(0.5, 'rgba(255,80,80,0.6)');
  dg.addColorStop(1,   'transparent');
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = dg;
  ctx.lineWidth   = 2;
  ctx.beginPath();
  ctx.moveTo(0, dangerY);
  ctx.lineTo(W, dangerY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Aim line
  drawAimLine(aimX, aimY);

  // Shooter bubble (with glow)
  if (!gameOver && !gameWon) {
    const sx = W / 2;
    const sy = H - R * 2.5;
    ctx.shadowColor = currentBubble.color;
    ctx.shadowBlur  = 24;
    drawBubble(ctx, sx, sy, currentBubble.color, R + 1);
    ctx.shadowBlur  = 0;
  }

  // Particles
  particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Floating score texts
  const fSize = Math.max(14, R);
  floatingTexts.forEach(t => {
    ctx.globalAlpha = t.life;
    ctx.font        = `900 ${fSize}px 'Orbitron', monospace`;
    ctx.fillStyle   = t.color;
    ctx.textAlign   = 'center';
    ctx.shadowColor = t.color;
    ctx.shadowBlur  = 10;
    ctx.fillText(t.text, t.x, t.y);
    ctx.shadowBlur  = 0;
  });
  ctx.globalAlpha = 1;
  ctx.textAlign   = 'left';

  // Game-over / win overlay
  if (gameOver || gameWon) {
    ctx.fillStyle = 'rgba(10,10,26,0.88)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(0, 0, W, H, 16);
    else               ctx.rect(0, 0, W, H);
    ctx.fill();

    ctx.textAlign = 'center';

    const titleSize = Math.max(22, Math.floor(W / 14));
    ctx.font      = `900 ${titleSize}px 'Orbitron', monospace`;
    ctx.fillStyle = gameWon ? '#ffd700' : '#ff4757';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur  = 30;
    ctx.fillText(gameWon ? '🎉 YOU WIN!' : '💥 GAME OVER', W / 2, H / 2 - titleSize * 1.8);
    ctx.shadowBlur = 0;

    ctx.font      = `400 11px 'Rajdhani', sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('FINAL SCORE', W / 2, H / 2 - titleSize * 0.5);

    const scoreSize = Math.max(32, Math.floor(W / 9));
    ctx.font        = `900 ${scoreSize}px 'Orbitron', monospace`;
    ctx.fillStyle   = '#ffffff';
    ctx.shadowColor = 'rgba(120,200,255,0.9)';
    ctx.shadowBlur  = 20;
    ctx.fillText(score, W / 2, H / 2 + scoreSize * 0.9);
    ctx.shadowBlur  = 0;

    ctx.font      = `600 12px 'Rajdhani', sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillText('Tap RESTART to play again', W / 2, H / 2 + scoreSize * 1.7);
    ctx.textAlign = 'left';
  }

  // Next bubble preview
  nextCtx.clearRect(0, 0, 36, 36);
  drawBubble(nextCtx, 18, 18, nextBubble.color, 14);
}

// ── Game loop ──────────────────────────────────────────────
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// ── Touch events (Android / iOS primary) ──────────────────
function getTouchPos(e) {
  const rect = canvas.getBoundingClientRect();
  const t    = e.changedTouches[0];
  return {
    x: t.clientX - rect.left,
    y: t.clientY - rect.top,
  };
}

canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  const pos = getTouchPos(e);
  aimX = pos.x;
  aimY = pos.y;
}, { passive: false });

canvas.addEventListener('touchmove', e => {
  e.preventDefault();
  const pos = getTouchPos(e);
  aimX = pos.x;
  aimY = pos.y;
}, { passive: false });

canvas.addEventListener('touchend', e => {
  e.preventDefault();
  if (gameOver || gameWon) return;
  const pos = getTouchPos(e);
  shoot(pos.x, pos.y);
  aimX = -1;
  aimY = -1;
}, { passive: false });

// ── Mouse events (Desktop fallback) ───────────────────────
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  aimX = e.clientX - rect.left;
  aimY = e.clientY - rect.top;
});

canvas.addEventListener('click', e => {
  if (gameOver || gameWon) return;
  const rect = canvas.getBoundingClientRect();
  shoot(e.clientX - rect.left, e.clientY - rect.top);
});

canvas.addEventListener('mouseleave', () => {
  aimX = -1;
  aimY = -1;
});

// ── Restart button ─────────────────────────────────────────
document.getElementById('restartBtn').addEventListener('click',    () => init());
document.getElementById('restartBtn').addEventListener('touchend', e  => { e.preventDefault(); init(); });

// ── Window resize ──────────────────────────────────────────
window.addEventListener('resize', () => {
  resize();
  init();
});

// ── Boot ───────────────────────────────────────────────────
resize();
init();
loop();

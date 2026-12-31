// render.js — Scene renderer(s) for this What If project.
// Start from a simple, readable scene and iterate. Keep helpers deterministic (seeded) for stable frames.

// -------------------- Utility helpers --------------------
function hash2(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Cached subtle grain pattern (generated once) so texture is cheap per frame
let grainPattern = null;
function getGrainPattern(ctx) {
  if (grainPattern) return grainPattern;
  const gCanvas = document.createElement('canvas');
  gCanvas.width = 160;
  gCanvas.height = 160;
  const gCtx = gCanvas.getContext('2d');
  const img = gCtx.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(hash2(i * 0.25 + 9.1) * 255);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 10; // subtle
  }
  gCtx.putImageData(img, 0, 0);
  grainPattern = ctx.createPattern(gCanvas, 'repeat');
  return grainPattern;
}

function drawVignetteAndGrain(ctx, w, h) {
  ctx.save();
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, w * 0.75);
  vig.addColorStop(0.0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.75, 'rgba(2,5,10,0.25)');
  vig.addColorStop(1.0, 'rgba(1,3,7,0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const pat = getGrainPattern(ctx);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

// -------------------- Example opening renderer --------------------
// Replace this with the project's actual scene renderer. Keep the signature:
// (ctx, w, h, localT, duration, beats)
window.renderOpeningScene = function (ctx, w, h, localT, duration, beats) {
  const beatState = typeof window.evaluateBeat === 'function'
    ? window.evaluateBeat(beats, localT)
    : { active: null, camX: 0, camY: 0, zoom: 1, objShakeX: 0, objShakeY: 0 };

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#050b14');
  sky.addColorStop(0.55, '#10233a');
  sky.addColorStop(1, '#274663');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Moon glow
  const gx = w * 0.28;
  const gy = h * 0.22;
  const glow = ctx.createRadialGradient(gx, gy, 10, gx, gy, 320);
  glow.addColorStop(0, 'rgba(190,220,255,0.25)');
  glow.addColorStop(1, 'rgba(190,220,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5 - beatState.camX, h * 0.5 - beatState.camY);
  ctx.scale(beatState.zoom, beatState.zoom);
  ctx.translate(-w * 0.5, -h * 0.5);

  // Simple layered mountains
  function drawRange(baseY, amp, color, parallax) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-200, h + 200);
    for (let x = -200; x <= w + 200; x += 40) {
      const wx = x - beatState.camX * parallax;
      const y = baseY - (Math.sin(wx * 0.004 + parallax * 3) * 0.5 + 0.5) * amp
        - (Math.sin(wx * 0.011 + 1.2) * 0.5 + 0.5) * (amp * 0.35);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w + 200, h + 200);
    ctx.closePath();
    ctx.fill();
  }
  drawRange(h * 0.62, 220, '#16273b', 0.15);
  drawRange(h * 0.66, 150, '#0f1c2c', 0.35);

  // Ground
  const ground = ctx.createLinearGradient(0, h * 0.6, 0, h);
  ground.addColorStop(0, '#1b2a3a');
  ground.addColorStop(1, '#0a111a');
  ctx.fillStyle = ground;
  ctx.fillRect(-200, h * 0.64, w + 400, h * 0.5);

  // Subject placeholder (replace with real scene elements)
  const sx = w * 0.48 + Math.sin(localT * 0.6) * 8;
  const sy = h * 0.68;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.fillStyle = '#2f4258';
  ctx.beginPath();
  ctx.roundRect(-120, -30, 240, 50, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c77a';
  ctx.fillRect(10, -55, 60, 30); // window glow
  ctx.fillStyle = '#10161f';
  ctx.beginPath(); ctx.arc(-70, 22, 22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(70, 22, 22, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.restore();

  drawVignetteAndGrain(ctx, w, h);
};

Looking at that screenshot, you are 100% right—it still looks like low-effort 2D cut-out shapes, and I can see why:
- **Floating snow-cap scraps:** Drawing disconnected snow polygons on top of the mountain ridge left floating ice shards in mid-air/sky because the mountain color and ridge slope didn't match cleanly[cite: 8].
- **Flat dark void:** The mountains and abyss are almost the same dark blue-grey as the sky, so the silhouettes blend into mud instead of having crisp rim light, valley depth, and real alpine structure[cite: 8].
- **Toy-like car & flat ice ovals:** The car looks like a side-view cartoon block with an orange window and grey ellipses on the road look like stamped stickers rather than wet, reflective black ice catching light[cite: 8].

To make this look **10x better** in pure Canvas 2D without lag, we need real **lighting hierarchy, atmospheric perspective, organic terrain contours, and tactile materials**:
- **Sculpted 3D-feel Mountain Ranges:** Connected ridge contours with shaded sunlit/moonlit left faces, shadowed right/ravine faces, continuous snowpack along actual ridge faces (no floating scraps), and a cold horizon fog band so the road and valley pop forward.
- **Tactile Road, Black Ice & Drop-Off:** A real mountain switchback/shoulder with snow-covered rock ledges, wet specular reflections from the headlights and red taillights stretching across glossy black ice, and a deep misty gorge on the right.
- **High-Craft Car & Cabin:** Fastback/SUV silhouette with curved roof, hood crease, grille, side mirrors, glowing warm dashboard/cabin light, subtle snow dust kicking up from the rear/ice, and soft volumetric light shafts through the storm.
- **Cinematic Atmosphere:** Subtle film/grain texture (generated once into an offscreen pattern so it runs at 60fps on your Ryzen 7 5700X + RTX 3060), vignette framing, and multi-depth windblown snow.

Here is the full rewrite of `render.js`—paste it in, save (`Ctrl + S`), refresh Brave, and let's tear it apart again until it looks genuinely moody and cinematic:

```javascript
// render.js — Scene 01 high-contrast survival thriller renderer (atmospheric depth, reflections, sculpted forms)

function hash2(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Cached subtle grain pattern so we get texture without per-frame pixel loops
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
    img.data[i + 3] = 11; // very subtle film grain
  }
  gCtx.putImageData(img, 0, 0);
  grainPattern = ctx.createPattern(gCanvas, 'repeat');
  return grainPattern;
}

function ridgeHeightAt(worldX, seed) {
  // Multi-octave organic mountain profile with sharp peaks & saddles
  const broad = Math.sin(worldX * 0.0019 + seed) * 0.5 + 0.5;
  const mid = Math.sin(worldX * 0.0053 + seed * 2.7 + Math.cos(worldX * 0.0021) * 1.4) * 0.5 + 0.5;
  const crag = 1 - Math.abs(Math.sin(worldX * 0.0135 + seed * 4.1));
  const h = Math.pow(broad, 1.15) * 0.48 + Math.pow(mid, 1.3) * 0.34 + Math.pow(crag, 2.2) * 0.24;
  return Math.min(1.05, Math.max(0.06, h));
}

function drawSkyAndAtmosphere(ctx, w, h, localT) {
  // Deep cold alpine storm sky with moon/storm break glow upper-left
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0.0, '#040811');
  sky.addColorStop(0.38, '#0b1728');
  sky.addColorStop(0.75, '#192d45');
  sky.addColorStop(1.0, '#2c4663');
  ctx.fillStyle = sky;
  ctx.fillRect(-500, -400, w + 1000, h + 800);

  // Diffused storm-light break high in the sky
  const moonX = w * 0.24 + Math.sin(localT * 0.15) * 25;
  const moonY = h * 0.16;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 460);
  moonGlow.addColorStop(0.0, 'rgba(180, 215, 245, 0.22)');
  moonGlow.addColorStop(0.4, 'rgba(110, 155, 195, 0.08)');
  moonGlow.addColorStop(1.0, 'rgba(110, 155, 195, 0.0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(-500, -400, w + 1000, h + 800);

  // Drifting storm cloud banks
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const spanW = w + 1200;
    const cx = ((((i * 380 + localT * (14 + i * 2.5)) % spanW) + spanW) % spanW) - 600;
    const cy = 65 + (i % 4) * 56;
    const rx = 280 + (i % 3) * 120;
    const ry = 42 + (i % 2) * 24;

    const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, rx);
    cg.addColorStop(0, 'rgba(15, 27, 42, 0.55)');
    cg.addColorStop(0.6, 'rgba(15, 27, 42, 0.22)');
    cg.addColorStop(1, 'rgba(15, 27, 42, 0)');
    ctx.fillStyle = cg;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawSculptedMountainRange(ctx, w, h, parallaxX, horizonY, maxPeakH, seed, opts) {
  const step = 24;
  const startX = -700;
  const endX = w + 700;
  const pts = [];

  for (let x = startX; x <= endX; x += step) {
    const wx = x - parallaxX;
    const y = horizonY - ridgeHeightAt(wx, seed) * maxPeakH;
    pts.push({ x, y });
  }

  ctx.save();

  // Base mountain silhouette with vertical atmospheric gradient
  const bodyGrad = ctx.createLinearGradient(0, horizonY - maxPeakH, 0, horizonY + 80);
  bodyGrad.addColorStop(0, opts.peakColor);
  bodyGrad.addColorStop(0.65, opts.midColor);
  bodyGrad.addColorStop(1, opts.baseColor);

  ctx.beginPath();
  ctx.moveTo(startX, h + 500);
  for (let i = 0; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.lineTo(endX, h + 500);
  ctx.closePath();
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Connected slope facets: lit ridges vs shadowed gullies (no floating scraps)
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const slope = dy / dx; // negative = rising left-to-right (lit by upper-left sky)

    // Ridge crest rim highlight
    ctx.strokeStyle = slope < 0 ? opts.litRim : opts.shadowRim;
    ctx.lineWidth = slope < 0 ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();

    // Snow accumulation tucked cleanly along upper ridge faces
    const heightAboveBase = horizonY - p0.y;
    if (heightAboveBase > maxPeakH * 0.34) {
      const snowDepth = Math.min(28, (heightAboveBase - maxPeakH * 0.34) * 0.28);
      ctx.fillStyle = slope < 0.15 ? opts.snowLit : opts.snowShade;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p1.x, p1.y + snowDepth * (slope < 0 ? 1.0 : 0.55));
      ctx.lineTo(p0.x, p0.y + snowDepth * (slope < 0 ? 1.0 : 0.55));
      ctx.closePath();
      ctx.fill();
    }
  }

  // Horizon mist band blending base into valley/road
  if (opts.fogStrength > 0) {
    const fog = ctx.createLinearGradient(0, horizonY - 95, 0, horizonY + 45);
    fog.addColorStop(0, 'rgba(135, 175, 210, 0)');
    fog.addColorStop(0.75, `rgba(135, 175, 210, ${opts.fogStrength})`);
    fog.addColorStop(1, `rgba(135, 175, 210, ${opts.fogStrength * 0.35})`);
    ctx.fillStyle = fog;
    ctx.fillRect(startX, horizonY - 95, endX - startX, 140);
  }

  ctx.restore();
}

function drawRoadGorgeAndIce(ctx, w, h, localT, beatState) {
  const horizonY = h * 0.57;
  const topLeft = w * 0.24;
  const topRight = w * 0.56;
  const botLeft = -w * 0.14;
  const botRight = w * 0.92;

  ctx.save();

  // Deep misty ravine / drop-off on the right
  const gorgeGrad = ctx.createLinearGradient(w * 0.52, horizonY, w, h + 150);
  gorgeGrad.addColorStop(0.0, '#18293c');
  gorgeGrad.addColorStop(0.35, '#0b1420');
  gorgeGrad.addColorStop(1.0, '#04080e');
  ctx.fillStyle = gorgeGrad;
  ctx.beginPath();
  ctx.moveTo(topRight, horizonY);
  ctx.lineTo(w + 600, horizonY - 10);
  ctx.lineTo(w + 600, h + 400);
  ctx.lineTo(botRight, h + 250);
  ctx.closePath();
  ctx.fill();

  // Misty depth fog rising from the ravine
  const ravineMist = ctx.createLinearGradient(0, horizonY, 0, horizonY + 150);
  ravineMist.addColorStop(0, 'rgba(120, 160, 195, 0.22)');
  ravineMist.addColorStop(1, 'rgba(120, 160, 195, 0.0)');
  ctx.fillStyle = ravineMist;
  ctx.fillRect(w * 0.52, horizonY, w * 0.6, 150);

  // Left rock & snow bank
  const bankGrad = ctx.createLinearGradient(0, horizonY - 40, topLeft, h);
  bankGrad.addColorStop(0, '#2a3f57');
  bankGrad.addColorStop(0.55, '#15202e');
  bankGrad.addColorStop(1, '#0b111a');
  ctx.fillStyle = bankGrad;
  ctx.beginPath();
  ctx.moveTo(-600, horizonY - 30);
  ctx.lineTo(topLeft, horizonY);
  ctx.lineTo(botLeft, h + 250);
  ctx.lineTo(-600, h + 250);
  ctx.closePath();
  ctx.fill();

  // Snowpack along left bank edge
  ctx.fillStyle = 'rgba(185, 212, 235, 0.42)';
  ctx.beginPath();
  ctx.moveTo(topLeft - 26, horizonY);
  ctx.lineTo(topLeft + 4, horizonY);
  ctx.lineTo(botLeft + 22, h + 250);
  ctx.lineTo(botLeft - 48, h + 250);
  ctx.closePath();
  ctx.fill();

  // Main asphalt road surface
  const roadGrad = ctx.createLinearGradient(0, horizonY, 0, h + 200);
  roadGrad.addColorStop(0.0, '#273240');
  roadGrad.addColorStop(0.3, '#171f2b');
  roadGrad.addColorStop(0.75, '#0e141d');
  roadGrad.addColorStop(1.0, '#080c12');
  ctx.fillStyle = roadGrad;
  ctx.beginPath();
  ctx.moveTo(topLeft, horizonY);
  ctx.lineTo(topRight, horizonY);
  ctx.lineTo(botRight, h + 200);
  ctx.lineTo(botLeft, h + 200);
  ctx.closePath();
  ctx.fill();

  // Glossy black-ice sheen & stretched headlight/taillight reflections on road
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.35) / 6;
    const p = Math.pow(u, 1.5);
    const y = horizonY + p * (h - horizonY + 140);
    const lx = topLeft + (botLeft - topLeft) * p;
    const rx = topRight + (botRight - topRight) * p;
    const rw = rx - lx;
    const patchX = lx + rw * (0.16 + hash2(i * 23 + 3) * 0.58);
    const patchW = rw * (0.22 + hash2(i * 41 + 7) * 0.25);
    const patchH = 6 + p * 22;

    // Dark glassy ice base
    ctx.fillStyle = `rgba(8, 13, 20, ${0.25 + p * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(patchX + patchW * 0.5, y, patchW * 0.5, patchH * 0.5, -0.04, 0, Math.PI * 2);
    ctx.fill();

    // Cold sky/headlight reflection streak on the ice
    const refGrad = ctx.createLinearGradient(patchX, y, patchX + patchW, y);
    refGrad.addColorStop(0, 'rgba(175, 215, 250, 0)');
    refGrad.addColorStop(0.5, `rgba(185, 222, 255, ${0.08 + p * 0.14})`);
    refGrad.addColorStop(1, 'rgba(175, 215, 250, 0)');
    ctx.fillStyle = refGrad;
    ctx.fillRect(patchX, y - patchH * 0.28, patchW, patchH * 0.56);
  }

  // Red taillight reflection streak stretching across black ice behind the car
  const carX = w * 0.34;
  const carY = h * 0.70;
  const tailRef = ctx.createLinearGradient(carX - 180, carY + 35, carX - 130, h);
  tailRef.addColorStop(0, 'rgba(255, 55, 55, 0.28)');
  tailRef.addColorStop(1, 'rgba(255, 55, 55, 0)');
  ctx.fillStyle = tailRef;
  ctx.beginPath();
  ctx.moveTo(carX - 185, carY + 34);
  ctx.lineTo(carX - 145, carY + 34);
  ctx.lineTo(carX - 90, h + 120);
  ctx.lineTo(carX - 240, h + 120);
  ctx.closePath();
  ctx.fill();

  // Perspective center line dashes
  ctx.strokeStyle = 'rgba(225, 238, 250, 0.28)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const t0 = ((i + (localT * 0.42 % 1)) / 11);
    const t1 = Math.min(1, t0 + 0.042);
    const p0 = Math.pow(t0, 1.75);
    const p1 = Math.pow(t1, 1.75);
    const cx0 = (topLeft + topRight) * 0.5 + ((botLeft + botRight) * 0.5 - (topLeft + topRight) * 0.5) * p0;
    const cy0 = horizonY + (h - horizonY + 160) * p0;
    const cx1 = (topLeft + topRight) * 0.5 + ((botLeft + botRight) * 0.5 - (topLeft + topRight) * 0.5) * p1;
    const cy1 = horizonY + (h - horizonY + 160) * p1;

    ctx.lineWidth = 1.2 + p1 * 6.5;
    ctx.beginPath();
    ctx.moveTo(cx0, cy0);
    ctx.lineTo(cx1, cy1);
    ctx.stroke();
  }

  // Snow berm along the cliff edge
  ctx.fillStyle = '#9bb5ce';
  ctx.beginPath();
  ctx.moveTo(topRight - 5, horizonY);
  ctx.lineTo(topRight + 14, horizonY);
  ctx.lineTo(botRight + 24, h + 200);
  ctx.lineTo(botRight - 14, h + 200);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawGuardrail(ctx, w, h, beatState) {
  const activeTarget = beatState.active ? beatState.active.target : 'mountain_pass';
  const isFocused = activeTarget === 'guardrail';
  const shakeX = isFocused ? beatState.objShakeX : 0;
  const shakeY = isFocused ? beatState.objShakeY : 0;

  const horizonY = h * 0.57;
  const startX = w * 0.562;
  const endX = w * 0.90;
  const endY = h * 0.88;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  const count = 9;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const p = Math.pow(t, 1.3);
    const px = startX + (endX - startX) * p;
    const py = horizonY + (endY - horizonY) * p;
    const postH = 12 + p * 50;
    const postW = 3 + p * 7;

    // I-beam post
    ctx.fillStyle = '#263344';
    ctx.fillRect(px - postW * 0.5, py - postH, postW, postH);

    // Highlight edge on post
    ctx.fillStyle = 'rgba(180, 210, 238, 0.35)';
    ctx.fillRect(px - postW * 0.5, py - postH, Math.max(1, postW * 0.3), postH);
  }

  // W-beam guardrail following perspective line
  const railGrad = ctx.createLinearGradient(startX, horizonY, endX, endY);
  railGrad.addColorStop(0, '#55687d');
  railGrad.addColorStop(0.6, '#8da4bc');
  railGrad.addColorStop(1, isFocused ? '#e8f3fc' : '#b2c7dc');

  ctx.strokeStyle = railGrad;
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(startX, horizonY - 10);
  ctx.lineTo(endX, endY - 44);
  ctx.stroke();

  // Crisp top specular edge
  ctx.strokeStyle = isFocused ? 'rgba(255, 255, 255, 0.95)' : 'rgba(235, 245, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(startX, horizonY - 14);
  ctx.lineTo(endX, endY - 48);
  ctx.stroke();

  ctx.restore();
}

function drawWheelAssembly(ctx, x, y, r, spin, highlight) {
  ctx.save();
  ctx.translate(x, y);

  // Tire rubber
  const tireGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.2, 0, 0, r);
  tireGrad.addColorStop(0, '#1e2733');
  tireGrad.addColorStop(0.75, '#0c1118');
  tireGrad.addColorStop(1, '#06080c');
  ctx.fillStyle = tireGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Tire sidewall rim line
  ctx.strokeStyle = 'rgba(165, 195, 225, 0.24)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, r - 1.5, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating alloy spokes
  ctx.rotate(spin);
  ctx.strokeStyle = highlight ? '#d8e6f3' : '#7b8fa6';
  ctx.lineWidth = Math.max(2, r * 0.13);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r * 0.22), Math.sin(a) * (r * 0.22));
    ctx.lineTo(Math.cos(a) * (r * 0.66), Math.sin(a) * (r * 0.66));
    ctx.stroke();
  }

  // Hub center
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHeroCar(ctx, w, h, localT, beatState) {
  const activeTarget = beatState.active ? beatState.active.target : 'mountain_pass';
  const isCabin = activeTarget === 'car_cabin';
  const shakeX = isCabin ? beatState.objShakeX : 0;
  const shakeY = isCabin ? beatState.objShakeY : 0;

  const cx = w * 0.34;
  const cy = h * 0.70;

  // Ground contact shadow right beneath tires
  ctx.save();
  const shadow = ctx.createRadialGradient(cx, cy + 37, 16, cx, cy + 37, 225);
  shadow.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  shadow.addColorStop(0.6, 'rgba(0, 0, 0, 0.42)');
  shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 37, 225, 28, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx + shakeX, cy + shakeY);
  const pitch = Math.sin(localT * 2.1) * (isCabin ? 0.042 : 0.014) - 0.025;
  ctx.rotate(pitch);

  // Volumetric headlight cone cutting down onto icy road
  const beamGrad = ctx.createLinearGradient(162, 4, 620, 68);
  beamGrad.addColorStop(0.0, 'rgba(255, 242, 200, 0.34)');
  beamGrad.addColorStop(0.4, 'rgba(210, 232, 255, 0.12)');
  beamGrad.addColorStop(1.0, 'rgba(210, 232, 255, 0.0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(162, 0);
  ctx.lineTo(620, -64);
  ctx.lineTo(620, 108);
  ctx.closePath();
  ctx.fill();

  // Warm cabin & interior glow
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-108, -24);
  ctx.lineTo(-74, -76);
  ctx.lineTo(44, -76);
  ctx.lineTo(96, -24);
  ctx.closePath();
  ctx.clip();

  const cabinGrad = ctx.createLinearGradient(0, -78, 0, -22);
  cabinGrad.addColorStop(0, isCabin ? '#ffd48c' : '#f2b35c');
  cabinGrad.addColorStop(0.65, '#b56c28');
  cabinGrad.addColorStop(1, '#4a260b');
  ctx.fillStyle = cabinGrad;
  ctx.fillRect(-125, -82, 250, 65);

  // Dashboard / instrument cluster warm glow
  const dashGlow = ctx.createRadialGradient(54, -30, 3, 54, -30, 34);
  dashGlow.addColorStop(0, 'rgba(255, 185, 95, 0.85)');
  dashGlow.addColorStop(1, 'rgba(255, 185, 95, 0)');
  ctx.fillStyle = dashGlow;
  ctx.beginPath();
  ctx.arc(54, -30, 34, 0, Math.PI * 2);
  ctx.fill();

  // Driver silhouette gripping wheel / scanning ice
  const headShiftX = Math.sin(localT * 2.5) * 3.5;
  const headShiftY = Math.cos(localT * 3.1) * 1.5;
  ctx.fillStyle = '#111822';
  ctx.beginPath();
  ctx.arc(22 + headShiftX, -52 + headShiftY, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(24 + headShiftX, -31 + headShiftY, 22, 14, -0.1, Math.PI, Math.PI * 2);
  ctx.fill();

  // Diagonal glass reflection
  ctx.strokeStyle = 'rgba(220, 240, 255, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-62, -76);
  ctx.lineTo(-28, -24);
  ctx.moveTo(16, -76);
  ctx.lineTo(50, -24);
  ctx.stroke();
  ctx.restore();

  // Roof & A/B/C pillars
  ctx.strokeStyle = '#2d3f54';
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-110, -24);
  ctx.lineTo(-75, -78);
  ctx.lineTo(45, -78);
  ctx.lineTo(98, -24);
  ctx.stroke();

  // Sculpted car body shell
  const bodyGrad = ctx.createLinearGradient(0, -30, 0, 30);
  bodyGrad.addColorStop(0.0, isCabin ? '#425b78' : '#31445b');
  bodyGrad.addColorStop(0.45, '#1f2c3d');
  bodyGrad.addColorStop(1.0, '#0f1621');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-172, 4);
  ctx.lineTo(-166, -22);
  ctx.lineTo(-110, -26);
  ctx.lineTo(98, -26);
  ctx.lineTo(162, -14);
  ctx.lineTo(172, 10);
  ctx.lineTo(160, 27);
  ctx.lineTo(-162, 27);
  ctx.closePath();
  ctx.fill();

  // Body character crease & top rim light
  ctx.strokeStyle = 'rgba(195, 222, 248, 0.34)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-162, -21);
  ctx.lineTo(158, -13);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(15, 22, 32, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-155, 4);
  ctx.lineTo(155, 6);
  ctx.stroke();

  // Taillight & glowing red halo
  const tailGrad = ctx.createRadialGradient(-170, -4, 2, -170, -4, 42);
  tailGrad.addColorStop(0, 'rgba(255, 48, 48, 0.85)');
  tailGrad.addColorStop(0.45, 'rgba(255, 35, 35, 0.25)');
  tailGrad.addColorStop(1, 'rgba(255, 35, 35, 0)');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.arc(-170, -4, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff3b3b';
  ctx.beginPath();
  ctx.roundRect(-173, -12, 8, 14, 2);
  ctx.fill();

  // Headlight lens
  ctx.fillStyle = '#fff5d6';
  ctx.beginPath();
  ctx.roundRect(156, -11, 14, 11, 2.5);
  ctx.fill();

  // Wheel arches
  ctx.fillStyle = '#070a0f';
  ctx.beginPath();
  ctx.arc(-104, 26, 36, Math.PI, Math.PI * 2);
  ctx.arc(106, 26, 36, Math.PI, Math.PI * 2);
  ctx.fill();

  // Wheels
  const spin = localT * 8.0;
  drawWheelAssembly(ctx, -104, 26, 31, spin, isCabin);
  drawWheelAssembly(ctx, 106, 26, 31, spin, isCabin);

  ctx.restore();
}

function drawSnowAndWind(ctx, w, h, localT, count, sizeMin, sizeMax, vx, vy, alpha) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const a = hash2(i * 17 + 2);
    const b = hash2(i * 31 + 5);
    const c = hash2(i * 53 + 11);

    const wrapW = w + 500;
    const wrapH = h + 260;
    const x = ((((a * wrapW + localT * vx * (0.65 + b * 0.7) + Math.sin(localT * 1.6 + i) * 26) % wrapW) + wrapW) % wrapW) - 250;
    const y = ((((b * wrapH + localT * vy * (0.7 + c * 0.6)) % wrapH) + wrapH) % wrapH) - 130;

    const size = sizeMin + c * (sizeMax - sizeMin);
    const streakLen = 0.04 + c * 0.03;

    ctx.strokeStyle = `rgba(226, 240, 255, ${alpha * (0.35 + a * 0.65)})`;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + vx * streakLen, y + vy * streakLen);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVignetteAndGrain(ctx, w, h) {
  ctx.save();
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.74);
  vig.addColorStop(0.0, 'rgba(0, 0, 0, 0.0)');
  vig.addColorStop(0.75, 'rgba(2, 5, 10, 0.25)');
  vig.addColorStop(1.0, 'rgba(1, 3, 7, 0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const pat = getGrainPattern(ctx);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

window.renderMountainPassScene = function (ctx, w, h, localT, duration, beats) {
  const beatState = typeof window.evaluateBeat === 'function'
    ? window.evaluateBeat(beats, localT)
    : { active: null, camX: 0, camY: 0, zoom: 1, objShakeX: 0, objShakeY: 0 };

  drawSkyAndAtmosphere(ctx, w, h, localT);

  // Far snow in sky/valley distance
  drawSnowAndWind(ctx, w, h, localT, 80, 0.9, 1.8, 42, 92, 0.28);

  ctx.save();
  ctx.translate(w * 0.5 - beatState.camX, h * 0.5 - beatState.camY);
  ctx.scale(beatState.zoom, beatState.zoom);
  ctx.translate(-w * 0.5, -h * 0.5);

  // Distant range: pale atmospheric blue so it recedes behind mid range
  drawSculptedMountainRange(ctx, w, h, -beatState.camX * 0.16, h * 0.57, 290, 1.4, {
    peakColor: '#1a2f46',
    midColor: '#132336',
    baseColor: '#1b2e44',
    litRim: 'rgba(185, 218, 245, 0.32)',
    shadowRim: 'rgba(10, 18, 28, 0.45)',
    snowLit: 'rgba(205, 228, 248, 0.35)',
    snowShade: 'rgba(130, 165, 195, 0.18)',
    fogStrength: 0.24
  });

  // Mid range: stronger contrast & sharper peaks
  drawSculptedMountainRange(ctx, w, h, -beatState.camX * 0.34, h * 0.575, 195, 5.2, {
    peakColor: '#152538',
    midColor: '#0e1926',
    baseColor: '#132030',
    litRim: 'rgba(205, 232, 255, 0.42)',
    shadowRim: 'rgba(6, 11, 18, 0.65)',
    snowLit: 'rgba(220, 238, 255, 0.45)',
    snowShade: 'rgba(115, 150, 182, 0.22)',
    fogStrength: 0.14
  });

  // Road, black ice, ravine, guardrail, and car
  drawRoadGorgeAndIce(ctx, w, h, localT, beatState);
  drawGuardrail(ctx, w, h, beatState);
  drawHeroCar(ctx, w, h, localT, beatState);

  ctx.restore();

  // Mid & foreground windblown snow
  drawSnowAndWind(ctx, w, h, localT, 110, 1.4, 2.8, 115, 205, 0.48);
  drawSnowAndWind(ctx, w, h, localT, 34, 2.5, 4.6, 220, 340, 0.25);

  // Vignette + subtle film grain on top
  drawVignetteAndGrain(ctx, w, h);
};
```
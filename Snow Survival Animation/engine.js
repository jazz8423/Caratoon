// engine.js — Core animation loop, HUD controls, and story-driven beat camera

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');

const btnPlay = document.getElementById('btn-play');
const scrubber = document.getElementById('scrubber');
const timeReadout = document.getElementById('time-readout');
const sceneReadout = document.getElementById('scene-readout');
const btnHud = document.getElementById('btn-hud');

let isPlaying = true;
let currentTime = 0;
let lastFrameTime = performance.now();

const TOTAL_DURATION = (window.SCENES || []).reduce((sum, s) => sum + s.duration, 0) || 60;
scrubber.max = TOTAL_DURATION.toFixed(2);

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
}

// Story-driven camera target + object shake + breathing room controller
window.evaluateBeat = function (beats, localT) {
  if (!beats || !beats.length) {
    return { active: null, beatAge: localT, camX: 0, camY: 0, zoom: 1, objShakeX: 0, objShakeY: 0 };
  }
  let active = beats[0];
  let prev = beats[0];
  for (let i = 0; i < beats.length; i++) {
    if (localT >= beats[i].t) {
      active = beats[i];
      prev = i > 0 ? beats[i - 1] : beats[0];
    }
  }
  const beatAge = Math.max(0, localT - active.t);
  const blend = 1 - Math.exp(-3.2 * beatAge);

  const camX = prev.camX + (active.camX - prev.camX) * blend;
  const camY = prev.camY + (active.camY - prev.camY) * blend;
  const zoom = prev.zoom + (active.zoom - prev.zoom) * blend;

  const breathX = Math.sin(localT * 0.85) * (active.breathAmp ?? 12);
  const breathY = Math.cos(localT * 0.65) * ((active.breathAmp ?? 12) * 0.65);

  const shakeDecay = active.sustainShake ? 1 : Math.exp(-4.5 * beatAge);
  const amp = (active.objectShake ?? 0) * shakeDecay;
  const objShakeX = Math.sin(localT * 58) * amp;
  const objShakeY = Math.cos(localT * 73) * amp * 0.8;

  return {
    active,
    beatAge,
    camX: camX + breathX,
    camY: camY + breathY,
    zoom,
    objShakeX,
    objShakeY
  };
};

function getSceneAtTime(t) {
  let elapsed = 0;
  for (const scene of window.SCENES || []) {
    if (t < elapsed + scene.duration) {
      return { scene, localT: t - elapsed };
    }
    elapsed += scene.duration;
  }
  const list = window.SCENES || [];
  if (list.length > 0) {
    const last = list[list.length - 1];
    return { scene: last, localT: last.duration };
  }
  return null;
}

function renderAt(t) {
  ctx.save();
  ctx.fillStyle = '#070a0e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const entry = getSceneAtTime(t);
  if (entry && typeof entry.scene.draw === 'function') {
    sceneReadout.textContent = entry.scene.id;
    entry.scene.draw(ctx, canvas.width, canvas.height, entry.localT, entry.scene.duration);
  }
  ctx.restore();

  timeReadout.textContent = `${formatTime(t)} / ${formatTime(TOTAL_DURATION)}`;
  scrubber.value = t.toFixed(2);
}

window.seekToTime = function (t) {
  currentTime = Math.max(0, Math.min(TOTAL_DURATION, t));
  renderAt(currentTime);
};

function loop(now) {
  const dt = (now - lastFrameTime) / 1000;
  lastFrameTime = now;

  if (isPlaying) {
    currentTime += dt;
    if (currentTime > TOTAL_DURATION) currentTime = 0;
    renderAt(currentTime);
  }
  requestAnimationFrame(loop);
}

btnPlay.addEventListener('click', () => {
  isPlaying = !isPlaying;
  btnPlay.textContent = isPlaying ? 'Pause' : 'Play';
});

scrubber.addEventListener('input', (e) => {
  isPlaying = false;
  btnPlay.textContent = 'Play';
  window.seekToTime(parseFloat(e.target.value));
});

btnHud.addEventListener('click', () => {
  document.body.classList.toggle('hide-hud');
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    btnPlay.click();
  } else if (e.key.toLowerCase() === 'h') {
    btnHud.click();
  }
});

renderAt(0);
requestAnimationFrame(loop);

// scenes.js — Scene definitions, story beats, and durations
// Add/replace scenes per project. Keep ids stable for render routing.

window.SCENES = [
  {
    id: 's01_opening',
    title: 'Opening Scene',
    duration: 20,
    beats: [
      // Wide establishing shot with breathing room
      { t: 0.0, target: 'wide', camX: 0, camY: 0, zoom: 1.0, breathAmp: 16, objectShake: 0, sustainShake: false },
      // Mid-focus story beat
      { t: 6.5, target: 'subject', camX: -120, camY: 45, zoom: 1.14, breathAmp: 11, objectShake: 4, sustainShake: true },
      // Tension / detail beat
      { t: 13.5, target: 'detail', camX: 135, camY: 60, zoom: 1.22, breathAmp: 7, objectShake: 10, sustainShake: false }
    ],
    draw(ctx, w, h, localT, duration) {
      // Route to a renderer function defined in render.js
      if (typeof window.renderOpeningScene === 'function') {
        window.renderOpeningScene(ctx, w, h, localT, duration, this.beats);
      } else {
        // Minimal fallback so the engine runs even before a custom renderer exists
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#0a1524');
        g.addColorStop(1, '#1a2a3a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#d8e6f3';
        ctx.font = '48px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('What If — Opening Scene (add render.js renderer)', w / 2, h / 2);
      }
    }
  }
];

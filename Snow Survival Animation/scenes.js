// scenes.js — Scene definitions, story beats, and durations for the survival thriller

window.SCENES = [
  {
    id: 's01_mountain_pass',
    title: 'The Mountain Pass & Black Ice',
    duration: 20, // Adjust to match your exact voiceover timing for Scene 01
    beats: [
      // Wide establishing pass with generous breathing room
      { t: 0.0, target: 'mountain_pass', camX: 0, camY: 0, zoom: 1.0, breathAmp: 16, objectShake: 0, sustainShake: false },
      // Story highlights the car & cabin warmth shifting toward slick ice
      { t: 6.5, target: 'car_cabin', camX: -120, camY: 45, zoom: 1.14, breathAmp: 11, objectShake: 5, sustainShake: true },
      // Story locks onto steering wheel / ice slip & guardrail tension
      { t: 13.5, target: 'guardrail', camX: 135, camY: 60, zoom: 1.22, breathAmp: 7, objectShake: 16, sustainShake: false }
    ],
    draw(ctx, w, h, localT, duration) {
      if (typeof window.renderMountainPassScene === 'function') {
        window.renderMountainPassScene(ctx, w, h, localT, duration, this.beats);
      }
    }
  }
];

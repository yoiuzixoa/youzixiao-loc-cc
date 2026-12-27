(() => {
  "use strict";

  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const W = canvas.width, H = canvas.height, groundY = 575, TAU = Math.PI * 2;
  const FEVER_COINS_REQUIRED = 250;
  const ENERGY_PER_COIN = 100 / FEVER_COINS_REQUIRED;
  const ui = Object.fromEntries(["start-panel", "pause-panel", "gameover-panel", "start-btn", "resume-btn", "restart-btn", "pause-btn", "final-score", "gameover-copy", "loading", "touch-jump", "touch-slide"].map((id) => [id, document.getElementById(id)]));
  const shakeRange = document.getElementById("shake-range");
  const reduceFlash = document.getElementById("reduce-flash");
  const spriteImage = new Image();
  spriteImage.src = "player_sprite.png";
  const sprite = { loaded: false, frames: { run: [], jump: [], slide: [], hurt: [] } };

  // The supplied 1536×2708 sheet has five rows with different vertical spacing.
  const sourceRows = [
    { y: 0, h: 495, count: 4 }, { y: 465, h: 418, count: 4 },
    { y: 883, h: 570, count: 4 }, { y: 1452, h: 500, count: 4 },
    { y: 1960, h: 748, count: 3 },
  ];

  const staticBounds = [
    [46, 90, 287, 375], [410, 90, 287, 375], [772, 90, 379, 376], [1152, 90, 275, 377],
    [54, 505, 287, 377], [408, 505, 289, 376], [770, 505, 381, 378], [1152, 505, 273, 377],
    [88, 1021, 273, 416], [436, 944, 281, 430], [812, 966, 299, 393], [1182, 933, 251, 471],
    [50, 1581, 333, 298], [384, 1584, 383, 294], [768, 1560, 383, 327], [1152, 1559, 305, 320],
    [132, 2135, 339, 460], [590, 2135, 347, 465], [1032, 2236, 379, 416],
  ];
  function buildStaticFrames() {
    const frames = staticBounds.map(([sx, sy, sw, sh]) => {
      const frame = document.createElement("canvas"); frame.width = sw; frame.height = sh;
      frame.getContext("2d").drawImage(spriteImage, sx, sy, sw, sh, 0, 0, sw, sh);
      return { canvas: frame, w: sw, h: sh };
    });
    sprite.frames.run = frames.slice(0, 8); sprite.frames.jump = frames.slice(8, 12);
    sprite.frames.slide = frames.slice(12, 16); sprite.frames.hurt = frames.slice(16, 19);
    sprite.loaded = true; ui.loading.classList.add("hidden");
  }
  function buildSpriteFrames() {
    if (!spriteImage.naturalWidth) return;
    try {
    const clean = document.createElement("canvas");
    clean.width = spriteImage.naturalWidth; clean.height = spriteImage.naturalHeight;
    const cleanCtx = clean.getContext("2d", { willReadFrequently: true });
    cleanCtx.drawImage(spriteImage, 0, 0);
    const data = cleanCtx.getImageData(0, 0, clean.width, clean.height);
    for (let i = 0; i < data.data.length; i += 4) {
      const p = data.data;
      if (p[i] > 240 && p[i + 1] > 240 && p[i + 2] > 240) p[i + 3] = 0;
    }
    cleanCtx.putImageData(data, 0, 0);
    const frames = [];
    for (const row of sourceRows) {
      const y = Math.round(row.y * clean.height / 2708), h = Math.round(row.h * clean.height / 2708);
      const cellW = clean.width / row.count;
      for (let col = 0; col < row.count; col++) {
        const sx = Math.round(col * cellW), sw = Math.round((col + 1) * cellW) - Math.round(col * cellW);
        const pixels = cleanCtx.getImageData(sx, y, sw, h).data;
        let minX = sw, minY = h, maxX = -1, maxY = -1;
        for (let py = 0; py < h; py++) for (let px = 0; px < sw; px++) {
          if (pixels[(py * sw + px) * 4 + 3] > 18) {
            minX = Math.min(minX, px); minY = Math.min(minY, py);
            maxX = Math.max(maxX, px); maxY = Math.max(maxY, py);
          }
        }
        if (maxX < 0) continue;
        const pad = 8; minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
        maxX = Math.min(sw - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
        const frame = document.createElement("canvas");
        frame.width = maxX - minX + 1; frame.height = maxY - minY + 1;
        frame.getContext("2d").drawImage(clean, sx + minX, y + minY, frame.width, frame.height, 0, 0, frame.width, frame.height);
        frames.push({ canvas: frame, w: frame.width, h: frame.height });
      }
    }
    sprite.frames.run = frames.slice(0, 8);
    sprite.frames.jump = frames.slice(8, 12);
    sprite.frames.slide = frames.slice(12, 16);
    sprite.frames.hurt = frames.slice(16, 19);
    sprite.loaded = sprite.frames.run.length === 8 && sprite.frames.hurt.length === 3;
      ui.loading.classList.add("hidden");
    } catch (error) {
      // Chromium blocks getImageData for file:// images. The shipped PNG is already cleaned,
      // so use the measured fallback bounds and keep direct drawImage rendering available.
      buildStaticFrames();
    }
  }
  spriteImage.addEventListener("load", buildSpriteFrames);
  spriteImage.addEventListener("error", () => {
    ui.loading.textContent = "未找到 player_sprite.png · 已启用训练模式";
    ui.loading.style.color = "#ffd7a1";
  });

  const state = {
    mode: "menu", time: 0, distance: 0, coins: 0, coinsSinceFever: 0, score: 0, energy: 0,
    speed: 340, fever: 0, feverBlend: 0, spawnTimer: .8, coinTimer: .1, itemTimer: 5,
    magnet: 0, dash: 0, obstacles: [], coinsOnTrack: [], items: [], particles: [], stars: [], shake: 0, shakeStrength: .58, reduceFlash: false, hitStop: 0, flash: 0,
    player: { x: 236, y: groundY - 122, vy: 0, jumpCount: 0, sliding: false, gliding: false, recover: 0, hurt: 0, anim: 0 },
  };
  const keys = new Set();
  const input = { jumpQueued: false, touchJump: false, touchSlide: false };

  function seedStars() {
    state.stars = Array.from({ length: 100 }, () => ({ x: Math.random() * W, y: Math.random() * 390, r: .7 + Math.random() * 2, a: .2 + Math.random() * .7, tw: Math.random() * TAU }));
  }
  seedStars();
  function hidePanels() { ui["start-panel"].classList.add("hidden"); ui["pause-panel"].classList.add("hidden"); ui["gameover-panel"].classList.add("hidden"); ui["pause-btn"].classList.remove("hidden"); }
  function resetState() {
    state.mode = "play"; state.time = 0; state.distance = 0; state.coins = 0; state.coinsSinceFever = 0; state.score = 0; state.energy = 0;
    state.speed = 340; state.fever = 0; state.feverBlend = 0; state.spawnTimer = .75; state.coinTimer = .1; state.itemTimer = 5;
    state.magnet = 0; state.dash = 0; state.obstacles = []; state.coinsOnTrack = []; state.items = []; state.particles = []; state.shake = 0; state.hitStop = 0; state.flash = 0;
    Object.assign(state.player, { y: groundY - 122, vy: 0, jumpCount: 0, sliding: false, gliding: false, recover: 0, hurt: 0, anim: 0 });
    input.jumpQueued = false; input.touchJump = false; input.touchSlide = false; keys.clear(); seedStars(); hidePanels(); ensureAudio();
  }
  function showPause() { ui["pause-panel"].classList.remove("hidden"); ui["pause-btn"].classList.add("hidden"); }
  function showGameOver() {
    ui["gameover-panel"].classList.remove("hidden"); ui["pause-btn"].classList.add("hidden");
    ui["final-score"].textContent = state.score.toLocaleString("zh-CN");
    ui["gameover-copy"].textContent = `跑过 ${Math.floor(state.distance)} 米 · 收集 ${state.coins} 枚金币`;
  }

  let audio = null;
  function ensureAudio() { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume(); }
  function tone(freq, duration, type = "sine", volume = .045, slide = 0) {
    if (!audio) return;
    const now = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.linearRampToValueAtTime(freq + slide, now + duration);
    gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(volume, now + .012); gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(gain).connect(audio.destination); osc.start(now); osc.stop(now + duration + .02);
  }
  function sfx(name) {
    ensureAudio();
    if (name === "jump") { tone(440, .13, "triangle", .055, 170); tone(660, .1, "sine", .025, 100); }
    if (name === "double") { tone(580, .12, "triangle", .06, 260); tone(880, .15, "sine", .03, -100); }
    if (name === "coin") { tone(740, .07, "square", .035, 80); setTimeout(() => tone(1100, .09, "sine", .03, 30), 45); }
    if (name === "fever") { tone(392, .18, "sine", .05, 100); setTimeout(() => tone(587, .18, "sine", .05, 130), 90); setTimeout(() => tone(784, .3, "triangle", .04, 160), 180); }
    if (name === "magnet") { tone(480, .12, "sine", .045, 240); tone(720, .18, "triangle", .025, 160); }
    if (name === "dash") { tone(220, .15, "sawtooth", .04, 520); tone(880, .12, "triangle", .03, -260); }
    if (name === "hit") { tone(155, .26, "sawtooth", .075, -70); tone(72, .3, "square", .04, -20); }
  }

  function queueJump() { if (state.mode === "play") input.jumpQueued = true; }
  function togglePause() {
    if (state.mode === "play") { state.mode = "paused"; showPause(); }
    else if (state.mode === "paused") { state.mode = "play"; ui["pause-panel"].classList.add("hidden"); ui["pause-btn"].classList.remove("hidden"); ensureAudio(); }
  }
  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "Space", "KeyW", "KeyS", "KeyP", "KeyF"].includes(event.code)) event.preventDefault();
    if (!event.repeat && ["ArrowUp", "Space", "KeyW"].includes(event.code)) queueJump();
    if (event.code === "KeyP") togglePause();
    if (event.code === "KeyF") {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.querySelector(".game-shell").requestFullscreen?.();
    }
    if (event.code === "Escape" && !document.fullscreenElement) togglePause();
    keys.add(event.code);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.code));
  canvas.addEventListener("pointerdown", (event) => { if (event.pointerType === "mouse") queueJump(); });
  ui["touch-jump"].addEventListener("pointerdown", (event) => { event.preventDefault(); input.touchJump = true; queueJump(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach((type) => ui["touch-jump"].addEventListener(type, () => { input.touchJump = false; }));
  ui["touch-slide"].addEventListener("pointerdown", (event) => { event.preventDefault(); input.touchSlide = true; });
  ["pointerup", "pointercancel", "pointerleave"].forEach((type) => ui["touch-slide"].addEventListener(type, () => { input.touchSlide = false; }));
  shakeRange.addEventListener("input", () => { state.shakeStrength = Number(shakeRange.value) / 100; });
  reduceFlash.addEventListener("change", () => { state.reduceFlash = reduceFlash.checked; });
  ui["start-btn"].addEventListener("click", resetState);
  ui["resume-btn"].addEventListener("click", togglePause);
  ui["pause-btn"].addEventListener("click", togglePause);
  ui["restart-btn"].addEventListener("click", resetState);

  function addParticle(x, y, color, count = 5, spread = 1) {
    for (let i = 0; i < count; i++) state.particles.push({ x, y, vx: (Math.random() - .5) * 70 * spread, vy: (Math.random() - .5) * 70 * spread - 15, life: .3 + Math.random() * .35, size: 2 + Math.random() * 4, color });
  }
  function feedback(kind, x, y) {
    if (kind === "coin") { addParticle(x, y, "#9ef7ff", 6, .6); state.shake = Math.min(1, state.shake + .04 * state.shakeStrength); }
    if (kind === "jump") addParticle(x, y, "#b7efff", 8, .7);
    if (kind === "slide") addParticle(x, y, "#8de8ff", 2, .3);
    if (kind === "hit") { addParticle(x, y, "#ff9cbd", 28, 2); state.shake = state.shakeStrength; state.flash = state.reduceFlash ? 0 : .28; state.hitStop = .12; }
    if (kind === "fever") { for (let i = 0; i < 42; i++) addParticle(x + (Math.random() - .5) * 320, y + (Math.random() - .5) * 120, "#fff09a", 1, 1); state.shake = .35 * state.shakeStrength; }
    if (kind === "powerup") { addParticle(x, y, "#a9f7ff", 18, 1.5); state.shake = Math.max(state.shake, .22 * state.shakeStrength); }
    if (kind === "dash") { addParticle(x, y, "#fff0a8", 12, 1.3); state.shake = Math.max(state.shake, .18 * state.shakeStrength); }
  }
  function startJump() {
    const p = state.player;
    if (p.jumpCount >= 2) return;
    p.vy = p.jumpCount === 0 ? -820 : -720; p.jumpCount++;
    p.sliding = false; p.recover = 0; sfx(p.jumpCount === 2 ? "double" : "jump"); feedback("jump", p.x + 32, p.y + 110);
  }

  function spawnObstacle() {
    const roll = Math.random(), x = W + 90;
    if (roll < .42) {
      state.obstacles.push({ type: "spike", x, y: groundY - 44, w: 54, h: 44 });
      for (let i = -2; i <= 2; i++) state.coinsOnTrack.push({ x: x + 27 + i * 32, y: groundY - 116 - (2 - Math.abs(i)) * 23, r: 11, bob: Math.random() * TAU });
    } else if (roll < .7) {
      // The 205 px wall sits above a single-jump apex; the second jump clears it.
      state.obstacles.push({ type: "wall", x, y: groundY - 205, w: 58, h: 205 });
      for (let i = -2; i <= 2; i++) state.coinsOnTrack.push({ x: x + 29 + i * 30, y: groundY - 245 - (2 - Math.abs(i)) * 18, r: 11, bob: Math.random() * TAU });
    } else {
      state.obstacles.push({ type: "bar", x, y: groundY - 132, w: 118, h: 42 });
      for (let i = -2; i <= 2; i++) state.coinsOnTrack.push({ x: x + 59 + i * 26, y: groundY - 28, r: 11, bob: Math.random() * TAU });
    }
  }
  function spawnCoinLine() { for (let i = 0; i < 4; i++) state.coinsOnTrack.push({ x: W + 100 + i * 31, y: groundY - 116 - (i % 2) * 18 - state.feverBlend * 205, r: 11, bob: Math.random() * TAU }); }
  function spawnItem() {
    const type = Math.random() < .58 ? "magnet" : "dash";
    state.items.push({ type, x: W + 100, y: groundY - 112, bob: Math.random() * TAU });
  }
  function collectItem(item) {
    if (item.type === "magnet") {
      state.magnet = 8;
      sfx("magnet");
      feedback("powerup", item.x, item.y);
    } else {
      state.dash = 3.5;
      sfx("dash");
      feedback("dash", item.x, item.y);
    }
  }
  function enterFever() {
    state.energy = 0; state.coinsSinceFever = 0; state.fever = 8; state.obstacles.length = 0; state.coinsOnTrack.length = 0; sfx("fever"); feedback("fever", W / 2, 195);
    for (let i = 0; i < 60; i++) state.coinsOnTrack.push({ x: W + Math.random() * W * 1.5, y: 155 + Math.random() * 200, r: 10, bob: Math.random() * TAU, star: true });
  }

  function intersects(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function playerBox() {
    const p = state.player, h = p.sliding ? 58 : 108;
    return { x: p.x + 25, y: p.y + (p.sliding ? 57 : 15) - state.feverBlend * 205, w: 62, h };
  }
  function hurt() {
    if (state.fever > 0 || state.dash > 0 || state.player.hurt > 0) return;
    state.player.hurt = 1.05; state.player.anim = 0; state.mode = "hurt"; state.player.vy = -250;
    sfx("hit"); feedback("hit", state.player.x + 50, state.player.y + 65);
  }

  function update(dt) {
    state.time += dt;
    state.flash = Math.max(0, state.flash - dt);
    state.shake = Math.max(0, state.shake - dt * 1.7);
    for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt; }
    state.particles = state.particles.filter((p) => p.life > 0);
    if (["paused", "menu", "gameover"].includes(state.mode)) return;
    if (state.hitStop > 0) { state.hitStop -= dt; dt *= .08; }
    const p = state.player;
    if (state.mode === "hurt") {
      p.hurt -= dt;
      if (p.hurt <= 0) { p.y = groundY - 122; p.vy = 0; state.mode = "gameover"; showGameOver(); }
      return;
    }

    const wantsSlide = keys.has("ArrowDown") || keys.has("KeyS") || input.touchSlide;
    const wantsGlide = (keys.has("ArrowUp") || keys.has("Space") || keys.has("KeyW") || input.touchJump) && p.jumpCount >= 2 && p.vy > 40;
    const wasSliding = p.sliding;
    p.gliding = wantsGlide && p.y < groundY - 130;
    p.sliding = wantsSlide && p.jumpCount === 0 && p.y >= groundY - 130;
    if (wasSliding && !p.sliding) p.recover = .32;
    p.recover = Math.max(0, p.recover - dt);
    if (input.jumpQueued) { startJump(); input.jumpQueued = false; }
    if (p.gliding) p.vy = Math.min(p.vy + 380 * dt, 95);
    else p.vy += 1900 * dt;
    p.y += p.vy * dt;
    const floor = groundY - (p.sliding ? 116 : 122);
    if (p.y >= floor) {
      p.y = floor; p.vy = 0; p.jumpCount = 0;
      if (p.sliding && !wasSliding) addParticle(p.x + 28, groundY - 3, "#8beaff", 7, .7);
    }
    p.anim += dt * (p.sliding ? 9 : 10);

    state.speed = 340 + Math.min(300, state.distance * .035) + (state.dash > 0 ? 190 : 0);
    state.distance += state.speed * dt / 10;
    state.spawnTimer -= dt; state.coinTimer -= dt; state.itemTimer -= dt;
    if (state.fever <= 0 && state.spawnTimer <= 0) { spawnObstacle(); state.spawnTimer = Math.max(.78, 1.4 - state.distance * .0008) + Math.random() * .3; }
    if (state.coinTimer <= 0) { spawnCoinLine(); state.coinTimer = 2.1 + Math.random() * 1.2; }
    if (state.fever <= 0 && state.itemTimer <= 0) { spawnItem(); state.itemTimer = 9 + Math.random() * 7; }
    const dx = state.speed * dt;
    for (const o of state.obstacles) o.x -= dx;
    for (const c of state.coinsOnTrack) { c.x -= dx; c.bob += dt * 4; }
    for (const item of state.items) { item.x -= dx; item.bob += dt * 3.5; }
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -60);
    state.items = state.items.filter((item) => item.x > -80);
    const box = playerBox();
    if (state.fever <= 0 && state.dash <= 0) for (const o of state.obstacles) if (intersects(box, o)) { hurt(); break; }
    for (const c of state.coinsOnTrack) {
      if (!c.got && state.magnet > 0 && Math.abs(c.x - (box.x + box.w / 2)) < 290 && Math.abs(c.y - (box.y + box.h / 2)) < 230) {
        c.x += ((box.x + box.w / 2) - c.x) * Math.min(1, dt * 8);
        c.y += ((box.y + box.h / 2) - c.y) * Math.min(1, dt * 8);
      }
      const coinBox = { x: c.x - c.r, y: c.y - c.r + Math.sin(c.bob) * 4, w: c.r * 2, h: c.r * 2 };
      if (state.mode === "play" && !c.got && intersects(box, coinBox)) {
        c.got = true; state.coins++; if (!c.star) { state.coinsSinceFever++; state.energy = Math.min(100, state.energy + ENERGY_PER_COIN); }
        sfx("coin"); feedback("coin", c.x, c.y);
        if (state.energy >= 100 && state.fever <= 0) enterFever();
      }
    }
    state.coinsOnTrack = state.coinsOnTrack.filter((c) => !c.got && c.x > -40);
    for (const item of state.items) {
      const itemBox = { x: item.x - 18, y: item.y - 18 + Math.sin(item.bob) * 5, w: 36, h: 36 };
      if (state.mode === "play" && !item.got && intersects(box, itemBox)) { item.got = true; collectItem(item); }
    }
    state.items = state.items.filter((item) => !item.got && item.x > -80);
    if (state.fever > 0) state.fever = Math.max(0, state.fever - dt);
    state.magnet = Math.max(0, state.magnet - dt);
    state.dash = Math.max(0, state.dash - dt);
    const targetBlend = state.fever > 0 ? 1 : 0;
    state.feverBlend += Math.sign(targetBlend - state.feverBlend) * Math.min(Math.abs(targetBlend - state.feverBlend), dt * 1.7);
    state.score = Math.floor(state.distance * 3 + state.coins * 50 + (state.fever > 0 ? (8 - state.fever) * 5 : 0) + (state.dash > 0 ? 120 : 0));
  }

  function roundedRect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
  function drawBackground() {
    const f = state.feverBlend, grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, f ? "#18205f" : "#102d72"); grad.addColorStop(.55, f ? "#7658ae" : "#16769a"); grad.addColorStop(1, f ? "#e99fc0" : "#36c3c0");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .32 + f * .4;
    for (const s of state.stars) { const tw = .55 + Math.sin(state.time * 2 + s.tw) * .35; ctx.fillStyle = `rgba(238,250,255,${s.a * tw})`; ctx.beginPath(); ctx.arc((s.x - state.distance * (f ? .018 : .004) + W * 4) % W, s.y, s.r, 0, TAU); ctx.fill(); }
    ctx.restore();
    if (f > 0) { ctx.save(); ctx.globalAlpha = .22 + f * .3; ctx.fillStyle = "#fff0ae"; ctx.beginPath(); ctx.arc(1010, 128, 82 + f * 18, 0, TAU); ctx.fill(); ctx.restore(); }
    drawDistantBuildings(); drawClouds(); drawWaves();
  }
  function drawDistantBuildings() {
    ctx.save(); const off = (state.distance * .38) % 180; ctx.globalAlpha = .2 + state.feverBlend * .1; ctx.fillStyle = "#d0e8ff";
    for (let x = -off - 180; x < W + 180; x += 180) { const h = 60 + (Math.abs(Math.floor(x * 17)) % 100); ctx.fillRect(x, groundY - 95 - h, 90, h); ctx.fillRect(x + 25, groundY - 123 - h, 40, 28); }
    ctx.restore();
  }
  function drawClouds() {
    ctx.save(); const off = (state.distance * .56) % 320; ctx.globalAlpha = .17 + state.feverBlend * .18; ctx.fillStyle = "#e5fbff";
    for (let x = -off - 320; x < W + 320; x += 320) { const y = 154 + Math.sin(x) * 24; ctx.beginPath(); ctx.arc(x + 70, y, 32, 0, TAU); ctx.arc(x + 112, y - 17, 46, 0, TAU); ctx.arc(x + 164, y + 2, 31, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function drawWaves() {
    ctx.save(); ctx.globalAlpha = .16; ctx.strokeStyle = "#b9f5ff"; ctx.lineWidth = 3;
    for (let j = 0; j < 3; j++) { ctx.beginPath(); for (let x = -20; x < W + 20; x += 12) { const y = groundY - 170 + j * 34 + Math.sin(x * .014 + state.time * (1.3 + j * .3) - state.distance * .002) * 12; if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.restore();
  }
  function drawTrack() {
    const laneY = groundY - state.feverBlend * 205;
    ctx.fillStyle = "rgba(199,246,255,.18)"; ctx.fillRect(0, laneY - 10, W, 10);
    const g = ctx.createLinearGradient(0, laneY, 0, H); g.addColorStop(0, state.feverBlend ? "#c7a5e4" : "#153e86"); g.addColorStop(1, state.feverBlend ? "#573d88" : "#07143c");
    ctx.fillStyle = g; ctx.fillRect(0, laneY, W, H - laneY);
    ctx.fillStyle = state.feverBlend ? "#fff0bc" : "#5fe4ed"; ctx.fillRect(0, laneY, W, 4);
    const dash = (state.distance * 5) % 150; ctx.fillStyle = "rgba(185,245,255,.25)";
    for (let x = -dash; x < W; x += 150) { roundedRect(ctx, x, laneY + 38, 72, 5, 3); ctx.fill(); }
    ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = state.feverBlend ? "#ffe6a9" : "#8ef4ff";
    for (let x = 24; x < W; x += 86) { ctx.beginPath(); ctx.ellipse(x, laneY + 70 + Math.sin(state.time * 2 + x) * 3, 22, 3, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  function drawCoins() {
    for (const c of state.coinsOnTrack) {
      const y = c.y + Math.sin(c.bob) * 4;
      ctx.save(); ctx.translate(c.x, y); ctx.rotate(Math.sin(c.bob * .55) * .1);
      ctx.shadowColor = c.star ? "#fff1a2" : "#a1faff"; ctx.shadowBlur = 17;
      if (c.star) {
        ctx.fillStyle = "#fff2a7"; ctx.beginPath();
        for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 11, a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = "#ffe58b"; ctx.beginPath(); ctx.ellipse(0, 0, 9, 12, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = "#fff7cb"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 4, 8, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawItems() {
    for (const item of state.items) {
      const y = item.y + Math.sin(item.bob) * 5;
      ctx.save(); ctx.translate(item.x, y); ctx.rotate(Math.sin(item.bob) * .08);
      ctx.shadowBlur = 18;
      if (item.type === "magnet") {
        ctx.shadowColor = "#ff77c8"; ctx.fillStyle = "#ff6ab7"; ctx.lineWidth = 7; ctx.strokeStyle = "#ffd1ef";
        ctx.beginPath(); ctx.arc(0, 0, 15, Math.PI * .18, Math.PI * .82); ctx.stroke();
        ctx.fillStyle = "#fff4fb"; ctx.fillRect(-15, -2, 7, 12); ctx.fillRect(8, -2, 7, 12);
        ctx.fillStyle = "#792e87"; ctx.font = "800 10px system-ui"; ctx.textAlign = "center"; ctx.fillText("M", 0, 4);
      } else {
        ctx.shadowColor = "#ffdc7a"; ctx.fillStyle = "#ffd76f"; ctx.beginPath(); ctx.moveTo(-4, -19); ctx.lineTo(8, -4); ctx.lineTo(3, -4); ctx.lineTo(13, 19); ctx.lineTo(-7, 2); ctx.lineTo(-1, 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff9cb"; ctx.font = "800 9px system-ui"; ctx.textAlign = "center"; ctx.fillText("D", 0, 4);
      }
      ctx.restore();
    }
  }
  function drawObstacles() {
    if (state.feverBlend > .1) return;
    for (const o of state.obstacles) {
      ctx.save();
      if (o.type === "spike") {
        ctx.shadowColor = "#ff879f"; ctx.shadowBlur = 12; ctx.fillStyle = "#ff8fa8"; ctx.beginPath(); ctx.moveTo(o.x, groundY); ctx.lineTo(o.x + o.w / 2, o.y); ctx.lineTo(o.x + o.w, groundY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff0cd"; ctx.beginPath(); ctx.moveTo(o.x + 22, groundY - 14); ctx.lineTo(o.x + 27, o.y + 16); ctx.lineTo(o.x + 33, groundY - 14); ctx.fill();
      } else if (o.type === "wall") {
        const g = ctx.createLinearGradient(o.x, o.y, o.x + o.w, groundY); g.addColorStop(0, "#d278a4"); g.addColorStop(.5, "#9562ba"); g.addColorStop(1, "#5747a0");
        roundedRect(ctx, o.x, o.y, o.w, o.h, 12); ctx.fillStyle = g; ctx.shadowColor = "#e2a4ff"; ctx.shadowBlur = 14; ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.28)"; roundedRect(ctx, o.x + 10, o.y + 12, 7, o.h - 24, 4); ctx.fill();
      } else {
        ctx.fillStyle = "#ffbd7a"; ctx.shadowColor = "#ffd07d"; ctx.shadowBlur = 12; roundedRect(ctx, o.x, o.y, o.w, o.h, 10); ctx.fill();
        ctx.fillStyle = "#fff0bd"; ctx.fillRect(o.x + 12, o.y + 11, o.w - 24, 4);
      }
      ctx.restore();
    }
  }
  function currentPlayerFrame() {
    const p = state.player;
    if (state.mode === "hurt" || state.mode === "gameover") {
      const elapsed = state.mode === "gameover" ? 99 : Math.max(0, 1.05 - p.hurt);
      return sprite.frames.hurt[Math.min(2, Math.floor(elapsed * 5))];
    }
    if (p.sliding) return sprite.frames.slide[Math.floor(p.anim) % 2];
    if (p.recover > 0) return sprite.frames.slide[2 + (p.recover < .16 ? 1 : 0)];
    if (p.gliding) return sprite.frames.jump[3];
    if (p.jumpCount > 0 || p.y < groundY - 123) {
      if (p.jumpCount >= 2) return sprite.frames.jump[2];
      if (p.vy < -100) return sprite.frames.jump[0];
      if (p.vy < 100) return sprite.frames.jump[1];
      return sprite.frames.jump[3];
    }
    return sprite.frames.run[Math.floor(p.anim) % 8];
  }
  function drawPlayer() {
    const p = state.player, feverOffset = state.feverBlend * 205;
    const ground = groundY - feverOffset;
    const trail = p.gliding ? "#fff0a8" : (p.sliding ? "#87e8ff" : "#b8eeff");
    for (let i = 0; i < 5; i++) { ctx.globalAlpha = .12 - i * .018; ctx.fillStyle = trail; ctx.beginPath(); ctx.ellipse(p.x + 12 - i * 13, ground - 5 - (p.sliding ? 4 : 0), 10 - i, 4 - i * .4, 0, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    const frame = sprite.loaded ? currentPlayerFrame() : null;
    if (frame) {
      const maxH = p.sliding ? 138 : 164, maxW = 186;
      const scale = Math.min(maxH / frame.h, maxW / frame.w);
      const dw = frame.w * scale, dh = frame.h * scale;
      const feetY = p.y + 122 - feverOffset;
      ctx.save(); ctx.shadowColor = state.fever > 0 ? "#fff0a8" : "rgba(92,225,255,.42)"; ctx.shadowBlur = state.fever > 0 ? 24 : 13;
      ctx.drawImage(frame.canvas, p.x - 25 + (100 - dw) / 2, feetY - dh, dw, dh); ctx.restore();
    } else {
      ctx.save(); ctx.fillStyle = "#72caff"; ctx.beginPath(); ctx.ellipse(p.x + 55, ground - 64, 36, 54, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "#ffdbe5"; ctx.beginPath(); ctx.arc(p.x + 55, ground - 112, 27, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  function drawParticles() {
    ctx.save(); for (const p of state.particles) { ctx.globalAlpha = Math.max(0, p.life / .65); ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * Math.min(1, p.life * 3), 0, TAU); ctx.fill(); } ctx.restore();
  }
  function drawHud() {
    if (state.mode === "menu") return;
    ctx.save();
    ctx.fillStyle = "rgba(7,23,70,.48)"; roundedRect(ctx, 24, 22, 295, 72, 20); ctx.fill();
    ctx.strokeStyle = "rgba(190,238,255,.2)"; ctx.lineWidth = 1; roundedRect(ctx, 24, 22, 295, 72, 20); ctx.stroke();
    ctx.fillStyle = "#9fb9dc"; ctx.font = "600 14px system-ui, sans-serif"; ctx.fillText("DISTANCE", 45, 49);
    ctx.fillStyle = "#f5fbff"; ctx.font = "800 25px system-ui, sans-serif"; ctx.fillText(`${Math.floor(state.distance)} m`, 45, 79);
    ctx.fillStyle = "#ffe28d"; ctx.font = "700 18px system-ui, sans-serif"; ctx.fillText(`✦ ${state.coins}`, 195, 72);
    ctx.fillStyle = "#a9bfdc"; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "right"; ctx.fillText(`SCORE ${state.score.toLocaleString("zh-CN")}`, W - 92, 43); ctx.textAlign = "left";
    const bx = W / 2 - 128, by = 34;
    ctx.fillStyle = "rgba(8,19,62,.65)"; roundedRect(ctx, bx, by, 256, 20, 10); ctx.fill();
    const energyGrad = ctx.createLinearGradient(bx, 0, bx + 256, 0); energyGrad.addColorStop(0, "#74edff"); energyGrad.addColorStop(1, "#b88dff");
    ctx.fillStyle = energyGrad; roundedRect(ctx, bx + 3, by + 3, 250 * state.energy / 100, 14, 8); ctx.fill();
    ctx.fillStyle = "#e8f8ff"; ctx.font = "700 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(state.fever > 0 ? `FEVER ${state.fever.toFixed(1)}s` : `SUPER REWARD · ${state.coinsSinceFever}/${FEVER_COINS_REQUIRED}`, W / 2, 76); ctx.textAlign = "left";
    if (state.magnet > 0 || state.dash > 0) {
      ctx.fillStyle = "#fff4be"; ctx.font = "800 12px system-ui, sans-serif"; ctx.textAlign = "center";
      const powerups = [state.magnet > 0 ? `磁铁 ${state.magnet.toFixed(1)}s` : "", state.dash > 0 ? `冲刺 ${state.dash.toFixed(1)}s` : ""].filter(Boolean).join("  ·  ");
      ctx.fillText(powerups, W / 2, 101); ctx.textAlign = "left";
    }
    if (state.fever > 0) { ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = "#fff3b1"; ctx.font = "900 24px system-ui, sans-serif"; ctx.shadowColor = "#ffc9fb"; ctx.shadowBlur = 15; ctx.fillText("SUPER REWARD", W / 2, 123); ctx.restore(); }
    ctx.restore();
  }
  function render() {
    const sx = state.shake * state.shake * 9 * state.shakeStrength, sy = state.shake * state.shake * 5 * state.shakeStrength;
    ctx.save(); ctx.translate(Math.sin(state.time * 27) * sx, Math.sin(state.time * 33 + .7) * sy);
    drawBackground(); drawTrack(); drawCoins(); drawItems(); drawObstacles(); drawPlayer(); drawParticles(); ctx.restore();
    drawHud();
    if (state.flash > 0) { ctx.save(); ctx.globalAlpha = state.flash * .28; ctx.fillStyle = "#fff4ff"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }

  // Fixed-step testing hook used by the bundled Playwright client.
  window.advanceTime = (ms) => {
    const steps = Math.max(1, Math.ceil(ms / (1000 / 60)));
    for (let i = 0; i < steps; i++) update(Math.min(1 / 60, ms / 1000 / steps));
    render();
  };
  window.render_game_to_text = () => JSON.stringify({
    coordinateSystem: "Canvas origin top-left; x increases right; y increases down.",
    mode: state.mode, spriteLoaded: sprite.loaded, spriteFrames: Object.fromEntries(Object.entries(sprite.frames).map(([name, frames]) => [name, frames.length])), player: { x: Math.round(state.player.x), y: Math.round(state.player.y), velocityY: Math.round(state.player.vy), jumpCount: state.player.jumpCount, sliding: state.player.sliding, gliding: state.player.gliding, hitbox: playerBox() },
    obstacles: state.obstacles.filter((o) => o.x < W + 100).map((o) => ({ type: o.type, x: Math.round(o.x), y: o.y, w: o.w, h: o.h })),
    visibleCoins: state.coinsOnTrack.filter((c) => c.x > -30 && c.x < W + 30).map((c) => ({ x: Math.round(c.x), y: Math.round(c.y), star: !!c.star })),
    visibleItems: state.items.filter((item) => item.x > -30 && item.x < W + 30).map((item) => ({ type: item.type, x: Math.round(item.x), y: Math.round(item.y) })),
    distance: Math.floor(state.distance), speed: Math.round(state.speed), coins: state.coins, coinsSinceFever: state.coinsSinceFever, score: state.score, energy: state.energy, feverCoinsRequired: FEVER_COINS_REQUIRED, feverSeconds: Number(state.fever.toFixed(2)), magnetSeconds: Number(state.magnet.toFixed(2)), dashSeconds: Number(state.dash.toFixed(2)), shakeStrength: state.shakeStrength, reduceFlash: state.reduceFlash,
  });

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(.04, Math.max(0, (now - last) / 1000)); last = now;
    update(dt); render(); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

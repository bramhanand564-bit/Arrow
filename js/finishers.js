window.AE = window.AE || {};

AE.Finishers = (() => {
  'use strict';

  // 50 Unique 3D Cinematic Last-Arrow Finishers (Level 1 -> #1 ... Level 50 -> #50)
  const LIST = [
    // 1-10: Cosmic & Sci-Fi
    { id: 1,  name: 'Hyperdrive Warp',     ico: '🚀', body: '#38bdf8', depth: '#0369a1', hi: '#e0f2fe', head: '#7dd3fc', glow: 'rgba(56,189,248,0.65)',  bg: 'rgba(2,12,34,0.78)',  layers: 5, cam: 'whip',  bgFx: 'warp',      ringFx: 'ellipse', p1: '#38bdf8', p2: '#ffffff' },
    { id: 2,  name: 'Plasma Railgun',      ico: '⚡', body: '#22d3ee', depth: '#0e7490', hi: '#cffafe', head: '#67e8f9', glow: 'rgba(34,211,238,0.7)',   bg: 'rgba(4,24,36,0.78)',  layers: 6, cam: 'zoom',  bgFx: 'rays',      ringFx: 'hex',     p1: '#22d3ee', p2: '#fde047' },
    { id: 3,  name: 'Quantum Glitch',      ico: '💠', body: '#e879f9', depth: '#86198f', hi: '#fae8ff', head: '#22d3ee', glow: 'rgba(232,121,249,0.68)', bg: 'rgba(18,4,34,0.8)',   layers: 5, cam: 'crash', bgFx: 'grid',      ringFx: 'cube',    p1: '#e879f9', p2: '#22d3ee' },
    { id: 4,  name: 'Black Hole Vortex',   ico: '🌀', body: '#a855f7', depth: '#4c1d95', hi: '#f3e8ff', head: '#d8b4fe', glow: 'rgba(168,85,247,0.72)',  bg: 'rgba(8,2,24,0.84)',   layers: 6, cam: 'orbit', bgFx: 'vortex',    ringFx: 'rune',    p1: '#c084fc', p2: '#38bdf8' },
    { id: 5,  name: 'Laser Prism Split',   ico: '🔺', body: '#f43f5e', depth: '#9f1239', hi: '#ffe4e6', head: '#fb7185', glow: 'rgba(244,63,94,0.7)',    bg: 'rgba(24,4,16,0.78)',  layers: 5, cam: 'tiltR', bgFx: 'rays',      ringFx: 'prism',   p1: '#f43f5e', p2: '#38bdf8' },
    { id: 6,  name: 'Matrix Code Dive',    ico: '🟢', body: '#22c55e', depth: '#14532d', hi: '#dcfce7', head: '#4ade80', glow: 'rgba(34,197,94,0.68)',   bg: 'rgba(2,20,10,0.82)',  layers: 5, cam: 'drift', bgFx: 'matrix',    ringFx: 'cube',    p1: '#4ade80', p2: '#bbf7d0' },
    { id: 7,  name: 'Cyber Neon Drift',    ico: '🏎️', body: '#06b6d4', depth: '#155e75', hi: '#ecfeff', head: '#f472b6', glow: 'rgba(6,182,212,0.68)',   bg: 'rgba(10,6,30,0.8)',   layers: 6, cam: 'tiltL', bgFx: 'grid',      ringFx: 'ellipse', p1: '#06b6d4', p2: '#f472b6' },
    { id: 8,  name: 'Nebula Comet',        ico: '☄️', body: '#818cf8', depth: '#3730a3', hi: '#e0e7ff', head: '#c7d2fe', glow: 'rgba(129,140,248,0.7)',  bg: 'rgba(8,8,34,0.8)',    layers: 5, cam: 'whip',  bgFx: 'warp',      ringFx: 'star',    p1: '#818cf8', p2: '#f472b6' },
    { id: 9,  name: 'Antimatter Pulse',    ico: '⚛️', body: '#c084fc', depth: '#581c87', hi: '#ffffff', head: '#f0abfc', glow: 'rgba(192,132,252,0.72)', bg: 'rgba(14,2,26,0.84)',  layers: 6, cam: 'pulse', bgFx: 'vortex',    ringFx: 'hex',     p1: '#f0abfc', p2: '#38bdf8' },
    { id: 10, name: 'Orbital Strike',      ico: '🛰️', body: '#60a5fa', depth: '#1e3a8a', hi: '#dbeafe', head: '#fef08a', glow: 'rgba(96,165,250,0.7)',   bg: 'rgba(2,10,28,0.82)',  layers: 7, cam: 'crash', bgFx: 'lightning', ringFx: 'ellipse', p1: '#60a5fa', p2: '#fef08a' },

    // 11-20: Elemental Fury
    { id: 11, name: 'Solar Flare',         ico: '☀️', body: '#f97316', depth: '#9a3412', hi: '#ffedd5', head: '#fde047', glow: 'rgba(249,115,22,0.74)',  bg: 'rgba(30,10,2,0.78)',  layers: 6, cam: 'pulse', bgFx: 'rays',      ringFx: 'star',    p1: '#fb923c', p2: '#fde047' },
    { id: 12, name: 'Magma Meteor',        ico: '🌋', body: '#ef4444', depth: '#7f1d1d', hi: '#fee2e2', head: '#fb923c', glow: 'rgba(239,68,68,0.72)',   bg: 'rgba(28,4,4,0.82)',   layers: 7, cam: 'crash', bgFx: 'warp',      ringFx: 'diamond', p1: '#ef4444', p2: '#facc15' },
    { id: 13, name: 'Frost Crystal',       ico: '❄️', body: '#7dd3fc', depth: '#0284c7', hi: '#ffffff', head: '#e0f2fe', glow: 'rgba(125,211,252,0.72)', bg: 'rgba(4,20,36,0.76)',  layers: 5, cam: 'tiltL', bgFx: 'aurora',    ringFx: 'hex',     p1: '#bae6fd', p2: '#ffffff' },
    { id: 14, name: 'Zeus Lightning',      ico: '🌩️', body: '#fde047', depth: '#854d0e', hi: '#fefce8', head: '#ffffff', glow: 'rgba(253,224,71,0.76)',  bg: 'rgba(10,12,30,0.84)', layers: 6, cam: 'crash', bgFx: 'lightning', ringFx: 'bolt',    p1: '#fde047', p2: '#38bdf8' },
    { id: 15, name: 'Tornado Spin',        ico: '🌪️', body: '#94a3b8', depth: '#334155', hi: '#f1f5f9', head: '#38bdf8', glow: 'rgba(148,163,184,0.65)', bg: 'rgba(10,16,24,0.78)', layers: 5, cam: 'orbit', bgFx: 'vortex',    ringFx: 'ellipse', p1: '#cbd5e1', p2: '#38bdf8' },
    { id: 16, name: 'Tsunami Surge',       ico: '🌊', body: '#0284c7', depth: '#0c4a6e', hi: '#bae6fd', head: '#38bdf8', glow: 'rgba(2,132,199,0.7)',    bg: 'rgba(2,18,34,0.78)',  layers: 6, cam: 'drift', bgFx: 'aurora',    ringFx: 'ellipse', p1: '#38bdf8', p2: '#e0f2fe' },
    { id: 17, name: 'Venom Acid Trail',    ico: '🧪', body: '#84cc16', depth: '#365314', hi: '#ecfccb', head: '#bef264', glow: 'rgba(132,204,22,0.7)',   bg: 'rgba(8,22,4,0.8)',    layers: 5, cam: 'tiltR', bgFx: 'matrix',    ringFx: 'hex',     p1: '#a3e635', p2: '#22c55e' },
    { id: 18, name: 'Wind Blade',          ico: '🍃', body: '#2dd4bf', depth: '#115e59', hi: '#ccfbf1', head: '#99f6e4', glow: 'rgba(45,212,191,0.68)',  bg: 'rgba(4,24,22,0.76)',  layers: 4, cam: 'whip',  bgFx: 'slash',     ringFx: 'slash',   p1: '#5eead4', p2: '#ffffff' },
    { id: 19, name: 'Blood Moon Eclipse',  ico: '🩸', body: '#dc2626', depth: '#450a0a', hi: '#fecaca', head: '#f87171', glow: 'rgba(220,38,38,0.74)',   bg: 'rgba(20,2,6,0.86)',   layers: 6, cam: 'pulse', bgFx: 'eclipse',   ringFx: 'rune',    p1: '#ef4444', p2: '#fb7185' },
    { id: 20, name: 'Sandstorm Swirl',     ico: '🏜️', body: '#d97706', depth: '#78350f', hi: '#fef3c7', head: '#fbbf24', glow: 'rgba(217,119,6,0.68)',   bg: 'rgba(26,14,4,0.78)',  layers: 5, cam: 'orbit', bgFx: 'vortex',    ringFx: 'diamond', p1: '#fbbf24', p2: '#fed7aa' },

    // 21-30: Action & Blade
    { id: 21, name: 'Golden Bullet-Time',  ico: '🏆', body: '#f59e0b', depth: '#92400e', hi: '#fffbeb', head: '#fde047', glow: 'rgba(253,224,71,0.74)',  bg: 'rgba(6,8,24,0.78)',   layers: 6, cam: 'zoom',  bgFx: 'rays',      ringFx: 'ellipse', p1: '#fde047', p2: '#f97316' },
    { id: 22, name: 'Katana Dimension Cut',ico: '⚔️', body: '#f8fafc', depth: '#475569', hi: '#ffffff', head: '#38bdf8', glow: 'rgba(248,250,252,0.72)', bg: 'rgba(6,8,18,0.84)',   layers: 5, cam: 'tiltR', bgFx: 'slash',     ringFx: 'slash',   p1: '#ffffff', p2: '#38bdf8' },
    { id: 23, name: 'Dragon Flame',        ico: '🐉', body: '#ea580c', depth: '#7c2d12', hi: '#fed7aa', head: '#fde047', glow: 'rgba(234,88,12,0.74)',   bg: 'rgba(26,6,2,0.82)',   layers: 7, cam: 'whip',  bgFx: 'vortex',    ringFx: 'bolt',    p1: '#f97316', p2: '#ef4444' },
    { id: 24, name: 'Phoenix Rise',        ico: '🔥', body: '#fb7185', depth: '#9f1239', hi: '#fff1f2', head: '#fde047', glow: 'rgba(251,113,133,0.74)', bg: 'rgba(28,6,14,0.8)',   layers: 6, cam: 'pulse', bgFx: 'rays',      ringFx: 'petal',   p1: '#fb7185', p2: '#fde047' },
    { id: 25, name: 'Shadow Clone Rush',   ico: '🥷', body: '#6366f1', depth: '#1e1b4b', hi: '#c7d2fe', head: '#a5b4fc', glow: 'rgba(99,102,241,0.68)',  bg: 'rgba(6,4,20,0.86)',   layers: 6, cam: 'tiltL', bgFx: 'slash',     ringFx: 'cube',    p1: '#818cf8', p2: '#e0e7ff' },
    { id: 26, name: 'Shuriken Spin',       ico: '✴️', body: '#cbd5e1', depth: '#334155', hi: '#ffffff', head: '#f43f5e', glow: 'rgba(203,213,225,0.68)', bg: 'rgba(10,12,20,0.8)',  layers: 5, cam: 'orbit', bgFx: 'warp',      ringFx: 'star',    p1: '#f8fafc', p2: '#f43f5e' },
    { id: 27, name: 'Titan Shockwave',     ico: '💥', body: '#eab308', depth: '#713f12', hi: '#fef9c3', head: '#fb923c', glow: 'rgba(234,179,8,0.74)',   bg: 'rgba(18,12,2,0.82)',  layers: 7, cam: 'crash', bgFx: 'eclipse',   ringFx: 'ellipse', p1: '#facc15', p2: '#ef4444' },
    { id: 28, name: 'Valkyrie Lance',      ico: '🛡️', body: '#38bdf8', depth: '#1e40af', hi: '#ffffff', head: '#fde047', glow: 'rgba(56,189,248,0.72)',  bg: 'rgba(6,14,32,0.8)',   layers: 6, cam: 'whip',  bgFx: 'rays',      ringFx: 'diamond', p1: '#7dd3fc', p2: '#fde047' },
    { id: 29, name: 'Ink Brush Slash',     ico: '🖌️', body: '#1e293b', depth: '#020617', hi: '#e2e8f0', head: '#ef4444', glow: 'rgba(226,232,240,0.65)', bg: 'rgba(15,23,42,0.78)', layers: 5, cam: 'tiltL', bgFx: 'slash',     ringFx: 'slash',   p1: '#f8fafc', p2: '#ef4444' },
    { id: 30, name: 'Phantom Phase',       ico: '👻', body: '#5eead4', depth: '#134e4a', hi: '#f0fdfa', head: '#c4b5fd', glow: 'rgba(94,234,212,0.7)',   bg: 'rgba(6,16,24,0.84)',  layers: 5, cam: 'drift', bgFx: 'aurora',    ringFx: 'rune',    p1: '#5eead4', p2: '#c4b5fd' },

    // 31-40: Royal & Metallic
    { id: 31, name: 'Royal Crown Burst',   ico: '👑', body: '#fbbf24', depth: '#78350f', hi: '#fffbeb', head: '#f472b6', glow: 'rgba(251,191,36,0.76)',  bg: 'rgba(22,8,28,0.82)',  layers: 7, cam: 'pulse', bgFx: 'rays',      ringFx: 'star',    p1: '#fde047', p2: '#f472b6' },
    { id: 32, name: 'Diamond Refraction',  ico: '💎', body: '#e0f2fe', depth: '#0284c7', hi: '#ffffff', head: '#67e8f9', glow: 'rgba(224,242,254,0.78)', bg: 'rgba(4,16,32,0.8)',   layers: 6, cam: 'zoom',  bgFx: 'rays',      ringFx: 'prism',   p1: '#ffffff', p2: '#38bdf8' },
    { id: 33, name: 'Ruby Shatter',        ico: '♦️', body: '#e11d48', depth: '#881337', hi: '#ffe4e6', head: '#fda4af', glow: 'rgba(225,29,72,0.72)',   bg: 'rgba(24,4,12,0.82)',  layers: 6, cam: 'crash', bgFx: 'eclipse',   ringFx: 'diamond', p1: '#fb7185', p2: '#ffffff' },
    { id: 34, name: 'Obsidian Stealth',    ico: '🖤', body: '#475569', depth: '#020617', hi: '#f8fafc', head: '#a855f7', glow: 'rgba(168,85,247,0.68)',  bg: 'rgba(2,4,12,0.88)',   layers: 7, cam: 'tiltR', bgFx: 'grid',      ringFx: 'hex',     p1: '#a855f7', p2: '#e2e8f0' },
    { id: 35, name: 'Chrome Mirror',       ico: '🪞', body: '#e2e8f0', depth: '#475569', hi: '#ffffff', head: '#94a3b8', glow: 'rgba(226,232,240,0.74)', bg: 'rgba(12,16,26,0.8)',  layers: 6, cam: 'whip',  bgFx: 'warp',      ringFx: 'prism',   p1: '#ffffff', p2: '#38bdf8' },
    { id: 36, name: 'Sapphire Beam',       ico: '🔵', body: '#2563eb', depth: '#1e3a8a', hi: '#bfdbfe', head: '#60a5fa', glow: 'rgba(37,99,235,0.74)',   bg: 'rgba(4,10,32,0.82)',  layers: 6, cam: 'zoom',  bgFx: 'lightning', ringFx: 'diamond', p1: '#60a5fa', p2: '#e0f2fe' },
    { id: 37, name: 'Amethyst Spikes',     ico: '🔮', body: '#9333ea', depth: '#3b0764', hi: '#f3e8ff', head: '#d8b4fe', glow: 'rgba(147,51,234,0.74)',  bg: 'rgba(16,4,30,0.82)',  layers: 6, cam: 'tiltL', bgFx: 'vortex',    ringFx: 'prism',   p1: '#d8b4fe', p2: '#f472b6' },
    { id: 38, name: 'Copper Forge Sparks', ico: '⚒️', body: '#ea580c', depth: '#7c2d12', hi: '#ffedd5', head: '#fbbf24', glow: 'rgba(234,88,12,0.72)',   bg: 'rgba(22,10,4,0.82)',  layers: 6, cam: 'crash', bgFx: 'slash',     ringFx: 'bolt',    p1: '#fb923c', p2: '#fde047' },
    { id: 39, name: 'Emerald Jade',        ico: '❇️', body: '#10b981', depth: '#064e3b', hi: '#d1fae5', head: '#34d399', glow: 'rgba(16,185,129,0.72)',  bg: 'rgba(2,22,16,0.8)',   layers: 6, cam: 'drift', bgFx: 'aurora',    ringFx: 'hex',     p1: '#34d399', p2: '#fde047' },
    { id: 40, name: 'Rose Gold Ribbon',    ico: '🎀', body: '#f472b6', depth: '#831843', hi: '#fce7f3', head: '#fbcfe8', glow: 'rgba(244,114,182,0.72)', bg: 'rgba(26,6,18,0.78)',  layers: 5, cam: 'orbit', bgFx: 'petals',    ringFx: 'ellipse', p1: '#f9a8d4', p2: '#fde68a' },

    // 41-50: Arcane & Festival
    { id: 41, name: 'Sakura Petal Storm',  ico: '🌸', body: '#f9a8d4', depth: '#9d174d', hi: '#fff1f2', head: '#fbcfe8', glow: 'rgba(249,168,212,0.72)', bg: 'rgba(24,8,18,0.76)',  layers: 5, cam: 'drift', bgFx: 'petals',    ringFx: 'petal',   p1: '#fbcfe8', p2: '#f472b6' },
    { id: 42, name: 'Rainbow Nova',        ico: '🌈', body: '#38bdf8', depth: '#7c3aed', hi: '#fef08a', head: '#f472b6', glow: 'rgba(56,189,248,0.75)',  bg: 'rgba(10,6,26,0.78)',  layers: 6, cam: 'pulse', bgFx: 'aurora',    ringFx: 'star',    p1: '#fde047', p2: '#f472b6' },
    { id: 43, name: 'Starlight Supernova', ico: '🌟', body: '#fef08a', depth: '#a16207', hi: '#ffffff', head: '#fde047', glow: 'rgba(254,240,138,0.8)',  bg: 'rgba(6,8,28,0.84)',   layers: 7, cam: 'crash', bgFx: 'rays',      ringFx: 'star',    p1: '#fef08a', p2: '#38bdf8' },
    { id: 44, name: 'Fireworks Finale',    ico: '🎆', body: '#fb923c', depth: '#9a3412', hi: '#fff7ed', head: '#f43f5e', glow: 'rgba(251,146,60,0.74)',  bg: 'rgba(8,6,24,0.82)',   layers: 6, cam: 'pulse', bgFx: 'petals',    ringFx: 'star',    p1: '#f43f5e', p2: '#38bdf8' },
    { id: 45, name: 'Arcane Rune Ring',    ico: '✨', body: '#fbbf24', depth: '#7c2d12', hi: '#fef9c3', head: '#c084fc', glow: 'rgba(251,191,36,0.74)',  bg: 'rgba(16,6,26,0.84)',  layers: 6, cam: 'orbit', bgFx: 'eclipse',   ringFx: 'rune',    p1: '#fbbf24', p2: '#c084fc' },
    { id: 46, name: 'Mystic Portal',       ico: '🌌', body: '#2dd4bf', depth: '#1e3a8a', hi: '#ccfbf1', head: '#a855f7', glow: 'rgba(45,212,191,0.74)',  bg: 'rgba(4,12,28,0.84)',  layers: 6, cam: 'orbit', bgFx: 'vortex',    ringFx: 'rune',    p1: '#2dd4bf', p2: '#a855f7' },
    { id: 47, name: 'Galaxy Spiral',       ico: '🌠', body: '#c084fc', depth: '#312e81', hi: '#faf5ff', head: '#38bdf8', glow: 'rgba(192,132,252,0.76)', bg: 'rgba(6,4,24,0.86)',   layers: 6, cam: 'orbit', bgFx: 'warp',      ringFx: 'star',    p1: '#c084fc', p2: '#38bdf8' },
    { id: 48, name: 'Aurora Borealis',     ico: '🏔️', body: '#34d399', depth: '#0f766e', hi: '#ecfdf5', head: '#38bdf8', glow: 'rgba(52,211,153,0.74)',  bg: 'rgba(4,18,24,0.8)',   layers: 5, cam: 'drift', bgFx: 'aurora',    ringFx: 'ellipse', p1: '#34d399', p2: '#818cf8' },
    { id: 49, name: 'Disco Neon Pulse',    ico: '🪩', body: '#ec4899', depth: '#6b21a8', hi: '#fdf2f8', head: '#22d3ee', glow: 'rgba(236,72,153,0.76)',  bg: 'rgba(18,4,28,0.82)',  layers: 6, cam: 'pulse', bgFx: 'grid',      ringFx: 'cube',    p1: '#ec4899', p2: '#22d3ee' },
    { id: 50, name: 'Infinity Prism',      ico: '♾️', body: '#ffffff', depth: '#3b82f6', hi: '#fef08a', head: '#f472b6', glow: 'rgba(255,255,255,0.82)', bg: 'rgba(6,8,24,0.86)',   layers: 7, cam: 'whip',  bgFx: 'rays',      ringFx: 'prism',   p1: '#38bdf8', p2: '#fde047' }
  ];

  function getForLevel(level) {
    const idx = (Math.max(1, Math.floor(level)) - 1) % LIST.length;
    return LIST[idx];
  }

  function start(game, arrow) {
    const fin = getForLevel(game.lvl.level);
    game.ended = true;
    arrow.isBulletFinal = true;
    arrow.speed = fin.cam === 'whip' ? 5.4 : 6.2;

    game.bullet = {
      active: true,
      arrow,
      fin,
      t: 0,
      dur: 1.72,
      slowEnd: 1.02,
      tilt: 0,
      rings: [],
      ringCd: 0
    };

    AE.AudioFX.bulletSlowMo();
    document.getElementById('cinemaTop').classList.add('active');
    document.getElementById('cinemaBot').classList.add('active');
    document.getElementById('gameHud').classList.add('cinema-hide');
    document.getElementById('bottomDock').classList.add('cinema-hide');
    game.flashBanner(`${fin.ico} ${fin.name.toUpperCase()}`, 1150);
    game.updateGameHUD();
  }

  function update(game, dt) {
    const b = game.bullet;
    const fin = b.fin || LIST[20];
    const a = b.arrow;
    b.t += dt;

    // Dramatic slow-mo then supersonic whip exit
    let timeScale = 1;
    if (b.t < b.slowEnd) {
      timeScale = fin.cam === 'crash' ? 0.18 : (fin.cam === 'whip' ? 0.22 : 0.26);
    } else {
      timeScale = fin.cam === 'whip' ? 2.15 : 1.65;
    }

    const L = a.pts.length - 1;
    const tip = game.samplePath(a, a.slide + L);
    const prev = game.samplePath(a, Math.max(0, a.slide + L - 0.15));
    const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);

    // Distinct 3D camera choreography per finisher
    let zoomMult = 1.9;
    let targetTilt = 0;

    if (fin.cam === 'tiltL') {
      zoomMult = 1.95;
      targetTilt = -0.14 * Math.sin(Math.min(1, b.t / b.slowEnd) * Math.PI * 0.85);
    } else if (fin.cam === 'tiltR') {
      zoomMult = 1.95;
      targetTilt = 0.14 * Math.sin(Math.min(1, b.t / b.slowEnd) * Math.PI * 0.85);
    } else if (fin.cam === 'orbit') {
      zoomMult = 2.02;
      targetTilt = Math.sin(b.t * 3.8) * 0.16;
    } else if (fin.cam === 'pulse') {
      zoomMult = 1.82 + Math.sin(b.t * 14) * 0.16;
      targetTilt = Math.sin(b.t * 6) * 0.05;
    } else if (fin.cam === 'crash') {
      zoomMult = b.t < 0.35 ? 2.22 : 1.88;
      targetTilt = b.t < 0.3 ? (Math.sin(b.t * 45) * 0.08) : 0;
    } else if (fin.cam === 'whip') {
      zoomMult = b.t < b.slowEnd ? 2.12 : 1.52;
      targetTilt = b.t < b.slowEnd ? -0.07 : 0.09;
    } else if (fin.cam === 'drift') {
      zoomMult = 1.86;
      targetTilt = Math.sin(b.t * 2.4) * 0.1;
    }

    const targetZoom = Math.min(game.cam.maxScale, game.cam.baseScale * zoomMult);
    game.cam.scale += (targetZoom - game.cam.scale) * Math.min(1, dt * 4.8);
    game.cam.x += (tip.x - game.cam.x) * Math.min(1, dt * 6.8);
    game.cam.y += (tip.y - game.cam.y) * Math.min(1, dt * 6.8);
    b.tilt += (targetTilt - b.tilt) * Math.min(1, dt * 6.5);

    // Spawn 3D trail rings & dual-tone particles
    b.ringCd -= dt;
    if (b.ringCd <= 0) {
      b.ringCd = fin.ringFx === 'bolt' || fin.ringFx === 'slash' ? 0.072 : 0.085;
      b.rings.push({
        x: tip.x,
        y: tip.y,
        ang,
        spin: (Math.random() - 0.5) * 5,
        rot: Math.random() * Math.PI * 2,
        r: 0.15,
        life: 0.54,
        max: 0.54,
        col: b.rings.length % 2 === 0 ? fin.p1 : fin.p2
      });
      game.spawnParticles(tip.x, tip.y, fin.p1, 2);
      if (Math.random() < 0.65) game.spawnParticles(tip.x, tip.y, fin.p2, 2);
    }

    for (let i = b.rings.length - 1; i >= 0; i--) {
      const r = b.rings[i];
      r.r += 1.75 * dt;
      r.rot += r.spin * dt;
      r.life -= dt;
      if (r.life <= 0) b.rings.splice(i, 1);
    }

    if (a.state === 'dead' || b.t > b.dur) {
      game.finishBulletToVictory();
    }
    return timeScale;
  }

  function drawBackdrop(ctx, game) {
    const b = game.bullet;
    const fin = b.fin || LIST[20];
    const w = game.viewW, h = game.viewH;
    const cx = w / 2, cy = h / 2;
    const clk = game.clock;

    // Cinematic tinted vignette
    const vg = ctx.createRadialGradient(cx, cy, w * 0.15, cx, cy, Math.max(w, h) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, fin.bg);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    if (fin.bgFx === 'rays' || fin.bgFx === 'warp') {
      ctx.translate(cx, cy);
      ctx.strokeStyle = fin.p1;
      ctx.globalAlpha = fin.bgFx === 'warp' ? 0.28 : 0.2;
      ctx.lineWidth = fin.bgFx === 'warp' ? 2.6 : 2;
      const count = fin.bgFx === 'warp' ? 24 : 16;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + clk * (fin.bgFx === 'warp' ? 0.25 : 0.65);
        const r1 = 95 + ((i * 41 + clk * 460) % 130);
        const len = fin.bgFx === 'warp' ? 180 : 140;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * (r1 + len), Math.sin(a) * (r1 + len));
        ctx.stroke();
      }
    } else if (fin.bgFx === 'vortex') {
      ctx.translate(cx, cy);
      ctx.strokeStyle = fin.p1;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const baseA = (i / 6) * Math.PI * 2 + clk * 2.1;
        ctx.beginPath();
        for (let s = 0; s < 18; s++) {
          const rr = 65 + s * 18;
          const aa = baseA + s * 0.22;
          const px = Math.cos(aa) * rr, py = Math.sin(aa) * rr;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else if (fin.bgFx === 'slash') {
      ctx.strokeStyle = fin.p2;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const off = ((i * 137 + b.t * 240) % (w + h)) - h * 0.4;
        ctx.beginPath();
        ctx.moveTo(off - 140, 0);
        ctx.lineTo(off + 220, h);
        ctx.stroke();
      }
    } else if (fin.bgFx === 'lightning') {
      ctx.strokeStyle = fin.p1;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        let px = ((i * 193 + Math.floor(clk * 14) * 53) % w);
        let py = 0;
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let k = 0; k < 7; k++) {
          px += Math.sin(i * 11 + k * 7 + Math.floor(clk * 18)) * 46;
          py += h / 7;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else if (fin.bgFx === 'matrix') {
      ctx.strokeStyle = fin.p1;
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = 2;
      for (let i = 0; i < 18; i++) {
        const x = (i / 18) * w + 12;
        const y = ((i * 97 + clk * 520) % (h + 160)) - 140;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 110);
        ctx.stroke();
      }
    } else if (fin.bgFx === 'grid') {
      ctx.strokeStyle = fin.p2;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 1.4;
      const step = 46;
      const shift = (clk * 80) % step;
      for (let y = shift; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let x = shift; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    } else if (fin.bgFx === 'eclipse') {
      ctx.translate(cx, cy);
      const pulse = 1 + Math.sin(clk * 8) * 0.06;
      ctx.strokeStyle = fin.p1;
      ctx.globalAlpha = 0.36;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, h) * 0.34 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = fin.p2;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, h) * 0.42 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fin.bgFx === 'aurora') {
      ctx.globalAlpha = 0.2;
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = k % 2 === 0 ? fin.p1 : fin.p2;
        ctx.lineWidth = 26;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 28) {
          const y = cy + Math.sin(x * 0.008 + clk * 3.2 + k * 1.7) * 95 + (k - 1) * 70;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (fin.bgFx === 'petals') {
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 22; i++) {
        const px = ((i * 113 + clk * (110 + (i % 5) * 28)) % (w + 40)) - 20;
        const py = ((i * 79 + clk * (140 + (i % 4) * 32)) % (h + 40)) - 20;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(clk * 3 + i);
        ctx.fillStyle = i % 2 === 0 ? fin.p1 : fin.p2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawWorldFX(ctx, game) {
    const b = game.bullet;
    const fin = b.fin || LIST[20];

    for (const r of b.rings) {
      const alpha = Math.max(0, r.life / r.max) * 0.88;
      const rad = Math.max(0.02, r.r);
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = r.col;
      ctx.fillStyle = r.col;
      ctx.lineWidth = 0.065;

      if (fin.ringFx === 'ellipse') {
        ctx.rotate(r.ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * 0.34, rad, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fin.ringFx === 'hex' || fin.ringFx === 'rune') {
        ctx.rotate(r.rot);
        const sides = fin.ringFx === 'hex' ? 6 : 8;
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const aa = (i / sides) * Math.PI * 2;
          const x = Math.cos(aa) * rad, y = Math.sin(aa) * rad;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        if (fin.ringFx === 'rune') {
          ctx.beginPath();
          ctx.arc(0, 0, rad * 0.62, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (fin.ringFx === 'diamond' || fin.ringFx === 'cube') {
        ctx.rotate(fin.ringFx === 'cube' ? r.rot : r.ang);
        const s = rad * 0.85;
        ctx.strokeRect(-s, -s, s * 2, s * 2);
      } else if (fin.ringFx === 'prism') {
        ctx.rotate(r.rot);
        ctx.beginPath();
        for (let i = 0; i <= 3; i++) {
          const aa = (i / 3) * Math.PI * 2;
          const x = Math.cos(aa) * rad, y = Math.sin(aa) * rad;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (fin.ringFx === 'star') {
        ctx.rotate(r.rot);
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const rr = i % 2 === 0 ? rad : rad * 0.44;
          const aa = (i / 10) * Math.PI * 2;
          const x = Math.cos(aa) * rr, y = Math.sin(aa) * rr;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (fin.ringFx === 'slash') {
        ctx.rotate(r.ang + 0.65);
        ctx.lineWidth = 0.08;
        ctx.beginPath();
        ctx.moveTo(-rad * 1.1, 0); ctx.lineTo(rad * 1.1, 0);
        ctx.moveTo(0, -rad * 0.7); ctx.lineTo(0, rad * 0.7);
        ctx.stroke();
      } else if (fin.ringFx === 'bolt') {
        ctx.rotate(r.ang);
        ctx.lineWidth = 0.075;
        ctx.beginPath();
        ctx.moveTo(-rad, -rad * 0.5);
        ctx.lineTo(-rad * 0.2, 0);
        ctx.lineTo(-rad * 0.45, rad * 0.25);
        ctx.lineTo(rad, rad * 0.6);
        ctx.stroke();
      } else if (fin.ringFx === 'petal') {
        ctx.rotate(r.rot);
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.ellipse(rad * 0.65, 0, rad * 0.26, rad * 0.13, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  function draw3DArrow(ctx, game, a, points, headScale, ang, lw, cornerR, headTrim) {
    const fin = (game.bullet && game.bullet.fin) ? game.bullet.fin : LIST[20];
    const lift = Math.min(1.15, 0.42 + a.slide * 0.24);
    const last = points[points.length - 1];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Deep floating 3D shadow
    ctx.save();
    ctx.translate(0.18 * lift, 0.30 * lift);
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.52)';
    ctx.lineWidth = lw * 1.32;
    game.strokePoly(points, headTrim, cornerR);
    ctx.restore();

    // Lift arrow towards camera
    ctx.translate(-0.05 * lift, -0.11 * lift);

    // 2. Multi-layer 3D solid extrusion stack
    const depthLayers = fin.layers || 5;
    for (let k = depthLayers; k >= 1; k--) {
      ctx.save();
      ctx.translate(0.024 * k, 0.044 * k);
      ctx.strokeStyle = k === depthLayers ? 'rgba(2,6,23,0.65)' : fin.depth;
      ctx.lineWidth = lw * (1.28 - k * 0.015);
      game.strokePoly(points, headTrim, cornerR);
      ctx.restore();
    }

    // 3. Intense neon energy aura
    ctx.save();
    ctx.strokeStyle = fin.glow;
    ctx.lineWidth = lw + 0.28 + Math.sin(game.clock * 16) * 0.04;
    game.strokePoly(points, headTrim, cornerR);
    ctx.restore();

    // 4. Primary metallic/neon 3D top face
    ctx.strokeStyle = fin.body;
    ctx.lineWidth = lw * 1.24;
    game.strokePoly(points, headTrim, cornerR);

    // 5. Crisp specular highlight ridge
    ctx.save();
    ctx.strokeStyle = fin.hi;
    ctx.globalAlpha = 0.92;
    ctx.lineWidth = lw * 0.38;
    ctx.translate(-0.022, -0.026);
    game.strokePoly(points, headTrim + 0.03, cornerR);
    ctx.restore();

    // 6. Sculpted 3D extruded arrowhead
    if (headScale > 0.08) {
      ctx.save();
      ctx.translate(last.x, last.y);
      ctx.rotate(ang);
      const hs = headScale * 1.32;
      ctx.scale(hs, hs);

      for (let k = Math.min(4, depthLayers); k >= 1; k--) {
        ctx.save();
        ctx.translate(0.022 * k, 0.036 * k);
        ctx.fillStyle = k === 4 ? 'rgba(2,6,23,0.5)' : fin.depth;
        ctx.beginPath();
        ctx.moveTo(0.24, 0);
        ctx.lineTo(-0.17, -0.23);
        ctx.lineTo(-0.10, 0);
        ctx.lineTo(-0.17, 0.23);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = fin.glow;
      ctx.beginPath();
      ctx.moveTo(0.30, 0);
      ctx.lineTo(-0.21, -0.29);
      ctx.lineTo(-0.13, 0);
      ctx.lineTo(-0.21, 0.29);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = fin.head;
      ctx.beginPath();
      ctx.moveTo(0.24, 0);
      ctx.lineTo(-0.17, -0.23);
      ctx.lineTo(-0.10, 0);
      ctx.lineTo(-0.17, 0.23);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = fin.hi;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(0.18, -0.02);
      ctx.lineTo(-0.11, -0.14);
      ctx.lineTo(-0.07, -0.01);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  return { LIST, getForLevel, start, update, drawBackdrop, drawWorldFX, draw3DArrow };
})();

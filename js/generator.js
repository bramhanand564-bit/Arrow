window.AE = window.AE || {};

AE.PuzzleBuilder = {
  DIRS: [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }],

  mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  canEscapeBasic(arrow, occ, bhSet, W, H) {
    const n = arrow.cells.length;
    const head = arrow.cells[n - 1], neck = arrow.cells[n - 2];
    const dx = head.x - neck.x, dy = head.y - neck.y;
    let cx = head.x + dx, cy = head.y + dy;
    while (cx >= 0 && cx < W && cy >= 0 && cy < H) {
      if (bhSet.has(cy * W + cx)) return { ok: true, viaBH: true };
      if (occ[cy][cx] !== 0) return { ok: false };
      cx += dx; cy += dy;
    }
    return { ok: true, viaBH: false };
  },

  solve(arrows, bhSet, W, H) {
    const occ = Array.from({ length: H }, () => Array(W).fill(0));
    const rem = new Map();
    for (const a of arrows) { rem.set(a.id, a); for (const c of a.cells) occ[c.y][c.x] = a.id; }
    const order = [], depthMap = new Map();
    let wave = 0;
    while (rem.size > 0) {
      const free = [];
      for (const a of rem.values()) if (this.canEscapeBasic(a, occ, bhSet, W, H).ok) free.push(a);
      if (free.length === 0) return null;
      for (const a of free) {
        order.push(a.id); depthMap.set(a.id, wave);
        for (const c of a.cells) occ[c.y][c.x] = 0;
        rem.delete(a.id);
      }
      wave++;
    }
    return { order, depthMap };
  },

  isSelfClean(cells, bhSet, W, H) {
    const n = cells.length, head = cells[n - 1], neck = cells[n - 2];
    const dx = head.x - neck.x, dy = head.y - neck.y;
    const self = new Set(cells.map(c => c.y * W + c.x));
    let cx = head.x + dx, cy = head.y + dy;
    while (cx >= 0 && cx < W && cy >= 0 && cy < H) {
      const k = cy * W + cx;
      if (bhSet.has(k)) return true;
      if (self.has(k)) return false;
      cx += dx; cy += dy;
    }
    return true;
  },

  // Longer, satisfying snakes: balanced count so boards stay dense & sleek
  computeTargetArrows(level, skill, isBoss) {
    let base;
    if (level <= 45) base = 6 + Math.round(level * 1.65);
    else if (level <= 100) base = 80 + Math.round((level - 45) * 0.85);
    else base = 128 + ((level * 7) % 32);

    const iqDelta = Math.round(((skill - 48) / 52) * Math.min(12, level * 0.5));
    let target = base + iqDelta + (isBoss ? 10 : 0);
    return Math.max(6, Math.min(165, target));
  },

  build(level, snapshot) {
    const rng = this.mulberry32(snapshot.seed);
    const skill = snapshot.skillSnap;
    const isBoss = level > 1 && level % 10 === 0;
    const skillFactor = (skill - 45) / 55;
    const targetArrows = this.computeTargetArrows(level, skill, isBoss);

    // Extra cell budget so long wrapping arrows have room to flow cleanly
    const avgLenBudget = Math.min(7.4, 5.2 + level * 0.06);
    const neededCells = targetArrows * avgLenBudget;
    let W = Math.max(8, Math.min(28, Math.round(Math.sqrt(neededCells / 0.62))));
    let H = Math.min(30, W + 2);

    let shapeObj = AE.Shapes.getForLevel(level, W, H, rng);
    let mask = shapeObj.mask;
    const countActive = m => m.reduce((s, row) => s + row.reduce((a, v) => a + v, 0), 0);

    if (countActive(mask) < targetArrows * (avgLenBudget * 0.82) && W < 28) {
      W = Math.min(28, W + 4);
      H = Math.min(30, H + 4);
      shapeObj = AE.Shapes.getForLevel(level, W, H, rng);
      mask = shapeObj.mask;
    }

    const shapeName = shapeObj.name;
    const activeCells = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y][x]) activeCells.push({ x, y });

    // Black Holes
    const blackHoles = [], bhSet = new Set();
    const effLvl = level + Math.max(0, Math.round(skillFactor * 4));
    if (effLvl >= 4 && (isBoss || level % 3 === 1 || targetArrows >= 45)) {
      const bhCount = targetArrows >= 60 ? 2 : 1;
      const inner = activeCells.filter(c => c.x >= 2 && c.x <= W - 3 && c.y >= 2 && c.y <= H - 3 &&
        Math.hypot(c.x - (W - 1) / 2, c.y - (H - 1) / 2) < W * 0.36);
      for (let i = 0; i < bhCount && inner.length > 0; i++) {
        const pick = inner.splice(Math.floor(rng() * inner.length), 1)[0];
        if (blackHoles.some(b => Math.hypot(b.x - pick.x, b.y - pick.y) < 3.5)) continue;
        blackHoles.push(pick); bhSet.add(pick.y * W + pick.x); mask[pick.y][pick.x] = 0;
      }
    }

    // Satisfying Snake Lengths: mostly sleek Medium (6-11) & Long (12-22) paths
    const maxHeroLen = Math.min(24, Math.max(9, Math.round(W * 0.95)));
    const pickDesiredLen = (isFillPass) => {
      if (isFillPass) return 3 + Math.floor(rng() * 5);
      const r = rng();
      if (r < 0.14) return 4 + Math.floor(rng() * 2); // 4-5 (accent short)
      if (r < 0.56) return 6 + Math.floor(rng() * 5); // 6-10 (sleek medium)
      return 11 + Math.floor(rng() * Math.max(3, maxHeroLen - 10)); // 11-24 (long wrapping snake)
    };

    const occ = Array.from({ length: H }, () => Array(W).fill(0));
    const rayHits = Array.from({ length: H }, () => Array(W).fill(0));
    const markExitRay = (arrow) => {
      const n = arrow.cells.length, h = arrow.cells[n - 1], k = arrow.cells[n - 2];
      const dx = h.x - k.x, dy = h.y - k.y;
      let cx = h.x + dx, cy = h.y + dy;
      while (cx >= 0 && cx < W && cy >= 0 && cy < H) {
        if (bhSet.has(cy * W + cx)) break;
        rayHits[cy][cx]++;
        cx += dx; cy += dy;
      }
    };

    const arrows = [];
    let nextId = 1;

    const countAdjBlocked = (x, y, fromX, fromY, vis) => {
      let b = 0;
      for (const d of this.DIRS) {
        const ax = x + d.x, ay = y + d.y;
        if (ax === fromX && ay === fromY) continue;
        if (ax < 0 || ax >= W || ay < 0 || ay >= H || !mask[ay][ax] || occ[ay][ax] || vis.has(ay * W + ax)) b++;
      }
      return b;
    };

    const extendPath = (path, vis, targetLen) => {
      let lastD = null;
      let straightRun = 0;
      if (path.length >= 2) {
        const n = path.length;
        lastD = { x: path[n - 1].x - path[n - 2].x, y: path[n - 1].y - path[n - 2].y };
        straightRun = 1;
        for (let i = n - 2; i >= 1; i--) {
          if (path[i].x - path[i - 1].x === lastD.x && path[i].y - path[i - 1].y === lastD.y) straightRun++;
          else break;
        }
      }
      let segTarget = 3 + Math.floor(rng() * Math.min(6, Math.max(3, Math.floor(W * 0.35))));

      while (path.length < targetLen) {
        const cur = path[path.length - 1], opts = [];
        for (const d of this.DIRS) {
          const nx = cur.x + d.x, ny = cur.y + d.y;
          if (nx < 0 || nx >= W || ny < 0 || ny >= H || !mask[ny][nx] || occ[ny][nx] || vis.has(ny * W + nx)) continue;

          const same = lastD && lastD.x === d.x && lastD.y === d.y;
          const adj = countAdjBlocked(nx, ny, cur.x, cur.y, vis);

          let w = 1.0;
          // 1. Straight-run momentum (kills choppy 1-cell zigzags, creates clean long bars)
          if (lastD) {
            if (same) {
              w *= (straightRun < segTarget) ? 7.5 : 1.7;
            } else {
              if (straightRun === 1) w *= 0.06;
              else if (straightRun >= segTarget) w *= 3.4;
              else w *= 0.55;
            }
          }

          // 2. Wall & arrow hugging (creates crisp parallel U-turns & tight wrapping)
          if (adj === 2) w *= 2.5;
          else if (adj === 1) w *= 1.85;
          else if (adj === 3) w *= (path.length >= targetLen - 2 ? 1.5 : 0.18);

          // 3. Interlock depth bonus
          if (skill >= 52 && rayHits[ny][nx] > 0) w *= 1.35;

          opts.push({ x: nx, y: ny, d, same, w });
        }

        if (!opts.length) break;
        let tot = opts.reduce((s, o) => s + o.w, 0), r = rng() * tot, pick = opts[0];
        for (const o of opts) { r -= o.w; if (r <= 0) { pick = o; break; } }

        path.push({ x: pick.x, y: pick.y });
        vis.add(pick.y * W + pick.x);

        if (pick.same) {
          straightRun++;
        } else {
          straightRun = 1;
          segTarget = 2 + Math.floor(rng() * Math.min(6, Math.max(3, Math.floor(W * 0.35))));
        }
        lastD = pick.d;
      }
    };

    const growSnake = (start, targetLen) => {
      const path = [start];
      const vis = new Set([start.y * W + start.x]);
      extendPath(path, vis, targetLen);
      // Bi-directional growth: if blocked on one end, grow from the tail so arrows stay long
      if (path.length < targetLen) {
        path.reverse();
        extendPath(path, vis, targetLen);
      }
      return path;
    };

    const tryPickBestCandidate = (raw, minLen) => {
      if (raw.length < minLen) return null;
      const orients = [raw, [...raw].reverse()];
      if (rng() < 0.5) orients.reverse();

      let bestCand = null, bestScore = -999;
      for (const base of orients) {
        for (let trim = 0; trim <= 2; trim++) {
          if (base.length - trim < minLen) break;
          const cells = trim === 0 ? base : base.slice(0, base.length - trim);
          if (!this.isSelfClean(cells, bhSet, W, H)) continue;

          const cand = { id: nextId, cells, type: 'normal' };
          const esc = this.canEscapeBasic(cand, occ, bhSet, W, H);
          if (!esc.ok) continue;

          let blocks = 0;
          for (const c of cells) if (rayHits[c.y][c.x] > 0) blocks++;

          // Prefer clean straight segment right behind the arrowhead
          const n = cells.length;
          const hdx = cells[n - 1].x - cells[n - 2].x, hdy = cells[n - 1].y - cells[n - 2].y;
          let headStraight = 1;
          for (let i = n - 2; i >= 1; i--) {
            if (cells[i].x - cells[i - 1].x === hdx && cells[i].y - cells[i - 1].y === hdy) headStraight++;
            else break;
          }

          const score =
            cells.length * 0.55 +
            (headStraight >= 2 ? 1.8 : 0) +
            (esc.viaBH ? 2.6 : 0) +
            (skill >= 52 ? blocks * 1.15 : blocks * 0.2) +
            rng();

          if (score > bestScore) { bestScore = score; bestCand = cand; }
          break; // Fullest valid length for this orientation found
        }
      }
      return bestCand;
    };

    const cxMid = (W - 1) / 2, cyMid = (H - 1) / 2;
    const allOrdered = activeCells
      .filter(c => mask[c.y][c.x] === 1)
      .sort((a, b) => (Math.hypot(a.x - cxMid, a.y - cyMid) + (rng() - 0.5) * 3) -
                      (Math.hypot(b.x - cxMid, b.y - cyMid) + (rng() - 0.5) * 3));

    const commitArrow = (cand) => {
      for (const c of cand.cells) occ[c.y][c.x] = cand.id;
      markExitRay(cand);
      arrows.push(cand);
      nextId++;
    };

    // PASS 1: Hero & Medium-Long Sleek Snakes (minimum length 4 on level 3+)
    const heroMinLen = level <= 2 ? 3 : 4;
    const maxHeroPass = Math.max(W * H * 3, targetArrows * 14);
    let ptr = 0;

    for (let att = 0; att < maxHeroPass && arrows.length < targetArrows; att++) {
      let start = null;
      if (att < allOrdered.length * 2) {
        for (let tries = 0; tries < 8; tries++) {
          const c = allOrdered[ptr % allOrdered.length]; ptr++;
          if (!occ[c.y][c.x]) { start = c; break; }
        }
      }
      if (!start) {
        const free = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y][x] && !occ[y][x]) free.push({ x, y });
        if (free.length < heroMinLen) break;
        start = free[Math.floor(rng() * free.length)];
      }

      const raw = growSnake(start, pickDesiredLen(false));
      const bestCand = tryPickBestCandidate(raw, heroMinLen);
      if (bestCand) commitArrow(bestCand);
    }

    // PASS 2: Clean Pocket Fillers (length 3-7) so shape silhouette stays crisp
    const maxFillPass = Math.max(W * H, targetArrows * 4);
    for (let att = 0; att < maxFillPass && arrows.length < targetArrows; att++) {
      const free = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y][x] && !occ[y][x]) free.push({ x, y });
      if (free.length < 3) break;
      const start = free[Math.floor(rng() * free.length)];
      const raw = growSnake(start, pickDesiredLen(true));
      const bestCand = tryPickBestCandidate(raw, 3);
      if (bestCand) commitArrow(bestCand);
    }

    // PASS 3: Final Solver-Verified Safety Fill (only if board still under target)
    let solverChecks = 0;
    while (arrows.length < targetArrows && solverChecks < 32) {
      const free = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y][x] && !occ[y][x]) free.push({ x, y });
      if (free.length < 2) break;
      const start = free[Math.floor(rng() * free.length)];
      const raw = growSnake(start, 3 + Math.floor(rng() * 4));
      if (raw.length < 2) { solverChecks++; continue; }

      let added = false;
      for (const cells of [raw, [...raw].reverse()]) {
        if (!this.isSelfClean(cells, bhSet, W, H)) continue;
        const cand = { id: nextId, cells, type: 'normal' };
        solverChecks++;
        if (this.canEscapeBasic(cand, occ, bhSet, W, H).ok || this.solve([...arrows, cand], bhSet, W, H)) {
          commitArrow(cand);
          added = true; break;
        }
      }
      if (!added) solverChecks++;
    }

    const sol = this.solve(arrows, bhSet, W, H);
    AE.Powers.assignToBoard({
      arrows,
      order: sol ? sol.order : arrows.map(a => a.id),
      depthMap: sol ? sol.depthMap : new Map(),
      occ, bhSet, W, H, level, effLvl, skill, isBoss, rng
    });

    for (let idx = 0; idx < arrows.length; idx++) {
      const a = arrows[idx];
      a.state = 'idle'; a.slide = 0; a.speed = 0;
      a.bumpDir = 1; a.bumpMax = 0.35; a.flash = 0; a.hintGlow = 0;
      a.exitMode = 'edge'; a.bhDist = 0; a.isBulletFinal = false;
      a.introDelay = (idx / Math.max(1, arrows.length)) * 0.28;
      a.introDist = 5.5 + (idx % 5) * 1.1;
      a.pts = a.cells.map(c => ({ x: c.x + 0.5, y: c.y + 0.5 }));
      const n = a.cells.length;
      a.dir = { x: a.cells[n - 1].x - a.cells[n - 2].x, y: a.cells[n - 1].y - a.cells[n - 2].y };
    }

    return { level, W, H, shapeName, isBoss, mask, arrows, blackHoles, initialCount: arrows.length };
  }
};

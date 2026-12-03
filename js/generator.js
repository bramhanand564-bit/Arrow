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
    for (const a of arrows) {
      rem.set(a.id, a);
      for (const c of a.cells) occ[c.y][c.x] = a.id;
    }
    const order = [], depthMap = new Map();
    let wave = 0, wave0Count = 0;
    while (rem.size > 0) {
      const free = [];
      for (const a of rem.values()) {
        if (this.canEscapeBasic(a, occ, bhSet, W, H).ok) free.push(a);
      }
      if (free.length === 0) return null;
      if (wave === 0) wave0Count = free.length;
      for (const a of free) {
        order.push(a.id);
        depthMap.set(a.id, wave);
        for (const c of a.cells) occ[c.y][c.x] = 0;
        rem.delete(a.id);
      }
      wave++;
    }
    return { order, depthMap, wave0Count, maxWave: wave };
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

  // Mind-Engine Difficulty Profile:
  // Fast wins (high skill) -> tighter openings & deeper chains on next new level
  // Struggles (low skill) -> subtle 10-15% relief without becoming boring
  // Unlimited Sawtooth Wave -> every 4th non-boss level gives a crisp flow breather
  computeDifficultyProfile(level, skill, isBoss) {
    const skillNorm = Math.max(-0.75, Math.min(1.0, (skill - 50) / 50));
    const isFlowRelief = level >= 7 && !isBoss && (level % 4 === 3);

    // Base initial free arrows (Wave 0)
    let idealWave0;
    if (level <= 2) idealWave0 = 5;
    else if (level <= 5) idealWave0 = 4;
    else if (level <= 15) idealWave0 = 3.4;
    else if (level <= 40) idealWave0 = 2.9;
    else idealWave0 = 2.5;

    // Adaptive tuning from player mind/skill
    idealWave0 -= skillNorm * 1.15;
    if (isBoss) idealWave0 -= 0.7;
    if (isFlowRelief) idealWave0 += 1.0;

    // Never drop below 2 (prevents unfair single-arrow pixel hunt)
    const targetWave0 = Math.max(2, Math.min(7, Math.round(idealWave0)));

    // Target domino peel depth (scales smoothly for unlimited levels 100 -> 1000+)
    let baseDepth;
    if (level <= 2) baseDepth = 3;
    else if (level <= 5) baseDepth = 5;
    else if (level <= 20) baseDepth = 6 + (level - 5) * 0.35;
    else if (level <= 60) baseDepth = 11 + (level - 20) * 0.14;
    else baseDepth = 16.5 + Math.min(9, Math.log2(level - 58) * 1.6);

    let idealDepth = baseDepth + skillNorm * 2.4 + (isBoss ? 2.2 : 0) - (isFlowRelief ? 1.5 : 0);
    idealDepth = Math.max(3, Math.round(idealDepth));

    // Inward-facing trap strength (0.25 easy -> 0.92 high-skill / high-level)
    const trapIntensity = Math.max(
      0.22,
      Math.min(0.95, 0.38 + Math.min(0.32, level * 0.01) + skillNorm * 0.22 + (isBoss ? 0.12 : 0) - (isFlowRelief ? 0.1 : 0))
    );

    return { skillNorm, isFlowRelief, targetWave0, idealDepth, trapIntensity };
  },

  // Balanced arrow count so unlimited levels stay crisp & tappable on mobile
  computeTargetArrows(level, skill, isBoss) {
    let base;
    if (level <= 45) base = 6 + Math.round(level * 1.6);
    else if (level <= 100) base = 78 + Math.round((level - 45) * 0.8);
    else base = 122 + Math.min(24, Math.floor(Math.log2(level - 99) * 4.5)) + ((level * 7) % 16);

    const iqDelta = Math.round(((skill - 48) / 52) * Math.min(12, level * 0.45));
    const target = base + iqDelta + (isBoss ? 10 : 0);
    return Math.max(6, Math.min(162, target));
  },

  generateCandidate(level, W, H, baseMask, targetArrows, skill, isBoss, diff, seed) {
    const rng = this.mulberry32(seed);
    const mask = baseMask.map(row => row.slice());
    const activeCells = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) if (mask[y][x]) activeCells.push({ x, y });
    }

    // Black Holes
    const blackHoles = [], bhSet = new Set();
    const effLvl = level + Math.max(0, Math.round(diff.skillNorm * 4));
    if (effLvl >= 4 && (isBoss || level % 3 === 1 || targetArrows >= 45)) {
      const bhCount = targetArrows >= 60 ? 2 : 1;
      const inner = activeCells.filter(c =>
        c.x >= 2 && c.x <= W - 3 && c.y >= 2 && c.y <= H - 3 &&
        Math.hypot(c.x - (W - 1) / 2, c.y - (H - 1) / 2) < W * 0.36
      );
      for (let i = 0; i < bhCount && inner.length > 0; i++) {
        const pick = inner.splice(Math.floor(rng() * inner.length), 1)[0];
        if (blackHoles.some(b => Math.hypot(b.x - pick.x, b.y - pick.y) < 3.5)) continue;
        blackHoles.push(pick);
        bhSet.add(pick.y * W + pick.x);
        mask[pick.y][pick.x] = 0;
      }
    }

    // Satisfying Snake Lengths (mostly medium 6-10 & long wrapping 11-24)
    const maxHeroLen = Math.min(24, Math.max(9, Math.round(W * 0.96)));
    const pickDesiredLen = (isFillPass) => {
      if (isFillPass) return 3 + Math.floor(rng() * 5);
      const r = rng();
      if (r < 0.12) return 4 + Math.floor(rng() * 2);
      if (r < 0.54) return 6 + Math.floor(rng() * 5);
      return 11 + Math.floor(rng() * Math.max(3, maxHeroLen - 10));
    };

    const occ = Array.from({ length: H }, () => Array(W).fill(0));
    const rayHits = Array.from({ length: H }, () => Array(W).fill(0));
    const freeRayHits = Array.from({ length: H }, () => Array(W).fill(0));
    const rayOwners = Array.from({ length: H }, () => Array.from({ length: W }, () => []));
    const arrowRayCells = new Map();
    const freeIds = new Set();

    const getExitRayCells = (cells) => {
      const n = cells.length, h = cells[n - 1], k = cells[n - 2];
      const dx = h.x - k.x, dy = h.y - k.y;
      const ray = [];
      let cx = h.x + dx, cy = h.y + dy;
      while (cx >= 0 && cx < W && cy >= 0 && cy < H) {
        if (bhSet.has(cy * W + cx)) break;
        ray.push({ x: cx, y: cy });
        cx += dx; cy += dy;
      }
      return ray;
    };

    const arrows = [];
    let nextId = 1;

    const commitArrow = (cand, isCurrentlyFree) => {
      // 1. Place cells and lock any currently-free arrows whose exit rays we cross
      const newlyBlocked = new Set();
      for (const c of cand.cells) {
        occ[c.y][c.x] = cand.id;
        for (const ownerId of rayOwners[c.y][c.x]) {
          if (freeIds.has(ownerId)) newlyBlocked.add(ownerId);
        }
      }
      for (const oid of newlyBlocked) {
        freeIds.delete(oid);
        const oldRay = arrowRayCells.get(oid);
        if (oldRay) {
          for (const rc of oldRay) freeRayHits[rc.y][rc.x] = Math.max(0, freeRayHits[rc.y][rc.x] - 1);
        }
      }

      // 2. Register this arrow's own exit ray
      const ray = getExitRayCells(cand.cells);
      arrowRayCells.set(cand.id, ray);
      if (isCurrentlyFree) freeIds.add(cand.id);
      for (const rc of ray) {
        rayHits[rc.y][rc.x]++;
        rayOwners[rc.y][rc.x].push(cand.id);
        if (isCurrentlyFree) freeRayHits[rc.y][rc.x]++;
      }

      arrows.push(cand);
      nextId++;
    };

    const countAdjBlocked = (x, y, fromX, fromY, vis) => {
      let b = 0;
      for (const d of this.DIRS) {
        const ax = x + d.x, ay = y + d.y;
        if (ax === fromX && ay === fromY) continue;
        if (ax < 0 || ax >= W || ay < 0 || ay >= H || !mask[ay][ax] || occ[ay][ax] || vis.has(ay * W + ax)) b++;
      }
      return b;
    };

    const extendPath = (path, vis, targetLen, huntFreeRays) => {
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
          // Straight-run momentum (sleek long bars & clean 90° turns)
          if (lastD) {
            if (same) {
              w *= (straightRun < segTarget) ? 7.2 : 1.65;
            } else {
              if (straightRun === 1) w *= 0.06;
              else if (straightRun >= segTarget) w *= 3.4;
              else w *= 0.55;
            }
          }

          // Wall & neighbor hugging (tight parallel wrapping)
          if (adj === 2) w *= 2.45;
          else if (adj === 1) w *= 1.85;
          else if (adj === 3) w *= (path.length >= targetLen - 2 ? 1.5 : 0.18);

          // Mind-Engine ray trapping: wrap across currently-free arrows to build deep layers
          if (huntFreeRays && freeRayHits[ny][nx] > 0) {
            w *= (1.5 + diff.trapIntensity * 2.2);
          } else if (rayHits[ny][nx] > 0) {
            w *= (1.0 + diff.trapIntensity * 0.55);
          }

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

    const growSnake = (start, targetLen, huntFreeRays) => {
      const path = [start];
      const vis = new Set([start.y * W + start.x]);
      extendPath(path, vis, targetLen, huntFreeRays);
      if (path.length < targetLen) {
        path.reverse();
        extendPath(path, vis, targetLen, huntFreeRays);
      }
      return path;
    };

    const tryPickBestCandidate = (raw, minLen, strictBottleneck) => {
      if (raw.length < minLen) return null;
      const orients = [raw, [...raw].reverse()];
      if (rng() < 0.5) orients.reverse();

      const progress = arrows.length / Math.max(1, targetArrows);
      let bestCand = null, bestScore = -9999;

      for (const base of orients) {
        for (let trim = 0; trim <= 2; trim++) {
          if (base.length - trim < minLen) break;
          const cells = trim === 0 ? base : base.slice(0, base.length - trim);
          if (!this.isSelfClean(cells, bhSet, W, H)) continue;

          const cand = { id: nextId, cells, type: 'normal' };
          const esc = this.canEscapeBasic(cand, occ, bhSet, W, H);
          if (!esc.ok) continue;

          // Count unique currently-free arrows blocked by this candidate
          const blockedFree = new Set();
          let totalRayCellsHit = 0;
          for (const c of cells) {
            if (rayHits[c.y][c.x] > 0) totalRayCellsHit++;
            for (const oid of rayOwners[c.y][c.x]) {
              if (freeIds.has(oid)) blockedFree.add(oid);
            }
          }
          const blocksFreeCount = blockedFree.size;

          // Count empty active cells ahead on this candidate's own exit ray (inward-facing potential)
          const ownRay = getExitRayCells(cells);
          let futureEmptyAhead = 0;
          for (const rc of ownRay) {
            if (mask[rc.y][rc.x] && !occ[rc.y][rc.x]) futureEmptyAhead++;
          }

          // If we already have too many free arrows, skip moves that add another unblockable free arrow
          if (strictBottleneck && freeIds.size >= diff.targetWave0 + 1 && blocksFreeCount === 0 && futureEmptyAhead < 2) {
            continue;
          }

          // Clean straight neck behind arrowhead
          const n = cells.length;
          const hdx = cells[n - 1].x - cells[n - 2].x, hdy = cells[n - 1].y - cells[n - 2].y;
          let headStraight = 1;
          for (let i = n - 2; i >= 1; i--) {
            if (cells[i].x - cells[i - 1].x === hdx && cells[i].y - cells[i - 1].y === hdy) headStraight++;
            else break;
          }

          // Reward blocking free arrows heavily when above targetWave0
          const overFree = freeIds.size - diff.targetWave0;
          const freeLockWeight = overFree >= 0 ? (4.8 + diff.trapIntensity * 5.2) : (1.6 + diff.trapIntensity * 2.2);

          // Reward inward-pointing arrows early/mid board so future arrows can trap them
          const inwardWeight = progress < 0.78 ? (1.2 + diff.trapIntensity * 1.9) : 0.4;
          const inwardScore = futureEmptyAhead === 0
            ? (progress < 0.72 ? -4.2 * diff.trapIntensity : -0.6)
            : Math.min(7, futureEmptyAhead) * 0.65 * inwardWeight;

          const score =
            cells.length * 0.48 +
            blocksFreeCount * freeLockWeight +
            totalRayCellsHit * (0.45 * diff.trapIntensity) +
            inwardScore +
            (headStraight >= 2 ? 1.5 : 0) +
            (esc.viaBH ? 2.2 : 0) +
            rng() * 0.9;

          if (score > bestScore) { bestScore = score; bestCand = cand; }
          break;
        }
      }
      return bestCand;
    };

    const pickStartCell = (allOrdered, ptrRef, preferFreeRays) => {
      // When free openings exceed target, intentionally start on an empty cell inside a free arrow's exit ray
      if (preferFreeRays && freeIds.size >= diff.targetWave0) {
        const rayStarts = [];
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            if (mask[y][x] && !occ[y][x] && freeRayHits[y][x] > 0) rayStarts.push({ x, y, h: freeRayHits[y][x] });
          }
        }
        if (rayStarts.length > 0) {
          // Pick among higher-hit ray intersections with slight randomness
          rayStarts.sort((a, b) => b.h - a.h);
          const pool = Math.min(rayStarts.length, Math.max(4, Math.ceil(rayStarts.length * 0.45)));
          return rayStarts[Math.floor(rng() * pool)];
        }
      }

      for (let tries = 0; tries < 10; tries++) {
        const c = allOrdered[ptrRef.i % allOrdered.length];
        ptrRef.i++;
        if (!occ[c.y][c.x]) return c;
      }
      const free = [];
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) if (mask[y][x] && !occ[y][x]) free.push({ x, y });
      }
      return free.length ? free[Math.floor(rng() * free.length)] : null;
    };

    const cxMid = (W - 1) / 2, cyMid = (H - 1) / 2;
    const allOrdered = activeCells
      .filter(c => mask[c.y][c.x] === 1)
      .sort((a, b) =>
        (Math.hypot(a.x - cxMid, a.y - cyMid) + (rng() - 0.5) * 3.2) -
        (Math.hypot(b.x - cxMid, b.y - cyMid) + (rng() - 0.5) * 3.2)
      );

    // PASS 1: Hero & Long Wrapping Snakes with Free-Ray Interlocking
    const heroMinLen = level <= 2 ? 3 : 4;
    const maxHeroPass = Math.max(W * H * 2.5, targetArrows * 12);
    const ptrRef = { i: 0 };

    for (let att = 0; att < maxHeroPass && arrows.length < targetArrows; att++) {
      const huntRays = arrows.length >= 2 && freeIds.size >= diff.targetWave0 && rng() < (0.55 + diff.trapIntensity * 0.38);
      const start = pickStartCell(allOrdered, ptrRef, huntRays);
      if (!start) break;

      const raw = growSnake(start, pickDesiredLen(false), huntRays);
      const strict = att < maxHeroPass * 0.72;
      const bestCand = tryPickBestCandidate(raw, heroMinLen, strict);
      if (bestCand) commitArrow(bestCand, true);
    }

    // PASS 2: Pocket Fillers (length 3-7) keeping shape silhouette crisp & locking remaining loose ends
    const maxFillPass = Math.max(W * H, targetArrows * 4);
    for (let att = 0; att < maxFillPass && arrows.length < targetArrows; att++) {
      const huntRays = freeIds.size > diff.targetWave0 && rng() < 0.75;
      const start = pickStartCell(allOrdered, ptrRef, huntRays);
      if (!start) break;

      const raw = growSnake(start, pickDesiredLen(true), huntRays);
      const bestCand = tryPickBestCandidate(raw, 3, false);
      if (bestCand) commitArrow(bestCand, true);
    }

    // PASS 3: Final Solver-Verified Safety Fill (only if board still under target)
    let solverChecks = 0;
    while (arrows.length < targetArrows && solverChecks < 26) {
      const free = [];
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) if (mask[y][x] && !occ[y][x]) free.push({ x, y });
      }
      if (free.length < 2) break;
      const start = free[Math.floor(rng() * free.length)];
      const raw = growSnake(start, 3 + Math.floor(rng() * 4), true);
      if (raw.length < 2) { solverChecks++; continue; }

      let added = false;
      for (const cells of [raw, [...raw].reverse()]) {
        if (!this.isSelfClean(cells, bhSet, W, H)) continue;
        const cand = { id: nextId, cells, type: 'normal' };
        solverChecks++;
        const basicOk = this.canEscapeBasic(cand, occ, bhSet, W, H).ok;
        if (basicOk || this.solve([...arrows, cand], bhSet, W, H)) {
          commitArrow(cand, basicOk);
          added = true;
          break;
        }
      }
      if (!added) solverChecks++;
    }

    const sol = this.solve(arrows, bhSet, W, H);
    return { arrows, blackHoles, bhSet, mask, occ, sol };
  },

  scoreBoardQuality(cand, targetArrows, diff) {
    if (!cand || !cand.sol || cand.arrows.length === 0) return -1e9;
    const { wave0Count, maxWave } = cand.sol;
    const countRatio = Math.min(1, cand.arrows.length / Math.max(1, targetArrows));
    const avgLen = cand.arrows.reduce((s, a) => s + a.cells.length, 0) / cand.arrows.length;

    // Penalize too many free arrows at start (makes board too easy) or too few (unfair)
    let wave0Penalty = 0;
    if (wave0Count > diff.targetWave0) {
      wave0Penalty = (wave0Count - diff.targetWave0) * 6.5;
    } else if (wave0Count < diff.targetWave0) {
      wave0Penalty = (diff.targetWave0 - wave0Count) * (wave0Count <= 1 ? 14 : 3.2);
    }

    // Sweet-spot domino depth match
    const depthDiff = Math.abs(maxWave - diff.idealDepth);
    const depthScore = Math.min(maxWave, diff.idealDepth + 4) * 2.2 - depthDiff * 1.4;

    // Reward satisfying snake length & full board silhouette
    const lenScore = Math.min(9.5, avgLen) * 2.6;
    const fillScore = countRatio * 22;

    return fillScore + depthScore + lenScore - wave0Penalty;
  },

  build(level, snapshot) {
    const seedRng = this.mulberry32(snapshot.seed);
    const skill = snapshot.skillSnap;
    const isBoss = level > 1 && level % 10 === 0;
    const diff = this.computeDifficultyProfile(level, skill, isBoss);
    const targetArrows = this.computeTargetArrows(level, skill, isBoss);

    // Extra cell budget so long wrapping arrows have room to flow cleanly
    const avgLenBudget = Math.min(7.5, 5.2 + level * 0.06);
    const neededCells = targetArrows * avgLenBudget;
    let W = Math.max(8, Math.min(28, Math.round(Math.sqrt(neededCells / 0.62))));
    let H = Math.min(30, W + 2);

    let shapeObj = AE.Shapes.getForLevel(level, W, H, seedRng);
    let baseMask = shapeObj.mask;
    const countActive = m => m.reduce((s, row) => s + row.reduce((a, v) => a + v, 0), 0);

    if (countActive(baseMask) < targetArrows * (avgLenBudget * 0.82) && W < 28) {
      W = Math.min(28, W + 4);
      H = Math.min(30, H + 4);
      shapeObj = AE.Shapes.getForLevel(level, W, H, seedRng);
      baseMask = shapeObj.mask;
    }

    const shapeName = shapeObj.name;

    // Best-of-N Deterministic Sweet-Spot Selection (same seed = 100% identical board on retry)
    const attempts = targetArrows >= 75 ? 4 : 5;
    let winner = null, bestQuality = -1e9;

    for (let i = 0; i < attempts; i++) {
      const subSeed = (snapshot.seed ^ Math.imul(i + 1, 0x9E3779B1)) >>> 0;
      const cand = this.generateCandidate(level, W, H, baseMask, targetArrows, skill, isBoss, diff, subSeed);
      const q = this.scoreBoardQuality(cand, targetArrows, diff);
      if (q > bestQuality) {
        bestQuality = q;
        winner = cand;
      }
    }

    const { arrows, blackHoles, bhSet, mask, occ, sol } = winner;
    const effLvl = level + Math.max(0, Math.round(diff.skillNorm * 4));
    const powerRng = this.mulberry32((snapshot.seed ^ 0x517CC1B7) >>> 0);

    AE.Powers.assignToBoard({
      arrows,
      order: sol ? sol.order : arrows.map(a => a.id),
      depthMap: sol ? sol.depthMap : new Map(),
      occ, bhSet, W, H, level, effLvl, skill, isBoss, rng: powerRng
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

    return {
      level,
      W,
      H,
      shapeName,
      isBoss,
      mask,
      arrows,
      blackHoles,
      initialCount: arrows.length,
      difficultyMeta: {
        wave0: sol ? sol.wave0Count : 0,
        maxWave: sol ? sol.maxWave : 0,
        isFlowRelief: diff.isFlowRelief
      }
    };
  }
};

/**
 * Coding Chaos — Multi-Jointed Cyber-Coder & Mech Battle Arena
 * Features:
 *   - Articulated multi-joint skeleton (pelvis, waist, chest, neck, head,
 *     shoulders, elbows, wrists/fists, hips, knees, ankles/boots) for both
 *     robots and the cyber coder.
 *   - 3-phase dynamic combat choreography:
 *       1) Wind-up / anticipation crouch + energy charge
 *       2) Explosive dash + full-extension punch / uppercut / flying kick + motion arc trail
 *       3) Impact recoil, hit-flash, sparks, and guard recovery
 *   - Full KO explosion finale where the losing mech tumbles and lies defeated.
 */

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

function easeInOutQuad(t) {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

/**
 * Computes 2-segment articulated limb joint positions from a root point,
 * upper angle (radians), and lower angle (radians).
 */
function fkLimb(rx, ry, len1, ang1, len2, ang2) {
  const mx = rx + Math.cos(ang1) * len1;
  const my = ry + Math.sin(ang1) * len1;
  const ex = mx + Math.cos(ang2) * len2;
  const ey = my + Math.sin(ang2) * len2;
  return { rx, ry, mx, my, ex, ey };
}

/**
 * Draws a tapered armored segment between (x1, y1) and (x2, y2).
 */
function drawArmoredSegment(ctx, x1, y1, x2, y2, w1, w2, fill, stroke, highlight = null) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  ctx.beginPath();
  ctx.moveTo(x1 + nx * w1, y1 + ny * w1);
  ctx.lineTo(x2 + nx * w2, y2 + ny * w2);
  ctx.lineTo(x2 - nx * w2, y2 - ny * w2);
  ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  if (highlight) {
    ctx.beginPath();
    ctx.moveTo(x1 + nx * (w1 * 0.4), y1 + ny * (w1 * 0.4));
    ctx.lineTo(x2 + nx * (w2 * 0.4), y2 + ny * (w2 * 0.4));
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function drawJointPin(ctx, x, y, r, outerColor, coreColor) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = outerColor;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.48, 0, Math.PI * 2);
  ctx.fillStyle = coreColor;
  ctx.fill();
}

export class BattleArena {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = options.mode || 'idle'; // 'idle' | 'quiz' | 'results'
    this.width = 900;
    this.height = options.height || 200;
    this.time = 0;
    this.rafId = null;
    this.running = false;

    this.goodHp = 100;
    this.evilHp = 100;

    // Active combat move: { kind: 'cross'|'uppercut'|'highkick'|'jumpkick'|'ko', attacker: 'good'|'evil', t, duration, impacted }
    this.action = null;
    this.koWinner = null; // 'good' | 'evil' | null
    this.koTumbleT = 0;
    this.lastMove = null;
    this.beamState = null; // { kind: 'laser'|'orbital', x1, y1, x2, y2, color, coreColor, power }
    this.shake = 0;
    this.hitFlash = 0;
    this.bannerText = '';
    this.bannerColor = '#00e5ff';
    this.bannerTimer = 0;

    this.particles = [];
    this.packets = [];
    this.trails = [];
    this.projectiles = [];
    this.lastFrame = performance.now();

    this.resize();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(rect.width || 860));
    const h = Math.max(150, Math.floor(rect.height || this.height));
    this.width = w;
    this.height = h;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    this.lastFrame = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.update(dt);
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  resetCombat() {
    this.goodHp = 100;
    this.evilHp = 100;
    this.action = null;
    this.koWinner = null;
    this.koTumbleT = 0;
    this.beamState = null;
    this.particles = [];
    this.trails = [];
    this.projectiles = [];
    this.bannerText = '';
    this.bannerTimer = 0;
    this.shake = 0;
    this.hitFlash = 0;
  }

  setHp(goodPct, evilPct) {
    this.goodHp = clamp(goodPct, 0, 100);
    this.evilHp = clamp(evilPct, 0, 100);
  }

  triggerHit(attacker) {
    // 10 distinct regular attacks chosen at random (avoiding immediate back-to-back repeat)
    const regularMoves = [
      'cross',
      'uppercut',
      'highkick',
      'jumpkick',
      'laser',
      'lowsweep',
      'spinblade',
      'shockslam',
      'doublejab',
      'shoulderbash'
    ];
    const pool = regularMoves.filter((m) => m !== this.lastMove);
    const kind = pool[Math.floor(Math.random() * pool.length)];
    this.lastMove = kind;

    this.action = {
      kind,
      attacker,
      t: 0,
      duration: kind === 'laser' || kind === 'spinblade' || kind === 'shockslam' ? 1.15 : 1.05,
      impacted: false,
      fired: false,
      jabSecond: false
    };

    if (attacker === 'good') {
      for (let i = 0; i < 7; i++) {
        this.packets.push({ p: i * 0.07, speed: 1.9 + Math.random() * 0.5, boost: true });
      }
    }
  }

  triggerKO(winner) {
    // 3 special KO-only finisher moves chosen at random at the end of a quiz!
    const koMoves = ['ko-orbital', 'ko-meteor', 'ko-barrage'];
    const kind = koMoves[Math.floor(Math.random() * koMoves.length)];

    this.koWinner = null;
    this.koTumbleT = 0;
    this.beamState = null;
    this.particles = [];
    this.trails = [];
    this.action = {
      kind,
      attacker: winner,
      t: 0,
      duration: 1.95,
      impacted: false,
      barrageHits: 0
    };
    if (winner === 'good') {
      for (let i = 0; i < 12; i++) {
        this.packets.push({ p: i * 0.05, speed: 2.2, boost: true });
      }
    }
  }

  spawnExplosion(x, y, colorA, colorB, count = 42, isMega = false) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (isMega ? 95 : 65) + Math.random() * (isMega ? 250 : 150);
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isMega ? 55 : 25),
        life: 0,
        maxLife: (isMega ? 0.8 : 0.45) + Math.random() * 0.45,
        size: (isMega ? 3.2 : 2) + Math.random() * (isMega ? 5.2 : 3.2),
        color: Math.random() < 0.5 ? colorA : colorB,
        gravity: isMega ? 240 : 160,
        kind: 'spark'
      });
    }
    this.particles.push({
      x,
      y,
      life: 0,
      maxLife: isMega ? 0.8 : 0.42,
      maxR: isMega ? 115 : 58,
      color: colorA,
      kind: 'ring'
    });
    if (isMega) {
      this.particles.push({
        x,
        y,
        life: 0,
        maxLife: 1.0,
        maxR: 150,
        color: '#ffffff',
        kind: 'ring'
      });
    }
  }

  spawnDust(x, y, dir = 1) {
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 2,
        vx: -dir * (30 + Math.random() * 55),
        vy: -12 - Math.random() * 22,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.2,
        size: 3 + Math.random() * 4,
        color: 'rgba(120, 210, 255, 0.35)',
        gravity: 20,
        kind: 'smoke'
      });
    }
  }

  update(dt) {
    this.time += dt;

    if (this.koWinner) {
      this.koTumbleT = Math.min(1, this.koTumbleT + dt * 2.4);
    }

    if (this.koWinner !== 'evil' && Math.random() < dt * 2.8) {
      this.packets.push({ p: 0, speed: 1.0 + Math.random() * 0.35, boost: false });
    }

    // Dynamic sparring loop on Start Screen
    if (this.mode === 'idle' && !this.action && Math.floor(this.time) > 0 && Math.random() < dt * 0.35) {
      const who = Math.random() < 0.62 ? 'good' : 'evil';
      this.triggerHit(who);
    }

    for (let i = this.packets.length - 1; i >= 0; i--) {
      this.packets[i].p += dt * this.packets[i].speed;
      if (this.packets[i].p >= 1) this.packets.splice(i, 1);
    }

    this.beamState = null;

    if (this.action) {
      const prevP = this.action.t / this.action.duration;
      this.action.t += dt;
      const p = this.action.t / this.action.duration;
      const isKo = this.action.kind.startsWith('ko-');
      const impactAt = this.action.kind === 'ko-barrage' ? 0.62 : isKo ? 0.50 : 0.40;
      const { goodX, evilX, groundY } = this.getLayout();
      const isGood = this.action.attacker === 'good';
      const srcX = isGood ? goodX : evilX;
      const targetX = isGood ? evilX - 10 : goodX + 10;
      const targetY = groundY - 56;

      const isRangedKind =
        this.action.kind === 'laser' ||
        this.action.kind === 'ko-orbital' ||
        this.action.kind === 'spinblade' ||
        this.action.kind === 'shockslam';

      // Dash kickoff dust for melee moves
      if (prevP < 0.24 && p >= 0.24 && !isRangedKind) {
        this.spawnDust(srcX, groundY, isGood ? 1 : -1);
      }

      // Fire Plasma Energy Disc (move #7) or Ground Shockwave (move #8)
      if (!this.action.fired && p >= 0.28) {
        if (this.action.kind === 'spinblade') {
          this.action.fired = true;
          this.projectiles.push({
            kind: 'disc',
            x: srcX + (isGood ? 24 : -24),
            y: groundY - 58,
            targetX,
            vx: (targetX - srcX) / (this.action.duration * 0.24),
            rot: 0,
            color: isGood ? '#00e5ff' : '#ff3b6b',
            life: 0,
            maxLife: this.action.duration * 0.26
          });
        } else if (this.action.kind === 'shockslam') {
          this.action.fired = true;
          this.shake = 5;
          this.spawnDust(srcX + (isGood ? 18 : -18), groundY, isGood ? 1 : -1);
          this.projectiles.push({
            kind: 'wave',
            x: srcX + (isGood ? 22 : -22),
            y: groundY - 8,
            targetX,
            vx: (targetX - srcX) / (this.action.duration * 0.24),
            rot: 0,
            color: isGood ? '#00f5a0' : '#ff3b6b',
            life: 0,
            maxLife: this.action.duration * 0.26
          });
        }
      }

      // Twin Rapid Jab (move #9): extra first-hit spark burst right before second punch!
      if (this.action.kind === 'doublejab' && !this.action.jabSecond && p >= 0.30) {
        this.action.jabSecond = true;
        this.shake = 4;
        this.spawnExplosion(
          targetX,
          targetY - 6,
          isGood ? '#00e5ff' : '#ff3b6b',
          isGood ? '#00f5a0' : '#ffbe3b',
          14,
          false
        );
      }

      // Active beam FX for Core Laser Beam (regular #5) and Orbital Ion Cannon (KO #1)
      if (this.action.kind === 'laser' && p >= 0.32 && p <= 0.78) {
        const power = Math.sin(((p - 0.32) / 0.46) * Math.PI);
        this.beamState = {
          kind: 'laser',
          x1: srcX + (isGood ? 14 : -14),
          y1: groundY - 68,
          x2: targetX,
          y2: groundY - 64,
          color: isGood ? '#00e5ff' : '#ff3b6b',
          coreColor: '#ffffff',
          power
        };
      } else if (this.action.kind === 'ko-orbital' && p >= 0.42 && p <= 0.88) {
        const power = Math.sin(((p - 0.42) / 0.46) * Math.PI);
        this.beamState = {
          kind: 'orbital',
          x1: targetX,
          y1: 0,
          x2: targetX,
          y2: groundY,
          color: isGood ? '#00e5ff' : '#ff3b6b',
          coreColor: '#ffffff',
          power
        };
      }

      // Overdrive Finisher Rush (KO #3): rapid combo sparks before final KO!
      if (this.action.kind === 'ko-barrage' && p >= 0.28 && p < 0.60) {
        const stepIdx = Math.floor((p - 0.28) / 0.11);
        if (stepIdx > (this.action.barrageHits || 0)) {
          this.action.barrageHits = stepIdx;
          this.shake = 6;
          this.spawnExplosion(
            targetX + (Math.random() - 0.5) * 18,
            targetY + (Math.random() - 0.5) * 16,
            isGood ? '#00e5ff' : '#ff3b6b',
            isGood ? '#00f5a0' : '#ffbe3b',
            18,
            false
          );
        }
      }

      if (!this.action.impacted && p >= impactAt) {
        this.action.impacted = true;

        if (isKo) {
          this.shake = 18;
          this.hitFlash = 0.4;
          const koNames = {
            'ko-orbital': 'ORBITAL ION CANNON K.O.!',
            'ko-meteor': 'METEOR DIVE SLAM K.O.!',
            'ko-barrage': 'OVERDRIVE RUSH K.O.!'
          };
          if (isGood) {
            this.evilHp = 0;
            this.koWinner = 'good';
            this.koTumbleT = 0;
            this.spawnExplosion(targetX, targetY, '#00e5ff', '#ff9f1c', 75, true);
            this.spawnExplosion(targetX + 14, targetY - 12, '#ff4d79', '#ffffff', 42, true);
            this.bannerText = `⚡ ${koNames[this.action.kind]}`;
            this.bannerColor = '#00f5a0';
            this.bannerTimer = 4.5;
          } else {
            this.goodHp = 0;
            this.koWinner = 'evil';
            this.koTumbleT = 0;
            this.spawnExplosion(targetX, targetY, '#ff4d79', '#ff9f1c', 75, true);
            this.spawnExplosion(targetX - 12, targetY - 12, '#a855f7', '#ffffff', 42, true);
            this.bannerText = `💥 ENEMY ${koNames[this.action.kind]}`;
            this.bannerColor = '#ff4d79';
            this.bannerTimer = 4.5;
          }
        } else {
          this.shake = 8;
          this.hitFlash = 0.16;
          const labels = {
            cross: 'HYPER CROSS PUNCH!',
            uppercut: 'PLASMA UPPERCUT!',
            highkick: 'CYCLONE HIGH KICK!',
            jumpkick: 'FLYING THRUSTER KICK!',
            laser: 'CORE LASER BEAM!',
            lowsweep: 'CYBER LOW SWEEP!',
            spinblade: 'PLASMA ENERGY DISC!',
            shockslam: 'GROUND SHOCKWAVE SLAM!',
            doublejab: 'TWIN RAPID JAB!',
            shoulderbash: 'TURBO SHOULDER RAM!'
          };
          this.spawnExplosion(
            targetX,
            targetY,
            isGood ? '#00e5ff' : '#ff3b6b',
            isGood ? '#00f5a0' : '#ffbe3b',
            30,
            false
          );
          if (this.mode !== 'idle') {
            this.bannerText = isGood ? `⚡ ${labels[this.action.kind]}` : `💥 ENEMY ${labels[this.action.kind]}`;
            this.bannerColor = isGood ? '#00f5a0' : '#ff4d79';
            this.bannerTimer = 1.25;
          }
        }
      }

      if (p >= 1) {
        this.action = null;
      }
    }

    // Ongoing defeat smoke & electrical sparks from downed mech
    if (this.koWinner && this.koTumbleT >= 0.7 && Math.random() < dt * 8) {
      const { goodX, evilX, groundY } = this.getLayout();
      const fx = this.koWinner === 'good' ? evilX + 18 : goodX - 18;
      const fy = groundY - 14;
      this.particles.push({
        x: fx + (Math.random() - 0.5) * 54,
        y: fy,
        vx: (Math.random() - 0.5) * 20,
        vy: -24 - Math.random() * 28,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.5,
        size: 4 + Math.random() * 6,
        color: Math.random() < 0.68 ? 'rgba(130, 155, 190, 0.42)' : '#ffbe3b',
        gravity: -12,
        kind: 'smoke'
      });
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'spark' || p.kind === 'smoke') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.gravity || 0) * dt;
      }
    }

    // Update motion trails
    for (let i = this.trails.length - 1; i >= 0; i--) {
      this.trails[i].life += dt;
      if (this.trails[i].life >= this.trails[i].maxLife) {
        this.trails.splice(i, 1);
      }
    }

    // Update projectiles (Plasma Energy Disc & Ground Shockwave)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life += dt;
      pr.x += pr.vx * dt;
      pr.rot += dt * 22;
      if (pr.life >= pr.maxLife) {
        this.projectiles.splice(i, 1);
      }
    }

    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 1.4);
    if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);
  }

  getLayout() {
    const w = this.width;
    const h = this.height;
    const splitX = Math.round(w * 0.37);
    const groundY = h - 18;
    const arenaW = w - splitX;
    const goodX = splitX + Math.round(arenaW * 0.28);
    const evilX = splitX + Math.round(arenaW * 0.72);
    return { w, h, splitX, groundY, goodX, evilX };
  }

  draw() {
    const ctx = this.ctx;
    const { w, h, splitX, groundY, goodX, evilX } = this.getLayout();

    ctx.save();
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // ---- Background ----
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#020918');
    bgGrad.addColorStop(0.42, '#051432');
    bgGrad.addColorStop(1, '#150622');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial spotlights behind each fighter
    const goodSpot = ctx.createRadialGradient(goodX, groundY - 50, 8, goodX, groundY - 50, 95);
    goodSpot.addColorStop(0, 'rgba(0, 184, 255, 0.16)');
    goodSpot.addColorStop(1, 'transparent');
    ctx.fillStyle = goodSpot;
    ctx.fillRect(splitX, 0, w - splitX, h);

    const evilSpot = ctx.createRadialGradient(evilX, groundY - 50, 8, evilX, groundY - 50, 95);
    evilSpot.addColorStop(0, 'rgba(255, 59, 107, 0.14)');
    evilSpot.addColorStop(1, 'transparent');
    ctx.fillStyle = evilSpot;
    ctx.fillRect(splitX, 0, w - splitX, h);

    // Arena floor & perspective grid
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    for (let gx = splitX + 18; gx < w; gx += 36) {
      ctx.strokeStyle = 'rgba(0, 180, 255, 0.09)';
      ctx.beginPath();
      ctx.moveTo(gx, groundY);
      ctx.lineTo(gx - 18, h);
      ctx.stroke();
    }

    // Glowing vertical split divider
    const divGrad = ctx.createLinearGradient(splitX, 0, splitX, h);
    divGrad.addColorStop(0, 'rgba(0, 229, 255, 0.12)');
    divGrad.addColorStop(0.5, 'rgba(0, 229, 255, 0.8)');
    divGrad.addColorStop(1, 'rgba(0, 229, 255, 0.15)');
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 6);
    ctx.lineTo(splitX, h - 6);
    ctx.stroke();

    // ---- LEFT HALF: ARTICULATED CYBER CODER ----
    const beamStart = this.drawArticulatedCoder(ctx, splitX, groundY);

    // ---- COMPUTE DYNAMIC 3-PHASE POSES ----
    const goodState = this.computeFighterState('good', goodX, evilX);
    const evilState = this.computeFighterState('evil', goodX, evilX);

    // ---- CONTROL SIGNAL BEAM (Monitor -> Good Robot Antenna) ----
    this.drawControlBeam(ctx, beamStart.x, beamStart.y, goodState.x - 4, groundY - 94 + goodState.yOffset);

    // ---- MOTION TRAILS ----
    this.drawTrails(ctx);

    // ---- ARTICULATED ROBOTS ----
    this.drawArticulatedMech(ctx, 'good', goodState, groundY);
    this.drawArticulatedMech(ctx, 'evil', evilState, groundY);

    // ---- ENERGY BEAMS & PROJECTILES ----
    if (this.beamState) {
      this.drawEnergyBeam(ctx, this.beamState);
    }
    this.drawProjectiles(ctx);

    // Brief impact flash overlay
    if (this.hitFlash > 0.01) {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.hitFlash * 0.25})`;
      ctx.fillRect(splitX, 0, w - splitX, h);
    }

    // ---- HUD ----
    if (this.mode !== 'idle') {
      this.drawArenaHud(ctx, splitX, w);
    } else {
      ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = 'rgba(102, 240, 255, 0.8)';
      ctx.textAlign = 'left';
      ctx.fillText('LIVE TERMINAL · CONTROLLING UNIT-01', 12, 17);
      ctx.fillStyle = 'rgba(255, 130, 165, 0.88)';
      ctx.textAlign = 'right';
      ctx.fillText('MECH ARENA · GOOD VS EVIL', w - 12, 17);
    }

    // ---- PARTICLES ----
    this.drawParticles(ctx);

    // ---- ACTION BANNER ----
    if (this.bannerTimer > 0 && this.bannerText) {
      const alpha = Math.min(1, this.bannerTimer * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      const bx = splitX + (w - splitX) / 2;
      const by = 44;
      const tw = ctx.measureText(this.bannerText).width + 24;
      ctx.fillStyle = 'rgba(2, 8, 22, 0.88)';
      ctx.strokeStyle = this.bannerColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - tw / 2, by - 14, tw, 23, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = this.bannerColor;
      ctx.fillText(this.bannerText, bx, by + 2);
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Computes dynamic multi-phase kinematics (position, jump arc, torso lean,
   * attack phase 0..1, hurt recoil, or KO tumble) for either fighter.
   */
  computeFighterState(side, goodBaseX, evilBaseX) {
    const dir = side === 'good' ? 1 : -1;
    const baseX = side === 'good' ? goodBaseX : evilBaseX;
    const oppX = side === 'good' ? evilBaseX : goodBaseX;

    const state = {
      x: baseX,
      yOffset: 0,
      lean: 0,
      pose: 'idle', // 'idle'|'windup'|'strike'|'recover'|'hurt'|'victory'|'defeated'
      move: null,
      strikePower: 0,
      tumble: 0,
      dir
    };

    if (this.koWinner) {
      if (this.koWinner === side) {
        state.pose = 'victory';
      } else {
        state.pose = 'defeated';
        state.tumble = easeOutCubic(this.koTumbleT);
        state.x = baseX - dir * (18 * state.tumble);
      }
      return state;
    }

    if (!this.action) return state;

    const p = clamp(this.action.t / this.action.duration, 0, 1);
    const isAttacker = this.action.attacker === side;
    const move = this.action.kind;
    const gap = Math.abs(oppX - baseX) - 56;

    if (isAttacker) {
      state.move = move;
      const isRanged =
        move === 'laser' ||
        move === 'ko-orbital' ||
        move === 'spinblade' ||
        move === 'shockslam';
      const isJump = move === 'jumpkick';
      const isLow = move === 'lowsweep';
      const isMeteor = move === 'ko-meteor';
      const isBarrage = move === 'ko-barrage';

      if (isMeteor) {
        // KO Special #2: Rocket high into the air, then Meteor Dive Slam!
        if (p < 0.30) {
          const ap = easeOutCubic(p / 0.30);
          state.pose = 'windup';
          state.x = baseX + dir * (gap * 0.35 * ap);
          state.yOffset = -68 * ap;
          state.lean = -0.25 * ap;
          state.strikePower = ap;
        } else if (p < 0.56) {
          const dp = easeInOutQuad((p - 0.30) / 0.26);
          state.pose = 'strike';
          state.x = baseX + dir * (gap * (0.35 + 0.65 * dp));
          state.yOffset = -68 * (1 - dp);
          state.lean = 0.42 * dp;
          state.strikePower = dp;
        } else {
          const rp = easeInOutQuad((p - 0.56) / 0.44);
          state.pose = 'recover';
          state.x = baseX + dir * (gap * (1 - rp));
          state.yOffset = -Math.sin(rp * Math.PI) * 14;
          state.lean = 0.25 * (1 - rp);
          state.strikePower = 1 - rp;
        }
      } else if (isBarrage) {
        // KO Special #3: Overdrive 3-hit combo rush -> mega uppercut!
        if (p < 0.22) {
          const wp = easeInOutQuad(p / 0.22);
          state.pose = 'windup';
          state.x = baseX - dir * (12 * wp);
          state.yOffset = 8 * wp;
          state.lean = -0.24 * wp;
          state.strikePower = wp;
        } else if (p < 0.68) {
          const bp = (p - 0.22) / 0.46;
          state.pose = 'strike';
          state.x = baseX + dir * (gap * Math.min(1, bp * 2.8));
          state.yOffset = bp > 0.72 ? -18 * Math.sin(((bp - 0.72) / 0.28) * Math.PI) : 0;
          state.lean = 0.26;
          state.strikePower = bp;
        } else {
          const rp = easeInOutQuad((p - 0.68) / 0.32);
          state.pose = 'recover';
          state.x = baseX + dir * (gap * (1 - rp));
          state.yOffset = -Math.sin(rp * Math.PI) * 10;
          state.lean = 0.2 * (1 - rp);
          state.strikePower = 1 - rp;
        }
      } else if (isRanged) {
        // Regular #5 (Core Laser Beam) & KO Special #1 (Orbital Ion Cannon)
        if (p < 0.32) {
          const wp = easeInOutQuad(p / 0.32);
          state.pose = 'windup';
          state.x = baseX - dir * (6 * wp);
          state.yOffset = 5 * wp;
          state.lean = -0.18 * wp;
          state.strikePower = wp;
        } else if (p < 0.78) {
          state.pose = 'strike';
          state.x = baseX - dir * 6;
          state.yOffset = 2;
          state.lean = move === 'ko-orbital' ? -0.12 : 0.14;
          state.strikePower = 1;
        } else {
          const rp = easeInOutQuad((p - 0.78) / 0.22);
          state.pose = 'recover';
          state.x = baseX - dir * (6 * (1 - rp));
          state.lean = 0;
          state.strikePower = 1 - rp;
        }
      } else if (p < 0.26) {
        // Phase 1: Anticipation wind-up crouch
        const wp = easeInOutQuad(p / 0.26);
        state.pose = 'windup';
        state.x = baseX - dir * (10 * wp);
        state.yOffset = 7 * wp;
        state.lean = -0.22 * wp;
        state.strikePower = wp;
      } else if (p < 0.52) {
        // Phase 2: Explosive dash & strike!
        const sp = easeOutCubic((p - 0.26) / 0.26);
        state.pose = 'strike';
        state.x = baseX + dir * (gap * sp);
        state.yOffset = isJump
          ? -Math.sin(sp * Math.PI) * 38
          : isLow
            ? 14 * sp
            : -Math.sin(sp * Math.PI) * 6;
        state.lean =
          move === 'uppercut'
            ? -0.1 * sp
            : move === 'shoulderbash'
              ? 0.42 * sp
              : 0.28 * sp;
        state.strikePower = sp;
      } else {
        // Phase 3: Follow-through & hop back to guard
        const rp = easeInOutQuad((p - 0.52) / 0.48);
        state.pose = 'recover';
        state.x = baseX + dir * (gap * (1 - rp));
        state.yOffset = -Math.sin(rp * Math.PI) * (isJump ? 18 : 8);
        state.lean = 0.24 * (1 - rp);
        state.strikePower = 1 - rp;
      }
    } else if (this.action.impacted) {
      // Defender recoil whiplash
      const isKo = move.startsWith('ko-');
      const impactAt = move === 'ko-barrage' ? 0.62 : isKo ? 0.50 : 0.40;
      const hp = clamp((p - impactAt) / (1 - impactAt), 0, 1);
      const recoil = Math.sin(hp * Math.PI);
      state.pose = 'hurt';
      state.x = baseX - dir * (26 * recoil);
      state.yOffset = -Math.sin(hp * Math.PI) * 6;
      state.lean = -0.34 * recoil;
      state.strikePower = recoil;
    }

    return state;
  }

  /**
   * Draws the multi-jointed cyber coder seated at a glowing dual-monitor desk.
   */
  drawArticulatedCoder(ctx, splitX, groundY) {
    const cx = Math.min(splitX * 0.48, 165);
    const deskY = groundY - 40;
    const isBoost = this.action && this.action.attacker === 'good';
    const isHurt = (this.action && this.action.attacker === 'evil' && this.action.impacted) || this.koWinner === 'evil';
    const celebrating = this.koWinner === 'good';
    const slumped = this.koWinner === 'evil';

    const screenColor = isHurt ? '#ff4d79' : isBoost ? '#00f5a0' : '#00e5ff';

    // Ergonomic cyber desk
    ctx.fillStyle = '#091b3e';
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 12, deskY, 108, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Desk legs
    ctx.fillStyle = '#06132d';
    ctx.fillRect(cx - 4, deskY + 7, 6, 33);
    ctx.fillRect(cx + 80, deskY + 7, 6, 33);

    // Main curved code monitor + secondary wireframe monitor
    const monX = cx + 28;
    const monY = deskY - 48;

    // Back monitor (angled)
    ctx.fillStyle = '#040e24';
    ctx.strokeStyle = 'rgba(0, 184, 255, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(monX + 34, monY + 6, 30, 28, 4);
    ctx.fill();
    ctx.stroke();
    // Mini robot status waveform on side monitor
    ctx.strokeStyle = screenColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let sx = 0; sx < 22; sx += 4) {
      const sy = monY + 20 + Math.sin(this.time * 8 + sx) * 5;
      if (sx === 0) ctx.moveTo(monX + 38 + sx, sy);
      else ctx.lineTo(monX + 38 + sx, sy);
    }
    ctx.stroke();

    // Primary code monitor
    ctx.fillStyle = '#030c20';
    ctx.strokeStyle = screenColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(monX, monY, 44, 38, 5);
    ctx.fill();
    ctx.stroke();
    // Stand
    ctx.fillStyle = '#143366';
    ctx.fillRect(monX + 18, monY + 38, 8, 10);
    ctx.fillRect(monX + 10, deskY - 2, 24, 3);

    // Scrolling syntax-highlighted code lines
    const scroll = (this.time * (isBoost ? 38 : 18)) % 6;
    ctx.save();
    ctx.beginPath();
    ctx.rect(monX + 4, monY + 4, 36, 30);
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      const ly = monY + 6 + i * 6 - scroll;
      const lw = 10 + ((i * 11 + Math.floor(this.time * 5)) % 22);
      ctx.fillStyle = i % 3 === 0 ? screenColor : i % 3 === 1 ? '#a855f7' : 'rgba(230, 248, 255, 0.72)';
      ctx.fillRect(monX + 6, ly, lw, 2);
    }
    ctx.restore();

    // Mechanical backlit keyboard
    ctx.fillStyle = '#0e244a';
    ctx.fillRect(cx + 4, deskY - 4, 24, 4);
    ctx.fillStyle = screenColor;
    ctx.fillRect(cx + 6, deskY - 3, 20, 1.6);

    // Cyber gaming chair
    const chairX = cx - 44;
    ctx.strokeStyle = '#193a70';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(chairX + 6, groundY - 2);
    ctx.lineTo(chairX + 16, deskY + 12);
    ctx.lineTo(chairX + 36, deskY + 12);
    ctx.moveTo(chairX + 6, deskY - 34);
    ctx.lineTo(chairX + 14, deskY + 12);
    ctx.stroke();

    // ---- ARTICULATED CODER SKELETON ----
    const hipX = cx - 26;
    const hipY = deskY + 6;
    const breath = Math.sin(this.time * 3.2) * 1.2;
    const leanFwd = isBoost ? 0.16 : slumped ? 0.42 : isHurt ? -0.14 : 0.05;

    // Legs (hip -> knee -> ankle -> shoe)
    const leg = fkLimb(hipX, hipY, 20, 0.12, 22, Math.PI / 2 - 0.15);
    drawArmoredSegment(ctx, leg.rx, leg.ry, leg.mx, leg.my, 5, 4, '#0c234d', '#1e4b8a');
    drawJointPin(ctx, leg.mx, leg.my, 4, '#13356b', '#38bdf8');
    drawArmoredSegment(ctx, leg.mx, leg.my, leg.ex, leg.ey, 4, 3.2, '#0a1c3d', '#1e4b8a');
    // Sneaker
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.roundRect(leg.ex - 3, leg.ey - 2, 13, 5, 2);
    ctx.fill();

    // Spine & Torso (pelvis -> shoulder)
    const spineAngle = -Math.PI / 2 + leanFwd;
    const shoulderX = hipX + Math.cos(spineAngle) * (32 + breath);
    const shoulderY = hipY + Math.sin(spineAngle) * (32 + breath);

    // Back arm (typing)
    const typePhase = this.time * (isBoost ? 28 : 13);
    if (celebrating) {
      const cheerL = fkLimb(shoulderX, shoulderY + 2, 17, -Math.PI * 0.78 + Math.sin(this.time * 10) * 0.12, 16, -Math.PI * 0.55);
      drawArmoredSegment(ctx, cheerL.rx, cheerL.ry, cheerL.mx, cheerL.my, 4.2, 3.5, '#094399', '#00e5ff');
      drawJointPin(ctx, cheerL.mx, cheerL.my, 3.2, '#0d5cc7', '#66f0ff');
      drawArmoredSegment(ctx, cheerL.mx, cheerL.my, cheerL.ex, cheerL.ey, 3.4, 2.8, '#0b52b8', '#00e5ff');
    } else {
      const backArm = fkLimb(shoulderX + 3, shoulderY + 3, 17, 0.72 + Math.sin(typePhase) * 0.08, 17, -0.08 + Math.cos(typePhase) * 0.14);
      drawArmoredSegment(ctx, backArm.rx, backArm.ry, backArm.mx, backArm.my, 4, 3.4, '#07357a', '#1d6bd4');
      drawJointPin(ctx, backArm.mx, backArm.my, 3, '#0b4ca8', '#38bdf8');
      drawArmoredSegment(ctx, backArm.mx, backArm.my, backArm.ex, backArm.ey, 3.2, 2.6, '#094399', '#38bdf8');
    }

    // Hoodie torso
    drawArmoredSegment(ctx, hipX, hipY, shoulderX, shoulderY, 9.5, 11, '#0c4eb0', '#00e5ff', 'rgba(102, 240, 255, 0.55)');

    // Neck + Head
    const neckX = shoulderX + Math.cos(spineAngle) * 7;
    const neckY = shoulderY + Math.sin(spineAngle) * 7;
    drawArmoredSegment(ctx, shoulderX, shoulderY, neckX, neckY, 3.8, 3.5, '#c6e2f7', null);

    const headX = neckX + Math.cos(spineAngle) * 10;
    const headY = neckY + Math.sin(spineAngle) * 10;
    ctx.fillStyle = '#dcefff';
    ctx.beginPath();
    ctx.arc(headX, headY, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Stylized hair cap
    ctx.fillStyle = '#0b1d3a';
    ctx.beginPath();
    ctx.arc(headX - 1, headY - 2, 9.5, Math.PI * 0.9, Math.PI * 2.05);
    ctx.fill();

    // Glowing AR coding visor + headset
    ctx.fillStyle = screenColor;
    ctx.beginPath();
    ctx.roundRect(headX + 2, headY - 3, 8, 4.2, 1.5);
    ctx.fill();
    ctx.strokeStyle = '#0077ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(headX, headY, 10.5, Math.PI * 1.05, Math.PI * 1.9);
    ctx.stroke();

    // Front arm (shoulder -> elbow -> wrist -> hand)
    if (celebrating) {
      const cheerR = fkLimb(shoulderX - 2, shoulderY + 3, 17, -Math.PI * 0.28 - Math.sin(this.time * 10) * 0.12, 16, -Math.PI * 0.45);
      drawArmoredSegment(ctx, cheerR.rx, cheerR.ry, cheerR.mx, cheerR.my, 4.5, 3.6, '#0d5cc7', '#00e5ff');
      drawJointPin(ctx, cheerR.mx, cheerR.my, 3.5, '#0b4ca8', '#00f5a0');
      drawArmoredSegment(ctx, cheerR.mx, cheerR.my, cheerR.ex, cheerR.ey, 3.5, 2.8, '#1070eb', '#00e5ff');
      ctx.fillStyle = '#dcefff';
      ctx.beginPath();
      ctx.arc(cheerR.ex, cheerR.ey, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (slumped) {
      const slumpArm = fkLimb(shoulderX, shoulderY + 3, 16, 1.05, 14, -0.45);
      drawArmoredSegment(ctx, slumpArm.rx, slumpArm.ry, slumpArm.mx, slumpArm.my, 4.4, 3.5, '#0c52b8', '#38bdf8');
      drawJointPin(ctx, slumpArm.mx, slumpArm.my, 3.2, '#0a3e8c', '#38bdf8');
      drawArmoredSegment(ctx, slumpArm.mx, slumpArm.my, slumpArm.ex, slumpArm.ey, 3.4, 2.6, '#0c52b8', '#38bdf8');
    } else {
      const frontArm = fkLimb(shoulderX - 2, shoulderY + 4, 17, 0.88 - Math.sin(typePhase) * 0.09, 18, -0.14 - Math.cos(typePhase) * 0.15);
      drawArmoredSegment(ctx, frontArm.rx, frontArm.ry, frontArm.mx, frontArm.my, 4.5, 3.6, '#0e63d6', '#00e5ff');
      drawJointPin(ctx, frontArm.mx, frontArm.my, 3.4, '#094399', '#00e5ff');
      drawArmoredSegment(ctx, frontArm.mx, frontArm.my, frontArm.ex, frontArm.ey, 3.5, 2.7, '#1377f5', '#66f0ff');
      ctx.fillStyle = '#dcefff';
      ctx.beginPath();
      ctx.arc(frontArm.ex, frontArm.ey, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    return { x: monX + 42, y: monY + 14 };
  }

  drawControlBeam(ctx, x1, y1, x2, y2) {
    if (this.koWinner === 'evil') return;
    const isBoost = this.action && this.action.attacker === 'good';
    const midX = (x1 + x2) / 2;
    const midY = Math.min(y1, y2) - 24;

    ctx.save();
    ctx.strokeStyle = isBoost ? 'rgba(0, 245, 160, 0.6)' : 'rgba(0, 229, 255, 0.3)';
    ctx.lineWidth = isBoost ? 2.4 : 1.3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const pkt of this.packets) {
      const t = pkt.p;
      const inv = 1 - t;
      const px = inv * inv * x1 + 2 * inv * t * midX + t * t * x2;
      const py = inv * inv * y1 + 2 * inv * t * midY + t * t * y2;
      ctx.beginPath();
      ctx.arc(px, py, pkt.boost ? 4.2 : 2.6, 0, Math.PI * 2);
      ctx.fillStyle = pkt.boost ? '#00f5a0' : '#00e5ff';
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Draws an articulated multi-jointed Mech (Good or Evil) with full kinematics:
   * pelvis, waist, chest, shoulder pauldrons, elbows, fists, hips, knees, boots.
   */
  drawArticulatedMech(ctx, side, state, groundY) {
    const isGood = side === 'good';
    const dir = state.dir; // +1 faces right, -1 faces left
    const defeated = state.pose === 'defeated';

    const pal = isGood
      ? {
          armorDark: defeated ? '#142640' : '#072454',
          armorMid: defeated ? '#1d375c' : '#0c4fb5',
          armorLight: defeated ? '#2a4a75' : '#1b7cff',
          glow: defeated ? '#48688f' : '#00e5ff',
          energy: '#00f5a0',
          joint: '#041430'
        }
      : {
          armorDark: defeated ? '#2c1724' : '#26081d',
          armorMid: defeated ? '#422033' : '#570e36',
          armorLight: defeated ? '#592c44' : '#8c174f',
          glow: defeated ? '#734457' : '#ff3b6b',
          energy: '#ffbe3b',
          joint: '#170412'
        };

    // Ground shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(state.x, groundY, defeated ? 38 : 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    const bob = defeated ? 0 : Math.sin(this.time * 5.6 + (isGood ? 0 : 1.5)) * 2.6;

    // Position pelvis in local facing space (mirror X for Evil Mech so angles stay symmetric!)
    if (defeated) {
      const fallAngle = -Math.PI / 2 * state.tumble;
      const fallY = lerp(groundY - 46, groundY - 12, state.tumble);
      ctx.translate(state.x, fallY);
      ctx.scale(dir, 1);
      ctx.rotate(fallAngle);
    } else {
      ctx.translate(state.x, groundY - 46 + state.yOffset + bob);
      ctx.scale(dir, 1);
    }

    // ---- JOINT ANGLES (in local space where +X is forward, +Y is down) ----
    const t = this.time;
    const p = state.strikePower;

    // Default martial-arts fighting stance
    let torsoAngle = -Math.PI / 2 + 0.08 + state.lean;
    let backHip = 2.05 + Math.sin(t * 4) * 0.04;
    let backKnee = 1.62;
    let frontHip = 1.15 - Math.sin(t * 4) * 0.04;
    let frontKnee = 1.52;

    let backSh = 0.85 + Math.sin(t * 5.6) * 0.08;
    let backElb = -0.55;
    let frontSh = 1.15 - Math.sin(t * 5.6) * 0.08;
    let frontElb = -0.75;

    let strikeGlowFist = false;
    let strikeGlowFoot = false;

    if (state.pose === 'windup') {
      if (state.move === 'laser') {
        // Open chest wide to charge Core Laser Beam
        frontSh = 2.35;
        frontElb = 1.65;
        backSh = 2.55;
        backElb = 1.9;
        frontHip = 0.95;
        frontKnee = 1.65;
      } else if (state.move === 'ko-orbital') {
        // Raise both arms skyward summoning the Orbital Ion Cannon
        frontSh = -1.25;
        frontElb = -1.55;
        backSh = -1.95;
        backElb = -1.6;
      } else if (state.move === 'ko-meteor') {
        // Airborne comet dive charge
        frontSh = -2.2;
        frontElb = -1.4;
        backSh = -2.4;
        backElb = -1.6;
        frontHip = 0.6;
        frontKnee = 2.1;
        backHip = 1.8;
        backKnee = 2.6;
      } else if (state.move === 'shockslam') {
        // Wind-up: raise both fists high before slamming the ground!
        frontSh = -1.35;
        frontElb = -1.55;
        backSh = -1.8;
        backElb = -1.6;
      } else if (state.move === 'spinblade') {
        // Wind-up: pull throwing arm across chest
        frontSh = 2.4;
        frontElb = 1.9;
      } else if (state.move === 'shoulderbash') {
        // Wind-up: crouch forward with arms tucked tight
        frontSh = 1.65;
        frontElb = 0.35;
        backSh = 2.2;
        backElb = 1.5;
        frontHip = 0.9;
        frontKnee = 1.85;
      } else if (state.move === 'highkick' || state.move === 'jumpkick' || state.move === 'lowsweep') {
        // Coil front leg up & pull arms back for huge kick!
        frontHip = 0.25 - p * 0.35;
        frontKnee = 2.25;
        backHip = 1.95;
        backKnee = 1.35;
        frontSh = 1.65;
        frontElb = 0.2;
        backSh = 2.2;
        backElb = 1.4;
      } else {
        // Cock front/back fist far behind shoulder for punch/uppercut/barrage
        frontSh = 2.55;
        frontElb = 1.85;
        backSh = 0.6;
        backElb = -0.8;
        frontHip = 1.0;
        frontKnee = 1.72;
      }
    } else if (state.pose === 'strike') {
      if (state.move === 'cross') {
        // Full-extension power cross punch!
        frontSh = -0.06;
        frontElb = -0.02;
        backSh = 2.1;
        backElb = 1.1;
        frontHip = 0.92;
        frontKnee = 1.48;
        backHip = 2.25;
        backKnee = 2.05;
        strikeGlowFist = true;
      } else if (state.move === 'uppercut') {
        // Rising plasma uppercut!
        frontSh = -0.65;
        frontElb = -1.25;
        backSh = 1.9;
        backElb = 1.0;
        frontHip = 1.05;
        frontKnee = 1.35;
        strikeGlowFist = true;
      } else if (state.move === 'laser') {
        // Brace stance firing Core Laser Beam
        frontSh = 2.15;
        frontElb = 1.4;
        backSh = 2.4;
        backElb = 1.8;
        frontHip = 0.95;
        frontKnee = 1.55;
      } else if (state.move === 'ko-orbital') {
        // Command pose pointing toward target as Orbital Beam strikes!
        frontSh = -0.15;
        frontElb = -0.1;
        backSh = -1.8;
        backElb = -1.5;
        strikeGlowFist = true;
      } else if (state.move === 'ko-meteor') {
        // Double-fist Meteor Dive Slam downward!
        frontSh = 0.35;
        frontElb = 0.45;
        backSh = 0.25;
        backElb = 0.35;
        frontHip = 0.85;
        frontKnee = 1.95;
        strikeGlowFist = true;
      } else if (state.move === 'ko-barrage') {
        // Rapid alternating combo: punch -> kick -> mega uppercut!
        const phase = Math.floor(p * 6) % 3;
        if (phase === 0) {
          frontSh = -0.08; frontElb = -0.04; strikeGlowFist = true;
        } else if (phase === 1) {
          torsoAngle = -Math.PI / 2 - 0.25;
          frontHip = -0.28; frontKnee = -0.2; strikeGlowFoot = true;
        } else {
          frontSh = -0.7; frontElb = -1.3; strikeGlowFist = true;
        }
      } else if (state.move === 'lowsweep') {
        // Drop low & sweep front armored leg flat across the floor!
        torsoAngle = -Math.PI / 2 - 0.15;
        frontHip = 0.28;
        frontKnee = 0.18;
        backHip = 2.1;
        backKnee = 2.7;
        frontSh = 1.4;
        frontElb = 0.8;
        strikeGlowFoot = true;
      } else if (state.move === 'spinblade') {
        // Wide follow-through throw pose!
        frontSh = -0.1;
        frontElb = -0.05;
        backSh = 2.5;
        backElb = 1.9;
        strikeGlowFist = true;
      } else if (state.move === 'shockslam') {
        // Both fists slammed down into the arena floor!
        torsoAngle = -Math.PI / 2 + 0.48;
        frontSh = 0.82;
        frontElb = 0.92;
        backSh = 0.95;
        backElb = 1.05;
        frontHip = 0.95;
        frontKnee = 1.85;
        strikeGlowFist = true;
      } else if (state.move === 'doublejab') {
        // Snappy alternating 1-2 twin punch!
        const second = p > 0.5;
        if (second) {
          frontSh = -0.06; frontElb = -0.02;
          backSh = 1.8; backElb = 0.9;
        } else {
          backSh = -0.08; backElb = -0.04;
          frontSh = 1.6; frontElb = 0.4;
        }
        strikeGlowFist = true;
      } else if (state.move === 'shoulderbash') {
        // Armored shoulder charge forward!
        torsoAngle = -Math.PI / 2 + 0.45;
        frontSh = 1.45;
        frontElb = 0.15;
        backSh = 2.4;
        backElb = 1.9;
        frontHip = 0.85;
        frontKnee = 1.5;
        backHip = 2.35;
        backKnee = 2.25;
        strikeGlowFist = true;
      } else if (state.move === 'highkick' || state.move === 'jumpkick') {
        // Explosive extended high/flying kick!
        torsoAngle = -Math.PI / 2 - 0.32;
        frontHip = -0.32;
        frontKnee = -0.25;
        backHip = state.move === 'highkick' ? 1.65 : 2.15;
        backKnee = state.move === 'highkick' ? 1.55 : 2.65;
        frontSh = 1.85;
        frontElb = 0.9;
        backSh = 2.4;
        backElb = 1.7;
        strikeGlowFoot = true;
      }
    } else if (state.pose === 'hurt') {
      frontSh = -0.45;
      frontElb = -0.9;
      backSh = 2.4;
      backElb = 1.6;
      frontHip = 1.28;
      frontKnee = 1.75;
    } else if (state.pose === 'victory') {
      const cheer = Math.sin(t * 9) * 0.16;
      frontSh = -1.1 + cheer;
      frontElb = -1.55 + cheer;
      backSh = -2.0 - cheer;
      backElb = -1.65 - cheer;
    } else if (defeated) {
      frontSh = 0.4;
      frontElb = 0.95;
      backSh = 2.4;
      backElb = 1.9;
      frontHip = 1.35;
      frontKnee = 1.85;
      backHip = 1.75;
      backKnee = 1.45;
    }

    // ---- TORSO KINEMATICS ----
    const pelvisX = 0;
    const pelvisY = 0;
    const chestX = pelvisX + Math.cos(torsoAngle) * 28;
    const chestY = pelvisY + Math.sin(torsoAngle) * 28;
    const neckX = chestX + Math.cos(torsoAngle) * 8;
    const neckY = chestY + Math.sin(torsoAngle) * 8;

    // ---- 1. BACK LEG (hip -> knee -> ankle -> boot) ----
    const bLeg = fkLimb(pelvisX - 4, pelvisY + 4, 21, backHip, 21, backKnee);
    drawArmoredSegment(ctx, bLeg.rx, bLeg.ry, bLeg.mx, bLeg.my, 5.5, 4.5, pal.armorDark, pal.glow);
    drawJointPin(ctx, bLeg.mx, bLeg.my, 4.2, pal.joint, pal.glow);
    drawArmoredSegment(ctx, bLeg.mx, bLeg.my, bLeg.ex, bLeg.ey, 4.6, 3.8, pal.armorDark, pal.glow);
    // Boot
    ctx.fillStyle = pal.armorMid;
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bLeg.ex - 5, bLeg.ey - 2, 15, 6, 2);
    ctx.fill();
    ctx.stroke();

    // ---- 2. BACK ARM (shoulder -> elbow -> gauntlet) ----
    const bArm = fkLimb(chestX - 4, chestY + 2, 18, backSh, 18, backElb);
    drawArmoredSegment(ctx, bArm.rx, bArm.ry, bArm.mx, bArm.my, 4.6, 3.8, pal.armorDark, pal.glow);
    drawJointPin(ctx, bArm.mx, bArm.my, 3.8, pal.joint, pal.glow);
    drawArmoredSegment(ctx, bArm.mx, bArm.my, bArm.ex, bArm.ey, 4.2, 3.6, pal.armorMid, pal.glow);
    drawJointPin(ctx, bArm.ex, bArm.ey, 4.5, pal.armorLight, pal.glow);

    // ---- 3. PELVIS, WAIST PISTON & SCULPTED CHEST ARMOR ----
    // Waist hydraulic core
    drawArmoredSegment(ctx, pelvisX, pelvisY, chestX, chestY, 7.5, 11.5, pal.armorDark, pal.glow);
    // Pelvis plate
    ctx.fillStyle = pal.armorMid;
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(pelvisX - 11, pelvisY - 4, 22, 11, 4);
    ctx.fill();
    ctx.stroke();

    // Sculpted chest plate
    ctx.save();
    ctx.translate(chestX, chestY);
    ctx.rotate(torsoAngle + Math.PI / 2);
    ctx.fillStyle = pal.armorMid;
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (isGood) {
      ctx.moveTo(-16, -8);
      ctx.lineTo(16, -8);
      ctx.lineTo(13, 14);
      ctx.lineTo(-13, 14);
    } else {
      // Spiky angular villain chest
      ctx.moveTo(-21, -10);
      ctx.lineTo(-12, -16);
      ctx.lineTo(12, -16);
      ctx.lineTo(21, -10);
      ctx.lineTo(14, 15);
      ctx.lineTo(-14, 15);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Reactor Core
    ctx.beginPath();
    if (isGood) {
      ctx.arc(2, 2, 5.5, 0, Math.PI * 2);
    } else {
      ctx.moveTo(2, -4);
      ctx.lineTo(8, 2);
      ctx.lineTo(2, 8);
      ctx.lineTo(-4, 2);
      ctx.closePath();
    }
    ctx.fillStyle = defeated ? '#2d3b52' : pal.glow;
    ctx.fill();
    ctx.restore();

    // ---- 4. NECK & HEAD ----
    drawArmoredSegment(ctx, chestX, chestY, neckX, neckY, 4.2, 3.6, pal.joint, pal.glow);
    ctx.save();
    ctx.translate(neckX, neckY - 7);
    ctx.rotate((torsoAngle + Math.PI / 2) * 0.5);

    ctx.fillStyle = pal.armorMid;
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-12, -10, 24, 18, isGood ? 6 : 3);
    ctx.fill();
    ctx.stroke();

    if (isGood) {
      // Signal receiver antenna
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(-6, -20);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-6, -21, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = defeated ? '#475569' : '#00f5a0';
      ctx.fill();
    } else {
      // Villain horns
      ctx.fillStyle = pal.glow;
      ctx.beginPath();
      ctx.moveTo(-9, -10); ctx.lineTo(-15, -21); ctx.lineTo(-3, -10);
      ctx.moveTo(7, -10); ctx.lineTo(14, -20); ctx.lineTo(2, -10);
      ctx.fill();
    }

    // Visor / Eyes
    if (defeated) {
      ctx.strokeStyle = isGood ? '#ff4d79' : '#ffbe3b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -4); ctx.lineTo(6, 2);
      ctx.moveTo(6, -4); ctx.lineTo(0, 2);
      ctx.stroke();
    } else if (isGood) {
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.roundRect(-2, -4, 13, 5.5, 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -3, 5, 2.5);
    } else {
      ctx.fillStyle = '#ff2a5f';
      ctx.beginPath();
      ctx.moveTo(-1, -5);
      ctx.lineTo(11, -2);
      ctx.lineTo(10, 2);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // ---- 5. FRONT LEG (hip -> knee -> ankle -> thruster boot) ----
    const fLeg = fkLimb(pelvisX + 4, pelvisY + 4, 22, frontHip, 22, frontKnee);
    drawArmoredSegment(ctx, fLeg.rx, fLeg.ry, fLeg.mx, fLeg.my, 6, 4.8, pal.armorMid, pal.glow, 'rgba(255,255,255,0.22)');
    drawJointPin(ctx, fLeg.mx, fLeg.my, 4.5, pal.joint, pal.glow);
    drawArmoredSegment(ctx, fLeg.mx, fLeg.my, fLeg.ex, fLeg.ey, 5, 4, pal.armorLight, pal.glow);

    // Thruster Boot
    ctx.fillStyle = strikeGlowFoot ? pal.energy : pal.armorMid;
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(fLeg.ex - 5, fLeg.ey - 3, 16, 7, 2.5);
    ctx.fill();
    ctx.stroke();

    if (strikeGlowFoot) {
      // Glowing energy kick impact flare & motion trail
      ctx.beginPath();
      ctx.arc(fLeg.ex + 6, fLeg.ey, 11, 0, Math.PI * 2);
      ctx.fillStyle = isGood ? 'rgba(0, 245, 160, 0.35)' : 'rgba(255, 59, 107, 0.4)';
      ctx.fill();
      this.trails.push({
        x: state.x + dir * (fLeg.ex + 6),
        y: groundY - 46 + state.yOffset + bob + fLeg.ey,
        r: 9,
        color: isGood ? '#00e5ff' : '#ff3b6b',
        life: 0,
        maxLife: 0.16
      });
    }

    // ---- 6. FRONT ARM (shoulder pauldron -> bicep -> elbow -> gauntlet -> fist) ----
    const fArm = fkLimb(chestX + 2, chestY + 2, 19, frontSh, 19, frontElb);
    drawArmoredSegment(ctx, fArm.rx, fArm.ry, fArm.mx, fArm.my, 5.2, 4.2, pal.armorMid, pal.glow, 'rgba(255,255,255,0.22)');
    drawJointPin(ctx, fArm.mx, fArm.my, 4.2, pal.joint, pal.glow);
    drawArmoredSegment(ctx, fArm.mx, fArm.my, fArm.ex, fArm.ey, 4.8, 4.0, pal.armorLight, pal.glow);

    // Shoulder Pauldron cap
    drawJointPin(ctx, fArm.rx, fArm.ry, 6.2, pal.armorLight, pal.glow);

    // Articulated Fist / Gauntlet
    ctx.beginPath();
    ctx.arc(fArm.ex, fArm.ey, strikeGlowFist ? 7 : 5.2, 0, Math.PI * 2);
    ctx.fillStyle = strikeGlowFist ? pal.energy : pal.armorLight;
    ctx.fill();
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (strikeGlowFist) {
      ctx.beginPath();
      ctx.arc(fArm.ex, fArm.ey, 12, 0, Math.PI * 2);
      ctx.fillStyle = isGood ? 'rgba(0, 245, 160, 0.35)' : 'rgba(255, 59, 107, 0.4)';
      ctx.fill();
      this.trails.push({
        x: state.x + dir * fArm.ex,
        y: groundY - 46 + state.yOffset + bob + fArm.ey,
        r: 9,
        color: isGood ? '#00f5a0' : '#ff3b6b',
        life: 0,
        maxLife: 0.16
      });
    }

    ctx.restore();
  }

  drawEnergyBeam(ctx, beam) {
    const p = clamp(beam.power, 0, 1);
    const outerW = (beam.kind === 'orbital' ? 38 : 16) * p;
    const innerW = (beam.kind === 'orbital' ? 16 : 6) * p;
    if (outerW < 1) return;

    ctx.save();
    ctx.lineCap = 'round';
    // Outer plasma glow
    ctx.strokeStyle = beam.color;
    ctx.globalAlpha = 0.38 * p;
    ctx.lineWidth = outerW * 1.4;
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();

    // Mid beam
    ctx.globalAlpha = 0.85 * p;
    ctx.lineWidth = outerW * 0.72;
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();

    // White-hot core
    ctx.strokeStyle = beam.coreColor;
    ctx.globalAlpha = 0.95 * p;
    ctx.lineWidth = innerW;
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();

    // Impact bloom
    ctx.fillStyle = beam.color;
    ctx.globalAlpha = 0.55 * p;
    ctx.beginPath();
    ctx.arc(beam.x2, beam.y2, outerW * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawProjectiles(ctx) {
    for (const pr of this.projectiles) {
      ctx.save();
      if (pr.kind === 'disc') {
        ctx.translate(pr.x, pr.y);
        ctx.rotate(pr.rot);
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.stroke();
        // Spinning plasma blades
        for (let b = 0; b < 4; b++) {
          const a = (b * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
          ctx.lineTo(Math.cos(a + 0.35) * 16, Math.sin(a + 0.35) * 16);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'wave') {
        // Surging ground shockwave crescent
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y + 4, 18, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y + 6, 12, Math.PI * 1.2, Math.PI * 1.8);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawTrails(ctx) {
    for (const tr of this.trails) {
      const alpha = Math.max(0, 1 - tr.life / tr.maxLife) * 0.45;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = tr.color;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, tr.r * (1 - tr.life / tr.maxLife * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawArenaHud(ctx, splitX, w) {
    const pad = 14;
    const arenaW = w - splitX;
    const barW = Math.min(148, Math.floor((arenaW - 56) / 2));
    const barH = 8;
    const y = 20;

    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(102, 240, 255, 0.8)';
    ctx.textAlign = 'left';
    ctx.fillText('PLAYER TERMINAL', 12, 17);

    // Good Mech HP
    const gx = splitX + pad;
    ctx.fillStyle = '#66f0ff';
    ctx.fillText('GOOD MECH · UNIT-01', gx, y - 5);
    ctx.fillStyle = 'rgba(0, 119, 255, 0.25)';
    ctx.fillRect(gx, y, barW, barH);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(gx, y, (this.goodHp / 100) * barW, barH);

    // Evil Mech HP
    const ex = w - pad - barW;
    ctx.fillStyle = '#ff809f';
    ctx.textAlign = 'right';
    ctx.fillText('EVIL MECH · VEX-9', w - pad, y - 5);
    ctx.fillStyle = 'rgba(255, 77, 121, 0.22)';
    ctx.fillRect(ex, y, barW, barH);
    const evilFill = (this.evilHp / 100) * barW;
    ctx.fillStyle = '#ff3b6b';
    ctx.fillRect(ex + (barW - evilFill), y, evilFill, barH);
  }

  drawParticles(ctx) {
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3 * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8 + t * p.maxR, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.kind === 'smoke' ? 1 + t : 1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

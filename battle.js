/**
 * Coding Chaos — Cyber-Coder & Robot Battle Arena Canvas Engine
 * Split-screen animation:
 *   Left (~38%): Cyber coder typing on glowing monitors, beaming cyan control signals.
 *   Right (~62%): Good Robot (cyan, coder-controlled) vs Evil Robot (crimson/violet).
 *
 * Modes & Triggers:
 *   - 'idle' (Start screen): Coder types, signals flow, robots spar/bob dynamically.
 *   - 'quiz' (Above question): Idle stance + triggerHit('good' | 'evil') for big punch/kick!
 *   - 'ko-good' (Results >= 50%): Good robot delivers mega KO -> Evil robot explodes & lies defeated!
 *   - 'ko-evil' (Results < 50%): Evil robot delivers mega KO -> Good robot explodes & lies defeated!
 */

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

    // Active combat action state
    this.action = null; // { kind: 'punch'|'kick'|'ko', attacker: 'good'|'evil', t: 0, duration: 1.0, impacted: false }
    this.koWinner = null; // 'good' | 'evil' | null
    this.hitToggle = false;
    this.shake = 0;
    this.bannerText = '';
    this.bannerColor = '#00e5ff';
    this.bannerTimer = 0;

    // Particles (sparks, explosions, smoke, code packets)
    this.particles = [];
    this.packets = [];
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
    this.particles = [];
    this.bannerText = '';
    this.bannerTimer = 0;
    this.shake = 0;
  }

  setHp(goodPct, evilPct) {
    this.goodHp = Math.max(0, Math.min(100, goodPct));
    this.evilHp = Math.max(0, Math.min(100, evilPct));
  }

  triggerHit(attacker) {
    this.hitToggle = !this.hitToggle;
    const kind = this.hitToggle ? 'punch' : 'kick';
    this.action = {
      kind,
      attacker,
      t: 0,
      duration: 0.95,
      impacted: false
    };
    // Burst of control data packets from coder when good robot attacks
    if (attacker === 'good') {
      for (let i = 0; i < 6; i++) {
        this.packets.push({ p: i * 0.08, speed: 1.7 + Math.random() * 0.5, boost: true });
      }
    }
  }

  triggerKO(winner) {
    this.koWinner = null;
    this.particles = [];
    this.action = {
      kind: 'ko',
      attacker: winner,
      t: 0,
      duration: 1.55,
      impacted: false
    };
    if (winner === 'good') {
      for (let i = 0; i < 10; i++) {
        this.packets.push({ p: i * 0.06, speed: 2.0, boost: true });
      }
    }
  }

  spawnExplosion(x, y, colorA, colorB, count = 42, isMega = false) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (isMega ? 90 : 55) + Math.random() * (isMega ? 240 : 140);
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isMega ? 45 : 20),
        life: 0,
        maxLife: (isMega ? 0.75 : 0.45) + Math.random() * 0.45,
        size: (isMega ? 3.5 : 2) + Math.random() * (isMega ? 5.5 : 3),
        color: Math.random() < 0.5 ? colorA : colorB,
        gravity: isMega ? 220 : 140,
        kind: 'spark'
      });
    }
    // Shockwave ring
    this.particles.push({
      x,
      y,
      life: 0,
      maxLife: isMega ? 0.75 : 0.42,
      maxR: isMega ? 105 : 54,
      color: colorA,
      kind: 'ring'
    });
    if (isMega) {
      this.particles.push({
        x,
        y,
        life: 0,
        maxLife: 0.95,
        maxR: 135,
        color: '#ffffff',
        kind: 'ring'
      });
    }
  }

  update(dt) {
    this.time += dt;

    // Periodic ambient signal packets from coder to good robot
    if (this.koWinner !== 'evil' && Math.random() < dt * 2.6) {
      this.packets.push({ p: 0, speed: 0.95 + Math.random() * 0.35, boost: false });
    }

    // Idle mode occasional light sparring preview on Start Screen
    if (this.mode === 'idle' && !this.action && Math.floor(this.time) > 0 && Math.random() < dt * 0.28) {
      const who = Math.random() < 0.62 ? 'good' : 'evil';
      this.triggerHit(who);
    }

    // Update signal packets
    for (let i = this.packets.length - 1; i >= 0; i--) {
      this.packets[i].p += dt * this.packets[i].speed;
      if (this.packets[i].p >= 1) this.packets.splice(i, 1);
    }

    // Update combat action
    if (this.action) {
      this.action.t += dt;
      const progress = this.action.t / this.action.duration;
      const impactAt = this.action.kind === 'ko' ? 0.48 : 0.42;

      if (!this.action.impacted && progress >= impactAt) {
        this.action.impacted = true;
        const { goodX, evilX, groundY } = this.getLayout();
        const targetX = this.action.attacker === 'good' ? evilX - 10 : goodX + 10;
        const targetY = groundY - 46;

        if (this.action.kind === 'ko') {
          this.shake = 14;
          if (this.action.attacker === 'good') {
            this.evilHp = 0;
            this.koWinner = 'good';
            this.spawnExplosion(targetX, targetY, '#00e5ff', '#ff9f1c', 65, true);
            this.spawnExplosion(targetX + 12, targetY - 10, '#ff4d79', '#ffffff', 35, true);
            this.bannerText = 'K.O.! EVIL MECH DEFEATED!';
            this.bannerColor = '#00f5a0';
            this.bannerTimer = 4.0;
          } else {
            this.goodHp = 0;
            this.koWinner = 'evil';
            this.spawnExplosion(targetX, targetY, '#ff4d79', '#ff9f1c', 65, true);
            this.spawnExplosion(targetX - 10, targetY - 10, '#a855f7', '#ffffff', 35, true);
            this.bannerText = 'K.O.! SYSTEM OVERRUN!';
            this.bannerColor = '#ff4d79';
            this.bannerTimer = 4.0;
          }
        } else {
          this.shake = 7;
          const isGood = this.action.attacker === 'good';
          const moveLabel = this.action.kind === 'punch' ? 'CYBER PUNCH!' : 'POWER KICK!';
          this.spawnExplosion(
            targetX,
            targetY,
            isGood ? '#00e5ff' : '#ff4d79',
            isGood ? '#00f5a0' : '#ffbe3b',
            26,
            false
          );
          if (this.mode !== 'idle') {
            this.bannerText = isGood ? `⚡ ${moveLabel}` : `💥 ENEMY ${moveLabel}`;
            this.bannerColor = isGood ? '#00f5a0' : '#ff4d79';
            this.bannerTimer = 1.2;
          }
        }
      }

      if (progress >= 1) {
        this.action = null;
      }
    }

    // Ongoing defeat smoke & sparks when a robot is knocked down
    if (this.koWinner && Math.random() < dt * 7) {
      const { goodX, evilX, groundY } = this.getLayout();
      const fx = this.koWinner === 'good' ? evilX + 10 : goodX - 10;
      const fy = groundY - 12;
      this.particles.push({
        x: fx + (Math.random() - 0.5) * 44,
        y: fy,
        vx: (Math.random() - 0.5) * 18,
        vy: -22 - Math.random() * 26,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.5,
        size: 4 + Math.random() * 6,
        color: Math.random() < 0.7 ? 'rgba(130, 155, 190, 0.42)' : '#ffbe3b',
        gravity: -10,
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

    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 28);
    }
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    }
  }

  getLayout() {
    const w = this.width;
    const h = this.height;
    const splitX = Math.round(w * 0.37);
    const groundY = h - 22;
    const arenaW = w - splitX;
    const goodX = splitX + Math.round(arenaW * 0.3);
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
    bgGrad.addColorStop(0, '#030b1d');
    bgGrad.addColorStop(0.5, '#061534');
    bgGrad.addColorStop(1, '#120722');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle cyber grid on right arena floor
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    for (let gx = splitX + 20; gx < w; gx += 38) {
      ctx.strokeStyle = 'rgba(0, 180, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(gx, groundY);
      ctx.lineTo(gx - 18, h);
      ctx.stroke();
    }

    // Glowing vertical split divider
    const divGrad = ctx.createLinearGradient(splitX, 0, splitX, h);
    divGrad.addColorStop(0, 'rgba(0, 229, 255, 0.1)');
    divGrad.addColorStop(0.5, 'rgba(0, 229, 255, 0.75)');
    divGrad.addColorStop(1, 'rgba(0, 229, 255, 0.15)');
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 6);
    ctx.lineTo(splitX, h - 6);
    ctx.stroke();

    // ---- LEFT HALF: CYBER CODER AT DESK ----
    this.drawCoderStation(ctx, splitX, groundY);

    // ---- CONTROL LINK BEAM (Coder Monitor -> Good Robot) ----
    this.drawControlBeam(ctx, splitX - 24, groundY - 64, goodX - 8, groundY - 76);

    // ---- RIGHT HALF: ROBOTS ----
    let goodOffsetX = 0;
    let evilOffsetX = 0;
    let goodPose = 'idle';
    let evilPose = 'idle';

    if (this.koWinner === 'good') {
      goodPose = 'victory';
      evilPose = 'defeated';
    } else if (this.koWinner === 'evil') {
      goodPose = 'defeated';
      evilPose = 'victory';
    } else if (this.action) {
      const p = this.action.t / this.action.duration;
      const dist = Math.max(40, evilX - goodX - 52);
      const lunge = p < 0.45 ? Math.sin((p / 0.45) * (Math.PI / 2)) : Math.max(0, 1 - (p - 0.45) / 0.55);

      if (this.action.attacker === 'good') {
        goodOffsetX = lunge * dist;
        goodPose = this.action.kind === 'kick' ? 'kick' : 'punch';
        if (this.action.impacted) {
          evilPose = 'hurt';
          evilOffsetX = Math.sin(Math.min(1, (p - 0.42) * 2.2) * Math.PI) * 22;
        }
      } else {
        evilOffsetX = -lunge * dist;
        evilPose = this.action.kind === 'kick' ? 'kick' : 'punch';
        if (this.action.impacted) {
          goodPose = 'hurt';
          goodOffsetX = -Math.sin(Math.min(1, (p - 0.42) * 2.2) * Math.PI) * 22;
        }
      }
    }

    this.drawGoodRobot(ctx, goodX + goodOffsetX, groundY, goodPose);
    this.drawEvilRobot(ctx, evilX + evilOffsetX, groundY, evilPose);

    // ---- HP HUD BARS (Quiz & Results modes) ----
    if (this.mode !== 'idle') {
      this.drawArenaHud(ctx, splitX, w);
    } else {
      // Subtle section labels on Start Screen
      ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = 'rgba(102, 240, 255, 0.78)';
      ctx.textAlign = 'left';
      ctx.fillText('LIVE TERMINAL · CONTROLLING UNIT-01', 12, 18);
      ctx.fillStyle = 'rgba(255, 130, 165, 0.85)';
      ctx.textAlign = 'right';
      ctx.fillText('MECH ARENA · GOOD VS EVIL', w - 12, 18);
    }

    // ---- PARTICLES ----
    this.drawParticles(ctx);

    // ---- ACTION BANNER ----
    if (this.bannerTimer > 0 && this.bannerText) {
      const alpha = Math.min(1, this.bannerTimer * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 14px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      const bx = splitX + (w - splitX) / 2;
      const by = 46;
      const tw = ctx.measureText(this.bannerText).width + 24;
      ctx.fillStyle = 'rgba(2, 8, 22, 0.86)';
      ctx.strokeStyle = this.bannerColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - tw / 2, by - 15, tw, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = this.bannerColor;
      ctx.fillText(this.bannerText, bx, by + 2);
      ctx.restore();
    }

    ctx.restore();
  }

  drawCoderStation(ctx, splitX, groundY) {
    const cx = Math.min(splitX * 0.46, 155);
    const deskY = groundY - 34;
    const isBoost = this.action && this.action.attacker === 'good';
    const isHurt = (this.action && this.action.attacker === 'evil' && this.action.impacted) || this.koWinner === 'evil';

    // Desk
    ctx.fillStyle = '#0a1f44';
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx - 26, deskY, 108, 7);
    ctx.strokeRect(cx - 26, deskY, 108, 7);
    ctx.fillStyle = '#061430';
    ctx.fillRect(cx - 18, deskY + 7, 6, 27);
    ctx.fillRect(cx + 68, deskY + 7, 6, 27);

    // Glowing Monitor
    const monX = cx + 22;
    const monY = deskY - 42;
    const screenColor = isHurt ? '#ff4d79' : isBoost ? '#00f5a0' : '#00e5ff';

    ctx.fillStyle = '#040e24';
    ctx.strokeStyle = screenColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(monX, monY, 56, 36, 5);
    ctx.fill();
    ctx.stroke();

    // Monitor stand
    ctx.fillStyle = '#143264';
    ctx.fillRect(monX + 24, monY + 36, 8, 6);

    // Scrolling glowing code lines inside monitor
    const scrollOffset = (this.time * (isBoost ? 34 : 16)) % 10;
    ctx.save();
    ctx.beginPath();
    ctx.rect(monX + 4, monY + 4, 48, 28);
    ctx.clip();
    for (let i = 0; i < 5; i++) {
      const ly = monY + 8 + i * 6 - (scrollOffset % 6);
      const lw = 16 + ((i * 13 + Math.floor(this.time * 4)) % 28);
      ctx.fillStyle = i % 2 === 0 ? screenColor : 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(monX + 7, ly, lw, 2.2);
    }
    ctx.restore();

    // Keyboard
    ctx.fillStyle = '#102952';
    ctx.fillRect(cx + 8, deskY - 4, 24, 4);
    ctx.fillStyle = screenColor;
    ctx.fillRect(cx + 10, deskY - 3, 20, 1.5);

    // Chair
    ctx.strokeStyle = '#1d447d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 32, groundY);
    ctx.lineTo(cx - 28, deskY + 4);
    ctx.lineTo(cx - 10, deskY + 4);
    ctx.moveTo(cx - 32, deskY - 24);
    ctx.lineTo(cx - 28, deskY + 4);
    ctx.stroke();

    // Coder figure
    const typeSpeed = isBoost ? 24 : 11;
    const armBob = Math.sin(this.time * typeSpeed) * 3;
    const headBob = Math.sin(this.time * 3.5) * 1.5;
    const celebrating = this.koWinner === 'good';
    const slumped = this.koWinner === 'evil';

    // Torso (hoodie)
    ctx.fillStyle = '#0c52b8';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(cx - 24, deskY - 28 + (slumped ? 8 : 0), 22, 30 - (slumped ? 6 : 0), 7);
    ctx.fill();
    ctx.stroke();

    // Head
    const hx = cx - 12 + (slumped ? 8 : 0);
    const hy = deskY - 41 + headBob + (slumped ? 12 : 0);
    ctx.fillStyle = '#d7eeff';
    ctx.beginPath();
    ctx.arc(hx, hy, 10, 0, Math.PI * 2);
    ctx.fill();

    // Cyber headset / visor
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(hx + 2, hy - 3, 8, 4);
    ctx.strokeStyle = '#0077ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx, hy, 10.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Arms (typing rapidly, or raised in victory!)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (celebrating) {
      const cheer = Math.sin(this.time * 10) * 4;
      ctx.moveTo(cx - 14, deskY - 22);
      ctx.lineTo(cx - 28, deskY - 46 + cheer);
      ctx.moveTo(cx - 6, deskY - 22);
      ctx.lineTo(cx + 8, deskY - 48 - cheer);
    } else {
      ctx.moveTo(cx - 8, deskY - 20);
      ctx.lineTo(cx + 12, deskY - 6 + armBob);
      ctx.moveTo(cx - 14, deskY - 18);
      ctx.lineTo(cx + 18, deskY - 6 - armBob);
    }
    ctx.stroke();
  }

  drawControlBeam(ctx, x1, y1, x2, y2) {
    if (this.koWinner === 'evil') return;
    const isBoost = this.action && this.action.attacker === 'good';
    const midX = (x1 + x2) / 2;
    const midY = Math.min(y1, y2) - 26;

    ctx.save();
    ctx.strokeStyle = isBoost ? 'rgba(0, 245, 160, 0.55)' : 'rgba(0, 229, 255, 0.28)';
    ctx.lineWidth = isBoost ? 2.4 : 1.3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving data packets along the curve
    for (const pkt of this.packets) {
      const t = pkt.p;
      const inv = 1 - t;
      const px = inv * inv * x1 + 2 * inv * t * midX + t * t * x2;
      const py = inv * inv * y1 + 2 * inv * t * midY + t * t * y2;
      ctx.beginPath();
      ctx.arc(px, py, pkt.boost ? 4 : 2.6, 0, Math.PI * 2);
      ctx.fillStyle = pkt.boost ? '#00f5a0' : '#00e5ff';
      ctx.fill();
    }
    ctx.restore();
  }

  drawGoodRobot(ctx, x, groundY, pose) {
    ctx.save();
    const bob = pose === 'defeated' ? 0 : Math.sin(this.time * 5.2) * 3;

    if (pose === 'defeated') {
      // Lying flat on the arena floor defeated!
      ctx.translate(x - 10, groundY - 11);
      ctx.rotate(-Math.PI / 2 + 0.08);
    } else {
      ctx.translate(x, groundY - 46 + bob);
      if (pose === 'hurt') ctx.rotate(-0.18);
    }

    const primary = pose === 'defeated' ? '#1c3b63' : '#0b66e4';
    const glow = pose === 'defeated' ? '#4f709c' : '#00e5ff';

    // Legs
    ctx.strokeStyle = primary;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 18);
    ctx.lineTo(-12, 42);
    if (pose === 'kick') {
      ctx.moveTo(8, 18);
      ctx.lineTo(36, 4); // Big flying kick!
    } else {
      ctx.moveTo(8, 18);
      ctx.lineTo(13, 42);
    }
    ctx.stroke();

    // Glowing boots
    ctx.fillStyle = glow;
    if (pose === 'kick') {
      ctx.beginPath();
      ctx.arc(38, 3, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Torso
    ctx.fillStyle = '#072452';
    ctx.strokeStyle = glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-17, -14, 34, 34, 8);
    ctx.fill();
    ctx.stroke();

    // Glowing cyan chest core
    ctx.beginPath();
    ctx.arc(0, 3, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = pose === 'defeated' ? '#253954' : '#00e5ff';
    ctx.fill();

    // Head + Antenna receiving coder signal
    ctx.fillStyle = '#0a2d66';
    ctx.strokeStyle = glow;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 20, 6);
    ctx.fill();
    ctx.stroke();

    // Antenna
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.lineTo(0, -45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -46, 3, 0, Math.PI * 2);
    ctx.fillStyle = pose === 'defeated' ? '#475569' : '#00f5a0';
    ctx.fill();

    // Eyes / Visor
    if (pose === 'defeated') {
      ctx.strokeStyle = '#ff4d79';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -29); ctx.lineTo(-2, -24);
      ctx.moveTo(-2, -29); ctx.lineTo(-7, -24);
      ctx.moveTo(3, -29); ctx.lineTo(8, -24);
      ctx.moveTo(8, -29); ctx.lineTo(3, -24);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(-8, -29, 18, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -28, 5, 3);
      ctx.fillRect(4, -28, 5, 3);
    }

    // Arms
    ctx.strokeStyle = primary;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    if (pose === 'punch') {
      ctx.moveTo(-14, -6);
      ctx.lineTo(-22, 10);
      ctx.moveTo(14, -6);
      ctx.lineTo(42, -6); // Big punch!
    } else if (pose === 'victory') {
      const wave = Math.sin(this.time * 9) * 4;
      ctx.moveTo(-14, -6);
      ctx.lineTo(-26, -32 + wave);
      ctx.moveTo(14, -6);
      ctx.lineTo(26, -34 - wave);
    } else {
      ctx.moveTo(-14, -6);
      ctx.lineTo(-20, 12);
      ctx.moveTo(14, -6);
      ctx.lineTo(24, 2);
    }
    ctx.stroke();

    // Glowing fist on punch
    if (pose === 'punch') {
      ctx.beginPath();
      ctx.arc(44, -6, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#00f5a0';
      ctx.fill();
    }

    ctx.restore();
  }

  drawEvilRobot(ctx, x, groundY, pose) {
    ctx.save();
    const bob = pose === 'defeated' ? 0 : Math.sin(this.time * 5.2 + 1.4) * 3;

    if (pose === 'defeated') {
      // Lying flat on the arena floor defeated!
      ctx.translate(x + 12, groundY - 11);
      ctx.rotate(Math.PI / 2 - 0.08);
    } else {
      ctx.translate(x, groundY - 48 + bob);
      if (pose === 'hurt') ctx.rotate(0.2);
    }

    const armor = pose === 'defeated' ? '#3a1e2e' : '#3d0c2e';
    const edge = pose === 'defeated' ? '#7a455a' : '#ff3b6b';

    // Legs
    ctx.strokeStyle = '#5c1438';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, 19);
    ctx.lineTo(13, 44);
    if (pose === 'kick') {
      ctx.moveTo(-8, 19);
      ctx.lineTo(-38, 4); // Evil kick!
    } else {
      ctx.moveTo(-8, 19);
      ctx.lineTo(-13, 44);
    }
    ctx.stroke();

    if (pose === 'kick') {
      ctx.beginPath();
      ctx.arc(-40, 3, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ff3b6b';
      ctx.fill();
    }

    // Spiky evil shoulders + heavy torso
    ctx.fillStyle = armor;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -14);
    ctx.lineTo(-18, -22);
    ctx.lineTo(18, -22);
    ctx.lineTo(24, -14);
    ctx.lineTo(17, 22);
    ctx.lineTo(-17, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Menacing crimson core
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(8, 4);
    ctx.lineTo(0, 12);
    ctx.lineTo(-8, 4);
    ctx.closePath();
    ctx.fillStyle = pose === 'defeated' ? '#4a2535' : '#ff3b6b';
    ctx.fill();

    // Horned evil head
    ctx.fillStyle = '#290822';
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-15, -40, 30, 20, 4);
    ctx.fill();
    ctx.stroke();

    // Horns
    ctx.beginPath();
    ctx.moveTo(-12, -40); ctx.lineTo(-18, -50); ctx.lineTo(-6, -40);
    ctx.moveTo(12, -40); ctx.lineTo(18, -50); ctx.lineTo(6, -40);
    ctx.fillStyle = edge;
    ctx.fill();

    // Angry slanted red eyes (or X-eyes when defeated)
    if (pose === 'defeated') {
      ctx.strokeStyle = '#ffbe3b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -33); ctx.lineTo(-3, -28);
      ctx.moveTo(-3, -33); ctx.lineTo(-8, -28);
      ctx.moveTo(3, -33); ctx.lineTo(8, -28);
      ctx.moveTo(8, -33); ctx.lineTo(3, -28);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ff2a5f';
      ctx.beginPath();
      ctx.moveTo(-10, -33); ctx.lineTo(-2, -29); ctx.lineTo(-10, -27); ctx.closePath();
      ctx.moveTo(10, -33); ctx.lineTo(2, -29); ctx.lineTo(10, -27); ctx.closePath();
      ctx.fill();
    }

    // Arms
    ctx.strokeStyle = '#6e1640';
    ctx.lineWidth = 7;
    ctx.beginPath();
    if (pose === 'punch') {
      ctx.moveTo(16, -6);
      ctx.lineTo(24, 10);
      ctx.moveTo(-16, -6);
      ctx.lineTo(-44, -6); // Big evil punch!
    } else if (pose === 'victory') {
      const stomp = Math.sin(this.time * 8) * 4;
      ctx.moveTo(-16, -6);
      ctx.lineTo(-28, -32 + stomp);
      ctx.moveTo(16, -6);
      ctx.lineTo(28, -32 - stomp);
    } else {
      ctx.moveTo(16, -6);
      ctx.lineTo(22, 12);
      ctx.moveTo(-16, -6);
      ctx.lineTo(-25, 2);
    }
    ctx.stroke();

    if (pose === 'punch') {
      ctx.beginPath();
      ctx.arc(-46, -6, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#ff3b6b';
      ctx.fill();
    }

    ctx.restore();
  }

  drawArenaHud(ctx, splitX, w) {
    const pad = 14;
    const arenaW = w - splitX;
    const barW = Math.min(145, Math.floor((arenaW - 56) / 2));
    const barH = 8;
    const y = 20;

    // Coder label on left
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(102, 240, 255, 0.78)';
    ctx.textAlign = 'left';
    ctx.fillText('PLAYER TERMINAL', 12, 18);

    // Good Robot HP
    const gx = splitX + pad;
    ctx.fillStyle = '#66f0ff';
    ctx.fillText('GOOD MECH', gx, y - 5);
    ctx.fillStyle = 'rgba(0, 119, 255, 0.25)';
    ctx.fillRect(gx, y, barW, barH);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(gx, y, (this.goodHp / 100) * barW, barH);

    // Evil Robot HP
    const ex = w - pad - barW;
    ctx.fillStyle = '#ff809f';
    ctx.textAlign = 'right';
    ctx.fillText('EVIL MECH', w - pad, y - 5);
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

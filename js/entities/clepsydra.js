import { CONFIG } from '../config.js';

/**
 * Central Azimuth-Needle Clepsydra Machine.
 * Combines a circular compass dial, rotating azimuth needle,
 * glass water reservoir with visible water level & meniscus,
 * graduated vessel markings, drip siphon indicator, and gate mechanism.
 */
export class ClepsydraMachine {
  constructor() {
    this.time = 0;
    this.needleAngle = -Math.PI / 2; // Start pointing North
    this.needleSpeed = 0.45; // Radians per second
    this.waterLevel = 0.72; // 0..1
    this.gateOpen = 0.65; // 0 (closed) .. 1 (open)
    this.dripPhase = 0; // 0..1 droplet fall cycle
  }

  /**
   * Update mechanical & fluid animations.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    this.time += dt;
    this.needleAngle = (this.needleAngle + this.needleSpeed * dt) % (Math.PI * 2);

    // Subtle breathing / siphon drip cycle when gate is open
    if (this.gateOpen > 0.05) {
      this.dripPhase = (this.dripPhase + dt * (0.6 + this.gateOpen * 0.8)) % 1;
    }
  }

  /**
   * Render the complete clepsydra machine centered at (cx, cy).
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   * @param {number} radius - Outer radius of the machine.
   */
  render(ctx, cx, cy, radius) {
    if (radius < 30) return;

    ctx.save();
    ctx.translate(cx, cy);

    this._drawCompassDial(ctx, radius);
    this._drawWaterReservoir(ctx, radius * 0.64);
    this._drawVesselMarkings(ctx, radius * 0.64);
    this._drawDripSiphon(ctx, radius * 0.64);
    this._drawGateMechanism(ctx, radius * 0.64);
    this._drawAzimuthNeedle(ctx, radius * 0.88);

    ctx.restore();
  }

  _drawCompassDial(ctx, radius) {
    // Outer brass bezel
    const bezelGrad = ctx.createRadialGradient(0, 0, radius * 0.82, 0, 0, radius);
    bezelGrad.addColorStop(0, '#2a2114');
    bezelGrad.addColorStop(0.7, '#8c6632');
    bezelGrad.addColorStop(1, '#d4a35e');

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10, 24, 36, 0.85)';
    ctx.fill();
    ctx.lineWidth = Math.max(3, radius * 0.06);
    ctx.strokeStyle = bezelGrad;
    ctx.stroke();

    // Degree tick marks
    const tickCount = 72; // Every 5 degrees
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 6 === 0; // 30 deg
      const isMid = i % 3 === 0; // 15 deg
      const innerR = isMajor ? radius * 0.82 : isMid ? radius * 0.86 : radius * 0.90;
      const outerR = radius * 0.94;

      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
      ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
      ctx.strokeStyle = isMajor ? CONFIG.COLORS.accentGold : 'rgba(239, 228, 206, 0.38)';
      ctx.lineWidth = isMajor ? 1.8 : 1;
      ctx.stroke();
    }

    // Cardinal labels
    const cardinals = [
      { label: 'N', angle: -Math.PI / 2 },
      { label: 'E', angle: 0 },
      { label: 'S', angle: Math.PI / 2 },
      { label: 'W', angle: Math.PI },
    ];
    ctx.font = `700 ${Math.max(10, radius * 0.11)}px Georgia, serif`;
    ctx.fillStyle = CONFIG.COLORS.accentGold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const c of cardinals) {
      const r = radius * 0.74;
      ctx.fillText(c.label, Math.cos(c.angle) * r, Math.sin(c.angle) * r);
    }
  }

  _drawWaterReservoir(ctx, r) {
    ctx.save();

    // Clip to circular glass chamber
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    // Dark glass interior
    ctx.fillStyle = 'rgba(7, 19, 29, 0.9)';
    ctx.fillRect(-r, -r, r * 2, r * 2);

    // Visible water level with gentle meniscus wave
    const levelY = r - this.waterLevel * (r * 2);
    const waveAmp = Math.max(1.5, r * 0.035);

    ctx.beginPath();
    ctx.moveTo(-r, r);
    ctx.lineTo(-r, levelY);
    for (let x = -r; x <= r; x += 6) {
      const y = levelY + Math.sin(x * 0.08 + this.time * 2.6) * waveAmp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(r, r);
    ctx.closePath();

    const waterGrad = ctx.createLinearGradient(0, levelY, 0, r);
    waterGrad.addColorStop(0, 'rgba(92, 196, 224, 0.78)');
    waterGrad.addColorStop(1, 'rgba(20, 88, 122, 0.92)');
    ctx.fillStyle = waterGrad;
    ctx.fill();

    // Meniscus highlight
    ctx.beginPath();
    for (let x = -r; x <= r; x += 6) {
      const y = levelY + Math.sin(x * 0.08 + this.time * 2.6) * waveAmp;
      if (x === -r) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(186, 240, 255, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();

    // Glass rim
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(214, 194, 154, 0.48)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  _drawVesselMarkings(ctx, r) {
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 228, 206, 0.55)';
    ctx.fillStyle = 'rgba(239, 228, 206, 0.65)';
    ctx.font = `${Math.max(8, r * 0.11)}px Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const marks = [0.25, 0.5, 0.75];
    for (const m of marks) {
      const y = r - m * (r * 2);
      const halfChord = Math.sqrt(Math.max(0, r * r - y * y));
      const tickLen = Math.min(halfChord * 0.35, r * 0.22);

      ctx.beginPath();
      ctx.moveTo(-halfChord + 4, y);
      ctx.lineTo(-halfChord + 4 + tickLen, y);
      ctx.lineWidth = m === 0.5 ? 1.5 : 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(halfChord - 4, y);
      ctx.lineTo(halfChord - 4 - tickLen, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawDripSiphon(ctx, r) {
    ctx.save();
    const siphonTopY = r * 0.92;
    const siphonBottomY = r * 1.24;

    // Brass siphon nozzle
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, siphonTopY);
    ctx.lineTo(r * 0.08, siphonTopY);
    ctx.lineTo(r * 0.04, siphonBottomY);
    ctx.lineTo(-r * 0.04, siphonBottomY);
    ctx.closePath();
    ctx.fillStyle = '#b58747';
    ctx.fill();
    ctx.strokeStyle = '#6e4f23';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Animated falling water droplet
    if (this.gateOpen > 0.05) {
      const dropY = siphonBottomY + 4 + this.dripPhase * (r * 0.26);
      const dropAlpha = 1 - Math.pow(this.dripPhase, 2);

      ctx.beginPath();
      ctx.moveTo(0, dropY - 5);
      ctx.quadraticCurveTo(4, dropY + 2, 0, dropY + 4);
      ctx.quadraticCurveTo(-4, dropY + 2, 0, dropY - 5);
      ctx.fillStyle = `rgba(130, 224, 248, ${dropAlpha.toFixed(2)})`;
      ctx.fill();
    }

    ctx.restore();
  }

  _drawGateMechanism(ctx, r) {
    ctx.save();
    const gateY = r * 1.02;
    const maxSpread = r * 0.14;
    const spread = maxSpread * this.gateOpen;

    // Left & right brass sluice jaws
    ctx.fillStyle = '#d4a35e';
    ctx.strokeStyle = '#4a3416';
    ctx.lineWidth = 1.2;

    // Left jaw
    ctx.beginPath();
    ctx.rect(-r * 0.22 - spread, gateY - 4, r * 0.18, 8);
    ctx.fill();
    ctx.stroke();

    // Right jaw
    ctx.beginPath();
    ctx.rect(r * 0.04 + spread, gateY - 4, r * 0.18, 8);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawAzimuthNeedle(ctx, length) {
    ctx.save();
    ctx.rotate(this.needleAngle);

    // North-pointing brass/gold tip
    ctx.beginPath();
    ctx.moveTo(length, 0);
    ctx.lineTo(0, -length * 0.085);
    ctx.lineTo(-length * 0.18, 0);
    ctx.lineTo(0, length * 0.085);
    ctx.closePath();
    ctx.fillStyle = '#ecc07b';
    ctx.fill();
    ctx.strokeStyle = '#5c3f18';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Counterweight tail
    ctx.beginPath();
    ctx.moveTo(-length * 0.55, 0);
    ctx.lineTo(-length * 0.18, -length * 0.055);
    ctx.lineTo(-length * 0.18, length * 0.055);
    ctx.closePath();
    ctx.fillStyle = 'rgba(239, 228, 206, 0.72)';
    ctx.fill();

    // Center pivot cap
    ctx.beginPath();
    ctx.arc(0, 0, length * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a35e';
    ctx.fill();
    ctx.strokeStyle = '#2a2114';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }
}

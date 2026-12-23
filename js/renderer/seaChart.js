import { CONFIG } from '../config.js';

/**
 * Renders a cartographer sea chart ocean background:
 * - Deep-to-coastal radial ocean gradient
 * - Animated gentle ocean swell contours
 * - Latitude/longitude graticule grid
 * - Radiating rhumb lines & subtle compass rose watermark
 * - Cartographic neatline border with corner degree ticks
 */
export class SeaChartRenderer {
  constructor() {
    this.time = 0;
  }

  /**
   * Advance subtle background animations.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    this.time += dt;
  }

  /**
   * Draw the full sea chart background.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width - Logical viewport width in CSS pixels.
   * @param {number} height - Logical viewport height in CSS pixels.
   */
  render(ctx, width, height) {
    this._drawOceanBase(ctx, width, height);
    this._drawWaveContours(ctx, width, height);
    this._drawGraticule(ctx, width, height);
    this._drawRhumbLines(ctx, width, height);
    this._drawCompassRose(ctx, width * 0.5, height * 0.5, Math.min(width, height) * 0.16);
    this._drawNeatline(ctx, width, height);
  }

  _drawOceanBase(ctx, width, height) {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const radius = Math.hypot(width, height) * 0.6;

    const grad = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
    grad.addColorStop(0, CONFIG.COLORS.oceanShallow);
    grad.addColorStop(0.55, CONFIG.COLORS.oceanMid);
    grad.addColorStop(1, CONFIG.COLORS.oceanDeep);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  _drawWaveContours(ctx, width, height) {
    const count = CONFIG.CHART.WAVE_COUNT;
    ctx.save();
    ctx.strokeStyle = CONFIG.COLORS.waveContour;
    ctx.lineWidth = 1.25;

    for (let i = 0; i < count; i++) {
      const baseY = ((i + 0.5) / count) * height;
      const phase = this.time * (0.35 + i * 0.04) + i * 1.3;
      const amplitude = 6 + (i % 3) * 3;
      const frequency = 0.008 + (i % 2) * 0.003;

      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const y = baseY + Math.sin(x * frequency + phase) * amplitude;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawGraticule(ctx, width, height) {
    const spacing = CONFIG.CHART.GRID_SPACING;
    const majorEvery = CONFIG.CHART.MAJOR_GRID_EVERY;

    ctx.save();
    ctx.lineWidth = 1;

    // Vertical meridians
    for (let x = 0, idx = 0; x <= width; x += spacing, idx++) {
      ctx.strokeStyle = idx % majorEvery === 0 ? CONFIG.COLORS.gridMajor : CONFIG.COLORS.gridLine;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal parallels
    for (let y = 0, idx = 0; y <= height; y += spacing, idx++) {
      ctx.strokeStyle = idx % majorEvery === 0 ? CONFIG.COLORS.gridMajor : CONFIG.COLORS.gridLine;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawRhumbLines(ctx, width, height) {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const maxLen = Math.hypot(width, height);
    const directions = CONFIG.CHART.RHUMB_DIRECTIONS;

    ctx.save();
    ctx.strokeStyle = CONFIG.COLORS.rhumbLine;
    ctx.lineWidth = 1;

    for (let i = 0; i < directions; i++) {
      const angle = (i / directions) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * maxLen, cy + Math.sin(angle) * maxLen);
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawCompassRose(ctx, cx, cy, radius) {
    if (radius < 24) return;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer & inner rings
    ctx.strokeStyle = CONFIG.COLORS.compassInk;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    // 8-point compass star
    const points = 8;
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * Math.PI * 2 - Math.PI / 2;
      const isCardinal = i % 2 === 0;
      const tipR = isCardinal ? radius * 0.95 : radius * 0.65;
      const baseR = radius * 0.16;

      ctx.save();
      ctx.rotate(angle);

      ctx.beginPath();
      ctx.moveTo(tipR, 0);
      ctx.lineTo(0, baseR);
      ctx.lineTo(-radius * 0.12, 0);
      ctx.closePath();
      ctx.fillStyle = isCardinal ? CONFIG.COLORS.compassAccent : CONFIG.COLORS.compassInk;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(tipR, 0);
      ctx.lineTo(0, -baseR);
      ctx.lineTo(-radius * 0.12, 0);
      ctx.closePath();
      ctx.strokeStyle = CONFIG.COLORS.compassInk;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  _drawNeatline(ctx, width, height) {
    const m = CONFIG.CHART.BORDER_MARGIN;
    if (width <= m * 4 || height <= m * 4) return;

    ctx.save();
    ctx.strokeStyle = CONFIG.COLORS.borderInk;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(m, m, width - m * 2, height - m * 2);

    ctx.lineWidth = 0.75;
    ctx.strokeRect(m + 5, m + 5, width - (m + 5) * 2, height - (m + 5) * 2);
    ctx.restore();
  }
}

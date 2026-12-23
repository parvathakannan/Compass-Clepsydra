import { CONFIG } from '../config.js';

/**
 * Renders the detailed cartographer sea chart environment:
 * - Deep-to-coastal radial ocean gradient & animated swell contours
 * - Navigable water channels
 * - Organic island silhouettes with coastal shoals & labels
 * - Dashed cartographic route indicators with subtle current flow
 * - Latitude/longitude graticule, rhumb lines, compass rose & neatline ticks
 * - Clearly visible Clepsydra machinery gameplay area
 */
export class SeaChartRenderer {
  constructor() {
    this.time = 0;

    // Normalized island definitions (x, y in 0..1 viewport space, r in min-dimension fraction)
    this._islands = [
      {
        x: 0.16,
        y: 0.24,
        r: 0.065,
        label: 'ISLE OF ASH',
        shape: [1.0, 0.82, 1.12, 0.9, 0.74, 1.05, 0.88, 0.78],
      },
      {
        x: 0.83,
        y: 0.22,
        r: 0.055,
        label: 'TIDAL CRAG',
        shape: [0.9, 1.1, 0.8, 0.95, 1.12, 0.76, 0.95, 1.02],
      },
      {
        x: 0.14,
        y: 0.76,
        r: 0.07,
        label: 'CAPE VERDIGRIS',
        shape: [1.08, 0.85, 0.92, 1.15, 0.8, 0.95, 1.05, 0.78],
      },
      {
        x: 0.85,
        y: 0.78,
        r: 0.06,
        label: 'SUNKEN REEF',
        shape: [0.85, 1.05, 1.1, 0.82, 0.94, 1.08, 0.76, 0.96],
      },
    ];

    // Normalized sea-route waypoints
    this._routes = [
      [
        { x: 0.18, y: 0.30 },
        { x: 0.32, y: 0.38 },
        { x: 0.50, y: 0.50 },
        { x: 0.68, y: 0.62 },
        { x: 0.83, y: 0.73 },
      ],
      [
        { x: 0.18, y: 0.72 },
        { x: 0.34, y: 0.60 },
        { x: 0.50, y: 0.50 },
        { x: 0.66, y: 0.36 },
        { x: 0.80, y: 0.25 },
      ],
    ];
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
    this._drawWaterChannels(ctx, width, height);
    this._drawWaveContours(ctx, width, height);
    this._drawGraticule(ctx, width, height);
    this._drawRhumbLines(ctx, width, height);

    for (const route of this._routes) {
      this._drawRoute(ctx, width, height, route);
    }

    for (const island of this._islands) {
      this._drawIsland(ctx, width, height, island);
    }

    this._drawCompassRose(ctx, width * 0.5, height * 0.5, Math.min(width, height) * 0.18);
    this._drawClepsydraArena(ctx, width * 0.5, height * 0.5, Math.min(width, height) * 0.27);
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

  _drawWaterChannels(ctx, width, height) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const channels = [
      [
        { x: 0.05, y: 0.48 },
        { x: 0.28, y: 0.44 },
        { x: 0.50, y: 0.50 },
        { x: 0.72, y: 0.56 },
        { x: 0.95, y: 0.52 },
      ],
      [
        { x: 0.48, y: 0.05 },
        { x: 0.45, y: 0.28 },
        { x: 0.50, y: 0.50 },
        { x: 0.55, y: 0.72 },
        { x: 0.52, y: 0.95 },
      ],
    ];

    for (const pts of channels) {
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const px = p.x * width;
        const py = p.y * height;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });

      ctx.strokeStyle = CONFIG.COLORS.channelWater;
      ctx.lineWidth = Math.min(width, height) * 0.09;
      ctx.stroke();

      ctx.strokeStyle = CONFIG.COLORS.channelEdge;
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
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

    for (let x = 0, idx = 0; x <= width; x += spacing, idx++) {
      ctx.strokeStyle = idx % majorEvery === 0 ? CONFIG.COLORS.gridMajor : CONFIG.COLORS.gridLine;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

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

  _drawRoute(ctx, width, height, waypoints) {
    if (waypoints.length < 2) return;

    ctx.save();
    ctx.strokeStyle = CONFIG.COLORS.routeLine;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -this.time * 14;

    ctx.beginPath();
    waypoints.forEach((wp, idx) => {
      const px = wp.x * width;
      const py = wp.y * height;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Waypoint markers
    ctx.fillStyle = CONFIG.COLORS.accentGold;
    for (const wp of waypoints) {
      ctx.beginPath();
      ctx.arc(wp.x * width, wp.y * height, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawIsland(ctx, width, height, island) {
    const cx = island.x * width;
    const cy = island.y * height;
    const baseR = Math.min(width, height) * island.r;
    if (baseR < 10) return;

    const buildPath = (scale) => {
      const count = island.shape.length;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const r = baseR * island.shape[i] * scale;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    ctx.save();
    // Coastal shoal halo
    buildPath(1.28);
    ctx.fillStyle = CONFIG.COLORS.islandShoal;
    ctx.fill();

    // Landmass silhouette
    buildPath(1.0);
    ctx.fillStyle = CONFIG.COLORS.islandFill;
    ctx.fill();
    ctx.strokeStyle = CONFIG.COLORS.islandStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Cartographic label
    ctx.font = 'italic 10px Georgia, "Times New Roman", serif';
    ctx.fillStyle = CONFIG.COLORS.textSecondary;
    ctx.textAlign = 'center';
    ctx.fillText(island.label, cx, cy + baseR * 1.45);
    ctx.restore();
  }

  _drawCompassRose(ctx, cx, cy, radius) {
    if (radius < 24) return;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.strokeStyle = CONFIG.COLORS.compassInk;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();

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

  _drawClepsydraArena(ctx, cx, cy, radius) {
    if (radius < 40) return;

    ctx.save();
    ctx.translate(cx, cy);

    // Subtle darkened basin for the clepsydra machinery
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = CONFIG.COLORS.arenaFill;
    ctx.fill();

    // Outer brass boundary ring
    ctx.strokeStyle = CONFIG.COLORS.arenaRing;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Slowly rotating degree/gear ticks
    ctx.save();
    ctx.rotate(this.time * 0.08);
    const ticks = 24;
    ctx.strokeStyle = CONFIG.COLORS.compassAccent;
    ctx.lineWidth = 1.25;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * Math.PI * 2;
      const inner = i % 6 === 0 ? radius * 0.91 : radius * 0.95;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      ctx.stroke();
    }
    ctx.restore();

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

    // Cardinal compass labels along the neatline
    ctx.font = '600 10px Georgia, "Times New Roman", serif';
    ctx.fillStyle = CONFIG.COLORS.borderInk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', width * 0.5, m - 8);
    ctx.fillText('S', width * 0.5, height - m + 8);
    ctx.fillText('W', m - 9, height * 0.5);
    ctx.fillText('E', width - m + 9, height * 0.5);

    ctx.restore();
  }
}

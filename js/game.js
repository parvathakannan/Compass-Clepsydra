import { CONFIG } from './config.js';
import { GAME_STATES, GameStateManager } from './state.js';
import { SeaChartRenderer } from './renderer/seaChart.js';

/**
 * Core Game controller for Compass Clepsydra.
 * Manages canvas sizing, animation loop, state transitions, and rendering.
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    if (!canvas) {
      throw new Error('Game requires a valid HTMLCanvasElement.');
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) {
      throw new Error('Unable to acquire 2D rendering context.');
    }

    this.state = new GameStateManager(GAME_STATES.TITLE);
    this.seaChart = new SeaChartRenderer();

    this._rafId = null;
    this._lastTimestamp = 0;
    this._isRunning = false;

    this._handleResize = this._handleResize.bind(this);
    this._loop = this._loop.bind(this);
  }

  /**
   * Initialize listeners, size the canvas, and start the animation loop.
   */
  start() {
    if (this._isRunning) return;

    this._handleResize();
    window.addEventListener('resize', this._handleResize);

    this._isRunning = true;
    this._lastTimestamp = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  /**
   * Cleanly stop the loop and detach listeners.
   */
  stop() {
    this._isRunning = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    window.removeEventListener('resize', this._handleResize);
  }

  _handleResize() {
    const rect = this.canvas.parentElement
      ? this.canvas.parentElement.getBoundingClientRect()
      : { width: window.innerWidth, height: window.innerHeight };

    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.MAX_DPR);

    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.state.setViewport(width, height, dpr);
  }

  _loop(timestamp) {
    if (!this._isRunning) return;

    const rawDt = (timestamp - this._lastTimestamp) / 1000;
    this._lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), CONFIG.MAX_DELTA_TIME);

    this._update(dt);
    this._render();

    this._rafId = requestAnimationFrame(this._loop);
  }

  _update(dt) {
    this.state.tick(dt);
    this.seaChart.update(dt);
  }

  _render() {
    const { width, height } = this.state.viewport;
    if (width === 0 || height === 0) return;

    this.seaChart.render(this.ctx, width, height);

    if (this.state.current === GAME_STATES.TITLE) {
      this._renderTitleOverlay(this.ctx, width, height);
    }
  }

  _renderTitleOverlay(ctx, width, height) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const titleSize = Math.max(24, Math.min(52, width * 0.045));
    ctx.font = `600 ${titleSize}px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = CONFIG.COLORS.textPrimary;
    ctx.fillText(CONFIG.TITLE, width * 0.5, height * 0.44);

    const subSize = Math.max(13, Math.min(18, width * 0.018));
    ctx.font = `italic ${subSize}px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = CONFIG.COLORS.accentGold;
    ctx.fillText(CONFIG.SUBTITLE, width * 0.5, height * 0.44 + titleSize * 0.9);

    ctx.restore();
  }
}

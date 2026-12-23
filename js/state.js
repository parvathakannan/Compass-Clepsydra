/**
 * Organized game state management for Compass Clepsydra.
 */

export const GAME_STATES = Object.freeze({
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
});

export class GameStateManager {
  constructor(initialState = GAME_STATES.TITLE) {
    this.current = initialState;
    this.previous = null;
    this.elapsedTime = 0;
    this.stateTime = 0;
    this.selectedLevel = 'shoals';
    this.soundEnabled = true;
    this.viewport = {
      width: 0,
      height: 0,
      dpr: 1,
    };
    this._listeners = new Set();
  }

  /**
   * Transition to a new game state.
   * @param {string} nextState
   */
  setState(nextState) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }
    if (this.current === nextState) return;

    this.previous = this.current;
    this.current = nextState;
    this.stateTime = 0;

    for (const listener of this._listeners) {
      listener(this.current, this.previous);
    }
  }

  /**
   * Update timers each frame.
   * @param {number} dt - Delta time in seconds.
   */
  tick(dt) {
    this.elapsedTime += dt;
    this.stateTime += dt;
  }

  /**
   * Update viewport dimensions.
   * @param {number} width
   * @param {number} height
   * @param {number} dpr
   */
  setViewport(width, height, dpr) {
    this.viewport.width = width;
    this.viewport.height = height;
    this.viewport.dpr = dpr;
  }

  /**
   * Subscribe to state transitions.
   * @param {(next: string, prev: string|null) => void} callback
   * @returns {() => void} Unsubscribe function
   */
  onChange(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }
}

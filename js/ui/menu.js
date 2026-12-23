import { CONFIG } from '../config.js';
import { GAME_STATES } from '../state.js';

/**
 * Manages the Main Menu DOM overlay, level selection, How to Play modal,
 * sound toggle, and transitions between TITLE and PLAYING states.
 */
export class MenuController {
  /**
   * @param {import('../state.js').GameStateManager} stateManager
   * @param {import('../audio.js').AudioController} audioController
   */
  constructor(stateManager, audioController) {
    this.state = stateManager;
    this.audio = audioController;

    this.menuOverlay = document.getElementById('menuOverlay');
    this.levelGrid = document.getElementById('levelGrid');
    this.playBtn = document.getElementById('playBtn');
    this.howToPlayBtn = document.getElementById('howToPlayBtn');
    this.soundToggleBtn = document.getElementById('soundToggleBtn');

    this.howToPlayModal = document.getElementById('howToPlayModal');
    this.closeHowToPlayBtn = document.getElementById('closeHowToPlayBtn');

    this.playingHud = document.getElementById('playingHud');
    this.hudLevelLabel = document.getElementById('hudLevelLabel');
    this.returnMenuBtn = document.getElementById('returnMenuBtn');

    this._renderLevelCards();
    this._bindEvents();
    this._syncUI(this.state.current);
  }

  _renderLevelCards() {
    if (!this.levelGrid) return;
    this.levelGrid.innerHTML = '';

    for (const level of CONFIG.LEVELS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-card';
      btn.dataset.levelId = level.id;
      btn.setAttribute('role', 'radio');

      const isSelected = this.state.selectedLevel === level.id;
      btn.classList.toggle('selected', isSelected);
      btn.setAttribute('aria-checked', String(isSelected));

      btn.innerHTML = `
        <span class="level-name">${level.name}</span>
        <span class="level-sub">${level.subtitle}</span>
        <span class="level-diff">${level.difficulty}</span>
      `;

      btn.addEventListener('click', () => {
        this.audio.playClick();
        this._selectLevel(level.id);
      });

      this.levelGrid.appendChild(btn);
    }
  }

  _selectLevel(levelId) {
    this.state.selectedLevel = levelId;
    const cards = this.levelGrid.querySelectorAll('.level-card');
    cards.forEach((card) => {
      const active = card.dataset.levelId === levelId;
      card.classList.toggle('selected', active);
      card.setAttribute('aria-checked', String(active));
    });
  }

  _bindEvents() {
    this.playBtn?.addEventListener('click', () => {
      this.audio.playStart();
      this.state.setState(GAME_STATES.PLAYING);
    });

    this.howToPlayBtn?.addEventListener('click', () => {
      this.audio.playClick();
      this.howToPlayModal?.classList.remove('hidden');
    });

    this.closeHowToPlayBtn?.addEventListener('click', () => {
      this.audio.playClick();
      this.howToPlayModal?.classList.add('hidden');
    });

    this.howToPlayModal?.addEventListener('click', (e) => {
      if (e.target === this.howToPlayModal) {
        this.audio.playClick();
        this.howToPlayModal.classList.add('hidden');
      }
    });

    this.soundToggleBtn?.addEventListener('click', () => {
      this.state.soundEnabled = !this.state.soundEnabled;
      this.soundToggleBtn.textContent = `Sound: ${this.state.soundEnabled ? 'ON' : 'OFF'}`;
      this.soundToggleBtn.setAttribute('aria-pressed', String(this.state.soundEnabled));
      if (this.state.soundEnabled) {
        this.audio.playClick();
      }
    });

    this.returnMenuBtn?.addEventListener('click', () => {
      this.audio.playClick();
      this.state.setState(GAME_STATES.TITLE);
    });

    this.state.onChange((nextState) => this._syncUI(nextState));
  }

  _syncUI(currentState) {
    const isTitle = currentState === GAME_STATES.TITLE;
    this.menuOverlay?.classList.toggle('hidden', !isTitle);
    this.playingHud?.classList.toggle('hidden', isTitle);

    if (!isTitle && this.hudLevelLabel) {
      const level = CONFIG.LEVELS.find((l) => l.id === this.state.selectedLevel);
      this.hudLevelLabel.textContent = level ? `${level.name} — ${level.difficulty}` : '';
    }
  }
}

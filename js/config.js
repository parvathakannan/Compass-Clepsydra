/**
 * Central configuration for Compass Clepsydra.
 * Keeps visual palette, layout, and timing constants in one place.
 */

export const CONFIG = {
  TITLE: 'COMPASS CLEPSYDRA',
  SUBTITLE: 'A Cartographer’s Arcade',

  // Timing
  MAX_DELTA_TIME: 0.05, // Clamp dt (seconds) to avoid large jumps on tab switch

  // Responsive scaling
  MAX_DPR: 2,

  // Cartographer sea chart palette
  COLORS: {
    oceanDeep: '#0d2233',
    oceanMid: '#133148',
    oceanShallow: '#1b435e',
    channelWater: 'rgba(64, 148, 184, 0.16)',
    channelEdge: 'rgba(130, 189, 214, 0.25)',
    islandShoal: 'rgba(196, 174, 128, 0.14)',
    islandFill: '#1a2f38',
    islandStroke: 'rgba(214, 194, 154, 0.45)',
    routeLine: 'rgba(212, 163, 94, 0.42)',
    arenaFill: 'rgba(9, 22, 33, 0.35)',
    arenaRing: 'rgba(212, 163, 94, 0.55)',
    gridLine: 'rgba(214, 194, 154, 0.14)',
    gridMajor: 'rgba(214, 194, 154, 0.28)',
    rhumbLine: 'rgba(214, 194, 154, 0.09)',
    waveContour: 'rgba(130, 189, 214, 0.12)',
    compassInk: 'rgba(232, 220, 196, 0.22)',
    compassAccent: 'rgba(212, 163, 94, 0.38)',
    borderInk: 'rgba(214, 194, 154, 0.45)',
    textPrimary: '#efe4ce',
    textSecondary: 'rgba(239, 228, 206, 0.72)',
    accentGold: '#d4a35e',
  },

  // Chart geometry
  CHART: {
    GRID_SPACING: 80,
    MAJOR_GRID_EVERY: 4,
    BORDER_MARGIN: 20,
    RHUMB_DIRECTIONS: 16,
    WAVE_COUNT: 7,
  },

  // Selectable sea-chart levels
  LEVELS: [
    {
      id: 'shoals',
      name: 'I. Shallow Shoals',
      subtitle: 'Calm Tides',
      difficulty: 'Easy',
    },
    {
      id: 'straits',
      name: 'II. Tradewind Straits',
      subtitle: 'Cross Currents',
      difficulty: 'Normal',
    },
    {
      id: 'abyss',
      name: 'III. Tempest Abyss',
      subtitle: 'Fierce Squalls',
      difficulty: 'Hard',
    },
  ],
};

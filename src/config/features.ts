/**
 * Feature Flags Configuration
 *
 * Controls which features are enabled in the application.
 * Set flags to true to enable features as they are implemented.
 */

export const FEATURES = {
  // Multiplayer features (Phase 3 - Not yet implemented)
  MULTIPLAYER_ENABLED: false,     // Master switch for all multiplayer features
  COOPERATIVE_MODE: false,         // Players work together on same board
  COMPETITIVE_MODE: false,         // Players compete for highest score
  TURN_BASED_MODE: false,          // Players take turns revealing cells

  // Additional multiplayer features
  ROOM_CHAT: false,                // In-game chat for multiplayer rooms
  SPECTATOR_MODE: false,           // Watch ongoing games
  REPLAYS: false,                  // Save and replay games

  // UI enhancements
  ANIMATIONS_ENABLED: true,        // CSS animations and transitions
  SOUND_EFFECTS: false,            // Audio feedback (not implemented)
  DARK_MODE_TOGGLE: false,         // Manual dark mode switch (auto-detect works)

  // Advanced features
  CUSTOM_THEMES: false,            // User-selectable color themes
  KEYBOARD_SHORTCUTS: true,        // Keyboard navigation support
  TOUCH_GESTURES: true,            // Mobile touch optimizations
} as const;

/**
 * Check if a feature is enabled
 */
export const isFeatureEnabled = (feature: keyof typeof FEATURES): boolean => {
  return FEATURES[feature];
};

/**
 * Get all enabled features
 */
export const getEnabledFeatures = (): string[] => {
  return Object.entries(FEATURES)
    .filter(([_, enabled]) => enabled)
    .map(([feature, _]) => feature);
};

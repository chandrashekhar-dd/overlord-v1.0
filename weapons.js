/**
 * OVERLOAD — Centralized Weapon Configuration (`window.OVERLOAD_WEAPONS`)
 * ---------------------------------------------------------------------
 * Classic global script (no bundler / no ES modules) for GitHub Pages.
 * Loaded before the main inline script in index.html.
 *
 * Units & tuning notes:
 * - `rate`        : Strictly SECONDS PER SHOT (lower = faster RPM).
 * - `auto`        : true = hold-to-fire full-auto; false = single-tap semi-auto.
 * - `reload`      : Reload duration in seconds.
 * - `dmg`         : Base damage per hit zone { head, body, leg }.
 * - `moveSpeedMult`: Fraction of BASE_MOVE_SPEED (6.0 m/s with Knife).
 * - `baseSpread`  : Standing hipfire inaccuracy radius (radians-ish offset).
 * - `moveSpread`  : Additional inaccuracy at full run speed (0 when <= 0.65 m/s).
 * - `jumpSpread`  : Additional inaccuracy while airborne.
 * - `crouchSpreadMult`: Multiplier applied when crouched.
 * - `adsSpreadMult`   : Multiplier applied while scoped / ADS.
 * - `scopeZoom`   : Target FOV (degrees for snipers > 1, or multiplier <= 1 for rifle ADS; 0 = no ADS).
 * - `recoil`      : Mobile-tuned view kick (~45–55% milder than PC Valorant):
 *     pitch           : Per-shot upward kick (radians).
 *     yawPattern      : Deterministic horizontal sway per shot index (radians).
 *     maxPitch        : Maximum accumulated vertical recoil pitch (radians).
 *     recoveryRate    : Exponential recovery speed (1/s) once burst resets.
 *     burstResetDelay : Delay after last shot (seconds) before recovery & index reset.
 */
(function (global) {
  'use strict';

  var BASE_MOVE_SPEED = 6.0; // m/s at moveSpeedMult = 1.00 (Knife)

  var WEAPONS = {
    classic: {
      id: 'classic',
      name: 'Classic',
      slot: 0,
      cost: 0,
      mag: 12,
      reserve: 36,
      rate: 0.18,
      auto: false,
      reload: 1.35,
      dmg: { head: 78, body: 26, leg: 22 },
      moveSpeedMult: 0.96,
      baseSpread: 0.0036,
      moveSpread: 0.015,
      jumpSpread: 0.052,
      crouchSpreadMult: 0.72,
      adsSpreadMult: 1.0,
      scopeZoom: 0,
      snd: 0,
      col: 0x3dffb8,
      recoil: {
        pitch: 0.0105,
        yawPattern: [0, 0.0025, -0.0025, 0.003, -0.003, 0.002, -0.002],
        maxPitch: 0.052,
        recoveryRate: 10.5,
        burstResetDelay: 0.24
      }
    },

    sheriff: {
      id: 'sheriff',
      name: 'Sheriff',
      slot: 0,
      cost: 800,
      mag: 6,
      reserve: 24,
      rate: 0.36,
      auto: false,
      reload: 1.75,
      dmg: { head: 159, body: 55, leg: 46 },
      moveSpeedMult: 0.96,
      baseSpread: 0.0020,
      moveSpread: 0.036,
      jumpSpread: 0.095,
      crouchSpreadMult: 0.70,
      adsSpreadMult: 1.0,
      scopeZoom: 0,
      snd: 0,
      col: 0xffb84d,
      recoil: {
        pitch: 0.025,
        yawPattern: [0, 0.0035, -0.0035, 0.004, -0.004, 0.002],
        maxPitch: 0.095,
        recoveryRate: 5.0,
        burstResetDelay: 0.42
      }
    },

    spectre: {
      id: 'spectre',
      name: 'Spectre',
      slot: 1,
      cost: 1600,
      mag: 30,
      reserve: 90,
      rate: 0.082,
      auto: true,
      reload: 1.85,
      dmg: { head: 78, body: 26, leg: 22 },
      moveSpeedMult: 0.94,
      baseSpread: 0.0034,
      moveSpread: 0.0115, // Low moving penalty so close/mid run-and-gun shines
      jumpSpread: 0.046,
      crouchSpreadMult: 0.74,
      adsSpreadMult: 0.78,
      scopeZoom: 0.76,
      snd: 1,
      col: 0x38e8ff,
      recoil: {
        pitch: 0.0066,
        yawPattern: [
          0, 0.0012, 0.0018, 0.0022, 0.0015,
          -0.0032, -0.0058, -0.0068, -0.0055, -0.0030,
          0.0035, 0.0062, 0.0068, 0.0052, 0.0025,
          -0.0035, -0.0060, -0.0065, -0.0048, 0.0028,
          0.0056, 0.0062, 0.0045, -0.0028, -0.0052
        ],
        maxPitch: 0.068,
        recoveryRate: 9.2,
        burstResetDelay: 0.26
      }
    },

    vandal: {
      id: 'vandal',
      name: 'Vandal',
      slot: 1,
      cost: 2900,
      mag: 25,
      reserve: 75,
      rate: 0.102,
      auto: true,
      reload: 2.15,
      dmg: { head: 160, body: 40, leg: 34 },
      moveSpeedMult: 0.88,
      baseSpread: 0.0012, // Pinpoint accurate first shot when stopped
      moveSpread: 0.042,
      jumpSpread: 0.105,
      crouchSpreadMult: 0.70,
      adsSpreadMult: 0.76,
      scopeZoom: 0.74,
      snd: 1,
      col: 0xff3b30,
      recoil: {
        pitch: 0.0102,
        // Shots 1-5 climb cleanly; shots 6+ sway gently left/right for burst/spray control
        yawPattern: [
          0, 0.0006, 0.0010, 0.0016, 0.0022,
          -0.0048, -0.0072, -0.0080, -0.0068, -0.0042,
          0.0045, 0.0074, 0.0084, 0.0072, 0.0044,
          -0.0048, -0.0074, -0.0082, -0.0066, 0.0038,
          0.0068, 0.0078, 0.0062, -0.0036, -0.0062
        ],
        maxPitch: 0.092,
        recoveryRate: 7.4,
        burstResetDelay: 0.30
      }
    },

    marshal: {
      id: 'marshal',
      name: 'Marshal',
      slot: 2,
      cost: 950,
      mag: 5,
      reserve: 15,
      rate: 0.92,
      auto: false,
      reload: 2.10,
      dmg: { head: 202, body: 101, leg: 85 },
      moveSpeedMult: 0.86,
      baseSpread: 0.046,  // High unscoped hipfire spread; pinpoint only when scoped & still
      moveSpread: 0.058,
      jumpSpread: 0.130,
      crouchSpreadMult: 0.78,
      adsSpreadMult: 0.008,
      scopeZoom: 22,
      snd: 2,
      col: 0xffd24c,
      recoil: {
        pitch: 0.028,
        yawPattern: [0],
        maxPitch: 0.072,
        recoveryRate: 5.5,
        burstResetDelay: 0.45
      }
    },

    operator: {
      id: 'operator',
      name: 'Operator',
      slot: 2,
      cost: 4700,
      mag: 5,
      reserve: 10,
      rate: 1.42,
      auto: false,
      reload: 2.90,
      dmg: { head: 255, body: 150, leg: 120 },
      moveSpeedMult: 0.78,
      baseSpread: 0.082,  // Heavy unscoped hipfire spread; pinpoint only when scoped & still
      moveSpread: 0.084,
      jumpSpread: 0.160,
      crouchSpreadMult: 0.80,
      adsSpreadMult: 0.004,
      scopeZoom: 20,
      snd: 2,
      col: 0x38f2e6,
      recoil: {
        pitch: 0.042,
        yawPattern: [0],
        maxPitch: 0.098,
        recoveryRate: 3.8,
        burstResetDelay: 0.65
      }
    },

    knife: {
      id: 'knife',
      name: 'Knife',
      slot: 3,
      cost: 0,
      mag: 0,
      reserve: 0,
      rate: 0.44,
      auto: false,
      reload: 0,
      dmg: { head: 100, body: 55, leg: 45 },
      moveSpeedMult: 1.00,
      baseSpread: 0,
      moveSpread: 0,
      jumpSpread: 0,
      crouchSpreadMult: 1.0,
      adsSpreadMult: 1.0,
      scopeZoom: 0,
      snd: 3,
      col: 0xff4d5a,
      recoil: {
        pitch: 0,
        yawPattern: [0],
        maxPitch: 0,
        recoveryRate: 12.0,
        burstResetDelay: 0.15
      }
    }
  };

  global.OVERLOAD_BASE_MOVE_SPEED = BASE_MOVE_SPEED;
  global.OVERLOAD_WEAPONS = WEAPONS;
})(typeof window !== 'undefined' ? window : globalThis);

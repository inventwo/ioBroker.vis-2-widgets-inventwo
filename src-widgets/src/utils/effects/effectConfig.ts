/**
 * Effect definitions: an effect is plain data (never code), so that users can change every value and scripts can pick
 * effects by data point without any risk. The presets are complete definitions; own values override single fields.
 */

export type EffectKind = 'particles' | 'matrix' | 'aurora' | 'gradient';
export type ParticleShape = 'circle' | 'ring' | 'rect' | 'line' | 'flake' | 'text' | 'image';
export type EffectDirection = 'down' | 'up' | 'left' | 'right' | 'none';

export interface EffectConfig {
    kind: EffectKind;
    /** particles only */
    shape: ParticleShape;
    /** Characters or emojis of `shape: 'text'` and of the matrix */
    chars: string;
    /** Image URL of `shape: 'image'` */
    image: string;
    /** CSS colors; `var(--iw-...)` is allowed */
    colors: string[];
    /** Particles on a 1280×800 area (scaled to the real area); blobs of the aurora; column coverage of the matrix in % */
    count: number;
    /** px; matrix: font size = sizeMax; aurora: radius in % of the area */
    sizeMin: number;
    sizeMax: number;
    /** px per second; gradient: degrees per second */
    speed: number;
    direction: EffectDirection;
    /** Constant drift across the direction in px per second */
    wind: number;
    /** Amplitude of the swinging movement in px */
    sway: number;
    /** Maximum rotation in degrees per second */
    spin: number;
    /** 0..1 */
    opacity: number;
    /** 0..1: how much particles fade in and out */
    twinkle: number;
    /** Glow around particles in px */
    glow: number;
    /** Matrix: length of the tail in characters */
    trail: number;
}

const BASE: EffectConfig = {
    kind: 'particles',
    shape: 'circle',
    chars: '',
    image: '',
    colors: ['#ffffff'],
    count: 100,
    sizeMin: 3,
    sizeMax: 8,
    speed: 60,
    direction: 'down',
    wind: 0,
    sway: 0,
    spin: 0,
    opacity: 1,
    twinkle: 0,
    glow: 0,
    trail: 18,
};

const preset = (values: Partial<EffectConfig>): EffectConfig => ({ ...BASE, ...values });

export const EFFECT_PRESETS = {
    snow: preset({
        shape: 'flake',
        colors: ['#ffffff', '#dcefff'],
        count: 110,
        sizeMin: 5,
        sizeMax: 18,
        speed: 45,
        wind: 8,
        sway: 24,
        spin: 40,
        opacity: 0.85,
    }),
    rain: preset({
        shape: 'line',
        colors: ['#9fc8ff'],
        count: 180,
        sizeMin: 10,
        sizeMax: 24,
        speed: 650,
        wind: 70,
        opacity: 0.55,
    }),
    leaves: preset({
        shape: 'text',
        chars: '🍂🍁',
        count: 28,
        sizeMin: 16,
        sizeMax: 30,
        speed: 50,
        wind: 18,
        sway: 45,
        spin: 90,
    }),
    confetti: preset({
        shape: 'rect',
        colors: ['#ff4d6d', '#ffb703', '#3ddc97', '#4cc9f0', '#b388ff'],
        count: 130,
        sizeMin: 6,
        sizeMax: 12,
        speed: 110,
        sway: 30,
        spin: 260,
    }),
    bubbles: preset({
        shape: 'ring',
        colors: ['#bdf3ff'],
        count: 40,
        sizeMin: 8,
        sizeMax: 30,
        speed: 40,
        direction: 'up',
        sway: 18,
        opacity: 0.6,
    }),
    fireflies: preset({
        colors: ['#ffe27a', '#d6ff8a'],
        count: 35,
        sizeMin: 3,
        sizeMax: 6,
        speed: 22,
        direction: 'none',
        twinkle: 0.9,
        glow: 14,
    }),
    stars: preset({
        colors: ['#ffffff', '#cfe0ff', '#fff2c9'],
        count: 150,
        sizeMin: 1,
        sizeMax: 3,
        speed: 0,
        direction: 'none',
        twinkle: 0.85,
        glow: 4,
    }),
    matrix: preset({
        kind: 'matrix',
        chars: 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789',
        colors: ['#33ff66', '#d9ffe2'],
        count: 85,
        sizeMin: 16,
        sizeMax: 16,
        speed: 200,
        opacity: 0.85,
    }),
    aurora: preset({
        kind: 'aurora',
        colors: ['#1de9b6', '#3d7bff', '#8e5bff'],
        count: 5,
        sizeMin: 30,
        sizeMax: 60,
        speed: 25,
        opacity: 0.5,
    }),
    gradient: preset({
        kind: 'gradient',
        colors: ['#141e46', '#4b1d6b', '#0f4c5c'],
        speed: 8,
    }),
} as const satisfies Record<string, EffectConfig>;

export type EffectPresetId = keyof typeof EFFECT_PRESETS;

export const EFFECT_PRESET_IDS = Object.keys(EFFECT_PRESETS) as EffectPresetId[];

/** Presets that cover the whole area, so they only make sense behind the widgets */
export const BACKGROUND_ONLY: readonly EffectPresetId[] = ['aurora', 'gradient'];

/** Presets that can lie in front of the widgets */
export const FOREGROUND_PRESET_IDS = EFFECT_PRESET_IDS.filter(id => !BACKGROUND_ONLY.includes(id));

/** Own effects of the user have ids with this prefix, so they never collide with presets */
export const OWN_EFFECT_PREFIX = 'own_';

export function isOwnEffectRef(value: unknown): value is string {
    return typeof value === 'string' && /^own_[a-z0-9_]{1,60}$/.test(value);
}

export function isEffectPresetId(value: unknown): value is EffectPresetId {
    return typeof value === 'string' && Object.prototype.hasOwnProperty.call(EFFECT_PRESETS, value);
}

type NumberKey = {
    [K in keyof EffectConfig]: EffectConfig[K] extends number ? K : never;
}[keyof EffectConfig];

/** Limits of own values: they keep a typo from freezing a wall tablet */
const LIMITS: Record<NumberKey, [number, number]> = {
    count: [0, 600],
    sizeMin: [1, 200],
    sizeMax: [1, 200],
    speed: [0, 2000],
    wind: [-1000, 1000],
    sway: [0, 300],
    spin: [0, 1000],
    opacity: [0, 1],
    twinkle: [0, 1],
    glow: [0, 40],
    trail: [2, 60],
};

const SHAPES: readonly ParticleShape[] = ['circle', 'ring', 'rect', 'line', 'flake', 'text', 'image'];
const DIRECTIONS: readonly EffectDirection[] = ['down', 'up', 'left', 'right', 'none'];

/** Own values of an effect; empty or invalid fields keep the value of the preset */
export type EffectOverrides = Partial<Record<keyof EffectConfig, unknown>>;

/**
 * The effect of a preset with own values applied. `intensity` (percent) scales the number of particles.
 */
export function resolveEffect(
    presetId: unknown,
    overrides: EffectOverrides = {},
    intensity: unknown = 100,
): EffectConfig | null {
    if (!isEffectPresetId(presetId)) {
        return null;
    }
    const result: EffectConfig = { ...EFFECT_PRESETS[presetId] };
    (Object.keys(LIMITS) as NumberKey[]).forEach(key => {
        const raw = overrides[key];
        if (raw === undefined || raw === null || raw === '') {
            return;
        }
        const value = Number(raw);
        if (Number.isFinite(value)) {
            result[key] = Math.min(LIMITS[key][1], Math.max(LIMITS[key][0], value));
        }
    });
    if (SHAPES.includes(overrides.shape as ParticleShape)) {
        result.shape = overrides.shape as ParticleShape;
    }
    if (DIRECTIONS.includes(overrides.direction as EffectDirection)) {
        result.direction = overrides.direction as EffectDirection;
    }
    if (typeof overrides.chars === 'string' && overrides.chars.trim()) {
        result.chars = overrides.chars.trim().substring(0, 200);
    }
    if (typeof overrides.image === 'string' && overrides.image.trim()) {
        result.image = overrides.image.trim();
    }
    if (Array.isArray(overrides.colors)) {
        const colors = overrides.colors.filter((c): c is string => typeof c === 'string' && !!c.trim());
        if (colors.length) {
            result.colors = colors;
        }
    }
    // Both sizes can be set on their own, so they may cross
    if (result.sizeMin > result.sizeMax) {
        result.sizeMin = result.sizeMax;
    }
    const factor = Number(intensity);
    if (Number.isFinite(factor) && factor >= 0) {
        result.count = Math.min(LIMITS.count[1], Math.round((result.count * factor) / 100));
    }
    return result;
}

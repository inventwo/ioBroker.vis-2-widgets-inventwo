/** Colors of the Chart widget: ECharts draws on a canvas, so CSS variables and gradients must be converted */
import { resolveColor } from '../effects/EffectRenderer';

/** Series colors without a theme */
const DEFAULT_PALETTE = ['#4fa3f7', '#ffb74d', '#81c784', '#e57373', '#ba68c8', '#4dd0e1', '#fff176', '#a1887f'];

/** Hue distance of the further series to the first one, so neighbouring lines stay distinguishable */
const HUE_STEPS = [0, 165, 90, 270, 45, 210, 130, 315];

export type Rgba = [number, number, number, number];

export interface GradientStop {
    offset: number;
    color: string;
}

export interface ParsedColor {
    /** Solid color, the first stop of a gradient */
    solid: string;
    /** Set for `linear-gradient(...)`: direction in the unit square and the stops */
    gradient?: { x: number; y: number; x2: number; y2: number; stops: GradientStop[] };
}

let canvasContext: CanvasRenderingContext2D | null | undefined;

/** Red, green, blue (0..255) and alpha (0..1) of a solid CSS color; null if the browser cannot read it */
export function toRgba(color: string): Rgba | null {
    canvasContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const ctx = canvasContext;
    if (!ctx || !color || !CSS.supports('color', color)) {
        return null;
    }
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
}

export function withAlpha(color: string, alpha: number): string {
    const rgba = toRgba(color);
    return rgba ? `rgba(${rgba[0]},${rgba[1]},${rgba[2]},${+(rgba[3] * alpha).toFixed(3)})` : color;
}

/** Splits at commas outside of parentheses */
function splitList(value: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let current = '';
    for (const char of value) {
        depth += char === '(' ? 1 : char === ')' ? -1 : 0;
        if (char === ',' && depth === 0) {
            parts.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    parts.push(current.trim());
    return parts;
}

/** Resolves `var()` and reads a `linear-gradient()`; `context` is the element the CSS variables apply to */
export function parseColor(value: string | undefined, context: Element): ParsedColor | null {
    const text = value?.trim();
    if (!text) {
        return null;
    }
    const match = /^(?:repeating-)?linear-gradient\((.*)\)$/is.exec(text);
    if (!match) {
        const solid = resolveColor(text, context);
        return solid ? { solid } : null;
    }
    const parts = splitList(match[1]);
    let angle = 180;
    const direction = parts[0].toLowerCase();
    if (direction.endsWith('deg')) {
        angle = parseFloat(direction);
        parts.shift();
    } else if (direction.startsWith('to ')) {
        angle = direction.includes('right')
            ? 90
            : direction.includes('left')
              ? 270
              : direction.includes('top')
                ? 0
                : 180;
        parts.shift();
    }
    const stops = parts.map((part, i) => {
        const position = /\s+(-?[\d.]+)%$/.exec(part);
        const color = position ? part.slice(0, position.index) : part;
        return {
            offset: position ? Math.max(0, Math.min(1, Number(position[1]) / 100)) : i / Math.max(1, parts.length - 1),
            color: resolveColor(color, context),
        };
    });
    if (!stops.length) {
        return null;
    }
    const x = Math.sin((angle * Math.PI) / 180) / 2;
    const y = -Math.cos((angle * Math.PI) / 180) / 2;
    return { solid: stops[0].color, gradient: { x: 0.5 - x, y: 0.5 - y, x2: 0.5 + x, y2: 0.5 + y, stops } };
}

function rotateHue([r, g, b]: Rgba, degrees: number): string {
    const max = Math.max(r, g, b) / 255;
    const min = Math.min(r, g, b) / 255;
    const lightness = (max + min) / 2;
    const delta = max - min;
    let hue = 0;
    if (delta) {
        if (max === r / 255) {
            hue = (((g - b) / 255 / delta) % 6) * 60;
        } else if (max === g / 255) {
            hue = ((b - r) / 255 / delta + 2) * 60;
        } else {
            hue = ((r - g) / 255 / delta + 4) * 60;
        }
    }
    const saturation = delta ? delta / (1 - Math.abs(2 * lightness - 1)) : 0;
    // a gray or very dark/bright accent would give lines that look all the same
    const s = Math.max(0.45, saturation);
    const l = Math.max(0.35, Math.min(0.68, lightness));
    return `hsl(${Math.round((hue + degrees + 360) % 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

/**
 * Color of a series without an own color: the first one gets the accent color of the theme, the further ones get
 * colors derived from it. Without a theme a fixed palette is used.
 */
export function defaultSeriesColor(index: number, accent: string | undefined, context: Element): string {
    const base = parseColor(accent, context)?.solid;
    const rgba = base ? toRgba(base) : null;
    if (!base || !rgba) {
        return DEFAULT_PALETTE[index % DEFAULT_PALETTE.length];
    }
    if (index === 0) {
        return base;
    }
    const round = Math.floor(index / HUE_STEPS.length);
    return toHex(rotateHue(rgba, HUE_STEPS[index % HUE_STEPS.length] + round * 22));
}

function toHex(color: string): string {
    const rgba = toRgba(color);
    return rgba ? `rgb(${rgba[0]},${rgba[1]},${rgba[2]})` : color;
}

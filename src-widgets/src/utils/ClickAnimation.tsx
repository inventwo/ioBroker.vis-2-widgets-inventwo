import React from 'react';

import type { UniversalWidgetClickFeedbackStyles } from '../types/UniversalWidgetValueData';

/** Animations of a tile when it is pressed; `none` = off */
export const CLICK_ANIMATIONS = ['none', 'press', 'ripple', 'pulse', 'bounce', 'shake'] as const;
export type ClickAnimationType = (typeof CLICK_ANIMATIONS)[number];

type Styles = Partial<UniversalWidgetClickFeedbackStyles>;

/** One wave of the ripple animation, in px of the unscaled tile */
export interface ClickRipple {
    id: number;
    /** Button: 'single' in singleButton mode, the 1-based index in separatedButtons mode */
    key: number | 'single';
    x: number;
    y: number;
    size: number;
}

const DEFAULT_DURATION = 400;
const DEFAULT_RIPPLE_COLOR = 'rgba(255, 255, 255, 0.5)';
const DEFAULT_PULSE_COLOR = 'rgba(255, 255, 255, 0.6)';

/**
 * Each one-shot animation exists twice (`-0`, `-1`): switching between both names restarts the animation on the next
 * click without remounting the tile (which would reload images and views in the tile).
 * The strength comes in as `--iw-ca-s` (1 = 100 %), the color as `--iw-ca-c`.
 */
function oneShotKeyframes(name: string, frames: string): string {
    return `@keyframes iw-ca-${name}-0 { ${frames} } @keyframes iw-ca-${name}-1 { ${frames} }`;
}

export const CLICK_ANIMATION_CSS = `
${oneShotKeyframes(
    'bounce',
    `0% { transform: scale(1); }
    30% { transform: scale(calc(1 - 0.08 * var(--iw-ca-s, 1))); }
    60% { transform: scale(calc(1 + 0.05 * var(--iw-ca-s, 1))); }
    80% { transform: scale(calc(1 - 0.02 * var(--iw-ca-s, 1))); }
    100% { transform: scale(1); }`,
)}
${oneShotKeyframes(
    'shake',
    `0%, 100% { transform: translateX(0); }
    15% { transform: translateX(calc(-6px * var(--iw-ca-s, 1))); }
    30% { transform: translateX(calc(6px * var(--iw-ca-s, 1))); }
    45% { transform: translateX(calc(-4px * var(--iw-ca-s, 1))); }
    60% { transform: translateX(calc(4px * var(--iw-ca-s, 1))); }
    75% { transform: translateX(calc(-2px * var(--iw-ca-s, 1))); }
    90% { transform: translateX(calc(2px * var(--iw-ca-s, 1))); }`,
)}
${oneShotKeyframes(
    'pulse',
    `0% { transform: scale(1); filter: drop-shadow(0 0 0 var(--iw-ca-c)); }
    35% { transform: scale(calc(1 + 0.03 * var(--iw-ca-s, 1))); filter: drop-shadow(0 0 calc(14px * var(--iw-ca-s, 1)) var(--iw-ca-c)); }
    100% { transform: scale(1); filter: drop-shadow(0 0 0 transparent); }`,
)}
@keyframes iw-ca-ripple { from { transform: scale(0); opacity: var(--iw-ca-o, 1); } to { transform: scale(1); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
    .iw-ca { animation: none !important; transition: none !important; transform: none !important; }
    .iw-ca-ripple { display: none; }
}
`;

/** The selected animation; unknown values (e.g. from an older version) are `none` */
export function getClickAnimation(styles: Styles): ClickAnimationType {
    const value = styles.clickAnimation;
    return CLICK_ANIMATIONS.includes(value as ClickAnimationType) ? (value as ClickAnimationType) : 'none';
}

export function getClickAnimationDuration(styles: Styles): number {
    const duration = Number(styles.clickAnimationDuration);
    return Number.isFinite(duration) && duration > 0 ? Math.min(3000, duration) : DEFAULT_DURATION;
}

function getStrength(styles: Styles): number {
    const strength = Number(styles.clickAnimationStrength);
    return Number.isFinite(strength) && strength > 0 ? Math.min(300, strength) / 100 : 1;
}

/** True if the animation is a one-shot animation of the whole tile, restarted by a counter */
export function isOneShotAnimation(type: ClickAnimationType): boolean {
    return type === 'bounce' || type === 'shake' || type === 'pulse';
}

/**
 * Style of the outer element of a tile.
 *
 * @param styles - the click feedback settings of the tile
 * @param pressed - the tile is held down right now (`press`)
 * @param count - number of the last click of this tile; 0 = not clicked yet (one-shot animations)
 */
export function getClickAnimationStyle(styles: Styles, pressed: boolean, count: number): React.CSSProperties {
    const type = getClickAnimation(styles);
    const duration = getClickAnimationDuration(styles);
    const strength = getStrength(styles);
    const style: Record<string, string | number> = {};
    if (type === 'press') {
        const scale = Math.max(0.5, 1 - 0.06 * strength);
        style.transform = pressed ? `scale(${scale})` : 'scale(1)';
        // down quick, up with a little overshoot
        style.transition = pressed
            ? `transform ${Math.round(duration * 0.4)}ms ease-out`
            : `transform ${Math.round(duration * 0.6)}ms cubic-bezier(0.34, 1.56, 0.64, 1)`;
    } else if (isOneShotAnimation(type) && count > 0) {
        style.animation = `iw-ca-${type}-${count % 2} ${duration}ms ease-out`;
        style['--iw-ca-s'] = strength;
        if (type === 'pulse') {
            style['--iw-ca-c'] = styles.clickAnimationColor || DEFAULT_PULSE_COLOR;
        }
    }
    return style;
}

/** Position and size of a new ripple wave in px of the unscaled element, from a pointer event on it */
export function getRippleGeometry(
    e: React.PointerEvent<HTMLElement>,
    element: HTMLElement,
): { x: number; y: number; size: number } {
    const rect = element.getBoundingClientRect();
    const width = element.offsetWidth || rect.width;
    const height = element.offsetHeight || rect.height;
    // The view may be scaled (e.g. "scale content to fit"): the pointer position is in screen px
    const x = rect.width ? ((e.clientX - rect.left) / rect.width) * width : width / 2;
    const y = rect.height ? ((e.clientY - rect.top) / rect.height) * height : height / 2;
    // Radius up to the farthest corner, so the wave covers the whole tile
    const radius = Math.sqrt(Math.max(x, width - x) ** 2 + Math.max(y, height - y) ** 2);
    return { x, y, size: radius * 2 };
}

/** Layer with the ripple waves of one tile; laid over the content, clipped by its parent */
export function ClickRipples({
    ripples,
    styles,
    borderRadius,
}: {
    ripples: ClickRipple[];
    styles: Styles;
    borderRadius?: string;
}): React.JSX.Element | null {
    if (!ripples.length) {
        return null;
    }
    const duration = getClickAnimationDuration(styles);
    const color = styles.clickAnimationColor || DEFAULT_RIPPLE_COLOR;
    const opacity = Math.min(1, getStrength(styles));
    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                overflow: 'hidden',
                borderRadius,
                pointerEvents: 'none',
            }}
        >
            {ripples.map(ripple => (
                <span
                    key={ripple.id}
                    className="iw-ca-ripple"
                    style={
                        {
                            position: 'absolute',
                            left: ripple.x - ripple.size / 2,
                            top: ripple.y - ripple.size / 2,
                            width: ripple.size,
                            height: ripple.size,
                            borderRadius: '50%',
                            background: color,
                            transform: 'scale(0)',
                            animation: `iw-ca-ripple ${duration}ms ease-out forwards`,
                            '--iw-ca-o': opacity,
                        } as React.CSSProperties
                    }
                />
            ))}
        </div>
    );
}

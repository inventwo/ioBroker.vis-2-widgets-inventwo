import React from 'react';

import type { UniversalWidgetBorderAnimStyles, UniversalWidgetBorderStyles } from '../types/UniversalWidgetValueData';

type Styles = Partial<UniversalWidgetBorderAnimStyles & UniversalWidgetBorderStyles>;

/** Ids of the keyframes; the style element is repeated per tile, which is harmless */
const CSS = `
@property --iw-ba-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes iw-ba-spin { to { --iw-ba-angle: 360deg; } }
@property --iw-ba-color { syntax: '<color>'; inherits: false; initial-value: transparent; }
@keyframes iw-ba-shift { 0%, 100% { --iw-ba-color: var(--iw-ba-k1); } 33% { --iw-ba-color: var(--iw-ba-k2); } 66% { --iw-ba-color: var(--iw-ba-k3); } }
@keyframes iw-ba-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
@media (prefers-reduced-motion: reduce) { .iw-ba-ring { animation: none !important; } }
`;

/** The thickness per side of the normal border, which the animated border takes over */
function sizes(styles: Styles): [number, number, number, number] {
    return [
        styles.borderSizeTop ?? 0,
        styles.borderSizeRight ?? 0,
        styles.borderSizeBottom ?? 0,
        styles.borderSizeLeft ?? 0,
    ];
}

/** An animated border is on, if it has a style and the tile has a border (a size and a style) */
export function hasBorderAnimation(styles: Styles): boolean {
    return (
        !!styles.borderAnimStyle &&
        styles.borderAnimStyle !== 'none' &&
        !!styles.borderStyle &&
        styles.borderStyle !== 'none' &&
        Math.max(...sizes(styles)) > 0
    );
}

function background(styles: Styles): string {
    const color1 = styles.borderAnimColor1 || '#00e5ff';
    const color2 = styles.borderAnimColor2 || '';
    const color3 = styles.borderAnimColor3 || '';
    if (styles.borderAnimStyle === 'spark') {
        // a comet: the head is sharp, the tail fades out; the second color is the track it runs on
        const track = color2 || 'transparent';
        const length = Math.min(95, Math.max(2, styles.borderAnimLength ?? 20));
        return `conic-gradient(from var(--iw-ba-angle), ${track} 0%, ${track} ${100 - length}%, ${color1} 99.6%, ${track} 100%)`;
    }
    if (styles.borderAnimStyle === 'pulse') {
        return color1;
    }
    if (styles.borderAnimStyle === 'colorshift') {
        return 'var(--iw-ba-color)';
    }
    if (styles.borderAnimStyle === 'ants') {
        // dashes that march along the border; the second color fills the gaps
        const step = 180 / Math.min(90, Math.max(2, styles.borderAnimDashes ?? 24));
        const gap = color2 || 'transparent';
        return `repeating-conic-gradient(from var(--iw-ba-angle), ${color1} 0deg ${step}deg, ${gap} ${step}deg ${step * 2}deg)`;
    }
    const colors = [color1, color2 || '#ff2bd6', color3].filter(Boolean);
    return `conic-gradient(from var(--iw-ba-angle), ${[...colors, colors[0]].join(', ')})`;
}

/**
 * The animated border of a tile, laid over the tile like a normal border.
 * A rectangle is a ring (padding + mask); another shape uses the path of its outline as mask,
 * clipped to the inside of the shape, so the width is the same as for a rectangle.
 */
export default function BorderAnimation({
    styles,
    borderRadius,
    pathD,
    clipId,
}: {
    styles: Styles;
    /** CSS border radius of a rectangle */
    borderRadius?: string;
    /** Outline of another shape in a 0–100 coordinate system */
    pathD?: string;
    clipId?: string;
}): React.JSX.Element | null {
    if (!hasBorderAnimation(styles)) {
        return null;
    }
    const width = Math.max(...sizes(styles));
    const duration = Math.max(0.2, styles.borderAnimSpeed ?? 4);
    const pulse = styles.borderAnimStyle === 'pulse';
    const shift = styles.borderAnimStyle === 'colorshift';
    const name = pulse ? 'iw-ba-pulse' : shift ? 'iw-ba-shift' : 'iw-ba-spin';
    const animation = `${name} ${duration}s ${pulse ? 'ease-in-out' : 'linear'} infinite ${
        styles.borderAnimReverse ? 'reverse' : 'normal'
    }`;

    let ring: React.CSSProperties;
    if (pathD) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${pathD}" fill="none" stroke="#000" stroke-width="${width * 2}" vector-effect="non-scaling-stroke"/></svg>`;
        const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
        ring = {
            clipPath: clipId ? `url(#${clipId})` : undefined,
            WebkitMaskImage: mask,
            maskImage: mask,
            WebkitMaskSize: '100% 100%',
            maskSize: '100% 100%',
        };
    } else {
        const mask = 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)';
        ring = {
            padding: sizes(styles)
                .map(size => `${size}px`)
                .join(' '),
            boxSizing: 'border-box',
            borderRadius,
            WebkitMask: mask,
            mask,
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
        };
    }

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                filter: styles.borderAnimGlow
                    ? `drop-shadow(0 0 ${styles.borderAnimGlow}px ${styles.borderAnimColor1 || '#00e5ff'})`
                    : undefined,
            }}
        >
            <style>{CSS}</style>
            <div
                className="iw-ba-ring"
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: background(styles),
                    animation,
                    ...(shift
                        ? ({
                              '--iw-ba-k1': styles.borderAnimColor1 || '#00e5ff',
                              '--iw-ba-k2': styles.borderAnimColor2 || '#ff2bd6',
                              '--iw-ba-k3': styles.borderAnimColor3 || styles.borderAnimColor1 || '#00e5ff',
                          } as React.CSSProperties)
                        : {}),
                    ...ring,
                }}
            />
        </div>
    );
}

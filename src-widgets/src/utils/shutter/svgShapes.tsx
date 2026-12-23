/**
 * Flat SVG shapes of the shutter drawing. All shapes are filled areas, so every color may also be a CSS gradient
 * (which SVG itself cannot paint).
 */
import React from 'react';

export type Point = [number, number];

const f = (n: number): number => Math.round(n * 100) / 100;

/** Closed path through the points with rounded corners */
export function polygon(points: Point[], radius: number): string {
    let d = '';
    points.forEach((point, i) => {
        const towards = (other: Point): string => {
            const length = Math.hypot(other[0] - point[0], other[1] - point[1]) || 1;
            const k = Math.min(radius, length / 2) / length;
            return `${f(point[0] + (other[0] - point[0]) * k)} ${f(point[1] + (other[1] - point[1]) * k)}`;
        };
        const previous = points[(i + points.length - 1) % points.length];
        const next = points[(i + 1) % points.length];
        d += `${i ? 'L' : 'M'}${towards(previous)}Q${f(point[0])} ${f(point[1])} ${towards(next)}`;
    });
    return `${d}Z`;
}

export function roundedRect(x: number, y: number, width: number, height: number, radius: number): string {
    if (width <= 0 || height <= 0) {
        return '';
    }
    return polygon(
        [
            [x, y],
            [x + width, y],
            [x + width, y + height],
            [x, y + height],
        ],
        radius,
    );
}

/** A filled path; with two subpaths the inner one is a hole */
export function SvgFill(props: { d: string; paint: string; opacity?: number }): React.JSX.Element | null {
    const { d, paint, opacity } = props;
    const id = `iw-shutter-${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
    if (!d || !paint) {
        return null;
    }
    if (!paint.includes('gradient(')) {
        return (
            <path
                d={d}
                style={{ fill: paint }}
                fillRule="evenodd"
                opacity={opacity}
            />
        );
    }
    return (
        <g opacity={opacity}>
            <clipPath id={id}>
                <path
                    d={d}
                    clipRule="evenodd"
                />
            </clipPath>
            <foreignObject
                x="-20%"
                y="-20%"
                width="140%"
                height="140%"
                clipPath={`url(#${id})`}
            >
                <div style={{ width: '100%', height: '100%', background: paint }} />
            </foreignObject>
        </g>
    );
}

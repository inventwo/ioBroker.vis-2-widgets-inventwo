import React from 'react';

/** Shared drawing code of the circular arc used by the Radial Slider and the Thermostat widget. */

function splitOutsideParens(str: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let current = '';
    for (const ch of str) {
        if (ch === '(') {
            depth++;
        } else if (ch === ')') {
            depth--;
        }
        if (ch === ',' && depth === 0) {
            parts.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    if (current.trim()) {
        parts.push(current.trim());
    }
    return parts;
}

/** Converts a CSS `linear-gradient(...)` into an SVG gradient definition, `null` for any other color */
export function cssGradientToSvgDef(
    colorValue: string,
    id: string,
    size: number,
): { def: React.JSX.Element; strokeRef: string } | null {
    const trimmed = colorValue?.trim() ?? '';
    const match = trimmed.match(/^linear-gradient\((.+)\)$/s);
    if (!match) {
        return null;
    }

    const parts = splitOutsideParens(match[1]);
    let startIdx = 0;
    let angle = 180;

    const firstPart = parts[0]?.trim();
    if (firstPart && /^-?\d+(\.\d+)?deg$/i.test(firstPart)) {
        angle = parseFloat(firstPart);
        startIdx = 1;
    }

    const stops: Array<{ color: string; position: number }> = [];
    for (let i = startIdx; i < parts.length; i++) {
        const part = parts[i].trim();
        const stopMatch = part.match(/^(.*?)\s+(-?\d+(?:\.\d+)?)%\s*$/);
        if (stopMatch) {
            stops.push({ color: stopMatch[1].trim(), position: parseFloat(stopMatch[2]) / 100 });
        } else {
            stops.push({ color: part, position: -1 });
        }
    }

    if (stops.length === 0) {
        return null;
    }
    if (stops[0].position === -1) {
        stops[0].position = 0;
    }
    if (stops[stops.length - 1].position === -1) {
        stops[stops.length - 1].position = 1;
    }
    for (let i = 1; i < stops.length - 1; i++) {
        if (stops[i].position === -1) {
            let nextSet = i + 1;
            while (nextSet < stops.length && stops[nextSet].position === -1) {
                nextSet++;
            }
            stops[i].position =
                stops[i - 1].position +
                ((stops[nextSet].position - stops[i - 1].position) * (i - (i - 1))) / (nextSet - (i - 1));
        }
    }

    const rad = (angle * Math.PI) / 180;
    const cx = size / 2;
    const cy = size / 2;
    const halfLen = (size * Math.SQRT2) / 2;

    const x1 = cx - Math.sin(rad) * halfLen;
    const y1 = cy + Math.cos(rad) * halfLen;
    const x2 = cx + Math.sin(rad) * halfLen;
    const y2 = cy - Math.cos(rad) * halfLen;

    const def = (
        <linearGradient
            key={id}
            id={id}
            gradientUnits="userSpaceOnUse"
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
        >
            {stops.map((stop, idx) => (
                <stop
                    key={idx}
                    offset={`${stop.position * 100}%`}
                    stopColor={stop.color}
                />
            ))}
        </linearGradient>
    );

    return { def, strokeRef: `url(#${id})` };
}

/** Point on a circle; angle 0 is at the top, increasing clockwise */
export function polarToCartesian(
    centerX: number,
    centerY: number,
    radius: number,
    angleInDegrees: number,
): { x: number; y: number } {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
        x: centerX + radius * Math.cos(angleInRadians),
        y: centerY + radius * Math.sin(angleInRadians),
    };
}

export function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number): string {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    let arcSpan = endAngle - startAngle;
    if (arcSpan < 0) {
        arcSpan += 360;
    }
    const largeArcFlag = arcSpan > 180 ? '1' : '0';
    return ['M', start.x, start.y, 'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(' ');
}

/**
 * Converts a pointer position (relative to the center of the arc) into a value.
 * Outside of the arc the value snaps to the nearer end.
 */
export function valueFromPointer(
    dx: number,
    dy: number,
    startAngle: number,
    endAngle: number,
    minValue: number,
    maxValue: number,
    step: number,
): number {
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) {
        angle += 360;
    }

    let totalAngle = endAngle - startAngle;
    if (totalAngle < 0) {
        totalAngle += 360;
    }

    let normalizedAngle = angle - startAngle;
    if (normalizedAngle < 0) {
        normalizedAngle += 360;
    }

    // Snap to nearest boundary when outside valid range
    if (normalizedAngle > totalAngle) {
        const distanceToStartAngle = Math.min(normalizedAngle, 360 - normalizedAngle);
        const distanceToEndAngle = Math.abs(normalizedAngle - totalAngle);
        normalizedAngle = distanceToStartAngle < distanceToEndAngle ? 0 : totalAngle;
    }

    const percentage = normalizedAngle / totalAngle;
    let newValue = minValue + percentage * (maxValue - minValue);
    const useStep = step || 1;
    newValue = Math.round(newValue / useStep) * useStep;
    return Math.max(minValue, Math.min(maxValue, newValue));
}

export interface RadialArcProps {
    /** Side length of the square the arc is drawn into */
    size: number;
    /** Prefix for the SVG gradient ids, must be unique per widget instance on a page */
    idPrefix: string;
    startAngle: number;
    endAngle: number;
    minValue: number;
    maxValue: number;
    value: number;

    trackWidth: number;
    trackColor: string;
    /** Color of the active part; a matching color zone is already resolved by the caller */
    activeColor: string;
    trackShadow?: { x: number; y: number; blur: number; color: string };

    /** Zone stops from `getColorZoneStops()`; `null` if zones are not shown as segments */
    zoneStops?: { pos: number; color: string }[] | null;
    zoneMode?: 'active' | 'segments' | 'track';
    zoneTransition?: string;

    /** Thumb; hidden when the size is 0 */
    thumbSize?: number;
    thumbColor?: string;
    thumbShadow?: { x: number; y: number; blur: number; color: string };

    showScale?: boolean;
    scaleInterval?: number | string | null;
    scaleMinorCount?: number;
    scaleTickLength?: number;
    scaleTickWidth?: number;
    scaleColor?: string;
    scaleLabels?: string;
    scaleLabelSize?: number;
    scaleLabelColor?: string;
    fontFamily?: string;
    formatNumber?: (value: number) => string;

    showNeedle?: boolean;
    needleColor?: string;
    needleWidth?: number;
    needleLength?: number;
    needleCapSize?: number;
}

/** Radius of the track inside a square with the side length `size` */
export function arcRadius(size: number, trackWidth: number, thumbSize: number): number {
    return Math.max(10, (size - trackWidth - thumbSize) / 2);
}

/** The circular track with active part, color zones, scale, thumb and needle (no value texts) */
export default function RadialArc(props: RadialArcProps): React.JSX.Element {
    const { size, startAngle, endAngle, minValue, maxValue } = props;
    // A value outside of the range (e.g. from the datapoint) is drawn at the nearer end of the arc
    const value = Math.max(minValue, Math.min(maxValue, Number.isFinite(props.value) ? props.value : minValue));
    const centerX = size / 2;
    const centerY = size / 2;
    const thumbSize = Number(props.thumbSize ?? 16);
    const trackWidth = Number(props.trackWidth) || 0;
    const radius = arcRadius(size, trackWidth, thumbSize);

    let totalAngle = endAngle - startAngle;
    if (totalAngle < 0) {
        totalAngle += 360;
    }

    const percentage = (value - minValue) / (maxValue - minValue);
    const currentAngle = startAngle + percentage * totalAngle;

    const trackPath = describeArc(centerX, centerY, radius, startAngle, endAngle);
    const activePath = describeArc(centerX, centerY, radius, startAngle, currentAngle);
    const thumbPosition = polarToCartesian(centerX, centerY, radius, currentAngle);

    // Zone mode "segments": the active arc is drawn as several partial arcs, one per zone
    // (hard cut) or as many small slices with mixed colors (smooth transition).
    // `mix` is a CSS color-mix() value; browsers that don't know it fall back to `color`.
    const zoneSegments: { from: number; to: number; color: string; mix?: string }[] = [];
    const zoneStops = props.zoneStops;
    const fraction = Math.max(0, Math.min(1, Number.isFinite(percentage) ? percentage : 0));
    // mode "track": the zones are always shown along the whole arc, independent of the value
    const zoneFraction = props.zoneMode === 'track' ? 1 : fraction;
    if (zoneStops && zoneFraction > 0) {
        if (props.zoneTransition === 'smooth') {
            const sliceCount = Math.max(1, Math.ceil((zoneFraction * totalAngle) / 3));
            for (let k = 0; k < sliceCount; k++) {
                const from = (k / sliceCount) * zoneFraction;
                const to = ((k + 1) / sliceCount) * zoneFraction;
                const mid = (from + to) / 2;
                let idx = 0;
                for (let i = 0; i < zoneStops.length; i++) {
                    if (zoneStops[i].pos <= mid) {
                        idx = i;
                    }
                }
                const stop = zoneStops[idx];
                const next = zoneStops[idx + 1];
                let mix: string | undefined;
                if (next && next.pos > stop.pos) {
                    const share = ((mid - stop.pos) / (next.pos - stop.pos)) * 100;
                    mix = `color-mix(in srgb, ${next.color} ${share.toFixed(1)}%, ${stop.color})`;
                }
                zoneSegments.push({ from, to, color: stop.color, mix });
            }
        } else {
            zoneStops.forEach((stop, i) => {
                const to = Math.min(zoneStops[i + 1]?.pos ?? 1, zoneFraction);
                if (to > stop.pos) {
                    zoneSegments.push({ from: stop.pos, to, color: stop.color });
                }
            });
        }
    }
    const firstSegment = zoneSegments[0];
    const lastSegment = zoneSegments[zoneSegments.length - 1];
    const arcStartPosition = polarToCartesian(centerX, centerY, radius, startAngle);
    const zoneEndPosition = polarToCartesian(centerX, centerY, radius, startAngle + zoneFraction * totalAngle);

    // Scale: ticks (and optional labels) on the inner side of the track
    const range = Number(maxValue) - Number(minValue);
    const scaleTicks: { value: number; major: boolean }[] = [];
    if (props.showScale && range > 0) {
        let interval = Number(props.scaleInterval);
        if (!(interval > 0)) {
            interval = range / 10;
        }
        // never draw an absurd number of ticks
        interval = Math.max(interval, range / 200);
        const minorCount = Math.max(0, Math.min(9, Math.round(Number(props.scaleMinorCount) || 0)));
        const majorCount = Math.floor(range / interval + 1e-9);
        for (let i = 0; i <= majorCount; i++) {
            const tickValue = Number(minValue) + i * interval;
            scaleTicks.push({ value: tickValue, major: true });
            for (let m = 1; m <= minorCount; m++) {
                const minorValue = tickValue + (m * interval) / (minorCount + 1);
                if (minorValue < Number(maxValue) - 1e-9) {
                    scaleTicks.push({ value: minorValue, major: false });
                }
            }
        }
        if (majorCount * interval < range - 1e-9) {
            scaleTicks.push({ value: Number(maxValue), major: true });
        }
    }
    const tickLength = Number(props.scaleTickLength) || 8;
    const tickOuterRadius = radius - trackWidth / 2 - 3;
    const scaleLabels = props.scaleLabels ?? 'none';
    const scaleLabelSize = Number(props.scaleLabelSize) || 11;
    const scaleLabelRadius = tickOuterRadius - tickLength - 4 - scaleLabelSize;
    const valueToAngle = (v: number): number => startAngle + ((v - Number(minValue)) / range) * totalAngle;
    const formatNumber = props.formatNumber ?? ((v: number): string => String(v));

    // Needle from the center to the current value
    const needleLength = Number(props.needleLength) || 80;
    const needleTip = polarToCartesian(
        centerX,
        centerY,
        (radius * needleLength) / 100,
        startAngle + fraction * totalAngle,
    );
    const needleCapSize = Number(props.needleCapSize ?? 12);

    const trackGradient = cssGradientToSvgDef(props.trackColor, `${props.idPrefix}TrackColorGradient`, size);
    const trackActiveGradient = cssGradientToSvgDef(
        props.activeColor,
        `${props.idPrefix}TrackActiveColorGradient`,
        size,
    );
    const trackStroke = trackGradient ? trackGradient.strokeRef : props.trackColor;
    const trackActiveStroke = trackActiveGradient ? trackActiveGradient.strokeRef : props.activeColor;
    const trackShadow = props.trackShadow;
    const thumbShadow = props.thumbShadow;

    return (
        <svg
            width={size}
            height={size}
            style={{ overflow: 'visible' }}
        >
            {(trackGradient || trackActiveGradient) && (
                <defs>
                    {trackGradient?.def}
                    {trackActiveGradient?.def}
                </defs>
            )}
            {/* Background track */}
            <path
                d={trackPath}
                fill="none"
                stroke={trackStroke}
                strokeWidth={trackWidth}
                strokeLinecap="round"
                style={
                    trackShadow
                        ? {
                              filter: `drop-shadow(${trackShadow.x}px ${trackShadow.y}px ${trackShadow.blur}px ${trackShadow.color})`,
                          }
                        : undefined
                }
            />
            {/* Active track */}
            {zoneSegments.length === 0 ? (
                <path
                    d={activePath}
                    fill="none"
                    stroke={trackActiveStroke}
                    strokeWidth={trackWidth}
                    strokeLinecap="round"
                />
            ) : (
                <>
                    {/* round cap at the start of the arc */}
                    <circle
                        cx={arcStartPosition.x}
                        cy={arcStartPosition.y}
                        r={trackWidth / 2}
                        fill={firstSegment.color}
                        style={firstSegment.mix ? { fill: firstSegment.mix } : undefined}
                    />
                    {zoneSegments.map((segment, idx) => (
                        <path
                            key={idx}
                            d={describeArc(
                                centerX,
                                centerY,
                                radius,
                                startAngle + segment.from * totalAngle,
                                // small overlap so no gaps show between neighbouring segments
                                startAngle + segment.to * totalAngle + (idx < zoneSegments.length - 1 ? 0.4 : 0),
                            )}
                            fill="none"
                            stroke={segment.color}
                            strokeWidth={trackWidth}
                            strokeLinecap="butt"
                            style={segment.mix ? { stroke: segment.mix } : undefined}
                        />
                    ))}
                    {/* round cap at the end of the colored arc */}
                    <circle
                        cx={zoneEndPosition.x}
                        cy={zoneEndPosition.y}
                        r={trackWidth / 2}
                        fill={lastSegment.color}
                        style={lastSegment.mix ? { fill: lastSegment.mix } : undefined}
                    />
                </>
            )}
            {/* Scale ticks and labels */}
            {scaleTicks.map((tick, idx) => {
                const angle = valueToAngle(tick.value);
                const outer = polarToCartesian(centerX, centerY, tickOuterRadius, angle);
                const inner = polarToCartesian(
                    centerX,
                    centerY,
                    tickOuterRadius - (tick.major ? tickLength : tickLength * 0.55),
                    angle,
                );
                return (
                    <line
                        key={`tick${idx}`}
                        x1={outer.x}
                        y1={outer.y}
                        x2={inner.x}
                        y2={inner.y}
                        stroke={props.scaleColor || 'rgb(200,200,200)'}
                        strokeWidth={
                            tick.major
                                ? Number(props.scaleTickWidth) || 2
                                : Math.max(1, (Number(props.scaleTickWidth) || 2) / 2)
                        }
                        strokeLinecap="round"
                    />
                );
            })}
            {scaleLabels !== 'none' &&
                scaleTicks
                    .filter(
                        tick =>
                            tick.major &&
                            (scaleLabels === 'all' ||
                                Math.abs(tick.value - Number(minValue)) < 1e-9 ||
                                Math.abs(tick.value - Number(maxValue)) < 1e-9),
                    )
                    .map((tick, idx) => {
                        const pos = polarToCartesian(centerX, centerY, scaleLabelRadius, valueToAngle(tick.value));
                        return (
                            <text
                                key={`label${idx}`}
                                x={pos.x}
                                y={pos.y}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fontSize={scaleLabelSize}
                                fontFamily={props.fontFamily}
                                fill={props.scaleLabelColor || 'rgb(200,200,200)'}
                                style={{ pointerEvents: 'none' }}
                            >
                                {formatNumber(parseFloat(tick.value.toPrecision(10)))}
                            </text>
                        );
                    })}
            {/* Thumb (hidden when its size is 0, e.g. for a pure gauge) */}
            {thumbSize > 0 && (
                <circle
                    cx={thumbPosition.x}
                    cy={thumbPosition.y}
                    r={thumbSize / 2}
                    fill={props.thumbColor}
                    style={
                        thumbShadow
                            ? {
                                  filter: `drop-shadow(${thumbShadow.x}px ${thumbShadow.y}px ${thumbShadow.blur}px ${thumbShadow.color})`,
                              }
                            : undefined
                    }
                />
            )}
            {/* Needle */}
            {props.showNeedle && (
                <>
                    <line
                        x1={centerX}
                        y1={centerY}
                        x2={needleTip.x}
                        y2={needleTip.y}
                        stroke={props.needleColor || 'rgb(255,255,255)'}
                        strokeWidth={Number(props.needleWidth) || 3}
                        strokeLinecap="round"
                    />
                    {needleCapSize > 0 && (
                        <circle
                            cx={centerX}
                            cy={centerY}
                            r={needleCapSize / 2}
                            fill={props.needleColor || 'rgb(255,255,255)'}
                        />
                    )}
                </>
            )}
        </svg>
    );
}

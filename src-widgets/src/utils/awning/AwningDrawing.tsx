/**
 * Top view of an awning, as seen on a floor plan: the cassette at the wall, the fabric which extends away from it and
 * the front bar with the valance. The drawing can be turned to any direction. Pure view: all values come in as props.
 */
import { Box } from '@mui/material';
import React from 'react';

export interface AwningDrawingStyle {
    fabricPattern: 'plain' | 'striped';
    fabricColor: string;
    stripeColor: string;
    stripeWidth: number;
    fabricRadius: number;
    valanceHeight: number;
    cassetteColor: string;
    cassetteHeight: number;
    barColor: string;
    barHeight: number;
    targetColor: string;
    lockColor: string;
    awningShadowColor: string;
    awningShadowX: number;
    awningShadowY: number;
    awningShadowBlur: number;
}

interface AwningDrawingProps {
    style: AwningDrawingStyle;
    /** Extended part, 0 (retracted) .. 1; null while the position is unknown */
    extended: number | null;
    /** Extended part the awning is heading to; null without a differing target */
    target: number | null;
    /** Clockwise, in degrees: 0 extends downwards, 90 to the left, 180 upwards, 270 to the right */
    direction: number;
    locked: boolean;
    draggable: boolean;
    /** Measured size of the area, the drawing is turned and scaled to fit into it */
    size: { width: number; height: number };
    areaRef: React.RefObject<HTMLDivElement | null>;
    onPointerDown: (e: React.PointerEvent<HTMLElement>, grip: boolean) => void;
}

/** Height of the invisible touch grip at the front bar */
const GRIP = 28;

/**
 * Size of the drawing before it is turned: `width` along the wall, `depth` in the direction it extends. Turned by a
 * multiple of 90 degrees it fills the area, in between it is scaled down until its corners fit.
 */
export function fitAwning(
    area: { width: number; height: number },
    direction: number,
): { width: number; depth: number } {
    const angle = (direction * Math.PI) / 180;
    const sin = Math.abs(Math.sin(angle));
    const cos = Math.abs(Math.cos(angle));
    const sideways = sin > cos;
    const width = sideways ? area.height : area.width;
    const depth = sideways ? area.width : area.height;
    if (width <= 0 || depth <= 0) {
        return { width: 0, depth: 0 };
    }
    const scale = Math.min(area.width / (width * cos + depth * sin), area.height / (width * sin + depth * cos), 1);
    return { width: width * scale, depth: depth * scale };
}

/** Length the front bar travels, in pixels of the drawing */
export function awningTravel(style: AwningDrawingStyle, depth: number): number {
    return Math.max(1, depth - style.cassetteHeight - style.barHeight - style.valanceHeight);
}

const mask = (image: string, extra: Record<string, string> = {}): Record<string, string> => {
    const result: Record<string, string> = { maskImage: image, WebkitMaskImage: image };
    Object.entries(extra).forEach(([key, value]) => {
        result[`mask${key}`] = value;
        result[`WebkitMask${key}`] = value;
    });
    return result;
};

/** Fabric with its stripes; the stripes run from the wall to the front and are centered */
function Fabric(props: { style: AwningDrawingStyle; sx: Record<string, unknown> }): React.JSX.Element {
    const { style, sx } = props;
    const stripe = Math.max(2, style.stripeWidth);
    return (
        <Box sx={{ position: 'absolute', left: 0, right: 0, background: style.fabricColor, ...sx }}>
            {style.fabricPattern === 'striped' && (
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        background: style.stripeColor,
                        ...mask(`linear-gradient(90deg, #000 50%, transparent 50%)`, {
                            Size: `${stripe * 2}px 100%`,
                            Position: `calc(50% + ${stripe / 2}px) 0`,
                        }),
                    }}
                />
            )}
        </Box>
    );
}

export default function AwningDrawing(props: AwningDrawingProps): React.JSX.Element {
    const { style, extended, target, direction, locked, draggable, size, areaRef, onPointerDown } = props;
    const { width, depth } = fitAwning(size, direction);
    const travel = awningTravel(style, depth);
    const length = (extended ?? 0) * travel;
    const open = length > 0.5;
    const stripe = Math.max(2, style.stripeWidth);
    const front = style.cassetteHeight + length;
    const lockSize = Math.max(16, Math.min(34, Math.min(width, depth) * 0.22));

    return (
        <Box
            ref={areaRef}
            sx={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', userSelect: 'none' }}
        >
            {width > 0 && (
                <Box
                    onPointerDown={draggable ? e => onPointerDown(e, false) : undefined}
                    sx={{
                        position: 'absolute',
                        left: (size.width - width) / 2,
                        top: (size.height - depth) / 2,
                        width,
                        height: depth,
                        transform: `rotate(${direction}deg)`,
                        cursor: draggable ? 'grab' : 'default',
                    }}
                >
                    {/* a filter and not a box shadow, so the shadow follows the scalloped valance */}
                    <Box
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            pointerEvents: 'none',
                            filter: style.awningShadowColor
                                ? `drop-shadow(${style.awningShadowX}px ${style.awningShadowY}px ${style.awningShadowBlur}px ${style.awningShadowColor})`
                                : 'none',
                        }}
                    >
                        {open && (
                            <Fabric
                                style={style}
                                sx={{ top: style.cassetteHeight, height: length }}
                            />
                        )}
                        {open && style.valanceHeight > 0 && (
                            <Fabric
                                style={style}
                                sx={{
                                    top: front + style.barHeight,
                                    height: style.valanceHeight,
                                    ...mask(`radial-gradient(ellipse 50% 100% at 50% 0, #000 98%, transparent 100%)`, {
                                        Size: `${stripe}px 100%`,
                                        Position: `calc(50% + ${stripe / 2}px) 0`,
                                    }),
                                }}
                            />
                        )}
                        {extended !== null && (
                            <Box
                                sx={{
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    top: front,
                                    height: style.barHeight,
                                    background: style.barColor,
                                    borderRadius: `${style.fabricRadius}px`,
                                }}
                            />
                        )}
                        <Box
                            sx={{
                                position: 'absolute',
                                left: 0,
                                right: 0,
                                top: 0,
                                height: style.cassetteHeight,
                                background: style.cassetteColor,
                                borderRadius: `${Math.min(style.fabricRadius, style.cassetteHeight / 2)}px`,
                            }}
                        />
                    </Box>
                    {target !== null && (
                        <Box
                            sx={{
                                position: 'absolute',
                                left: 2,
                                right: 2,
                                top: style.cassetteHeight + target * travel + style.barHeight - 1,
                                height: 2,
                                background: style.targetColor,
                                pointerEvents: 'none',
                                ...mask('linear-gradient(90deg, #000 60%, transparent 60%)', { Size: '10px 100%' }),
                            }}
                        />
                    )}
                    {draggable && (
                        // only this strip blocks scrolling on touch devices, swiping elsewhere moves the page
                        <Box
                            onPointerDown={e => {
                                e.stopPropagation();
                                onPointerDown(e, true);
                            }}
                            sx={{
                                position: 'absolute',
                                left: 0,
                                right: 0,
                                height: GRIP,
                                top: Math.max(0, Math.min(depth - GRIP, front + style.barHeight / 2 - GRIP / 2)),
                                touchAction: 'none',
                            }}
                        />
                    )}
                </Box>
            )}
            {locked && width > 0 && (
                <Box
                    sx={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: lockSize,
                        height: lockSize,
                        borderRadius: '50%',
                        background: style.lockColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                    }}
                >
                    <svg
                        width="62%"
                        height="62%"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
                    </svg>
                </Box>
            )}
        </Box>
    );
}

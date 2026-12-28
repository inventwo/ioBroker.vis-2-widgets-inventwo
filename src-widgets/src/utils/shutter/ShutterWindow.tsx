/**
 * Drawing of the window with its sashes and the shutter. Pure view: all values come in as props. Frame and shutter box
 * are plain boxes, everything inside the opening is a flat SVG drawing. Each layer (background, sash per state,
 * shutter) can be replaced by an own picture.
 */
import { Box } from '@mui/material';
import React from 'react';
import { polygon, roundedRect, SvgFill } from './svgShapes';
import type { Point } from './svgShapes';

export type SashState = 'closed' | 'tilted' | 'open';
/** `fixed` is glazing which cannot be opened: it has no handle */
export type Hinge = 'left' | 'right' | 'fixed';
/** A terrace door is glazed with a high bottom rail, a front door is a solid leaf with a small pane */
export type SashKind = 'window' | 'terraceDoor' | 'frontDoor';

export interface ShutterWindowStyle {
    shutterType: 'shutter' | 'venetian';
    shutterLayer: 'behind' | 'front';
    slatColor: string;
    slatGapColor: string;
    slatHeight: number;
    slatGap: number;
    bottomRailColor: string;
    bottomRailHeight: number;
    curtainShadowColor: string;
    curtainShadowBlur: number;
    targetColor: string;
    showBox: boolean;
    boxColor: string;
    boxHeight: number;
    windowColor: string;
    windowFrameWidth: number;
    windowRadius: number;
    sashColor: string;
    sashWidth: number;
    glassColor: string;
    outsideColor: string;
    showHandle: boolean;
    handleColor: string;
    sashOpenColor: string;
    sashTiltedColor: string;
    windowShadowColor: string;
    windowShadowX: number;
    windowShadowY: number;
    windowShadowBlur: number;
}

/** Own pictures; an empty entry keeps the drawing */
export interface ShutterImages {
    background?: string;
    closed?: string;
    tilted?: string;
    open?: string;
    curtain?: string;
    fit: 'fill' | 'contain';
}

interface ShutterWindowProps {
    style: ShutterWindowStyle;
    images: ShutterImages;
    /** Part of the opening covered by the curtain, 0..1; null while the position is unknown */
    closed: number | null;
    /** Covered part the shutter is heading to, 0..1; null without a differing target */
    target: number | null;
    /** Opening of the venetian slats, 0 (closed) .. 1 (horizontal) */
    slatOpen: number;
    sashes: { state: SashState; hinge: Hinge; kind: SashKind }[];
    draggable: boolean;
    /** Measured size of the opening, the drawing is made in pixels so corners and lines are not distorted */
    size: { width: number; height: number };
    openingRef: React.RefObject<HTMLDivElement | null>;
    onPointerDown: (e: React.PointerEvent<HTMLElement>, grip: boolean) => void;
}

/** Height of the invisible touch grip at the lower edge of the curtain */
const GRIP = 28;

const picture = (src: string, fit: ShutterImages['fit'], sx: Record<string, unknown> = {}): React.JSX.Element => (
    <Box
        component="img"
        src={src}
        alt=""
        draggable={false}
        sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            objectFit: fit,
            pointerEvents: 'none',
            ...sx,
        }}
    />
);

function Curtain(props: {
    style: ShutterWindowStyle;
    images: ShutterImages;
    closed: number;
    slatOpen: number;
    size: { width: number; height: number };
}): React.JSX.Element {
    const { style, images, closed, slatOpen, size } = props;
    const { width, height } = size;
    const covered = closed * height;

    if (images.curtain) {
        return (
            <Box
                sx={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    height: `${closed * 100}%`,
                    overflow: 'hidden',
                    pointerEvents: 'none',
                }}
            >
                {/* the picture keeps the size of the opening and hangs at the lower edge of the curtain */}
                {picture(images.curtain, images.fit, { top: 'auto', bottom: 0, height })}
            </Box>
        );
    }

    const slat = Math.max(3, style.slatHeight);
    // a venetian blind opens its slats: the gap grows, the visible part of each slat shrinks
    const venetian = style.shutterType === 'venetian';
    const gap = venetian ? style.slatGap + slatOpen * Math.max(0, slat - style.slatGap - 2) : style.slatGap;
    const solid = Math.max(1, slat - gap);
    const radius = Math.min(3, solid / 2);
    const rail = Math.min(style.bottomRailHeight, covered);
    let slats = '';
    for (let bottom = covered - rail - (rail > 0 ? gap : 0); bottom > 0; bottom -= slat) {
        slats += roundedRect(1, bottom - solid, width - 2, solid, radius);
    }
    const shadow =
        covered > 0 && style.curtainShadowBlur > 0 && style.curtainShadowColor
            ? `drop-shadow(0 ${Math.round(style.curtainShadowBlur / 2)}px ${style.curtainShadowBlur}px ${style.curtainShadowColor})`
            : 'none';

    return (
        <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
            <svg
                width={width}
                height={covered}
                style={{ position: 'absolute', left: 0, top: 0, display: 'block', filter: shadow }}
            >
                {/* the gaps of a roller shutter are closed material, those of a venetian blind let the view through */}
                {!venetian && (
                    <SvgFill
                        d={roundedRect(0, 0, width, covered - rail / 2, 0)}
                        paint={style.slatGapColor}
                    />
                )}
                <SvgFill
                    d={slats}
                    paint={style.slatColor}
                />
                {rail > 0 && (
                    <SvgFill
                        d={roundedRect(0, covered - rail, width, rail, rail / 2)}
                        paint={style.bottomRailColor}
                    />
                )}
            </svg>
        </Box>
    );
}

/** Corners of a sash in its cell: top left, top right, bottom right, bottom left */
function sashCorners(state: SashState, hinge: Hinge, x: number, width: number, height: number): Point[] {
    const m = 2;
    const left = x + m;
    const right = x + width - m;
    const top = m;
    const bottom = height - m;
    if (state === 'tilted') {
        // the upper edge swings into the room: it gets wider and drops
        const out = width * 0.04;
        const drop = height * 0.09;
        return [
            [left - out, top + drop],
            [right + out, top + drop],
            [right, bottom],
            [left, bottom],
        ];
    }
    if (state === 'open') {
        // the free edge swings into the room: it moves towards the hinge and gets taller
        const reach = (right - left) * 0.64;
        const grow = height * 0.06;
        return hinge === 'left'
            ? [
                  [left, top],
                  [left + reach, top - grow],
                  [left + reach, bottom + grow],
                  [left, bottom],
              ]
            : [
                  [right - reach, top - grow],
                  [right, top],
                  [right, bottom],
                  [right - reach, bottom + grow],
              ];
    }
    return [
        [left, top],
        [right, top],
        [right, bottom],
        [left, bottom],
    ];
}

/** Point inside a sash, `u` from left to right and `v` from top to bottom (0..1), following its perspective */
function pointIn(corners: Point[], u: number, v: number): Point {
    const [topLeft, topRight, bottomRight, bottomLeft] = corners;
    const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    return mix(mix(topLeft, topRight, u), mix(bottomLeft, bottomRight, u), v);
}

function area(corners: Point[], left: number, top: number, right: number, bottom: number): Point[] {
    return [
        pointIn(corners, left, top),
        pointIn(corners, right, top),
        pointIn(corners, right, bottom),
        pointIn(corners, left, bottom),
    ];
}

/** Solid front door: leaf with a pane in the upper part, a panel below, lever handle and lock */
function FrontDoorDrawing(props: {
    style: ShutterWindowStyle;
    state: SashState;
    hinge: Hinge;
    x: number;
    width: number;
    height: number;
}): React.JSX.Element {
    const { style, state, hinge, x, width, height } = props;
    const stateColor = state === 'open' ? style.sashOpenColor : state === 'tilted' ? style.sashTiltedColor : '';
    const outer = sashCorners(state, hinge, x, width, height);
    const radius = Math.min(style.windowRadius, 10);
    const pane = area(outer, 0.3, 0.1, 0.7, 0.4);
    const leaf = `${polygon(outer, radius)} ${polygon(pane, 3)}`;
    const t = Math.min(style.sashWidth, 4);

    // the lever sits on the side opposite the hinge and points towards it
    const inward = hinge === 'left' ? -1 : 1;
    const base = pointIn(outer, hinge === 'left' ? 0.88 : 0.12, 0.53);
    const thick = Math.max(3, Math.min(6, style.sashWidth));
    const long = Math.max(8, Math.min(22, width * 0.2));
    const lever = roundedRect(
        inward < 0 ? base[0] + thick / 2 - long : base[0] - thick / 2,
        base[1] - thick / 2,
        long,
        thick,
        thick / 2,
    );
    const lock = roundedRect(base[0] - thick / 2, base[1] + thick * 1.5, thick, thick, thick / 2);

    return (
        <g>
            <SvgFill
                d={polygon(pane, 3)}
                paint={style.glassColor}
            />
            <SvgFill
                d={leaf}
                paint={style.sashColor}
            />
            <SvgFill
                d={polygon(area(outer, 0.2, 0.62, 0.8, 0.9), 3)}
                paint="#000000"
                opacity={0.16}
            />
            {stateColor && (
                <>
                    <SvgFill
                        d={leaf}
                        paint={stateColor}
                        opacity={0.16}
                    />
                    <SvgFill
                        d={`${polygon(outer, radius)} ${polygon(
                            [
                                [outer[0][0] + t, outer[0][1] + t],
                                [outer[1][0] - t, outer[1][1] + t],
                                [outer[2][0] - t, outer[2][1] - t],
                                [outer[3][0] + t, outer[3][1] - t],
                            ],
                            Math.max(0, radius - t / 2),
                        )}`}
                        paint={stateColor}
                    />
                </>
            )}
            {style.showHandle && hinge !== 'fixed' && (
                <SvgFill
                    d={`${lever} ${lock}`}
                    paint={stateColor || style.handleColor}
                />
            )}
        </g>
    );
}

function SashDrawing(props: {
    style: ShutterWindowStyle;
    kind: SashKind;
    state: SashState;
    hinge: Hinge;
    x: number;
    width: number;
    height: number;
}): React.JSX.Element {
    const { style, kind, state, hinge, x, width, height } = props;
    const stateColor = state === 'open' ? style.sashOpenColor : state === 'tilted' ? style.sashTiltedColor : '';
    const t = style.sashWidth;
    const outer = sashCorners(state, hinge, x, width, height);
    const bottomRail = kind === 'terraceDoor' ? Math.max(t * 3, height * 0.1) : t;
    const inner: Point[] = [
        [outer[0][0] + t, outer[0][1] + t],
        [outer[1][0] - t, outer[1][1] + t],
        [outer[2][0] - t, outer[2][1] - bottomRail],
        [outer[3][0] + t, outer[3][1] - bottomRail],
    ];
    const radius = Math.min(style.windowRadius, 10);

    // handle: down = closed, sideways = open, up = tilted; it sits on the side opposite the hinge
    const long = Math.max(8, Math.min(30, height * 0.16));
    const short = Math.max(3, Math.min(6, t));
    const free = hinge === 'left' ? [inner[1], inner[2]] : [inner[0], inner[3]];
    const inward = hinge === 'left' ? -1 : 1;
    const hx = (free[0][0] + free[1][0]) / 2 + inward * (short / 2 + 3);
    const hy = (free[0][1] + free[1][1]) / 2;
    const handle =
        state === 'open'
            ? roundedRect(inward < 0 ? hx + short / 2 - long : hx - short / 2, hy - short / 2, long, short, short / 2)
            : roundedRect(hx - short / 2, state === 'tilted' ? hy - long : hy - long / 2, short, long, short / 2);

    return (
        <g>
            <SvgFill
                d={polygon(inner, Math.max(0, radius - t / 2))}
                paint={style.glassColor}
            />
            {stateColor && (
                <SvgFill
                    d={polygon(inner, Math.max(0, radius - t / 2))}
                    paint={stateColor}
                    opacity={0.16}
                />
            )}
            <SvgFill
                d={`${polygon(outer, radius)} ${polygon(inner, Math.max(0, radius - t / 2))}`}
                paint={stateColor || style.sashColor}
            />
            {style.showHandle && hinge !== 'fixed' && (
                <SvgFill
                    d={handle}
                    paint={stateColor || style.handleColor}
                />
            )}
        </g>
    );
}

/** Own picture of a sash; a state without picture uses the one of the closed sash, turned like the sash */
function SashPicture(props: {
    images: ShutterImages;
    state: SashState;
    hinge: Hinge;
    x: number;
    width: number;
}): React.JSX.Element {
    const { images, state, hinge, x, width } = props;
    const own = state === 'closed' ? images.closed : images[state];
    let transform = 'none';
    let origin = 'center';
    if (!own && state !== 'closed') {
        const perspective = Math.max(120, Math.round(width * 4));
        if (state === 'open') {
            transform = `perspective(${perspective}px) rotateY(${hinge === 'left' ? -55 : 55}deg)`;
            origin = `${hinge} center`;
        } else {
            transform = `perspective(${perspective}px) rotateX(-18deg)`;
            origin = 'center bottom';
        }
    }
    return (
        <Box
            sx={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: x,
                width,
                transform,
                transformOrigin: origin,
                transition: 'transform 0.4s ease',
            }}
        >
            {/* pictures are drawn for a hinge on the left side */}
            {picture(own || images.closed!, images.fit, { transform: hinge === 'right' ? 'scaleX(-1)' : 'none' })}
        </Box>
    );
}

export default function ShutterWindow(props: ShutterWindowProps): React.JSX.Element {
    const { style, images, closed, target, sashes, draggable, slatOpen, size, openingRef, onPointerDown } = props;
    const { width, height } = size;
    const measured = width > 0 && height > 0;
    const front = style.shutterLayer === 'front';
    const cell = width / Math.max(1, sashes.length);
    const openingRadius = Math.max(0, style.windowRadius - style.windowFrameWidth / 2);
    const curtain =
        closed !== null && measured ? (
            <Curtain
                style={style}
                images={images}
                closed={closed}
                slatOpen={slatOpen}
                size={size}
            />
        ) : null;
    // a sash is drawn as picture if there is one for its state or for the closed sash
    const hasPicture = (state: SashState): boolean => !!(images[state] || images.closed);
    let marker = '';
    if (target !== null && measured) {
        for (let x = 2; x < width - 2; x += 10) {
            marker += roundedRect(x, Math.max(0, Math.min(height - 2, target * height - 1)), 6, 2, 1);
        }
    }

    return (
        <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {style.showBox && (
                <Box
                    sx={{
                        flex: '0 0 auto',
                        height: style.boxHeight,
                        marginBottom: '3px',
                        background: style.boxColor,
                        borderRadius: `${Math.min(style.windowRadius, style.boxHeight / 2)}px`,
                    }}
                />
            )}
            <Box
                sx={{
                    flex: '1 1 0',
                    minHeight: 0,
                    display: 'flex',
                    boxSizing: 'border-box',
                    padding: `${style.windowFrameWidth}px`,
                    background: style.windowColor,
                    borderRadius: `${style.windowRadius}px`,
                    boxShadow: `${style.windowShadowX}px ${style.windowShadowY}px ${style.windowShadowBlur}px ${style.windowShadowColor}`,
                }}
            >
                <Box
                    ref={openingRef}
                    onPointerDown={draggable ? e => onPointerDown(e, false) : undefined}
                    sx={{
                        position: 'relative',
                        flex: '1 1 0',
                        minWidth: 0,
                        cursor: draggable ? 'ns-resize' : 'default',
                        userSelect: 'none',
                    }}
                >
                    <Box
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            background: style.outsideColor,
                            borderRadius: `${openingRadius}px`,
                        }}
                    />
                    {images.background && picture(images.background, images.fit)}
                    {!front && curtain}
                    {/* open sashes reach beyond the window: they must not catch clicks on the buttons */}
                    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                        {measured && (
                            <svg
                                width={width}
                                height={height}
                                style={{ position: 'absolute', left: 0, top: 0, display: 'block', overflow: 'visible' }}
                            >
                                {sashes.map((sash, index) =>
                                    hasPicture(sash.state) ? null : sash.kind === 'frontDoor' ? (
                                        <FrontDoorDrawing
                                            key={index}
                                            style={style}
                                            state={sash.state}
                                            hinge={sash.hinge}
                                            x={index * cell}
                                            width={cell}
                                            height={height}
                                        />
                                    ) : (
                                        <SashDrawing
                                            key={index}
                                            style={style}
                                            kind={sash.kind}
                                            state={sash.state}
                                            hinge={sash.hinge}
                                            x={index * cell}
                                            width={cell}
                                            height={height}
                                        />
                                    ),
                                )}
                            </svg>
                        )}
                        {measured &&
                            sashes.map((sash, index) =>
                                hasPicture(sash.state) ? (
                                    <SashPicture
                                        key={index}
                                        images={images}
                                        state={sash.state}
                                        hinge={sash.hinge}
                                        x={index * cell}
                                        width={cell}
                                    />
                                ) : null,
                            )}
                    </Box>
                    {front && curtain}
                    {marker && (
                        <svg
                            width={width}
                            height={height}
                            style={{ position: 'absolute', left: 0, top: 0, display: 'block', pointerEvents: 'none' }}
                        >
                            <SvgFill
                                d={marker}
                                paint={style.targetColor}
                            />
                        </svg>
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
                                top: `clamp(0px, calc(${(closed ?? 0) * 100}% - ${GRIP / 2}px), calc(100% - ${GRIP}px))`,
                                touchAction: 'none',
                            }}
                        />
                    )}
                </Box>
            </Box>
        </Box>
    );
}

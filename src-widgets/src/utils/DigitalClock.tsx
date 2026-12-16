import React from 'react';
import { formatClockDate, getClockTime, type ClockDateFormat } from './clock';

export interface DigitalClockProps {
    time: Date;
    language: string;
    variant: 'text' | 'flip' | 'segment';
    timeZone?: string;
    hourFormat: '24' | '12';
    showAmPm: boolean;
    leadingZero: boolean;
    showSeconds: boolean;
    smallSeconds: boolean;
    blinkSeparator: boolean;
    dateFormat: ClockDateFormat;
    datePosition: 'above' | 'below';
    /** Size of the date in percent of the time */
    dateSize: number;
    /** Size of the clock in percent of the available space */
    scale: number;
    /** Color of digits and separators (text) or of the digits on the cards (flip) */
    color?: string;
    flipColor: string;
    flipRadius: number;
    flipGrouping: 'pair' | 'digit';
    /** Duration of one flip in milliseconds, 0 = no animation */
    flipDuration: number;
    /** Segment design: color of the segments that are off */
    segmentOffColor: string;
    segmentShape: 'pointed' | 'rect';
    segmentThickness: number;
    segmentGap: number;
    segmentRounding: number;
    segmentSlant: number;
}

/** Font size the clock is laid out with before it is scaled into the available space */
const BASE_SIZE = 100;

/** Size of one digit of the segment design in its own coordinate system */
const SEG_W = 60;
const SEG_H = 100;
/** Height of a segment digit in em */
const SEG_EM = 0.8;

/** Segments of every digit: a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle */
const SEGMENTS: Record<string, string> = {
    '0': 'abcdef',
    '1': 'bc',
    '2': 'abdeg',
    '3': 'abcdg',
    '4': 'bcfg',
    '5': 'acdfg',
    '6': 'acdefg',
    '7': 'abc',
    '8': 'abcdefg',
    '9': 'abcdfg',
};

interface SegmentLook {
    shape: 'pointed' | 'rect';
    /** Thickness of a segment (units of the 60 x 100 digit) */
    thickness: number;
    /** Distance between two segments */
    gap: number;
    /** Rounding in percent, 100 = fully round ends */
    rounding: number;
    /** Slant in degrees */
    slant: number;
}

/** Extra width the slant needs on top of the digit */
function slantOffset(look: SegmentLook): number {
    return Math.tan((look.slant * Math.PI) / 180) * SEG_H;
}

/**
 * Outline of every segment. The polygons are made smaller by the rounding and drawn with a round stroke of that
 * width, so the visible size does not change with the rounding.
 */
function segmentPolygons(look: SegmentLook): Record<string, string> {
    const t = look.thickness;
    const s = (t * look.rounding) / 100;
    const tp = t - s;
    const half = tp / 2;
    const mid = SEG_H / 2;
    const pts = (list: number[][]): string => list.map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');

    if (look.shape === 'rect') {
        // visible outline of the segments, the polygon lies s / 2 inside of it
        const horizontal = (cy: number): string => {
            const x1 = t + look.gap + s / 2;
            const x2 = SEG_W - t - look.gap - s / 2;
            return pts([
                [x1, cy - half],
                [x2, cy - half],
                [x2, cy + half],
                [x1, cy + half],
            ]);
        };
        const vertical = (cx: number, y1: number, y2: number): string =>
            pts([
                [cx - half, y1 + s / 2],
                [cx + half, y1 + s / 2],
                [cx + half, y2 - s / 2],
                [cx - half, y2 - s / 2],
            ]);
        const left = t / 2;
        const right = SEG_W - t / 2;
        const top = t + look.gap;
        const upperEnd = mid - t / 2 - look.gap;
        const lowerStart = mid + t / 2 + look.gap;
        const bottom = SEG_H - t - look.gap;
        return {
            a: horizontal(t / 2),
            g: horizontal(mid),
            d: horizontal(SEG_H - t / 2),
            f: vertical(left, top, upperEnd),
            b: vertical(right, top, upperEnd),
            e: vertical(left, lowerStart, bottom),
            c: vertical(right, lowerStart, bottom),
        };
    }

    // pointed (classic): the ends are cut at 45 degrees, the tips stand dg away from the corner centers
    const dg = (look.gap + s) / Math.SQRT2;
    const horizontal = (cy: number): string => {
        const x1 = t / 2 + dg;
        const x2 = SEG_W - t / 2 - dg;
        return pts([
            [x1, cy],
            [x1 + half, cy - half],
            [x2 - half, cy - half],
            [x2, cy],
            [x2 - half, cy + half],
            [x1 + half, cy + half],
        ]);
    };
    const vertical = (cx: number, y1: number, y2: number): string => {
        const a = y1 + dg;
        const b = y2 - dg;
        return pts([
            [cx, a],
            [cx + half, a + half],
            [cx + half, b - half],
            [cx, b],
            [cx - half, b - half],
            [cx - half, a + half],
        ]);
    };
    const left = t / 2;
    const right = SEG_W - t / 2;
    const top = t / 2;
    const bottom = SEG_H - t / 2;
    return {
        a: horizontal(top),
        g: horizontal(mid),
        d: horizontal(bottom),
        f: vertical(left, top, mid),
        b: vertical(right, top, mid),
        e: vertical(left, mid, bottom),
        c: vertical(right, mid, bottom),
    };
}

interface SegmentDigitProps {
    value: string;
    look: SegmentLook;
    onColor: string;
    offColor: string;
}

function SegmentDigit(props: SegmentDigitProps): React.JSX.Element {
    const { look } = props;
    const offset = slantOffset(look);
    const polygons = segmentPolygons(look);
    const active = SEGMENTS[props.value] || '';
    const stroke = (look.thickness * look.rounding) / 100;

    return (
        <svg
            viewBox={`0 0 ${SEG_W + offset} ${SEG_H}`}
            style={{ height: `${SEG_EM}em`, width: `${(SEG_EM * (SEG_W + offset)) / SEG_H}em`, display: 'block' }}
        >
            <g
                transform={`translate(${offset} 0) skewX(${-look.slant})`}
                strokeWidth={stroke}
                strokeLinejoin="round"
            >
                {'abcdefg'.split('').map(segment => {
                    const color = active.includes(segment) ? props.onColor : props.offColor;
                    return (
                        <polygon
                            key={segment}
                            points={polygons[segment]}
                            fill={color}
                            stroke={stroke ? color : 'none'}
                        />
                    );
                })}
            </g>
        </svg>
    );
}

function SegmentColon(props: { look: SegmentLook; color: string }): React.JSX.Element {
    const { look } = props;
    const offset = slantOffset(look);
    const size = look.thickness;
    const radius = (size * look.rounding) / 200;
    const width = size + offset;
    return (
        <svg
            viewBox={`0 0 ${width} ${SEG_H}`}
            style={{
                height: `${SEG_EM}em`,
                width: `${(SEG_EM * width) / SEG_H}em`,
                display: 'block',
                margin: `0 ${0.04}em`,
            }}
        >
            <g transform={`translate(${offset} 0) skewX(${-look.slant})`}>
                {[SEG_H * 0.3, SEG_H * 0.7].map(y => (
                    <rect
                        key={y}
                        x={0}
                        y={y - size / 2}
                        width={size}
                        height={size}
                        rx={radius}
                        fill={props.color}
                    />
                ))}
            </g>
        </svg>
    );
}

const HALF_STYLE: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    height: '50%',
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
};

interface FlipCardProps {
    value: string;
    color: string;
    background: string;
    radius: number;
    duration: number;
}

interface FlipCardState {
    current: string;
    previous: string;
    /** Number of flips so far, restarts the animation */
    flips: number;
}

class FlipCard extends React.Component<FlipCardProps, FlipCardState> {
    static getDerivedStateFromProps(props: FlipCardProps, state: FlipCardState): FlipCardState | null {
        return props.value === state.current
            ? null
            : { current: props.value, previous: state.current, flips: state.flips + 1 };
    }

    constructor(props: FlipCardProps) {
        super(props);
        this.state = { current: props.value, previous: props.value, flips: 0 };
    }

    render(): React.JSX.Element {
        const props = this.props;
        const card = this.state;
        const animate = props.duration > 0 && card.flips > 0;
        const width = `${card.current.length * 0.72 + 0.18}em`;

        const half = (
            value: string,
            part: 'top' | 'bottom',
            style?: React.CSSProperties,
            key?: string,
        ): React.JSX.Element => (
            <span
                key={key}
                style={{ ...HALF_STYLE, [part]: 0, ...style }}
            >
                {/* full card height, so a gradient as card color runs across both halves */}
                <span
                    style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        [part]: 0,
                        height: '200%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: props.background,
                        borderRadius: `${props.radius / 100}em`,
                        color: props.color,
                    }}
                >
                    {value}
                </span>
            </span>
        );

        return (
            <span
                style={{
                    position: 'relative',
                    display: 'inline-block',
                    width,
                    height: '1.3em',
                    lineHeight: 1,
                    perspective: '4em',
                }}
            >
                {half(card.current, 'top')}
                {half(animate ? card.previous : card.current, 'bottom')}
                {animate
                    ? [
                          half(
                              card.previous,
                              'top',
                              {
                                  transformOrigin: 'bottom',
                                  animation: `inventwo-flip-top ${props.duration / 2}ms ease-in forwards`,
                              },
                              `top-${card.flips}`,
                          ),
                          half(
                              card.current,
                              'bottom',
                              {
                                  transformOrigin: 'top',
                                  transform: 'rotateX(90deg)',
                                  animation: `inventwo-flip-bottom ${props.duration / 2}ms ease-out ${props.duration / 2}ms forwards`,
                              },
                              `bottom-${card.flips}`,
                          ),
                      ]
                    : null}
                {/* hinge between the two halves */}
                <span
                    style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: 'calc(50% - 0.01em)',
                        height: '0.02em',
                        background: 'rgba(0, 0, 0, 0.45)',
                    }}
                />
            </span>
        );
    }
}

/**
 * Digital clock that fills the surrounding element. The content is measured (instead of estimated), so it fits with
 * every font that is configured in the CSS settings of the widget.
 */
export default class DigitalClock extends React.Component<DigitalClockProps, { fit: number }> {
    private readonly outer = React.createRef<HTMLDivElement>();
    private readonly inner = React.createRef<HTMLDivElement>();
    private observer: ResizeObserver | null = null;

    constructor(props: DigitalClockProps) {
        super(props);
        this.state = { fit: 0 };
    }

    componentDidMount(): void {
        this.observer = new ResizeObserver(() => this.measure());
        if (this.outer.current && this.inner.current) {
            this.observer.observe(this.outer.current);
            this.observer.observe(this.inner.current);
        }
        this.measure();
    }

    componentWillUnmount(): void {
        this.observer?.disconnect();
    }

    private measure(): void {
        const box = this.outer.current;
        const content = this.inner.current;
        if (box && content?.offsetWidth && content.offsetHeight) {
            // offset sizes are not affected by transforms, so the zoom of the vis editor does not matter
            const fit = Math.min(box.offsetWidth / content.offsetWidth, box.offsetHeight / content.offsetHeight);
            if (fit !== this.state.fit) {
                this.setState({ fit });
            }
        }
    }

    render(): React.JSX.Element {
        const props = this.props;
        const scale = (this.state.fit * props.scale) / 100;

        const time = getClockTime(props.time, props.timeZone);
        const is12 = props.hourFormat === '12';
        const hour = is12 ? time.hour % 12 || 12 : time.hour;
        const two = (value: number): string => String(value).padStart(2, '0');
        const parts = [props.leadingZero ? two(hour) : String(hour), two(time.minute)];
        if (props.showSeconds) {
            parts.push(two(time.second));
        }

        const isFlip = props.variant === 'flip';
        const isSegment = props.variant === 'segment';
        const digitColor = props.color || (isFlip ? '#f2f2f2' : isSegment ? 'currentColor' : undefined);
        const look: SegmentLook = {
            shape: props.segmentShape,
            thickness: props.segmentThickness,
            gap: props.segmentGap,
            rounding: props.segmentRounding,
            slant: props.segmentSlant,
        };
        const separatorOpacity = props.blinkSeparator && time.second % 2 ? 0.2 : 1;

        const renderPart = (value: string, index: number): React.JSX.Element => {
            const isSeconds = index === 2;
            const style: React.CSSProperties = {
                display: 'inline-flex',
                gap: '0.06em',
                fontSize: isSeconds && props.smallSeconds ? '0.6em' : undefined,
            };

            if (isSegment) {
                return (
                    <span style={{ ...style, alignItems: 'center', gap: '0.08em' }}>
                        {value.split('').map((digit, i) => (
                            <SegmentDigit
                                key={value.length - i}
                                value={digit}
                                look={look}
                                onColor={digitColor!}
                                offColor={props.segmentOffColor}
                            />
                        ))}
                    </span>
                );
            }

            if (!isFlip) {
                return <span style={style}>{value}</span>;
            }

            const cards = props.flipGrouping === 'digit' ? value.split('') : [value];
            return (
                <span style={style}>
                    {cards.map((card, i) => (
                        <FlipCard
                            // counted from the right, so a card keeps its place when the hour loses its first digit
                            key={cards.length - i}
                            value={card}
                            color={digitColor!}
                            background={props.flipColor}
                            radius={props.flipRadius}
                            duration={props.flipDuration}
                        />
                    ))}
                </span>
            );
        };

        const date = formatClockDate(props.time, props.dateFormat, props.language, props.timeZone);
        const dateLine = date ? (
            <div
                style={{
                    fontSize: `${props.dateSize / 100}em`,
                    lineHeight: 1.3,
                    color: isFlip || isSegment ? props.color : undefined,
                }}
            >
                {date}
            </div>
        ) : null;

        return (
            <div
                ref={this.outer}
                style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}
            >
                <div
                    ref={this.inner}
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: 'max-content',
                        transform: `translate(-50%, -50%) scale(${scale})`,
                        fontSize: `${BASE_SIZE}px`,
                        fontVariantNumeric: 'tabular-nums',
                        whiteSpace: 'nowrap',
                        textAlign: 'center',
                        color: isFlip ? undefined : digitColor,
                        visibility: scale ? 'visible' : 'hidden',
                    }}
                >
                    <style>
                        {'@keyframes inventwo-flip-top { to { transform: rotateX(-90deg); } }' +
                            '@keyframes inventwo-flip-bottom { to { transform: rotateX(0deg); } }'}
                    </style>
                    {props.datePosition === 'above' ? dateLine : null}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1.1 }}>
                        {parts.map((part, index) => (
                            <React.Fragment key={index}>
                                {index > 0 && isSegment ? (
                                    <span style={{ opacity: separatorOpacity, display: 'inline-flex' }}>
                                        <SegmentColon
                                            look={look}
                                            color={digitColor!}
                                        />
                                    </span>
                                ) : index > 0 ? (
                                    <span
                                        style={{
                                            padding: isFlip ? '0 0.1em' : 0,
                                            opacity: separatorOpacity,
                                            // next to the cards the separator stands on the tile, not on a card
                                            color: isFlip ? props.flipColor : undefined,
                                        }}
                                    >
                                        :
                                    </span>
                                ) : null}
                                {renderPart(part, index)}
                            </React.Fragment>
                        ))}
                        {is12 && props.showAmPm ? (
                            <span
                                style={{
                                    fontSize: '0.35em',
                                    marginLeft: '0.4em',
                                    color: isFlip || isSegment ? props.color : undefined,
                                }}
                            >
                                {time.hour < 12 ? 'AM' : 'PM'}
                            </span>
                        ) : null}
                    </div>
                    {props.datePosition === 'above' ? null : dateLine}
                </div>
            </div>
        );
    }
}

import React from 'react';
import { formatClockDate, getClockTime, type ClockDateFormat } from './clock';

export interface DigitalClockProps {
    time: Date;
    language: string;
    variant: 'text' | 'flip';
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
}

/** Font size the clock is laid out with before it is scaled into the available space */
const BASE_SIZE = 100;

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
        const digitColor = props.color || (isFlip ? '#f2f2f2' : undefined);
        const separatorOpacity = props.blinkSeparator && time.second % 2 ? 0.2 : 1;

        const renderPart = (value: string, index: number): React.JSX.Element => {
            const isSeconds = index === 2;
            const style: React.CSSProperties = {
                display: 'inline-flex',
                gap: '0.06em',
                fontSize: isSeconds && props.smallSeconds ? '0.6em' : undefined,
            };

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
                    color: isFlip ? props.color : undefined,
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
                                {index > 0 ? (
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
                                    color: isFlip ? props.color : undefined,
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

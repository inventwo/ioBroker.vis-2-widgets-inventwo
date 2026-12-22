import { arcRadius } from './RadialArc';

export interface ArcGeometry {
    size: number;
    startAngle: number;
    endAngle: number;
    trackWidth: number;
    thumbSize: number;
    /** Position of the current value along the arc, 0 to 1 */
    fraction: number;
}

export interface ArcDragHandlers {
    /** False while the control must not be operated (edit mode, locked) */
    enabled: () => boolean;
    /** Geometry of the arc as passed to `RadialArc` */
    arc: () => ArcGeometry;
    /** Pointer position relative to the center of the arc, in unscaled pixels */
    move: (dx: number, dy: number) => void;
    /** The drag is over; `commit` is false if it was aborted and nothing must be written */
    end: (commit: boolean) => void;
}

/** Minimum distance around the track that still counts as a hit, for fingers */
const TOUCH_TOLERANCE = 22;
/** A finger that moved further than this is swiping, not tapping */
const TAP_SLOP = 10;

/**
 * True if the point (relative to the center) lies on the track or the thumb. The center, the corners and the gap
 * between end and start angle do not count, so swiping across the page does not change the value.
 */
export function isOnArc(dx: number, dy: number, arc: ArcGeometry): boolean {
    const trackWidth = Number(arc.trackWidth) || 0;
    const thumbSize = Number(arc.thumbSize) || 0;
    const radius = arcRadius(arc.size, trackWidth, thumbSize);
    // limited by the radius, so that small widgets keep a center that does not react
    const tolerance = Math.max(trackWidth / 2 + 8, thumbSize / 2 + 8, Math.min(TOUCH_TOLERANCE, radius * 0.35));
    if (Math.abs(Math.hypot(dx, dy) - radius) > tolerance) {
        return false;
    }

    const total = (arc.endAngle - arc.startAngle + 360) % 360 || 360;
    const angle = (Math.atan2(dy, dx) * (180 / Math.PI) + 90 - arc.startAngle + 720) % 360;
    // the thumb at one end of the arc reaches into the gap
    const margin = (tolerance / radius) * (180 / Math.PI);
    return angle <= total + margin || angle >= 360 - margin;
}

/** True if the point (relative to the center) is on the thumb, or where the thumb would be if it is hidden */
export function isOnThumb(dx: number, dy: number, arc: ArcGeometry): boolean {
    const thumbSize = Number(arc.thumbSize) || 0;
    const radius = arcRadius(arc.size, Number(arc.trackWidth) || 0, thumbSize);
    const total = (arc.endAngle - arc.startAngle + 360) % 360 || 360;
    const fraction = Math.max(0, Math.min(1, Number.isFinite(arc.fraction) ? arc.fraction : 0));
    const angle = ((arc.startAngle + fraction * total - 90) * Math.PI) / 180;
    const distance = Math.hypot(dx - radius * Math.cos(angle), dy - radius * Math.sin(angle));
    return distance <= Math.max(TOUCH_TOLERANCE, thumbSize / 2 + 8);
}

/**
 * Drag handling of a circular control, for mouse, pen and touch. Pass `ref` to the element that contains the arc
 * (the arc must be its first SVG).
 *
 * A finger drags only on the thumb. Elsewhere on the track a tap sets the value, and a swipe scrolls the page.
 */
export class ArcDrag {
    private element: HTMLElement | null = null;
    private pointerId: number | null = null;
    /** A finger on the track, which sets the value if it is lifted without having moved */
    private tap: { pointerId: number; x: number; y: number; dx: number; dy: number } | null = null;

    constructor(private readonly handlers: ArcDragHandlers) {}

    readonly ref = (element: HTMLElement | null): void => {
        if (element === this.element) {
            return;
        }
        this.tap = null;
        this.finish(false);
        this.listen(this.element, 'removeEventListener');
        this.element = element;
        this.listen(element, 'addEventListener');
    };

    private listen(element: HTMLElement | null, method: 'addEventListener' | 'removeEventListener'): void {
        if (!element) {
            return;
        }
        element[method]('pointerdown', this.onPointerDown as EventListener);
        element[method]('pointermove', this.onPointerMove as EventListener);
        element[method]('pointerup', this.onPointerUp as EventListener);
        element[method]('pointercancel', this.onPointerCancel as EventListener);
        element[method]('lostpointercapture', this.onPointerCancel as EventListener);
        // not passive: preventDefault() keeps the page from scrolling while the arc is dragged
        element[method]('touchstart', this.onTouch, { passive: false });
        element[method]('touchmove', this.onTouch, { passive: false });
    }

    /** Position relative to the center of the arc; the view may be scaled (zoom) */
    private getPosition(e: PointerEvent): { dx: number; dy: number } | null {
        const svg = this.element?.querySelector('svg');
        const rect = svg?.getBoundingClientRect();
        if (!rect?.width) {
            return null;
        }
        const scale = rect.width / this.handlers.arc().size;
        return {
            dx: (e.clientX - rect.left - rect.width / 2) / scale,
            dy: (e.clientY - rect.top - rect.height / 2) / scale,
        };
    }

    private onPointerDown = (e: PointerEvent): void => {
        if (this.pointerId !== null || e.button !== 0 || !this.handlers.enabled()) {
            return;
        }
        // buttons in the center keep working
        if ((e.target as Element | null)?.closest?.('button')) {
            return;
        }
        const position = this.getPosition(e);
        if (!position) {
            return;
        }
        const arc = this.handlers.arc();
        if (e.pointerType === 'touch' && !isOnThumb(position.dx, position.dy, arc)) {
            if (isOnArc(position.dx, position.dy, arc)) {
                this.tap = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, ...position };
            }
            return;
        }
        if (e.pointerType !== 'touch' && !isOnArc(position.dx, position.dy, arc)) {
            return;
        }
        this.tap = null;
        this.pointerId = e.pointerId;
        try {
            this.element?.setPointerCapture(e.pointerId);
        } catch {
            // the pointer is already gone
        }
        this.handlers.move(position.dx, position.dy);
    };

    private onPointerMove = (e: PointerEvent): void => {
        if (
            e.pointerId === this.tap?.pointerId &&
            Math.hypot(e.clientX - this.tap.x, e.clientY - this.tap.y) > TAP_SLOP
        ) {
            this.tap = null;
        }
        if (e.pointerId !== this.pointerId) {
            return;
        }
        const position = this.getPosition(e);
        if (position) {
            this.handlers.move(position.dx, position.dy);
        }
    };

    private onPointerUp = (e: PointerEvent): void => {
        const tap = this.tap;
        if (e.pointerId === tap?.pointerId) {
            this.tap = null;
            if (this.handlers.enabled()) {
                this.handlers.move(tap.dx, tap.dy);
                this.handlers.end(true);
            }
        }
        if (e.pointerId === this.pointerId) {
            this.finish(true);
        }
    };

    private onPointerCancel = (e: PointerEvent): void => {
        if (e.pointerId === this.tap?.pointerId) {
            this.tap = null;
        }
        if (e.pointerId === this.pointerId) {
            this.finish(false);
        }
    };

    private onTouch = (e: Event): void => {
        // pointerdown is fired before touchstart, so a drag is already known here
        if (this.pointerId !== null && e.cancelable) {
            e.preventDefault();
        }
    };

    private finish(commit: boolean): void {
        if (this.pointerId === null) {
            return;
        }
        this.pointerId = null;
        this.handlers.end(commit);
    }
}

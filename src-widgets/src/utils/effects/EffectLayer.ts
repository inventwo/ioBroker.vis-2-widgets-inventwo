import type { EffectConfig } from './effectConfig';
import { EffectRenderer } from './EffectRenderer';

/**
 * Where an effect is shown: inside an element (a widget), in front of everything on the screen, or behind the widgets
 * of a view.
 */
export type EffectArea = 'widget' | 'foreground' | 'background';

/** True if the element is on the visible view (vis-2 keeps other views mounted but hidden) */
export function isShown(element: Element | null | undefined): element is HTMLElement {
    return !!element?.isConnected && element.getClientRects().length > 0;
}

const VIEW_SELECTOR = '[id^="visview_"]';

/** The outermost view that contains a widget (a widget may sit in a view that is shown inside another view) */
export function findView(element: HTMLElement): HTMLElement | null {
    let view = element.closest<HTMLElement>(VIEW_SELECTOR);
    let outer = view?.parentElement?.closest<HTMLElement>(VIEW_SELECTOR);
    while (outer) {
        view = outer;
        outer = view.parentElement?.closest<HTMLElement>(VIEW_SELECTOR);
    }
    return view || element.parentElement;
}

/** A canvas with a running effect; never receives clicks */
export class EffectLayer {
    private readonly canvas: HTMLCanvasElement;
    private readonly renderer: EffectRenderer;
    private readonly key: string;
    private readonly host: HTMLElement;

    constructor(host: HTMLElement, area: EffectArea, config: EffectConfig) {
        this.host = host;
        this.key = JSON.stringify(config);
        this.canvas = document.createElement('canvas');
        this.canvas.className = `inventwo-effect inventwo-effect-${area}`;
        this.canvas.setAttribute('aria-hidden', 'true');
        Object.assign(this.canvas.style, {
            // both full-area layers follow the screen, also when a view larger than the screen is scrolled
            position: area === 'widget' ? 'absolute' : 'fixed',
            left: '0',
            top: '0',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            // behind: above the background of the view, below all widgets; in front: above dialogs
            zIndex: area === 'background' ? '-1' : area === 'foreground' ? '2000' : '0',
        });
        if (area === 'background') {
            // keeps the negative z-index inside the view
            host.style.isolation = 'isolate';
        }
        host.appendChild(this.canvas);
        this.renderer = new EffectRenderer(this.canvas, config);
    }

    /** True if this layer already shows that effect in that element */
    matches(host: HTMLElement, config: EffectConfig): boolean {
        return this.host === host && this.canvas.isConnected && this.key === JSON.stringify(config);
    }

    setVisible(visible: boolean): void {
        this.canvas.style.display = visible ? 'block' : 'none';
        this.renderer.setPaused(!visible);
        if (visible) {
            this.renderer.refreshColors();
        }
    }

    destroy(): void {
        this.renderer.destroy();
        this.canvas.remove();
    }
}

/** Creates, keeps, replaces or removes a layer so that it shows the wanted effect */
export function syncLayer(
    layer: EffectLayer | null,
    host: HTMLElement | null,
    area: EffectArea,
    config: EffectConfig | null,
): EffectLayer | null {
    if (!host || !config) {
        layer?.destroy();
        return null;
    }
    if (layer?.matches(host, config)) {
        layer.setVisible(true);
        return layer;
    }
    layer?.destroy();
    return new EffectLayer(host, area, config);
}

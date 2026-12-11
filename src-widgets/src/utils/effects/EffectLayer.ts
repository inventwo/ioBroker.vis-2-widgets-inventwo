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

/**
 * True while the vis editor is editing, not while it is switched to runtime. `editMode` of a widget is not enough:
 * widgets of a view that is shown inside another view get `false` there as well, so their effects would cover the
 * editor. The editor draws its selection layers only while editing.
 */
export function isEditing(): boolean {
    return !!document.querySelector('.vis-adorner-layer, .vis-editmode-overlay');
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

function createCanvas(area: EffectArea): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.className = `inventwo-effect inventwo-effect-${area}`;
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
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
    return canvas;
}

/** The running canvases of an effect, one per layer; they never receive clicks */
export class EffectLayer {
    private readonly parts: { canvas: HTMLCanvasElement; renderer: EffectRenderer }[];
    private readonly key: string;
    private readonly area: EffectArea;
    private host: HTMLElement;

    constructor(host: HTMLElement, area: EffectArea, configs: EffectConfig[]) {
        this.host = host;
        this.area = area;
        this.key = JSON.stringify(configs);
        const canvases = configs.map(() => createCanvas(area));
        this.attach(host, canvases);
        this.parts = configs.map((config, i) => ({
            canvas: canvases[i],
            renderer: new EffectRenderer(canvases[i], config),
        }));
    }

    /** The same z-index for all: later canvases lie on top */
    private attach(host: HTMLElement, canvases: HTMLCanvasElement[]): void {
        if (this.area === 'background') {
            // keeps the negative z-index inside the view
            host.style.isolation = 'isolate';
        }
        canvases.forEach(canvas => host.appendChild(canvas));
    }

    /** Moves the running canvases to another element, e.g. to the next view, without starting the effect again */
    moveTo(host: HTMLElement): void {
        if (this.host !== host || !this.parts.every(part => part.canvas.isConnected)) {
            this.host = host;
            this.attach(
                host,
                this.parts.map(part => part.canvas),
            );
        }
    }

    /**
     * True if this layer already shows that effect in that area. The area decides position and z-index of the
     * canvases, e.g. a layer made in the editor ('widget') must not be moved in front of the view in runtime.
     */
    matches(configs: EffectConfig[], area: EffectArea): boolean {
        return this.area === area && this.key === JSON.stringify(configs);
    }

    setVisible(visible: boolean): void {
        this.parts.forEach(({ canvas, renderer }) => {
            canvas.style.display = visible ? 'block' : 'none';
            renderer.setPaused(!visible);
            if (visible) {
                renderer.refreshColors();
            }
        });
    }

    destroy(): void {
        this.parts.forEach(({ canvas, renderer }) => {
            renderer.destroy();
            canvas.remove();
        });
    }
}

/** Creates, keeps, moves, replaces or removes a layer so that it shows the wanted effect */
export function syncLayer(
    layer: EffectLayer | null,
    host: HTMLElement | null,
    area: EffectArea,
    configs: EffectConfig[] | null,
): EffectLayer | null {
    if (!host || !configs?.length) {
        layer?.destroy();
        return null;
    }
    if (layer?.matches(configs, area)) {
        layer.moveTo(host);
        layer.setVisible(true);
        return layer;
    }
    layer?.destroy();
    return new EffectLayer(host, area, configs);
}

/**
 * Shows the effects of the active theme without any widget of their own: every inventwo widget registers here, and as
 * long as one of them is visible at runtime, the effects of the active theme are shown on its view.
 */
import { themeStore } from '../themes/themeStore';
import { type EffectLayer, findView, isShown, syncLayer } from './EffectLayer';
import { effectStore } from './effectStore';

/** Widgets move between views without any event, so the visibility is checked regularly */
const CHECK_INTERVAL = 1000;

export interface EffectAnchor {
    element: () => HTMLElement | null | undefined;
    editMode: () => boolean;
}

const anchors = new Set<EffectAnchor>();
/** Anchors whose element was seen: if it is gone later, the widget was removed without unregistering */
const seen = new WeakSet<EffectAnchor>();
let foreground: EffectLayer | null = null;
let background: EffectLayer | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let unsubscribe: (() => void) | null = null;

/** Respect the system setting: no automatic animations for people who asked for less motion */
function prefersReducedMotion(): boolean {
    return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** First visible widget at runtime */
function visibleElement(): HTMLElement | null {
    for (const anchor of anchors) {
        const element = anchor.element();
        if (element?.isConnected) {
            seen.add(anchor);
        } else if (seen.has(anchor)) {
            anchors.delete(anchor);
            continue;
        }
        if (!anchor.editMode() && isShown(element)) {
            return element;
        }
    }
    return null;
}

function update(): void {
    try {
        const element = prefersReducedMotion() ? null : visibleElement();
        const tokens = element ? themeStore.resolve('*')?.tokens : undefined;
        foreground = syncLayer(
            foreground,
            tokens ? document.body : null,
            'foreground',
            tokens ? effectStore.resolve(tokens.effect, {}, tokens.effectIntensity) : null,
        );
        background = syncLayer(
            background,
            element && tokens ? findView(element) : null,
            'background',
            tokens ? effectStore.resolve(tokens.backgroundEffect, {}, tokens.effectIntensity) : null,
        );
    } catch (error) {
        console.warn('[inventwo effects] Cannot show the theme effect', error);
    }
    if (!anchors.size) {
        stop();
    }
}

function stop(): void {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
    unsubscribe?.();
    unsubscribe = null;
    foreground?.destroy();
    background?.destroy();
    foreground = null;
    background = null;
}

/** Returns the function that unregisters the widget */
export function registerEffectAnchor(anchor: EffectAnchor): () => void {
    anchors.add(anchor);
    if (!timer) {
        timer = setInterval(update, CHECK_INTERVAL);
        unsubscribe = themeStore.subscribe(update);
    }
    return () => {
        anchors.delete(anchor);
    };
}

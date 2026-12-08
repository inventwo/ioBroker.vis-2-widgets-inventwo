/**
 * Shows the effects of the active theme at runtime, without any widget of their own. The first inventwo widget starts
 * it; from then on the effects stay on every view until the page is closed.
 */
import { themeStore } from '../themes/themeStore';
import { type EffectLayer, isEditing, isShown, syncLayer } from './EffectLayer';
import { effectStore } from './effectStore';

/** Not every change comes with an event, so it is also checked regularly */
const CHECK_INTERVAL = 1000;
/** After a view change every frame is checked this long, so the background follows at once */
const FOLLOW_TIME = 1500;

let foreground: EffectLayer | null = null;
let background: EffectLayer | null = null;
let started = false;
let followUntil = 0;

/** Respect the system setting: no automatic animations for people who asked for less motion */
function prefersReducedMotion(): boolean {
    return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** The view on screen, not one that is shown inside another view */
function shownView(): HTMLElement | null {
    const views = document.querySelectorAll<HTMLElement>('[id^="visview_"]');
    return Array.from(views).find(view => !view.parentElement?.closest('[id^="visview_"]') && isShown(view)) || null;
}

function update(): void {
    try {
        const tokens = isEditing() || prefersReducedMotion() ? undefined : themeStore.resolve('*')?.tokens;
        foreground = syncLayer(
            foreground,
            tokens ? document.body : null,
            'foreground',
            tokens ? effectStore.resolve(tokens.effect, {}, tokens.effectIntensity) : null,
        );
        const view = tokens ? shownView() : null;
        // between two views there may be none for a moment: keep the layer instead of starting it again
        if (view || !tokens) {
            background = syncLayer(
                background,
                view,
                'background',
                tokens ? effectStore.resolve(tokens.backgroundEffect, {}, tokens.effectIntensity) : null,
            );
        }
    } catch (error) {
        console.warn('[inventwo effects] Cannot show the theme effect', error);
    }
}

function follow(): void {
    update();
    if (Date.now() < followUntil) {
        requestAnimationFrame(follow);
    }
}

function onViewChange(): void {
    const running = Date.now() < followUntil;
    followUntil = Date.now() + FOLLOW_TIME;
    if (!running) {
        requestAnimationFrame(follow);
    }
}

/** Idempotent: every inventwo widget calls this */
export function startThemeEffects(): void {
    if (!started) {
        started = true;
        setInterval(update, CHECK_INTERVAL);
        themeStore.subscribe(update);
        effectStore.subscribe(update);
        window.addEventListener('hashchange', onViewChange);
    }
}

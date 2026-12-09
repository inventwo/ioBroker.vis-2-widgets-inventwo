/**
 * Own effects of the user. Each one is a datapoint `vis-2-widgets-inventwo.0.effects.<id>` whose value is the JSON
 * `{ "layers": [{ "base": "<preset>", "values": { ... } }] }`: up to three layers on top of each other, each with the
 * preset it is based on and everything that differs from it.
 */
import type { Connection } from '@iobroker/gui-components';

import { themeIdFromName } from '../themes/themeTokens';
import {
    BACKGROUND_ONLY,
    type EffectConfig,
    type EffectOverrides,
    type EffectPresetId,
    isEffectPresetId,
    isOwnEffectRef,
    OWN_EFFECT_PREFIX,
    resolveEffect,
} from './effectConfig';

export const EFFECT_FOLDER = 'vis-2-widgets-inventwo.0.effects';

const NOTIFY_DELAY = 30;
const MAX_NAME_LENGTH = 100;
const MAX_JSON_LENGTH = 10000;
/** Every layer is a canvas of its own: more would be too much for wall tablets */
export const MAX_LAYERS = 3;

export interface EffectLayerDefinition {
    base: EffectPresetId;
    values: EffectOverrides;
}

export interface OwnEffect {
    id: string;
    name: string;
    /** Bottom layer first */
    layers: EffectLayerDefinition[];
}

const VALUE_KEYS: readonly (keyof EffectConfig)[] = [
    'shape',
    'chars',
    'image',
    'colors',
    'count',
    'sizeMin',
    'sizeMax',
    'speed',
    'direction',
    'wind',
    'sway',
    'spin',
    'opacity',
    'twinkle',
    'glow',
    'trail',
];

/** Only the values that are really set: empty fields and "as preset" keep the value of the preset */
export function cleanValues(values: Record<string, unknown> | null | undefined): EffectOverrides {
    const result: EffectOverrides = {};
    VALUE_KEYS.forEach(key => {
        let value = values?.[key];
        if (Array.isArray(value)) {
            value = value.filter(entry => typeof entry === 'string' && !!entry.trim());
            if (!(value as string[]).length) {
                return;
            }
        }
        if (value !== undefined && value !== null && value !== '' && value !== 'preset') {
            result[key] = value;
        }
    });
    return result;
}

/** The valid layers of untrusted input; also reads the former form with a single `base` */
export function cleanLayers(input: unknown): EffectLayerDefinition[] {
    const json = input as { layers?: unknown; base?: unknown; values?: unknown } | null | undefined;
    const list: unknown[] = Array.isArray(json?.layers) ? json.layers : json ? [json] : [];
    return list
        .flatMap(entry => {
            const layer = entry as { base?: unknown; values?: Record<string, unknown> } | null;
            return layer && isEffectPresetId(layer.base)
                ? [{ base: layer.base, values: cleanValues(layer.values) }]
                : [];
        })
        .slice(0, MAX_LAYERS);
}

/** True if no layer covers the whole area, so the effect can lie in front of the widgets */
export function isForegroundEffect(layers: EffectLayerDefinition[]): boolean {
    return layers.every(layer => !BACKGROUND_ONLY.includes(layer.base));
}

/** What the widget editor shows the fields for: the preset of a single layer, or `layers` */
export function effectBase(effect: OwnEffect | undefined): string {
    if (!effect) {
        return '';
    }
    return effect.layers.length > 1 ? 'layers' : effect.layers[0].base;
}

const channels = new Map<string, string>();
const definitions = new Map<string, EffectLayerDefinition[]>();
const listeners = new Set<() => void>();
let socket: Connection | null = null;
let initPromise: Promise<void> | null = null;
let notifyTimer: ReturnType<typeof setTimeout> | null = null;

function warn(text: string, error?: unknown): void {
    console.warn(`[inventwo effects] ${text}`, error ?? '');
}

function changed(): void {
    if (!notifyTimer) {
        notifyTimer = setTimeout(() => {
            notifyTimer = null;
            [...listeners].forEach(listener => {
                try {
                    listener();
                } catch (error) {
                    warn('Effect listener failed', error);
                }
            });
        }, NOTIFY_DELAY);
    }
}

/** The effect id of `…effects.<id>`, or '' */
function parseId(id: string): string {
    const part = id.startsWith(`${EFFECT_FOLDER}.`) ? id.substring(EFFECT_FOLDER.length + 1) : '';
    return isOwnEffectRef(part) ? part : '';
}

function applyState(id: string, state: ioBroker.State | null | undefined): void {
    const effectId = parseId(id);
    if (!effectId) {
        return;
    }
    const value = state?.val;
    if (typeof value === 'string' && value.length <= MAX_JSON_LENGTH) {
        try {
            const layers = cleanLayers(JSON.parse(value));
            if (layers.length) {
                definitions.set(effectId, layers);
                changed();
                return;
            }
        } catch {
            // reported below
        }
        warn(`Ignoring invalid effect ${id}`);
    }
    if (definitions.delete(effectId)) {
        changed();
    }
}

function applyObject(id: string, obj: ioBroker.Object | null | undefined): void {
    const effectId = parseId(id);
    if (!effectId) {
        return;
    }
    // The web socket may not delete objects, so deleted effects are only flagged
    if (!obj || (obj.native as Record<string, unknown> | undefined)?.deleted === true) {
        if (channels.delete(effectId)) {
            changed();
        }
        return;
    }
    const name = typeof obj.common?.name === 'string' ? obj.common.name.trim() : '';
    const text = name.substring(0, MAX_NAME_LENGTH) || effectId;
    if (channels.get(effectId) !== text) {
        channels.set(effectId, text);
        changed();
    }
}

async function load(conn: Connection): Promise<void> {
    const objects = await conn.getObjectView(`${EFFECT_FOLDER}.`, `${EFFECT_FOLDER}.香`, 'state');
    const states = await conn.getStates(`${EFFECT_FOLDER}.*`);
    channels.clear();
    definitions.clear();
    Object.entries(objects || {}).forEach(([id, obj]) => applyObject(id, obj));
    Object.entries(states || {}).forEach(([id, state]) => applyState(id, state));
    changed();
    await conn.subscribeState(`${EFFECT_FOLDER}.*`, applyState);
    try {
        await conn.subscribeObject(`${EFFECT_FOLDER}.*`, applyObject);
    } catch (error) {
        warn('Cannot subscribe to effect objects', error);
    }
}

function requireSocket(): Connection {
    if (!socket) {
        throw new Error('Effect store is not initialized');
    }
    return socket;
}

async function getEffectObject(conn: Connection, id: string): Promise<ioBroker.Object | null | undefined> {
    if (!isOwnEffectRef(id)) {
        throw new Error(`Invalid effect id "${String(id)}"`);
    }
    return conn.getObject(`${EFFECT_FOLDER}.${id}`);
}

export const effectStore = {
    /** Idempotent */
    init(conn: Connection): Promise<void> {
        if (!conn) {
            return Promise.resolve();
        }
        if (!initPromise || socket !== conn) {
            socket = conn;
            initPromise = load(conn).catch((error: unknown) => {
                warn('Cannot load own effects', error);
                initPromise = null;
            });
        }
        return initPromise;
    },

    /** Own effects, sorted by name */
    list(): OwnEffect[] {
        return [...channels.entries()]
            .flatMap(([id, name]) => {
                const layers = definitions.get(id);
                return layers ? [{ id, name, layers }] : [];
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    },

    get(id: unknown): OwnEffect | undefined {
        return this.list().find(effect => effect.id === id);
    },

    /** Own effects that make sense in front of the widgets */
    listForeground(): OwnEffect[] {
        return this.list().filter(effect => isForegroundEffect(effect.layers));
    },

    /**
     * The layers of a preset or own effect, bottom first; empty if there is no such effect. Further values are applied
     * on top, but only to effects with a single layer.
     */
    resolve(ref: unknown, values: Record<string, unknown> = {}, intensity: unknown = 100): EffectConfig[] {
        const layers = isOwnEffectRef(ref)
            ? this.get(ref)?.layers || []
            : isEffectPresetId(ref)
              ? [{ base: ref, values: {} }]
              : [];
        const extra = layers.length === 1 ? cleanValues(values) : {};
        return layers.flatMap(layer => resolveEffect(layer.base, { ...layer.values, ...extra }, intensity) || []);
    },

    /** Saves an own effect (a new one without `id`) and returns its id */
    async save(name: string, layers: EffectLayerDefinition[], id?: string): Promise<string> {
        const conn = requireSocket();
        const text = name.trim().substring(0, MAX_NAME_LENGTH);
        if (!text) {
            throw new Error('An effect needs a name');
        }
        const effectId =
            id ||
            OWN_EFFECT_PREFIX +
                themeIdFromName(
                    text,
                    [...channels.keys()].map(key => key.substring(OWN_EFFECT_PREFIX.length)),
                );
        const definition = cleanLayers({ layers });
        const json = JSON.stringify({ layers: definition });
        if (!definition.length || json.length > MAX_JSON_LENGTH) {
            throw new Error('The effect is too large');
        }
        if (!(await conn.getObject(EFFECT_FOLDER))) {
            await conn.setObject(EFFECT_FOLDER, { type: 'folder', common: { name: 'Effects' }, native: {} });
        }
        await conn.setObject(`${EFFECT_FOLDER}.${effectId}`, {
            type: 'state',
            common: { name: text, type: 'string', role: 'json', read: true, write: true },
            native: {},
        });
        await conn.setState(`${EFFECT_FOLDER}.${effectId}`, json, true);
        channels.set(effectId, text);
        definitions.set(effectId, definition);
        changed();
        return effectId;
    },

    async rename(id: string, name: string): Promise<void> {
        const conn = requireSocket();
        const obj = await getEffectObject(conn, id);
        const text = name.trim().substring(0, MAX_NAME_LENGTH);
        if (!obj || !text) {
            throw new Error(`Cannot rename effect "${id}"`);
        }
        obj.common = { ...obj.common, name: text } as ioBroker.Object['common'];
        await conn.setObject(`${EFFECT_FOLDER}.${id}`, obj);
        applyObject(`${EFFECT_FOLDER}.${id}`, obj);
    },

    async remove(id: string): Promise<void> {
        const conn = requireSocket();
        const obj = await getEffectObject(conn, id);
        if (obj) {
            obj.native = { ...obj.native, deleted: true };
            await conn.setObject(`${EFFECT_FOLDER}.${id}`, obj);
        }
        channels.delete(id);
        definitions.delete(id);
        changed();
    },

    /** Listener for any change. Returns unsubscribe. */
    subscribe(listener: () => void): () => void {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    },
};

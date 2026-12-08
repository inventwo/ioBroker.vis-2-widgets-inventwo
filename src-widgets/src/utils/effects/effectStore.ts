/**
 * Own effects of the user. Each one is a datapoint `vis-2-widgets-inventwo.0.effects.<id>` whose value is the JSON
 * `{ "base": "<preset>", "values": { ... } }`: the preset it is based on and everything that differs from it.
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
const MAX_JSON_LENGTH = 5000;

export interface OwnEffect {
    id: string;
    name: string;
    base: EffectPresetId;
    values: EffectOverrides;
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

const channels = new Map<string, string>();
const definitions = new Map<string, { base: EffectPresetId; values: EffectOverrides }>();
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
            const json = JSON.parse(value) as { base?: unknown; values?: Record<string, unknown> } | null;
            if (json && isEffectPresetId(json.base)) {
                definitions.set(effectId, { base: json.base, values: cleanValues(json.values) });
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
        throw new Error(`Invalid effect id "${id}"`);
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
                const definition = definitions.get(id);
                return definition ? [{ id, name, ...definition }] : [];
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    },

    get(id: unknown): OwnEffect | undefined {
        return this.list().find(effect => effect.id === id);
    },

    /** Own effects that make sense in front of the widgets */
    listForeground(): OwnEffect[] {
        return this.list().filter(effect => !BACKGROUND_ONLY.includes(effect.base));
    },

    /** The effect of a preset or own effect with further values applied on top */
    resolve(ref: unknown, values: Record<string, unknown> = {}, intensity: unknown = 100): EffectConfig | null {
        if (!isOwnEffectRef(ref)) {
            return resolveEffect(ref, cleanValues(values), intensity);
        }
        const own = this.get(ref);
        return own ? resolveEffect(own.base, { ...own.values, ...cleanValues(values) }, intensity) : null;
    },

    /** Saves an own effect (a new one without `id`) and returns its id */
    async save(name: string, base: EffectPresetId, values: EffectOverrides, id?: string): Promise<string> {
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
        const definition = { base, values: cleanValues(values) };
        const json = JSON.stringify(definition);
        if (json.length > MAX_JSON_LENGTH) {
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

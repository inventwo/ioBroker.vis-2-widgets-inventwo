/** Export files of own effects; theme files carry the own effects they use in the same form */
import { uniqueThemeName } from '../themes/themeFile';
import { isOwnEffectRef } from './effectConfig';
import { cleanLayers, effectStore, type OwnEffect } from './effectStore';

export const EFFECT_FILE_FORMAT = 'inventwo-vis2-effects';
export const MAX_EFFECT_FILE_SIZE = 1024 * 1024;
const MAX_IMPORT_EFFECTS = 50;

export function serializeEffects(effects: OwnEffect[]): string {
    return JSON.stringify({ format: EFFECT_FILE_FORMAT, version: 1, effects }, null, 2);
}

/** The valid effects of an effect or theme file; empty if there are none */
export function parseEffects(text: string): OwnEffect[] {
    let list: unknown;
    try {
        list = (JSON.parse(text) as { effects?: unknown } | null)?.effects;
    } catch {
        return [];
    }
    if (!Array.isArray(list)) {
        return [];
    }
    return list.slice(0, MAX_IMPORT_EFFECTS).flatMap(raw => {
        const entry = raw as { id?: unknown; name?: unknown; layers?: unknown } | null;
        const layers = Array.isArray(entry?.layers) ? cleanLayers({ layers: entry.layers }) : [];
        const name = typeof entry?.name === 'string' ? entry.name.trim() : '';
        return layers.length && name ? [{ id: isOwnEffectRef(entry?.id) ? entry.id : '', name, layers }] : [];
    });
}

/**
 * Saves imported effects without overwriting any: an identical one is reused, otherwise it gets a free name and id.
 * Returns the id every id of the file has now.
 */
export async function importEffects(effects: OwnEffect[]): Promise<Map<string, string>> {
    const ids = new Map<string, string>();
    for (const effect of effects) {
        const existing = effectStore.get(effect.id);
        if (existing && JSON.stringify(existing.layers) === JSON.stringify(effect.layers)) {
            ids.set(effect.id, existing.id);
            continue;
        }
        const name = uniqueThemeName(
            effect.name,
            effectStore.list().map(entry => entry.name),
        );
        const id = await effectStore.save(name, effect.layers, existing ? undefined : effect.id || undefined);
        ids.set(effect.id, id);
    }
    return ids;
}

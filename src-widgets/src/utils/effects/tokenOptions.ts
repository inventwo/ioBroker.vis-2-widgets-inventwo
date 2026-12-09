import type { ThemeTokenDef } from '../themes/themeTokens';
import { BACKGROUND_ONLY, type EffectPresetId, isOwnEffectRef } from './effectConfig';
import { effectStore } from './effectStore';

export interface TokenOption {
    value: string;
    label: string;
    /** Key of the heading above the option (effect tokens only) */
    group?: string;
}

function groupOf(value: string): string | undefined {
    if (value === 'none') {
        return undefined;
    }
    return BACKGROUND_ONLY.includes(value as EffectPresetId) ? 'effects_backgrounds' : 'effects_particles';
}

/** Options of a select token with their labels; effect tokens are grouped and also offer the own effects */
export function getTokenOptions(def: ThemeTokenDef, current: unknown, t: (key: string) => string): TokenOption[] {
    const options: TokenOption[] = (def.options ?? []).map(value => ({
        value,
        label: t(`${def.optionPrefix}${value}`),
        group: def.ownEffects ? groupOf(value) : undefined,
    }));
    if (!def.ownEffects) {
        return options;
    }
    // "none" first, then particles, then backgrounds
    const rank = (option: TokenOption): number => (!option.group ? 0 : option.group === 'effects_particles' ? 1 : 2);
    options.sort((a, b) => rank(a) - rank(b));
    const own = def.key === 'effect' ? effectStore.listForeground() : effectStore.list();
    options.push(...own.map(effect => ({ value: effect.id, label: effect.name, group: 'effects_own' })));
    if (isOwnEffectRef(current) && !own.some(effect => effect.id === current)) {
        options.push({ value: current, label: t('effects_missing'), group: 'effects_own' });
    }
    return options;
}

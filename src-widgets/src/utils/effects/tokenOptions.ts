import type { ThemeTokenDef } from '../themes/themeTokens';
import { isOwnEffectRef } from './effectConfig';
import { effectStore } from './effectStore';

export interface TokenOption {
    value: string;
    label: string;
}

/** Options of a select token with their labels; effect tokens also offer the own effects */
export function getTokenOptions(def: ThemeTokenDef, current: unknown, t: (key: string) => string): TokenOption[] {
    const options = (def.options ?? []).map(value => ({ value, label: t(`${def.optionPrefix}${value}`) }));
    if (!def.ownEffects) {
        return options;
    }
    const own = def.key === 'effect' ? effectStore.listForeground() : effectStore.list();
    options.push(...own.map(effect => ({ value: effect.id, label: effect.name })));
    if (isOwnEffectRef(current) && !own.some(effect => effect.id === current)) {
        options.push({ value: current, label: t('effects_missing') });
    }
    return options;
}

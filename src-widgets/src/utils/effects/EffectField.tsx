import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    ListSubheader,
    MenuItem,
    TextField,
    Typography,
} from '@mui/material';
import { I18n } from '@iobroker/gui-components';
import type { RxWidgetInfoCustomComponentProperties } from '@iobroker/types-vis-2';

import {
    BACKGROUND_PRESET_IDS,
    FOREGROUND_PRESET_IDS,
    isEffectPresetId,
    isOwnEffectRef,
    resolveEffect,
} from './effectConfig';
import { cleanValues, effectBase, effectStore } from './effectStore';

const t = (key: string, ...args: string[]): string => I18n.t(`vis_2_widgets_inventwo_${key}`, ...args);

/** Widget attributes with own values; they are empty after saving, because the saved effect contains them */
const RESET: Record<string, unknown> = {
    intensity: 100,
    shape: 'preset',
    direction: 'preset',
    chars: '',
    image: '',
    color1: '',
    color2: '',
    color3: '',
    sizeMin: '',
    sizeMax: '',
    speed: '',
    wind: '',
    sway: '',
    spin: '',
    opacity: '',
    twinkle: '',
    glow: '',
    trail: '',
};

interface Props {
    data: Record<string, any>;
    onDataChange: (patch: Record<string, unknown>) => void;
    socket: RxWidgetInfoCustomComponentProperties['context']['socket'];
}

/** Editor field of the effects widget: choose a preset or an own effect, save, rename and delete own effects */
function EffectSelect({ data, onDataChange, socket }: Props): React.JSX.Element {
    const [, setRevision] = useState(0);
    const [dialog, setDialog] = useState<'save' | 'rename' | 'delete' | null>(null);
    const [name, setName] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubscribe = effectStore.subscribe(() => setRevision(revision => revision + 1));
        void effectStore.init(socket).then(() => setRevision(revision => revision + 1));
        return unsubscribe;
    }, [socket]);

    const value: string = data.effectPreset || 'snow';
    const own = effectStore.list();
    const current = effectStore.get(value);
    // several layers can only be edited in the theme manager
    const multi = (current?.layers.length || 0) > 1;
    // an existing effect with the entered name is overwritten
    const sameName = own.find(effect => effect.name.toLowerCase() === name.trim().toLowerCase());

    const select = (ref: string): void =>
        onDataChange({ effectPreset: ref, effectBase: effectBase(effectStore.get(ref)) });

    const open = (type: 'save' | 'rename' | 'delete'): void => {
        setName(current?.name || '');
        setError('');
        setDialog(type);
    };

    const save = async (): Promise<void> => {
        const base = current?.layers[0].base || (isEffectPresetId(value) ? value : 'snow');
        const values: Record<string, unknown> = {
            ...(current?.layers[0].values || {}),
            ...cleanValues({ ...data, count: undefined, colors: [data.color1, data.color2, data.color3] }),
        };
        // the intensity of the widget becomes part of the effect
        if (Number(data.intensity ?? 100) !== 100) {
            values.count = resolveEffect(base, values, data.intensity)?.count;
        }
        const id = await effectStore.save(name, [{ base, values }], sameName?.id);
        onDataChange({ ...RESET, effectPreset: id, effectBase: base });
    };

    const confirm = async (): Promise<void> => {
        try {
            if (dialog === 'save') {
                await save();
            } else if (dialog === 'rename' && current) {
                await effectStore.rename(current.id, name);
            } else if (dialog === 'delete' && current) {
                await effectStore.remove(current.id);
                onDataChange({ effectPreset: current.layers[0].base, effectBase: '' });
            }
            setDialog(null);
        } catch (e) {
            console.warn('[inventwo effects] Cannot change the own effect', e);
            setError(t('effects_error'));
        }
    };

    const confirmLabel =
        dialog === 'delete'
            ? t('effects_delete')
            : dialog === 'rename'
              ? t('effects_rename')
              : t(sameName ? 'effects_overwrite' : 'effects_save_confirm');

    return (
        <Box sx={{ width: '100%' }}>
            <TextField
                select
                fullWidth
                size="small"
                variant="standard"
                value={value}
                onChange={e => select(e.target.value)}
            >
                <ListSubheader>{t('effects_particles')}</ListSubheader>
                {FOREGROUND_PRESET_IDS.map(id => (
                    <MenuItem
                        key={id}
                        value={id}
                    >
                        {t(`effect_${id}`)}
                    </MenuItem>
                ))}
                <ListSubheader>{t('effects_backgrounds')}</ListSubheader>
                {BACKGROUND_PRESET_IDS.map(id => (
                    <MenuItem
                        key={id}
                        value={id}
                    >
                        {t(`effect_${id}`)}
                    </MenuItem>
                ))}
                {own.length ? <ListSubheader>{t('effects_own')}</ListSubheader> : null}
                {own.map(effect => (
                    <MenuItem
                        key={effect.id}
                        value={effect.id}
                    >
                        {effect.name}
                    </MenuItem>
                ))}
                {isOwnEffectRef(value) && !current ? <MenuItem value={value}>{t('effects_missing')}</MenuItem> : null}
            </TextField>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                {multi ? (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ width: '100%' }}
                    >
                        {t('effects_multi_layer_hint')}
                    </Typography>
                ) : (
                    <Button
                        size="small"
                        onClick={() => open('save')}
                    >
                        {t('effects_save')}
                    </Button>
                )}
                {current ? (
                    <>
                        <Button
                            size="small"
                            onClick={() => open('rename')}
                        >
                            {t('effects_rename')}
                        </Button>
                        <Button
                            size="small"
                            color="error"
                            onClick={() => open('delete')}
                        >
                            {t('effects_delete')}
                        </Button>
                    </>
                ) : null}
            </Box>
            <Dialog
                open={!!dialog}
                onClose={() => setDialog(null)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>
                    {t(
                        dialog === 'delete'
                            ? 'effects_delete'
                            : dialog === 'rename'
                              ? 'effects_rename'
                              : 'effects_save',
                    )}
                </DialogTitle>
                <DialogContent>
                    {dialog === 'delete' ? (
                        <DialogContentText>{t('effects_delete_question', current?.name || '')}</DialogContentText>
                    ) : (
                        <TextField
                            autoFocus
                            fullWidth
                            variant="standard"
                            label={t('effects_name')}
                            value={name}
                            onChange={e => setName(e.target.value)}
                            onKeyDown={e => {
                                // the editor must not see the keys, e.g. Delete removes the widget there
                                e.stopPropagation();
                                if (e.key === 'Enter' && name.trim()) {
                                    void confirm();
                                }
                            }}
                        />
                    )}
                    {error ? (
                        <Typography
                            variant="body2"
                            color="error"
                            sx={{ mt: 1 }}
                        >
                            {error}
                        </Typography>
                    ) : null}
                </DialogContent>
                <DialogActions>
                    <Button
                        variant="contained"
                        color={dialog === 'delete' ? 'error' : 'primary'}
                        disabled={
                            dialog !== 'delete' &&
                            (!name.trim() || (dialog === 'save' && (sameName?.layers.length || 0) > 1))
                        }
                        onClick={() => void confirm()}
                    >
                        {confirmLabel}
                    </Button>
                    <Button onClick={() => setDialog(null)}>{t('effects_cancel')}</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export function createEffectField(): Record<string, unknown> {
    return {
        name: 'effectPreset',
        type: 'custom',
        label: 'effects_preset',
        default: 'snow',
        noBinding: true,
        component: (
            _field: unknown,
            data: Record<string, any>,
            onDataChange: (patch: Record<string, unknown>) => void,
            props: RxWidgetInfoCustomComponentProperties,
        ) => (
            <EffectSelect
                data={data}
                onDataChange={onDataChange}
                socket={props.context.socket}
            />
        ),
    };
}

/** Editor for own effects inside the theme manager: list, layers, all values and a live preview */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    ListSubheader,
    MenuItem,
    Slider,
    Tab,
    Tabs,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CloseIcon from '@mui/icons-material/Close';
import DuplicateIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import ExportIcon from '@mui/icons-material/FileDownload';
import ImportIcon from '@mui/icons-material/FileUpload';
import ResetIcon from '@mui/icons-material/Restore';
import { ColorPicker, I18n, type Connection } from '@iobroker/gui-components';

import { themeFileName, uniqueThemeName } from '../themes/themeFile';
import { themeStore } from '../themes/themeStore';
import { DEFAULT_TOKENS } from '../themes/themeTokens';
import {
    BACKGROUND_PRESET_IDS,
    FOREGROUND_PRESET_IDS,
    type EffectConfig,
    type EffectPresetId,
    resolveEffect,
} from './effectConfig';
import { MAX_EFFECT_FILE_SIZE, importEffects, parseEffects, serializeEffects } from './effectFile';
import { EffectLayer } from './EffectLayer';
import { type EffectLayerDefinition, MAX_LAYERS, effectStore, isForegroundEffect } from './effectStore';

const t = (key: string, ...args: (string | number)[]): string => I18n.t(`vis_2_widgets_inventwo_${key}`, ...args);

/** Changes are written after this pause, so dragging a slider does not flood the server */
const SAVE_DELAY = 500;
const MAX_COLORS = 5;

type NumberKey =
    | 'count'
    | 'sizeMin'
    | 'sizeMax'
    | 'speed'
    | 'wind'
    | 'sway'
    | 'spin'
    | 'glow'
    | 'twinkle'
    | 'opacity'
    | 'trail';

interface NumberSpec {
    key: NumberKey;
    label: string;
    min: number;
    max: number;
    step?: number;
}

const spec = (key: NumberKey, min: number, max: number, step = 1, label = `effects_${key}`): NumberSpec => ({
    key,
    label,
    min,
    max,
    step,
});

/** The values that matter for each kind of effect, with the ranges of their sliders */
const NUMBERS: Record<EffectConfig['kind'], NumberSpec[]> = {
    particles: [
        spec('count', 0, 400),
        spec('sizeMin', 1, 60),
        spec('sizeMax', 1, 80),
        spec('speed', 0, 800, 5),
        spec('wind', -300, 300, 2),
        spec('sway', 0, 100),
        spec('spin', 0, 400, 5),
        spec('glow', 0, 40),
        spec('twinkle', 0, 1, 0.05),
        spec('opacity', 0, 1, 0.05),
    ],
    matrix: [
        spec('count', 0, 100, 5, 'effects_coverage'),
        spec('sizeMax', 8, 48, 1, 'effects_fontSize'),
        spec('speed', 20, 800, 10),
        spec('trail', 2, 60),
        spec('opacity', 0, 1, 0.05),
    ],
    aurora: [
        spec('count', 1, 12, 1, 'effects_lights'),
        spec('sizeMin', 5, 100, 1, 'effects_lightMin'),
        spec('sizeMax', 5, 120, 1, 'effects_lightMax'),
        spec('speed', 0, 200),
        spec('opacity', 0, 1, 0.05),
    ],
    gradient: [spec('speed', 0, 90, 1, 'effects_rotation'), spec('opacity', 0, 1, 0.05)],
    waves: [
        spec('count', 1, 8, 1, 'effects_waves'),
        spec('sizeMin', 1, 30, 1, 'effects_waveHeight'),
        spec('sizeMax', 5, 95, 1, 'effects_waterLevel'),
        spec('speed', 0, 300, 5),
        spec('opacity', 0, 1, 0.05),
    ],
    grid: [
        spec('count', 4, 40, 1, 'effects_gridLines'),
        spec('sizeMin', 1, 6, 1, 'effects_lineWidth'),
        spec('sizeMax', 20, 80, 1, 'effects_horizon'),
        spec('speed', 0, 300, 5),
        spec('glow', 0, 40),
        spec('opacity', 0, 1, 0.05),
    ],
    warp: [
        spec('count', 10, 400, 5, 'effects_stars'),
        spec('sizeMin', 1, 6),
        spec('sizeMax', 1, 8),
        spec('speed', 10, 600, 10),
        spec('glow', 0, 20),
        spec('opacity', 0, 1, 0.05),
    ],
    scanlines: [
        spec('sizeMin', 1, 6, 1, 'effects_lineThickness'),
        spec('sizeMax', 2, 12, 1, 'effects_lineSpacing'),
        spec('speed', 0, 300, 5, 'effects_bandSpeed'),
        spec('twinkle', 0, 1, 0.05, 'effects_flicker'),
        spec('opacity', 0, 1, 0.05),
    ],
};

const SHAPES = ['circle', 'ring', 'rect', 'line', 'flake', 'text', 'image'];
const DIRECTIONS = ['down', 'up', 'left', 'right', 'none'];

function download(fileName: string, text: string): void {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
}

function Action({
    title,
    icon,
    onClick,
    disabled,
}: {
    title: string;
    icon: React.JSX.Element;
    onClick: () => void;
    disabled?: boolean;
}): React.JSX.Element {
    return (
        <Tooltip
            title={title}
            disableInteractive
        >
            <span>
                <IconButton
                    size="small"
                    aria-label={title}
                    disabled={disabled}
                    onClick={onClick}
                >
                    {icon}
                </IconButton>
            </span>
        </Tooltip>
    );
}

/** Sample tiles on the background of a theme, with the effect behind or in front of them */
function Preview({ layers }: { layers: EffectLayerDefinition[] }): React.JSX.Element {
    const [themeId, setThemeId] = useState('');
    const [front, setFront] = useState(false);
    const host = useRef<HTMLDivElement>(null);

    const themes = themeStore.getThemes();
    const theme = themeStore.getTheme(themeId) || themeStore.getTheme(themeStore.getActiveId()) || themes[0];
    const tokens = theme?.tokens || DEFAULT_TOKENS;
    const canBeInFront = isForegroundEffect(layers);
    const inFront = front && canBeInFront;
    const configs = layers.flatMap(layer => resolveEffect(layer.base, layer.values) || []);
    const key = JSON.stringify(configs);

    useEffect(() => {
        const element = host.current;
        if (!element) {
            return undefined;
        }
        const running = new EffectLayer(element, 'widget', JSON.parse(key) as EffectConfig[]);
        return () => running.destroy();
    }, [key]);

    const tile = (title: string, text: string): React.JSX.Element => (
        <Box
            sx={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                m: 1.5,
                p: 1.5,
                background: String(tokens.surface),
                border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.border}`,
                borderRadius: `${tokens.radius}px`,
                color: String(tokens.text),
            }}
        >
            <Typography variant="body2">{title}</Typography>
            <Typography
                variant="h5"
                sx={{ color: String(tokens.accent) }}
            >
                {text}
            </Typography>
        </Box>
    );

    return (
        <Box>
            <Box
                sx={{
                    position: 'relative',
                    height: 240,
                    overflow: 'hidden',
                    borderRadius: 1,
                    background: String(tokens.background),
                    display: 'flex',
                    alignItems: 'flex-start',
                }}
            >
                <Box
                    ref={host}
                    sx={{ position: 'absolute', inset: 0, zIndex: inFront ? 2 : 0, pointerEvents: 'none' }}
                />
                {tile(t('theme_preview_title'), '21,5 °C')}
                {tile(t('theme_preview_muted'), 'An')}
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mt: 1 }}>
                <TextField
                    select
                    size="small"
                    variant="standard"
                    label={t('effects_preview_theme')}
                    value={theme?.id || ''}
                    onChange={e => setThemeId(e.target.value)}
                    sx={{ minWidth: 180 }}
                >
                    {themes.map(entry => (
                        <MenuItem
                            key={entry.id}
                            value={entry.id}
                        >
                            {entry.name}
                        </MenuItem>
                    ))}
                </TextField>
                <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={inFront ? 'front' : 'behind'}
                    onChange={(_e, value: string | null) => value && setFront(value === 'front')}
                >
                    <ToggleButton value="behind">{t('effects_preview_behind')}</ToggleButton>
                    <ToggleButton
                        value="front"
                        disabled={!canBeInFront}
                    >
                        {t('effects_preview_front')}
                    </ToggleButton>
                </ToggleButtonGroup>
                {canBeInFront ? null : (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        {t('effects_background_only_note')}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

/** All values of one layer; an overridden value can be reset to the preset */
function LayerSettings({
    layer,
    onChange,
}: {
    layer: EffectLayerDefinition;
    onChange: (layer: EffectLayerDefinition) => void;
}): React.JSX.Element | null {
    const config = resolveEffect(layer.base, layer.values);
    if (!config) {
        return null;
    }

    const set = (key: keyof EffectConfig, value: unknown): void => {
        const values = { ...layer.values };
        if (value === undefined) {
            delete values[key];
        } else {
            values[key] = value;
        }
        onChange({ ...layer, values });
    };

    const label = (text: string, key: keyof EffectConfig): React.JSX.Element => (
        <Box sx={{ display: 'flex', alignItems: 'center', minHeight: 26 }}>
            <Typography
                variant="body2"
                sx={{ flexGrow: 1 }}
            >
                {text}
            </Typography>
            {layer.values[key] === undefined ? null : (
                <Tooltip
                    title={t('effects_reset_value')}
                    disableInteractive
                >
                    <IconButton
                        size="small"
                        onClick={() => set(key, undefined)}
                    >
                        <ResetIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                </Tooltip>
            )}
        </Box>
    );

    const select = (key: 'shape' | 'direction', options: string[]): React.JSX.Element => (
        <Box>
            {label(t(`effects_${key}`), key)}
            <TextField
                select
                fullWidth
                size="small"
                variant="standard"
                value={config[key]}
                onChange={e => set(key, e.target.value)}
            >
                {options.map(option => (
                    <MenuItem
                        key={option}
                        value={option}
                    >
                        {t(`effects_${key}_${option}`)}
                    </MenuItem>
                ))}
            </TextField>
        </Box>
    );

    // as entered: a color that is just being typed must not disappear
    const colors = Array.isArray(layer.values.colors) ? (layer.values.colors as string[]) : config.colors;
    const showChars = config.kind === 'matrix' || (config.kind === 'particles' && config.shape === 'text');

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                columnGap: 3,
                rowGap: 1.5,
            }}
        >
            <Box sx={{ gridColumn: '1 / -1' }}>
                {label(t('effects_colors'), 'colors')}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                    {colors.map((color, index) => (
                        <Box
                            // the position is the identity of a color
                            key={index}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                width: 230,
                                // the clear button of the picker would double the remove button
                                '& button:has(> [data-testid="DeleteIcon"])': { display: 'none' },
                            }}
                        >
                            <ColorPicker
                                id={`inventwo-effect-color-${index}`}
                                value={color}
                                onChange={value =>
                                    set(
                                        'colors',
                                        colors.map((c, i) => (i === index ? value : c)),
                                    )
                                }
                                sx={{ flexGrow: 1 }}
                            />
                            {colors.length > 1 ? (
                                <IconButton
                                    size="small"
                                    aria-label={t('effects_remove_color')}
                                    onClick={() =>
                                        set(
                                            'colors',
                                            colors.filter((_c, i) => i !== index),
                                        )
                                    }
                                >
                                    <CloseIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                            ) : null}
                        </Box>
                    ))}
                    {colors.length < MAX_COLORS ? (
                        <Button
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={() => set('colors', [...colors, '#ffffff'])}
                        >
                            {t('effects_add_color')}
                        </Button>
                    ) : null}
                </Box>
            </Box>
            {config.kind === 'particles' ? select('shape', SHAPES) : null}
            {config.kind === 'particles' ? select('direction', DIRECTIONS) : null}
            {showChars ? (
                <Box>
                    {label(t('effects_chars'), 'chars')}
                    <TextField
                        fullWidth
                        size="small"
                        variant="standard"
                        value={typeof layer.values.chars === 'string' ? layer.values.chars : config.chars}
                        helperText={t('effects_chars_tooltip')}
                        onChange={e => set('chars', e.target.value || undefined)}
                    />
                </Box>
            ) : null}
            {config.kind === 'particles' && config.shape === 'image' ? (
                <Box>
                    {label(t('effects_image'), 'image')}
                    <TextField
                        fullWidth
                        size="small"
                        variant="standard"
                        value={config.image}
                        helperText={t('effects_image_url')}
                        onChange={e => set('image', e.target.value || undefined)}
                    />
                </Box>
            ) : null}
            {NUMBERS[config.kind].map(({ key, label: text, min, max, step }) => (
                <Box key={key}>
                    {label(t(text), key)}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Slider
                            size="small"
                            min={min}
                            max={max}
                            step={step}
                            value={Math.min(max, Math.max(min, config[key]))}
                            onChange={(_e, value) => set(key, value)}
                            sx={{ flexGrow: 1 }}
                        />
                        <Typography
                            variant="body2"
                            sx={{ width: 44, textAlign: 'right' }}
                        >
                            {config[key]}
                        </Typography>
                    </Box>
                </Box>
            ))}
        </Box>
    );
}

export default function EffectEditor({ socket }: { socket: Connection }): React.JSX.Element {
    const [, setRevision] = useState(0);
    const [selected, setSelected] = useState('');
    const [layerIndex, setLayerIndex] = useState(0);
    /** Changes that are not written yet; they are shown instead of the stored effect */
    const [draft, setDraft] = useState<{ id: string; layers: EffectLayerDefinition[] } | null>(null);
    const [name, setName] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');
    const pending = useRef<{ id: string; layers: EffectLayerDefinition[] } | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const fileInput = useRef<HTMLInputElement>(null);

    const run = useCallback((action: () => Promise<unknown>): void => {
        setError('');
        action().catch((e: unknown) => {
            console.warn('[inventwo effects] Cannot change own effects', e);
            setError(t('effects_error'));
        });
    }, []);

    const flush = useCallback((): void => {
        if (timer.current) {
            clearTimeout(timer.current);
            timer.current = null;
        }
        const change = pending.current;
        pending.current = null;
        const effect = change && effectStore.get(change.id);
        if (change && effect) {
            run(async () => {
                await effectStore.save(effect.name, change.layers, change.id);
                // show the stored effect again, so changes made elsewhere appear; a color that is being typed stays
                const typing = change.layers.some(layer => (layer.values.colors as string[] | undefined)?.includes(''));
                if (!typing) {
                    setDraft(value => (value === change ? null : value));
                }
            });
        }
    }, [run]);

    useEffect(() => {
        const update = (): void => setRevision(revision => revision + 1);
        const unsubscribeEffects = effectStore.subscribe(update);
        const unsubscribeThemes = themeStore.subscribe(update);
        void effectStore.init(socket).then(update);
        void themeStore.init(socket).then(update);
        return () => {
            unsubscribeEffects();
            unsubscribeThemes();
            flush();
        };
    }, [socket, flush]);

    const effects = effectStore.list();
    const current = effects.find(effect => effect.id === selected) || effects[0];
    const layers = current ? (draft && draft.id === current.id ? draft.layers : current.layers) : [];
    const index = Math.min(layerIndex, Math.max(0, layers.length - 1));

    const choose = (id: string): void => {
        flush();
        setSelected(id);
        setLayerIndex(0);
        setName(null);
    };

    const change = (next: EffectLayerDefinition[]): void => {
        if (!current) {
            return;
        }
        const value = { id: current.id, layers: next };
        setDraft(value);
        pending.current = value;
        if (timer.current) {
            clearTimeout(timer.current);
        }
        timer.current = setTimeout(flush, SAVE_DELAY);
    };

    const create = (title: string, content: EffectLayerDefinition[]): void => {
        flush();
        run(async () => {
            const unique = uniqueThemeName(
                title,
                effects.map(effect => effect.name),
            );
            choose(await effectStore.save(unique, content));
        });
    };

    const rename = (): void => {
        const text = name?.trim();
        setName(null);
        if (current && text && text !== current.name) {
            flush();
            run(() => effectStore.rename(current.id, text));
        }
    };

    const onImport = (e: React.ChangeEvent<HTMLInputElement>): void => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) {
            return;
        }
        run(async () => {
            const parsed = file.size > MAX_EFFECT_FILE_SIZE ? [] : parseEffects(await file.text());
            if (!parsed.length) {
                setError(t('effects_import_invalid'));
                return;
            }
            const ids = await importEffects(parsed);
            choose([...ids.values()][0]);
        });
    };

    return (
        <Box sx={{ display: 'flex', flexGrow: 1, minHeight: 0 }}>
            <Box
                sx={{
                    width: 280,
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    borderRight: 1,
                    borderColor: 'divider',
                }}
            >
                <Box sx={{ display: 'flex', px: 1, py: 0.5, borderBottom: 1, borderColor: 'divider' }}>
                    <Action
                        title={t('effects_new')}
                        icon={<AddIcon fontSize="small" />}
                        onClick={() => create(t('effects_new_name'), [{ base: 'snow', values: {} }])}
                    />
                    <Action
                        title={t('effects_duplicate')}
                        icon={<DuplicateIcon fontSize="small" />}
                        onClick={() => current && create(current.name, layers)}
                        disabled={!current}
                    />
                    <Action
                        title={t('effects_delete')}
                        icon={<DeleteIcon fontSize="small" />}
                        onClick={() => setDeleting(true)}
                        disabled={!current}
                    />
                    <Action
                        title={t('effects_import')}
                        icon={<ImportIcon fontSize="small" />}
                        onClick={() => fileInput.current?.click()}
                    />
                    <Action
                        title={t('effects_export')}
                        icon={<ExportIcon fontSize="small" />}
                        onClick={() =>
                            current &&
                            download(`${themeFileName(current.name)}.json`, serializeEffects([{ ...current, layers }]))
                        }
                        disabled={!current}
                    />
                    <input
                        ref={fileInput}
                        type="file"
                        accept=".json,application/json"
                        hidden
                        onChange={onImport}
                    />
                </Box>
                <List
                    dense
                    sx={{ overflowY: 'auto', flexGrow: 1 }}
                >
                    {effects.map(effect => (
                        <ListItemButton
                            key={effect.id}
                            selected={effect.id === current?.id}
                            onClick={() => choose(effect.id)}
                        >
                            <ListItemText
                                primary={effect.name}
                                secondary={effect.layers.map(layer => t(`effect_${layer.base}`)).join(' + ')}
                            />
                        </ListItemButton>
                    ))}
                </List>
            </Box>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
                {error ? (
                    <Alert
                        severity="error"
                        onClose={() => setError('')}
                        sx={{ mb: 1 }}
                    >
                        {error}
                    </Alert>
                ) : null}
                {current ? (
                    <>
                        <TextField
                            variant="standard"
                            label={t('effects_name')}
                            value={name ?? current.name}
                            onChange={e => setName(e.target.value)}
                            onBlur={rename}
                            onKeyDown={e => e.key === 'Enter' && rename()}
                            sx={{ mb: 1.5, minWidth: 280 }}
                        />
                        <Preview layers={layers} />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5, mb: 1.5 }}>
                            <Tabs
                                value={index}
                                onChange={(_e, value: number) => setLayerIndex(value)}
                            >
                                {layers.map((layer, i) => (
                                    <Tab
                                        // the position is the identity of a layer
                                        key={i}
                                        value={i}
                                        label={`${t('effects_layer', i + 1)}: ${t(`effect_${layer.base}`)}`}
                                    />
                                ))}
                            </Tabs>
                            <Action
                                title={t('effects_add_layer')}
                                icon={<AddIcon fontSize="small" />}
                                onClick={() => {
                                    change([...layers, { base: 'stars', values: {} }]);
                                    setLayerIndex(layers.length);
                                }}
                                disabled={layers.length >= MAX_LAYERS}
                            />
                            <Action
                                title={t('effects_layer_up')}
                                icon={<ArrowUpwardIcon fontSize="small" />}
                                onClick={() => {
                                    const next = [...layers];
                                    [next[index], next[index + 1]] = [next[index + 1], next[index]];
                                    change(next);
                                    setLayerIndex(index + 1);
                                }}
                                disabled={index >= layers.length - 1}
                            />
                            <Action
                                title={t('effects_remove_layer')}
                                icon={<CloseIcon fontSize="small" />}
                                onClick={() => change(layers.filter((_l, i) => i !== index))}
                                disabled={layers.length <= 1}
                            />
                        </Box>
                        {layers[index] ? (
                            <>
                                <TextField
                                    select
                                    size="small"
                                    variant="standard"
                                    label={t('effects_preset')}
                                    value={layers[index].base}
                                    // another preset starts with its own values
                                    onChange={e =>
                                        change(
                                            layers.map((layer, i) =>
                                                i === index
                                                    ? { base: e.target.value as EffectPresetId, values: {} }
                                                    : layer,
                                            ),
                                        )
                                    }
                                    sx={{ mb: 2, minWidth: 280 }}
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
                                </TextField>
                                <LayerSettings
                                    layer={layers[index]}
                                    onChange={next => change(layers.map((layer, i) => (i === index ? next : layer)))}
                                />
                            </>
                        ) : null}
                    </>
                ) : (
                    <Typography color="text.secondary">{t('effects_empty')}</Typography>
                )}
            </Box>
            <Dialog
                open={deleting}
                onClose={() => setDeleting(false)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>{t('effects_delete')}</DialogTitle>
                <DialogContent>
                    <DialogContentText>{t('effects_delete_question', current?.name || '')}</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={() => {
                            setDeleting(false);
                            if (current) {
                                pending.current = null;
                                run(() => effectStore.remove(current.id));
                            }
                        }}
                    >
                        {t('effects_delete')}
                    </Button>
                    <Button onClick={() => setDeleting(false)}>{t('effects_cancel')}</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

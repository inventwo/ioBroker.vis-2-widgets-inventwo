import React, { useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField } from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { ColorPicker, I18n, type Connection } from '@iobroker/gui-components';

import type { RxWidgetInfoCustomComponentProperties } from '@iobroker/types-vis-2';

import { objectStates } from './chartData';
import { valueKey, type ValueTextRow } from './chartStates';

const t = (key: string, ...args: (string | number)[]): string => I18n.t(`vis_2_widgets_inventwo_${key}`, ...args);

/** One row per value the datapoint can have, or null if it names none */
async function rowsOfObject(socket: Connection, oid: string): Promise<ValueTextRow[] | null> {
    const common = (await socket.getObject(oid))?.common as { type?: string; states?: unknown } | undefined;
    const states = objectStates(common?.states);
    if (states) {
        return Object.entries(states).map(([value, text]) => ({ value: valueKey(value) ?? '', text }));
    }
    if (common?.type === 'boolean') {
        return [
            { value: '1', text: t('chart_texts_on') },
            { value: '0', text: t('chart_texts_off') },
        ];
    }
    return null;
}

interface EditorProps {
    rows: ValueTextRow[];
    oid: string;
    /** Colors only show in the state timeline */
    withColor: boolean;
    socket: Connection;
    onSave: (rows: ValueTextRow[]) => void;
    onClose: () => void;
}

function ValueTextsDialog(props: EditorProps): React.JSX.Element {
    const [rows, setRows] = useState<ValueTextRow[]>(props.rows.length ? props.rows : [{ value: '', text: '' }]);
    const [message, setMessage] = useState('');

    const change = (index: number, patch: Partial<ValueTextRow>): void =>
        setRows(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

    const fill = async (): Promise<void> => {
        const found = await rowsOfObject(props.socket, props.oid).catch(() => null);
        if (!found) {
            setMessage(t('chart_texts_none'));
            return;
        }
        setMessage('');
        const filled = rows.filter(row => row.value.trim() || row.text.trim());
        setRows([...filled, ...found.filter(row => !filled.some(own => valueKey(own.value) === row.value))]);
    };

    return (
        <Dialog
            open
            fullWidth
            maxWidth="sm"
            onClose={props.onClose}
        >
            <DialogTitle>{t('chart_texts_title')}</DialogTitle>
            <DialogContent>
                <p style={{ marginTop: 0 }}>{t('chart_texts_intro')}</p>
                {rows.map((row, index) => (
                    <Box
                        key={index}
                        sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, mb: 1.5 }}
                    >
                        <TextField
                            variant="standard"
                            label={t('chart_texts_value')}
                            value={row.value}
                            sx={{ width: 120 }}
                            onChange={e => change(index, { value: e.target.value })}
                        />
                        <TextField
                            variant="standard"
                            label={t('chart_texts_text')}
                            value={row.text}
                            sx={{ flex: 1 }}
                            onChange={e => change(index, { text: e.target.value })}
                        />
                        {props.withColor ? (
                            <Box sx={{ width: 170 }}>
                                <ColorPicker
                                    id={`inventwo-chart-state-color-${index}`}
                                    label={t('chart_texts_color')}
                                    value={row.color ?? ''}
                                    onChange={color => change(index, { color })}
                                    sx={{ width: '100%' }}
                                />
                            </Box>
                        ) : null}
                        <IconButton
                            size="small"
                            title={t('chart_texts_remove')}
                            onClick={() => setRows(rows.filter((_row, i) => i !== index))}
                        >
                            <Delete fontSize="small" />
                        </IconButton>
                    </Box>
                ))}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    <Button
                        startIcon={<Add />}
                        onClick={() => setRows([...rows, { value: '', text: '' }])}
                    >
                        {t('chart_texts_add')}
                    </Button>
                    <Button
                        disabled={!props.oid}
                        onClick={() => void fill()}
                    >
                        {t('chart_texts_fill')}
                    </Button>
                </Box>
                {message ? <p>{message}</p> : null}
            </DialogContent>
            <DialogActions>
                <Button onClick={props.onClose}>{t('design_preset_cancel')}</Button>
                <Button
                    variant="contained"
                    onClick={() => props.onSave(rows.filter(row => row.value.trim() && (row.text.trim() || row.color)))}
                >
                    {t('design_preset_save_button')}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

interface FieldProps {
    attr: string;
    data: Record<string, any>;
    onDataChange: (patch: Record<string, unknown>) => void;
    socket: Connection;
}

function ValueTextsField(props: FieldProps): React.JSX.Element {
    const [open, setOpen] = useState(false);
    const stored = props.data[props.attr];
    const rows: ValueTextRow[] = Array.isArray(stored) ? (stored as ValueTextRow[]) : [];
    // `seriesTexts2` belongs to `seriesOid2`
    const oid = String(props.data[props.attr.replace('seriesTexts', 'seriesOid')] || '');

    return (
        <Box sx={{ width: '100%' }}>
            <Button
                size="small"
                variant="outlined"
                onClick={() => setOpen(true)}
            >
                {t('chart_texts_edit')}
            </Button>
            {rows.map((row, index) => (
                <Box
                    key={index}
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontSize: 12, mt: 0.25 }}
                >
                    {row.color ? (
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: row.color }} />
                    ) : null}
                    {row.value} → {row.text || row.value}
                </Box>
            ))}
            {open ? (
                <ValueTextsDialog
                    rows={rows}
                    oid={oid}
                    withColor={props.data.chartKind === 'states'}
                    socket={props.socket}
                    onClose={() => setOpen(false)}
                    onSave={next => {
                        props.onDataChange({ [props.attr]: next.length ? next : null });
                        setOpen(false);
                    }}
                />
            ) : null}
        </Box>
    );
}

/** `type: 'custom'` field of the series group: texts and colors per value, stored as a list */
export function createValueTextsField(): Record<string, unknown> {
    return {
        name: 'seriesTexts',
        type: 'custom',
        label: 'chart_series_texts',
        tooltip: 'chart_series_texts_tooltip',
        noBinding: true,
        component: (
            field: { name: string },
            data: Record<string, any>,
            onDataChange: (patch: Record<string, unknown>) => void,
            props: RxWidgetInfoCustomComponentProperties,
        ) => (
            <ValueTextsField
                key={`${props.selectedWidget}-${field.name}`}
                attr={field.name}
                data={data}
                onDataChange={onDataChange}
                socket={props.context.socket}
            />
        ),
    };
}

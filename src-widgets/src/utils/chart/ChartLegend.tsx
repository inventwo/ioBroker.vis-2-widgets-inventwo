import { Box } from '@mui/material';
import React from 'react';

import type { SeriesStats } from './chartData';

export interface LegendEntry {
    index: number;
    name: string;
    unit: string;
    /** CSS color or gradient */
    color: string;
    hidden: boolean;
    stats: SeriesStats;
}

export type StatKey = keyof SeriesStats;

interface ChartLegendProps {
    entries: LegendEntry[];
    mode: 'list' | 'table';
    /** Legend beside the chart instead of above or below it */
    vertical: boolean;
    showValue: boolean;
    columns: { key: StatKey; label: string }[];
    color: string;
    size: number;
    lineColor: string;
    format: (value: number | null) => string;
    onToggle: (index: number) => void;
}

function withUnit(entry: LegendEntry, value: number | null, format: (value: number | null) => string): string {
    return value === null || !entry.unit ? format(value) : `${format(value)} ${entry.unit}`;
}

function Marker({ color }: { color: string }): React.JSX.Element {
    return (
        <span style={{ width: '1.2em', height: '0.3em', borderRadius: '0.2em', background: color, flex: '0 0 auto' }} />
    );
}

export default function ChartLegend(props: ChartLegendProps): React.JSX.Element {
    const { entries, mode, vertical, columns, format } = props;
    const container = {
        flex: '0 0 auto',
        color: props.color,
        fontSize: `${props.size}px`,
        lineHeight: 1.5,
        overflow: 'auto',
        ...(vertical ? { maxWidth: '50%', alignSelf: 'stretch' } : { maxHeight: '45%' }),
    };
    const row = (entry: LegendEntry): { onClick: () => void; style: React.CSSProperties } => ({
        onClick: () => props.onToggle(entry.index),
        style: { cursor: 'pointer', opacity: entry.hidden ? 0.4 : 1 },
    });

    if (mode === 'table') {
        const cell = { padding: '0 0 0 1em', textAlign: 'right' as const, whiteSpace: 'nowrap' as const };
        return (
            <Box sx={container}>
                <table style={{ borderCollapse: 'collapse', width: vertical ? 'auto' : '100%' }}>
                    <thead>
                        <tr style={{ borderBottom: `1px solid ${props.lineColor}` }}>
                            <th />
                            {columns.map(column => (
                                <th
                                    key={column.key}
                                    style={{ ...cell, fontWeight: 600 }}
                                >
                                    {column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map(entry => (
                            <tr
                                key={entry.index}
                                {...row(entry)}
                            >
                                <td style={{ whiteSpace: 'nowrap', padding: 0 }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5em' }}>
                                        <Marker color={entry.color} />
                                        {entry.name}
                                    </span>
                                </td>
                                {columns.map(column => (
                                    <td
                                        key={column.key}
                                        style={{ ...cell, fontVariantNumeric: 'tabular-nums' }}
                                    >
                                        {withUnit(entry, entry.stats[column.key], format)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                ...container,
                display: 'flex',
                flexDirection: vertical ? 'column' : 'row',
                flexWrap: vertical ? 'nowrap' : 'wrap',
                columnGap: '1.2em',
                rowGap: '0.1em',
            }}
        >
            {entries.map(entry => {
                const { onClick, style } = row(entry);
                return (
                    <Box
                        key={entry.index}
                        onClick={onClick}
                        style={style}
                        sx={{ display: 'flex', alignItems: 'center', gap: '0.5em', whiteSpace: 'nowrap' }}
                    >
                        <Marker color={entry.color} />
                        <span>{entry.name}</span>
                        {props.showValue && (
                            <span style={{ fontWeight: 600 }}>{withUnit(entry, entry.stats.current, format)}</span>
                        )}
                    </Box>
                );
            })}
        </Box>
    );
}

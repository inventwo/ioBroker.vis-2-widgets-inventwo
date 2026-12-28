import { Box } from '@mui/material';
import React from 'react';

export interface ToolbarRange {
    range: string;
    label: string;
}

interface ChartToolbarProps {
    ranges: ToolbarRange[];
    activeRange: string;
    onRange: (range: string) => void;
    /** Null hides the arrows */
    paging: { label: string; canForward: boolean; onBack: () => void; onForward: () => void } | null;
    /** Null hides the button */
    onResetZoom: (() => void) | null;
    fullscreen: { active: boolean; onToggle: () => void } | null;
    color: string;
    activeColor: string;
    size: number;
    titles: { back: string; forward: string; resetZoom: string; fullscreen: string; close: string };
}

const ICONS = {
    back: 'M15 6l-6 6 6 6',
    forward: 'M9 6l6 6-6 6',
    zoomOut: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12l5 5M8 11h6',
    fullscreen: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    close: 'M6 6l12 12M18 6L6 18',
};

export default function ChartToolbar(props: ChartToolbarProps): React.JSX.Element {
    const button = (
        key: string,
        title: string,
        onClick: () => void,
        content: React.ReactNode,
        active = false,
        disabled = false,
    ): React.JSX.Element => (
        <Box
            component="button"
            type="button"
            key={key}
            title={title}
            disabled={disabled}
            onClick={onClick}
            sx={{
                border: 0,
                cursor: disabled ? 'default' : 'pointer',
                font: 'inherit',
                color: active ? props.activeColor : props.color,
                fontWeight: active ? 700 : 400,
                // a tint of the active color, which works for colors of themes too
                background: active ? `color-mix(in srgb, ${props.activeColor} 18%, transparent)` : 'transparent',
                borderRadius: '0.5em',
                padding: '0.2em 0.6em',
                minWidth: '2em',
                minHeight: '2em',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: disabled ? 0.35 : 1,
            }}
        >
            {content}
        </Box>
    );
    const icon = (path: string): React.JSX.Element => (
        <svg
            width="1.3em"
            height="1.3em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d={path} />
        </svg>
    );
    const { paging, fullscreen, titles } = props;

    return (
        <Box
            sx={{
                flex: '0 0 auto',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.3em',
                fontSize: `${props.size}px`,
                color: props.color,
            }}
        >
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '0.2em' }}>
                {props.ranges.map(({ range, label }) =>
                    button(range, label, () => props.onRange(range), label, range === props.activeRange),
                )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.2em', marginLeft: 'auto' }}>
                {props.onResetZoom && button('zoom', titles.resetZoom, props.onResetZoom, icon(ICONS.zoomOut))}
                {paging && button('back', titles.back, paging.onBack, icon(ICONS.back))}
                {paging && <span style={{ whiteSpace: 'nowrap' }}>{paging.label}</span>}
                {paging &&
                    button('forward', titles.forward, paging.onForward, icon(ICONS.forward), false, !paging.canForward)}
                {fullscreen &&
                    button(
                        'fullscreen',
                        fullscreen.active ? titles.close : titles.fullscreen,
                        fullscreen.onToggle,
                        icon(fullscreen.active ? ICONS.close : ICONS.fullscreen),
                    )}
            </Box>
        </Box>
    );
}

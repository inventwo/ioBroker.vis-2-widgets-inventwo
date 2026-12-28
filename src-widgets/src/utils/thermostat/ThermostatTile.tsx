import { Box } from '@mui/material';
import { Icon } from '@iobroker/gui-components';
import React from 'react';

export interface ThermostatTileStyle {
    size: number;
    iconSize: number;
    radius: number;
    background: string;
    activeBackground: string;
    color: string;
    activeColor: string;
    borderWidth: number;
    borderColor: string;
    glowColor: string;
    glowBlur: number;
    fontFamily?: string;
}

interface ThermostatTileProps {
    style: ThermostatTileStyle;
    icon?: string | null;
    text?: string | null;
    active?: boolean;
    /** Replaces the colors of the active state, e.g. for an open window */
    activeBackground?: string;
    activeColor?: string;
    /** No click handling and no pointer cursor */
    inert?: boolean;
    onClick?: () => void;
    title?: string;
}

/** Small square button: icon and/or text, with an active state (background, color and glow) */
export default function ThermostatTile(props: ThermostatTileProps): React.JSX.Element {
    const { style, active } = props;
    // a cleared color field is an empty string: it must not reach CSS, else the browser draws its white button
    const background = (active ? props.activeBackground || style.activeBackground : style.background) || 'transparent';
    const color = (active ? props.activeColor || style.activeColor : style.color) || 'inherit';
    const hasIcon = !!props.icon;
    const hasText = !!props.text;
    return (
        <Box
            component="button"
            type="button"
            title={props.title ?? props.text ?? undefined}
            onClick={props.inert ? undefined : props.onClick}
            sx={{
                width: style.size,
                height: style.size,
                flex: '0 0 auto',
                padding: 0,
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
                background,
                color,
                border:
                    style.borderWidth > 0
                        ? `${style.borderWidth}px solid ${style.borderColor || 'transparent'}`
                        : 'none',
                borderRadius: `${style.radius}px`,
                boxShadow:
                    active && style.glowBlur > 0 && style.glowColor
                        ? `0 0 ${style.glowBlur}px ${style.glowColor}`
                        : 'none',
                fontFamily: style.fontFamily,
                fontSize: hasIcon
                    ? Math.max(8, Math.round(style.size * 0.22))
                    : Math.max(10, Math.round(style.size * 0.34)),
                fontWeight: 600,
                lineHeight: 1,
                cursor: props.inert ? 'default' : 'pointer',
                transition: 'background 0.2s, color 0.2s, box-shadow 0.2s',
                '&:active': props.inert ? undefined : { transform: 'scale(0.95)' },
            }}
        >
            {hasIcon && (
                <Icon
                    src={props.icon ?? ''}
                    style={{ width: style.iconSize, height: style.iconSize, color }}
                />
            )}
            {hasText && <span>{props.text}</span>}
        </Box>
    );
}

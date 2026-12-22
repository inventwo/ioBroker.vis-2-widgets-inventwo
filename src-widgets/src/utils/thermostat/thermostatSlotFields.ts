/**
 * Attribute groups of the optional slots of the Thermostat widget: mode button, window/door contact,
 * preset buttons and the look of these small tiles.
 */

const modeSet = '!data.modeOid || data.modeOid == "nothing_selected"';
const windowSet = '!data.windowOid || data.windowOid == "nothing_selected"';

export function createThermostatModeGroup(): any {
    return {
        name: 'attr_group_thermostat_mode',
        label: 'attr_group_thermostat_mode',
        fields: [
            {
                name: '',
                type: 'help',
                text: 'vis_2_widgets_inventwo_thermostat_mode_help',
            },
            {
                name: 'modeOid',
                type: 'id',
                label: 'thermostat_mode_oid',
            },
            {
                name: 'modeAutoValue',
                type: 'text',
                default: 'true',
                label: 'thermostat_mode_auto_value',
                hidden: modeSet,
            },
            {
                name: 'modeManualValue',
                type: 'text',
                default: 'false',
                label: 'thermostat_mode_manual_value',
                hidden: modeSet,
            },
            {
                name: 'modeClickable',
                type: 'checkbox',
                default: true,
                label: 'thermostat_mode_clickable',
                hidden: modeSet,
            },
            {
                name: 'modeShowTitle',
                type: 'checkbox',
                default: true,
                label: 'thermostat_mode_show_title',
                tooltip: 'thermostat_mode_show_title_tooltip',
                hidden: modeSet,
            },
            { name: '', type: 'delimiter', hidden: modeSet },
            {
                name: 'modeAutoText',
                type: 'text',
                default: 'Auto',
                label: 'thermostat_mode_auto_text',
                hidden: modeSet,
            },
            {
                name: 'modeAutoIcon',
                type: 'icon64',
                label: 'thermostat_mode_auto_icon',
                hidden: modeSet,
            },
            {
                name: 'modeManualText',
                type: 'text',
                default: 'Manual',
                label: 'thermostat_mode_manual_text',
                hidden: modeSet,
            },
            {
                name: 'modeManualIcon',
                type: 'icon64',
                label: 'thermostat_mode_manual_icon',
                hidden: modeSet,
            },
        ],
    };
}

export function createThermostatWindowGroup(): any {
    return {
        name: 'attr_group_thermostat_window',
        label: 'attr_group_thermostat_window',
        fields: [
            {
                name: '',
                type: 'help',
                text: 'vis_2_widgets_inventwo_thermostat_window_help',
            },
            {
                name: 'windowOid',
                type: 'id',
                label: 'thermostat_window_oid',
            },
            {
                name: 'windowOpenValue',
                type: 'text',
                default: 'true',
                label: 'thermostat_window_open_value',
                hidden: windowSet,
            },
            {
                name: 'windowShow',
                type: 'select',
                options: [
                    { value: 'always', label: 'thermostat_window_show_always' },
                    { value: 'openOnly', label: 'thermostat_window_show_open_only' },
                ],
                default: 'always',
                label: 'thermostat_window_show',
                hidden: windowSet,
            },
            {
                name: 'windowClosedIcon',
                type: 'icon64',
                label: 'thermostat_window_closed_icon',
                hidden: `${windowSet} || data.windowShow == "openOnly"`,
            },
            {
                name: 'windowOpenIcon',
                type: 'icon64',
                label: 'thermostat_window_open_icon',
                hidden: windowSet,
            },
            {
                name: 'windowOpenColor',
                type: 'color',
                default: 'rgb(30,30,30)',
                label: 'thermostat_window_open_color',
                hidden: windowSet,
            },
            {
                name: 'windowOpenBackground',
                type: 'color',
                default: 'rgb(255,170,60)',
                label: 'thermostat_window_open_background',
                hidden: windowSet,
            },
        ],
    };
}

export function createThermostatPresetGroups(): any[] {
    return [
        {
            name: 'attr_group_thermostat_presets',
            label: 'attr_group_thermostat_presets',
            fields: [
                {
                    name: '',
                    type: 'help',
                    text: 'vis_2_widgets_inventwo_thermostat_presets_help',
                },
                {
                    name: 'presetCount',
                    type: 'number',
                    min: 0,
                    default: 0,
                    label: 'thermostat_preset_count',
                    hidden: 'data.presetCount > 0',
                },
            ],
        },
        {
            name: 'presetCount',
            indexFrom: 1,
            indexTo: 'presetCount',
            label: 'attr_group_thermostat_preset',
            fields: [
                {
                    name: 'presetValue',
                    type: 'text',
                    label: 'thermostat_preset_value',
                    tooltip: 'thermostat_preset_value_tooltip',
                },
                {
                    name: 'presetOid',
                    type: 'id',
                    label: 'thermostat_preset_oid',
                    tooltip: 'thermostat_preset_oid_tooltip',
                },
                {
                    name: 'presetIcon',
                    type: 'icon64',
                    label: 'thermostat_preset_icon',
                },
                {
                    name: 'presetText',
                    type: 'text',
                    label: 'thermostat_preset_text',
                },
            ],
        },
    ];
}

/** Look of the small tiles: mode button, window contact, preset buttons */
export function createThermostatTileGroup(): any {
    return {
        name: 'attr_group_thermostat_tiles',
        label: 'attr_group_thermostat_tiles',
        fields: [
            {
                name: 'tileSize',
                type: 'slider',
                min: 20,
                max: 120,
                step: 1,
                default: 44,
                label: 'thermostat_tile_size',
            },
            {
                name: 'tileIconSize',
                type: 'slider',
                min: 8,
                max: 80,
                step: 1,
                default: 22,
                label: 'thermostat_tile_icon_size',
            },
            {
                name: 'tileRadius',
                type: 'slider',
                min: 0,
                max: 60,
                step: 1,
                default: 14,
                label: 'thermostat_tile_radius',
            },
            {
                name: 'tileGap',
                type: 'slider',
                min: 0,
                max: 40,
                step: 1,
                default: 10,
                label: 'thermostat_tile_gap',
            },
            { name: 'tileBackground', type: 'color', default: 'rgba(255,255,255,0.06)', label: 'background' },
            {
                name: 'tileActiveBackground',
                type: 'color',
                default: 'rgb(160,224,80)',
                label: 'thermostat_tile_active_background',
            },
            { name: 'tileColor', type: 'color', default: 'rgba(255,255,255,0.7)', label: 'thermostat_tile_color' },
            {
                name: 'tileActiveColor',
                type: 'color',
                default: 'rgb(30,40,20)',
                label: 'thermostat_tile_active_color',
            },
            {
                name: 'tileBorderWidth',
                type: 'slider',
                min: 0,
                max: 10,
                step: 1,
                default: 1,
                label: 'thermostat_tile_border_width',
            },
            {
                name: 'tileBorderColor',
                type: 'color',
                default: 'rgba(255,255,255,0.08)',
                label: 'thermostat_tile_border_color',
            },
            {
                name: 'tileGlowColor',
                type: 'color',
                default: 'rgba(160,224,80,0.55)',
                label: 'thermostat_tile_glow_color',
                tooltip: 'thermostat_tile_glow_tooltip',
            },
            {
                name: 'tileGlowBlur',
                type: 'slider',
                min: 0,
                max: 40,
                step: 1,
                default: 16,
                label: 'thermostat_tile_glow_blur',
            },
            {
                name: 'titleSize',
                type: 'slider',
                min: 6,
                max: 60,
                step: 1,
                default: 14,
                label: 'thermostat_title_size',
            },
            { name: 'titleColor', type: 'color', default: 'rgba(255,255,255,0.7)', label: 'thermostat_title_color' },
        ],
    };
}

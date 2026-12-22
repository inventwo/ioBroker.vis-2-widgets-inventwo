/**
 * Attribute groups of the Thermostat widget (arc, texts, +/- buttons).
 * The attribute names of the arc groups equal the ones of the Radial Slider, so a Radial Slider (or another
 * Thermostat) can be used as "From widget" source for the arc.
 */

/** True while the control type shows the arc (empty = default "radial") */
export const ARC_VISIBLE = '(data.controlType || "radial") == "radial" || data.controlType == "radialPlusMinus"';
/** True while the control type shows +/- buttons */
export const BUTTONS_VISIBLE = 'data.controlType == "plusMinus" || data.controlType == "radialPlusMinus"';
/** True while the control type is the linear slider */
export const LINEAR_VISIBLE = 'data.controlType == "slider"';

const trackOwn = '!!data.radialTrackFromWidget';
const thumbOwn = '!!data.radialThumbFromWidget';

export function createThermostatArcGroups(): any[] {
    return [
        {
            name: 'attr_group_css_radial_track',
            label: 'attr_group_css_radial_track',
            fields: [
                {
                    label: 'from_widget',
                    name: 'radialTrackFromWidget',
                    type: 'widget',
                    tpl: 'tplInventwoWidgetRadialSlider',
                    all: true,
                },
                {
                    name: 'trackColor',
                    type: 'color',
                    default: 'rgba(110,110,110,0.35)',
                    label: 'track_color',
                    hidden: trackOwn,
                },
                {
                    name: 'trackActiveColor',
                    type: 'color',
                    default: 'rgb(160,224,80)',
                    label: 'track_active_color',
                    hidden: trackOwn,
                },
                {
                    name: 'trackWidth',
                    type: 'slider',
                    min: 1,
                    max: 50,
                    step: 1,
                    default: 14,
                    label: 'track_width',
                    hidden: trackOwn,
                },
                {
                    name: 'trackShadowX',
                    type: 'slider',
                    min: 0,
                    max: 50,
                    step: 1,
                    default: 0,
                    label: 'x_offset',
                    hidden: trackOwn,
                },
                {
                    name: 'trackShadowY',
                    type: 'slider',
                    min: 0,
                    max: 50,
                    step: 1,
                    default: 0,
                    label: 'y_offset',
                    hidden: trackOwn,
                },
                {
                    name: 'trackShadowBlur',
                    type: 'slider',
                    min: 0,
                    max: 50,
                    step: 1,
                    default: 0,
                    label: 'blur',
                    hidden: trackOwn,
                },
                {
                    name: 'trackShadowColor',
                    type: 'color',
                    default: 'rgba(0, 0, 0, 0)',
                    label: 'shadow_color',
                    hidden: trackOwn,
                },
            ],
        },
        {
            name: 'attr_group_css_radial_thumb',
            label: 'attr_group_css_radial_thumb',
            fields: [
                {
                    label: 'from_widget',
                    name: 'radialThumbFromWidget',
                    type: 'widget',
                    tpl: 'tplInventwoWidgetRadialSlider',
                    all: true,
                },
                {
                    name: 'thumbColor',
                    type: 'color',
                    default: 'rgb(255,255,255)',
                    label: 'thumb_color',
                    hidden: thumbOwn,
                },
                {
                    name: 'thumbSize',
                    type: 'slider',
                    min: 0,
                    max: 60,
                    step: 1,
                    default: 0,
                    label: 'thermostat_thumb_size',
                    tooltip: 'thermostat_thumb_size_tooltip',
                    hidden: thumbOwn,
                },
                {
                    name: 'thumbShadowX',
                    type: 'slider',
                    min: 0,
                    max: 50,
                    step: 1,
                    default: 0,
                    label: 'x_offset',
                    hidden: thumbOwn,
                },
                {
                    name: 'thumbShadowY',
                    type: 'slider',
                    min: 0,
                    max: 50,
                    step: 1,
                    default: 0,
                    label: 'y_offset',
                    hidden: thumbOwn,
                },
                {
                    name: 'thumbShadowBlur',
                    type: 'slider',
                    min: 0,
                    max: 50,
                    step: 1,
                    default: 0,
                    label: 'blur',
                    hidden: thumbOwn,
                },
                {
                    name: 'thumbShadowColor',
                    type: 'color',
                    default: 'rgba(0, 0, 0, 0)',
                    label: 'shadow_color',
                    hidden: thumbOwn,
                },
            ],
        },
    ];
}

export function createThermostatTextGroup(): any {
    return {
        name: 'attr_group_thermostat_texts',
        label: 'attr_group_thermostat_texts',
        fields: [
            {
                name: 'valueSize',
                type: 'slider',
                min: 8,
                max: 120,
                step: 1,
                default: 44,
                label: 'value_size',
            },
            { name: 'valueColor', type: 'color', default: 'rgb(255,255,255)', label: 'value_color' },
            {
                name: 'labelSize',
                type: 'slider',
                min: 6,
                max: 60,
                step: 1,
                default: 15,
                label: 'label_size',
            },
            { name: 'labelColor', type: 'color', default: 'rgba(255,255,255,0.8)', label: 'label_color' },
            {
                name: 'actualSize',
                type: 'slider',
                min: 6,
                max: 60,
                step: 1,
                default: 14,
                label: 'thermostat_actual_size',
            },
            {
                name: 'actualColor',
                type: 'color',
                default: 'rgba(255,255,255,0.6)',
                label: 'thermostat_actual_color',
            },
        ],
    };
}

export function createThermostatButtonGroup(): any {
    return {
        name: 'attr_group_thermostat_step_buttons',
        label: 'attr_group_thermostat_step_buttons',
        fields: [
            {
                name: 'stepButtonSize',
                type: 'slider',
                min: 16,
                max: 100,
                step: 1,
                default: 36,
                label: 'thermostat_step_button_size',
                hidden: `!(${BUTTONS_VISIBLE})`,
            },
            {
                name: 'stepButtonRadius',
                type: 'slider',
                min: 0,
                max: 50,
                step: 1,
                default: 50,
                label: 'thermostat_step_button_radius',
                tooltip: 'thermostat_step_button_radius_tooltip',
                hidden: `!(${BUTTONS_VISIBLE})`,
            },
            {
                name: 'stepButtonColor',
                type: 'color',
                default: 'rgb(255,255,255)',
                label: 'thermostat_step_button_color',
                hidden: `!(${BUTTONS_VISIBLE})`,
            },
            {
                name: 'stepButtonBackground',
                type: 'color',
                default: 'rgba(255,255,255,0.08)',
                label: 'thermostat_step_button_background',
                hidden: `!(${BUTTONS_VISIBLE})`,
            },
            {
                name: 'linearTrackHeight',
                type: 'slider',
                min: 2,
                max: 40,
                step: 1,
                default: 8,
                label: 'thermostat_linear_track_height',
                hidden: `!(${LINEAR_VISIBLE})`,
            },
        ],
    };
}

/**
 * Adds a "From widget" field (another Thermostat as style source) as first field of a group and hides the own
 * fields of the group while a widget is chosen. `fromName` must end with `FromWidget`.
 */
export function withFromWidget<T extends { fields: any[] }>(group: T, fromName: string): T {
    const hideOwn = `!!data.${fromName}`;
    return {
        ...group,
        fields: [
            {
                label: 'from_widget',
                name: fromName,
                type: 'widget',
                tpl: 'tplInventwoWidgetThermostat',
                all: true,
            },
            ...group.fields.map(field => ({
                ...field,
                hidden: field.hidden ? `(${field.hidden}) || ${hideOwn}` : hideOwn,
            })),
        ],
    };
}

/** Card of the widget: background, corners, border, shadow and inner spacing */
export function createThermostatFrameGroup(): any {
    return {
        name: 'attr_group_thermostat_frame',
        label: 'attr_group_thermostat_frame',
        fields: [
            {
                name: 'frameBackground',
                type: 'color',
                default: 'rgb(27,30,36)',
                label: 'background',
                tooltip: 'thermostat_frame_background_tooltip',
            },
            {
                name: 'frameRadius',
                type: 'slider',
                min: 0,
                max: 100,
                step: 1,
                default: 20,
                label: 'thermostat_frame_radius',
            },
            {
                name: 'framePadding',
                type: 'slider',
                min: 0,
                max: 60,
                step: 1,
                default: 12,
                label: 'thermostat_frame_padding',
            },
            {
                name: 'frameBorderWidth',
                type: 'slider',
                min: 0,
                max: 20,
                step: 1,
                default: 1,
                label: 'thermostat_tile_border_width',
            },
            {
                name: 'frameBorderColor',
                type: 'color',
                default: 'rgba(255,255,255,0.06)',
                label: 'thermostat_tile_border_color',
            },
            {
                name: 'frameShadowX',
                type: 'slider',
                min: -50,
                max: 50,
                step: 1,
                default: 0,
                label: 'x_offset',
            },
            {
                name: 'frameShadowY',
                type: 'slider',
                min: -50,
                max: 50,
                step: 1,
                default: 8,
                label: 'y_offset',
            },
            {
                name: 'frameShadowBlur',
                type: 'slider',
                min: 0,
                max: 100,
                step: 1,
                default: 24,
                label: 'blur',
            },
            {
                name: 'frameShadowColor',
                type: 'color',
                default: 'rgba(0,0,0,0.35)',
                label: 'shadow_color',
            },
        ],
    };
}

/** Optional humidity line below the temperature texts */
export function createThermostatHumidityGroup(): any {
    const unset = '!data.humidityOid || data.humidityOid == "nothing_selected"';
    return {
        name: 'attr_group_thermostat_humidity',
        label: 'attr_group_thermostat_humidity',
        fields: [
            {
                name: 'humidityOid',
                type: 'id',
                label: 'thermostat_humidity_oid',
                tooltip: 'thermostat_humidity_oid_tooltip',
            },
            {
                name: 'humidityText',
                type: 'text',
                default: '{v}%',
                label: 'thermostat_humidity_text',
                tooltip: 'thermostat_humidity_text_tooltip',
                hidden: unset,
            },
            {
                name: 'humidityIcon',
                type: 'icon64',
                label: 'thermostat_humidity_icon',
                hidden: unset,
            },
            {
                name: 'humiditySize',
                type: 'slider',
                min: 6,
                max: 60,
                step: 1,
                default: 13,
                label: 'thermostat_humidity_size',
                hidden: unset,
            },
            {
                name: 'humidityColor',
                type: 'color',
                default: 'rgba(255,255,255,0.6)',
                label: 'thermostat_humidity_color',
                hidden: unset,
            },
        ],
    };
}

/** Optional "heating" indicator: glow on the arc and/or an icon */
export function createThermostatValveGroup(): any {
    const unset = '!data.valveOid || data.valveOid == "nothing_selected"';
    return {
        name: 'attr_group_thermostat_valve',
        label: 'attr_group_thermostat_valve',
        fields: [
            {
                name: '',
                type: 'help',
                text: 'vis_2_widgets_inventwo_thermostat_valve_help',
            },
            {
                name: 'valveOid',
                type: 'id',
                label: 'thermostat_valve_oid',
            },
            {
                name: 'valveActiveValue',
                type: 'text',
                label: 'thermostat_valve_active_value',
                tooltip: 'thermostat_valve_active_value_tooltip',
                hidden: unset,
            },
            {
                name: 'valveDisplay',
                type: 'select',
                options: [
                    { value: 'glow', label: 'thermostat_valve_glow' },
                    { value: 'icon', label: 'thermostat_valve_icon_only' },
                    { value: 'both', label: 'thermostat_valve_both' },
                ],
                default: 'glow',
                label: 'thermostat_valve_display',
                hidden: unset,
            },
            {
                name: 'valveIcon',
                type: 'icon64',
                label: 'thermostat_valve_icon',
                hidden: `${unset} || data.valveDisplay == "glow"`,
            },
            {
                name: 'valveIconSize',
                type: 'slider',
                min: 8,
                max: 80,
                step: 1,
                default: 22,
                label: 'thermostat_tile_icon_size',
                hidden: `${unset} || data.valveDisplay == "glow"`,
            },
            {
                name: 'valveIconColor',
                type: 'color',
                default: 'rgb(255,140,60)',
                label: 'thermostat_valve_icon_color',
                hidden: `${unset} || data.valveDisplay == "glow"`,
            },
            {
                name: 'valveGlowColor',
                type: 'color',
                default: 'rgba(255,140,60,0.7)',
                label: 'thermostat_valve_glow_color',
                hidden: `${unset} || data.valveDisplay == "icon"`,
            },
            {
                name: 'valveGlowBlur',
                type: 'slider',
                min: 0,
                max: 40,
                step: 1,
                default: 12,
                label: 'thermostat_valve_glow_blur',
                hidden: `${unset} || data.valveDisplay == "icon"`,
            },
        ],
    };
}

/**
 * Attribute groups of the Shutter widget. Groups with a "From widget" field hold only design values, so they can
 * be taken over completely by design presets. Datapoints live in groups without "From widget".
 */

const unset = (name: string): string => `!data.${name} || data.${name} == "nothing_selected"`;

type Field = Record<string, any>;

const slider = (name: string, label: string, min: number, max: number, value: number, extra: Field = {}): Field => ({
    name,
    type: 'slider',
    min,
    max,
    step: 1,
    default: value,
    label,
    ...extra,
});

const color = (name: string, label: string, value?: string, extra: Field = {}): Field => ({
    name,
    type: 'color',
    label,
    ...(value === undefined ? {} : { default: value }),
    ...extra,
});

const checkbox = (name: string, label: string, value: boolean, extra: Field = {}): Field => ({
    name,
    type: 'checkbox',
    default: value,
    label,
    ...extra,
});

const text = (name: string, label: string, extra: Field = {}): Field => ({ name, type: 'text', label, ...extra });

/** Style group with a "From widget" field (another Shutter widget), which hides the own fields */
function styleGroup(name: string, fromName: string, fields: Field[]): any {
    const own = `!!data.${fromName}`;
    return {
        name,
        label: name,
        fields: [
            {
                label: 'from_widget',
                name: fromName,
                type: 'widget',
                tpl: 'tplInventwoWidgetShutter',
                all: true,
            },
            ...fields.map(field => ({
                ...field,
                hidden: field.hidden ? `(${field.hidden}) || ${own}` : own,
            })),
        ],
    };
}

/** Datapoints for the movement commands */
export function createShutterCommandGroup(): any {
    const command = (key: 'up' | 'down' | 'stop'): Field[] => [
        { name: `${key}Oid`, type: 'id', label: `shutter_${key}_oid` },
        text(`${key}Value`, `shutter_${key}_value`, {
            tooltip: 'shutter_command_value_tooltip',
            hidden: unset(`${key}Oid`),
        }),
    ];
    return {
        name: 'attr_group_shutter_commands',
        label: 'attr_group_shutter_commands',
        fields: [
            { name: '', type: 'help', text: 'vis_2_widgets_inventwo_shutter_commands_help' },
            ...command('up'),
            ...command('stop'),
            ...command('down'),
        ],
    };
}

/** Sashes and their contacts */
export function createShutterSashGroup(): any {
    const sash = (i: 1 | 2 | 3): Field[] => {
        // no trailing digit in the datapoint names: vis-2 would not subscribe to them
        const absent = i > 1 ? `!(Number(data.sashCount) >= ${i})` : '';
        const orAbsent = (condition: string): string => (absent ? `(${absent}) || (${condition})` : condition);
        // a fixed sash has no contacts
        const fixed = `data.sash${i}Hinge == "fixed"`;
        return [
            { name: '', type: 'delimiter', ...(absent ? { hidden: absent } : {}) },
            {
                name: `sash${i}Kind`,
                type: 'select',
                options: [
                    { value: 'window', label: 'shutter_kind_window' },
                    { value: 'terraceDoor', label: 'shutter_kind_terrace_door' },
                    { value: 'frontDoor', label: 'shutter_kind_front_door' },
                ],
                default: 'window',
                label: `shutter_kind_${i}`,
                ...(absent ? { hidden: absent } : {}),
            },
            {
                name: `sash${i}Hinge`,
                type: 'select',
                options: [
                    { value: 'auto', label: 'shutter_hinge_auto' },
                    { value: 'left', label: 'shutter_hinge_left' },
                    { value: 'right', label: 'shutter_hinge_right' },
                    { value: 'fixed', label: 'shutter_hinge_fixed' },
                ],
                default: 'auto',
                label: `shutter_hinge_${i}`,
                ...(absent ? { hidden: absent } : {}),
            },
            {
                name: `sash${i}OpenOid`,
                type: 'id',
                label: `shutter_open_oid_${i}`,
                hidden: orAbsent(fixed),
            },
            text(`sash${i}OpenValue`, 'shutter_open_value', {
                default: 'true',
                hidden: orAbsent(`${fixed} || ${unset(`sash${i}OpenOid`)}`),
            }),
            {
                name: `sash${i}TiltOid`,
                type: 'id',
                label: `shutter_tilt_oid_${i}`,
                hidden: orAbsent(fixed),
            },
            text(`sash${i}TiltValue`, 'shutter_tilt_value', {
                default: 'true',
                hidden: orAbsent(`${fixed} || ${unset(`sash${i}TiltOid`)}`),
            }),
        ];
    };
    return {
        name: 'attr_group_shutter_sashes',
        label: 'attr_group_shutter_sashes',
        fields: [
            { name: '', type: 'help', text: 'vis_2_widgets_inventwo_shutter_sashes_help' },
            {
                name: 'sashCount',
                type: 'select',
                options: [
                    { value: '1', label: 'shutter_sash_one' },
                    { value: '2', label: 'shutter_sash_two' },
                    { value: '3', label: 'shutter_sash_three' },
                ],
                default: '1',
                label: 'shutter_sash_count',
            },
            checkbox('blockCloseWhenOpen', 'shutter_block_close', false, { tooltip: 'shutter_block_close_tooltip' }),
            ...sash(1),
            ...sash(2),
            ...sash(3),
        ],
    };
}

/** What is shown besides the window */
export function createShutterContentGroup(): any {
    const noButtons = '!data.showButtons';
    const noPosition = '!data.showPosition';
    return {
        name: 'attr_group_shutter_content',
        label: 'attr_group_shutter_content',
        fields: [
            text('title', 'shutter_title', { default: '', tooltip: 'shutter_title_tooltip' }),
            checkbox('showPosition', 'shutter_show_position', true),
            {
                name: 'positionDisplay',
                type: 'select',
                options: [
                    { value: 'open', label: 'shutter_position_open' },
                    { value: 'closed', label: 'shutter_position_closed' },
                ],
                default: 'open',
                label: 'shutter_position_display',
                tooltip: 'shutter_position_display_tooltip',
            },
            text('positionText', 'shutter_position_text', {
                default: '# %',
                tooltip: 'shutter_position_text_tooltip',
                hidden: noPosition,
            }),
            text('textFullyOpen', 'shutter_text_fully_open', {
                tooltip: 'shutter_text_default_tooltip',
                hidden: noPosition,
            }),
            text('textFullyClosed', 'shutter_text_fully_closed', {
                tooltip: 'shutter_text_default_tooltip',
                hidden: noPosition,
            }),
            checkbox('showContactText', 'shutter_show_contact_text', true),
            text('textSashOpen', 'shutter_text_sash_open', {
                tooltip: 'shutter_text_default_tooltip',
                hidden: '!data.showContactText',
            }),
            text('textSashTilted', 'shutter_text_sash_tilted', {
                tooltip: 'shutter_text_default_tooltip',
                hidden: '!data.showContactText',
            }),
            { name: '', type: 'delimiter' },
            checkbox('showButtons', 'shutter_show_buttons', true),
            {
                name: 'buttonsPosition',
                type: 'select',
                options: [
                    { value: 'bottom', label: 'shutter_buttons_bottom' },
                    { value: 'right', label: 'shutter_buttons_right' },
                ],
                default: 'bottom',
                label: 'shutter_buttons_position',
                hidden: noButtons,
            },
            { name: 'upIcon', type: 'icon64', label: 'shutter_up_icon', hidden: noButtons },
            { name: 'stopIcon', type: 'icon64', label: 'shutter_stop_icon', hidden: noButtons },
            { name: 'downIcon', type: 'icon64', label: 'shutter_down_icon', hidden: noButtons },
            { name: '', type: 'delimiter' },
            { name: 'presetCount', type: 'number', min: 0, max: 10, default: 0, label: 'shutter_preset_count' },
        ],
    };
}

/** One entry per position preset button */
export function createShutterPresetGroup(): any {
    return {
        name: 'presetCount',
        indexFrom: 1,
        indexTo: 'presetCount',
        label: 'attr_group_shutter_preset',
        fields: [
            {
                name: 'presetValue',
                type: 'number',
                min: 0,
                max: 100,
                label: 'shutter_preset_value',
                tooltip: 'shutter_preset_value_tooltip',
            },
            { name: 'presetText', type: 'text', label: 'shutter_preset_text' },
            { name: 'presetIcon', type: 'icon64', label: 'shutter_preset_icon' },
        ],
    };
}

/** Datapoint of the slat angle of a venetian blind */
export function createShutterSlatAngleGroup(): any {
    const none = unset('slatOid');
    return {
        name: 'attr_group_shutter_slat_angle',
        label: 'attr_group_shutter_slat_angle',
        fields: [
            { name: '', type: 'help', text: 'vis_2_widgets_inventwo_shutter_slat_help' },
            { name: 'slatOid', type: 'id', label: 'shutter_slat_oid' },
            { name: 'slatMin', type: 'number', default: 0, label: 'shutter_slat_min', hidden: none },
            { name: 'slatMax', type: 'number', default: 100, label: 'shutter_slat_max', hidden: none },
            checkbox('slatInvert', 'shutter_slat_invert', false, { hidden: none }),
            checkbox('showSlatSlider', 'shutter_show_slat_slider', true, { hidden: none }),
        ],
    };
}

export function createShutterCurtainGroup(): any {
    const noBox = '!data.showBox';
    return styleGroup('attr_group_shutter_curtain', 'curtainFromWidget', [
        {
            name: 'shutterType',
            type: 'select',
            options: [
                { value: 'shutter', label: 'shutter_type_shutter' },
                { value: 'venetian', label: 'shutter_type_venetian' },
            ],
            default: 'shutter',
            label: 'shutter_type',
        },
        {
            name: 'shutterLayer',
            type: 'select',
            options: [
                { value: 'behind', label: 'shutter_layer_behind' },
                { value: 'front', label: 'shutter_layer_front' },
            ],
            default: 'behind',
            label: 'shutter_layer',
        },
        color('slatColor', 'shutter_slat_color', 'rgb(104,111,128)'),
        color('slatGapColor', 'shutter_slat_gap_color', 'rgb(46,50,62)'),
        slider('slatHeight', 'shutter_slat_height', 4, 40, 10),
        slider('slatGap', 'shutter_slat_gap', 0, 10, 2),
        color('bottomRailColor', 'shutter_bottom_rail_color', 'rgb(159,219,88)'),
        slider('bottomRailHeight', 'shutter_bottom_rail_height', 0, 30, 5),
        color('curtainShadowColor', 'shutter_curtain_shadow_color', 'rgba(0,0,0,0)'),
        slider('curtainShadowBlur', 'shutter_curtain_shadow_blur', 0, 40, 8),
        color('targetColor', 'shutter_target_color', 'rgb(238,240,244)'),
        checkbox('showBox', 'shutter_show_box', true),
        color('boxColor', 'shutter_box_color', 'rgb(58,63,77)', { hidden: noBox }),
        slider('boxHeight', 'shutter_box_height', 2, 60, 10, { hidden: noBox }),
    ]);
}

export function createShutterWindowGroup(): any {
    return styleGroup('attr_group_shutter_window', 'windowFromWidget', [
        color('windowColor', 'shutter_window_color', 'rgb(46,50,62)'),
        slider('windowFrameWidth', 'shutter_window_frame_width', 0, 30, 5),
        slider('windowRadius', 'shutter_window_radius', 0, 50, 10),
        color('sashColor', 'shutter_sash_color', 'rgb(126,133,150)'),
        slider('sashWidth', 'shutter_sash_width', 1, 30, 3),
        color('glassColor', 'shutter_glass_color', 'rgba(96,165,250,0.12)'),
        color('outsideColor', 'shutter_outside_color', 'rgb(32,36,46)'),
        checkbox('showHandle', 'shutter_show_handle', true),
        color('handleColor', 'shutter_handle_color', 'rgb(190,195,208)', { hidden: '!data.showHandle' }),
        color('sashOpenColor', 'shutter_sash_open_color', 'rgb(241,98,82)', {
            tooltip: 'shutter_sash_state_color_tooltip',
        }),
        color('sashTiltedColor', 'shutter_sash_tilted_color', 'rgb(251,188,60)', {
            tooltip: 'shutter_sash_state_color_tooltip',
        }),
        color('windowShadowColor', 'shadow_color', 'rgba(0,0,0,0)'),
        slider('windowShadowX', 'x_offset', -30, 30, 0),
        slider('windowShadowY', 'y_offset', -30, 30, 3),
        slider('windowShadowBlur', 'blur', 0, 60, 8),
    ]);
}

/** Own pictures for the layers of the drawing */
export function createShutterImageGroup(): any {
    const image = (name: string, label: string): Field => ({ name, type: 'image', label });
    return styleGroup('attr_group_shutter_images', 'imagesFromWidget', [
        { name: '', type: 'help', text: 'vis_2_widgets_inventwo_shutter_images_help' },
        image('imageSashClosed', 'shutter_image_closed'),
        image('imageSashTilted', 'shutter_image_tilted'),
        image('imageSashOpen', 'shutter_image_open'),
        image('imageCurtain', 'shutter_image_curtain'),
        image('imageBackground', 'shutter_image_background'),
        {
            name: 'imageFit',
            type: 'select',
            options: [
                { value: 'fill', label: 'shutter_image_fit_fill' },
                { value: 'contain', label: 'shutter_image_fit_contain' },
            ],
            default: 'fill',
            label: 'shutter_image_fit',
        },
    ]);
}

export function createShutterTextGroup(): any {
    return styleGroup('attr_group_shutter_texts', 'textsFromWidget', [
        slider('titleSize', 'shutter_title_size', 6, 60, 15),
        color('titleColor', 'shutter_title_color', 'rgb(236,238,242)'),
        slider('statusSize', 'shutter_status_size', 6, 60, 13),
        color('statusColor', 'shutter_status_color', 'rgba(236,238,242,0.65)'),
    ]);
}

export function createShutterButtonGroup(): any {
    return styleGroup('attr_group_shutter_buttons', 'buttonsFromWidget', [
        slider('buttonSize', 'shutter_button_size', 16, 100, 34),
        slider('buttonIconSize', 'shutter_button_icon_size', 8, 80, 18),
        slider('buttonRadius', 'shutter_button_radius', 0, 50, 12),
        slider('buttonGap', 'shutter_button_gap', 0, 40, 8),
        color('buttonColor', 'shutter_button_color', 'rgb(190,195,208)'),
        color('buttonBackground', 'shutter_button_background', 'rgb(35,39,48)'),
        color('buttonActiveColor', 'shutter_button_active_color', 'rgb(24,42,8)'),
        color('buttonActiveBackground', 'shutter_button_active_background', 'rgb(159,219,88)'),
        slider('buttonBorderWidth', 'shutter_button_border_width', 0, 10, 1),
        color('buttonBorderColor', 'border_color', 'rgba(255,255,255,0.06)'),
        color('buttonShadowColor', 'shadow_color', 'rgba(0,0,0,0)'),
        slider('buttonShadowX', 'x_offset', -30, 30, 0),
        slider('buttonShadowY', 'y_offset', -30, 30, 2),
        slider('buttonShadowBlur', 'blur', 0, 60, 6),
    ]);
}

/** Background and inner spacing of the card */
export function createShutterCardGroup(): any {
    return styleGroup('attr_group_shutter_card', 'cardFromWidget', [
        color('frameBackground', 'background', 'rgb(27,30,36)', { tooltip: 'shutter_card_background_tooltip' }),
        slider('framePadding', 'shutter_card_padding', 0, 60, 10),
        slider('contentGap', 'shutter_card_gap', 0, 40, 8),
    ]);
}

export function createShutterRadiusGroup(): any {
    const corner = (name: string, label: string): Field => slider(name, label, 0, 100, 16);
    return styleGroup('attr_group_css_border_radius', 'borderRadiusStyleFromWidget', [
        corner('borderRadiusTopLeft', 'top_left'),
        corner('borderRadiusTopRight', 'top_right'),
        corner('borderRadiusBottomRight', 'bottom_right'),
        corner('borderRadiusBottomLeft', 'bottom_left'),
    ]);
}

export function createShutterBorderGroup(): any {
    const side = (name: string, label: string): Field => slider(name, label, 0, 20, 1);
    return styleGroup('attr_group_css_border', 'borderStyleFromWidget', [
        color('borderColor', 'border_color', 'rgba(255,255,255,0.08)'),
        side('borderSizeTop', 'size_top'),
        side('borderSizeBottom', 'size_bottom'),
        side('borderSizeLeft', 'size_left'),
        side('borderSizeRight', 'size_right'),
        {
            name: 'borderStyle',
            type: 'select',
            options: ['none', 'dashed', 'dotted', 'double', 'groove', 'inset', 'outset', 'ridge', 'solid'].map(
                value => ({ value, label: value }),
            ),
            default: 'solid',
            label: 'border_style',
        },
    ]);
}

export function createShutterShadowGroup(inner: boolean): any {
    const prefix = inner ? 'innerShadow' : 'outerShadow';
    return styleGroup(
        inner ? 'attr_group_css_inner_shadow' : 'attr_group_css_outer_shadow',
        `${prefix}StyleFromWidget`,
        [
            color(
                `${prefix}Color`,
                inner ? 'inner_shadow_color' : 'outer_shadow_color',
                inner ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.35)',
            ),
            slider(`${prefix}X`, 'x_offset', -50, 50, 0),
            slider(`${prefix}Y`, 'y_offset', -50, 50, inner ? 0 : 6),
            slider(`${prefix}Blur`, 'blur', 0, 100, inner ? 0 : 18),
            slider(`${prefix}Size`, 'size', -50, 50, 0),
        ],
    );
}

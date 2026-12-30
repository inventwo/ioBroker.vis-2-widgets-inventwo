/**
 * Attribute groups of the Awning widget. Groups with a "From widget" field hold only design values, so they can be
 * taken over completely by design presets. Datapoints live in groups without "From widget".
 */
import {
    checkbox,
    color,
    createBorderGroup,
    createRadiusGroup,
    createShadowGroup,
    slider,
    styleGroup as cardStyleGroup,
} from '../cardFields';

const unset = (name: string): string => `!data.${name} || data.${name} == "nothing_selected"`;

type Field = Record<string, any>;

const text = (name: string, label: string, extra: Field = {}): Field => ({ name, type: 'text', label, ...extra });

const AWNING_TPL = 'tplInventwoWidgetAwning';

/** Style group with a "From widget" field (another Awning widget) */
const styleGroup = (name: string, fromName: string, fields: Field[]): any =>
    cardStyleGroup(AWNING_TPL, name, fromName, fields);

/** Datapoints for the movement commands */
export function createAwningCommandGroup(): any {
    const command = (key: 'out' | 'stop' | 'in'): Field[] => [
        { name: `${key}Oid`, type: 'id', label: `awning_${key}_oid` },
        text(`${key}Value`, `awning_${key}_value`, {
            tooltip: 'shutter_command_value_tooltip',
            hidden: unset(`${key}Oid`),
        }),
    ];
    return {
        name: 'attr_group_awning_commands',
        label: 'attr_group_awning_commands',
        fields: [
            { name: '', type: 'help', text: 'vis_2_widgets_inventwo_awning_commands_help' },
            ...command('out'),
            ...command('stop'),
            ...command('in'),
        ],
    };
}

/** What is shown besides the awning */
export function createAwningContentGroup(): any {
    const noButtons = '!data.showButtons';
    const noPosition = '!data.showPosition';
    return {
        name: 'attr_group_awning_content',
        label: 'attr_group_awning_content',
        fields: [
            text('title', 'awning_title', { default: '', tooltip: 'awning_title_tooltip' }),
            checkbox('showPosition', 'awning_show_position', true),
            text('positionText', 'awning_position_text', {
                default: '# %',
                tooltip: 'awning_position_text_tooltip',
                hidden: noPosition,
            }),
            text('textExtended', 'awning_text_extended', {
                tooltip: 'awning_text_default_tooltip',
                hidden: noPosition,
            }),
            text('textRetracted', 'awning_text_retracted', {
                tooltip: 'awning_text_default_tooltip',
                hidden: noPosition,
            }),
            checkbox('showLockState', 'awning_show_lock_state', true, { tooltip: 'awning_show_lock_state_tooltip' }),
            text('textLocked', 'awning_text_locked', {
                tooltip: 'awning_text_default_tooltip',
                hidden: '!data.showLockState',
            }),
            { name: '', type: 'delimiter' },
            checkbox('showButtons', 'awning_show_buttons', true),
            {
                name: 'buttonsPosition',
                type: 'select',
                options: [
                    { value: 'bottom', label: 'awning_buttons_bottom' },
                    { value: 'right', label: 'awning_buttons_right' },
                ],
                default: 'bottom',
                label: 'awning_buttons_position',
                hidden: noButtons,
            },
            { name: 'outIcon', type: 'icon64', label: 'awning_out_icon', hidden: noButtons },
            { name: 'stopIcon', type: 'icon64', label: 'awning_stop_icon', hidden: noButtons },
            { name: 'inIcon', type: 'icon64', label: 'awning_in_icon', hidden: noButtons },
            { name: '', type: 'delimiter' },
            { name: 'presetCount', type: 'number', min: 0, max: 10, default: 0, label: 'awning_preset_count' },
        ],
    };
}

/** One entry per position preset button */
export function createAwningPresetGroup(): any {
    return {
        name: 'presetCount',
        indexFrom: 1,
        indexTo: 'presetCount',
        label: 'attr_group_awning_preset',
        fields: [
            {
                name: 'presetValue',
                type: 'number',
                min: 0,
                max: 100,
                label: 'awning_preset_value',
                tooltip: 'awning_preset_value_tooltip',
            },
            { name: 'presetText', type: 'text', label: 'awning_preset_text' },
            { name: 'presetIcon', type: 'icon64', label: 'awning_preset_icon' },
        ],
    };
}

export function createAwningFabricGroup(): any {
    const plain = 'data.fabricPattern == "plain"';
    return styleGroup('attr_group_awning_fabric', 'fabricFromWidget', [
        {
            name: 'fabricPattern',
            type: 'select',
            options: [
                { value: 'striped', label: 'awning_pattern_striped' },
                { value: 'plain', label: 'awning_pattern_plain' },
            ],
            default: 'striped',
            label: 'awning_pattern',
        },
        color('fabricColor', 'awning_fabric_color', 'rgb(232,126,62)'),
        color('stripeColor', 'awning_stripe_color', 'rgb(244,236,222)', { hidden: plain }),
        slider('stripeWidth', 'awning_stripe_width', 4, 60, 16),
        slider('valanceHeight', 'awning_valance_height', 0, 30, 7),
        slider('fabricRadius', 'awning_fabric_radius', 0, 20, 3),
        color('cassetteColor', 'awning_cassette_color', 'rgb(126,133,150)'),
        slider('cassetteHeight', 'awning_cassette_height', 2, 40, 10),
        color('barColor', 'awning_bar_color', 'rgb(190,195,208)'),
        slider('barHeight', 'awning_bar_height', 0, 20, 5),
        color('targetColor', 'awning_target_color', 'rgb(238,240,244)'),
        color('lockColor', 'awning_lock_color', 'rgb(241,98,82)', { tooltip: 'awning_lock_color_tooltip' }),
        color('awningShadowColor', 'shadow_color', 'rgba(0,0,0,0.35)'),
        slider('awningShadowX', 'x_offset', -30, 30, 0),
        slider('awningShadowY', 'y_offset', -30, 30, 2),
        slider('awningShadowBlur', 'blur', 0, 40, 4),
    ]);
}

export function createAwningTextGroup(): any {
    return styleGroup('attr_group_awning_texts', 'textsFromWidget', [
        slider('titleSize', 'awning_title_size', 6, 60, 15),
        color('titleColor', 'awning_title_color', 'rgb(236,238,242)'),
        slider('statusSize', 'awning_status_size', 6, 60, 13),
        color('statusColor', 'awning_status_color', 'rgba(236,238,242,0.65)'),
    ]);
}

export function createAwningButtonGroup(): any {
    return styleGroup('attr_group_awning_buttons', 'buttonsFromWidget', [
        slider('buttonSize', 'awning_button_size', 16, 100, 34),
        slider('buttonIconSize', 'awning_button_icon_size', 8, 80, 18),
        slider('buttonRadius', 'awning_button_radius', 0, 50, 12),
        slider('buttonGap', 'awning_button_gap', 0, 40, 8),
        color('buttonColor', 'awning_button_color', 'rgb(190,195,208)'),
        color('buttonBackground', 'awning_button_background', 'rgb(35,39,48)'),
        color('buttonActiveColor', 'awning_button_active_color', 'rgb(24,42,8)'),
        color('buttonActiveBackground', 'awning_button_active_background', 'rgb(159,219,88)'),
        slider('buttonBorderWidth', 'awning_button_border_width', 0, 10, 1),
        color('buttonBorderColor', 'border_color', 'rgba(255,255,255,0.06)'),
        color('buttonShadowColor', 'shadow_color', 'rgba(0,0,0,0)'),
        slider('buttonShadowX', 'x_offset', -30, 30, 0),
        slider('buttonShadowY', 'y_offset', -30, 30, 2),
        slider('buttonShadowBlur', 'blur', 0, 60, 6),
    ]);
}

/** Background and inner spacing of the card */
export function createAwningCardGroup(): any {
    return styleGroup('attr_group_awning_card', 'cardFromWidget', [
        color('frameBackground', 'background', 'rgb(27,30,36)', { tooltip: 'awning_card_background_tooltip' }),
        slider('framePadding', 'awning_card_padding', 0, 60, 10),
        slider('contentGap', 'awning_card_gap', 0, 40, 8),
    ]);
}

export const createAwningRadiusGroup = (): any => createRadiusGroup(AWNING_TPL);

export const createAwningBorderGroup = (): any => createBorderGroup(AWNING_TPL);

export const createAwningShadowGroup = (inner: boolean): any => createShadowGroup(AWNING_TPL, inner);

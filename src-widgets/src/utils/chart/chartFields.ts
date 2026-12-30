/**
 * Attribute groups of the Chart widget. Groups with a "From widget" field hold only design values, so they can be
 * taken over completely by design presets. Datapoints live in groups without "From widget".
 */
import {
    checkbox,
    color,
    createBorderGroup,
    createRadiusGroup,
    createShadowGroup,
    slider,
    styleGroup,
} from '../cardFields';
import { createValueTextsField } from './ValueTextsField';

export const CHART_TPL = 'tplInventwoWidgetChart';
export const MAX_SERIES = 20;
export const MAX_LIMITS = 10;
/** Time ranges that can be offered as buttons in the widget, with the ones shown by default */
export const RANGE_BUTTONS: [range: string, field: string, shown: boolean][] = [
    ['1h', 'button1h', false],
    ['6h', 'button6h', true],
    ['24h', 'button24h', true],
    ['7d', 'button7d', true],
    ['30d', 'button30d', true],
    ['1y', 'button1y', false],
    ['today', 'buttonToday', false],
    ['week', 'buttonWeek', false],
    ['month', 'buttonMonth', false],
    ['year', 'buttonYear', false],
];

type Field = Record<string, any>;

const options = (prefix: string, values: string[]): { value: string; label: string }[] =>
    values.map(value => ({ value, label: `${prefix}_${value}` }));

/** Time range, history and update settings */
export function createChartDataGroup(): any {
    return {
        name: 'attr_group_chart_data',
        label: 'attr_group_chart_data',
        fields: [
            {
                name: 'chartKind',
                type: 'select',
                options: options('chart_kind', ['curves', 'states']),
                default: 'curves',
                label: 'chart_kind',
                tooltip: 'chart_kind_tooltip',
            },
            {
                name: 'range',
                type: 'select',
                options: options('chart_range', [
                    '1h',
                    '3h',
                    '6h',
                    '12h',
                    '24h',
                    '2d',
                    '7d',
                    '30d',
                    '90d',
                    '1y',
                    'today',
                    'yesterday',
                    'week',
                    'lastWeek',
                    'month',
                    'lastMonth',
                    'year',
                    'custom',
                ]),
                default: '24h',
                label: 'chart_range',
            },
            {
                name: 'rangeHours',
                type: 'number',
                min: 0.1,
                default: 48,
                label: 'chart_range_hours',
                hidden: 'data.range !== "custom"',
            },
            {
                name: 'historyInstance',
                type: 'history',
                label: 'chart_history_instance',
                tooltip: 'chart_history_instance_tooltip',
            },
            {
                name: 'aggregate',
                type: 'select',
                options: options('chart_aggregate', ['minmax', 'average', 'min', 'max', 'total', 'none']),
                default: 'minmax',
                label: 'chart_aggregate',
                tooltip: 'chart_aggregate_tooltip',
                hidden: 'data.chartKind === "states"',
            },
            {
                name: 'points',
                type: 'number',
                min: 10,
                max: 10_000,
                default: 400,
                label: 'chart_points',
                tooltip: 'chart_points_tooltip',
                hidden: 'data.aggregate === "none" || data.chartKind === "states"',
            },
            {
                name: 'consumptionInterval',
                type: 'select',
                options: options('chart_interval', ['auto', 'hour', 'day', 'week', 'month']),
                default: 'auto',
                label: 'chart_consumption_interval',
                tooltip: 'chart_consumption_interval_tooltip',
                hidden: 'data.chartKind === "states"',
            },
            checkbox('liveUpdate', 'chart_live_update', true, { tooltip: 'chart_live_update_tooltip' }),
            {
                name: 'refreshSeconds',
                type: 'number',
                min: 0,
                default: 60,
                label: 'chart_refresh',
                tooltip: 'chart_refresh_tooltip',
            },
            { name: '', type: 'delimiter' },
            {
                name: 'seriesCount',
                type: 'number',
                min: 1,
                max: MAX_SERIES,
                default: 1,
                label: 'chart_series_count',
            },
        ],
    };
}

/** One entry per line of the chart */
export function createChartSeriesGroup(): any {
    const isBar = 'data["seriesType" + index] === "bar"';
    const states = 'data.chartKind === "states"';
    return {
        name: 'seriesCount',
        indexFrom: 1,
        indexTo: 'seriesCount',
        label: 'attr_group_chart_series',
        fields: (
            [
                { name: 'seriesOid', type: 'id', label: 'chart_series_oid' },
                { name: 'seriesName', type: 'text', label: 'chart_series_name', tooltip: 'chart_series_name_tooltip' },
                {
                    name: 'seriesMode',
                    type: 'select',
                    options: options('chart_mode', ['values', 'consumption']),
                    default: 'values',
                    label: 'chart_series_mode',
                    tooltip: 'chart_series_mode_tooltip',
                },
                color('seriesColor', 'chart_series_color', undefined, { tooltip: 'chart_series_color_tooltip' }),
                createValueTextsField(),
                {
                    name: 'seriesType',
                    type: 'select',
                    options: options('chart_type', ['line', 'smooth', 'step', 'bar']),
                    default: 'line',
                    label: 'chart_series_type',
                },
                {
                    name: 'seriesWidth',
                    type: 'slider',
                    min: 0.5,
                    max: 8,
                    step: 0.5,
                    default: 2,
                    label: 'chart_series_width',
                    hidden: isBar,
                },
                checkbox('seriesFill', 'chart_series_filled', true, { tooltip: 'chart_series_filled_tooltip' }),
                {
                    name: 'seriesFillStyle',
                    type: 'select',
                    options: options('chart_fill', ['gradient', 'solid']),
                    default: 'gradient',
                    label: 'chart_series_fill_style',
                    hidden: '!data["seriesFill" + index]',
                },
                slider('seriesFillOpacity', 'chart_series_fill_strength', 0, 100, 35, {
                    hidden: '!data["seriesFill" + index]',
                }),
                {
                    name: 'seriesAxis',
                    type: 'select',
                    options: options('chart_axis', ['auto', 'left', 'right']),
                    default: 'auto',
                    label: 'chart_series_axis',
                    tooltip: 'chart_series_axis_tooltip',
                },
                { name: 'seriesUnit', type: 'text', label: 'chart_series_unit', tooltip: 'chart_series_unit_tooltip' },
                checkbox('seriesMinMax', 'chart_series_min_max', false),
                {
                    name: 'seriesAboveValue',
                    type: 'number',
                    label: 'chart_series_above',
                    tooltip: 'chart_series_above_tooltip',
                },
                color('seriesAboveColor', 'chart_series_above_color'),
                { name: 'seriesBelowValue', type: 'number', label: 'chart_series_below' },
                color('seriesBelowColor', 'chart_series_below_color'),
            ] as Field[]
        ).map(field =>
            ['seriesOid', 'seriesName', 'seriesColor', 'seriesTexts'].includes(field.name)
                ? field
                : { ...field, hidden: field.hidden ? `${states} || (${field.hidden})` : states },
        ),
    };
}

export function createChartTitleGroup(): any {
    return styleGroup(CHART_TPL, 'attr_group_chart_title', 'titleStyleFromWidget', [
        slider('titleSize', 'chart_title_size', 6, 60, 15),
        color('titleColor', 'chart_title_color', 'rgb(236,238,242)'),
        {
            name: 'titleAlign',
            type: 'select',
            options: options('chart_align', ['left', 'center', 'right']),
            default: 'left',
            label: 'chart_title_align',
        },
    ]);
}

export function createChartLegendGroup(): any {
    const none = 'data.legendPosition === "none"';
    const noTable = `${none} || data.legendMode !== "table"`;
    const column = (name: string, label: string, value: boolean): Field =>
        checkbox(name, label, value, { hidden: noTable });
    return styleGroup(CHART_TPL, 'attr_group_chart_legend', 'legendStyleFromWidget', [
        {
            name: 'legendPosition',
            type: 'select',
            options: options('chart_legend_position', ['top', 'bottom', 'right', 'none']),
            default: 'top',
            label: 'chart_legend_position',
        },
        {
            name: 'legendMode',
            type: 'select',
            options: options('chart_legend_mode', ['list', 'table']),
            default: 'list',
            label: 'chart_legend_mode',
            hidden: none,
        },
        checkbox('legendValue', 'chart_legend_value', true, {
            hidden: `${none} || data.legendMode === "table"`,
        }),
        column('legendCurrent', 'chart_stat_current', true),
        column('legendMin', 'chart_stat_min', true),
        column('legendMax', 'chart_stat_max', true),
        column('legendAvg', 'chart_stat_avg', true),
        column('legendSum', 'chart_stat_sum', false),
        slider('legendSize', 'chart_legend_size', 6, 40, 12, { hidden: none }),
        color('legendColor', 'chart_legend_color', 'rgb(236,238,242)', { hidden: none }),
    ]);
}

export function createChartAxisGroup(): any {
    const number = (name: string, label: string): Field => ({
        name,
        type: 'number',
        label,
        tooltip: 'chart_y_tooltip',
    });
    return {
        name: 'attr_group_chart_scale',
        label: 'attr_group_chart_scale',
        fields: [
            number('yMin', 'chart_y_min'),
            number('yMax', 'chart_y_max'),
            number('y2Min', 'chart_y2_min'),
            number('y2Max', 'chart_y2_max'),
            checkbox('yFromZero', 'chart_y_from_zero', false),
            {
                name: 'decimals',
                type: 'number',
                min: 0,
                max: 6,
                default: 1,
                label: 'chart_decimals',
            },
            {
                name: 'limitCount',
                type: 'number',
                min: 0,
                max: MAX_LIMITS,
                default: 0,
                label: 'chart_limit_count',
            },
        ],
    };
}

export function createChartGridGroup(): any {
    return styleGroup(CHART_TPL, 'attr_group_chart_grid', 'gridStyleFromWidget', [
        checkbox('showXAxis', 'chart_show_x_axis', true),
        checkbox('showYAxis', 'chart_show_y_axis', true),
        checkbox('showGridY', 'chart_show_grid_y', true),
        checkbox('showGridX', 'chart_show_grid_x', false),
        color('gridColor', 'chart_grid_color', 'rgba(255,255,255,0.1)'),
        {
            name: 'gridLineStyle',
            type: 'select',
            options: options('chart_line', ['solid', 'dashed', 'dotted']),
            default: 'solid',
            label: 'chart_grid_style',
        },
        color('axisColor', 'chart_axis_color', 'rgba(236,238,242,0.65)'),
        slider('axisSize', 'chart_axis_size', 6, 30, 11),
        { name: '', type: 'delimiter' },
        checkbox('showTooltip', 'chart_show_tooltip', true),
        color('tooltipBackground', 'chart_tooltip_background', 'rgb(35,39,48)', { hidden: '!data.showTooltip' }),
        color('tooltipTextColor', 'chart_tooltip_color', 'rgb(236,238,242)', { hidden: '!data.showTooltip' }),
    ]);
}

/** Background and inner spacing of the card */
export function createChartCardGroup(): any {
    return styleGroup(CHART_TPL, 'attr_group_chart_card', 'cardFromWidget', [
        color('frameBackground', 'background', 'rgb(27,30,36)', { tooltip: 'chart_card_background_tooltip' }),
        slider('framePadding', 'chart_card_padding', 0, 60, 10),
        slider('contentGap', 'chart_card_gap', 0, 40, 6),
    ]);
}

export function createChartFrameGroups(): any[] {
    return [
        createRadiusGroup(CHART_TPL),
        createBorderGroup(CHART_TPL),
        createShadowGroup(CHART_TPL, false),
        createShadowGroup(CHART_TPL, true),
    ];
}

/** Threshold lines and colored bands */
export function createChartLimitGroup(): any {
    return {
        name: 'limitCount',
        indexFrom: 1,
        indexTo: 'limitCount',
        label: 'attr_group_chart_limit',
        fields: [
            { name: 'limitValue', type: 'number', label: 'chart_limit_value' },
            { name: 'limitTo', type: 'number', label: 'chart_limit_to', tooltip: 'chart_limit_to_tooltip' },
            color('limitColor', 'chart_limit_color', 'rgb(240,90,90)'),
            { name: 'limitLabel', type: 'text', label: 'chart_limit_label' },
            {
                name: 'limitStyle',
                type: 'select',
                options: options('chart_line', ['solid', 'dashed', 'dotted']),
                default: 'dashed',
                label: 'chart_limit_style',
            },
            {
                name: 'limitAxis',
                type: 'select',
                options: options('chart_axis', ['left', 'right']),
                default: 'left',
                label: 'chart_series_axis',
            },
        ],
    };
}

/** Range buttons, paging, zoom and fullscreen */
export function createChartToolbarGroup(): any {
    return {
        name: 'attr_group_chart_toolbar',
        label: 'attr_group_chart_toolbar',
        fields: [
            checkbox('showRangeButtons', 'chart_show_range_buttons', false),
            ...RANGE_BUTTONS.map(([range, field, shown]) =>
                checkbox(field, `chart_range_${range}`, shown, { hidden: '!data.showRangeButtons' }),
            ),
            checkbox('showPaging', 'chart_show_paging', false),
            checkbox('allowZoom', 'chart_allow_zoom', false, { tooltip: 'chart_allow_zoom_tooltip' }),
            checkbox('showFullscreen', 'chart_show_fullscreen', false),
        ],
    };
}

export function createChartButtonGroup(): any {
    return styleGroup(CHART_TPL, 'attr_group_chart_buttons', 'buttonsStyleFromWidget', [
        color('buttonColor', 'chart_button_color', 'rgba(236,238,242,0.65)'),
        color('buttonActiveColor', 'chart_button_active_color', 'rgb(79,163,247)'),
        slider('buttonSize', 'chart_button_size', 8, 30, 12),
    ]);
}

/** A large number beside the title */
export function createChartValueGroup(): any {
    const off = '!data.showBigValue';
    return {
        name: 'attr_group_chart_value',
        label: 'attr_group_chart_value',
        fields: [
            checkbox('showBigValue', 'chart_show_big_value', false),
            {
                name: 'bigValueSeries',
                type: 'number',
                min: 1,
                max: MAX_SERIES,
                default: 1,
                label: 'chart_big_value_series',
                hidden: off,
            },
            {
                name: 'bigValueMode',
                type: 'select',
                options: options('chart_stat', ['current', 'sum', 'min', 'max', 'avg']),
                default: 'current',
                label: 'chart_big_value_mode',
                hidden: off,
            },
            slider('bigValueSize', 'chart_big_value_size', 10, 80, 26, { hidden: off }),
            color('bigValueColor', 'chart_big_value_color', undefined, {
                tooltip: 'chart_big_value_color_tooltip',
                hidden: off,
            }),
        ],
    };
}

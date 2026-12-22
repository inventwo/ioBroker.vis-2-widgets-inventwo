import { styled } from '@mui/material/styles';
import type { SxProps } from '@mui/material';
import {
    Table,
    TableRow,
    TableCell,
    TableContainer,
    TableHead,
    TableBody,
    Paper,
    TableSortLabel,
    ClickAwayListener,
    Checkbox,
    List,
    ListItem,
    ListItemText,
    IconButton,
    Button,
    Box,
    Divider,
    Typography,
    TablePagination,
} from '@mui/material';
import { tableCellClasses } from '@mui/material/TableCell';
import { tableRowClasses } from '@mui/material/TableRow';
import FilterListIcon from '@mui/icons-material/FilterList';
import { I18n } from '@iobroker/gui-components';
import InventwoGeneric from './InventwoGeneric';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetState, VisRxWidgetProps } from '@iobroker/types-vis-2';
import React from 'react';
import { createDocsLinkField } from './utils/docLinkField';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import type { DesignSpec } from './utils/designPresets/designFields';

interface SortCriterion {
    key: string;
    order: 'asc' | 'desc';
}

interface TableRxData {
    oid: null | string;
    countColumns: number;
    maxRows: number;
    pagination: boolean;
    rowsPerPage: number;
    paginationHeight: number | string;
    showHead: boolean;
    defaultSortColumn: string;
    defaultSortOrder: 'asc' | 'desc';
    multiSort: boolean;
    countDefaultSortColumns: number;
    [key: `defaultSortKey${number}`]: string;
    [key: `defaultSortDir${number}`]: 'asc' | 'desc';
    headerHeight: number | string;
    backgroundHeader: string;
    headerBorderWidth: number | string;
    headerBorderColor: string;
    rowBorderWidth: string | number;
    rowBorderColor: string;
    backgroundOddRow: string;
    backgroundEvenRow: string;
    columnHeight: string | number;
    [key: `columnTitleAlign${number}`]: React.CSSProperties['textAlign'];
    [key: `columnWidth${number}`]: string | number;
    [key: `columnTitle${number}`]: string | number;
    [key: `columnKey${number}`]: string | number;
    [key: `columnPrefix${number}`]: string;
    [key: `columnSuffix${number}`]: string;
    [key: `columnPlaceholder${number}`]: string;
    [key: `columnValueFormat${number}`]: 'text' | 'number' | 'datetime' | 'image' | 'ip' | 'boolean' | 'url';
    [key: `columnUrlTarget${number}`]: '_self' | '_blank' | '_parent' | '_top';
    [key: `columnBooleanCheckedColor${number}`]: string;
    [key: `columnBooleanUncheckedColor${number}`]: string;
    [key: `columnNumberDecimals${number}`]: number;
    [key: `columnDecimalSeparator${number}`]: string;
    [key: `columnThousandSeparator${number}`]: string;
    [key: `columnDatetimeFormat${number}`]: 'datetime' | 'date' | 'time';
    [key: `columnContentAlign${number}`]: React.CSSProperties['textAlign'];
    [key: `columnDatetimeFormatCustom${number}`]: string;
    [key: `sortable${number}`]: boolean;
    [key: `columnHidden${number}`]: boolean;
    [key: `columnFilterable${number}`]: boolean;
    [key: `columnFormula${number}`]: string;
    stickyHeader: boolean;
    showSumRow: boolean;
    countRowConditions: number;
    [key: `rowConditionKey${number}`]: string;
    [key: `rowConditionOperator${number}`]: '===' | '!=' | '>' | '<' | '>=' | '<=';
    [key: `rowConditionValue${number}`]: string;
    [key: `rowConditionColor${number}`]: string;
    [key: `rowConditionValueColor${number}`]: string;
    [key: `rowConditionColumnValueColor${number}`]: string;
    countCellConditions: number;
    [key: `cellConditionKey${number}`]: string;
    [key: `cellConditionOperator${number}`]: '===' | '!=' | '>' | '<' | '>=' | '<=';
    [key: `cellConditionValue${number}`]: string;
    [key: `cellConditionTarget${number}`]: string;
    [key: `cellConditionColor${number}`]: string;
    [key: `cellConditionBackground${number}`]: string;
}

interface TableWidgetState extends VisRxWidgetState {
    sortCriteria: SortCriterion[];
    filters: Record<string, string[]>;
    filterAnchorEl: HTMLElement | null;
    filterButtonRect: DOMRect | null;
    filterColumn: string | null;
    filterColumnAllValues: string[];
    filterColumnPendingValues: string[];
    parentHeight: number | null;
    page: number;
}

// ── Safe formula evaluator (no eval) ─────────────────────────────────────────
// Supports: +  -  *  /  %  **  ( )  numeric literals  JSON-key identifiers
// Identifiers are resolved against the current data row; unknown keys → NaN.

function tokenizeFormula(formula: string): string[] | null {
    const tokens: string[] = [];
    let i = 0;
    while (i < formula.length) {
        if (/\s/.test(formula[i])) {
            i++;
            continue;
        }
        // Number literal (integer or decimal)
        if (/\d/.test(formula[i]) || (formula[i] === '.' && /\d/.test(formula[i + 1] ?? ''))) {
            let num = '';
            while (i < formula.length && /[\d.]/.test(formula[i])) {
                num += formula[i++];
            }
            tokens.push(num);
            continue;
        }
        // Identifier (JSON key)
        if (/[a-zA-Z_$]/.test(formula[i])) {
            let id = '';
            while (i < formula.length && /[a-zA-Z0-9_$]/.test(formula[i])) {
                id += formula[i++];
            }
            tokens.push(id);
            continue;
        }
        // ** must be checked before *
        if (formula[i] === '*' && formula[i + 1] === '*') {
            tokens.push('**');
            i += 2;
            continue;
        }
        if ('+-*/%()'.includes(formula[i])) {
            tokens.push(formula[i++]);
            continue;
        }
        return null; // unknown character → invalid formula
    }
    return tokens;
}

function evaluateFormula(formula: string, row: Record<string, any>): number | null {
    if (!formula?.trim()) {
        return null;
    }
    const tokens = tokenizeFormula(formula.trim());
    if (!tokens) {
        return null;
    }

    let pos = 0;
    const peek = (): string | null => (pos < tokens.length ? tokens[pos] : null);
    const consume = (): string => tokens[pos++];

    function parsePrimary(): number {
        const t = peek();
        if (t === null) {
            return NaN;
        }
        if (t === '(') {
            consume();
            const v = parseAdditive();
            if (peek() === ')') {
                consume();
            }
            return v;
        }
        if (/^[\d.]+$/.test(t)) {
            consume();
            return parseFloat(t);
        }
        if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(t)) {
            consume();
            const val = row[t];
            return val !== undefined && val !== null && val !== '' ? Number(val) : NaN;
        }
        return NaN;
    }

    function parseUnary(): number {
        if (peek() === '-') {
            consume();
            return -parsePrimary();
        }
        if (peek() === '+') {
            consume();
            return parsePrimary();
        }
        return parsePrimary();
    }

    function parsePower(): number {
        const base = parseUnary();
        if (peek() === '**') {
            consume();
            return Math.pow(base, parsePower());
        }
        return base;
    }

    function parseMultiplicative(): number {
        let left = parsePower();
        while (peek() === '*' || peek() === '/' || peek() === '%') {
            const op = consume();
            const right = parsePower();
            if (op === '*') {
                left *= right;
            } else if (op === '/') {
                left = right !== 0 ? left / right : NaN;
            } else {
                left %= right;
            }
        }
        return left;
    }

    function parseAdditive(): number {
        let left = parseMultiplicative();
        while (peek() === '+' || peek() === '-') {
            const op = consume();
            const right = parseMultiplicative();
            left = op === '+' ? left + right : left - right;
        }
        return left;
    }

    try {
        const result = parseAdditive();
        return Number.isFinite(result) ? result : null;
    } catch {
        return null;
    }
}
// ─────────────────────────────────────────────────────────────────────────────

function ipToNumber(ip: string): number {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
        return 0;
    }
    return ((parts[0] * 256 + parts[1]) * 256 + parts[2]) * 256 + parts[3];
}

/**
 * Design attributes of the Table widget for design presets: sticky header, header/row colors and heights, lines,
 * corners, border and shadow. Never the datapoint, columns (their settings belong to the column content), sorting,
 * pagination, sum row or row color conditions.
 */
export const TABLE_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        common: ['stickyHeader'],
        attr_content_css_table: true,
        attr_group_css_border_radius: true,
        attr_group_css_border: true,
        attr_group_css_outer_shadow: true,
    },
};

/** Stable reference for the design preset field, which needs the widget info it is part of */
const getTableWidgetInfo = (): RxWidgetInfo => InventwoWidgetTable.getWidgetInfo();

export default class InventwoWidgetTable extends InventwoGeneric<TableRxData, TableWidgetState> {
    private wrapperRef = React.createRef<HTMLDivElement>();
    private resizeObserver: ResizeObserver | null = null;
    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplInventwoWidgetTable',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_table',
            visName: 'widget_table',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/table-widget.md') as any,
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'oid',
                        },
                        {
                            name: 'countColumns',
                            type: 'number',
                            default: 0,
                            label: 'count_columns',
                            hidden: 'data.countColumns > 0',
                        },
                        {
                            name: 'maxRows',
                            type: 'number',
                            min: 0,
                            step: 1,
                            default: 0,
                            label: 'max_rows',
                        },
                        {
                            name: 'showHead',
                            type: 'checkbox',
                            default: true,
                            label: 'show_head',
                        },
                        {
                            name: 'pagination',
                            type: 'checkbox',
                            default: false,
                            label: 'pagination',
                        },
                        {
                            name: 'rowsPerPage',
                            type: 'number',
                            min: 1,
                            step: 1,
                            default: 10,
                            label: 'rows_per_page',
                            hidden: '!data.pagination',
                        },
                        {
                            name: 'stickyHeader',
                            type: 'checkbox',
                            default: false,
                            label: 'sticky_header',
                        },
                        {
                            name: 'showSumRow',
                            type: 'checkbox',
                            default: false,
                            label: 'show_sum_row',
                        },
                    ],
                },
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getTableWidgetInfo) as any,
                },
                {
                    name: 'attr_group_design_presets',
                    label: 'attr_group_design_presets',
                    fields: [
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_design_presets_help_generic',
                        },
                        createDesignPresetField(getTableWidgetInfo, TABLE_DESIGN_SPEC) as any,
                    ],
                },

                {
                    name: 'attr_group_sorting',
                    label: 'attr_group_sorting',
                    fields: [
                        {
                            name: 'defaultSortColumn',
                            type: 'text',
                            label: 'default_sort_column',
                            tooltip: 'tooltip_default_sort_column',
                            hidden: 'data.multiSort && data.countDefaultSortColumns > 0',
                        },
                        {
                            name: 'defaultSortOrder',
                            type: 'select',
                            options: [
                                { value: 'asc', label: 'ascending' },
                                { value: 'desc', label: 'descending' },
                            ],
                            default: 'asc',
                            label: 'default_sort_order',
                            hidden: 'data.multiSort && data.countDefaultSortColumns > 0',
                        },
                        {
                            name: 'multiSort',
                            type: 'checkbox',
                            default: false,
                            label: 'multi_sort',
                            tooltip: 'tooltip_multi_sort',
                        },
                        {
                            name: 'countDefaultSortColumns',
                            type: 'number',
                            min: 0,
                            step: 1,
                            default: 0,
                            label: 'count_default_sort_columns',
                            hidden: '!data.multiSort',
                        },
                    ],
                },

                {
                    name: 'countDefaultSortColumns',
                    indexFrom: 1,
                    indexTo: 'countDefaultSortColumns',
                    label: 'attr_group_default_sort_column',
                    fields: [
                        {
                            name: 'defaultSortKey',
                            type: 'text',
                            label: 'default_sort_key',
                            tooltip: 'tooltip_default_sort_column',
                        },
                        {
                            name: 'defaultSortDir',
                            type: 'select',
                            options: [
                                { value: 'asc', label: 'ascending' },
                                { value: 'desc', label: 'descending' },
                            ],
                            default: 'asc',
                            label: 'default_sort_dir',
                        },
                    ],
                },

                {
                    name: 'countColumns',
                    indexFrom: 1,
                    indexTo: 'countColumns',
                    label: 'attr_group_columns',
                    fields: [
                        {
                            name: 'columnHidden',
                            type: 'checkbox',
                            default: false,
                            label: 'column_hidden',
                        },
                        {
                            name: 'columnKey',
                            type: 'text',
                            label: 'key',
                        },
                        {
                            name: 'columnFormula',
                            type: 'text',
                            label: 'column_formula',
                            tooltip: 'tooltip_column_formula',
                        },
                        {
                            name: 'columnTitle',
                            type: 'text',
                            label: 'title',
                        },
                        {
                            name: 'columnWidth',
                            type: 'slider',
                            min: 0,
                            max: 200,
                            step: 1,
                            default: 0,
                            label: 'width',
                        },
                        {
                            name: 'columnPrefix',
                            type: 'text',
                            label: 'prefix',
                        },
                        {
                            name: 'columnSuffix',
                            type: 'text',
                            label: 'suffix',
                        },
                        {
                            name: 'columnPlaceholder',
                            type: 'text',
                            label: 'placeholder',
                        },
                        {
                            name: 'columnTitleAlign',
                            type: 'select',
                            options: [
                                { value: 'left', label: 'left' },
                                { value: 'center', label: 'center' },
                                { value: 'right', label: 'right' },
                            ],
                            default: 'center',
                            label: 'title_align',
                        },
                        {
                            name: 'columnContentAlign',
                            type: 'select',
                            options: [
                                { value: 'left', label: 'left' },
                                { value: 'center', label: 'center' },
                                { value: 'right', label: 'right' },
                            ],
                            default: 'left',
                            label: 'content_align',
                        },
                        {
                            name: 'columnValueFormat',
                            type: 'select',
                            options: [
                                { value: 'text', label: 'Text' },
                                { value: 'number', label: 'Number' },
                                { value: 'boolean', label: 'boolean' },
                                { value: 'datetime', label: 'datetime' },
                                { value: 'image', label: 'image' },
                                { value: 'ip', label: 'ip_address' },
                                { value: 'url', label: 'url' },
                            ],
                            default: 'text',
                            label: 'format',
                        },
                        {
                            name: 'columnUrlTarget',
                            type: 'select',
                            options: [
                                { value: '_blank', label: 'new_tab' },
                                { value: '_self', label: 'same_tab' },
                                { value: '_parent', label: 'parent_frame' },
                                { value: '_top', label: 'top_frame' },
                            ],
                            default: '_blank',
                            label: 'url_target',
                            hidden: 'data["columnValueFormat" + index] != "url"',
                        },
                        {
                            name: 'columnBooleanCheckedColor',
                            type: 'color',
                            label: 'boolean_checked_color',
                            hidden: 'data["columnValueFormat" + index] != "boolean"',
                        },
                        {
                            name: 'columnBooleanUncheckedColor',
                            type: 'color',
                            label: 'boolean_unchecked_color',
                            hidden: 'data["columnValueFormat" + index] != "boolean"',
                        },
                        {
                            name: 'columnNumberDecimals',
                            type: 'number',
                            label: 'decimals',
                            default: 0,
                            hidden: 'data["columnValueFormat" + index] != "number"',
                        },
                        {
                            name: 'columnDecimalSeparator',
                            type: 'text',
                            label: 'decimal_separator',
                            tooltip: 'tooltip_decimal_separator',
                            hidden: 'data["columnValueFormat" + index] != "number"',
                        },
                        {
                            name: 'columnThousandSeparator',
                            type: 'text',
                            label: 'thousand_separator',
                            tooltip: 'tooltip_thousand_separator',
                            hidden: 'data["columnValueFormat" + index] != "number"',
                        },
                        {
                            name: 'columnDatetimeFormat',
                            type: 'select',
                            options: [
                                { value: 'datetime', label: 'Datetime' },
                                { value: 'date', label: 'Date' },
                                { value: 'time', label: 'Time' },
                                { value: 'custom', label: 'Custom' },
                            ],
                            default: 'datetime',
                            label: 'datetime_format',
                            hidden: 'data["columnValueFormat" + index] != "datetime"',
                        },
                        {
                            name: 'columnDatetimeFormatCustom',
                            type: 'text',
                            label: 'datetime_format_custom',
                            tooltip: 'tooltip_datetime_custom_format',
                            hidden: 'data["columnValueFormat" + index] != "datetime" || data["columnDatetimeFormat" + index] != "custom"',
                        },
                        {
                            name: 'sortable',
                            type: 'checkbox',
                            default: false,
                            label: 'sortable',
                        },
                        {
                            name: 'columnFilterable',
                            type: 'checkbox',
                            default: false,
                            label: 'column_filterable',
                        },
                    ],
                },
                {
                    name: 'attr_group_row_color_conditions',
                    label: 'attr_group_row_color_conditions',
                    fields: [
                        {
                            name: 'countRowConditions',
                            type: 'number',
                            default: 0,
                            label: 'count_row_color_conditions',
                        },
                    ],
                },
                {
                    name: 'countRowConditions',
                    indexFrom: 1,
                    indexTo: 'countRowConditions',
                    label: 'attr_group_row_color_condition',
                    fields: [
                        {
                            name: 'rowConditionKey',
                            type: 'text',
                            label: 'row_color_condition_key',
                        },
                        {
                            name: 'rowConditionOperator',
                            type: 'select',
                            options: [
                                { value: '===', label: 'equal' },
                                { value: '!=', label: 'not_equal' },
                                { value: '>', label: 'greater' },
                                { value: '<', label: 'lower' },
                                { value: '>=', label: 'greater_equal' },
                                { value: '<=', label: 'lower_equal' },
                            ],
                            default: '===',
                            label: 'comparison_operator',
                        },
                        {
                            name: 'rowConditionValue',
                            type: 'text',
                            label: 'row_color_condition_value',
                        },
                        {
                            name: 'rowConditionColor',
                            type: 'color',
                            label: 'row_color_condition_color',
                        },
                        {
                            name: 'rowConditionValueColor',
                            type: 'color',
                            label: 'row_color_condition_value_color',
                        },
                        {
                            name: 'rowConditionColumnValueColor',
                            type: 'color',
                            label: 'row_color_condition_column_value_color',
                        },
                    ],
                },
                {
                    name: 'attr_group_cell_color_conditions',
                    label: 'attr_group_cell_color_conditions',
                    fields: [
                        {
                            name: 'countCellConditions',
                            type: 'number',
                            default: 0,
                            label: 'count_cell_color_conditions',
                        },
                    ],
                },
                {
                    name: 'countCellConditions',
                    indexFrom: 1,
                    indexTo: 'countCellConditions',
                    label: 'attr_group_cell_color_condition',
                    fields: [
                        {
                            name: 'cellConditionKey',
                            type: 'text',
                            label: 'cell_color_condition_key',
                        },
                        {
                            name: 'cellConditionOperator',
                            type: 'select',
                            options: [
                                { value: '===', label: 'equal' },
                                { value: '!=', label: 'not_equal' },
                                { value: '>', label: 'greater' },
                                { value: '<', label: 'lower' },
                                { value: '>=', label: 'greater_equal' },
                                { value: '<=', label: 'lower_equal' },
                            ],
                            default: '===',
                            label: 'comparison_operator',
                        },
                        {
                            name: 'cellConditionValue',
                            type: 'text',
                            label: 'row_color_condition_value',
                        },
                        {
                            name: 'cellConditionTarget',
                            type: 'text',
                            label: 'cell_color_condition_target',
                            tooltip: 'tooltip_cell_color_condition_target',
                        },
                        {
                            name: 'cellConditionColor',
                            type: 'color',
                            label: 'cell_color_condition_color',
                        },
                        {
                            name: 'cellConditionBackground',
                            type: 'color',
                            label: 'cell_color_condition_background',
                        },
                    ],
                },
                {
                    name: 'attr_content_css_table',
                    label: 'attr_content_css_table',
                    fields: [
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_colors',
                        },
                        {
                            name: 'backgroundHeader',
                            type: 'color',
                            label: 'background_header',
                        },
                        {
                            name: 'backgroundOddRow',
                            type: 'color',
                            label: 'background_odd_row',
                        },
                        {
                            name: 'backgroundEvenRow',
                            type: 'color',
                            label: 'background_even_row',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_heights',
                        },
                        {
                            name: 'headerHeight',
                            type: 'slider',
                            min: 0,
                            max: 100,
                            step: 1,
                            default: 50,
                            label: 'header_height',
                        },
                        {
                            name: 'columnHeight',
                            type: 'slider',
                            min: 0,
                            max: 100,
                            step: 1,
                            default: 50,
                            label: 'column_height',
                        },
                        {
                            name: 'paginationHeight',
                            type: 'slider',
                            min: 0,
                            max: 100,
                            step: 1,
                            default: 52,
                            label: 'pagination_height',
                            hidden: '!data.pagination',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_row_border',
                        },
                        {
                            name: 'headerBorderWidth',
                            type: 'slider',
                            min: 0,
                            max: 10,
                            step: 1,
                            default: 1,
                            label: 'thickness_header',
                        },
                        {
                            name: 'headerBorderColor',
                            type: 'color',
                            label: 'color_header',
                            default: 'rgb(81, 81, 81)',
                        },
                        {
                            name: 'rowBorderWidth',
                            type: 'slider',
                            min: 0,
                            max: 10,
                            step: 1,
                            default: 1,
                            label: 'thickness',
                        },
                        {
                            name: 'rowBorderColor',
                            type: 'color',
                            label: 'color',
                            default: 'rgb(81, 81, 81)',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_border_radius',
                    label: 'attr_group_css_border_radius',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'borderRadiusStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetTable',
                            all: true,
                        },
                        {
                            name: 'borderRadiusTopLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 12,
                            label: 'top_left',
                            hidden: '!!data.borderRadiusStyleFromWidget',
                        },
                        {
                            name: 'borderRadiusTopRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'top_right',
                            hidden: '!!data.borderRadiusStyleFromWidget',
                        },
                        {
                            name: 'borderRadiusBottomRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 12,
                            label: 'bottom_right',
                            hidden: '!!data.borderRadiusStyleFromWidget',
                        },
                        {
                            name: 'borderRadiusBottomLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'bottom_left',
                            hidden: '!!data.borderRadiusStyleFromWidget',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_border',
                    label: 'attr_group_css_border',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'borderStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetTable',
                            all: true,
                        },
                        {
                            name: 'borderColor',
                            type: 'color',
                            label: 'border_color',
                        },
                        {
                            name: 'borderSizeTop',
                            type: 'slider',
                            min: 0,
                            max: 10,
                            step: 1,
                            default: 0,
                            label: 'size_top',
                            hidden: '!!data.borderStyleFromWidget',
                        },
                        {
                            name: 'borderSizeBottom',
                            type: 'slider',
                            min: 0,
                            max: 10,
                            step: 1,
                            default: 0,
                            label: 'size_bottom',
                            hidden: '!!data.borderStyleFromWidget',
                        },
                        {
                            name: 'borderSizeLeft',
                            type: 'slider',
                            min: 0,
                            max: 10,
                            step: 1,
                            default: 0,
                            label: 'size_left',
                            hidden: '!!data.borderStyleFromWidget',
                        },
                        {
                            name: 'borderSizeRight',
                            type: 'slider',
                            min: 0,
                            max: 10,
                            step: 1,
                            default: 0,
                            label: 'size_right',
                            hidden: '!!data.borderStyleFromWidget',
                        },
                        {
                            name: 'borderStyle',
                            type: 'select',
                            options: [
                                { value: 'none', label: 'none' },
                                { value: 'dashed', label: 'dashed' },
                                { value: 'dotted', label: 'dotted' },
                                { value: 'double', label: 'double' },
                                { value: 'groove', label: 'groove' },
                                { value: 'inset', label: 'inset' },
                                { value: 'outset', label: 'outset' },
                                { value: 'ridge', label: 'ridge' },
                                { value: 'solid', label: 'solid' },
                            ],
                            default: 'none',
                            label: 'border_style',
                            hidden: '!!data.borderStyleFromWidget',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_outer_shadow',
                    label: 'attr_group_css_outer_shadow',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'outerShadowStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetTable',
                            all: true,
                        },
                        {
                            name: 'outerShadowColor',
                            type: 'color',
                            label: 'outer_shadow_color',
                            default: 'rgb(0,0,0)',
                            hidden: '!!data.outerShadowStyleFromWidget',
                        },
                        {
                            name: 'outerShadowX',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'x_offset',
                            hidden: '!!data.outerShadowStyleFromWidget',
                        },
                        {
                            name: 'outerShadowY',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'y_offset',
                            hidden: '!!data.outerShadowStyleFromWidget',
                        },
                        {
                            name: 'outerShadowBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'blur',
                            hidden: '!!data.outerShadowStyleFromWidget',
                        },
                        {
                            name: 'outerShadowSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 1,
                            label: 'size',
                            hidden: '!!data.outerShadowStyleFromWidget',
                        },
                    ],
                },
            ],
            visDefaultStyle: {
                width: 400,
                'overflow-x': 'visible',
                'overflow-y': 'visible',
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-table.png',
            visOrder: 8,
        };
    }

    static getI18nPrefix(): string {
        return 'vis_2_widgets_inventwo_';
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetTable.getWidgetInfo();
    }

    buildDefaultSortCriteria(): SortCriterion[] {
        const rxData = this.state.rxData;
        const countDefaultSortColumns = rxData.countDefaultSortColumns ?? 0;

        if (rxData.multiSort && countDefaultSortColumns > 0) {
            const criteria: SortCriterion[] = [];
            for (let i = 1; i <= countDefaultSortColumns; i++) {
                const key = rxData[`defaultSortKey${i}`];
                if (key) {
                    const dir: 'asc' | 'desc' = rxData[`defaultSortDir${i}`] === 'desc' ? 'desc' : 'asc';
                    criteria.push({ key: String(key), order: dir });
                }
            }
            return criteria;
        }

        if (rxData.defaultSortColumn) {
            return [{ key: rxData.defaultSortColumn, order: rxData.defaultSortOrder || 'asc' }];
        }

        return [];
    }

    componentDidMount(): void {
        super.componentDidMount?.();

        if (!this.state.sortCriteria?.length) {
            const criteria = this.buildDefaultSortCriteria();
            if (criteria.length) {
                this.setState({ sortCriteria: criteria });
            }
        }

        // Measure parent (VIS widget) height
        const parent = this.wrapperRef.current?.parentElement;
        if (parent) {
            this.setState({ parentHeight: parent.clientHeight });
            this.resizeObserver = new ResizeObserver(entries => {
                for (const entry of entries) {
                    this.setState({ parentHeight: entry.contentRect.height });
                }
            });
            this.resizeObserver.observe(parent);
        }
    }

    componentWillUnmount(): void {
        super.componentWillUnmount();
        this.resizeObserver?.disconnect();
    }

    componentDidUpdate(prevProps: VisRxWidgetProps, prevState: TableWidgetState & { rxData: TableRxData }): void {
        super.componentDidUpdate?.(prevProps, prevState);

        // Build a serialized key from all default-sort-relevant config fields
        const getDefaultSortConfigKey = (rxData: TableRxData): string => {
            const parts = [
                rxData.defaultSortColumn ?? '',
                rxData.defaultSortOrder ?? '',
                String(rxData.multiSort ?? false),
                String(rxData.countDefaultSortColumns ?? 0),
            ];
            for (let i = 1; i <= (rxData.countDefaultSortColumns ?? 0); i++) {
                parts.push(String(rxData[`defaultSortKey${i}`] ?? ''));
                parts.push(String(rxData[`defaultSortDir${i}`] ?? ''));
            }
            return parts.join('|');
        };

        if (getDefaultSortConfigKey(this.state.rxData) !== getDefaultSortConfigKey(prevState.rxData)) {
            this.setState({ sortCriteria: this.buildDefaultSortCriteria() });
        }
    }

    handleChangePage = (_event: unknown, newPage: number): void => {
        this.setState({ page: newPage });
    };

    handleRequestSort = (columnKey: string): void => {
        const multiSort = this.state.rxData.multiSort;
        const existing: SortCriterion[] = this.state.sortCriteria ?? [];
        const idx = existing.findIndex(c => c.key === columnKey);

        if (multiSort) {
            if (idx === -1) {
                // Not yet in criteria → append as ascending (lowest priority)
                this.setState({ sortCriteria: [...existing, { key: columnKey, order: 'asc' }] });
            } else if (existing[idx].order === 'asc') {
                // Ascending → toggle to descending
                const updated = [...existing];
                updated[idx] = { key: columnKey, order: 'desc' };
                this.setState({ sortCriteria: updated });
            } else {
                // Descending → remove from criteria
                this.setState({ sortCriteria: existing.filter((_, i) => i !== idx) });
            }
        } else {
            // Single-sort mode (legacy behavior)
            const currentEntry = existing.find(c => c.key === columnKey);
            const newOrder: 'asc' | 'desc' =
                existing.length === 1 && currentEntry ? (currentEntry.order === 'asc' ? 'desc' : 'asc') : 'asc';
            this.setState({ sortCriteria: [{ key: columnKey, order: newOrder }] });
        }
    };

    sortData = (
        data: Record<string, any>[],
        sortCriteria: SortCriterion[],
        columnFormats: Record<string, string> = {},
    ): Record<string, any>[] => {
        if (!sortCriteria || sortCriteria.length === 0) {
            return data;
        }
        return [...data].sort((a, b) => {
            for (const criterion of sortCriteria) {
                const aValue = a[criterion.key];
                const bValue = b[criterion.key];
                let comparison: number;
                if (aValue == null && bValue == null) {
                    comparison = 0;
                } else if (aValue == null) {
                    comparison = 1;
                } else if (bValue == null) {
                    comparison = -1;
                } else if (columnFormats[criterion.key] === 'ip') {
                    comparison = ipToNumber(String(aValue)) - ipToNumber(String(bValue));
                } else if (typeof aValue === 'number' && typeof bValue === 'number') {
                    comparison = aValue - bValue;
                } else if (typeof aValue === 'string' && typeof bValue === 'string') {
                    comparison = aValue.localeCompare(bValue);
                } else {
                    comparison = String(aValue).localeCompare(String(bValue));
                }
                if (comparison !== 0) {
                    return criterion.order === 'asc' ? comparison : -comparison;
                }
            }
            return 0;
        });
    };

    /** A numeric value is an index into the row keys (0-based), everything else is the key itself */
    static resolveRowKey(row: Record<string, any>, keyOrIndex: string): string | undefined {
        const key = String(keyOrIndex);
        const asNumber = Number(key);
        return !isNaN(asNumber) && key.trim() !== '' ? Object.keys(row)[asNumber] : key;
    }

    /** Compares numerically if both sides are numbers (and the operator is not an equality), else as strings */
    static matchesCondition(rawValue: unknown, operator: string, condValue: unknown): boolean {
        const numA = Number(rawValue);
        const numB = Number(condValue);
        const canCompareNumeric = !isNaN(numA) && !isNaN(numB) && operator !== '===' && operator !== '!=';
        const a = canCompareNumeric ? numA : String(rawValue);
        const b = canCompareNumeric ? numB : String(condValue);
        switch (operator) {
            case '===':
                return a === b;
            case '!=':
                return a !== b;
            case '>':
                return a > b;
            case '<':
                return a < b;
            case '>=':
                return a >= b;
            case '<=':
                return a <= b;
            default:
                return false;
        }
    }

    /**
     * Cell rules: every matching rule applies (a later rule overrides the same property of an earlier one).
     * Returns the colors per column key of the row.
     */
    getCellConditionColors = (row: Record<string, any>): Record<string, { color?: string; background?: string }> => {
        const result: Record<string, { color?: string; background?: string }> = {};
        const count = this.state.rxData.countCellConditions ?? 0;
        for (let i = 1; i <= count; i++) {
            const keyOrIndex = this.state.rxData[`cellConditionKey${i}`];
            const color = this.state.rxData[`cellConditionColor${i}`];
            const background = this.state.rxData[`cellConditionBackground${i}`];
            if (keyOrIndex === undefined || keyOrIndex === '' || (!color && !background)) {
                continue;
            }
            const testKey = InventwoWidgetTable.resolveRowKey(row, keyOrIndex);
            if (testKey === undefined) {
                continue;
            }
            const operator = this.state.rxData[`cellConditionOperator${i}`] ?? '===';
            const condValue = this.state.rxData[`cellConditionValue${i}`];
            if (!InventwoWidgetTable.matchesCondition(row[testKey], operator, condValue)) {
                continue;
            }
            const target = this.state.rxData[`cellConditionTarget${i}`];
            const targetKey =
                target === undefined || target === '' ? testKey : InventwoWidgetTable.resolveRowKey(row, target);
            if (targetKey === undefined) {
                continue;
            }
            result[targetKey] = {
                ...result[targetKey],
                ...(color ? { color } : {}),
                ...(background ? { background } : {}),
            };
        }
        return result;
    };

    /**
     * Row rules: every matching rule applies. For the same property (row color, row value color, value color of
     * one column) the first matching rule wins, so rules on one column can be ordered as thresholds.
     */
    getConditionColors = (
        row: Record<string, any>,
    ): { rowColor?: string; valueColor?: string; columnValueColors: Record<string, string> } => {
        const result: { rowColor?: string; valueColor?: string; columnValueColors: Record<string, string> } = {
            columnValueColors: {},
        };
        const count = this.state.rxData.countRowConditions ?? 0;
        for (let i = 1; i <= count; i++) {
            const keyOrIndex = this.state.rxData[`rowConditionKey${i}`];
            const rowColor = this.state.rxData[`rowConditionColor${i}`];
            const valueColor = this.state.rxData[`rowConditionValueColor${i}`];
            const columnValueColor = this.state.rxData[`rowConditionColumnValueColor${i}`];
            if (keyOrIndex === undefined || keyOrIndex === '' || (!rowColor && !valueColor && !columnValueColor)) {
                continue;
            }
            const condValue = this.state.rxData[`rowConditionValue${i}`];
            const resolvedKey = InventwoWidgetTable.resolveRowKey(row, keyOrIndex);
            const operator = this.state.rxData[`rowConditionOperator${i}`] ?? '===';
            const matches = InventwoWidgetTable.matchesCondition(row[resolvedKey as string], operator, condValue);
            if (resolvedKey !== undefined && matches) {
                result.rowColor ||= rowColor || undefined;
                result.valueColor ||= valueColor || undefined;
                if (columnValueColor) {
                    result.columnValueColors[resolvedKey] ||= columnValueColor;
                }
            }
        }
        return result;
    };

    openFilterMenu = (
        event: React.MouseEvent<HTMLElement>,
        columnKey: string,
        allData: Record<string, any>[],
    ): void => {
        const rect = event.currentTarget.getBoundingClientRect();
        const uniqueValues = Array.from(new Set(allData.map(row => String(row[columnKey] ?? '')))).sort();
        const currentFilter = this.state.filters?.[columnKey] ?? uniqueValues;
        this.setState({
            filterAnchorEl: event.currentTarget,
            filterButtonRect: rect,
            filterColumn: columnKey,
            filterColumnAllValues: uniqueValues,
            filterColumnPendingValues: currentFilter,
        });
    };

    closeFilterMenu = (): void => {
        this.setState({ filterAnchorEl: null, filterButtonRect: null, filterColumn: null });
    };

    applyFilter = (): void => {
        const { filterColumn, filterColumnPendingValues, filterColumnAllValues } = this.state;
        if (!filterColumn) {
            return;
        }
        const filters = { ...(this.state.filters ?? {}) };
        // If all values selected, remove filter (= no filter)
        if (filterColumnPendingValues.length === filterColumnAllValues.length) {
            delete filters[filterColumn];
        } else {
            filters[filterColumn] = filterColumnPendingValues;
        }
        this.setState({ filters, filterAnchorEl: null, filterColumn: null, page: 0 });
    };

    togglePendingValue = (value: string): void => {
        const current = this.state.filterColumnPendingValues;
        const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
        this.setState({ filterColumnPendingValues: next });
    };

    applyDataFilters = (data: Record<string, any>[]): Record<string, any>[] => {
        const filters = this.state.filters;
        if (!filters || Object.keys(filters).length === 0) {
            return data;
        }
        return data.filter(row =>
            Object.entries(filters).every(([key, allowed]) => allowed.includes(String(row[key] ?? ''))),
        );
    };

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const oid = this.state.rxData.oid;
        const value = this.getValue(oid);

        let json: null | Record<string, any>[] = null;

        if (value === undefined || value === null || value === '') {
            return <div>Keine Daten</div>;
        }
        try {
            json = JSON.parse(value);
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (e) {
            return <div>Invalides JSON</div>;
        }

        const unfilteredJson = json!;

        // Sort the data
        if (json && this.state.sortCriteria?.length) {
            const columnFormats: Record<string, string> = {};
            const colCount = this.state.rxData.countColumns ?? 0;
            const autoKeys = json.length > 0 ? Object.keys(json[0]) : [];
            for (let i = 1; i <= colCount; i++) {
                let key = this.state.rxData[`columnKey${i}`];
                if (!key) {
                    key = autoKeys[i - 1];
                }
                const fmt = this.state.rxData[`columnValueFormat${i}`];
                if (key && fmt) {
                    columnFormats[String(key)] = fmt;
                }
            }
            json = this.sortData(json, this.state.sortCriteria, columnFormats);
        }

        // Apply column filters
        if (json) {
            json = this.applyDataFilters(json);
        }

        const headers = [];
        const rows = [];

        const sortCriteria: SortCriterion[] = this.state.sortCriteria ?? [];
        const multiSort = this.state.rxData.multiSort;
        const showSortPriority = multiSort && sortCriteria.length > 1;

        const getSortDirection = (key: string): 'asc' | 'desc' => sortCriteria.find(c => c.key === key)?.order ?? 'asc';
        const getSortIndex = (key: string): number => sortCriteria.findIndex(c => c.key === key);

        const renderSortPriorityBadge = (key: string): React.JSX.Element | null => {
            if (!showSortPriority) {
                return null;
            }
            const idx = getSortIndex(key);
            if (idx === -1) {
                return null;
            }
            return (
                <Box
                    component="span"
                    sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        lineHeight: 1,
                        ml: 0.25,
                        backgroundColor: 'rgba(128,128,128,0.25)',
                        flexShrink: 0,
                    }}
                >
                    {idx + 1}
                </Box>
            );
        };

        const outerShadowStyle = this.getStyle(
            'outerShadowStyleFromWidget',
            this.groupAttrs.attr_group_css_outer_shadow,
        );
        const borderStyle = this.getStyle('borderStyleFromWidget', this.groupAttrs.attr_group_css_border);

        const StyledTableHeaderRow = styled(TableRow)(() => ({
            [`&.${tableRowClasses.root}`]: {
                height: this.valWithUnit(this.state.rxData.headerHeight),
            },
        }));

        const StyledTableHeaderCell = styled(TableCell)(() => ({
            [`&.${tableCellClasses.head}`]: {
                backgroundColor: this.state.rxData.backgroundHeader,
            },
            [`&.${tableCellClasses.root}`]: {
                paddingTop: 0,
                paddingBottom: 0,
                fontSize: this.state.rxStyle!['font-size'],
                color: this.state.rxStyle!.color,
                textShadow: this.state.rxStyle!['text-shadow'],
                fontFamily: this.state.rxStyle!['font-family'],
                fontStyle: this.state.rxStyle!['font-style'],
                fontVariant: this.state.rxStyle!['font-variant'],
                fontWeight: this.state.rxStyle!['font-weight'],
                lineHeight: this.state.rxStyle!['line-height'],
                letterSpacing: this.state.rxStyle!['letter-spacing'],
                wordSpacing: this.state.rxStyle!['word-spacing'],
                borderBottomWidth: this.state.rxData.headerBorderWidth,
                borderColor: this.state.rxData.headerBorderColor,
            },
        }));

        const StyledTableCell = styled(TableCell)(() => ({
            [`&.${tableCellClasses.root}`]: {
                paddingTop: 0,
                paddingBottom: 0,
                fontSize: this.state.rxStyle!['font-size'],
                color: this.state.rxStyle!.color,
                textShadow: this.state.rxStyle!['text-shadow'],
                fontFamily: this.state.rxStyle!['font-family'],
                fontStyle: this.state.rxStyle!['font-style'],
                fontVariant: this.state.rxStyle!['font-variant'],
                fontWeight: this.state.rxStyle!['font-weight'],
                lineHeight: this.state.rxStyle!['line-height'],
                letterSpacing: this.state.rxStyle!['letter-spacing'],
                wordSpacing: this.state.rxStyle!['word-spacing'],
                borderBottomWidth: this.state.rxData.rowBorderWidth,
                borderColor: this.state.rxData.rowBorderColor,
            },
        }));

        const StyledSumRowTableCell = styled(StyledTableCell)(() => ({
            [`&.${tableCellClasses.root}`]: {
                borderBottomStyle: 'double',
                borderBottomWidth: '3px',
                borderBottomColor: this.state.rxData.rowBorderColor || 'currentColor',
            },
        }));

        const StyledTableRow = styled(TableRow)(() => ({
            '&:nth-of-type(odd)': {
                backgroundColor: this.state.rxData.backgroundOddRow,
            },
            '&:nth-of-type(even)': {
                backgroundColor: this.state.rxData.backgroundEvenRow,
            },
            [`&.${tableRowClasses.root}`]: {
                height: this.valWithUnit(this.state.rxData.columnHeight),
            },
        }));

        const renderFilterButton = (colKey: string): React.JSX.Element => {
            const isActive = !!this.state.filters?.[colKey];
            return (
                <IconButton
                    size="small"
                    onClick={e => {
                        e.stopPropagation();
                        this.openFilterMenu(e, colKey, unfilteredJson);
                    }}
                    sx={{ padding: '2px', color: isActive ? 'primary.main' : 'inherit', opacity: isActive ? 1 : 0.4 }}
                >
                    <FilterListIcon fontSize="small" />
                </IconButton>
            );
        };

        const countColumns = this.state.rxData.countColumns;
        const hasData = json !== null && json.length > 0;
        const sourceJson = unfilteredJson.length > 0 ? unfilteredJson : hasData ? json! : [];
        const sourceKeys = sourceJson.length > 0 ? Object.keys(sourceJson[0]) : [];

        if (countColumns === 0) {
            if (sourceJson.length > 0) {
                sourceKeys.forEach((h, index) => {
                    headers.push(
                        <StyledTableHeaderCell key={index}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <TableSortLabel
                                    active={getSortIndex(h) !== -1}
                                    direction={getSortDirection(h)}
                                    onClick={() => this.handleRequestSort(h)}
                                >
                                    {h}
                                </TableSortLabel>
                                {renderSortPriorityBadge(h)}
                            </Box>
                        </StyledTableHeaderCell>,
                    );
                });
            }
        } else {
            for (let i = 1; i <= countColumns; i++) {
                if (this.state.rxData[`columnHidden${i}`]) {
                    continue;
                }

                let columnTitle = this.state.rxData[`columnTitle${i}`];

                if (columnTitle === null) {
                    columnTitle = sourceKeys[i - 1] ?? null;
                }

                let columnKey = this.state.rxData[`columnKey${i}`];
                if (!columnKey) {
                    columnKey = sourceKeys[i - 1] ?? '';
                }

                const isSortable = this.state.rxData[`sortable${i}`];

                const styles: SxProps = {
                    textAlign: this.state.rxData[`columnTitleAlign${i}`],
                };
                if (this.state.rxData[`columnWidth${i}`]) {
                    styles.width = this.valWithUnit(this.state.rxData[`columnWidth${i}`]);
                    styles.overflow = 'hidden';
                }

                headers.push(
                    <StyledTableHeaderCell
                        key={i}
                        sx={styles}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: this.state.rxData[`columnTitleAlign${i}`] ?? 'left',
                            }}
                        >
                            {isSortable ? (
                                <>
                                    <TableSortLabel
                                        active={getSortIndex(String(columnKey)) !== -1}
                                        direction={getSortDirection(String(columnKey))}
                                        onClick={() => this.handleRequestSort(String(columnKey))}
                                    >
                                        {columnTitle}
                                    </TableSortLabel>
                                    {renderSortPriorityBadge(String(columnKey))}
                                </>
                            ) : (
                                <span>{columnTitle}</span>
                            )}
                            {this.state.rxData[`columnFilterable${i}`] ? renderFilterButton(String(columnKey)) : null}
                        </Box>
                    </StyledTableHeaderCell>,
                );
            }
        }

        let paginationControl: React.JSX.Element | null = null;

        if (hasData) {
            let maxRows = Number(this.state.rxData.maxRows) || 0;
            if (maxRows <= 0) {
                maxRows = json!.length;
            } else {
                maxRows = Math.min(maxRows, json!.length);
            }

            const cappedData = json!.slice(0, maxRows);
            const paginationEnabled = this.state.rxData.pagination;
            const rowsPerPageRaw = Number(this.state.rxData.rowsPerPage);
            const rowsPerPage = rowsPerPageRaw > 0 ? rowsPerPageRaw : 10;
            const totalPages = paginationEnabled ? Math.max(1, Math.ceil(cappedData.length / rowsPerPage)) : 1;
            const currentPage = paginationEnabled ? Math.min(this.state.page ?? 0, totalPages - 1) : 0;
            const pageData = paginationEnabled
                ? cappedData.slice(currentPage * rowsPerPage, currentPage * rowsPerPage + rowsPerPage)
                : cappedData;

            if (paginationEnabled) {
                const paginationHeight = this.valWithUnit(this.state.rxData.paginationHeight ?? 52);
                paginationControl = (
                    <TablePagination
                        component="div"
                        count={cappedData.length}
                        page={currentPage}
                        onPageChange={this.handleChangePage}
                        rowsPerPage={rowsPerPage}
                        rowsPerPageOptions={[]}
                        labelDisplayedRows={({ from, to, count }) =>
                            `${from}–${to} ${I18n.t('vis_2_widgets_inventwo_pagination_of')} ${count}`
                        }
                        sx={{
                            flexShrink: 0,
                            color: 'inherit',
                            background: this.state.rxData.backgroundHeader,
                            minHeight: paginationHeight,
                            height: paginationHeight,
                            overflow: 'hidden',
                            '& .MuiTablePagination-toolbar': {
                                minHeight: paginationHeight,
                                height: paginationHeight,
                                overflow: 'hidden',
                                paddingTop: 0,
                                paddingBottom: 0,
                            },
                            '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                                margin: 0,
                            },
                            '& .MuiTablePagination-actions': {
                                overflow: 'hidden',
                            },
                        }}
                    />
                );
            }

            for (let index = 0; index < pageData.length; index++) {
                const r = pageData[index];
                const columns = [];
                const { rowColor, valueColor, columnValueColors } = this.getConditionColors(r);
                const cellColors = this.getCellConditionColors(r);

                const isSumRow = this.state.rxData.showSumRow && index === pageData.length - 2;
                const SumAwareTableCell = isSumRow ? StyledSumRowTableCell : StyledTableCell;

                if (countColumns === 0) {
                    const rowKeys = Object.keys(r);
                    Object.values(r).forEach((v, indexCol: number) => {
                        if (typeof v === 'object' && v !== null) {
                            v = JSON.stringify(v);
                        }
                        v = <span dangerouslySetInnerHTML={{ __html: v as string }}></span>;
                        const cellColor = cellColors[rowKeys[indexCol]];
                        columns.push(
                            <SumAwareTableCell
                                key={`${index}_${indexCol}`}
                                sx={
                                    cellColor
                                        ? {
                                              ...(cellColor.color ? { color: `${cellColor.color} !important` } : {}),
                                              ...(cellColor.background
                                                  ? { background: `${cellColor.background} !important` }
                                                  : {}),
                                          }
                                        : undefined
                                }
                            >
                                {v}
                            </SumAwareTableCell>,
                        );
                    });
                } else {
                    for (let i = 1; i <= countColumns; i++) {
                        if (this.state.rxData[`columnHidden${i}`]) {
                            continue;
                        }

                        let columnKey = this.state.rxData[`columnKey${i}`];
                        const columnPrefix = this.state.rxData[`columnPrefix${i}`];
                        const columnSuffix = this.state.rxData[`columnSuffix${i}`];
                        const columnPlaceholder = this.state.rxData[`columnPlaceholder${i}`];
                        const columnFormat = this.state.rxData[`columnValueFormat${i}`];
                        if (!columnKey) {
                            columnKey = sourceKeys[i - 1] ?? '';
                        }
                        let columnValue = r[columnKey];
                        const columnFormula = this.state.rxData[`columnFormula${i}`];
                        if (columnFormula) {
                            const formulaResult = evaluateFormula(columnFormula, r);
                            if (formulaResult !== null) {
                                columnValue = formulaResult;
                            }
                        }
                        if ((columnValue === null || columnValue === '') && columnPlaceholder) {
                            columnValue = columnPlaceholder;
                        } else if (columnFormat === 'number') {
                            const decimals = this.state.rxData[`columnNumberDecimals${i}`] ?? 0;
                            const decimalSep = this.state.rxData[`columnDecimalSeparator${i}`];
                            const thousandSep = this.state.rxData[`columnThousandSeparator${i}`];
                            const hasCustomSep = decimalSep !== undefined && decimalSep !== null && decimalSep !== '';
                            const hasThousandSep = thousandSep !== undefined && thousandSep !== null;
                            if (hasCustomSep || hasThousandSep) {
                                const fixedStr = Number(columnValue).toFixed(decimals);
                                const parts = fixedStr.split('.');
                                if (hasThousandSep && thousandSep !== '') {
                                    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep);
                                }
                                const sep = hasCustomSep ? decimalSep : '.';
                                columnValue = decimals > 0 ? parts.join(sep) : parts[0];
                            } else {
                                const formatter = new Intl.NumberFormat(navigator.language, {
                                    minimumFractionDigits: decimals,
                                    maximumFractionDigits: decimals,
                                });
                                columnValue = formatter.format(columnValue);
                            }
                        } else if (columnFormat === 'datetime') {
                            if (columnValue) {
                                const datetimeFormat = this.state.rxData[`columnDatetimeFormat${i}`];
                                if (datetimeFormat === 'datetime') {
                                    columnValue = new Date(columnValue).toLocaleString();
                                } else if (datetimeFormat === 'date') {
                                    columnValue = new Date(columnValue).toLocaleDateString();
                                } else if (datetimeFormat === 'time') {
                                    columnValue = new Date(columnValue).toLocaleTimeString();
                                } else if (datetimeFormat === 'custom') {
                                    columnValue = this.formatDate(
                                        columnValue,
                                        this.state.rxData[`columnDatetimeFormatCustom${i}`] ?? '',
                                    );
                                }
                            }
                        } else if (columnFormat === 'boolean') {
                            const boolVal =
                                columnValue === true ||
                                columnValue === 1 ||
                                String(columnValue).toLowerCase() === 'true' ||
                                columnValue === '1';
                            const checkedColor = this.state.rxData[`columnBooleanCheckedColor${i}`];
                            const uncheckedColor = this.state.rxData[`columnBooleanUncheckedColor${i}`];
                            columnValue = (
                                <Checkbox
                                    checked={boolVal}
                                    tabIndex={-1}
                                    sx={{
                                        pointerEvents: 'none',
                                        padding: 0,
                                        ...(uncheckedColor ? { color: uncheckedColor } : {}),
                                        ...(checkedColor ? { '&.Mui-checked': { color: checkedColor } } : {}),
                                    }}
                                />
                            );
                        } else if (columnFormat == 'image') {
                            let columnWidth = this.state.rxData[`columnWidth${i}`];
                            if (!columnWidth || columnWidth === 0) {
                                columnWidth = '100%';
                            } else {
                                columnWidth = this.valWithUnit(columnWidth);
                            }
                            columnValue = (
                                <img
                                    src={columnValue}
                                    style={{ width: columnWidth }}
                                    alt={columnValue}
                                />
                            );
                        } else if (columnFormat === 'url') {
                            const urlTarget = this.state.rxData[`columnUrlTarget${i}`] ?? '_blank';
                            const href = String(columnValue ?? '');
                            columnValue = href ? (
                                <a
                                    href={href}
                                    target={urlTarget}
                                    rel={urlTarget === '_blank' ? 'noopener noreferrer' : undefined}
                                    style={{ color: 'inherit' }}
                                    onClick={e => e.stopPropagation()}
                                >
                                    {href}
                                </a>
                            ) : null;
                        } else {
                            if (typeof columnValue === 'object' && columnValue !== null) {
                                columnValue = JSON.stringify(columnValue);
                            }
                            columnValue = <span dangerouslySetInnerHTML={{ __html: columnValue as string }}></span>;
                        }

                        const resolvedColumnKey = columnKey ? String(columnKey) : String(sourceKeys[i - 1] ?? '');
                        const columnValueColor = columnValueColors[resolvedColumnKey];
                        const styles: SxProps = {
                            textAlign: this.state.rxData[`columnContentAlign${i}`],
                            ...(valueColor ? { color: `${valueColor} !important` } : {}),
                            ...(columnValueColor ? { color: `${columnValueColor} !important` } : {}),
                        };
                        const cellColor = cellColors[resolvedColumnKey];
                        if (cellColor?.color) {
                            styles.color = `${cellColor.color} !important`;
                        }
                        if (cellColor?.background) {
                            styles.background = `${cellColor.background} !important`;
                        }
                        if (this.state.rxData[`columnWidth${i}`]) {
                            styles.width = this.valWithUnit(this.state.rxData[`columnWidth${i}`]);
                            styles.overflow = 'hidden';
                        }

                        columns.push(
                            <SumAwareTableCell
                                key={`${index}_${i}`}
                                sx={styles}
                            >
                                {columnPrefix}
                                {columnValue}
                                {columnSuffix}
                            </SumAwareTableCell>,
                        );
                    }
                }

                rows.push(
                    <StyledTableRow
                        key={index}
                        sx={{
                            '&:last-child td, &:last-child th': { border: 0 },
                            ...(rowColor ? { backgroundColor: `${rowColor} !important` } : {}),
                        }}
                    >
                        {columns}
                    </StyledTableRow>,
                );
            }
        } else {
            const visibleCount =
                countColumns > 0
                    ? Array.from({ length: countColumns }, (_, i) => i + 1).filter(
                          i => !this.state.rxData[`columnHidden${i}`],
                      ).length
                    : 1;
            rows.push(
                <StyledTableRow
                    key="no-data"
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                    <StyledTableCell
                        colSpan={Math.max(visibleCount, 1)}
                        sx={{ textAlign: 'center' }}
                    >
                        {I18n.t('vis_2_widgets_inventwo_no_data')}
                    </StyledTableCell>
                </StyledTableRow>,
            );
        }

        let shadow = '';
        if (outerShadowStyle.outerShadowColor) {
            shadow += `${outerShadowStyle.outerShadowX}px ${outerShadowStyle.outerShadowY}px ${outerShadowStyle.outerShadowBlur}px ${outerShadowStyle.outerShadowSize}px ${outerShadowStyle.outerShadowColor}`;
        }

        const borderRadiusStyle = this.getStyle(
            'borderRadiusStyleFromWidget',
            this.groupAttrs.attr_group_css_border_radius,
        );

        const { filterAnchorEl, filterButtonRect, filterColumn, filterColumnAllValues, filterColumnPendingValues } =
            this.state;
        const allSelected = filterColumnPendingValues?.length === filterColumnAllValues?.length;
        const stickyHeader = this.state.rxData.stickyHeader;
        // Calculate filter box position from stored rect (works even inside CSS-transformed containers)
        const FILTER_WIDTH = 220;
        const FILTER_MAX_HEIGHT = 350;

        // Position filter box relative to the outer wrapper div
        const wrapperRect = this.wrapperRef.current?.getBoundingClientRect();
        let filterLeft = filterButtonRect && wrapperRect ? filterButtonRect.left - wrapperRect.left : 0;
        const filterTop = filterButtonRect && wrapperRect ? filterButtonRect.bottom - wrapperRect.top : 0;
        if (filterButtonRect && wrapperRect && filterLeft + FILTER_WIDTH > wrapperRect.width) {
            filterLeft = Math.max(0, filterLeft + filterButtonRect.width - FILTER_WIDTH);
        }

        const filterBox =
            filterAnchorEl && filterButtonRect ? (
                <ClickAwayListener onClickAway={this.closeFilterMenu}>
                    <Paper
                        elevation={8}
                        style={{
                            position: 'absolute',
                            top: filterTop,
                            left: filterLeft,
                            zIndex: 9999,
                            width: FILTER_WIDTH,
                            maxHeight: FILTER_MAX_HEIGHT,
                            display: 'flex',
                            flexDirection: 'column',
                        }}
                    >
                        <Box sx={{ p: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <Typography
                                variant="caption"
                                sx={{ px: 1, fontWeight: 'bold' }}
                            >
                                {filterColumn}
                            </Typography>
                            <Divider sx={{ my: 0.5 }} />
                            <Box sx={{ display: 'flex', gap: 0.5, px: 1, pb: 0.5 }}>
                                <Button
                                    size="small"
                                    color="inherit"
                                    onClick={() =>
                                        this.setState({
                                            filterColumnPendingValues: filterColumnAllValues ?? [],
                                        })
                                    }
                                >
                                    Alle
                                </Button>
                                <Button
                                    size="small"
                                    color="inherit"
                                    onClick={() => this.setState({ filterColumnPendingValues: [] })}
                                >
                                    Keine
                                </Button>
                            </Box>
                            <Divider sx={{ mb: 0.5 }} />
                            <List
                                dense
                                disablePadding
                                sx={{ overflowY: 'auto', flex: 1 }}
                            >
                                <ListItem
                                    dense
                                    disablePadding
                                    sx={{ pl: 0.5 }}
                                >
                                    <Checkbox
                                        size="small"
                                        color="default"
                                        checked={allSelected}
                                        indeterminate={!allSelected && (filterColumnPendingValues?.length ?? 0) > 0}
                                        onChange={() =>
                                            this.setState({
                                                filterColumnPendingValues: allSelected
                                                    ? []
                                                    : (filterColumnAllValues ?? []),
                                            })
                                        }
                                    />
                                    <ListItemText primary={<em>Alle auswählen</em>} />
                                </ListItem>
                                <Divider />
                                {(filterColumnAllValues ?? []).map(val => (
                                    <ListItem
                                        key={val}
                                        dense
                                        disablePadding
                                        sx={{ pl: 0.5 }}
                                    >
                                        <Checkbox
                                            size="small"
                                            color="default"
                                            checked={filterColumnPendingValues?.includes(val) ?? false}
                                            onChange={() => this.togglePendingValue(val)}
                                        />
                                        <ListItemText primary={val === '' ? <em>(leer)</em> : val} />
                                    </ListItem>
                                ))}
                            </List>
                            <Divider sx={{ mt: 0.5 }} />
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1 }}>
                                <Button
                                    size="small"
                                    onClick={this.closeFilterMenu}
                                    color="inherit"
                                >
                                    Abbrechen
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="inherit"
                                    onClick={this.applyFilter}
                                >
                                    OK
                                </Button>
                            </Box>
                        </Box>
                    </Paper>
                </ClickAwayListener>
            ) : null;

        return (
            <div style={{ position: 'relative', height: '100%' }}>
                <div
                    ref={this.wrapperRef}
                    style={{
                        boxShadow: `${shadow}`,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: stickyHeader ? 'hidden' : 'auto',
                        height: stickyHeader ? '100%' : 'fit-content',
                        maxHeight: '100%',
                        width: 'fit-content',
                        minWidth: '100%',
                        borderColor: borderStyle.borderColor,
                        borderTopWidth: `${borderStyle.borderSizeTop}px`,
                        borderBottomWidth: `${borderStyle.borderSizeBottom}px`,
                        borderLeftWidth: `${borderStyle.borderSizeLeft}px`,
                        borderRightWidth: `${borderStyle.borderSizeRight}px`,
                        borderStyle: borderStyle.borderStyle,
                        borderRadius: `${borderRadiusStyle.borderRadiusTopLeft}px ${borderRadiusStyle.borderRadiusTopRight}px ${borderRadiusStyle.borderRadiusBottomRight}px ${borderRadiusStyle.borderRadiusBottomLeft}px`,
                    }}
                >
                    {(headers.length > 0 || rows.length > 0) && (
                        <TableContainer
                            component={Paper}
                            style={{
                                flex: stickyHeader ? '1 1 auto' : '0 0 auto',
                                minHeight: stickyHeader ? 0 : undefined,
                                overflow: stickyHeader ? 'auto' : 'visible',
                                background: 'transparent',
                                borderRadius: 0,
                            }}
                        >
                            <Table
                                stickyHeader={stickyHeader}
                                sx={{ tableLayout: 'fixed' }}
                            >
                                {this.state.rxData.showHead && (
                                    <TableHead>
                                        <StyledTableHeaderRow>{headers}</StyledTableHeaderRow>
                                    </TableHead>
                                )}
                                <TableBody>{rows}</TableBody>
                            </Table>
                        </TableContainer>
                    )}
                    {paginationControl}
                </div>
                {filterBox}
            </div>
        );
    }
}

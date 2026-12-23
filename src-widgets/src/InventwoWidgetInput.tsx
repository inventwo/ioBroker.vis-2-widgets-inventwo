import React from 'react';
import { IconButton, Popover } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { StaticDatePicker } from '@mui/x-date-pickers/StaticDatePicker';
import { StaticTimePicker } from '@mui/x-date-pickers/StaticTimePicker';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import { deDE, esES, frFR, itIT, nlNL, plPL, ptBR, ruRU, ukUA, zhCN } from '@mui/x-date-pickers/locales';
import { renderMultiSectionDigitalClockTimeView, renderTimeViewClock } from '@mui/x-date-pickers/timeViewRenderers';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import 'dayjs/locale/de';
import 'dayjs/locale/ru';
import 'dayjs/locale/pt';
import 'dayjs/locale/nl';
import 'dayjs/locale/fr';
import 'dayjs/locale/it';
import 'dayjs/locale/es';
import 'dayjs/locale/pl';
import 'dayjs/locale/uk';
import 'dayjs/locale/zh-cn';
import InventwoGeneric from './InventwoGeneric';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetState, VisRxWidgetProps } from '@iobroker/types-vis-2';
import { createDocsLinkField } from './utils/docLinkField';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import type { DesignSpec } from './utils/designPresets/designFields';
import { createLockFields } from './utils/lockFields';

type InputType = 'text' | 'number' | 'time' | 'date' | 'datetime';

interface InputRxData {
    oid: null | string;
    inputType: InputType;
    readOnly: boolean;
    title: string;
    placeholder: string;
    prefix: string;
    suffix: string;
    // text and number
    maxLength: number | string;
    // number
    min: number | string;
    max: number | string;
    step: number | string;
    decimals: number | string;
    stepButtons: 'none' | 'sides' | 'left' | 'right';
    // time, date, date and time
    timeValueFormat: 'hhmm' | 'hhmmss' | 'seconds' | 'timestamp';
    dateValueFormat: 'iso' | 'timestamp';
    dateTimeValueFormat: 'iso' | 'timestamp';
    showSeconds: boolean;
    timePickerStyle: 'columns' | 'clock';
    displayFormat: string;
    // design
    textAlign: 'left' | 'center' | 'right';
    fontSize: number;
    textColor: string;
    backgroundColor: string;
    highlightColor: string;
    borderColor: string;
    borderWidth: number;
    borderRadius: number;
    paddingHorizontal: number;
    affixColor: string;
    buttonColor: string;
    placeholderColor: string;
    titleFontSize: number;
    titleColor: string;
    titlePaddingTop: number;
    titlePaddingBottom: number;
    titlePaddingLeft: number;
    titlePaddingRight: number;
    shadowX: number;
    shadowY: number;
    shadowBlur: number;
    shadowSpread: number;
    shadowColor: string;
    widgetShadowX: number;
    widgetShadowY: number;
    widgetShadowBlur: number;
    widgetShadowSpread: number;
    widgetShadowColor: string;
    lockOid: string | null;
    lockInvert: boolean;
}

interface InputState extends VisRxWidgetState {
    /** Text while the user edits a text or number field; null if the field is not being edited */
    draft: string | null;
    focused: boolean;
    /** The date and time picker is open */
    pickerOpen: boolean;
    /** Written number that the datapoint has not delivered yet */
    pendingNumber: number | null;
}

/** vis-2 delivers new values with a delay; a written number counts as current for this long at most */
const PENDING_TIMEOUT_MS = 2000;

/** Date and time of a value: month 1-12, all fields are local time */
interface DateParts {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
}

/**
 * Design attributes of the Input widget for design presets: font, colors, border, corners, spacing, title styling and
 * shadows. Never the datapoint, type, limits, formats, texts, prefix or suffix.
 */
export const INPUT_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        attr_group_css_input: true,
    },
};

/** Stable reference for the design preset field, which needs the widget info it is part of */
const getInputWidgetInfo = (): RxWidgetInfo => InventwoWidgetInput.getWidgetInfo();

/** Language of the browser as dayjs locale and the matching texts of the picker (OK, Cancel, ...) */
function resolvePickerLocale(): { locale: string; localeText: any } {
    const lang = (navigator.language || 'en').toLowerCase();
    const base = lang.startsWith('zh') ? 'zh-cn' : lang.split('-')[0];
    const texts: Record<string, any> = {
        de: deDE,
        es: esES,
        fr: frFR,
        it: itIT,
        nl: nlNL,
        pl: plPL,
        pt: ptBR,
        ru: ruRU,
        uk: ukUA,
        'zh-cn': zhCN,
    };
    const known = texts[base];
    return {
        locale: known ? base : 'en',
        localeText: known?.components?.MuiLocalizationProvider?.defaultProps?.localeText,
    };
}

const pad = (n: number, len = 2): string => String(n).padStart(len, '0');

/** Default format of the displayed date and time */
function defaultDisplayFormat(type: InputType, seconds: boolean): string {
    const time = seconds ? 'hh:mm:ss' : 'hh:mm';
    if (type === 'time') {
        return time;
    }
    if (type === 'date') {
        return 'DD.MM.YYYY';
    }
    return `DD.MM.YYYY ${time}`;
}

function partsFromDate(date: Date): DateParts | null {
    if (Number.isNaN(date.getTime())) {
        return null;
    }
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
        hour: date.getHours(),
        minute: date.getMinutes(),
        second: date.getSeconds(),
    };
}

/** Datapoint value as text; objects are written as JSON instead of `[object Object]` */
function toText(value: unknown): string {
    if (typeof value === 'string') {
        return value;
    }
    if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
        return `${value}`;
    }
    return JSON.stringify(value) ?? '';
}

/** Reads a timestamp (number or numeric string, milliseconds) */
function partsFromTimestamp(raw: unknown): DateParts | null {
    const num = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN;
    if (!Number.isFinite(num)) {
        return null;
    }
    return partsFromDate(new Date(num));
}

const EMPTY_TIME = { hour: 0, minute: 0, second: 0 };

/** Parses the time part `HH:mm` or `HH:mm:ss`; returns null if the text is not a valid time */
function parseTime(text: string): { hour: number; minute: number; second: number } | null {
    const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(text.trim());
    if (!match) {
        return null;
    }
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    const second = match[3] ? Number(match[3]) : 0;
    if (hour > 23 || minute > 59 || second > 59) {
        return null;
    }
    return { hour, minute, second };
}

/** Parses `YYYY-MM-DD` with an optional time (`T` or space separated) */
function parseIso(text: string, withTime: boolean): DateParts | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](.*))?$/.exec(text.trim());
    if (!match) {
        return null;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) {
        return null;
    }
    let time = EMPTY_TIME;
    if (withTime && match[4]) {
        const parsed = parseTime(match[4]);
        if (!parsed) {
            return null;
        }
        time = parsed;
    }
    return { year, month, day, hour: time.hour, minute: time.minute, second: time.second };
}

/** Today at 00:00:00 */
function todayParts(): DateParts {
    return partsFromDate(new Date()) as DateParts;
}

/** Value of the datapoint -> date and time; null if empty or not readable */
export function readParts(raw: unknown, type: InputType, format: string): DateParts | null {
    if (raw === undefined || raw === null || raw === '') {
        return null;
    }
    if (type === 'time') {
        if (format === 'timestamp') {
            return partsFromTimestamp(raw);
        }
        if (format === 'seconds') {
            const seconds = Number(raw);
            if (!Number.isFinite(seconds) || seconds < 0) {
                return null;
            }
            const total = Math.floor(seconds) % 86400;
            return {
                ...todayParts(),
                hour: Math.floor(total / 3600),
                minute: Math.floor((total % 3600) / 60),
                second: total % 60,
            };
        }
        const time = parseTime(toText(raw));
        return time ? { ...todayParts(), ...time } : null;
    }
    if (format === 'timestamp') {
        return partsFromTimestamp(raw);
    }
    const parts = parseIso(toText(raw), type === 'datetime');
    if (parts) {
        return parts;
    }
    // be tolerant: other date strings the browser understands
    return partsFromDate(new Date(toText(raw)));
}

/** Date and time -> value for the datapoint; `previous` supplies the part a format does not contain */
export function writeParts(parts: DateParts, type: InputType, format: string, previous: unknown): string | number {
    if (type === 'time') {
        if (format === 'seconds') {
            return parts.hour * 3600 + parts.minute * 60 + parts.second;
        }
        if (format === 'timestamp') {
            // the date of the old value is kept, otherwise today
            const base = partsFromTimestamp(previous) || todayParts();
            return new Date(base.year, base.month - 1, base.day, parts.hour, parts.minute, parts.second).getTime();
        }
        const text = `${pad(parts.hour)}:${pad(parts.minute)}`;
        return format === 'hhmmss' ? `${text}:${pad(parts.second)}` : text;
    }
    if (type === 'date') {
        if (format === 'timestamp') {
            // the time of the old value is kept, otherwise midnight
            const base = partsFromTimestamp(previous) || { ...todayParts(), ...EMPTY_TIME };
            return new Date(parts.year, parts.month - 1, parts.day, base.hour, base.minute, base.second).getTime();
        }
        return `${pad(parts.year, 4)}-${pad(parts.month)}-${pad(parts.day)}`;
    }
    if (format === 'timestamp') {
        return new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second).getTime();
    }
    return `${pad(parts.year, 4)}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`;
}

function toNumber(value: unknown): number | null {
    if (value === undefined || value === null || value === '') {
        return null;
    }
    const num = typeof value === 'number' ? value : Number(toText(value).trim().replace(',', '.'));
    return Number.isFinite(num) ? num : null;
}

/** True for a light color given as `#rrggbb` */
function isLightColor(hex: string): boolean {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return r * 0.299 + g * 0.587 + b * 0.114 > 140;
}

export default class InventwoWidgetInput extends InventwoGeneric<InputRxData, InputState> {
    private inputRef = React.createRef<HTMLInputElement>();

    private boxRef = React.createRef<HTMLDivElement>();

    /** Escape was pressed: the following blur must not write the draft */
    private discardDraft = false;

    /** Start value of the open picker; kept while it is open, MUI does not allow it to change */
    private pickerStart: Dayjs | null = null;

    private pendingTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.state = {
            ...this.state,
            draft: null,
            focused: false,
            pickerOpen: false,
            pendingNumber: null,
        };
    }

    componentWillUnmount(): void {
        this.clearPendingTimer();
        super.componentWillUnmount();
    }

    onStateUpdated(id: string | null, state: ioBroker.State): void {
        const { pendingNumber } = this.state;
        if (pendingNumber !== null && id === this.state.rxData.oid && toNumber(state?.val) === pendingNumber) {
            this.clearPendingTimer();
            this.setState({ pendingNumber: null });
        }
    }

    private clearPendingTimer(): void {
        if (this.pendingTimer) {
            clearTimeout(this.pendingTimer);
            this.pendingTimer = null;
        }
    }

    /** The number of the datapoint, or the one just written */
    private getNumberValue(): unknown {
        return this.state.pendingNumber ?? this.getValue(this.state.rxData.oid);
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplInventwoWidgetInput',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_input',
            visName: 'widget_input',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/input-widget.md') as any,
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'oid',
                        },
                        {
                            name: 'inputType',
                            type: 'select',
                            options: [
                                { value: 'text', label: 'input_type_text' },
                                { value: 'number', label: 'input_type_number' },
                                { value: 'time', label: 'input_type_time' },
                                { value: 'date', label: 'input_type_date' },
                                { value: 'datetime', label: 'input_type_datetime' },
                            ],
                            default: 'text',
                            label: 'input_type',
                        },
                        ...(createLockFields() as any),
                        {
                            name: 'title',
                            type: 'text',
                            label: 'title',
                        },
                        {
                            name: 'placeholder',
                            type: 'text',
                            label: 'placeholder',
                        },
                        {
                            name: 'prefix',
                            type: 'text',
                            label: 'prefix',
                        },
                        {
                            name: 'suffix',
                            type: 'text',
                            label: 'suffix',
                        },
                    ],
                },
                {
                    name: 'attr_group_input_text_number',
                    label: 'attr_group_input_text_number',
                    hidden: 'data.inputType !== "text" && data.inputType !== "number"',
                    fields: [
                        {
                            name: 'maxLength',
                            type: 'number',
                            min: 0,
                            label: 'input_max_length',
                            tooltip: 'tooltip_input_max_length',
                        },
                        {
                            name: 'min',
                            type: 'text',
                            label: 'input_min',
                            hidden: 'data.inputType !== "number"',
                        },
                        {
                            name: 'max',
                            type: 'text',
                            label: 'input_max',
                            hidden: 'data.inputType !== "number"',
                        },
                        {
                            name: 'step',
                            type: 'text',
                            label: 'step',
                            hidden: 'data.inputType !== "number"',
                            tooltip: 'tooltip_input_step',
                        },
                        {
                            name: 'decimals',
                            type: 'number',
                            min: 0,
                            max: 10,
                            label: 'decimals',
                            hidden: 'data.inputType !== "number"',
                            tooltip: 'tooltip_input_decimals',
                        },
                        {
                            name: 'stepButtons',
                            type: 'select',
                            options: [
                                { value: 'none', label: 'input_step_buttons_none' },
                                { value: 'sides', label: 'input_step_buttons_sides' },
                                { value: 'left', label: 'input_step_buttons_left' },
                                { value: 'right', label: 'input_step_buttons_right' },
                            ],
                            default: 'none',
                            label: 'input_step_buttons',
                            hidden: 'data.inputType !== "number"',
                            tooltip: 'tooltip_input_step_buttons',
                        },
                    ],
                },
                {
                    name: 'attr_group_input_date_time',
                    label: 'attr_group_input_date_time',
                    hidden: 'data.inputType !== "time" && data.inputType !== "date" && data.inputType !== "datetime"',
                    fields: [
                        {
                            name: 'timeValueFormat',
                            type: 'select',
                            options: [
                                { value: 'hhmm', label: 'input_value_format_hhmm' },
                                { value: 'hhmmss', label: 'input_value_format_hhmmss' },
                                { value: 'seconds', label: 'input_value_format_seconds' },
                                { value: 'timestamp', label: 'input_value_format_timestamp' },
                            ],
                            default: 'hhmm',
                            label: 'input_value_format',
                            hidden: 'data.inputType !== "time"',
                        },
                        {
                            name: 'dateValueFormat',
                            type: 'select',
                            options: [
                                { value: 'iso', label: 'input_value_format_iso_date' },
                                { value: 'timestamp', label: 'input_value_format_timestamp' },
                            ],
                            default: 'iso',
                            label: 'input_value_format',
                            hidden: 'data.inputType !== "date"',
                        },
                        {
                            name: 'dateTimeValueFormat',
                            type: 'select',
                            options: [
                                { value: 'iso', label: 'input_value_format_iso_datetime' },
                                { value: 'timestamp', label: 'input_value_format_timestamp' },
                            ],
                            default: 'iso',
                            label: 'input_value_format',
                            hidden: 'data.inputType !== "datetime"',
                        },
                        {
                            name: 'timePickerStyle',
                            type: 'select',
                            options: [
                                { value: 'columns', label: 'input_time_picker_columns' },
                                { value: 'clock', label: 'input_time_picker_clock' },
                            ],
                            default: 'columns',
                            label: 'input_time_picker_style',
                            hidden: 'data.inputType === "date"',
                        },
                        {
                            name: 'showSeconds',
                            type: 'checkbox',
                            label: 'input_show_seconds',
                            default: false,
                            hidden: 'data.inputType === "date"',
                        },
                        {
                            name: 'displayFormat',
                            type: 'text',
                            label: 'input_display_format',
                            tooltip: 'tooltip_input_display_format',
                        },
                    ],
                },
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getInputWidgetInfo) as any,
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
                        createDesignPresetField(getInputWidgetInfo, INPUT_DESIGN_SPEC) as any,
                    ],
                },
                {
                    name: 'attr_group_css_input',
                    label: 'attr_group_css_input',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'inputFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetInput',
                            all: true,
                        },
                        {
                            name: 'textAlign',
                            type: 'select',
                            options: [
                                { value: 'left', label: 'left' },
                                { value: 'center', label: 'center' },
                                { value: 'right', label: 'right' },
                            ],
                            default: 'left',
                            label: 'text_align',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'fontSize',
                            type: 'slider',
                            min: 8,
                            max: 48,
                            step: 1,
                            default: 16,
                            label: 'font_size',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'textColor',
                            type: 'color',
                            label: 'text_color',
                            default: 'rgba(255, 255, 255, 1)',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'affixColor',
                            type: 'color',
                            label: 'input_affix_color',
                            default: 'rgba(180, 180, 180, 1)',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'buttonColor',
                            type: 'color',
                            label: 'input_button_color',
                            default: 'rgba(180, 180, 180, 1)',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'placeholderColor',
                            type: 'color',
                            label: 'input_placeholder_color',
                            default: 'rgba(130, 130, 130, 1)',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'backgroundColor',
                            type: 'color',
                            label: 'background',
                            default: 'rgba(50, 50, 50, 1)',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'highlightColor',
                            type: 'color',
                            label: 'highlight_color',
                            default: 'rgba(143, 164, 85, 1)',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'borderColor',
                            type: 'color',
                            label: 'border_color',
                            default: 'rgba(100, 100, 100, 1)',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'borderWidth',
                            type: 'slider',
                            min: 0,
                            max: 10,
                            step: 1,
                            default: 1,
                            label: 'border_width',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'borderRadius',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 4,
                            label: 'border_radius',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'paddingHorizontal',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 14,
                            label: 'input_padding_horizontal',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'titleFontSize',
                            type: 'slider',
                            min: 8,
                            max: 48,
                            step: 1,
                            default: 12,
                            label: 'title_font_size',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'titleColor',
                            type: 'color',
                            label: 'title_color',
                            default: 'rgba(180, 180, 180, 1)',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'titlePaddingTop',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'title_padding_top',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'titlePaddingBottom',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 4,
                            label: 'title_padding_bottom',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'titlePaddingLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'title_padding_left',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'titlePaddingRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'title_padding_right',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_input_shadow',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'shadowX',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'x_offset',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'shadowY',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'y_offset',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'shadowBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'blur',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'shadowSpread',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'spread',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'shadowColor',
                            type: 'color',
                            default: 'rgba(0, 0, 0, 0.5)',
                            label: 'shadow_color',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_widget_shadow',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'widgetShadowX',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'x_offset',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'widgetShadowY',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'y_offset',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'widgetShadowBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'blur',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'widgetShadowSpread',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'spread',
                            hidden: '!!data.inputFromWidget',
                        },
                        {
                            name: 'widgetShadowColor',
                            type: 'color',
                            default: 'rgba(0, 0, 0, 0.5)',
                            label: 'shadow_color',
                            hidden: '!!data.inputFromWidget',
                        },
                    ],
                },
            ],
            visDefaultStyle: {
                'overflow-x': 'visible',
                'overflow-y': 'visible',
                width: 300,
                height: 50,
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-input.png',
            visOrder: 12,
        };
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetInput.getWidgetInfo();
    }

    static getI18nPrefix(): string {
        return 'vis_2_widgets_inventwo_';
    }

    private getType(): InputType {
        const type = this.state.rxData.inputType;
        return type === 'number' || type === 'time' || type === 'date' || type === 'datetime' ? type : 'text';
    }

    private getValueFormat(type: InputType): string {
        const data = this.state.rxData;
        if (type === 'time') {
            return data.timeValueFormat || 'hhmm';
        }
        return (type === 'date' ? data.dateValueFormat : data.dateTimeValueFormat) || 'iso';
    }

    /** The value of the datapoint as text of a text or number field */
    private formatNumber(value: number): string {
        const decimals = toNumber(this.state.rxData.decimals);
        const fixed = decimals !== null && decimals >= 0 ? Math.min(10, Math.floor(decimals)) : undefined;
        try {
            return value.toLocaleString(navigator.language, {
                useGrouping: false,
                minimumFractionDigits: fixed ?? 0,
                maximumFractionDigits: fixed ?? 20,
            });
        } catch {
            return String(value);
        }
    }

    /** Text shown in a text or number field when it is not edited */
    private getPlainText(raw: unknown, type: InputType): string {
        if (raw === undefined || raw === null) {
            return '';
        }
        if (type === 'number') {
            const num = toNumber(raw);
            return num === null ? toText(raw) : this.formatNumber(num);
        }
        return toText(raw);
    }

    /** Text of a date and time field: the value in the display format */
    private getDateText(raw: unknown, type: InputType): string {
        const parts = readParts(raw, type, this.getValueFormat(type));
        if (!parts) {
            return raw === undefined || raw === null ? '' : toText(raw);
        }
        const format = this.state.rxData.displayFormat || defaultDisplayFormat(type, !!this.state.rxData.showSeconds);
        return this.formatDate(
            new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second),
            format,
        );
    }

    componentDidUpdate(prevProps: VisRxWidgetProps, prevState: InputState): void {
        super.componentDidUpdate?.(prevProps, prevState as any);
        // locked while typing or picking: drop the input, so it does not come back after unlocking
        if ((this.state.draft !== null || this.state.pickerOpen) && this.isLocked()) {
            this.setState({ draft: null, pickerOpen: false });
        }
    }

    /** Writes a value to the datapoint (not in edit mode, not for a read-only widget) */
    private write(value: string | number): void {
        const oid = this.state.rxData.oid;
        if (this.props.editMode || this.isLocked() || !this.validOid(oid) || !oid) {
            return;
        }
        this.props.context.setValue(oid, value);
    }

    /** Writes a number: limited to minimum and maximum, rounded to the decimals */
    private writeNumber(value: number): void {
        const oid = this.state.rxData.oid;
        let num = value;
        const min = toNumber(this.state.rxData.min);
        const max = toNumber(this.state.rxData.max);
        if (min !== null && num < min) {
            num = min;
        }
        if (max !== null && num > max) {
            num = max;
        }
        const decimals = toNumber(this.state.rxData.decimals);
        if (decimals !== null && decimals >= 0) {
            num = Number(num.toFixed(Math.min(10, Math.floor(decimals))));
        }
        if (toNumber(this.getNumberValue()) === num) {
            return;
        }
        this.loadOidType(oid);
        // a string datapoint gets the number as text (resolveFieldValue answers '' for string datapoints)
        this.write(this.resolveFieldValue('', false, oid) === '' ? String(num) : num);
        if (!this.props.editMode && !this.isLocked() && this.validOid(oid)) {
            this.clearPendingTimer();
            this.setState({ pendingNumber: num });
            this.pendingTimer = setTimeout(() => this.setState({ pendingNumber: null }), PENDING_TIMEOUT_MS);
        }
    }

    /** Plus and minus buttons: change the number by the step and write it at once */
    private onStepButton(direction: 1 | -1): void {
        const step = Math.abs(toNumber(this.state.rxData.step) || 1);
        const base = this.state.draft !== null ? toNumber(this.state.draft) : toNumber(this.getNumberValue());
        // avoid 0.1 + 0.2 = 0.30000000000000004
        this.setState({ draft: null });
        this.writeNumber(Number(((base ?? 0) + direction * step).toFixed(10)));
    }

    /** Takes the text of a text or number field over: checks it, writes it, ends editing */
    private commitDraft(): void {
        const draft = this.state.draft;
        if (draft === null) {
            return;
        }
        this.setState({ draft: null });
        const oid = this.state.rxData.oid;
        const type = this.getType();
        if (type === 'number') {
            const num = toNumber(draft);
            if (num !== null) {
                this.writeNumber(num);
            }
            return;
        }
        if (String(this.getValue(oid) ?? '') === draft) {
            return;
        }
        this.write(draft);
    }

    /** Arrow keys change a number by the step */
    private stepNumber(direction: 1 | -1): void {
        const step = toNumber(this.state.rxData.step) || 1;
        const base = this.state.draft !== null ? toNumber(this.state.draft) : toNumber(this.getNumberValue());
        const next = (base ?? 0) + direction * Math.abs(step);
        // avoid 0.1 + 0.2 = 0.30000000000000004
        const text = this.formatNumber(Number(next.toFixed(10)));
        this.setState({ draft: text });
    }

    /** Takes a text over that is entered in a number field: only digits, sign and decimal separator */
    private sanitizeNumberText(text: string): string {
        const min = toNumber(this.state.rxData.min);
        const allowNegative = min === null || min < 0;
        let result = text.replace(/[^0-9.,-]/g, '');
        result = result.replace(/(?!^)-/g, '');
        if (!allowNegative) {
            result = result.replace(/-/g, '');
        }
        return result;
    }

    /** Takes the date and time chosen in the picker over and writes it */
    private onPickerAccept(picked: Dayjs | null): void {
        this.setState({ pickerOpen: false });
        if (!picked || !picked.isValid()) {
            return;
        }
        const type = this.getType();
        const format = this.getValueFormat(type);
        const raw = this.getValue(this.state.rxData.oid);
        const previous = readParts(raw, type, format);
        const parts: DateParts = {
            year: picked.year(),
            month: picked.month() + 1,
            day: picked.date(),
            hour: picked.hour(),
            minute: picked.minute(),
            second: this.state.rxData.showSeconds ? picked.second() : 0,
        };
        if (type === 'date' && previous) {
            // a date keeps the time of the old value
            parts.hour = previous.hour;
            parts.minute = previous.minute;
            parts.second = previous.second;
        }
        const value = writeParts(parts, type, format, raw);
        if (value !== raw) {
            this.write(value);
        }
    }

    private getShadow(style: Record<string, any>): string | undefined {
        if (!style.shadowX && !style.shadowY && !style.shadowBlur && !style.shadowSpread) {
            return undefined;
        }
        return `${style.shadowX ?? 0}px ${style.shadowY ?? 0}px ${style.shadowBlur ?? 0}px ${style.shadowSpread ?? 0}px ${style.shadowColor ?? 'rgba(0,0,0,0.5)'}`;
    }

    /** The picker in a popup below the field, in the colors of the widget */
    private renderPicker(type: InputType, raw: unknown, style: Record<string, any>): React.JSX.Element {
        const data = this.state.rxData;
        const { locale, localeText } = resolvePickerLocale();
        const parts = readParts(raw, type, this.getValueFormat(type));
        this.pickerStart ||= dayjs(
            parts
                ? new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second)
                : new Date(),
        );
        const textColor = style.textColor ?? 'rgba(255,255,255,1)';
        const highlight = style.highlightColor ?? 'rgba(143,164,85,1)';
        const background = style.backgroundColor ?? 'rgba(50,50,50,1)';
        const seconds = !!data.showSeconds;

        // the popup needs an opaque base, otherwise a transparent field color lets the view shine through
        const textHex = this.convertRgbToHex(textColor);
        const lightText = !textHex || isLightColor(textHex);
        const base = lightText ? 'rgb(43,43,43)' : 'rgb(255,255,255)';
        const gradient = /gradient\(/i.test(background);
        const popupBackground = gradient
            ? `${background}, ${base}`
            : `linear-gradient(${background}, ${background}), ${base}`;
        // text on the highlight color: the field color if it is a solid color, otherwise the opaque base
        const solid = !gradient && !/(rgba|hsla)\([^)]*,\s*0?\.\d+\s*\)|\/|transparent/i.test(background);
        const selectedColor = solid ? background : base;

        const pickerSx = {
            background: 'transparent',
            backgroundImage: 'none',
            color: textColor,
            // the time-only picker is as wide as its columns or the dial, not as the 320 px of the calendar
            ...(type === 'time' ? { minWidth: 'auto', width: 'auto' } : {}),
            '& .MuiTypography-root, & .MuiPickersCalendarHeader-label, & .MuiDayCalendar-weekDayLabel, & .MuiPickerDay-root, & .MuiPickersArrowSwitcher-button, & .MuiPickersCalendarHeader-switchViewButton, & .MuiIconButton-root, & .MuiButton-root, & .MuiMultiSectionDigitalClockSection-item, & .MuiYearCalendar-button, & .MuiMonthCalendar-button, & .MuiClockNumber-root, & .MuiTabs-root .MuiTab-root':
                { color: textColor },
            '& .MuiDayCalendar-weekDayLabel': { color: style.affixColor ?? textColor },
            '& .MuiPickerDay-root.Mui-selected, & .MuiMultiSectionDigitalClockSection-item.Mui-selected, & .MuiYearCalendar-button.Mui-selected, & .MuiMonthCalendar-button.Mui-selected':
                {
                    background: highlight,
                    color: selectedColor,
                    '&:hover, &:focus': { background: highlight },
                },
            '& .MuiPickerDay-today:not(.Mui-selected)': { borderColor: highlight },
            '& .MuiMultiSectionDigitalClock-root, & .MuiMultiSectionDigitalClockSection-root, & .MuiDialogActions-root, & .MuiTabs-root':
                { borderColor: style.borderColor },
            '& .MuiPickerDay-root.Mui-disabled, & .MuiPickerDay-dayOutsideMonth': {
                color: style.affixColor ?? textColor,
            },
            '& .MuiPickersToolbar-root': { color: textColor },
            '& .MuiPickersToolbarText-root': { color: style.affixColor ?? textColor },
            '& .MuiPickersToolbar-root .MuiPickersToolbar-content .MuiPickersToolbarText-root[data-selected]': {
                color: highlight,
            },
            '& .MuiTabs-indicator': { background: highlight },
            '& .MuiClock-pin, & .MuiClockPointer-root, & .MuiClockPointer-thumb': {
                background: highlight,
                borderColor: highlight,
            },
            '& .MuiClock-clock': { background: 'rgba(128,128,128,0.2)' },
        };

        const clock = data.timePickerStyle === 'clock';
        const renderTime = clock ? renderTimeViewClock : renderMultiSectionDigitalClockTimeView;
        const viewRenderers: any = { hours: renderTime, minutes: renderTime, seconds: renderTime };

        const common = {
            // start value only: the picker keeps the choice itself until OK is pressed
            defaultValue: this.pickerStart,
            displayStaticWrapperAs: 'desktop' as const,
            onAccept: (picked: Dayjs | null) => this.onPickerAccept(picked),
            onClose: () => this.setState({ pickerOpen: false }),
            slotProps: {
                actionBar: { actions: ['cancel', 'accept'] as ('cancel' | 'accept')[] },
                // the dial shows the chosen time in the header, so it is clear which minute was hit
                toolbar: { hidden: !clock },
            },
            sx: pickerSx,
        };
        const timeViews: ('hours' | 'minutes' | 'seconds')[] = seconds
            ? ['hours', 'minutes', 'seconds']
            : ['hours', 'minutes'];

        let picker: React.JSX.Element;
        if (type === 'time') {
            picker = (
                <StaticTimePicker
                    {...common}
                    ampm={false}
                    views={timeViews}
                    viewRenderers={viewRenderers}
                />
            );
        } else if (type === 'date') {
            picker = <StaticDatePicker {...common} />;
        } else {
            picker = (
                <StaticDateTimePicker
                    {...common}
                    ampm={false}
                    views={['year', 'month', 'day', ...timeViews]}
                    viewRenderers={viewRenderers}
                    // the desktop look hides the tabs, without them there is no way to the time
                    slotProps={{ ...common.slotProps, tabs: { hidden: false } }}
                />
            );
        }

        return (
            <Popover
                open={this.state.pickerOpen}
                anchorEl={this.boxRef.current}
                onClose={() => this.setState({ pickerOpen: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                slotProps={{
                    paper: {
                        sx: {
                            background: popupBackground,
                            color: textColor,
                            borderRadius: `${style.borderRadius ?? 4}px`,
                            border: `${style.borderWidth ?? 1}px solid ${style.borderColor}`,
                            marginTop: '4px',
                            // scrolls on low screens, so OK stays reachable
                            overflowX: 'hidden',
                            overflowY: 'auto',
                        },
                    },
                }}
            >
                <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale={locale}
                    localeText={localeText}
                >
                    {picker}
                </LocalizationProvider>
            </Popover>
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const data = this.state.rxData;
        const oid = data.oid;
        const type = this.getType();
        const isDate = type === 'time' || type === 'date' || type === 'datetime';
        const raw = type === 'number' ? this.getNumberValue() : this.getValue(oid);
        this.loadOidType(oid);

        const style = this.getStyle('inputFromWidget', this.groupAttrs.attr_group_css_input);
        const locked = this.isLocked();
        const editable = !locked && !this.props.editMode;
        const borderWidth = style.borderWidth ?? 1;
        const radius = style.borderRadius ?? 4;
        const fontSize = style.fontSize ?? 16;
        const textColor = style.textColor ?? 'rgba(255,255,255,1)';
        const focused = (this.state.focused || this.state.pickerOpen) && editable;

        const shadow = this.getShadow(style);
        const widgetShadow =
            style.widgetShadowX || style.widgetShadowY || style.widgetShadowBlur || style.widgetShadowSpread
                ? `${style.widgetShadowX ?? 0}px ${style.widgetShadowY ?? 0}px ${style.widgetShadowBlur ?? 0}px ${style.widgetShadowSpread ?? 0}px ${style.widgetShadowColor ?? 'rgba(0,0,0,0.5)'}`
                : undefined;

        const title = data.title;
        const titleElement = title ? (
            <div
                style={{
                    fontSize: `${style.titleFontSize ?? 12}px`,
                    color: style.titleColor ?? 'rgba(180,180,180,1)',
                    paddingTop: `${style.titlePaddingTop ?? 2}px`,
                    paddingBottom: `${style.titlePaddingBottom ?? 4}px`,
                    paddingLeft: `${style.titlePaddingLeft ?? 0}px`,
                    paddingRight: `${style.titlePaddingRight ?? 0}px`,
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    flexShrink: 0,
                }}
            >
                {title}
            </div>
        ) : null;

        const textStyle: React.CSSProperties = {
            font: 'inherit',
            fontSize: `${fontSize}px`,
            color: textColor,
            textAlign: style.textAlign || 'left',
            whiteSpace: 'nowrap',
        };
        const affixStyle: React.CSSProperties = {
            fontSize: `${fontSize}px`,
            color: style.affixColor ?? 'rgba(180,180,180,1)',
            whiteSpace: 'nowrap',
            flexShrink: 0,
            userSelect: 'none',
        };

        // one class per widget, otherwise the placeholder color of the last widget applies to all of them
        const fieldClass = `inventwo-input-${this.props.id}`;

        let content: React.JSX.Element;
        if (isDate) {
            const text = this.getDateText(raw, type);
            content = (
                <div style={{ position: 'relative', flex: 1, minWidth: 0, height: '100%', display: 'flex' }}>
                    <div
                        style={{
                            ...textStyle,
                            width: '100%',
                            alignSelf: 'center',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            color: text ? textColor : (style.placeholderColor ?? 'rgba(130,130,130,1)'),
                        }}
                    >
                        {text || data.placeholder || ' '}
                    </div>
                </div>
            );
        } else {
            const maxLength = toNumber(data.maxLength);
            const text = editable && this.state.draft !== null ? this.state.draft : this.getPlainText(raw, type);
            content = (
                <input
                    ref={this.inputRef}
                    type="text"
                    inputMode={type === 'number' ? 'decimal' : undefined}
                    value={text}
                    placeholder={data.placeholder || undefined}
                    maxLength={maxLength !== null && maxLength > 0 ? Math.floor(maxLength) : undefined}
                    readOnly={!editable}
                    disabled={this.props.editMode}
                    className={fieldClass}
                    // no draft yet: leaving the field without typing must not write the (rounded) shown text
                    onFocus={() => this.setState({ focused: true })}
                    onChange={e => {
                        if (!editable) {
                            return;
                        }
                        this.setState({
                            draft: type === 'number' ? this.sanitizeNumberText(e.target.value) : e.target.value,
                        });
                    }}
                    onBlur={() => {
                        // the draft is still in this.state right after setState(), so Escape needs the flag
                        if (this.discardDraft) {
                            this.discardDraft = false;
                        } else {
                            this.commitDraft();
                        }
                        this.setState({ focused: false, draft: null });
                    }}
                    onKeyDown={e => {
                        if (!editable) {
                            return;
                        }
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            // the blur writes the value, so it is written only once
                            this.inputRef.current?.blur();
                        } else if (e.key === 'Escape') {
                            this.discardDraft = true;
                            this.inputRef.current?.blur();
                        } else if (type === 'number' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                            e.preventDefault();
                            this.stepNumber(e.key === 'ArrowUp' ? 1 : -1);
                        }
                    }}
                    style={{
                        ...textStyle,
                        flex: 1,
                        minWidth: 0,
                        width: '100%',
                        height: '100%',
                        background: 'transparent',
                        border: 0,
                        outline: 'none',
                        padding: 0,
                        margin: 0,
                    }}
                />
            );
        }

        // plus and minus buttons of a number field
        // shown in the editor too (pressing does nothing there, write() skips the edit mode); hidden when read-only
        const buttons = type === 'number' && !locked ? data.stepButtons || 'none' : 'none';
        const numberNow = this.state.draft !== null ? toNumber(this.state.draft) : toNumber(raw);
        const minLimit = toNumber(data.min);
        const maxLimit = toNumber(data.max);
        const stepButton = (direction: 1 | -1): React.JSX.Element => (
            <IconButton
                size="small"
                aria-label={direction > 0 ? '+' : '-'}
                disabled={
                    numberNow !== null &&
                    (direction > 0
                        ? maxLimit !== null && numberNow >= maxLimit
                        : minLimit !== null && numberNow <= minLimit)
                }
                // keeps the focus in the field, so the shown text is not committed before the click
                onMouseDown={e => e.preventDefault()}
                onClick={e => {
                    e.stopPropagation();
                    this.onStepButton(direction);
                }}
                sx={{
                    flexShrink: 0,
                    padding: `${Math.round(fontSize * 0.2)}px`,
                    color: style.buttonColor ?? 'rgba(180,180,180,1)',
                    '&.Mui-disabled': { color: style.buttonColor ?? 'rgba(180,180,180,1)', opacity: 0.35 },
                }}
            >
                {direction > 0 ? (
                    <AddIcon sx={{ fontSize: `${Math.round(fontSize * 1.3)}px` }} />
                ) : (
                    <RemoveIcon sx={{ fontSize: `${Math.round(fontSize * 1.3)}px` }} />
                )}
            </IconButton>
        );
        const minusButton = stepButton(-1);
        const plusButton = stepButton(1);

        const placeholderCss = `.${fieldClass}::placeholder{color:${style.placeholderColor ?? 'rgba(130,130,130,1)'};opacity:1}`;

        return (
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    height: '100%',
                    overflow: 'visible',
                    boxShadow: widgetShadow,
                }}
            >
                <style>{placeholderCss}</style>
                {titleElement}
                <div
                    ref={this.boxRef}
                    style={{
                        flex: 1,
                        minHeight: 0,
                        boxSizing: 'border-box',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: `0 ${style.paddingHorizontal ?? 14}px`,
                        background: style.backgroundColor,
                        borderRadius: `${radius}px`,
                        border: `${borderWidth}px solid ${focused ? (style.highlightColor ?? style.borderColor) : style.borderColor}`,
                        boxShadow: shadow,
                        overflow: 'hidden',
                        cursor: editable ? (isDate ? 'pointer' : 'text') : 'default',
                    }}
                    onClick={() => {
                        if (!editable) {
                            return;
                        }
                        if (isDate) {
                            this.pickerStart = null;
                            this.setState({ pickerOpen: true });
                        } else {
                            this.inputRef.current?.focus();
                        }
                    }}
                >
                    {buttons === 'left' || buttons === 'sides' ? minusButton : null}
                    {buttons === 'left' ? plusButton : null}
                    <div
                        style={{ flex: 1, minWidth: 0, height: '100%', display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                        {data.prefix ? <span style={affixStyle}>{data.prefix}</span> : null}
                        {content}
                        {data.suffix ? <span style={affixStyle}>{data.suffix}</span> : null}
                    </div>
                    {buttons === 'right' ? minusButton : null}
                    {buttons === 'right' || buttons === 'sides' ? plusButton : null}
                </div>
                {isDate && editable && this.state.pickerOpen ? this.renderPicker(type, raw, style) : null}
            </div>
        );
    }
}

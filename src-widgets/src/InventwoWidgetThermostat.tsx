import { Box, Slider } from '@mui/material';
import { Icon } from '@iobroker/gui-components';
import type {
    RxWidgetInfo,
    VisRxWidgetState,
    VisRxWidgetProps,
    RxWidgetInfoAttributesField,
    WidgetData,
    RxRenderWidgetProps,
} from '@iobroker/types-vis-2';
import React from 'react';
import InventwoGeneric from './InventwoGeneric';
import RadialArc, { valueFromPointer } from './utils/RadialArc';
import { ArcDrag, type ArcGeometry } from './utils/ArcDrag';
import { createDocsLinkField } from './utils/docLinkField';
import { createColorZoneGroups } from './utils/colorZoneFields';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import type { DesignSpec } from './utils/designPresets/designFields';
import {
    ARC_VISIBLE,
    BUTTONS_VISIBLE,
    createThermostatArcGroups,
    createThermostatButtonGroup,
    createThermostatFrameGroup,
    createThermostatHumidityGroup,
    createThermostatTextGroup,
    createThermostatValveGroup,
    withFromWidget,
} from './utils/thermostat/thermostatFields';
import {
    createThermostatModeGroup,
    createThermostatPresetGroups,
    createThermostatTileGroup,
    createThermostatWindowGroup,
} from './utils/thermostat/thermostatSlotFields';
import ThermostatTile from './utils/thermostat/ThermostatTile';
import type { ThermostatTileStyle } from './utils/thermostat/ThermostatTile';
import { createLockFields } from './utils/lockFields';

type ControlType = 'radial' | 'slider' | 'plusMinus' | 'radialPlusMinus' | 'display';

interface ThermostatRxData {
    /** Setpoint datapoint (the only required one) */
    oid: string | null;
    minValue: number;
    maxValue: number;
    step: number;
    controlType: ControlType;
    readOnly: boolean;
    valueDecimals: number | string | null;
    valueDecimalSeparator: string;
    valueUnit: string;
    showValue: boolean;
    showLabel: boolean;
    label: string;
    actualOid: string | null;
    actualText: string;
    /** Wait (ms) after the last +/- click before the value is written */
    stepDelay: number;
    startAngle: number;
    endAngle: number;
    colorZoneCount: number;
    colorZoneMode: 'active' | 'segments' | 'track';
    colorZoneTransition: 'hard' | 'smooth';
    colorZoneApplyToValue: boolean;
    [key: `colorZoneFrom${number}`]: number | string;
    [key: `colorZoneColor${number}`]: string;
    // design
    trackColor: string;
    trackActiveColor: string;
    trackWidth: number;
    trackShadowX: number;
    trackShadowY: number;
    trackShadowBlur: number;
    trackShadowColor: string;
    thumbColor: string;
    thumbSize: number;
    thumbShadowX: number;
    thumbShadowY: number;
    thumbShadowBlur: number;
    thumbShadowColor: string;
    valueSize: number;
    valueColor: string;
    labelSize: number;
    labelColor: string;
    actualSize: number;
    actualColor: string;
    stepButtonSize: number;
    stepButtonRadius: number;
    stepButtonColor: string;
    stepButtonBackground: string;
    linearTrackHeight: number;
    // mode button
    modeOid: string | null;
    modeAutoValue: string;
    modeManualValue: string;
    modeClickable: boolean;
    modeShowTitle: boolean;
    modeAutoText: string;
    modeAutoIcon: string | null;
    modeManualText: string;
    modeManualIcon: string | null;
    // window / door contact
    windowOid: string | null;
    windowOpenValue: string;
    windowShow: 'always' | 'openOnly';
    windowClosedIcon: string | null;
    windowOpenIcon: string | null;
    windowOpenColor: string;
    windowOpenBackground: string;
    // presets
    presetCount: number;
    [key: `presetValue${number}`]: string | number | undefined;
    [key: `presetOid${number}`]: string | null | undefined;
    [key: `presetIcon${number}`]: string | null | undefined;
    [key: `presetText${number}`]: string | undefined;
    // tiles
    tileSize: number;
    tileIconSize: number;
    tileRadius: number;
    tileGap: number;
    tileBackground: string;
    tileActiveBackground: string;
    tileColor: string;
    tileActiveColor: string;
    tileBorderWidth: number;
    tileBorderColor: string;
    tileGlowColor: string;
    tileGlowBlur: number;
    titleSize: number;
    titleColor: string;
    // frame
    frameBackground: string;
    frameRadius: number;
    framePadding: number;
    frameBorderWidth: number;
    frameBorderColor: string;
    frameShadowX: number;
    frameShadowY: number;
    frameShadowBlur: number;
    frameShadowColor: string;
    // humidity
    humidityOid: string | null;
    humidityText: string;
    humidityIcon: string | null;
    humiditySize: number;
    humidityColor: string;
    // valve / heating indicator
    valveOid: string | null;
    valveActiveValue: string;
    valveDisplay: 'glow' | 'icon' | 'both';
    valveIcon: string | null;
    valveIconSize: number;
    valveIconColor: string;
    valveGlowColor: string;
    valveGlowBlur: number;
    lockOid: string | null;
    lockInvert: boolean;
}

interface ThermostatState extends VisRxWidgetState {
    /** Value chosen by the user that is not confirmed by the datapoint yet */
    pendingValue: number | null;
    /** Size of the area available for the control */
    areaWidth: number;
    areaHeight: number;
}

/**
 * Design attributes of the Thermostat widget for design presets: control type, angles, frame, arc, thumb, texts,
 * buttons and the look of the small tiles. Never datapoints, min/max/step, texts, units, formats, icons, values or
 * which slots are used (the heating indicator keeps only its look).
 */
export const THERMOSTAT_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        common: ['controlType', 'startAngle', 'endAngle'],
        attr_group_color_zones: ['colorZoneMode', 'colorZoneTransition', 'colorZoneApplyToValue'],
        attr_group_thermostat_window: ['windowOpenColor', 'windowOpenBackground'],
        attr_group_thermostat_humidity: ['humiditySize', 'humidityColor'],
        attr_group_thermostat_valve: [
            'valveDisplay',
            'valveIconSize',
            'valveIconColor',
            'valveGlowColor',
            'valveGlowBlur',
        ],
        attr_group_thermostat_frame: true,
        attr_group_css_radial_track: true,
        attr_group_css_radial_thumb: true,
        attr_group_thermostat_texts: true,
        attr_group_thermostat_step_buttons: true,
        attr_group_thermostat_tiles: true,
    },
};

/** Stable reference for the theme and design preset fields, which need the widget info they are part of */
const getThermostatWidgetInfo = (): RxWidgetInfo => InventwoWidgetThermostat.getWidgetInfo();

/** How long a written value is shown before the datapoint value is displayed again, if it never confirms it */
const PENDING_TIMEOUT_MS = 4000;

export default class InventwoWidgetThermostat extends InventwoGeneric<ThermostatRxData, ThermostatState> {
    private areaRef: React.RefObject<HTMLDivElement | null> = React.createRef();
    /** Value shown before the running arc drag, restored if it is aborted */
    private valueBeforeDrag: number | null = null;
    private dragValue: number | null = null;
    private readonly arcDrag = new ArcDrag({
        enabled: () => this.canWrite(),
        arc: () => this.getArcGeometry(),
        move: (dx, dy) => this.handleArcMove(dx, dy),
        end: commit => this.handleArcEnd(commit),
    });
    private resizeObserver: ResizeObserver | null = null;
    private stepTimer: ReturnType<typeof setTimeout> | null = null;
    private pendingTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.state = {
            ...this.state,
            pendingValue: null,
            areaWidth: 0,
            areaHeight: 0,
        };
    }

    componentDidMount(): void {
        super.componentDidMount();
        this.observeArea();
    }

    componentDidUpdate(prevProps: VisRxWidgetProps, prevState: ThermostatState): void {
        // vis-2 handles changes of position, size and style here
        super.componentDidUpdate?.(prevProps, prevState as any);
        // the area element may appear later (e.g. after the first render)
        this.observeArea();
    }

    componentWillUnmount(): void {
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        this.clearTimers();
        super.componentWillUnmount();
    }

    private observedElement: HTMLElement | null = null;

    private observeArea(): void {
        const element = this.areaRef.current;
        if (element === this.observedElement) {
            return;
        }
        this.resizeObserver?.disconnect();
        this.observedElement = element;
        if (!element || typeof ResizeObserver === 'undefined') {
            return;
        }
        this.resizeObserver ||= new ResizeObserver(() => this.measureArea());
        this.resizeObserver.observe(element);
        this.measureArea();
    }

    private measureArea(): void {
        const rect = this.areaRef.current?.getBoundingClientRect();
        if (!rect) {
            return;
        }
        const width = Math.round(rect.width);
        const height = Math.round(rect.height);
        if (width !== this.state.areaWidth || height !== this.state.areaHeight) {
            this.setState({ areaWidth: width, areaHeight: height });
        }
    }

    private clearTimers(): void {
        if (this.stepTimer) {
            clearTimeout(this.stepTimer);
            this.stepTimer = null;
        }
        if (this.pendingTimer) {
            clearTimeout(this.pendingTimer);
            this.pendingTimer = null;
        }
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplInventwoWidgetThermostat',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_thermostat',
            visName: 'widget_thermostat',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/thermostat-widget.md') as any,
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'thermostat_oid',
                            tooltip: 'thermostat_oid_tooltip',
                            onChange: async (
                                field: RxWidgetInfoAttributesField,
                                data: WidgetData,
                                changeData,
                                socket,
                            ) => {
                                if (data[field.name as string] && data[field.name as string] !== 'nothing_selected') {
                                    const object = (await socket.getObject(data[field.name as string])) as
                                        | ioBroker.StateObject
                                        | null
                                        | undefined;
                                    if (object?.common) {
                                        let changed = false;
                                        if (object.common.min !== undefined && object.common.min !== data.minValue) {
                                            data.minValue = object.common.min;
                                            changed = true;
                                        }
                                        if (object.common.max !== undefined && object.common.max !== data.maxValue) {
                                            data.maxValue = object.common.max;
                                            changed = true;
                                        }
                                        if (object.common.step !== undefined && object.common.step !== data.step) {
                                            data.step = object.common.step;
                                            changed = true;
                                        }
                                        changed && changeData(data);
                                    }
                                }
                            },
                        },
                        { name: 'minValue', type: 'number', label: 'min_value', default: 5 },
                        { name: 'maxValue', type: 'number', label: 'max_value', default: 30 },
                        { name: 'step', type: 'number', label: 'step', default: 0.5 },
                        {
                            name: 'controlType',
                            type: 'select',
                            label: 'thermostat_control_type',
                            options: [
                                { value: 'radial', label: 'thermostat_control_radial' },
                                { value: 'radialPlusMinus', label: 'thermostat_control_radial_plus_minus' },
                                { value: 'slider', label: 'thermostat_control_slider' },
                                { value: 'plusMinus', label: 'thermostat_control_plus_minus' },
                                { value: 'display', label: 'thermostat_control_display' },
                            ],
                            default: 'radial',
                        },
                        {
                            name: 'startAngle',
                            type: 'slider',
                            min: 0,
                            max: 360,
                            step: 1,
                            default: 225,
                            label: 'start_angle',
                            hidden: `!(${ARC_VISIBLE})`,
                        },
                        {
                            name: 'endAngle',
                            type: 'slider',
                            min: 0,
                            max: 360,
                            step: 1,
                            default: 135,
                            label: 'end_angle',
                            hidden: `!(${ARC_VISIBLE})`,
                        },
                        {
                            name: 'stepDelay',
                            type: 'number',
                            min: 0,
                            max: 5000,
                            default: 800,
                            label: 'thermostat_step_delay',
                            tooltip: 'thermostat_step_delay_tooltip',
                            hidden: `!(${BUTTONS_VISIBLE})`,
                        },
                        ...(createLockFields() as any),
                        { name: '', type: 'delimiter' },
                        { name: 'showValue', type: 'checkbox', label: 'show_value', default: true },
                        {
                            name: 'valueDecimals',
                            type: 'number',
                            min: 0,
                            max: 10,
                            label: 'decimals',
                            tooltip: 'value_decimals_tooltip',
                            hidden: '!data.showValue',
                        },
                        {
                            name: 'valueDecimalSeparator',
                            type: 'text',
                            label: 'decimal_separator',
                            tooltip: 'tooltip_decimal_separator',
                            hidden: '!data.showValue',
                        },
                        {
                            name: 'valueUnit',
                            type: 'text',
                            label: 'slider_unit',
                            default: '°',
                            hidden: '!data.showValue',
                        },
                        { name: 'showLabel', type: 'checkbox', label: 'show_label', default: true },
                        {
                            name: 'label',
                            type: 'text',
                            label: 'thermostat_label',
                            tooltip: 'thermostat_label_tooltip',
                            default: '',
                            hidden: '!data.showLabel',
                        },
                        { name: '', type: 'delimiter' },
                        {
                            name: 'actualOid',
                            type: 'id',
                            label: 'thermostat_actual_oid',
                            tooltip: 'thermostat_actual_oid_tooltip',
                        },
                        {
                            name: 'actualText',
                            type: 'text',
                            label: 'thermostat_actual_text',
                            tooltip: 'thermostat_actual_text_tooltip',
                            default: 'Ist: #°',
                            hidden: '!data.actualOid || data.actualOid == "nothing_selected"',
                        },
                    ],
                },
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getThermostatWidgetInfo) as any,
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
                        createDesignPresetField(getThermostatWidgetInfo, THERMOSTAT_DESIGN_SPEC) as any,
                    ],
                },
                ...createColorZoneGroups([
                    {
                        name: 'colorZoneApplyToValue',
                        type: 'checkbox',
                        default: false,
                        label: 'color_zone_apply_to_value',
                        hidden: '!data.colorZoneCount',
                    },
                ]),
                createThermostatModeGroup(),
                createThermostatWindowGroup(),
                ...createThermostatPresetGroups(),
                createThermostatHumidityGroup(),
                createThermostatValveGroup(),
                withFromWidget(createThermostatFrameGroup(), 'frameFromWidget'),
                ...createThermostatArcGroups(),
                withFromWidget(createThermostatTextGroup(), 'textsFromWidget'),
                withFromWidget(createThermostatButtonGroup(), 'stepButtonsFromWidget'),
                withFromWidget(createThermostatTileGroup(), 'tileFromWidget'),
            ],
            visDefaultStyle: {
                width: 280,
                height: 320,
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-thermostat.png',
        };
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetThermostat.getWidgetInfo();
    }

    onStateUpdated(id: string | null, state: ioBroker.State): void {
        const pending = this.state.pendingValue;
        if (id === this.state.rxData.oid && pending !== null && state) {
            // the device confirmed the written value: show the datapoint value again
            if (Math.abs(Number(state.val) - pending) < (Number(this.state.rxData.step) || 1) / 2) {
                this.setState({ pendingValue: null });
            }
        }
    }

    // ---------------------------------------------------------------- values

    private getRange(): { min: number; max: number; step: number } {
        const min = Number(this.state.rxData.minValue);
        const max = Number(this.state.rxData.maxValue);
        return {
            min: Number.isFinite(min) ? min : 5,
            max: Number.isFinite(max) && max > min ? max : (Number.isFinite(min) ? min : 5) + 25,
            step: Number(this.state.rxData.step) > 0 ? Number(this.state.rxData.step) : 0.5,
        };
    }

    private clampToRange(value: number): number {
        const { min, max, step } = this.getRange();
        // round to the step grid and remove float noise (0.1 + 0.2)
        const rounded = min + Math.round((value - min) / step) * step;
        return Math.max(min, Math.min(max, parseFloat(rounded.toPrecision(10))));
    }

    /** Value of the setpoint datapoint, the lower limit while it is unknown */
    private getActualSetpoint(): number {
        const raw = Number(this.getValue(this.state.rxData.oid));
        return Number.isFinite(raw) ? raw : this.getRange().min;
    }

    private getDisplayValue(): number {
        return this.state.pendingValue ?? this.getActualSetpoint();
    }

    private canWrite(): boolean {
        return !this.props.editMode && !this.isLocked() && this.validOid(this.state.rxData.oid);
    }

    /**
     * Writes the value and shows it until the datapoint confirms it. Values chosen with the arc, slider or +/- are
     * limited to the range; a preset value is written as configured, even outside of the range.
     */
    private commitValue(value: number, limitToRange = true): void {
        // locked while the +/- delay was running: show the datapoint value again
        if (this.isLocked()) {
            this.setState({ pendingValue: null });
            return;
        }
        const newValue = limitToRange ? this.clampToRange(value) : value;
        if (this.canWrite()) {
            this.onChange(null, newValue);
        }
        this.setState({ pendingValue: newValue });
        if (this.pendingTimer) {
            clearTimeout(this.pendingTimer);
        }
        this.pendingTimer = setTimeout(() => {
            this.pendingTimer = null;
            this.setState({ pendingValue: null });
        }, PENDING_TIMEOUT_MS);
    }

    /** +/- click: changes the shown value at once, writes it after the delay so fast clicks make one write */
    private stepBy(direction: 1 | -1): void {
        if (!this.canWrite()) {
            return;
        }
        const { step } = this.getRange();
        const newValue = this.clampToRange(this.getDisplayValue() + direction * step);
        if (this.pendingTimer) {
            clearTimeout(this.pendingTimer);
            this.pendingTimer = null;
        }
        this.setState({ pendingValue: newValue });
        if (this.stepTimer) {
            clearTimeout(this.stepTimer);
        }
        const delay = Math.max(0, Number(this.state.rxData.stepDelay ?? 800));
        this.stepTimer = setTimeout(() => {
            this.stepTimer = null;
            this.commitValue(newValue);
        }, delay);
    }

    // ------------------------------------------------------------ formatting

    private formatNumber(value: number): string {
        const decimals = this.state.rxData.valueDecimals;
        let text = String(value);
        if (this.validFieldValue(decimals) && !Number.isNaN(Number(decimals)) && !Number.isNaN(Number(value))) {
            text = Number(value).toFixed(Math.max(0, Math.min(10, Math.round(Number(decimals)))));
        } else if (!Number.isNaN(Number(value))) {
            // default: as many decimals as the step needs
            const stepText = String(this.getRange().step);
            const stepDecimals = stepText.includes('.') ? stepText.split('.')[1].length : 0;
            text = Number(value).toFixed(Math.min(stepDecimals, 3));
        }
        const separator = this.state.rxData.valueDecimalSeparator;
        if (separator) {
            text = text.replace('.', separator);
        }
        return text;
    }

    private getActualText(): string | null {
        const { actualOid, actualText } = this.state.rxData;
        if (!this.validOid(actualOid)) {
            return null;
        }
        const raw = this.getValue(actualOid);
        if (!this.validFieldValue(raw)) {
            return null;
        }
        const formatted = Number.isNaN(Number(raw)) ? String(raw) : this.formatNumber(Number(raw));
        const template = actualText ?? 'Ist: #°';
        // `#` and not `{v}`: vis-2 would evaluate braces as a binding
        return template.includes('#') ? template.replace(/#/g, () => formatted) : `${template}${formatted}`;
    }

    // ------------------------------------------------------------ interaction

    private getArcGeometry(): ArcGeometry {
        const trackStyle = this.getStyle('radialTrackFromWidget', this.groupAttrs.attr_group_css_radial_track);
        const thumbStyle = this.getStyle('radialThumbFromWidget', this.groupAttrs.attr_group_css_radial_thumb);
        return {
            size: Math.max(40, Math.min(this.state.areaWidth, this.state.areaHeight)),
            startAngle: this.state.rxData.startAngle,
            endAngle: this.state.rxData.endAngle,
            trackWidth: Number(trackStyle.trackWidth) || 0,
            thumbSize: Number(thumbStyle.thumbSize ?? 0),
            fraction: (this.getDisplayValue() - this.getRange().min) / (this.getRange().max - this.getRange().min),
        };
    }

    private handleArcMove(dx: number, dy: number): void {
        const { min, max, step } = this.getRange();
        const value = this.clampToRange(
            valueFromPointer(dx, dy, this.state.rxData.startAngle, this.state.rxData.endAngle, min, max, step),
        );
        if (this.dragValue === null) {
            this.valueBeforeDrag = this.state.pendingValue;
        }
        this.dragValue = value;
        this.setState({ pendingValue: value });
    }

    private handleArcEnd(commit: boolean): void {
        const value = this.dragValue;
        this.dragValue = null;
        if (value === null) {
            return;
        }
        if (commit && this.canWrite()) {
            this.commitValue(value);
        } else {
            this.setState({ pendingValue: this.valueBeforeDrag });
        }
    }

    // ------------------------------------------------------- slots (mode, window, presets)

    /** Compares a datapoint value with a configured text value ("true", "1", "auto", ...) */
    private matchesValue(
        actual: string | number | boolean | null | undefined,
        configured: string | number | boolean | null | undefined,
    ): boolean {
        if (actual === undefined || actual === null) {
            return false;
        }
        const a = String(actual).trim().toLowerCase();
        const c = String(configured ?? '')
            .trim()
            .toLowerCase();
        if (a === c) {
            return true;
        }
        return a !== '' && c !== '' && !Number.isNaN(Number(a)) && !Number.isNaN(Number(c)) && Number(a) === Number(c);
    }

    private isModeAuto(): boolean {
        return this.matchesValue(this.getValue(this.state.rxData.modeOid), this.state.rxData.modeAutoValue);
    }

    private onModeClick = (): void => {
        const { rxData } = this.state;
        if (this.props.editMode || this.isLocked() || !rxData.modeClickable || !this.validOid(rxData.modeOid)) {
            return;
        }
        const target = this.isModeAuto() ? rxData.modeManualValue : rxData.modeAutoValue;
        this.props.context.setValue(rxData.modeOid as string, this.convertValue(target, target));
    };

    private isWindowOpen(): boolean {
        return this.matchesValue(this.getValue(this.state.rxData.windowOid), this.state.rxData.windowOpenValue);
    }

    private get presetCount(): number {
        return Math.max(0, Math.floor(Number(this.state.rxData.presetCount)) || 0);
    }

    private isPresetActive(index: number): boolean {
        const { rxData } = this.state;
        const configured = rxData[`presetValue${index}`];
        const oid = rxData[`presetOid${index}`];
        if (this.validOid(oid)) {
            return this.matchesValue(this.getValue(oid), configured);
        }
        const wanted = Number(configured);
        if (configured === undefined || configured === '' || Number.isNaN(wanted)) {
            return false;
        }
        return Math.abs(this.getDisplayValue() - wanted) < this.getRange().step / 2;
    }

    private onPresetClick(index: number): void {
        const { rxData } = this.state;
        const configured = rxData[`presetValue${index}`];
        if (this.props.editMode || this.isLocked() || configured === undefined || configured === '') {
            return;
        }
        const oid = rxData[`presetOid${index}`];
        if (this.validOid(oid)) {
            this.props.context.setValue(oid as string, this.convertValue(configured, configured));
            return;
        }
        const value = Number(configured);
        if (!Number.isNaN(value) && this.validOid(rxData.oid)) {
            if (this.stepTimer) {
                clearTimeout(this.stepTimer);
                this.stepTimer = null;
            }
            this.commitValue(value, false);
        }
    }

    /** Values of the tile group, from the chosen widget or the own settings */
    private tiles(): Record<string, any> {
        return this.getStyle('tileFromWidget', this.groupAttrs.attr_group_thermostat_tiles);
    }

    private getTileStyle(): ThermostatTileStyle {
        const { rxStyle } = this.state;
        const rxData = this.tiles();
        return {
            size: Number(rxData.tileSize) || 44,
            iconSize: Number(rxData.tileIconSize) || 22,
            radius: Number(rxData.tileRadius ?? 14),
            background: rxData.tileBackground,
            activeBackground: rxData.tileActiveBackground,
            color: rxData.tileColor,
            activeColor: rxData.tileActiveColor,
            borderWidth: Number(rxData.tileBorderWidth ?? 1),
            borderColor: rxData.tileBorderColor,
            glowColor: rxData.tileGlowColor,
            glowBlur: Number(rxData.tileGlowBlur ?? 16),
            fontFamily: rxStyle!['font-family'] as string | undefined,
        };
    }

    /** Window/door contact (left), title with the mode text (center), mode button (right); null if all are empty */
    private renderHeader(): React.JSX.Element | null {
        const { rxData } = this.state;
        const tile = this.getTileStyle();

        const hasWindow = this.validOid(rxData.windowOid);
        const windowOpen = hasWindow && this.isWindowOpen();
        const showWindow = hasWindow && (windowOpen || rxData.windowShow !== 'openOnly');
        const windowIcon = windowOpen ? rxData.windowOpenIcon : rxData.windowClosedIcon;

        const hasMode = this.validOid(rxData.modeOid);
        const modeAuto = hasMode && this.isModeAuto();
        const modeIcon = modeAuto ? rxData.modeAutoIcon : rxData.modeManualIcon;
        const modeText = modeAuto ? rxData.modeAutoText : rxData.modeManualText;
        const title = hasMode && rxData.modeShowTitle ? modeText : '';
        // a mode without an icon is shown with its text
        const showModeButton = hasMode && (!!modeIcon || !!modeText);

        if (!showWindow && !title && !showModeButton) {
            return null;
        }
        return (
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto 1fr',
                    alignItems: 'center',
                    gap: `${Number(this.tiles().tileGap ?? 10)}px`,
                    flex: '0 0 auto',
                    minHeight: tile.size,
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                    {showWindow && (
                        <ThermostatTile
                            style={tile}
                            icon={windowIcon}
                            text={windowIcon ? undefined : windowOpen ? '!' : ''}
                            active={windowOpen}
                            activeBackground={rxData.windowOpenBackground}
                            activeColor={rxData.windowOpenColor}
                            inert
                        />
                    )}
                </Box>
                <Box
                    sx={{
                        fontSize: `${this.tiles().titleSize}px`,
                        color: this.tiles().titleColor,
                        fontFamily: this.state.rxStyle!['font-family'],
                        textAlign: 'center',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {title}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    {showModeButton && (
                        <ThermostatTile
                            style={tile}
                            icon={modeIcon}
                            text={modeIcon ? undefined : modeText}
                            active={modeAuto}
                            inert={!rxData.modeClickable || !!this.props.editMode || this.isLocked()}
                            onClick={this.onModeClick}
                        />
                    )}
                </Box>
            </Box>
        );
    }

    /** Row of preset buttons; null without presets */
    private renderPresets(): React.JSX.Element | null {
        const count = this.presetCount;
        if (!count) {
            return null;
        }
        const { rxData } = this.state;
        const tile = this.getTileStyle();
        const buttons: React.JSX.Element[] = [];
        for (let i = 1; i <= count; i++) {
            const icon = rxData[`presetIcon${i}`];
            const text = rxData[`presetText${i}`];
            buttons.push(
                <ThermostatTile
                    key={i}
                    style={tile}
                    icon={icon}
                    text={text}
                    active={this.isPresetActive(i)}
                    inert={!!this.props.editMode || this.isLocked()}
                    onClick={() => this.onPresetClick(i)}
                />,
            );
        }
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: `${Number(this.tiles().tileGap ?? 10)}px`,
                    flex: '0 0 auto',
                }}
            >
                {buttons}
            </Box>
        );
    }

    // ---------------------------------------------------------------- render

    private renderStepButton(direction: 1 | -1): React.JSX.Element {
        const rxData = this.getStyle('stepButtonsFromWidget', this.groupAttrs.attr_group_thermostat_step_buttons);
        const size = Number(rxData.stepButtonSize) || 36;
        const disabled = !this.canWrite();
        return (
            <Box
                component="button"
                type="button"
                aria-label={direction > 0 ? '+' : '-'}
                onClick={() => this.stepBy(direction)}
                sx={{
                    width: size,
                    height: size,
                    flex: '0 0 auto',
                    padding: 0,
                    border: 'none',
                    borderRadius: `${Math.max(0, Math.min(50, Number(rxData.stepButtonRadius ?? 50)))}%`,
                    background: rxData.stepButtonBackground,
                    color: rxData.stepButtonColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: disabled ? 'default' : 'pointer',
                    pointerEvents: this.props.editMode ? 'none' : 'auto',
                    opacity: this.isLocked() ? 0.5 : 1,
                    '&:active': disabled ? undefined : { transform: 'scale(0.94)' },
                }}
            >
                <svg
                    width={size * 0.45}
                    height={size * 0.45}
                    viewBox="0 0 10 10"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                >
                    <line
                        x1="1"
                        y1="5"
                        x2="9"
                        y2="5"
                    />
                    {direction > 0 && (
                        <line
                            x1="5"
                            y1="1"
                            x2="5"
                            y2="9"
                        />
                    )}
                </svg>
            </Box>
        );
    }

    private getTextStyle(): Record<string, any> {
        return this.getStyle('textsFromWidget', this.groupAttrs.attr_group_thermostat_texts);
    }

    /** Humidity as text, `null` without datapoint or value */
    private getHumidityText(): string | null {
        const { humidityOid, humidityText } = this.state.rxData;
        if (!this.validOid(humidityOid)) {
            return null;
        }
        const raw = this.getValue(humidityOid);
        if (!this.validFieldValue(raw)) {
            return null;
        }
        const formatted = Number.isNaN(Number(raw)) ? String(raw) : this.formatNumber(Number(raw));
        const template = humidityText ?? '#%';
        // `#` and not `{v}`: vis-2 would evaluate braces as a binding
        return template.includes('#') ? template.replace(/#/g, () => formatted) : `${template}${formatted}`;
    }

    /** True while the heating indicator is on: the configured value, or any value that is on / above 0 */
    private isValveActive(): boolean {
        const { valveOid, valveActiveValue } = this.state.rxData;
        if (!this.validOid(valveOid)) {
            return false;
        }
        const raw = this.getValue(valveOid);
        if (valveActiveValue !== undefined && valveActiveValue !== null && String(valveActiveValue).trim() !== '') {
            return this.matchesValue(raw, valveActiveValue);
        }
        if (raw === true || raw === 'true') {
            return true;
        }
        return Number.isFinite(Number(raw)) && raw !== '' && raw !== null && Number(raw) > 0;
    }

    private renderTexts(valueColor: string, valueText: string): React.JSX.Element | null {
        const { rxData, rxStyle } = this.state;
        const tx = this.getTextStyle();
        const fontFamily = rxStyle!['font-family'];
        const actualText = this.getActualText();
        const humidityText = this.getHumidityText();
        const showLabel = rxData.showLabel && !!rxData.label;
        const valveIcon =
            rxData.valveDisplay !== 'glow' && rxData.valveIcon && this.isValveActive() ? rxData.valveIcon : null;
        if (!rxData.showValue && !showLabel && actualText === null && humidityText === null && !valveIcon) {
            return null;
        }
        return (
            <Box sx={{ textAlign: 'center', pointerEvents: 'none', lineHeight: 1.2 }}>
                {valveIcon && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', marginBottom: '2px' }}>
                        <Icon
                            src={valveIcon}
                            style={{
                                width: Number(rxData.valveIconSize) || 22,
                                height: Number(rxData.valveIconSize) || 22,
                                color: rxData.valveIconColor,
                            }}
                        />
                    </Box>
                )}
                {rxData.showValue && (
                    <Box
                        sx={{
                            fontSize: `${tx.valueSize}px`,
                            color: valueColor,
                            fontWeight: 'bold',
                            fontFamily,
                            lineHeight: 1.1,
                        }}
                    >
                        {valueText}
                    </Box>
                )}
                {showLabel && (
                    <Box
                        sx={{
                            fontSize: `${tx.labelSize}px`,
                            color: tx.labelColor,
                            fontFamily,
                            marginTop: '4px',
                        }}
                    >
                        {rxData.label}
                    </Box>
                )}
                {actualText !== null && (
                    <Box
                        sx={{
                            fontSize: `${tx.actualSize}px`,
                            color: tx.actualColor,
                            fontFamily,
                            marginTop: '2px',
                        }}
                    >
                        {actualText}
                    </Box>
                )}
                {humidityText !== null && (
                    <Box
                        sx={{
                            fontSize: `${rxData.humiditySize}px`,
                            color: rxData.humidityColor,
                            fontFamily,
                            marginTop: '2px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                        }}
                    >
                        {rxData.humidityIcon && (
                            <Icon
                                src={rxData.humidityIcon}
                                style={{
                                    width: Number(rxData.humiditySize) || 13,
                                    height: Number(rxData.humiditySize) || 13,
                                    color: rxData.humidityColor,
                                }}
                            />
                        )}
                        <span>{humidityText}</span>
                    </Box>
                )}
            </Box>
        );
    }

    /** Circular control with the texts (and the +/- buttons) in its center */
    private renderRadial(
        value: number,
        activeColor: string,
        valueColor: string,
        valueText: string,
        withButtons: boolean,
    ): React.JSX.Element {
        const { rxData } = this.state;
        const trackStyle = this.getStyle('radialTrackFromWidget', this.groupAttrs.attr_group_css_radial_track);
        const thumbStyle = this.getStyle('radialThumbFromWidget', this.groupAttrs.attr_group_css_radial_thumb);
        const { min, max } = this.getRange();
        const { size } = this.getArcGeometry();
        const interactive = this.canWrite();

        return (
            <Box
                ref={this.arcDrag.ref}
                sx={{
                    width: size,
                    height: size,
                    position: 'relative',
                    flex: '0 0 auto',
                    userSelect: 'none',
                    cursor: interactive ? 'pointer' : 'default',
                }}
            >
                <Box
                    sx={{
                        width: size,
                        height: size,
                        filter:
                            rxData.valveDisplay !== 'icon' && Number(rxData.valveGlowBlur) > 0 && this.isValveActive()
                                ? `drop-shadow(0 0 ${rxData.valveGlowBlur}px ${rxData.valveGlowColor})`
                                : 'none',
                        transition: 'filter 0.3s',
                    }}
                >
                    <RadialArc
                        size={size}
                        idPrefix={`thermostat${this.props.id}`}
                        startAngle={rxData.startAngle}
                        endAngle={rxData.endAngle}
                        minValue={min}
                        maxValue={max}
                        value={value}
                        trackWidth={trackStyle.trackWidth}
                        trackColor={trackStyle.trackColor}
                        activeColor={activeColor}
                        trackShadow={{
                            x: trackStyle.trackShadowX,
                            y: trackStyle.trackShadowY,
                            blur: trackStyle.trackShadowBlur,
                            color: trackStyle.trackShadowColor,
                        }}
                        zoneStops={this.getColorZoneStops(min, max, trackStyle.trackActiveColor)}
                        zoneMode={rxData.colorZoneMode}
                        zoneTransition={rxData.colorZoneTransition}
                        thumbSize={Number(thumbStyle.thumbSize ?? 0)}
                        thumbColor={thumbStyle.thumbColor}
                        thumbShadow={{
                            x: thumbStyle.thumbShadowX,
                            y: thumbStyle.thumbShadowY,
                            blur: thumbStyle.thumbShadowBlur,
                            color: thumbStyle.thumbShadowColor,
                        }}
                    />
                </Box>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                    }}
                >
                    {this.renderTexts(valueColor, valueText)}
                    {withButtons && (
                        <Box sx={{ display: 'flex', gap: '16px' }}>
                            {this.renderStepButton(-1)}
                            {this.renderStepButton(1)}
                        </Box>
                    )}
                </Box>
            </Box>
        );
    }

    private renderLinear(value: number, activeColor: string, valueColor: string, valueText: string): React.JSX.Element {
        const trackStyle = this.getStyle('radialTrackFromWidget', this.groupAttrs.attr_group_css_radial_track);
        const thumbStyle = this.getStyle('radialThumbFromWidget', this.groupAttrs.attr_group_css_radial_thumb);
        const { min, max, step } = this.getRange();
        const height =
            Number(
                this.getStyle('stepButtonsFromWidget', this.groupAttrs.attr_group_thermostat_step_buttons)
                    .linearTrackHeight,
            ) || 8;
        const thumbSize = Number(thumbStyle.thumbSize) || height + 8;
        return (
            <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                {this.renderTexts(valueColor, valueText)}
                <Slider
                    value={Math.max(min, Math.min(max, value))}
                    min={min}
                    max={max}
                    step={step}
                    disabled={this.props.editMode}
                    onChange={(_e, v) => {
                        if (this.canWrite()) {
                            this.setState({ pendingValue: this.clampToRange(v) });
                        }
                    }}
                    onChangeCommitted={(_e, v) => this.commitValue(v)}
                    sx={{
                        width: '88%',
                        pointerEvents: this.isLocked() ? 'none' : 'auto',
                        '&.Mui-disabled': { color: 'inherit' },
                        '& .MuiSlider-rail': {
                            background: trackStyle.trackColor,
                            opacity: 1,
                            height,
                            borderRadius: `${height}px`,
                        },
                        '& .MuiSlider-track': {
                            background: activeColor,
                            border: 'none',
                            height,
                            borderRadius: `${height}px`,
                        },
                        '& .MuiSlider-thumb': {
                            background: thumbStyle.thumbColor,
                            width: thumbSize,
                            height: thumbSize,
                            boxShadow: `${thumbStyle.thumbShadowX}px ${thumbStyle.thumbShadowY}px ${thumbStyle.thumbShadowBlur}px ${thumbStyle.thumbShadowColor}`,
                        },
                    }}
                />
            </Box>
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const { rxData } = this.state;
        const trackStyle = this.getStyle('radialTrackFromWidget', this.groupAttrs.attr_group_css_radial_track);
        const controlType: ControlType = rxData.controlType || 'radial';
        const value = this.getDisplayValue();
        const valueText = `${this.formatNumber(value)}${rxData.valueUnit ?? ''}`;

        // A matching color zone replaces the active color (and optionally the value color)
        const zoneColor = this.getColorZoneColor(value);
        const activeColor: string = zoneColor ?? trackStyle.trackActiveColor;
        const valueColor: string =
            zoneColor && rxData.colorZoneApplyToValue && !/gradient\(/i.test(zoneColor)
                ? zoneColor
                : this.getTextStyle().valueColor;

        let control: React.JSX.Element;
        if (controlType === 'radial' || controlType === 'radialPlusMinus') {
            control = this.renderRadial(value, activeColor, valueColor, valueText, controlType === 'radialPlusMinus');
        } else if (controlType === 'slider') {
            control = this.renderLinear(value, activeColor, valueColor, valueText);
        } else if (controlType === 'plusMinus') {
            control = (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {this.renderStepButton(-1)}
                    {this.renderTexts(valueColor, valueText)}
                    {this.renderStepButton(1)}
                </Box>
            );
        } else {
            control = this.renderTexts(valueColor, valueText) ?? <Box />;
        }

        const frame = this.getStyle('frameFromWidget', this.groupAttrs.attr_group_thermostat_frame);
        const borderWidth = Number(frame.frameBorderWidth) || 0;
        const shadowBlur = Number(frame.frameShadowBlur) || 0;
        const hasShadow = shadowBlur > 0 || Number(frame.frameShadowX) || Number(frame.frameShadowY);

        return (
            <Box
                sx={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    boxSizing: 'border-box',
                    padding: `${Number(frame.framePadding ?? 12)}px`,
                    gap: '8px',
                    overflow: 'hidden',
                    background: frame.frameBackground,
                    borderRadius: `${Number(frame.frameRadius ?? 20)}px`,
                    border: borderWidth > 0 ? `${borderWidth}px solid ${frame.frameBorderColor}` : 'none',
                    boxShadow: hasShadow
                        ? `${frame.frameShadowX ?? 0}px ${frame.frameShadowY ?? 0}px ${shadowBlur}px ${frame.frameShadowColor}`
                        : 'none',
                }}
            >
                {this.renderHeader()}
                <Box
                    ref={this.areaRef}
                    sx={{
                        flex: '1 1 0',
                        minHeight: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    {control}
                </Box>
                {this.renderPresets()}
            </Box>
        );
    }
}

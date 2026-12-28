import type { SxProps } from '@mui/material';
import { Slider } from '@mui/material';
import InventwoGeneric from './InventwoGeneric';
import type {
    RxWidgetInfo,
    VisRxWidgetState,
    VisRxWidgetProps,
    RxWidgetInfoAttributesField,
    WidgetData,
    RxRenderWidgetProps,
} from '@iobroker/types-vis-2';
import React from 'react';
import { createDocsLinkField } from './utils/docLinkField';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import type { DesignSpec } from './utils/designPresets/designFields';
import { createColorZoneGroups } from './utils/colorZoneFields';
import { createLockFields } from './utils/lockFields';

interface SliderRxData {
    oid: null | string;
    targetOid: null | string;
    sliderTitle: string;
    sliderTitleSpacing: number;
    sliderUnit: string;
    minValue: number;
    maxValue: number;
    step: number;
    showMinMax: boolean;
    orientation: 'horizontal' | 'vertical';
    valueLabelDisplay: 'auto' | 'on' | 'off';
    showSteps: boolean;
    stepsInside: boolean;
    stepsAbove: boolean;
    stepMode: 'auto' | 'custom';
    stepDisplay: number;
    customSteps: string;
    readOnly: boolean;
    colorZoneCount: number;
    colorZoneMode: 'active' | 'segments' | 'track';
    colorZoneTransition: 'hard' | 'smooth';
    [key: `colorZoneFrom${number}`]: number | string;
    [key: `colorZoneColor${number}`]: string;
    sliderRailColor: string;
    sliderRailActiveColor: string;
    trackBarType: 'normal' | 'inverted' | false;
    trackShadowX: number;
    trackShadowY: number;
    trackShadowBlur: number;
    trackShadowSize: number;
    sliderThumbColor: string;
    thumbShadowX: number;
    thumbShadowY: number;
    thumbShadowBlur: number;
    thumbShadowSize: number;
    lockOid: string | null;
    lockInvert: boolean;
}

interface SliderState extends VisRxWidgetState {
    sliderValue: number | null;
    /** Written target value that the actual value has not reached yet */
    pendingTarget: number | null;
}

/** How long the marker of the target value stays if the actual value never reaches it */
const PENDING_TIMEOUT_MS = 120_000;

/**
 * Design attributes of the Slider widget for design presets: spacing of the title, orientation, value label, min/max
 * and step marks display, color zone rendering and the colors, sizes, corners and shadows of track and thumb. Never the
 * datapoint, title, unit, min/max/step, the step values or the color zones themselves (their thresholds depend on
 * min/max, their colors belong to them).
 */
export const SLIDER_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        common: [
            'sliderTitleSpacing',
            'orientation',
            'showMinMax',
            'valueLabelDisplay',
            'showSteps',
            'stepsInside',
            'stepsAbove',
        ],
        attr_group_color_zones: ['colorZoneMode', 'colorZoneTransition'],
        attr_group_css_slider_track: true,
        attr_group_css_slider_slider_thumb: true,
    },
};

/** Stable reference for the design preset field, which needs the widget info it is part of */
const getSliderWidgetInfo = (): RxWidgetInfo => InventwoWidgetSlider.getWidgetInfo();

export default class InventwoWidgetSlider extends InventwoGeneric<SliderRxData, SliderState> {
    /** While dragging, new datapoint values must not move the thumb */
    private dragging = false;

    private pendingTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.state = {
            ...this.state,
            sliderValue: 0,
            pendingTarget: null,
        };
    }

    componentDidMount(): void {
        super.componentDidMount();
        this.setState({ sliderValue: this.getValue(this.getReadOid()) });
    }

    componentWillUnmount(): void {
        this.clearPendingTimer();
        super.componentWillUnmount();
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplInventwoWidgetSlider',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_slider',
            visName: 'widget_slider',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/slider-widget.md') as any,
                        {
                            name: 'sliderTitle',
                            type: 'text',
                            label: 'slider_title',
                        },
                        {
                            name: 'sliderTitleSpacing',
                            type: 'slider',
                            min: 0,
                            max: 100,
                            step: 1,
                            label: 'slider_title_spacing',
                            default: 4,
                            hidden: '!data.sliderTitle',
                        },
                        {
                            name: 'sliderUnit',
                            type: 'text',
                            label: 'slider_unit',
                        },
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'oid',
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
                        {
                            name: 'targetOid',
                            type: 'id',
                            label: 'slider_target_oid',
                            tooltip: 'slider_target_oid_tooltip',
                        },
                        {
                            name: 'minValue',
                            type: 'number',
                            label: 'min_value',
                            default: 0,
                        },
                        {
                            name: 'maxValue',
                            type: 'number',
                            label: 'max_value',
                            default: 100,
                        },
                        {
                            name: 'step',
                            type: 'number',
                            label: 'step',
                            default: 1,
                        },
                        {
                            name: 'orientation',
                            type: 'select',
                            options: [
                                { value: 'horizontal', label: 'horizontal' },
                                { value: 'vertical', label: 'vertical' },
                            ],
                            default: 'horizontal',
                            label: 'orientation',
                        },
                        {
                            name: 'showMinMax',
                            type: 'checkbox',
                            label: 'show_min_max',
                            default: true,
                        },
                        ...(createLockFields() as any),
                        {
                            name: 'valueLabelDisplay',
                            type: 'select',
                            options: [
                                { value: 'auto', label: 'value_label_auto' },
                                { value: 'on', label: 'value_label_always' },
                                { value: 'off', label: 'value_label_off' },
                            ],
                            default: 'auto',
                            label: 'value_label_display',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_steps',
                        },
                        {
                            name: 'showSteps',
                            type: 'checkbox',
                            label: 'show_steps',
                            default: false,
                        },
                        {
                            name: 'stepsInside',
                            type: 'checkbox',
                            label: 'steps_inside',
                            default: false,
                            hidden: '!data.showSteps',
                        },
                        {
                            name: 'stepsAbove',
                            type: 'checkbox',
                            label: 'steps_above',
                            default: false,
                            tooltip: 'steps_above_tooltip',
                            hidden: '!data.showSteps || data.stepsInside',
                        },
                        {
                            name: 'stepMode',
                            type: 'select',
                            options: [
                                { value: 'auto', label: 'auto' },
                                { value: 'custom', label: 'custom' },
                            ],
                            default: 'auto',
                            label: 'step_mode',
                            hidden: '!data.showSteps',
                        },
                        {
                            name: 'stepDisplay',
                            type: 'number',
                            label: 'step_display',
                            default: 10,
                            hidden: '!data.showSteps || data.stepMode != "auto"',
                        },
                        {
                            name: 'customSteps',
                            type: 'text',
                            label: 'custom_steps',
                            hidden: '!data.showSteps || data.stepMode != "custom"',
                            tooltip: 'custom_steps_tooltip',
                        },
                    ],
                },
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getSliderWidgetInfo) as any,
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
                        createDesignPresetField(getSliderWidgetInfo, SLIDER_DESIGN_SPEC) as any,
                    ],
                },
                ...createColorZoneGroups(),
                {
                    name: 'attr_group_css_slider_track',
                    label: 'attr_group_css_slider_track',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'sliderTrackFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetSlider',
                            all: true,
                        },
                        {
                            name: 'sliderRailColor',
                            type: 'color',
                            default: 'rgb(110,110,110)',
                            label: 'slider_rail_color',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'sliderRailActiveColor',
                            type: 'color',
                            default: 'rgb(94,107,63)',
                            label: 'slider_rail_active_color',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'trackBarType',
                            type: 'select',
                            options: [
                                { value: 'normal', label: 'normal' },
                                { value: 'inverted', label: 'inverted' },
                                { value: false, label: 'none' },
                            ],
                            default: 'normal',
                            label: 'track_bar_type',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'trackWidth',
                            type: 'slider',
                            min: 1,
                            max: 50,
                            step: 1,
                            default: 10,
                            label: 'track_width',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'trackBorderRadius',
                            type: 'slider',
                            min: 1,
                            max: 100,
                            step: 1,
                            default: 100,
                            label: 'track_border_radius',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_track_shadow',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'trackShadowX',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'x_offset',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'trackShadowY',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'y_offset',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'trackShadowBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'blur',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'trackShadowSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 1,
                            label: 'size',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                        {
                            name: 'trackShadowColor',
                            type: 'color',
                            default: 'rgba(0, 0, 0, 1)',
                            label: 'shadow_color',
                            hidden: '!!data.sliderTrackFromWidget',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_slider_slider_thumb',
                    label: 'attr_group_css_slider_slider_thumb',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'sliderThumbFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetSlider',
                            all: true,
                        },
                        {
                            name: 'sliderThumbColor',
                            type: 'color',
                            default: 'rgba(69, 86, 24, 1)',
                            label: 'slider_thumb_color',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: 'thumbSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 16,
                            label: 'thumbSize',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: 'thumbBorderRadius',
                            type: 'slider',
                            min: 1,
                            max: 100,
                            step: 1,
                            default: 100,
                            label: 'thumb_border_radius',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_thumb_shadow',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: 'thumbShadowX',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'x_offset',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: 'thumbShadowY',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'y_offset',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: 'thumbShadowBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'blur',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: 'thumbShadowSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 1,
                            label: 'size',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                        {
                            name: 'thumbShadowColor',
                            type: 'color',
                            default: 'rgba(0, 0, 0, 0.5)',
                            label: 'shadow_color',
                            hidden: '!!data.sliderThumbFromWidget',
                        },
                    ],
                },
            ],
            visDefaultStyle: {
                width: 150,
                'overflow-x': 'visible',
                'overflow-y': 'visible',
                height: 40,
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-slider.png',
            visOrder: 4,
        };
    }

    static getI18nPrefix(): string {
        return 'vis_2_widgets_inventwo_';
    }

    onStateUpdated(id: string | null, state: ioBroker.State): void {
        if (id !== this.getReadOid() || !state) {
            return;
        }
        const { pendingTarget } = this.state;
        if (pendingTarget !== null && this.isReached(state.val as number, pendingTarget)) {
            this.clearPending();
        }
        if (!this.dragging && state.val !== this.state.sliderValue) {
            this.setState({ sliderValue: state.val as number });
        }
    }

    /** The datapoint whose value is shown: the actual value, without one the target value */
    private getReadOid(): string | null {
        const { oid, targetOid } = this.state.rxData;
        return this.validOid(oid) ? oid : targetOid;
    }

    /** A separate target datapoint exists: written values differ from the shown ones until the device follows */
    private hasSeparateTarget(): boolean {
        const { oid, targetOid } = this.state.rxData;
        return this.validOid(oid) && this.validOid(targetOid) && oid !== targetOid;
    }

    /** Devices often stop close to the target, so half a step or 1 % of the range is close enough */
    private isReached(actual: number, target: number): boolean {
        const { step, minValue, maxValue } = this.state.rxData;
        const tolerance = Math.max((Number(step) || 0) / 2, Math.abs(Number(maxValue) - Number(minValue)) / 100);
        return Math.abs(Number(actual) - target) <= tolerance;
    }

    private clearPendingTimer(): void {
        if (this.pendingTimer) {
            clearTimeout(this.pendingTimer);
            this.pendingTimer = null;
        }
    }

    private clearPending(): void {
        this.clearPendingTimer();
        this.setState({ pendingTarget: null });
    }

    private writeValue(value: number): void {
        if (this.props.editMode || this.isLocked()) {
            return;
        }
        const { oid, targetOid } = this.state.rxData;
        const writeOid = this.validOid(targetOid) ? targetOid : oid;
        if (!this.validOid(writeOid)) {
            return;
        }
        this.props.context.setValue(writeOid!, value);

        if (!this.hasSeparateTarget()) {
            this.setState({ sliderValue: value });
            return;
        }
        // the thumb goes back to the actual value, a marker shows the target until it is reached
        const actual = this.getValue(oid);
        this.clearPendingTimer();
        if (this.isReached(actual, value)) {
            this.setState({ sliderValue: actual, pendingTarget: null });
            return;
        }
        this.setState({ sliderValue: actual, pendingTarget: value });
        this.pendingTimer = setTimeout(() => this.clearPending(), PENDING_TIMEOUT_MS);
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetSlider.getWidgetInfo();
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const minValue = Number(this.state.rxData.minValue);
        const maxValue = Number(this.state.rxData.maxValue);
        const orientation = this.state.rxData.orientation;
        const stepsInside = this.state.rxData.stepsInside;
        const stepsAbove = this.state.rxData.stepsAbove;
        const unit = this.state.rxData.sliderUnit ?? '';

        const marks = [];
        if (this.state.rxData.showMinMax) {
            marks.push({
                value: minValue,
                label: `${minValue}${unit}`,
            });
            marks.push({
                value: maxValue,
                label: `${maxValue}${unit}`,
            });
        }

        if (this.state.rxData.showSteps) {
            if (this.state.rxData.stepMode === 'auto') {
                const stepDisplay = Number(this.state.rxData.stepDisplay);
                if (stepDisplay > 0 && maxValue > minValue) {
                    for (let i = minValue + stepDisplay; i < maxValue; i += stepDisplay) {
                        const label = i.toFixed(2).replace(/[.,]00$/, '');
                        marks.push({
                            value: parseFloat(label),
                            label: `${label}${unit}`,
                        });
                    }
                }
            } else {
                let customSteps = this.state.rxData.customSteps;
                if (customSteps === undefined || customSteps === null) {
                    customSteps = '';
                }
                const steps: string[] = customSteps.split(',');

                steps.forEach(step => {
                    const s: number = parseInt(step);
                    marks.push({
                        value: s,
                        label: `${s}${unit}`,
                    });
                });
            }
        }

        const trackStyle = this.getStyle('sliderTrackFromWidget', this.groupAttrs.attr_group_css_slider_track);
        const thumbStyle = this.getStyle('sliderThumbFromWidget', this.groupAttrs.attr_group_css_slider_slider_thumb);

        const trackBarType = trackStyle.trackBarType;

        // A matching color zone replaces the active color
        const activeColor: string = this.getColorZoneColor(this.state.sliderValue) ?? trackStyle.sliderRailActiveColor;

        // Rail (inactive) und Track (active) Farben – unterstützen direkt Gradient-Strings
        const railColor: string =
            trackBarType === 'normal' ? trackStyle.sliderRailColor : trackBarType === 'inverted' ? activeColor : '';
        const trackColor: string =
            trackBarType === 'normal' ? activeColor : trackBarType === 'inverted' ? trackStyle.sliderRailColor : '';
        const thumbColor: string = thumbStyle.sliderThumbColor;

        // Zone mode "segments": every zone colors only its own section of the active part.
        // The gradient always spans the full rail length, the active part reveals a piece of it.
        let railBackground: string = railColor;
        let trackBackground: string = trackColor;
        // Zone mode "track": the zones are always shown along the whole rail, the active part is not drawn.
        const zonesOnTrack = this.state.rxData.colorZoneMode === 'track';
        const zoneStops =
            trackBarType || zonesOnTrack
                ? this.getColorZoneStops(minValue, maxValue, trackStyle.sliderRailActiveColor)
                : null;
        if (zoneStops) {
            const smooth = this.state.rxData.colorZoneTransition === 'smooth';
            const parts: string[] = [];
            zoneStops.forEach((stop, i) => {
                const start = stop.pos * 100;
                const end = (zoneStops[i + 1]?.pos ?? 1) * 100;
                parts.push(`${stop.color} ${start}%`);
                if (!smooth || i === zoneStops.length - 1) {
                    parts.push(`${stop.color} ${end}%`);
                }
            });
            const horizontal = orientation === 'horizontal';
            const gradient = `linear-gradient(${horizontal ? 'to right' : 'to top'}, ${parts.join(', ')})`;
            if (zonesOnTrack) {
                railBackground = gradient;
                trackBackground = 'transparent';
            } else if (trackBarType === 'inverted') {
                // inverted: the rail is the active part and already spans the full length
                railBackground = gradient;
            } else {
                const fraction = Math.max(
                    0,
                    Math.min(1, ((Number(this.state.sliderValue) || 0) - minValue) / (maxValue - minValue)),
                );
                if (fraction > 0) {
                    // stretch the gradient to the rail length: the track is only `fraction` of it
                    const scale = 100 / fraction;
                    trackBackground = horizontal
                        ? `${gradient} left center / ${scale}% 100% no-repeat`
                        : `${gradient} center bottom / 100% ${scale}% no-repeat`;
                }
            }
        }

        // Build markLabel style (font + position)
        const markLabelFontStyle = {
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
        };

        let markLabelPositionStyle: Record<string, any>;
        if (stepsInside) {
            if (orientation === 'horizontal') {
                markLabelPositionStyle = {
                    top: '50%',
                    transform: 'translateX(-50%) translateY(-50%)',
                };
            } else {
                markLabelPositionStyle = {
                    left: '50%',
                    transform: 'translateX(-50%) translateY(50%)',
                };
            }
        } else if (stepsAbove) {
            if (orientation === 'horizontal') {
                // Position marks above the slider track
                markLabelPositionStyle = {
                    top: 'auto',
                    bottom: (trackStyle.trackWidth ?? 10) + 20,
                };
            } else {
                // Position marks to the left of the vertical slider
                markLabelPositionStyle = {
                    left: 'auto',
                    right: (trackStyle.trackWidth ?? 10) + 20,
                };
            }
        } else {
            if (orientation === 'horizontal') {
                markLabelPositionStyle = {
                    top: (trackStyle.trackWidth ?? 10) + 20,
                };
            } else {
                markLabelPositionStyle = {
                    left: (trackStyle.trackWidth ?? 10) + 20,
                };
            }
        }

        const thumbSize = thumbStyle.thumbSize ?? 16;
        const thumbHidden = thumbSize === 0;

        // Ring at the position of a target value that is not reached yet
        const { pendingTarget } = this.state;
        let targetMarker: Record<string, any> | undefined;
        if (pendingTarget !== null && maxValue > minValue) {
            const percent = Math.max(0, Math.min(100, ((pendingTarget - minValue) / (maxValue - minValue)) * 100));
            const size = thumbHidden ? trackStyle.trackWidth : thumbSize;
            const horizontal = orientation === 'horizontal';
            targetMarker = {
                content: '""',
                position: 'absolute',
                boxSizing: 'border-box',
                width: size,
                height: size,
                // a background instead of a border, so gradient colors work too
                background: trackStyle.sliderRailActiveColor,
                padding: '3px',
                mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
                borderRadius: `${thumbStyle.thumbBorderRadius}%`,
                left: horizontal ? `${percent}%` : '50%',
                ...(horizontal ? { top: '50%' } : { bottom: `${percent}%` }),
                transform: horizontal ? 'translate(-50%, -50%)' : 'translate(-50%, 50%)',
                pointerEvents: 'none',
            };
        }

        const sliderAttributes: SxProps = {
            '&::after': targetMarker,
            // on the slider itself: a wrapper element would change the layout
            pointerEvents: this.isLocked() ? 'none' : undefined,
            height: orientation === 'horizontal' ? trackStyle.trackWidth : '100%',
            width: orientation !== 'horizontal' ? trackStyle.trackWidth : '100%',
            '& .MuiSlider-thumb': thumbHidden
                ? { display: 'none' }
                : {
                      background: thumbColor,
                      width: thumbSize,
                      height: thumbSize,
                      borderRadius: `${thumbStyle.thumbBorderRadius}%`,
                      '&:before': {
                          boxShadow: `${thumbStyle.thumbShadowX}px ${thumbStyle.thumbShadowY}px ${thumbStyle.thumbShadowBlur}px ${thumbStyle.thumbShadowSize}px ${thumbStyle.thumbShadowColor}`,
                      },
                  },
            '& .MuiSlider-rail': {
                background: railBackground,
                // MUI dims the rail by default; a zone scale must keep its real colors
                ...(zonesOnTrack && zoneStops ? { opacity: 1 } : {}),
                color: railColor,
                border: 'none',
                borderRadius: `${trackStyle.trackBorderRadius}px`,
                boxShadow: `${trackStyle.trackShadowX}px ${this.state.rxData.trackShadowY}px ${trackStyle.trackShadowBlur}px ${trackStyle.trackShadowSize}px ${trackStyle.trackShadowColor}`,
            },
            '& .MuiSlider-track': {
                background: trackBackground,
                color: trackColor,
                border: 'none',
                borderRadius: `${trackStyle.trackBorderRadius}px`,
            },
            '& .MuiSlider-mark': {
                color: trackStyle.sliderRailActiveColor,
            },
            '& .MuiSlider-markLabel': {
                ...markLabelFontStyle,
                ...markLabelPositionStyle,
            },
        };

        const slider = (
            <Slider
                disabled={this.props.editMode}
                sx={sliderAttributes}
                onChange={(_e, val) => {
                    if (!this.isLocked()) {
                        this.dragging = true;
                        this.setState({ sliderValue: val });
                    }
                }}
                onChangeCommitted={(_e, val) => {
                    this.dragging = false;
                    if (this.isLocked()) {
                        // locked during the drag: show the datapoint value again
                        this.setState({ sliderValue: this.getValue(this.getReadOid()) });
                        return;
                    }
                    this.writeValue(Number(val));
                }}
                min={minValue}
                max={maxValue}
                step={Number(this.state.rxData.step)}
                // a value outside of min/max is shown at the nearer end
                value={Math.max(minValue, Math.min(maxValue, Number(this.state.sliderValue) || 0))}
                valueLabelDisplay={this.state.rxData.valueLabelDisplay ?? 'auto'}
                // the label shows the datapoint value, also outside of min/max (MUI passes the limited one)
                valueLabelFormat={() => `${Number(this.state.sliderValue) || 0}${unit}`}
                track={trackStyle.trackBarType}
                orientation={orientation}
                marks={marks}
            />
        );

        const sliderTitle = this.state.rxData.sliderTitle;
        if (sliderTitle) {
            const titleStyle: React.CSSProperties = {
                fontSize: this.state.rxStyle!['font-size'] ?? undefined,
                color: this.state.rxStyle!.color ?? undefined,
                fontFamily: this.state.rxStyle!['font-family'] ?? undefined,
                fontWeight: this.state.rxStyle!['font-weight'] ?? undefined,
                fontStyle: this.state.rxStyle!['font-style'] ?? undefined,
                textShadow: this.state.rxStyle!['text-shadow'] ?? undefined,
                lineHeight: this.state.rxStyle!['line-height'] ?? undefined,
                flexShrink: 0,
            };

            // MUI mark labels use absolute positioning and can overflow above the slider container.
            // stepsAbove (horizontal): labels are `bottom: trackWidth + 20` above the mark → overflow ≈ trackWidth + 24px
            // vertical with any marks: MUI centers labels on the mark with translateY(-50%) → top half overflows ≈ 12px
            let sliderTopPadding = 0;
            if (orientation === 'horizontal' && stepsAbove && !stepsInside) {
                sliderTopPadding = (trackStyle.trackWidth ?? 10) + 24;
            } else if (orientation === 'vertical' && (this.state.rxData.showMinMax || this.state.rxData.showSteps)) {
                sliderTopPadding = 12;
            }

            const titleSpacing = this.state.rxData.sliderTitleSpacing ?? 4;
            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        width: '100%',
                        height: '100%',
                        gap: titleSpacing,
                    }}
                >
                    <div style={titleStyle}>{sliderTitle}</div>
                    <div style={{ flex: 1, minHeight: 0, minWidth: 0, paddingTop: sliderTopPadding || undefined }}>
                        {slider}
                    </div>
                </div>
            );
        }

        return slider;
    }
}

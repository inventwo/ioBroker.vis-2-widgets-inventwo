import React from 'react';
import { FormControlLabel, FormGroup, Switch } from '@mui/material';

import InventwoGeneric from './InventwoGeneric';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetState } from '@iobroker/types-vis-2';
import { createDocsLinkField } from './utils/docLinkField';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import type { DesignSpec } from './utils/designPresets/designFields';
import { createLockFields } from './utils/lockFields';

interface SwitchRxData {
    oid: null | string;
    valueFalse: any;
    valueTrue: any;
    textFalse: string;
    textTrue: string;
    textPosition: 'top' | 'bottom' | 'start' | 'end';
    readOnly: boolean;
    lockOid: string | null;
    lockInvert: boolean;
}

/**
 * Design attributes of the Switch widget for design presets: text position and the colors, sizes, corners and shadows
 * of track and thumb. Never the datapoint, values or texts.
 */
export const SWITCH_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        common: ['textPosition'],
        attr_group_css_track: true,
        attr_group_css_thumb: true,
    },
};

/** Stable reference for the design preset field, which needs the widget info it is part of */
const getSwitchWidgetInfo = (): RxWidgetInfo => InventwoWidgetSwitch.getWidgetInfo();

export default class InventwoWidgetSwitch extends InventwoGeneric<SwitchRxData, VisRxWidgetState> {
    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplInventwoWidgetSwitch',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_switch',
            visName: 'widget_switch',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/switch-widget.md') as any,
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'oid',
                        },
                        {
                            name: 'valueFalse',
                            type: 'text',
                            label: 'value_false',
                        },
                        {
                            name: 'valueTrue',
                            type: 'text',
                            label: 'value_true',
                        },
                        {
                            name: 'textFalse',
                            type: 'html',
                            label: 'text_false',
                        },
                        {
                            name: 'textTrue',
                            type: 'html',
                            label: 'text_true',
                        },
                        {
                            name: 'textPosition',
                            type: 'select',
                            options: [
                                { value: 'top', label: 'top' },
                                { value: 'bottom', label: 'bottom' },
                                { value: 'start', label: 'start' },
                                { value: 'end', label: 'end' },
                            ],
                            default: 'end',
                            label: 'text_position',
                        },
                        ...(createLockFields() as any),
                    ],
                },
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getSwitchWidgetInfo) as any,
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
                        createDesignPresetField(getSwitchWidgetInfo, SWITCH_DESIGN_SPEC) as any,
                    ],
                },
                {
                    name: 'attr_group_css_track',
                    label: 'attr_group_css_track',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'trackFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetSwitch',
                            all: true,
                        },
                        {
                            name: 'trackColor',
                            type: 'color',
                            label: 'track_color',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackColorTrue',
                            type: 'color',
                            label: 'track_color_true',
                            default: 'rgb(143,164,85)',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackSize',
                            type: 'slider',
                            min: 1,
                            max: 50,
                            step: 1,
                            default: 12,
                            label: 'track_width',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackBorderRadius',
                            type: 'slider',
                            min: 1,
                            max: 100,
                            step: 1,
                            default: 100,
                            label: 'track_border_radius',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_track_shadow',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackShadowX',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'x_offset',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackShadowY',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'y_offset',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackShadowBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'blur',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackShadowSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 1,
                            label: 'size',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackShadowColor',
                            type: 'color',
                            default: 'rgba(0, 0, 0, 1)',
                            label: 'shadow_color',
                            hidden: '!!data.trackFromWidget',
                        },
                        {
                            name: 'trackShadowColorTrue',
                            type: 'color',
                            default: 'rgba(0, 0, 0, 1)',
                            label: 'shadow_color_true',
                            hidden: '!!data.trackFromWidget',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_thumb',
                    label: 'attr_group_css_thumb',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'thumbFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetSwitch',
                            all: true,
                        },
                        {
                            name: 'thumbColor',
                            type: 'color',
                            label: 'thumb_color',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbColorTrue',
                            type: 'color',
                            label: 'thumb_color_true',
                            default: 'rgb(69,86,24)',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbSize',
                            type: 'slider',
                            min: 1,
                            max: 50,
                            step: 1,
                            default: 16,
                            label: 'thumbSize',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbBorderRadius',
                            type: 'slider',
                            min: 1,
                            max: 100,
                            step: 1,
                            default: 100,
                            label: 'thumb_border_radius',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_thumb_shadow',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbShadowX',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'x_offset',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbShadowY',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'y_offset',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbShadowBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'blur',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbShadowSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 1,
                            label: 'size',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbShadowColor',
                            type: 'color',
                            default: 'rgba(0, 0, 0, 0.5)',
                            label: 'shadow_color',
                            hidden: '!!data.thumbFromWidget',
                        },
                        {
                            name: 'thumbShadowColorTrue',
                            type: 'color',
                            default: 'rgba(0, 0, 0, 0.5)',
                            label: 'shadow_color_true',
                            hidden: '!!data.thumbFromWidget',
                        },
                    ],
                },
            ],
            visDefaultStyle: {
                'overflow-x': 'visible',
                'overflow-y': 'visible',
                width: 70,
                height: 40,
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-switch.png',
            visOrder: 2,
        };
    }
    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetSwitch.getWidgetInfo();
    }

    static getI18nPrefix(): string {
        return 'vis_2_widgets_inventwo_';
    }

    onChange(): void {
        if (this.props.editMode || this.isLocked()) {
            return;
        }

        const oid = this.state.rxData.oid;
        if (!this.validOid(oid) || !oid) {
            return;
        }
        const valueTrue = this.resolveFieldValue(this.state.rxData.valueTrue, true, oid);
        if (valueTrue !== undefined && this.getValue(oid) === valueTrue) {
            this.writeFieldValue(oid, this.state.rxData.valueFalse, false);
        } else {
            this.writeFieldValue(oid, this.state.rxData.valueTrue, true);
        }
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const oid = this.state.rxData.oid;
        const value = this.getValue(oid);
        this.loadOidType(oid);
        const valueTrue = this.resolveFieldValue(this.state.rxData.valueTrue, true, oid);
        const isChecked = valueTrue !== undefined && value === valueTrue;

        const trackStyle = this.getStyle('trackFromWidget', this.groupAttrs.attr_group_css_track);
        const thumbStyle = this.getStyle('thumbFromWidget', this.groupAttrs.attr_group_css_thumb);

        let thumbShadowColor = thumbStyle.thumbShadowColor;
        let trackShadowColor = trackStyle.trackShadowColor;
        if (isChecked) {
            thumbShadowColor = thumbStyle.thumbShadowColorTrue;
            trackShadowColor = trackStyle.trackShadowColorTrue;
        }

        const attributes = {
            '&.MuiSwitch-root': {
                alignItems: 'center',
                height: trackStyle.trackSize,
                width: '34px',
                boxSizing: 'content-box',
            },
            '& .MuiSwitch-switchBase': {
                color: thumbStyle.thumbColor,
                top: 'unset',
            },
            '& .MuiSwitch-thumb': {
                width: thumbStyle.thumbSize,
                height: thumbStyle.thumbSize,
                borderRadius: `${thumbStyle.thumbBorderRadius}%`,
                boxShadow: `${thumbStyle.thumbShadowX}px ${thumbStyle.thumbShadowY}px ${thumbStyle.thumbShadowBlur}px ${thumbStyle.thumbShadowSize}px ${thumbShadowColor}`,
            },
            '& .Mui-checked .MuiSwitch-thumb': {
                color: thumbStyle.thumbColorTrue,
            },
            '& .MuiSwitch-track': {
                backgroundColor: trackStyle.trackColor,

                borderRadius: `${(trackStyle.trackBorderRadius / 2 / 100) * trackStyle.trackSize}px`,
                boxShadow: `${trackStyle.trackShadowX}px ${trackStyle.trackShadowY}px ${trackStyle.trackShadowBlur}px ${trackStyle.trackShadowSize}px ${trackShadowColor}`,
            },
            '& .Mui-checked + .MuiSwitch-track': {
                backgroundColor: trackStyle.trackColorTrue,
            },
        };

        const formControlLabelStyle = {
            '& .MuiFormControlLabel-label': {
                fontSize: this.state.rxStyle!['font-size'],
                color: this.state.rxStyle!.color,
                textShadow: this.state.rxStyle!['text-shadow'] as string,
                fontFamily: this.state.rxStyle!['font-family'] as string,
                fontStyle: this.state.rxStyle!['font-style'] as string,
                fontVariant: this.state.rxStyle!['font-variant'] as string,
                fontWeight: this.state.rxStyle!['font-weight'],
                lineHeight: this.state.rxStyle!['line-height'],
                letterSpacing: this.state.rxStyle!['letter-spacing'],
                wordSpacing: this.state.rxStyle!['word-spacing'],
                textAlign: this.state.rxStyle!['text-align'],
            } as unknown as VisRxWidgetState,
        };

        return (
            <FormGroup sx={{ pointerEvents: this.isLocked() ? 'none' : undefined }}>
                <FormControlLabel
                    control={
                        <Switch
                            sx={attributes}
                            onClick={() => this.onChange()}
                            checked={isChecked}
                        />
                    }
                    label={isChecked ? this.state.rxData.textTrue : this.state.rxData.textFalse}
                    labelPlacement={this.state.rxData.textPosition}
                    sx={formControlLabelStyle}
                />
            </FormGroup>
        );
    }
}

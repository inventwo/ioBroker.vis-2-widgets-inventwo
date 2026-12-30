import React from 'react';
import {
    Button,
    Card,
    CardContent,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    TextField,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';

import { I18n, Icon } from '@iobroker/gui-components';

import { hexToCSSFilter } from 'hex-to-css-filter';
import iro from '@jaames/iro';

import './assets/inventwo.css';
import InventwoGeneric from './InventwoGeneric';
import RotatedBox from './utils/RotatedBox';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetProps, VisRxWidgetState } from '@iobroker/types-vis-2';
import { createDocsLinkField } from './utils/docLinkField';
import DigitalClock from './utils/DigitalClock';
import { getClockTime, TIME_ZONES } from './utils/clock';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import BorderAnimation, { hasBorderAnimation } from './utils/BorderAnimation';
import {
    CLICK_ANIMATION_CSS,
    CLICK_ANIMATIONS,
    ClickRipples,
    getClickAnimation,
    getClickAnimationDuration,
    getClickAnimationStyle,
    getRippleGeometry,
    isOneShotAnimation,
    type ClickRipple,
} from './utils/ClickAnimation';
import type { DesignSpec } from './utils/designPresets/designFields';
import type { ColorPickerProps } from '@jaames/iro/dist/ColorPicker';
import type { UniversalCompleteRxData } from './types/UniversalWidgetRxDataTypes';
import type {
    UniversalWidgetAlignmentStyles,
    UniversalWidgetBorderRadiusStyles,
    UniversalWidgetBorderAnimStyles,
    UniversalWidgetBorderStyles,
    UniversalWidgetClickFeedbackStyles,
    UniversalWidgetContentStyles,
    UniversalWidgetHoverStyles,
    UniversalWidgetInnerShadowStyles,
    UniversalWidgetOuterShadowStyles,
    UniversalWidgetShadowLayer,
    UniversalWidgetShapeStyles,
    UniversalWidgetSpacingStyles,
    UniversalWidgetStyles,
    UniversalWidgetStylesStyles,
    UniversalWidgetTextStyles,
    UniversalWidgetTransparencyStyles,
    UniversalWidgetValueData,
} from './types/UniversalWidgetValueData';
import { createLockFields } from './utils/lockFields';

/** Color fields of the "Hover" group – all optional, without default values */
const HOVER_COLOR_FIELDS: (keyof UniversalWidgetHoverStyles)[] = [
    'contentColorHover',
    'backgroundHover',
    'textColorHover',
    'borderColorHover',
    'outerShadowColorHover',
    'innerShadowColorHover',
];

/**
 * Design attributes of the Universal Widget for design presets: colors, borders, shadows, spacing, corners, shape,
 * alignment, the theme settings (theme background, active state, label) and the look of dialog, color picker and
 * clocks. Never the theme coupling itself, datapoints, texts, icons, images, views,
 * actions, passwords or the number of states.
 */
export const UNIVERSAL_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        // theme settings belong to the form of the widget; without a coupled theme they have no effect
        attr_group_theme: ['designThemeSurface', 'designThemeActive', 'designThemeGlow', 'designThemeLabel'],
        common: ['direction', 'buttonSize', 'btnSpacing'],
        attr_group_type_view_in_dialog: [
            'dialogWidth',
            'dialogHeight',
            'dialogPadding',
            'dialogBackground',
            'dialogPosition',
            'dialogPositionX',
            'dialogPositionY',
            'dialogTitleHide',
            'dialogTitleColor',
            'dialogTitleSize',
            'dialogTitlePaddingTop',
            'dialogTitlePaddingBottom',
            'dialogTitlePaddingLeft',
            'dialogTitlePaddingRight',
            'dialogCloseButtonBackground',
            'dialogCloseButtonColor',
            'dialogCloseButtonSize',
            'dialogBorderRadiusTopLeft',
            'dialogBorderRadiusTopRight',
            'dialogBorderRadiusBottomRight',
            'dialogBorderRadiusBottomLeft',
        ],
        attr_group_click_feedback: [
            'feedbackDuration',
            'contentColorFeedback',
            'backgroundFeedback',
            'textColorFeedback',
            'borderColorFeedback',
            'outerShadowColorFeedback',
            'innerShadowColorFeedback',
            'clickAnimation',
            'clickAnimationDuration',
            'clickAnimationStrength',
            'clickAnimationColor',
        ],
        attr_group_state_default: [
            'contentColor',
            'background',
            'textColor',
            'borderColor',
            'outerShadowColor',
            'innerShadowColor',
        ],
        countStates: [
            'contentColor',
            'contentColorTrue',
            'background',
            'backgroundTrue',
            'textColor',
            'textColorTrue',
            'borderColor',
            'borderColorTrue',
            'outerShadowColor',
            'outerShadowColorTrue',
            'innerShadowColor',
            'innerShadowColorTrue',
            'contentSize',
            'contentMirror',
        ],
        attr_content_color_picker: [
            'colorPickerWidth',
            'colorPickerHandleSize',
            'colorPickerHandleMargin',
            'colorPickerComponentsSpace',
            'colorPickerDirection',
            'colorPickerBorderWidth',
            'colorPickerBorderColor',
            'colorPickerShowWheel',
            'colorPickerShowBox',
            'colorPickerShowHue',
            'colorPickerShowSaturation',
            'colorPickerShowValue',
            'colorPickerShowRed',
            'colorPickerShowGreen',
            'colorPickerShowBlue',
            'colorPickerShowAlpha',
            'colorPickerShowKelvin',
        ],
        attr_content_analog_clock: [
            'analogClockFaceDesign',
            'analogClockCustomTickInterval',
            'analogClockCustomTickThickness',
            'analogClockCustomTickThicknessMain',
            'analogClockCustomTickLength',
            'analogClockCustomTickLengthMain',
            'analogClockCustomShowNumbers',
            'analogClockCustomNumberSize',
            'analogClockCustomNumberOffset',
            'analogClockFaceColor',
            'analogClockBackgroundColor',
            'analogClockShowRing',
            'analogClockRingThickness',
            'analogClockShowHourHand',
            'analogClockHourHandDesign',
            'analogClockHourHandColor',
            'analogClockShowMinuteHand',
            'analogClockMinuteHandDesign',
            'analogClockMinuteHandColor',
            'analogClockShowSecondHand',
            'analogClockSecondHandDesign',
            'analogClockSecondHandColor',
        ],
        attr_content_digital_clock: [
            'digitalClockStyle',
            'digitalClockSmallSeconds',
            'digitalClockBlinkSeparator',
            'digitalClockDatePosition',
            'digitalClockDateSize',
            'digitalClockScale',
            'digitalClockColor',
            'digitalClockFlipColor',
            'digitalClockFlipGrouping',
            'digitalClockFlipRadius',
            'digitalClockFlipDuration',
            'digitalClockSegmentOffColor',
            'digitalClockSegmentShape',
            'digitalClockSegmentThickness',
            'digitalClockSegmentGap',
            'digitalClockSegmentRounding',
            'digitalClockSegmentSlant',
        ],
        attr_group_hover: true,
        attr_group_css_text: true,
        attr_group_css_content: [
            'scaleContentToFit',
            'contentMarginTop',
            'contentMarginBottom',
            'contentMarginLeft',
            'contentMarginRight',
            'contentSize',
            'contentRotation',
            'contentMirror',
            'imageObjectFit',
            'imageBackgroundSize',
            'imageObjectPosition',
        ],
        attr_group_css_alignment: true,
        attr_group_css_transparency: true,
        attr_group_css_spacing: true,
        attr_group_css_border_radius: true,
        attr_group_css_border: true,
        attr_group_css_border_anim: true,
        attr_group_css_outer_shadow: true,
        outerShadowExtras: true,
        attr_group_css_inner_shadow: true,
        innerShadowExtras: true,
        attr_group_css_shape: true,
    },
    // The additional shadow layers follow the "From widget" reference of their shadow group
    fromWidgetOf: {
        outerShadowExtras: 'outerShadowStyleFromWidget',
        innerShadowExtras: 'innerShadowStyleFromWidget',
    },
};

/**
 * The animated border takes the size of the normal border; without one there is nothing to animate.
 * With a "From widget" reference the values come from the other widget and cannot be judged here.
 */
const BORDER_NONE =
    '!data.borderStyle || data.borderStyle === "none" || !(data.borderSizeTop || data.borderSizeBottom || data.borderSizeLeft || data.borderSizeRight)';
const BORDER_ANIM_OFF = `(!!data.borderAnimStyleFromWidget || (!data.borderStyleFromWidget && (${BORDER_NONE})))`;
/** The settings of the click animation are hidden, if there is no animation or it comes from another widget */
const CLICK_ANIM_OFF =
    '(!!data.clickThrough || !!data.clickFeedbackFromWidget || !data.clickAnimation || data.clickAnimation === "none")';

/** Stable reference for the design preset field, which needs the widget info it is part of */
const getUniversalWidgetInfo = (): RxWidgetInfo => InventwoWidgetUniversal.getWidgetInfo();

const styles = {
    dialogTitle: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
};

interface UniversalState extends VisRxWidgetState {
    currentView: null | string;
    dialogOpen: boolean;
    showFeedback: boolean;
    isMounted: boolean;
    svgRef: React.RefObject<SVGSVGElement | null>;
    dialogCloseTimeout: null | number;
    colorPicker: iro.ColorPicker | null;
    currentTime: Date;
    pointerDownTime: number | null;
    pointerDownIndex: number | null;
    dialogOpenTime: number | null;
    navPasswordDialogOpen: boolean;
    navPasswordInput: string;
    navPasswordError: boolean;
    navPendingIndex: number | null;
    /** Button under the mouse pointer: 'single' in singleButton mode, the 1-based index in separatedButtons mode */
    hoveredButton: number | 'single' | null;
    /** Button held down right now, for the click animation `press` */
    pressedButton: number | 'single' | null;
    /** Last click per button, restarts the one-shot click animations (bounce, shake, pulse) */
    clickAnimCounts: Record<string, number>;
    /** Running waves of the click animation `ripple` */
    clickRipples: ClickRipple[];
}

export default class InventwoWidgetUniversal extends InventwoGeneric<UniversalCompleteRxData, UniversalState> {
    private readonly refContentContainer: React.RefObject<HTMLDivElement | null> = React.createRef();
    private _isHolding: boolean = false;
    private _buttonResetTimer: ReturnType<typeof setTimeout> | null = null;
    private _previousOidValue: any = null;
    private _valueBeforeReset: any = undefined;
    private _lastRestoredValue: any = undefined;
    private _lastRestoredTime: number = 0;
    private _pointerDownTime: number | null = null;
    private _pointerDownIndex: number | null = null;
    private _clockTimer: number | null = null;
    private _clickAnimTimers = new Set<ReturnType<typeof setTimeout>>();
    private _pressStart = 0;
    private _rippleId = 0;

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.state = {
            ...this.state,
            currentView: null,
            dialogOpen: false,
            showFeedback: false,
            isMounted: false,
            svgRef: React.createRef(),
            dialogCloseTimeout: null,
            colorPicker: null,
            currentTime: new Date(),
            pointerDownTime: null,
            pointerDownIndex: null,
            dialogOpenTime: null,
            navPasswordDialogOpen: false,
            navPasswordInput: '',
            navPasswordError: false,
            navPendingIndex: null,
            hoveredButton: null,
            pressedButton: null,
            clickAnimCounts: {},
            clickRipples: [],
        };
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplInventwoWidgetUniversal',
            visSet: 'vis-2-widgets-inventwo',
            visSetLabel: 'set_label',
            visWidgetLabel: 'widget_universal',
            visName: 'widget_universal',
            visSetColor: 'rgba(69, 86, 24, 1)',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/universal-widget.md') as any,
                        {
                            name: 'type',
                            type: 'select',
                            options: [
                                { value: 'switch', label: 'switch' },
                                { value: 'button', label: 'button' },
                                { value: 'nav', label: 'nav' },
                                { value: 'readonly', label: 'read_only' },
                                { value: 'viewInDialog', label: 'view_in_dialog' },
                                { value: 'increaseDecreaseValue', label: 'increase_decrease_value' },
                                { value: 'http', label: 'send_http' },
                            ],
                            default: 'switch',
                            label: 'type',
                            tooltip: 'tooltip_widget_type',
                        },
                        {
                            name: 'mode',
                            type: 'select',
                            options: [
                                { value: 'singleButton', label: 'single_button' },
                                { value: 'separatedButtons', label: 'separated_buttons' },
                            ],
                            default: 'singleButton',
                            label: 'mode',
                            tooltip: 'tooltip_widget_mode',
                        },
                        {
                            name: 'direction',
                            type: 'select',
                            options: [
                                { value: 'row', label: 'row' },
                                { value: 'column', label: 'column' },
                            ],
                            default: 'row',
                            label: 'direction',
                            hidden: 'data.mode == "singleButton"',
                        },
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'oid',
                            // hidden: '(data.type == "nav" || data.type == "viewInDialog") && data.compareBy != "value"',
                        },
                        ...(createLockFields('data.type == "readonly"') as any),
                        {
                            name: 'url',
                            type: 'text',
                            label: 'url',
                            hidden: 'data.type != "http"',
                        },
                        {
                            name: 'httpType',
                            type: 'select',
                            options: [
                                { value: 'send', label: 'send_request' },
                                { value: 'open', label: 'open_url' },
                                { value: 'openNewTab', label: 'open_url_new_tab' },
                            ],
                            default: 'send',
                            label: 'http_type',
                            hidden: 'data.type != "http"',
                        },
                        {
                            name: 'view',
                            type: 'views',
                            label: 'view',
                            hidden: '(data.type != "nav" && data.type != "viewInDialog") || data.mode == "separatedButtons"',
                        },
                        {
                            name: 'navPasswordEnabled',
                            type: 'checkbox',
                            default: false,
                            label: 'nav_password_enabled',
                            tooltip: 'tooltip_password_protection',
                            hidden: 'data.type == "readonly" || (data.type == "button" && data.buttonHoldValue)',
                        },
                        {
                            name: 'navPasswordType',
                            type: 'select',
                            options: [
                                { value: 'password', label: 'password_input' },
                                { value: 'pin', label: 'pin' },
                            ],
                            default: 'password',
                            label: 'nav_password_type',
                            hidden: 'data.type == "readonly" || (data.type == "button" && data.buttonHoldValue) || !data.navPasswordEnabled',
                        },
                        {
                            name: 'navPassword',
                            type: 'text',
                            label: 'nav_password',
                            hidden: 'data.type == "readonly" || (data.type == "button" && data.buttonHoldValue) || !data.navPasswordEnabled',
                        },
                        {
                            name: 'valueFalse',
                            type: 'text',
                            label: 'value_false',
                            hidden: '(data.type != "switch" && !(data.type == "viewInDialog" && data.dialogResetOnClose)) || data.mode == "separatedButtons"',
                        },
                        {
                            name: 'valueTrue',
                            type: 'text',
                            label: 'value_true',
                            hidden: 'data.mode == "separatedButtons" || data.type == "http"',
                            // hidden: '((data.type == "nav" || data.type == "viewInDialog") && data.compareBy != "value") || data.mode == "separatedButtons" || data.type == "http"',
                        },
                        {
                            name: 'buttonSize',
                            type: 'slider',
                            min: 1,
                            max: 200,
                            step: 10,
                            default: 110,
                            label: 'button_size',
                            hidden: 'data.mode == "singleButton"',
                        },
                        {
                            name: 'btnSpacing',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 10,
                            label: 'button_spacing',
                            hidden: 'data.mode == "singleButton"',
                        },
                        {
                            name: 'countStates',
                            type: 'number',
                            default: 1,
                            label: 'count_states',
                            hidden: 'data.countStates > 0',
                        },
                        {
                            name: 'buttonHoldValue',
                            type: 'checkbox',
                            default: false,
                            label: 'button_hold_value',
                            tooltip: 'tooltip_button_hold_value',
                            hidden: 'data.type != "button"',
                        },
                        {
                            name: 'buttonResetTime',
                            type: 'number',
                            min: 0,
                            default: 0,
                            label: 'button_reset_time',
                            tooltip: 'tooltip_button_reset_time',
                            hidden: 'data.type != "button" || data.buttonHoldValue',
                        },
                    ],
                },
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getUniversalWidgetInfo, { surface: true }) as any,
                },
                {
                    name: 'attr_group_design_presets',
                    label: 'attr_group_design_presets',
                    fields: [
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_design_presets_help',
                        },
                        createDesignPresetField(getUniversalWidgetInfo, UNIVERSAL_DESIGN_SPEC) as any,
                    ],
                },

                {
                    name: 'attr_group_type_view_in_dialog',
                    label: 'attr_group_type_view_in_dialog',
                    hidden: 'data.type != "viewInDialog"',
                    fields: [
                        {
                            name: 'dialogFullscreen',
                            type: 'checkbox',
                            label: 'dialog_fullscreen',
                            hidden: 'data.type != "viewInDialog"',
                        },
                        {
                            name: 'dialogCloseOnClickOutside',
                            type: 'checkbox',
                            label: 'dialog_close_on_click_outside',
                            hidden: 'data.type != "viewInDialog" || data.dialogFullscreen',
                        },
                        {
                            name: 'dialogResetOnClose',
                            type: 'checkbox',
                            default: false,
                            label: 'dialog_reset_on_close',
                            tooltip: 'dialog_reset_on_close_tooltip',
                            hidden: 'data.type != "viewInDialog"',
                        },
                        {
                            name: 'dialogWidth',
                            type: 'slider',
                            min: 1,
                            max: 1000,
                            step: 1,
                            default: 500,
                            label: 'dialog_width',
                            hidden: 'data.dialogFullscreen',
                        },
                        {
                            name: 'dialogHeight',
                            type: 'slider',
                            min: 1,
                            max: 1000,
                            step: 1,
                            default: 300,
                            label: 'dialog_height',
                            hidden: 'data.dialogFullscreen',
                        },
                        {
                            name: 'dialogPadding',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 10,
                            label: 'padding',
                        },
                        {
                            name: 'dialogCloseTimeoutSeconds',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'close_after_x_seconds',
                        },
                        {
                            name: 'dialogBackground',
                            type: 'color',
                            default: 'rgb(18, 18, 18)',
                            label: 'background',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: 'data.dialogFullscreen',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_position',
                            hidden: 'data.dialogFullscreen',
                        },
                        {
                            name: 'dialogPosition',
                            type: 'select',
                            options: [
                                { value: 'center', label: 'center' },
                                { value: 'top', label: 'top' },
                                { value: 'bottom', label: 'bottom' },
                                { value: 'left', label: 'left' },
                                { value: 'right', label: 'right' },
                                { value: 'topLeft', label: 'top_left' },
                                { value: 'topRight', label: 'top_right' },
                                { value: 'bottomLeft', label: 'bottom_left' },
                                { value: 'bottomRight', label: 'bottom_right' },
                                { value: 'custom', label: 'custom' },
                            ],
                            default: 'center',
                            label: 'position',
                            hidden: 'data.dialogFullscreen',
                        },
                        {
                            name: 'dialogPositionX',
                            type: 'slider',
                            min: 0,
                            max: 1000,
                            step: 1,
                            default: 0,
                            label: 'position_x',
                            hidden: 'data.dialogFullscreen || data.dialogPosition != "custom"',
                        },
                        {
                            name: 'dialogPositionY',
                            type: 'slider',
                            min: 0,
                            max: 1000,
                            step: 1,
                            default: 0,
                            label: 'position_y',
                            hidden: 'data.dialogFullscreen || data.dialogPosition != "custom"',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_titlebar',
                        },
                        {
                            name: 'dialogTitleHide',
                            type: 'checkbox',
                            label: 'hide',
                        },
                        {
                            name: 'dialogTitle',
                            type: 'html',
                            label: 'title',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogTitleColor',
                            type: 'color',
                            default: 'rgb(255,255,255)',
                            label: 'color',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogTitleSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 20,
                            label: 'size',
                            hidden: 'data.dialogTitleHide',
                        },

                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_titlebar_padding',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogTitlePaddingTop',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'top',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogTitlePaddingBottom',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'bottom',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogTitlePaddingLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 10,
                            label: 'left',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogTitlePaddingRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'right',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_close_button',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogCloseButtonBackground',
                            type: 'color',
                            default: 'rgba(255,255,255,0)',
                            label: 'background',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogCloseButtonColor',
                            type: 'color',
                            default: 'rgba(255,255,255,1)',
                            label: 'color',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: 'dialogCloseButtonSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 14,
                            label: 'size',
                            hidden: 'data.dialogTitleHide',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_border_radius',
                        },
                        {
                            name: 'dialogBorderRadiusTopLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 12,
                            label: 'top_left',
                        },
                        {
                            name: 'dialogBorderRadiusTopRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'top_right',
                        },
                        {
                            name: 'dialogBorderRadiusBottomRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 12,
                            label: 'bottom_right',
                        },
                        {
                            name: 'dialogBorderRadiusBottomLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'bottom_left',
                        },
                    ],
                },
                {
                    name: 'attr_group_click_feedback',
                    label: 'attr_group_click_feedback',
                    fields: [
                        {
                            name: 'clickThrough',
                            type: 'checkbox',
                            default: false,
                            label: 'click_through',
                        },
                        {
                            label: 'from_widget',
                            name: 'clickFeedbackFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                            hidden: '!!data.clickThrough',
                        },
                        {
                            name: 'feedbackDuration',
                            type: 'slider',
                            min: 0,
                            max: 5000,
                            step: 100,
                            default: 0,
                            label: 'duration',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.clickThrough',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_colors',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: 'contentColorFeedback',
                            type: 'color',
                            label: 'content_color',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget || data.mode == "separatedButtons" || data.contentType != "icon"',
                        },
                        {
                            name: 'backgroundFeedback',
                            type: 'color',
                            default: 'rgba(69, 86, 24, 1)',
                            label: 'background',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: 'textColorFeedback',
                            type: 'color',
                            label: 'text_color',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: 'borderColorFeedback',
                            type: 'color',
                            label: 'border_color',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: 'outerShadowColorFeedback',
                            type: 'color',
                            label: 'outer_shadow_color',
                            default: 'rgba(0, 0, 0, 1)',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: 'innerShadowColorFeedback',
                            type: 'color',
                            label: 'inner_shadow_color',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: 'clickAnimation',
                            type: 'select',
                            options: CLICK_ANIMATIONS.map(value => ({
                                value,
                                label: `click_animation_${value}`,
                            })),
                            default: 'none',
                            label: 'click_animation',
                            hidden: '!!data.clickThrough || !!data.clickFeedbackFromWidget',
                        },
                        {
                            name: 'clickAnimationDuration',
                            type: 'slider',
                            min: 100,
                            max: 2000,
                            step: 50,
                            default: 400,
                            label: 'click_animation_duration',
                            hidden: `${CLICK_ANIM_OFF}`,
                        },
                        {
                            name: 'clickAnimationStrength',
                            type: 'slider',
                            min: 10,
                            max: 300,
                            step: 10,
                            default: 100,
                            label: 'click_animation_strength',
                            hidden: `${CLICK_ANIM_OFF}`,
                        },
                        {
                            name: 'clickAnimationColor',
                            type: 'color',
                            label: 'click_animation_color',
                            hidden: `${CLICK_ANIM_OFF} || (data.clickAnimation !== "ripple" && data.clickAnimation !== "pulse")`,
                        },
                    ],
                },
                {
                    name: 'attr_group_state_default',
                    label: 'attr_group_state_default',
                    fields: [
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_text_and_content',
                        },
                        {
                            name: 'text',
                            type: 'html',
                            label: 'text',
                            hidden: 'data.mode == "separatedButtons"',
                        },
                        {
                            name: 'icon',
                            type: 'icon64',
                            label: 'icon',
                            hidden: 'data.mode == "separatedButtons" || data.contentType != "icon"',
                        },
                        {
                            name: 'image',
                            type: 'image',
                            label: 'image',
                            hidden: 'data.mode == "separatedButtons" || data.contentType != "image"',
                        },
                        {
                            name: 'html',
                            type: 'html',
                            label: 'text_html',
                            hidden: 'data.mode == "separatedButtons" || data.contentType != "html"',
                        },
                        {
                            name: 'viewInWidget',
                            type: 'views',
                            label: 'view_in_widget',
                            hidden: 'data.mode == "separatedButtons" || data.contentType != "viewInWidget"',
                        },
                        {
                            name: 'contentBlinkInterval',
                            type: 'slider',
                            min: 0,
                            max: 2000,
                            step: 100,
                            default: 0,
                            label: 'content_blink_interval',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_colors',
                        },
                        {
                            label: 'from_widget',
                            name: 'defaultColorsStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'contentColor',
                            type: 'color',
                            label: 'content_color',
                            hidden: '!!data.defaultColorsStyleFromWidget || data.mode == "separatedButtons" || (data.contentType != "icon" && data.contentType != "image")',
                        },
                        {
                            name: 'background',
                            type: 'color',
                            label: 'background',
                            hidden: '!!data.defaultColorsStyleFromWidget',
                        },
                        {
                            name: 'textColor',
                            type: 'color',
                            label: 'text_color',
                            hidden: '!!data.defaultColorsStyleFromWidget',
                        },
                        {
                            name: 'borderColor',
                            type: 'color',
                            label: 'border_color',
                            hidden: '!!data.defaultColorsStyleFromWidget',
                        },
                        {
                            name: 'outerShadowColor',
                            type: 'color',
                            label: 'outer_shadow_color',
                            default: 'rgba(0, 0, 0, 1)',
                            hidden: '!!data.defaultColorsStyleFromWidget',
                        },
                        {
                            name: 'innerShadowColor',
                            type: 'color',
                            label: 'inner_shadow_color',
                            hidden: '!!data.defaultColorsStyleFromWidget',
                        },
                    ],
                },
                {
                    name: 'countStates',
                    indexFrom: 1,
                    indexTo: 'countStates',
                    label: 'attr_group_states',
                    fields: [
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_condition',
                        },
                        {
                            name: 'compareBy',
                            type: 'select',
                            options: [
                                { value: 'default', label: 'compare_by_widget_default' },
                                { value: 'value', label: 'value' },
                                { value: 'view', label: 'view' },
                            ],
                            default: 'default',
                            label: 'compare_by',
                            hidden: 'data.mode == "separatedButtons"',
                            tooltip: 'tooltip_compare_by',
                        },
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'oid',
                            hidden: '(data.type == "nav" && data["compareBy" + index] != "value") || data["compareBy" + index] == "view" || data.mode == "separatedButtons"',
                            tooltip: 'tooltip_state_oid',
                        },
                        {
                            name: 'comparisonOperator',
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
                            hidden: 'data.type == "nav" || data["compareBy" + index] == "view" || data.mode == "separatedButtons"',
                        },
                        {
                            name: 'value',
                            type: 'text',
                            label: 'value',
                            hidden: '(data.type == "nav" && data["compareBy" + index] != "value") || data["compareBy" + index] == "view"',
                        },
                        {
                            name: 'view',
                            type: 'views',
                            label: 'view',
                            hidden: '(data.type != "nav" && data["compareBy" + index] != "view") || data["compareBy" + index] == "value"',
                        },
                        {
                            name: 'disableClickWhenActive',
                            type: 'checkbox',
                            default: false,
                            label: 'disable_click_when_active',
                            hidden: 'data.type == "readonly"',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_text_and_content',
                        },
                        {
                            name: 'text',
                            type: 'html',
                            label: 'text',
                        },
                        {
                            name: 'textTrue',
                            type: 'html',
                            label: 'text_true',
                            hidden: 'data.mode == "singleButton"',
                        },
                        {
                            name: 'icon',
                            type: 'icon64',
                            label: 'icon',
                            hidden: 'data.contentType != "icon"',
                        },
                        {
                            name: 'iconTrue',
                            type: 'icon64',
                            label: 'icon_true',
                            hidden: 'data.mode == "singleButton" || data.contentType != "icon"',
                        },
                        {
                            name: 'image',
                            type: 'image',
                            label: 'image',
                            hidden: 'data.contentType != "image"',
                        },
                        {
                            name: 'imageTrue',
                            type: 'image',
                            label: 'image_true',
                            hidden: 'data.mode == "singleButton" || data.contentType != "image"',
                        },
                        {
                            name: 'html',
                            type: 'html',
                            label: 'text_html',
                            hidden: 'data.contentType != "html"',
                        },
                        {
                            name: 'htmlTrue',
                            type: 'html',
                            label: 'text_html_true',
                            hidden: 'data.mode == "singleButton" || data.contentType != "html"',
                        },
                        {
                            name: 'viewInWidget',
                            type: 'views',
                            label: 'view_in_widget',
                            hidden: 'data.contentType != "viewInWidget"',
                        },
                        {
                            name: 'viewInWidgetTrue',
                            type: 'views',
                            label: 'view_in_widget_true',
                            hidden: 'data.mode == "singleButton" || data.contentType != "viewInWidget"',
                        },
                        {
                            name: 'contentBlinkInterval',
                            type: 'slider',
                            min: 0,
                            max: 2000,
                            step: 100,
                            default: 0,
                            label: 'content_blink_interval',
                        },
                        {
                            name: 'contentMirror',
                            type: 'select',
                            options: [
                                { value: '', label: 'mirror_inherit' },
                                { value: 'true', label: 'mirror_on' },
                                { value: 'false', label: 'mirror_off' },
                            ],
                            default: '',
                            label: 'mirror',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_colors',
                        },
                        {
                            label: 'from_widget',
                            name: 'stateColorsStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'contentColor',
                            type: 'color',
                            label: 'content_color',
                            hidden: '!!data["stateColorsStyleFromWidget" + index] || data.contentType != "icon" && data.contentType != "image"',
                        },
                        {
                            name: 'contentColorTrue',
                            type: 'color',
                            label: 'content_color_true',
                            hidden: '!!data["stateColorsStyleFromWidget" + index] || data.mode == "singleButton" || data.contentType != "icon"',
                        },
                        {
                            name: 'background',
                            type: 'color',
                            default: 'rgb(69,86,24)',
                            label: 'background',
                            hidden: '!!data["stateColorsStyleFromWidget" + index]',
                        },
                        {
                            name: 'backgroundTrue',
                            type: 'color',
                            default: 'rgb(69,86,24)',
                            label: 'background_true',
                            hidden: '!!data["stateColorsStyleFromWidget" + index] || data.mode == "singleButton"',
                        },
                        {
                            name: 'textColor',
                            type: 'color',
                            label: 'text_color',
                            hidden: '!!data["stateColorsStyleFromWidget" + index]',
                        },
                        {
                            name: 'textColorTrue',
                            type: 'color',
                            label: 'text_color_true',
                            hidden: '!!data["stateColorsStyleFromWidget" + index] || data.mode == "singleButton"',
                        },
                        {
                            name: 'borderColor',
                            type: 'color',
                            label: 'border_color',
                            hidden: '!!data["stateColorsStyleFromWidget" + index]',
                        },
                        {
                            name: 'borderColorTrue',
                            type: 'color',
                            label: 'border_color_true',
                            hidden: '!!data["stateColorsStyleFromWidget" + index] || data.mode == "singleButton"',
                        },
                        {
                            name: 'outerShadowColor',
                            type: 'color',
                            label: 'outer_shadow_color',
                            hidden: '!!data["stateColorsStyleFromWidget" + index]',
                            default: 'rgb(0,0,0)',
                        },
                        {
                            name: 'outerShadowColorTrue',
                            type: 'color',
                            label: 'outer_shadow_color_true',
                            hidden: '!!data["stateColorsStyleFromWidget" + index] || data.mode == "singleButton"',
                            default: 'rgb(0,0,0)',
                        },
                        {
                            name: 'innerShadowColor',
                            type: 'color',
                            label: 'inner_shadow_color',
                            hidden: '!!data["stateColorsStyleFromWidget" + index]',
                        },
                        {
                            name: 'innerShadowColorTrue',
                            type: 'color',
                            label: 'inner_shadow_color_true',
                            hidden: '!!data["stateColorsStyleFromWidget" + index] || data.mode == "singleButton"',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_content',
                        },
                        {
                            name: 'contentSize',
                            type: 'slider',
                            min: 0,
                            max: 100,
                            step: 1,
                            default: 0,
                            label: 'content_size',
                        },
                    ],
                },

                {
                    name: 'attr_content_color_picker',
                    label: 'attr_content_color_picker',
                    hidden: 'data.contentType != "colorPicker"',
                    fields: [
                        {
                            name: 'colorPickerColorModel',
                            type: 'select',
                            options: [
                                { value: 'hex', label: 'hex' },
                                { value: 'hex8', label: 'hex_8' },
                                { value: 'rgb', label: 'rgb' },
                                { value: 'rgbScaled', label: 'rgb_scaled' },
                                { value: 'hsl', label: 'hsl' },
                                { value: 'hsv', label: 'hsv' },
                                { value: 'cie', label: 'cie' },
                            ],
                            default: 'hex',
                            label: 'color_model',
                        },
                        {
                            name: 'colorPickerOid',
                            type: 'id',
                            hidden: 'data.colorPickerColorModel === "rgb" || data.colorPickerColorModel === "rgbScaled" || data.colorPickerColorModel === "hsl" || data.colorPickerColorModel === "hsv"',
                            label: 'oid',
                        },
                        {
                            name: 'colorPickerOid1',
                            type: 'id',
                            hidden: 'data.colorPickerColorModel !== "rgb" && data.colorPickerColorModel !== "rgbScaled" && data.colorPickerColorModel !== "hsl" && data.colorPickerColorModel !== "hsv"',
                            label: 'oid_value_1',
                            tooltip: 'oid_color_1_tooltip',
                        },
                        {
                            name: 'colorPickerOid2',
                            type: 'id',
                            hidden: 'data.colorPickerColorModel !== "rgb" && data.colorPickerColorModel !== "rgbScaled" && data.colorPickerColorModel !== "hsl" && data.colorPickerColorModel !== "hsv"',
                            label: 'oid_value_2',
                            tooltip: 'oid_color_2_tooltip',
                        },
                        {
                            name: 'colorPickerOid3',
                            type: 'id',
                            hidden: 'data.colorPickerColorModel !== "rgb" && data.colorPickerColorModel !== "rgbScaled" && data.colorPickerColorModel !== "hsl" && data.colorPickerColorModel !== "hsv"',
                            label: 'oid_value_3',
                            tooltip: 'oid_color_3_tooltip',
                        },
                        {
                            name: 'colorPickerRgbMaxValue',
                            type: 'number',
                            default: 1023,
                            label: 'max_value',
                            hidden: 'data.colorPickerColorModel !== "rgbScaled"',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_layout_size',
                        },
                        {
                            name: 'colorPickerWidth',
                            type: 'slider',
                            min: 0,
                            max: 500,
                            step: 1,
                            default: 200,
                            label: 'width',
                        },
                        {
                            name: 'colorPickerHandleSize',
                            type: 'slider',
                            min: 0,
                            max: 20,
                            step: 1,
                            default: 8,
                            label: 'handle_size',
                        },
                        {
                            name: 'colorPickerHandleMargin',
                            type: 'slider',
                            min: 0,
                            max: 20,
                            step: 1,
                            default: 6,
                            label: 'handle_margin',
                        },
                        {
                            name: 'colorPickerComponentsSpace',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 12,
                            label: 'components_space',
                        },
                        {
                            name: 'colorPickerDirection',
                            type: 'select',
                            options: [
                                { value: 'vertical', label: 'vertical' },
                                { value: 'horizontal', label: 'horizontal' },
                            ],
                            default: 'vertical',
                            label: 'direction',
                        },
                        {
                            name: 'colorPickerBorderWidth',
                            type: 'slider',
                            min: 0,
                            max: 10,
                            step: 1,
                            default: 0,
                            label: 'border_width',
                        },
                        {
                            name: 'colorPickerBorderColor',
                            type: 'color',
                            label: 'border_color',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_components',
                        },
                        {
                            name: 'colorPickerShowWheel',
                            type: 'checkbox',
                            default: true,
                            label: 'show_wheel',
                        },
                        {
                            name: 'colorPickerShowBox',
                            type: 'checkbox',
                            label: 'show_box',
                        },
                        {
                            name: 'colorPickerShowHue',
                            type: 'checkbox',
                            label: 'show_hue',
                        },
                        {
                            name: 'colorPickerShowSaturation',
                            type: 'checkbox',
                            default: true,
                            label: 'show_Saturation',
                        },
                        {
                            name: 'colorPickerShowValue',
                            type: 'checkbox',
                            default: true,
                            label: 'show_value',
                        },
                        {
                            name: 'colorPickerShowRed',
                            type: 'checkbox',
                            label: 'show_red',
                        },
                        {
                            name: 'colorPickerShowGreen',
                            type: 'checkbox',
                            label: 'show_green',
                        },
                        {
                            name: 'colorPickerShowBlue',
                            type: 'checkbox',
                            label: 'show_blue',
                        },
                        {
                            name: 'colorPickerShowAlpha',
                            type: 'checkbox',
                            label: 'show_Alpha',
                        },
                        {
                            name: 'colorPickerShowKelvin',
                            type: 'checkbox',
                            label: 'show_kelvin',
                        },
                    ],
                },

                {
                    name: 'attr_content_analog_clock',
                    label: 'attr_content_analog_clock',
                    hidden: 'data.contentType != "analogClock"',
                    fields: [
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_clock_face',
                        },
                        {
                            name: 'analogClockTimeZone',
                            type: 'auto',
                            options: TIME_ZONES,
                            noTranslation: true,
                            label: 'time_zone',
                            tooltip: 'tooltip_time_zone',
                        },
                        {
                            name: 'analogClockFaceDesign',
                            type: 'select',
                            options: [
                                { value: 'classic', label: 'classic' },
                                { value: 'modern', label: 'modern' },
                                { value: 'minimal', label: 'minimal' },
                                { value: 'dashes', label: 'dashes' },
                                { value: 'custom', label: 'custom' },
                            ],
                            default: 'classic',
                            label: 'design',
                        },
                        {
                            name: 'analogClockCustomTickInterval',
                            type: 'select',
                            options: [
                                { value: 'hours', label: 'hours_only' },
                                { value: 'minutes', label: 'minutes_as_small' },
                                { value: 'both', label: 'both' },
                            ],
                            default: 'hours',
                            label: 'tick_interval',
                            hidden: 'data.analogClockFaceDesign != "custom"',
                        },
                        {
                            name: 'analogClockCustomTickThickness',
                            type: 'slider',
                            min: 0.5,
                            max: 5,
                            step: 0.5,
                            default: 1.5,
                            label: 'tick_thickness',
                            hidden: 'data.analogClockFaceDesign != "custom"',
                        },
                        {
                            name: 'analogClockCustomTickThicknessMain',
                            type: 'slider',
                            min: 0.5,
                            max: 5,
                            step: 0.5,
                            default: 2,
                            label: 'tick_thickness_main',
                            hidden: 'data.analogClockFaceDesign != "custom"',
                        },
                        {
                            name: 'analogClockCustomTickLength',
                            type: 'slider',
                            min: 2,
                            max: 15,
                            step: 1,
                            default: 5,
                            label: 'tick_length',
                            hidden: 'data.analogClockFaceDesign != "custom"',
                        },
                        {
                            name: 'analogClockCustomTickLengthMain',
                            type: 'slider',
                            min: 2,
                            max: 15,
                            step: 1,
                            default: 9,
                            label: 'tick_length_main',
                            hidden: 'data.analogClockFaceDesign != "custom"',
                        },
                        {
                            name: 'analogClockCustomShowNumbers',
                            type: 'select',
                            options: [
                                { value: 'all', label: 'all_numbers' },
                                { value: 'main', label: 'main_hours_only' },
                                { value: 'none', label: 'none' },
                            ],
                            default: 'all',
                            label: 'show_numbers',
                            hidden: 'data.analogClockFaceDesign != "custom"',
                        },
                        {
                            name: 'analogClockCustomNumberSize',
                            type: 'slider',
                            min: 4,
                            max: 16,
                            step: 1,
                            default: 8,
                            label: 'number_size',
                            hidden: 'data.analogClockFaceDesign != "custom" || data.analogClockCustomShowNumbers == "none"',
                        },
                        {
                            name: 'analogClockCustomNumberOffset',
                            type: 'slider',
                            min: 10,
                            max: 45,
                            step: 1,
                            default: 30,
                            label: 'number_offset',
                            hidden: 'data.analogClockFaceDesign != "custom" || data.analogClockCustomShowNumbers == "none"',
                        },
                        {
                            name: 'analogClockFaceColor',
                            type: 'color',
                            default: 'rgb(0, 0, 0)',
                            label: 'color',
                        },
                        {
                            name: 'analogClockBackgroundColor',
                            type: 'color',
                            default: 'rgb(255, 255, 255)',
                            label: 'background',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_clock_ring',
                        },
                        {
                            name: 'analogClockShowRing',
                            type: 'checkbox',
                            default: true,
                            label: 'show_ring',
                        },
                        {
                            name: 'analogClockRingThickness',
                            type: 'slider',
                            min: 0.5,
                            max: 5,
                            step: 0.5,
                            default: 1,
                            label: 'ring_thickness',
                            hidden: '!data.analogClockShowRing',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_hour_hand',
                        },
                        {
                            name: 'analogClockShowHourHand',
                            type: 'checkbox',
                            default: true,
                            label: 'show',
                        },
                        {
                            name: 'analogClockHourHandDesign',
                            type: 'select',
                            options: [
                                { value: 'classic', label: 'classic' },
                                { value: 'modern', label: 'modern' },
                                { value: 'arrow', label: 'arrow' },
                            ],
                            default: 'classic',
                            label: 'design',
                            hidden: '!data.analogClockShowHourHand',
                        },
                        {
                            name: 'analogClockHourHandColor',
                            type: 'color',
                            default: 'rgb(0, 0, 0)',
                            label: 'color',
                            hidden: '!data.analogClockShowHourHand',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_minute_hand',
                        },
                        {
                            name: 'analogClockShowMinuteHand',
                            type: 'checkbox',
                            default: true,
                            label: 'show',
                        },
                        {
                            name: 'analogClockMinuteHandDesign',
                            type: 'select',
                            options: [
                                { value: 'classic', label: 'classic' },
                                { value: 'modern', label: 'modern' },
                                { value: 'arrow', label: 'arrow' },
                            ],
                            default: 'classic',
                            label: 'design',
                            hidden: '!data.analogClockShowMinuteHand',
                        },
                        {
                            name: 'analogClockMinuteHandColor',
                            type: 'color',
                            default: 'rgb(0, 0, 0)',
                            label: 'color',
                            hidden: '!data.analogClockShowMinuteHand',
                        },
                        {
                            name: '',
                            type: 'delimiter',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_second_hand',
                        },
                        {
                            name: 'analogClockShowSecondHand',
                            type: 'checkbox',
                            default: true,
                            label: 'show',
                        },
                        {
                            name: 'analogClockSecondHandDesign',
                            type: 'select',
                            options: [
                                { value: 'classic', label: 'classic' },
                                { value: 'modern', label: 'modern' },
                                { value: 'arrow', label: 'arrow' },
                            ],
                            default: 'classic',
                            label: 'design',
                            hidden: '!data.analogClockShowSecondHand',
                        },
                        {
                            name: 'analogClockSecondHandColor',
                            type: 'color',
                            default: 'rgb(255, 0, 0)',
                            label: 'color',
                            hidden: '!data.analogClockShowSecondHand',
                        },
                    ],
                },

                {
                    name: 'attr_content_digital_clock',
                    label: 'attr_content_digital_clock',
                    hidden: 'data.contentType != "digitalClock"',
                    fields: [
                        {
                            name: 'digitalClockStyle',
                            type: 'select',
                            options: [
                                { value: 'text', label: 'clock_style_text' },
                                { value: 'flip', label: 'clock_style_flip' },
                                { value: 'segment', label: 'clock_style_segment' },
                            ],
                            default: 'text',
                            label: 'design',
                        },
                        {
                            name: 'digitalClockTimeZone',
                            type: 'auto',
                            options: TIME_ZONES,
                            noTranslation: true,
                            label: 'time_zone',
                            tooltip: 'tooltip_time_zone',
                        },
                        {
                            name: 'digitalClockHourFormat',
                            type: 'select',
                            options: [
                                { value: '24', label: 'hour_format_24' },
                                { value: '12', label: 'hour_format_12' },
                            ],
                            default: '24',
                            label: 'hour_format',
                        },
                        {
                            name: 'digitalClockShowAmPm',
                            type: 'checkbox',
                            default: true,
                            label: 'show_am_pm',
                            hidden: 'data.digitalClockHourFormat != "12"',
                        },
                        {
                            name: 'digitalClockLeadingZero',
                            type: 'checkbox',
                            default: true,
                            label: 'leading_zero',
                        },
                        {
                            name: 'digitalClockShowSeconds',
                            type: 'checkbox',
                            default: false,
                            label: 'show_seconds',
                        },
                        {
                            name: 'digitalClockSmallSeconds',
                            type: 'checkbox',
                            default: false,
                            label: 'small_seconds',
                            hidden: '!data.digitalClockShowSeconds',
                        },
                        {
                            name: 'digitalClockBlinkSeparator',
                            type: 'checkbox',
                            default: false,
                            label: 'blink_separator',
                        },
                        {
                            name: 'digitalClockDateFormat',
                            type: 'select',
                            options: [
                                { value: 'none', label: 'none' },
                                { value: 'numeric', label: 'date_format_numeric' },
                                { value: 'short', label: 'date_format_short' },
                                { value: 'long', label: 'date_format_long' },
                                { value: 'weekday', label: 'date_format_weekday' },
                                { value: 'weekdayShort', label: 'date_format_weekday_short' },
                            ],
                            default: 'none',
                            label: 'date_format',
                        },
                        {
                            name: 'digitalClockDatePosition',
                            type: 'select',
                            options: [
                                { value: 'below', label: 'below' },
                                { value: 'above', label: 'above' },
                            ],
                            default: 'below',
                            label: 'date_position',
                            hidden: '!data.digitalClockDateFormat || data.digitalClockDateFormat == "none"',
                        },
                        {
                            name: 'digitalClockDateSize',
                            type: 'slider',
                            min: 10,
                            max: 100,
                            step: 5,
                            default: 30,
                            label: 'date_size',
                            hidden: '!data.digitalClockDateFormat || data.digitalClockDateFormat == "none"',
                        },
                        {
                            name: 'digitalClockScale',
                            type: 'slider',
                            min: 10,
                            max: 100,
                            step: 5,
                            default: 90,
                            label: 'size_percent',
                        },
                        {
                            name: 'digitalClockColor',
                            type: 'color',
                            label: 'color',
                        },
                        {
                            name: 'digitalClockFlipColor',
                            type: 'color',
                            default: 'rgb(43, 43, 43)',
                            label: 'flip_card_color',
                            hidden: 'data.digitalClockStyle != "flip"',
                        },
                        {
                            name: 'digitalClockFlipGrouping',
                            type: 'select',
                            options: [
                                { value: 'pair', label: 'flip_grouping_pair' },
                                { value: 'digit', label: 'flip_grouping_digit' },
                            ],
                            default: 'pair',
                            label: 'flip_grouping',
                            hidden: 'data.digitalClockStyle != "flip"',
                        },
                        {
                            name: 'digitalClockFlipRadius',
                            type: 'slider',
                            min: 0,
                            max: 40,
                            step: 1,
                            default: 10,
                            label: 'corner_radius',
                            hidden: 'data.digitalClockStyle != "flip"',
                        },
                        {
                            name: 'digitalClockFlipDuration',
                            type: 'slider',
                            min: 0,
                            max: 900,
                            step: 50,
                            default: 500,
                            label: 'flip_duration',
                            hidden: 'data.digitalClockStyle != "flip"',
                        },
                        {
                            name: 'digitalClockSegmentOffColor',
                            type: 'color',
                            default: 'rgba(128, 128, 128, 0.2)',
                            label: 'segment_off_color',
                            tooltip: 'tooltip_segment_off_color',
                            hidden: 'data.digitalClockStyle != "segment"',
                        },
                        {
                            name: 'digitalClockSegmentShape',
                            type: 'select',
                            options: [
                                { value: 'pointed', label: 'segment_shape_pointed' },
                                { value: 'rect', label: 'segment_shape_rect' },
                            ],
                            default: 'pointed',
                            label: 'segment_shape',
                            hidden: 'data.digitalClockStyle != "segment"',
                        },
                        {
                            name: 'digitalClockSegmentThickness',
                            type: 'slider',
                            min: 4,
                            max: 20,
                            step: 0.5,
                            default: 10,
                            label: 'segment_thickness',
                            hidden: 'data.digitalClockStyle != "segment"',
                        },
                        {
                            name: 'digitalClockSegmentGap',
                            type: 'slider',
                            min: 0,
                            max: 6,
                            step: 0.5,
                            default: 1.5,
                            label: 'segment_gap',
                            hidden: 'data.digitalClockStyle != "segment"',
                        },
                        {
                            name: 'digitalClockSegmentRounding',
                            type: 'slider',
                            min: 0,
                            max: 100,
                            step: 5,
                            default: 0,
                            label: 'segment_rounding',
                            hidden: 'data.digitalClockStyle != "segment"',
                        },
                        {
                            name: 'digitalClockSegmentSlant',
                            type: 'slider',
                            min: 0,
                            max: 20,
                            step: 1,
                            default: 0,
                            label: 'segment_slant',
                            hidden: 'data.digitalClockStyle != "segment"',
                        },
                    ],
                },

                // CSS Settings
                {
                    // Hover colors: no defaults on purpose – an empty field leaves that color unchanged on hover
                    name: 'attr_group_hover',
                    label: 'attr_group_hover',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'hoverFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_hover_colors_help',
                            hidden: '!!data.hoverFromWidget',
                        },
                        {
                            name: 'contentColorHover',
                            type: 'color',
                            label: 'content_color',
                            hidden: '!!data.hoverFromWidget || (data.contentType != "icon" && data.contentType != "image")',
                        },
                        {
                            name: 'backgroundHover',
                            type: 'color',
                            label: 'background',
                            hidden: '!!data.hoverFromWidget',
                        },
                        {
                            name: 'textColorHover',
                            type: 'color',
                            label: 'text_color',
                            hidden: '!!data.hoverFromWidget',
                        },
                        {
                            name: 'borderColorHover',
                            type: 'color',
                            label: 'border_color',
                            hidden: '!!data.hoverFromWidget',
                        },
                        {
                            name: 'outerShadowColorHover',
                            type: 'color',
                            label: 'outer_shadow_color',
                            hidden: '!!data.hoverFromWidget',
                        },
                        {
                            name: 'innerShadowColorHover',
                            type: 'color',
                            label: 'inner_shadow_color',
                            hidden: '!!data.hoverFromWidget',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_text',
                    label: 'attr_group_css_text',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'textStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'textDecoration',
                            type: 'select',
                            options: [
                                { value: 'none', label: 'none' },
                                { value: 'underline', label: 'underline' },
                                { value: 'overline', label: 'overline' },
                                { value: 'line-through', label: 'line-through' },
                            ],
                            default: 'none',
                            label: 'text_decoration',
                            hidden: '!!data.textStyleFromWidget',
                        },
                        {
                            name: 'textMarginTop',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'margin_top',
                            hidden: '!!data.textStyleFromWidget',
                        },
                        {
                            name: 'textMarginBottom',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'margin_bottom',
                            hidden: '!!data.textStyleFromWidget',
                        },
                        {
                            name: 'textMarginLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'margin_left',
                            hidden: '!!data.textStyleFromWidget',
                        },
                        {
                            name: 'textMarginRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'margin_right',
                            hidden: '!!data.textStyleFromWidget',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_content',
                    label: 'attr_group_css_content',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'contentStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'contentType',
                            type: 'select',
                            options: [
                                { value: 'icon', label: 'icon' },
                                { value: 'image', label: 'image' },
                                { value: 'html', label: 'text_html' },
                                { value: 'viewInWidget', label: 'view_in_widget' },
                                { value: 'colorPicker', label: 'color_picker' },
                                { value: 'analogClock', label: 'analog_clock' },
                                { value: 'digitalClock', label: 'digital_clock' },
                            ],
                            default: 'icon',
                            label: 'content_type',
                            tooltip: 'tooltip_content_type',
                        },
                        {
                            name: 'scaleContentToFit',
                            type: 'checkbox',
                            default: false,
                            label: 'scale_to_fit',
                            hidden: 'data.contentType != "viewInWidget"',
                        },
                        {
                            name: 'contentMarginTop',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'margin_top',
                            hidden: '!!data.contentStyleFromWidget',
                        },
                        {
                            name: 'contentMarginBottom',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'margin_bottom',
                            hidden: '!!data.contentStyleFromWidget',
                        },
                        {
                            name: 'contentMarginLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'margin_left',
                            hidden: '!!data.contentStyleFromWidget',
                        },
                        {
                            name: 'contentMarginRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'margin_right',
                            hidden: '!!data.contentStyleFromWidget',
                        },
                        {
                            name: 'contentSize',
                            type: 'slider',
                            min: 0,
                            max: 100,
                            step: 1,
                            default: 40,
                            label: 'content_size',
                            hidden: '!!data.contentStyleFromWidget || data.contentType == "digitalClock" || (data.contentType == "image" && data.imageObjectFit)',
                        },
                        {
                            name: 'contentRotation',
                            type: 'slider',
                            min: -180,
                            max: 180,
                            step: 1,
                            default: 0,
                            label: 'rotation',
                            hidden: '!!data.contentStyleFromWidget',
                        },
                        {
                            name: 'contentMirror',
                            type: 'checkbox',
                            default: false,
                            label: 'mirror',
                            hidden: '!!data.contentStyleFromWidget',
                        },

                        {
                            name: '',
                            type: 'delimiter',
                            hidden: 'data.contentType != "image"',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_image_resize_and_position',
                            hidden: 'data.contentType != "image"',
                        },
                        {
                            name: 'imageObjectFit',
                            type: 'select',
                            options: [
                                { value: '', label: 'none' },
                                { value: 'contain', label: 'contain' },
                                { value: 'cover', label: 'cover' },
                                { value: 'fill', label: 'fill' },
                                { value: 'repeat', label: 'repeat' },
                            ],
                            default: '',
                            label: 'fill_type',
                            hidden: '!!data.contentStyleFromWidget || data.contentType != "image"',
                        },
                        {
                            name: 'imageBackgroundSize',
                            type: 'slider',
                            min: 0,
                            max: 1000,
                            step: 1,
                            default: 100,
                            label: 'scale',
                            hidden: '!!data.contentStyleFromWidget || data.imageObjectFit != "repeat" || data.contentType != "image"',
                        },
                        {
                            name: 'imageObjectPosition',
                            type: 'select',
                            options: [
                                { value: 'none', label: 'none' },
                                { value: 'top', label: 'top' },
                                { value: 'bottom', label: 'bottom' },
                                { value: 'left', label: 'left' },
                                { value: 'right', label: 'right' },
                                { value: 'center', label: 'center' },
                            ],
                            default: 'none',
                            label: 'position',
                            hidden: '!!data.contentStyleFromWidget || data.contentType != "image" || data.imageObjectFit == "none"',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_alignment',
                    label: 'attr_group_css_alignment',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'alignmentStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'flexDirection',
                            type: 'select',
                            options: [
                                { value: 'row', label: 'row' },
                                { value: 'column', label: 'column' },
                            ],
                            default: 'column',
                            label: 'direction',
                            hidden: '!!data.alignmentStyleFromWidget',
                        },
                        {
                            name: 'alignItems',
                            type: 'select',
                            options: [
                                { value: 'flex-start', label: 'start' },
                                { value: 'center', label: 'center' },
                                { value: 'flex-end', label: 'end' },
                                { value: 'space-between', label: 'space between' },
                            ],
                            default: 'space-between',
                            label: 'alignment',
                            hidden: '!!data.alignmentStyleFromWidget',
                        },
                        {
                            name: 'textAlign',
                            type: 'select',
                            options: [
                                { value: 'start', label: 'start' },
                                { value: 'center', label: 'center' },
                                { value: 'end', label: 'end' },
                            ],
                            default: 'start',
                            label: 'text_align',
                            hidden: '!!data.alignmentStyleFromWidget',
                        },
                        {
                            name: 'contentAlign',
                            type: 'select',
                            options: [
                                { value: 'start', label: 'start' },
                                { value: 'center', label: 'center' },
                                { value: 'end', label: 'end' },
                            ],
                            default: 'center',
                            label: 'content_align',
                            hidden: '!!data.alignmentStyleFromWidget',
                        },
                        {
                            name: 'invertOrder',
                            type: 'checkbox',
                            label: 'invert_order',
                            hidden: '!!data.alignmentStyleFromWidget',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_transparency',
                    label: 'attr_group_css_transparency',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'transparencyStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'backgroundOpacity',
                            type: 'slider',
                            min: 0,
                            max: 1,
                            step: 0.1,
                            default: 1,
                            label: 'background_opacity',
                            hidden: '!!data.transparencyStyleFromWidget',
                        },
                        {
                            name: 'contentOpacity',
                            type: 'slider',
                            min: 0,
                            max: 1,
                            step: 0.1,
                            default: 1,
                            label: 'content_opacity',
                            hidden: '!!data.transparencyStyleFromWidget',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_spacing',
                    label: 'attr_group_css_spacing',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'spacingStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'paddingLeft',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 10,
                            label: 'padding_left',
                            hidden: '!!data.spacingStyleFromWidget',
                        },
                        {
                            name: 'paddingRight',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 10,
                            label: 'padding_right',
                            hidden: '!!data.spacingStyleFromWidget',
                        },
                        {
                            name: 'paddingTop',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 10,
                            label: 'padding_top',
                            hidden: '!!data.spacingStyleFromWidget',
                        },
                        {
                            name: 'paddingBottom',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 10,
                            label: 'padding_bottom',
                            hidden: '!!data.spacingStyleFromWidget',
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
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'borderCornerStyle',
                            type: 'select',
                            options: [
                                { value: 'rounded', label: 'corner_style_rounded' },
                                { value: 'chamfered', label: 'corner_style_chamfered' },
                            ],
                            default: 'rounded',
                            label: 'corner_style',
                            hidden: '!!data.borderRadiusStyleFromWidget',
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
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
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
                    name: 'attr_group_css_border_anim',
                    label: 'attr_group_css_border_anim',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'borderAnimStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_border_anim_needs_border',
                            hidden: `!(${BORDER_NONE}) || !!data.borderAnimStyleFromWidget || !!data.borderStyleFromWidget`,
                        },
                        {
                            name: 'borderAnimStyle',
                            type: 'select',
                            options: ['none', 'gradient', 'spark', 'ants', 'pulse', 'colorshift'].map(value => ({
                                value,
                                label: `border_anim_${value}`,
                            })),
                            default: 'none',
                            label: 'border_anim_style',
                            hidden: BORDER_ANIM_OFF,
                        },
                        {
                            name: 'borderAnimWhen',
                            type: 'select',
                            options: ['always', 'active', 'hover'].map(value => ({
                                value,
                                label: `border_anim_when_${value}`,
                            })),
                            default: 'always',
                            label: 'border_anim_when',
                            hidden: `${BORDER_ANIM_OFF} || !data.borderAnimStyle || data.borderAnimStyle === "none"`,
                        },
                        {
                            name: 'borderAnimColor1',
                            type: 'color',
                            default: '#00e5ff',
                            label: 'border_anim_color1',
                            hidden: `${BORDER_ANIM_OFF} || !data.borderAnimStyle || data.borderAnimStyle === "none"`,
                        },
                        {
                            name: 'borderAnimColor2',
                            type: 'color',
                            label: 'border_anim_color2',
                            hidden: `${BORDER_ANIM_OFF} || !data.borderAnimStyle || data.borderAnimStyle === "none" || data.borderAnimStyle === "pulse"`,
                        },
                        {
                            name: 'borderAnimColor3',
                            type: 'color',
                            label: 'border_anim_color3',
                            hidden: `${BORDER_ANIM_OFF} || (data.borderAnimStyle !== "gradient" && data.borderAnimStyle !== "colorshift")`,
                        },
                        {
                            name: 'borderAnimSpeed',
                            type: 'slider',
                            min: 0.5,
                            max: 20,
                            step: 0.5,
                            default: 4,
                            label: 'border_anim_speed',
                            hidden: `${BORDER_ANIM_OFF} || !data.borderAnimStyle || data.borderAnimStyle === "none"`,
                        },
                        {
                            name: 'borderAnimLength',
                            type: 'slider',
                            min: 5,
                            max: 90,
                            step: 5,
                            default: 25,
                            label: 'border_anim_length',
                            hidden: `${BORDER_ANIM_OFF} || data.borderAnimStyle !== "spark"`,
                        },
                        {
                            name: 'borderAnimDashes',
                            type: 'slider',
                            min: 4,
                            max: 60,
                            step: 2,
                            default: 24,
                            label: 'border_anim_dashes',
                            hidden: `${BORDER_ANIM_OFF} || data.borderAnimStyle !== "ants"`,
                        },
                        {
                            name: 'borderAnimReverse',
                            type: 'checkbox',
                            default: false,
                            label: 'border_anim_reverse',
                            hidden: `${BORDER_ANIM_OFF} || !data.borderAnimStyle || data.borderAnimStyle === "none"`,
                        },
                        {
                            name: 'borderAnimGlow',
                            type: 'slider',
                            min: 0,
                            max: 30,
                            step: 1,
                            default: 0,
                            label: 'border_anim_glow',
                            hidden: `${BORDER_ANIM_OFF} || !data.borderAnimStyle || data.borderAnimStyle === "none"`,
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
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'outerShadowX',
                            type: 'slider',
                            min: -50,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'x_offset',
                            hidden: '!!data.outerShadowStyleFromWidget',
                        },
                        {
                            name: 'outerShadowY',
                            type: 'slider',
                            min: -50,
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
                        {
                            name: 'outerShadowExtraCount',
                            type: 'slider',
                            min: 0,
                            max: 5,
                            step: 1,
                            default: 0,
                            label: 'shadow_extra_count',
                            tooltip: 'tooltip_shadow_extra_count',
                            hidden: '!!data.outerShadowStyleFromWidget',
                        },
                    ],
                },
                {
                    name: 'outerShadowExtras',
                    indexFrom: 1,
                    indexTo: 'outerShadowExtraCount',
                    label: 'attr_group_css_outer_shadow_extra',
                    hidden: '!!data.outerShadowStyleFromWidget',
                    fields: [
                        {
                            name: 'outerShadowExtraX',
                            type: 'slider',
                            min: -50,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'x_offset',
                        },
                        {
                            name: 'outerShadowExtraY',
                            type: 'slider',
                            min: -50,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'y_offset',
                        },
                        {
                            name: 'outerShadowExtraBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'blur',
                        },
                        {
                            name: 'outerShadowExtraSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'size',
                        },
                        {
                            name: 'outerShadowExtraColor',
                            type: 'color',
                            label: 'outer_shadow_color',
                            default: 'rgba(0, 0, 0, 0.5)',
                        },
                    ],
                },
                {
                    name: 'attr_group_css_inner_shadow',
                    label: 'attr_group_css_inner_shadow',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'innerShadowStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'innerShadowX',
                            type: 'slider',
                            min: -50,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'x_offset',
                            hidden: '!!data.innerShadowStyleFromWidget',
                        },
                        {
                            name: 'innerShadowY',
                            type: 'slider',
                            min: -50,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'y_offset',
                            hidden: '!!data.innerShadowStyleFromWidget',
                        },
                        {
                            name: 'innerShadowBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'blur',
                            hidden: '!!data.innerShadowStyleFromWidget',
                        },
                        {
                            name: 'innerShadowSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'size',
                            hidden: '!!data.innerShadowStyleFromWidget',
                        },
                        {
                            name: 'innerShadowExtraCount',
                            type: 'slider',
                            min: 0,
                            max: 5,
                            step: 1,
                            default: 0,
                            label: 'shadow_extra_count',
                            tooltip: 'tooltip_shadow_extra_count',
                            hidden: '!!data.innerShadowStyleFromWidget',
                        },
                    ],
                },
                {
                    name: 'innerShadowExtras',
                    indexFrom: 1,
                    indexTo: 'innerShadowExtraCount',
                    label: 'attr_group_css_inner_shadow_extra',
                    hidden: '!!data.innerShadowStyleFromWidget',
                    fields: [
                        {
                            name: 'innerShadowExtraX',
                            type: 'slider',
                            min: -50,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'x_offset',
                        },
                        {
                            name: 'innerShadowExtraY',
                            type: 'slider',
                            min: -50,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'y_offset',
                        },
                        {
                            name: 'innerShadowExtraBlur',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 2,
                            label: 'blur',
                        },
                        {
                            name: 'innerShadowExtraSize',
                            type: 'slider',
                            min: 0,
                            max: 50,
                            step: 1,
                            default: 0,
                            label: 'size',
                        },
                        {
                            name: 'innerShadowExtraColor',
                            type: 'color',
                            label: 'inner_shadow_color',
                            default: 'rgba(255, 255, 255, 0.5)',
                        },
                    ],
                },

                {
                    name: 'attr_group_css_shape',
                    label: 'attr_group_css_shape',
                    fields: [
                        {
                            label: 'from_widget',
                            name: 'shapeStyleFromWidget',
                            type: 'widget',
                            tpl: 'tplInventwoWidgetUniversal',
                            all: true,
                        },
                        {
                            name: 'shape',
                            type: 'select',
                            options: [
                                { value: 'rectangle', label: 'rectangle' },
                                { value: 'triangle', label: 'triangle' },
                                { value: 'diamond', label: 'diamond' },
                                { value: 'pentagon', label: 'pentagon' },
                                { value: 'hexagon', label: 'hexagon' },
                                { value: 'heptagon', label: 'heptagon' },
                                { value: 'octagon', label: 'octagon' },
                                { value: 'star', label: 'star' },
                                { value: 'custom', label: 'custom' },
                            ],
                            default: 'rectangle',
                            label: 'shape',
                            hidden: '!!data.shapeStyleFromWidget',
                        },
                        {
                            name: 'shapeCustomPath',
                            type: 'text',
                            label: 'shape_custom_path',
                            hidden: '!!data.shapeStyleFromWidget || data.shape != "custom"',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_shape_custom_hint',
                            hidden: '!!data.shapeStyleFromWidget || data.shape != "custom"',
                        },
                        {
                            name: 'shapeRotation',
                            type: 'slider',
                            min: 0,
                            max: 359,
                            step: 1,
                            default: 0,
                            label: 'shape_rotation',
                            hidden: '!!data.shapeStyleFromWidget || data.shape == "rectangle" || data.shape == "custom" || !data.shape',
                        },
                        {
                            name: 'shapeCornerRadius',
                            type: 'slider',
                            min: 0,
                            max: 30,
                            step: 0.5,
                            default: 0,
                            label: 'shape_corner_radius',
                            hidden: '!!data.shapeStyleFromWidget || data.shape == "rectangle" || !data.shape',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_shape_hint',
                            hidden: '!!data.shapeStyleFromWidget || data.shape == "rectangle" || !data.shape',
                        },
                    ],
                },

                // check here all possible types https://github.com/ioBroker/ioBroker.vis/blob/react/src/src/Attributes/Widget/SCHEMA.md
            ],
            visDefaultStyle: {
                width: 110,
                height: 110,
                position: 'absolute',
                'overflow-x': 'visible',
                'overflow-y': 'visible',
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-universal.png',
            visOrder: 1,
        };
    }

    propertiesUpdate(): void {
        // The Widget has 3 important states
        // 1. this.state.values - contains all state values, that are used in widget (automatically collected from widget info).
        //                        So you can use `this.state.values[this.state.rxData.oid + '.val']` to get the value of state with id this.state.rxData.oid
        // 2. this.state.rxData - contains all widget data with replaced bindings. E.g. if this.state.data.type is `{system.adapter.admin.0.alive}`,
        //                        then this.state.rxData.type will have state value of `system.adapter.admin.0.alive`
        // 3. this.state.rxStyle - contains all widget styles with replaced bindings. E.g. if this.state.styles.width is `{javascript.0.width}px`,
        //                        then this.state.rxData.type will have state value of `javascript.0.width` + 'px

        if (this.state.rxData.contentType === 'colorPicker') {
            const components = [];

            if (this.state.rxData.colorPickerShowWheel) {
                components.push({
                    component: iro.ui.Wheel,
                    options: {},
                });
            }
            if (this.state.rxData.colorPickerShowBox) {
                components.push({
                    component: iro.ui.Box,
                    options: {},
                });
            }
            if (this.state.rxData.colorPickerShowHue) {
                components.push({
                    component: iro.ui.Slider,
                    options: {
                        sliderType: 'hue',
                    },
                });
            }
            if (this.state.rxData.colorPickerShowSaturation) {
                components.push({
                    component: iro.ui.Slider,
                    options: {
                        sliderType: 'saturation',
                    },
                });
            }
            if (this.state.rxData.colorPickerShowValue) {
                components.push({
                    component: iro.ui.Slider,
                    options: {
                        sliderType: 'value',
                    },
                });
            }
            if (this.state.rxData.colorPickerShowRed) {
                components.push({
                    component: iro.ui.Slider,
                    options: {
                        sliderType: 'red',
                    },
                });
            }
            if (this.state.rxData.colorPickerShowGreen) {
                components.push({
                    component: iro.ui.Slider,
                    options: {
                        sliderType: 'green',
                    },
                });
            }
            if (this.state.rxData.colorPickerShowBlue) {
                components.push({
                    component: iro.ui.Slider,
                    options: {
                        sliderType: 'blue',
                    },
                });
            }
            if (this.state.rxData.colorPickerShowAlpha) {
                components.push({
                    component: iro.ui.Slider,
                    options: {
                        sliderType: 'alpha',
                    },
                });
            }
            if (this.state.rxData.colorPickerShowKelvin) {
                components.push({
                    component: iro.ui.Slider,
                    options: {
                        sliderType: 'kelvin',
                    },
                });
            }

            const el: HTMLElement | null = document.querySelector(
                `#${this.props.id} .vis-inventwo-widget-color-picker-wrapper`,
            );
            if (el) {
                el.innerHTML = '';

                const colorPickerProps: ColorPickerProps = {
                    width: this.state.rxData.colorPickerWidth,
                    color: '#ffff00',
                    layout: components,
                    handleRadius: this.state.rxData.colorPickerHandleSize,
                    padding: this.state.rxData.colorPickerHandleMargin,
                    margin: this.state.rxData.colorPickerComponentsSpace,
                    layoutDirection: this.state.rxData.colorPickerDirection,
                    borderWidth: this.state.rxData.colorPickerBorderWidth,
                    borderColor: this.state.rxData.colorPickerBorderColor,
                };
                // @ts-expect-error
                const colorPicker = new iro.ColorPicker(el, colorPickerProps);
                this.setState({ colorPicker });

                colorPicker.on('input:change', (color: iro.Color) => {
                    if (this.isLocked()) {
                        return;
                    }
                    const colorModel = this.state.rxData.colorPickerColorModel;

                    switch (colorModel) {
                        case 'hex':
                            if (this.state.rxData.colorPickerOid) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid, color.hexString);
                            }
                            break;
                        case 'hex8':
                            if (this.state.rxData.colorPickerOid) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid, color.hex8String);
                            }
                            break;
                        case 'rgb':
                            if (this.state.rxData.colorPickerOid1) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid1, color.rgb.r);
                            }
                            if (this.state.rxData.colorPickerOid2) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid2, color.rgb.g);
                            }
                            if (this.state.rxData.colorPickerOid3) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid3, color.rgb.b);
                            }
                            break;
                        case 'rgbScaled': {
                            const maxValue = this.state.rxData.colorPickerRgbMaxValue ?? 1023;
                            if (this.state.rxData.colorPickerOid1) {
                                this.props.context.setValue(
                                    this.state.rxData.colorPickerOid1,
                                    Math.round((color.rgb.r / 255) * maxValue),
                                );
                            }
                            if (this.state.rxData.colorPickerOid2) {
                                this.props.context.setValue(
                                    this.state.rxData.colorPickerOid2,
                                    Math.round((color.rgb.g / 255) * maxValue),
                                );
                            }
                            if (this.state.rxData.colorPickerOid3) {
                                this.props.context.setValue(
                                    this.state.rxData.colorPickerOid3,
                                    Math.round((color.rgb.b / 255) * maxValue),
                                );
                            }
                            break;
                        }
                        case 'hsl':
                            if (this.state.rxData.colorPickerOid1) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid1, color.hsl.h);
                            }
                            if (this.state.rxData.colorPickerOid2) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid2, color.hsl.s);
                            }
                            if (this.state.rxData.colorPickerOid3) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid3, color.hsl.l);
                            }
                            break;
                        case 'hsv':
                            if (this.state.rxData.colorPickerOid1) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid1, color.hsv.h ?? null);
                            }
                            if (this.state.rxData.colorPickerOid2) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid2, color.hsv.s ?? null);
                            }
                            if (this.state.rxData.colorPickerOid3) {
                                this.props.context.setValue(this.state.rxData.colorPickerOid3, color.hsv.v ?? null);
                            }
                            break;
                    }
                });

                void this.setColorPickerColor(colorPicker);
            }
        }
    }

    async setColorPickerColor(colorPickerInstance?: iro.ColorPicker): Promise<void> {
        const picker = colorPickerInstance ?? this.state.colorPicker;
        if (!picker) {
            return;
        }
        const colorModel = this.state.rxData.colorPickerColorModel;
        const color = this.state.rxData.colorPickerOid
            ? ((await this.props.context.socket.getState(this.state.rxData.colorPickerOid))?.val as string)
            : undefined;
        const color1 = this.state.rxData.colorPickerOid1
            ? ((await this.props.context.socket.getState(this.state.rxData.colorPickerOid1))?.val as number)
            : undefined;
        const color2 = this.state.rxData.colorPickerOid2
            ? ((await this.props.context.socket.getState(this.state.rxData.colorPickerOid2))?.val as number)
            : undefined;
        const color3 = this.state.rxData.colorPickerOid3
            ? ((await this.props.context.socket.getState(this.state.rxData.colorPickerOid3))?.val as number)
            : undefined;

        switch (colorModel) {
            case 'hex':
                if (color && /^#([A-Fa-f0-9]{3}$)|([A-Fa-f0-9]{6}$)/.test(color)) {
                    picker.color.hexString = color;
                } else {
                    picker.color.hexString = '#ffffff';
                }
                break;
            case 'hex8':
                if (color && /^#([A-Fa-f0-9]{8}$)/.test(color)) {
                    picker.color.hex8String = color;
                } else {
                    picker.color.hexString = '#ffffffff';
                }
                break;
            case 'rgb':
                if (color1 !== undefined && color2 !== undefined && color3 !== undefined) {
                    picker.color.rgb = {
                        r: color1,
                        g: color2,
                        b: color3,
                    };
                } else {
                    picker.color.rgb = {
                        r: 255,
                        g: 255,
                        b: 255,
                    };
                }
                break;
            case 'rgbScaled': {
                const maxValue = this.state.rxData.colorPickerRgbMaxValue ?? 1023;
                if (color1 !== undefined && color2 !== undefined && color3 !== undefined) {
                    picker.color.rgb = {
                        r: Math.round((color1 / maxValue) * 255),
                        g: Math.round((color2 / maxValue) * 255),
                        b: Math.round((color3 / maxValue) * 255),
                    };
                } else {
                    picker.color.rgb = { r: 255, g: 255, b: 255 };
                }
                break;
            }
            case 'hsl':
                if (color1 !== undefined && color2 !== undefined && color3 !== undefined) {
                    picker.color.hsl = {
                        h: color1,
                        s: color2,
                        l: color3,
                    };
                } else {
                    picker.color.hsl = {
                        h: 330,
                        s: 0,
                        l: 100,
                    };
                }
                break;
            case 'hsv':
                if (color1 !== undefined && color2 !== undefined && color3 !== undefined) {
                    picker.color.hsv = {
                        h: color1,
                        s: color2,
                        v: color3,
                    };
                } else {
                    picker.color.hsv = {
                        h: 0,
                        s: 0,
                        v: 100,
                    };
                }
                break;
        }
    }

    componentDidMount(): void {
        super.componentDidMount();

        // Update data
        this.propertiesUpdate();

        // Adding delay to prevent dialog is opened on page load or view change, when object id value matches
        setTimeout(() => {
            this.setState({ isMounted: true });
        }, 500);

        if (!this.props.editMode && this.state.rxData.clickThrough) {
            // The service ref can still be empty on mount (e.g. when the widget is rendered without its wrapper yet)
            if (this.refService.current) {
                this.refService.current.style.pointerEvents = 'none';
            } else {
                setTimeout(() => {
                    if (this.refService.current) {
                        this.refService.current.style.pointerEvents = 'none';
                    }
                }, 0);
            }
        }

        this.updateClockTimer();

        if (
            this.state.rxData.type == 'nav' &&
            this.state.rxData.view == this.props.context.activeView &&
            Object.keys(window.vis?.viewsActiveFilter).length > 1
        ) {
            this.setState({ showFeedback: true });
        }
    }

    componentWillUnmount(): void {
        super.componentWillUnmount();
        if (this._buttonResetTimer) {
            clearTimeout(this._buttonResetTimer);
        }
        this._clickAnimTimers.forEach(timer => clearTimeout(timer));
        this._clickAnimTimers.clear();
        if (this.state.dialogCloseTimeout) {
            clearTimeout(this.state.dialogCloseTimeout);
        }
        this.stopClockTimer();
    }

    componentDidUpdate(_prevProps: any, prevState: UniversalState): void {
        super.componentDidUpdate?.(_prevProps, prevState as any);

        if (prevState.dialogOpen && !this.state.dialogOpen && this.state.dialogCloseTimeout) {
            clearTimeout(this.state.dialogCloseTimeout);
        }

        this.updateClockTimer();
    }

    private isClockContent(): boolean {
        const contentType = this.state.rxData.contentType;
        return contentType === 'analogClock' || contentType === 'digitalClock';
    }

    /** Starts or stops the clock depending on the content type */
    private updateClockTimer(): void {
        if (!this.isClockContent()) {
            this.stopClockTimer();
        } else if (this._clockTimer === null) {
            this.scheduleClockTick();
        }
    }

    /** Waits for the start of the next second, so all clocks on a view switch at the same time */
    private scheduleClockTick(): void {
        this._clockTimer = window.setTimeout(
            () => {
                const now = new Date();
                const data = this.state.rxData;
                const showsSeconds =
                    data.contentType === 'analogClock' ||
                    data.digitalClockShowSeconds ||
                    data.digitalClockBlinkSeparator;
                // without seconds the widget only has to be rendered again when the minute changes
                if (showsSeconds || Math.floor(now.getTime() / 60000) !== this.getRenderedMinute()) {
                    this.setState({ currentTime: now });
                }
                this.scheduleClockTick();
            },
            1000 - (Date.now() % 1000) + 5,
        );
    }

    private getRenderedMinute(): number {
        return Math.floor(this.state.currentTime.getTime() / 60000);
    }

    private stopClockTimer(): void {
        if (this._clockTimer !== null) {
            window.clearTimeout(this._clockTimer);
            this._clockTimer = null;
        }
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetUniversal.getWidgetInfo();
    }

    // This function is called every time when rxData is changed
    onRxDataChanged(): void {
        this.propertiesUpdate();
    }

    // This function is called every time when some Object State updated, but all changes lands into this.state.values too
    onStateUpdated(id: string, state: ioBroker.State): void {
        if (this.state.rxData.type === 'viewInDialog' && id === this.state.rxData.oid && !this.props.editMode) {
            const val = this.resolveFieldValue(this.state.rxData.valueTrue, true, id, state.val);
            if (this.state.isMounted) {
                if (val === state.val) {
                    this.setState({ dialogOpen: true });
                } else {
                    this.setState({ dialogOpen: false });
                }
            }
        }
    }

    static getI18nPrefix(): string {
        return 'vis_2_widgets_inventwo_';
    }

    compare(value1: any, value2: any, operator = '==='): boolean {
        switch (operator) {
            case '===':
            case '==':
                return value1 === value2;
            case '<':
                return value1 < value2;
            case '>':
                return value1 > value2;
            case '<=':
                return value1 <= value2;
            case '>=':
                return value1 >= value2;
            case '!=':
                return value1 !== value2;
            default:
                return false;
        }
    }

    /**
     * Types which use the value fields to write. Only for them an empty field is also replaced by the type default
     * when comparing, so that the display of other types does not change.
     */
    private usesValueDefaults(): boolean {
        return ['switch', 'button', 'viewInDialog'].includes(this.state.rxData.type);
    }

    /**
     * Condition of state `i` in singleButton mode. An empty state value falls back to "Value true"; if that is empty
     * too, the type default is used (`isDefault`), but only for the operator "equal".
     */
    private getStateCondition(i: number): {
        oid: string | null;
        operator: string;
        compareValue: any;
        isDefault: boolean;
    } {
        const operator: string = this.state.rxData[`comparisonOperator${i}`] ?? '===';
        const fieldValue = this.state.rxData[`value${i}`] ?? this.state.rxData.valueTrue;

        let oid: string | null = null;
        if (this.validOid(this.state.rxData[`oid${i}`])) {
            oid = this.state.rxData[`oid${i}`];
        } else if (this.validOid(this.state.rxData.oid)) {
            oid = this.state.rxData.oid;
        }

        if (
            oid &&
            this.usesValueDefaults() &&
            !this.validFieldValue(fieldValue) &&
            (operator === '===' || operator === '==')
        ) {
            const defaultValue = this.resolveFieldValue(fieldValue, true, oid);
            if (defaultValue !== undefined) {
                return { oid, operator, compareValue: defaultValue, isDefault: true };
            }
        }
        return { oid, operator, compareValue: this.convertValue(fieldValue), isDefault: false };
    }

    /**
     * Index of the state which is active in singleButton mode. States matching only by the type default of an empty
     * value come last, so they never take precedence over a state with a configured value.
     */
    /** Number of states; the value can be saved as a string (e.g. "1") when it was typed in the editor */
    private get countStates(): number {
        return Math.max(0, Math.floor(Number(this.state.rxData.countStates)) || 0);
    }

    /** State `i` compares by view and that view is active */
    private isViewStateActive(i: number, compareBy: string): boolean {
        const activeView = this.props.context.activeView;
        const stateView = this.state.rxData[`view${i}`];
        if (this.state.rxData.mode === 'singleButton' && this.countStates === 1) {
            // A single state of a navigation button compares with the target view, unless a view is chosen explicitly
            const view = compareBy === 'view' && stateView ? stateView : this.state.rxData.view;
            return !!view && view === activeView;
        }
        return !!stateView && stateView === activeView;
    }

    private findActiveState(): number | null {
        let defaultMatch: number | null = null;
        for (let i = 1; i <= this.countStates; i++) {
            const compareBy = this.state.rxData[`compareBy${i}`] ?? 'default';
            const isNavBtn = (compareBy === 'default' && this.state.rxData.type === 'nav') || compareBy === 'view';

            if (isNavBtn) {
                if (this.isViewStateActive(i, compareBy)) {
                    return i;
                }
                continue;
            }

            const { oid, operator, compareValue, isDefault } = this.getStateCondition(i);
            if (
                oid &&
                (compareBy === 'default' || compareBy === 'value') &&
                this.compare(this.getValue(oid), compareValue, operator)
            ) {
                if (!isDefault) {
                    return i;
                }
                defaultMatch ??= i;
            }
        }
        return defaultMatch;
    }

    /**
     * separatedButtons: true if the datapoint holds the value of button `index`. A button with an empty value only
     * matches by the type default if no button with a configured value matches.
     */
    private isButtonValueActive(index: number): boolean {
        const oid = this.state.rxData.oid;
        const value = this.getValue(oid);
        const fieldValue = this.state.rxData[`value${index}`];

        if (this.usesValueDefaults() && !this.validFieldValue(fieldValue)) {
            const defaultValue = this.resolveFieldValue(fieldValue, true, oid);
            if (defaultValue !== undefined) {
                if (value !== defaultValue) {
                    return false;
                }
                for (let i = 1; i <= this.countStates; i++) {
                    const other = this.state.rxData[`value${i}`];
                    if (this.validFieldValue(other) && this.convertValue(other) === value) {
                        return false;
                    }
                }
                return true;
            }
        }
        return value === this.convertValue(fieldValue);
    }

    /**
     * Returns true when clicking the button/state identified by `index` should be blocked
     * because its "disable click when active" option is set and the state is currently active.
     *
     * @param index – null for singleButton mode, 1-based number for separatedButtons mode
     */
    isClickDisabled(index: number | null): boolean {
        if (index !== null) {
            // separatedButtons: button i is disabled when flagged AND currently active (its value matches)
            if (!this.state.rxData[`disableClickWhenActive${index}`]) {
                return false;
            }
            const oid = this.state.rxData.oid;
            if (!oid || !this.validOid(oid)) {
                return false;
            }
            return this.isButtonValueActive(index);
        }

        // singleButton: iterate states, find the first matching one, check its flag
        for (let i = 1; i <= this.countStates; i++) {
            if (!this.state.rxData[`disableClickWhenActive${i}`]) {
                continue;
            }

            const compareBy = this.state.rxData[`compareBy${i}`] ?? 'default';
            const isNavBtn = (compareBy === 'default' && this.state.rxData.type === 'nav') || compareBy === 'view';

            if (isNavBtn) {
                if (this.isViewStateActive(i, compareBy)) {
                    return true;
                }
            } else {
                const { oid, operator, compareValue, isDefault } = this.getStateCondition(i);
                if (oid && this.compare(this.getValue(oid), compareValue, operator)) {
                    if (!isDefault || this.findActiveState() === i) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    /** The tile is "active": its value matches (separatedButtons: the value of the button, navigation: its view) */
    private isTileActive(index: number | null): boolean {
        if (index !== null) {
            return this.state.rxData.type === 'nav'
                ? this.state.rxData[`view${index}`] === this.props.context.activeView
                : this.isButtonValueActive(index);
        }
        return this.findActiveState() !== null;
    }

    getValueData(index: number | null = null): UniversalWidgetValueData {
        let data: UniversalWidgetStyles | null = null;
        let matchedStateIndex: number | null = index;

        if (index === null) {
            const activeState = this.findActiveState();
            if (activeState !== null) {
                data = this.getStateData(activeState);
                matchedStateIndex = activeState;
            }
        } else if (
            ((this.state.rxData.type === 'switch' ||
                this.state.rxData.type === 'button' ||
                this.state.rxData.type === 'readonly') &&
                this.isButtonValueActive(index)) ||
            (this.state.rxData.type === 'nav' && this.state.rxData[`view${index}`] === this.props.context.activeView)
        ) {
            data = this.getStateData(index, true);
        } else {
            data = this.getStateData(index);
        }

        if (data == null) {
            const defaultColorsStyle = this.getStyle(
                'defaultColorsStyleFromWidget',
                this.groupAttrs.attr_group_state_default,
            );

            data = {
                background: defaultColorsStyle.background,
                icon: this.state.rxData.icon,
                image: this.state.rxData.image,
                contentColor: defaultColorsStyle.contentColor,
                text: this.state.rxData.text,
                textColor: defaultColorsStyle.textColor,
                outerShadowColor: defaultColorsStyle.outerShadowColor,
                innerShadowColor: defaultColorsStyle.innerShadowColor,
                borderColor: defaultColorsStyle.borderColor,
                html: this.state.rxData.html,
                viewInWidget: this.state.rxData.viewInWidget,
                contentBlinkInterval: this.state.rxData.contentBlinkInterval,
                contentSize: this.state.rxData.contentSize,
            };
        }

        let dataWithStyles: UniversalWidgetValueData = {
            ...data,
            styles: {} as UniversalWidgetStylesStyles,
        };
        dataWithStyles.styles = {
            ...(this.getStyle('textStyleFromWidget', this.groupAttrs.attr_group_css_text) as UniversalWidgetTextStyles),
            ...(this.getStyle(
                'contentStyleFromWidget',
                this.groupAttrs.attr_group_css_content,
            ) as UniversalWidgetContentStyles),
            ...(this.getStyle(
                'alignmentStyleFromWidget',
                this.groupAttrs.attr_group_css_alignment,
            ) as UniversalWidgetAlignmentStyles),
            ...(this.getStyle(
                'transparencyStyleFromWidget',
                this.groupAttrs.attr_group_css_transparency,
            ) as UniversalWidgetTransparencyStyles),
            ...(this.getStyle(
                'spacingStyleFromWidget',
                this.groupAttrs.attr_group_css_spacing,
            ) as UniversalWidgetSpacingStyles),
            ...(this.getStyle(
                'borderRadiusStyleFromWidget',
                this.groupAttrs.attr_group_css_border_radius,
            ) as UniversalWidgetBorderRadiusStyles),
            ...(this.getStyle(
                'borderStyleFromWidget',
                this.groupAttrs.attr_group_css_border,
            ) as UniversalWidgetBorderStyles),
            ...(this.getStyle(
                'borderAnimStyleFromWidget',
                this.groupAttrs.attr_group_css_border_anim,
            ) as UniversalWidgetBorderAnimStyles),
            ...(this.getStyle(
                'outerShadowStyleFromWidget',
                this.groupAttrs.attr_group_css_outer_shadow,
            ) as UniversalWidgetOuterShadowStyles),
            ...(this.getStyle(
                'innerShadowStyleFromWidget',
                this.groupAttrs.attr_group_css_inner_shadow,
            ) as UniversalWidgetInnerShadowStyles),
            ...(this.getStyle(
                'clickFeedbackFromWidget',
                this.groupAttrs.attr_group_click_feedback,
            ) as UniversalWidgetClickFeedbackStyles),
            ...(this.getStyle('hoverFromWidget', this.groupAttrs.attr_group_hover) as UniversalWidgetHoverStyles),
            ...(this.getStyle(
                'shapeStyleFromWidget',
                this.groupAttrs.attr_group_css_shape,
            ) as UniversalWidgetShapeStyles),
        };

        // The animated border may only move while the tile is active or hovered (always in the editor, as preview)
        const when = dataWithStyles.styles.borderAnimWhen;
        if (!this.props.editMode && (when === 'active' || when === 'hover')) {
            const running =
                when === 'hover'
                    ? this.state.hoveredButton !== null && this.state.hoveredButton === (index ?? 'single')
                    : this.isTileActive(index);
            if (!running) {
                dataWithStyles.styles.borderAnimStyle = 'none';
            }
        }

        dataWithStyles.styles.outerShadowExtras = this.getShadowExtras(
            'outerShadowStyleFromWidget',
            'outerShadow',
            dataWithStyles.styles.outerShadowExtraCount,
            this.groupAttrs.outerShadowExtras,
        );
        dataWithStyles.styles.innerShadowExtras = this.getShadowExtras(
            'innerShadowStyleFromWidget',
            'innerShadow',
            dataWithStyles.styles.innerShadowExtraCount,
            this.groupAttrs.innerShadowExtras,
        );

        if (matchedStateIndex !== null) {
            const perStateMirror = this.state.rxData[`contentMirror${matchedStateIndex}`];
            if (perStateMirror === 'true') {
                dataWithStyles.styles.contentMirror = true;
            } else if (perStateMirror === 'false') {
                dataWithStyles.styles.contentMirror = false;
            }
        }

        // Hover first, so that the click feedback still wins while it is shown
        if (
            !this.props.editMode &&
            this.state.hoveredButton !== null &&
            this.state.hoveredButton === (index ?? 'single')
        ) {
            dataWithStyles = this.replaceWithHoverData(dataWithStyles);
        }

        if (this.state.showFeedback && !this.state.rxData.clickThrough) {
            dataWithStyles = this.replaceWithClickFeedbackData(dataWithStyles);
        }

        return dataWithStyles;
    }

    /** True, if at least one hover color is set (on this widget or on the referenced "From Widget") */
    hasHoverColors(): boolean {
        const style = this.getStyle('hoverFromWidget', this.groupAttrs.attr_group_hover ?? []);
        return (
            HOVER_COLOR_FIELDS.some(field => this.validFieldValue(style[field])) ||
            this.getStyle('borderAnimStyleFromWidget', this.groupAttrs.attr_group_css_border_anim ?? [])
                .borderAnimWhen === 'hover'
        );
    }

    /**
     * Pointer entered a button. Only a real mouse sets the hover state, so a tap on a touch device
     * does not leave a "sticky" hover color behind (same idea as `@media (hover: hover)`).
     * Widgets without any hover color do not re-render at all.
     */
    onBtnPointerEnter(i: number | null, e: React.PointerEvent): void {
        if (this.props.editMode || e.pointerType !== 'mouse') {
            return;
        }
        if (!this.hasHoverColors()) {
            return;
        }
        const key = i ?? 'single';
        if (this.state.hoveredButton !== key) {
            this.setState({ hoveredButton: key });
        }
    }

    onBtnPointerLeave(i: number | null): void {
        if (this.state.pressedButton !== null && this.state.pressedButton === (i ?? 'single')) {
            this.releaseClickPress();
        }
        if (this.state.hoveredButton !== null && this.state.hoveredButton === (i ?? 'single')) {
            this.setState({ hoveredButton: null });
        }
    }

    replaceWithHoverData(data: UniversalWidgetValueData): UniversalWidgetValueData {
        if (this.validFieldValue(data.styles.backgroundHover)) {
            data.background = data.styles.backgroundHover;
        }
        if (this.validFieldValue(data.styles.contentColorHover)) {
            data.contentColor = data.styles.contentColorHover;
        }
        if (this.validFieldValue(data.styles.textColorHover)) {
            data.textColor = data.styles.textColorHover;
        }
        if (this.validFieldValue(data.styles.borderColorHover)) {
            data.borderColor = data.styles.borderColorHover;
        }
        if (this.validFieldValue(data.styles.outerShadowColorHover)) {
            data.outerShadowColor = data.styles.outerShadowColorHover;
        }
        if (this.validFieldValue(data.styles.innerShadowColorHover)) {
            data.innerShadowColor = data.styles.innerShadowColorHover;
        }
        return data;
    }

    /**
     * Resolves the additional (indexed) shadow layers of the given kind.
     * Honours the "From Widget" reference of the shadow group, so the layers are read from the referenced widget.
     */
    getShadowExtras(
        fromWidgetField: string,
        prefix: 'outerShadow' | 'innerShadow',
        count: number | string | undefined,
        attrList: string[] | undefined,
    ): UniversalWidgetShadowLayer[] {
        const layers: UniversalWidgetShadowLayer[] = [];
        const total = Math.min(parseInt(String(count ?? 0), 10) || 0, 5);
        if (!attrList) {
            return layers;
        }
        for (let n = 1; n <= total; n++) {
            const style = this.getStyle(fromWidgetField, attrList, n);
            const num = (name: string): number => {
                const val = parseFloat(style[`${prefix}Extra${name}${n}`]);
                return Number.isNaN(val) ? 0 : val;
            };
            layers.push({
                x: num('X'),
                y: num('Y'),
                blur: num('Blur'),
                size: num('Size'),
                color: style[`${prefix}ExtraColor${n}`] as string,
            });
        }
        return layers;
    }

    getStateData(i: number, useExtraTrueValues = false): UniversalWidgetStyles {
        const stateColorsStyle = this.getStyle(`stateColorsStyleFromWidget${i}`, this.groupAttrs.countStates, i);

        const data = {
            background: stateColorsStyle[`background${i}`],
            icon: this.state.rxData[`icon${i}`],
            image: this.state.rxData[`image${i}`],
            contentColor: stateColorsStyle[`contentColor${i}`],
            text: this.state.rxData[`text${i}`],
            textColor: stateColorsStyle[`textColor${i}`],
            outerShadowColor: stateColorsStyle[`outerShadowColor${i}`],
            innerShadowColor: stateColorsStyle[`innerShadowColor${i}`],
            borderColor: stateColorsStyle[`borderColor${i}`],
            html: this.state.rxData[`html${i}`],
            viewInWidget: this.state.rxData[`viewInWidget${i}`],
            contentBlinkInterval: this.state.rxData[`contentBlinkInterval${i}`],
            contentSize:
                (this.state.rxData[`contentSize${i}`] as unknown as number) > 0
                    ? this.state.rxData[`contentSize${i}`]
                    : this.state.rxData.contentSize,
            styles: {},
        };

        if (useExtraTrueValues) {
            data.background = stateColorsStyle[`backgroundTrue${i}`];
            data.icon = this.state.rxData[`iconTrue${i}`];
            data.image = this.state.rxData[`imageTrue${i}`];
            data.contentColor = stateColorsStyle[`contentColorTrue${i}`];
            data.text = this.state.rxData[`textTrue${i}`];
            data.html = this.state.rxData[`htmlTrue${i}`];
            data.viewInWidget = this.state.rxData[`viewInWidgetTrue${i}`];
            data.textColor = stateColorsStyle[`textColorTrue${i}`];
            data.borderColor = stateColorsStyle[`borderColorTrue${i}`];
            data.outerShadowColor = stateColorsStyle[`outerShadowColorTrue${i}`];
            data.innerShadowColor = stateColorsStyle[`innerShadowColorTrue${i}`];
        }
        return data;
    }

    replaceWithClickFeedbackData(data: UniversalWidgetValueData): UniversalWidgetValueData {
        if (this.validFieldValue(data.styles.backgroundFeedback)) {
            data.background = data.styles.backgroundFeedback;
        }
        if (this.validFieldValue(data.styles.contentColorFeedback)) {
            data.contentColor = data.styles.contentColorFeedback;
        }
        if (this.validFieldValue(data.styles.textColorFeedback)) {
            data.textColor = data.styles.textColorFeedback;
        }
        if (this.validFieldValue(data.styles.outerShadowColorFeedback)) {
            data.outerShadowColor = data.styles.outerShadowColorFeedback;
        }
        if (this.validFieldValue(data.styles.innerShadowColorFeedback)) {
            data.innerShadowColor = data.styles.innerShadowColorFeedback;
        }
        if (this.validFieldValue(data.styles.borderColorFeedback)) {
            data.borderColor = data.styles.borderColorFeedback;
        }
        return data;
    }

    private doNavigation(index: number | null): void {
        if (this.state.rxData.mode === 'singleButton') {
            if (this.state.rxData.view) {
                window.vis.changeView(this.state.rxData.view, this.state.rxData.view);
            }
        } else if (index !== null) {
            if (this.state.rxData[`view${index}`]) {
                window.vis.changeView(this.state.rxData[`view${index}`], this.state.rxData[`view${index}`]);
            }
        }
    }

    /**
     * Password/PIN protection: the action of the tile is only executed after the correct
     * password was entered. Not available for read only tiles and "hold value" buttons.
     */
    private isPasswordProtected(): boolean {
        const type = this.state.rxData.type;
        if (type === 'readonly' || (type === 'button' && this.state.rxData.buttonHoldValue)) {
            return false;
        }
        return !!this.state.rxData.navPasswordEnabled && !!this.state.rxData.navPassword;
    }

    /**
     * Type "button": after the configured time writes back the value the datapoint had
     * before the click.
     *
     * @param oid datapoint to reset
     * @param valueBeforeClick value of the datapoint, read before the click wrote to it
     */
    private startButtonResetTimer(oid: string, valueBeforeClick: any): void {
        // Another click while the timer is running: the datapoint already holds the clicked
        // value, so keep the value remembered by the first click
        if (!this._buttonResetTimer) {
            this._valueBeforeReset = valueBeforeClick;
        }
        const resetTime = Number(this.state.rxData.buttonResetTime) || 0;
        if (this._buttonResetTimer) {
            clearTimeout(this._buttonResetTimer);
            this._buttonResetTimer = null;
        }
        if (resetTime <= 0) {
            return;
        }
        this._buttonResetTimer = setTimeout(() => {
            this._buttonResetTimer = null;
            if (this._valueBeforeReset !== undefined) {
                this.props.context.setValue(oid, this._valueBeforeReset);
            }
        }, resetTime);
    }

    private confirmNavPassword(): void {
        if (this.state.navPasswordInput === this.state.rxData.navPassword) {
            const pendingIndex = this.state.navPendingIndex;
            this.setState({ navPasswordDialogOpen: false, navPasswordInput: '', navPasswordError: false }, () => {
                if (this.state.rxData.type === 'nav') {
                    this.doNavigation(pendingIndex);
                } else {
                    this.onClick(pendingIndex, undefined, true);
                }
            });
        } else {
            this.setState({ navPasswordError: true, navPasswordInput: '' });
        }
    }

    /**
     * The dialog is opened on pointer-up of the opening click. The browser then delivers the
     * remaining events of that same gesture (mouse events synthesized after a touch, the click)
     * to whatever lies under the finger - which is now the freshly mounted dialog content, so
     * a button there would be pressed by the release. Events reaching the dialog right after
     * it opened therefore belong to the opening gesture and are dropped.
     */
    private readonly swallowGhostEvent = (e: React.SyntheticEvent): void => {
        if (this.state.dialogOpenTime && Date.now() - this.state.dialogOpenTime < 500) {
            e.stopPropagation();
        }
    };

    private startDialogCloseTimeout(): void {
        if (this.state.dialogCloseTimeout) {
            clearTimeout(this.state.dialogCloseTimeout);
        }
        if (this.state.rxData.dialogCloseTimeoutSeconds && this.state.rxData.dialogCloseTimeoutSeconds > 0) {
            const dialogCloseTimeout = setTimeout(() => {
                this.closeDialogByUser();
            }, this.state.rxData.dialogCloseTimeoutSeconds * 1000) as unknown as number;
            this.setState({ dialogCloseTimeout: dialogCloseTimeout });
        }
    }

    /**
     * Closes the "view in dialog" dialog after a local user action (close button,
     * click outside / Escape, close timeout). Optionally resets the object ID to
     * "Value false" - but only if it still holds "Value true", so values written
     * by scripts or other clients are never overwritten.
     */
    private closeDialogByUser(): void {
        if (this.state.dialogCloseTimeout) {
            clearTimeout(this.state.dialogCloseTimeout);
        }
        this.setState({ dialogOpen: false, dialogCloseTimeout: null });

        const oid = this.state.rxData.oid;
        if (!this.state.rxData.dialogResetOnClose || this.props.editMode || !oid || !this.validOid(oid)) {
            return;
        }
        const valueTrue = this.resolveFieldValue(this.state.rxData.valueTrue, true, oid);
        if (valueTrue === undefined || this.getValue(oid) !== valueTrue) {
            return;
        }
        this.writeFieldValue(oid, this.state.rxData.valueFalse, false);
    }

    private onClick(index: number | null, e?: React.PointerEvent<HTMLDivElement>, authorized = false): void {
        if (this.isLocked() || this.isClickDisabled(index)) {
            return;
        }
        // Password/PIN protection for all types but "nav" (which asks itself, see below):
        // ask first, the action runs again with `authorized` after the correct input.
        if (!authorized && this.state.rxData.type !== 'nav' && this.isPasswordProtected()) {
            this.setState({
                navPasswordDialogOpen: true,
                navPasswordInput: '',
                navPasswordError: false,
                navPendingIndex: index,
            });
            return;
        }
        const oid = this.state.rxData.oid;
        this.setState({ showFeedback: true });
        switch (this.state.rxData.type) {
            case 'switch':
                if (!oid || !this.validOid(oid)) {
                    break;
                }
                if (this.state.rxData.mode === 'singleButton') {
                    const valueTrue = this.resolveFieldValue(this.state.rxData.valueTrue, true, oid);
                    if (valueTrue !== undefined && this.state.values[`${oid}.val`] === valueTrue) {
                        this.writeFieldValue(oid, this.state.rxData.valueFalse, false);
                    } else {
                        this.writeFieldValue(oid, this.state.rxData.valueTrue, true);
                    }
                } else if (index !== null) {
                    this.writeFieldValue(oid, this.state.rxData[`value${index}`], true);
                }
                break;
            case 'button':
                if (!oid || !this.validOid(oid)) {
                    break;
                }
                if (this.state.rxData.buttonHoldValue) {
                    break;
                }

                // eslint-disable-next-line no-case-declarations
                const valueBeforeClick = this.getValue(oid);
                if (this.state.rxData.mode === 'singleButton') {
                    this.writeFieldValue(oid, this.state.rxData.valueTrue, true);
                } else if (index !== null) {
                    this.writeFieldValue(oid, this.state.rxData[`value${index}`], true);
                }
                this.startButtonResetTimer(oid, valueBeforeClick);

                break;
            case 'nav':
                // @ts-expect-error
                if (e?.target?.closest('.inventwo-dialog')) {
                    return;
                }

                if (this.isPasswordProtected()) {
                    this.setState({
                        navPasswordDialogOpen: true,
                        navPasswordInput: '',
                        navPasswordError: false,
                        navPendingIndex: index,
                    });
                    return;
                }

                this.doNavigation(index);
                break;
            case 'viewInDialog':
                this.setState({ dialogOpen: true, dialogOpenTime: Date.now() });
                this.startDialogCloseTimeout();
                if (oid) {
                    this.writeFieldValue(oid, this.state.rxData.valueTrue, true);
                }
                break;
            case 'increaseDecreaseValue':
                if (!oid || !this.validOid(oid)) {
                    break;
                }
                // eslint-disable-next-line no-case-declarations
                let value = this.getValue(oid);
                if (this.state.rxData.mode === 'singleButton') {
                    value += this.convertValue(this.state.rxData.valueTrue);
                } else if (index !== null && this.state.rxData[`value${index}`]) {
                    value += this.convertValue(this.state.rxData[`value${index}`]);
                }
                this.props.context.setValue(oid, value);
                break;
            case 'http':
                // eslint-disable-next-line no-case-declarations
                const httpType = this.state.rxData.httpType;
                // eslint-disable-next-line no-case-declarations
                const url = this.state.rxData.url;

                if (httpType === 'send') {
                    const http = new XMLHttpRequest();
                    http.open('GET', url);
                    http.send();
                } else if (httpType === 'open') {
                    window.open(url, '_self');
                } else if (httpType === 'openNewTab') {
                    window.open(url, '_blank');
                }
                break;
        }
    }

    onBtnMouseDown(index: number | null, e: React.PointerEvent<HTMLDivElement>): void {
        if (!this.isInteractionAllowed(e)) {
            return;
        }
        if (this.isLocked() || this.isClickDisabled(index)) {
            return;
        }

        this.startClickAnimation(index, e);

        this._pointerDownTime = Date.now();
        this._pointerDownIndex = index;
        this.setState({ pointerDownTime: this._pointerDownTime, pointerDownIndex: index });

        const oid = this.state.rxData.oid;
        if (!oid || !this.validOid(oid)) {
            return;
        }
        switch (this.state.rxData.type) {
            case 'button':
                if (!this.state.rxData.buttonHoldValue) {
                    break;
                }
                // eslint-disable-next-line no-case-declarations
                const pressField =
                    this.state.rxData.mode === 'singleButton' || index === null
                        ? this.state.rxData.valueTrue
                        : this.state.rxData[`value${index}`];
                // eslint-disable-next-line no-case-declarations
                const pressValue = this.resolveFieldValue(pressField, true, oid);
                // Nothing to write: do not start holding, so that the release does not write either
                if (pressValue === undefined) {
                    break;
                }
                // Only save previousOidValue if not already holding (prevents overwriting on rapid clicks)
                if (!this._isHolding) {
                    this._isHolding = true;
                    // ioBroker confirms setValue asynchronously - if the OID hasn't updated yet
                    // since our last restore, use the restored value instead of the stale live value
                    const liveValue = this.getValue(oid);
                    const timeSinceRestore = Date.now() - this._lastRestoredTime;
                    const useRestored = this._lastRestoredValue !== undefined && timeSinceRestore < 2000;
                    this._previousOidValue = useRestored ? this._lastRestoredValue : liveValue;
                }

                this.props.context.setValue(oid, pressValue);

                break;
        }
    }

    onBtnMouseUp(e: React.PointerEvent<HTMLDivElement>, cancelled = false): void {
        this.releaseClickPress();
        if (!this.isInteractionAllowed(e)) {
            return;
        }

        const index = this._pointerDownIndex;
        const downTime = this._pointerDownTime;

        // Reset synchronously immediately to prevent double-firing (pointerUp + pointerLeave)
        this._pointerDownTime = null;
        this._pointerDownIndex = null;
        this.setState({ pointerDownTime: null, pointerDownIndex: null });

        if (downTime == null) {
            return;
        }

        // If it's a hold-button, handle release
        const oid = this.state.rxData.oid;
        if (this.state.rxData.type === 'button' && this.state.rxData.buttonHoldValue && oid && this.validOid(oid)) {
            if (!this._isHolding) {
                return;
            }
            const savedPreviousValue = this._previousOidValue;
            this._isHolding = false;
            this._previousOidValue = null;

            // Always restore previous value on release (both short tap and long hold)
            const restoreValue = this._lastRestoredValue !== undefined ? this._lastRestoredValue : savedPreviousValue;
            this._lastRestoredValue = restoreValue;
            this._lastRestoredTime = Date.now();
            this.props.context.setValue(oid, restoreValue);
            return;
        }

        // A cancelled pointer (e.g. browser started scrolling/zooming) must not trigger a click
        if (cancelled || this.isLocked()) {
            return;
        }

        // For all other types: treat pointer-up as a click
        this.onClick(index, e);
    }

    private startClickAnimTimer(callback: () => void, ms: number): void {
        const timer = setTimeout(() => {
            this._clickAnimTimers.delete(timer);
            callback();
        }, ms);
        this._clickAnimTimers.add(timer);
    }

    /** Settings of the click feedback (own or "From Widget") */
    private getClickFeedbackStyles(): Partial<UniversalWidgetClickFeedbackStyles> {
        return this.getStyle(
            'clickFeedbackFromWidget',
            this.groupAttrs.attr_group_click_feedback,
        ) as Partial<UniversalWidgetClickFeedbackStyles>;
    }

    /** Starts the click animation of a button on pointer down (only called if the click is allowed) */
    startClickAnimation(index: number | null, e: React.PointerEvent<HTMLDivElement>): void {
        if (this.state.rxData.clickThrough || this.state.rxData.type === 'readonly') {
            return;
        }
        const styles = this.getClickFeedbackStyles();
        const type = getClickAnimation(styles);
        const key = index ?? 'single';
        if (type === 'press') {
            this._pressStart = Date.now();
            this.setState({ pressedButton: key });
        } else if (type === 'ripple') {
            const { x, y, size } = getRippleGeometry(e, e.currentTarget);
            this._rippleId += 1;
            const id = this._rippleId;
            this.setState(state => ({ clickRipples: [...state.clickRipples, { id, key, x, y, size }] }));
            this.startClickAnimTimer(
                () => this.setState(state => ({ clickRipples: state.clickRipples.filter(r => r.id !== id) })),
                getClickAnimationDuration(styles) + 50,
            );
        } else if (isOneShotAnimation(type)) {
            this.setState(state => ({
                clickAnimCounts: { ...state.clickAnimCounts, [key]: (state.clickAnimCounts[key] || 0) + 1 },
            }));
        }
    }

    /** Ends `press`; a short tap stays pressed for a moment, so the animation is visible */
    releaseClickPress(): void {
        if (this.state.pressedButton === null) {
            return;
        }
        const pressed = this.state.pressedButton;
        const minimum = getClickAnimationDuration(this.getClickFeedbackStyles()) * 0.4;
        const remaining = minimum - (Date.now() - this._pressStart);
        const release = (): void => {
            if (this.state.pressedButton === pressed) {
                this.setState({ pressedButton: null });
            }
        };
        if (remaining > 0) {
            this.startClickAnimTimer(release, remaining);
        } else {
            release();
        }
    }

    /** Style of the outer element of a tile for its click animation */
    getClickAnimationWrapperStyle(valueData: UniversalWidgetValueData, i: number | null): React.CSSProperties {
        if (this.props.editMode || this.state.rxData.clickThrough) {
            return {};
        }
        const key = i ?? 'single';
        return getClickAnimationStyle(
            valueData.styles,
            this.state.pressedButton === key,
            this.state.clickAnimCounts[key] || 0,
        );
    }

    /** Ripple waves of a tile and the keyframes of the click animations */
    renderClickAnimationLayer(
        valueData: UniversalWidgetValueData,
        i: number | null,
        borderRadius?: string,
    ): React.JSX.Element | null {
        if (this.props.editMode || getClickAnimation(valueData.styles) === 'none') {
            return null;
        }
        const key = i ?? 'single';
        return (
            <>
                <style>{CLICK_ANIMATION_CSS}</style>
                <ClickRipples
                    ripples={this.state.clickRipples.filter(r => r.key === key)}
                    styles={valueData.styles}
                    borderRadius={borderRadius}
                />
            </>
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);
        this.loadOidType(this.state.rxData.oid);

        if (this.state.showFeedback && !this.state.rxData.clickThrough) {
            const clickFeedback = this.getStyle('clickFeedbackFromWidget', this.groupAttrs.attr_group_click_feedback);

            let feedbackDuration = clickFeedback.feedbackDuration;
            if (feedbackDuration === undefined) {
                feedbackDuration = 0;
            }
            if (feedbackDuration > 0) {
                setTimeout(() => {
                    this.setState({ showFeedback: false });
                }, feedbackDuration);
            } else {
                this.setState({ showFeedback: false });
            }
        }

        return this.buildWidgetBody();
    }

    buildWidgetBody(): React.JSX.Element {
        const widgetContent = [];

        if (this.state.rxData.mode === 'singleButton') {
            widgetContent.push(this.getSingleCard());
        } else {
            const content = [];
            for (let i = 1; i <= this.countStates; i++) {
                content.push(this.getSingleCard(i));
            }

            widgetContent.push(
                <div
                    key="cardWrapper"
                    style={{
                        display: 'flex',
                        height: '100%',
                        overflow: 'visible',
                        gap: `${this.state.rxData.btnSpacing}px`,
                        flexDirection: this.state.rxData.direction,
                    }}
                >
                    {content}
                </div>,
            );
        }

        if (this.isPasswordProtected()) {
            const isPinMode = this.state.rxData.navPasswordType === 'pin';
            const closeDialog = (): void =>
                this.setState({ navPasswordDialogOpen: false, navPasswordInput: '', navPasswordError: false });

            const dialogTitle = isPinMode
                ? I18n.t('vis_2_widgets_inventwo_nav_pin_dialog_title')
                : I18n.t('vis_2_widgets_inventwo_nav_password_dialog_title');

            widgetContent.push(
                <Dialog
                    key="nav-password-dialog"
                    open={this.state.navPasswordDialogOpen}
                    onClose={closeDialog}
                >
                    <DialogTitle>{dialogTitle}</DialogTitle>
                    <DialogContent>
                        {isPinMode ? (
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 8,
                                    padding: '4px 8px',
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: 28,
                                        letterSpacing: 14,
                                        minHeight: 44,
                                        textAlign: 'center',
                                        color: this.state.navPasswordError ? '#d32f2f' : 'inherit',
                                    }}
                                >
                                    {this.state.navPasswordInput.length > 0
                                        ? '●'.repeat(this.state.navPasswordInput.length)
                                        : ' '}
                                </div>
                                {this.state.navPasswordError && (
                                    <div style={{ color: '#d32f2f', fontSize: 13, marginTop: -4 }}>
                                        {I18n.t('vis_2_widgets_inventwo_nav_password_wrong')}
                                    </div>
                                )}
                                {[
                                    ['1', '2', '3'],
                                    ['4', '5', '6'],
                                    ['7', '8', '9'],
                                    ['C', '0', '⌫'],
                                ].map((row, ri) => (
                                    <div
                                        key={ri}
                                        style={{ display: 'flex', gap: 8 }}
                                    >
                                        {row.map(key => (
                                            <Button
                                                key={key}
                                                variant="outlined"
                                                sx={{ minWidth: 64, height: 56, fontSize: 20, fontWeight: 'bold' }}
                                                onClick={() => {
                                                    if (key === '⌫') {
                                                        this.setState(prev => ({
                                                            navPasswordInput: prev.navPasswordInput.slice(0, -1),
                                                            navPasswordError: false,
                                                        }));
                                                    } else if (key === 'C') {
                                                        this.setState({
                                                            navPasswordInput: '',
                                                            navPasswordError: false,
                                                        });
                                                    } else {
                                                        this.setState(prev => ({
                                                            navPasswordInput: prev.navPasswordInput + key,
                                                            navPasswordError: false,
                                                        }));
                                                    }
                                                }}
                                            >
                                                {key}
                                            </Button>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <TextField
                                autoFocus
                                type="password"
                                fullWidth
                                variant="outlined"
                                size="small"
                                value={this.state.navPasswordInput}
                                error={this.state.navPasswordError}
                                helperText={
                                    this.state.navPasswordError
                                        ? I18n.t('vis_2_widgets_inventwo_nav_password_wrong')
                                        : undefined
                                }
                                onChange={e =>
                                    this.setState({ navPasswordInput: e.target.value, navPasswordError: false })
                                }
                                onKeyDown={e => {
                                    if (e.key === 'Enter') {
                                        this.confirmNavPassword();
                                    }
                                }}
                                sx={{ mt: 1 }}
                            />
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={closeDialog}>{I18n.t('vis_2_widgets_inventwo_nav_password_cancel')}</Button>
                        <Button
                            variant="contained"
                            onClick={() => this.confirmNavPassword()}
                        >
                            {I18n.t('vis_2_widgets_inventwo_nav_password_confirm')}
                        </Button>
                    </DialogActions>
                </Dialog>,
            );
        }

        if (this.state.rxData.type === 'viewInDialog') {
            const dialogStyles: React.CSSProperties = {};
            const dialogWindowStyles: React.CSSProperties = {};

            if (!this.state.rxData.dialogFullscreen) {
                switch (this.state.rxData.dialogPosition) {
                    case 'top':
                        dialogStyles.alignItems = 'flex-start';
                        break;
                    case 'bottom':
                        dialogStyles.alignItems = 'flex-end';
                        break;
                    case 'left':
                        dialogStyles.justifyContent = 'flex-start';
                        break;
                    case 'right':
                        dialogStyles.justifyContent = 'flex-end';
                        break;
                    case 'topLeft':
                        dialogStyles.justifyContent = 'flex-start';
                        dialogStyles.alignItems = 'flex-start';
                        break;
                    case 'topRight':
                        dialogStyles.justifyContent = 'flex-end';
                        dialogStyles.alignItems = 'flex-start';
                        break;
                    case 'bottomLeft':
                        dialogStyles.justifyContent = 'flex-start';
                        dialogStyles.alignItems = 'flex-end';
                        break;
                    case 'bottomRight':
                        dialogStyles.justifyContent = 'flex-end';
                        dialogStyles.alignItems = 'flex-end';
                        break;
                    case 'custom':
                        dialogStyles.justifyContent = 'flex-start';
                        dialogStyles.alignItems = 'flex-start';
                        dialogWindowStyles.left = this.valWithUnit(this.state.rxData.dialogPositionX);
                        dialogWindowStyles.top = this.valWithUnit(this.state.rxData.dialogPositionY);
                        break;
                }
            }

            widgetContent.push(
                <Dialog
                    className="inventwo-dialog"
                    key="dialog"
                    open={this.state.dialogOpen}
                    fullScreen
                    onPointerDownCapture={this.swallowGhostEvent}
                    onPointerUpCapture={this.swallowGhostEvent}
                    onMouseDownCapture={this.swallowGhostEvent}
                    onMouseUpCapture={this.swallowGhostEvent}
                    onClickCapture={this.swallowGhostEvent}
                    onTouchStartCapture={this.swallowGhostEvent}
                    onTouchEndCapture={this.swallowGhostEvent}
                    sx={{
                        '& .MuiDialog-container': {
                            ...dialogStyles,
                            '& .MuiDialog-paper': {
                                maxWidth: !this.state.rxData.dialogFullscreen
                                    ? `${this.state.rxData.dialogWidth + (!Number.isNaN(Number(this.state.rxData.dialogWidth)) ? 'px' : '')}`
                                    : '100%',
                                maxHeight: !this.state.rxData.dialogFullscreen
                                    ? `${this.state.rxData.dialogHeight + (!Number.isNaN(Number(this.state.rxData.dialogWidth)) ? 'px' : '')}`
                                    : '100%',
                                background: this.state.rxData.dialogBackground,
                                borderRadius: `
                                    ${this.state.rxData.dialogBorderRadiusTopLeft}px 
                                    ${this.state.rxData.dialogBorderRadiusTopRight}px 
                                    ${this.state.rxData.dialogBorderRadiusBottomRight}px 
                                    ${this.state.rxData.dialogBorderRadiusBottomLeft}px
                                `,
                                ...dialogWindowStyles,
                            },
                            '.MuiDialogContent-root': {
                                padding: `${this.valWithUnit(this.state.rxData.dialogPadding)}`,
                            },
                            '.MuiDialogTitle-root': {
                                padding: `${this.valWithUnit(this.state.rxData.dialogTitlePaddingTop)} ${this.valWithUnit(this.state.rxData.dialogTitlePaddingRight)} ${this.valWithUnit(this.state.rxData.dialogTitlePaddingBottom)} ${this.valWithUnit(this.state.rxData.dialogTitlePaddingLeft)}`,
                                color: this.state.rxData.dialogTitleColor,
                                fontSize: this.valWithUnit(this.state.rxData.dialogTitleSize),
                                display: this.state.rxData.dialogTitleHide ? 'none !important' : 'flex',
                            },
                        },
                    }}
                    onClose={(_event, reason) => {
                        // Ignore close events that fire within 300ms of opening (touch propagation issue)
                        if (this.state.dialogOpenTime && Date.now() - this.state.dialogOpenTime < 300) {
                            return;
                        }
                        if (reason && reason === 'backdropClick' && !this.state.rxData.dialogCloseOnClickOutside) {
                            return;
                        }
                        this.closeDialogByUser();
                    }}
                >
                    <DialogTitle style={styles.dialogTitle}>
                        <span>{this.state.rxData.dialogTitle}</span>
                        <IconButton
                            onClick={() => this.closeDialogByUser()}
                            sx={{
                                background: this.state.rxData.dialogCloseButtonBackground,
                                color: this.state.rxData.dialogCloseButtonColor,
                                '&:hover': {
                                    background: this.state.rxData.dialogCloseButtonBackground,
                                },
                            }}
                        >
                            <CloseIcon
                                sx={{
                                    width: this.state.rxData.dialogCloseButtonSize,
                                    height: this.state.rxData.dialogCloseButtonSize,
                                }}
                            />
                        </IconButton>
                    </DialogTitle>
                    <DialogContent>{this.buildViewInWidget(this.state.rxData.view)}</DialogContent>
                </Dialog>,
            );
        }

        return (
            <div
                style={{
                    overflow: 'visible',
                    height: '100%',
                    width: '100%',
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
                }}
            >
                {widgetContent}
            </div>
        );
    }

    getContentIcon(valueData: UniversalWidgetValueData): React.JSX.Element | string {
        if (valueData.icon === null) {
            return '';
        }
        return (
            <Icon
                src={valueData.icon}
                style={{
                    width: valueData.contentSize,
                    color: valueData.contentColor,
                }}
            ></Icon>
        );
    }

    getContentImage(valueData: UniversalWidgetValueData): React.JSX.Element | string {
        const img = valueData.image;
        if (img === null) {
            return '';
        }

        const hex = this.convertRgbToHex(valueData.contentColor);
        let filter = null;
        if (hex) {
            filter = hexToCSSFilter(hex);
        }

        if (valueData.styles.imageObjectFit != 'repeat') {
            return (
                <Icon
                    src={img}
                    style={{
                        width: !valueData.styles.imageObjectFit ? valueData.contentSize : '100%',
                        filter: filter ? filter.filter : '',
                        objectFit: (valueData.styles.imageObjectFit ?? '') as React.CSSProperties['objectFit'],
                        objectPosition: valueData.styles.imageObjectPosition ?? '',
                        height: valueData.styles.imageObjectFit ? '100%' : '',
                    }}
                />
            );
        }

        return (
            <div
                style={{
                    backgroundImage: `url(${img})`,
                    backgroundSize: valueData.styles.imageBackgroundSize ?? 'auto',
                    backgroundPosition: valueData.styles.imageObjectPosition ?? '',
                    height: '100%',
                    width: '100%',
                }}
            ></div>
        );
    }

    getContentHtml(valueData: UniversalWidgetValueData): React.JSX.Element {
        return (
            <div
                style={{
                    fontSize: `${valueData.contentSize}px`,
                }}
                dangerouslySetInnerHTML={{ __html: valueData.html as string }}
            />
        );
    }

    getContentViewInWidget(valueData: UniversalWidgetValueData): React.JSX.Element {
        const view = valueData.viewInWidget;
        return this.buildViewInWidget(view);
    }

    buildViewInWidget(view: string | null): React.JSX.Element {
        if (view === this.props.view) {
            return <div>Cannot use recursive views</div>;
        }

        const style: Record<string, string | number> = {};

        if (this.state.rxData.scaleContentToFit && this.props.refParent.current && this.refContentContainer.current) {
            const width = this.refContentContainer.current.offsetWidth;
            let parentView = this.props.refParent.current;
            let count = 0;
            while (parentView.className.includes('vis-view') && count < 5) {
                parentView = parentView.parentNode as HTMLElement;
                count += 1;
            }

            const parentWidth = parentView.offsetWidth;
            const factor = width / parentWidth;
            style.transform = `scale(${factor})`;
            style.transformOrigin = 'top left';
            style.width = `${(1 / factor) * 100}%`;
            style.height = `${(1 / factor) * 100}%`;
        }

        return (
            <div
                style={{
                    position: 'relative',
                    overflow: !this.state.rxData.scaleContentToFit ? 'auto' : '',
                    height: '100%',
                }}
                className="inventwo-view-in-widget-wrapper"
            >
                {view ? this.getWidgetView(view, { style }) : null}
            </div>
        );
    }

    getContentAnalogClock(): React.JSX.Element {
        const time = getClockTime(this.state.currentTime, this.state.rxData.analogClockTimeZone);
        const hours = time.hour % 12;
        const minutes = time.minute;
        const seconds = time.second;

        // Calculate angles for clock hands
        const secondAngle = seconds * 6; // 360 / 60 = 6 degrees per second
        const minuteAngle = minutes * 6 + seconds * 0.1; // 6 degrees per minute + fractional
        const hourAngle = hours * 30 + minutes * 0.5; // 30 degrees per hour + fractional

        const size = 100; // Use viewBox for scalability
        const centerX = size / 2;
        const centerY = size / 2;

        // Clock face design rendering
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
        const renderClockFace = () => {
            const faceColor = this.state.rxData.analogClockFaceColor || 'rgb(0, 0, 0)';
            const bgColor = this.state.rxData.analogClockBackgroundColor || 'rgb(255, 255, 255)';
            const design = this.state.rxData.analogClockFaceDesign || 'classic';

            // Get custom settings or preset defaults
            let tickInterval: 'hours' | 'minutes' | 'both' = 'hours';
            let tickThickness = 1.5;
            let tickThicknessMain = 2;
            let numberSize = 8;
            let numberOffset = 30;
            let showNumbers: 'all' | 'main' | 'none' = 'all';

            if (design === 'classic') {
                // Classic: all 12 numbers, no tick marks
                tickInterval = 'hours';
                showNumbers = 'all';
                numberSize = 8;
                numberOffset = 36;
                tickThickness = 0; // no ticks in classic
            } else if (design === 'modern') {
                // Modern: tick marks only, no numbers
                tickInterval = 'hours';
                tickThickness = 2;
                tickThicknessMain = 2;
                showNumbers = 'none';
            } else if (design === 'minimal') {
                // Minimal: no ticks, no numbers
                tickInterval = 'hours';
                tickThickness = 0;
                showNumbers = 'none';
            } else if (design === 'dashes') {
                // Dashes: tick marks with numbers at 12, 3, 6, 9
                tickInterval = 'hours';
                tickThickness = 1.5;
                tickThicknessMain = 2;
                showNumbers = 'main';
                numberSize = 8;
                numberOffset = 30;
            } else if (design === 'custom') {
                // Custom: use user-defined settings
                tickInterval = this.state.rxData.analogClockCustomTickInterval || 'hours';
                tickThickness = this.state.rxData.analogClockCustomTickThickness ?? 1.5;
                tickThicknessMain = this.state.rxData.analogClockCustomTickThicknessMain ?? 2;
                numberSize = this.state.rxData.analogClockCustomNumberSize ?? 8;
                numberOffset = this.state.rxData.analogClockCustomNumberOffset ?? 30;
                showNumbers = this.state.rxData.analogClockCustomShowNumbers ?? 'all';
            }

            // Get tick length settings
            let tickLength = 5; // Default regular tick length
            let tickLengthMain = 9; // Default main tick length

            if (design === 'custom') {
                tickLength = this.state.rxData.analogClockCustomTickLength ?? 5;
                tickLengthMain = this.state.rxData.analogClockCustomTickLengthMain ?? 9;
            }

            // Render base circle with configurable ring
            let borderWidth = 1;
            const showRing = this.state.rxData.analogClockShowRing ?? true;
            const ringThickness = this.state.rxData.analogClockRingThickness ?? 1;

            if (design === 'custom') {
                // Custom design uses user-defined ring settings
                borderWidth = showRing ? ringThickness : 0;
            } else if (design === 'modern') {
                borderWidth = 2;
            } else if (design === 'minimal') {
                borderWidth = 0.5;
            } else {
                borderWidth = 1;
            }

            return (
                <>
                    <circle
                        cx={centerX}
                        cy={centerY}
                        r={48}
                        fill={bgColor}
                        stroke={faceColor}
                        strokeWidth={borderWidth}
                    />

                    {/* Render tick marks and numbers */}
                    {design !== 'minimal' && (
                        <>
                            {/* Hour marks (only show if tickInterval is 'hours' or 'both') */}
                            {(tickInterval === 'hours' || tickInterval === 'both') &&
                                [...Array(12)].map((_, i) => {
                                    const angle = (i * 30 - 90) * (Math.PI / 180);
                                    const number = i === 0 ? 12 : i;
                                    const isMainHour = i === 0 || i === 3 || i === 6 || i === 9;

                                    // Classic design never shows tick marks
                                    const showTick = design !== 'classic' && tickThickness > 0;

                                    // Calculate tick mark positions using customizable length
                                    const outerRadius = 47;
                                    const currentTickLength = isMainHour ? tickLengthMain : tickLength;
                                    const innerRadius = outerRadius - currentTickLength;
                                    const x1 = centerX + Math.cos(angle) * innerRadius;
                                    const y1 = centerY + Math.sin(angle) * innerRadius;
                                    const x2 = centerX + Math.cos(angle) * outerRadius;
                                    const y2 = centerY + Math.sin(angle) * outerRadius;

                                    // Determine if we should show numbers for this position
                                    let showNumberHere = false;
                                    if (showNumbers === 'all') {
                                        // Show all 12 numbers
                                        showNumberHere = true;
                                    } else if (showNumbers === 'main') {
                                        // Show only main hour numbers (12, 3, 6, 9)
                                        showNumberHere = isMainHour;
                                    } else if (showNumbers === 'none') {
                                        // Show no numbers
                                        showNumberHere = false;
                                    }

                                    return (
                                        <g key={`hour-${i}`}>
                                            {showTick && (
                                                <line
                                                    x1={x1}
                                                    y1={y1}
                                                    x2={x2}
                                                    y2={y2}
                                                    stroke={faceColor}
                                                    strokeWidth={isMainHour ? tickThicknessMain : tickThickness}
                                                    strokeLinecap="round"
                                                />
                                            )}
                                            {showNumberHere && (
                                                <text
                                                    x={centerX + Math.cos(angle) * numberOffset}
                                                    y={centerY + Math.sin(angle) * numberOffset}
                                                    textAnchor="middle"
                                                    dominantBaseline="middle"
                                                    fill={faceColor}
                                                    fontSize={numberSize}
                                                    fontWeight="bold"
                                                >
                                                    {number}
                                                </text>
                                            )}
                                        </g>
                                    );
                                })}

                            {/* Minute marks (only if tickInterval is 'minutes' or 'both') */}
                            {(tickInterval === 'minutes' || tickInterval === 'both') &&
                                [...Array(60)].map((_, i) => {
                                    // For 'both' mode, skip hour positions (they're already drawn)
                                    // For 'minutes' mode, show all 60 minute marks
                                    if (tickInterval === 'both' && i % 5 === 0) {
                                        return null;
                                    }

                                    const angle = (i * 6 - 90) * (Math.PI / 180);
                                    const outerRadius = 47;
                                    const minuteTickLength = tickLength * 0.4; // Minute marks are 40% of regular tick length
                                    const innerRadius = outerRadius - minuteTickLength;
                                    const x1 = centerX + Math.cos(angle) * innerRadius;
                                    const y1 = centerY + Math.sin(angle) * innerRadius;
                                    const x2 = centerX + Math.cos(angle) * outerRadius;
                                    const y2 = centerY + Math.sin(angle) * outerRadius;

                                    return (
                                        <line
                                            key={`minute-${i}`}
                                            x1={x1}
                                            y1={y1}
                                            x2={x2}
                                            y2={y2}
                                            stroke={faceColor}
                                            strokeWidth={tickThickness * 0.5}
                                            strokeLinecap="round"
                                        />
                                    );
                                })}
                        </>
                    )}

                    {/* Center dot */}
                    <circle
                        cx={centerX}
                        cy={centerY}
                        r={design === 'modern' ? 3 : 2.5}
                        fill={faceColor}
                    />
                </>
            );
        };

        // Render clock hand based on design
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
        const renderHand = (angle: number, length: number, width: number, color: string, design: string) => {
            const rad = (angle - 90) * (Math.PI / 180);
            const x = centerX + Math.cos(rad) * length;
            const y = centerY + Math.sin(rad) * length;

            if (design === 'arrow') {
                const tipX = centerX + Math.cos(rad) * length;
                const tipY = centerY + Math.sin(rad) * length;
                const leftAngle = rad + (150 * Math.PI) / 180;
                const rightAngle = rad - (150 * Math.PI) / 180;
                const arrowWidth = width * 2;
                const leftX = tipX + Math.cos(leftAngle) * arrowWidth;
                const leftY = tipY + Math.sin(leftAngle) * arrowWidth;
                const rightX = tipX + Math.cos(rightAngle) * arrowWidth;
                const rightY = tipY + Math.sin(rightAngle) * arrowWidth;

                return (
                    <>
                        <line
                            x1={centerX}
                            y1={centerY}
                            x2={x}
                            y2={y}
                            stroke={color}
                            strokeWidth={width}
                            strokeLinecap="round"
                        />
                        <polygon
                            points={`${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}`}
                            fill={color}
                        />
                    </>
                );
            } else if (design === 'modern') {
                return (
                    <line
                        x1={centerX}
                        y1={centerY}
                        x2={x}
                        y2={y}
                        stroke={color}
                        strokeWidth={width}
                        strokeLinecap="square"
                    />
                );
            }
            // classic
            return (
                <line
                    x1={centerX}
                    y1={centerY}
                    x2={x}
                    y2={y}
                    stroke={color}
                    strokeWidth={width}
                    strokeLinecap="round"
                />
            );
        };

        return (
            <svg
                viewBox={`0 0 ${size} ${size}`}
                style={{
                    width: '100%',
                    height: '100%',
                }}
            >
                {renderClockFace()}

                {/* Hour hand */}
                {this.state.rxData.analogClockShowHourHand &&
                    renderHand(
                        hourAngle,
                        25,
                        3,
                        this.state.rxData.analogClockHourHandColor || 'rgb(0, 0, 0)',
                        this.state.rxData.analogClockHourHandDesign || 'classic',
                    )}

                {/* Minute hand */}
                {this.state.rxData.analogClockShowMinuteHand &&
                    renderHand(
                        minuteAngle,
                        35,
                        2,
                        this.state.rxData.analogClockMinuteHandColor || 'rgb(0, 0, 0)',
                        this.state.rxData.analogClockMinuteHandDesign || 'classic',
                    )}

                {/* Second hand */}
                {this.state.rxData.analogClockShowSecondHand &&
                    renderHand(
                        secondAngle,
                        38,
                        1,
                        this.state.rxData.analogClockSecondHandColor || 'rgb(255, 0, 0)',
                        this.state.rxData.analogClockSecondHandDesign || 'classic',
                    )}
            </svg>
        );
    }

    getContentDigitalClock(valueData: UniversalWidgetValueData): React.JSX.Element {
        const data = this.state.rxData;
        const variant = data.digitalClockStyle || 'text';
        return (
            <DigitalClock
                time={this.state.currentTime}
                language={I18n.getLanguage()}
                variant={variant}
                timeZone={data.digitalClockTimeZone}
                hourFormat={String(data.digitalClockHourFormat) === '12' ? '12' : '24'}
                showAmPm={data.digitalClockShowAmPm ?? true}
                leadingZero={data.digitalClockLeadingZero ?? true}
                showSeconds={!!data.digitalClockShowSeconds}
                smallSeconds={!!data.digitalClockSmallSeconds}
                blinkSeparator={!!data.digitalClockBlinkSeparator}
                dateFormat={data.digitalClockDateFormat || 'none'}
                datePosition={data.digitalClockDatePosition || 'below'}
                dateSize={Number(data.digitalClockDateSize) || 30}
                scale={Number(data.digitalClockScale) || 90}
                // without an own color the text clock follows the text color of the current state
                color={data.digitalClockColor || (variant === 'flip' ? undefined : valueData.textColor)}
                flipColor={data.digitalClockFlipColor || 'rgb(43, 43, 43)'}
                flipRadius={Number(data.digitalClockFlipRadius ?? 10)}
                flipGrouping={data.digitalClockFlipGrouping || 'pair'}
                flipDuration={Number(data.digitalClockFlipDuration ?? 500)}
                segmentOffColor={data.digitalClockSegmentOffColor || 'rgba(128, 128, 128, 0.2)'}
                segmentShape={data.digitalClockSegmentShape === 'rect' ? 'rect' : 'pointed'}
                segmentThickness={Number(data.digitalClockSegmentThickness) || 10}
                segmentGap={Number(data.digitalClockSegmentGap ?? 1.5)}
                segmentRounding={Number(data.digitalClockSegmentRounding ?? 0)}
                segmentSlant={Number(data.digitalClockSegmentSlant ?? 0)}
            />
        );
    }

    getCardContent(valueData: UniversalWidgetValueData): React.JSX.Element {
        let c;
        switch (this.state.rxData.contentType) {
            case 'icon':
                c = this.getContentIcon(valueData);
                break;
            case 'image':
                c = this.getContentImage(valueData);
                break;
            case 'html':
                c = this.getContentHtml(valueData);
                break;
            case 'viewInWidget':
                c = this.getContentViewInWidget(valueData);
                break;
            case 'analogClock':
                c = this.getContentAnalogClock();
                break;
            case 'digitalClock':
                c = this.getContentDigitalClock(valueData);
                break;
            default:
                c = '';
        }
        const rotation = Number(valueData.styles.contentRotation) || 0;
        // contents which fill the available space rotate inside of it
        const fillsSpace =
            this.state.rxData.contentType === 'viewInWidget' ||
            this.isClockContent() ||
            (this.state.rxData.contentType === 'image' && !!valueData.styles.imageObjectFit);
        const content = (
            <div
                className={
                    this.state.rxData.contentType === 'colorPicker' ? 'vis-inventwo-widget-color-picker-wrapper' : ''
                }
                style={{
                    height: '100%',
                    width: fillsSpace ? '100%' : '',
                    transform: `rotateZ(${rotation}deg)`,
                    animation:
                        valueData.contentBlinkInterval > 0
                            ? `blink ${valueData.contentBlinkInterval / 1000}s infinite`
                            : '',
                    pointerEvents:
                        this.state.rxData.contentType === 'colorPicker' && this.isLocked() ? 'none' : undefined,
                }}
                ref={this.refContentContainer}
            >
                {c}
            </div>
        );
        return fillsSpace || rotation % 180 === 0 ? content : <RotatedBox angle={rotation}>{content}</RotatedBox>;
    }

    // ── Shape helpers ──────────────────────────────────────────────────────────

    private computePolygonPoints(sides: number, rotation: number): Array<[number, number]> {
        const cx = 50;
        const cy = 50;
        const r = 50;
        const pts: Array<[number, number]> = [];
        for (let i = 0; i < sides; i++) {
            const angle = ((i * 360) / sides + rotation - 90) * (Math.PI / 180);
            pts.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
        }
        return pts;
    }

    private computeStarPoints(rotation: number): Array<[number, number]> {
        const cx = 50;
        const cy = 50;
        const outerR = 50;
        // inner radius for a regular 5-pointed star
        const innerR = outerR * (Math.sin((18 * Math.PI) / 180) / Math.sin((54 * Math.PI) / 180));
        const numPoints = 5;
        const pts: Array<[number, number]> = [];
        for (let i = 0; i < numPoints * 2; i++) {
            const angle = ((i * 180) / numPoints + rotation - 90) * (Math.PI / 180);
            const r = i % 2 === 0 ? outerR : innerR;
            pts.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
        }
        return pts;
    }

    private getShapePoints(shape: string, rotation: number): Array<[number, number]> | null {
        switch (shape) {
            case 'triangle':
                return this.computePolygonPoints(3, rotation);
            case 'diamond':
                return this.computePolygonPoints(4, rotation);
            case 'pentagon':
                return this.computePolygonPoints(5, rotation);
            case 'hexagon':
                return this.computePolygonPoints(6, rotation);
            case 'heptagon':
                return this.computePolygonPoints(7, rotation);
            case 'octagon':
                return this.computePolygonPoints(8, rotation);
            case 'star':
                return this.computeStarPoints(rotation);
            default:
                return null;
        }
    }

    /**
     * Parses a user-supplied polygon path string in clip-path notation into SVG coordinate points.
     * Accepts formats like:
     *   "40% 0%, 100% 50%, 40% 100%, 0% 50%"   (with % signs)
     *   "40 0, 100 50, 40 100, 0 50"            (without % signs, values 0–100)
     * Returns null when the input is empty or cannot be parsed (≥3 valid points required).
     */

    private parseCustomPath(pathStr: string): Array<[number, number]> | null {
        if (!pathStr?.trim()) {
            return null;
        }
        const pairs = pathStr
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);
        const points: Array<[number, number]> = [];
        for (const pair of pairs) {
            const parts = pair.split(/\s+/).filter(Boolean);
            if (parts.length < 2) {
                return null;
            }
            // Strip optional % suffix – values are already in 0–100 range (= SVG viewBox units)
            const x = parseFloat(parts[0].replace('%', ''));
            const y = parseFloat(parts[1].replace('%', ''));
            if (isNaN(x) || isNaN(y)) {
                return null;
            }
            points.push([x, y]);
        }
        return points.length >= 3 ? points : null;
    }

    private getClipPath(shape: string, rotation: number): string {
        const pts = this.getShapePoints(shape, rotation);
        if (!pts) {
            return '';
        }
        return `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(', ')})`;
    }

    private getSvgPolygonPoints(shape: string, rotation: number): string {
        const pts = this.getShapePoints(shape, rotation);
        if (!pts) {
            return '';
        }
        return pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
    }

    private getStrokeDashArray(borderStyle: string | undefined, borderSize: number): string | undefined {
        switch (borderStyle) {
            case 'dashed':
                return `${borderSize * 5} ${borderSize * 3}`;
            case 'dotted':
                return `${borderSize} ${borderSize * 2}`;
            default:
                return undefined;
        }
    }

    /**
     * Builds an SVG path string (0–100 coordinate space) for a regular polygon with
     * optional rounded corners using quadratic Bézier curves.
     */

    private computeRoundedPolygonPath(points: Array<[number, number]>, radius: number): string {
        const n = points.length;
        if (radius <= 0) {
            return `M ${points.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' L ')} Z`;
        }
        const corners = points.map((curr, idx) => {
            const prev = points[(idx - 1 + n) % n];
            const next = points[(idx + 1) % n];
            const v1: [number, number] = [prev[0] - curr[0], prev[1] - curr[1]];
            const len1 = Math.hypot(v1[0], v1[1]);
            const v2: [number, number] = [next[0] - curr[0], next[1] - curr[1]];
            const len2 = Math.hypot(v2[0], v2[1]);
            const r = Math.min(radius, len1 / 2, len2 / 2);
            return {
                vertex: curr,
                pIn: [curr[0] + (v1[0] / len1) * r, curr[1] + (v1[1] / len1) * r] as [number, number],
                pOut: [curr[0] + (v2[0] / len2) * r, curr[1] + (v2[1] / len2) * r] as [number, number],
            };
        });
        let d = `M ${corners[0].pIn[0].toFixed(3)},${corners[0].pIn[1].toFixed(3)}`;
        for (let i = 0; i < n; i++) {
            const c = corners[i];
            const nextC = corners[(i + 1) % n];
            d += ` Q ${c.vertex[0].toFixed(3)},${c.vertex[1].toFixed(3)} ${c.pOut[0].toFixed(3)},${c.pOut[1].toFixed(3)}`;
            d += ` L ${nextC.pIn[0].toFixed(3)},${nextC.pIn[1].toFixed(3)}`;
        }
        d += ' Z';
        return d;
    }

    /** Scales every numeric value in an SVG path string from the 0–100 space to the 0–1 space. */

    private scalePathTo01(pathD: string): string {
        return pathD.replace(/-?\d+\.?\d*/g, match => (parseFloat(match) / 100).toFixed(5));
    }

    // ── Polygon card renderer ──────────────────────────────────────────────────

    buildPolygonCard(
        valueData: UniversalWidgetValueData,
        i: number | null,
        content: React.JSX.Element | string,
        shape: string,
        overridePoints?: Array<[number, number]>,
        overrideCornerRadius?: number,
    ): React.JSX.Element {
        const rotation = valueData.styles.shapeRotation ?? 0;
        const cornerRadius = overrideCornerRadius ?? valueData.styles.shapeCornerRadius ?? 0;
        // For 'custom' shapes the user provides raw polygon points; all other shapes are computed.
        const points =
            overridePoints ??
            (shape === 'custom'
                ? this.parseCustomPath(valueData.styles.shapeCustomPath ?? '')
                : this.getShapePoints(shape, rotation));

        if (!points || points.length === 0) {
            // Fallback to rectangle card when shape cannot be computed (e.g. empty/invalid custom path).
            // We must NOT call buildCard with the original valueData here because buildCard would
            // see shape='custom' again and call buildPolygonCard → infinite recursion.
            // Force shape='rectangle' so buildCard takes the rectangle branch directly.
            const fallbackData = {
                ...valueData,
                styles: { ...valueData.styles, shape: 'rectangle' as const },
            };
            return this.buildCard(fallbackData, i, content);
        }

        // SVG path in 0–100 coordinate space (matches viewBox="0 0 100 100")
        const pathD = this.computeRoundedPolygonPath(points, cornerRadius);
        // Same path in 0–1 space for clipPathUnits="objectBoundingBox"
        const pathD01 = this.scalePathTo01(pathD);

        // Outer shadow: separate SVG layer behind the background.
        // Uses feMorphology(dilate) for size/spread and feGaussianBlur for blur, both as SVG filter
        // primitives applied to the shadow path directly – no CSS blur() which would just fade the
        // clipped polygon instead of expanding it.
        // blur=0 AND size=0 → no filter → purely hard shadow polygon (like box-shadow blur:0 spread:0).
        // Multiple shadows: the primary shadow plus the additional layers. Like CSS box-shadow, the first
        // layer is drawn on top, so layers are rendered in reverse order.
        const isVisibleShadow = (layer: UniversalWidgetShadowLayer): boolean =>
            !!layer.color && (layer.blur > 0 || layer.size > 0 || layer.x !== 0 || layer.y !== 0);
        const outerShadowLayers = [
            {
                x: valueData.styles.outerShadowX ?? 0,
                y: valueData.styles.outerShadowY ?? 0,
                blur: valueData.styles.outerShadowBlur ?? 0,
                size: valueData.styles.outerShadowSize ?? 0,
                color: valueData.outerShadowColor,
            },
            ...(valueData.styles.outerShadowExtras ?? []),
        ]
            .filter(isVisibleShadow)
            .reverse();

        // Inner shadow: computed via SVG filter (feFlood / feComposite "outside-bleed" technique)
        const innerShadowLayers = [
            {
                x: valueData.styles.innerShadowX ?? 0,
                y: valueData.styles.innerShadowY ?? 0,
                blur: valueData.styles.innerShadowBlur ?? 0,
                size: valueData.styles.innerShadowSize ?? 0,
                color: valueData.innerShadowColor,
            },
            ...(valueData.styles.innerShadowExtras ?? []),
        ]
            .filter(isVisibleShadow)
            .reverse();

        // Border via SVG path stroke overlay
        const borderSize = Math.max(
            valueData.styles.borderSizeTop ?? 0,
            valueData.styles.borderSizeBottom ?? 0,
            valueData.styles.borderSizeLeft ?? 0,
            valueData.styles.borderSizeRight ?? 0,
        );
        const showBorder =
            !hasBorderAnimation(valueData.styles) &&
            borderSize > 0 &&
            !!valueData.borderColor &&
            valueData.styles.borderStyle !== 'none' &&
            !!valueData.styles.borderStyle;
        const strokeDashArray = this.getStrokeDashArray(valueData.styles.borderStyle, borderSize);

        // Unique IDs scoped to this widget instance (and button index for separated-buttons mode)
        const widgetId = (this.props.id ?? 'w').replace(/[^a-zA-Z0-9]/g, '_');
        const suffix = i !== null ? `_${i}` : '';
        // CSS clip-path reference (objectBoundingBox → scales with the HTML element)
        const clipId = `inventwo_cp_${widgetId}${suffix}`;
        // SVG clip-path for foreignObject (userSpaceOnUse → same coordinate space as the viewBox)
        const clipIdSvg = `inventwo_cp_svg_${widgetId}${suffix}`;
        const innerShadowFilterId = (n: number): string => `inventwo_is_${widgetId}${suffix}_${n}`;
        const outerShadowFilterId = (n: number): string => `inventwo_os_${widgetId}${suffix}_${n}`;

        return (
            <div
                key={i !== null ? i : ''}
                className="iw-ca"
                style={{
                    width: i === null ? '100%' : undefined,
                    height: i === null ? '100%' : undefined,
                    flex: i !== null ? `0 0 ${this.state.rxData.buttonSize}px` : undefined,
                    position: 'relative',
                    ...this.getClickAnimationWrapperStyle(valueData, i),
                }}
            >
                {/*
                 * Outer shadow layer – rendered first (= visually behind everything else).
                 * A separate SVG with the polygon path + SVG filter:
                 *  – feMorphology(dilate) expands the shadow polygon outward (= "Größe" / spread)
                 *  – feGaussianBlur softens the edges (= "Verwischen" / blur)
                 *  – CSS transform handles the pixel-exact x/y offset
                 * No filter at all when blur=0 AND size=0 → hard shadow.
                 */}
                {outerShadowLayers.map((layer, n) => (
                    <svg
                        key={`outer_${n}`}
                        style={{
                            position: 'absolute',
                            inset: 0,
                            width: '100%',
                            height: '100%',
                            overflow: 'visible',
                            pointerEvents: 'none',
                            transform:
                                layer.x !== 0 || layer.y !== 0 ? `translate(${layer.x}px, ${layer.y}px)` : undefined,
                        }}
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                    >
                        {(layer.blur > 0 || layer.size > 0) && (
                            <defs>
                                <filter
                                    id={outerShadowFilterId(n)}
                                    x="-50%"
                                    y="-50%"
                                    width="200%"
                                    height="200%"
                                >
                                    {/* Dilate first to expand the shadow outward (spread / Größe) */}
                                    {layer.size > 0 && (
                                        <feMorphology
                                            in="SourceGraphic"
                                            operator="dilate"
                                            radius={layer.size}
                                            result="dilated"
                                        />
                                    )}
                                    {/* Then blur; skip entirely when blur=0 so we get hard edges */}
                                    {layer.blur > 0 && (
                                        <feGaussianBlur
                                            in={layer.size > 0 ? 'dilated' : 'SourceGraphic'}
                                            stdDeviation={layer.blur}
                                        />
                                    )}
                                </filter>
                            </defs>
                        )}
                        <path
                            d={pathD}
                            fill={layer.color || 'transparent'}
                            filter={layer.blur > 0 || layer.size > 0 ? `url(#${outerShadowFilterId(n)})` : undefined}
                        />
                    </svg>
                ))}
                {/*
                 * Background SVG
                 * – defines clip paths (objectBoundingBox for HTML, userSpaceOnUse for SVG)
                 * – defines the inner shadow filter (SVG primitives, polygon-aware)
                 * – renders background via <foreignObject> so CSS `background` is used,
                 *   which supports linear-gradient / radial-gradient strings
                 */}
                <svg
                    style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        overflow: 'visible',
                        pointerEvents: 'none',
                    }}
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                >
                    <defs>
                        {/* For CSS clip-path on the interactive content div (HTML context) */}
                        <clipPath
                            id={clipId}
                            clipPathUnits="objectBoundingBox"
                        >
                            <path d={pathD01} />
                        </clipPath>
                        {/* For SVG clip-path attribute on foreignObject (SVG userSpace context) */}
                        <clipPath id={clipIdSvg}>
                            <path d={pathD} />
                        </clipPath>

                        {/* Inner shadow filter: "outside bleed" technique
                            Applied to a separate <path> element (not the foreignObject) so that
                            SourceAlpha correctly reflects the polygon shape – not the bounding rectangle.
                            SVG processes filters BEFORE clip-path, so applying to foreignObject would
                            cause SourceAlpha to always be a rectangle. Using a dedicated path avoids this.
                            The filter outputs ONLY the shadow (no feMerge with SourceGraphic) so the
                            path's own fill is fully replaced by the transparent shadow overlay.
                            1. Flood white → composite OUT with SourceAlpha → get the area outside the shape
                            2. Offset + blur → the outside region bleeds inward
                            3. Composite IN with SourceAlpha → keep only what is inside the shape
                            4. Color it → output shadow only (no merge with SourceGraphic)             */}
                        {innerShadowLayers.map((layer, n) => {
                            // stdDeviation=0 causes feGaussianBlur to silently discard output in some browsers → skip it entirely
                            const stdDev = (layer.blur + layer.size) / 2;
                            // result name for the step feeding into the final feComposite (might skip blur step)
                            const blurResult = stdDev > 0 ? 'shadow-blur' : 'shadow-offset';
                            return (
                                <filter
                                    key={`inner_${n}`}
                                    id={innerShadowFilterId(n)}
                                    x="-50%"
                                    y="-50%"
                                    width="200%"
                                    height="200%"
                                >
                                    <feFlood
                                        floodColor="white"
                                        floodOpacity={1}
                                        result="inverted-flood"
                                    />
                                    <feComposite
                                        in="inverted-flood"
                                        in2="SourceAlpha"
                                        operator="out"
                                        result="outside"
                                    />
                                    <feOffset
                                        in="outside"
                                        dx={layer.x}
                                        dy={layer.y}
                                        result="shadow-offset"
                                    />
                                    {/* Skip feGaussianBlur entirely when stdDeviation=0 – some browsers
                                        discard all output when stdDeviation is exactly 0 instead of
                                        treating it as a pass-through, which would make the shadow invisible. */}
                                    {stdDev > 0 && (
                                        <feGaussianBlur
                                            in="shadow-offset"
                                            stdDeviation={stdDev}
                                            result="shadow-blur"
                                        />
                                    )}
                                    <feComposite
                                        in={blurResult}
                                        in2="SourceAlpha"
                                        operator="in"
                                        result="shadow-inner"
                                    />
                                    <feFlood
                                        floodColor={layer.color ?? 'black'}
                                        result="shadow-color"
                                    />
                                    <feComposite
                                        in="shadow-color"
                                        in2="shadow-inner"
                                        operator="in"
                                    />
                                </filter>
                            );
                        })}
                    </defs>

                    {/* The background polygon.
                        Uses <foreignObject> so that CSS `background` is the rendering property,
                        which fully supports linear-gradient / radial-gradient strings.
                        The clip-path attribute clips the foreignObject to the polygon outline.
                        No filter here – see the inner shadow <path> below. */}
                    <foreignObject
                        x="0"
                        y="0"
                        width="100"
                        height="100"
                        clipPath={`url(#${clipIdSvg})`}
                        opacity={valueData.styles.backgroundOpacity}
                    >
                        {/* div must be in the HTML namespace; React handles the namespace switch automatically */}
                        <div
                            style={{
                                width: '100%',
                                height: '100%',
                                background: valueData.background || 'transparent',
                            }}
                        />
                    </foreignObject>

                    {/* Inner shadow overlay: the filter is applied to a <path> whose SourceAlpha
                        naturally matches the polygon shape. SVG filters run before clip-path, so
                        using foreignObject+clipPath would always produce a rectangular SourceAlpha.
                        The filter outputs ONLY the shadow (last primitive = output, no feMerge),
                        so the path's fill is entirely replaced by the transparent shadow image. */}
                    {innerShadowLayers.map((_layer, n) => (
                        <path
                            key={`inner_${n}`}
                            d={pathD}
                            fill="black"
                            filter={`url(#${innerShadowFilterId(n)})`}
                        />
                    ))}
                </svg>

                {/* Interactive content layer – clipped to the polygon via <clipPath> */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        clipPath: `url(#${clipId})`,
                        opacity: valueData.styles.contentOpacity,
                        cursor:
                            this.state.rxData.type === 'readonly' || this.isLocked() || this.isClickDisabled(i)
                                ? 'not-allowed'
                                : 'pointer',
                        touchAction:
                            this.state.rxData.type === 'button' && this.state.rxData.buttonHoldValue
                                ? 'none'
                                : undefined,
                        color: 'unset',
                    }}
                    onPointerDown={e => this.onBtnMouseDown(i, e)}
                    onPointerUp={e => this.onBtnMouseUp(e)}
                    onPointerCancel={e => this.onBtnMouseUp(e, true)}
                    onPointerEnter={e => this.onBtnPointerEnter(i, e)}
                    onPointerLeave={() => this.onBtnPointerLeave(i)}
                >
                    <div
                        style={{
                            padding: `${valueData.styles.paddingTop ?? 10}px ${valueData.styles.paddingRight ?? 10}px ${valueData.styles.paddingBottom ?? 10}px ${valueData.styles.paddingLeft ?? 10}px`,
                            boxSizing: 'border-box',
                            width: '100%',
                            height: '100%',
                        }}
                    >
                        {content}
                    </div>
                    {/* clipped to the shape by the clip-path of this layer */}
                    {this.renderClickAnimationLayer(valueData, i)}
                </div>

                {/* SVG border overlay – uses the same rounded path; vector-effect keeps stroke width in screen pixels */}
                {showBorder && (
                    <svg
                        style={{
                            position: 'absolute',
                            inset: 0,
                            width: '100%',
                            height: '100%',
                            overflow: 'visible',
                            pointerEvents: 'none',
                        }}
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                    >
                        <path
                            d={pathD}
                            fill="none"
                            stroke={valueData.borderColor || undefined}
                            strokeWidth={borderSize}
                            strokeDasharray={strokeDashArray}
                            strokeLinecap={valueData.styles.borderStyle === 'dotted' ? 'round' : 'butt'}
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                )}
                <BorderAnimation
                    styles={valueData.styles}
                    pathD={pathD}
                    clipId={clipId}
                />
            </div>
        );
    }

    buildCard(
        valueData: UniversalWidgetValueData,
        i: number | null,
        content: React.JSX.Element | string,
    ): React.JSX.Element {
        const shape = valueData.styles.shape ?? 'rectangle';
        if (shape && shape !== 'rectangle') {
            return this.buildPolygonCard(valueData, i, content, shape);
        }

        if (valueData.styles.borderCornerStyle === 'chamfered') {
            const tl = valueData.styles.borderRadiusTopLeft ?? 0;
            const tr = valueData.styles.borderRadiusTopRight ?? 0;
            const br = valueData.styles.borderRadiusBottomRight ?? 0;
            const bl = valueData.styles.borderRadiusBottomLeft ?? 0;
            const chamferedPoints: Array<[number, number]> = [
                [tl, 0],
                [100 - tr, 0],
                [100, tr],
                [100, 100 - br],
                [100 - br, 100],
                [bl, 100],
                [0, 100 - bl],
                [0, tl],
            ];
            return this.buildPolygonCard(valueData, i, content, 'chamfered', chamferedPoints, 0);
        }

        // Primary shadow first (drawn on top), followed by the additional shadows
        const shadows: string[] = [];
        if (valueData.outerShadowColor) {
            shadows.push(
                `${valueData.styles.outerShadowX}px ${valueData.styles.outerShadowY}px ${valueData.styles.outerShadowBlur}px ${valueData.styles.outerShadowSize}px ${valueData.outerShadowColor}`,
            );
        }
        (valueData.styles.outerShadowExtras ?? []).forEach(layer => {
            if (layer.color) {
                shadows.push(`${layer.x}px ${layer.y}px ${layer.blur}px ${layer.size}px ${layer.color}`);
            }
        });

        if (valueData.innerShadowColor) {
            shadows.push(
                `inset ${valueData.styles.innerShadowX}px ${valueData.styles.innerShadowY}px ${valueData.styles.innerShadowBlur}px ${valueData.styles.innerShadowSize}px ${valueData.innerShadowColor}`,
            );
        }
        (valueData.styles.innerShadowExtras ?? []).forEach(layer => {
            if (layer.color) {
                shadows.push(`inset ${layer.x}px ${layer.y}px ${layer.blur}px ${layer.size}px ${layer.color}`);
            }
        });
        const shadow = shadows.join(', ');

        const borderRadius = `${valueData.styles.borderRadiusTopLeft}px ${valueData.styles.borderRadiusTopRight}px ${valueData.styles.borderRadiusBottomRight}px ${valueData.styles.borderRadiusBottomLeft}px`;

        return (
            <div
                key={i !== null ? i : ''}
                className="iw-ca"
                style={{
                    width: i === null ? '100%' : '',
                    height: i === null ? '100%' : '',
                    flex: i !== null ? `0 0 ${this.state.rxData.buttonSize}px` : '',
                    position: 'relative',
                    borderRadius,
                    ...this.getClickAnimationWrapperStyle(valueData, i),
                }}
            >
                <Card
                    className="vis_rx_widget_card"
                    style={{
                        background: valueData.background,
                        borderRadius,
                        // without any shadow color MUI would draw its own card shadow
                        boxShadow: shadow || 'none',
                        opacity: valueData.styles.backgroundOpacity,
                        position: 'absolute',
                        inset: 0,
                        borderColor: valueData.borderColor || 'transparent',
                        borderTopWidth: `${valueData.styles.borderSizeTop}px`,
                        borderBottomWidth: `${valueData.styles.borderSizeBottom}px`,
                        borderLeftWidth: `${valueData.styles.borderSizeLeft}px`,
                        borderRightWidth: `${valueData.styles.borderSizeRight}px`,
                        borderStyle: hasBorderAnimation(valueData.styles) ? 'none' : valueData.styles.borderStyle,
                    }}
                />
                <Card
                    style={{
                        cursor:
                            this.state.rxData.type === 'readonly' || this.isLocked() || this.isClickDisabled(i)
                                ? 'not-allowed'
                                : 'pointer',
                        background: 'transparent',
                        border: 'unset',
                        borderRadius,
                        opacity: valueData.styles.contentOpacity,
                        position: 'absolute',
                        inset: 0,
                        color: 'unset',
                        boxShadow: 'none',
                        touchAction:
                            this.state.rxData.type === 'button' && this.state.rxData.buttonHoldValue
                                ? 'none'
                                : undefined,
                    }}
                    onPointerDown={e => this.onBtnMouseDown(i, e)}
                    onPointerUp={e => this.onBtnMouseUp(e)}
                    onPointerCancel={e => this.onBtnMouseUp(e, true)}
                    onPointerEnter={e => this.onBtnPointerEnter(i, e)}
                    onPointerLeave={() => this.onBtnPointerLeave(i)}
                >
                    <CardContent
                        style={{
                            padding: `${valueData.styles.paddingTop}px ${valueData.styles.paddingRight}px ${valueData.styles.paddingBottom}px ${valueData.styles.paddingLeft}px`,
                            boxSizing: 'border-box',
                            width: '100%',
                            height: '100%',
                        }}
                    >
                        {content}
                    </CardContent>
                    {this.renderClickAnimationLayer(valueData, i, borderRadius)}
                </Card>
                <BorderAnimation
                    styles={valueData.styles}
                    borderRadius={borderRadius}
                />
            </div>
        );
    }

    getSingleCard(i: number | null = null): React.JSX.Element {
        const valueData = this.getValueData(i);

        const content = this.getCardContent(valueData);
        const isDigitalClock = this.state.rxData.contentType === 'digitalClock';

        const cardContent = (
            <div
                style={{
                    height: '100%',
                    width: '100%',
                    display: 'flex',
                    flexDirection: (valueData.styles.flexDirection +
                        (valueData.styles.invertOrder ? '-reverse' : '')) as React.CSSProperties['flexDirection'],
                    justifyContent:
                        valueData.styles.invertOrder && valueData.styles.alignItems === 'flex-start'
                            ? 'flex-end'
                            : valueData.styles.invertOrder && valueData.styles.alignItems === 'flex-end'
                              ? 'flex-start'
                              : valueData.styles.alignItems,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        // the digital clock measures the free space and has to get all of it
                        flexGrow: valueData.styles.imageObjectFit || isDigitalClock ? 1 : '',
                        minWidth: isDigitalClock ? 0 : undefined,
                        minHeight: isDigitalClock ? 0 : undefined,
                        justifyContent:
                            valueData.styles.flexDirection === 'column' ? valueData.styles.contentAlign : '',
                        alignSelf: isDigitalClock
                            ? 'stretch'
                            : valueData.styles.flexDirection === 'row'
                              ? valueData.styles.contentAlign
                              : '',
                        transform: `scaleX(${valueData.styles.contentMirror ? -1 : 1})`,
                        height: this.state.rxData.contentType === 'viewInWidget' ? '100%' : '',
                        overflow: 'hidden',
                        margin: `${valueData.styles.contentMarginTop}px ${valueData.styles.contentMarginRight}px ${valueData.styles.contentMarginBottom}px ${valueData.styles.contentMarginLeft}px`,
                    }}
                >
                    {content}
                </div>
                <div
                    style={{
                        textAlign: this.state.rxStyle!['text-align'] as React.CSSProperties['textAlign'],
                        alignSelf: valueData.styles.textAlign,
                        textDecoration: valueData.styles.textDecoration,
                        color: valueData.textColor,
                        margin: `${valueData.styles.textMarginTop}px ${valueData.styles.textMarginRight}px ${valueData.styles.textMarginBottom}px ${valueData.styles.textMarginLeft}px`,
                    }}
                    dangerouslySetInnerHTML={{ __html: valueData.text }}
                />
            </div>
        );

        return this.buildCard(valueData, i, cardContent);
    }
}

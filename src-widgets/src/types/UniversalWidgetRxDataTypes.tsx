import type { ColorPickerProps } from '@jaames/iro/dist/ColorPicker';
import type { ClockDateFormat } from '../utils/clock';
import type {
    UniversalWidgetAlignmentStyles,
    UniversalWidgetBorderRadiusStyles,
    UniversalWidgetBorderAnimStyles,
    UniversalWidgetBorderStyles,
    UniversalWidgetClickFeedbackStyles,
    UniversalWidgetContentStyles,
    UniversalWidgetDefaultState,
    UniversalWidgetHoverStyles,
    UniversalWidgetInnerShadowStyles,
    UniversalWidgetOuterShadowStyles,
    UniversalWidgetShapeStyles,
    UniversalWidgetTextStyles,
    UniversalWidgetTransparencyStyles,
} from './UniversalWidgetValueData';

export interface UniversalCompleteRxData
    extends
        UniversalRxData,
        UniversalStateRxData,
        ColorPickerRxData,
        AnalogClockRxData,
        DigitalClockRxData,
        DialogRxData,
        UniversalWidgetDefaultState,
        UniversalWidgetTextStyles,
        UniversalWidgetContentStyles,
        UniversalWidgetAlignmentStyles,
        UniversalWidgetBorderStyles,
        UniversalWidgetBorderAnimStyles,
        UniversalWidgetBorderRadiusStyles,
        UniversalWidgetTransparencyStyles,
        UniversalWidgetOuterShadowStyles,
        UniversalWidgetInnerShadowStyles,
        UniversalWidgetClickFeedbackStyles,
        UniversalWidgetHoverStyles,
        UniversalWidgetShapeStyles {}

export interface UniversalRxData {
    oid: null | string;
    type: 'switch' | 'button' | 'nav' | 'readonly' | 'viewInDialog' | 'increaseDecreaseValue' | 'http';
    readOnly: boolean;
    lockOid: string | null;
    lockInvert: boolean;
    mode: 'singleButton' | 'separatedButtons';
    url: string;
    httpType: 'send' | 'open' | 'openNewTab';
    valueFalse: string;
    valueTrue: string;
    view: string;
    buttonSize: number;
    btnSpacing: number;
    countStates: number;
    buttonHoldValue: boolean;
    buttonResetTime: number;
    contentType: 'icon' | 'image' | 'html' | 'viewInWidget' | 'colorPicker' | 'analogClock' | 'digitalClock';
    clickThrough: boolean;
    dialogCloseTimeoutSeconds: number;
    direction: 'row' | 'column';
    navPasswordEnabled: boolean;
    navPasswordType: 'password' | 'pin';
    navPassword: string;
}

export interface UniversalStateRxData {
    [key: `compareBy${number}`]: 'default' | 'value' | 'view';
    [key: `comparisonOperator${number}`]: '===' | '!=' | '>' | '<' | '>=' | '<=';
    [key: `value${number}`]: any;
    [key: `oid${number}`]: null | string;
    [key: `view${number}`]: string;
    [key: `disableClickWhenActive${number}`]: boolean;
    [key: `icon${number}`]: string;
    [key: `image${number}`]: string;
    [key: `text${number}`]: string;
    [key: `html${number}`]: string;
    [key: `viewInWidget${number}`]: string;
    [key: `contentBlinkInterval${number}`]: number;
    [key: `contentSize${number}`]: string;
    [key: `contentMirror${number}`]: '' | 'true' | 'false';
    [key: `iconTrue${number}`]: string;
    [key: `imageTrue${number}`]: string;
    [key: `textTrue${number}`]: string;
    [key: `htmlTrue${number}`]: string;
    [key: `viewInWidgetTrue${number}`]: string;
}

export interface ColorPickerRxData {
    colorPickerShowWheel: boolean;
    colorPickerShowAlpha: boolean;
    colorPickerShowBox: boolean;
    colorPickerShowHue: boolean;
    colorPickerShowSaturation: boolean;
    colorPickerShowValue: boolean;
    colorPickerShowRed: boolean;
    colorPickerShowGreen: boolean;
    colorPickerShowBlue: boolean;
    colorPickerShowKelvin: boolean;
    colorPickerWidth: ColorPickerProps['width'];
    colorPickerHandleSize: ColorPickerProps['handleRadius'];
    colorPickerHandleMargin: ColorPickerProps['padding'];
    colorPickerComponentsSpace: ColorPickerProps['margin'];
    colorPickerDirection: ColorPickerProps['layoutDirection'];
    colorPickerBorderWidth: ColorPickerProps['borderWidth'];
    colorPickerBorderColor: ColorPickerProps['borderColor'];
    colorPickerColorModel: 'hsv' | 'hsl' | 'rgb' | 'rgbScaled' | 'cie' | 'hex' | 'hex8';
    colorPickerOid: string | null;
    colorPickerOid1: string | null;
    colorPickerOid2: string | null;
    colorPickerOid3: string | null;
    colorPickerRgbMaxValue: number;
}

export interface AnalogClockRxData {
    analogClockFaceDesign: 'classic' | 'modern' | 'minimal' | 'dashes' | 'custom';
    analogClockFaceColor: string;
    analogClockBackgroundColor: string;
    analogClockShowHourHand: boolean;
    analogClockHourHandDesign: 'classic' | 'modern' | 'arrow';
    analogClockHourHandColor: string;
    analogClockShowMinuteHand: boolean;
    analogClockMinuteHandDesign: 'classic' | 'modern' | 'arrow';
    analogClockMinuteHandColor: string;
    analogClockShowSecondHand: boolean;
    analogClockSecondHandDesign: 'classic' | 'modern' | 'arrow';
    analogClockSecondHandColor: string;
    analogClockCustomTickInterval: 'hours' | 'minutes' | 'both';
    analogClockCustomTickThickness: number;
    analogClockCustomTickThicknessMain: number;
    analogClockCustomTickLength: number;
    analogClockCustomTickLengthMain: number;
    analogClockCustomNumberSize: number;
    analogClockCustomNumberOffset: number;
    analogClockCustomShowNumbers: 'all' | 'main' | 'none';
    analogClockShowRing: boolean;
    analogClockRingThickness: number;
    analogClockTimeZone: string;
}

export interface DigitalClockRxData {
    digitalClockStyle: 'text' | 'flip' | 'segment';
    digitalClockTimeZone: string;
    digitalClockHourFormat: '24' | '12';
    digitalClockShowAmPm: boolean;
    digitalClockLeadingZero: boolean;
    digitalClockShowSeconds: boolean;
    digitalClockSmallSeconds: boolean;
    digitalClockBlinkSeparator: boolean;
    digitalClockDateFormat: ClockDateFormat;
    digitalClockDatePosition: 'above' | 'below';
    digitalClockDateSize: number;
    digitalClockScale: number;
    digitalClockColor: string;
    digitalClockFlipColor: string;
    digitalClockFlipGrouping: 'pair' | 'digit';
    digitalClockFlipRadius: number;
    digitalClockFlipDuration: number;
    digitalClockSegmentOffColor: string;
    digitalClockSegmentShape: 'pointed' | 'rect';
    digitalClockSegmentThickness: number;
    digitalClockSegmentGap: number;
    digitalClockSegmentRounding: number;
    digitalClockSegmentSlant: number;
}

export interface DialogRxData {
    dialogFullscreen: boolean;
    dialogCloseOnClickOutside: boolean;
    dialogResetOnClose: boolean;
    dialogWidth: number;
    dialogHeight: number;
    dialogPadding: number;
    dialogBackground: string;
    dialogTitleHide: boolean;
    dialogTitle: string;
    dialogTitleColor: string;
    dialogTitleSize: number;
    dialogTitlePaddingTop: number;
    dialogTitlePaddingBottom: number;
    dialogTitlePaddingLeft: number;
    dialogTitlePaddingRight: number;
    dialogCloseButtonBackground: string;
    dialogCloseButtonColor: string;
    dialogCloseButtonSize: number;
    dialogBorderRadiusTopLeft: number;
    dialogBorderRadiusTopRight: number;
    dialogBorderRadiusBottomRight: number;
    dialogBorderRadiusBottomLeft: number;
    dialogPosition:
        | 'center'
        | 'top'
        | 'bottom'
        | 'left'
        | 'right'
        | 'topLeft'
        | 'topRight'
        | 'bottomLeft'
        | 'bottomRight'
        | 'custom';
    dialogPositionX: number | string;
    dialogPositionY: number | string;
}

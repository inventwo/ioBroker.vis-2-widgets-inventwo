import type React from 'react';

export interface UniversalWidgetValueData extends UniversalWidgetStyles {
    styles: UniversalWidgetStylesStyles;
}

export interface UniversalWidgetDefaultState {
    text: string;
    icon: string | null;
    image: string | null;
    html: string | null;
    viewInWidget: string | null;
    contentBlinkInterval: number;
    contentColor: string;
    background: string;
    textColor: string;
    borderColor: string;
    outerShadowColor: string;
    innerShadowColor: string;
}

export type ShapeType =
    | 'rectangle'
    | 'triangle'
    | 'diamond'
    | 'pentagon'
    | 'hexagon'
    | 'heptagon'
    | 'octagon'
    | 'star'
    | 'custom';

export interface UniversalWidgetShapeStyles {
    shape: ShapeType;
    shapeRotation: number;
    shapeCornerRadius: number;
    /** Polygon points in clip-path notation, e.g. "40% 0%, 100% 50%, 40% 100%, 0% 50%" */
    shapeCustomPath: string;
}

export interface UniversalWidgetStylesStyles
    extends
        UniversalWidgetTextStyles,
        UniversalWidgetContentStyles,
        UniversalWidgetAlignmentStyles,
        UniversalWidgetTransparencyStyles,
        UniversalWidgetSpacingStyles,
        UniversalWidgetBorderRadiusStyles,
        UniversalWidgetBorderStyles,
        UniversalWidgetBorderAnimStyles,
        UniversalWidgetOuterShadowStyles,
        UniversalWidgetInnerShadowStyles,
        UniversalWidgetClickFeedbackStyles,
        UniversalWidgetHoverStyles,
        UniversalWidgetShapeStyles {}

export interface UniversalWidgetStyles extends UniversalWidgetDefaultState {
    contentSize: number | string;
}

export interface UniversalWidgetTextStyles {
    textDecoration: 'none' | 'underline' | 'line-through' | 'underline line-through';
    textMarginTop: number | string;
    textMarginBottom: number | string;
    textMarginLeft: number | string;
    textMarginRight: number | string;
}

export interface UniversalWidgetContentStyles {
    contentType: 'icon' | 'image' | 'html' | 'viewInWidget' | 'colorPicker' | 'analogClock' | 'digitalClock';
    scaleContentToFit: boolean;
    contentMarginTop: number | string;
    contentMarginBottom: number | string;
    contentMarginLeft: number | string;
    contentMarginRight: number | string;
    contentSize: number | string;
    contentRotation: number;
    contentMirror: boolean;
    imageObjectFit: '' | 'contain' | 'cover' | 'fill' | 'repeat';
    imageBackgroundSize: number | string;
    imageObjectPosition: 'none' | 'top' | 'bottom' | 'left' | 'right' | 'center';
}

export interface UniversalWidgetAlignmentStyles {
    flexDirection: React.CSSProperties['flexDirection'];
    alignItems: 'flex-start' | 'flex-end' | 'center' | 'space-between';
    textAlign: 'start' | 'end' | 'center';
    contentAlign: 'start' | 'end' | 'center';
    invertOrder: boolean;
}

export interface UniversalWidgetTransparencyStyles {
    backgroundOpacity: number;
    contentOpacity: number;
}

export interface UniversalWidgetSpacingStyles {
    paddingLeft: number;
    paddingRight: number;
    paddingTop: number;
    paddingBottom: number;
}

export interface UniversalWidgetBorderRadiusStyles {
    borderRadiusTopLeft: number;
    borderRadiusTopRight: number;
    borderRadiusBottomLeft: number;
    borderRadiusBottomRight: number;
    borderCornerStyle: 'rounded' | 'chamfered';
}

export interface UniversalWidgetBorderStyles {
    borderSizeTop: number;
    borderSizeBottom: number;
    borderSizeLeft: number;
    borderSizeRight: number;
    borderStyle: React.CSSProperties['borderStyle'];
}

/** An animated border that runs over the border of the tile */
export interface UniversalWidgetBorderAnimStyles {
    borderAnimStyle: 'none' | 'gradient' | 'spark' | 'ants' | 'pulse' | 'colorshift';
    /** When the border moves: always, while the tile is active (its value matches) or while the mouse is over it */
    borderAnimWhen: 'always' | 'active' | 'hover';
    /** Ants: number of dashes around the tile */
    borderAnimDashes: number;
    borderAnimColor1: string;
    borderAnimColor2: string;
    borderAnimColor3: string;
    /** Seconds for one round */
    borderAnimSpeed: number;
    /** Spark: length of the tail in % of the border */
    borderAnimLength: number;
    borderAnimReverse: boolean;
    borderAnimGlow: number;
}

/** One additional shadow layer (on top of the primary shadow) */
export interface UniversalWidgetShadowLayer {
    x: number;
    y: number;
    blur: number;
    size: number;
    color: string;
}

export interface UniversalWidgetOuterShadowStyles {
    outerShadowBlur: number;
    outerShadowSize: number;
    outerShadowX: number;
    outerShadowY: number;
    outerShadowExtraCount?: number;
    /** Resolved additional outer shadows (built in getValueData) */
    outerShadowExtras?: UniversalWidgetShadowLayer[];
}

export interface UniversalWidgetInnerShadowStyles {
    innerShadowBlur: number;
    innerShadowSize: number;
    innerShadowX: number;
    innerShadowY: number;
    innerShadowExtraCount?: number;
    /** Resolved additional inner shadows (built in getValueData) */
    innerShadowExtras?: UniversalWidgetShadowLayer[];
}

export interface UniversalWidgetClickFeedbackStyles {
    feedbackDuration: number;
    contentColorFeedback: string;
    backgroundFeedback: string;
    textColorFeedback: string;
    borderColorFeedback: string;
    outerShadowColorFeedback: string;
    innerShadowColorFeedback: string;
    /** 'none' | 'press' | 'ripple' | 'pulse' | 'bounce' | 'shake' */
    clickAnimation: string;
    /** ms */
    clickAnimationDuration: number;
    /** percent, 100 = normal */
    clickAnimationStrength: number;
    /** Color of the ripple wave and of the pulse glow */
    clickAnimationColor: string;
}

/** Optional hover colors – empty = the color does not change on hover */
export interface UniversalWidgetHoverStyles {
    contentColorHover: string;
    backgroundHover: string;
    textColorHover: string;
    borderColorHover: string;
    outerShadowColorHover: string;
    innerShadowColorHover: string;
}

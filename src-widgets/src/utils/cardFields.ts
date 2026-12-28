/**
 * Attribute groups for the card of a widget (corners, border, shadows), shared by widgets that are drawn as a tile.
 * The field names are the same everywhere, so themes and design presets treat these widgets alike.
 */

type Field = Record<string, any>;

export const slider = (
    name: string,
    label: string,
    min: number,
    max: number,
    value: number,
    extra: Field = {},
): Field => ({
    name,
    type: 'slider',
    min,
    max,
    step: 1,
    default: value,
    label,
    ...extra,
});

export const color = (name: string, label: string, value?: string, extra: Field = {}): Field => ({
    name,
    type: 'color',
    label,
    ...(value === undefined ? {} : { default: value }),
    ...extra,
});

export const checkbox = (name: string, label: string, value: boolean, extra: Field = {}): Field => ({
    name,
    type: 'checkbox',
    default: value,
    label,
    ...extra,
});

/** Style group with a "From widget" field (another widget of type `tpl`), which hides the own fields */
export function styleGroup(tpl: string, name: string, fromName: string, fields: Field[]): any {
    const own = `!!data.${fromName}`;
    return {
        name,
        label: name,
        fields: [
            {
                label: 'from_widget',
                name: fromName,
                type: 'widget',
                tpl,
                all: true,
            },
            ...fields.map(field => ({
                ...field,
                hidden: field.hidden ? `(${field.hidden}) || ${own}` : own,
            })),
        ],
    };
}

export function createRadiusGroup(tpl: string): any {
    const corner = (name: string, label: string): Field => slider(name, label, 0, 100, 16);
    return styleGroup(tpl, 'attr_group_css_border_radius', 'borderRadiusStyleFromWidget', [
        corner('borderRadiusTopLeft', 'top_left'),
        corner('borderRadiusTopRight', 'top_right'),
        corner('borderRadiusBottomRight', 'bottom_right'),
        corner('borderRadiusBottomLeft', 'bottom_left'),
    ]);
}

export function createBorderGroup(tpl: string): any {
    const side = (name: string, label: string): Field => slider(name, label, 0, 20, 1);
    return styleGroup(tpl, 'attr_group_css_border', 'borderStyleFromWidget', [
        color('borderColor', 'border_color', 'rgba(255,255,255,0.08)'),
        side('borderSizeTop', 'size_top'),
        side('borderSizeBottom', 'size_bottom'),
        side('borderSizeLeft', 'size_left'),
        side('borderSizeRight', 'size_right'),
        {
            name: 'borderStyle',
            type: 'select',
            options: ['none', 'dashed', 'dotted', 'double', 'groove', 'inset', 'outset', 'ridge', 'solid'].map(
                value => ({ value, label: value }),
            ),
            default: 'solid',
            label: 'border_style',
        },
    ]);
}

export function createShadowGroup(tpl: string, inner: boolean): any {
    const prefix = inner ? 'innerShadow' : 'outerShadow';
    return styleGroup(
        tpl,
        inner ? 'attr_group_css_inner_shadow' : 'attr_group_css_outer_shadow',
        `${prefix}StyleFromWidget`,
        [
            color(
                `${prefix}Color`,
                inner ? 'inner_shadow_color' : 'outer_shadow_color',
                inner ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.35)',
            ),
            slider(`${prefix}X`, 'x_offset', -50, 50, 0),
            slider(`${prefix}Y`, 'y_offset', -50, 50, inner ? 0 : 6),
            slider(`${prefix}Blur`, 'blur', 0, 100, inner ? 0 : 18),
            slider(`${prefix}Size`, 'size', -50, 50, 0),
        ],
    );
}

/** CSS of the corners, border and shadows of the groups above */
export function cardCss(
    border: Record<string, any>,
    radius: Record<string, any>,
    outer: Record<string, any>,
    inner: Record<string, any>,
): {
    borderStyle: string;
    borderColor: string;
    borderWidth: string;
    borderRadius: string;
    boxShadow: string;
} {
    const num = (value: unknown): number => Number(value) || 0;
    const shadow = (s: Record<string, any>, prefix: string, inset: string): string | null =>
        s[`${prefix}Color`]
            ? `${inset}${num(s[`${prefix}X`])}px ${num(s[`${prefix}Y`])}px ${num(s[`${prefix}Blur`])}px ${num(s[`${prefix}Size`])}px ${s[`${prefix}Color`]}`
            : null;
    return {
        borderStyle: border.borderStyle || 'none',
        borderColor: border.borderColor,
        borderWidth: `${num(border.borderSizeTop)}px ${num(border.borderSizeRight)}px ${num(border.borderSizeBottom)}px ${num(border.borderSizeLeft)}px`,
        borderRadius: `${num(radius.borderRadiusTopLeft)}px ${num(radius.borderRadiusTopRight)}px ${num(radius.borderRadiusBottomRight)}px ${num(radius.borderRadiusBottomLeft)}px`,
        boxShadow:
            [shadow(outer, 'outerShadow', ''), shadow(inner, 'innerShadow', 'inset ')].filter(Boolean).join(', ') ||
            'none',
    };
}

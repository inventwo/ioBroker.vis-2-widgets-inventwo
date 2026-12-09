import React from 'react';
import { I18n } from '@iobroker/gui-components';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetProps, VisRxWidgetState } from '@iobroker/types-vis-2';

import InventwoGeneric from './InventwoGeneric';
import { createDocsLinkField } from './utils/docLinkField';
import {
    EFFECT_PRESET_IDS,
    EFFECT_PRESETS,
    type EffectConfig,
    isOwnEffectRef,
    presetsUsing,
} from './utils/effects/effectConfig';
import { createEffectField } from './utils/effects/EffectField';
import { effectStore } from './utils/effects/effectStore';
import {
    type EffectArea,
    type EffectLayer,
    findView,
    isEditing,
    isShown,
    syncLayer,
} from './utils/effects/EffectLayer';

interface EffectsRxData {
    effectPreset: string;
    effectArea: EffectArea;
    oid: null | string;
    intensity: number;
    shape: string;
    chars: string;
    image: string;
    color1: string;
    color2: string;
    color3: string;
    sizeMin: number | string;
    sizeMax: number | string;
    speed: number | string;
    direction: string;
    wind: number | string;
    sway: number | string;
    spin: number | string;
    opacity: number | string;
    twinkle: number | string;
    glow: number | string;
    trail: number | string;
}

/** vis-2 may keep views mounted but hidden, which only a regular check notices */
const CHECK_INTERVAL = 1000;

/** `hidden` conditions of the own values; an own effect has the fields of the preset it is based on */
const BASE = '(data.effectBase || data.effectPreset)';
/** `hidden` for a value that only some presets use; an own effect with several layers has the base `layers` */
const unlessUsed = (field: keyof EffectConfig): string => `!${JSON.stringify(presetsUsing(field))}.includes(${BASE})`;
/** Presets with characters: the matrix and the particles that are text */
const CHARS_PRESETS = EFFECT_PRESET_IDS.filter(
    id =>
        EFFECT_PRESETS[id].kind === 'matrix' || ('shape' in EFFECT_PRESETS[id] && EFFECT_PRESETS[id].shape === 'text'),
);
/** An own effect with several layers is only edited in the theme manager */
const LAYERS = `${BASE} === "layers"`;

const numberField = (name: string, hidden?: string): any => ({
    name,
    type: 'number',
    label: `effects_${name}`,
    ...(hidden ? { hidden } : {}),
});

export default class InventwoWidgetEffects extends InventwoGeneric<EffectsRxData, VisRxWidgetState> {
    private rootRef = React.createRef<HTMLDivElement>();
    private layer: EffectLayer | null = null;
    private timer: ReturnType<typeof setInterval> | null = null;

    static getI18nPrefix(): string {
        return 'vis_2_widgets_inventwo_';
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: 'tplInventwoWidgetEffects',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_effects',
            visName: 'widget_effects',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/effects-widget.md') as any,
                        createEffectField() as any,
                        {
                            name: 'effectArea',
                            type: 'select',
                            label: 'effects_area',
                            options: [
                                { value: 'widget', label: 'effects_area_widget' },
                                { value: 'foreground', label: 'effects_area_foreground' },
                                { value: 'background', label: 'effects_area_background' },
                            ],
                            default: 'widget',
                        },
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_effects_area_help',
                        },
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'effects_oid',
                            tooltip: 'effects_oid_tooltip',
                        },
                    ],
                },
                {
                    name: 'attr_group_effect',
                    label: 'attr_group_effect',
                    fields: [
                        {
                            name: '',
                            type: 'help',
                            text: 'vis_2_widgets_inventwo_effects_own_values_help',
                        },
                        {
                            name: 'intensity',
                            type: 'slider',
                            min: 10,
                            max: 400,
                            step: 10,
                            default: 100,
                            label: 'effects_intensity',
                            hidden: unlessUsed('count'),
                        },
                        { name: 'color1', type: 'color', label: 'effects_color1', hidden: LAYERS },
                        { name: 'color2', type: 'color', label: 'effects_color2', hidden: LAYERS },
                        { name: 'color3', type: 'color', label: 'effects_color3', hidden: LAYERS },
                        {
                            name: 'shape',
                            type: 'select',
                            label: 'effects_shape',
                            options: ['preset', 'circle', 'ring', 'rect', 'line', 'flake', 'text', 'image'].map(
                                value => ({ value, label: `effects_shape_${value}` }),
                            ),
                            default: 'preset',
                            hidden: unlessUsed('shape'),
                        },
                        {
                            name: 'chars',
                            type: 'text',
                            label: 'effects_chars',
                            tooltip: 'effects_chars_tooltip',
                            hidden: `!${JSON.stringify(CHARS_PRESETS)}.includes(${BASE}) && data.shape !== "text"`,
                        },
                        {
                            name: 'image',
                            type: 'image',
                            label: 'effects_image',
                            hidden: 'data.shape !== "image"',
                        },
                        numberField('sizeMin', unlessUsed('sizeMin')),
                        numberField('sizeMax', unlessUsed('sizeMax')),
                        numberField('speed', unlessUsed('speed')),
                        {
                            name: 'direction',
                            type: 'select',
                            label: 'effects_direction',
                            options: ['preset', 'down', 'up', 'left', 'right', 'none'].map(value => ({
                                value,
                                label: `effects_direction_${value}`,
                            })),
                            default: 'preset',
                            hidden: unlessUsed('direction'),
                        },
                        numberField('wind', unlessUsed('wind')),
                        numberField('sway', unlessUsed('sway')),
                        numberField('spin', unlessUsed('spin')),
                        numberField('glow', unlessUsed('glow')),
                        numberField('twinkle', unlessUsed('twinkle')),
                        numberField('opacity', unlessUsed('opacity')),
                        numberField('trail', unlessUsed('trail')),
                    ],
                },
            ],
            visDefaultStyle: {
                width: 300,
                height: 200,
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-effects.png',
            visOrder: 14,
        };
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetEffects.getWidgetInfo();
    }

    componentDidMount(): void {
        super.componentDidMount();
        this.timer = setInterval(() => this.updateLayer(), CHECK_INTERVAL);
        this.updateLayer();
    }

    componentDidUpdate(prevProps: VisRxWidgetProps, prevState: typeof this.state): void {
        // vis moves the selection frame of the editor here
        super.componentDidUpdate?.(prevProps, prevState);
        this.updateLayer();
    }

    componentWillUnmount(): void {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        this.layer?.destroy();
        this.layer = null;
        super.componentWillUnmount();
    }

    /** Without a datapoint the effect is always on */
    private isSwitchedOn(): boolean {
        const { oid } = this.state.rxData;
        if (!this.validOid(oid)) {
            return true;
        }
        const value = this.getValue(oid);
        return !!value && value !== 'false' && value !== '0' && value !== 'off';
    }

    private getEffect(): EffectConfig[] {
        const data = this.state.rxData;
        return effectStore.resolve(
            data.effectPreset || 'snow',
            // `count` is not an attribute of the widget
            { ...data, count: undefined, colors: [data.color1, data.color2, data.color3] },
            data.intensity ?? 100,
        );
    }

    /** In the editor the effect stays inside the widget, so it never covers the editor */
    private getArea(): EffectArea {
        return this.props.editMode || isEditing() ? 'widget' : this.state.rxData.effectArea || 'widget';
    }

    private updateLayer(): void {
        const root = this.rootRef.current;
        if (!root) {
            return;
        }
        const area = this.getArea();
        const shown = isShown(root);
        let host: HTMLElement | null = root;
        if (area === 'foreground') {
            host = document.body;
        } else if (area === 'background') {
            host = findView(root);
        }
        const config = shown && this.isSwitchedOn() ? this.getEffect() : null;
        this.layer = syncLayer(this.layer, config ? host : null, area, config);

        // the widget itself must not block the widgets below it
        const element = (this as unknown as { refService?: React.RefObject<HTMLElement | null> }).refService?.current;
        if (element) {
            element.style.pointerEvents = this.props.editMode ? '' : 'none';
        }
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);
        const { effectPreset, effectArea } = this.state.rxData;
        const effectName = isOwnEffectRef(effectPreset)
            ? effectStore.get(effectPreset)?.name || ''
            : I18n.t(`vis_2_widgets_inventwo_effect_${String(effectPreset || 'snow')}`);

        return (
            <div
                ref={this.rootRef}
                style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
            >
                {this.props.editMode ? (
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            border: '1px dashed rgba(128,128,128,0.7)',
                            padding: 4,
                            fontSize: 11,
                            color: 'rgb(128,128,128)',
                            boxSizing: 'border-box',
                        }}
                    >
                        {`${effectName} · ${I18n.t(`vis_2_widgets_inventwo_effects_area_${effectArea || 'widget'}`)}`}
                    </div>
                ) : null}
            </div>
        );
    }
}

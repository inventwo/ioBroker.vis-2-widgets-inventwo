import { Box, Slider } from '@mui/material';
import { I18n, Icon } from '@iobroker/gui-components';
import type {
    RxRenderWidgetProps,
    RxWidgetInfo,
    RxWidgetInfoAttributesField,
    VisRxWidgetProps,
    VisRxWidgetState,
    WidgetData,
} from '@iobroker/types-vis-2';
import React from 'react';
import InventwoGeneric from './InventwoGeneric';
import { createDocsLinkField } from './utils/docLinkField';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import type { DesignSpec } from './utils/designPresets/designFields';
import {
    createShutterBorderGroup,
    createShutterButtonGroup,
    createShutterCardGroup,
    createShutterCommandGroup,
    createShutterContentGroup,
    createShutterCurtainGroup,
    createShutterImageGroup,
    createShutterPresetGroup,
    createShutterRadiusGroup,
    createShutterSashGroup,
    createShutterShadowGroup,
    createShutterSlatAngleGroup,
    createShutterTextGroup,
    createShutterWindowGroup,
} from './utils/shutter/shutterFields';
import ShutterWindow from './utils/shutter/ShutterWindow';
import type { Hinge, SashKind, SashState, ShutterImages, ShutterWindowStyle } from './utils/shutter/ShutterWindow';

type Command = 'up' | 'stop' | 'down';

interface ShutterRxData {
    /** Actual position */
    oid: string | null;
    targetOid: string | null;
    invertPosition: boolean;
    invertTarget: boolean;
    positionMin: number;
    positionMax: number;
    movingOid: string | null;
    dragEnabled: boolean;
    readOnly: boolean;
    lockOid: string | null;
    lockInvert: boolean;
    // commands
    upOid: string | null;
    upValue: string;
    stopOid: string | null;
    stopValue: string;
    downOid: string | null;
    downValue: string;
    // sashes
    sashCount: number | string;
    blockCloseWhenOpen: boolean;
    sash1Kind: SashKind;
    sash2Kind: SashKind;
    sash3Kind: SashKind;
    sash1Hinge: 'auto' | Hinge;
    sash2Hinge: 'auto' | Hinge;
    sash3Hinge: 'auto' | Hinge;
    sash1OpenOid: string | null;
    sash1OpenValue: string;
    sash1TiltOid: string | null;
    sash1TiltValue: string;
    sash2OpenOid: string | null;
    sash2OpenValue: string;
    sash2TiltOid: string | null;
    sash2TiltValue: string;
    sash3OpenOid: string | null;
    sash3OpenValue: string;
    sash3TiltOid: string | null;
    sash3TiltValue: string;
    // content
    title: string;
    showPosition: boolean;
    positionDisplay: 'open' | 'closed';
    positionText: string;
    textFullyOpen: string;
    textFullyClosed: string;
    showContactText: boolean;
    textSashOpen: string;
    textSashTilted: string;
    showButtons: boolean;
    buttonsPosition: 'bottom' | 'right';
    upIcon: string | null;
    stopIcon: string | null;
    downIcon: string | null;
    presetCount: number;
    [key: `presetValue${number}`]: string | number | undefined;
    [key: `presetText${number}`]: string | undefined;
    [key: `presetIcon${number}`]: string | null | undefined;
    // venetian slats
    slatOid: string | null;
    slatMin: number;
    slatMax: number;
    slatInvert: boolean;
    showSlatSlider: boolean;
}

interface ShutterState extends VisRxWidgetState {
    /** Openness (0..100) written by this widget that the actual position has not reached yet */
    pendingPosition: number | null;
    /** Openness while the shutter is dragged */
    dragPosition: number | null;
    /** Slat value while its slider is moved */
    dragSlat: number | null;
    openingSize: { width: number; height: number };
}

/**
 * Design attributes of the Shutter widget for design presets: card, window, shutter, texts and buttons. Never
 * datapoints, the number of sashes, texts, icons or which elements are used.
 */
export const SHUTTER_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        attr_group_shutter_content: ['buttonsPosition'],
        attr_group_shutter_card: true,
        attr_group_css_border_radius: true,
        attr_group_css_border: true,
        attr_group_css_outer_shadow: true,
        attr_group_css_inner_shadow: true,
        attr_group_shutter_window: true,
        attr_group_shutter_curtain: true,
        attr_group_shutter_texts: true,
        attr_group_shutter_buttons: true,
    },
};

/** Stable reference for the theme and design preset fields, which need the widget info they are part of */
const getShutterWidgetInfo = (): RxWidgetInfo => InventwoWidgetShutter.getWidgetInfo();

/** A written target is forgotten after this time if the actual position never reaches it */
const PENDING_TIMEOUT_MS = 120_000;
/** Positions closer than this (in percent) count as equal */
const TOLERANCE = 1.5;
/** Pointer movement before a drag starts, so a click never moves the shutter */
const DRAG_THRESHOLD = 4;

const num = (value: unknown, fallback: number): number => {
    const n = value === '' || value === null || value === undefined ? NaN : Number(value);
    return Number.isFinite(n) ? n : fallback;
};

export default class InventwoWidgetShutter extends InventwoGeneric<ShutterRxData, ShutterState> {
    private openingRef: React.RefObject<HTMLDivElement | null> = React.createRef();
    private observedElement: HTMLElement | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private pendingTimer: ReturnType<typeof setTimeout> | null = null;
    /** Removes the window listeners of a running drag */
    private stopDrag: (() => void) | null = null;

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.state = {
            ...this.state,
            pendingPosition: null,
            dragPosition: null,
            dragSlat: null,
            openingSize: { width: 0, height: 0 },
        };
    }

    componentDidMount(): void {
        super.componentDidMount();
        this.observeOpening();
    }

    componentDidUpdate(prevProps: VisRxWidgetProps, prevState: ShutterState): void {
        super.componentDidUpdate?.(prevProps, prevState as any);
        this.observeOpening();
    }

    componentWillUnmount(): void {
        this.stopDrag?.();
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        this.clearPendingTimer();
        super.componentWillUnmount();
    }

    private observeOpening(): void {
        const element = this.openingRef.current;
        if (element === this.observedElement) {
            return;
        }
        this.resizeObserver?.disconnect();
        this.observedElement = element;
        if (!element || typeof ResizeObserver === 'undefined') {
            return;
        }
        this.resizeObserver ||= new ResizeObserver(() => {
            // offsetWidth ignores the transforms (zoom) of the view
            const width = this.openingRef.current?.offsetWidth ?? 0;
            const height = this.openingRef.current?.offsetHeight ?? 0;
            const { openingSize } = this.state;
            if (width !== openingSize.width || height !== openingSize.height) {
                this.setState({ openingSize: { width, height } });
            }
        });
        this.resizeObserver.observe(element);
    }

    static getWidgetInfo(): RxWidgetInfo {
        const unset = (name: string): string => `!data.${name} || data.${name} == "nothing_selected"`;
        return {
            id: 'tplInventwoWidgetShutter',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_shutter',
            visName: 'widget_shutter',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/shutter-widget.md') as any,
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'shutter_oid',
                            tooltip: 'shutter_oid_tooltip',
                            onChange: async (
                                field: RxWidgetInfoAttributesField,
                                data: WidgetData,
                                changeData,
                                socket,
                            ) => {
                                const id = data[field.name as string];
                                if (id && id !== 'nothing_selected') {
                                    const object = (await socket.getObject(id)) as
                                        | ioBroker.StateObject
                                        | null
                                        | undefined;
                                    const { min, max } = object?.common ?? {};
                                    if (min !== undefined && max !== undefined && max > min) {
                                        data.positionMin = min;
                                        data.positionMax = max;
                                        changeData(data);
                                    }
                                }
                            },
                        },
                        {
                            name: 'invertPosition',
                            type: 'checkbox',
                            default: false,
                            label: 'shutter_invert_position',
                            tooltip: 'shutter_invert_tooltip',
                        },
                        {
                            name: 'targetOid',
                            type: 'id',
                            label: 'shutter_target_oid',
                            tooltip: 'shutter_target_oid_tooltip',
                        },
                        {
                            name: 'invertTarget',
                            type: 'checkbox',
                            default: false,
                            label: 'shutter_invert_target',
                            tooltip: 'shutter_invert_tooltip',
                            hidden: unset('targetOid'),
                        },
                        { name: 'positionMin', type: 'number', default: 0, label: 'min_value' },
                        { name: 'positionMax', type: 'number', default: 100, label: 'max_value' },
                        {
                            name: 'movingOid',
                            type: 'id',
                            label: 'shutter_moving_oid',
                            tooltip: 'shutter_moving_oid_tooltip',
                        },
                        { name: '', type: 'delimiter' },
                        {
                            name: 'dragEnabled',
                            type: 'checkbox',
                            default: true,
                            label: 'shutter_drag',
                            tooltip: 'shutter_drag_tooltip',
                        },
                        { name: 'readOnly', type: 'checkbox', label: 'read_only', default: false },
                        { name: 'lockOid', type: 'id', label: 'lock_oid', tooltip: 'lock_oid_tooltip' },
                        {
                            name: 'lockInvert',
                            type: 'checkbox',
                            label: 'lock_invert',
                            default: false,
                            hidden: unset('lockOid'),
                        },
                    ],
                },
                createShutterCommandGroup(),
                createShutterSashGroup(),
                createShutterContentGroup(),
                createShutterPresetGroup(),
                createShutterSlatAngleGroup(),
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getShutterWidgetInfo) as any,
                },
                {
                    name: 'attr_group_design_presets',
                    label: 'attr_group_design_presets',
                    fields: [
                        { name: '', type: 'help', text: 'vis_2_widgets_inventwo_design_presets_help_generic' },
                        createDesignPresetField(getShutterWidgetInfo, SHUTTER_DESIGN_SPEC) as any,
                    ],
                },
                createShutterCurtainGroup(),
                createShutterWindowGroup(),
                createShutterImageGroup(),
                createShutterTextGroup(),
                createShutterButtonGroup(),
                createShutterCardGroup(),
                createShutterRadiusGroup(),
                createShutterBorderGroup(),
                createShutterShadowGroup(false),
                createShutterShadowGroup(true),
            ],
            visDefaultStyle: {
                width: 180,
                height: 230,
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-shutter.png',
        };
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetShutter.getWidgetInfo();
    }

    onStateUpdated(id: string | null): void {
        const { pendingPosition } = this.state;
        if (pendingPosition === null || id !== this.state.rxData.oid) {
            return;
        }
        // the new value is not in this.state.values yet
        setTimeout(() => {
            const actual = this.getActualPosition();
            if (actual !== null && Math.abs(actual - pendingPosition) <= TOLERANCE) {
                this.clearPending();
            }
        }, 100);
    }

    // ---------------------------------------------------------------- position

    private getRange(): { min: number; max: number } {
        const min = num(this.state.rxData.positionMin, 0);
        const max = num(this.state.rxData.positionMax, 100);
        return { min, max: max > min ? max : min + 100 };
    }

    /** Datapoint value as openness in percent (100 = open); null while unknown */
    private readPosition(oid: string | null, invert: boolean): number | null {
        if (!this.validOid(oid)) {
            return null;
        }
        const raw = this.getValue(oid);
        const value = num(typeof raw === 'boolean' ? null : raw, NaN);
        if (Number.isNaN(value)) {
            return null;
        }
        const { min, max } = this.getRange();
        const percent = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
        return this.isTrue(invert) ? 100 - percent : percent;
    }

    private getActualPosition(): number | null {
        return this.readPosition(this.state.rxData.oid, this.state.rxData.invertPosition);
    }

    private getTargetPosition(): number | null {
        return (
            this.state.pendingPosition ?? this.readPosition(this.state.rxData.targetOid, this.state.rxData.invertTarget)
        );
    }

    /** The datapoint a position is written to */
    private getWriteOid(): { oid: string; invert: boolean } | null {
        const { targetOid, invertTarget, oid, invertPosition } = this.state.rxData;
        if (this.validOid(targetOid)) {
            return { oid: targetOid as string, invert: this.isTrue(invertTarget) };
        }
        return this.validOid(oid) ? { oid: oid as string, invert: this.isTrue(invertPosition) } : null;
    }

    private canWrite(): boolean {
        return !this.props.editMode && !this.isLocked();
    }

    /** Lock-out protection: with an open sash the shutter must not be closed further */
    private isClosingBlocked(position: number): boolean {
        if (!this.isTrue(this.state.rxData.blockCloseWhenOpen) || !this.getSashes().some(s => s.state === 'open')) {
            return false;
        }
        return position < (this.getActualPosition() ?? 100);
    }

    private clearPendingTimer(): void {
        if (this.pendingTimer) {
            clearTimeout(this.pendingTimer);
            this.pendingTimer = null;
        }
    }

    private clearPending(): void {
        this.clearPendingTimer();
        this.setState({ pendingPosition: null });
    }

    private setPosition(position: number): void {
        const target = this.getWriteOid();
        const wanted = Math.round(Math.max(0, Math.min(100, position)));
        if (!target || !this.canWrite() || this.isClosingBlocked(wanted)) {
            return;
        }
        const { min, max } = this.getRange();
        const percent = target.invert ? 100 - wanted : wanted;
        const value = min + (percent / 100) * (max - min);
        // a device with a whole number range like 0..255 gets whole numbers
        const whole = max - min >= 100 && Number.isInteger(min) && Number.isInteger(max);
        this.props.context.setValue(target.oid, whole ? Math.round(value) : parseFloat(value.toPrecision(10)));
        this.clearPendingTimer();
        this.setState({ pendingPosition: wanted });
        this.pendingTimer = setTimeout(() => this.clearPending(), PENDING_TIMEOUT_MS);
    }

    private getCommandOid(command: Command): string | null {
        return this.state.rxData[`${command}Oid`];
    }

    private hasCommand(command: Command): boolean {
        // the editor shows all controls, so they can be styled before datapoints are assigned
        if (this.props.editMode) {
            return true;
        }
        return this.validOid(this.getCommandOid(command)) || (command !== 'stop' && !!this.getWriteOid());
    }

    private runCommand(command: Command): void {
        if (!this.canWrite() || (command === 'down' && this.isClosingBlocked(0))) {
            return;
        }
        const oid = this.getCommandOid(command);
        if (this.validOid(oid)) {
            const value = this.state.rxData[`${command}Value`];
            this.props.context.setValue(oid as string, this.validFieldValue(value) ? this.convertValue(value) : true);
            // the target of this movement is not known to the widget
            this.clearPending();
        } else if (command !== 'stop') {
            this.setPosition(command === 'up' ? 100 : 0);
        }
    }

    // ---------------------------------------------------------------- drag

    private onPointerDown = (e: React.PointerEvent<HTMLElement>, grip: boolean): void => {
        const element = this.openingRef.current;
        // on touch devices only the grip at the lower edge of the shutter is draggable, so swiping scrolls the page
        if (!element || !this.canWrite() || e.button !== 0 || (e.pointerType === 'touch' && !grip)) {
            return;
        }
        this.stopDrag?.();
        const pointerId = e.pointerId;
        const startY = e.clientY;
        let value: number | null = null;

        const move = (event: PointerEvent): void => {
            if (
                event.pointerId !== pointerId ||
                (value === null && Math.abs(event.clientY - startY) < DRAG_THRESHOLD)
            ) {
                return;
            }
            const rect = element.getBoundingClientRect();
            value = Math.round(100 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) * 100);
            if (this.isClosingBlocked(value)) {
                value = Math.round(this.getActualPosition() ?? 100);
            }
            this.setState({ dragPosition: value });
        };
        const finish = (event: PointerEvent): void => {
            if (event.pointerId !== pointerId) {
                return;
            }
            this.stopDrag?.();
            this.setState({ dragPosition: null });
            if (event.type === 'pointerup' && value !== null) {
                this.setPosition(value);
            }
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
        this.stopDrag = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', finish);
            window.removeEventListener('pointercancel', finish);
            this.stopDrag = null;
        };
    };

    // ---------------------------------------------------------------- sashes

    /** Compares a datapoint value with a configured text value ("true", "1", "tilted", ...) */
    private matchesValue(oid: string | null, configured: unknown): boolean {
        const actual = this.getValue(oid);
        if (!this.validOid(oid) || actual === undefined || actual === null) {
            return false;
        }
        const a = String(actual).trim().toLowerCase();
        const c = String(this.validFieldValue(configured) ? configured : 'true')
            .trim()
            .toLowerCase();
        return a === c || (a !== '' && c !== '' && Number(a) === Number(c));
    }

    private getSashes(): { state: SashState; hinge: Hinge; kind: SashKind }[] {
        const { rxData } = this.state;
        const count = Math.max(1, Math.min(3, Number(rxData.sashCount) || 1));
        return ([1, 2, 3] as const).slice(0, count).map(i => {
            const chosen = rxData[`sash${i}Hinge`];
            // automatic: left, except for the last of several sashes, so the outer ones are hinged at the outer sides
            const hinge: Hinge = chosen && chosen !== 'auto' ? chosen : i > 1 && i === count ? 'right' : 'left';
            // a fixed sash never opens, even if a contact is still configured
            const state: SashState =
                hinge === 'fixed'
                    ? 'closed'
                    : this.matchesValue(rxData[`sash${i}OpenOid`], rxData[`sash${i}OpenValue`])
                      ? 'open'
                      : this.matchesValue(rxData[`sash${i}TiltOid`], rxData[`sash${i}TiltValue`])
                        ? 'tilted'
                        : 'closed';
            return { state, hinge, kind: rxData[`sash${i}Kind`] || 'window' };
        });
    }

    // ---------------------------------------------------------------- texts

    private static translate(key: string): string {
        return I18n.t(`${InventwoWidgetShutter.getI18nPrefix()}${key}`);
    }

    /** Shown percentage of an openness value */
    private toDisplay(position: number): number {
        return Math.round(this.state.rxData.positionDisplay === 'closed' ? 100 - position : position);
    }

    private getPositionText(position: number | null): string {
        const { rxData } = this.state;
        if (position === null) {
            return '–';
        }
        const rounded = Math.round(position);
        if (rounded >= 100) {
            return rxData.textFullyOpen || InventwoWidgetShutter.translate('shutter_state_open');
        }
        if (rounded <= 0) {
            return rxData.textFullyClosed || InventwoWidgetShutter.translate('shutter_state_closed');
        }
        const template = rxData.positionText || '# %';
        const value = String(this.toDisplay(position));
        // `#` and not `{v}`: vis-2 would evaluate braces as a binding
        return template.includes('#') ? template.replace(/#/g, value) : `${value}${template}`;
    }

    private isMoving(): boolean {
        const { movingOid } = this.state.rxData;
        return this.validOid(movingOid) && this.isTrue(this.getValue(movingOid));
    }

    // ---------------------------------------------------------------- render

    private style(fromName: string, group: string): Record<string, any> {
        return this.getStyle(fromName, this.groupAttrs[group]);
    }

    private getWindowStyle(): ShutterWindowStyle {
        const curtain = this.style('curtainFromWidget', 'attr_group_shutter_curtain');
        const frame = this.style('windowFromWidget', 'attr_group_shutter_window');
        return {
            shutterType: curtain.shutterType === 'venetian' ? 'venetian' : 'shutter',
            shutterLayer: curtain.shutterLayer === 'front' ? 'front' : 'behind',
            slatColor: curtain.slatColor,
            slatGapColor: curtain.slatGapColor,
            slatHeight: num(curtain.slatHeight, 9),
            slatGap: num(curtain.slatGap, 1),
            bottomRailColor: curtain.bottomRailColor,
            bottomRailHeight: num(curtain.bottomRailHeight, 6),
            curtainShadowColor: curtain.curtainShadowColor,
            curtainShadowBlur: num(curtain.curtainShadowBlur, 8),
            targetColor: curtain.targetColor,
            showBox: this.isTrue(curtain.showBox),
            boxColor: curtain.boxColor,
            boxHeight: num(curtain.boxHeight, 12),
            windowColor: frame.windowColor,
            windowFrameWidth: num(frame.windowFrameWidth, 5),
            windowRadius: num(frame.windowRadius, 4),
            sashColor: frame.sashColor,
            sashWidth: num(frame.sashWidth, 6),
            glassColor: frame.glassColor,
            outsideColor: frame.outsideColor,
            showHandle: this.isTrue(frame.showHandle),
            handleColor: frame.handleColor,
            sashOpenColor: frame.sashOpenColor,
            sashTiltedColor: frame.sashTiltedColor,
            windowShadowColor: frame.windowShadowColor,
            windowShadowX: num(frame.windowShadowX, 0),
            windowShadowY: num(frame.windowShadowY, 0),
            windowShadowBlur: num(frame.windowShadowBlur, 0),
        };
    }

    /** Pictures of the own project are stored with a placeholder, which vis-2 does not resolve for these fields */
    private resolvePath(path: unknown): string | undefined {
        if (typeof path !== 'string' || !path) {
            return undefined;
        }
        const { adapterName, instance, projectName } = this.props.context;
        return path.replace(/^_PRJ_NAME\//, `../${adapterName}.${instance}/${projectName}/`);
    }

    private getImages(): ShutterImages {
        const s = this.style('imagesFromWidget', 'attr_group_shutter_images');
        return {
            closed: this.resolvePath(s.imageSashClosed),
            tilted: this.resolvePath(s.imageSashTilted),
            open: this.resolvePath(s.imageSashOpen),
            curtain: this.resolvePath(s.imageCurtain),
            background: this.resolvePath(s.imageBackground),
            fit: s.imageFit === 'contain' ? 'contain' : 'fill',
        };
    }

    private renderButton(
        key: string,
        content: React.ReactNode,
        title: string,
        active: boolean,
        disabled: boolean,
        onClick: () => void,
    ): React.JSX.Element {
        const s = this.style('buttonsFromWidget', 'attr_group_shutter_buttons');
        const size = num(s.buttonSize, 34);
        const border = num(s.buttonBorderWidth, 0);
        return (
            <Box
                key={key}
                component="button"
                type="button"
                title={title}
                aria-label={title}
                disabled={disabled}
                onClick={onClick}
                sx={{
                    minWidth: size,
                    height: size,
                    flex: '0 0 auto',
                    padding: '0 4px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    // a cleared color field must not end up as the white default button of the browser
                    background: (active ? s.buttonActiveBackground : s.buttonBackground) || 'transparent',
                    color: (active ? s.buttonActiveColor : s.buttonColor) || 'inherit',
                    border: border > 0 ? `${border}px solid ${s.buttonBorderColor || 'transparent'}` : 'none',
                    borderRadius: `${num(s.buttonRadius, 10)}px`,
                    boxShadow: `${num(s.buttonShadowX, 0)}px ${num(s.buttonShadowY, 0)}px ${num(s.buttonShadowBlur, 0)}px ${s.buttonShadowColor}`,
                    fontFamily: this.state.rxStyle!['font-family'],
                    fontSize: Math.max(10, Math.round(size * 0.36)),
                    fontWeight: 600,
                    lineHeight: 1,
                    cursor: disabled ? 'default' : 'pointer',
                    opacity: disabled && !this.props.editMode ? 0.45 : 1,
                    pointerEvents: this.props.editMode ? 'none' : 'auto',
                    transition: 'background 0.2s, color 0.2s',
                    '&:active': disabled ? undefined : { transform: 'scale(0.94)' },
                }}
            >
                {content}
            </Box>
        );
    }

    private renderIcon(icon: string | null | undefined, fallback: string | null): React.ReactNode {
        const s = this.style('buttonsFromWidget', 'attr_group_shutter_buttons');
        const size = num(s.buttonIconSize, 18);
        if (icon) {
            return (
                <Icon
                    src={this.resolvePath(icon)}
                    style={{ width: size, height: size, color: 'inherit' }}
                />
            );
        }
        if (!fallback) {
            return null;
        }
        return (
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d={fallback} />
            </svg>
        );
    }

    private renderCommands(direction: 'row' | 'column', movingDirection: Command | null): React.JSX.Element | null {
        const { rxData } = this.state;
        const paths: Record<Command, string> = {
            up: 'M5 15l7-7 7 7',
            stop: 'M7 7h10v10H7z',
            down: 'M5 9l7 7 7-7',
        };
        const commands = (['up', 'stop', 'down'] as const).filter(c => this.hasCommand(c));
        if (!rxData.showButtons || !commands.length) {
            return null;
        }
        const gap = num(this.style('buttonsFromWidget', 'attr_group_shutter_buttons').buttonGap, 8);
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: direction,
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: `${gap}px`,
                    flex: '0 0 auto',
                }}
            >
                {commands.map(command =>
                    this.renderButton(
                        command,
                        this.renderIcon(rxData[`${command}Icon`], paths[command]),
                        InventwoWidgetShutter.translate(`shutter_command_${command}`),
                        movingDirection === command,
                        !this.canWrite() || (command === 'down' && this.isClosingBlocked(0)),
                        () => this.runCommand(command),
                    ),
                )}
            </Box>
        );
    }

    private renderPresets(position: number | null): React.JSX.Element | null {
        const { rxData } = this.state;
        const count = Math.max(0, Math.min(10, Math.floor(num(rxData.presetCount, 0))));
        if (!count || (!this.getWriteOid() && !this.props.editMode)) {
            return null;
        }
        const buttons: React.JSX.Element[] = [];
        for (let i = 1; i <= count; i++) {
            const configured = num(rxData[`presetValue${i}`], NaN);
            if (Number.isNaN(configured)) {
                continue;
            }
            // the preset value has the same meaning as the shown percentage
            const wanted = rxData.positionDisplay === 'closed' ? 100 - configured : configured;
            const icon = rxData[`presetIcon${i}`];
            const label = rxData[`presetText${i}`] || (icon ? '' : `${configured}%`);
            buttons.push(
                this.renderButton(
                    `preset${i}`,
                    <>
                        {this.renderIcon(icon, null)}
                        {label && <span>{label}</span>}
                    </>,
                    label || `${configured}%`,
                    position !== null && Math.abs(position - wanted) <= TOLERANCE,
                    !this.canWrite() || this.isClosingBlocked(wanted),
                    () => this.setPosition(wanted),
                ),
            );
        }
        if (!buttons.length) {
            return null;
        }
        const gap = num(this.style('buttonsFromWidget', 'attr_group_shutter_buttons').buttonGap, 8);
        return (
            <Box
                sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${gap}px`, flex: '0 0 auto' }}
            >
                {buttons}
            </Box>
        );
    }

    /** Openness of the venetian slats, 0..1 */
    private getSlat(): { value: number; min: number; max: number; open: number } | null {
        const { rxData } = this.state;
        if (!this.validOid(rxData.slatOid)) {
            return null;
        }
        const min = num(rxData.slatMin, 0);
        const max = num(rxData.slatMax, 100) > min ? num(rxData.slatMax, 100) : min + 100;
        const value = this.state.dragSlat ?? num(this.getValue(rxData.slatOid), min);
        const fraction = Math.max(0, Math.min(1, (value - min) / (max - min)));
        return { value, min, max, open: this.isTrue(rxData.slatInvert) ? 1 - fraction : fraction };
    }

    private renderSlatSlider(): React.JSX.Element | null {
        const { rxData } = this.state;
        const slat = this.getSlat() ?? (this.props.editMode ? { value: 50, min: 0, max: 100 } : null);
        const curtain = this.style('curtainFromWidget', 'attr_group_shutter_curtain');
        if (!slat || !rxData.showSlatSlider || curtain.shutterType !== 'venetian') {
            return null;
        }
        const s = this.style('buttonsFromWidget', 'attr_group_shutter_buttons');
        return (
            <Slider
                size="small"
                title={InventwoWidgetShutter.translate('shutter_slat_angle')}
                value={Math.max(slat.min, Math.min(slat.max, slat.value))}
                min={slat.min}
                max={slat.max}
                step={(slat.max - slat.min) / 100}
                disabled={this.props.editMode}
                onChange={(_e, v) => this.canWrite() && this.setState({ dragSlat: v })}
                onChangeCommitted={(_e, v) => {
                    if (this.canWrite()) {
                        this.props.context.setValue(rxData.slatOid as string, v);
                    }
                    this.setState({ dragSlat: null });
                }}
                sx={{
                    width: '82%',
                    alignSelf: 'center',
                    flex: '0 0 auto',
                    padding: '6px 0',
                    pointerEvents: this.isLocked() ? 'none' : 'auto',
                    '&.Mui-disabled': { color: 'inherit' },
                    '& .MuiSlider-rail': { background: s.buttonBackground, opacity: 1 },
                    '& .MuiSlider-track': { background: s.buttonActiveBackground, border: 'none' },
                    '& .MuiSlider-thumb': { background: s.buttonColor },
                }}
            />
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const { rxData, rxStyle, dragPosition } = this.state;
        const card = this.style('cardFromWidget', 'attr_group_shutter_card');
        const texts = this.style('textsFromWidget', 'attr_group_shutter_texts');
        const border = this.style('borderStyleFromWidget', 'attr_group_css_border');
        const radius = this.style('borderRadiusStyleFromWidget', 'attr_group_css_border_radius');
        const outer = this.style('outerShadowStyleFromWidget', 'attr_group_css_outer_shadow');
        const inner = this.style('innerShadowStyleFromWidget', 'attr_group_css_inner_shadow');

        const sashes = this.getSashes();
        const actual = this.getActualPosition();
        const target = this.getTargetPosition();
        const moving = this.isMoving();
        const position = actual ?? target;
        const shown = dragPosition ?? position;
        // an old target value (after stop or a wall switch) must not stay: only while pending or moving
        const showTarget =
            dragPosition === null &&
            actual !== null &&
            target !== null &&
            Math.abs(target - actual) > TOLERANCE &&
            (this.state.pendingPosition !== null || moving);
        const movingDirection: Command | null =
            moving && actual !== null && target !== null && Math.abs(target - actual) > TOLERANCE
                ? target > actual
                    ? 'up'
                    : 'down'
                : null;

        // status line
        const parts: string[] = [];
        if (rxData.showPosition && (this.props.editMode || this.validOid(rxData.oid || rxData.targetOid))) {
            const arrow = moving ? (movingDirection === 'up' ? '▲ ' : movingDirection === 'down' ? '▼ ' : '↕ ') : '';
            parts.push(`${arrow}${this.getPositionText(shown)}`);
        }
        let contactColor: string | undefined;
        const window = this.getWindowStyle();
        // the default texts speak of a door if only doors are in this state
        const noun = (state: SashState): 'door' | 'sash' =>
            sashes.every(s => s.state !== state || s.kind !== 'window') ? 'door' : 'sash';
        if (sashes.some(s => s.state === 'open')) {
            contactColor = window.sashOpenColor;
            rxData.showContactText &&
                parts.push(
                    rxData.textSashOpen || InventwoWidgetShutter.translate(`shutter_state_${noun('open')}_open`),
                );
        } else if (sashes.some(s => s.state === 'tilted')) {
            contactColor = window.sashTiltedColor;
            rxData.showContactText &&
                parts.push(
                    rxData.textSashTilted || InventwoWidgetShutter.translate(`shutter_state_${noun('tilted')}_tilted`),
                );
        }

        const side = rxData.showButtons && rxData.buttonsPosition === 'right';
        const slat = this.getSlat();
        const gap = num(card.contentGap, 8);
        const shadow = (s: Record<string, any>, prefix: string, inset: string): string | null =>
            s[`${prefix}Color`]
                ? `${inset}${num(s[`${prefix}X`], 0)}px ${num(s[`${prefix}Y`], 0)}px ${num(s[`${prefix}Blur`], 0)}px ${num(s[`${prefix}Size`], 0)}px ${s[`${prefix}Color`]}`
                : null;
        const boxShadow =
            [shadow(outer, 'outerShadow', ''), shadow(inner, 'innerShadow', 'inset ')].filter(Boolean).join(', ') ||
            'none';
        const fontFamily = rxStyle!['font-family'];

        return (
            <Box
                sx={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    gap: `${gap}px`,
                    padding: `${num(card.framePadding, 10)}px`,
                    background: card.frameBackground,
                    borderStyle: border.borderStyle || 'none',
                    borderColor: border.borderColor,
                    borderWidth: `${num(border.borderSizeTop, 0)}px ${num(border.borderSizeRight, 0)}px ${num(border.borderSizeBottom, 0)}px ${num(border.borderSizeLeft, 0)}px`,
                    borderRadius: `${num(radius.borderRadiusTopLeft, 0)}px ${num(radius.borderRadiusTopRight, 0)}px ${num(radius.borderRadiusBottomRight, 0)}px ${num(radius.borderRadiusBottomLeft, 0)}px`,
                    boxShadow,
                }}
            >
                {(rxData.title || parts.length > 0) && (
                    <Box
                        sx={{
                            flex: '0 0 auto',
                            textAlign: 'center',
                            lineHeight: 1.25,
                            fontFamily,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                        }}
                    >
                        {rxData.title && (
                            <Box
                                sx={{
                                    fontSize: `${num(texts.titleSize, 15)}px`,
                                    color: texts.titleColor,
                                    fontWeight: 600,
                                    textOverflow: 'ellipsis',
                                    overflow: 'hidden',
                                }}
                            >
                                {rxData.title}
                            </Box>
                        )}
                        {parts.length > 0 && (
                            <Box
                                sx={{
                                    fontSize: `${num(texts.statusSize, 13)}px`,
                                    color: contactColor || texts.statusColor,
                                    textOverflow: 'ellipsis',
                                    overflow: 'hidden',
                                }}
                            >
                                {parts.join(' · ')}
                            </Box>
                        )}
                    </Box>
                )}
                <Box sx={{ flex: '1 1 0', minHeight: 0, display: 'flex', gap: `${gap}px` }}>
                    <Box sx={{ flex: '1 1 0', minWidth: 0 }}>
                        <ShutterWindow
                            style={window}
                            images={this.getImages()}
                            closed={shown === null ? null : 1 - shown / 100}
                            target={showTarget ? 1 - target / 100 : null}
                            slatOpen={slat?.open ?? 0}
                            sashes={sashes}
                            draggable={rxData.dragEnabled !== false && !!this.getWriteOid() && this.canWrite()}
                            size={this.state.openingSize}
                            openingRef={this.openingRef}
                            onPointerDown={this.onPointerDown}
                        />
                    </Box>
                    {side && this.renderCommands('column', movingDirection)}
                </Box>
                {this.renderSlatSlider()}
                {this.renderPresets(position)}
                {!side && this.renderCommands('row', movingDirection)}
            </Box>
        );
    }
}

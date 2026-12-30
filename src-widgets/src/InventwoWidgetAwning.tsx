import { Box } from '@mui/material';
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
import { createLockFields } from './utils/lockFields';
import { cardCss } from './utils/cardFields';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import { createThemeFields } from './utils/themes/ThemeField';
import type { DesignSpec } from './utils/designPresets/designFields';
import {
    createAwningBorderGroup,
    createAwningButtonGroup,
    createAwningCardGroup,
    createAwningCommandGroup,
    createAwningContentGroup,
    createAwningFabricGroup,
    createAwningPresetGroup,
    createAwningRadiusGroup,
    createAwningShadowGroup,
    createAwningTextGroup,
} from './utils/awning/awningFields';
import AwningDrawing, { awningTravel, fitAwning } from './utils/awning/AwningDrawing';
import type { AwningDrawingStyle } from './utils/awning/AwningDrawing';

type Command = 'out' | 'stop' | 'in';

interface AwningRxData {
    /** Actual position */
    oid: string | null;
    targetOid: string | null;
    invertPosition: boolean;
    invertTarget: boolean;
    positionMin: number;
    positionMax: number;
    movingOid: string | null;
    direction: number | string;
    dragEnabled: boolean;
    readOnly: boolean;
    lockOid: string | null;
    lockInvert: boolean;
    retractWhenLocked: boolean;
    // commands
    outOid: string | null;
    outValue: string;
    stopOid: string | null;
    stopValue: string;
    inOid: string | null;
    inValue: string;
    // content
    title: string;
    showPosition: boolean;
    positionText: string;
    textExtended: string;
    textRetracted: string;
    showLockState: boolean;
    textLocked: string;
    showButtons: boolean;
    buttonsPosition: 'bottom' | 'right';
    outIcon: string | null;
    stopIcon: string | null;
    inIcon: string | null;
    presetCount: number;
    [key: `presetValue${number}`]: string | number | undefined;
    [key: `presetText${number}`]: string | undefined;
    [key: `presetIcon${number}`]: string | null | undefined;
}

interface AwningState extends VisRxWidgetState {
    /** Extension (0..100) written by this widget that the actual position has not reached yet */
    pendingPosition: number | null;
    /** Extension while the awning is dragged */
    dragPosition: number | null;
    areaSize: { width: number; height: number };
}

/**
 * Design attributes of the Awning widget for design presets: card, awning, texts and buttons. Never datapoints, the
 * direction, texts, icons or which elements are used.
 */
export const AWNING_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        attr_group_awning_content: ['buttonsPosition'],
        attr_group_awning_card: true,
        attr_group_css_border_radius: true,
        attr_group_css_border: true,
        attr_group_css_outer_shadow: true,
        attr_group_css_inner_shadow: true,
        attr_group_awning_fabric: true,
        attr_group_awning_texts: true,
        attr_group_awning_buttons: true,
    },
};

/** Stable reference for the theme and design preset fields, which need the widget info they are part of */
const getAwningWidgetInfo = (): RxWidgetInfo => InventwoWidgetAwning.getWidgetInfo();

/** A written target is forgotten after this time if the actual position never reaches it */
const PENDING_TIMEOUT_MS = 120_000;
/** Positions closer than this (in percent) count as equal */
const TOLERANCE = 1.5;
/** Pointer movement before a drag starts, so a click never moves the awning */
const DRAG_THRESHOLD = 4;

const num = (value: unknown, fallback: number): number => {
    const n = value === '' || value === null || value === undefined ? NaN : Number(value);
    return Number.isFinite(n) ? n : fallback;
};

export default class InventwoWidgetAwning extends InventwoGeneric<AwningRxData, AwningState> {
    private areaRef: React.RefObject<HTMLDivElement | null> = React.createRef();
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
            areaSize: { width: 0, height: 0 },
        };
    }

    componentDidMount(): void {
        super.componentDidMount();
        this.observeArea();
    }

    componentDidUpdate(prevProps: VisRxWidgetProps, prevState: AwningState): void {
        super.componentDidUpdate?.(prevProps, prevState as any);
        this.observeArea();
    }

    componentWillUnmount(): void {
        this.stopDrag?.();
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        this.clearPendingTimer();
        super.componentWillUnmount();
    }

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
        this.resizeObserver ||= new ResizeObserver(() => {
            // offsetWidth ignores the transforms (zoom) of the view
            const width = this.areaRef.current?.offsetWidth ?? 0;
            const height = this.areaRef.current?.offsetHeight ?? 0;
            const { areaSize } = this.state;
            if (width !== areaSize.width || height !== areaSize.height) {
                this.setState({ areaSize: { width, height } });
            }
        });
        this.resizeObserver.observe(element);
    }

    static getWidgetInfo(): RxWidgetInfo {
        const unset = (name: string): string => `!data.${name} || data.${name} == "nothing_selected"`;
        return {
            id: 'tplInventwoWidgetAwning',
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_awning',
            visName: 'widget_awning',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/awning-widget.md') as any,
                        {
                            name: 'oid',
                            type: 'id',
                            label: 'awning_oid',
                            tooltip: 'awning_oid_tooltip',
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
                            label: 'awning_invert_position',
                            tooltip: 'awning_invert_tooltip',
                        },
                        {
                            name: 'targetOid',
                            type: 'id',
                            label: 'awning_target_oid',
                            tooltip: 'awning_target_oid_tooltip',
                        },
                        {
                            name: 'invertTarget',
                            type: 'checkbox',
                            default: false,
                            label: 'awning_invert_target',
                            tooltip: 'awning_invert_tooltip',
                            hidden: unset('targetOid'),
                        },
                        { name: 'positionMin', type: 'number', default: 0, label: 'min_value' },
                        { name: 'positionMax', type: 'number', default: 100, label: 'max_value' },
                        {
                            name: 'movingOid',
                            type: 'id',
                            label: 'awning_moving_oid',
                            tooltip: 'awning_moving_oid_tooltip',
                        },
                        { name: '', type: 'delimiter' },
                        {
                            name: 'direction',
                            type: 'slider',
                            min: 0,
                            max: 345,
                            step: 15,
                            default: 0,
                            label: 'awning_direction',
                            tooltip: 'awning_direction_tooltip',
                        },
                        {
                            name: 'dragEnabled',
                            type: 'checkbox',
                            default: true,
                            label: 'awning_drag',
                            tooltip: 'awning_drag_tooltip',
                        },
                        ...createLockFields(),
                        {
                            name: 'retractWhenLocked',
                            type: 'checkbox',
                            default: false,
                            label: 'awning_retract_when_locked',
                            tooltip: 'awning_retract_when_locked_tooltip',
                            hidden: unset('lockOid'),
                        },
                    ],
                },
                createAwningCommandGroup(),
                createAwningContentGroup(),
                createAwningPresetGroup(),
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getAwningWidgetInfo) as any,
                },
                {
                    name: 'attr_group_design_presets',
                    label: 'attr_group_design_presets',
                    fields: [
                        { name: '', type: 'help', text: 'vis_2_widgets_inventwo_design_presets_help_generic' },
                        createDesignPresetField(getAwningWidgetInfo, AWNING_DESIGN_SPEC) as any,
                    ],
                },
                createAwningFabricGroup(),
                createAwningTextGroup(),
                createAwningButtonGroup(),
                createAwningCardGroup(),
                createAwningRadiusGroup(),
                createAwningBorderGroup(),
                createAwningShadowGroup(false),
                createAwningShadowGroup(true),
            ],
            visDefaultStyle: {
                width: 180,
                height: 230,
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-awning.png',
        };
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetAwning.getWidgetInfo();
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

    /** Datapoint value as extension in percent (100 = extended); null while unknown */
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

    /** Locked by the lock datapoint; "Read only" is a setting of the view and not shown as a lock */
    private isLockedByDatapoint(): boolean {
        return !this.isTrue(this.state.rxData.readOnly) && this.isLocked();
    }

    /** With `retractWhenLocked` the lock datapoint leaves the retract button usable, "Read only" never does */
    private canRetract(): boolean {
        const { retractWhenLocked } = this.state.rxData;
        return (
            this.canWrite() || (!this.props.editMode && this.isTrue(retractWhenLocked) && this.isLockedByDatapoint())
        );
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

    private setPosition(position: number, allowed = this.canWrite()): void {
        const target = this.getWriteOid();
        const wanted = Math.round(Math.max(0, Math.min(100, position)));
        if (!target || !allowed) {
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

    private hasCommand(command: Command): boolean {
        // the editor shows all controls, so they can be styled before datapoints are assigned
        if (this.props.editMode) {
            return true;
        }
        return this.validOid(this.state.rxData[`${command}Oid`]) || (command !== 'stop' && !!this.getWriteOid());
    }

    private runCommand(command: Command): void {
        const allowed = command === 'in' ? this.canRetract() : this.canWrite();
        if (!allowed) {
            return;
        }
        const oid = this.state.rxData[`${command}Oid`];
        if (this.validOid(oid)) {
            const value = this.state.rxData[`${command}Value`];
            this.props.context.setValue(oid as string, this.validFieldValue(value) ? this.convertValue(value) : true);
            // the target of this movement is not known to the widget
            this.clearPending();
        } else if (command !== 'stop') {
            this.setPosition(command === 'out' ? 100 : 0, allowed);
        }
    }

    // ---------------------------------------------------------------- drag

    private onPointerDown = (e: React.PointerEvent<HTMLElement>, grip: boolean): void => {
        const element = this.areaRef.current;
        // on touch devices only the grip at the front bar is draggable, so swiping scrolls the page
        if (!element || !this.canWrite() || e.button !== 0 || (e.pointerType === 'touch' && !grip)) {
            return;
        }
        this.stopDrag?.();
        const pointerId = e.pointerId;
        const startX = e.clientX;
        const startY = e.clientY;
        let value: number | null = null;

        const move = (event: PointerEvent): void => {
            if (
                event.pointerId !== pointerId ||
                (value === null && Math.hypot(event.clientX - startX, event.clientY - startY) < DRAG_THRESHOLD)
            ) {
                return;
            }
            const direction = num(this.state.rxData.direction, 0);
            const style = this.getDrawingStyle();
            const { depth } = fitAwning(this.state.areaSize, direction);
            // the area is not turned, so its rect gives the center and the zoom of the view
            const rect = element.getBoundingClientRect();
            const zoom = element.offsetWidth ? rect.width / element.offsetWidth : 1;
            const angle = (direction * Math.PI) / 180;
            // distance of the pointer from the wall, measured in the direction the awning extends
            const fromWall =
                ((event.clientX - (rect.left + rect.width / 2)) * -Math.sin(angle) +
                    (event.clientY - (rect.top + rect.height / 2)) * Math.cos(angle)) /
                    (zoom || 1) +
                depth / 2;
            const travelled = fromWall - style.cassetteHeight - style.barHeight / 2;
            value = Math.round(Math.max(0, Math.min(1, travelled / awningTravel(style, depth))) * 100);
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

    // ---------------------------------------------------------------- texts

    private static translate(key: string): string {
        return I18n.t(`${InventwoWidgetAwning.getI18nPrefix()}${key}`);
    }

    private getPositionText(position: number | null): string {
        const { rxData } = this.state;
        if (position === null) {
            return '–';
        }
        const rounded = Math.round(position);
        if (rounded >= 100) {
            return rxData.textExtended || InventwoWidgetAwning.translate('awning_state_extended');
        }
        if (rounded <= 0) {
            return rxData.textRetracted || InventwoWidgetAwning.translate('awning_state_retracted');
        }
        const template = rxData.positionText || '# %';
        const value = String(rounded);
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

    private getDrawingStyle(): AwningDrawingStyle {
        const s = this.style('fabricFromWidget', 'attr_group_awning_fabric');
        return {
            fabricPattern: s.fabricPattern === 'plain' ? 'plain' : 'striped',
            fabricColor: s.fabricColor,
            stripeColor: s.stripeColor,
            stripeWidth: num(s.stripeWidth, 16),
            fabricRadius: num(s.fabricRadius, 3),
            valanceHeight: num(s.valanceHeight, 7),
            cassetteColor: s.cassetteColor,
            cassetteHeight: num(s.cassetteHeight, 10),
            barColor: s.barColor,
            barHeight: num(s.barHeight, 5),
            targetColor: s.targetColor,
            lockColor: s.lockColor,
            awningShadowColor: s.awningShadowColor,
            awningShadowX: num(s.awningShadowX, 0),
            awningShadowY: num(s.awningShadowY, 0),
            awningShadowBlur: num(s.awningShadowBlur, 0),
        };
    }

    /** Pictures of the own project are stored with a placeholder, which vis-2 does not resolve for these fields */
    private resolvePath(path: string): string {
        const { adapterName, instance, projectName } = this.props.context;
        return path.replace(/^_PRJ_NAME\//, `../${adapterName}.${instance}/${projectName}/`);
    }

    private renderButton(
        key: string,
        content: React.ReactNode,
        title: string,
        active: boolean,
        onClick: () => void,
        disabled = !this.canWrite(),
    ): React.JSX.Element {
        const s = this.style('buttonsFromWidget', 'attr_group_awning_buttons');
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

    private renderIcon(icon: string | null | undefined, fallback: string | null, turn = 0): React.ReactNode {
        const s = this.style('buttonsFromWidget', 'attr_group_awning_buttons');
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
                style={turn ? { transform: `rotate(${turn}deg)` } : undefined}
            >
                <path d={fallback} />
            </svg>
        );
    }

    private renderCommands(direction: 'row' | 'column', movingCommand: Command | null): React.JSX.Element | null {
        const { rxData } = this.state;
        // the arrows point where the awning moves to, so they turn with it
        const paths: Record<Command, string> = {
            out: 'M12 5v14M6 13l6 6 6-6',
            stop: 'M7 7h10v10H7z',
            in: 'M12 19V5M6 11l6-6 6 6',
        };
        const commands = (['in', 'stop', 'out'] as const).filter(c => this.hasCommand(c));
        if (!rxData.showButtons || !commands.length) {
            return null;
        }
        const gap = num(this.style('buttonsFromWidget', 'attr_group_awning_buttons').buttonGap, 8);
        const turn = num(rxData.direction, 0);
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
                        this.renderIcon(rxData[`${command}Icon`], paths[command], command === 'stop' ? 0 : turn),
                        InventwoWidgetAwning.translate(`awning_command_${command}`),
                        movingCommand === command,
                        () => this.runCommand(command),
                        command === 'in' ? !this.canRetract() : !this.canWrite(),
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
            const wanted = num(rxData[`presetValue${i}`], NaN);
            if (Number.isNaN(wanted)) {
                continue;
            }
            const icon = rxData[`presetIcon${i}`];
            const label = rxData[`presetText${i}`] || (icon ? '' : `${wanted}%`);
            buttons.push(
                this.renderButton(
                    `preset${i}`,
                    <>
                        {this.renderIcon(icon, null)}
                        {label && <span>{label}</span>}
                    </>,
                    label || `${wanted}%`,
                    position !== null && Math.abs(position - wanted) <= TOLERANCE,
                    () => this.setPosition(wanted),
                ),
            );
        }
        if (!buttons.length) {
            return null;
        }
        const gap = num(this.style('buttonsFromWidget', 'attr_group_awning_buttons').buttonGap, 8);
        return (
            <Box
                sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${gap}px`, flex: '0 0 auto' }}
            >
                {buttons}
            </Box>
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const { rxData, rxStyle, dragPosition } = this.state;
        const card = this.style('cardFromWidget', 'attr_group_awning_card');
        const texts = this.style('textsFromWidget', 'attr_group_awning_texts');
        const frame = cardCss(
            this.style('borderStyleFromWidget', 'attr_group_css_border'),
            this.style('borderRadiusStyleFromWidget', 'attr_group_css_border_radius'),
            this.style('outerShadowStyleFromWidget', 'attr_group_css_outer_shadow'),
            this.style('innerShadowStyleFromWidget', 'attr_group_css_inner_shadow'),
        );

        const drawing = this.getDrawingStyle();
        const actual = this.getActualPosition();
        const target = this.getTargetPosition();
        const moving = this.isMoving();
        const position = actual ?? target;
        // the editor shows an extended awning as long as there is no value, so it can be styled and placed
        const shown = dragPosition ?? position ?? (this.props.editMode ? 60 : null);
        const locked = this.isLockedByDatapoint() && rxData.showLockState !== false;
        // an old target value (after stop or a wall switch) must not stay: only while pending or moving
        const showTarget =
            dragPosition === null &&
            actual !== null &&
            target !== null &&
            Math.abs(target - actual) > TOLERANCE &&
            (this.state.pendingPosition !== null || moving);
        const movingCommand: Command | null =
            moving && actual !== null && target !== null && Math.abs(target - actual) > TOLERANCE
                ? target > actual
                    ? 'out'
                    : 'in'
                : null;

        const parts: string[] = [];
        if (rxData.showPosition && (this.props.editMode || this.validOid(rxData.oid || rxData.targetOid))) {
            // ▲ and ▼ would be wrong for a turned awning
            parts.push(`${moving ? '↔ ' : ''}${this.getPositionText(dragPosition ?? position)}`);
        }
        if (locked) {
            parts.push(rxData.textLocked || InventwoWidgetAwning.translate('awning_state_locked'));
        }

        const side = rxData.showButtons && rxData.buttonsPosition === 'right';
        const gap = num(card.contentGap, 8);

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
                    ...frame,
                }}
            >
                {(rxData.title || parts.length > 0) && (
                    <Box
                        sx={{
                            flex: '0 0 auto',
                            textAlign: 'center',
                            lineHeight: 1.25,
                            fontFamily: rxStyle!['font-family'],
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
                                    color: (locked && drawing.lockColor) || texts.statusColor,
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
                        <AwningDrawing
                            style={drawing}
                            extended={shown === null ? null : shown / 100}
                            target={showTarget ? target / 100 : null}
                            direction={num(rxData.direction, 0)}
                            locked={locked}
                            draggable={rxData.dragEnabled !== false && !!this.getWriteOid() && this.canWrite()}
                            size={this.state.areaSize}
                            areaRef={this.areaRef}
                            onPointerDown={this.onPointerDown}
                        />
                    </Box>
                    {side && this.renderCommands('column', movingCommand)}
                </Box>
                {this.renderPresets(position)}
                {!side && this.renderCommands('row', movingCommand)}
            </Box>
        );
    }
}

import type { VisRxWidgetProps, VisRxWidgetState } from '@iobroker/types-vis-2';
import type VisRxWidget from '@iobroker/types-vis-2/visRxWidget';
import type React from 'react';

import { effectStore } from './utils/effects/effectStore';
import { startThemeEffects } from './utils/effects/themeEffects';
import { applyTheme, removeTheme } from './utils/themes/themeMaps';
import { themeStore } from './utils/themes/themeStore';

export default class InventwoGeneric<
    RxData extends Record<string, any>,
    State extends Partial<VisRxWidgetState> = VisRxWidgetState,
> extends (window.visRxWidget as typeof VisRxWidget)<RxData, State> {
    protected groupAttrs: Record<string, string[]> = {};
    /** Unsubscribes from the theme store; set while mounted */
    private themeUnsubscribe: (() => void) | null = null;
    /** Unregisters from the theme effects; set while mounted */
    /** True once the widget's DOM element was seen, used to detect an unmount without componentWillUnmount */
    private themeElementSeen = false;
    /** common.type per object ID, '' while loading or unknown, see loadOidType() */
    private oidTypes: Record<string, string> = {};

    static getI18nPrefix(): string {
        return 'vis_2_widgets_inventwo_';
    }

    constructor(props: VisRxWidgetProps) {
        super(props);

        const info = this.getWidgetInfo();
        info.visAttrs.forEach(group => {
            group.fields.forEach(field => {
                if (field.name === undefined) {
                    return;
                }
                if (!field.name.endsWith('FromWidget')) {
                    if (this.groupAttrs[group.name] === undefined) {
                        this.groupAttrs[group.name] = [];
                    }
                    this.groupAttrs[group.name].push(field.name);
                }
            });
        });
    }

    componentDidMount(): void {
        super.componentDidMount();
        try {
            void themeStore.init(this.props.context.socket);
            void effectStore.init(this.props.context.socket);
            this.themeUnsubscribe?.();
            this.themeUnsubscribe = themeStore.subscribe(() => this.onThemeStoreChanged());
            startThemeEffects();
        } catch (error) {
            console.warn('[inventwo themes] Cannot connect widget to the theme store', error);
        }
    }

    componentWillUnmount(): void {
        this.themeUnsubscribe?.();
        this.themeUnsubscribe = null;
        super.componentWillUnmount();
    }

    /** Rebuilds rxData/rxStyle of a coupled widget when a theme, a token or the active theme changed */
    private onThemeStoreChanged(): void {
        // Some widgets override componentWillUnmount without calling super: detect the unmount by the DOM element
        const element = (this as unknown as { refService?: React.RefObject<HTMLElement | null> }).refService?.current;
        if (element?.isConnected) {
            this.themeElementSeen = true;
        } else if (this.themeElementSeen) {
            this.themeUnsubscribe?.();
            this.themeUnsubscribe = null;
            return;
        }
        const data = this.state as unknown as { rxData?: Record<string, any>; data?: Record<string, any> };
        if (data.rxData?.designTheme || data.data?.designTheme) {
            this.onStateChanged();
        }
    }

    /** Widget type, also available inside the super constructor */
    private getThemeTpl(): string {
        return (this.props as { tpl?: string } | undefined)?.tpl || this.getWidgetInfo().id;
    }

    /**
     * Applies the coupled theme to rxData/rxStyle of a pending state (or removes token values written before if the
     * widget is not coupled anymore). Uses no instance fields: it runs inside the super constructor too.
     */
    private applyThemeToState(target: { rxData?: Record<string, any>; rxStyle?: Record<string, any> }): void {
        const rxData = target.rxData;
        if (!rxData || typeof rxData !== 'object') {
            return;
        }
        const theme = themeStore.resolve(rxData.designTheme);
        if (theme) {
            applyTheme(this.getThemeTpl(), rxData, target.rxStyle, theme);
        } else {
            removeTheme(rxData, target.rxStyle);
        }
    }

    /**
     * vis-2 builds rxData/rxStyle from the widget data and the bindings here. Empty design fields of a coupled widget
     * get the token values of its theme (own values win). With `doNotApplyState` (constructor) the result is patched,
     * otherwise the pending `this.newState` that vis-2 applies 50 ms later.
     */
    onStateChanged(
        id?: Parameters<VisRxWidget<RxData, State>['onStateChanged']>[0],
        state?: ioBroker.State | null,
        doNotApplyState?: boolean,
    ): ReturnType<VisRxWidget<RxData, State>['onStateChanged']> {
        const result = super.onStateChanged(id, state, doNotApplyState);
        try {
            if (doNotApplyState) {
                if (result) {
                    this.applyThemeToState(result);
                }
            } else if (this.newState) {
                this.applyThemeToState(this.newState);
            } else {
                // vis-2 found no difference between the plain data and the current state, so the current state has
                // no theme values yet (e.g. the themes were loaded after the first render): apply them now.
                const current = this.state as unknown as {
                    rxData?: Record<string, any>;
                    rxStyle?: Record<string, any>;
                };
                const theme = themeStore.resolve(current?.rxData?.designTheme);
                if (theme && current.rxData) {
                    const rxData = { ...current.rxData };
                    const rxStyle = current.rxStyle ? { ...current.rxStyle } : undefined;
                    applyTheme(this.getThemeTpl(), rxData, rxStyle, theme);
                    if (
                        JSON.stringify(rxData) !== JSON.stringify(current.rxData) ||
                        JSON.stringify(rxStyle) !== JSON.stringify(current.rxStyle)
                    ) {
                        this.setState({ rxData, rxStyle } as unknown as Pick<typeof this.state, 'rxData'>);
                    }
                }
            }
        } catch (error) {
            console.warn('[inventwo themes] Cannot apply theme', error);
        }
        return result;
    }

    /** Data of a widget, with the empty design fields filled from its theme if it is coupled */
    private static themedWidgetData(
        widget: { tpl?: string; data?: Record<string, any> } | undefined,
    ): Record<string, any> {
        const data = widget?.data || {};
        try {
            const theme = themeStore.resolve(data.designTheme);
            if (theme && widget?.tpl) {
                const copy = { ...data };
                applyTheme(widget.tpl, copy, undefined, theme);
                return copy;
            }
        } catch (error) {
            console.warn('[inventwo themes] Cannot apply theme', error);
        }
        return data;
    }

    onChange(_e: any, value: any): void {
        if (this.props.editMode || this.isLocked()) {
            return;
        }
        const oid = this.state.rxData.oid;
        this.props.context.setValue(oid, parseFloat(value));
    }

    getValue(oid: string | null | undefined): any {
        if (oid !== undefined && oid !== '' && oid !== 'nothing_selected') {
            return this.state.values[`${oid}.val`];
        }
        return undefined;
    }

    getStyle(widgetFieldName: string, attrList: string[], index: number | null = null): Record<string, any> {
        const trackStyle: Record<string, any> = {};
        const wid = this.state.rxData[widgetFieldName];
        const isState = index ?? 0 > 0;
        if (wid) {
            let found = false;
            // first try to find widget in the same view
            const thisView = this.props.context.views[this.props.view];
            const widgetData = thisView?.widgets?.[wid]?.data
                ? InventwoGeneric.themedWidgetData(thisView.widgets[wid])
                : undefined;
            if (widgetData) {
                // extract palette settings from widget settings
                attrList.forEach(attr => {
                    let attrName = attr;
                    if (isState) {
                        attrName = `${attr}${index}`;
                    }

                    trackStyle[attrName] = widgetData[attrName];
                });
                found = true;
            } else {
                // try to find this widget
                const viewIds = Object.keys(this.props.context.views);
                for (let v = 0; v < viewIds.length; v++) {
                    const view = this.props.context.views[viewIds[v]];
                    if (view.name !== this.props.view && view.widgets?.[wid]?.data) {
                        const widgetData1 = InventwoGeneric.themedWidgetData(view.widgets[wid]);
                        // extract palette settings from widget settings
                        attrList.forEach(attr => {
                            let attrName = attr;
                            if (isState) {
                                attrName = `${attr}${index}`;
                            }

                            trackStyle[attrName] = widgetData1[attrName];
                        });
                        found = true;
                        break;
                    }
                }
            }
            if (!found) {
                attrList.forEach(attr => {
                    let attrName = attr;
                    if (isState) {
                        attrName = `${attr}${index}`;
                    }

                    trackStyle[attrName] = this.state.rxData[attrName];
                });
            }
        } else {
            attrList.forEach(attr => {
                let attrName = attr;
                if (isState) {
                    attrName = `${attr}${index}`;
                }

                trackStyle[attrName] = this.state.rxData[attrName];
            });
        }

        return trackStyle;
    }

    convertValue(value: any, defaultValue: any = null): any {
        if (value === 'true') {
            return true;
        }
        if (value === 'false') {
            return false;
        }
        if (!isNaN(value)) {
            return parseFloat(value);
        }

        if ((value === undefined || value === null || value === '') && defaultValue !== null) {
            return defaultValue;
        }
        return value;
    }

    validFieldValue(value: any): boolean {
        return value !== undefined && value !== null && value !== '';
    }

    /** Remembers common.type of the object, so that empty value fields also work while the state has no value */
    loadOidType(oid: string | null | undefined): void {
        if (!oid || !this.validOid(oid) || this.oidTypes[oid] !== undefined) {
            return;
        }
        this.oidTypes[oid] = '';
        void (async (): Promise<void> => {
            try {
                const object = await this.props.context.socket.getObject(oid);
                this.oidTypes[oid] = (object as ioBroker.StateObject | null | undefined)?.common?.type || '';
            } catch (error) {
                console.warn(`[inventwo] Cannot read object ${oid}`, error);
            }
        })();
    }

    /**
     * Value of an "on/off" value field. An empty field gets a default that depends on the datapoint type: boolean uses
     * `booleanDefault`, string an empty string. For all other types undefined is returned (nothing to write).
     */
    resolveFieldValue(
        fieldValue: any,
        booleanDefault: boolean,
        oid: string | null | undefined,
        currentValue: any = this.getValue(oid),
    ): any {
        if (this.validFieldValue(fieldValue)) {
            return this.convertValue(fieldValue);
        }
        const type =
            currentValue === undefined || currentValue === null ? this.oidTypes[oid || ''] : typeof currentValue;
        if (type === 'boolean') {
            return booleanDefault;
        }
        return type === 'string' ? '' : undefined;
    }

    /** Writes the value of an "on/off" value field, see resolveFieldValue() */
    writeFieldValue(oid: string, fieldValue: any, booleanDefault: boolean): void {
        const value = this.resolveFieldValue(fieldValue, booleanDefault, oid);
        if (value !== undefined) {
            this.props.context.setValue(oid, value);
        }
    }

    convertRgbToHex(colorStr: string): string | null {
        if (!colorStr) {
            return null;
        }
        const hexValues = colorStr.trim().match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
        if (hexValues) {
            let hex = hexValues[1];
            if (hex.length <= 4) {
                hex = hex
                    .split('')
                    .map(c => c + c)
                    .join('');
            }
            return `#${hex.slice(0, 6).toLowerCase()}`;
        }
        const rgbaValues = colorStr.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[\d.]+\s*)?\)/i);
        if (!rgbaValues) {
            return null;
        }
        const [red, green, blue] = rgbaValues.slice(1, 4).map(parseFloat);

        function componentToHex(c: number): string {
            const hex = Math.min(255, c).toString(16);
            return hex.length === 1 ? `0${hex}` : hex;
        }

        return `#${componentToHex(red)}${componentToHex(green)}${componentToHex(blue)}`;
    }

    isInteractionAllowed(e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>): boolean {
        if (this.props.editMode) {
            return false;
        }
        // @ts-expect-error
        if (e && e.target?.closest('.IroColorPicker') !== null) {
            return false;
        }

        // @ts-expect-error
        const closestElementCheck = e?.target?.closest(`.inventwo-view-in-widget-wrapper, .vis-widget`);
        if (closestElementCheck) {
            if (closestElementCheck.classList.contains('inventwo-view-in-widget-wrapper')) {
                return false;
            }
        }

        return this.state.rxData.type !== 'readonly';
    }

    /**
     * Returns the color of the color zone the value falls into, or null if no zone applies.
     * Zones are configured with the groups from `createColorZoneGroups()`: the zone with the
     * highest start value that is not above the value wins.
     */
    getColorZoneColor(value: any): string | null {
        const count = Number(this.state.rxData.colorZoneCount) || 0;
        if (count <= 0 || !this.validFieldValue(value)) {
            return null;
        }
        const num = Number(value);
        if (Number.isNaN(num)) {
            return null;
        }

        let bestFrom: number | null = null;
        let bestColor: string | null = null;
        for (let i = 1; i <= count; i++) {
            const fromRaw = this.state.rxData[`colorZoneFrom${i}`];
            const color = this.state.rxData[`colorZoneColor${i}`];
            if (!color || !this.validFieldValue(fromRaw)) {
                continue;
            }
            const from = Number(fromRaw);
            if (Number.isNaN(from) || num < from) {
                continue;
            }
            if (bestFrom === null || from >= bestFrom) {
                bestFrom = from;
                bestColor = color;
            }
        }
        return bestColor;
    }

    /**
     * Color stops of the color zones along the value range (position 0..1, sorted ascending) for
     * the zone modes "segments" and "track". Returns null if that mode is not active or no usable zone exists.
     * The base color covers the range below the lowest zone. Gradient strings cannot be used as
     * a stop and are skipped.
     */
    getColorZoneStops(min: number, max: number, baseColor: string): { pos: number; color: string }[] | null {
        const mode = this.state.rxData.colorZoneMode;
        if (mode !== 'segments' && mode !== 'track') {
            return null;
        }
        const count = Number(this.state.rxData.colorZoneCount) || 0;
        const range = Number(max) - Number(min);
        if (count <= 0 || !(range > 0)) {
            return null;
        }
        const isPlainColor = (color: any): boolean => !!color && !/gradient\(/i.test(String(color));

        const zones: { from: number; color: string }[] = [];
        for (let i = 1; i <= count; i++) {
            const fromRaw = this.state.rxData[`colorZoneFrom${i}`];
            const color = this.state.rxData[`colorZoneColor${i}`];
            if (!isPlainColor(color) || !this.validFieldValue(fromRaw) || Number.isNaN(Number(fromRaw))) {
                continue;
            }
            zones.push({ from: Number(fromRaw), color });
        }
        if (!zones.length) {
            return null;
        }
        zones.sort((a, b) => a.from - b.from);

        const stops = zones.map(zone => ({
            pos: Math.max(0, Math.min(1, (zone.from - Number(min)) / range)),
            color: zone.color,
        }));
        if (stops[0].pos > 0) {
            stops.unshift({ pos: 0, color: isPlainColor(baseColor) ? baseColor : stops[0].color });
        }
        return stops;
    }

    /**
     * Boolean meaning of a setting or datapoint value. Bindings and many datapoints deliver text, so "false", "0" and
     * "off" count as false.
     */
    isTrue(value: unknown): boolean {
        if (typeof value === 'string') {
            return !['', 'false', '0', 'off', 'null', 'undefined'].includes(value.trim().toLowerCase());
        }
        return !!value;
    }

    /**
     * True if the widget must not be operated: the setting `readOnly` is on, or the datapoint `lockOid` locks it
     * (with `lockInvert` the datapoint locks while it is false). A datapoint without a value does not lock.
     */
    isLocked(): boolean {
        const { readOnly, lockOid, lockInvert } = this.state.rxData;
        if (this.isTrue(readOnly)) {
            return true;
        }
        if (!this.validOid(lockOid)) {
            return false;
        }
        const value = this.getValue(lockOid);
        return this.validFieldValue(value) && this.isTrue(value) !== this.isTrue(lockInvert);
    }

    validOid(oid: string | null | undefined): boolean {
        return oid !== undefined && oid !== null && oid !== 'nothing_selected' && oid !== '';
    }

    valWithUnit(value: any): string {
        return value + (!Number.isNaN(Number(value)) ? 'px' : '');
    }

    formatDate(value: any, format: string): string {
        if (!format) {
            return String(value);
        }

        const d = new Date(value);
        if (Number.isNaN(d.getTime())) {
            return String(value);
        }

        const pad = (n: number, len = 2): string => String(n).padStart(len, '0');

        const isoWeek = (date: Date): number => {
            const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
            // Thursday of the current week decides the week's year (ISO-8601).
            target.setDate(target.getDate() + 3 - ((target.getDay() + 6) % 7));
            const firstThursday = new Date(target.getFullYear(), 0, 4);
            firstThursday.setDate(firstThursday.getDate() + 3 - ((firstThursday.getDay() + 6) % 7));
            return 1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000));
        };

        const locale = navigator.language;

        const map: Record<string, () => string> = {
            YYYY: () => String(d.getFullYear()),
            YY: () => String(d.getFullYear()).slice(-2),
            MM: () => pad(d.getMonth() + 1),
            M: () => String(d.getMonth() + 1),
            DD: () => pad(d.getDate()),
            D: () => String(d.getDate()),
            hh: () => pad(d.getHours()),
            h: () => String(d.getHours()),
            mm: () => pad(d.getMinutes()),
            m: () => String(d.getMinutes()),
            sss: () => pad(d.getMilliseconds(), 3),
            ss: () => pad(d.getSeconds()),
            s: () => String(d.getSeconds()),
            WDL: () => d.toLocaleDateString(locale, { weekday: 'long' }),
            WD: () => d.toLocaleDateString(locale, { weekday: 'short' }),
            KW: () => pad(isoWeek(d)),
            K: () => String(isoWeek(d)),
        };

        return format.replace(/YYYY|YY|MM|M|DD|D|hh|h|mm|m|sss|ss|s|WDL|WD|KW|K/g, match => map[match]());
    }
}

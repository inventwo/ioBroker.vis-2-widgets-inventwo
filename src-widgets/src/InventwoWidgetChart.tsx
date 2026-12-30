import { Box, Dialog } from '@mui/material';
import { I18n } from '@iobroker/gui-components';
import type { RxRenderWidgetProps, RxWidgetInfo, VisRxWidgetProps, VisRxWidgetState } from '@iobroker/types-vis-2';
import React from 'react';
import InventwoGeneric from './InventwoGeneric';
import { cardCss } from './utils/cardFields';
import ChartLegend, { type LegendEntry, type StatKey } from './utils/chart/ChartLegend';
import { defaultSeriesColor, parseColor, withAlpha } from './utils/chart/chartColors';
import ChartToolbar from './utils/chart/ChartToolbar';
import {
    bucketBorders,
    bucketUnit,
    consumption,
    intervalWidth,
    loadCached,
    loadMeta,
    loadPoints,
    statistics,
    timeRange,
    toNumber,
    type Point,
    type SeriesMeta,
} from './utils/chart/chartData';
import {
    CHART_TPL,
    createChartAxisGroup,
    createChartCardGroup,
    createChartDataGroup,
    createChartFrameGroups,
    createChartGridGroup,
    createChartLegendGroup,
    createChartButtonGroup,
    createChartLimitGroup,
    createChartToolbarGroup,
    createChartValueGroup,
    createChartSeriesGroup,
    createChartTitleGroup,
    MAX_LIMITS,
    MAX_SERIES,
    RANGE_BUTTONS,
} from './utils/chart/chartFields';
import {
    buildStateOption,
    loadStates,
    segments,
    valueKey,
    valueTexts,
    type ValueTextRow,
    type StateLane,
    type StatePoint,
} from './utils/chart/chartStates';
import { buildOption, type ChartLimit, type ChartSeries, type ChartStyle } from './utils/chart/chartOption';
import type { Chart } from './utils/chart/echarts';
import { createDesignPresetField } from './utils/designPresets/DesignPresetField';
import type { DesignSpec } from './utils/designPresets/designFields';
import { createDocsLinkField } from './utils/docLinkField';
import { createThemeFields } from './utils/themes/ThemeField';
import { themeStore } from './utils/themes/themeStore';

interface ChartRxData {
    title: string;
    chartKind: 'curves' | 'states';
    designTheme: string;
    range: string;
    rangeHours: number;
    historyInstance: string;
    aggregate: string;
    points: number;
    liveUpdate: boolean;
    refreshSeconds: number;
    seriesCount: number;
    yMin: number | string;
    yMax: number | string;
    y2Min: number | string;
    y2Max: number | string;
    yFromZero: boolean;
    decimals: number;
    consumptionInterval: string;
    limitCount: number;
    showRangeButtons: boolean;
    showPaging: boolean;
    allowZoom: boolean;
    showFullscreen: boolean;
    showBigValue: boolean;
    bigValueSeries: number;
    bigValueMode: StatKey;
    bigValueSize: number;
    bigValueColor: string;
    [key: `button${string}`]: boolean | undefined;
    [key: `seriesMode${number}`]: 'values' | 'consumption' | undefined;
    [key: `seriesMinMax${number}`]: boolean | undefined;
    [key: `seriesAboveValue${number}`]: number | string | undefined;
    [key: `seriesAboveColor${number}`]: string | undefined;
    [key: `seriesBelowValue${number}`]: number | string | undefined;
    [key: `seriesBelowColor${number}`]: string | undefined;
    [key: `limitValue${number}`]: number | string | undefined;
    [key: `limitTo${number}`]: number | string | undefined;
    [key: `limitColor${number}`]: string | undefined;
    [key: `limitLabel${number}`]: string | undefined;
    [key: `limitStyle${number}`]: ChartLimit['style'] | undefined;
    [key: `limitAxis${number}`]: ChartLimit['axis'] | undefined;
    [key: `seriesOid${number}`]: string | undefined;
    [key: `seriesName${number}`]: string | undefined;
    [key: `seriesColor${number}`]: string | undefined;
    [key: `seriesType${number}`]: ChartSeries['type'] | undefined;
    [key: `seriesWidth${number}`]: number | undefined;
    [key: `seriesFill${number}`]: boolean | undefined;
    [key: `seriesFillOpacity${number}`]: number | undefined;
    [key: `seriesFillStyle${number}`]: string | undefined;
    [key: `seriesAxis${number}`]: 'auto' | 'left' | 'right' | undefined;
    [key: `seriesUnit${number}`]: string | undefined;
    [key: `seriesTexts${number}`]: ValueTextRow[] | undefined;
}

interface LoadedSeries {
    meta: SeriesMeta;
    points: Point[];
    /** Recorded values of the state timeline, which can also be texts */
    states?: StatePoint[];
}

interface ChartState extends VisRxWidgetState {
    /** Data per series index, undefined until loaded */
    loaded: (LoadedSeries | undefined)[];
    /** Time range of the loaded data */
    start: number;
    end: number;
    /** Changes with every change of the data */
    dataVersion: number;
    status: '' | 'loading' | 'no_history' | 'error';
    /** Series hidden by a click on the legend */
    hidden: number[];
    chartReady: boolean;
    /** Range chosen with the buttons in the widget, '' for the configured one */
    selectedRange: string;
    /** Number of periods paged back */
    offset: number;
    zoomed: boolean;
    fullscreen: boolean;
}

/**
 * Design attributes of the Chart widget for design presets: card, title, legend and grid. Never datapoints, series,
 * texts or the time range.
 */
export const CHART_DESIGN_SPEC: DesignSpec = {
    version: 1,
    groups: {
        attr_group_chart_card: true,
        attr_group_css_border_radius: true,
        attr_group_css_border: true,
        attr_group_css_outer_shadow: true,
        attr_group_css_inner_shadow: true,
        attr_group_chart_title: true,
        attr_group_chart_legend: true,
        attr_group_chart_grid: true,
        attr_group_chart_buttons: true,
        attr_group_chart_value: ['bigValueSize', 'bigValueColor'],
    },
};

/** Stable reference for the theme and design preset fields, which need the widget info they are part of */
const getChartWidgetInfo = (): RxWidgetInfo => InventwoWidgetChart.getWidgetInfo();

const num = (value: unknown, fallback: number): number => toNumber(value) ?? fallback;

export default class InventwoWidgetChart extends InventwoGeneric<ChartRxData, ChartState> {
    private plotElement: HTMLDivElement | null = null;
    private chart: Chart | null = null;
    private chartElement: HTMLElement | null = null;
    private initChart: ((element: HTMLElement) => Chart) | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private refreshTimer: ReturnType<typeof setTimeout> | null = null;
    private queryKey = '';
    private optionKey = '';
    /** Number of the newest request, older answers are dropped */
    private request = 0;
    private mounted = false;

    constructor(props: VisRxWidgetProps) {
        super(props);
        this.state = {
            ...this.state,
            loaded: [],
            start: 0,
            end: 0,
            dataVersion: 0,
            status: '',
            hidden: [],
            chartReady: false,
            selectedRange: '',
            offset: 0,
            zoomed: false,
            fullscreen: false,
        };
    }

    static getWidgetInfo(): RxWidgetInfo {
        return {
            id: CHART_TPL,
            visSet: 'vis-2-widgets-inventwo',
            visWidgetLabel: 'widget_chart',
            visName: 'widget_chart',
            visAttrs: [
                {
                    name: 'common',
                    fields: [
                        createDocsLinkField('docs/en/widgets/chart-widget.md') as any,
                        { name: 'title', type: 'text', label: 'chart_title', default: '' },
                    ],
                },
                createChartDataGroup(),
                createChartSeriesGroup(),
                createChartAxisGroup(),
                createChartLimitGroup(),
                createChartToolbarGroup(),
                createChartValueGroup(),
                {
                    name: 'attr_group_theme',
                    label: 'attr_group_theme',
                    fields: createThemeFields(getChartWidgetInfo) as any,
                },
                {
                    name: 'attr_group_design_presets',
                    label: 'attr_group_design_presets',
                    fields: [
                        { name: '', type: 'help', text: 'vis_2_widgets_inventwo_design_presets_help_generic' },
                        createDesignPresetField(getChartWidgetInfo, CHART_DESIGN_SPEC) as any,
                    ],
                },
                createChartTitleGroup(),
                createChartLegendGroup(),
                createChartGridGroup(),
                createChartButtonGroup(),
                createChartCardGroup(),
                ...createChartFrameGroups(),
            ],
            visDefaultStyle: {
                width: 500,
                height: 280,
                // otherwise vis-2 cuts off the outer shadow
                'overflow-x': 'visible',
                'overflow-y': 'visible',
            },
            visPrev: 'widgets/vis-2-widgets-inventwo/img/vis-widget-inventwo-chart.png',
        };
    }

    // Do not delete this method. It is used by vis to read the widget configuration.

    getWidgetInfo(): RxWidgetInfo {
        return InventwoWidgetChart.getWidgetInfo();
    }

    componentDidMount(): void {
        super.componentDidMount();
        this.mounted = true;
        void import('./utils/chart/echarts').then(({ init }) => {
            if (this.mounted) {
                this.initChart = element => init(element);
                this.setState({ chartReady: true });
            }
        });
        this.reloadIfChanged();
    }

    componentDidUpdate(prevProps: VisRxWidgetProps, prevState: ChartState): void {
        super.componentDidUpdate?.(prevProps, prevState as any);
        this.reloadIfChanged();
        this.appendLiveValues(prevState);
        this.drawChart();
    }

    componentWillUnmount(): void {
        this.mounted = false;
        this.clearRefresh();
        this.disposeChart();
        super.componentWillUnmount();
    }

    // ---------------------------------------------------------------- data

    private getSeriesCount(): number {
        return Math.max(1, Math.min(MAX_SERIES, Math.floor(num(this.state.rxData.seriesCount, 1))));
    }

    private getOid(index: number): string | null {
        const oid = this.state.rxData[`seriesOid${index}`];
        return this.validOid(oid ?? null) ? (oid as string) : null;
    }

    private isConsumption(index: number): boolean {
        return this.state.rxData[`seriesMode${index}`] === 'consumption';
    }

    /** The configured range or the one chosen in the widget */
    private getRange(): string {
        return this.state.selectedRange || this.state.rxData.range || '24h';
    }

    private rangeAt(now: number): { start: number; end: number } {
        return timeRange(this.getRange(), this.state.rxData.rangeHours, now, this.state.offset);
    }

    private getSeriesType(index: number): ChartSeries['type'] {
        if (this.isConsumption(index)) {
            return 'bar';
        }
        const type = this.state.rxData[`seriesType${index}`] || 'line';
        // an on/off value drawn as a slope would be wrong
        return type !== 'bar' && this.state.loaded[index - 1]?.meta.boolean ? 'step' : type;
    }

    private indices(): number[] {
        return Array.from({ length: this.getSeriesCount() }, (_, i) => i + 1);
    }

    private getQueryKey(): string {
        const { rxData } = this.state;
        return JSON.stringify([
            rxData.chartKind,
            this.getRange(),
            this.state.offset,
            rxData.rangeHours,
            rxData.consumptionInterval,
            rxData.historyInstance,
            rxData.aggregate,
            rxData.points,
            rxData.refreshSeconds,
            this.indices().map(i => [this.getOid(i), rxData[`seriesType${i}`] === 'bar', this.isConsumption(i)]),
        ]);
    }

    private reloadIfChanged(): void {
        const key = this.getQueryKey();
        if (key !== this.queryKey) {
            this.queryKey = key;
            this.setState({ status: 'loading' });
            void this.load();
        }
    }

    private clearRefresh(): void {
        if (this.refreshTimer) {
            clearTimeout(this.refreshTimer);
            this.refreshTimer = null;
        }
    }

    private async load(): Promise<void> {
        this.clearRefresh();
        const request = ++this.request;
        const { rxData } = this.state;
        const socket = this.props.context.socket;
        const { offset } = this.state;
        let { start, end } = this.rangeAt(Date.now());
        // consumption bars cover whole intervals, so the chart starts and ends with them
        const unit = bucketUnit(rxData.consumptionInterval, end - start);
        const borders = bucketBorders(start, end, unit);
        const language = I18n.getLanguage();
        const indices = this.indices();
        const oids = indices.map(i => this.getOid(i));
        let status: ChartState['status'] = '';

        const loaded = await Promise.all(
            indices.map(async (i, n): Promise<LoadedSeries | undefined> => {
                const oid = oids[n];
                if (!oid) {
                    return undefined;
                }
                const meta = await loadMeta(socket, oid, language);
                const instance = rxData.historyInstance || meta.historyInstance;
                if (!instance) {
                    status = 'no_history';
                    return { meta, points: [] };
                }
                if (rxData.chartKind === 'states') {
                    try {
                        return { meta, points: [], states: await loadStates(socket, oid, instance, start, end) };
                    } catch (error) {
                        console.warn(`[inventwo chart] Cannot read the history of ${oid}`, error);
                        status = 'error';
                        return { meta, points: [] };
                    }
                }
                if (this.isConsumption(i)) {
                    try {
                        // hours, so a year stays fast; a longer interval would not fit the local days
                        const readings = await loadCached(socket, oid, {
                            instance,
                            // the reading before the first interval is its starting point
                            start: borders[0] - 24 * 3_600_000,
                            end: borders[borders.length - 1],
                            aggregate: 'max',
                            count: 0,
                            step: 3_600_000,
                        });
                        return { meta, points: consumption(readings, borders) };
                    } catch (error) {
                        console.warn(`[inventwo chart] Cannot read the history of ${oid}`, error);
                        status = 'error';
                        return { meta, points: [] };
                    }
                }
                const bar = rxData[`seriesType${i}`] === 'bar';
                const aggregate = rxData.aggregate || 'minmax';
                try {
                    const query = {
                        instance,
                        start,
                        end,
                        // minimum and maximum per bar would be drawn as two bars
                        aggregate: bar && aggregate === 'minmax' ? 'average' : aggregate,
                        count: bar ? Math.min(48, num(rxData.points, 400)) : num(rxData.points, 400),
                    };
                    // long ranges take long to read, so their intervals are kept
                    const points =
                        !bar && aggregate !== 'none' && end - start >= 2 * 86_400_000
                            ? await loadCached(socket, oid, {
                                  ...query,
                                  step: intervalWidth(end - start, query.count),
                              })
                            : await loadPoints(socket, oid, query);
                    return { meta, points };
                } catch (error) {
                    console.warn(`[inventwo chart] Cannot read the history of ${oid}`, error);
                    status = 'error';
                    return { meta, points: [] };
                }
            }),
        );

        if (!this.mounted || request !== this.request) {
            return;
        }
        if (indices.some((i, n) => oids[n] && this.isConsumption(i))) {
            start = Math.min(start, borders[0]);
            end = Math.max(end, borders[borders.length - 1]);
        }
        this.setState(state => ({ loaded, start, end, status, dataVersion: state.dataVersion + 1 }));
        const seconds = num(rxData.refreshSeconds, 60);
        // a past period does not change any more
        if (seconds > 0 && !offset && oids.some(Boolean)) {
            this.refreshTimer = setTimeout(() => void this.load(), Math.max(5, seconds) * 1000);
        }
    }

    /** Appends values that arrived since the last update, so the lines follow without reading the history again */
    private appendLiveValues(prevState: ChartState): void {
        const { loaded, values } = this.state;
        if (this.state.rxData.liveUpdate === false || this.state.offset || prevState.values === values) {
            return;
        }
        const now = Date.now();
        // the current range: it moves on with the time, and a calendar period starts anew at its end
        const range = this.rangeAt(now);
        let changed = false;
        const next = loaded.map((series, n) => {
            const oid = this.getOid(n + 1);
            if (!series || !oid || this.getSeriesType(n + 1) === 'bar') {
                return series;
            }
            const ts = Number(values[`${oid}.ts`]) || now;
            if (this.state.rxData.chartKind === 'states') {
                const state = valueKey(values[`${oid}.val`]);
                const previousState = series.states?.[series.states.length - 1];
                if (
                    state === null ||
                    !series.states ||
                    state === previousState?.[1] ||
                    ts <= (previousState?.[0] ?? 0)
                ) {
                    return series;
                }
                changed = true;
                return { ...series, states: [...series.states, [ts, state] as StatePoint] };
            }
            const value = toNumber(values[`${oid}.val`]);
            const last = series.points[series.points.length - 1];
            const previous = toNumber(prevState.values?.[`${oid}.val`]);
            // a past period like yesterday gets no new values
            if (value === null || value === previous || (last && ts <= last[0]) || ts > Math.max(now, range.end)) {
                return series;
            }
            changed = true;
            // one point outside the range keeps the line attached to the left edge
            const first = series.points.findIndex(point => point[0] >= range.start);
            const kept = first < 0 ? series.points.slice(-1) : series.points.slice(Math.max(0, first - 1));
            return { ...series, points: [...kept, [ts, value] as Point] };
        });
        if (changed) {
            this.setState(state => ({
                loaded: next,
                start: range.start,
                end: range.end,
                dataVersion: state.dataVersion + 1,
            }));
        }
    }

    // ---------------------------------------------------------------- chart

    private getDecimals(): number {
        return Math.max(0, Math.min(6, Math.floor(num(this.state.rxData.decimals, 1))));
    }

    private formatNumber = (value: number | null): string => {
        if (value === null) {
            return '–';
        }
        return value.toLocaleString(I18n.getLanguage(), { maximumFractionDigits: this.getDecimals() });
    };

    private formatTime = (ts: number): string =>
        new Date(ts).toLocaleString(I18n.getLanguage(), {
            day: '2-digit',
            month: '2-digit',
            year: this.getTimeRange().end - this.getTimeRange().start > 8760 * 3_600_000 ? 'numeric' : undefined,
            hour: '2-digit',
            minute: '2-digit',
        });

    private style(fromName: string, group: string): Record<string, any> {
        return this.getStyle(fromName, this.groupAttrs[group]);
    }

    /** Example data, so the look can be set up in the editor before datapoints are assigned */
    private getExample(index: number): LoadedSeries {
        const { start, end } = this.getTimeRange();
        const span = end - start;
        const points: Point[] = [];
        for (let i = 0; i <= 96; i++) {
            const value = 20 + index * 6 + Math.sin(i / 7 + index) * 4 + Math.sin(i / 2.3 + index * 2) * 1.2;
            points.push([start + (span * i) / 96, Math.round(value * 10) / 10]);
        }
        return {
            meta: {
                name: `${I18n.t(`${InventwoWidgetChart.getI18nPrefix()}chart_example`)} ${index}`,
                unit: '',
                boolean: false,
                historyInstance: '',
            },
            points,
            states: points.map(([ts], i) => [ts, Math.sin(i / 7 + index * 2) > 0 ? '1' : '0'] as StatePoint),
        };
    }

    private getTimeRange(): { start: number; end: number } {
        const { start, end } = this.state;
        if (end) {
            return { start, end };
        }
        // full minutes, so the example data does not change with every render
        const now = Math.floor(Date.now() / 60_000) * 60_000;
        return this.rangeAt(now);
    }

    private buildSeries(context: Element): (ChartSeries & { index: number; css: string })[] {
        const { rxData, loaded } = this.state;
        const accent = themeStore.resolve(rxData.designTheme)?.tokens.accent as string | undefined;
        const indices = this.indices();
        const example = this.props.editMode && !indices.some(i => this.getOid(i));
        const units: string[] = [];
        const series: (ChartSeries & { index: number; css: string })[] = [];
        for (const i of indices) {
            const data = example ? this.getExample(i) : loaded[i - 1];
            if (!data) {
                continue;
            }
            const unit = rxData[`seriesUnit${i}`] || data.meta.unit;
            // automatic: the first unit on the left axis, every other unit on the right one
            if (!units.includes(unit)) {
                units.push(unit);
            }
            const axis = rxData[`seriesAxis${i}`];
            const own = rxData[`seriesColor${i}`];
            const color = parseColor(own, context) ??
                parseColor(defaultSeriesColor(i - 1, accent, context), context) ?? { solid: '#4fa3f7' };
            series.push({
                index: i,
                css: own || color.solid,
                name: rxData[`seriesName${i}`] || data.meta.name,
                unit,
                texts: valueTexts(rxData[`seriesTexts${i}`], data.meta.states),
                color,
                type: this.getSeriesType(i),
                width: num(rxData[`seriesWidth${i}`], 2),
                fill: this.isTrue(rxData[`seriesFill${i}`] ?? true),
                fillOpacity: Math.max(0, Math.min(100, num(rxData[`seriesFillOpacity${i}`], 35))) / 100,
                fillSolid: rxData[`seriesFillStyle${i}`] === 'solid',
                axis: axis === 'left' || axis === 'right' ? axis : units.indexOf(unit) === 0 ? 'left' : 'right',
                points: data.points,
                minMax: this.isTrue(rxData[`seriesMinMax${i}`]),
                above: this.threshold(rxData[`seriesAboveValue${i}`], rxData[`seriesAboveColor${i}`], context),
                below: this.threshold(rxData[`seriesBelowValue${i}`], rxData[`seriesBelowColor${i}`], context),
            });
        }
        return series;
    }

    private threshold(value: unknown, color: string | undefined, context: Element): ChartSeries['above'] {
        const limit = toNumber(value);
        const parsed = parseColor(color, context);
        return limit === null || !parsed ? null : { value: limit, color: parsed.solid };
    }

    private getLimits(context: Element): ChartLimit[] {
        const { rxData } = this.state;
        const count = Math.max(0, Math.min(MAX_LIMITS, Math.floor(num(rxData.limitCount, 0))));
        const limits: ChartLimit[] = [];
        for (let i = 1; i <= count; i++) {
            const value = toNumber(rxData[`limitValue${i}`]);
            if (value === null) {
                continue;
            }
            limits.push({
                value,
                to: toNumber(rxData[`limitTo${i}`]),
                color: parseColor(rxData[`limitColor${i}`] || 'rgb(240,90,90)', context)?.solid ?? '#f05a5a',
                label: rxData[`limitLabel${i}`] || '',
                style: rxData[`limitStyle${i}`] || 'dashed',
                axis: rxData[`limitAxis${i}`] === 'right' ? 'right' : 'left',
            });
        }
        return limits;
    }

    private getChartStyle(context: Element): ChartStyle {
        const grid = this.style('gridStyleFromWidget', 'attr_group_chart_grid');
        const border = this.style('borderStyleFromWidget', 'attr_group_css_border');
        const color = (value: string | undefined, fallback: string): string =>
            parseColor(value, context)?.solid ?? fallback;
        const textColor = getComputedStyle(context).color;
        return {
            fontFamily: getComputedStyle(context).fontFamily,
            showXAxis: this.isTrue(grid.showXAxis ?? true),
            showYAxis: this.isTrue(grid.showYAxis ?? true),
            showGridX: this.isTrue(grid.showGridX),
            showGridY: this.isTrue(grid.showGridY ?? true),
            gridColor: color(grid.gridColor, withAlpha(textColor, 0.15)),
            gridLineStyle: grid.gridLineStyle || 'solid',
            axisColor: color(grid.axisColor, textColor),
            axisSize: num(grid.axisSize, 11),
            showTooltip: this.isTrue(grid.showTooltip ?? true) && !this.props.editMode,
            tooltipBackground: color(grid.tooltipBackground, '#23272f'),
            tooltipTextColor: color(grid.tooltipTextColor, '#eceef2'),
            tooltipBorderColor: color(border.borderColor, 'transparent'),
            zoom: this.isTrue(this.state.rxData.allowZoom) && !this.props.editMode,
        };
    }

    private disposeChart(): void {
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        this.chart?.dispose();
        this.chart = null;
        this.chartElement = null;
        this.optionKey = '';
    }

    private drawChart(): void {
        const element = this.plotElement;
        if (element !== this.chartElement) {
            this.disposeChart();
        }
        if (!element || !this.initChart) {
            return;
        }
        if (!this.chart) {
            this.chart = this.initChart(element);
            this.chartElement = element;
            this.chart.on('datazoom', () => {
                if (!this.state.zoomed) {
                    this.setState({ zoomed: true });
                }
            });
            if (typeof ResizeObserver !== 'undefined') {
                this.resizeObserver = new ResizeObserver(() => {
                    this.chart?.resize();
                });
                this.resizeObserver.observe(element);
            }
        }
        const { rxData, hidden, dataVersion } = this.state;
        const series = this.buildSeries(element).filter(s => !hidden.includes(s.index));
        const style = this.getChartStyle(element);
        const bound = (value: unknown): number | null => toNumber(value);
        const scale = {
            ...this.getTimeRange(),
            yMin: bound(rxData.yMin),
            yMax: bound(rxData.yMax),
            y2Min: bound(rxData.y2Min),
            y2Max: bound(rxData.y2Max),
            fromZero: this.isTrue(rxData.yFromZero),
            minStep: 10 ** -this.getDecimals(),
        };
        if (rxData.chartKind === 'states') {
            this.drawStates(element, series, style, scale);
            return;
        }
        const limits = this.getLimits(element);
        // setting the option again would close an open tooltip, so only changes are applied
        const key = JSON.stringify([
            dataVersion,
            style,
            scale,
            rxData.decimals,
            limits,
            series.map(({ points, ...rest }) => [rest, points.length]),
        ]);
        if (key === this.optionKey) {
            return;
        }
        this.optionKey = key;
        const format = { value: this.formatNumber, time: this.formatTime };
        this.chart.setOption(buildOption(series, style, scale, format, limits), {
            replaceMerge: ['series', 'yAxis', 'visualMap'],
        });
    }

    /** Stretches of equal values of one series with their texts and colors */
    private getLane(series: ChartSeries & { index: number }, context: Element): StateLane {
        const example = this.props.editMode && !this.indices().some(i => this.getOid(i));
        const data = example ? this.getExample(series.index) : this.state.loaded[series.index - 1];
        const { start, end } = this.getTimeRange();
        const known: string[] = [];
        return {
            name: series.name,
            segments: segments(data?.states ?? [], start, Math.min(end, Date.now())).map(segment => {
                const own = series.texts[segment.value];
                if (!known.includes(segment.value)) {
                    known.push(segment.value);
                }
                // on and off in the color of the series, other states in further colors
                const fallback =
                    segment.value === '1'
                        ? series.color.solid
                        : segment.value === '0'
                          ? withAlpha(series.color.solid, 0.25)
                          : (parseColor(
                                defaultSeriesColor(known.indexOf(segment.value) + 1, series.color.solid, context),
                                context,
                            )?.solid ?? series.color.solid);
                return {
                    ...segment,
                    text: own?.text ?? segment.value,
                    color: parseColor(own?.color, context)?.solid ?? fallback,
                };
            }),
        };
    }

    private drawStates(
        context: Element,
        series: (ChartSeries & { index: number })[],
        style: ChartStyle,
        range: { start: number; end: number },
    ): void {
        const lanes = series.map(s => this.getLane(s, context));
        const key = JSON.stringify(['states', this.state.dataVersion, style, range.start, range.end, lanes]);
        if (key === this.optionKey) {
            return;
        }
        this.optionKey = key;
        this.chart!.setOption(
            buildStateOption(lanes, style, range, { time: this.formatTime, duration: this.t('chart_duration') }),
            { replaceMerge: ['series', 'xAxis', 'yAxis', 'visualMap'] },
        );
    }

    /** Current state of a series of the timeline */
    private currentState(series: ChartSeries & { index: number }): string {
        const oid = this.getOid(series.index);
        const points = this.state.loaded[series.index - 1]?.states;
        const value = valueKey(oid ? this.getValue(oid) : null) ?? points?.[points.length - 1]?.[1] ?? null;
        return value === null ? '–' : (series.texts[value]?.text ?? value);
    }

    // ---------------------------------------------------------------- render

    private toggleSeries = (index: number): void => {
        if (this.props.editMode) {
            return;
        }
        this.setState(({ hidden }) => ({
            hidden: hidden.includes(index) ? hidden.filter(i => i !== index) : [...hidden, index],
        }));
    };

    /** The plot moves between the card and the fullscreen dialog */
    private setPlotElement = (element: HTMLDivElement | null): void => {
        if (element === this.plotElement) {
            return;
        }
        this.plotElement = element;
        if (element && this.mounted) {
            // draws the chart and the legend, which need the element
            this.forceUpdate();
        }
    };

    private resetZoom = (): void => {
        this.chart?.dispatchAction({ type: 'dataZoom', start: 0, end: 100 });
        this.setState({ zoomed: false });
    };

    private selectRange(selectedRange: string): void {
        this.resetZoom();
        this.setState({ selectedRange, offset: 0 });
    }

    private page(step: number): void {
        this.resetZoom();
        this.setState(({ offset }) => ({ offset: Math.max(0, offset + step) }));
    }

    private t(key: string): string {
        return I18n.t(`${InventwoWidgetChart.getI18nPrefix()}${key}`);
    }

    private renderToolbar(): React.JSX.Element | null {
        const { rxData, offset, zoomed, fullscreen } = this.state;
        const buttons = this.style('buttonsStyleFromWidget', 'attr_group_chart_buttons');
        const ranges = this.isTrue(rxData.showRangeButtons)
            ? RANGE_BUTTONS.filter(([, field, shown]) => this.isTrue(rxData[field as `button${string}`] ?? shown)).map(
                  ([range]) => ({ range, label: this.t(`chart_button_${range}`) }),
              )
            : [];
        const paging = this.isTrue(rxData.showPaging);
        const full = this.isTrue(rxData.showFullscreen) || fullscreen;
        if (!ranges.length && !paging && !full && !zoomed) {
            return null;
        }
        const { start, end } = this.getTimeRange();
        const date = (ts: number): string =>
            new Date(ts).toLocaleDateString(
                I18n.getLanguage(),
                end - start > 300 * 86_400_000
                    ? { month: '2-digit', year: '2-digit' }
                    : { day: '2-digit', month: '2-digit' },
            );
        // the end of a period belongs to the next one
        const first = date(start);
        const last = date(end - 1);
        return (
            <ChartToolbar
                ranges={ranges}
                activeRange={this.getRange()}
                onRange={range => this.selectRange(range)}
                paging={
                    paging
                        ? {
                              label: first === last ? first : `${first} – ${last}`,
                              canForward: offset > 0,
                              onBack: () => this.page(1),
                              onForward: () => this.page(-1),
                          }
                        : null
                }
                onResetZoom={zoomed ? this.resetZoom : null}
                fullscreen={
                    full && !this.props.editMode
                        ? { active: fullscreen, onToggle: () => this.setState({ fullscreen: !fullscreen }) }
                        : null
                }
                color={buttons.buttonColor || 'rgba(236,238,242,0.65)'}
                activeColor={buttons.buttonActiveColor || 'rgb(79,163,247)'}
                size={num(buttons.buttonSize, 12)}
                titles={{
                    back: this.t('chart_page_back'),
                    forward: this.t('chart_page_forward'),
                    resetZoom: this.t('chart_reset_zoom'),
                    fullscreen: this.t('chart_fullscreen'),
                    close: this.t('chart_close'),
                }}
            />
        );
    }

    private renderBigValue(context: Element | null): React.JSX.Element | null {
        const { rxData, start } = this.state;
        if (!this.isTrue(rxData.showBigValue) || !context) {
            return null;
        }
        const index = Math.floor(num(rxData.bigValueSeries, 1));
        const series = this.buildSeries(context).find(s => s.index === index);
        if (!series) {
            return null;
        }
        const oid = this.getOid(index);
        const live = oid && !this.isConsumption(index) && !this.state.offset ? toNumber(this.getValue(oid)) : null;
        const from = start || this.getTimeRange().start;
        const mode = rxData.bigValueMode || 'current';
        const value = statistics(series.points, from, live)[mode];
        // an average or a sum of texts would be meaningless
        const own =
            value === null || mode === 'avg' || mode === 'sum' ? undefined : series.texts[valueKey(value) ?? '']?.text;
        return (
            <Box
                sx={{
                    marginLeft: 'auto',
                    whiteSpace: 'nowrap',
                    fontWeight: 700,
                    lineHeight: 1.1,
                    fontSize: `${num(rxData.bigValueSize, 26)}px`,
                    color: rxData.bigValueColor || series.color.solid,
                }}
            >
                {rxData.chartKind === 'states' ? (
                    this.currentState(series)
                ) : own !== undefined ? (
                    own
                ) : (
                    <>
                        {this.formatNumber(value)}
                        {value !== null && series.unit && <span style={{ fontSize: '0.6em' }}> {series.unit}</span>}
                    </>
                )}
            </Box>
        );
    }

    private renderLegend(context: Element | null): React.JSX.Element | null {
        const legend = this.style('legendStyleFromWidget', 'attr_group_chart_legend');
        if (legend.legendPosition === 'none' || !context) {
            return null;
        }
        const { start } = this.getTimeRange();
        const { rxData } = this.state;
        const entries: LegendEntry[] = this.buildSeries(context).map(series => {
            const oid = this.getOid(series.index);
            return {
                index: series.index,
                name: series.name,
                unit: series.unit,
                // the marker of a state row has the color of its "on" state
                color: (rxData.chartKind === 'states' && series.texts['1']?.color) || series.css,
                hidden: this.state.hidden.includes(series.index),
                stats: statistics(series.points, start, oid ? toNumber(this.getValue(oid)) : null),
                texts: series.texts,
                state: rxData.chartKind === 'states' ? this.currentState(series) : undefined,
            };
        });
        const columns = (
            [
                ['current', 'legendCurrent', 'chart_stat_current'],
                ['min', 'legendMin', 'chart_stat_min'],
                ['max', 'legendMax', 'chart_stat_max'],
                ['avg', 'legendAvg', 'chart_stat_avg'],
                ['sum', 'legendSum', 'chart_stat_sum'],
            ] as [StatKey, string, string][]
        )
            .filter(([, field]) => this.isTrue(legend[field]))
            .map(([key, , label]) => ({ key, label: I18n.t(`${InventwoWidgetChart.getI18nPrefix()}${label}`) }));
        return (
            <ChartLegend
                entries={entries}
                mode={legend.legendMode === 'table' && rxData.chartKind !== 'states' ? 'table' : 'list'}
                vertical={legend.legendPosition === 'right'}
                showValue={this.isTrue(legend.legendValue ?? true)}
                columns={columns}
                color={legend.legendColor}
                size={num(legend.legendSize, 12)}
                lineColor={this.style('gridStyleFromWidget', 'attr_group_chart_grid').gridColor}
                format={this.formatNumber}
                onToggle={this.toggleSeries}
            />
        );
    }

    renderWidgetBody(props: RxRenderWidgetProps): React.JSX.Element {
        super.renderWidgetBody(props);

        const { rxData, rxStyle, status } = this.state;
        const card = this.style('cardFromWidget', 'attr_group_chart_card');
        const title = this.style('titleStyleFromWidget', 'attr_group_chart_title');
        const legend = this.style('legendStyleFromWidget', 'attr_group_chart_legend');
        const css = cardCss(
            this.style('borderStyleFromWidget', 'attr_group_css_border'),
            this.style('borderRadiusStyleFromWidget', 'attr_group_css_border_radius'),
            this.style('outerShadowStyleFromWidget', 'attr_group_css_outer_shadow'),
            this.style('innerShadowStyleFromWidget', 'attr_group_css_inner_shadow'),
        );
        const gap = `${num(card.contentGap, 6)}px`;
        const position = legend.legendPosition || 'top';
        // the legend needs the element of the chart to resolve CSS variables of the colors
        const legendElement = this.renderLegend(this.plotElement);
        const bigValue = this.renderBigValue(this.plotElement);
        const hasData = this.state.loaded.some(series => series?.points.length || series?.states?.length);
        const noDatapoint = !this.indices().some(i => this.getOid(i));
        const message = noDatapoint
            ? this.props.editMode
                ? ''
                : 'chart_no_datapoint'
            : status === 'no_history'
              ? 'chart_no_history'
              : status === 'error'
                ? 'chart_error'
                : hasData
                  ? ''
                  : status === 'loading'
                    ? 'chart_loading'
                    : 'chart_no_data';

        const content = (
            <Box
                sx={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    gap,
                    padding: `${num(card.framePadding, 10)}px`,
                    background: card.frameBackground,
                    fontFamily: rxStyle!['font-family'],
                    textAlign: 'left',
                    ...css,
                }}
            >
                {(rxData.title || bigValue) && (
                    <Box sx={{ flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {rxData.title && (
                            <Box
                                sx={{
                                    flex: '1 1 0',
                                    minWidth: 0,
                                    fontSize: `${num(title.titleSize, 15)}px`,
                                    color: title.titleColor,
                                    textAlign: title.titleAlign || 'left',
                                    fontWeight: 600,
                                    lineHeight: 1.25,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                }}
                            >
                                {rxData.title}
                            </Box>
                        )}
                        {bigValue}
                    </Box>
                )}
                {this.renderToolbar()}
                <Box
                    sx={{
                        flex: '1 1 0',
                        minHeight: 0,
                        display: 'flex',
                        flexDirection: position === 'right' ? 'row' : 'column',
                        gap,
                    }}
                >
                    {position === 'top' && legendElement}
                    <Box sx={{ flex: '1 1 0', minWidth: 0, minHeight: 0, position: 'relative' }}>
                        <div
                            ref={this.setPlotElement}
                            style={{
                                position: 'absolute',
                                inset: 0,
                                // the editor needs the clicks to select and move the widget
                                pointerEvents: this.props.editMode ? 'none' : 'auto',
                            }}
                        />
                        {message && (
                            <Box
                                sx={{
                                    position: 'absolute',
                                    inset: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    textAlign: 'center',
                                    fontSize: 13,
                                    opacity: 0.6,
                                    pointerEvents: 'none',
                                }}
                            >
                                {I18n.t(`${InventwoWidgetChart.getI18nPrefix()}${message}`)}
                            </Box>
                        )}
                    </Box>
                    {(position === 'bottom' || position === 'right') && legendElement}
                </Box>
            </Box>
        );

        if (!this.state.fullscreen || this.props.editMode) {
            return content;
        }
        return (
            <Dialog
                open
                fullScreen
                onClose={() => this.setState({ fullscreen: false })}
                slotProps={{ paper: { sx: { background: 'rgb(18,19,23)', padding: '12px' } } }}
            >
                {content}
            </Dialog>
        );
    }
}

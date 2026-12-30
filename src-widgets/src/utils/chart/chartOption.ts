/** Builds the ECharts option of the Chart widget */
import { withAlpha, type ParsedColor } from './chartColors';
import { valueAt, type Point } from './chartData';
import { valueKey, type ValueTexts } from './chartStates';

export interface ChartSeries {
    name: string;
    unit: string;
    /** Texts shown instead of single values */
    texts: ValueTexts;
    color: ParsedColor;
    type: 'line' | 'smooth' | 'step' | 'bar';
    width: number;
    fill: boolean;
    /** 0..1 */
    fillOpacity: number;
    /** Fill with one opacity everywhere instead of fading out downwards */
    fillSolid: boolean;
    axis: 'left' | 'right';
    points: Point[];
    /** Mark the highest and lowest value */
    minMax: boolean;
    /** Parts of the line above or below a value get another color */
    above: { value: number; color: string } | null;
    below: { value: number; color: string } | null;
}

export interface ChartLimit {
    value: number;
    /** A second value makes a band instead of a line */
    to: number | null;
    color: string;
    label: string;
    style: 'solid' | 'dashed' | 'dotted';
    axis: 'left' | 'right';
}

export interface ChartStyle {
    fontFamily: string;
    showXAxis: boolean;
    showYAxis: boolean;
    showGridX: boolean;
    showGridY: boolean;
    gridColor: string;
    gridLineStyle: 'solid' | 'dashed' | 'dotted';
    axisColor: string;
    axisSize: number;
    showTooltip: boolean;
    tooltipBackground: string;
    tooltipTextColor: string;
    tooltipBorderColor: string;
    zoom: boolean;
}

export interface ChartScale {
    start: number;
    end: number;
    yMin: number | null;
    yMax: number | null;
    y2Min: number | null;
    y2Max: number | null;
    fromZero: boolean;
    /** Smallest step between two value labels; a smaller one would repeat the rounded number */
    minStep: number;
}

export interface ChartFormat {
    value: (value: number | null) => string;
    time: (ts: number) => string;
}

/** Distance of the value labels from their axis */
const LABEL_MARGIN = 8;

const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);

const echartsColor = (color: ParsedColor): any =>
    color.gradient
        ? {
              type: 'linear',
              x: color.gradient.x,
              y: color.gradient.y,
              x2: color.gradient.x2,
              y2: color.gradient.y2,
              colorStops: color.gradient.stops,
          }
        : color.solid;

/** From the color with opacity `top` down to opacity `bottom`, e.g. for the area below a line */
const fading = (color: string, top: number, bottom = 0): any => ({
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
        { offset: 0, color: withAlpha(color, top) },
        { offset: 1, color: withAlpha(color, bottom) },
    ],
});

export function buildOption(
    series: ChartSeries[],
    style: ChartStyle,
    scale: ChartScale,
    format: ChartFormat,
    limits: ChartLimit[] = [],
): Record<string, unknown> {
    const text = { color: style.axisColor, fontSize: style.axisSize, fontFamily: style.fontFamily };
    const gridLine = (show: boolean): Record<string, unknown> => ({
        show,
        lineStyle: { color: style.gridColor, type: style.gridLineStyle },
    });

    const sides = (['left', 'right'] as const).filter(side => series.some(s => s.axis === side));
    if (!sides.length) {
        sides.push('left');
    }
    const yAxis = sides.map((side, i) => {
        const own = series.filter(s => s.axis === side);
        const units = [...new Set(own.map(s => s.unit).filter(Boolean))];
        const min = side === 'left' ? scale.yMin : scale.y2Min;
        const max = side === 'left' ? scale.yMax : scale.y2Max;
        const zero = scale.fromZero || own.some(s => s.type === 'bar');
        // the axis has to reach the limits, otherwise they would be outside the chart
        const ownLimits = limits.filter(limit => limit.axis === side).flatMap(l => [l.value, l.to ?? l.value]);
        const lowest = Math.min(...ownLimits);
        const highest = Math.max(...ownLimits);
        const digits = (value: number): number => 10 ** Math.floor(Math.log10(Math.abs(value) || 1));
        const lower = (extent: { min: number }): number | undefined =>
            ownLimits.length && lowest < extent.min ? Math.floor(lowest / digits(lowest)) * digits(lowest) : undefined;
        const upper = (extent: { max: number }): number | undefined =>
            ownLimits.length && highest > extent.max
                ? Math.ceil(highest / digits(highest)) * digits(highest)
                : undefined;
        return {
            type: 'value',
            position: side,
            show: style.showYAxis,
            name: units.join(' / '),
            // the unit sits in its own line above the values, aligned like them
            nameTextStyle: {
                ...text,
                align: side === 'left' ? 'right' : 'left',
                padding: side === 'left' ? [0, LABEL_MARGIN, 0, 0] : [0, 0, 0, LABEL_MARGIN],
            },
            nameGap: 15,
            // without this the axis would always start at zero
            scale: !zero,
            minInterval: scale.minStep,
            min: min ?? lower,
            max: max ?? upper,
            axisLabel: {
                ...text,
                margin: LABEL_MARGIN,
                hideOverlap: true,
                formatter: (value: number) => format.value(value),
            },
            // only the first axis draws grid lines, the ones of two axes would not match
            splitLine: gridLine(style.showGridY && i === 0),
        };
    });
    const hasUnit = yAxis.some(axis => axis.name);

    // lines and bands belong to the first series of their axis
    const marks = (s: ChartSeries, i: number): Record<string, unknown> => {
        if (series.findIndex(other => other.axis === s.axis) !== i) {
            return {};
        }
        const own = limits.filter(limit => limit.axis === s.axis);
        const label = (limit: ChartLimit, position: string): Record<string, unknown> => ({
            show: !!limit.label,
            position,
            formatter: () => limit.label,
            color: limit.color,
            fontSize: style.axisSize,
            fontFamily: style.fontFamily,
        });
        return {
            markLine: {
                silent: true,
                symbol: 'none',
                data: own
                    .filter(limit => limit.to === null)
                    .map(limit => ({
                        yAxis: limit.value,
                        lineStyle: { color: limit.color, type: limit.style, width: 1.5 },
                        label: label(limit, 'insideEndTop'),
                    })),
            },
            markArea: {
                silent: true,
                data: own
                    .filter(limit => limit.to !== null)
                    .map(limit => [
                        {
                            yAxis: limit.value,
                            itemStyle: { color: withAlpha(limit.color, 0.16) },
                            label: label(limit, 'insideTopRight'),
                        },
                        { yAxis: limit.to },
                    ]),
            },
        };
    };
    const minMax = (s: ChartSeries): Record<string, unknown> => ({
        markPoint: {
            silent: true,
            symbol: 'circle',
            symbolSize: 7,
            itemStyle: { color: s.color.solid },
            data: s.minMax
                ? (['max', 'min'] as const).map(type => ({
                      type,
                      label: {
                          position: type === 'max' ? 'top' : 'bottom',
                          color: s.color.solid,
                          fontSize: style.axisSize,
                          fontWeight: 600,
                          fontFamily: style.fontFamily,
                          formatter: (point: { value: number }) => format.value(Number(point.value)),
                      },
                  }))
                : [],
        },
    });
    // ECharts needs closed intervals: with open ones it cannot build the gradient of the line and crashes
    const FAR = 1e15;
    const visualMap = series.flatMap((s, seriesIndex) => {
        if (!s.above && !s.below) {
            return [];
        }
        const base = s.color.solid;
        const low = s.below?.value ?? s.above!.value;
        const high = Math.max(low, s.above?.value ?? low);
        return [
            {
                type: 'piecewise',
                show: false,
                seriesIndex,
                dimension: 1,
                pieces: [
                    { gte: -FAR, lt: low, color: s.below?.color ?? base },
                    ...(high > low ? [{ gte: low, lte: high, color: base }] : []),
                    { gt: high, lte: FAR, color: s.above?.color ?? base },
                ],
                outOfRange: { color: base },
            },
        ];
    });

    return {
        visualMap,
        dataZoom: [{ id: 'zoom', type: 'inside', filterMode: 'none', disabled: !style.zoom }],
        animation: false,
        textStyle: { fontFamily: style.fontFamily },
        grid: {
            left: 4,
            right: 8,
            // the outer bounds include the unit above the axis, so no room has to be reserved for it here
            top: style.showYAxis && hasUnit ? 4 : 8,
            bottom: 4,
            outerBoundsMode: 'same',
            outerBoundsContain: 'all',
        },
        xAxis: {
            type: 'time',
            min: scale.start,
            max: scale.end,
            show: style.showXAxis,
            axisLine: { lineStyle: { color: style.gridColor } },
            axisTick: { show: false },
            splitLine: gridLine(style.showGridX),
            axisLabel: {
                ...text,
                hideOverlap: true,
                formatter: {
                    year: '{yyyy}',
                    month: '{dd}.{MM}.',
                    day: '{dd}.{MM}.',
                    hour: '{HH}:{mm}',
                    minute: '{HH}:{mm}',
                    second: '{HH}:{mm}:{ss}',
                },
            },
        },
        yAxis,
        tooltip: {
            show: style.showTooltip,
            trigger: 'axis',
            confine: true,
            // low enough that a tooltip left open does not lie above a fullscreen chart
            extraCssText: 'z-index:10',
            backgroundColor: style.tooltipBackground,
            borderColor: style.tooltipBorderColor,
            textStyle: { color: style.tooltipTextColor, fontFamily: style.fontFamily, fontSize: style.axisSize + 1 },
            axisPointer: { type: 'line', lineStyle: { color: style.axisColor, type: 'dashed' } },
            // the series have different timestamps, so the values are looked up for the pointed time
            formatter: (params: { axisValue?: number }[]) => {
                const ts = Number(params[0]?.axisValue);
                const rows = series.map(s => {
                    const value = valueAt(s.points, ts);
                    const own = value === null ? undefined : s.texts[valueKey(value) ?? '']?.text;
                    const unit = value === null || !s.unit ? '' : ` ${escapeHtml(s.unit)}`;
                    return (
                        `<div style="display:flex;align-items:center;gap:6px">` +
                        `<span style="width:8px;height:8px;border-radius:50%;background:${s.color.solid}"></span>` +
                        `<span style="flex:1">${escapeHtml(s.name)}</span>` +
                        `<b style="margin-left:10px">${own !== undefined ? escapeHtml(own) : format.value(value) + unit}</b></div>`
                    );
                });
                return `<div style="margin-bottom:2px">${format.time(ts)}</div>${rows.join('')}`;
            },
        },
        series: series.map((s, seriesIndex) => {
            // an own color of the series would override the colors of the thresholds
            const mapped = !!(s.above || s.below);
            const extras = { ...marks(s, seriesIndex), ...minMax(s) };
            const yAxisIndex = Math.max(0, sides.indexOf(s.axis));
            const color = echartsColor(s.color);
            if (s.type === 'bar') {
                return {
                    type: 'bar',
                    name: s.name,
                    yAxisIndex,
                    data: s.points,
                    barMaxWidth: 40,
                    // thousands of bars, e.g. the hours of a year
                    large: s.points.length > 1000,
                    largeThreshold: 1000,
                    ...extras,
                    itemStyle: {
                        // the stronger the gradient, the more the bars fade out downwards
                        ...(mapped
                            ? {}
                            : {
                                  color:
                                      s.points.length > 1000
                                          ? s.color.solid
                                          : s.fill && !s.fillSolid
                                            ? fading(s.color.solid, 1, 1 - s.fillOpacity)
                                            : color,
                              }),
                        borderRadius: [2, 2, 0, 0],
                    },
                };
            }
            return {
                type: 'line',
                name: s.name,
                yAxisIndex,
                data: s.points,
                smooth: s.type === 'smooth',
                // smoothing must not overshoot the recorded values
                smoothMonotone: s.type === 'smooth' ? 'x' : undefined,
                step: s.type === 'step' ? 'end' : false,
                showSymbol: false,
                connectNulls: false,
                // draws only the extremes of each pixel column if there are more points than pixels
                sampling: s.type === 'step' ? undefined : 'minmax',
                ...extras,
                lineStyle: mapped ? { width: s.width } : { color, width: s.width },
                itemStyle: mapped ? {} : { color: s.color.solid },
                areaStyle: !s.fill
                    ? undefined
                    : s.fillSolid
                      ? { color, opacity: s.fillOpacity }
                      : { color: fading(s.color.solid, s.fillOpacity), opacity: 1 },
                emphasis: { disabled: true },
            };
        }),
    };
}

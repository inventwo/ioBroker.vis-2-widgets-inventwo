/** Texts of single values and the state timeline of the Chart widget */
import type { Connection } from '@iobroker/gui-components';

import type { ChartStyle } from './chartOption';

export interface ValueText {
    text: string;
    /** CSS color of this state in the timeline */
    color?: string;
}

export type ValueTexts = Record<string, ValueText>;

/** Time and value as text; null marks a gap */
export type StatePoint = [number, string | null];

export interface Segment {
    from: number;
    to: number;
    value: string;
}

/** Booleans are recorded as true/false by one adapter and as 1/0 by another */
export function valueKey(value: unknown): string | null {
    if (value === null || value === undefined || value === '') {
        return null;
    }
    const text = typeof value === 'string' ? value : JSON.stringify(value);
    return text === 'true' ? '1' : text === 'false' ? '0' : text;
}

/** A row of the table in the editor */
export interface ValueTextRow {
    value: string;
    text: string;
    color?: string;
}

/** Texts per value from the editor table; values without a row get the text of the object */
export function valueTexts(rows: ValueTextRow[] | undefined, states: Record<string, string> | undefined): ValueTexts {
    const texts: ValueTexts = {};
    for (const [value, text] of Object.entries(states ?? {})) {
        texts[valueKey(value) ?? ''] = { text };
    }
    for (const row of Array.isArray(rows) ? rows : []) {
        const value = valueKey(row.value?.trim());
        if (value !== null) {
            texts[value] = { text: row.text?.trim() || texts[value]?.text || value, color: row.color || undefined };
        }
    }
    return texts;
}

/** All recorded values of the range and the one that was valid at its start */
export async function loadStates(
    socket: Connection,
    oid: string,
    instance: string,
    start: number,
    end: number,
): Promise<StatePoint[]> {
    const read = async (options: Record<string, unknown>): Promise<StatePoint[]> => {
        const result = await socket.getHistory(oid, {
            instance,
            aggregate: 'none',
            returnNewestEntries: true,
            from: false,
            ack: false,
            q: false,
            addId: false,
            ...options,
        });
        return (result || []).map(entry => [Number(entry.ts), valueKey(entry.val)] as StatePoint);
    };
    const [before, within] = await Promise.all([
        read({ end: start, count: 1, limit: 1 }),
        read({ start, end, count: 50_000, limit: 50_000 }),
    ]);
    const first = before.filter(point => point[0] <= start).pop();
    return [...(first ? [first] : []), ...within.filter(point => point[0] > start)].sort((a, b) => a[0] - b[0]);
}

/** Stretches of one value within start..end */
export function segments(points: StatePoint[], start: number, end: number): Segment[] {
    const result: Segment[] = [];
    for (let i = 0; i < points.length; i++) {
        const [ts, value] = points[i];
        const from = Math.max(ts, start);
        const to = Math.min(points[i + 1]?.[0] ?? end, end);
        if (value === null || to <= from) {
            continue;
        }
        const last = result[result.length - 1];
        if (last && last.value === value && last.to >= from) {
            last.to = to;
        } else {
            result.push({ from, to, value });
        }
    }
    return result;
}

export function formatDuration(ms: number): string {
    const seconds = Math.round(ms / 1000);
    const parts = [
        [Math.floor(seconds / 86_400), 'd'],
        [Math.floor(seconds / 3600) % 24, 'h'],
        [Math.floor(seconds / 60) % 60, 'min'],
        [seconds % 60, 's'],
    ] as [number, string][];
    const first = parts.findIndex(([amount]) => amount > 0);
    // the two largest units are precise enough
    return first < 0
        ? '0 s'
        : parts
              .slice(first, first + 2)
              .filter(([amount]) => amount > 0)
              .map(([amount, unit]) => `${amount} ${unit}`)
              .join(' ');
}

/** One row of the timeline */
export interface StateLane {
    name: string;
    segments: (Segment & { text: string; color: string })[];
}

const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);

export function buildStateOption(
    lanes: StateLane[],
    style: ChartStyle,
    range: { start: number; end: number },
    format: { time: (ts: number) => string; duration: string },
): Record<string, unknown> {
    const text = { color: style.axisColor, fontSize: style.axisSize, fontFamily: style.fontFamily };
    const items = lanes.flatMap((lane, index) =>
        lane.segments.map(segment => ({
            value: [index, segment.from, segment.to],
            itemStyle: { color: segment.color },
            lane: lane.name,
            text: segment.text,
        })),
    );
    return {
        visualMap: [],
        dataZoom: [{ id: 'zoom', type: 'inside', filterMode: 'none', disabled: !style.zoom }],
        animation: false,
        textStyle: { fontFamily: style.fontFamily },
        grid: { left: 4, right: 8, top: 4, bottom: 4, outerBoundsMode: 'same', outerBoundsContain: 'all' },
        xAxis: {
            type: 'time',
            min: range.start,
            max: range.end,
            show: style.showXAxis,
            axisLine: { lineStyle: { color: style.gridColor } },
            axisTick: { show: false },
            splitLine: { show: style.showGridX, lineStyle: { color: style.gridColor, type: style.gridLineStyle } },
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
        yAxis: {
            type: 'category',
            data: lanes.map(lane => lane.name),
            inverse: true,
            // one row needs no name, the legend has it
            show: style.showYAxis && lanes.length > 1,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: text,
        },
        tooltip: {
            show: style.showTooltip,
            trigger: 'item',
            confine: true,
            extraCssText: 'z-index:10',
            backgroundColor: style.tooltipBackground,
            borderColor: style.tooltipBorderColor,
            textStyle: { color: style.tooltipTextColor, fontFamily: style.fontFamily, fontSize: style.axisSize + 1 },
            formatter: (params: { data: (typeof items)[number] }) => {
                const { value, itemStyle, lane, text: state } = params.data;
                const [, from, to] = value;
                return (
                    `<div style="margin-bottom:4px">${format.time(from)} – ${format.time(to)}</div>` +
                    `<div style="display:flex;align-items:center;gap:6px">` +
                    `<span style="width:8px;height:8px;border-radius:50%;background:${itemStyle.color}"></span>` +
                    `<span style="flex:1">${escapeHtml(lane)}</span>` +
                    `<b style="margin-left:10px">${escapeHtml(state)}</b></div>` +
                    `<div style="display:flex;justify-content:space-between;gap:16px;opacity:0.7">` +
                    `<span>${escapeHtml(format.duration)}</span><span>${formatDuration(to - from)}</span></div>`
                );
            },
        },
        series: [
            {
                type: 'custom',
                encode: { x: [1, 2], y: 0 },
                data: items,
                renderItem: (
                    params: {
                        dataIndex: number;
                        coordSys: { x: number; width: number };
                    },
                    api: {
                        value: (dimension: number) => number;
                        coord: (point: number[]) => number[];
                        size: (size: number[]) => number[];
                        visual: (key: string) => string;
                    },
                ): Record<string, unknown> | undefined => {
                    const lane = api.value(0);
                    const [from, y] = api.coord([api.value(1), lane]);
                    const [to] = api.coord([api.value(2), lane]);
                    const left = Math.max(from, params.coordSys.x);
                    const right = Math.min(to, params.coordSys.x + params.coordSys.width);
                    if (right <= left) {
                        return undefined;
                    }
                    const height = api.size([0, 1])[1] * 0.75;
                    // a narrow gap separates neighbours as long as there is room for it
                    const width = right - left > 3 ? right - left - 1 : Math.max(0.5, right - left);
                    const label = items[params.dataIndex]?.text ?? '';
                    const fits = width > label.length * style.axisSize * 0.62 + 8 && height > style.axisSize + 4;
                    return {
                        type: 'rect',
                        shape: { x: left, y: y - height / 2, width, height, r: width > 6 ? 2 : 0 },
                        style: { fill: api.visual('color') },
                        ...(fits
                            ? {
                                  textConfig: { position: 'inside' },
                                  textContent: {
                                      type: 'text',
                                      style: {
                                          text: label,
                                          fill: '#fff',
                                          stroke: 'rgba(0,0,0,0.35)',
                                          lineWidth: 2,
                                          fontSize: style.axisSize,
                                          fontFamily: style.fontFamily,
                                      },
                                  },
                              }
                            : {}),
                    };
                },
            },
        ],
    };
}

/** History data of the Chart widget */
import type { Connection } from '@iobroker/gui-components';

/** Time and value; null marks a gap */
export type Point = [number, number | null];

export interface SeriesMeta {
    name: string;
    unit: string;
    boolean: boolean;
    /** Texts of single values from `common.states` of the object */
    states?: Record<string, string>;
    /** History instance that records the datapoint, '' if none was found */
    historyInstance: string;
}

export interface SeriesStats {
    current: number | null;
    min: number | null;
    max: number | null;
    avg: number | null;
    sum: number | null;
}

export interface HistoryQuery {
    instance: string;
    start: number;
    end: number;
    aggregate: string;
    count: number;
    /** Width of the aggregation intervals in ms, instead of a number of them */
    step?: number;
}

const RANGE_HOURS: Record<string, number> = {
    '1h': 1,
    '3h': 3,
    '6h': 6,
    '12h': 12,
    '24h': 24,
    '2d': 48,
    '7d': 168,
    '30d': 720,
    '90d': 2160,
    '1y': 8760,
};

/** Calendar periods: their unit and how many periods they lie back */
const CALENDAR: Record<string, [unit: 'day' | 'week' | 'month' | 'year', back: number]> = {
    today: ['day', 0],
    yesterday: ['day', 1],
    week: ['week', 0],
    lastWeek: ['week', 1],
    month: ['month', 0],
    lastMonth: ['month', 1],
    year: ['year', 0],
};

export type BucketUnit = 'hour' | 'day' | 'week' | 'month' | 'year';

/** Start of the local hour, day, week (Monday), month or year `back` periods before the one of `ts` */
export function periodStart(ts: number, unit: BucketUnit, back = 0): number {
    const date = new Date(ts);
    if (unit === 'hour') {
        date.setMinutes(0, 0, 0);
        return date.getTime() - back * 3_600_000;
    }
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    // the Date constructor handles month borders and daylight saving time
    switch (unit) {
        case 'day':
            return new Date(year, month, day - back).getTime();
        case 'week':
            return new Date(year, month, day - ((date.getDay() + 6) % 7) - 7 * back).getTime();
        case 'month':
            return new Date(year, month - back, 1).getTime();
        default:
            return new Date(year - back, 0, 1).getTime();
    }
}

/**
 * Time range to show: a calendar period or the last hours up to `now`. `offset` pages back by whole periods.
 */
export function timeRange(
    range: string | undefined,
    hours: unknown,
    now: number,
    offset = 0,
): { start: number; end: number } {
    const calendar = CALENDAR[range || ''];
    if (calendar) {
        const [unit, back] = calendar;
        const start = periodStart(now, unit, back + offset);
        const end = back + offset ? periodStart(now, unit, back + offset - 1) : now;
        // right after midnight the period would have no width
        return { start, end: Math.max(end, start + 60_000) };
    }
    const value = range === 'custom' ? Number(hours) : RANGE_HOURS[range || '24h'];
    const span = (value > 0 ? value : 24) * 3_600_000;
    return { start: now - (offset + 1) * span, end: now - offset * span };
}

/** Interval of consumption bars; `auto` picks one that gives a readable number of bars */
export function bucketUnit(setting: string | undefined, span: number): BucketUnit {
    if (setting === 'hour' || setting === 'day' || setting === 'week' || setting === 'month') {
        return setting;
    }
    const days = span / 86_400_000;
    if (days <= 2) {
        return 'hour';
    }
    return days <= 62 ? 'day' : days <= 190 ? 'week' : 'month';
}

/** Borders of the intervals that cover start..end; the first one begins at or before `start` */
export function bucketBorders(start: number, end: number, unit: BucketUnit): number[] {
    const borders = [periodStart(start, unit)];
    // a year of hours still fits
    while (borders[borders.length - 1] < end && borders.length < 10_000) {
        const last = borders[borders.length - 1];
        borders.push(unit === 'hour' ? last + 3_600_000 : periodStart(last, unit, -1));
    }
    return borders;
}

/**
 * Consumption per interval from the readings of a counter: the sum of its increases. A drop to a small value is a
 * reset of the counter, other drops are ignored. The points lie in the middle of their interval.
 */
export function consumption(readings: Point[], borders: number[]): Point[] {
    const sums: (number | null)[] = borders.slice(1).map(() => null);
    let previous: number | null = null;
    let bucket = 0;
    for (const [ts, value] of readings) {
        if (value === null) {
            continue;
        }
        if (previous !== null && ts >= borders[0] && ts < borders[borders.length - 1]) {
            while (ts >= borders[bucket + 1]) {
                bucket++;
            }
            const delta: number = value >= previous ? value - previous : value < previous / 10 ? value : 0;
            sums[bucket] = (sums[bucket] ?? 0) + delta;
        }
        previous = value;
    }
    return sums.map((sum, i) => [(borders[i] + borders[i + 1]) / 2, sum === null ? null : +sum.toFixed(6)]);
}

export function toNumber(value: unknown): number | null {
    if (typeof value === 'boolean') {
        return value ? 1 : 0;
    }
    if (value === null || value === undefined || value === '') {
        return null;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

const HISTORY_ADAPTERS = /^(history|sql|influxdb)\.\d+$/;

let defaultHistory: Promise<string> | null = null;

function loadDefaultHistory(socket: Connection): Promise<string> {
    defaultHistory ||= socket
        .getObject('system.config')
        .then(obj => (obj?.common as { defaultHistory?: string } | undefined)?.defaultHistory ?? '')
        .catch(() => {
            defaultHistory = null;
            return '';
        });
    return defaultHistory;
}

/** `common.states` is a map, a list or a `value:text;value:text` string */
export function objectStates(states: unknown): Record<string, string> | undefined {
    if (!states) {
        return undefined;
    }
    const entries =
        typeof states === 'string'
            ? states.split(';').map(pair => pair.split(':'))
            : Object.entries(states as Record<string, unknown>);
    return Object.fromEntries(entries.map(([key, text]) => [String(key).trim(), String(text).trim()]));
}

/** Name, unit, type and recording history instance of a datapoint */
export async function loadMeta(socket: Connection, oid: string, language: string): Promise<SeriesMeta> {
    let common: Record<string, any> = {};
    try {
        common = ((await socket.getObject(oid))?.common as Record<string, any>) || {};
    } catch (error) {
        console.warn(`[inventwo chart] Cannot read object ${oid}`, error);
    }
    const name = typeof common.name === 'object' ? common.name?.[language] || common.name?.en : common.name;
    const recording = Object.keys(common.custom || {}).find(
        key => HISTORY_ADAPTERS.test(key) && common.custom[key]?.enabled !== false,
    );
    return {
        name: name || oid.split('.').pop() || oid,
        unit: common.unit || '',
        boolean: common.type === 'boolean',
        states: objectStates(common.states),
        historyInstance: recording || (await loadDefaultHistory(socket)),
    };
}

export async function loadPoints(socket: Connection, oid: string, query: HistoryQuery): Promise<Point[]> {
    const raw = query.aggregate === 'none';
    const result = await socket.getHistory(oid, {
        instance: query.instance,
        start: query.start,
        end: query.end,
        aggregate: query.aggregate as ioBroker.GetHistoryOptions['aggregate'],
        // raw values: the newest ones if there are more than the browser can draw
        ...(raw
            ? { count: 10_000, limit: 10_000, returnNewestEntries: true }
            : query.step
              ? { step: query.step, count: (Math.ceil((query.end - query.start) / query.step) + 2) * 4 }
              : { count: query.count }),
        from: false,
        ack: false,
        q: false,
        addId: false,
    });
    return (result || [])
        .map(entry => [Number(entry.ts), toNumber(entry.val)] as Point)
        .filter(point => Number.isFinite(point[0]))
        .sort((a, b) => a[0] - b[0]);
}

/** Value of the last point at or before `ts`, or of the first one behind it if that is closer */
export function valueAt(points: Point[], ts: number): number | null {
    if (!points.length) {
        return null;
    }
    let low = 0;
    let high = points.length - 1;
    while (low < high) {
        const mid = (low + high) >> 1;
        if (points[mid][0] < ts) {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    const before = points[low - 1];
    return before && ts - before[0] <= points[low][0] - ts ? before[1] : points[low][1];
}

/**
 * Statistics of the visible points. The average is weighted by time, so it does not depend on how densely the values
 * were recorded or aggregated.
 */
export function statistics(points: Point[], start: number, current: number | null): SeriesStats {
    let min: number | null = null;
    let max: number | null = null;
    let sum = 0;
    let count = 0;
    let area = 0;
    let duration = 0;
    let previous: Point | null = null;
    for (const point of points) {
        const [ts, value] = point;
        // history adapters return one value outside the range on each side
        if (value !== null && ts >= start) {
            min = min === null ? value : Math.min(min, value);
            max = max === null ? value : Math.max(max, value);
            sum += value;
            count++;
            if (previous && previous[1] !== null) {
                const time = ts - previous[0];
                area += ((previous[1] + value) / 2) * time;
                duration += time;
            }
        }
        previous = point;
    }
    return {
        current: current ?? (points.length ? points[points.length - 1][1] : null),
        min,
        max,
        avg: duration ? area / duration : count ? sum / count : null,
        sum: count ? sum : null,
    };
}

const STEPS = [
    ...[1, 2, 5, 10, 15, 20, 30].map(s => s * 1000),
    ...[1, 2, 3, 4, 5, 6, 10, 15, 20, 30].map(m => m * 60_000),
    ...[1, 2, 3, 4, 6, 8, 12].map(h => h * 3_600_000),
    ...[1, 2, 3, 7, 14].map(d => d * 86_400_000),
];

/** Interval width for about `count` intervals in `span`; fixed widths keep the intervals in place while time moves */
export function intervalWidth(span: number, count: number): number {
    const exact = span / Math.max(1, count);
    return STEPS.find(step => step >= exact) ?? STEPS[STEPS.length - 1];
}

interface CacheEntry {
    created: number;
    start: number;
    end: number;
    points: Point[];
}

/** Aggregated history which was read before, shared by all charts */
const cache = new Map<string, CacheEntry>();
/** Values written into the past show up after this time at the latest */
const CACHE_AGE = 30 * 60_000;
const CACHE_ENTRIES = 60;

/**
 * Like loadPoints() with intervals of a fixed width, but only reads what is missing: the history adapter has to go
 * through all files of the range, which takes long for a year. A past period is read once, of a running one only the
 * last intervals.
 */
export async function loadCached(
    socket: Connection,
    oid: string,
    query: HistoryQuery & { step: number },
): Promise<Point[]> {
    const { step } = query;
    const start = Math.floor(query.start / step) * step;
    const now = Date.now();
    // consumption intervals reach into the future; nothing can be read there
    const end = Math.min(query.end, now);
    const running = now - end < 60_000;
    const key = [oid, query.instance, query.aggregate, step, running ? 'now' : `${start}-${end}`].join('|');
    const found = cache.get(key);
    const entry = found && now - found.created < CACHE_AGE && found.start <= start && found.end > start ? found : null;
    if (entry && !running) {
        return entry.points;
    }
    // the last intervals were not complete yet
    const from = entry ? Math.max(start, (Math.floor(entry.end / step) - 2) * step) : start;
    const read = await loadPoints(socket, oid, {
        ...query,
        start: from,
        end,
    });
    const points = entry
        ? entry.points
              .filter(point => point[0] >= start - step && point[0] < from)
              .concat(read.filter(point => point[0] >= from))
        : read;
    cache.delete(key);
    cache.set(key, { created: entry?.created ?? now, start, end, points });
    if (cache.size > CACHE_ENTRIES) {
        cache.delete(cache.keys().next().value!);
    }
    return points;
}

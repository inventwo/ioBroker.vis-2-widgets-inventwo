/** Wall clock time in a time zone */
export interface ClockTime {
    year: number;
    month: number;
    day: number;
    /** 0–23 */
    hour: number;
    minute: number;
    second: number;
}

export type ClockDateFormat = 'none' | 'numeric' | 'short' | 'long' | 'weekday' | 'weekdayShort';

const DATE_FORMATS: Record<Exclude<ClockDateFormat, 'none'>, Intl.DateTimeFormatOptions> = {
    numeric: { day: '2-digit', month: '2-digit', year: 'numeric' },
    short: { day: 'numeric', month: 'short', year: 'numeric' },
    long: { day: 'numeric', month: 'long', year: 'numeric' },
    weekday: { weekday: 'long', day: 'numeric', month: 'long' },
    weekdayShort: { weekday: 'short', day: '2-digit', month: '2-digit' },
};

/** Time zone names for the editor field; an empty field means the time zone of the browser */
export const TIME_ZONES: string[] = (() => {
    const supportedValuesOf = (Intl as { supportedValuesOf?: (key: 'timeZone') => string[] }).supportedValuesOf;
    return ['UTC', ...(supportedValuesOf ? supportedValuesOf('timeZone').filter(zone => zone !== 'UTC') : [])];
})();

const partFormats = new Map<string, Intl.DateTimeFormat>();

/** `undefined` for an empty or unknown time zone, so the local time of the browser is shown instead of an error */
function validTimeZone(timeZone: string | undefined | null): string | undefined {
    const zone = (timeZone || '').trim();
    if (!zone) {
        return undefined;
    }
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: zone });
        return zone;
    } catch {
        return undefined;
    }
}

export function getClockTime(date: Date, timeZone?: string | null): ClockTime {
    const key = timeZone || '';
    let format = partFormats.get(key);
    if (!format) {
        format = new Intl.DateTimeFormat('en-US', {
            timeZone: validTimeZone(timeZone),
            hourCycle: 'h23',
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric',
        });
        partFormats.set(key, format);
    }
    const time: ClockTime = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0 };
    format.formatToParts(date).forEach(part => {
        if (part.type in time) {
            time[part.type as keyof ClockTime] = Number(part.value);
        }
    });
    return time;
}

export function formatClockDate(
    date: Date,
    dateFormat: ClockDateFormat,
    language: string,
    timeZone?: string | null,
): string {
    if (!dateFormat || dateFormat === 'none' || !DATE_FORMATS[dateFormat]) {
        return '';
    }
    return new Intl.DateTimeFormat(language || undefined, {
        ...DATE_FORMATS[dateFormat],
        timeZone: validTimeZone(timeZone),
    }).format(date);
}

import dayjs from '../dayjs';

const DATE_FORMAT = 'YYYY-MM-DD';

function firstValue(value) {
    return Array.isArray(value) ? value[0] : value;
}

function queryString(value) {
    const first = firstValue(value);
    return first == null ? '' : String(first).trim();
}

function isValidDate(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && dayjs(value, DATE_FORMAT, true).isValid();
}

export function manualVerificationCompletionsPresetRanges(preset, today = new Date()) {
    const now = dayjs(today);
    if (preset === 'last_month') {
        const month = now.subtract(1, 'month');
        return {
            from: month.startOf('month').format(DATE_FORMAT),
            to: month.endOf('month').format(DATE_FORMAT)
        };
    }
    return {
        from: now.startOf('month').format(DATE_FORMAT),
        to: now.endOf('month').format(DATE_FORMAT)
    };
}

export function defaultManualVerificationCompletionsFilters(today = new Date()) {
    return manualVerificationCompletionsPresetRanges('this_month', today);
}

export function manualVerificationCompletionsFiltersFromQuery(query = {}, today = new Date()) {
    const defaults = defaultManualVerificationCompletionsFilters(today);
    const from = queryString(query.from);
    const to = queryString(query.to);
    return {
        from: isValidDate(from) ? from : defaults.from,
        to: isValidDate(to) ? to : defaults.to
    };
}

export function manualVerificationCompletionsFiltersToQuery(filters) {
    return {
        from: filters.from,
        to: filters.to
    };
}

function resolveTripDateRaw(tripOrDate) {
    if (tripOrDate == null) {
        return null;
    }
    if (typeof tripOrDate === 'string') {
        return tripOrDate;
    }
    if (typeof tripOrDate === 'object') {
        return tripOrDate.trip_date ?? tripOrDate.trip?.['trip_date'] ?? null;
    }
    return null;
}

export function formatTripListDayDate(tripOrDate, dayjsFn) {
    const raw = resolveTripDateRaw(tripOrDate);
    if (!raw) {
        return '';
    }
    const parsed = dayjsFn(raw);
    return parsed.isValid() ? parsed.format('DD/MM/YYYY') : '';
}

export function formatTripListDayTime(tripOrDate, dayjsFn) {
    const raw = resolveTripDateRaw(tripOrDate);
    if (!raw) {
        return '';
    }
    const parsed = dayjsFn(raw);
    return parsed.isValid() ? parsed.format('HH:mm') : '';
}

export function formatRatePendingTripDateLabel(trip, dayjsFn) {
    const raw = resolveTripDateRaw(trip);
    if (!raw) {
        return '';
    }
    const parsed = dayjsFn(raw);
    return parsed.isValid() ? parsed.format('dddd DD [de] MMMM') : '';
}

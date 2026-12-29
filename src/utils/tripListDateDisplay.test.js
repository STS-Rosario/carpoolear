import { describe, expect, it } from 'vitest';
import dayjs from '../dayjs';
import {
    formatRatePendingTripDateLabel,
    formatTripListDayDate,
    formatTripListDayTime
} from './tripListDateDisplay';

describe('tripListDateDisplay', () => {
    it('formats day and time when trip_date is present', () => {
        expect(formatTripListDayDate('2026-08-12 15:30:00', dayjs)).toBe('12/08/2026');
        expect(formatTripListDayTime('2026-08-12 15:30:00', dayjs)).toBe('15:30');
    });

    it('returns empty strings when trip or trip_date is missing', () => {
        expect(formatTripListDayDate(undefined, dayjs)).toBe('');
        expect(formatTripListDayTime(null, dayjs)).toBe('');
        expect(formatTripListDayDate('invalid', dayjs)).toBe('');
    });

    it('reads nested trip.trip_date for pending request rows', () => {
        expect(
            formatTripListDayDate({ trip: { trip_date: '2026-01-02 08:00:00' } }, dayjs)
        ).toBe('02/01/2026');
    });

    it('formats rate pending long date label safely', () => {
        expect(
            formatRatePendingTripDateLabel(
                { trip_date: '2026-08-12 15:30:00' },
                dayjs
            )
        ).toMatch(/12/);
        expect(formatRatePendingTripDateLabel(null, dayjs)).toBe('');
    });
});

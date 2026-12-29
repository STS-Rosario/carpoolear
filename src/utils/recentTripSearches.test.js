// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    MAX_RECENT_TRIP_SEARCHES,
    RECENT_TRIP_SEARCHES_STORAGE_KEY,
    clearRecentTripSearches,
    loadRecentTripSearches,
    removeRecentTripSearch,
    saveRecentTripSearch
} from './recentTripSearches.js';

const USER = 7;

function makeSearch(originId, destinationId, extra = {}) {
    return {
        origin_id: originId,
        origin_name: `City ${originId}`,
        origin_lat: -32.9,
        origin_lng: -60.6,
        destination_id: destinationId,
        destination_name: `City ${destinationId}`,
        destination_lat: -31.4,
        destination_lng: -64.1,
        is_passenger: false,
        ...extra
    };
}

describe('recentTripSearches', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-06-15T15:00:00Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('keeps the newest search first with its date and filters', () => {
        saveRecentTripSearch(USER, makeSearch(1, 2));
        saveRecentTripSearch(
            USER,
            makeSearch(3, 4, { date: '2026-06-20', allow_animals: false })
        );

        const [first, second] = loadRecentTripSearches(USER);
        expect(first).toEqual(
            makeSearch(3, 4, { date: '2026-06-20', allow_animals: false })
        );
        expect(second.origin_id).toBe(1);
    });

    it('updates a repeated route instead of duplicating it', () => {
        saveRecentTripSearch(USER, makeSearch(1, 2));
        saveRecentTripSearch(USER, makeSearch(3, 4));
        const list = saveRecentTripSearch(
            USER,
            makeSearch(1, 2, { date: '2026-06-20' })
        );

        expect(list).toHaveLength(2);
        expect(list[0]).toMatchObject({ origin_id: 1, date: '2026-06-20' });
    });

    it('treats drivers and passengers as different searches', () => {
        saveRecentTripSearch(USER, makeSearch(1, 2));
        expect(
            saveRecentTripSearch(USER, makeSearch(1, 2, { is_passenger: true }))
        ).toHaveLength(2);
    });

    it('drops the oldest search over the limit', () => {
        for (let id = 1; id <= MAX_RECENT_TRIP_SEARCHES + 1; id += 1) {
            saveRecentTripSearch(USER, makeSearch(id, 99));
        }
        const ids = loadRecentTripSearches(USER).map((item) => item.origin_id);
        expect(ids).toEqual([6, 5, 4, 3, 2]);
    });

    it('ignores searches without a picked place', () => {
        saveRecentTripSearch(USER, { is_passenger: false });
        saveRecentTripSearch(USER, { origin_name: 'typed only' });
        expect(loadRecentTripSearches(USER)).toEqual([]);
    });

    it('leaves out past dates and keeps today', () => {
        saveRecentTripSearch(USER, makeSearch(1, 2, { date: '2026-06-14' }));
        saveRecentTripSearch(USER, makeSearch(3, 4, { date: '2026-06-15' }));
        saveRecentTripSearch(
            USER,
            makeSearch(5, 6, { from_date: '2026-06-10', to_date: '2026-06-18' })
        );
        saveRecentTripSearch(
            USER,
            makeSearch(7, 8, { from_date: '2026-06-01', to_date: '2026-06-10' })
        );

        const [pastRange, openRange, today, past] = loadRecentTripSearches(USER);
        expect(pastRange).not.toHaveProperty('from_date');
        expect(pastRange).not.toHaveProperty('to_date');
        expect(openRange).toMatchObject({
            from_date: '2026-06-15',
            to_date: '2026-06-18'
        });
        expect(today.date).toBe('2026-06-15');
        expect(past).not.toHaveProperty('date');
    });

    it('keeps each user and guests apart', () => {
        saveRecentTripSearch(USER, makeSearch(1, 2));
        saveRecentTripSearch(null, makeSearch(3, 4));

        expect(loadRecentTripSearches(USER)[0].origin_id).toBe(1);
        expect(loadRecentTripSearches(null)[0].origin_id).toBe(3);
        expect(loadRecentTripSearches(8)).toEqual([]);

        clearRecentTripSearches(USER);
        expect(loadRecentTripSearches(USER)).toEqual([]);
        expect(loadRecentTripSearches(null)).toHaveLength(1);
    });

    it('removes a single search', () => {
        saveRecentTripSearch(USER, makeSearch(1, 2));
        saveRecentTripSearch(USER, makeSearch(3, 4));
        const list = removeRecentTripSearch(USER, makeSearch(3, 4));
        expect(list.map((item) => item.origin_id)).toEqual([1]);
    });

    it('survives corrupted or blocked storage', () => {
        localStorage.setItem(RECENT_TRIP_SEARCHES_STORAGE_KEY, '{broken');
        expect(loadRecentTripSearches(USER)).toEqual([]);

        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('QuotaExceededError');
        });
        expect(() => saveRecentTripSearch(USER, makeSearch(1, 2))).not.toThrow();
    });
});

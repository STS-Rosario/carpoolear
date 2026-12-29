import { describe, expect, it } from 'vitest';
import { findTripInLists } from './myTripsLookup';

describe('findTripInLists', () => {
    it('finds a trip in the first matching list', () => {
        const active = [{ id: 1, trip_date: '2026-01-01 10:00:00' }];
        const old = [{ id: 9, trip_date: '2025-01-01 10:00:00' }];
        expect(findTripInLists(9, active, old)?.id).toBe(9);
    });

    it('returns null when trip id is missing from all lists', () => {
        expect(findTripInLists(42, [{ id: 1 }], null)).toBeNull();
    });

    it('matches ids with loose equality for string trip_id params', () => {
        expect(findTripInLists('7', [{ id: 7 }]).id).toBe(7);
    });
});

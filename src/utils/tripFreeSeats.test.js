import { describe, expect, it } from 'vitest';
import {
    canDecreaseFreeSeats,
    canIncreaseFreeSeats,
    shouldBlockSeatIncrease,
    tripMaxTotalSeats
} from './tripFreeSeats.js';

describe('canDecreaseFreeSeats', () => {
    it('allows decreasing when one free seat remains so drivers can set zero', () => {
        expect(canDecreaseFreeSeats(1)).toBe(true);
        expect(canDecreaseFreeSeats('1')).toBe(true);
    });

    it('blocks decreasing only when there are already zero free seats', () => {
        expect(canDecreaseFreeSeats(0)).toBe(false);
        expect(canDecreaseFreeSeats('0')).toBe(false);
    });

    it('allows decreasing when several free seats remain', () => {
        expect(canDecreaseFreeSeats(2)).toBe(true);
        expect(canDecreaseFreeSeats(4)).toBe(true);
    });
});

describe('tripMaxTotalSeats', () => {
    it('prefers max_total_seats when present on the trip', () => {
        expect(
            tripMaxTotalSeats({ total_seats: 2, max_total_seats: 4 })
        ).toBe(4);
    });

    it('falls back to total_seats when max_total_seats is missing', () => {
        expect(tripMaxTotalSeats({ total_seats: 3 })).toBe(3);
    });
});

describe('shouldBlockSeatIncrease', () => {
    it('blocks positive increments at capacity', () => {
        expect(shouldBlockSeatIncrease(1, 4, 4)).toBe(true);
        expect(shouldBlockSeatIncrease(1, 2, 2)).toBe(true);
    });

    it('does not block when seats can still increase', () => {
        expect(shouldBlockSeatIncrease(1, 2, 4)).toBe(false);
    });

    it('does not block decrements', () => {
        expect(shouldBlockSeatIncrease(-1, 4, 4)).toBe(false);
    });
});

describe('canIncreaseFreeSeats', () => {
    it('allows increasing while total seats stay below the trip maximum', () => {
        expect(canIncreaseFreeSeats(1, 4)).toBe(true);
        expect(canIncreaseFreeSeats(3, 4)).toBe(true);
    });

    it('blocks increasing when total seats already reached the trip maximum', () => {
        expect(canIncreaseFreeSeats(4, 4)).toBe(false);
        expect(canIncreaseFreeSeats(2, 2)).toBe(false);
    });

    it('uses numeric coercion for string counts', () => {
        expect(canIncreaseFreeSeats('2', '3')).toBe(true);
        expect(canIncreaseFreeSeats('3', '3')).toBe(false);
    });
});

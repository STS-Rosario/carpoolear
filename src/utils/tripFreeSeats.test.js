import { describe, expect, it } from 'vitest';
import {
    canDecreaseFreeSeats,
    canIncreaseFreeSeats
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

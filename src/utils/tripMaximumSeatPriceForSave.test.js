import { describe, expect, it } from 'vitest';
import {
    exceedsSavedContributionForTripComfort,
    resolveMaximumSeatPriceCentsForComfort
} from './tripMaximumSeatPriceForSave.js';

describe('trip maximum seat price on edit save', () => {
    describe('resolveMaximumSeatPriceCentsForComfort', () => {
        it('matches displayed máxima when switching from four- to five-seat layout (~$15.500 → ~$12.452)', () => {
            const maximumTripPriceCents = 6_226_000;
            const fourSeatCap = resolveMaximumSeatPriceCentsForComfort({
                maximumTripPriceCents,
                rearMaxTwoPassengers: true
            });
            const fiveSeatCap = resolveMaximumSeatPriceCentsForComfort({
                maximumTripPriceCents,
                rearMaxTwoPassengers: false
            });

            expect(fourSeatCap).toBe(1_556_500);
            expect(fiveSeatCap).toBe(1_245_200);
        });
    });

    describe('exceedsSavedContributionForTripComfort', () => {
        const maximumTripPriceCents = 6_226_000;
        const keptContribution = '15000';

        it('allows the stored contribution while the trip still uses four-seat pricing', () => {
            expect(
                exceedsSavedContributionForTripComfort({
                    price: keptContribution,
                    maximumTripPriceCents,
                    rearMaxTwoPassengers: true,
                    maxPriceEnabled: true,
                    seatPriceEnabled: true,
                    isPassenger: false
                })
            ).toBe(false);
        });

        it('rejects the same contribution after the driver picks five-seat layout on edit', () => {
            expect(
                exceedsSavedContributionForTripComfort({
                    price: keptContribution,
                    maximumTripPriceCents,
                    rearMaxTwoPassengers: false,
                    totalSeats: 5,
                    maxPriceEnabled: true,
                    seatPriceEnabled: true,
                    isPassenger: false
                })
            ).toBe(true);
        });

        it('rejects when total_seats is five even if rear comfort stayed enabled in stale state', () => {
            expect(
                exceedsSavedContributionForTripComfort({
                    price: keptContribution,
                    maximumTripPriceCents,
                    rearMaxTwoPassengers: true,
                    totalSeats: 5,
                    maxPriceEnabled: true,
                    seatPriceEnabled: true,
                    isPassenger: false
                })
            ).toBe(true);
        });
    });
});

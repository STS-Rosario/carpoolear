import { describe, expect, it } from 'vitest';
import {
    exceedsSavedContributionForTripComfort,
    resolveMaximumSeatPriceCentsForComfort
} from './tripMaximumSeatPriceForSave.js';

const RECOMMENDED_TRIP_PRICE_CENTS = 6_345_351;
const MAXIMUM_TRIP_PRICE_CENTS = 7_297_139;

describe('trip maximum seat price on edit save', () => {
    describe('resolveMaximumSeatPriceCentsForComfort', () => {
        it('uses maximum_trip_price_cents for the legal per-seat cap (comfort layout)', () => {
            expect(
                resolveMaximumSeatPriceCentsForComfort({
                    maximumTripPriceCents: MAXIMUM_TRIP_PRICE_CENTS,
                    rearMaxTwoPassengers: true,
                    totalSeats: 4
                })
            ).toBe(1_824_285);
        });

        it('matches displayed máxima when switching from four- to five-seat layout', () => {
            const fourSeatCap = resolveMaximumSeatPriceCentsForComfort({
                maximumTripPriceCents: MAXIMUM_TRIP_PRICE_CENTS,
                rearMaxTwoPassengers: true
            });
            const fiveSeatCap = resolveMaximumSeatPriceCentsForComfort({
                maximumTripPriceCents: MAXIMUM_TRIP_PRICE_CENTS,
                rearMaxTwoPassengers: false
            });

            expect(fourSeatCap).toBe(1_824_285);
            expect(fiveSeatCap).toBe(1_459_428);
        });
    });

    describe('exceedsSavedContributionForTripComfort', () => {
        const keptContribution = '16000';

        it('allows contribution above recommended cap when still below maximum cap', () => {
            expect(
                exceedsSavedContributionForTripComfort({
                    price: keptContribution,
                    maximumTripPriceCents: MAXIMUM_TRIP_PRICE_CENTS,
                    recommendedTripPriceCents: RECOMMENDED_TRIP_PRICE_CENTS,
                    rearMaxTwoPassengers: true,
                    totalSeats: 4,
                    maxPriceEnabled: true,
                    seatPriceEnabled: true,
                    isPassenger: false
                })
            ).toBe(false);
        });

        it('allows the stored contribution while the trip still uses four-seat pricing', () => {
            expect(
                exceedsSavedContributionForTripComfort({
                    price: '15000',
                    maximumTripPriceCents: MAXIMUM_TRIP_PRICE_CENTS,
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
                    maximumTripPriceCents: MAXIMUM_TRIP_PRICE_CENTS,
                    rearMaxTwoPassengers: false,
                    totalSeats: 5,
                    maxPriceEnabled: true,
                    seatPriceEnabled: true,
                    isPassenger: false
                })
            ).toBe(true);
        });

        it('rejects trip 240 edit payload (four offered seats, five lugares layout)', () => {
            expect(
                exceedsSavedContributionForTripComfort({
                    price: keptContribution,
                    maximumTripPriceCents: MAXIMUM_TRIP_PRICE_CENTS,
                    rearMaxTwoPassengers: false,
                    totalSeats: 4,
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
                    maximumTripPriceCents: MAXIMUM_TRIP_PRICE_CENTS,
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

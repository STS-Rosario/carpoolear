import { describe, expect, it } from 'vitest';
import { exceedsMaximumSeatPrice } from './tripMaxPriceValidation.js';
import { seatPriceCentsFromTripPriceCents } from './tripPriceOccupants.js';

describe('seat price max after increasing offered seats / layout', () => {
    const tripMaximumCents = 6_200_000;

    it('lowers the per-seat cap when comfort divisor increases from four to five occupants', () => {
        const maxWithFourComfort = seatPriceCentsFromTripPriceCents(
            tripMaximumCents,
            true
        );
        const maxWithFiveComfort = seatPriceCentsFromTripPriceCents(
            tripMaximumCents,
            false
        );

        expect(maxWithFourComfort).toBe(1_550_000);
        expect(maxWithFiveComfort).toBe(1_240_000);

        const keptPriceUnits = 15_000;
        expect(
            exceedsMaximumSeatPrice({
                seatPriceUnits: keptPriceUnits,
                maximumSeatPriceCents: maxWithFourComfort,
                recommendedTripPriceCents: tripMaximumCents
            })
        ).toBe(false);
        expect(
            exceedsMaximumSeatPrice({
                seatPriceUnits: keptPriceUnits,
                maximumSeatPriceCents: maxWithFiveComfort,
                recommendedTripPriceCents: tripMaximumCents
            })
        ).toBe(true);
    });
});

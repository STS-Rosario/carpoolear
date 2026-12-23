import { exceedsMaximumSeatPrice } from './tripMaxPriceValidation.js';
import { parseSeatPriceInput } from './tripSeatPrice.js';
import { seatPriceCentsFromTripPriceCents } from './tripPriceOccupants.js';
import { resolveTripPriceCentsForLegalCap } from './tripPriceLegalCap.js';

export { resolveTripPriceCentsForLegalCap } from './tripPriceLegalCap.js';

export function resolveMaximumSeatPriceCentsForComfort({
    maximumTripPriceCents = 0,
    recommendedTripPriceCents = 0,
    rearMaxTwoPassengers,
    totalSeats = null,
    maxPriceEnabled = true
}) {
    const tripPriceCents = resolveTripPriceCentsForLegalCap({
        maximumTripPriceCents,
        recommendedTripPriceCents
    });
    if (!maxPriceEnabled || !(tripPriceCents > 0)) {
        return 0;
    }
    return seatPriceCentsFromTripPriceCents(
        tripPriceCents,
        rearMaxTwoPassengers,
        totalSeats
    );
}

export function exceedsSavedContributionForTripComfort({
    price,
    maximumTripPriceCents = 0,
    recommendedTripPriceCents = 0,
    rearMaxTwoPassengers,
    totalSeats = null,
    maxPriceEnabled,
    seatPriceEnabled,
    isPassenger
}) {
    if (isPassenger || !seatPriceEnabled || !maxPriceEnabled) {
        return false;
    }

    const maximumSeatPriceCents = resolveMaximumSeatPriceCentsForComfort({
        maximumTripPriceCents,
        recommendedTripPriceCents,
        rearMaxTwoPassengers,
        totalSeats,
        maxPriceEnabled
    });

    return exceedsMaximumSeatPrice({
        seatPriceUnits: parseSeatPriceInput(price),
        maximumSeatPriceCents,
        maximumTripPriceCents,
        recommendedTripPriceCents
    });
}

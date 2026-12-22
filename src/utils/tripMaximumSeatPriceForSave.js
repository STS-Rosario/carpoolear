import { exceedsMaximumSeatPrice } from './tripMaxPriceValidation.js';
import { parseSeatPriceInput } from './tripSeatPrice.js';
import { seatPriceCentsFromTripPriceCents } from './tripPriceOccupants.js';

export function resolveMaximumSeatPriceCentsForComfort({
    recommendedTripPriceCents,
    rearMaxTwoPassengers,
    totalSeats = null,
    maxPriceEnabled = true
}) {
    if (!maxPriceEnabled || !(Number(recommendedTripPriceCents) > 0)) {
        return 0;
    }
    return seatPriceCentsFromTripPriceCents(
        recommendedTripPriceCents,
        rearMaxTwoPassengers,
        totalSeats
    );
}

export function exceedsSavedContributionForTripComfort({
    price,
    recommendedTripPriceCents,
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
        recommendedTripPriceCents,
        rearMaxTwoPassengers,
        totalSeats,
        maxPriceEnabled
    });

    return exceedsMaximumSeatPrice({
        seatPriceUnits: parseSeatPriceInput(price),
        maximumSeatPriceCents,
        recommendedTripPriceCents
    });
}

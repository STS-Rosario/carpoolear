import { exceedsMaximumSeatPrice } from './tripMaxPriceValidation.js';
import { parseSeatPriceInput } from './tripSeatPrice.js';
import { seatPriceCentsFromTripPriceCents } from './tripPriceOccupants.js';

export function resolveMaximumSeatPriceCentsForComfort({
    maximumTripPriceCents,
    rearMaxTwoPassengers,
    totalSeats = null,
    maxPriceEnabled = true
}) {
    if (!maxPriceEnabled || !(Number(maximumTripPriceCents) > 0)) {
        return 0;
    }
    return seatPriceCentsFromTripPriceCents(
        maximumTripPriceCents,
        rearMaxTwoPassengers,
        totalSeats
    );
}

export function exceedsSavedContributionForTripComfort({
    price,
    maximumTripPriceCents,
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
        rearMaxTwoPassengers,
        totalSeats,
        maxPriceEnabled
    });

    return exceedsMaximumSeatPrice({
        seatPriceUnits: parseSeatPriceInput(price),
        maximumSeatPriceCents,
        maximumTripPriceCents
    });
}

import { resolveTripPriceCentsForLegalCap } from './tripPriceLegalCap.js';

export function exceedsMaximumSeatPrice({
    seatPriceUnits,
    maximumSeatPriceCents,
    maximumTripPriceCents = 0,
    recommendedTripPriceCents = 0
}) {
    const tripPriceCents = resolveTripPriceCentsForLegalCap({
        maximumTripPriceCents,
        recommendedTripPriceCents
    });
    if (tripPriceCents <= 0) {
        return false;
    }
    if (seatPriceUnits === null) {
        return false;
    }
    return seatPriceUnits > maximumSeatPriceCents / 100;
}

export function resolveLiveContributionPriceError({
    isNegative,
    exceedsMax,
    negativeMessage,
    maxExceededMessage
}) {
    if (isNegative) {
        return { state: true, message: negativeMessage };
    }
    if (exceedsMax) {
        return { state: true, message: maxExceededMessage };
    }
    return { state: false, message: '' };
}

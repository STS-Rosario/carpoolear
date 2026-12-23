export function resolveTripPriceCentsForLegalCap({
    maximumTripPriceCents = 0,
    recommendedTripPriceCents = 0
}) {
    if (Number(maximumTripPriceCents) > 0) {
        return Number(maximumTripPriceCents);
    }
    return Number(recommendedTripPriceCents);
}

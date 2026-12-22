export function occupantsForPriceCalculation(
    rearMaxTwoPassengers,
    totalSeats = null
) {
    if (totalSeats != null && Number(totalSeats) >= 5) {
        return 5;
    }
    return Number(rearMaxTwoPassengers) > 0 ? 4 : 5;
}

export function seatPriceCentsFromTripPriceCents(
    tripPriceCents,
    rearMaxTwoPassengers,
    totalSeats = null
) {
    return Math.round(
        tripPriceCents /
            occupantsForPriceCalculation(rearMaxTwoPassengers, totalSeats)
    );
}

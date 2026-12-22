export function canDecreaseFreeSeats(seatsAvailable) {
    return Number(seatsAvailable) > 0;
}

export function tripMaxTotalSeats(trip) {
    if (!trip) {
        return 0;
    }
    const max =
        trip.max_total_seats != null ? trip.max_total_seats : trip.total_seats;
    return Number(max);
}

export function canIncreaseFreeSeats(totalSeats, maxTotalSeats) {
    return Number(totalSeats) < Number(maxTotalSeats);
}

export function shouldBlockSeatIncrease(
    increment,
    totalSeats,
    maxTotalSeats
) {
    return (
        Number(increment) > 0 &&
        !canIncreaseFreeSeats(totalSeats, maxTotalSeats)
    );
}

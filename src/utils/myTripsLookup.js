export function findTripInLists(tripId, ...lists) {
    if (tripId == null || tripId === '') {
        return null;
    }

    for (const list of lists) {
        if (!Array.isArray(list)) {
            continue;
        }

        const match = list.find(
            (item) => item != null && Number(item.id) === Number(tripId)
        );
        if (match) {
            return match;
        }
    }

    return null;
}

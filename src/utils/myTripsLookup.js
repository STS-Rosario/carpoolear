export function findTripInLists(tripId, ...tripLists) {
    if (tripId == null || tripId === '') {
        return null;
    }

    for (let index = 0; index < tripLists.length; index += 1) {
        const list = tripLists[index];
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

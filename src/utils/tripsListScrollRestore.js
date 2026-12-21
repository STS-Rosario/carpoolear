export function shouldPreserveTripsListOnRemount({
    clearSearch,
    keepSearch,
    hasRouteSearchParams,
    tripsLength,
    scrollOffset
}) {
    if (clearSearch || keepSearch || hasRouteSearchParams) {
        return false;
    }
    if (!tripsLength || tripsLength <= 0) {
        return false;
    }
    return Number(scrollOffset) > 0;
}

export function needsAnotherTripsPageForScrollRestore({
    scrollTarget,
    scrollHeight,
    viewportHeight,
    currentPage,
    savedPage,
    morePages
}) {
    if (!morePages) {
        return false;
    }
    if (savedPage != null && Number(currentPage) < Number(savedPage)) {
        return true;
    }
    if (
        scrollTarget > 0 &&
        scrollHeight < scrollTarget + viewportHeight
    ) {
        return true;
    }
    return false;
}

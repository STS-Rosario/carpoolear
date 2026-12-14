export function createVisibleTabRefreshHandler(onVisible) {
    return function handleVisibilityChange() {
        if (typeof document === 'undefined') {
            return;
        }

        if (document.visibilityState !== 'visible') {
            return;
        }

        onVisible();
    };
}

export function donatePageHref(router) {
    if (!router || typeof router.resolve !== 'function') {
        return '/donate';
    }

    return router.resolve({ name: 'donate' }).href;
}

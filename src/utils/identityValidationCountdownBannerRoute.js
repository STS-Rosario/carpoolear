const SUPPORT_TICKET_ROUTE_NAMES = new Set(['tickets', 'ticket-new', 'ticket-detail']);

/**
 * Large accessibility text on the countdown banner can leave almost no room
 * for support ticket forms; hide it on user ticket screens only.
 *
 * @param {string | null | undefined} routeName
 * @returns {boolean}
 */
export function shouldHideIdentityValidationCountdownBanner(routeName) {
    if (routeName == null || routeName === '') {
        return false;
    }
    return SUPPORT_TICKET_ROUTE_NAMES.has(routeName);
}
const ROUTES_WITHOUT_IDENTITY_COUNTDOWN_BANNER = new Set([
    'tickets',
    'ticket-new',
    'ticket-detail',
    'conversations-list',
    'conversation-chat',
    'new-trip',
    'update-trip',
    'identity_validation',
    'identity_validation_manual',
    'admin-support-tickets',
    'admin-support-ticket-new',
    'admin-support-ticket-detail'
]);

/**
 * Large accessibility text on the countdown banner can leave almost no room
 * for long forms and rich-text composers.
 *
 * @param {string | null | undefined} routeName
 * @returns {boolean}
 */
export function shouldHideIdentityValidationCountdownBanner(routeName) {
    if (routeName == null || routeName === '') {
        return false;
    }
    return ROUTES_WITHOUT_IDENTITY_COUNTDOWN_BANNER.has(routeName);
}

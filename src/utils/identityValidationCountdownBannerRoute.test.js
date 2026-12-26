import { describe, expect, it } from 'vitest';
import { shouldHideIdentityValidationCountdownBanner } from './identityValidationCountdownBannerRoute';

describe('shouldHideIdentityValidationCountdownBanner', () => {
    it('hides on flows with long forms or composers that need vertical space', () => {
        const hidden = [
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
        ];
        hidden.forEach((routeName) => {
            expect(shouldHideIdentityValidationCountdownBanner(routeName)).toBe(true);
        });
    });

    it('shows on other routes so users still see the verification reminder', () => {
        expect(shouldHideIdentityValidationCountdownBanner('trips')).toBe(false);
        expect(shouldHideIdentityValidationCountdownBanner(undefined)).toBe(false);
        expect(shouldHideIdentityValidationCountdownBanner(null)).toBe(false);
    });
});

import { describe, expect, it } from 'vitest';
import { shouldHideIdentityValidationCountdownBanner } from './identityValidationCountdownBannerRoute';

describe('shouldHideIdentityValidationCountdownBanner', () => {
    it('hides on user support ticket screens where the form needs vertical space', () => {
        expect(shouldHideIdentityValidationCountdownBanner('tickets')).toBe(true);
        expect(shouldHideIdentityValidationCountdownBanner('ticket-new')).toBe(true);
        expect(shouldHideIdentityValidationCountdownBanner('ticket-detail')).toBe(true);
    });

    it('shows on other routes so users still see the verification reminder', () => {
        expect(shouldHideIdentityValidationCountdownBanner('trips')).toBe(false);
        expect(shouldHideIdentityValidationCountdownBanner('conversation-chat')).toBe(false);
        expect(shouldHideIdentityValidationCountdownBanner(undefined)).toBe(false);
        expect(shouldHideIdentityValidationCountdownBanner(null)).toBe(false);
    });
});
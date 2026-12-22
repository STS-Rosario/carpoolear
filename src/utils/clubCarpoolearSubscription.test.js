import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../services/api/Donation.js', () => ({
    default: {
        getSubscriptionStatus: vi.fn(),
        cancelSubscription: vi.fn()
    }
}));

describe('clubCarpoolearSubscription', () => {
    beforeEach(() => {
        vi.resetModules();
    });

    it('maps subscription status for in-app cancel eligibility', async () => {
        const donationApi = (await import('../services/api/Donation.js')).default;
        donationApi.getSubscriptionStatus.mockResolvedValue({
            data: {
                can_cancel_in_app: true,
                has_authorized_subscription: true
            }
        });

        const { fetchClubCarpoolearSubscriptionCancelEligibility } = await import(
            './clubCarpoolearSubscription.js'
        );

        await expect(fetchClubCarpoolearSubscriptionCancelEligibility()).resolves.toEqual({
            canCancelInApp: true,
            hasAuthorizedSubscription: true
        });
    });
});

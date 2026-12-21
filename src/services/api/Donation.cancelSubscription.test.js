import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../../classes/TaggedApi', () => {
    return {
        default: class MockTaggedApi {
            delete(url) {
                return Promise.resolve({ url });
            }
        }
    };
});

describe('DonationApi cancelSubscription', () => {
    beforeEach(() => {
        vi.resetModules();
    });

    it('deletes the authenticated user monthly subscription', async () => {
        const donationApi = (await import('./Donation.js')).default;
        const spy = vi.spyOn(donationApi, 'delete');
        await donationApi.cancelSubscription();
        expect(spy).toHaveBeenCalledWith(
            '/api/users/me/donations/subscription',
            {}
        );
    });
});

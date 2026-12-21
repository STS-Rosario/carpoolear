import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../../classes/TaggedApi', () => {
    return {
        default: class MockTaggedApi {
            get(url) {
                return Promise.resolve({ url });
            }

            delete(url) {
                return Promise.resolve({ url });
            }
        }
    };
});

describe('DonationApi subscription status', () => {
    beforeEach(() => {
        vi.resetModules();
    });

    it('gets the authenticated user monthly subscription status', async () => {
        const donationApi = (await import('./Donation.js')).default;
        const spy = vi.spyOn(donationApi, 'get');
        await donationApi.getSubscriptionStatus();
        expect(spy).toHaveBeenCalledWith(
            '/api/users/me/donations/subscription',
            {}
        );
    });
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

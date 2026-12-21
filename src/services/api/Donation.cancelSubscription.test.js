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
        const { default: DonationApi } = await import('./Donation.js');
        const api = new DonationApi();
        const spy = vi.spyOn(api, 'delete');
        await api.cancelSubscription();
        expect(spy).toHaveBeenCalledWith(
            '/api/users/me/donations/subscription',
            {}
        );
    });
});
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { cancelClubCarpoolearSubscription } from './clubCarpoolearSubscription.js';

vi.mock('../services/api/Donation.js', () => ({
    default: {
        cancelSubscription: vi.fn(async () => ({ status: 'cancelled' }))
    }
}));

describe('clubCarpoolearSubscription', () => {
    beforeEach(async () => {
        const donationApi = (await import('../services/api/Donation.js')).default;
        donationApi.cancelSubscription.mockClear();
    });

    it('cancels the Mercado Pago subscription through the donations API', async () => {
        const result = await cancelClubCarpoolearSubscription();
        const donationApi = (await import('../services/api/Donation.js')).default;
        expect(donationApi.cancelSubscription).toHaveBeenCalledTimes(1);
        expect(result).toEqual({ status: 'cancelled' });
    });
});

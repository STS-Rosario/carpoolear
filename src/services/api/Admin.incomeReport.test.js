import { describe, it, expect, vi, beforeEach } from 'vitest';
import AdminApi from './Admin.js';

const networkMock = vi.hoisted(() => ({
    pendingRequest: { add: () => {} },
    get: vi.fn(() => Promise.resolve({})),
    addRequest: vi.fn()
}));

vi.mock('../network.js', () => ({ default: networkMock }));

describe('AdminApi.getIncomeReport', () => {
    beforeEach(() => {
        networkMock.get.mockClear();
    });

    it('GETs the income report with from and to query params', () => {
        new AdminApi().getIncomeReport({
            from: '2026-11-01',
            to: '2026-11-30'
        });

        expect(networkMock.get).toHaveBeenCalledWith(
            '/api/admin/income-report',
            { from: '2026-11-01', to: '2026-11-30' },
            undefined
        );
    });
});

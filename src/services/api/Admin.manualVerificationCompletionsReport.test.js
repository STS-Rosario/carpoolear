import { describe, it, expect, vi, beforeEach } from 'vitest';
import AdminApi from './Admin.js';

const networkMock = vi.hoisted(() => ({
    pendingRequest: { add: () => {} },
    get: vi.fn(() => Promise.resolve({})),
    addRequest: vi.fn()
}));

vi.mock('../network.js', () => ({ default: networkMock }));

describe('AdminApi.getManualVerificationCompletionsReport', () => {
    beforeEach(() => {
        networkMock.get.mockClear();
    });

    it('GETs the completions report with from and to query params', () => {
        new AdminApi().getManualVerificationCompletionsReport({
            from: '2026-07-01',
            to: '2026-07-31'
        });

        expect(networkMock.get).toHaveBeenCalledWith(
            '/api/admin/manual-identity-validation-completions-report',
            { from: '2026-07-01', to: '2026-07-31' },
            undefined
        );
    });
});

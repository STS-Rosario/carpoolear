import { describe, expect, it, vi, afterEach, beforeEach } from 'vitest';
import {
    defaultIncomeReportFilters,
    incomeReportFiltersFromQuery,
    incomeReportFiltersToQuery,
    incomeReportPresetRanges
} from './incomeReportFilters.js';

describe('incomeReportPresetRanges', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 10, 15, 12, 0, 0));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('returns este mes by default', () => {
        expect(incomeReportPresetRanges('this_month')).toEqual({
            from: '2026-11-01',
            to: '2026-11-30'
        });
    });

    it('returns mes pasado', () => {
        expect(incomeReportPresetRanges('last_month')).toEqual({
            from: '2026-10-01',
            to: '2026-10-31'
        });
    });
});

describe('incomeReportFiltersFromQuery', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 10, 15, 12, 0, 0));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('defaults to este mes when query is empty', () => {
        expect(incomeReportFiltersFromQuery({})).toEqual(defaultIncomeReportFilters());
    });

    it('serializes filters for the API', () => {
        expect(
            incomeReportFiltersToQuery({
                from: '2026-09-01',
                to: '2026-09-30'
            })
        ).toEqual({ from: '2026-09-01', to: '2026-09-30' });
    });
});

import { describe, expect, it } from 'vitest';
import dayjs from '../dayjs';
import {
    defaultManualVerificationCompletionsFilters,
    manualVerificationCompletionsPresetRanges,
    manualVerificationCompletionsFiltersFromQuery,
    manualVerificationCompletionsFiltersToQuery
} from './manualVerificationCompletionsReportFilters';

const TODAY = new Date('2026-07-15T12:00:00');

describe('manualVerificationCompletionsPresetRanges', () => {
    it('este mes spans the current calendar month', () => {
        expect(manualVerificationCompletionsPresetRanges('this_month', TODAY)).toEqual({
            from: '2026-07-01',
            to: '2026-07-31'
        });
    });

    it('mes pasado spans the previous calendar month', () => {
        expect(manualVerificationCompletionsPresetRanges('last_month', TODAY)).toEqual({
            from: '2026-06-01',
            to: '2026-06-30'
        });
    });
});

describe('defaultManualVerificationCompletionsFilters', () => {
    it('defaults to este mes', () => {
        expect(defaultManualVerificationCompletionsFilters(TODAY)).toEqual({
            from: '2026-07-01',
            to: '2026-07-31'
        });
    });
});

describe('manualVerificationCompletionsFiltersFromQuery', () => {
    it('reads from and to from the route query', () => {
        expect(
            manualVerificationCompletionsFiltersFromQuery(
                { from: '2026-05-01', to: '2026-05-31' },
                TODAY
            )
        ).toEqual({ from: '2026-05-01', to: '2026-05-31' });
    });
});

describe('manualVerificationCompletionsFiltersToQuery', () => {
    it('maps filters for the URL and API', () => {
        expect(
            manualVerificationCompletionsFiltersToQuery({
                from: '2026-05-01',
                to: '2026-05-31'
            })
        ).toEqual({ from: '2026-05-01', to: '2026-05-31' });
    });
});
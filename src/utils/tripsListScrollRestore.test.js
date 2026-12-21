import { describe, expect, it } from 'vitest';
import {
    needsAnotherTripsPageForScrollRestore,
    shouldPreserveTripsListOnRemount
} from './tripsListScrollRestore.js';

describe('shouldPreserveTripsListOnRemount', () => {
    it('keeps the in-memory list when returning with a saved scroll offset', () => {
        expect(
            shouldPreserveTripsListOnRemount({
                clearSearch: false,
                keepSearch: false,
                hasRouteSearchParams: false,
                tripsLength: 40,
                scrollOffset: 1200
            })
        ).toBe(true);
    });

    it('does not preserve when clearing search or hydrating from route filters', () => {
        expect(
            shouldPreserveTripsListOnRemount({
                clearSearch: true,
                keepSearch: false,
                hasRouteSearchParams: false,
                tripsLength: 40,
                scrollOffset: 1200
            })
        ).toBe(false);
        expect(
            shouldPreserveTripsListOnRemount({
                clearSearch: false,
                keepSearch: false,
                hasRouteSearchParams: true,
                tripsLength: 40,
                scrollOffset: 1200
            })
        ).toBe(false);
    });

    it('does not preserve an empty list or zero scroll offset', () => {
        expect(
            shouldPreserveTripsListOnRemount({
                clearSearch: false,
                keepSearch: false,
                hasRouteSearchParams: false,
                tripsLength: 0,
                scrollOffset: 1200
            })
        ).toBe(false);
        expect(
            shouldPreserveTripsListOnRemount({
                clearSearch: false,
                keepSearch: false,
                hasRouteSearchParams: false,
                tripsLength: 20,
                scrollOffset: 0
            })
        ).toBe(false);
    });
});

describe('needsAnotherTripsPageForScrollRestore', () => {
    it('loads until the saved page index is reached', () => {
        expect(
            needsAnotherTripsPageForScrollRestore({
                scrollTarget: 200,
                scrollHeight: 3000,
                viewportHeight: 800,
                currentPage: 1,
                savedPage: 3,
                morePages: true
            })
        ).toBe(true);
        expect(
            needsAnotherTripsPageForScrollRestore({
                scrollTarget: 200,
                scrollHeight: 3000,
                viewportHeight: 800,
                currentPage: 3,
                savedPage: 3,
                morePages: true
            })
        ).toBe(false);
    });

    it('loads until the document is tall enough for the scroll target', () => {
        expect(
            needsAnotherTripsPageForScrollRestore({
                scrollTarget: 2500,
                scrollHeight: 1800,
                viewportHeight: 800,
                currentPage: 3,
                savedPage: 3,
                morePages: true
            })
        ).toBe(true);
        expect(
            needsAnotherTripsPageForScrollRestore({
                scrollTarget: 2500,
                scrollHeight: 3400,
                viewportHeight: 800,
                currentPage: 3,
                savedPage: 3,
                morePages: true
            })
        ).toBe(false);
    });

    it('stops when there are no more pages', () => {
        expect(
            needsAnotherTripsPageForScrollRestore({
                scrollTarget: 9000,
                scrollHeight: 1000,
                viewportHeight: 800,
                currentPage: 2,
                savedPage: 5,
                morePages: false
            })
        ).toBe(false);
    });
});

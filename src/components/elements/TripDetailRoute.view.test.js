import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(
    path.resolve(__dirname, 'TripDetailRoute.vue'),
    'utf8'
);

describe('TripDetailRoute.vue', () => {
    it('renders trip-card style route timeline and date/time chips', () => {
        expect(src).toContain('trip-detail__route');
        expect(src).toContain('getTripRouteStopRows');
        expect(src).toContain('routeRows');
        expect(src).toContain('trip-detail__route-segment');
        expect(src).toContain('trip-detail__route-marker--stop');
        expect(src).toContain('formatTripCardDate');
        expect(src).toContain('formatTripCardTime');
        expect(src).toContain('trip-detail__chip');
        expect(src).toContain('fa-calendar');
        expect(src).toContain('fa-clock-o');
        expect(src).toContain('tripDetailRouteVia');
        expect(src).toContain('viaNumber');
        expect(src).toContain('tripDetailViewOnMap');
        expect(src).toContain('fa-map-o');
        expect(src).toContain("$emit('view-on-map')");
    });
});

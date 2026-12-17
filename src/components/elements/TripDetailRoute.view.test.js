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

    it('places a primary view-on-map button before the date and time', () => {
        const css = fs.readFileSync(
            path.resolve(__dirname, '../../styles/components/trip-detail.css'),
            'utf8'
        );
        expect(src.indexOf('trip-detail__map-link')).toBeLessThan(
            src.indexOf('fa-calendar')
        );
        expect(src.indexOf('class="trip-detail__map-link"')).toBeLessThan(
            src.indexOf('class="trip-detail__schedule"')
        );
        expect(css).toMatch(
            /trip-detail__map-link[\s\S]*?align-self:\s*flex-start/
        );
        expect(css).toMatch(
            /trip-detail__map-link[\s\S]*?background:\s*var\(--ds-action/
        );
        expect(css).toMatch(
            /trip-detail__map-link \.fa[\s\S]*?color:\s*var\(--ds-action-on/
        );
    });
});

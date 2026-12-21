import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'TripDisplay.vue');
const source = fs.readFileSync(viewPath, 'utf8');

describe('TripDisplay profile navigation', () => {
    it('uses router-link with a shared visible-link class instead of plain click handlers', () => {
        expect(source).toContain('trip-display-profile-link');
        expect(source).toContain('<router-link');
        expect(source).toContain(':to="{ name: \'profile\', params: { id:');
        expect(source).not.toMatch(/v-on:click="openProfile/);
    });

    it('groups passenger request links via a helper', () => {
        expect(source).toContain('passengerRequestsByState');
    });
});

describe('TripDisplay car details', () => {
    it('shows structured car details component', () => {
        expect(source).toContain('TripCarDetails');
        expect(source).toContain(':car="trip.car"');
    });
});

describe('TripDisplay admin modal layout', () => {
    it('uses a large modal and neutralizes bootstrap row gutters so content is not clipped', () => {
        expect(source).toMatch(/<Modal[\s\S]*?size="large"/);
        expect(source).toContain('trip-display-body');
        expect(source).toMatch(
            /\.trip-display-body\s*:deep\(\.row\)\s*\{[^}]*margin-left:\s*0/
        );
        expect(source).toMatch(
            /\.trip-display-body\s*:deep\(\.row\)\s*\{[^}]*margin-right:\s*0/
        );
    });
});

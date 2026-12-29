import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'MyTrips.vue');
const source = fs.readFileSync(viewPath, 'utf8');

function getTripComponentTags() {
    return source.match(/<Trip[\s\S]*?(?:\/>|<\/Trip>)/g) || [];
}

describe('MyTrips findTrip', () => {
    it('resolves pending request trips from active and historical lists', () => {
        expect(source).toContain('findTripInLists');
        expect(source).toMatch(
            /findTrip\(id\)\s*\{[\s\S]*findTripInLists\([\s\S]*this\.oldTrips[\s\S]*this\.oldPassengerTrips/
        );
    });
});

describe('MyTrips category sort order', () => {
    it('sorts upcoming trips oldest first and past trips newest first', () => {
        expect(source).toContain('sortTripsOldestFirst');
        expect(source).toContain('sortTripsNewestFirst');
        expect(source).toMatch(
            /sortedTrips\(\)\s*\{[\s\S]*sortTripsOldestFirst\(this\.trips\)/
        );
        expect(source).toMatch(
            /sortedSeatRequests\(\)\s*\{[\s\S]*sortTripsOldestFirst\(this\.seatRequests\)/
        );
        expect(source).toMatch(
            /sortedPendingRequest\(\)\s*\{[\s\S]*sortTripsOldestFirst\(this\.pendingRequest\)/
        );
        expect(source).toMatch(
            /sortedPendingPaymentRequests\(\)\s*\{[\s\S]*sortTripsOldestFirst\(this\.pendingPaymentRequests\)/
        );
        expect(source).toMatch(
            /sortedOldTrips\(\)\s*\{[\s\S]*sortTripsNewestFirst\(this\.oldTrips\)/
        );
        expect(source).toMatch(
            /sortedOldPassengerTrips\(\)\s*\{[\s\S]*sortTripsNewestFirst\(this\.oldPassengerTrips\)/
        );
        expect(source).toMatch(
            /sortedPendingRates\(\)\s*\{[\s\S]*sortTripsNewestFirst\(this\.pendingRates\)/
        );
        expect(source).toContain('v-for="trip in sortedTrips"');
        expect(source).toContain('v-for="trip in sortedOldTrips"');
        expect(source).toContain('v-for="trip in sortedOldPassengerTrips"');
        expect(source).not.toContain('v-for="trip in trips"');
        expect(source).not.toContain('v-for="trip in oldTrips"');
        expect(source).not.toContain('v-for="trip in oldPassengerTrips"');
    });
});

describe('MyTrips seat requests section', () => {
    it('shows solicitudes de asiento instead of proximos viajes como pasajero', () => {
        expect(source).toContain("$t('solicitudesDeAsiento')");
        expect(source).toContain('SeatRequestTrip');
        expect(source).not.toContain("$t('viajesEstoySubido')");
        expect(source).not.toContain('passengerTrips');
    });
});

describe('MyTrips subscription alerts list', () => {
    it('renders subscriptions sorted by passengers then drivers then date then name', () => {
        expect(source).toContain('sortSubscriptions');
        expect(source).toContain('sortedSubscriptions');
        expect(source).toContain('v-for="subs in sortedSubscriptions"');
        expect(source).not.toContain('v-for="subs in subscriptions"');
    });
});

describe('MyTrips trip card navigation', () => {
    it('disables trip info modal on every trip card so clicks go to detail page', () => {
        const tripTags = getTripComponentTags();

        expect(tripTags.length).toBe(3);

        tripTags.forEach((tag) => {
            expect(tag).toContain(':clickModal="false"');
        });
    });

    it('does not use admin-only trip modal pattern from profile or admin views', () => {
        expect(source).not.toContain(':clickModal="true"');
        expect(source).not.toContain(':clickModal="user.is_admin"');
    });
});

describe('MyTrips pending rates carpoodatos modal', () => {
    it('does not show the carpoodatos hint modal for pending ratings', () => {
        expect(source).not.toContain('showModalPendingRates');
        expect(source).not.toContain('carpoodatosImportanteCalificar');
        expect(source).not.toContain('carpoodatosTiempoCalificar');
        expect(source).not.toContain('carpoodatosNoBorrar');
        expect(source).not.toContain('carpoodatosDeciLoQuePensas');
    });
});

describe('MyTrips scroll to query loc', () => {
    it('waits for DOM and guards missing scroll targets', () => {
        expect(source).toContain('this.$nextTick');
        expect(source).toMatch(/if \(domNode\) \{[\s\S]*offsetTop/);
    });
});

describe('MyTrips donation after positive rating', () => {
    it('does not render the donation request modal', () => {
        expect(source).not.toContain('showModalRequestDonation');
        expect(source).not.toContain('v-if="showModalRequestDonation"');
    });

    it('redirects to the full-page donation prompt after a positive rating', () => {
        expect(source).toContain('shouldPromptDonationAfterRating');
        expect(source).toMatch(/name:\s*'donate-after-rating'/);
        expect(source).toMatch(/params:\s*\{\s*tripId/);
    });

    it('does not read needs_sellado when the rated trip is missing', () => {
        expect(source).not.toMatch(/!data\.trip\.needs_sellado/);
        expect(source).toContain('data.trip?.needs_sellado');
    });
});

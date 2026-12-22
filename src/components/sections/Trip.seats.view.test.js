// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import i18n from '../../i18n';
import dialogs from '../../services/dialogs.js';

vi.mock('../../services/dialogs.js', () => ({
    default: { message: vi.fn() }
}));

const changeSeatsMock = vi.fn();

vi.mock('../../stores/trips', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        useTripsStore: () => ({
            changeSeats: changeSeatsMock,
            remove: vi.fn()
        })
    };
});

vi.mock('../../stores/conversations', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        useConversationsStore: () => ({
            openTripGroupChat: vi.fn()
        })
    };
});

function ownerTrip(overrides = {}) {
    return {
        id: 42,
        is_passenger: false,
        seats_available: 1,
        total_seats: 0,
        user: { id: 7, name: 'Emilio', image: '' },
        from_town: 'Carro Quemado',
        to_town: 'Don Torcuato',
        trip_date: '2026-11-10 12:00:00',
        ...overrides
    };
}

async function mountOwnerCard(tripOverrides = {}) {
    const pinia = createPinia();
    setActivePinia(pinia);
    const { useAuthStore } = await import('../../stores/auth');
    useAuthStore().$patch({
        user: { id: 7, name: 'Emilio' },
        appConfig: { max_cards_per_row: 2 }
    });

    const { default: Trip } = await import('./Trip.vue');
    return mount(Trip, {
        props: {
            trip: ownerTrip(tripOverrides),
            user: { id: 7, name: 'Emilio' },
            enableChangeSeats: true
        },
        global: {
            plugins: [pinia, i18n],
            stubs: {
                TripCardShell: {
                    template: '<div><slot name="footer-extra" /></div>'
                },
                AppButton: true,
                tripDisplay: true,
                WeeklySchedule: true
            },
            mocks: {
                $router: { push: vi.fn() }
            }
        }
    });
}

describe('Trip card quick free seats stepper', () => {
    beforeEach(() => {
        changeSeatsMock.mockReset();
        changeSeatsMock.mockResolvedValue({
            seats_available: 0,
            total_seats: 0
        });
    });

    it('keeps decrease enabled at one free seat so 0 is allowed even if total_seats is out of sync', async () => {
        const wrapper = await mountOwnerCard();
        const minus = wrapper.get(
            'button[aria-label="Disminuir en uno la cantidad de asientos"]'
        );

        expect(minus.element.disabled).toBe(false);
        wrapper.unmount();
    });

    it('sends a decrement when one free seat remains', async () => {
        const wrapper = await mountOwnerCard({
            total_seats: 1,
            seats_available: 1
        });
        const minus = wrapper.get(
            'button[aria-label="Disminuir en uno la cantidad de asientos"]'
        );

        await minus.trigger('click');
        await flushPromises();

        expect(changeSeatsMock).toHaveBeenCalledWith({
            id: 42,
            increment: -1
        });
        expect(wrapper.get('.trip_seats-available_value').text()).toBe('0');
        wrapper.unmount();
    });

    it('shows a modal instead of calling the API when increase is at capacity', async () => {
        const wrapper = await mountOwnerCard({
            total_seats: 4,
            max_total_seats: 4,
            seats_available: 4
        });
        const plus = wrapper.get(
            'button[aria-label="Aumentar en uno la cantidad de asientos"]'
        );

        expect(plus.element.disabled).toBe(false);
        await plus.trigger('click');
        await flushPromises();

        expect(changeSeatsMock).not.toHaveBeenCalled();
        expect(dialogs.message).not.toHaveBeenCalled();
        expect(
            wrapper
                .get('#trip-seat-capacity-exceeded-modal')
                .text()
        ).toContain(
            'No podes superar la cantidad de asientos que definiste para el auto'
        );
        wrapper.unmount();
    });

    it('closes the capacity modal when OK is pressed', async () => {
        const wrapper = await mountOwnerCard({
            total_seats: 2,
            max_total_seats: 2,
            seats_available: 2
        });
        const plus = wrapper.get(
            'button[aria-label="Aumentar en uno la cantidad de asientos"]'
        );

        await plus.trigger('click');
        await flushPromises();

        const okButton = wrapper.get(
            '#trip-seat-capacity-exceeded-modal button'
        );
        await okButton.trigger('click');
        await flushPromises();

        expect(
            wrapper.find('#trip-seat-capacity-exceeded-modal').exists()
        ).toBe(false);
        wrapper.unmount();
    });

    it('shows the capacity modal when the API returns trip_seats_exceeds_max', async () => {
        changeSeatsMock.mockRejectedValue({
            status: 422,
            data: { errors: { error: ['trip_seats_exceeds_max'] } }
        });
        const wrapper = await mountOwnerCard({
            total_seats: 2,
            max_total_seats: 4,
            seats_available: 2
        });
        const plus = wrapper.get(
            'button[aria-label="Aumentar en uno la cantidad de asientos"]'
        );

        await plus.trigger('click');
        await flushPromises();

        expect(dialogs.message).not.toHaveBeenCalled();
        expect(wrapper.find('#trip-seat-capacity-exceeded-modal').exists()).toBe(
            true
        );
        wrapper.unmount();
    });

    it('keeps increase enabled below the trip maximum after lowering seats', async () => {
        const wrapper = await mountOwnerCard({
            total_seats: 2,
            max_total_seats: 4,
            seats_available: 2
        });
        const plus = wrapper.get(
            'button[aria-label="Aumentar en uno la cantidad de asientos"]'
        );

        expect(plus.element.disabled).toBe(false);
        wrapper.unmount();
    });
});

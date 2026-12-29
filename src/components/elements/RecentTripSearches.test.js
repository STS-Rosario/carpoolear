// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import i18n from '../../i18n';
import RecentTripSearches from './RecentTripSearches.vue';

const searches = [1, 2, 3, 4].map((id) => ({
    origin_id: id,
    origin_name: `Origin ${id}`,
    destination_id: 10,
    destination_name: 'Rosario',
    is_passenger: false
}));

function mountList(props) {
    return mount(RecentTripSearches, { props, global: { plugins: [i18n] } });
}

describe('RecentTripSearches', () => {
    it('renders nothing without searches', () => {
        const wrapper = mountList({ searches: [] });
        expect(wrapper.find('[data-testid="recent-searches"]').exists()).toBe(false);
    });

    it('shows every search on desktop and three on mobile', () => {
        const count = (wrapper) =>
            wrapper.findAll('[data-testid="recent-search"]').length;
        expect(count(mountList({ searches }))).toBe(4);
        expect(count(mountList({ searches, isMobile: true }))).toBe(3);
    });

    it('labels missing places and the date', () => {
        const wrapper = mountList({
            searches: [
                { destination_name: 'Rosario', destination_id: 1, date: '2026-06-20' }
            ]
        });
        const text = wrapper.find('[data-testid="recent-search"]').text();
        expect(text).toContain('Cualquier origen → Rosario');
        expect(text).toContain('20 jun');
    });

    it('emits select, remove and clear', async () => {
        const wrapper = mountList({ searches });
        await wrapper.findAll('[data-testid="recent-search"]')[1].trigger('click');
        await wrapper
            .findAll('[data-testid="recent-search-remove"]')[2]
            .trigger('click');
        await wrapper.find('[data-testid="recent-searches-clear"]').trigger('click');

        expect(wrapper.emitted('select')).toEqual([[searches[1]]]);
        expect(wrapper.emitted('remove')).toEqual([[searches[2]]]);
        expect(wrapper.emitted('clear')).toHaveLength(1);
    });
});

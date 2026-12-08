// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import i18n from '../../i18n';
import AdminIncomeReport from './AdminIncomeReport.vue';

const apiMock = vi.hoisted(() => ({
    getIncomeReport: vi.fn()
}));

vi.mock('../../services/api', () => ({
    AdminApi: class {
        getIncomeReport(filters) {
            return apiMock.getIncomeReport(filters);
        }
    }
}));

vi.mock('../layouts/AdminLayout.vue', async () => {
    const { h } = await import('vue');
    return {
        default: {
            name: 'AdminLayout',
            render() {
                return h('div', { class: 'admin-layout-stub' }, this.$slots.default && this.$slots.default());
            }
        }
    };
});

const ROUTE_PATH = '/admin/income-report';

const sampleReport = {
    filters: { from: '2026-11-01', to: '2026-11-30' },
    lines: [
        {
            line: 'un_litro_sellado',
            item_count: 2,
            amount_cents: 551500,
            amount_ars: 5515,
            note: '100% cobrado'
        },
        {
            line: 'TOTAL_carpoolear_earnings',
            item_count: null,
            amount_cents: 1200000,
            amount_ars: 12000,
            note: 'Sellado, donaciones y club al 90% + manual al 25%'
        }
    ]
};

async function mountReport(url = ROUTE_PATH) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            {
                path: ROUTE_PATH,
                name: 'admin-income-report',
                component: AdminIncomeReport
            }
        ]
    });
    router.push(url);
    await router.isReady();
    const wrapper = mount(AdminIncomeReport, {
        global: { plugins: [router, i18n] }
    });
    await flushPromises();
    return { wrapper, router };
}

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 15, 12, 0, 0));
    apiMock.getIncomeReport.mockReset();
    apiMock.getIncomeReport.mockResolvedValue(sampleReport);
});

afterEach(() => {
    vi.useRealTimers();
});

describe('AdminIncomeReport', () => {
    it('requests este mes by default on mount', async () => {
        await mountReport();

        expect(apiMock.getIncomeReport).toHaveBeenCalledWith({
            from: '2026-11-01',
            to: '2026-11-30'
        });
    });

    it('renders report rows', async () => {
        const { wrapper } = await mountReport();

        expect(wrapper.find('[data-testid="ir-table"]').exists()).toBe(true);
        expect(wrapper.text()).toContain('Un litro para Carpoolear - bruto');
        expect(wrapper.text()).toMatch(/\$\s*5\.515/);
    });

    it('applies mes pasado preset', async () => {
        const { wrapper } = await mountReport();

        await wrapper.get('[data-testid="ir-preset-last-month"]').trigger('click');
        await flushPromises();

        expect(apiMock.getIncomeReport).toHaveBeenLastCalledWith({
            from: '2026-10-01',
            to: '2026-10-31'
        });
    });
});

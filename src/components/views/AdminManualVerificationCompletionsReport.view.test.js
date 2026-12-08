// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import i18n from '../../i18n';
import AdminManualVerificationCompletionsReport from './AdminManualVerificationCompletionsReport.vue';

const apiMock = vi.hoisted(() => ({
    getManualVerificationCompletionsReport: vi.fn()
}));

vi.mock('../../services/api', () => ({
    AdminApi: class {
        getManualVerificationCompletionsReport(filters) {
            return apiMock.getManualVerificationCompletionsReport(filters);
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

const ROUTE_PATH = '/admin/manual-verification-completions-report';

const sampleReport = {
    filters: { from: '2026-07-01', to: '2026-07-31' },
    rows: [
        { admin_id: 10, admin_name: 'Reviewer A', verifications_completed: 2 },
        { admin_id: null, admin_name: 'TOTAL', verifications_completed: 2 }
    ]
};

async function mountReport(url = ROUTE_PATH) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            {
                path: ROUTE_PATH,
                name: 'admin-manual-verification-completions-report',
                component: AdminManualVerificationCompletionsReport
            }
        ]
    });
    router.push(url);
    await router.isReady();
    const wrapper = mount(AdminManualVerificationCompletionsReport, {
        global: { plugins: [router, i18n] }
    });
    await flushPromises();
    return { wrapper, router };
}

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 6, 15, 12, 0, 0));
    apiMock.getManualVerificationCompletionsReport.mockReset();
    apiMock.getManualVerificationCompletionsReport.mockResolvedValue(sampleReport);
});

afterEach(() => {
    vi.useRealTimers();
});

describe('AdminManualVerificationCompletionsReport', () => {
    it('requests este mes by default on mount', async () => {
        await mountReport();

        expect(apiMock.getManualVerificationCompletionsReport).toHaveBeenCalledWith({
            from: '2026-07-01',
            to: '2026-07-31'
        });
    });

    it('renders completion counts per admin', async () => {
        const { wrapper } = await mountReport();

        expect(wrapper.find('h2').text()).toBe('Reporte verificaciones manuales');
        const table = wrapper.find('[data-testid="mvcr-table"]');
        expect(table.text()).toContain('Reviewer A');
        expect(table.text()).toContain('2');
        expect(table.text()).toContain('TOTAL');
    });

    it('applies mes pasado preset and refetches', async () => {
        const { wrapper } = await mountReport();

        await wrapper.find('[data-testid="mvcr-preset-last-month"]').trigger('click');
        await flushPromises();

        expect(apiMock.getManualVerificationCompletionsReport).toHaveBeenLastCalledWith({
            from: '2026-06-01',
            to: '2026-06-30'
        });
    });
});

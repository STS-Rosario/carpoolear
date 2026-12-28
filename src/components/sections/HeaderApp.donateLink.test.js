// @vitest-environment happy-dom
// @vitest-environment-options { "url": "https://carpoolear.com.ar/" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import i18n from '../../i18n';

const capacitorMock = vi.hoisted(() => ({
    isNativePlatform: vi.fn(() => false),
    getPlatform: vi.fn(() => 'web')
}));

vi.mock('@capacitor/core', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        Capacitor: {
            ...actual.Capacitor,
            isNativePlatform: capacitorMock.isNativePlatform,
            getPlatform: capacitorMock.getPlatform
        }
    };
});

const routerPush = vi.hoisted(() => vi.fn());

vi.mock('../../router', () => ({ default: { push: routerPush } }));

const HEADER_ROUTE_NAMES = [
    'trips',
    'my-trips',
    'conversations-list',
    'new-trip',
    'login',
    'register',
    'notifications',
    'donate'
];

const stubs = {
    IdentityValidationCountdownBanner: true,
    HeaderMenuDropdown: true,
    UserRatingsCounts: true,
    svgItem: true,
    dropdown: true
};

let currentRouter;

function setPlatform(platform) {
    capacitorMock.isNativePlatform.mockReturnValue(platform !== 'web');
    capacitorMock.getPlatform.mockReturnValue(platform);
}

async function mountLoggedInMobileHeader({ user = { id: 42, name: 'Ana' } } = {}) {
    const pinia = createPinia();
    setActivePinia(pinia);

    const { useAuthStore } = await import('../../stores/auth');
    const { useDeviceStore } = await import('../../stores/device');
    useAuthStore().$patch({ auth: !!user, user });
    useDeviceStore().$patch({ resolution: { width: 375, height: 800 } });

    const router = createRouter({
        history: createMemoryHistory(),
        routes: HEADER_ROUTE_NAMES.map((name) => ({
            path: name === 'trips' ? '/' : `/${name}`,
            name,
            component: { render: () => null }
        }))
    });
    router.push('/');
    await router.isReady();
    currentRouter = router;

    const { default: HeaderApp } = await import('./HeaderApp.vue');
    return mount(HeaderApp, {
        global: {
            plugins: [pinia, router, i18n],
            stubs,
            directives: { imgSrc: {} }
        }
    });
}

describe('HeaderApp Aportar button', () => {
    beforeEach(() => {
        routerPush.mockClear();
        vi.stubEnv('VITE_API_URL', 'https://www.carpoolear.com.ar');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        setPlatform('web');
    });

    it.each(['web', 'android', 'ios'])(
        'on %s opens the in-app donation page with router.push (no donate anchor)',
        async (platform) => {
            setPlatform(platform);
            const wrapper = await mountLoggedInMobileHeader();

            const donateButtons = wrapper
                .findAll('.app-button--header-donate')
                .filter((node) => node.element.tagName === 'BUTTON');
            expect(donateButtons).toHaveLength(2);
            expect(wrapper.find('a[href*="aportar"]').exists()).toBe(false);
            expect(wrapper.find('a[href*="/donate"]').exists()).toBe(false);

            await donateButtons[0].trigger('click');
            await flushPromises();

            expect(routerPush).toHaveBeenCalledWith({ name: 'donate' });
            expect(currentRouter.currentRoute.value.name).not.toBe('donate');
        }
    );

    it('on web opens the in-app donation page for logged-out visitors', async () => {
        setPlatform('web');
        const wrapper = await mountLoggedInMobileHeader({ user: null });

        const donateButtons = wrapper
            .findAll('.app-button--header-donate')
            .filter((node) => node.element.tagName === 'BUTTON');
        expect(donateButtons.length).toBeGreaterThan(0);
        expect(wrapper.find('a[href*="aportar"]').exists()).toBe(false);

        await donateButtons[0].trigger('click');
        await flushPromises();

        expect(routerPush).toHaveBeenCalledWith({ name: 'donate' });
    });
});

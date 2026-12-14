// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import AppBannerCarousel from './AppBannerCarousel.vue';

describe('AppBannerCarousel', () => {
    const slides = [
        { image: 'https://cdn.example.com/a.png', url: '/one' },
        { image: 'https://cdn.example.com/b.png', url: '/two' }
    ];

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders dot navigation for each slide', () => {
        const wrapper = mount(AppBannerCarousel, {
            props: { slides, intervalMs: 5000 }
        });
        expect(wrapper.findAll('.banner-carousel__dot')).toHaveLength(2);
    });

    it('advances to the next slide every 5 seconds by default', async () => {
        const wrapper = mount(AppBannerCarousel, {
            props: { slides }
        });
        expect(wrapper.find('.banner-carousel__slide--active img').attributes('src')).toBe(
            slides[0].image
        );

        await vi.advanceTimersByTimeAsync(5000);
        await flushPromises();

        expect(wrapper.find('.banner-carousel__slide--active img').attributes('src')).toBe(
            slides[1].image
        );
    });

    it('pauses auto-advance while the pointer is over the carousel', async () => {
        const wrapper = mount(AppBannerCarousel, {
            props: { slides }
        });

        await wrapper.trigger('mouseenter');
        await vi.advanceTimersByTimeAsync(10000);
        await flushPromises();

        expect(wrapper.find('.banner-carousel__slide--active img').attributes('src')).toBe(
            slides[0].image
        );

        await wrapper.trigger('mouseleave');
        await vi.advanceTimersByTimeAsync(5000);
        await flushPromises();

        expect(wrapper.find('.banner-carousel__slide--active img').attributes('src')).toBe(
            slides[1].image
        );
    });

    it('switches slides when a dot is clicked', async () => {
        const wrapper = mount(AppBannerCarousel, {
            props: { slides }
        });
        await wrapper.findAll('.banner-carousel__dot')[1].trigger('click');
        expect(wrapper.find('.banner-carousel__slide--active img').attributes('src')).toBe(
            slides[1].image
        );
    });
});

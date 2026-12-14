import { describe, expect, it } from 'vitest';
import {
    parseBannerCommaList,
    resolveAppBannerAsset,
    resolveAppBannerSlides,
    shouldShowAppBanner,
    shouldUseAppBannerCarousel
} from './appBanner.js';

describe('parseBannerCommaList', () => {
    it('returns empty array for empty or missing values', () => {
        expect(parseBannerCommaList('')).toEqual([]);
        expect(parseBannerCommaList(null)).toEqual([]);
        expect(parseBannerCommaList(undefined)).toEqual([]);
    });

    it('splits comma-separated values and trims whitespace', () => {
        expect(parseBannerCommaList(' a.png , b.png,c.png ')).toEqual([
            'a.png',
            'b.png',
            'c.png'
        ]);
    });

    it('drops empty segments from consecutive commas', () => {
        expect(parseBannerCommaList('a.png,,b.png')).toEqual(['a.png', 'b.png']);
    });
});

describe('resolveAppBannerSlides', () => {
    it('returns a single slide for one image and url', () => {
        expect(
            resolveAppBannerSlides(
                {
                    image: 'https://cdn.example.com/one.png',
                    url: 'https://example.com/one'
                },
                false
            )
        ).toEqual([
            {
                image: 'https://cdn.example.com/one.png',
                url: 'https://example.com/one'
            }
        ]);
    });

    it('pairs comma-separated images and urls by index on desktop', () => {
        expect(
            resolveAppBannerSlides(
                {
                    image: 'a.png,b.png',
                    url: '/one,/two'
                },
                false
            )
        ).toEqual([
            { image: 'a.png', url: '/one' },
            { image: 'b.png', url: '/two' }
        ]);
    });

    it('uses mobile fields when present and isMobile is true', () => {
        expect(
            resolveAppBannerSlides(
                {
                    image: 'd1.png,d2.png',
                    url: '/d-one,/d-two',
                    image_mobile: 'm1.png,m2.png',
                    url_mobile: '/m-one,/m-two'
                },
                true
            )
        ).toEqual([
            { image: 'm1.png', url: '/m-one' },
            { image: 'm2.png', url: '/m-two' }
        ]);
    });

    it('reuses the first url when there are more images than urls', () => {
        expect(
            resolveAppBannerSlides(
                {
                    image: 'a.png,b.png,c.png',
                    url: '/only'
                },
                false
            )
        ).toEqual([
            { image: 'a.png', url: '/only' },
            { image: 'b.png', url: '/only' },
            { image: 'c.png', url: '/only' }
        ]);
    });
});

describe('shouldUseAppBannerCarousel', () => {
    it('is false for zero or one slide', () => {
        expect(shouldUseAppBannerCarousel([])).toBe(false);
        expect(
            shouldUseAppBannerCarousel([{ image: 'a.png', url: '/x' }])
        ).toBe(false);
    });

    it('is true when there are multiple slides', () => {
        expect(
            shouldUseAppBannerCarousel([
                { image: 'a.png', url: '/one' },
                { image: 'b.png', url: '/two' }
            ])
        ).toBe(true);
    });
});

describe('shouldShowAppBanner', () => {
    const banner = {
        image: 'https://cdn.example.com/banner-verif.png',
        url: 'https://www.carpoolear.com.ar/lucro'
    };

    it('returns false when banner has no url', () => {
        expect(shouldShowAppBanner({ image: 'x', url: '' })).toBe(false);
        expect(shouldShowAppBanner(null)).toBe(false);
    });

    it('shows the banner whenever url is set, regardless of verification', () => {
        expect(shouldShowAppBanner(banner)).toBe(true);
        expect(
            shouldShowAppBanner({
                image: 'https://cdn.example.com/donation.png',
                url: '/donate'
            })
        ).toBe(true);
    });
});

describe('resolveAppBannerAsset', () => {
    const banner = {
        image: 'https://cdn.example.com/banner.png',
        url: 'https://example.com/desktop',
        image_mobile: 'https://cdn.example.com/banner_mobile.png',
        url_mobile: 'https://example.com/mobile'
    };

    it('returns null when there is no banner', () => {
        expect(resolveAppBannerAsset(null, false)).toBeNull();
        expect(resolveAppBannerAsset(undefined, true)).toBeNull();
    });

    it('returns desktop image and url when not mobile', () => {
        expect(resolveAppBannerAsset(banner, false)).toEqual({
            image: 'https://cdn.example.com/banner.png',
            url: 'https://example.com/desktop'
        });
    });

    it('returns mobile image and url when mobile', () => {
        expect(resolveAppBannerAsset(banner, true)).toEqual({
            image: 'https://cdn.example.com/banner_mobile.png',
            url: 'https://example.com/mobile'
        });
    });

    it('falls back to desktop image when mobile image is missing', () => {
        expect(
            resolveAppBannerAsset(
                { image: 'desktop.png', url: 'https://example.com/desktop' },
                true
            )
        ).toEqual({ image: 'desktop.png', url: 'https://example.com/desktop' });
    });

    it('falls back to desktop image when mobile image is empty', () => {
        expect(
            resolveAppBannerAsset(
                {
                    image: 'desktop.png',
                    url: 'https://example.com/desktop',
                    image_mobile: '',
                    url_mobile: 'https://example.com/mobile'
                },
                true
            )
        ).toEqual({
            image: 'desktop.png',
            url: 'https://example.com/mobile'
        });
    });

    it('falls back to desktop url when mobile url is empty', () => {
        expect(
            resolveAppBannerAsset(
                {
                    image: 'desktop.png',
                    url: 'https://example.com/desktop',
                    image_mobile: 'mobile.png',
                    url_mobile: ''
                },
                true
            )
        ).toEqual({
            image: 'mobile.png',
            url: 'https://example.com/desktop'
        });
    });
});

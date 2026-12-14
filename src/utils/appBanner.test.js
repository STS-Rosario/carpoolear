import { describe, expect, it } from 'vitest';
import {
    isAccountVerificationBannerSlide,
    parseBannerCommaList,
    prepareAppBannerSlidesForUser,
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

    it('pairs each image with the url at the same index only', () => {
        expect(
            resolveAppBannerSlides(
                {
                    image: 'a.png,b.png,c.png',
                    url: '/one,/two'
                },
                false
            )
        ).toEqual([
            { image: 'a.png', url: '/one' },
            { image: 'b.png', url: '/two' },
            { image: 'c.png', url: '' }
        ]);
    });

    it('uses only desktop fields when not mobile', () => {
        expect(
            resolveAppBannerSlides(
                {
                    image: 'desktop.png',
                    url: '/desktop',
                    image_mobile: 'mobile.png',
                    url_mobile: '/mobile'
                },
                false
            )
        ).toEqual([{ image: 'desktop.png', url: '/desktop' }]);
    });

    it('uses only mobile fields when mobile, without desktop fallback', () => {
        expect(
            resolveAppBannerSlides(
                {
                    image: 'desktop.png',
                    url: '/desktop',
                    image_mobile: 'm1.png,m-verif.png',
                    url_mobile: '/m-one,/m-verif'
                },
                true
            )
        ).toEqual([
            { image: 'm1.png', url: '/m-one' },
            { image: 'm-verif.png', url: '/m-verif' }
        ]);
        expect(
            resolveAppBannerSlides(
                {
                    image: 'desktop.png',
                    url: '/desktop',
                    image_mobile: '',
                    url_mobile: '/mobile-only'
                },
                true
            )
        ).toEqual([]);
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

describe('isAccountVerificationBannerSlide', () => {
    it('returns true when slide image URL contains "verif"', () => {
        expect(
            isAccountVerificationBannerSlide({
                image: 'https://cdn.example.com/banner_verificacion.png',
                url: '/identity-validation'
            })
        ).toBe(true);
    });

    it('returns false when slide image URL does not contain "verif"', () => {
        expect(
            isAccountVerificationBannerSlide({
                image: 'https://cdn.example.com/donation.png',
                url: '/donate'
            })
        ).toBe(false);
    });
});

describe('prepareAppBannerSlidesForUser', () => {
    const verificationSlide = {
        image: 'banner-verif.png',
        url: '/identity-validation'
    };
    const promoSlide = { image: 'promo.png', url: '/promo' };

    it('drops verification slides for verified users', () => {
        expect(
            prepareAppBannerSlidesForUser(
                [promoSlide, verificationSlide],
                { identity_validated: true }
            )
        ).toEqual([promoSlide]);
    });

    it('keeps verification slides for unverified and logged-out users', () => {
        expect(
            prepareAppBannerSlidesForUser([promoSlide, verificationSlide], null)
        ).toEqual([verificationSlide, promoSlide]);
        expect(
            prepareAppBannerSlidesForUser([promoSlide, verificationSlide], {
                identity_validated: false
            })
        ).toEqual([verificationSlide, promoSlide]);
    });

    it('puts verification slides first in rotation', () => {
        expect(
            prepareAppBannerSlidesForUser(
                [promoSlide, verificationSlide, { image: 'other.png', url: '/x' }],
                { identity_validated: false }
            )
        ).toEqual([
            verificationSlide,
            promoSlide,
            { image: 'other.png', url: '/x' }
        ]);
    });

    it('keeps each image with its paired url when reordering', () => {
        const slides = [
            { image: 'promo.png', url: '/promo-link' },
            { image: 'banner-verif.png', url: '/identity-validation' }
        ];
        expect(
            prepareAppBannerSlidesForUser(slides, { identity_validated: false })
        ).toEqual([
            { image: 'banner-verif.png', url: '/identity-validation' },
            { image: 'promo.png', url: '/promo-link' }
        ]);
    });

    it('only hides slides whose image contains verif, not other slides', () => {
        const slides = [
            { image: 'promo.png', url: '/promo' },
            { image: 'banner-verif.png', url: '/verify' },
            { image: 'other.png', url: '/other' }
        ];
        expect(
            prepareAppBannerSlidesForUser(slides, { identity_validated: true })
        ).toEqual([
            { image: 'promo.png', url: '/promo' },
            { image: 'other.png', url: '/other' }
        ]);
    });
});

describe('shouldShowAppBanner', () => {
    const verificationBanner = {
        image: 'https://cdn.example.com/banner-verif.png',
        url: '/identity-validation'
    };
    const regularBanner = {
        image: 'https://cdn.example.com/donation.png',
        url: '/donate'
    };

    it('returns false when banner has no url', () => {
        expect(shouldShowAppBanner({ image: 'x', url: '' }, null)).toBe(false);
        expect(shouldShowAppBanner(null, null)).toBe(false);
    });

    it('shows regular banners regardless of verification status', () => {
        expect(
            shouldShowAppBanner(regularBanner, { identity_validated: true })
        ).toBe(true);
    });

    it('hides verification-only banner for verified users', () => {
        expect(
            shouldShowAppBanner(verificationBanner, { identity_validated: true })
        ).toBe(false);
    });

    it('shows verification banner for unverified and logged-out users', () => {
        expect(
            shouldShowAppBanner(verificationBanner, { identity_validated: false })
        ).toBe(true);
        expect(shouldShowAppBanner(verificationBanner, null)).toBe(true);
    });

    it('shows carousel banners when at least one slide remains visible', () => {
        expect(
            shouldShowAppBanner(
                {
                    image: 'promo.png,banner-verif.png',
                    url: '/promo,/identity-validation'
                },
                { identity_validated: true }
            )
        ).toBe(true);
    });

    it('requires platform-specific url config', () => {
        const banner = {
            image: 'desktop.png',
            url: '/desktop',
            image_mobile: 'mobile.png',
            url_mobile: ''
        };
        expect(shouldShowAppBanner(banner, null, false)).toBe(true);
        expect(shouldShowAppBanner(banner, null, true)).toBe(false);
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

    it('returns null on mobile when mobile image list is empty', () => {
        expect(
            resolveAppBannerAsset(
                { image: 'desktop.png', url: 'https://example.com/desktop' },
                true
            )
        ).toBeNull();
    });
});

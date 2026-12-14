export function isAccountVerificationBannerSlide(slide) {
    const image = slide && slide.image;
    return typeof image === 'string' && image.toLowerCase().includes('verif');
}

export function prepareAppBannerSlidesForUser(slides, user) {
    if (!Array.isArray(slides) || slides.length === 0) {
        return [];
    }
    const visible = slides.filter((slide) => {
        if (!isAccountVerificationBannerSlide(slide)) {
            return true;
        }
        if (!user) {
            return true;
        }
        return !user.identity_validated;
    });
    const verificationSlides = visible.filter(isAccountVerificationBannerSlide);
    const otherSlides = visible.filter(
        (slide) => !isAccountVerificationBannerSlide(slide)
    );
    return [...verificationSlides, ...otherSlides];
}

function bannerPlatformUrl(banner, isMobile) {
    if (!banner) {
        return '';
    }
    return isMobile ? banner.url_mobile : banner.url;
}

export function shouldShowAppBanner(banner, user, isMobile = false) {
    const url = bannerPlatformUrl(banner, isMobile);
    if (typeof url !== 'string' || url.trim() === '') {
        return false;
    }
    const slides = prepareAppBannerSlidesForUser(
        resolveAppBannerSlides(banner, isMobile),
        user
    );
    return slides.length > 0;
}

export function parseBannerCommaList(value) {
    if (value == null || value === '') {
        return [];
    }
    return String(value)
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);
}

export function resolveAppBannerSlides(banner, isMobile) {
    if (!banner) {
        return [];
    }
    const imageRaw = isMobile ? banner.image_mobile : banner.image;
    const urlRaw = isMobile ? banner.url_mobile : banner.url;
    const images = parseBannerCommaList(imageRaw);
    const urls = parseBannerCommaList(urlRaw);
    if (images.length === 0) {
        return [];
    }
    return images.map((image, index) => ({
        image,
        url: urls[index] ?? ''
    }));
}

export function shouldUseAppBannerCarousel(slides) {
    return Array.isArray(slides) && slides.length > 1;
}

export function resolveAppBannerAsset(banner, isMobile, user = null) {
    const slides = prepareAppBannerSlidesForUser(
        resolveAppBannerSlides(banner, isMobile),
        user
    );
    if (slides.length === 0) {
        return null;
    }
    return slides[0];
}

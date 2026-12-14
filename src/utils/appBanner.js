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

export function shouldShowAppBanner(banner, user, isMobile = false) {
    if (!banner || !banner.url) {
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

function pickBannerField(banner, isMobile, desktopKey, mobileKey) {
    const mobile = isMobile && banner[mobileKey];
    if (typeof mobile === 'string' && mobile.trim() !== '') {
        return mobile;
    }
    return banner[desktopKey];
}

export function resolveAppBannerSlides(banner, isMobile) {
    if (!banner) {
        return [];
    }
    const imageRaw = pickBannerField(banner, isMobile, 'image', 'image_mobile');
    const urlRaw = pickBannerField(banner, isMobile, 'url', 'url_mobile');
    const images = parseBannerCommaList(imageRaw);
    const urls = parseBannerCommaList(urlRaw);
    if (images.length === 0) {
        return [];
    }
    const fallbackUrl = urls[0] || '';
    return images.map((image, index) => ({
        image,
        url: urls[index] ?? fallbackUrl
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

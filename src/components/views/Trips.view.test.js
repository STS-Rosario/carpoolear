import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'Trips.vue');
const viewSource = fs.readFileSync(viewPath, 'utf8');

describe('Trips.vue app banner', () => {
    it('uses shouldShowAppBanner for env-configured banner visibility', () => {
        expect(viewSource).toContain('shouldShowAppBanner');
        expect(viewSource).toContain('showAppBanner');
        expect(viewSource).toContain('v-if="showAppBanner"');
        expect(viewSource).toMatch(
            /shouldShowAppBanner\(\s*banner\s*,\s*this\.user\s*,\s*this\.isMobile\s*\)/
        );
        expect(viewSource).toContain('prepareAppBannerSlidesForUser');
    });

    it('does not pull the account verification banner under the fixed header', () => {
        expect(viewSource).not.toMatch(
            /\.banner\s*\{[^}]*margin:\s*-1em/
        );
    });

    it('resolves banner image URL for Capacitor bundled host', () => {
        expect(viewSource).toContain('bannerImageSrc');
        expect(viewSource).toContain('resolveCapacitorBundledHostUrl');
        expect(viewSource).toContain(':src="bannerImageSrc"');
    });

    it('uses resolveAppBannerAsset to pick mobile banner image and url', () => {
        expect(viewSource).toContain('resolveAppBannerAsset');
        expect(viewSource).toContain("from '../../utils/appBanner.js'");
        expect(viewSource).toMatch(/resolveAppBannerAsset\([^)]*isMobile[^)]*\)/);
    });

    it('passes isMobile into the banner asset resolution', () => {
        const assetBlock = viewSource.match(
            /appBannerAsset\(\)\s*\{[\s\S]*?\n\s*\},/
        );
        expect(assetBlock).not.toBeNull();
        expect(assetBlock[0]).toContain('isMobile');
        expect(assetBlock[0]).toContain('resolveAppBannerAsset');
    });

    it('derives banner image and href from the shared banner asset', () => {
        const imageBlock = viewSource.match(
            /bannerImageSrc\(\)\s*\{[\s\S]*?\n\s*\},/
        );
        expect(imageBlock).not.toBeNull();
        expect(imageBlock[0]).toContain('this.appBannerAsset');

        const hrefBlock = viewSource.match(
            /bannerHref\(\)\s*\{[\s\S]*?\n\s*\},/
        );
        expect(hrefBlock).not.toBeNull();
        expect(hrefBlock[0]).toContain('this.appBannerAsset');
    });

    it('uses the resolved url for the banner href and click handler', () => {
        expect(viewSource).toContain('bannerHref');
        const clickBlock = viewSource.match(
            /onBannerClick\(\)\s*\{[\s\S]*?\n\s*\},/
        );
        expect(clickBlock).not.toBeNull();
        expect(clickBlock[0]).toContain('this.bannerHref');
    });

    it('shows a single-image banner when config has one slide', () => {
        expect(viewSource).toContain('shouldUseAppBannerCarousel');
        expect(viewSource).toContain('showAppBannerCarousel');
        expect(viewSource).toContain('v-if="showAppBanner && !showAppBannerCarousel"');
        expect(viewSource).toContain('class="banner"');
    });

    it('shows AppBannerCarousel when comma-separated config yields multiple slides', () => {
        expect(viewSource).toContain('resolveAppBannerSlides');
        expect(viewSource).toContain('appBannerSlides');
        expect(viewSource).toContain('AppBannerCarousel');
        expect(viewSource).toContain('v-if="showAppBannerCarousel"');
    });
});

describe('Trips.vue ongoing trip card', () => {
    it('loads and shows the ongoing trip card for logged-in users', () => {
        expect(viewSource).toContain('OngoingTripCard');
        expect(viewSource).toContain('ongoingTrip');
        expect(viewSource).toContain('fetchOngoingTrip');
        expect(viewSource).toContain('v-if="ongoingTrip"');
    });
});

describe('Trips.vue incomplete trip draft card', () => {
    it('shows trip creation draft card for logged-in users', () => {
        expect(viewSource).toContain('TripCreationDraftCard');
        expect(viewSource).toContain('ref="tripCreationDraftCard"');
        expect(viewSource).toContain('refreshTripCreationDraftCard');
        expect(viewSource).toMatch(
            /OngoingTripCard[\s\S]*TripCreationDraftCard[\s\S]*PendingFriendRequestsCard/
        );
    });
});

describe('Trips.vue pending friend invitations card', () => {
    it('shows pending friend requests card linking to friends settings', () => {
        expect(viewSource).toContain('PendingFriendRequestsCard');
        expect(viewSource).toContain('fetchPendingFriends');
        expect(viewSource).toMatch(/OngoingTripCard[\s\S]*PendingFriendRequestsCard/);
    });
});

describe('Trips.vue notification permission prompt', () => {
    it('renders the warning for logged-in users on any supported platform', () => {
        expect(viewSource).toContain(
            'v-if="user && notificationsEnabledForPlatform && !hasNotificationPermission && showNotificationWarning"'
        );
        expect(viewSource).toContain("$t('notificacionesNoHabilitadas')");
        expect(viewSource).toContain('requestNotificationPermission');
        expect(viewSource).toContain('dismissNotificationWarning');
        expect(viewSource).toContain('checkNotificationPermission');
        expect(viewSource).toContain('pwa_notification_dismiss');
    });

    it('delegates permission check/request to the shared platform-aware util', () => {
        expect(viewSource).toContain(
            "from '../../utils/notificationPermission.js'"
        );
        expect(viewSource).toContain('getNotificationPermissionStatus');
        expect(viewSource).toContain('requestNotificationPermission');
    });

    it('enables push for native Capacitor and installed PWA, excluding plain web in /trips', () => {
        expect(viewSource).toContain('notificationsEnabledForPlatform');
        expect(viewSource).toContain('isNativePlatform');
        expect(viewSource).toContain('isPWA');
        const computedBlock = viewSource.match(
            /notificationsEnabledForPlatform\(\)\s*\{[\s\S]*?\n\s*\},/
        );
        expect(computedBlock).not.toBeNull();
        expect(computedBlock[0]).toContain('isNativePlatform()');
        expect(computedBlock[0]).toContain('isPWA()');
        // Plain web (non-PWA, non-native) must NOT enable the banner in /trips.
        expect(computedBlock[0]).toContain('return false');
    });
});

describe('Trips.vue friend-first trip sections', () => {
    it('splits logged-in trip list into friend and other sections', () => {
        expect(viewSource).toContain('splitFriendTrips');
        expect(viewSource).toContain("$t('viajesDeMisAmigos')");
        expect(viewSource).toContain("$t('viajesPublicados')");
        expect(viewSource).not.toContain("$t('otrosViajes')");
        expect(viewSource).toContain('friendTripsList');
        expect(viewSource).toContain('otherTripsList');
    });

    it('renders section headings as block elements above trip rows', () => {
        expect(viewSource).toMatch(
            /<section[\s\S]*?trips-section-heading[\s\S]*?trips-section__list row/s
        );
    });

    it('left-aligns trip lists with fewer than 4 cards, otherwise space-between', () => {
        expect(viewSource).toMatch(
            /trips-section__list--start['"]?\s*:\s*friendTripsList\.length\s*<\s*4/
        );
        expect(viewSource).toMatch(
            /trips-section__list--start['"]?\s*:\s*otherTripsList\.length\s*<\s*4/
        );
        expect(viewSource).toMatch(
            /trips-section__list--start['"]?\s*:\s*exactTrips\.length\s*<\s*4/
        );
    });

    it('hides the mobile Viajes publicados heading above the donation card', () => {
        expect(viewSource).toMatch(
            /v-if="isMobile && !lookSearch && !showSplitDonationPanel"/
        );
        expect(viewSource).toContain('trips-mobile-home__heading');
    });

    it('shows the donation banner before friend and other sections', () => {
        expect(viewSource).toContain('shouldShowSplitDonationPanel');
        expect(viewSource).toContain('trips-donation-banner');
        expect(viewSource).toMatch(
            /showSplitDonationPanel[\s\S]*?showFriendTripSections[\s\S]*?viajesDeMisAmigos/s
        );
        expect(viewSource).not.toMatch(
            /friendTripsList[\s\S]*?panel-donar[\s\S]*?viajesPublicados/s
        );
    });

    it('renders the logged-out donation panel full-width so trip cards do not wrap beside it', () => {
        const loggedOutDonation = viewSource.match(
            /isDonationTime\(\)[\s\S]*?<div\s+class="panel panel-default panel-donar"/
        )?.[0];
        expect(loggedOutDonation).toBeTruthy();
        expect(loggedOutDonation).toContain('class="col-xs-24"');
    });

    it('hides section headings when there are no friend trips', () => {
        expect(viewSource).toContain('showFriendTripSections');
        expect(viewSource).toMatch(
            /v-if="showFriendTripSections"[\s\S]*?viajesDeMisAmigos[\s\S]*?viajesPublicados/s
        );

        const flatTripsListBlock = viewSource.match(
            /v-else-if="otherTripsList\.length"[\s\S]*?class="trips-section__list row"[\s\S]*?<\/div>\s*<\/template>/
        )?.[0];

        expect(flatTripsListBlock).toBeTruthy();
        expect(flatTripsListBlock).not.toContain('trips-section-heading');
        expect(flatTripsListBlock).not.toContain("$t('viajesDeMisAmigos')");
        expect(flatTripsListBlock).not.toContain("$t('viajesPublicados')");
        expect(flatTripsListBlock).not.toContain("$t('otrosViajes')");
    });
});

describe('Trips.vue persisted search state', () => {
    it('does not run default search when URL already has search params', () => {
        expect(viewSource).toContain('hasRouteSearchParams()');
        expect(viewSource).toContain('if (!this.clearSearch && !this.keepSearch && !this.hasRouteSearchParams()) {');
    });

    it('stores search filters in the route query when searching', () => {
        expect(viewSource).toContain('updateTripsQuery(params = {}, scroll)');
        expect(viewSource).toContain('this.$router.replace({');
        expect(viewSource).toContain('name: \'trips\'');
        expect(viewSource).toContain('query: nextQuery');
    });

    it('hydrates search params from the route query on mount', () => {
        expect(viewSource).toContain('getSearchParamsFromQuery()');
        expect(viewSource).toContain('const queryParams = this.getSearchParamsFromQuery();');
        expect(viewSource).toContain('this.$refs.searchBox.loadParams(queryParams);');
        expect(viewSource).toContain('this.search(queryParams);');
    });

    it('restores scroll from query only after trips have loaded', () => {
        expect(viewSource).toContain('pendingScrollRestore: null');
        expect(viewSource).toContain('maybeRestoreScroll()');
        expect(viewSource).toContain('resolvePendingScrollRestore()');
        expect(viewSource).toContain('this.pendingScrollRestore = this.resolvePendingScrollRestore();');
        expect(viewSource).toMatch(/window\.scrollTo\(0,\s*target\)/);
        expect(viewSource).toContain('this.pendingScrollRestore = null;');
    });

    it('does not replace the trips route when saving scroll for router-link detail navigation', () => {
        expect(viewSource).toMatch(
            /onTripClick\([\s\S]*?\)\s*\{[\s\S]*syncRouteQuery[\s\S]*updateTripsQuery/
        );
        expect(viewSource).toMatch(
            /onTripClick[\s\S]*if \(payload\.syncRouteQuery !== false\)/
        );
    });

    it('preserves infinite-scroll pages when restoring list scroll position', () => {
        expect(viewSource).toContain("from '../../utils/tripsListScrollRestore.js'");
        expect(viewSource).toContain('shouldPreserveTripsListOnRemount');
        expect(viewSource).toContain('ensureTripsLoadedForScrollRestore');
        expect(viewSource).toContain('needsAnotherTripsPageForScrollRestore');
        expect(viewSource).toContain('setListRestorePage(this.searchParams.page)');
        expect(viewSource).toMatch(
            /onTripClick[\s\S]*setListRestorePage\(this\.searchParams\.page\)/
        );
    });

    it('persists hide_carpooleado in route query when searching', () => {
        expect(viewSource).toContain('hide_carpooleado');
        expect(viewSource).toContain('parseBooleanQueryValue(query.hide_carpooleado)');
        expect(viewSource).toContain('params.hide_carpooleado = true');
    });

    it('persists allow preference filters in route query when searching', () => {
        expect(viewSource).toContain('readAllowPreferenceParamsFromQuery');
        expect(viewSource).toContain("from '../../utils/searchAdvancedFilters.js'");
    });

    it('restores from_date and to_date from the route query', () => {
        expect(viewSource).toContain(
            "const textFields = ['origin_name', 'destination_name', 'date', 'from_date', 'to_date']"
        );
    });
});

describe('Trips.vue donation modal', () => {
    it('uses the shared donation picker and platform checkout helper', () => {
        expect(viewSource).toContain('DonationAmountPicker');
        expect(viewSource).toMatch(
            /components:\s*\{[^}]*DonationAmountPicker/s
        );
        expect(viewSource).toContain('startDonationCheckout');
        expect(viewSource).toContain("type: 'once'");
        expect(viewSource).toContain("type: 'monthly'");
        expect(viewSource).not.toContain('value="2000"');
        expect(viewSource).not.toContain('value="10000"');
    });
});

describe('Trips.vue app store install prompt', () => {
    const promptModal = () =>
        viewSource.match(/showAppStorePrompt[\s\S]*?<\/modal>/)?.[0] || '';

    it('removes the PWA install flow', () => {
        expect(viewSource).not.toContain('beforeinstallprompt');
        expect(viewSource).not.toContain('installAppEvent');
        expect(viewSource).not.toContain('installApp(');
        expect(viewSource).not.toContain('pwaInstallModal');
        expect(viewSource).not.toContain('instalarAppEnIos');
        expect(viewSource).not.toContain('pwa_install_modal_dismissed');
    });

    it('decides visibility with getAppStorePrompt using user agent, touch, native and dismissal', () => {
        expect(viewSource).toContain("from '../../utils/appStorePrompt.js'");
        const call = viewSource.match(/getAppStorePrompt\(\{[\s\S]*?\}\)/)?.[0];
        expect(call).toBeTruthy();
        expect(call).toContain('navigator.userAgent');
        expect(call).toContain('navigator.maxTouchPoints');
        expect(call).toContain('isNativePlatform()');
        expect(call).toContain('APP_STORE_PROMPT_DISMISSED_KEY');
    });

    it('renders outside the trips list so it shows with no trips or while searching', () => {
        const tripsList = viewSource.match(
            /<Loading :data="tripsLoadingData"[\s\S]*?<\/Loading>/
        )?.[0];
        expect(tripsList).toBeTruthy();
        expect(tripsList).not.toContain('showAppStorePrompt');
        expect(promptModal()).toContain("$t('descargaLaApp')");
    });

    it('hides the modal default "Cerrar" footer, keeping the header X', () => {
        const openingTag = viewSource.match(
            /<modal[^>]*v-if="showAppStorePrompt && appStorePrompt"[^>]*>/
        )?.[0];
        expect(openingTag).toBeTruthy();
        expect(openingTag).toContain(':hide-footer="true"');
    });

    it('stacks the store badges vertically', () => {
        const badgesCss = viewSource.match(/\.app-store-prompt__badges \{[^}]*\}/)?.[0];
        expect(badgesCss).toBeTruthy();
        expect(badgesCss).toContain('flex-direction: column');
        expect(badgesCss).toContain('align-items: center');
    });

    it('adds about 40px of vertical spacing above and below the store badges', () => {
        const badgesCss = viewSource.match(/\.app-store-prompt__badges \{[^}]*\}/)?.[0];
        expect(badgesCss).toContain('margin: 40px 0;');
    });

    it('centers the side-by-side action buttons', () => {
        const actionsCss = viewSource.match(/\.install-modal-actions \{[^}]*\}/)?.[0];
        expect(actionsCss).toBeTruthy();
        expect(actionsCss).toContain('justify-content: center');
        expect(actionsCss).not.toContain('flex-direction: column');
    });

    it('renders the download title and text', () => {
        const modal = promptModal();
        expect(modal).toContain("$t('descargaLaApp')");
        expect(modal).toContain("$t('descargaLaAppTexto')");
        expect(modal).not.toContain('v-html');
    });

    it('renders one store badge link per platform badge, opening in a new tab', () => {
        const modal = promptModal();
        expect(modal).toMatch(/<a[\s\S]*?v-for="badge in appStorePrompt\.badges"/);
        expect(modal).toContain(':href="badge.url"');
        expect(modal).toContain('target="_blank"');
        expect(modal).toContain('rel="noopener"');
        expect(modal).toMatch(/<img[\s\S]*?:src="storeBadges\[badge\.store\]\.src"/);
        expect(modal).toContain(':alt="$t(storeBadges[badge.store].alt)"');
    });

    it('uses the landing page store badge images with their alt texts', () => {
        expect(viewSource).toMatch(/import \w+ from '\.\.\/\.\.\/assets\/googleplay\.png'/);
        expect(viewSource).toMatch(/import \w+ from '\.\.\/\.\.\/assets\/appstore\.png'/);
        const badges = viewSource.match(/storeBadges:\s*\{[\s\S]*?\n\s{12}\}/)?.[0];
        expect(badges).toBeTruthy();
        expect(badges).toMatch(/'google-play':\s*\{[\s\S]*?alt: 'disponibleEnGooglePlay'/);
        expect(badges).toMatch(/'app-store':\s*\{[\s\S]*?alt: 'descargarEnAppStore'/);
        expect(fs.existsSync(path.resolve(__dirname, '../../assets/googleplay.png'))).toBe(true);
        expect(fs.existsSync(path.resolve(__dirname, '../../assets/appstore.png'))).toBe(true);
    });

    it('has a secondary "Ahora no" and a tertiary "No mostrar de nuevo" button', () => {
        const modal = promptModal();
        expect(modal).toMatch(
            /variant="secondary"\s*@click="closeAppStorePrompt\(\)"[\s\S]*?\$t\('ahoraNo'\)/
        );
        expect(modal).toMatch(
            /variant="tertiary"\s*@click="dontShowAppStorePromptAgain\(\)"[\s\S]*?\$t\('noMostrarDeNuevo'\)/
        );
        expect(modal).toContain('@close="closeAppStorePrompt()"');
    });

    it('"Ahora no" only hides the prompt without persisting', () => {
        const close = viewSource.match(/closeAppStorePrompt\(\)\s*\{[\s\S]*?\n\s{8}\},/)?.[0];
        expect(close).toBeTruthy();
        expect(close).toContain('this.showAppStorePrompt = false');
        expect(close).not.toContain('localStorage');
    });

    it('"No mostrar de nuevo" hides the prompt and persists the new dismissal key', () => {
        const dismiss = viewSource.match(
            /dontShowAppStorePromptAgain\(\)\s*\{[\s\S]*?\n\s{8}\},/
        )?.[0];
        expect(dismiss).toBeTruthy();
        expect(dismiss).toContain('this.showAppStorePrompt = false');
        expect(dismiss).toContain(
            "localStorage.setItem(APP_STORE_PROMPT_DISMISSED_KEY, 'true')"
        );
    });
});

describe('Trips.vue empty search and nearby section', () => {
    it('shows loupe empty state and reuses nearby trips without refetch', () => {
        expect(viewSource).toContain('loupe-car.svg');
        expect(viewSource).toContain("$t('searchNoResultsTitle')");
        expect(viewSource).toContain("$t('searchSeeNearbyTrips')");
        expect(viewSource).toContain("$t('viajesCercanos')");
        expect(viewSource).toContain('splitTripsBySearchDate');
        expect(viewSource).toContain('showNearbyTrips');
        expect(viewSource).toContain('nearbyTrips');
        expect(viewSource).toContain('exactTrips');
        expect(viewSource).not.toContain('isComplementary(');
    });
});

describe('Trips.vue search box when the ref is missing', () => {
    it('clears the search box through a helper that tolerates a missing ref', () => {
        expect(viewSource).toContain('clearSearchBox');
        expect(viewSource).toContain("from '../../utils/searchBox.js'");
        expect(viewSource).not.toMatch(/this\.\$refs\.searchBox\.clear\(\)/);
    });
});

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'Trip.vue');
const viewSource = fs.readFileSync(viewPath, 'utf8');

describe('Trip.vue mobile page background class', () => {
    it('syncs a body class for mobile trip detail without relying on :has()', () => {
        expect(viewSource).toContain('syncTripDetailMobilePageClass');
        expect(viewSource).toContain('trip-detail-mobile-page');
        expect(viewSource).toMatch(
            /mounted\(\)\s*\{[\s\S]*?syncTripDetailMobilePageClass/
        );
        expect(viewSource).toMatch(
            /beforeUnmount\(\)\s*\{[\s\S]*?syncTripDetailMobilePageClass\(false\)/
        );
        expect(viewSource).toMatch(
            /isMobile:\s*function[\s\S]*?syncTripDetailMobilePageClass/
        );
        expect(viewSource).toContain('mergeRoutePoints');
        expect(viewSource).toContain('route_vias');
    });
});

describe('Trip.vue passenger message carpoodatos flow', () => {
    it('closes the request-seat modal before showing the pricing hint', () => {
        expect(viewSource).toContain('resolveRequestSeatModalConfirm');
        expect(viewSource).toContain('shouldShowPricingHint');
        expect(viewSource).toMatch(
            /shouldShowPricingHint\([\s\S]*?\)[\s\S]*?this\.showModalRequestSeat = false;[\s\S]*?this\.showModalPricing = true;/
        );
    });

    it('closes carpoodatos modals before opening the trip conversation', () => {
        expect(viewSource).toContain('resolveOpenConversationModalState');
        expect(viewSource).toContain('closeCarpoodatosModals');
        expect(viewSource).toMatch(
            /closeCarpoodatosModals\(\)[\s\S]*?this\.toUserMessages\(this\.trip\.user\);/
        );
    });

    it('uses the pricing modal confirm flow when forcing message navigation', () => {
        expect(viewSource).toContain('resolvePricingModalConfirm');
        expect(viewSource).toMatch(
            /toMessageForce\(\)[\s\S]*?resolvePricingModalConfirm\(\)[\s\S]*?this\.toMessages\(true\);/
        );
    });
});

describe('Trip.vue carpoodatos mesa de ayuda contact', () => {
    const mesaAyudaLinkPattern =
        /<span>\{\{\s*\$t\('mesaAyudaContactoLead'\)\s*\}\}<\/span>\s*<router-link\s+:to="\{\s*name:\s*'tickets'\s*\}">\{\{\s*\$t\('mesaAyuda'\)\s*\}\}<\/router-link>\{\{\s*\$t\('mesaAyudaContactoTail'\)\s*\}\}/;

    it('links the request-seat carpoodatos modal to mesa de ayuda', () => {
        const requestSeatModal = viewSource.match(
            /showModalRequestSeat[\s\S]*?showModalPricing/
        )[0];

        expect(requestSeatModal).toMatch(mesaAyudaLinkPattern);
        expect(requestSeatModal).not.toContain('carpoodatosContactoEmail');
    });

    it('links the pricing carpoodatos modal to mesa de ayuda', () => {
        const pricingModal = viewSource.match(
            /showModalPricing[\s\S]*?trip-detail__stack/
        )[0];

        const pricingMesaAyudaLinkPattern =
            /<span>\{\{\s*\$t\('carpoodatosAntesConfirmarDudaLead'\)\s*\}\}<\/span>\s*<router-link\s+:to="\{\s*name:\s*'tickets'\s*\}">\{\{\s*\$t\('carpoodatosAntesConfirmarDudaLink'\)\s*\}\}<\/router-link>\{\{\s*\$t\('carpoodatosAntesConfirmarDudaTail'\)\s*\}\}/;

        expect(pricingModal).toMatch(pricingMesaAyudaLinkPattern);
        expect(pricingModal).not.toContain('carpoodatosContactoRedes');
        expect(pricingModal).not.toMatch(mesaAyudaLinkPattern);
    });

    it('lists coordination topics in the pricing carpoodatos modal', () => {
        const pricingModal = viewSource.match(
            /showModalPricing[\s\S]*?trip-detail__stack/
        )[0];

        expect(pricingModal).toContain("$t('carpoodatosAntesConfirmarBullet1')");
        expect(pricingModal).toContain("$t('carpoodatosAntesConfirmarBullet5')");
        expect(pricingModal).toContain("$t('carpoodatosContribucionComprobantes')");
        expect(pricingModal).toMatch(/<ul>[\s\S]*?<\/ul>/);
    });
});

describe('Trip.vue driver seat requests warning', () => {
    it('shows a warning link to my-trips when the driver has pending seat requests', () => {
        expect(viewSource).toContain('shouldShowTripSeatRequestsWarning');
        expect(viewSource).toContain("$t('tripSeatRequestsDriverWarning')");
        const card = viewSource.match(
            /trip-detail__card[\s\S]*?TripDriver/
        )[0];
        expect(card.indexOf('trip-detail__page-header')).toBeLessThan(
            card.indexOf('TripDriver')
        );
    });

    it('shows the redesign stack for any breakpoint when trip is loaded', () => {
        expect(viewSource).toMatch(
            /v-if="trip\s*&&\s*!isPassengersView"[\s\S]*?trip-detail__stack|trip-detail__stack[\s\S]*?v-if="trip\s*&&\s*!isPassengersView"/
        );
        expect(viewSource).not.toMatch(
            /v-if="isMobile\s*&&\s*trip\s*&&\s*!isPassengersView"/
        );
    });
});

describe('Trip.vue mobile trip-detail stack', () => {
    it('uses trip-detail root and mobile stack section labels', () => {
        expect(viewSource).toContain('trip-detail');
        expect(viewSource).toContain('trip-detail__stack');
        expect(viewSource).toContain("$t('tripDetailSection')");
        expect(viewSource).toContain('tripDetailDriverMessage');
        expect(viewSource).toContain('tripDetailPassengerMessage');
        expect(viewSource).toContain("$t('tripDetailConditions')");
        expect(viewSource).toContain("$t('tripDetailJoined')");
    });

    it('keeps map after CTAs in mobile markup', () => {
        const mobileStack = viewSource.match(
            /trip-detail__stack[\s\S]*?trip-route-map/
        );
        expect(mobileStack).not.toBeNull();
        expect(mobileStack[0].indexOf('TripButtons')).toBeLessThan(
            mobileStack[0].indexOf('trip-route-map')
        );
        expect(viewSource).toContain('@view-on-map="scrollToTripMap"');
        expect(viewSource).toContain('scrollToTripMap');
        expect(viewSource).toMatch(/scrollToTripMap[\s\S]*tripMapEl[\s\S]*scrollIntoView/);
    });

    it('renders TripDetailRoute in DETALLE and a seats pill in the desktop lugares band', () => {
        const stack = viewSource.match(
            /trip-detail__stack[\s\S]*?trip-route-map/
        )[0];
        expect(stack).toContain('<TripDetailRoute');
        expect(stack).toContain('trip-detail__lugares');
        expect(stack).toContain('trip-detail__seats-pill');
        expect(stack).toContain('seatsLabel');
        expect(stack).not.toMatch(/trip-detail__lugares[\s\S]*?<TripSeats/);
        expect(stack).not.toMatch(/<TripLocation\s*\/>/);
        expect(stack).not.toMatch(/<TripDate\s*\/>/);
    });

    it('shows Viaje finalizado as a grey pill under seats when the trip is expired', () => {
        const stack = viewSource.match(
            /trip-detail__stack[\s\S]*?trip-route-map/
        )[0];
        expect(stack).toContain('isTripExpired');
        expect(stack).toContain('trip-detail__finished-pill');
        expect(stack).toContain("$t('viajeFinalizado')");
        expect(stack).toMatch(
            /trip-detail__seats-pill[\s\S]*trip-detail__finished-pill[\s\S]*viajeFinalizado/
        );
    });

    it('does not include the legacy TripShare social links in the trip-detail stack', () => {
        const stack = viewSource.match(
            /trip-detail__stack[\s\S]*?trip-route-map/
        )[0];
        expect(stack).not.toContain('<TripShare');
        expect(viewSource).not.toMatch(/import TripShare from/);
        expect(stack.indexOf('TripPassengers')).toBeLessThan(
            stack.indexOf('trip-detail__cta')
        );
    });

    it('places the share button after stats on mobile and below Características on desktop', () => {
        expect(viewSource).toContain('TripDetailShareButton');
        expect(viewSource).toMatch(
            /trip-detail__detalle-stats[\s\S]*TripStats[\s\S]*TripDetailShareButton[\s\S]*v-if="isMobile"/
        );
        expect(viewSource).toMatch(
            /tripDetailConditions[\s\S]*TripData[\s\S]*TripDetailShareButton[\s\S]*v-if="!isMobile"/
        );
        expect(viewSource).not.toMatch(/import TripShare from/);
    });

    it('does not render the legacy desktop column-tree form row', () => {
        expect(viewSource).not.toContain('white-background');
        expect(viewSource).not.toContain('legacy desktop removed');
        expect(viewSource).not.toContain('<TripLocation');
        expect(viewSource).not.toContain('columnComponent');
        expect(viewSource).not.toContain('columnClass');
        expect(viewSource).not.toContain('themeClasses');
        expect(viewSource).toContain('showModalRequestSeat');
        expect(viewSource).toContain('showModalPricing');
    });
});

describe('Trip.vue desktop column bands', () => {
    it('uses a three-column actions band before the map', () => {
        const stack = viewSource.match(
            /trip-detail__stack[\s\S]*?trip-route-map/
        )[0];
        const actionsIdx = stack.indexOf('trip-detail__actions-grid');
        const mapIdx = stack.indexOf('trip-route-map');
        expect(actionsIdx).toBeGreaterThan(-1);
        expect(mapIdx).toBeGreaterThan(actionsIdx);
        expect(stack).toMatch(
            /trip-detail__actions-grid[\s\S]*trip-detail__lugares-col[\s\S]*trip-detail__seats-pill[\s\S]*trip-detail__joined[\s\S]*TripPassengers[\s\S]*trip-detail__contribucion[\s\S]*TripPrice[\s\S]*UnLitroInfoCard[\s\S]*trip-detail__cta[\s\S]*TripButtons/
        );
        expect(stack).not.toContain('trip-detail__seats-passengers');
        expect(stack).not.toContain('trip-detail__price-cta');
    });

    it('splits DETALLE into route, stats, and condiciones columns', () => {
        const stack = viewSource.match(
            /trip-detail__stack[\s\S]*?trip-route-map/
        )[0];
        expect(stack).toContain('trip-detail__detalle-grid');
        expect(stack).toContain('trip-detail__detalle-main');
        expect(stack).toContain('trip-detail__detalle-stats');
        expect(stack).toContain('trip-detail__detalle-aside');
        expect(stack).toMatch(
            /trip-detail__detalle-main[\s\S]*TripDetailRoute[\s\S]*trip-detail__detalle-stats[\s\S]*TripStats[\s\S]*trip-detail__detalle-aside/
        );
        const main = stack.match(
            /trip-detail__detalle-main[\s\S]*?(?=trip-detail__detalle-stats)/
        )[0];
        expect(main).toContain('TripDetailRoute');
        expect(main).not.toContain('TripStats');
        const aside = stack.match(
            /trip-detail__detalle-aside[\s\S]*?(?=trip-detail__section|<\/section>)/
        )[0];
        expect(aside).not.toContain('TripStats');
    });

    it('hides the desktop lugares heading/column when TripSeats would render nothing', () => {
        const stack = viewSource.match(
            /trip-detail__stack[\s\S]*?trip-route-map/
        )[0];
        const desktopBlock = stack.match(
            /<template v-else>[\s\S]*?<\/template>/
        )[0];
        expect(desktopBlock).toMatch(
            /v-if="tripCardTheme === 'light' \|\| !trip\.is_passenger"\s*\n\s*class="trip-detail__lugares"/
        );
    });

    it('uses the passenger message label and hides Características on passenger trips', () => {
        expect(viewSource).toMatch(
            /trip\.is_passenger\s*\?\s*'tripDetailPassengerMessage'\s*:\s*'tripDetailDriverMessage'/
        );
        expect(viewSource).toMatch(
            /trip-detail__detalle-aside[\s\S]*v-if="!trip\.is_passenger"[\s\S]*tripDetailConditions[\s\S]*TripData[\s\S]*TripDetailShareButton/
        );
        expect(viewSource).toMatch(
            /v-if="isMobile"[\s\S]*tripDetailConditions[\s\S]*TripData v-if="!trip\.is_passenger"|v-if="isMobile"[\s\S]*!trip\.is_passenger[\s\S]*tripDetailConditions/
        );
    });

    it('keeps mobile condiciones with price; desktop puts TripData in DETALLE aside and TripPrice in the actions grid', () => {
        expect(viewSource).toMatch(
            /v-if="isMobile"[\s\S]*tripDetailConditions[\s\S]*TripPrice[\s\S]*TripData/
        );
        expect(viewSource).toMatch(
            /trip-detail__detalle-aside[\s\S]*TripData|v-if="!isMobile"[\s\S]*trip-detail__detalle-aside[\s\S]*TripData/
        );
        expect(viewSource).toMatch(
            /trip-detail__actions-grid[\s\S]*TripPrice[\s\S]*TripButtons/
        );
    });
});

describe('Trip.vue social meta tags', () => {
    it('updates head metadata through injectHead instead of useHead in watchers', () => {
        expect(viewSource).toContain("import { injectHead } from '@unhead/vue'");
        expect(viewSource).not.toContain("import { useHead } from '@unhead/vue'");
        expect(viewSource).toMatch(/created\(\)\s*\{[\s\S]*this\.head = injectHead\(\)/);
        expect(viewSource).toMatch(/if \(this\.trip && this\.head\)\s*\{[\s\S]*this\.head\.push\(/);
    });
});

describe('Trip.vue Un litro payment banners', () => {
    it('renders pending, rapipago, failed and published banners from payment state', () => {
        expect(viewSource).toContain('selladoDetailBannerKind');
        expect(viewSource).toContain('shouldShowSelladoPublishedBanner');
        expect(viewSource).toContain("$t('unLitroBannerPending')");
        expect(viewSource).toContain("$t('unLitroBannerPayAmount'");
        expect(viewSource).toContain("$t('unLitroBannerRapipago')");
        expect(viewSource).toContain("$t('unLitroBannerRapipagoAction')");
        expect(viewSource).toContain("$t('unLitroBannerFailed')");
        expect(viewSource).toContain("$t('unLitroBannerRetry')");
        expect(viewSource).toContain("$t('unLitroBannerPublished')");
        expect(viewSource).toContain('formatPesoIntegerFromCents');
        expect(viewSource).not.toContain("$t('pagoFallo')");
        expect(viewSource).not.toContain("$t('pagarSelladoViaje'");
    });

    it('shows a processing banner after sellado payment return and polls until paid', () => {
        const pendingIdx = viewSource.indexOf(
            'selladoBannerKind === \'pending\''
        );
        const processingIdx = viewSource.indexOf('showSelladoProcessingBanner');
        expect(processingIdx).toBeGreaterThan(-1);
        expect(processingIdx).toBeLessThan(pendingIdx);
        expect(viewSource).toContain('shouldShowSelladoProcessingBanner');
        expect(viewSource).toContain("$t('unLitroBannerProcessing')");
        expect(viewSource).toContain('startSelladoPaymentPoll');
        expect(viewSource).toContain('5000');
        expect(viewSource).toContain('stopSelladoPaymentPoll');
        expect(viewSource).toContain('syncSelladoPaymentFromReturn');
        expect(viewSource).toContain('syncSelladoPayment');
        expect(viewSource).toMatch(
            /if\s*\(\s*this\.showSelladoProcessingBanner\s*\)/
        );
    });

    it('opens the Un litro pay modal from Pagar without RapiPago', () => {
        expect(viewSource).toContain('showUnLitroPayModal');
        expect(viewSource).toContain('UnLitroPayCard');
        expect(viewSource).toContain("$t('unLitroPublishTitle')");
        expect(viewSource).toContain(':qr-enabled="qrEnabled"');
        expect(viewSource).toContain('isTripCreationPaymentQrEnabled');
        expect(viewSource).toContain('onPaySellado');
        expect(viewSource).not.toContain('unLitroPayRapipago');
    });

    it('opens Un litro explanation from every sellado banner', () => {
        const cards = viewSource.match(/<UnLitroInfoCard[\s\S]*?\/>/g) || [];
        expect(cards.length).toBeGreaterThanOrEqual(4);
        cards
            .filter((card) => card.includes('link-only'))
            .forEach((card) => {
                expect(card).toContain(':free-trips-amount="freeTripsAmount"');
            });
    });

    it('shows the next-trip Un litro credit card to the driver of a finished empty paid trip', () => {
        expect(viewSource).toContain('shouldShowSelladoEmptyTripCreditCard');
        expect(viewSource).toContain('showSelladoEmptyTripCreditCard');
        expect(viewSource).toContain('next-trip-complimentary');
    });

    it('shows Este viaje aporta or Bonificado below contribución when sellado is enabled', () => {
        expect(viewSource).toContain('unLitroCardKindForTripDetail');
        expect(viewSource).toContain('tripDetailUnLitroKind');
        expect(viewSource).toContain(':charged="tripDetailUnLitroKind === \'charged\'"');
        expect(viewSource).toContain(
            ':complimentary="tripDetailUnLitroKind === \'complimentary\'"'
        );
        expect(viewSource).toContain(
            ':bonificado="tripDetailUnLitroKind === \'bonificado\'"'
        );
        expect(viewSource).toContain('hasComplimentarySellado');
        expect(viewSource).toContain('selladoViaje');
        const contribucion = viewSource.match(
            /class="trip-detail__contribucion">[\s\S]*?<\/div>/
        )?.[0];
        expect(contribucion).toBeTruthy();
        expect(contribucion.indexOf('TripPrice')).toBeLessThan(
            contribucion.indexOf('UnLitroInfoCard')
        );
    });

    it('shows an Un litro needs-payment card to admins without a pay button', () => {
        expect(viewSource).toContain('shouldShowUnLitroAdminNeedsPaymentCard');
        expect(viewSource).toContain('shouldShowUnLitroOwnerPaymentBanner');
        expect(viewSource).toContain("$t('unLitroAdminNeedsPaymentTitle')");
        expect(viewSource).toContain("$t('unLitroAdminNeedsPaymentBody')");
        expect(viewSource).toMatch(
            /showUnLitroOwnerPaymentBanner[\s\S]{0,80}selladoBannerKind === 'pending'/
        );
        expect(viewSource).not.toMatch(
            /v-if="selladoBannerKind === 'pending'"/
        );
        const adminCard = viewSource.match(
            /showUnLitroAdminNeedsPaymentCard[\s\S]*?unLitroAdminNeedsPaymentBody/
        );
        expect(adminCard).not.toBeNull();
        expect(adminCard[0]).not.toContain('onPaySellado');
        expect(adminCard[0]).not.toContain('unLitroBannerPayAmount');
    });
});

describe('Trip.vue contribution column', () => {
    it('wraps the un litro card inside the width left beside the other columns', () => {
        const css = fs.readFileSync(
            path.resolve(__dirname, '../../styles/components/trip-detail.css'),
            'utf8'
        );
        const lugares = css.match(
            /\.trip-detail--desktop \.trip-detail__lugares-col \{[^}]*\}/
        );

        expect(lugares).not.toBeNull();
        expect(lugares[0]).not.toContain('min-width: 0');
        expect(css).toMatch(
            /\.trip-detail--desktop \.trip-detail__lugares-col,\s*\.trip-detail--desktop \.trip-detail__cta \{[^}]*flex:\s*0 0 auto/
        );
        expect(css).toMatch(
            /\.trip-detail--desktop \.trip-detail__contribucion \{[^}]*flex:\s*1 1 0%/
        );
        expect(css).toMatch(
            /\.trip-detail--desktop \.trip-detail__contribucion \.un-litro-card \{[^}]*max-width:\s*100%/
        );
    });
});

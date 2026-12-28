import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'ClubCarpoolearSettings.vue');
const viewSource = fs.readFileSync(viewPath, 'utf8');

describe('ClubCarpoolearSettings page', () => {
    it('wraps content in a card with a text-only page title', () => {
        expect(viewSource).toContain('club-carpoolear-settings-page__card');
        expect(viewSource).toMatch(
            /club-carpoolear-settings-page__heading[\s\S]*\$t\('clubCarpoolearSettingsTitle'\)/
        );
        const pageHeading = viewSource.match(
            /<h1 class="club-carpoolear-settings-page__heading[^"]*">([\s\S]*?)<\/h1>/
        )?.[1];
        expect(pageHeading).toBeDefined();
        expect(pageHeading).not.toContain('<img');
    });

    it('shows a status card with the badge left of red status text', () => {
        expect(viewSource).toContain('club-carpoolear-settings__status-card');
        expect(viewSource).toContain('club-carpoolear-settings__status-badge');
        expect(viewSource).toContain('club-carpoolear-settings__status-card--member');
        expect(viewSource).toContain('isClubCarpoolearMember');
        expect(viewSource).toContain("$t('clubCarpoolearSettingsMemberStatus')");
        expect(viewSource).toContain("$t('clubCarpoolearSettingsNonMemberStatus')");
        expect(viewSource).toMatch(
            /\.club-carpoolear-settings__status-card--member[\s\S]*align-items:\s*center/
        );
        expect(viewSource).toMatch(
            /\.club-carpoolear-settings__status-text[\s\S]*color:\s*#ce0f2c/
        );
        expect(viewSource).not.toContain('badge--greyscale');
    });

    it('thanks members and lists welcome-page benefits including Un litro waiver', () => {
        expect(viewSource).toContain('club-carpoolear-settings__member-body');
        expect(viewSource).toContain("$t('clubCarpoolearSettingsMemberThanks')");
        expect(viewSource).toContain("$t('donationAfterRatingMonthlyBenefitsIntro')");
        expect(viewSource).toContain(
            "$t('clubCarpoolearSettingsMemberBenefitUnLitro')"
        );
    });

    it('places cancel after Ver más información and centers it', () => {
        expect(viewSource).toContain('club-carpoolear-settings__cancel-wrap');
        expect(viewSource).toMatch(
            /club-carpoolear-settings__more-info-wrap[\s\S]*club-carpoolear-settings__cancel-wrap/
        );
        expect(viewSource).toMatch(
            /\.club-carpoolear-settings__cancel-wrap[\s\S]*text-align:\s*center/
        );
    });

    it('lets non-members pick an amount and join monthly', () => {
        expect(viewSource).toContain('DonationAmountPicker');
        expect(viewSource).not.toContain(':greyscale-icons="true"');
        expect(viewSource).toContain("$t('donationAfterRatingJoinCommunityMonthly')");
        expect(viewSource).toContain('startDonationCheckout');
        expect(viewSource).toContain("source: 'mi_cuenta_club'");
    });

    it('insets mobile benefit bullets and pads above the tab bar', () => {
        expect(viewSource).toMatch(
            /\.club-carpoolear-settings__benefits-item::before[\s\S]*\\2022/
        );
        expect(viewSource).toMatch(
            /\.club-carpoolear-settings__benefits[\s\S]*list-style:\s*none/
        );
        expect(viewSource).toMatch(
            /@media \(max-width: 767px\)[\s\S]*\.club-carpoolear-settings-page__card[\s\S]*var\(--app-mobile-footer-offset\)/
        );
    });

    it('reuses Aportar benefits copy without the Sumate al headline', () => {
        expect(viewSource).toContain('DONATION_AFTER_RATING_BENEFIT_KEYS');
        expect(viewSource).not.toContain("$t('donationAfterRatingJoinPrefix')");
        expect(viewSource).toContain("$t('donationAfterRatingMonthlyBenefitsIntro')");
        expect(viewSource).toContain('club-carpoolear-settings__cta');
    });

    it('links Ver más información to Aportar centered and prominent', () => {
        expect(viewSource).toContain("$t('clubCarpoolearSettingsMoreInfo')");
        expect(viewSource).toContain("name: 'donate'");
        expect(viewSource).toContain('club-carpoolear-settings__more-info');
    });

    it('confirms cancellation and calls the subscription cancel API', () => {
        expect(viewSource).toContain('fetchClubCarpoolearSubscriptionCancelEligibility');
        expect(viewSource).toContain('onCancelCtaClick');
        expect(viewSource).toContain('club-carpoolear-cancel-support-modal');
        expect(viewSource).toContain('buildClubCarpoolearCancelSupportTicketRoute');
        expect(viewSource).toContain(
            "$t('clubCarpoolearSettingsCancelSupportModalBody')"
        );
        expect(viewSource).toContain('club-carpoolear-cancel-modal');
        expect(viewSource).toContain("$t('clubCarpoolearSettingsCancelCta')");
        expect(viewSource).toContain('$t(\'clubCarpoolearSettingsCancelBenefitUnLitro\')');
        expect(viewSource).toContain('cancelClubCarpoolearSubscription');
        expect(viewSource).toContain('club-carpoolear-settings__cancel-appeal');
        expect(viewSource).toContain(
            "$t('clubCarpoolearSettingsCancelModalAppeal')"
        );
        expect(viewSource).toContain('club-carpoolear-settings__cancel-intro');
        expect(viewSource).toMatch(
            /club-carpoolear-settings__cancel-appeal[\s\S]*club-carpoolear-settings__cancel-intro/
        );
        expect(viewSource).toContain('club-carpoolear-settings__cancel-modal-footer');
        expect(viewSource).toContain('club-carpoolear-settings__cancel-benefits');
        expect(viewSource).toMatch(
            /\.club-carpoolear-settings__cancel-benefits\s*>\s*li::before[\s\S]*\\2022/
        );
        expect(viewSource).toMatch(
            /\.club-carpoolear-settings__cancel-benefits[\s\S]*list-style:\s*none/
        );
    });
});

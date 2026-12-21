import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'ClubCarpoolearSettings.vue');
const viewSource = fs.readFileSync(viewPath, 'utf8');

describe('ClubCarpoolearSettings page', () => {
    it('wraps content in a card with the Club Carpoolear badge and title', () => {
        expect(viewSource).toContain('club-carpoolear-settings-page__card');
        expect(viewSource).toContain('clubCarpoolearBadgeUrl');
        expect(viewSource).toMatch(
            /club-carpoolear-settings-page__heading[\s\S]*\$t\('clubCarpoolearSettingsTitle'\)/
        );
    });

    it('shows membership status for active members', () => {
        expect(viewSource).toContain('isClubCarpoolearMember');
        expect(viewSource).toContain("$t('clubCarpoolearSettingsMemberStatus')");
    });

    it('lets non-members pick an amount and join monthly', () => {
        expect(viewSource).toContain('DonationAmountPicker');
        expect(viewSource).toContain(':greyscale-icons="true"');
        expect(viewSource).toContain("$t('donationAfterRatingJoinCommunityMonthly')");
        expect(viewSource).toContain('startDonationCheckout');
        expect(viewSource).toContain("source: 'mi_cuenta_club'");
    });

    it('reuses the Aportar club benefits section for non-members', () => {
        expect(viewSource).toContain('DONATION_AFTER_RATING_BENEFIT_KEYS');
        expect(viewSource).toContain("$t('donationAfterRatingJoinPrefix')");
        expect(viewSource).toContain("$t('donationAfterRatingMonthlyBenefitsIntro')");
        expect(viewSource).toContain('club-carpoolear-settings__cta');
    });

    it('renders the club badge in greyscale on the page heading', () => {
        expect(viewSource).toContain('club-carpoolear-settings-page__badge--greyscale');
    });

    it('links Ver más información to the Aportar page', () => {
        expect(viewSource).toContain("$t('clubCarpoolearSettingsMoreInfo')");
        expect(viewSource).toContain("name: 'donate'");
    });

    it('confirms cancellation and calls the subscription cancel API', () => {
        expect(viewSource).toContain('club-carpoolear-cancel-modal');
        expect(viewSource).toContain("$t('clubCarpoolearSettingsCancelCta')");
        expect(viewSource).toContain('$t(\'clubCarpoolearSettingsCancelBenefitUnLitro\')');
        expect(viewSource).toContain('cancelClubCarpoolearSubscription');
    });
});

<template>
    <div class="club-carpoolear-settings-component">
        <div class="club-carpoolear-settings-page__card">
            <h1 class="club-carpoolear-settings-page__heading hidden-xs">
                <img
                    :src="clubCarpoolearBadgeUrl()"
                    alt=""
                    class="club-carpoolear-settings-page__badge club-carpoolear-settings-page__badge--greyscale"
                />
                {{ $t('clubCarpoolearSettingsTitle') }}
            </h1>

            <p
                class="club-carpoolear-settings__status"
                v-if="isClubCarpoolearMember"
            >
                {{ $t('clubCarpoolearSettingsMemberStatus') }}
            </p>

            <template v-if="!isClubCarpoolearMember">
                <section class="club-carpoolear-settings__cta">
                    <h2 class="club-carpoolear-settings__cta-title">
                        <span>{{ $t('donationAfterRatingJoinPrefix') }}</span>
                        <span class="club-carpoolear-settings__cta-title-accent">
                            {{ $t('donationAfterRatingJoinAccent') }}
                        </span>
                    </h2>
                    <p
                        class="club-carpoolear-settings__cta-intro"
                        v-html="$t('donationAfterRatingMonthlyBenefitsIntro')"
                    ></p>
                    <ul class="club-carpoolear-settings__benefits">
                        <li
                            v-for="benefitKey in benefitKeys"
                            :key="benefitKey"
                            class="club-carpoolear-settings__benefits-item"
                        >
                            <strong>{{ $t(`${benefitKey}Title`) }}</strong>
                            {{ $t(`${benefitKey}Text`) }}
                        </li>
                    </ul>
                </section>
                <div class="club-carpoolear-settings__donation">
                    <DonationAmountPicker
                        v-model="donateValue"
                        usage-note-key="donationAfterRatingMonthlyAmountIntro"
                        :usage-note-html="true"
                        :body-text-tone="true"
                        :greyscale-icons="true"
                        radio-group-name="clubCarpoolearSettingsMonthly"
                    />
                    <AppButton
                        class="club-carpoolear-settings__join"
                        variant="header-donate"
                        :loading="joining"
                        :disabled="joining"
                        @click="onJoinMonthly"
                    >
                        <span class="club-carpoolear-settings__join-label">
                            {{
                                $t('donationAfterRatingJoinCommunityMonthly')
                            }}
                        </span>
                        <span class="club-carpoolear-settings__join-hint">
                            ({{
                                $t('donationAfterRatingJoinCommunityMonthlyHint')
                            }})
                        </span>
                    </AppButton>
                </div>
            </template>

            <template v-else>
                <AppButton
                    class="club-carpoolear-settings__cancel"
                    variant="secondary"
                    @click="showCancelModal = true"
                >
                    {{ $t('clubCarpoolearSettingsCancelCta') }}
                </AppButton>
            </template>

            <router-link
                class="club-carpoolear-settings__more-info"
                :to="{ name: 'donate' }"
            >
                {{ $t('clubCarpoolearSettingsMoreInfo') }}
            </router-link>

            <modal
                v-if="showCancelModal"
                name="club-carpoolear-cancel-modal"
                @close="showCancelModal = false"
            >
                <template #header>
                    <h3>{{ $t('clubCarpoolearSettingsCancelModalTitle') }}</h3>
                </template>
                <template #body>
                    <p>{{ $t('clubCarpoolearSettingsCancelModalIntro') }}</p>
                    <ul class="club-carpoolear-settings__cancel-benefits">
                        <li>
                            {{ $t('clubCarpoolearSettingsCancelBenefitUnLitro') }}
                        </li>
                        <li>
                            {{
                                $t(
                                    'clubCarpoolearSettingsCancelBenefitPrioritySupport'
                                )
                            }}
                        </li>
                        <li>
                            {{ $t('clubCarpoolearSettingsCancelBenefitPin') }}
                        </li>
                        <li>
                            {{
                                $t(
                                    'clubCarpoolearSettingsCancelBenefitSemiannualReport'
                                )
                            }}
                        </li>
                    </ul>
                </template>
                <template #footer>
                    <AppButton
                        variant="primary"
                        :loading="cancelling"
                        :disabled="cancelling"
                        @click="confirmCancelSubscription"
                    >
                        {{ $t('clubCarpoolearSettingsCancelConfirm') }}
                    </AppButton>
                    <AppButton
                        variant="secondary"
                        :disabled="cancelling"
                        @click="showCancelModal = false"
                    >
                        {{ $t('cancelar') }}
                    </AppButton>
                </template>
            </modal>
        </div>
    </div>
</template>

<script>
import { mapState } from 'pinia';
import { useAuthStore } from '../../stores/auth';
import DonationAmountPicker from '../elements/DonationAmountPicker.vue';
import AppButton from '../ui/AppButton.vue';
import modal from '../Modal';
import { isActiveClubCarpoolearMember } from '../../utils/clubCarpoolearMember.js';
import { clubCarpoolearBadgeUrl } from '../../utils/clubCarpoolearBadgeUrl.js';
import { startDonationCheckout } from '../../utils/donationCheckout.js';
import { cancelClubCarpoolearSubscription } from '../../utils/clubCarpoolearSubscription.js';
import { DONATION_AFTER_RATING_BENEFIT_KEYS } from '../../utils/donationAfterRatingBenefits.js';
import { openExternalUrl } from '../../utils/externalLink.js';
import dialogs from '../../services/dialogs.js';

export default {
    name: 'clubCarpoolearSettings',
    components: {
        DonationAmountPicker,
        AppButton,
        modal
    },
    data() {
        return {
            donateValue: 0,
            joining: false,
            cancelling: false,
            showCancelModal: false
        };
    },
    computed: {
        ...mapState(useAuthStore, {
            user: 'user',
            appConfig: 'appConfig'
        }),
        isClubCarpoolearMember() {
            return isActiveClubCarpoolearMember(this.user);
        },
        benefitKeys() {
            return DONATION_AFTER_RATING_BENEFIT_KEYS;
        }
    },
    methods: {
        clubCarpoolearBadgeUrl,
        async onJoinMonthly() {
            if (!this.user) {
                return;
            }
            if (!(this.donateValue > 0)) {
                dialogs.message(this.$t('tienesQueSeleccionarDonacion'), {
                    duration: 10,
                    estado: 'error'
                });
                return;
            }
            this.joining = true;
            try {
                const url = await startDonationCheckout({
                    type: 'monthly',
                    amount: this.donateValue,
                    source: 'mi_cuenta_club',
                    userId: this.user.id,
                    appConfig: this.appConfig
                });
                openExternalUrl(url);
            } catch (error) {
                console.error('Club Carpoolear checkout failed:', error);
                dialogs.message(this.$t('tienesQueSeleccionarDonacion'), {
                    duration: 10,
                    estado: 'error'
                });
            } finally {
                this.joining = false;
            }
        },
        async confirmCancelSubscription() {
            this.cancelling = true;
            try {
                await cancelClubCarpoolearSubscription();
                await useAuthStore().fetchUser();
                this.showCancelModal = false;
            } catch (error) {
                console.error('Club Carpoolear cancel failed:', error);
                dialogs.message(this.$t('resultError'), {
                    duration: 10,
                    estado: 'error'
                });
            } finally {
                this.cancelling = false;
            }
        }
    }
};
</script>

<style scoped>
.club-carpoolear-settings-page__card {
    background: #fff;
    border-radius: 12px;
    padding: 1.25rem 1rem 1.5rem;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}
.club-carpoolear-settings-page__heading {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin: 0 0 1rem;
    font-size: 1.5rem;
    font-weight: 700;
    line-height: 1.2;
    color: #333;
}
.club-carpoolear-settings-page__badge {
    width: 28px;
    height: 28px;
    object-fit: contain;
}
.club-carpoolear-settings-page__badge--greyscale {
    filter: grayscale(1);
}
.club-carpoolear-settings__cta {
    margin-bottom: 1.5rem;
    text-align: center;
}
.club-carpoolear-settings__cta-title {
    margin: 0 0 1rem;
    font-family: 'Dela Gothic One', var(--ds-font-family);
    font-size: clamp(1.35rem, 5vw, 2rem);
    font-weight: 400;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: var(--ds-text-secondary);
    text-transform: uppercase;
}
.club-carpoolear-settings__cta-title-accent {
    display: block;
    color: var(--ds-header-donate-bg);
}
.club-carpoolear-settings__cta-intro {
    margin: 0 auto;
    color: var(--ds-text-primary);
    font-size: 1.05rem;
    line-height: 1.45;
    text-align: left;
}
.club-carpoolear-settings__benefits {
    margin: 1.25rem auto 0;
    padding: 0;
    padding-inline-start: 1.5rem;
    max-width: 42rem;
    list-style: disc;
    list-style-position: outside;
    text-align: left;
}
.club-carpoolear-settings__benefits-item {
    margin: 0 0 0.75rem;
    padding-left: 0.25rem;
    color: var(--ds-text-primary);
    font-size: 1rem;
    line-height: 1.45;
}
.club-carpoolear-settings__donation {
    text-align: center;
}
.club-carpoolear-settings__join {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 28rem;
    margin-left: auto;
    margin-right: auto;
}
.club-carpoolear-settings__join-label {
    font-weight: 600;
}
.club-carpoolear-settings__join-hint {
    font-size: 0.85em;
    font-weight: 400;
    opacity: 0.95;
}
.club-carpoolear-settings__status {
    margin-bottom: 1rem;
    color: #444;
}
.club-carpoolear-settings__join,
.club-carpoolear-settings__cancel {
    margin-top: 0.75rem;
    margin-bottom: 0.75rem;
}
.club-carpoolear-settings__more-info {
    display: inline-block;
    margin-top: 0.25rem;
    font-weight: 600;
}
.club-carpoolear-settings__cancel-benefits {
    margin: 0.75rem 0 0;
    padding-left: 1.25rem;
}
</style>
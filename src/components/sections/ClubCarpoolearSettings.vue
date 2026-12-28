<template>
    <div class="club-carpoolear-settings-component">
        <div class="club-carpoolear-settings-page__card">
            <h1 class="club-carpoolear-settings-page__heading hidden-xs">
                {{ $t('clubCarpoolearSettingsTitle') }}
            </h1>

            <div
                class="club-carpoolear-settings__status-card"
                :class="{
                    'club-carpoolear-settings__status-card--member':
                        isClubCarpoolearMember
                }"
            >
                <img
                    :src="clubCarpoolearBadgeUrl()"
                    alt=""
                    class="club-carpoolear-settings__status-badge"
                />
                <p class="club-carpoolear-settings__status-text">
                    {{
                        isClubCarpoolearMember
                            ? $t('clubCarpoolearSettingsMemberStatus')
                            : $t('clubCarpoolearSettingsNonMemberStatus')
                    }}
                </p>
            </div>

            <template v-if="!isClubCarpoolearMember">
                <section class="club-carpoolear-settings__cta">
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

            <section v-else class="club-carpoolear-settings__member-body">
                <p class="club-carpoolear-settings__member-thanks">
                    {{ $t('clubCarpoolearSettingsMemberThanks') }}
                </p>
                <p
                    class="club-carpoolear-settings__member-benefits-intro"
                    v-html="$t('donationAfterRatingMonthlyBenefitsIntro')"
                ></p>
                <ul class="club-carpoolear-settings__benefits">
                    <li class="club-carpoolear-settings__benefits-item">
                        {{
                            $t('clubCarpoolearSettingsMemberBenefitUnLitro')
                        }}
                    </li>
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

            <div class="club-carpoolear-settings__more-info-wrap">
                <router-link
                    class="club-carpoolear-settings__more-info"
                    :to="{ name: 'donate' }"
                >
                    {{ $t('clubCarpoolearSettingsMoreInfo') }}
                </router-link>
            </div>

            <div
                v-if="isClubCarpoolearMember"
                class="club-carpoolear-settings__cancel-wrap"
            >
                <AppButton
                    class="club-carpoolear-settings__cancel"
                    variant="secondary"
                    :loading="checkingCancelEligibility"
                    :disabled="checkingCancelEligibility"
                    @click="onCancelCtaClick"
                >
                    {{ $t('clubCarpoolearSettingsCancelCta') }}
                </AppButton>
            </div>

            <modal
                v-if="showCancelSupportModal"
                name="club-carpoolear-cancel-support-modal"
                @close="showCancelSupportModal = false"
            >
                <template #header>
                    <h3>
                        {{ $t('clubCarpoolearSettingsCancelSupportModalTitle') }}
                    </h3>
                </template>
                <template #body>
                    <p class="club-carpoolear-settings__cancel-support-body">
                        {{
                            $t('clubCarpoolearSettingsCancelSupportModalBody')
                        }}
                    </p>
                </template>
                <template #footer>
                    <div class="club-carpoolear-settings__cancel-modal-footer">
                        <AppButton
                            variant="primary"
                            :to="cancelSupportTicketRoute"
                            @click="showCancelSupportModal = false"
                        >
                            {{
                                $t('clubCarpoolearSettingsCancelSupportTicketCta')
                            }}
                        </AppButton>
                        <AppButton
                            variant="secondary"
                            @click="showCancelSupportModal = false"
                        >
                            {{ $t('cancelar') }}
                        </AppButton>
                    </div>
                </template>
            </modal>

            <modal
                v-if="showCancelModal"
                name="club-carpoolear-cancel-modal"
                @close="showCancelModal = false"
            >
                <template #header>
                    <h3>{{ $t('clubCarpoolearSettingsCancelModalTitle') }}</h3>
                </template>
                <template #body>
                    <p class="club-carpoolear-settings__cancel-appeal">
                        {{ $t('clubCarpoolearSettingsCancelModalAppeal') }}
                    </p>
                    <p class="club-carpoolear-settings__cancel-intro">
                        {{ $t('clubCarpoolearSettingsCancelModalIntro') }}
                    </p>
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
                    <div class="club-carpoolear-settings__cancel-modal-footer">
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
                    </div>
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
import {
    cancelClubCarpoolearSubscription,
    fetchClubCarpoolearSubscriptionCancelEligibility
} from '../../utils/clubCarpoolearSubscription.js';
import { buildClubCarpoolearCancelSupportTicketRoute } from '../../utils/clubCarpoolearCancelSupportTicket.js';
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
            checkingCancelEligibility: false,
            showCancelModal: false,
            showCancelSupportModal: false
        };
    },
    computed: {
        cancelSupportTicketRoute() {
            return buildClubCarpoolearCancelSupportTicketRoute((key) =>
                this.$t(key)
            );
        },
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
        async onCancelCtaClick() {
            this.checkingCancelEligibility = true;
            try {
                const { canCancelInApp } =
                    await fetchClubCarpoolearSubscriptionCancelEligibility();
                if (canCancelInApp) {
                    this.showCancelModal = true;
                    return;
                }
                this.showCancelSupportModal = true;
            } catch (error) {
                console.error('Club Carpoolear subscription status failed:', error);
                dialogs.message(this.$t('resultError'), {
                    duration: 10,
                    estado: 'error'
                });
            } finally {
                this.checkingCancelEligibility = false;
            }
        },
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
    margin: 0 0 1rem;
    font-size: 1.5rem;
    font-weight: 700;
    line-height: 1.2;
    color: #333;
}
.club-carpoolear-settings__status-card {
    box-sizing: border-box;
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    width: 100%;
    margin: 0 0 1.5rem;
    padding: 1rem 1.15rem;
    border-radius: 12px;
    border: 2px solid #ce0f2c;
    background-color: #fef5f6;
}
.club-carpoolear-settings__status-card--member {
    width: auto;
    max-width: 32rem;
    margin-left: auto;
    margin-right: auto;
    align-items: center;
}
.club-carpoolear-settings__status-badge {
    flex: 0 0 auto;
    width: 2.75rem;
    height: 2.75rem;
    object-fit: contain;
}
.club-carpoolear-settings__status-text {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: 1.05rem;
    font-weight: 600;
    line-height: 1.4;
    text-align: left;
    color: #ce0f2c;
}
.club-carpoolear-settings__cta {
    margin-bottom: 1.5rem;
}
.club-carpoolear-settings__cta-intro {
    margin: 0 auto;
    color: var(--ds-text-primary);
    font-size: 1.05rem;
    line-height: 1.45;
    text-align: left;
}
.club-carpoolear-settings__benefits {
    margin: 1.25rem 0 0 1rem;
    padding: 0;
    max-width: 42rem;
    list-style: none;
    text-align: left;
}
.club-carpoolear-settings__benefits-item {
    position: relative;
    margin: 0 0 0.75rem;
    padding: 0 0 0 1.15rem;
    color: var(--ds-text-primary);
    font-size: 1rem;
    line-height: 1.45;
}
.club-carpoolear-settings__benefits-item::before {
    content: '\2022';
    position: absolute;
    left: 0;
    color: var(--ds-text-primary);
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
.club-carpoolear-settings__member-body {
    margin-bottom: 1rem;
}
.club-carpoolear-settings__member-thanks {
    margin: 0 0 1rem;
    font-size: 1.05rem;
    font-weight: 600;
    line-height: 1.45;
    color: var(--ds-text-primary);
}
.club-carpoolear-settings__member-benefits-intro {
    margin: 0 0 0.75rem;
    color: var(--ds-text-primary);
    font-size: 1.05rem;
    line-height: 1.45;
}
.club-carpoolear-settings__join {
    margin-top: 0.75rem;
    margin-bottom: 0.75rem;
}
.club-carpoolear-settings__more-info-wrap {
    margin-top: 1.25rem;
    text-align: center;
}
.club-carpoolear-settings__cancel-wrap {
    margin-top: 1.25rem;
    text-align: center;
}
.club-carpoolear-settings__cancel {
    margin: 0 auto;
}
.club-carpoolear-settings__more-info {
    display: inline-block;
    font-size: 1.15rem;
    font-weight: 600;
    color: #337ab7;
    text-decoration: underline;
}
.club-carpoolear-settings__cancel-support-body {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 400;
    line-height: 1.5;
    color: var(--ds-text-primary, #333);
}
.club-carpoolear-settings__cancel-appeal {
    margin: 0 0 1rem;
    font-size: 1.05rem;
    font-weight: 400;
    line-height: 1.5;
    color: var(--ds-text-primary, #333);
}
.club-carpoolear-settings__cancel-intro {
    margin: 0 0 0.85rem;
    font-size: 1.12rem;
    font-weight: 600;
    line-height: 1.45;
    color: var(--ds-text-primary, #333);
}
.club-carpoolear-settings__cancel-benefits {
    margin: 0.25rem 0 0;
    padding: 0 0 0 0.75rem;
    list-style: none;
    text-align: left;
}
.club-carpoolear-settings__cancel-benefits > li {
    position: relative;
    margin: 0 0 0.65rem;
    padding: 0 0 0 1.15rem;
    font-size: 1rem;
    line-height: 1.45;
    color: var(--ds-text-primary, #333);
}
.club-carpoolear-settings__cancel-benefits > li::before {
    content: '\2022';
    position: absolute;
    left: 0;
    color: var(--ds-text-primary, #333);
}
.club-carpoolear-settings__cancel-benefits > li:last-child {
    margin-bottom: 0;
}

@media (max-width: 767px) {
    .club-carpoolear-settings__benefits {
        padding-inline: 0.25rem 0.5rem;
    }

    .club-carpoolear-settings-page__card {
        padding-bottom: calc(1.5rem + var(--app-mobile-footer-offset));
    }
}

.club-carpoolear-settings__cancel-modal-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;
    width: 100%;
    margin-top: 1.5rem;
    padding-top: 0.25rem;
}
</style>
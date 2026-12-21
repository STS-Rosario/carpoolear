<template>
    <div class="club-carpoolear-settings-component">
        <div class="club-carpoolear-settings-page__card">
            <h1 class="club-carpoolear-settings-page__heading hidden-xs">
                <img
                    :src="clubCarpoolearBadgeUrl()"
                    alt=""
                    class="club-carpoolear-settings-page__badge"
                />
                {{ $t('clubCarpoolearSettingsTitle') }}
            </h1>

            <p
                class="club-carpoolear-settings__status"
                v-if="isClubCarpoolearMember"
            >
                {{ $t('clubCarpoolearSettingsMemberStatus') }}
            </p>
            <p class="club-carpoolear-settings__status" v-else>
                {{ $t('clubCarpoolearSettingsNonMemberStatus') }}
            </p>

            <template v-if="!isClubCarpoolearMember">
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
                    {{ $t('clubCarpoolearSettingsJoinCta') }}
                </AppButton>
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
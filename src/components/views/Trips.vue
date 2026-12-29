<template>
    <div class="trips container" :class="!user ? 'not-logged' : ''"> 
        <template v-if="showAppBanner">
            <AppBannerCarousel
                v-if="showAppBannerCarousel"
                :slides="appBannerSlides"
                :resolve-image-src="resolveCapacitorBundledHostUrl"
                :is-internal-url="isInternalBannerUrl"
                @slide-click="onBannerSlideClick"
            />
            <a
                v-if="showAppBanner && !showAppBannerCarousel"
                :href="bannerHref"
                :target="bannerTarget"
                class="banner"
                @click.prevent="onBannerClick"
            >
                <img alt="" :src="bannerImageSrc" />
            </a>
        </template>
        <OngoingTripCard v-if="ongoingTrip" :trip="ongoingTrip" />
        <TripCreationDraftCard v-if="user" ref="tripCreationDraftCard" />
        <PendingFriendRequestsCard v-if="user" />
        <div
            v-if="user && notificationsEnabledForPlatform && !hasNotificationPermission && showNotificationWarning"
            class="alert alert-warning ios-notification-warning"
            style="text-align: center"
            role="alert"
        >
            <h4>⚠️ {{ $t('notificacionesNoHabilitadas') }}</h4>
            <p>
                {{ $t('notificacionesNoAceptastePermisos') }}
            </p>
            <div class="notification-warning-buttons">
                <button
                    class="btn btn-success"
                    @click="requestNotificationPermission"
                >
                    {{ $t('otorgarPermisos') }}
                </button>
                <button
                    class="btn btn-default"
                    @click="dismissNotificationWarning"
                    style="margin-left: 10px;"
                >
                    {{ $t('noMostrarDeNuevo') }}
                </button>
            </div>
        </div>
        <modal
            :name="'modal'"
            v-if="showAppStorePrompt && appStorePrompt"
            @close="closeAppStorePrompt()"
            :hide-footer="true"
        >
            <template #header><h3>
                <span>{{ $t('descargaLaApp') }}</span>
            </h3></template>
            <template #body><div class="app-store-prompt">
                <p>{{ $t('descargaLaAppTexto') }}</p>
                <div class="app-store-prompt__badges">
                    <a
                        v-for="badge in appStorePrompt.badges"
                        :key="badge.store"
                        :href="badge.url"
                        target="_blank"
                        rel="noopener"
                    >
                        <img
                            :src="storeBadges[badge.store].src"
                            :alt="$t(storeBadges[badge.store].alt)"
                        />
                    </a>
                </div>
                <div class="install-modal-actions">
                    <AppButton
                        variant="secondary"
                        @click="closeAppStorePrompt()"
                    >
                        {{ $t('ahoraNo') }}
                    </AppButton>
                    <AppButton
                        variant="tertiary"
                        @click="dontShowAppStorePromptAgain()"
                    >
                        {{ $t('noMostrarDeNuevo') }}
                    </AppButton>
                </div>
            </div></template>
        </modal>
        <div v-if="isMobile && !lookSearch" class="trips-mobile-home">
            <div class="trips-mobile-home__role-grid">
                <button
                    type="button"
                    class="trips-mobile-home__role-card"
                    @click="openMobileSearch(false)"
                >
                    <i class="fa fa-car" aria-hidden="true"></i>
                    <span>{{ $t('buscoConductor') }}</span>
                </button>
                <button
                    type="button"
                    class="trips-mobile-home__role-card"
                    @click="openMobileSearch(true)"
                >
                    <img :src="pasajeroSearchIcon" alt="" />
                    <span>{{ $t('buscoPasajeros') }}</span>
                </button>
            </div>
            <AppButton
                class="trips-mobile-home__create"
                variant="primary"
                block
                icon-left="fa fa-plus"
                :to="{ name: 'new-trip' }"
            >
                {{ $t('crearViaje') }}
            </AppButton>
            <RecentTripSearches
                is-mobile
                :searches="recentSearches"
                @select="onRecentSearchSelect"
                @remove="onRecentSearchRemove"
                @clear="onRecentSearchesClear"
            />
        </div>
        <SearchBox
            :params="searchParams"
            v-on:trip-search="research"
            v-show="!isMobile || lookSearch"
            ref="searchBox"
        >
            <template #after-filters>
                <RecentTripSearches
                    v-if="!isMobile"
                    :searches="recentSearches"
                    @select="onRecentSearchSelect"
                    @remove="onRecentSearchRemove"
                    @clear="onRecentSearchesClear"
                />
            </template>
        </SearchBox>
        <Loading :data="tripsLoadingData" v-if="showingTrips">
            <div class="trips-list">
                <h2
                    v-if="isMobile && !lookSearch && !showSplitDonationPanel"
                    class="trips-mobile-home__heading"
                >
                    {{ $t('viajesPublicados') }}
                </h2>
                <modal
                    :name="'modal'"
                    v-if="showModal"
                    @close="showModal = false"
                    :title="'Test'"
                    :body="'Body'"
                >
                    <template #header><h3>
                        <span>{{ $t('donaA') }}</span>
                        <br class="hidden-sm hidden-md hidden-lg" />
                        <small>{{ $t('proyectoDe') }}</small>
                        <img
                            width="90"
                            alt="STS Rosario"
                            :src="$publicImg('logo_sts_nuevo_color.png')"
                        />
                    </h3></template>
                    <template #body><div class="donation">
                        <DonationAmountPicker v-model="donateValue">
                            <label class="radio-inline">
                                <input
                                    type="radio"
                                    name="donationValor"
                                    id="donation-custom-monthly"
                                    value="50"
                                    v-model="donateValue"
                                />
                                <span>{{
                                    $t('elegirPropiaAventuraSoloMensual')
                                }}</span>
                            </label>
                        </DonationAmountPicker>
                        <div class="donation-actions">
                            <AppButton
                                class="donation-actions__btn"
                                variant="primary"
                                @click="onDonateMonthly"
                            >
                                <span class="donation-actions__label">
                                    {{ $t('MENSUAL') }}
                                </span>
                                <span class="donation-actions__hint">
                                    ({{ $t('cancelaCuando') }})
                                </span>
                            </AppButton>
                            <AppButton
                                class="donation-actions__btn"
                                variant="secondary"
                                @click="onDonateOnceTime"
                            >
                                {{ $t('unicaVez') }}
                            </AppButton>
                        </div>
                    </div></template>
                </modal>
                <template v-if="user">
                    <div
                        v-if="showSplitDonationPanel"
                        class="panel panel-default panel-donar trips-donation-banner"
                    >
                        <div class="panel-body panel-donar__body">
                            <AppButton
                                class="btn-donar"
                                variant="header-donate"
                                @click="onDonate"
                            >
                                {{ $t('donar') }}
                                <template #iconRight>
                                    <img
                                        :src="$publicImg('gift.svg')"
                                        alt=""
                                        class="app-button__gift-icon"
                                    />
                                </template>
                            </AppButton>
                            <i18n-t
                                keypath="ayudanos"
                                tag="h2"
                                class="panel-donar__title"
                            >
                                <template #lead>
                                    <strong>{{ $t('ayudanosLead') }}</strong>
                                </template>
                                <template #open>
                                    <strong>{{ $t('ayudanosOpen') }}</strong>
                                </template>
                                <template #collab>
                                    <strong>{{ $t('ayudanosCollab') }}</strong>
                                </template>
                                <template #nonprofit>
                                    <strong>{{
                                        $t('ayudanosNonprofit')
                                    }}</strong>
                                </template>
                            </i18n-t>
                            <a
                                href="/aportar"
                                target="_blank"
                                v-on:click.prevent="
                                    onWhyDonate(
                                        'https://carpoolear.com.ar/aportar?u=' +
                                            user.id
                                    )
                                "
                            >
                                {{ $t('porQueDonar') }}
                            </a>
                        </div>
                    </div>
                    <template v-if="showFriendTripSections">
                        <section
                            v-if="friendTripsList.length"
                            class="trips-section"
                        >
                            <h2 class="trips-section-heading">
                                {{ $t('viajesDeMisAmigos') }}
                            </h2>
                            <div
                                class="trips-section__list row"
                                :class="{
                                    'trips-section__list--start':
                                        friendTripsList.length < 4
                                }"
                            >
                                <template
                                    v-for="(trip, index) in friendTripsList"
                                    :key="'friend-' + (trip.id != null ? trip.id : index)"
                                >
                                    <Trip :trip="trip" :user="user"></Trip>
                                </template>
                            </div>
                        </section>
                        <section
                            v-if="otherTripsList.length"
                            class="trips-section"
                        >
                            <h2 class="trips-section-heading">
                                {{ $t('viajesPublicados') }}
                            </h2>
                            <div
                                class="trips-section__list row"
                                :class="{
                                    'trips-section__list--start':
                                        otherTripsList.length < 4
                                }"
                            >
                                <template
                                    v-for="(trip, index) in otherTripsList"
                                    :key="'other-' + (trip.id != null ? trip.id : index)"
                                >
                                    <Trip :trip="trip" :user="user"></Trip>
                                </template>
                            </div>
                        </section>
                    </template>
                    <div
                        v-else-if="otherTripsList.length"
                        class="trips-section__list row"
                        :class="{
                            'trips-section__list--start':
                                otherTripsList.length < 4
                        }"
                    >
                        <template
                            v-for="(trip, index) in otherTripsList"
                            :key="'flat-' + (trip.id != null ? trip.id : index)"
                        >
                            <Trip :trip="trip" :user="user"></Trip>
                        </template>
                    </div>
                </template>
                <template v-else>
                    <div
                        class="trips-section__list row"
                        :class="{
                            'trips-section__list--start': exactTrips.length < 4
                        }"
                    >
                    <template
                        v-for="(trip, index) in exactTrips"
                        :key="trip.id != null ? trip.id : index"
                    >
                        <template
                            v-if="
                                isDonationTime() &&
                                (!user || !isActiveClubCarpoolearMember(user)) &&
                                !shouldHideDonationOnIOSCapacitor(user)
                            "
                        >
                            <div
                                class="col-xs-24"
                                v-if="
                                    (index +
                                        parseFloat(
                                            appConfig.donation.trips_offset
                                        )) %
                                        parseFloat(
                                            appConfig.donation.trips_count
                                        ) ===
                                    0
                                "
                            >
                            <div
                                class="panel panel-default panel-donar"
                            >
                                <div class="panel-body panel-donar__body">
                                    <AppButton
                                        class="btn-donar"
                                        variant="header-donate"
                                        @click="onDonate"
                                    >
                                        {{ $t('donar') }}
                                        <template #iconRight>
                                            <img
                                                :src="$publicImg('gift.svg')"
                                                alt=""
                                                class="app-button__gift-icon"
                                            />
                                        </template>
                                    </AppButton>
                                    <i18n-t
                                        keypath="ayudanos"
                                        tag="h2"
                                        class="panel-donar__title"
                                    >
                                        <template #lead>
                                            <strong>{{
                                                $t('ayudanosLead')
                                            }}</strong>
                                        </template>
                                        <template #open>
                                            <strong>{{
                                                $t('ayudanosOpen')
                                            }}</strong>
                                        </template>
                                        <template #collab>
                                            <strong>{{
                                                $t('ayudanosCollab')
                                            }}</strong>
                                        </template>
                                        <template #nonprofit>
                                            <strong>{{
                                                $t('ayudanosNonprofit')
                                            }}</strong>
                                        </template>
                                    </i18n-t>
                                    <a
                                        href="/aportar"
                                        target="_blank"
                                        v-on:click.prevent="
                                            onWhyDonate(
                                                'https://carpoolear.com.ar/aportar'
                                            )
                                        "
                                    >
                                        {{ $t('porQueDonar') }}
                                    </a>
                                </div>
                            </div>
                            </div>
                        </template>
                        <Trip :trip="trip" :user="user"></Trip>
                    </template>
                    </div>
                </template>
            </div>
            <div
                v-if="resultaOfSearch && !alreadySubscribe && exactTrips.length"
                class="trips-search-alert"
            >
                <p class="trips-search-alert__question">
                    {{ $t('searchNoResultsAlertQuestion') }}
                </p>
                <button
                    v-if="user"
                    type="button"
                    class="trips-search-alert__link"
                    @click="subscribeSearch"
                >
                    {{ $t('searchCreateAlertNow') }}
                </button>
            </div>
            <section
                v-if="nearbyTrips.length && exactTrips.length"
                class="trips-nearby"
                data-testid="trips-nearby-section"
            >
                <h2 class="trips-nearby__title">{{ $t('viajesCercanos') }}</h2>
                <p class="trips-nearby__subtitle label-soft">
                    {{ $t('viajesCercanosSubtitle') }}
                </p>
                <div
                    class="trips-section__list row"
                    :class="{
                        'trips-section__list--start': nearbyTrips.length < 4
                    }"
                >
                    <Trip
                        v-for="(trip, index) in nearbyTrips"
                        :key="'nearby-' + (trip.id != null ? trip.id : index)"
                        :trip="trip"
                        :user="user"
                    ></Trip>
                </div>
            </section>
            <div v-if="runningSearch" class="more-trips-loading">
                <img
                    :src="$publicImg('loader.gif')"
                    alt=""
                    class="ajax-loader"
                />
                {{ $t('cargandoMasResultados') }}
            </div>
            <template #no-data>
                <div v-if="filtered" class="trips-empty">
                    <img
                        :src="$publicImg('loupe-car.svg')"
                        alt=""
                        class="trips-empty__icon"
                    />
                    <h3 class="trips-empty__title">
                        {{ $t('searchNoResultsTitle') }}
                    </h3>
                    <p
                        v-if="!alreadySubscribe"
                        class="trips-empty__question"
                    >
                        {{ $t('searchNoResultsAlertQuestion') }}
                    </p>
                    <button
                        v-if="user && !alreadySubscribe"
                        type="button"
                        class="trips-empty__alert-link"
                        @click="subscribeSearch"
                    >
                        {{ $t('searchCreateAlertNow') }}
                    </button>
                    <template
                        v-if="hasDateSearch && nearbyTrips.length && !showNearbyTrips"
                    >
                        <p class="trips-empty__or">{{ $t('searchOr') }}</p>
                        <button
                            type="button"
                            class="trips-empty__nearby-link"
                            @click="showNearbyTrips = true"
                        >
                            {{ $t('searchSeeNearbyTrips') }}
                        </button>
                    </template>
                    <section
                        v-if="showNearbyTrips && nearbyTrips.length"
                        class="trips-nearby"
                        data-testid="trips-nearby-section"
                    >
                        <h2 class="trips-nearby__title">
                            {{ $t('viajesCercanos') }}
                        </h2>
                        <p class="trips-nearby__subtitle label-soft">
                            {{ $t('viajesCercanosSubtitle') }}
                        </p>
                        <div
                            class="trips-section__list row"
                            :class="{
                                'trips-section__list--start':
                                    nearbyTrips.length < 4
                            }"
                        >
                            <Trip
                                v-for="(trip, index) in nearbyTrips"
                                :key="
                                    'nearby-empty-' +
                                    (trip.id != null ? trip.id : index)
                                "
                                :trip="trip"
                                :user="user"
                            ></Trip>
                        </div>
                    </section>
                </div>
                <p
                    v-else
                    class="alert alert-warning"
                    role="alert"
                    :class="isMobile ? 'mobile-alert' : ''"
                >
                    <span class="sentence">{{
                        $t('noHayViajesCargadosAun')
                    }}</span>
                </p>
            </template>
            <template #loading><p class="alert alert-info" role="alert">
                <img
                    :src="$publicImg('loader.gif')"
                    alt=""
                    class="ajax-loader"
                />
                {{ $t('cargandoViajes') }}
            </p></template>
        </Loading>
    </div>
</template>
<style scoped>
.sentence {
    display: block;
    margin-bottom: 0.5em;
}

.mobile-alert .sentence {
    margin-bottom: 1em;
}

.mobile-alert .btn,
.mobile-alert .app-button {
    margin: 0 auto;
    display: block;
}
</style>
<script>
import Trip from '../sections/Trip.vue';
import OngoingTripCard from '../elements/OngoingTripCard.vue';
import TripCreationDraftCard from '../elements/TripCreationDraftCard.vue';
import PendingFriendRequestsCard from '../elements/PendingFriendRequestsCard.vue';
import RecentTripSearches from '../elements/RecentTripSearches.vue';
import SearchBox from '../sections/SearchTrip.vue';
import Loading from '../Loading.vue';
import bus from '../../services/bus-event.js';
import { mapState, mapActions } from 'pinia';
import { useTripsStore } from '../../stores/trips';
import { useMyTripsStore } from '../../stores/myTrips';
import { useAuthStore } from '../../stores/auth';
import { useDeviceStore } from '../../stores/device';
import { useSubscriptionsStore } from '../../stores/subscriptions';
import { useProfileStore } from '../../stores/profile';
import { useFriendsStore } from '../../stores/friends';
import dayjs from '../../dayjs';
import router from '../../router';
import dialogs from '../../services/dialogs.js';
import push from '../../cordova/push-capacitor.js';
import modal from '../Modal';
import DonationAmountPicker from '../elements/DonationAmountPicker.vue';
import { startDonationCheckout } from '../../utils/donationCheckout.js';
import { isActiveClubCarpoolearMember } from '../../utils/clubCarpoolearMember.js';
import { shouldHideDonationOnIOSCapacitor } from '../../services/capacitor.js';
import {
    shouldShowAppBanner,
    resolveAppBannerAsset,
    resolveAppBannerSlides,
    prepareAppBannerSlidesForUser,
    shouldUseAppBannerCarousel
} from '../../utils/appBanner.js';
import AppBannerCarousel from '../AppBannerCarousel.vue';
import { resolveCapacitorBundledHostUrl } from '../../utils/capacitorRemoteUrl.js';
import { openExternalUrl } from '../../utils/externalLink.js';
import {
    isNativePlatform,
    isPWA,
    getNotificationPermissionStatus,
    requestNotificationPermission as requestPermissionStatus
} from '../../utils/notificationPermission.js';
import {
    APP_STORE_PROMPT_DISMISSED_KEY,
    getAppStorePrompt
} from '../../utils/appStorePrompt.js';
import googlePlayBadge from '../../assets/googleplay.png';
import appStoreBadge from '../../assets/appstore.png';
import { splitFriendTrips } from '../../utils/splitFriendTrips.js';
import { splitTripsBySearchDate } from '../../utils/tripSearchDateSplit.js';
import { shouldShowSplitDonationPanel } from '../../utils/tripsSplitDonationBanner.js';
import { readAllowPreferenceParamsFromQuery } from '../../utils/searchAdvancedFilters.js';
import { clearSearchBox } from '../../utils/searchBox.js';
import {
    clearRecentTripSearches,
    loadRecentTripSearches,
    removeRecentTripSearch,
    saveRecentTripSearch
} from '../../utils/recentTripSearches.js';
import {
    needsAnotherTripsPageForScrollRestore,
    shouldPreserveTripsListOnRemount
} from '../../utils/tripsListScrollRestore.js';
import AppButton from '../ui/AppButton.vue';
import { useActionbarsStore } from '../../stores/actionbars';
import isEqual from 'lodash/isEqual';

// With auto search every field change searches; wait until the user settles before saving it
const AUTO_SEARCH_SAVE_DELAY = 2000;

export default {
    name: 'trips',
    data() {
        return {
            lookSearch: false,
            filtered: false,
            runningSearch: false,
            alreadySubscribe: false,
            resultaOfSearch: false,
            showNearbyTrips: false,
            pendingScrollRestore: null,
            restoringScroll: false,
            recentSearches: [],
            showModal: false,
            showAppStorePrompt: false,
            appStorePrompt: null,
            storeBadges: {
                'google-play': { src: googlePlayBadge, alt: 'disponibleEnGooglePlay' },
                'app-store': { src: appStoreBadge, alt: 'descargarEnAppStore' }
            },
            donateValue: 0,
            hasNotificationPermission: false,
            showNotificationWarning: true,
            pasajeroSearchIcon:
                process.env.ROUTE_BASE + 'img/icono-pasajero-gris.png'
        };
    },
    props: ['clearSearch', 'keepSearch'],
    beforeMount() {
        // SearchTrip mounts after this hook and runs loadParams(searchParams). If the store still
        // holds a previous narrow search, trips_auto_search watchers emit() and overwrite the
        // default trip list with a 0-result search. Reset the store before the child reads it.
        if (!this.clearSearch && !this.keepSearch && !this.hasRouteSearchParams()) {
            if (!this.shouldPreserveTripsListFromStore()) {
                this.search({ is_passenger: false });
            }
        }
    },
    methods: {
        isActiveClubCarpoolearMember,
        ...mapActions(useTripsStore, {
            search: 'tripsSearch',
            refreshTrips: 'refreshListAction',
            setScrollOffset: 'setScrollOffset',
            setListRestorePage: 'setListRestorePage',
            clearListScrollRestore: 'clearListScrollRestore'
            // morePagesActions: 'tripMorePage',
        }),
        shouldPreserveTripsListFromStore() {
            return shouldPreserveTripsListOnRemount({
                clearSearch: this.clearSearch,
                keepSearch: this.keepSearch,
                hasRouteSearchParams: this.hasRouteSearchParams(),
                tripsLength: this.trips ? this.trips.length : 0,
                scrollOffset: this.scrollPosition
            });
        },
        ...mapActions(useSubscriptionsStore, {
            subscribeToSearch: 'create',
            findSubscriptions: 'index'
        }),
        ...mapActions(useProfileStore, {
            registerDonation: 'registerDonation'
        }),
        ...mapActions(useMyTripsStore, {
            fetchOngoingTrip: 'fetchOngoingTrip'
        }),
        ...mapActions(useFriendsStore, {
            fetchPendingFriends: 'pending'
        }),
        refreshTripCreationDraftCard() {
            this.$refs.tripCreationDraftCard?.refresh?.();
        },
        // setActionButton: 'actionbars/setHeaderButtons'
        resolveCapacitorBundledHostUrl,
        isInternalBannerUrl(url) {
            return typeof url === 'string' && url.trim().startsWith('/');
        },
        onBannerClick() {
            this.navigateToBannerUrl(this.bannerHref);
        },
        onBannerSlideClick(slide) {
            const url = slide && slide.url;
            this.navigateToBannerUrl(url);
        },
        navigateToBannerUrl(url) {
            if (!url || typeof url !== 'string' || url === '#') return;
            const normalized = url.trim();
            if (!normalized) return;
            if (this.isInternalBannerUrl(normalized)) {
                this.$router.push(normalized);
                return;
            }
            openExternalUrl(normalized);
        },
        isNativePlatform,
        async checkNotificationPermission() {
            const status = await getNotificationPermissionStatus();
            if (status === 'granted') {
                this.hasNotificationPermission = true;
                this.showNotificationWarning = false;
            } else if (status === 'unsupported') {
                this.showNotificationWarning = false;
            } else {
                this.hasNotificationPermission = false;
                const dismissedAt = parseInt(localStorage.getItem('pwa_notification_dismiss'));
                this.showNotificationWarning = !dismissedAt || Date.now() - dismissedAt > 14 * 24 * 3600 * 1000;
            }
        },
        async requestNotificationPermission() {
            const permission = await requestPermissionStatus();
            if (permission === 'granted') {
                this.hasNotificationPermission = true;
                this.showNotificationWarning = false;
                try {
                    push.init();
                } catch (error) {
                    console.log(
                        'Error initializing push notifications:',
                        error
                    );
                }
                dialogs.message(this.$t('notificacionesPermitidas'), {
                    duration: 10,
                    estado: 'success'
                });
            } else {
                dialogs.message(this.$t('notificacionesDenegadas'), {
                    duration: 10,
                    estado: 'error'
                });
            }
        },
        dismissNotificationWarning() {
            this.showNotificationWarning = false;
            localStorage.setItem('pwa_notification_dismiss', Date.now());
        },
        isDonationTime() {
            if (this.appConfig) {
                return (
                    dayjs().date() <
                    parseFloat(this.appConfig.donation.month_days)
                );
            } else {
                return false;
            }
        },
        shouldHideDonationOnIOSCapacitor(user) {
            return shouldHideDonationOnIOSCapacitor(user);
        },
        closeAppStorePrompt() {
            this.showAppStorePrompt = false;
        },
        dontShowAppStorePromptAgain() {
            this.showAppStorePrompt = false;
            localStorage.setItem(APP_STORE_PROMPT_DISMISSED_KEY, 'true');
        },
        research(params) {
            this.resultaOfSearch = true;
            this.lookSearch = false;
            this.setMobileSearchHeader(false);
            this.filtered = true;
            this.readySub = false;
            this.alreadySubscribe = false;
            this.showNearbyTrips = false;
            this.search(params);
            this.findSubscriptions();
            this.updateTripsQuery(params);
            this.rememberSearch(params);
            // this.setActionButton(['clear']);
        },
        rememberSearch(params) {
            clearTimeout(this.saveRecentSearchTimer);
            const userId = this.userId;
            const save = () => {
                this.savePendingRecentSearch = null;
                this.recentSearches = saveRecentTripSearch(userId, params);
            };
            if (this.appConfig?.trips_auto_search && !this.isMobile) {
                this.savePendingRecentSearch = save;
                this.saveRecentSearchTimer = setTimeout(
                    save,
                    AUTO_SEARCH_SAVE_DELAY
                );
            } else {
                save();
            }
        },
        flushPendingRecentSearch() {
            clearTimeout(this.saveRecentSearchTimer);
            this.savePendingRecentSearch?.();
        },
        onRecentSearchSelect(search) {
            this.$refs.searchBox.syncFromSearch(search);
            this.research({ ...search });
        },
        onRecentSearchRemove(search) {
            this.flushPendingRecentSearch();
            this.recentSearches = removeRecentTripSearch(this.userId, search);
        },
        onRecentSearchesClear() {
            this.flushPendingRecentSearch();
            this.recentSearches = clearRecentTripSearches(this.userId);
        },
        /** Browser back/forward between searches changes the URL while this view stays mounted. */
        syncSearchWithRoute() {
            const params = this.getSearchParamsFromQuery();
            const current = this.getSearchParamsFromQuery(
                this.searchParams.data || {}
            );
            if (isEqual(params, current)) {
                return;
            }
            const hasSearch = Object.keys(params).length > 0;
            this.resultaOfSearch = hasSearch;
            this.filtered = hasSearch;
            this.alreadySubscribe = false;
            this.showNearbyTrips = false;
            if (this.lookSearch) {
                this.onBackBottom();
            }
            this.clearListScrollRestore();
            if (this.$refs.searchBox) {
                this.$refs.searchBox.syncFromSearch(params);
            }
            this.search(hasSearch ? params : { is_passenger: false });
        },
        nextPage() {
            this.search({ next: true });
        },
        onTripClick(payload = {}) {
            let scrolloffset = window.scrollY;
            this.setScrollOffset(scrolloffset);
            this.setListRestorePage(this.searchParams.page);
            if (payload.syncRouteQuery !== false) {
                this.updateTripsQuery(this.searchParams.data, scrolloffset);
            }
        },
        resolvePendingScrollRestore() {
            const query = this.getRouteQuery();
            if (query.scroll !== undefined && query.scroll !== null && query.scroll !== '') {
                const fromQuery = Number.parseInt(query.scroll, 10);
                if (!Number.isNaN(fromQuery)) {
                    return fromQuery;
                }
            }
            const fromStore = Number(this.scrollPosition);
            if (!Number.isNaN(fromStore) && fromStore > 0) {
                return fromStore;
            }
            return null;
        },
        hasRouteSearchParams() {
            const query = this.getRouteQuery();
            return Object.keys(query).some((key) => key !== 'scroll' && key !== 'clearSearch' && key !== 'keepSearch');
        },
        getRouteQuery() {
            return this.$route && this.$route.query ? this.$route.query : {};
        },
        getSearchParamsFromQuery(query = this.getRouteQuery()) {
            const params = {};
            const textFields = ['origin_name', 'destination_name', 'date', 'from_date', 'to_date'];
            textFields.forEach((field) => {
                if (typeof query[field] === 'string' && query[field].trim()) {
                    params[field] = query[field];
                }
            });
            const numericFields = [
                'origin_lat',
                'origin_lng',
                'origin_radio',
                'origin_id',
                'destination_lat',
                'destination_lng',
                'destination_radio',
                'destination_id'
            ];
            numericFields.forEach((field) => {
                const parsed = this.parseNumericQueryValue(query[field]);
                if (parsed !== null) {
                    params[field] = parsed;
                }
            });
            if (this.parseBooleanQueryValue(query.is_passenger)) {
                params.is_passenger = true;
            }
            if (this.parseBooleanQueryValue(query.hide_carpooleado)) {
                params.hide_carpooleado = true;
            }
            Object.assign(
                params,
                readAllowPreferenceParamsFromQuery(query, (value) =>
                    this.parseBooleanQueryValue(value)
                )
            );
            return params;
        },
        parseNumericQueryValue(value) {
            if (value === undefined || value === null || value === '') {
                return null;
            }
            const parsed = Number.parseFloat(value);
            return Number.isNaN(parsed) ? null : parsed;
        },
        parseBooleanQueryValue(value) {
            return value === 'true' || value === '1' || value === true;
        },
        updateTripsQuery(params = {}, scroll) {
            const nextQuery = {};
            const source = params || {};
            Object.keys(source).forEach((key) => {
                if (source[key] !== undefined && source[key] !== null && source[key] !== '') {
                    nextQuery[key] = source[key];
                }
            });
            if (scroll !== undefined && scroll !== null) {
                nextQuery.scroll = Math.max(0, Math.floor(scroll));
            }
            this.$router.replace({
                name: 'trips',
                query: nextQuery
            });
        },
        async maybeRestoreScroll() {
            if (this.pendingScrollRestore === null || this.pendingScrollRestore === undefined) {
                return;
            }
            if (this.restoringScroll) {
                return;
            }
            this.restoringScroll = true;
            try {
                await this.ensureTripsLoadedForScrollRestore();
                const target = this.pendingScrollRestore;
                await this.$nextTick();
                await this.$nextTick();
                window.scrollTo(0, target);
                this.pendingScrollRestore = null;
                this.clearListScrollRestore();
            } finally {
                this.restoringScroll = false;
            }
        },
        async ensureTripsLoadedForScrollRestore() {
            const scrollTarget = this.pendingScrollRestore;
            if (scrollTarget === null || scrollTarget === undefined || scrollTarget <= 0) {
                return;
            }
            const maxAttempts = 25;
            let attempts = 0;
            while (attempts < maxAttempts) {
                const scrollHeight = Math.max(
                    document.documentElement.scrollHeight,
                    document.body.scrollHeight
                );
                const needMore = needsAnotherTripsPageForScrollRestore({
                    scrollTarget,
                    scrollHeight,
                    viewportHeight: window.innerHeight,
                    currentPage: this.searchParams.page,
                    savedPage: this.listRestorePage,
                    morePages: this.morePages
                });
                if (!needMore) {
                    return;
                }
                if (this.runningSearch) {
                    await new Promise((resolve) => setTimeout(resolve, 50));
                    attempts += 1;
                    continue;
                }
                this.runningSearch = true;
                try {
                    await this.search({ next: true });
                } finally {
                    this.runningSearch = false;
                }
                await this.$nextTick();
                attempts += 1;
            }
        },
        // TODO filter trips that not are main route
        // REVIEW wich is the best way to do it?
        // maybe rethink render
        isMainRoute(trip, searchParams, index) {
            let isMainRoute = true;
            if (
                searchParams.data &&
                (searchParams.data.destination_id ||
                    searchParams.data.origin_id)
            ) {
                // trip.points[i].json_address.id
                if (trip.points && trip.points.length) {
                }
            }
            return isMainRoute;
        },

        onSearchButton() {
            console.log('onSearchButton');
            this.openMobileSearch(false);
        },

        openMobileSearch(isPassenger) {
            this.lookSearch = true;
            this.$nextTick(() => {
                if (this.$refs.searchBox) {
                    this.$refs.searchBox.setPassengerMode(isPassenger);
                }
            });
            this.setMobileSearchHeader(true);
            bus.on('backbutton', this.onBackBottom);
        },

        setMobileSearchHeader(active) {
            if (!this.isMobile) {
                return;
            }
            const actionbarsStore = useActionbarsStore();
            if (active) {
                actionbarsStore.setTitle(this.$t('buscoTitulo'));
                actionbarsStore.setHeaderButtons(['back']);
                actionbarsStore.showHeaderLogo(false);
                bus.off('back-click', this.onMobileSearchBack);
                bus.on('back-click', this.onMobileSearchBack);
                return;
            }
            actionbarsStore.setHeaderButtons(['search']);
            actionbarsStore.showHeaderLogo(true);
            let appName = import.meta.env.VITE_TARGET_APP || 'Carpoolear';
            const config = this.appConfig;
            if (config) {
                appName = config.app_name ? config.app_name : config.name_app;
            }
            if (appName && appName.length) {
                appName = appName.charAt(0).toUpperCase() + appName.slice(1);
            }
            actionbarsStore.setTitle(appName);
            bus.off('back-click', this.onMobileSearchBack);
        },

        onMobileSearchBack() {
            this.onBackBottom();
        },

        onClearButton() {
            bus.off('backbutton', this.onBackBottom);
            bus.on('scroll-bottom', this.onScrollBottom);
            // this.setActionButton(['search']);
            this.filtered = false;
            this.lookSearch = false;
            this.setMobileSearchHeader(false);
            this.alreadySubscribe = false;
            this.clearListScrollRestore();
            this.search({ is_passenger: false });
            clearSearchBox(this.$refs.searchBox);
        },
        onScrollBottom() {
            if (this.morePages && !this.lookSearch) {
                // Hay páginas y no estoy en búsquedas;
                if (!this.runningSearch) {
                    this.runningSearch = true;
                    let done = () => {
                        this.runningSearch = false;
                    };
                    this.search({ next: true }).then(done, done);
                }
            }
        },
        onBackBottom() {
            bus.off('backbutton', this.onBackBottom);
            this.lookSearch = false;
            this.setMobileSearchHeader(false);
            this.alreadySubscribe = false;
        },
        onDonate() {
            if (this.user) {
                this.$router.push({ name: 'donate' });
                return;
            }
            this.showModal = true;
        },
        onWhyDonate(websiteUrl) {
            if (this.user) {
                this.$router.push({ name: 'donate' });
                return;
            }
            openExternalUrl(websiteUrl);
        },
        async onDonateOnceTime() {
            if (this.donateValue > 0) {
                try {
                    const url = await startDonationCheckout({
                        type: 'once',
                        amount: this.donateValue,
                        source: 'trips',
                        userId: this.user && this.user.id,
                        appConfig: this.appConfig
                    });
                    openExternalUrl(url);
                } catch (error) {
                    console.error('Donation checkout failed:', error);
                    dialogs.message(this.$t('valorDonacion'), {
                        duration: 10,
                        estado: 'error'
                    });
                    return;
                }
                this.showModal = false;
            } else {
                dialogs.message(this.$t('valorDonacion'), {
                    duration: 10,
                    estado: 'error'
                });
            }
        },
        async onDonateMonthly() {
            if (this.donateValue >= 0) {
                try {
                    const url = await startDonationCheckout({
                        type: 'monthly',
                        amount: this.donateValue,
                        source: 'trips',
                        userId: this.user && this.user.id,
                        appConfig: this.appConfig
                    });
                    openExternalUrl(url);
                } catch (error) {
                    console.error('Donation checkout failed:', error);
                    dialogs.message(this.$t('valorDonacion'), {
                        duration: 10,
                        estado: 'error'
                    });
                    return;
                }
                this.showModal = false;
            } else {
                dialogs.message(this.$t('valorDonacion'), {
                    duration: 10,
                    estado: 'error'
                });
            }
        },
        subscribeSearch() {
            let params = this.searchParams.data;
            let data = {};
            if (params.date) {
                data.trip_date = params.date;
            }
            if (params.origin_name) {
                data.from_address = params.origin_name;
                data.from_lat = params.origin_lat;
                data.from_lng = params.origin_lng;
                data.from_radio = params.origin_radio;
                data.from_id = params.origin_id;
                data.from_json_address = [];
            }
            if (params.destination_name) {
                data.to_address = params.destination_name;
                data.to_lat = params.destination_lat;
                data.to_lng = params.destination_lng;
                data.to_radio = params.destination_radio;
                data.to_id = params.destination_id;
                data.to_json_address = [];
            }

            data.is_passenger = params.is_passenger;

            this.subscribeToSearch(data)
                .then(() => {
                    this.alreadySubscribe = true;
                    dialogs.message(this.$t('correctamenteSubscripto'), {
                        duration: 10,
                        estado: 'success'
                    });
                })
                .catch((response) => {
                    console.log(response);
                    if (response.data.errors && response.data.errors.error) {
                        if (
                            response.data.errors.error[0] ===
                            'subscription_exist'
                        ) {
                            dialogs.message(this.$t('yaTienesSubscripcion'), {
                                duration: 10,
                                estado: 'error'
                            });
                        }
                    }
                });
        },
    },
    mounted() {
        // Clear search
        if (this.clearSearch) {
            this.onClearButton();
        } else if (this.keepSearch) {
            if (this.$refs.searchBox) {
                this.$refs.searchBox.loadParams(this.searchParams.data);
            }
            this.search(this.searchParams.data);
        } else {
            clearSearchBox(this.$refs.searchBox);
        }

        const queryParams = this.getSearchParamsFromQuery();
        if (Object.keys(queryParams).length) {
            this.resultaOfSearch = true;
            this.filtered = true;
            if (this.$refs.searchBox) {
                this.$refs.searchBox.loadParams(queryParams);
            }
            this.search(queryParams);
        }
        this.pendingScrollRestore = this.resolvePendingScrollRestore();
        if (this.pendingScrollRestore != null && this.trips && this.trips.length) {
            this.maybeRestoreScroll();
        }

        if (this.user && this.notificationsEnabledForPlatform) {
            this.checkNotificationPermission();
        }

        this.appStorePrompt = getAppStorePrompt({
            userAgent: window.navigator.userAgent,
            maxTouchPoints: window.navigator.maxTouchPoints,
            isNativePlatform: isNativePlatform(),
            dismissed: localStorage.getItem(APP_STORE_PROMPT_DISMISSED_KEY) === 'true'
        });
        if (this.appStorePrompt) {
            // Short delay so the prompt doesn't cover the page while it loads
            setTimeout(() => {
                this.showAppStorePrompt = true;
            }, 2000);
        }

        // bus.event
        bus.off('search-click', this.onSearchButton);
        bus.on('search-click', this.onSearchButton);
        bus.off('clear-click', this.onClearButton);
        bus.on('clear-click', this.onClearButton);
        bus.off('scroll-bottom', this.onScrollBottom);
        bus.on('scroll-bottom', this.onScrollBottom);
        bus.off('trip-click', this.onTripClick);
        bus.on('trip-click', this.onTripClick);

        router.stack = [];

        if (this.user) {
            this.fetchOngoingTrip();
            this.fetchPendingFriends();
        }

        this.refreshTripCreationDraftCard();
        this.recentSearches = loadRecentTripSearches(this.userId);
    },
    activated() {
        this.refreshTripCreationDraftCard();
    },
    updated(a) {
        // {{ $t('pendienteNoSeLimpiaBuscador') }}
    },
    beforeUnmount() {
        bus.off('search-click', this.onSearchButton);
        bus.off('clear-click', this.onClearButton);
        bus.off('scroll-bottom', this.onScrollBottom);
        bus.off('backbutton', this.onBackBottom);
        this.flushPendingRecentSearch();
    },
    watch: {
        '$route.query'() {
            // Also fires when leaving to another view, before this one unmounts
            if (this.$route.name === 'trips') {
                this.syncSearchWithRoute();
            }
        },
        userId(value) {
            this.recentSearches = loadRecentTripSearches(value);
        },
        '$route.name'(name) {
            if (name === 'trips') {
                this.refreshTripCreationDraftCard();
            }
        },
        user(value) {
            if (value) {
                this.fetchOngoingTrip();
                this.fetchPendingFriends();
            }
        },
        trips: {
            deep: true,
            handler() {
                this.maybeRestoreScroll();
                if (this.refreshList) {
                    this.refreshTrips(false);
                    this.lookSearch = false;
                    this.resultaOfSearch = false;
                    clearSearchBox(this.$refs.searchBox);
                }
            }
        }
    },
    computed: {
        ...mapState(useTripsStore, {
            trips: 'trips',
            morePages: 'tripsMorePage',
            searchParams: 'tripsSearchParam',
            refreshList: 'refreshList',
            scrollPosition: 'scrollOffset',
            listRestorePage: 'listRestorePage'
        }),
        ...mapState(useAuthStore, {
            user: 'user',
            appConfig: 'appConfig'
        }),
        ...mapState(useDeviceStore, {
            isMobile: 'isMobile',
            isBrowser: 'isBrowser'
        }),
        ...mapState(useSubscriptionsStore, {
            subscriptions: 'subscriptions'
        }),
        ...mapState(useMyTripsStore, {
            ongoingTrip: 'ongoingTrip'
        }),

        userId() {
            return this.user ? this.user.id : null;
        },
        notificationsEnabledForPlatform() {
            if (isNativePlatform()) {
                return true;
            }
            if (!isPWA()) {
                // Plain web browser: only the /notifications view prompts.
                return false;
            }
            return Boolean(this.appConfig && this.appConfig.web_push_notification);
        },

        showingTrips() {
            return !this.isMobile || !this.lookSearch;
        },
        showAppBanner() {
            const banner = this.appConfig && this.appConfig.banner;
            return shouldShowAppBanner(banner, this.user, this.isMobile);
        },
        appBannerSlides() {
            const banner = this.appConfig && this.appConfig.banner;
            const slides = resolveAppBannerSlides(banner, this.isMobile);
            return prepareAppBannerSlidesForUser(slides, this.user);
        },
        showAppBannerCarousel() {
            return shouldUseAppBannerCarousel(this.appBannerSlides);
        },
        appBannerAsset() {
            const banner = this.appConfig && this.appConfig.banner;
            return resolveAppBannerAsset(banner, this.isMobile, this.user);
        },
        bannerImageSrc() {
            const image = this.appBannerAsset && this.appBannerAsset.image;
            return resolveCapacitorBundledHostUrl(image);
        },
        bannerHref() {
            const url = this.appBannerAsset && this.appBannerAsset.url;
            return typeof url === 'string' ? url : '#';
        },
        bannerTarget() {
            return this.isInternalBannerUrl(this.bannerHref) ? null : '_blank';
        },
        friendTripsList() {
            if (!this.user) {
                return [];
            }
            return splitFriendTrips(this.exactTrips).friendTrips;
        },
        otherTripsList() {
            if (!this.user) {
                return [];
            }
            return splitFriendTrips(this.exactTrips).otherTrips;
        },
        searchDate() {
            return (
                (this.searchParams &&
                    this.searchParams.data &&
                    this.searchParams.data.date) ||
                null
            );
        },
        hasDateSearch() {
            return Boolean(this.searchDate);
        },
        tripsByDate() {
            return splitTripsBySearchDate(this.trips, this.searchDate);
        },
        exactTrips() {
            return this.tripsByDate.exactTrips;
        },
        nearbyTrips() {
            return this.tripsByDate.nearbyTrips;
        },
        tripsLoadingData() {
            if (this.filtered && this.hasDateSearch) {
                return this.exactTrips;
            }
            return this.trips;
        },
        showFriendTripSections() {
            return this.friendTripsList.length > 0;
        },
        showSplitDonationPanel() {
            return shouldShowSplitDonationPanel({
                isDonationTime: this.isDonationTime(),
                user: this.user,
                hideOnIos: this.shouldHideDonationOnIOSCapacitor(this.user),
                friendTripsCount: this.friendTripsList.length,
                otherTripsCount: this.otherTripsList.length,
                tripsOffset: this.appConfig.donation.trips_offset,
                tripsCount: this.appConfig.donation.trips_count
            });
        }
    },
    components: {
        Trip,
        OngoingTripCard,
        TripCreationDraftCard,
        PendingFriendRequestsCard,
        AppBannerCarousel,
        Loading,
        SearchBox,
        RecentTripSearches,
        modal,
        AppButton,
        DonationAmountPicker
    }
};
</script>
<style scoped>
.banner {
    display: block;
    margin: 0 auto 1em;
    text-align: center;
}

.banner img {
    border: 1px solid #999;
    width: 100%;
    max-width: 934px;
}

.donation-actions {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 1rem;
}

.donation-actions__btn {
    width: 100%;
    min-height: 4.5rem;
    flex-direction: column;
    gap: 0.25rem;
    white-space: normal;
    text-align: center;
}

.donation-actions__btn.app-button--secondary {
    min-height: 0;
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
}

.donation-actions__btn :deep(.app-button__label) {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.15rem;
    line-height: 1.25;
}

.donation-actions__label {
    display: block;
}

.donation-actions__hint {
    display: block;
    font-size: 0.85em;
    font-weight: var(--ds-font-weight-normal, 400);
    line-height: 1.2;
}

@media (min-width: 768px) {
    .donation-actions {
        flex-direction: row;
    }

    .donation-actions__btn {
        flex: 1 1 0;
        width: auto;
    }
}

.btn-donar {
    float: right;
    margin: 0 0 0.5rem 0.75rem;
}

.panel.panel-donar {
    border: none;
    border-radius: var(--ds-card-radius);
    background: var(--ds-card-bg);
    box-shadow: var(--ds-card-shadow);
    overflow: hidden;
    margin-bottom: 0;
}

.panel-donar > .panel-body.panel-donar__body {
    display: block;
    overflow: visible;
    padding: 1.25rem 1.25rem 1.25rem 1.5rem;
}

.panel-donar > .panel-body.panel-donar__body::after {
    content: '';
    display: block;
    clear: both;
}

.panel.panel-default.panel-donar h2.panel-donar__title,
.panel.panel-default.panel-donar .panel-donar__title {
    margin: 0 0 0.75rem;
    font-weight: var(--ds-font-weight-normal, 400);
    font-size: 1.25rem;
    line-height: 1.35;
    color: var(--ds-action, #1e5f9e);
}

.panel.panel-default.panel-donar .panel-donar__title :deep(strong),
.panel.panel-default.panel-donar .panel-donar__title strong {
    font-weight: var(--ds-font-weight-bold, 700);
}

.ios-safari-warning {
    color: red;
    font-weight: bold;
    margin-bottom: 0;
    font-size: 1.6em;
}

.ios-notification-warning {
    margin-top: 1em;
    padding: 1em;
    text-align: center;
    border: 2px solid orange;
    border-radius: 20px;
}

.ios-notification-warning h4 {
    margin-bottom: 0.5em;
}

.ios-notification-warning p {
    margin-bottom: 1em;
}

.notification-warning-buttons {
    display: flex;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
}

.notification-warning-buttons .btn {
    margin: 0;
}

.app-store-prompt__badges {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin: 40px 0;
}

.app-store-prompt__badges img {
    display: block;
    width: 173px;
    height: auto;
}

.install-modal-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-bottom: 10px;
    align-items: center;
}

@media (max-width: 768px) {
    .notification-warning-buttons {
        flex-direction: column;
        align-items: center;
    }
    
    .notification-warning-buttons .btn {
        margin-bottom: 10px;
        width: 100%;
        max-width: 200px;
    }
}

.trips-section {
    display: block;
    width: 100%;
    clear: both;
}

.trips-section-heading {
    display: block;
    width: 100%;
    margin: 0 0 1rem;
}

.trips-section__list {
    width: 100%;
    margin: 0 0 1.5rem;
}

.trips-donation-banner {
    width: 100%;
    margin-bottom: 1.5rem;
}

@media (min-width: 768px) {
    .trips-donation-banner {
        margin-bottom: 0;
    }
}

.trips-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 2rem 1.25rem 3rem;
}

.trips-empty__icon {
    width: 6.5rem;
    height: auto;
    margin-bottom: 1.25rem;
}

.trips-empty__title {
    margin: 0 0 0.75rem;
    font-size: 1.15rem;
    font-weight: 700;
    color: #22211f;
}

.trips-empty__question {
    margin: 0 0 0.75rem;
    max-width: 22rem;
    color: #404040;
    line-height: 1.45;
}

.trips-empty__alert-link,
.trips-empty__nearby-link,
.trips-search-alert__link {
    border: 0;
    background: transparent;
    color: var(--ds-action, #1e5f9e);
    font: inherit;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
    padding: 0;
}

.trips-empty__or {
    margin: 1.25rem 0 0.35rem;
    color: #737373;
}

.trips-search-alert {
    margin: 1.5rem 0;
    text-align: center;
}

.trips-search-alert__question {
    margin: 0 0 0.5rem;
    color: #404040;
    line-height: 1.45;
}

.trips-nearby {
    margin: 1.5rem 0 2rem;
}

.trips-nearby__title {
    margin: 0 0 0.35rem;
    font-size: 1.25rem;
    font-weight: 700;
}

.trips-nearby__subtitle {
    margin: 0 0 1rem;
}
</style>

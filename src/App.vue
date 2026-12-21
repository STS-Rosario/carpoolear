<template>
    <div
        class="app-container"
        :class="[backgroundStyle, viewName, deviceClass]"
    >
        <OfflineStatusBar />
        <ForceUpgradeModal v-if="showForceUpgrade" />
        <MaintenanceFullscreen v-else-if="passengerMaintenanceWall" />
        <ServerDownFullscreen v-else-if="serverDownWallVisible" />
        <template v-else>
            <IdentityValidationPromptModal
                :suppress="identityPromptSuppress"
            />
            <ChangelogModal :suppress="changelogModalSuppress" />
            <!-- Custom Splash Screen -->
            <div v-if="customSplashVisible" class="custom-splash-screen">
                <img
                    :src="$publicImg('splash-android-1280x1920.png')"
                    alt="Carpoolear"
                    class="splash-image"
                />
                <div class="splash-version">{{ splashVersionText }}</div>
            </div>

            <onBoarding key="1" v-if="onBoardingVisibility"></onBoarding>
            <MaintenanceAdminBanner v-if="maintenanceAdminStickyVisible" />
            <ImpersonationBanner v-if="isImpersonating" />
            <BannedAccountBanner v-if="isBannedAccount" />
            <headerApp></headerApp>
            <SupportFeedbackTab
                :onboarding-visible="onBoardingVisibility"
                :custom-splash-visible="customSplashVisible"
            />
            <main id="main">
                <div
                    class="view-container clearfix"
                    :class="{ 'view-container--mobile-footer': mobileFooterSpacing }"
                >
                    <PendingRatingsBanner />
                    <router-view></router-view>
                </div>
            </main>
            <footerApp></footerApp>
        </template>
        <!--
    <pre>
            {{this.$store.state}}
    </pre>
    --></div>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useAuthStore } from './stores/auth';
import { useActionbarsStore } from './stores/actionbars';
import { useCordovaStore } from './stores/cordova';
import { useDeviceStore } from './stores/device';
import { useBackgroundStore } from './stores/background';
import { useRootStore } from './stores/root';
import { Capacitor } from '@capacitor/core';
import { AppUpdate } from '@capawesome/capacitor-app-update';
import { compareAndroidVersion, compareSemver } from './utils/versionCompare';
import {
    CUSTOM_SPLASH_DISMISS_MS,
    isAdminAppUrl,
    isCustomSplashVisible,
    resolveAppVersionDisplayText
} from './utils/customSplash';
import footerApp from './components/sections/FooterApp.vue';
import headerApp from './components/sections/HeaderApp.vue';
import onBoarding from './components/sections/OnBoarding.vue';
import ForceUpgradeModal from './components/ForceUpgradeModal.vue';
import IdentityValidationPromptModal from './components/IdentityValidationPromptModal.vue';
import ChangelogModal from './components/ChangelogModal.vue';
import SupportFeedbackTab from './components/SupportFeedbackTab.vue';
import MaintenanceFullscreen from './components/MaintenanceFullscreen.vue';
import MaintenanceAdminBanner from './components/MaintenanceAdminBanner.vue';
import ImpersonationBanner from './components/ImpersonationBanner.vue';
import BannedAccountBanner from './components/BannedAccountBanner.vue';
import { isUserBanned } from './utils/bannedUserAccess.js';
import OfflineStatusBar from './components/OfflineStatusBar.vue';
import ServerDownFullscreen from './components/ServerDownFullscreen.vue';
import PendingRatingsBanner from './components/PendingRatingsBanner.vue';
import { useServerStatusStore } from './stores/serverStatus';
import { installAppKeyboardInsetObserver } from './utils/appKeyboardInset.js';

export default {
    name: 'app',
    methods: {
        async runVersionCheck(config) {
            if (!Capacitor.isNativePlatform() || this.versionCheckDone) return;
            if (!config || config.__isLocal) return;

            const platform = Capacitor.getPlatform();
            const minAndroid = config.min_version_android;
            const minAndroidSemver = config.min_version_android_semver;
            const minIos = config.min_version_ios;

            try {
                let currentVersionCode = null;
                let currentVersionName = null;
                let isFallback = false;

                try {
                    const result = await AppUpdate.getAppUpdateInfo();
                    currentVersionCode = result.currentVersionCode;
                    currentVersionName = result.currentVersionName;
                    const version = platform === 'android' ? String(currentVersionCode) : (currentVersionName || String(currentVersionCode));
                    useRootStore().setAppVersionInfo({
                        version,
                        versionName: currentVersionName ? String(currentVersionName) : null,
                        versionSource: 'real',
                        platform
                    });
                } catch (pluginError) {
                    console.warn('AppUpdate.getAppUpdateInfo failed, using window.appVersion fallback:', pluginError);
                    const fallback = window.appVersion || '0';
                    currentVersionCode = fallback;
                    currentVersionName = fallback;
                    isFallback = true;
                    useRootStore().setAppVersionInfo({ version: fallback, versionSource: 'fallback', platform });
                }

                // Min-version / force-upgrade check (only when backend sends min for this platform)
                if (platform === 'android') {
                    if (!isFallback && currentVersionCode != null && minAndroid != null && minAndroid !== undefined) {
                        if (compareAndroidVersion(currentVersionCode, minAndroid) < 0) {
                            this.showForceUpgrade = true;
                        }
                    } else if (isFallback && currentVersionName != null && minAndroidSemver) {
                        if (compareSemver(currentVersionName, minAndroidSemver) < 0) {
                            this.showForceUpgrade = true;
                        }
                    }
                } else if (platform === 'ios' && minIos != null && minIos !== '') {
                    if (currentVersionName != null && compareSemver(currentVersionName, minIos) < 0) {
                        this.showForceUpgrade = true;
                    }
                }
            } catch (error) {
                console.warn('Version check failed:', error);
            } finally {
                this.versionCheckDone = true;
            }
        },
        setRouteClass: function (route) {
            this.actualRouteName = 'route--' + route.name;
        },
        ...mapActions(useCordovaStore, {
            fbLogin: 'facebookLogin'
        }),
        ...mapActions(useAuthStore, {
            getConfig: 'getConfig',
            applyUserLocaleToI18n: 'applyUserLocaleToI18n'
        }),
        syncMobileTabBarBodyClass() {
            if (typeof document === 'undefined') {
                return;
            }
            document.body.classList.toggle(
                'has-mobile-tab-bar',
                this.mobileFooterSpacing
            );
        }
    },
    created() {
        this.applyUserLocaleToI18n(this.$i18n);
    },
    beforeMount() {
        this.getConfig();
    },
    beforeUnmount() {
        if (typeof this.stopKeyboardInsetObserver === 'function') {
            this.stopKeyboardInsetObserver();
        }
        if (typeof document !== 'undefined') {
            document.body.classList.remove('has-mobile-tab-bar');
        }
    },
    mounted() {
        this.stopKeyboardInsetObserver = installAppKeyboardInsetObserver();
        if (this.isFacebookApp) {
            if (!this.logged) {
                this.fbLogin();
            }
        }

        // Custom splash screen handling
        if (window.SplashScreen && window.SplashScreen.hide) {
            window.SplashScreen.hide();
        }

        if (isAdminAppUrl(this.$route)) {
            this.showCustomSplash = false;
            return;
        }

        setTimeout(() => {
            this.showCustomSplash = false;
        }, CUSTOM_SPLASH_DISMISS_MS);

        this.syncMobileTabBarBodyClass();
    },
    computed: {
        // Same version we send in X-App-Version header for all requests (network.js getHeader)
        splashVersionText() {
            return resolveAppVersionDisplayText({
                appVersionInfo: useRootStore().appVersionInfo,
                windowAppVersion:
                    typeof window !== 'undefined' ? window.appVersion : null,
                isNativePlatform: Capacitor.isNativePlatform()
            });
        },
        ...mapState(useCordovaStore, {
            deviceReady: 'deviceReady',
            networkReady: 'networkReady',
            networkState: 'networkState'
        }),
        ...mapState(useBackgroundStore, {
            backgroundStyle: 'backgroundStyle'
        }),
        ...mapState(useAuthStore, {
            logged: 'checkLogin',
            appConfig: 'appConfig',
            isRemoteConfig: 'isRemoteConfig',
            user: 'user',
            isImpersonating: 'isImpersonating'
        }),
        isBannedAccount() {
            return isUserBanned(this.user);
        },
        ...mapState(useDeviceStore, {
            isFacebokApp: 'isFacebokApp',
            firsTimeMobileAppOpen: 'firsTimeMobileAppOpen',
            isBrowser: 'isBrowser',
            isMobile: 'isMobile'
        }),
        ...mapState(useActionbarsStore, {
            footerShow: 'footerShow'
        }),
        mobileFooterSpacing() {
            return this.footerShow && this.isMobile;
        },
        ...mapState(useServerStatusStore, {
            serverUnavailable: 'serverUnavailable'
        }),
        onBoardingVisibility() {
            let moduleEnabled =
                this.appConfig &&
                this.isRemoteConfig &&
                this.appConfig.module_on_boarding_new_user &&
                this.appConfig.module_on_boarding_new_user.enabled;
            let mustShowMobile = !this.isBrowser && !this.firsTimeMobileAppOpen;
            // Full-screen onboarding (z-index 9999) sat on top of /trips in the browser while
            // trips loaded underneath (debug: Trip mounted x4, customSplash 0, cardTrip DOM count 0 under #main snapshot).
            // Keep the blocking overlay for native / in-app only; web uses the app without it.
            let mustShowGeneral =
                this.user &&
                this.user.on_boarding_view !== 1 &&
                !this.isBrowser;
            return moduleEnabled && (mustShowMobile || mustShowGeneral);
        },
        customSplashVisible() {
            return isCustomSplashVisible({
                location: this.$route,
                showCustomSplash: this.showCustomSplash
            });
        },
        identityPromptSuppress() {
            return this.customSplashVisible || this.onBoardingVisibility;
        },
        changelogModalSuppress() {
            return this.customSplashVisible || this.onBoardingVisibility;
        },
        passengerMaintenanceWall() {
            const cfg = this.appConfig && this.appConfig.maintenance;
            if (!cfg || !cfg.enabled) {
                return false;
            }
            if (this.user && this.user.is_admin) {
                return false;
            }
            const allowed = new Set([
                'login',
                'register',
                'activate',
                'reset-password',
                'reset-password-confirm'
            ]);
            return !allowed.has(this.$route.name);
        },
        serverDownWallVisible() {
            if (!this.serverUnavailable) {
                return false;
            }
            if (this.networkReady && !this.networkState) {
                return false;
            }
            return true;
        },
        maintenanceAdminStickyVisible() {
            const cfg = this.appConfig && this.appConfig.maintenance;
            if (!cfg || !cfg.enabled || cfg.mode !== 'flexible') {
                return false;
            }
            if (!this.user || !this.user.is_admin) {
                return false;
            }
            const hideOn = new Set(['login', 'register']);
            return !hideOn.has(this.$route.name);
        },
        viewName() {
            return this.$route.name;
        },
        deviceClass() {
            return window.device && window.device.platform
                ? window.device.platform.toLowerCase()
                : '';
        }
    },
    watch: {
        deviceReady: () => {
        },
        '$route'(to) {
            if (isAdminAppUrl(to)) {
                this.showCustomSplash = false;
            }
        },
        appConfig(value) {
            if (value) {
                this.applyUserLocaleToI18n(this.$root.$i18n);
            }
            if (value && !value.__isLocal) {
                this.runVersionCheck(value);
            }
        },
        mobileFooterSpacing() {
            this.syncMobileTabBarBodyClass();
        }
    },
    data() {
        return {
            actualRouteName: '',
            showCustomSplash: true,
            showForceUpgrade: false,
            versionCheckDone: false,
            stopKeyboardInsetObserver: null
        };
    },
    components: {
        headerApp,
        footerApp,
        onBoarding,
        ForceUpgradeModal,
        IdentityValidationPromptModal,
        ChangelogModal,
        SupportFeedbackTab,
        MaintenanceFullscreen,
        MaintenanceAdminBanner,
        ImpersonationBanner,
        BannedAccountBanner,
        OfflineStatusBar,
        ServerDownFullscreen,
        PendingRatingsBanner
    }
};
</script>

<style>
#app {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}

.custom-splash-screen {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #FFFFFF;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
}

.splash-version {
    position: absolute;
    bottom: 20px;
    left: 20px;
    color: #999;
    font-size: 12px;
    font-family: 'Barlow', sans-serif;
}

.splash-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    max-width: 100%;
    max-height: 100%;
}
</style>

<template>
    <div
        class="trips-search"
        :class="{ 'trips-search--mobile': isMobile }"
    >
        <div v-if="!isMobile" class="trips-search__hero">
            <h2 class="trips-search__hero-title">
                {{ $t('encontraTuProximoViaje') }}
            </h2>
            <p class="trips-search__hero-subtitle">
                {{ $t('compartiAutoTagline') }}
            </p>
        </div>

        <div class="trips-search__card">
            <AppSegmentToggle
                v-model="isPassenger"
                class="trips-search__toggle"
                :options="roleToggleOptions"
            />

            <div
                v-if="isMobile"
                class="trips-search__foreign-box foreignCountry-select foreignCountry-select-mobile"
            >
                <div class="foreignCountry-select_wrapper">
                    <input
                        type="checkbox"
                        v-model="allowForeignPoints"
                        id="cbxAllowForeignPointsMobile"
                        class="cbx"
                    />
                    <label for="cbxAllowForeignPointsMobile" class="cbx_label">
                        {{ $t('origenODestinoFueraDe') }}
                        {{ config ? config.country_name : '' }}
                    </label>
                    <span
                        class="trips-search__foreign-info tooltip-bottom"
                        :data-tooltip="$t('marcandoEstaOpcionPodrasSeleccionar')"
                        tabindex="0"
                        role="img"
                        :aria-label="$t('marcandoEstaOpcionPodrasSeleccionar')"
                    >
                        <i class="fa fa-info-circle" aria-hidden="true"></i>
                    </span>
                </div>
            </div>

            <div class="trips-search__fields">
                <div class="trips-search__fields-row">
                    <AppField
                        class="trips-search__field trips-search__field--origin"
                        :label="$t('origen')"
                        optional
                        icon-left="fa fa-map-marker"
                    >
                        <autocomplete
                            :placeholder="$t('origen')"
                            name="from_town"
                            ref="from_town"
                            :model-value="from_town.name"
                            v-on:place_changed="(data) => getPlace(0, data)"
                            :classes="'trips-search__autocomplete-input'"
                            :country="allowForeignPoints ? null : 'AR'"
                        ></autocomplete>
                        <template #actionRight>
                            <button
                                type="button"
                                class="trips-search__clear"
                                @click="resetInput('from_town')"
                            >
                                <i class="fa fa-times" aria-hidden="true"></i>
                            </button>
                        </template>
                    </AppField>

                    <button
                        type="button"
                        class="trips-search__swap"
                        data-testid="trips-search-swap"
                        :aria-label="$t('invertirOrigenDestino')"
                        @click="swapCities"
                    >
                        <img
                            alt=""
                            class="swap-horizontal"
                            :src="swap_horizontal"
                        />
                        <img
                            alt=""
                            class="swap-vertical"
                            :src="swap_vertical"
                        />
                    </button>

                    <AppField
                        class="trips-search__field trips-search__field--destiny"
                        :label="$t('destino')"
                        optional
                        icon-left="fa fa-map-marker"
                    >
                        <autocomplete
                            :placeholder="$t('destino')"
                            name="to_town"
                            ref="to_town"
                            :model-value="to_town.name"
                            v-on:place_changed="(data) => getPlace(1, data)"
                            :classes="'trips-search__autocomplete-input'"
                            :country="allowForeignPoints ? null : 'AR'"
                        ></autocomplete>
                        <template #actionRight>
                            <button
                                type="button"
                                class="trips-search__clear"
                                @click="resetInput('to_town')"
                            >
                                <i class="fa fa-times" aria-hidden="true"></i>
                            </button>
                        </template>
                    </AppField>

                    <AppField
                        class="trips-search__field trips-search__field--date"
                        :label="dateRangeEnabled ? $t('desde') : $t('fecha')"
                        optional
                        icon-left="fa fa-calendar"
                    >
                        <DatePicker
                            ref="datepicker"
                            :model-value="date"
                            :minDate="minDate"
                            :class="{ 'has-error': dateError.state }"
                            v-on:date_changed="onFromDateChanged"
                        ></DatePicker>
                    </AppField>

                    <AppField
                        v-if="dateRangeEnabled"
                        class="trips-search__field trips-search__field--date"
                        :label="$t('hasta')"
                        optional
                        icon-left="fa fa-calendar"
                    >
                        <DatePicker
                            ref="datepickerTo"
                            :model-value="toDate"
                            :minDate="minDate"
                            :class="{ 'has-error': dateError.state }"
                            v-on:date_changed="onToDateChanged"
                        ></DatePicker>
                    </AppField>

                    <div
                        v-if="!autoSearch && !isMobile"
                        class="trips-search__submit"
                        data-testid="trips-search-submit"
                    >
                        <AppButton
                            variant="primary"
                            icon-left="fa fa-search"
                            :label="$t('buscar')"
                            @click="emit"
                        />
                    </div>
                </div>
            </div>

            <div
                v-if="!isMobile"
                class="trips-search__filters search-filters-desktop"
            >
                <div class="trips-search__foreign-box foreignCountry-select foreignCountry-select-desktop">
                    <div class="foreignCountry-select_wrapper">
                        <input
                            type="checkbox"
                            v-model="allowForeignPoints"
                            id="cbxAllowForeignPoints"
                            class="cbx"
                        />
                        <label for="cbxAllowForeignPoints" class="cbx_label">
                            {{ $t('origenODestinoFueraDe') }}
                            {{ config ? config.country_name : '' }}
                        </label>
                        <span
                            class="trips-search__foreign-info tooltip-bottom"
                            :data-tooltip="$t('marcandoEstaOpcionPodrasSeleccionar')"
                            tabindex="0"
                            role="img"
                            :aria-label="$t('marcandoEstaOpcionPodrasSeleccionar')"
                        >
                            <i class="fa fa-info-circle" aria-hidden="true"></i>
                        </span>
                    </div>
                </div>
                <div class="advanced-filters-toggle_wrapper advanced-filters-toggle-desktop">
                    <a
                        href="#"
                        class="advanced-filters-toggle_link"
                        :aria-expanded="showAdvancedFilters"
                        @click.prevent="toggleAdvancedFilters"
                    >
                        <i class="fa fa-cog" aria-hidden="true"></i>
                        {{ $t('filtrosAvanzados') }}
                    </a>
                </div>
            </div>

            <div
                class="trips-search__advanced search-advanced-filters search-advanced-filters-desktop"
                v-show="showAdvancedFilters && !isMobile"
            >
                <div class="trips-search__advanced-content search-advanced-filters__content">
                    <div class="trips-search__advanced-checkboxes">
                        <div class="date-range-search-select_wrapper">
                            <input
                                type="checkbox"
                                v-model="dateRangeEnabled"
                                id="cbxDateRangeSearch"
                                class="cbx"
                            />
                            <label for="cbxDateRangeSearch" class="cbx_label">
                                {{ $t('buscarEnRangoDeFechas') }}
                            </label>
                        </div>
                        <div class="hide-carpooleado-select_wrapper">
                            <input
                                type="checkbox"
                                v-model="hideCarpooleado"
                                id="cbxHideCarpooleado"
                                class="cbx"
                            />
                            <label for="cbxHideCarpooleado" class="cbx_label">
                                {{ $t('esconderViajesCarpooleados') }}
                            </label>
                        </div>
                    </div>
                    <div
                        v-for="field in allowPreferenceFilterFields"
                        :key="'desktop-' + field.idPrefix"
                        class="allow-preference-filter"
                    >
                        <AppField
                            :label="$t(field.labelKey)"
                            :label-for="field.idPrefix + 'Desktop'"
                        >
                            <select
                                :id="field.idPrefix + 'Desktop'"
                                v-model="$data[field.modelKey]"
                                class="trips-search__preference-select"
                            >
                                <option :value="anyAllowFilter">{{ $t('filtroCualquiera') }}</option>
                                <option value="yes">{{ $t('filtroPermitido') }}</option>
                                <option value="no">{{ $t('filtroNoPermitido') }}</option>
                            </select>
                        </AppField>
                    </div>
                </div>
            </div>

            <div
                class="advanced-filters-toggle-mobile"
                v-show="isMobile && !autoSearch"
            >
                <div class="advanced-filters-toggle_wrapper">
                    <a
                        href="#"
                        class="advanced-filters-toggle_link"
                        :aria-expanded="showAdvancedFilters"
                        @click.prevent="toggleAdvancedFilters"
                    >
                        <i class="fa fa-cog" aria-hidden="true"></i>
                        {{ $t('filtrosAvanzados') }}
                    </a>
                </div>
            </div>

            <div
                class="trips-search__advanced search-advanced-filters search-advanced-filters-mobile"
                v-show="showAdvancedFilters && isMobile && !autoSearch"
            >
                <div class="trips-search__advanced-content search-advanced-filters__content">
                    <div class="trips-search__advanced-checkboxes">
                        <div class="date-range-search-select_wrapper">
                            <input
                                type="checkbox"
                                v-model="dateRangeEnabled"
                                id="cbxDateRangeSearchMobile"
                                class="cbx"
                            />
                            <label for="cbxDateRangeSearchMobile" class="cbx_label">
                                {{ $t('buscarEnRangoDeFechas') }}
                            </label>
                        </div>
                        <div class="hide-carpooleado-select_wrapper">
                            <input
                                type="checkbox"
                                v-model="hideCarpooleado"
                                id="cbxHideCarpooleadoMobile"
                                class="cbx"
                            />
                            <label for="cbxHideCarpooleadoMobile" class="cbx_label">
                                {{ $t('esconderViajesCarpooleados') }}
                            </label>
                        </div>
                    </div>
                    <div
                        v-for="field in allowPreferenceFilterFields"
                        :key="'mobile-' + field.idPrefix"
                        class="allow-preference-filter"
                    >
                        <AppField
                            :label="$t(field.labelKey)"
                            :label-for="field.idPrefix + 'Mobile'"
                        >
                            <select
                                :id="field.idPrefix + 'Mobile'"
                                v-model="$data[field.modelKey]"
                                class="trips-search__preference-select"
                            >
                                <option :value="anyAllowFilter">{{ $t('filtroCualquiera') }}</option>
                                <option value="yes">{{ $t('filtroPermitido') }}</option>
                                <option value="no">{{ $t('filtroNoPermitido') }}</option>
                            </select>
                        </AppField>
                    </div>
                </div>
            </div>

            <slot name="after-filters"></slot>

            <div
                v-if="isMobile && !autoSearch"
                class="trips-search__submit trips-search__submit--mobile"
                data-testid="trips-search-submit"
            >
                <AppButton
                    variant="primary"
                    block
                    icon-left="fa fa-search"
                    :label="$t('buscar')"
                    @click="emit"
                />
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'pinia';
import { useDeviceStore } from '../../stores/device';
import { useAuthStore } from '../../stores/auth';
import DatePicker from '../DatePicker';
import autocomplete from '../Autocomplete.vue';
import AppSegmentToggle from '../ui/AppSegmentToggle.vue';
import AppField from '../ui/AppField.vue';
import AppButton from '../ui/AppButton.vue';
import dayjs from '../../dayjs';
import dialogs from '../../services/dialogs.js';
import {
    ANY_ALLOW_FILTER,
    ALLOW_PREFERENCE_FILTER_FIELDS,
    appendAllowPreferenceParams,
    appendDateSearchParams,
    hydrateAllowPreferenceFilters,
    hydrateDateRangeSearch,
    hasAdvancedSearchFilters
} from '../../utils/searchAdvancedFilters.js';
import { swapSearchLocations } from '../../utils/swapSearchLocations.js';

export default {
    name: 'search-trip',
    data() {
        return {
            minDate: dayjs().toDate(),
            isPassenger: false,
            from_town: {
                name: '',
                location: null,
                radio: 0,
                country: ''
            },
            to_town: {
                name: '',
                location: null,
                radio: 0,
                country: ''
            },
            date: '',
            dateAnswer: '',
            toDate: '',
            toDateAnswer: '',
            dateRangeEnabled: false,
            dateError: {
                message: '',
                state: ''
            },
            chofer_logo_blanco:
                process.env.ROUTE_BASE +
                'img/icono-conductor-blanco.png',
            pasajero_logo_blanco:
                process.env.ROUTE_BASE + 'img/icono-pasajero-blanco.png',
            chofer_logo_gris:
                process.env.ROUTE_BASE + 'img/icono-conductor-gris.png',
            pasajero_logo_gris:
                process.env.ROUTE_BASE + 'img/icono-pasajero-gris.png',
            swap_horizontal:
                process.env.ROUTE_BASE + 'img/flechas_horizontales.png',
            swap_vertical:
                process.env.ROUTE_BASE + 'img/flechas_verticales.png',
            allowForeignPoints: false,
            showAdvancedFilters: false,
            hideCarpooleado: false,
            allowAnimalsFilter: ANY_ALLOW_FILTER,
            allowSmokingFilter: ANY_ALLOW_FILTER,
            allowKidsFilter: ANY_ALLOW_FILTER,
            anyAllowFilter: ANY_ALLOW_FILTER,
            // True while the form is filled from an existing search, so auto search does not run it again
            syncingSearch: false,
            options: []
        };
    },
    computed: {
        ...mapState(useDeviceStore, {
            isMobile: 'isMobile'
        }),
        ...mapState(useAuthStore, {
            config: 'appConfig'
        }),
        autoSearch() {
            return (
                this.config.trips_auto_search &&
                !this.isMobile &&
                !this.syncingSearch
            );
        },
        allowPreferenceFilterFields() {
            return ALLOW_PREFERENCE_FILTER_FIELDS;
        },
        roleToggleOptions() {
            return [
                {
                    value: false,
                    label: this.$t('buscoConductor'),
                    icon: 'fa fa-car'
                },
                {
                    value: true,
                    label: this.$t('buscoPasajeros'),
                    icon: 'fa fa-user'
                }
            ];
        }
    },
    watch: {
        'from_town.id'(newVal) {
            if (this.autoSearch) {
                this.emit();
            }
        },
        'to_town.id'(newVal) {
            if (this.autoSearch) {
                this.emit();
            }
        },
        dateAnswer(newVal) {
            if (this.autoSearch) {
                this.emit();
            }
        },
        toDateAnswer() {
            if (this.autoSearch) {
                this.emit();
            }
        },
        dateRangeEnabled(enabled) {
            if (!enabled) {
                this.toDate = '';
                this.toDateAnswer = '';
                if (this.$refs.datepickerTo) {
                    this.$refs.datepickerTo.clear();
                }
            }
            if (this.autoSearch) {
                this.emit();
            }
        },
        isPassenger() {
            if (this.autoSearch) {
                this.emit();
            }
        }
    },
    mounted() {
        this.loadParams(this.params);
        this.from_town.country = this.config.osm_country;
        this.to_town.country = this.config.osm_country;
        this.$refs['from_town'].$el.addEventListener('input', this.checkInput);
        this.$refs['to_town'].$el.addEventListener('input', this.checkInput);
    },
    updated() {},
    beforeUnmount() {
        this.$refs['from_town'].$el.removeEventListener(
            'input',
            this.checkInput
        );
        this.$refs['to_town'].$el.removeEventListener('input', this.checkInput);
    },
    methods: {
        setPassengerMode(isPassenger) {
            this.isPassenger = Boolean(isPassenger);
        },
        onFromDateChanged(value) {
            this.date = value;
            this.dateAnswer = value;
        },
        onToDateChanged(value) {
            this.toDate = value;
            this.toDateAnswer = value;
        },
        checkInput(event) {
            let value = event.target.value;
            let name = event.target.name;
            if (value === '') {
                this[name] = '';
            }
        },
        getPlace(i, data) {
            console.log('getPlace', data);
            let obj = {};
            if (data) {
                obj = {
                    name: data.name,
                    location: {
                        lat: parseFloat(data.lat),
                        lng: parseFloat(data.lng)
                    },
                    country: data.country,
                    id: data.id
                };
            }
            if (i === 0) {
                this.from_town = obj;
                if (this.config.trips_focus_next) {
                    this.$refs.to_town.focus();
                }
            } else {
                this.to_town = obj;
                if (this.config.trips_focus_next) {
                    this.$refs.datepicker.setFocus();
                }
            }
        },
        emit() {
            let params = {};
            let foreignCountry = 0;
            if (this.from_town.location) {
                console.log('from_town', this.from_town);
                params.origin_lat = this.from_town.location.lat;
                params.origin_lng = this.from_town.location.lng;
                params.origin_radio = this.from_town.radio;
                params.origin_name = this.from_town.name;
                params.origin_id = this.from_town.id;
            } else {
                params.origin_name = this.$refs['from_town'].input;
            }
            if (
                this.from_town &&
                this.from_town.country &&
                this.from_town.country.toLowerCase() !==
                    this.config.osm_country.toLowerCase()
            ) {
                foreignCountry++;
            }
            if (this.to_town.location) {
                params.destination_lat = this.to_town.location.lat;
                params.destination_lng = this.to_town.location.lng;
                params.destination_radio = this.to_town.radio;
                params.destination_name = this.to_town.name;
                params.destination_id = this.to_town.id;
            } else {
                params.destination_name = this.$refs['to_town'].input;
            }
            if (
                this.to_town &&
                this.to_town.country &&
                this.to_town.country.toLowerCase() !==
                    this.config.osm_country.toLowerCase()
            ) {
                foreignCountry++;
            }
            appendDateSearchParams(params, {
                dateRangeEnabled: this.dateRangeEnabled,
                date: this.dateAnswer,
                fromDate: this.dateAnswer,
                toDate: this.toDateAnswer
            });
            params.is_passenger = this.isPassenger;
            if (this.hideCarpooleado) {
                params.hide_carpooleado = this.hideCarpooleado;
            }
            appendAllowPreferenceParams(params, {
                allowAnimals: this.allowAnimalsFilter,
                allowSmoking: this.allowSmokingFilter,
                allowKids: this.allowKidsFilter
            });
            if (foreignCountry < 2) {
                this.$emit('trip-search', params);
            } else {
                dialogs.message(
                    this.$t('origenYDestinoNoPuedenSerAmbosDelExterior'),
                    {
                        duration: 10,
                        estado: 'error'
                    }
                );
            }
        },
        resetInput(input, { focus = true } = {}) {
            if (this.$refs[input]) {
                this.$refs[input].input = '';
                if (focus) {
                    this.$refs[input].focus();
                }
            }
            this[input] = {
                name: '',
                location: null,
                radio: 0,
                country: this.config.osm_country
            };
        },
        swapCities() {
            const swapped = swapSearchLocations(this.from_town, this.to_town);
            this.from_town = swapped.origin;
            this.to_town = swapped.destination;

            if (!this.isMobile && this.autoSearch) {
                this.emit();
            }
        },
        clear() {
            this.resetInput('from_town');
            this.$refs['from_town'].input = '';
            this.resetInput('to_town');
            this.$refs['to_town'].input = '';
            this.$refs.datepicker.clear();
            this.date = '';
            if (this.$refs.datepickerTo) {
                this.$refs.datepickerTo.clear();
            }
            this.toDate = '';
            this.toDateAnswer = '';
            this.dateAnswer = '';
            this.resetAdvancedFilters();
        },
        toggleAdvancedFilters() {
            this.showAdvancedFilters = !this.showAdvancedFilters;
        },
        resetAdvancedFilters() {
            this.showAdvancedFilters = false;
            this.hideCarpooleado = false;
            this.dateRangeEnabled = false;
            this.allowAnimalsFilter = ANY_ALLOW_FILTER;
            this.allowSmokingFilter = ANY_ALLOW_FILTER;
            this.allowKidsFilter = ANY_ALLOW_FILTER;
        },
        /** Show an existing search in the form without focusing fields or searching again. */
        syncFromSearch(parameters) {
            this.syncingSearch = true;
            this.loadParams(parameters, { focus: false });
            ['from_town', 'to_town'].forEach((town) => {
                this[town].country = this.config.osm_country;
                // Drop text typed but never picked: the model may not have changed
                this.$refs[town].input = this[town].name;
            });
            this.$nextTick(() => {
                this.syncingSearch = false;
            });
        },
        loadParams(parameters, { focus = true } = {}) {
            if (parameters) {
                if (parameters.origin_name) {
                    this.from_town.name = parameters.origin_name;
                    this.from_town.location = {
                        lat: parameters.origin_lat,
                        lng: parameters.origin_lng
                    };
                    this.from_town.radio = parameters.origin_radio;
                    this.from_town.id = parameters.origin_id;
                } else {
                    this.resetInput('from_town', { focus });
                }

                if (parameters.destination_name) {
                    this.to_town.name = parameters.destination_name;
                    this.to_town.location = {
                        lat: parameters.destination_lat,
                        lng: parameters.destination_lng
                    };
                    this.to_town.radio = parameters.destination_radio;
                    this.to_town.id = parameters.destination_id;
                } else {
                    this.resetInput('to_town', { focus });
                }
                if (parameters.is_passenger) {
                    this.isPassenger = parameters.is_passenger;
                } else {
                    this.isPassenger = false;
                }
                const dateRange = hydrateDateRangeSearch(parameters);
                this.date = dateRange.fromDate;
                this.dateAnswer = dateRange.fromDate;
                this.toDate = dateRange.toDate;
                this.toDateAnswer = dateRange.toDate;
                this.dateRangeEnabled = dateRange.dateRangeEnabled;
                const allowFilters = hydrateAllowPreferenceFilters(parameters);
                this.allowAnimalsFilter = allowFilters.allowAnimals;
                this.allowSmokingFilter = allowFilters.allowSmoking;
                this.allowKidsFilter = allowFilters.allowKids;
                this.hideCarpooleado = Boolean(parameters.hide_carpooleado);
                this.showAdvancedFilters = hasAdvancedSearchFilters(parameters);
            }
        },
        onSearch(search, loading) {
            loading(true);
            this.search(loading, search, this);
        }
    },
    props: ['params'],
    components: {
        DatePicker,
        autocomplete,
        AppSegmentToggle,
        AppField,
        AppButton
    }
};
</script>

<style scoped>
.advanced-filters-toggle_link {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    text-decoration: none;
    color: inherit;
}

.advanced-filters-toggle_link:hover,
.advanced-filters-toggle_link:focus {
    text-decoration: underline;
    color: inherit;
}

.allow-preference-filter {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--ds-input-gap);
    min-width: 11.25rem;
}

.allow-preference-filter :deep(.app-field) {
    margin-bottom: 0;
}

.trips-search__preference-select {
    width: 100%;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    margin: 0;
    padding: var(--ds-input-padding-y, 0.75rem) var(--ds-input-padding-x, 1rem);
    color: var(--ds-input-text, #22211f);
    font-family: inherit;
    font-size: var(--ds-input-font-size, 1rem);
    line-height: 1.3;
    box-sizing: border-box;
}

.trips-search__preference-select:focus {
    outline: none;
}

</style>

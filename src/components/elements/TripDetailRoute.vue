<template>
    <div class="trip-detail__detalle" v-if="trip && hasRoute">
        <div class="trip-detail__route">
            <div
                v-for="(row, index) in routeRows"
                :key="index"
                class="trip-detail__route-segment"
            >
                <div class="trip-detail__route-graphic-col" aria-hidden="true">
                    <span
                        class="trip-detail__route-marker"
                        :class="markerClassFor(row.kind)"
                    ></span>
                    <div
                        v-if="index < routeRows.length - 1"
                        class="trip-detail__route-segment-line"
                    ></div>
                </div>
                <div class="trip-detail__route-text-col">
                    <div class="trip-detail__endpoint">
                        <div class="trip-detail__place">
                            <span class="trip-detail__city">{{
                                routeRowTitle(row)
                            }}</span>
                            <span v-if="row.region" class="trip-detail__region">{{
                                row.region
                            }}</span>
                        </div>
                        <div v-if="row.point" class="trip-detail__point">
                            {{ row.point }}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="trip-detail__schedule">
            <div v-if="dateLabel" class="trip-detail__chip">
                <i class="fa fa-calendar" aria-hidden="true"></i>
                {{ dateLabel }}
            </div>
            <div v-if="timeLabel" class="trip-detail__chip">
                <i class="fa fa-clock-o" aria-hidden="true"></i>
                {{ timeLabel }}
            </div>
            <button
                type="button"
                class="trip-detail__map-link"
                @click="$emit('view-on-map')"
            >
                <i class="fa fa-map-o" aria-hidden="true"></i>
                {{ $t('tripDetailViewOnMap') }}
            </button>
        </div>
    </div>
</template>

<script>
import { mapState } from 'pinia';
import { useTripsStore } from '../../stores/trips';
import dayjs from '../../dayjs';
import { getTripRouteStopRows } from '../../utils/ongoingTrip.js';
import {
    formatTripCardDate,
    formatTripCardTime
} from '../../utils/tripCardDisplay.js';

export default {
    name: 'TripDetailRoute',
    emits: ['view-on-map'],
    methods: {
        routeRowTitle(row) {
            if (row && row.kind === 'via') {
                return this.$t('tripDetailRouteVia', { n: row.viaNumber });
            }
            return row ? row.city : '';
        },
        markerClassFor(kind) {
            return {
                'trip-detail__route-marker--origin': kind === 'origin',
                'trip-detail__route-marker--stop': kind === 'stop' || kind === 'via',
                'trip-detail__route-marker--dest': kind === 'dest'
            };
        }
    },
    computed: {
        ...mapState(useTripsStore, {
            trip: 'currentTrip'
        }),
        routeRows() {
            return getTripRouteStopRows(this.trip);
        },
        hasRoute() {
            return this.routeRows.some((row) => row.city);
        },
        dateLabel() {
            return formatTripCardDate(this.trip?.trip_date, dayjs);
        },
        timeLabel() {
            return formatTripCardTime(this.trip?.trip_date, dayjs);
        }
    }
};
</script>

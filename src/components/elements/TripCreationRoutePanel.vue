<template>
    <div v-if="hasRoute" class="trip-creation-route-panel">
        <h4 class="trip-creation-route-panel__title">
            {{ $t('tripCreationRouteDetails') }}
        </h4>
        <div
            class="trip-creation-route-panel__stats"
            aria-live="polite"
        >
            <div class="trip-creation-route-panel__stat">
                <span class="trip-creation-route-panel__stat-label">{{
                    $t('distanciaARecorrer')
                }}</span>
                <span class="trip-creation-route-panel__stat-value">{{
                    distanceString
                }}</span>
            </div>
            <span class="trip-creation-route-panel__stats-sep" aria-hidden="true"
                >&middot;</span
            >
            <div class="trip-creation-route-panel__stat">
                <span class="trip-creation-route-panel__stat-label">{{
                    $t('tiempoEstimado')
                }}</span>
                <span class="trip-creation-route-panel__stat-value">{{
                    estimatedTimeString
                }}</span>
            </div>
            <span class="trip-creation-route-panel__stats-sep" aria-hidden="true"
                >&middot;</span
            >
            <div class="trip-creation-route-panel__stat">
                <span class="trip-creation-route-panel__stat-label">{{
                    $t('huellaCarbono')
                }}</span>
                <span class="trip-creation-route-panel__stat-value">{{
                    co2String
                }}</span>
            </div>
        </div>
        <p
            v-if="hasMultipleRouteOptions"
            class="trip-creation-route-panel__hint"
        >
            {{ $t('tripCreationRouteAlternativesHint') }}
        </p>
        <p class="trip-creation-route-panel__hint">
            {{ $t('tripCreationRouteDragHint') }}
        </p>
        <div class="trip-creation-route-panel__actions">
            <button
                type="button"
                class="trip-creation-route-panel__action"
                :disabled="!canUndoRoute"
                @click="undoRouteEdit"
            >
                <i class="fa fa-undo" aria-hidden="true"></i>
                {{ $t('tripCreationRouteUndo') }}
            </button>
            <button
                type="button"
                class="trip-creation-route-panel__action"
                :disabled="!canRedoRoute"
                @click="redoRouteEdit"
            >
                <i class="fa fa-undo fa-flip-horizontal" aria-hidden="true"></i>
                {{ $t('tripCreationRouteRedo') }}
            </button>
            <button
                type="button"
                class="trip-creation-route-panel__action"
                :disabled="!canUndoRoute && !canRedoRoute"
                @click="resetRouteEdit"
            >
                <i class="fa fa-refresh" aria-hidden="true"></i>
                {{ $t('tripCreationRouteDragReset') }}
            </button>
        </div>
        <div
            ref="mapEl"
            class="trip-creation-route-panel__map"
            data-testid="trip-creation-route-map"
        ></div>
    </div>
</template>

<script>
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { appLocaleToRoutingLanguage } from '../../main';
import { leafletOsrmServiceUrl } from '../../utils/osrmRouting';
import {
    ensureLeafletDefaultIconImages,
    tripWaypointIcon
} from '../../utils/leafletIcons';
import 'leaflet-routing-machine';
import { addVectorTileLayer } from '../../utils/mapTiles';
import {
    bindRoutingWaypointFitOnError,
    fitLeafletMapToLatLngs
} from '../../utils/leafletTripMap';
import {
    createRouteEditHistory,
    mergeRoutePoints,
    viasFromWaypoints
} from '../../utils/routeVias';

const PRIMARY_ROUTE_STYLES = [
    { color: 'black', opacity: 0.15, weight: 9 },
    { color: 'white', opacity: 0.85, weight: 6 },
    { color: '#c0392b', opacity: 1, weight: 4 }
];

const ALTERNATE_ROUTE_STYLES = [
    { color: 'black', opacity: 0.08, weight: 7 },
    { color: 'white', opacity: 0.55, weight: 4 },
    { color: '#e57373', opacity: 0.75, weight: 3 }
];

export default {
    name: 'trip-creation-route-panel',

    beforeCreate() {
        this._routeMapGeneration = 0;
        this._fitRouteOnNextFound = false;
        this._ignoreMarkerClickUntil = 0;
        this._lastEmittedVias = null;
        this._appliedRouteVias = null;
        this._viaTimer = null;
        this._applyingHistory = false;
        this.routeHistory = null;
    },

    props: {
        points: {
            type: Array,
            required: true
        },
        distanceString: {
            type: String,
            default: ''
        },
        estimatedTimeString: {
            type: String,
            default: ''
        },
        co2String: {
            type: String,
            default: ''
        },
        selectedRouteIndex: {
            type: Number,
            default: 0
        },
        routeVias: {
            type: Array,
            default: () => []
        },
        hasMultipleRouteOptions: {
            type: Boolean,
            default: false
        },
        center: {
            type: Array,
            required: true
        },
        zoom: {
            type: Number,
            default: 6
        },
        url: {
            type: String,
            required: true
        },
        attribution: {
            type: String,
            default: ''
        }
    },

    emits: ['route-index-selected', 'route-vias-changed'],

    data() {
        return {
            map: null,
            routingControl: null,
            canUndoRoute: false,
            canRedoRoute: false
        };
    },

    computed: {
        hasRoute() {
            if (!Array.isArray(this.points) || this.points.length < 2) {
                return false;
            }
            const origin = this.points[0];
            const destination = this.points[this.points.length - 1];
            return Boolean(
                origin &&
                    destination &&
                    origin.json &&
                    destination.json &&
                    origin.location &&
                    destination.location
            );
        },
        routeLatLngs() {
            if (!this.hasRoute) {
                return [];
            }
            return this.points
                .filter((point) => point && point.location)
                .map((point) =>
                    L.latLng(
                        parseFloat(point.location.lat),
                        parseFloat(point.location.lng)
                    )
                );
        }
    },

    watch: {
        routeLatLngs: {
            deep: true,
            handler() {
                this.$nextTick(() => this.syncRouteMap());
            }
        },
        routeVias: {
            deep: true,
            handler() {
                this.$nextTick(() => this.syncRouteMapIfViasChanged());
            }
        },
        selectedRouteIndex() {
            this.applySelectedRouteOnMap();
        }
    },

    mounted() {
        this.$nextTick(() => this.syncRouteMap());
    },

    beforeUnmount() {
        clearTimeout(this._viaTimer);
        this.destroyRouteMap();
    },

    methods: {
        destroyRouteMap() {
            this._routeMapGeneration += 1;
            if (this.routingControl && this.map) {
                try {
                    this.map.removeControl(this.routingControl);
                } catch (_) {
                    /* noop */
                }
                this.routingControl = null;
            }
            if (this.map) {
                try {
                    this.map.remove();
                } catch (_) {
                    /* noop */
                }
                this.map = null;
            }
        },
        namedRoutePoints() {
            return this.routeLatLngs.map((latLng) => ({
                lat: latLng.lat,
                lng: latLng.lng
            }));
        },
        syncHistoryFlags() {
            this.canUndoRoute = Boolean(
                this.routeHistory && this.routeHistory.canUndo
            );
            this.canRedoRoute = Boolean(
                this.routeHistory && this.routeHistory.canRedo
            );
        },
        waypointsFromControl() {
            if (!this.routingControl) {
                return [];
            }
            return this.routingControl
                .getWaypoints()
                .filter((waypoint) => waypoint && waypoint.latLng)
                .map((waypoint) => ({
                    lat: waypoint.latLng.lat,
                    lng: waypoint.latLng.lng
                }));
        },
        emitRouteVias() {
            if (!this.routeHistory) {
                return;
            }
            const vias = viasFromWaypoints(
                this.namedRoutePoints(),
                this.routeHistory.waypoints
            );
            let previous = [];
            try {
                previous = JSON.parse(this._lastEmittedVias || '[]');
            } catch (_) {
                previous = [];
            }
            this.syncHistoryFlags();
            if (this.viasMatch(vias, previous)) {
                return;
            }
            const serialized = JSON.stringify(vias);
            this._lastEmittedVias = serialized;
            this._appliedRouteVias = serialized;
            this.$emit('route-vias-changed', vias);
        },
        viasMatch(left, right) {
            if (
                !Array.isArray(left) ||
                !Array.isArray(right) ||
                left.length !== right.length
            ) {
                return false;
            }
            return left.every((via, index) => {
                const other = right[index];
                return (
                    Number(via.after_point_index) ===
                        Number(other.after_point_index) &&
                    Math.abs(Number(via.lat) - Number(other.lat)) < 1e-4 &&
                    Math.abs(Number(via.lng) - Number(other.lng)) < 1e-4
                );
            });
        },
        scheduleViaEmit() {
            clearTimeout(this._viaTimer);
            this._viaTimer = setTimeout(() => this.emitRouteVias(), 400);
        },
        applyHistoryWaypoints(waypoints) {
            this._applyingHistory = true;
            this.syncHistoryFlags();
            if (this.routingControl) {
                this.routingControl.setWaypoints(
                    waypoints.map((point) => L.latLng(point.lat, point.lng))
                );
            }
            this._applyingHistory = false;
            this.emitRouteVias();
        },
        undoRouteEdit() {
            if (!this.routeHistory || !this.routeHistory.canUndo) {
                return;
            }
            this.applyHistoryWaypoints(this.routeHistory.undo());
        },
        redoRouteEdit() {
            if (!this.routeHistory || !this.routeHistory.canRedo) {
                return;
            }
            this.applyHistoryWaypoints(this.routeHistory.redo());
        },
        resetRouteEdit() {
            if (!this.routeHistory) {
                return;
            }
            this.applyHistoryWaypoints(
                this.routeHistory.reset(this.namedRoutePoints())
            );
        },
        removeViaAt(index) {
            if (!this.routeHistory || index < 0) {
                return;
            }
            const next = this.routeHistory.removeAt(index);
            if (!next) {
                return;
            }
            this.applyHistoryWaypoints(next);
        },
        syncRouteMapIfViasChanged() {
            const serialized = JSON.stringify(this.routeVias || []);
            if (serialized === this._appliedRouteVias) {
                return;
            }
            this.syncRouteMap();
        },
        hookRouteGestures() {
            const plan = this.routingControl && this.routingControl.getPlan();
            if (!plan || plan._carpoolearViaHooked) {
                return;
            }
            plan._carpoolearViaHooked = true;
            const dragNewWaypoint = plan.dragNewWaypoint.bind(plan);
            plan.dragNewWaypoint = (event) => {
                this.routeHistory.beginGesture();
                this._ignoreMarkerClickUntil = Date.now() + 400;
                return dragNewWaypoint(event);
            };
            this.routingControl.on('waypointdragstart', () => {
                this.routeHistory.beginGesture();
                this._ignoreMarkerClickUntil = Date.now() + 400;
            });
            this.routingControl.on('waypointdragend', () => {
                this._ignoreMarkerClickUntil = Date.now() + 400;
                this.routeHistory.endGesture();
            });
            this.routingControl.on('waypointschanged', () => {
                if (this._applyingHistory || !this.routeHistory) {
                    return;
                }
                this.routeHistory.replaceWaypoints(this.waypointsFromControl());
                this.syncHistoryFlags();
                this.scheduleViaEmit();
            });
        },
        bindRoutingSelectionEvents() {
            if (!this.routingControl) {
                return;
            }
            this.routingControl.on('routesfound', (event) => {
                if (this._fitRouteOnNextFound && this.map) {
                    this._fitRouteOnNextFound = false;
                    const coordinates =
                        event.routes &&
                        event.routes[0] &&
                        event.routes[0].coordinates;
                    fitLeafletMapToLatLngs(
                        this.map,
                        coordinates && coordinates.length
                            ? coordinates
                            : this.routeLatLngs
                    );
                }
                this.applySelectedRouteOnMap(event.routes);
            });
            this.routingControl.on('routeselected', (event) => {
                const index =
                    event.route && typeof event.route.routesIndex === 'number'
                        ? event.route.routesIndex
                        : 0;
                this.$emit('route-index-selected', index);
            });
        },
        applySelectedRouteOnMap(routes) {
            if (!this.routingControl || !this.routingControl._routes) {
                return;
            }
            const available = routes || this.routingControl._routes;
            if (!Array.isArray(available) || available.length === 0) {
                return;
            }
            const index = Math.max(
                0,
                Math.min(this.selectedRouteIndex, available.length - 1)
            );
            if (index === 0 || !available[index]) {
                return;
            }
            const alts = available.slice();
            const selected = alts.splice(index, 1)[0];
            this.routingControl._routeSelected({
                route: selected,
                alternatives: alts
            });
        },
        async syncRouteMap() {
            const el = this.$refs.mapEl;
            if (!el || !this.hasRoute || this.routeLatLngs.length < 2) {
                this.destroyRouteMap();
                return;
            }

            this.destroyRouteMap();

            const gen = this._routeMapGeneration;
            const map = L.map(el);
            await addVectorTileLayer(map);
            if (gen !== this._routeMapGeneration) {
                try {
                    map.remove();
                } catch (_) {
                    /* noop */
                }
                return;
            }
            this.map = map;
            const named = this.namedRoutePoints();
            const merged = mergeRoutePoints(named, this.routeVias || []);
            this.routeHistory = createRouteEditHistory(merged);
            this._lastEmittedVias = JSON.stringify(
                viasFromWaypoints(named, merged)
            );
            this._appliedRouteVias = JSON.stringify(this.routeVias || []);
            this.syncHistoryFlags();
            this._fitRouteOnNextFound = true;
            fitLeafletMapToLatLngs(map, this.routeLatLngs);

            const routingLang =
                appLocaleToRoutingLanguage[this.$i18n.locale] || 'es';
            const osrmServiceUrl = leafletOsrmServiceUrl();
            ensureLeafletDefaultIconImages();
            const vm = this;

            this.routingControl = L.Routing.control({
                router: L.Routing.osrmv1({
                    serviceUrl: osrmServiceUrl,
                    language: routingLang,
                    suppressDemoServerWarning: true
                }),
                waypoints: merged.map((point) => L.latLng(point.lat, point.lng)),
                language: routingLang,
                show: false,
                showAlternatives: true,
                fitSelectedRoutes: false,
                routeWhileDragging: true,
                lineOptions: {
                    styles: PRIMARY_ROUTE_STYLES
                },
                altLineOptions: {
                    styles: ALTERNATE_ROUTE_STYLES
                },
                draggableWaypoints: true,
                addWaypoints: true,
                createMarker(i, wp, nWps) {
                    const endpoint = i === 0 || i === nWps - 1;
                    const namedStop = named.some(
                        (point) =>
                            Math.abs(point.lat - wp.latLng.lat) < 1e-5 &&
                            Math.abs(point.lng - wp.latLng.lng) < 1e-5
                    );
                    const draggable = !endpoint && !namedStop;
                    const marker = L.marker(wp.latLng, {
                        draggable,
                        icon: tripWaypointIcon(i, nWps)
                    });
                    if (draggable) {
                        marker.on('click', (event) => {
                            L.DomEvent.stop(event);
                            if (Date.now() < vm._ignoreMarkerClickUntil) {
                                return;
                            }
                            const plan = vm.routingControl
                                ? vm.routingControl.getPlan()
                                : null;
                            const markers = plan && plan._markers ? plan._markers : [];
                            vm.removeViaAt(markers.indexOf(marker));
                        });
                    }
                    return marker;
                }
            });
            this.routingControl.addTo(map);
            this.hookRouteGestures();
            this.bindRoutingSelectionEvents();
            bindRoutingWaypointFitOnError(
                this.routingControl,
                map,
                this.routeLatLngs
            );
            map.invalidateSize();
        }
    }
};
</script>

<style scoped>
.trip-creation-route-panel {
    margin-top: 1.25rem;
}

.trip-creation-route-panel__title {
    font-size: 1rem;
    font-weight: 700;
    margin-bottom: 0.75rem;
}

.trip-creation-route-panel__stats {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.75rem;
}

.trip-creation-route-panel__stat {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
}

.trip-creation-route-panel__stat-label {
    font-size: 0.75rem;
    font-weight: 700;
    line-height: 1.2;
    color: var(--ds-text-secondary, #666);
}

.trip-creation-route-panel__stat-value {
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.25;
    color: var(--ds-text-primary, #333);
}

.trip-creation-route-panel__stats-sep {
    color: #bbb;
    font-size: 1rem;
    line-height: 1;
}

.trip-creation-route-panel__hint {
    margin: 0.75rem 0 0;
    font-size: 0.8125rem;
    line-height: 1.35;
    color: var(--ds-text-secondary, #666);
}

.trip-creation-route-panel__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.75rem;
}

.trip-creation-route-panel__action {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    border: 1px solid #d0d0d0;
    border-radius: 999px;
    background: #fff;
    color: var(--ds-text-primary, #333);
    font-size: 0.8125rem;
    line-height: 1;
    padding: 0.4rem 0.7rem;
}

.trip-creation-route-panel__action .fa-flip-horizontal {
    display: inline-block;
    transform: scaleX(-1);
}

.trip-creation-route-panel__map {
    width: 100%;
    height: 420px;
    margin-top: 1rem;
    border-radius: 8px;
    overflow: hidden;
    z-index: 0;
    cursor: grab;
}

.trip-creation-route-panel__map :deep(.leaflet-interactive) {
    cursor: grab;
}
</style>

import dayjs from '../dayjs';
import { normalizeRouteVias } from './routeVias.js';
import { getIntermediatePoints } from './tripCreationPoints.js';

export const ONGOING_TRIP_LEAD_MINUTES = 60;
export const ONGOING_TRIP_GRACE_MINUTES = 30;
export const RATING_AVAILABLE_DURATION_FACTOR = 0.8;

export function estimatedTimeToMinutes(estimatedTime) {
    if (estimatedTime == null || estimatedTime === '') {
        return 0;
    }
    const parts = String(estimatedTime).split(':');
    const hours = Number.parseInt(parts[0], 10) || 0;
    const minutes = Number.parseInt(parts[1], 10) || 0;
    return hours * 60 + minutes;
}

export function getRatingAvailableAt(tripStart, estimatedTime) {
    const durationMinutes = estimatedTimeToMinutes(estimatedTime);
    const availableAfterMinutes = Math.round(durationMinutes * RATING_AVAILABLE_DURATION_FACTOR);

    return tripStart.add(availableAfterMinutes, 'minute');
}

export function isRatingAvailable(now, tripStart, estimatedTime) {
    return !now.isBefore(getRatingAvailableAt(tripStart, estimatedTime));
}

export function isWithinOngoingTripWindow(now, tripStart, estimatedTime) {
    const durationMinutes = estimatedTimeToMinutes(estimatedTime);
    const windowStart = tripStart.subtract(ONGOING_TRIP_LEAD_MINUTES, 'minute');
    const windowEnd = tripStart
        .add(durationMinutes, 'minute')
        .add(ONGOING_TRIP_GRACE_MINUTES, 'minute');

    return (
        !now.isBefore(windowStart) &&
        !now.isAfter(windowEnd)
    );
}

export function getSharingWindowEnd(tripStart, estimatedTime) {
    const durationMinutes = estimatedTimeToMinutes(estimatedTime);
    return tripStart.add(durationMinutes * 2, 'minute');
}

export function canStartSharing(now, tripStart, estimatedTime) {
    const windowStart = tripStart.subtract(ONGOING_TRIP_LEAD_MINUTES, 'minute');
    const windowEnd = getSharingWindowEnd(tripStart, estimatedTime);

    return !now.isBefore(windowStart) && !now.isAfter(windowEnd);
}

export function isLiveLocationParticipant(trip, userId) {
    if (!trip || userId == null) {
        return false;
    }
    const uid = Number(userId);
    if (trip.user && Number(trip.user.id) === uid) {
        return true;
    }
    if (Array.isArray(trip.passenger)) {
        return trip.passenger.some((passenger) => Number(passenger.id) === uid);
    }
    if (Array.isArray(trip.allPassengerRequest)) {
        return trip.allPassengerRequest.some(
            (request) =>
                Number(request.user_id) === uid &&
                (request.request_state === 1 || request.request_state === 4)
        );
    }
    return false;
}

export function shouldShowLiveLocationShare(trip, userId, now) {
    if (!trip || !trip.trip_date || !isLiveLocationParticipant(trip, userId)) {
        return false;
    }
    const current = now || dayjs();
    return canStartSharing(current, dayjs(trip.trip_date), trip.estimated_time);
}

export function shouldShowLiveLocationShareWithGps(trip, userId, now, hasGps) {
    return Boolean(hasGps) && shouldShowLiveLocationShare(trip, userId, now);
}

function getLocationName(point) {
    if (!point) {
        return '';
    }
    if (point.json_address) {
        if (point.json_address.ciudad) {
            return point.json_address.ciudad;
        }
        if (point.json_address.name) {
            return point.json_address.name;
        }
    }
    return point.address || '';
}

function getStateName(point) {
    if (!point || !point.json_address) {
        return '';
    }
    if (point.json_address.provincia) {
        return point.json_address.provincia;
    }
    if (point.json_address.state) {
        return point.json_address.state;
    }
    return '';
}

function parseTownLabel(town) {
    if (!town) {
        return { city: '', region: '' };
    }
    const parts = String(town)
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);
    return {
        city: parts[0] || '',
        region: parts[1] || ''
    };
}

export function getTripLocationLabels(trip) {
    const fromPoint = (trip && trip.punto_partida) || '';
    const toPoint = (trip && trip.punto_llegada) || '';

    if (trip && trip.points && trip.points.length >= 2) {
        const fromPointData = trip.points[0];
        const toPointData = trip.points[trip.points.length - 1];
        return {
            fromCity: getLocationName(fromPointData),
            fromRegion: getStateName(fromPointData),
            fromPoint,
            toCity: getLocationName(toPointData),
            toRegion: getStateName(toPointData),
            toPoint
        };
    }

    const from = parseTownLabel(trip && trip.from_town);
    const to = parseTownLabel(trip && trip.to_town);
    return {
        fromCity: from.city,
        fromRegion: from.region,
        fromPoint,
        toCity: to.city,
        toRegion: to.region,
        toPoint
    };
}

/**
 * Rows for the trip detail route timeline: origin, anonymous route points,
 * intermediate stops, and destination. `point` is only set for origin and
 * destination. Anonymous points use `kind: 'via'` and a route-order `viaNumber`.
 */
export function getTripRouteStopRows(trip) {
    const fromPoint = (trip && trip.punto_partida) || '';
    const toPoint = (trip && trip.punto_llegada) || '';

    if (trip && trip.points && trip.points.length >= 2) {
        const pts = trip.points;
        const rows = [];

        const viasAfter = new Map();
        normalizeRouteVias(trip.route_vias, pts.length).forEach((via) => {
            const bucket = viasAfter.get(via.after_point_index) || [];
            bucket.push(via);
            viasAfter.set(via.after_point_index, bucket);
        });
        let viaNumber = 0;
        const pushViasAfter = (namedIndex) => {
            (viasAfter.get(namedIndex) || []).forEach(() => {
                viaNumber += 1;
                rows.push({
                    city: '',
                    region: '',
                    point: '',
                    kind: 'via',
                    viaNumber
                });
            });
        };

        rows.push({
            city: getLocationName(pts[0]),
            region: getStateName(pts[0]),
            point: fromPoint,
            kind: 'origin'
        });
        pushViasAfter(0);

        getIntermediatePoints(pts).forEach((point, offset) => {
            const city = getLocationName(point);
            if (city) {
                rows.push({
                    city,
                    region: getStateName(point),
                    point: '',
                    kind: 'stop'
                });
            }
            pushViasAfter(offset + 1);
        });

        const last = pts[pts.length - 1];
        rows.push({
            city: getLocationName(last),
            region: getStateName(last),
            point: toPoint,
            kind: 'dest'
        });

        return rows;
    }

    const labels = getTripLocationLabels(trip);
    return [
        {
            city: labels.fromCity,
            region: labels.fromRegion,
            point: labels.fromPoint,
            kind: 'origin'
        },
        {
            city: labels.toCity,
            region: labels.toRegion,
            point: labels.toPoint,
            kind: 'dest'
        }
    ];
}

export function getTripDestinationCity(trip) {
    if (trip && trip.points && trip.points.length > 0) {
        return getLocationName(trip.points[trip.points.length - 1]);
    }
    return getTripLocationLabels(trip).toCity;
}

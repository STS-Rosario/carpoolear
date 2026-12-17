export const MAX_ROUTE_VIAS = 8;

function isNumeric(value) {
    return value !== null && value !== '' && Number.isFinite(Number(value));
}

function clonePoint(point) {
    return { ...point };
}

export function normalizeRouteVias(vias, pointCount) {
    const lastInsertableIndex = pointCount - 2;
    if (lastInsertableIndex < 0 || !Array.isArray(vias)) {
        return [];
    }

    const normalized = [];
    for (let index = 0; index < vias.length && normalized.length < MAX_ROUTE_VIAS; index += 1) {
        const via = vias[index];
        if (!via || !isNumeric(via.after_point_index) || !isNumeric(via.lat) || !isNumeric(via.lng)) {
            continue;
        }
        const afterPointIndex = Number(via.after_point_index);
        if (afterPointIndex < 0 || afterPointIndex > lastInsertableIndex) {
            continue;
        }
        normalized.push({
            after_point_index: afterPointIndex,
            lat: Number(via.lat),
            lng: Number(via.lng)
        });
    }
    return normalized;
}

export function mergeRoutePoints(points, vias) {
    const normalized = normalizeRouteVias(vias, points.length);
    if (normalized.length === 0) {
        return points.map(clonePoint);
    }

    const grouped = new Map();
    normalized.forEach((via) => {
        const bucket = grouped.get(via.after_point_index) || [];
        bucket.push(via);
        grouped.set(via.after_point_index, bucket);
    });

    const merged = [];
    points.forEach((point, index) => {
        merged.push(clonePoint(point));
        if (index >= points.length - 1) {
            return;
        }
        (grouped.get(index) || []).forEach((via) => {
            merged.push({ lat: via.lat, lng: via.lng });
        });
    });
    return merged;
}

function samePlace(left, right) {
    return (
        Math.abs(Number(left.lat) - Number(right.lat)) < 1e-5 &&
        Math.abs(Number(left.lng) - Number(right.lng)) < 1e-5
    );
}

export function viasFromWaypoints(namedPoints, waypoints) {
    const vias = [];
    let namedIndex = 0;
    (waypoints || []).forEach((waypoint) => {
        const nextNamed = namedPoints[namedIndex];
        if (nextNamed && samePlace(nextNamed, waypoint)) {
            namedIndex += 1;
            return;
        }
        const afterPointIndex = namedIndex - 1;
        if (
            afterPointIndex < 0 ||
            afterPointIndex > namedPoints.length - 2 ||
            vias.length >= MAX_ROUTE_VIAS
        ) {
            return;
        }
        vias.push({
            after_point_index: afterPointIndex,
            lat: Number(waypoint.lat),
            lng: Number(waypoint.lng)
        });
    });
    return vias;
}

export function buildTripInfoPayload(points, vias, routeIndex) {
    const named = (points || []).filter(
        (point) => point && point.name && point.location
    );
    return {
        points: named.map((point) => ({
            lat: point.location.lat,
            lng: point.location.lng
        })),
        route_vias: normalizeRouteVias(vias, named.length),
        route_index: routeIndex
    };
}

export function createRouteEditHistory(initialWaypoints) {
    const history = {
        waypoints: initialWaypoints.map(clonePoint),
        undoStack: [],
        redoStack: [],
        gestureOpen: false,
        get canUndo() {
            return this.undoStack.length > 0;
        },
        get canRedo() {
            return this.redoStack.length > 0;
        },
        beginGesture() {
            if (this.gestureOpen) {
                return;
            }
            this.undoStack.push(this.waypoints.map(clonePoint));
            this.redoStack = [];
            this.gestureOpen = true;
        },
        endGesture() {
            this.gestureOpen = false;
        },
        replaceWaypoints(next) {
            this.waypoints = next.map(clonePoint);
            return this.waypoints.map(clonePoint);
        },
        undo() {
            if (!this.canUndo) {
                return this.waypoints.map(clonePoint);
            }
            this.redoStack.push(this.waypoints.map(clonePoint));
            this.waypoints = this.undoStack.pop();
            this.gestureOpen = false;
            return this.waypoints.map(clonePoint);
        },
        redo() {
            if (!this.canRedo) {
                return this.waypoints.map(clonePoint);
            }
            this.undoStack.push(this.waypoints.map(clonePoint));
            this.waypoints = this.redoStack.pop();
            this.gestureOpen = false;
            return this.waypoints.map(clonePoint);
        },
        removeAt(index) {
            if (index <= 0 || index >= this.waypoints.length - 1) {
                return null;
            }
            this.undoStack.push(this.waypoints.map(clonePoint));
            this.redoStack = [];
            this.gestureOpen = false;
            this.waypoints = this.waypoints.filter((_, waypointIndex) => waypointIndex !== index);
            return this.waypoints.map(clonePoint);
        },
        reset(namedWaypoints) {
            this.waypoints = namedWaypoints.map(clonePoint);
            this.undoStack = [];
            this.redoStack = [];
            this.gestureOpen = false;
            return this.waypoints.map(clonePoint);
        }
    };
    return history;
}

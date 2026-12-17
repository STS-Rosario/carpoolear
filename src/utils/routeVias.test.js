import { describe, expect, it } from 'vitest';
import {
    MAX_ROUTE_VIAS,
    buildTripInfoPayload,
    createRouteEditHistory,
    mergeRoutePoints,
    viasFromWaypoints
} from './routeVias.js';

const buenosAires = { lat: -34.6, lng: -58.4, address: 'Buenos Aires' };
const rosario = { lat: -32.95, lng: -60.65, address: 'Rosario' };
const cordoba = { lat: -31.42, lng: -64.18, address: 'Córdoba' };

describe('mergeRoutePoints', () => {
    it('inserts vias into the segment after each named point', () => {
        const merged = mergeRoutePoints([buenosAires, rosario, cordoba], [
            { after_point_index: 0, lat: -33.9, lng: -59.2 },
            { after_point_index: 0, lat: -33.3, lng: -60.1 },
            { after_point_index: 1, lat: -32.0, lng: -62.4 }
        ]);

        expect(merged.map((point) => point.lat)).toEqual([
            -34.6, -33.9, -33.3, -32.95, -32.0, -31.42
        ]);
        expect(merged[0].address).toBe('Buenos Aires');
        expect(merged[1]).toEqual({ lat: -33.9, lng: -59.2 });
    });

    it('drops vias that cannot shape the route and keeps at most eight', () => {
        const points = [buenosAires, cordoba];
        const vias = [
            { after_point_index: 1, lat: -33, lng: -60 },
            { lat: -33.2, lng: -60.2 }
        ];
        for (let i = 0; i < MAX_ROUTE_VIAS + 1; i++) {
            vias.push({ after_point_index: 0, lat: -34 + i * 0.1, lng: -59 });
        }

        const merged = mergeRoutePoints(points, vias);

        expect(merged).toHaveLength(2 + MAX_ROUTE_VIAS);
        expect(merged[1].lat).toBeCloseTo(-34);
        expect(merged.at(-1)).toEqual(cordoba);
    });
});

describe('viasFromWaypoints', () => {
    it('records dragged nodes that are not named stops', () => {
        const named = [buenosAires, rosario, cordoba];
        const waypoints = [
            buenosAires,
            { lat: -33.9, lng: -59.2 },
            { lat: -33.3, lng: -60.1 },
            rosario,
            { lat: -32.0, lng: -62.4 },
            cordoba
        ];

        expect(viasFromWaypoints(named, waypoints)).toEqual([
            { after_point_index: 0, lat: -33.9, lng: -59.2 },
            { after_point_index: 0, lat: -33.3, lng: -60.1 },
            { after_point_index: 1, lat: -32.0, lng: -62.4 }
        ]);
    });
});

describe('buildTripInfoPayload', () => {
    it('asks trip info to price the shaped route', () => {
        const points = [
            { name: 'Buenos Aires', location: { lat: -34.6, lng: -58.4 } },
            { name: '', location: null },
            { name: 'Córdoba', location: { lat: -31.42, lng: -64.18 } }
        ];
        const vias = [{ after_point_index: 0, lat: -33, lng: -60.6 }];

        expect(buildTripInfoPayload(points, vias, 1)).toEqual({
            points: [
                { lat: -34.6, lng: -58.4 },
                { lat: -31.42, lng: -64.18 }
            ],
            route_vias: vias,
            route_index: 1
        });
    });
});

describe('createRouteEditHistory', () => {
    const origin = { lat: -34.6, lng: -58.4 };
    const destination = { lat: -31.42, lng: -64.18 };
    const via = { lat: -33, lng: -60.6 };

    it('undoes and redoes one gesture, and a new gesture clears redo', () => {
        const history = createRouteEditHistory([origin, destination]);

        history.beginGesture();
        history.replaceWaypoints([origin, via, destination]);
        history.endGesture();

        expect(history.canUndo).toBe(true);
        expect(history.undo().map((point) => point.lat)).toEqual([
            origin.lat,
            destination.lat
        ]);
        expect(history.canRedo).toBe(true);
        expect(history.redo().map((point) => point.lat)).toEqual([
            origin.lat,
            via.lat,
            destination.lat
        ]);

        history.beginGesture();
        history.replaceWaypoints([origin, { lat: -32.5, lng: -61 }, destination]);
        history.endGesture();

        expect(history.canRedo).toBe(false);
    });

    it('removes an intermediate node and can undo that removal', () => {
        const history = createRouteEditHistory([origin, via, destination]);

        expect(history.removeAt(0)).toBeNull();
        expect(history.removeAt(2)).toBeNull();

        const removed = history.removeAt(1);
        expect(removed.map((point) => point.lat)).toEqual([
            origin.lat,
            destination.lat
        ]);
        expect(history.undo().map((point) => point.lat)).toEqual([
            origin.lat,
            via.lat,
            destination.lat
        ]);
    });

    it('resets to the named stops', () => {
        const history = createRouteEditHistory([origin, destination]);
        history.beginGesture();
        history.replaceWaypoints([origin, via, destination]);
        history.endGesture();

        const reset = history.reset([origin, destination]);

        expect(reset.map((point) => point.lat)).toEqual([
            origin.lat,
            destination.lat
        ]);
        expect(history.canUndo).toBe(false);
        expect(history.canRedo).toBe(false);
    });
});

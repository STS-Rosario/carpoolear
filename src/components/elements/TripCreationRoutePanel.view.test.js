import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const componentPath = path.resolve(__dirname, 'TripCreationRoutePanel.vue');
const componentSource = fs.readFileSync(componentPath, 'utf8');

describe('TripCreationRoutePanel.vue', () => {
    it('shows route details without a collapsible toggle', () => {
        expect(componentSource).toContain('tripCreationRouteDetails');
        expect(componentSource).not.toContain('collapse-toggle');
        expect(componentSource).not.toContain('v-show');
    });

    it('renders map when route points are available', () => {
        expect(componentSource).toContain('hasRoute');
        expect(componentSource).toContain('data-testid="trip-creation-route-map"');
        expect(componentSource).toContain('L.Routing.control');
    });

    it('enables OSRM route alternatives on the map', () => {
        expect(componentSource).toContain('showAlternatives: true');
        expect(componentSource).toContain('selectedRouteIndex');
        expect(componentSource).toContain('$emit(\'route-index-selected\'');
        expect(componentSource).toContain('routesfound');
    });

    it('fits the first calculated route and keeps that view while a via is dragged', () => {
        expect(componentSource).toContain('fitSelectedRoutes: false');
        expect(componentSource).not.toContain("fitSelectedRoutes: 'smart'");
        expect(componentSource).toContain('_fitRouteOnNextFound');
        expect(componentSource).toContain('fitLeafletMapToLatLngs');
        expect(componentSource).not.toContain('bindRoutingMapFitOnRoutesFound');
    });

    it('shows a hint when multiple routes are available', () => {
        expect(componentSource).toContain('hasMultipleRouteOptions');
        expect(componentSource).toContain('tripCreationRouteAlternativesHint');
    });

    it('lays out distance, duration and carbon stats on one horizontal row', () => {
        expect(componentSource).toContain('trip-creation-route-panel__stats');
    });

    it('lets the driver undo, redo, reset, and remove shaped-route nodes', () => {
        expect(componentSource).toContain('createRouteEditHistory');
        expect(componentSource).toContain('tripCreationRouteUndo');
        expect(componentSource).toContain('tripCreationRouteRedo');
        expect(componentSource).toContain('tripCreationRouteDragReset');
        expect(componentSource).toContain('fa-undo');
        expect(componentSource).toContain('fa-refresh');
        expect(componentSource).toContain('removeAt');
        expect(componentSource).toContain("$emit('route-vias-changed'");
        expect(componentSource).toContain('draggableWaypoints: true');
        expect(componentSource).toContain('addWaypoints: true');
    });
});

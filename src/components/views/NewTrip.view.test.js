import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'NewTrip.vue');
const wizardPath = path.resolve(__dirname, 'NewTripCreationWizard.vue');
const carStepPanelPath = path.resolve(
    __dirname,
    '../elements/TripCarStepPanel.vue'
);
const readSource = (filePath) =>
    fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
const viewSource = readSource(viewPath);
const wizardSource = readSource(wizardPath);
const carStepPanelSource = readSource(carStepPanelPath);
const contributionStepPanelSource = readSource(
    path.resolve(__dirname, '../elements/TripContributionStepPanel.vue')
);
const preferencesStepPanelSource = readSource(
    path.resolve(__dirname, '../elements/TripPreferencesStepPanel.vue')
);
const tripSeatsSource = readSource(
    path.resolve(__dirname, '../elements/TripSeats.vue')
);
const uiSource =
    viewSource +
    wizardSource +
    carStepPanelSource +
    contributionStepPanelSource +
    preferencesStepPanelSource +
    tripSeatsSource;

describe('NewTrip.vue page card shell', () => {
    it('wraps content in a white card with Crear/Editar viaje heading', () => {
        expect(viewSource).toContain('new-trip-page__card');
        expect(viewSource).toContain('new-trip-page__heading');
        expect(viewSource).toMatch(
            /new-trip-page__card[\s\S]*new-trip-page__heading[\s\S]*crearViaje/
        );
        expect(viewSource).toContain("$t('editarViaje')");
        expect(viewSource).toMatch(
            /id \|\| updatingTrip \? \$t\('editarViaje'\) : \$t\('crearViaje'\)/
        );
        expect(viewSource).not.toContain('title--desktop');
    });

    it('hides the Crear viaje heading on the success screen', () => {
        expect(viewSource).toMatch(
            /v-if="!showWizardSuccess"[\s\S]*?new-trip-page__heading|new-trip-page__heading[\s\S]*?v-if="!showWizardSuccess"/
        );
    });

    it('keeps wizard nav in document flow; return-trip CTA lives on the success screen', () => {
        expect(wizardSource).toContain('new-trip-wizard__nav');
        expect(wizardSource).not.toMatch(
            /\.new-trip-wizard__nav\s*\{[^}]*position:\s*fixed/s
        );
        expect(viewSource).toContain('TripCreationSuccess');
        expect(viewSource).not.toContain("$t('cargarViajeRegreso')");
    });
});

describe('NewTrip.vue negative contribution validation', () => {
    it('imports negative seat price helper and blocks negative values on save', () => {
        expect(viewSource).toMatch(/from '\.\.\/\.\.\/utils\/tripSeatPrice\.js'/);
        expect(viewSource).toContain('isNegativeSeatPriceInput');
        expect(viewSource).toContain("$t('contribucionPorPersonaNegativa')");
        expect(viewSource).toMatch(
            /if \(this\.trip\.is_passenger == 0 && this\.config\.module_seat_price_enabled\)[\s\S]*?isNegativeSeatPriceInput\(this\.price\)/s
        );
        expect(viewSource).toMatch(
            /isNegativeSeatPriceInput\([\s\S]*?this\.returnPrice[\s\S]*?contribucionPorPersonaNegativa/s
        );
    });

    it('validates negative contribution while typing for outbound and return trips', () => {
        expect(viewSource).toMatch(
            /validatePrice\(\)[\s\S]*?isNegativeSeatPriceInput\(this\.price\)/s
        );
        expect(viewSource).toMatch(
            /validateReturnPrice\(\)[\s\S]*?isNegativeSeatPriceInput\(this\.returnPrice\)/s
        );
    });

    it('sets min zero on contribution inputs', () => {
        expect(contributionStepPanelSource).toMatch(/min="0"/);
        expect(contributionStepPanelSource).toMatch(
            /<input[\s\S]*?type="number"[\s\S]*?min="0"/
        );
    });
});

describe('NewTrip.vue max contribution validation timing', () => {
    it('hides the max contribution warning while typing once the amount is within the cap', () => {
        expect(viewSource).toContain('resolveLiveContributionPriceError');
        expect(viewSource).toMatch(
            /validatePrice\(\)[\s\S]*?resolveLiveContributionPriceError/s
        );
        expect(viewSource).toMatch(
            /validateReturnPrice\(\)[\s\S]*?resolveLiveContributionPriceError/s
        );
        expect(viewSource).not.toMatch(
            /validatePrice\(\)[\s\S]*?this\.priceError\.message ===\s*\n\s*this\.getMaxContributionExceededMessage/s
        );
    });

    it('defers max contribution checks until trip-info cap is available', () => {
        expect(viewSource).toContain("from '../../utils/tripMaxPriceValidation.js'");
        expect(viewSource).toContain('exceedsMaximumSeatPrice');
        expect(viewSource).toMatch(
            /validatePrice\(\)[\s\S]*?maximumTripPriceCents:\s*this\.maximum_trip_price_cents/s
        );
        expect(viewSource).toMatch(
            /validateReturnPrice\(\)[\s\S]*?maximumTripPriceCents:\s*this\.maximum_return_trip_price_cents/s
        );
        expect(viewSource).not.toMatch(
            /this\.calcRoute\(type\);\s*\n\s*this\.recalculateRecommendedPrice\(\);/
        );
    });
});

describe('NewTrip.vue seat price API mapping', () => {
    it('imports seat price helpers for voluntary -1 sentinel', () => {
        expect(viewSource).toMatch(/from '\.\.\/\.\.\/utils\/tripSeatPrice\.js'/);
        expect(viewSource).toContain('seatPriceCentsForApi');
        expect(viewSource).toContain('priceInputNumberFromStoredSeatPriceCents');
    });
});

describe('NewTrip.vue trip car selection', () => {
    it('restores and saves car_id when editing a driver trip', () => {
        expect(viewSource).toContain('restoreSelectedCarIdFromTrip');
        expect(viewSource).toContain('resolveTripCarId(this.cars, this.selectedCarId)');
        expect(viewSource).toMatch(
            /else\s*\{[\s\S]*?let trip = this\.getSaveInfo\(this, this\.estimatedTimeString\)/s
        );
    });
});

describe('NewTrip.vue autoaccept friends requests', () => {
    it('defaults autoaccept friends requests to checked on new trips', () => {
        expect(uiSource).toContain("$t('tripPrefFriendsTitle')");
        expect(uiSource).toContain('autoaccept_friends_requests');
        expect(viewSource).toMatch(/autoaccept_friends_requests:\s*true/);
        expect(preferencesStepPanelSource).toContain('update:autoacceptFriends');
    });

    it('includes autoaccept_friends_requests in create payload normalization', () => {
        expect(viewSource).toMatch(
            /normalizeAllowFlagsForApi\(trip\)[\s\S]*?autoaccept_friends_requests/s
        );
    });
});

describe('NewTrip.vue punto partida and punto llegada', () => {
    it('shows required point detail inputs after origin and destination are selected', () => {
        expect(viewSource).toContain("from '../../utils/tripPointDetailValidation.js'");
        expect(viewSource).toContain('TripPointDetailFields');
        expect(viewSource).toContain('applyTripPointDetailValidation');
        expect(viewSource).toMatch(
            /validate\(\)[\s\S]*?applyTripPointDetailValidation\(/s
        );
        expect(viewSource).toContain('punto_partida');
        expect(viewSource).toContain('punto_llegada');
        expect(viewSource).toContain('puntoPartidaError');
        expect(viewSource).toContain('puntoLlegadaError');
    });

    it('restores punto partida and punto llegada when loading a trip for edit', () => {
        expect(viewSource).toContain("from '../../utils/tripPointDetailPrefill.js'");
        expect(viewSource).toContain('restoreTripPointDetailsFromTrip');
        expect(viewSource).toMatch(
            /restoreData\(trip\)[\s\S]*?restoreTripPointDetailsFromTrip\(this\.trip, trip\)/s
        );
    });

    it('prefills inverted punto details on return trips from outbound values', () => {
        expect(viewSource).toContain('syncReturnTripPointDetailsFromOutbound');
        expect(viewSource).toMatch(
            /showReturnTrip\(value\)[\s\S]*?syncReturnTripPointDetailsFromOutbound\([\s\S]*?this\.trip,[\s\S]*?this\.otherTrip\.trip/s
        );
        expect(viewSource).toMatch(
            /getPlace\(i, data, type\)[\s\S]*?syncReturnTripPointDetailsFromOutbound\([\s\S]*?this\.trip,[\s\S]*?this\.otherTrip\.trip/s
        );
    });
});

describe('NewTrip.vue rear seat comfort preference', () => {
    it('shows comfort section after seats with unchecked checkbox for drivers', () => {
        expect(uiSource).toContain("$t('atrasViajanSolo2Personas')");
        expect(uiSource).toContain('trip-comfort-preference');
        expect(uiSource).toContain('onOutboundRearMaxTwoChange');
        expect(viewSource).toMatch(/rear_max_two_passengers:\s*false/);
    });

    it('normalizes rear seat preference for API and supports return trips', () => {
        expect(viewSource).toMatch(
            /normalizeAllowFlagsForApi\(trip\)[\s\S]*?trip\.rear_max_two_passengers = trip\.rear_max_two_passengers \? 1 : 0/s
        );
        expect(viewSource).toMatch(/otherTrip\.trip\.rear_max_two_passengers/);
    });

    it('recalculates recommended price from comfort preference, not seat count', () => {
        expect(viewSource).toMatch(/from '\.\.\/\.\.\/utils\/tripPriceOccupants\.js'/);
        expect(viewSource).toContain('seatPriceCentsFromTripPriceCents');
        expect(viewSource).toMatch(
            /recalculateRecommendedPrice\(\)[\s\S]*?seatPriceCentsFromTripPriceCents\([\s\S]*?this\.trip\.rear_max_two_passengers/s
        );
        expect(viewSource).toMatch(
            /recalculateRecommendedReturnPrice\(\)[\s\S]*?seatPriceCentsFromTripPriceCents\([\s\S]*?this\.otherTrip\.trip\.rear_max_two_passengers/s
        );
        expect(viewSource).toMatch(
            /'trip\.rear_max_two_passengers':\s*function[\s\S]*?recalculateRecommendedPrice\(\)/s
        );
        const recalculateRecommendedPriceBody = viewSource.match(
            /recalculateRecommendedPrice\(\)\s*\{[\s\S]*?validatePrice\(\);\s*\}/
        );
        expect(recalculateRecommendedPriceBody).toBeTruthy();
        expect(recalculateRecommendedPriceBody[0]).not.toContain(
            'this.trip.total_seats + 1'
        );
    });

    it('blocks rear max two with 4 seats and shows validation message', () => {
        expect(viewSource).toMatch(/from '\.\.\/\.\.\/utils\/tripRearComfortSeats\.js'/);
        expect(viewSource).toContain('isRearMaxTwoCompatibleWithSeats');
        expect(viewSource).toContain('onOutboundRearMaxTwoChange');
        expect(viewSource).toContain('onReturnRearMaxTwoChange');
        expect(viewSource).toContain('onOutboundSeatRadioAttempt');
        expect(viewSource).toContain('onReturnSeatRadioAttempt');
        expect(viewSource).toContain('guardTotalSeatsAgainstRearComfortConflict');
        expect(viewSource).toContain("$t('rearMaxTwoRequiresThreeOrFewerSeats')");
        expect(viewSource).toMatch(/from '\.\.\/Modal'/);
        expect(viewSource).toContain('showRearMaxTwoSeatsConflictModal');
        expect(viewSource).toMatch(
            /showRearMaxTwoSeatsConflictMessage\(\)\s*\{[\s\S]*?this\.showRearMaxTwoSeatsConflictModal = true/s
        );
        expect(viewSource).toMatch(
            /name="newtrip-rear-comfort-seats-conflict"[\s\S]*?@close="closeRearMaxTwoSeatsConflictModal"/s
        );
        expect(viewSource).not.toContain('dialogs.alert');
        expect(uiSource).toContain('onOutboundRearMaxTwoChange');
        expect(viewSource).toContain('onReturnRearMaxTwoChange');
    });

    it('keeps seat selection guarded when rear max two conflicts with four seats', () => {
        expect(viewSource).toContain('onOutboundSeatRadioAttempt');
        expect(viewSource).toContain('onReturnSeatRadioAttempt');
        expect(viewSource).toMatch(
            /onOutboundSeatRadioAttempt\([\s\S]*?shouldBlockSeatSelection\([\s\S]*?event\.preventDefault\(\)/s
        );
        expect(viewSource).toMatch(
            /'trip\.total_seats':\s*function\s*\(newValue,\s*oldValue\)[\s\S]*?guardTotalSeatsAgainstRearComfortConflict/s
        );
        expect(viewSource).toContain('outboundSeatsRadioRevision');
        expect(viewSource).toContain('returnSeatsRadioRevision');
    });
});

describe('NewTrip.vue trip cars editor modal', () => {
    it('opens in-page cars editor instead of navigating to profile settings', () => {
        expect(carStepPanelSource).toContain("$t('tripCreationAddVehicle')");
        expect(carStepPanelSource).toContain("$emit('edit-cars')");
        expect(wizardSource).toContain('@edit-cars="form.openTripCarsModal"');
        expect(uiSource).not.toContain("$t('agregarNuevoAutoEnPerfil')");
        expect(viewSource).toContain('TripCarsModal');
        expect(viewSource).toContain('showTripCarsModal');
        expect(viewSource).toContain('openTripCarsModal');
        expect(wizardSource).toContain('TripCarStepPanel');
        expect(uiSource).not.toMatch(
            /trip-car-selection[\s\S]*router-link[\s\S]*profile_cars/s
        );
    });

    it('opens cars editor modal when driver has no plate instead of leaving create trip', () => {
        expect(viewSource).toMatch(
            /!hasDriverPlate\(this\.cars\)[\s\S]*?showTripCarsModal = true/s
        );
        expect(viewSource).not.toMatch(
            /!hasDriverPlate\(this\.cars\)[\s\S]*?name:\s*'profile_cars'/s
        );
    });
});

describe('NewTrip.vue trip creation template snapshot', () => {
    it('passes a creation snapshot to the success screen for template saving', () => {
        expect(viewSource).toContain(':creation-snapshot="creationSnapshot"');
        expect(viewSource).toContain(
            ':has-complimentary-sellado="selladoComplimentary"'
        );
        expect(viewSource).toContain('creationSnapshot: null');
        expect(viewSource).toMatch(
            /createTrip\(trip\)[\s\S]*?this\.creationSnapshot = buildOutboundTripCreationSnapshot\(this\)/s
        );
    });

    it('clears the draft when leaving after a successful trip creation', () => {
        expect(viewSource).toContain(':draft-saving-enabled="!showWizardSuccess"');
        expect(viewSource).toContain(':key="tripCreationWizardKey"');
        expect(viewSource).toContain('resetTripCreationForm');
        expect(viewSource).toContain('applyTripCreationFormReset');
        expect(viewSource).toContain('finalizeTripCreationSuccess');
        expect(viewSource).toMatch(
            /finalizeTripCreationSuccess\([\s\S]*cancelDraftSave[\s\S]*showWizardSuccess = true[\s\S]*clearTripCreationDraft/
        );
        expect(viewSource).toMatch(
            /resetTripCreationForm\([\s\S]*clearTripCreationDraft/
        );

        const leaveGuard = viewSource.match(
            /beforeRouteLeave\s*\([\s\S]*?\n\s*\},/
        )?.[0];
        expect(leaveGuard).toBeTruthy();
        expect(leaveGuard).toContain('showWizardSuccess');
        expect(leaveGuard).toContain('clearTripCreationDraft');
        // Remounting the wizard here syncs ?step=1 and races Ver viaje -> detail.
        expect(leaveGuard).not.toContain('this.resetTripCreationForm');

        expect(viewSource).toMatch(
            /beforeRouteUpdate\([\s\S]*showWizardSuccess[\s\S]*resetTripCreationForm\(\)/
        );
    });

    it('refreshes saved templates whenever the create page is accessed', () => {
        expect(viewSource).toContain('ref="tripCreationWizard"');
        expect(viewSource).toContain('refreshTripCreationTemplates');
        expect(viewSource).toContain(
            'this.$refs.tripCreationWizard?.refreshAvailableTemplates?.()'
        );
        expect(viewSource).toMatch(/activated\(\)[\s\S]*refreshTripCreationTemplates\(\)/);
    });
});

describe('NewTrip.vue incomplete car completion', () => {
    it('blocks driver trip save when selected car lacks marca and modelo', () => {
        expect(viewSource).toContain('CompleteCarModal');
        expect(viewSource).toContain('isCarComplete');
        expect(viewSource).toContain('showCompleteCarModal');
        expect(viewSource).toContain('carToComplete');
        expect(viewSource).toMatch(
            /resolveDriverCarForTrip\(\)[\s\S]*?!isCarComplete\(tripCar\)[\s\S]*?showCompleteCarModal = true/s
        );
    });

    it('shows the fuel-only modal when the car is complete except for fuel', () => {
        expect(viewSource).toContain('CompleteCarFuelModal');
        expect(viewSource).toContain('carNeedsFuelProfile');
        expect(viewSource).toContain('showCompleteCarFuelModal');
        expect(viewSource).toMatch(
            /<CompleteCarFuelModal[\s\S]*?:visible="showCompleteCarFuelModal"[\s\S]*?:car="carToComplete"[\s\S]*?@saved="onCarFuelSaved"/s
        );
        expect(viewSource).toMatch(
            /if \(requiresDriverPlate\(this\.trip\)\) \{[\s\S]*?const tripCar = this\.resolveDriverCarForTrip\(\);[\s\S]*?carNeedsFuelProfile\(tripCar\)[\s\S]*?this\.showCompleteCarFuelModal = true;[\s\S]*?return;[\s\S]*?!isCarComplete\(tripCar\)[\s\S]*?this\.showCompleteCarModal = true;/s
        );
    });

    it('recalculates contribution after fuel modal saves and resumes pending save', () => {
        expect(viewSource).toMatch(
            /async onCarFuelSaved\(\)[\s\S]*?showCompleteCarFuelModal = false[\s\S]*?await this\.carIndex\(\)[\s\S]*?this\.calcRoute\('trip'\)[\s\S]*?pendingSaveAfterFuel[\s\S]*?this\.save\(\)/s
        );
        expect(viewSource).toMatch(
            /carNeedsFuelProfile\(tripCar\)[\s\S]*?pendingSaveAfterFuel = true[\s\S]*?showCompleteCarFuelModal = true/s
        );
    });

    it('sends selected car_id on trip-info so contribution uses fuel profile', () => {
        expect(viewSource).toMatch(
            /calcRoute\(type\)[\s\S]*?let data = \{[\s\S]*?points:[\s\S]*?\}[\s\S]*?car_id/s
        );
        expect(viewSource).toMatch(
            /selectedCarId[\s\S]*?handler[\s\S]*?calcRoute\('trip'\)|selectedCarId\(\)[\s\S]*?calcRoute\('trip'\)/
        );
    });

    it('renders CompleteCarModal with catalog comboboxes for legacy cars', () => {
        expect(viewSource).toMatch(
            /<CompleteCarModal[\s\S]*?:visible="showCompleteCarModal"/s
        );
    });

    it('only asks to complete car info when creating a driver trip, not a passenger trip', () => {
        expect(viewSource).toMatch(
            /if \(requiresDriverPlate\(this\.trip\)\) \{[\s\S]*?const tripCar = this\.resolveDriverCarForTrip\(\);[\s\S]*?!isCarComplete\(tripCar\)[\s\S]*?this\.showCompleteCarModal = true;/s
        );
    });

    it('strips empty stops before save without calling trip-info via calcRoute', () => {
        expect(viewSource).toMatch(
            /async save\(\)[\s\S]*?this\.removeEmptyIntermediatePoints\(\);/
        );
        expect(viewSource).toMatch(
            /removeEmptyIntermediatePoints\(\)\s*\{[\s\S]*?this\.points = removeEmptyIntermediatePoints\(this\.points\);[\s\S]*?\}/
        );
        const methodMatch = viewSource.match(
            /removeEmptyIntermediatePoints\(\)\s*\{[\s\S]*?\n\s{8}\}/
        );
        expect(methodMatch?.[0] || '').not.toContain('calcRoute');
    });

    it('shows a dialog when save stops because no car was selected', () => {
        expect(viewSource).toMatch(
            /carSelectionError\.message = this\.\$t\('seleccionaAuto'\);[\s\S]*?dialogs\.message\(this\.\$t\('seleccionaAuto'\)/
        );
    });
});

describe('NewTrip.vue contribution pricing breakdown', () => {
    it('stores trip-info pricing breakdown and passes occupants into the contribution step', () => {
        expect(viewSource).toContain('pricing_breakdown');
        expect(viewSource).toContain('applyTripInfoDataForRouteIndex');
        expect(viewSource).toContain('withOccupants');
        expect(viewSource).toContain('contributionPricingBreakdown');
        expect(wizardSource).toContain(':pricing-breakdown=');
        expect(wizardSource).toContain('form.contributionPricingBreakdown');
        expect(viewSource).toContain('selectedCarFuelProfile');
        expect(wizardSource).toContain(
            ':fuel-profile="form.selectedCarFuelProfile"'
        );
        expect(wizardSource).toContain(':config="form.config"');
        expect(wizardSource).toContain(':show-un-litro-card="form.showUnLitroCard"');
        expect(wizardSource).toContain(':sellado-charged="form.selladoCharged"');
        expect(wizardSource).toContain(':sellado-bonificado="form.selladoBonificado"');
        expect(wizardSource).toContain(':remaining-free-trips="form.remainingFreeTrips"');
        expect(viewSource).toContain('applySelladoChargeToBreakdown');
        expect(viewSource).toContain('shouldChargeSellado');
        expect(viewSource).toContain('shouldShowUnLitroCard');
        expect(viewSource).toContain('shouldShowSelladoBonificadoCard');
        expect(viewSource).toContain('isOverSelladoFreeLimit');
        expect(viewSource).toContain('selladoQuotaLoaded');
        expect(viewSource).toContain('selladoCharged');
        expect(viewSource).toContain('selladoBonificado');
        expect(viewSource).toContain('showUnLitroCard');
        expect(viewSource).not.toContain('alert-sellado-viaje');
        expect(viewSource).not.toContain('mensajeContandoSobreSelladoViaje');
        expect(viewSource).toMatch(
            /contribucionRecomendadaCardDescripcionText\(\)[\s\S]*this\.selladoCharged[\s\S]*contribucionRecomendadaCardDescripcionConSellado/
        );
        expect(viewSource).toMatch(
            /contribucionPorPersonaTooltipText\(\)[\s\S]*this\.selladoCharged[\s\S]*contribucionPorPersonaTooltipConSellado/
        );
    });

    it('waives Un litro with complimentary copy when empty-trip credit applies', () => {
        expect(viewSource).toContain('has_complimentary_sellado');
        expect(viewSource).toContain('shouldShowSelladoComplimentaryCard');
        expect(viewSource).toContain('selladoComplimentary');
        expect(viewSource).toContain('hasComplimentarySellado');
        expect(wizardSource).toContain(':sellado-complimentary="form.selladoComplimentary"');
        expect(viewSource).toMatch(
            /finalizeTripCreationSuccess\([\s\S]*loadSelladoViaje/
        );
        expect(
            (wizardSource.match(/:sellado-bonificado="form.selladoBonificado"/g) || [])
                .length
        ).toBe(2);
    });

    it('keeps route_needs_payment from the latest trip-info response when the route is edited', () => {
        expect(viewSource).toContain('tripInfoRequestId');
        expect(viewSource).toMatch(
            /requestId !== this\.tripInfoRequestId/
        );
        expect(viewSource).toContain('applyTripInfoDataForRouteIndex');
        expect(viewSource).toMatch(
            /loadSelladoViaje[\s\S]*selladoQuotaLoaded\s*=\s*true/
        );
    });
});

describe('NewTrip.vue Club Carpoolear status refresh', () => {
    it('refetches user and sellado quota when the tab becomes visible again', () => {
        expect(viewSource).toContain('createVisibleTabRefreshHandler');
        expect(viewSource).toContain('refreshClubCarpoolearStatus');
        expect(viewSource).toMatch(
            /document\.addEventListener\(\s*['"]visibilitychange['"]/
        );
        expect(viewSource).toMatch(
            /refreshClubCarpoolearStatus[\s\S]*fetchUser[\s\S]*loadSelladoViaje/
        );
    });
});

describe('NewTrip.vue route alternatives', () => {
    it('requests trip-info with route_index and applies selected option metrics', () => {
        expect(viewSource).toContain('selectedRouteIndex');
        expect(viewSource).toContain('routeOptions');
        expect(viewSource).toContain('selected_route_index');
        expect(viewSource).toMatch(/data\.route_index = this\.selectedRouteIndex/);
        expect(viewSource).toContain('applyTripInfoDataForRouteIndex');
        expect(viewSource).toContain('onRouteIndexSelected');
    });

    it('resets selected route index when waypoints change', () => {
        expect(viewSource).toMatch(
            /getPlace\([\s\S]*this\.selectedRouteIndex = 0/
        );
        expect(viewSource).toMatch(
            /resetPoints\([\s\S]*this\.selectedRouteIndex = 0/
        );
    });

    it('restores selected_route_index when editing an existing trip', () => {
        expect(viewSource).toMatch(
            /restoreData\([\s\S]*trip\.selected_route_index/
        );
    });
});

describe('NewTrip.vue no-deposit commitment', () => {
    it('defaults the no-deposit checkbox to unchecked', () => {
        expect(viewSource).toMatch(/no_cobrar_sena:\s*false/);
    });
});

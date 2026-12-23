import dayjs from '../dayjs';
import { activeCarsWithPlate, resolveTripCarId } from './userCars.js';
import { getIntermediatePoints } from './tripCreationPoints.js';
import { isTripPointDetailEmpty } from './tripPointDetailValidation.js';
import {
    isNegativeSeatPriceUnits,
    parseSeatPriceInput
} from './tripSeatPrice.js';
import { exceedsMaximumSeatPrice } from './tripMaxPriceValidation.js';
import { resolveMaximumSeatPriceCentsForComfort } from './tripMaximumSeatPriceForSave.js';
import { resolveTripPriceCentsForLegalCap } from './tripPriceLegalCap.js';
import { hasTooManyForeignTripEndpoints } from './tripForeignEndpointsValidation.js';

export const STEP = {
    ROLE: 1,
    ORIGIN: 2,
    DESTINATION: 3,
    STOPS: 4,
    SCHEDULE: 5,
    CAR: 6,
    SEATS: 7,
    CONTRIBUTION: 8,
    DESCRIPTION: 9,
    LAST_DETAILS: 10
};

export const ALL_WIZARD_STEPS = [
    STEP.ROLE,
    STEP.ORIGIN,
    STEP.DESTINATION,
    STEP.STOPS,
    STEP.SCHEDULE,
    STEP.CAR,
    STEP.SEATS,
    STEP.CONTRIBUTION,
    STEP.DESCRIPTION,
    STEP.LAST_DETAILS
];

const DRIVER_STEPS = ALL_WIZARD_STEPS;

// A passenger requests a single seat for themselves, so the seat count step
// is skipped along with car and contribution. They still write a description;
// the trip preferences shown on that step belong to whoever drives and are
// hidden for passengers by the wizard.
const PASSENGER_STEPS = [
    STEP.ROLE,
    STEP.ORIGIN,
    STEP.DESTINATION,
    STEP.STOPS,
    STEP.SCHEDULE,
    STEP.DESCRIPTION,
    STEP.LAST_DETAILS
];

export const DEFAULT_DRIVER_TOTAL_SEATS = 2;
export const PASSENGER_TOTAL_SEATS = 1;

const STEP_LABEL_KEYS = {
    [STEP.ROLE]: 'tripCreationStepLabelRole',
    [STEP.ORIGIN]: 'tripCreationStepLabelOrigin',
    [STEP.DESTINATION]: 'tripCreationStepLabelDestination',
    [STEP.STOPS]: 'tripCreationStepLabelStops',
    [STEP.SCHEDULE]: 'tripCreationStepLabelSchedule',
    [STEP.CAR]: 'tripCreationStepLabelCar',
    [STEP.SEATS]: 'tripCreationStepLabelSeats',
    [STEP.CONTRIBUTION]: 'tripCreationStepLabelContribution',
    [STEP.DESCRIPTION]: 'tripCreationStepLabelDescription',
    [STEP.LAST_DETAILS]: 'tripCreationStepLabelLastDetails'
};

// Passengers only write a description on that step (no preferences).
const PASSENGER_STEP_LABEL_KEYS = {
    [STEP.DESCRIPTION]: 'tripCreationStepLabelDescriptionPassenger'
};

export function getTripCreationStepLabelKey(step, isPassenger = false) {
    if (isPassenger && PASSENGER_STEP_LABEL_KEYS[step]) {
        return PASSENGER_STEP_LABEL_KEYS[step];
    }
    return STEP_LABEL_KEYS[step] || '';
}

export function getVisibleSteps(isPassenger) {
    return isPassenger ? [...PASSENGER_STEPS] : [...DRIVER_STEPS];
}

export function isCarStep(step) {
    return step === STEP.CAR;
}

export function isStepDisabledForPassenger(step, isPassenger) {
    return (
        isPassenger &&
        (step === STEP.CAR ||
            step === STEP.SEATS ||
            step === STEP.CONTRIBUTION)
    );
}

/**
 * Maps a step the current role cannot see (e.g. a passenger draft saved on
 * the seats step, or a deep link into contribution with seat price off) to
 * the next step that role can see, falling back to the last one.
 */
export function resolveVisibleStep(step, isPassenger, options = {}) {
    const steps = getLinearSteps(isPassenger, {
        wantsIntermediateStops: true,
        seatPriceEnabled: options.seatPriceEnabled ?? true
    });
    if (steps.includes(step)) {
        return step;
    }
    const next = steps.find((visibleStep) => visibleStep > step);
    return next != null ? next : steps[steps.length - 1];
}

/**
 * Seats and navigation after the role cards toggle driver/passenger.
 * Passengers always request one seat; going back to driver restores the
 * seats they had picked as a driver (or the driver default) and, since the
 * passenger flow never showed car/seats/contribution, caps how far ahead
 * they can jump so Siguiente walks them through those steps again.
 */
export function getRoleSwitchState({
    toPassenger,
    totalSeats,
    driverTotalSeats = null,
    maxVisitedStep
}) {
    if (toPassenger) {
        return {
            totalSeats: PASSENGER_TOTAL_SEATS,
            driverTotalSeats: totalSeats,
            maxVisitedStep
        };
    }
    return {
        totalSeats: driverTotalSeats ?? DEFAULT_DRIVER_TOTAL_SEATS,
        driverTotalSeats: null,
        maxVisitedStep: Math.min(maxVisitedStep, STEP.SCHEDULE)
    };
}

function getNavigationOptions(options = {}) {
    return {
        wantsIntermediateStops: Boolean(options.wantsIntermediateStops),
        seatPriceEnabled: Boolean(options.seatPriceEnabled)
    };
}

function getLinearSteps(isPassenger, options = {}) {
    const { wantsIntermediateStops, seatPriceEnabled } =
        getNavigationOptions(options);
    let steps = getVisibleSteps(isPassenger);

    if (!wantsIntermediateStops) {
        steps = steps.filter((step) => step !== STEP.STOPS);
    }

    if (!seatPriceEnabled) {
        steps = steps.filter((step) => step !== STEP.CONTRIBUTION);
    }

    return steps;
}

export function getNextStep(currentStep, isPassenger, options = {}) {
    const steps = getLinearSteps(isPassenger, options);
    const index = steps.indexOf(currentStep);
    if (index === -1 || index >= steps.length - 1) {
        return null;
    }
    return steps[index + 1];
}

export function getPreviousStep(currentStep, isPassenger, options = {}) {
    const steps = getLinearSteps(isPassenger, options);
    const index = steps.indexOf(currentStep);
    if (index <= 0) {
        return null;
    }
    return steps[index - 1];
}

export function canNavigateToStep(targetStep, maxVisitedStep, isPassenger) {
    if (isStepDisabledForPassenger(targetStep, isPassenger)) {
        return false;
    }

    if (
        targetStep === STEP.STOPS &&
        maxVisitedStep >= STEP.DESTINATION
    ) {
        return true;
    }

    return targetStep <= maxVisitedStep;
}

function lastPoint(points) {
    if (!Array.isArray(points) || points.length === 0) {
        return null;
    }
    return points[points.length - 1];
}

export function validateStep(step, context = {}) {
    switch (step) {
    case STEP.ROLE:
        return { valid: true, errors: {} };
    case STEP.ORIGIN:
        return validateOrigin(context);
    case STEP.DESTINATION:
        return validateDestination(context);
    case STEP.STOPS:
        return validateStops(context);
    case STEP.SCHEDULE:
        return validateSchedule(context);
    case STEP.CAR:
        return validateCar(context);
    case STEP.SEATS:
        return validateSeats(context);
    case STEP.CONTRIBUTION:
        return validateContribution(context);
    case STEP.DESCRIPTION:
        return validateDescription(context);
    case STEP.LAST_DETAILS:
        return validateLastDetails(context);
    default:
        return { valid: true, errors: {} };
    }
}

function validateOrigin({ points = [], puntoPartida = '' }) {
    const origin = points[0];
    if (!origin || !origin.json) {
        return {
            valid: false,
            errors: { origin: 'localidadValida' }
        };
    }

    if (isTripPointDetailEmpty(puntoPartida)) {
        return {
            valid: false,
            errors: { puntoPartida: 'puntoPartidaRequerido' }
        };
    }

    return { valid: true, errors: {} };
}

function validateDestination({
    points = [],
    puntoLlegada = '',
    osmCountry = 'ARG',
    allowForeignPoints = false
}) {
    const destination = lastPoint(points);
    if (!destination || !destination.json) {
        return { valid: false, errors: { destination: 'localidadValida' } };
    }

    const origin = points[0];
    if (origin && origin.json && origin.name === destination.name) {
        return { valid: false, errors: { destination: 'origenDestinoDistintos' } };
    }

    if (
        allowForeignPoints &&
        hasTooManyForeignTripEndpoints(points, osmCountry)
    ) {
        return {
            valid: false,
            errors: { destination: 'origenDestinoArgentina' }
        };
    }

    if (isTripPointDetailEmpty(puntoLlegada)) {
        return {
            valid: false,
            errors: { puntoLlegada: 'puntoLlegadaRequerido' }
        };
    }

    return { valid: true, errors: {} };
}

function validateStops({ points = [] }) {
    const intermediates = getIntermediatePoints(points);
    const invalid = intermediates.find(
        (point) => point.name && !point.json
    );

    return {
        valid: !invalid,
        errors: invalid ? { stops: 'localidadValida' } : {}
    };
}

function validateSchedule({
    useWeeklySchedule = false,
    weeklySchedule = 0,
    weeklyScheduleTime = '',
    dateAnswer = '',
    time = ''
}) {
    if (useWeeklySchedule) {
        const hasDays = Number(weeklySchedule) > 0;
        const hasTime = weeklyScheduleTime && dayjs(weeklyScheduleTime, 'HH:mm').isValid();
        const valid = hasDays && hasTime;
        return {
            valid,
            errors: valid
                ? {}
                : {
                    schedule: hasDays ? 'noHorarioValido' : 'faltaFechaOProgramaSemanal'
                }
        };
    }

    const hasDate = dateAnswer && dayjs(dateAnswer).isValid();
    const hasTime = time && dayjs(time, 'HH:mm').isValid();
    if (!hasDate || !hasTime) {
        return {
            valid: false,
            errors: {
                schedule: !hasDate ? 'faltaFecha' : 'noHorarioValido'
            }
        };
    }

    if (dayjs(dateAnswer).format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD')) {
        if (dayjs(time, 'HH:mm').format('HH:mm') < dayjs().format('HH:mm')) {
            return { valid: false, errors: { schedule: 'viajesPasado' } };
        }
    }

    return { valid: true, errors: {} };
}

function validateCar({
    isPassenger = false,
    cars = [],
    selectedCarId = null,
    seatLayoutCapacity = null
}) {
    if (isPassenger) {
        return { valid: true, errors: {} };
    }

    const withPlate = activeCarsWithPlate(cars);
    if (withPlate.length === 0) {
        return { valid: false, errors: { car: 'olvidastePatente' } };
    }

    const resolved = resolveTripCarId(cars, selectedCarId);
    if (resolved == null || resolved === undefined) {
        return { valid: false, errors: { car: 'elegiPatente' } };
    }

    if (
        Number(seatLayoutCapacity) !== 4 &&
        Number(seatLayoutCapacity) !== 5
    ) {
        return { valid: false, errors: { seatLayout: 'tripSeatLayoutRequired' } };
    }

    return { valid: true, errors: {} };
}

function validateSeats({ isPassenger = false, totalSeats = 0, passengers = 0 }) {
    if (isPassenger) {
        return { valid: true, errors: {} };
    }

    if (Number(totalSeats) < 1) {
        return { valid: false, errors: { seats: 'lugaresDisponibles' } };
    }

    if (Number(totalSeats) < Number(passengers)) {
        return { valid: false, errors: { seats: 'pasajerosSubidos' } };
    }

    return { valid: true, errors: {} };
}

function validateContribution({
    isPassenger = false,
    seatPriceEnabled = false,
    maxPriceEnabled = false,
    price = '',
    maximumSeatPriceCents = 0,
    maximumTripPriceCents = 0,
    recommendedTripPriceCents = 0,
    rearMaxTwoPassengers,
    totalSeats = null,
    noCobrarSena = false,
    noLucrar = false
}) {
    if (isPassenger || !seatPriceEnabled) {
        return { valid: true, errors: {} };
    }

    const seatP = parseSeatPriceInput(price);
    if (seatP === null) {
        return {
            valid: false,
            errors: { price: 'contribucionPorPersonaRequerida' }
        };
    }
    if (isNegativeSeatPriceUnits(seatP)) {
        return {
            valid: false,
            errors: { price: 'contribucionPorPersonaNegativa' }
        };
    }
    const tripPriceCentsForCap = resolveTripPriceCentsForLegalCap({
        maximumTripPriceCents,
        recommendedTripPriceCents
    });
    const effectiveMaximumSeatPriceCents =
        maxPriceEnabled &&
        tripPriceCentsForCap > 0 &&
        typeof rearMaxTwoPassengers !== 'undefined'
            ? resolveMaximumSeatPriceCentsForComfort({
                maximumTripPriceCents,
                recommendedTripPriceCents,
                rearMaxTwoPassengers,
                totalSeats,
                maxPriceEnabled
            })
            : maximumSeatPriceCents;

    if (
        maxPriceEnabled &&
        exceedsMaximumSeatPrice({
            seatPriceUnits: seatP,
            maximumSeatPriceCents: effectiveMaximumSeatPriceCents,
            maximumTripPriceCents,
            recommendedTripPriceCents
        })
    ) {
        return {
            valid: false,
            errors: { price: 'precioMaximoExcedido' }
        };
    }

    if (!noCobrarSena) {
        return {
            valid: false,
            errors: { noCobrarSena: 'teComprometesANoCobrarSena' }
        };
    }

    if (!noLucrar) {
        return {
            valid: false,
            errors: { noLucrar: 'teComprometesANoLucrar' }
        };
    }

    return { valid: true, errors: {} };
}

function validateDescription({ description = '' }) {
    const valid = String(description).trim().length > 0;
    return {
        valid,
        errors: valid ? {} : { description: 'olvidasteDescripcion' }
    };
}

function validateLastDetails({
    isPassenger = false,
    noLucrar = false,
    seatPriceEnabled = true
}) {
    if (isPassenger || seatPriceEnabled) {
        return { valid: true, errors: {} };
    }

    const valid = Boolean(noLucrar);
    return {
        valid,
        errors: valid ? {} : { lastDetails: 'teComprometesANoLucrar' }
    };
}

import { describe, expect, it } from 'vitest';
import dayjs from '../dayjs';
import {
    estimatedTimeToMinutes,
    getRatingAvailableAt,
    getTripDestinationCity,
    getTripLocationLabels,
    getTripRouteStopRows,
    isRatingAvailable,
    isWithinOngoingTripWindow,
    canStartSharing,
    isLiveLocationParticipant,
    shouldShowLiveLocationShare,
    shouldShowLiveLocationShareWithGps
} from './ongoingTrip.js';

describe('ongoingTrip estimatedTimeToMinutes', () => {
    it('parses HH:mm estimated time into minutes', () => {
        expect(estimatedTimeToMinutes('04:02')).toBe(242);
        expect(estimatedTimeToMinutes('01:30')).toBe(90);
    });

    it('returns zero when estimated time is missing', () => {
        expect(estimatedTimeToMinutes(null)).toBe(0);
        expect(estimatedTimeToMinutes('')).toBe(0);
    });
});

describe('ongoingTrip isWithinOngoingTripWindow', () => {
    const start = dayjs('2026-06-02 16:00:00');

    it('is true one hour before departure', () => {
        const now = start.subtract(30, 'minute');
        expect(isWithinOngoingTripWindow(now, start, '01:00')).toBe(true);
    });

    it('is true during the trip', () => {
        const now = start.add(20, 'minute');
        expect(isWithinOngoingTripWindow(now, start, '01:00')).toBe(true);
    });

    it('is true up to thirty minutes after estimated arrival', () => {
        const now = start.add(80, 'minute');
        expect(isWithinOngoingTripWindow(now, start, '00:50')).toBe(true);
    });

    it('is false more than one hour before departure', () => {
        const now = start.subtract(61, 'minute');
        expect(isWithinOngoingTripWindow(now, start, '01:00')).toBe(false);
    });

    it('is false more than thirty minutes after estimated arrival', () => {
        const now = start.add(81, 'minute');
        expect(isWithinOngoingTripWindow(now, start, '00:50')).toBe(false);
    });
});

describe('ongoingTrip rating availability', () => {
    const tripStart = dayjs('2026-06-01 10:00:00');

    it('computes available time as trip start plus eighty percent of estimated duration', () => {
        expect(getRatingAvailableAt(tripStart, '02:00').format('YYYY-MM-DD HH:mm:ss')).toBe(
            '2026-06-01 11:36:00'
        );
    });

    it('returns trip start when estimated time is missing', () => {
        expect(getRatingAvailableAt(tripStart, null).format('YYYY-MM-DD HH:mm:ss')).toBe(
            '2026-06-01 10:00:00'
        );
    });

    it('is available once eighty percent of estimated duration has passed', () => {
        expect(isRatingAvailable(dayjs('2026-06-01 11:36:00'), tripStart, '02:00')).toBe(true);
        expect(isRatingAvailable(dayjs('2026-06-01 11:35:00'), tripStart, '02:00')).toBe(false);
    });
});

describe('ongoingTrip canStartSharing', () => {
    const start = dayjs('2026-06-02 16:00:00');

    it('is true from one hour before departure', () => {
        expect(canStartSharing(start.subtract(60, 'minute'), start)).toBe(true);
    });

    it('is false more than one hour before departure', () => {
        expect(canStartSharing(start.subtract(61, 'minute'), start)).toBe(false);
    });

    it('is true up to twice the estimated trip duration after departure', () => {
        expect(canStartSharing(start.add(120, 'minute'), start, '01:00')).toBe(true);
    });

    it('is false after twice the estimated trip duration from departure', () => {
        expect(canStartSharing(start.add(121, 'minute'), start, '01:00')).toBe(false);
    });
});

describe('isLiveLocationParticipant', () => {
    const userId = 42;

    it('returns true for trip driver using trip.user.id', () => {
        const trip = { user: { id: userId }, passenger: [] };
        expect(isLiveLocationParticipant(trip, userId)).toBe(true);
    });

    it('returns true for accepted passenger in passenger list', () => {
        const trip = {
            user: { id: 1 },
            passenger: [{ id: userId }]
        };
        expect(isLiveLocationParticipant(trip, userId)).toBe(true);
    });

    it('returns false when user is not driver or accepted passenger', () => {
        const trip = {
            user: { id: 1 },
            passenger: [{ id: 99 }]
        };
        expect(isLiveLocationParticipant(trip, userId)).toBe(false);
    });
});

describe('shouldShowLiveLocationShare', () => {
    const start = dayjs('2026-06-02 16:00:00');
    const driverTrip = {
        trip_date: start.format('YYYY-MM-DD HH:mm:ss'),
        estimated_time: '01:00',
        user: { id: 7 },
        passenger: []
    };

    it('returns true for driver within sharing window', () => {
        expect(
            shouldShowLiveLocationShare(driverTrip, 7, start.subtract(30, 'minute'))
        ).toBe(true);
    });

    it('returns false for driver before sharing window', () => {
        expect(
            shouldShowLiveLocationShare(driverTrip, 7, start.subtract(90, 'minute'))
        ).toBe(false);
    });

    it('returns false for non-participant even within window', () => {
        expect(
            shouldShowLiveLocationShare(driverTrip, 99, start.subtract(30, 'minute'))
        ).toBe(false);
    });

    it('returns false for driver after twice the estimated trip duration', () => {
        expect(
            shouldShowLiveLocationShare(driverTrip, 7, start.add(121, 'minute'))
        ).toBe(false);
    });
});

describe('shouldShowLiveLocationShareWithGps', () => {
    const start = dayjs('2026-06-02 16:00:00');
    const driverTrip = {
        trip_date: start.format('YYYY-MM-DD HH:mm:ss'),
        estimated_time: '01:00',
        user: { id: 7 },
        passenger: []
    };

    it('hides share when device has no GPS even in share window', () => {
        expect(
            shouldShowLiveLocationShareWithGps(
                driverTrip,
                7,
                start.subtract(30, 'minute'),
                false
            )
        ).toBe(false);
    });

    it('keeps share when GPS available and window allows', () => {
        expect(
            shouldShowLiveLocationShareWithGps(
                driverTrip,
                7,
                start.subtract(30, 'minute'),
                true
            )
        ).toBe(true);
    });
});

describe('getTripLocationLabels', () => {
    it('extracts city and region from trip points', () => {
        const trip = {
            points: [
                {
                    address: 'Rosario, Santa Fe, Argentina',
                    json_address: { ciudad: 'Rosario', provincia: 'Santa Fe' }
                },
                {
                    address: 'Buenos Aires, CABA, Argentina',
                    json_address: { ciudad: 'Buenos Aires', provincia: 'CABA' }
                }
            ],
            from_town: 'Rosario, Santa Fe, Argentina',
            to_town: 'Buenos Aires, CABA, Argentina'
        };

        expect(getTripLocationLabels(trip)).toEqual({
            fromCity: 'Rosario',
            fromRegion: 'Santa Fe',
            fromPoint: '',
            toCity: 'Buenos Aires',
            toRegion: 'CABA',
            toPoint: ''
        });
    });

    it('falls back to parsing from_town and to_town', () => {
        const trip = {
            from_town: 'Rosario, Santa Fe, Argentina',
            to_town: 'Buenos Aires, CABA, Argentina'
        };

        expect(getTripLocationLabels(trip)).toEqual({
            fromCity: 'Rosario',
            fromRegion: 'Santa Fe',
            fromPoint: '',
            toCity: 'Buenos Aires',
            toRegion: 'CABA',
            toPoint: ''
        });
    });

    it('includes punto_partida and punto_llegada as point labels', () => {
        const trip = {
            from_town: 'Rosario, Santa Fe',
            to_town: 'Buenos Aires, CABA',
            punto_partida: 'Terminal de Ómnibus',
            punto_llegada: 'Plaza Principal'
        };

        expect(getTripLocationLabels(trip)).toEqual({
            fromCity: 'Rosario',
            fromRegion: 'Santa Fe',
            fromPoint: 'Terminal de Ómnibus',
            toCity: 'Buenos Aires',
            toRegion: 'CABA',
            toPoint: 'Plaza Principal'
        });
    });
});

describe('getTripRouteStopRows', () => {
    it('returns origin and destination only when there are two points', () => {
        const trip = {
            points: [
                {
                    json_address: { ciudad: 'Malargüe', provincia: 'Mendoza' }
                },
                {
                    json_address: {
                        ciudad: 'San Carlos de Bariloche',
                        provincia: 'Rio Negro'
                    }
                }
            ],
            punto_partida: 'YPF',
            punto_llegada: 'ruta 40'
        };

        expect(getTripRouteStopRows(trip)).toEqual([
            {
                city: 'Malargüe',
                region: 'Mendoza',
                point: 'YPF',
                kind: 'origin'
            },
            {
                city: 'San Carlos de Bariloche',
                region: 'Rio Negro',
                point: 'ruta 40',
                kind: 'dest'
            }
        ]);
    });

    it('includes intermediate stops between origin and destination', () => {
        const trip = {
            points: [
                {
                    json_address: { ciudad: 'A', provincia: 'P1' }
                },
                {
                    json_address: { ciudad: 'B', provincia: 'P2' }
                },
                {
                    json_address: { ciudad: 'C', provincia: 'P3' }
                },
                {
                    json_address: { ciudad: 'D', provincia: 'P4' }
                }
            ],
            punto_partida: 'start detail',
            punto_llegada: 'end detail'
        };

        expect(getTripRouteStopRows(trip)).toEqual([
            {
                city: 'A',
                region: 'P1',
                point: 'start detail',
                kind: 'origin'
            },
            {
                city: 'B',
                region: 'P2',
                point: '',
                kind: 'stop'
            },
            {
                city: 'C',
                region: 'P3',
                point: '',
                kind: 'stop'
            },
            {
                city: 'D',
                region: 'P4',
                point: 'end detail',
                kind: 'dest'
            }
        ]);
    });

    it('matches getTripLocationLabels for endpoints when using points', () => {
        const trip = {
            points: [
                {
                    json_address: { ciudad: 'Rosario', provincia: 'Santa Fe' }
                },
                {
                    json_address: { ciudad: 'Córdoba', provincia: 'Córdoba' }
                },
                {
                    json_address: { ciudad: 'Mendoza', provincia: 'Mendoza' }
                }
            ],
            from_town: 'ignored',
            to_town: 'ignored'
        };

        const labels = getTripLocationLabels(trip);
        const rows = getTripRouteStopRows(trip);
        expect(rows[0].city).toBe(labels.fromCity);
        expect(rows[0].region).toBe(labels.fromRegion);
        expect(rows[rows.length - 1].city).toBe(labels.toCity);
        expect(rows[rows.length - 1].region).toBe(labels.toRegion);
        expect(rows.filter((r) => r.kind === 'stop')).toHaveLength(1);
        expect(rows[1].city).toBe('Córdoba');
    });

    it('falls back to from_town and to_town when points are missing', () => {
        const trip = {
            from_town: 'Rosario, Santa Fe, Argentina',
            to_town: 'Mendoza, Mendoza, Argentina'
        };

        expect(getTripRouteStopRows(trip)).toEqual([
            {
                city: 'Rosario',
                region: 'Santa Fe',
                point: '',
                kind: 'origin'
            },
            {
                city: 'Mendoza',
                region: 'Mendoza',
                point: '',
                kind: 'dest'
            }
        ]);
    });

    it('lists anonymous route points in route order between the named stops', () => {
        const trip = {
            points: [
                {
                    json_address: { ciudad: 'Miramar', provincia: 'Buenos Aires' }
                },
                {
                    json_address: { ciudad: 'Mar del Plata', provincia: 'Buenos Aires' }
                },
                {
                    json_address: { ciudad: 'Necochea', provincia: 'Buenos Aires' }
                }
            ],
            punto_partida: 'dsa',
            punto_llegada: 'dsadsa',
            route_vias: [
                { after_point_index: 1, lat: -38.35, lng: -58.15 },
                { after_point_index: 9, lat: 0, lng: 0 },
                { after_point_index: 0, lat: -38.1, lng: -57.9 },
                { after_point_index: 0, lat: -38.2, lng: -58.0 }
            ]
        };

        expect(getTripRouteStopRows(trip)).toEqual([
            {
                city: 'Miramar',
                region: 'Buenos Aires',
                point: 'dsa',
                kind: 'origin'
            },
            {
                city: '',
                region: '',
                point: '',
                kind: 'via',
                viaNumber: 1
            },
            {
                city: '',
                region: '',
                point: '',
                kind: 'via',
                viaNumber: 2
            },
            {
                city: 'Mar del Plata',
                region: 'Buenos Aires',
                point: '',
                kind: 'stop'
            },
            {
                city: '',
                region: '',
                point: '',
                kind: 'via',
                viaNumber: 3
            },
            {
                city: 'Necochea',
                region: 'Buenos Aires',
                point: 'dsadsa',
                kind: 'dest'
            }
        ]);
    });

    it('skips intermediate points with no resolved city name', () => {
        const trip = {
            points: [
                { json_address: { ciudad: 'Origen', provincia: 'P1' } },
                { address: '' },
                { json_address: { ciudad: 'Destino', provincia: 'P2' } }
            ]
        };

        expect(getTripRouteStopRows(trip)).toEqual([
            {
                city: 'Origen',
                region: 'P1',
                point: '',
                kind: 'origin'
            },
            {
                city: 'Destino',
                region: 'P2',
                point: '',
                kind: 'dest'
            }
        ]);
    });
});

describe('getTripDestinationCity', () => {
    it('returns the last point city when points exist', () => {
        expect(
            getTripDestinationCity({
                points: [
                    { json_address: { ciudad: 'Rosario' } },
                    { json_address: { ciudad: 'Córdoba' } }
                ]
            })
        ).toBe('Córdoba');
    });

    it('returns an empty string when trip is missing', () => {
        expect(getTripDestinationCity(undefined)).toBe('');
        expect(getTripDestinationCity(null)).toBe('');
    });

    it('does not read points on an incomplete trip', () => {
        expect(getTripDestinationCity({})).toBe('');
        expect(getTripDestinationCity({ points: [] })).toBe('');
    });

    it('falls back to to_town when points are missing', () => {
        expect(
            getTripDestinationCity({
                to_town: 'Mendoza, Mendoza, Argentina'
            })
        ).toBe('Mendoza');
    });
});

import { describe, expect, it } from 'vitest';
import i18n from '../i18n';

describe('trip seat capacity modal copy', () => {
    it('has the Spanish message for exceeding defined car seats', () => {
        expect(i18n.global.t('tripSeatCapacityExceededMessage')).toBe(
            'No podes superar la cantidad de asientos que definiste para el auto, tenés que editar viaje para poder hacerlo'
        );
    });

    it('labels the confirm button OK', () => {
        expect(i18n.global.t('tripSeatCapacityExceededOk')).toBe('OK');
    });
});

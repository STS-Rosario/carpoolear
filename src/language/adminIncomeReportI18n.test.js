import { describe, expect, it } from 'vitest';
import messages from './i18n';

describe('admin income report i18n', () => {
    it('arg locale labels the admin nav entry in Spanish', () => {
        expect(messages.arg.adminNavReporteIngresos).toBe('Reporte ingresos');
    });

    it.each(['chl', 'en'])('%s locale defines the nav entry label', (locale) => {
        expect(messages[locale].adminNavReporteIngresos).toBeTruthy();
    });
});

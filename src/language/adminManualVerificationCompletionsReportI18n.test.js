import { describe, expect, it } from 'vitest';
import messages from './i18n';

describe('admin manual verification completions report i18n', () => {
    it('arg locale labels the admin nav entry in Spanish', () => {
        expect(messages.arg.adminNavReporteVerificacionesManuales).toBe('Reporte verificaciones manuales');
    });

    it.each(['chl', 'en'])('%s locale defines the nav entry label', (locale) => {
        expect(messages[locale].adminNavReporteVerificacionesManuales).toBeTruthy();
    });
});

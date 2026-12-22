import { describe, expect, it } from 'vitest';
import { buildClubCarpoolearCancelSupportTicketRoute } from './clubCarpoolearCancelSupportTicket.js';

describe('buildClubCarpoolearCancelSupportTicketRoute', () => {
    it('prefills a contact ticket without submitting', () => {
        const t = (key) => {
            const copy = {
                clubCarpoolearSettingsCancelSupportTicketSubject:
                    'Cancelar suscripción al Club Carpoolear',
                clubCarpoolearSettingsCancelSupportTicketMessage:
                    'Quiero cancelar mi suscripción mensual al Club Carpoolear.'
            };
            return copy[key] ?? key;
        };

        expect(buildClubCarpoolearCancelSupportTicketRoute(t)).toEqual({
            name: 'ticket-new',
            query: {
                category: 'contact',
                subject: 'Cancelar suscripción al Club Carpoolear',
                message:
                    'Quiero cancelar mi suscripción mensual al Club Carpoolear.'
            }
        });
    });
});

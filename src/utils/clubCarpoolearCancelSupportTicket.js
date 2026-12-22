export function buildClubCarpoolearCancelSupportTicketRoute(t) {
    return {
        name: 'ticket-new',
        query: {
            category: 'contact',
            subject: t('clubCarpoolearSettingsCancelSupportTicketSubject'),
            message: t('clubCarpoolearSettingsCancelSupportTicketMessage')
        }
    };
}

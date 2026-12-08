import TaggedApi from '../../classes/TaggedApi';
import { reportFiltersToQuery } from '../../utils/identityVerificationReportFilters';
import { incomeReportFiltersToQuery } from '../../utils/incomeReportFilters';
import { manualVerificationCompletionsFiltersToQuery } from '../../utils/manualVerificationCompletionsReportFilters';

class AdminApi extends TaggedApi {
    // modify user data.user with data
    adminUpdate(data) {
        return this.put('/api/users/modify', data);
    }

    // search users by name or email
    searchUsers(data) {
        return this.get('/api/users/search', data);
    }

    /** Paginated admin user list (newest first). Params: page, per_page, name (optional) */
    getUsersList(params = {}) {
        return this.get('/api/admin/users', params);
    }

    getTrips() {
        return this.get('/api/data/trips');
    }

    getSeats() {
        return this.get('/api/data/seats');
    }

    getUserStats() {
        return this.get('/api/data/users');
    }

    getAccountDeleteList() {
        return this.get('/api/admin/users/account-delete-list');
    }

    updateAccountDelete(data) {
        return this.post('/api/admin/users/account-delete-update', data);
    }

    getBannedUsersList(params = {}) {
        return this.get('/api/admin/banned-users', params);
    }

    deleteUser(userId) {
        return this.post(`/api/admin/users/${userId}/delete`, {});
    }

    anonymizeUser(userId) {
        return this.post(`/api/admin/users/${userId}/anonymize`, {});
    }

    banAndAnonymizeUser(userId, note = '') {
        return this.post(`/api/admin/users/${userId}/ban-and-anonymize`, { note });
    }

    clearIdentityValidation(userId) {
        return this.post(
            '/api/admin/users/' + userId + '/clear-identity-validation',
            {}
        );
    }

    /**
     * Paginated manual identity validations list.
     * Params: page, per_page, show_resolved, status, q, sort, direction (all optional).
     * status: see MANUAL_IDENTITY_VALIDATION_STATUS_FILTERS (ignores show_resolved when set).
     * q: partial user name, or exact validation id when numeric.
     */
    getManualIdentityValidations(params = {}) {
        return this.get('/api/admin/manual-identity-validations', params);
    }

    getDashboard() {
        return this.get('/api/admin/dashboard', {});
    }

    getManualIdentityValidation(id) {
        return this.get('/api/admin/manual-identity-validations/' + id, {});
    }

    reviewManualIdentityValidation(id, action, note, rejectReason) {
        const body = {
            action,
            note
        };
        if (rejectReason) {
            body.reject_reason = rejectReason;
        }
        return this.post(
            '/api/admin/manual-identity-validations/' + id + '/review',
            body
        );
    }

    purgeManualIdentityValidation(id) {
        return this.post(
            '/api/admin/manual-identity-validations/' + id + '/purge',
            {}
        );
    }

    updateManualIdentityValidationPrivateNote(id, privateAdminNote) {
        return this.post(
            '/api/admin/manual-identity-validations/' + id + '/private-note',
            { private_admin_note: privateAdminNote }
        );
    }

    updateManualIdentityValidationState(id, payload) {
        return this.post(
            '/api/admin/manual-identity-validations/' + id + '/state',
            payload
        );
    }

    /**
     * Identity verification report (admin.identity.stats). Response is not wrapped in `data`.
     * Filters: from, to (YYYY-MM-DD, required), groupBy, method, surface, platform, appVersion.
     */
    getIdentityVerificationReport(filters = {}) {
        return this.get(
            '/api/admin/identity-verification-report',
            reportFiltersToQuery(filters)
        );
    }

    /** Manual identity validation completions by admin (admin.identity.manual.review). */
    getManualVerificationCompletionsReport(filters = {}) {
        return this.get(
            '/api/admin/manual-identity-validation-completions-report',
            manualVerificationCompletionsFiltersToQuery(filters)
        );
    }

    /** Platform income report (admin.income.report.view). */
    getIncomeReport(filters = {}) {
        return this.get('/api/admin/income-report', incomeReportFiltersToQuery(filters));
    }

    getMercadoPagoRejectedValidations(params = {}) {
        return this.get('/api/admin/mercado-pago-rejected-validations', params);
    }

    getTripExcessContributions(params = {}) {
        return this.get('/api/admin/trip-excess-contributions', params);
    }

    getDonationPayments(params = {}) {
        return this.get('/api/admin/donations/payments', params);
    }

    getClubCarpoolearMembers(params = {}) {
        return this.get('/api/admin/club-carpoolear/members', params);
    }

    getTripExcessContribution(tripId) {
        return this.get('/api/admin/trip-excess-contributions/' + tripId, {});
    }

    updateTripExcessContributionStatus(tripId, status) {
        return this.post('/api/admin/trip-excess-contributions/' + tripId + '/status', {
            status
        });
    }

    getMercadoPagoRejectedValidation(id) {
        return this.get(
            '/api/admin/mercado-pago-rejected-validations/' + id,
            {}
        );
    }

    reviewMercadoPagoRejectedValidation(id, action, note) {
        return this.post(
            '/api/admin/mercado-pago-rejected-validations/' + id + '/review',
            { action, note }
        );
    }

    updateMercadoPagoRejectedValidationPrivateNote(id, privateAdminNote) {
        return this.post(
            '/api/admin/mercado-pago-rejected-validations/' + id + '/private-note',
            { private_admin_note: privateAdminNote }
        );
    }

    approveMercadoPagoRejectedValidation(id) {
        return this.post(
            '/api/admin/mercado-pago-rejected-validations/' + id + '/approve',
            {}
        );
    }

    getUserMigrations(params = {}) {
        return this.get('/api/admin/user-migrations', params);
    }

    createUserMigration(data) {
        return this.post('/api/admin/user-migrations', data);
    }

    getMaintenanceSchedules() {
        return this.get('/api/admin/maintenance/schedules');
    }

    createMaintenanceSchedule(body) {
        return this.post('/api/admin/maintenance/schedules', body);
    }

    patchMaintenanceSchedule(id, body) {
        return this.patch('/api/admin/maintenance/schedules/' + id, body);
    }

    cancelMaintenanceSchedule(id) {
        return this.delete('/api/admin/maintenance/schedules/' + id);
    }

    getMaintenanceState() {
        return this.get('/api/admin/maintenance/state');
    }

    putMaintenanceState(body) {
        return this.put('/api/admin/maintenance/state', body);
    }

    getMaintenanceAuditLogs() {
        return this.get('/api/admin/maintenance/audit-logs');
    }

    getUserRatings(userId) {
        return this.get('/api/admin/users/' + userId + '/ratings');
    }

    updateRating(ratingId, data) {
        return this.patch('/api/admin/ratings/' + ratingId, data);
    }

    updateReference(referenceId, data) {
        return this.patch('/api/admin/references/' + referenceId, data);
    }

    impersonateUser(userId) {
        return this.post('/api/admin/users/' + userId + '/impersonate', {});
    }

    getActionLogs(params = {}) {
        return this.get('/api/admin/action-logs', params);
    }
}

export { AdminApi as default };

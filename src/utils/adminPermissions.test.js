import { describe, expect, it } from 'vitest';
import {
    ADMIN_PERMISSIONS,
    can,
    visibleAdminNavItems,
    ADMIN_NAV_ITEMS
} from './adminPermissions.js';

describe('can', () => {
    it('denies when there is no user', () => {
        expect(can(null, ADMIN_PERMISSIONS.UsersEdit)).toBe(false);
    });

    it('denies non-admin users even if permissions are present', () => {
        expect(
            can(
                {
                    is_admin: false,
                    admin_permissions: [ADMIN_PERMISSIONS.UsersEdit]
                },
                ADMIN_PERMISSIONS.UsersEdit
            )
        ).toBe(false);
    });

    it('allows when the permission is in the user list', () => {
        expect(
            can(
                {
                    is_admin: true,
                    admin_permissions: [ADMIN_PERMISSIONS.UsersEdit]
                },
                ADMIN_PERMISSIONS.UsersEdit
            )
        ).toBe(true);
    });

    it('denies when the permission is missing from the list', () => {
        expect(
            can(
                {
                    is_admin: true,
                    admin_permissions: [ADMIN_PERMISSIONS.UsersEdit]
                },
                ADMIN_PERMISSIONS.UsersSuspend
            )
        ).toBe(false);
    });
});

describe('visibleAdminNavItems', () => {
    it('keeps mesa de ayuda items and drops restricted modules', () => {
        const helpdesk = {
            is_admin: true,
            admin_permissions: [
                ADMIN_PERMISSIONS.DashboardView,
                ADMIN_PERMISSIONS.GraphsView,
                ADMIN_PERMISSIONS.UsersSearch,
                ADMIN_PERMISSIONS.UsersMigrate,
                ADMIN_PERMISSIONS.UsersDeleteRequests,
                ADMIN_PERMISSIONS.TripsView,
                ADMIN_PERMISSIONS.IdentityManualReview,
                ADMIN_PERMISSIONS.IdentityMpReview,
                ADMIN_PERMISSIONS.SupportTickets,
                ADMIN_PERMISSIONS.AuditView
            ]
        };

        const names = visibleAdminNavItems(helpdesk).map((item) => item.name);

        expect(names).toContain('admin-dashboard');
        expect(names).toContain('admin-page');
        expect(names).toContain('admin-users');
        expect(names).toContain('admin-user-migrations');
        expect(names).toContain('admin-users-delete-list');
        expect(names).toContain('admin-trips');
        expect(names).toContain('admin-manual-identity-validations');
        expect(names).toContain('admin-mp-rejected-validations');
        expect(names).toContain('admin-support-tickets');
        expect(names).toContain('admin-action-logs');
        expect(names).not.toContain('admin-maintenance');
        expect(names).not.toContain('admin-exceso-contribucion');
        expect(names).not.toContain('admin-banned-users');
        expect(names).not.toContain('admin-changelogs');
        expect(names).not.toContain('admin-car-brands');
        expect(names).not.toContain('admin-car-colors');
        expect(names).not.toContain('admin-donaciones');
        expect(names).not.toContain('admin-club-carpoolear');
    });

    it('includes every nav item for a superadmin permission list', () => {
        const superadmin = {
            is_admin: true,
            admin_permissions: Object.values(ADMIN_PERMISSIONS)
        };

        expect(visibleAdminNavItems(superadmin).map((item) => item.name)).toEqual(
            ADMIN_NAV_ITEMS.map((item) => item.name)
        );
    });
});

describe('manual verification completions report nav item', () => {
    it('is visible with manual review permission, directly under manual validations', () => {
        const names = visibleAdminNavItems({
            is_admin: true,
            admin_permissions: [ADMIN_PERMISSIONS.IdentityManualReview]
        }).map((item) => item.name);

        expect(names).toContain('admin-manual-identity-validations');
        expect(names).toContain('admin-manual-verification-completions-report');
        expect(names.indexOf('admin-manual-verification-completions-report')).toBe(
            names.indexOf('admin-manual-identity-validations') + 1
        );
    });

    it('uses the report nav label', () => {
        const item = ADMIN_NAV_ITEMS.find(
            (navItem) => navItem.name === 'admin-manual-verification-completions-report'
        );

        expect(item.labelKey).toBe('adminNavReporteVerificacionesManuales');
    });
});

describe('identity verification report nav item', () => {
    it('is visible to admins with the identity stats permission, right after MP rejections', () => {
        const names = visibleAdminNavItems({
            is_admin: true,
            admin_permissions: [ADMIN_PERMISSIONS.IdentityMpReview, ADMIN_PERMISSIONS.IdentityStats]
        }).map((item) => item.name);

        expect(names).toEqual(['admin-mp-rejected-validations', 'admin-identity-verification-report']);
    });

    it('is hidden without the identity stats permission', () => {
        const names = visibleAdminNavItems({
            is_admin: true,
            admin_permissions: [ADMIN_PERMISSIONS.IdentityManualReview, ADMIN_PERMISSIONS.IdentityMpReview]
        }).map((item) => item.name);

        expect(names).not.toContain('admin-identity-verification-report');
    });

    it('uses the report nav label', () => {
        const item = ADMIN_NAV_ITEMS.find((navItem) => navItem.name === 'admin-identity-verification-report');

        expect(item.labelKey).toBe('adminNavReporteVerificaciones');
    });
});

describe('income report nav item', () => {
    it('is visible only with income report permission, directly under changelogs', () => {
        const names = visibleAdminNavItems({
            is_admin: true,
            admin_permissions: [ADMIN_PERMISSIONS.IncomeReportView]
        }).map((item) => item.name);

        expect(names).toEqual(['admin-income-report']);
    });

    it('is hidden without the income report permission', () => {
        const names = visibleAdminNavItems({
            is_admin: true,
            admin_permissions: [ADMIN_PERMISSIONS.ChangelogsManage]
        }).map((item) => item.name);

        expect(names).not.toContain('admin-income-report');
    });

    it('places the nav entry immediately after changelogs for superadmin', () => {
        const names = visibleAdminNavItems({
            is_admin: true,
            admin_permissions: Object.values(ADMIN_PERMISSIONS)
        }).map((item) => item.name);

        expect(names.indexOf('admin-income-report')).toBe(names.indexOf('admin-changelogs') + 1);
    });

    it('uses the report nav label', () => {
        const item = ADMIN_NAV_ITEMS.find((navItem) => navItem.name === 'admin-income-report');

        expect(item.labelKey).toBe('adminNavReporteIngresos');
        expect(item.permission).toBe(ADMIN_PERMISSIONS.IncomeReportView);
    });
});

describe('donation admin nav items', () => {
    it('requires donations manage permission', () => {
        const donations = ADMIN_NAV_ITEMS.find((item) => item.name === 'admin-donaciones');
        const club = ADMIN_NAV_ITEMS.find((item) => item.name === 'admin-club-carpoolear');

        expect(donations).toMatchObject({
            labelKey: 'adminNavDonaciones',
            permission: ADMIN_PERMISSIONS.DonationsManage
        });
        expect(club).toMatchObject({
            labelKey: 'adminNavClubCarpoolear',
            permission: ADMIN_PERMISSIONS.DonationsManage
        });
    });
});

import { describe, expect, it } from 'vitest';
import {
    clubCarpoolearSettingsAvailable,
    getMyAccountMenuItems,
    identityValidationAvailable,
    isMyAccountMenuItemActive
} from './myAccountMenuItems';

describe('myAccountMenuItems', () => {
    it('includes core account sections', () => {
        const items = getMyAccountMenuItems({});
        expect(items.map((item) => item.id)).toEqual([
            'edit-profile',
            'cars',
            'friends',
            'delete-account'
        ]);
    });

    it('includes identity validation when enabled in config', () => {
        const config = {
            identity_validation_enabled: true,
            identity_validation_mercado_pago_enabled: true
        };
        expect(identityValidationAvailable(config)).toBe(true);
        expect(getMyAccountMenuItems(config).map((item) => item.id)).toContain(
            'identity-validation'
        );
    });

    it('includes Club Carpoolear settings after identity verification when donations API is enabled', () => {
        const config = {
            identity_validation_enabled: true,
            identity_validation_mercado_pago_enabled: true,
            platform_donations_api_enabled: true
        };
        expect(clubCarpoolearSettingsAvailable(config)).toBe(true);
        const ids = getMyAccountMenuItems(config).map((item) => item.id);
        const identityIndex = ids.indexOf('identity-validation');
        const clubIndex = ids.indexOf('club-carpoolear');
        expect(clubIndex).toBeGreaterThan(identityIndex);
        const clubItem = getMyAccountMenuItems(config).find(
            (item) => item.id === 'club-carpoolear'
        );
        expect(clubItem.route).toEqual({ name: 'club_carpoolear_settings' });
        expect(clubItem.badgeIcon).toBe('club-carpoolear');
    });

    it('marks friends search under the friends menu item', () => {
        const friendsItem = getMyAccountMenuItems({}).find(
            (item) => item.id === 'friends'
        );
        expect(
            isMyAccountMenuItemActive(friendsItem, 'friends_search')
        ).toBe(true);
    });

    it('highlights only edit profile when on profile_update', () => {
        const items = getMyAccountMenuItems({});
        const activeIds = items
            .filter((item) =>
                isMyAccountMenuItemActive(item, 'profile_update')
            )
            .map((item) => item.id);
        expect(activeIds).toEqual(['edit-profile']);
    });

    it('routes delete account through profile update with a query flag', () => {
        const deleteItem = getMyAccountMenuItems({}).find(
            (item) => item.id === 'delete-account'
        );
        expect(deleteItem.route).toEqual({
            name: 'profile_update',
            query: { action: 'delete-account' }
        });
    });
});

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
    getMyAccountDesktopExpandedSection,
    getMyAccountDesktopSections,
    isMyAccountDesktopItemActive
} from './myAccountDesktopSections';

describe('getMyAccountDesktopSections', () => {
    it('groups items into perfil, configuracion and ayuda sections', () => {
        const sections = getMyAccountDesktopSections({}, 'arg');
        expect(sections.map((s) => s.id)).toEqual([
            'perfil',
            'configuracion',
            'ayuda'
        ]);
    });

    it('hides resumen, calificaciones, privacidad and notificaciones but keeps them in source', () => {
        const source = fs.readFileSync(
            path.resolve(__dirname, 'myAccountDesktopSections.js'),
            'utf8'
        );
        expect(source).toMatch(/id:\s*'resumen'[\s\S]*?hidden:\s*true/);
        expect(source).toMatch(/id:\s*'ratings'[\s\S]*?hidden:\s*true/);
        expect(source).toMatch(/id:\s*'privacy'[\s\S]*?hidden:\s*true/);
        expect(source).toMatch(/id:\s*'notifications'[\s\S]*?hidden:\s*true/);

        const visibleIds = getMyAccountDesktopSections({}, 'arg').flatMap((s) =>
            s.items.map((i) => i.id)
        );
        expect(visibleIds).not.toContain('resumen');
        expect(visibleIds).not.toContain('ratings');
        expect(visibleIds).not.toContain('privacy');
        expect(visibleIds).not.toContain('notifications');
    });

    it('shows cambiar contraseña in configuracion linking to the password route', () => {
        const configuracion = getMyAccountDesktopSections({}, 'arg')[1];
        const password = configuracion.items.find((i) => i.id === 'password');
        expect(password).toBeDefined();
        expect(password.labelKey).toBe('cambiarPassword');
        expect(password.route).toEqual({ name: 'profile_password' });
    });

    it('lists Club Carpoolear after identity verification when donations API is enabled', () => {
        const config = {
            identity_validation_enabled: true,
            identity_validation_mercado_pago_enabled: true,
            platform_donations_api_enabled: true
        };
        const ids = getMyAccountDesktopSections(config, 'arg')[0].items.map(
            (i) => i.id
        );
        expect(ids).toEqual([
            'edit-profile',
            'friends',
            'cars',
            'identity-validation',
            'club-carpoolear'
        ]);
    });

    it('lists visible perfil items with Editar perfil as the default profile route', () => {
        const perfil = getMyAccountDesktopSections({}, 'arg')[0];
        expect(perfil.items.map((i) => i.id)).toEqual([
            'edit-profile',
            'friends',
            'cars'
        ]);
        const editProfile = perfil.items.find((i) => i.id === 'edit-profile');
        expect(editProfile.labelKey).toBe('editarPerfil');
        expect(editProfile.route).toEqual({ name: 'profile_update' });
    });

    it('shows idioma with the current locale label in configuracion', () => {
        const configuracion = getMyAccountDesktopSections({}, 'arg')[1];
        expect(configuracion.items.map((i) => i.id)).toEqual([
            'password',
            'language'
        ]);
        const language = configuracion.items.find((i) => i.id === 'language');
        expect(language.localeSwitcher).toBe(true);
        expect(language.value).toBeUndefined();
    });
});

describe('getMyAccountDesktopExpandedSection', () => {
    it('expands perfil for profile settings routes', () => {
        expect(getMyAccountDesktopExpandedSection('profile_update')).toBe(
            'perfil'
        );
        expect(getMyAccountDesktopExpandedSection('friends_setting')).toBe(
            'perfil'
        );
        expect(getMyAccountDesktopExpandedSection('profile_cars')).toBe(
            'perfil'
        );
    });

    it('expands configuracion for the password route', () => {
        expect(getMyAccountDesktopExpandedSection('profile_password')).toBe(
            'configuracion'
        );
    });

    it('expands ayuda for support and legal routes', () => {
        expect(getMyAccountDesktopExpandedSection('tickets')).toBe('ayuda');
        expect(getMyAccountDesktopExpandedSection('acerca_de')).toBe('ayuda');
        expect(getMyAccountDesktopExpandedSection('terms')).toBe('ayuda');
    });

    it('expands ayuda for FAQ and FAQ-linked article routes', () => {
        expect(getMyAccountDesktopExpandedSection('faq')).toBe('ayuda');
        expect(getMyAccountDesktopExpandedSection('division_de_gastos')).toBe(
            'ayuda'
        );
        expect(getMyAccountDesktopExpandedSection('verificacion_cuenta')).toBe(
            'ayuda'
        );
        expect(
            getMyAccountDesktopExpandedSection('un_litro_para_carpoolear')
        ).toBe('ayuda');
    });
});

describe('isMyAccountDesktopItemActive', () => {
    it('highlights edit profile on profile_update by default', () => {
        const sections = getMyAccountDesktopSections({}, 'arg');
        const editProfile = sections[0].items.find((i) => i.id === 'edit-profile');
        expect(isMyAccountDesktopItemActive(editProfile, 'profile_update')).toBe(
            true
        );
    });

    it('highlights password on profile_password', () => {
        const sections = getMyAccountDesktopSections({}, 'arg');
        const password = sections[1].items.find((i) => i.id === 'password');
        expect(isMyAccountDesktopItemActive(password, 'profile_password')).toBe(
            true
        );
    });

    it('highlights support on tickets routes', () => {
        const sections = getMyAccountDesktopSections({}, 'arg');
        const support = sections[2].items.find((i) => i.id === 'support');
        expect(isMyAccountDesktopItemActive(support, 'tickets')).toBe(true);
        expect(isMyAccountDesktopItemActive(support, 'ticket-detail')).toBe(true);
    });

    it('highlights preguntas frecuentes on FAQ and FAQ-linked article routes', () => {
        const sections = getMyAccountDesktopSections({}, 'arg');
        const faq = sections[2].items.find((i) => i.id === 'faq');
        expect(isMyAccountDesktopItemActive(faq, 'faq')).toBe(true);
        expect(isMyAccountDesktopItemActive(faq, 'division_de_gastos')).toBe(
            true
        );
        expect(isMyAccountDesktopItemActive(faq, 'verificacion_cuenta')).toBe(
            true
        );
        expect(
            isMyAccountDesktopItemActive(faq, 'un_litro_para_carpoolear')
        ).toBe(true);
        expect(isMyAccountDesktopItemActive(faq, 'tickets')).toBe(false);
    });
});

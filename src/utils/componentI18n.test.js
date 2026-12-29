import { describe, expect, it, vi } from 'vitest';
import i18n from '../i18n';
import { translateFromComponent } from './componentI18n';

describe('translateFromComponent', () => {
    it('uses vm.$t when available', () => {
        const vm = {
            $t: vi.fn((key) => `translated:${key}`)
        };
        expect(translateFromComponent(vm, 'hello')).toBe('translated:hello');
        expect(vm.$t).toHaveBeenCalledWith('hello', undefined);
    });

    it('falls back to i18n.global.t when vm.$t is missing', () => {
        const vm = {};
        expect(translateFromComponent(vm, 'volver')).toBe(i18n.global.t('volver'));
    });

    it('falls back when vm.$t is not a function', () => {
        const vm = { $t: null };
        expect(translateFromComponent(vm, 'volver')).toBe(i18n.global.t('volver'));
    });
});

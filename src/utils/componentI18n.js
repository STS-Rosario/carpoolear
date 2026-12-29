import i18n from '../i18n';

/**
 * Translate from an Options API component vm, or global i18n when $t is unavailable
 * (e.g. callbacks after partial mount or legacy edge cases).
 */
export function translateFromComponent(vm, key, params) {
    if (vm && typeof vm.$t === 'function') {
        return vm.$t(key, params);
    }

    return i18n.global.t(key, params);
}

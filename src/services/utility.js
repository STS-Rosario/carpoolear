export function today() {
    const _today = new Date();
    let dd = _today.getDate();
    let mm = _today.getMonth() + 1;
    const yyyy = _today.getFullYear();
    if (dd < 10) {
        dd = '0' + dd;
    }
    if (mm < 10) {
        mm = '0' + mm;
    }
    return yyyy + '-' + mm + '-' + dd;
}

export function getRoute(value, subRoute = '') {
    if (!subRoute) {
        subRoute = '';
    }

    if (value && value.length) {
        return import.meta.env.VITE_API_URL + subRoute + value;
    } else {
        return import.meta.env.BASE_URL + 'img/default-profile.png';
    }
}

export function getClipboardPlainText(event) {
    if (event.clipboardData && event.clipboardData.getData) {
        return (
            event.clipboardData.getData('text/plain') ||
            event.clipboardData.getData('Text') ||
            ''
        );
    }
    if (typeof window !== 'undefined' && window.clipboardData && window.clipboardData.getData) {
        return window.clipboardData.getData('Text') || '';
    }
    return '';
}

export function extractDigits(text) {
    return String(text || '').replace(/\D/g, '');
}

/**
 * Paste handler for tel fields: keep digits only and respect maxlength.
 * @returns {boolean} false when nothing was inserted
 */
export function handleDigitsOnlyPaste(event) {
    const input = event.target;
    if (!input || input.tagName !== 'INPUT') {
        return false;
    }

    event.preventDefault();

    const digits = extractDigits(getClipboardPlainText(event));
    if (!digits) {
        return false;
    }

    const maxLength = parseInt(input.maxLength, 10);
    const limit = Number.isFinite(maxLength) && maxLength > 0 ? maxLength : 999;

    const start =
        typeof input.selectionStart === 'number' ? input.selectionStart : input.value.length;
    const end = typeof input.selectionEnd === 'number' ? input.selectionEnd : input.value.length;
    const valueDigits = extractDigits(input.value);
    const before = valueDigits.slice(0, Math.min(start, valueDigits.length));
    const after = valueDigits.slice(Math.min(end, valueDigits.length));

    let next = before + digits + after;
    if (next.length > limit) {
        next = next.slice(0, limit);
    }

    input.value = next;
    dispatchNativeInputEvent(input, next);

    if (typeof input.setSelectionRange === 'function') {
        const pos = Math.min(before.length + digits.length, next.length);
        setTimeout(() => input.setSelectionRange(pos, pos), 0);
    }

    return true;
}

function dispatchNativeInputEvent(input, data) {
    if (typeof InputEvent === 'function') {
        input.dispatchEvent(
            new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data })
        );
        return;
    }

    input.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Paste digits into a tel field and sync a v-model (e.g. AppInput).
 * @param {(value: string) => void} setValue
 */
export function applyDigitsOnlyPasteToModel(event, setValue) {
    if (!handleDigitsOnlyPaste(event)) {
        return false;
    }

    if (typeof setValue === 'function' && event.target) {
        setValue(event.target.value);
    }

    return true;
}

export function inputIsNumber(event) {
    if (event.type.toUpperCase() === 'KEYDOWN') {
        if (!eventNumberKeyInput(event)) {
            event.preventDefault();
            return event;
        }
    } else if (event.type.toUpperCase() === 'PASTE') {
        handleDigitsOnlyPaste(event);
    }
}

export function isDigit(code) {
    const stringCode = String.fromCharCode(code);
    return /^\d$/.test(stringCode);
}

export function isNumber(variable) {
    return /^\d+$/.test(variable);
}

export function eventNumberKeyInput(event) {
    if (
        event.ctrlKey ||
        event.altKey ||
        (event.keyCode > 47 &&
            event.keyCode < 58 &&
            event.shiftKey === false) ||
        (event.keyCode > 95 && event.keyCode < 106) ||
        event.keyCode === 8 ||
        event.keyCode === 9 ||
        (event.keyCode > 34 && event.keyCode < 40) ||
        event.keyCode === 46
    ) {
        return true;
    } else {
        return false;
    }
}

export function eventNumberPaste(event) {
    if (clipboardIsNumeric(event)) {
        return true;
    } else {
        return false;
    }
}

export function clipboardIsNumeric(event) {
    const clipboardData = event.clipboardData
        ? event.clipboardData.getData('Text')
        : window.clipboardData.getData('Text');
    const isNumber = /^\d+$/.test(clipboardData);
    return isNumber;
}

export function debounce(func, wait, immediate) {
    let timeout;
    return function () {
        const context = this;
        const args = arguments;
        const later = function () {
            timeout = null;
            if (!immediate) func.apply(context, args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(context, args);
    };
}

export function getCityName(data) {
    let city;
    let province;
    let name;
    if (data.address_components) {
        for (let ind = 0; ind < data.address_components.length; ind++) {
            if (data.address_components[ind].types[0] === 'locality') {
                city = data.address_components[ind].long_name.replace(
                    'Ciudad de ',
                    ''
                );
            } else if (
                data.address_components[ind].types[0] ===
                'administrative_area_level_1'
            ) {
                province = data.address_components[ind].short_name.replace(
                    'Provincia de ',
                    ''
                );
            }
        }
    }
    if (city && province) {
        name = city + ', ' + province;
    } else {
        if (data.formatted_address) {
            name = data.formatted_address;
        } else {
            name = data.name;
        }
        name = name.replace(', Argentina', '');
    }
    return name;
}

/**
 * Format ID based on pattern
 * Pattern: # for numbers, A for letters, other characters are literal separators
 * @param {string} value - The raw ID value to format
 * @param {string} pattern - The pattern to use for formatting (e.g., '##.###.###' or 'AA###AAA')
 * @returns {string} The formatted ID value
 */
export function formatId(value, pattern) {
    const cleaned = String(value || '').replace(/[^a-zA-Z0-9]/g, '');

    let formatted = '';
    let cleanedIndex = 0;

    for (let i = 0; i < pattern.length && cleanedIndex < cleaned.length; i++) {
        if (pattern[i] === '#') {
            if (/[0-9]/.test(cleaned[cleanedIndex])) {
                formatted += cleaned[cleanedIndex];
                cleanedIndex++;
            } else {
                break;
            }
        } else if (pattern[i] === 'A') {
            if (/[a-zA-Z]/.test(cleaned[cleanedIndex])) {
                formatted += cleaned[cleanedIndex].toUpperCase();
                cleanedIndex++;
            } else {
                break;
            }
        } else {
            formatted += pattern[i];
        }
    }

    return formatted;
}

/**
 * Clean ID by removing separators based on pattern
 * @param {string} value - The ID value to clean
 * @param {string} pattern - The pattern used for formatting
 * @returns {string} The cleaned ID value (raw, no separators)
 */
export function cleanId(value, pattern) {
    if (!value) return '';
    // Remove any characters that are separators in the pattern
    const separators = pattern.replace(/[#A]/g, '');
    const separatorRegex = new RegExp('[' + separators.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + ']', 'g');
    return String(value).replace(separatorRegex, '');
}

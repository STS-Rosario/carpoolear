/**
 * Android WebView sometimes shows a caret in Toast UI WYSIWYG without opening the IME.
 * Re-focus the real editable node and call the editor API on user interaction.
 *
 * @param {ParentNode | null | undefined} mountEl
 * @returns {HTMLElement | null}
 */
export function resolveToastUiEditorFocusElement(mountEl) {
    if (!mountEl || typeof mountEl.querySelector !== 'function') {
        return null;
    }
    return (
        mountEl.querySelector('.ProseMirror') ||
        mountEl.querySelector('.toastui-editor-md-container textarea') ||
        mountEl.querySelector('textarea') ||
        mountEl.querySelector('[contenteditable="true"]')
    );
}

/**
 * @param {{
 *   mountEl?: ParentNode | null;
 *   invokeFocus?: () => void;
 *   platform?: string;
 *   isNativePlatform?: boolean;
 * }} options
 * @returns {boolean}
 */
export function ensureToastUiEditorShowsSoftKeyboard({
    mountEl,
    invokeFocus,
    platform,
    isNativePlatform
}) {
    if (!isNativePlatform || platform !== 'android') {
        return false;
    }

    const editable = resolveToastUiEditorFocusElement(mountEl);
    if (!editable || typeof editable.focus !== 'function') {
        return false;
    }

    if (typeof invokeFocus === 'function') {
        invokeFocus();
    }
    editable.focus();

    return true;
}

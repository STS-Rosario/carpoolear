import { describe, expect, it, vi } from 'vitest';
import {
    ensureToastUiEditorShowsSoftKeyboard,
    resolveToastUiEditorFocusElement
} from './toastUiEditorNativeKeyboard';

describe('resolveToastUiEditorFocusElement', () => {
    it('prefers the WYSIWYG ProseMirror surface when present', () => {
        const mount = document.createElement('div');
        const prose = document.createElement('div');
        prose.className = 'ProseMirror';
        mount.appendChild(prose);

        expect(resolveToastUiEditorFocusElement(mount)).toBe(prose);
    });

    it('falls back to the markdown textarea', () => {
        const mount = document.createElement('div');
        const textarea = document.createElement('textarea');
        textarea.className = 'toastui-editor-pseudo-clipboard';
        mount.appendChild(textarea);

        expect(resolveToastUiEditorFocusElement(mount)).toBe(textarea);
    });
});

describe('ensureToastUiEditorShowsSoftKeyboard', () => {
    it('focuses the editable surface and invokes the editor focus API on Android native', () => {
        const mount = document.createElement('div');
        const prose = document.createElement('div');
        prose.className = 'ProseMirror';
        prose.focus = vi.fn();
        mount.appendChild(prose);

        const invokeFocus = vi.fn();

        const ok = ensureToastUiEditorShowsSoftKeyboard({
            mountEl: mount,
            invokeFocus,
            platform: 'android',
            isNativePlatform: true
        });

        expect(ok).toBe(true);
        expect(prose.focus).toHaveBeenCalled();
        expect(invokeFocus).toHaveBeenCalled();
    });

    it('does nothing on web', () => {
        const mount = document.createElement('div');
        const invokeFocus = vi.fn();

        expect(
            ensureToastUiEditorShowsSoftKeyboard({
                mountEl: mount,
                invokeFocus,
                platform: 'android',
                isNativePlatform: false
            })
        ).toBe(false);
        expect(invokeFocus).not.toHaveBeenCalled();
    });
});

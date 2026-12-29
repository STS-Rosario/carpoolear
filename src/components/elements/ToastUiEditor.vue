<template>
    <div
        ref="mount"
        class="toast-ui-editor-mount"
        :class="{ 'toast-ui-editor-mount--resizable': resizable }"
    />
</template>

<script>
import Editor from '@toast-ui/editor';
import '@toast-ui/editor/dist/toastui-editor.css';
import { Capacitor } from '@capacitor/core';
import { ensureToastUiEditorShowsSoftKeyboard } from '../../utils/toastUiEditorNativeKeyboard';

const EDITOR_EVENTS = [
    'load',
    'change',
    'caretChange',
    'focus',
    'blur',
    'keydown',
    'keyup',
    'beforePreviewRender',
    'beforeConvertWysiwygToMarkdown'
];

const DEFAULT_OPTIONS = {
    initialEditType: 'markdown',
    initialValue: '',
    height: '300px',
    previewStyle: 'vertical'
};

export default {
    name: 'ToastUiEditor',
    props: {
        initialValue: {
            type: String,
            default: ''
        },
        initialEditType: {
            type: String,
            default: 'markdown'
        },
        height: {
            type: String,
            default: '300px'
        },
        previewStyle: {
            type: String,
            default: 'vertical'
        },
        options: {
            type: Object,
            default: () => ({})
        },
        resizable: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            editor: null,
            removeNativeKeyboardHandlers: null
        };
    },
    computed: {
        editorConstructorOptions() {
            const userEvents = (this.options && this.options.events) || {};
            const wrappedEvents = {};
            EDITOR_EVENTS.forEach((name) => {
                const existing = userEvents[name];
                wrappedEvents[name] = (...args) => {
                    if (typeof existing === 'function') {
                        existing(...args);
                    }
                    this.$emit(name, ...args);
                };
            });
            const merged = {
                ...DEFAULT_OPTIONS,
                ...this.options,
                initialEditType: this.initialEditType,
                initialValue: this.initialValue,
                height: this.height,
                previewStyle: this.previewStyle,
                events: wrappedEvents
            };
            if (this.resizable) {
                merged.minHeight = this.height;
            }
            return merged;
        }
    },
    watch: {
        previewStyle(value) {
            if (this.editor) {
                this.editor.changePreviewStyle(value);
            }
        },
        height(value) {
            if (this.editor) {
                this.editor.height(value);
            }
        }
    },
    mounted() {
        this.editor = new Editor({
            el: this.$refs.mount,
            ...this.editorConstructorOptions
        });
        this.installNativeKeyboardHandlers();
    },
    beforeUnmount() {
        if (typeof this.removeNativeKeyboardHandlers === 'function') {
            this.removeNativeKeyboardHandlers();
            this.removeNativeKeyboardHandlers = null;
        }
        this.destroyEditorInstance();
    },
    methods: {
        destroyEditorInstance() {
            if (!this.editor) {
                return;
            }
            try {
                EDITOR_EVENTS.forEach((eventName) => {
                    this.editor.off(eventName);
                });
                this.editor.destroy();
            } catch {
                // Mount may already be detached during route changes.
            }
            this.editor = null;
        },
        invoke(method, ...args) {
            if (!this.editor || typeof this.editor[method] !== 'function') {
                return null;
            }
            return this.editor[method](...args);
        },
        installNativeKeyboardHandlers() {
            const mount = this.$refs.mount;
            if (!mount) {
                return;
            }
            const openKeyboard = (event) => {
                if (
                    event?.target &&
                    typeof event.target.closest === 'function' &&
                    event.target.closest('.toastui-editor-toolbar')
                ) {
                    return;
                }
                ensureToastUiEditorShowsSoftKeyboard({
                    mountEl: mount,
                    invokeFocus: () => this.invoke('focus'),
                    platform: Capacitor.getPlatform(),
                    isNativePlatform: Capacitor.isNativePlatform()
                });
            };
            mount.addEventListener('touchend', openKeyboard, { passive: true });
            mount.addEventListener('click', openKeyboard);
            this.removeNativeKeyboardHandlers = () => {
                mount.removeEventListener('touchend', openKeyboard);
                mount.removeEventListener('click', openKeyboard);
            };
        }
    }
};
</script>

<style scoped>
.toast-ui-editor-mount {
    width: 100%;
}

.toast-ui-editor-mount--resizable {
    resize: vertical;
    overflow: auto;
}

.toast-ui-editor-mount--resizable :deep(textarea) {
    resize: vertical;
}

/* Global h1 { color: #fff } would make heading options invisible on the light popup. */
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading h1),
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading h2),
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading h3),
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading h4),
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading h5),
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading h6),
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading p),
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading li),
.toast-ui-editor-mount :deep(.toastui-editor-popup-add-heading li div) {
    color: #333;
}
</style>

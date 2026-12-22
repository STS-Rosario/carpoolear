<template>
    <transition name="modal">
        <div class="modal-mask" @click.self="requestModalClose">
            <div class="modal-wrapper">
                <div
                    class="modal-container"
                    :class="{ 'modal-container--large': size === 'large' }"
                    v-clickoutside="onModalClickOutside"
                    :id="name"
                >
                    <div class="modal-header modal-header-with-close">
                        <slot name="header"></slot>
                        <button
                            type="button"
                            class="modal-header-close btn btn-link"
                            :aria-label="$t('cerrar')"
                            @click="requestModalClose"
                        >
                            <i class="fa fa-times" aria-hidden="true"></i>
                        </button>
                    </div>

                    <div class="modal-body">
                        <slot name="body"></slot>
                    </div>

                    <div class="modal-footer" v-if="!hideFooter">
                        <slot name="footer">
                            <AppButton
                                variant="secondary"
                                @click="$emit('close')"
                            >
                                {{ $t('cerrar') }}
                            </AppButton>
                        </slot>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script>
import AppButton from './ui/AppButton.vue';

export default {
    name: 'modal',
    components: {
        AppButton
    },
    data() {
        return {
            // Avoid treating the same click that opened the modal (e.g. table row) as an outside click.
            outsideDismissReady: false
        };
    },
    mounted() {
        window.addEventListener('keydown', this.onModalDocumentEscape);
        setTimeout(() => {
            this.outsideDismissReady = true;
        }, 0);
    },
    beforeUnmount() {
        window.removeEventListener('keydown', this.onModalDocumentEscape);
    },
    methods: {
        requestModalClose() {
            if (typeof this.clickOutside === 'function') {
                this.clickOutside();
            }
            this.$emit('close');
        },
        onModalClickOutside() {
            if (!this.outsideDismissReady) {
                return;
            }
            this.requestModalClose();
        },
        onModalDocumentEscape(event) {
            if (event.key === 'Escape') {
                this.requestModalClose();
            }
        }
    },

    props: {
        hideFooter: {
            required: false
        },
        clickOutside: {
            required: false
        },
        name: {
            required: false
        },
        size: {
            type: String,
            default: 'default',
            validator: (value) => ['default', 'large'].includes(value)
        },
        // Absorb legacy unused attrs so they do not fall through as HTML title/body.
        title: {
            type: String,
            default: ''
        },
        body: {
            type: String,
            default: ''
        }
    }
};
</script>

<style scoped>
.modal-mask {
    position: fixed;
    z-index: 9998;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    box-sizing: border-box;
    transition: opacity 0.3s ease;
}

.modal-wrapper {
    display: flex;
    width: fit-content;
    max-width: 100%;
    justify-content: center;
    flex: 0 1 auto;
    min-height: 0;
}

.modal-container {
    width: fit-content;
    max-width: min(32rem, calc(100vw - 2rem));
    max-height: calc(100vh - 2rem);
    margin: 0;
    padding: 1.25rem 1.5rem;
    background: var(--ds-card-bg, #fff);
    border-radius: var(--ds-card-radius, 20px);
    box-shadow: var(--ds-card-shadow, 3px 3px 7.3px 0 rgba(0, 0, 0, 0.05));
    transition: all 0.3s ease;
    color: #333333;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-height: 0;
}

.modal-container--large {
    width: min(64rem, calc(100vw - 2rem));
    max-width: min(64rem, calc(100vw - 2rem));
    max-height: calc(100vh - 2rem);
}

.modal-mask .modal-wrapper .modal-container {
    padding: 1.5rem 1.5rem 2rem;
    gap: 0.75rem;
}

.modal-container :deep(p),
.modal-container :deep(label),
.modal-container :deep(h3),
.modal-container :deep(li) {
    color: #333333;
}

.modal-container :deep(a:not(.app-button)) {
    color: var(--ds-action, #1e5f9e);
}

.modal-container :deep(a.app-button) {
    text-decoration: none;
}

.modal-header {
    position: relative;
    flex-shrink: 0;
    border-bottom: none;
    padding: 0;
    text-align: left;
}

.modal-mask .modal-container .modal-header {
    margin-bottom: 0;
}

.modal-header::before,
.modal-header::after {
    content: none;
    display: none;
}

.modal-header-with-close {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
}

.modal-mask .modal-container .modal-header-with-close {
    align-items: center;
}

.modal-header-close {
    flex-shrink: 0;
    margin-left: auto;
    padding: 0 0.25rem;
    line-height: 1;
    font-size: 1.25rem;
    color: #333 !important;
    text-decoration: none !important;
}

.modal-mask .modal-container .modal-header-close {
    padding: 0;
}

.modal-header h3,
.modal-header :deep(h3) {
    margin: 0;
    flex: 1;
    min-width: 0;
    text-align: left;
}

.modal-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    margin: 20px 0;
    padding: 0;
}

.modal-mask .modal-container .modal-body {
    margin: 0;
}

.modal-footer {
    flex-shrink: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6rem;
    text-align: center;
    border-top: none;
    padding-bottom: 1.5rem;
}

.modal-mask .modal-container .modal-footer {
    padding: 0;
}

/*
    * The following styles are auto-applied to elements with
    * transition="modal" when their visibility is toggled
    * by Vue.js.
    *
    * You can easily play with the modal transition by editing
    * these styles.
    */

.modal-enter {
    opacity: 0;
}

.modal-leave-active {
    opacity: 0;
}

.modal-enter .modal-container,
.modal-leave-active .modal-container {
    -webkit-transform: scale(1.1);
    transform: scale(1.1);
}
</style>

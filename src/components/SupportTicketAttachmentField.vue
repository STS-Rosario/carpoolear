<template>
    <div class="support-ticket-attachment-field">
        <p v-if="showHint" class="help-block support-ticket-attachment-field__hint">
            {{ $t('maximoImagenesTicket', { count: maxCount }) }}
            <span v-if="modelValue.length" class="support-ticket-attachment-field__count">
                ({{ modelValue.length }}/{{ maxCount }})
            </span>
        </p>
        <ul
            v-if="modelValue.length"
            class="support-ticket-attachment-field__list list-unstyled"
        >
            <li
                v-for="(file, index) in modelValue"
                :key="fileKey(file, index)"
                class="support-ticket-attachment-field__item"
            >
                <span class="support-ticket-attachment-field__name" :title="file.name">{{ file.name }}</span>
                <AppButton
                    type="button"
                    variant="tertiary"
                    size="sm"
                    class="support-ticket-attachment-field__remove"
                    :aria-label="$t('quitarImagenAdjunta')"
                    @click="removeAt(index)"
                >
                    {{ $t('quitarSolicitudAmigo') }}
                </AppButton>
            </li>
        </ul>
        <input
            ref="fileInput"
            type="file"
            class="support-ticket-attachment-field__input"
            :accept="imageUploadAccept"
            multiple
            tabindex="-1"
            aria-hidden="true"
            @change="onFileChange"
        />
        <AppButton
            type="button"
            variant="secondary"
            class="support-ticket-attachment-field__add"
            :disabled="atMax"
            @click="openPicker"
        >
            {{ $t('adjuntarImagenes') }}
        </AppButton>
    </div>
</template>

<script>
import { useAuthStore } from '../stores/auth';
import { IMAGE_UPLOAD_ACCEPT } from '../utils/imageUpload';
import { appendImageUploadSelection, imageUploadFileKey } from '../utils/imageUploadSelection';
import AppButton from './ui/AppButton.vue';

export default {
    name: 'SupportTicketAttachmentField',
    components: { AppButton },
    props: {
        modelValue: {
            type: Array,
            default: () => []
        },
        maxCount: {
            type: Number,
            required: true
        },
        showHint: {
            type: Boolean,
            default: true
        }
    },
    emits: ['update:modelValue'],
    data() {
        return {
            imageUploadAccept: IMAGE_UPLOAD_ACCEPT
        };
    },
    computed: {
        atMax() {
            return this.modelValue.length >= this.maxCount;
        }
    },
    methods: {
        fileKey(file, index) {
            const key = imageUploadFileKey(file);
            return key || `file-${index}`;
        },
        openPicker() {
            if (this.atMax) {
                return;
            }
            this.$refs.fileInput.click();
        },
        onFileChange(event) {
            const { files, rejected } = appendImageUploadSelection(
                this,
                event,
                this.modelValue,
                event.target.files,
                {
                    limit: this.maxCount,
                    config: useAuthStore().appConfig
                }
            );
            if (!rejected) {
                this.$emit('update:modelValue', files);
            }
        },
        removeAt(index) {
            const next = this.modelValue.filter((_, i) => i !== index);
            this.$emit('update:modelValue', next);
        },
        resetInput() {
            const input = this.$refs.fileInput;
            if (input) {
                input.value = '';
            }
        }
    }
};
</script>

<style scoped>
.support-ticket-attachment-field__input {
    position: absolute;
    width: 0;
    height: 0;
    opacity: 0;
    overflow: hidden;
    pointer-events: none;
}

.support-ticket-attachment-field__hint {
    color: var(--ds-input-hint, #737373);
}

.support-ticket-attachment-field__list,
.support-ticket-attachment-field__name {
    color: var(--ds-text-primary, var(--ds-input-text, #22211f));
}

.support-ticket-attachment-field__list {
    margin: 0.5rem 0;
}

.support-ticket-attachment-field__item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
}

.support-ticket-attachment-field__name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.95rem;
}

.support-ticket-attachment-field__remove {
    flex-shrink: 0;
    padding: 0.15rem 0.5rem;
    min-height: auto;
}

.support-ticket-attachment-field__count {
    opacity: 0.85;
}

.support-ticket-attachment-field__add {
    margin-top: 0.25rem;
}
</style>
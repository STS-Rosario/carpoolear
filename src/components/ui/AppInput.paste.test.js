// @vitest-environment happy-dom

import { defineComponent } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import AppInput from './AppInput.vue';
import { applyDigitsOnlyPasteToModel } from '../../services/utility.js';

const PhonePasteHarness = defineComponent({
    components: { AppInput },
    data() {
        return { phone: '' };
    },
    template:
        '<AppInput id="input-phone" v-model="phone" maxlength="20" type="tel" @paste="onPhonePaste" />',
    methods: {
        onPhonePaste(event) {
            applyDigitsOnlyPasteToModel(event, (value) => {
                this.phone = value;
            });
        }
    }
});

describe('AppInput paste with v-model', () => {
    it('updates parent model when pasting a formatted phone number', async () => {
        const wrapper = mount(PhonePasteHarness, {
            global: {
                directives: {
                    jump: {},
                    maska: () => {}
                }
            }
        });

        const input = wrapper.find('#input-phone').element;
        const event = {
            type: 'paste',
            preventDefault: vi.fn(),
            target: input,
            clipboardData: {
                getData: (type) =>
                    type === 'text/plain' || type === 'Text' ? '+5493415551234' : ''
            }
        };

        wrapper.vm.onPhonePaste(event);

        expect(wrapper.vm.phone).toBe('5493415551234');
        expect(input.value).toBe('5493415551234');
    });
});

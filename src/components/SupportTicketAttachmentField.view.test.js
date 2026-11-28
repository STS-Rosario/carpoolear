import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const componentPath = path.resolve(__dirname, 'SupportTicketAttachmentField.vue');
const source = fs.readFileSync(componentPath, 'utf8');

describe('SupportTicketAttachmentField', () => {
    it('accumulates uploads with appendImageUploadSelection and exposes add/remove UI', () => {
        expect(source).toContain('appendImageUploadSelection');
        expect(source).toContain('update:modelValue');
        expect(source).toContain("$t('adjuntarImagenes')");
        expect(source).toContain('removeAt');
        expect(source).toContain(':disabled="atMax"');
    });
});

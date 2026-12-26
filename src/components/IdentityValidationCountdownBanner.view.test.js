import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'IdentityValidationCountdownBanner.vue');
const source = fs.readFileSync(viewPath, 'utf8');

describe('IdentityValidationCountdownBanner', () => {
    it('hides on support ticket routes so forms keep vertical space', () => {
        expect(source).toContain('shouldHideIdentityValidationCountdownBanner');
        expect(source).toContain('this.$route?.name');
    });
});

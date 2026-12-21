import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const bannerPath = path.resolve(
    __dirname,
    '../PendingRatingsBanner.vue'
);
const headerPath = path.resolve(__dirname, 'HeaderApp.vue');
const headerSource = fs.readFileSync(headerPath, 'utf8');

describe('PendingRatingsBanner', () => {
    it('uses cream prompt-banner styling with i18n banner text', () => {
        const bannerSource = fs.readFileSync(bannerPath, 'utf8');
        expect(bannerSource).toContain('pending-ratings-banner');
        expect(bannerSource).toMatch(/margin-top:\s*0\.75rem/);
        expect(bannerSource).toContain('home-prompt-banner');
        expect(bannerSource).toContain("$t('pendingRatingsBanner')");
        expect(bannerSource).toContain("name: 'my-trips'");
        expect(bannerSource).not.toContain('#c00');
        expect(bannerSource).not.toContain('#f0ad4e');
    });
});

describe('HeaderApp pending ratings banner', () => {
    it('does not render PendingRatingsBanner in the fixed header', () => {
        expect(headerSource).not.toContain('<PendingRatingsBanner />');
    });
});

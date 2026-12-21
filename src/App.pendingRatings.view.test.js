import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const appPath = path.resolve(__dirname, 'App.vue');
const appSource = fs.readFileSync(appPath, 'utf8');

describe('App.vue pending ratings banner placement', () => {
    it('renders PendingRatingsBanner in main content before router-view', () => {
        expect(appSource).toContain('<PendingRatingsBanner />');
        const mainIndex = appSource.indexOf('<main id="main">');
        const bannerIndex = appSource.indexOf('<PendingRatingsBanner />');
        const routerViewIndex = appSource.indexOf('<router-view></router-view>');
        expect(mainIndex).toBeGreaterThan(-1);
        expect(bannerIndex).toBeGreaterThan(mainIndex);
        expect(routerViewIndex).toBeGreaterThan(bannerIndex);
        expect(appSource).toContain('view-container');
    });
});

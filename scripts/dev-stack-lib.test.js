import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { apiBaseUrl, HEALTH_PATH } = require('./dev-stack-lib.js');

describe('dev-stack-lib', () => {
    it('builds default API base URL', () => {
        expect(apiBaseUrl()).toBe('http://127.0.0.1:8000');
    });

    it('uses public health path', () => {
        expect(HEALTH_PATH).toBe('/api/health');
    });
});
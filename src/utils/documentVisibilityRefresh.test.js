// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { createVisibleTabRefreshHandler } from './documentVisibilityRefresh.js';

describe('createVisibleTabRefreshHandler', () => {
    it('runs the callback when the document becomes visible', () => {
        const onVisible = vi.fn();
        const handler = createVisibleTabRefreshHandler(onVisible);

        Object.defineProperty(document, 'visibilityState', {
            configurable: true,
            value: 'hidden'
        });
        handler();
        expect(onVisible).not.toHaveBeenCalled();

        Object.defineProperty(document, 'visibilityState', {
            configurable: true,
            value: 'visible'
        });
        handler();
        expect(onVisible).toHaveBeenCalledTimes(1);
    });
});

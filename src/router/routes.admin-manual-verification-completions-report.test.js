import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const routesSource = fs
    .readFileSync(path.join(__dirname, 'routes.js'), 'utf8')
    .replace(/\r\n/g, '\n');

function routeBlock(name) {
    const nameIndex = routesSource.indexOf(`name: '${name}'`);
    if (nameIndex === -1) {
        return '';
    }
    const start = routesSource.lastIndexOf('{\n        path:', nameIndex);
    const end = routesSource.indexOf('\n    }', nameIndex);
    return routesSource.slice(start, end);
}

describe('admin manual verification completions report route', () => {
    it('lazy-loads the report view', () => {
        expect(routesSource).toContain(
            "const AdminManualVerificationCompletionsReport = () => import('../components/views/AdminManualVerificationCompletionsReport.vue');"
        );
    });

    it('is an admin page gated by manual review permission', () => {
        const block = routeBlock('admin-manual-verification-completions-report');

        expect(block).toContain("path: '/admin/manual-verification-completions-report'");
        expect(block).toContain('component: AdminManualVerificationCompletionsReport');
        expect(block).toContain('beforeEnter: authAdmin');
        expect(block).toContain('adminPermission: ADMIN_PERMISSIONS.IdentityManualReview');
        expect(block).toContain("titleKey: 'adminNavReporteVerificacionesManuales'");
    });
});

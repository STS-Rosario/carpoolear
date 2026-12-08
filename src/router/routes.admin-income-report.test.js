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

describe('admin income report route', () => {
    it('lazy-loads the report view', () => {
        expect(routesSource).toContain(
            "const AdminIncomeReport = () => import('../components/views/AdminIncomeReport.vue');"
        );
    });

    it('is an admin page gated by income report permission', () => {
        const block = routeBlock('admin-income-report');

        expect(block).toContain("path: '/admin/income-report'");
        expect(block).toContain('component: AdminIncomeReport');
        expect(block).toContain('beforeEnter: authAdmin');
        expect(block).toContain('adminPermission: ADMIN_PERMISSIONS.IncomeReportView');
        expect(block).toContain("titleKey: 'adminNavReporteIngresos'");
    });
});

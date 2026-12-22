import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const routesSource = fs.readFileSync(
    path.resolve(__dirname, 'routes.js'),
    'utf8'
);

function routeBlock(routeName) {
    const pattern = new RegExp(
        `name:\\s*'${routeName}'[\\s\\S]*?(?=\\n\\s*\\},\\n\\s*\\{|$)`
    );
    return routesSource.match(pattern)?.[0] ?? '';
}

describe('club_carpoolear_settings route', () => {
    it('registers /setting/club-carpoolear under account settings', () => {
        expect(routesSource).toMatch(
            /path:\s*'club-carpoolear'[\s\S]*?name:\s*'club_carpoolear_settings'/
        );
        const block = routeBlock('club_carpoolear_settings');
        expect(block).toContain('ClubCarpoolearSettings');
        expect(block).toContain("titleKey: 'clubCarpoolearSettingsTitle'");
    });
});

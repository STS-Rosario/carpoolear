import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ANDROID_MAIN_GLOB = path.resolve(
    __dirname,
    '../../android/app/src/main/assets/public/js'
);
const IOS_MAIN_GLOB = path.resolve(
    __dirname,
    '../../ios/App/App/public/js'
);

function findMainBundle(dir) {
    if (!fs.existsSync(dir)) {
        return null;
    }
    const main = fs
        .readdirSync(dir)
        .filter((name) => name.startsWith('main.') && name.endsWith('.js'))
        .sort()
        .pop();
    return main ? path.join(dir, main) : null;
}

const LEGACY_HEADER_APORTAR_EXTERNAL = /donationLinkProps:\(\)=>[^,]*\/aportar/;

describe('native Capacitor bundle header donate navigation', () => {
    it.each([
        ['android', findMainBundle(ANDROID_MAIN_GLOB)],
        ['ios', findMainBundle(IOS_MAIN_GLOB)]
    ])(
        '%s main bundle does not use legacy external /aportar header links',
        (_platform, mainPath) => {
            if (!mainPath) {
                return;
            }
            const source = fs.readFileSync(mainPath, 'utf8');
            expect(source).not.toMatch(LEGACY_HEADER_APORTAR_EXTERNAL);
        }
    );
});

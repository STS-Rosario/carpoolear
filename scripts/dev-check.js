#!/usr/bin/env node
/**
 * Quick check: direct API + optional Vite proxy.
 *
 * Usage: npm run dev:check
 */
const {
    apiBaseUrl,
    httpGet,
    DEFAULT_API_HOST,
    DEFAULT_API_PORT,
    HEALTH_PATH
} = require('./dev-stack-lib');

const VITE_ORIGIN = process.env.DEV_CHECK_VITE_ORIGIN || 'http://localhost:8080';

async function main() {
    const apiUrl = `${apiBaseUrl(DEFAULT_API_HOST, DEFAULT_API_PORT)}${HEALTH_PATH}`;
    const proxyUrl = `${VITE_ORIGIN}/api/health`;

    const direct = await httpGet(apiUrl);
    const viaVite = await httpGet(proxyUrl);

    console.log(`API direct (${apiUrl}): ${direct ?? 'unreachable'}`);
    console.log(`API via Vite proxy (${proxyUrl}): ${viaVite ?? 'unreachable'}`);

    if (direct === 503) {
        console.log(
            '\nAPI process is up but health is 503 (database down). Start MySQL (e.g. Laravel Herd) and check DB_* in carpoolear_backend/.env.'
        );
        process.exit(1);
    }

    if (!direct) {
        console.log('\nTip: run `npm run dev:stack` with PHP 8.5+ (CARPOOLEAR_PHP_BIN on Windows if needed).');
        process.exit(1);
    }

    if (!viaVite) {
        console.log('\nVite proxy not up — start with `npm run dev` or `npm run dev:stack`.');
        process.exit(1);
    }

    console.log('\nLocal dev stack looks OK.');
}

main();
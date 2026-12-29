#!/usr/bin/env node
/**
 * Start Laravel API (artisan serve) + Vite dev server in one command.
 *
 * Usage (from carpoolear/): npm run dev:stack
 */
const path = require('path');
const {
    resolveBackendDir,
    assertPhpAtLeast85,
    apiBaseUrl,
    waitForApiReady,
    spawnArtisanServe,
    spawnNpmDev,
    killChild,
    DEFAULT_API_HOST,
    DEFAULT_API_PORT
} = require('./dev-stack-lib');

async function main() {
    const frontendDir = path.resolve(__dirname, '..');
    const backendDir = resolveBackendDir();

    if (!backendDir) {
        console.error(
            'Could not find carpoolear_backend. Set CARPOOLEAR_BACKEND_DIR to your backend path.'
        );
        process.exit(1);
    }

    const baseUrl = apiBaseUrl(DEFAULT_API_HOST, DEFAULT_API_PORT);
    const phpBin = await assertPhpAtLeast85();
    if (!phpBin) {
        process.exit(1);
    }

    console.log(`Backend: ${backendDir}`);
    console.log(`API:     ${baseUrl} (proxied from http://localhost:8080/api)`);
    console.log(`PHP:     ${phpBin}`);
    console.log('Starting php artisan serve…');

    const apiChild = spawnArtisanServe(backendDir, phpBin, DEFAULT_API_HOST, DEFAULT_API_PORT);
    let viteChild = null;

    const shutdown = () => {
        killChild(viteChild);
        killChild(apiChild);
        process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    const ready = await waitForApiReady(baseUrl);
    if (!ready) {
        console.error(`API did not respond at ${baseUrl}${require('./dev-stack-lib').HEALTH_PATH} within timeout.`);
        killChild(apiChild);
        process.exit(1);
    }

    console.log('API is up. Starting Vite (npm run dev)…');
    viteChild = spawnNpmDev(frontendDir);

    viteChild.on('exit', (code) => {
        killChild(apiChild);
        process.exit(code ?? 0);
    });
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
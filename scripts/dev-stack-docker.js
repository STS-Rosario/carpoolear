#!/usr/bin/env node
/**
 * Start backend via docker compose, then Vite.
 *
 * Usage: npm run dev:stack:docker
 */
const path = require('path');
const {
    resolveBackendDir,
    apiBaseUrl,
    waitForApiReady,
    runDockerComposeBackend,
    spawnNpmDev,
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

    console.log(`Starting Docker stack in ${backendDir}…`);
    await runDockerComposeBackend(backendDir);

    const baseUrl = apiBaseUrl(DEFAULT_API_HOST, DEFAULT_API_PORT);
    console.log(`Waiting for API at ${baseUrl}…`);

    const ready = await waitForApiReady(baseUrl, { timeoutMs: 180000 });
    if (!ready) {
        console.error('Docker API did not become ready in time.');
        process.exit(1);
    }

    console.log('API is up. Starting Vite…');
    const viteChild = spawnNpmDev(frontendDir);
    viteChild.on('exit', (code) => process.exit(code ?? 0));
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
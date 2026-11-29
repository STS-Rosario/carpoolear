const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const DEFAULT_BACKEND_DIR = path.resolve(__dirname, '../../carpoolear_backend');
const DEFAULT_API_HOST = '127.0.0.1';
const DEFAULT_API_PORT = 8000;
const HEALTH_PATH = '/api/health';
const HEALTH_TIMEOUT_MS = 120000;
const HEALTH_POLL_MS = 1000;

function resolveBackendDir() {
    const fromEnv = process.env.CARPOOLEAR_BACKEND_DIR;
    if (fromEnv && fs.existsSync(fromEnv)) {
        return path.resolve(fromEnv);
    }

    if (fs.existsSync(DEFAULT_BACKEND_DIR)) {
        return DEFAULT_BACKEND_DIR;
    }

    return null;
}

function apiBaseUrl(host = DEFAULT_API_HOST, port = DEFAULT_API_PORT) {
    return `http://${host}:${port}`;
}

function httpGet(url, timeoutMs = 5000) {
    return new Promise((resolve) => {
        const req = http.get(url, (res) => {
            res.resume();
            resolve(res.statusCode);
        });
        req.on('error', () => resolve(null));
        req.setTimeout(timeoutMs, () => {
            req.destroy();
            resolve(null);
        });
    });
}

async function waitForApiReady(baseUrl, options = {}) {
    const deadline = Date.now() + (options.timeoutMs || HEALTH_TIMEOUT_MS);
    const healthUrl = `${baseUrl}${HEALTH_PATH}`;

    while (Date.now() < deadline) {
        const status = await httpGet(healthUrl);
        if (status && status >= 200 && status < 500) {
            return true;
        }
        await new Promise((r) => setTimeout(r, options.pollMs || HEALTH_POLL_MS));
    }

    return false;
}

function spawnArtisanServe(backendDir, host = DEFAULT_API_HOST, port = DEFAULT_API_PORT) {
    const isWin = process.platform === 'win32';
    const child = spawn(
        'php',
        ['artisan', 'serve', `--host=${host}`, `--port=${String(port)}`],
        {
            cwd: backendDir,
            stdio: ['ignore', 'pipe', 'pipe'],
            shell: isWin,
            env: { ...process.env }
        }
    );

    child.stdout.on('data', (chunk) => {
        process.stdout.write(`[api] ${chunk}`);
    });
    child.stderr.on('data', (chunk) => {
        process.stderr.write(`[api] ${chunk}`);
    });

    return child;
}

function spawnNpmDev(frontendDir) {
    const isWin = process.platform === 'win32';
    const npmCmd = isWin ? 'npm.cmd' : 'npm';

    return spawn(npmCmd, ['run', 'dev'], {
        cwd: frontendDir,
        stdio: 'inherit',
        shell: isWin,
        env: { ...process.env }
    });
}

function killChild(child) {
    if (!child || child.killed) {
        return;
    }

    try {
        if (process.platform === 'win32') {
            spawn('taskkill', ['/pid', String(child.pid), '/f', '/t'], { stdio: 'ignore', shell: true });
        } else {
            child.kill('SIGTERM');
        }
    } catch {
        // ignore
    }
}

function runDockerComposeBackend(backendDir) {
    return new Promise((resolve, reject) => {
        const isWin = process.platform === 'win32';
        const child = spawn(
            'docker',
            ['compose', 'up', '-d'],
            {
                cwd: backendDir,
                stdio: 'inherit',
                shell: isWin
            }
        );

        child.on('error', reject);
        child.on('exit', (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`docker compose exited with code ${code}`));
            }
        });
    });
}

module.exports = {
    DEFAULT_API_HOST,
    DEFAULT_API_PORT,
    HEALTH_PATH,
    resolveBackendDir,
    apiBaseUrl,
    waitForApiReady,
    spawnArtisanServe,
    spawnNpmDev,
    killChild,
    runDockerComposeBackend,
    httpGet
};
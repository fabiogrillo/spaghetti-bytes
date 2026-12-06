// Startup smoke tests. They load the real server.js the way Vercel does
// (NODE_ENV=production), so an incompatible dependency bump fails here
// instead of in production. Run with `npm test` from /server.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const os = require('node:os');
const path = require('node:path');

const SERVER_PATH = path.join(__dirname, '..', 'server.js');

const TEST_ENV = {
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://127.0.0.1:1/spaghetti-bytes-test',
    SESSION_SECRET: 'test-session-secret',
    JWT_SECRET: 'test-jwt-secret',
};

test('refuses to start when a required secret is missing', () => {
    const env = { ...process.env, ...TEST_ENV };
    delete env.JWT_SECRET;

    // Run from a temp dir so dotenv cannot fill the gap from a local .env file
    const result = spawnSync(process.execPath, ['-e', `require(${JSON.stringify(SERVER_PATH)})`], {
        cwd: os.tmpdir(),
        env,
        encoding: 'utf8',
        timeout: 20000,
    });

    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Missing required environment variables: JWT_SECRET/);
});

test('sanitize strips operator and dotted keys at any depth', () => {
    const { sanitize } = require('../middleware/mongoSanitize');
    const body = {
        email: { $gt: '' },
        name: 'ok',
        'a.b': 1,
        list: [{ $where: 'sleep(1000)', keep: true }],
    };

    assert.equal(sanitize(body), true);
    assert.deepEqual(body, { email: {}, name: 'ok', list: [{ keep: true }] });
    assert.equal(sanitize({ clean: ['x', { y: 1 }] }), false);
});

test('parseQuery drops operator keys from the query string', () => {
    const { parseQuery } = require('../middleware/mongoSanitize');
    assert.deepEqual({ ...parseQuery('page=2&$where=1&a.b=3&tag=x&tag=y') }, { page: '2', tag: ['x', 'y'] });
});

test('production app', async (t) => {
    let server;
    let baseUrl;

    t.before(async () => {
        Object.assign(process.env, TEST_ENV);

        // Keep the module from connecting to MongoDB and calling app.listen()
        const mongoose = require('mongoose');
        mongoose.connect = () => new Promise(() => {});

        const app = require(SERVER_PATH);
        server = app.listen(0);
        await new Promise((resolve) => server.once('listening', resolve));
        baseUrl = `http://127.0.0.1:${server.address().port}`;
    });

    t.after(() => server && server.close());

    await t.test('serves a request carrying a query string', async () => {
        const res = await fetch(`${baseUrl}/api/auth/check?email[$ne]=x&$where=1`);
        assert.equal(res.status, 200);
        assert.deepEqual(await res.json(), { authenticated: false });
    });

    await t.test('rejects an operator-injected login body with a validation error', async () => {
        const res = await fetch(`${baseUrl}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: { $gt: '' }, password: 'x' }),
        });
        assert.equal(res.status, 400);
    });

    await t.test('returns JSON 404 for unknown routes', async () => {
        const res = await fetch(`${baseUrl}/api/does-not-exist`);
        assert.equal(res.status, 404);
        assert.deepEqual(await res.json(), { message: 'Route not found' });
    });
});

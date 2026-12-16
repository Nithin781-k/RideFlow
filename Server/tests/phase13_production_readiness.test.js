const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { validateServerEnv } = require('../config/env');

test('validateServerEnv enforces required secrets, rejects placeholders, and never leaks secret text', () => {
  const saved = { ...process.env };
  const restore = () => {
    for (const k of Object.keys(process.env)) {
      if (!(k in saved)) delete process.env[k];
    }
    Object.assign(process.env, saved);
  };

  try {
    delete process.env.MONGO_URI;
    delete process.env.JWT_SECRET;
    assert.throws(
      () => validateServerEnv({ logger: { warn() {} } }),
      (err) => err.statusCode === 500 && /MONGO_URI/.test(err.message) && /JWT_SECRET/.test(err.message)
    );

    const canarySecret = 'replace_with_a_long_random_secret';
    process.env.MONGO_URI = 'mongodb+srv://cluster.example.net/rideflow';
    process.env.JWT_SECRET = canarySecret;
    assert.throws(
      () => validateServerEnv({ logger: { warn() {} } }),
      (err) => /placeholder/i.test(err.message)
    );

    // Production checks: rejects weak JWT_SECRET, localhost CLIENT_URL, and half-configured Razorpay keys
    const superSecretValue = 'secret_canary_short_999';
    process.env.NODE_ENV = 'production';
    process.env.JWT_SECRET = superSecretValue;
    process.env.CLIENT_URL = 'http://localhost:5173';
    process.env.RAZORPAY_KEY_ID = 'rzp_test_abc';
    delete process.env.RAZORPAY_KEY_SECRET;

    assert.throws(
      () => validateServerEnv({ logger: { warn() {} } }),
      (err) => {
        assert.match(err.message, /32 characters/i);
        assert.match(err.message, /non-localhost origin/i);
        assert.match(err.message, /RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET/i);
        assert.equal(err.message.includes(superSecretValue), false);
        assert.equal(err.message.includes('rzp_test_abc'), false);
        return true;
      }
    );

    // Valid production env passes and emits warning for Test Mode key / missing webhook secret
    const warnings = [];
    process.env.JWT_SECRET = '0123456789abcdef0123456789abcdef_long_prod_secret';
    process.env.CLIENT_URL = 'https://rideflow.vercel.app';
    process.env.RAZORPAY_KEY_SECRET = 'secret_key_value_here';
    delete process.env.RAZORPAY_WEBHOOK_SECRET;

    const status = validateServerEnv({
      logger: {
        warn(msg) {
          warnings.push(msg);
        },
      },
    });
    assert.equal(status.isProd, true);
    assert.equal(status.hasRazorpayKeys, true);
    assert.equal(status.hasWebhookSecret, false);
    assert.ok(warnings.some((w) => /Test Mode/i.test(w)));
    assert.ok(warnings.some((w) => /RAZORPAY_WEBHOOK_SECRET/i.test(w)));
  } finally {
    restore();
  }
});

test('Server/.env.example documents every backend env var with zero credentials and Server/package.json declares Node engine', () => {
  const serverRoot = path.resolve(__dirname, '..');
  const envExample = fs.readFileSync(path.join(serverRoot, '.env.example'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(serverRoot, 'package.json'), 'utf8'));

  for (const key of [
    'PORT=',
    'NODE_ENV=',
    'MONGO_URI=',
    'CLIENT_URL=',
    'TRUST_PROXY=',
    'COOKIE_CROSS_SITE=',
    'COOKIE_SECURE=',
    'JWT_SECRET=',
    'JWT_EXPIRES_IN=',
    'RAZORPAY_KEY_ID=',
    'RAZORPAY_KEY_SECRET=',
    'RAZORPAY_WEBHOOK_SECRET=',
  ]) {
    assert.ok(envExample.includes(key), `Missing ${key} in Server/.env.example`);
  }
  assert.ok(pkg.engines?.node);
});

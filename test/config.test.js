const test = require('node:test');
const assert = require('node:assert/strict');
const { getServerConfig } = require('../config');

test('uses the default port when no PORT is provided', () => {
  const config = getServerConfig({ PORT: '', MONGO_URI: '' });

  assert.equal(config.PORT, '5000');
  assert.equal(config.shouldConnectToMongo, false);
});

test('uses provided environment values', () => {
  const config = getServerConfig({ PORT: '4000', MONGO_URI: 'mongodb://localhost:27017/test' });

  assert.equal(config.PORT, '4000');
  assert.equal(config.MONGO_URI, 'mongodb://localhost:27017/test');
  assert.equal(config.shouldConnectToMongo, true);
});

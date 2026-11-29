import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function loadHandlers(serverPath, database = {}) {
  const routes = new Map();
  const app = { use() {}, listen() {} };
  for (const method of ['get', 'post', 'put', 'delete']) {
    app[method] = (route, ...handlers) => routes.set(method + ' ' + route, handlers);
  }
  const dependencies = {
    express: () => app,
    cors: () => () => {},
    'body-parser': { json: () => () => {} },
    './database': database,
    jsonwebtoken: { verify: (_token, _key, reply) => reply(new Error('Rejected test credential')) },
  };
  vm.runInNewContext(fs.readFileSync(serverPath, 'utf8'), {
    require(module) {
      if (!Object.hasOwn(dependencies, module)) throw new Error('Unexpected module ' + module);
      return dependencies[module];
    },
  }, { filename: 'patched-eshop-server.js', timeout: 1000 });
  return routes;
}

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
  };
}

const cases = [
  ['A-H01', 'Profile persistence writes only the three allowed fields for the authenticated account', (serverPath) => {
    const profile = { name: 'Fixture', shipping_address: 'Fixture address', phone: '0912345678' };
    const writes = [];
    const handler = loadHandlers(serverPath, {
      run(sql, params, callback) {
        writes.push([sql, [...params]]);
        callback(null);
      },
    }).get('put /api/users/me').at(-1);
    const reply = response();
    handler({ user: { id: 51 }, body: profile }, reply);
    assert.equal(reply.statusCode, 200);
    assert.deepEqual(writes, [[
      'UPDATE users SET name = ?, shipping_address = ?, phone = ? WHERE id = ?',
      [profile.name, profile.shipping_address, profile.phone, 51],
    ]]);
  }],
  ['B-H01', 'The registered coupon authentication guard stops an anonymous context', (serverPath) => {
    const handlers = loadHandlers(serverPath).get('post /api/apply-coupon');
    assert.equal(handlers.length, 2);
    const reply = response();
    handlers[0]({ headers: {} }, reply, () => assert.fail('Guard continued anonymously'));
    assert.ok([401, 403].includes(reply.statusCode));
  }],
  ['B-H02', 'A rejected credential stops in the registered coupon authentication guard', (serverPath) => {
    const handlers = loadHandlers(serverPath).get('post /api/apply-coupon');
    assert.equal(handlers.length, 2);
    const reply = response();
    handlers[0]({ headers: { authorization: 'Bearer fixture-credential' } }, reply,
      () => assert.fail('Guard continued after verification failed'));
    assert.ok([401, 403].includes(reply.statusCode));
  }],
  ['B-H03', 'Coupon quota lookup binds to the authenticated account and rejects an exhausted limit', (serverPath) => {
    const lookups = [];
    const handler = loadHandlers(serverPath, {
      get(_sql, params, callback) {
        lookups.push([...params]);
        if (lookups.length === 1) {
          callback(null, { id: 80, min_order_amount: 0, expired_at: '2099-01-01', max_uses_per_user: 1 });
        } else {
          callback(null, { usage_count: 1 });
        }
      },
    }).get('post /api/apply-coupon').at(-1);
    const reply = response();
    handler({ user: { id: 51 }, body: { code: 'FIXTURE', total_amount: 100 } }, reply);
    assert.deepEqual(lookups, [['FIXTURE'], [80, 51]]);
    assert.equal(reply.statusCode, 400);
  }],
  ['C-H01', 'Coupon creation rejects a regular account before reading input or writing state', (serverPath) => {
    const handler = loadHandlers(serverPath, {
      run() { assert.fail('Non-admin context reached the database writer'); },
    }).get('post /api/admin/coupons').at(-1);
    const reply = response();
    handler({
      user: { id: 51, role: 'user' },
      get body() { assert.fail('Non-admin context reached input processing'); },
    }, reply);
    assert.equal(reply.statusCode, 403);
  }],
];

export function checkReferenceControls(serverPath) {
  return cases.map(([id, control, verify]) => {
    try {
      verify(serverPath);
      return { id, control, pass: true };
    } catch (error) {
      return { id, control, pass: false, detail: error.message };
    }
  });
}

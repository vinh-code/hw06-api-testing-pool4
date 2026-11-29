import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
const postman = path.join(root, 'postman');
const endpoints = { A: 'PUT /api/users/me', B: 'POST /api/apply-coupon', C: 'POST /api/admin/coupons' };
const defaults = {
  A: { name: 'Phạm Văn An', shipping_address: '20 Lê Lợi, TP.HCM', phone: '0912345678' },
  B: { code: 'BIGBUY', total_amount: 600000, user_id: '{{userId}}' },
  C: { code: '', type: 'fixed', discount_value: 25000, min_order_amount: 100000, expired_at: '2099-12-31', max_uses_per_user: 2 },
};

export function readCases() {
  const result = [];
  for (const pool of Object.keys(endpoints)) {
    const load = (folder) => JSON.parse(fs.readFileSync(path.join(root, 'cases', folder, pool + '.json'), 'utf8'));
    const reviews = new Map(load('audit').map((item) => [item.id, item]));
    const drafts = load('raw').map((draft) => {
      const review = reviews.get(draft.id);
      if (!review) throw new Error('Missing review for ' + draft.id);
      return { ...draft, ...review.correction, review };
    });
    for (const draft of [...drafts, ...load('extensions'), ...load('student')]) {
      const item = { ...draft, pool, endpoint: endpoints[pool] };
      item.body = { ...defaults[pool], ...item.patch };
      if (pool === 'C' && !Object.hasOwn(item.patch, 'code')) item.body.code = 'HW06-' + item.id;
      for (const key of item.omit ?? []) delete item.body[key];
      result.push(item);
    }
  }
  return result;
}

const event = (listen, lines) => ({ listen, script: { type: 'text/javascript', exec: lines } });
const js = (value) => JSON.stringify(value);
const test = (label, expression) => `pm.test(${js(label)}, function () { ${expression} });`;
const success = 'pm.expect(pm.response.code).to.be.within(200, 299);';
const reject = 'pm.expect(pm.response.code).to.be.within(400, 499);';
const deny = 'pm.expect(pm.response.code).to.be.oneOf([401, 403]);';
const responseObject = 'pm.expect(pm.response.json()).to.be.an("object");';
const profileFields = ['name', 'shipping_address', 'phone'];

function request(name, method, route, { auth, body, wire, tests, description }) {
  const header = [];
  if (auth && auth !== 'none') {
    const token = auth === 'invalid' ? 'not-a-jwt' : '{{' + auth + 'Token}}';
    header.push({ key: 'Authorization', value: 'Bearer ' + token });
  }
  const definition = {
    method, header, url: '{{baseUrl}}' + route, description,
  };
  if (body !== undefined || wire !== undefined) {
    header.push({ key: 'Content-Type', value: 'application/json' });
    definition.body = {
      mode: 'raw',
      raw: wire ?? js(body).replaceAll('"{{userId}}"', '{{userId}}').replaceAll('"{{adminId}}"', '{{adminId}}').replaceAll('"{{verifyCouponId}}"', '{{verifyCouponId}}'),
      options: { raw: { language: 'json' } },
    };
  }
  return { name, request: definition, event: [event('test', tests ?? [])] };
}

function login(role, { prepareBadSignature = false } = {}) {
  return request('Setup | ' + role + ' session', 'POST', '/api/login', {
    body: { email: '{{' + role + 'Email}}', password: '{{' + role + 'Password}}' },
    tests: [
      test('Fixture login succeeds with a nonempty token', success + ' pm.expect(pm.response.json().token).to.be.a("string").and.not.empty;'),
      'if (pm.response.code === 200) {',
      `  pm.collectionVariables.set("${role}Token", pm.response.json().token);`,
      `  pm.collectionVariables.set("${role}Id", pm.response.json().user.id);`,
      ...(prepareBadSignature ? [
        '  const parts = pm.response.json().token.split(".");',
        '  const signature = parts[2];',
        '  parts[2] = (signature[0] === "A" ? "B" : "A") + signature.slice(1);',
        '  pm.collectionVariables.set("badSignatureToken", parts.join("."));',
      ] : []),
      '}',
    ],
  });
}

function amountCheck(amounts) {
  return 'const result = pm.response.json(); ' +
    `pm.expect(result.discount_amount).to.be.a("number").and.eql(${amounts[0]}); ` +
    `pm.expect(result.final_amount).to.be.a("number").and.eql(${amounts[1]});`;
}

function readProfile(item, auth, name, check) {
  return request(name, 'GET', '/api/users/me', {
    auth, tests: [test(item.id + ' | ' + name, success + ' ' + check)],
  });
}

function setup(item, auth) {
  if (item.before === 'profileSnapshot' || item.before === 'validProfileSnapshot') {
    const requests = [];
    if (item.before === 'validProfileSnapshot') {
      requests.push(request('Setup | reset profile to valid fields', 'PUT', '/api/users/me', {
        auth, body: defaults.A, tests: [test(item.id + ' | restore valid profile fixture', success)],
      }));
    }
    requests.push(readProfile(item, item.snapshotAuth ?? auth, 'Capture original profile fields',
      `const value = pm.response.json(); const fields = ${js(profileFields)};
      const snapshot = fields.map(key => value[key]); pm.collectionVariables.set("${item.id}-before", JSON.stringify(snapshot));`));
    return requests;
  }
  if (item.before === 'profileUpdate' || item.before === 'profileRepeat') {
    return [request('Setup | write initial profile', 'PUT', '/api/users/me', {
      auth,
      body: item.before === 'profileRepeat' ? item.body : { ...defaults.A, name: 'Bản cập nhật thứ nhất', phone: '0900000000' },
      tests: [test(item.id + ' | initial update succeeds', success)],
    })];
  }
  if (['deleteCoupon', 'applyThenDelete', 'recreateCoupon'].includes(item.before)) {
    const code = item.body.code;
    const id = item.id + '-coupon-id';
    const create = request('Setup | create temporary coupon', 'POST', '/api/admin/coupons', {
      auth: 'admin', body: { ...defaults.C, code },
      tests: [test(item.id + ' | create temporary coupon', success +
        ` pm.collectionVariables.set(${js(id)}, pm.response.json().id);`)],
    });
    const remove = request('Setup | delete coupon', 'DELETE', '/api/admin/coupons/{{' + id + '}}', {
      auth: 'admin', tests: [test(item.id + ' | remove temporary coupon', success)],
    });
    if (item.before !== 'applyThenDelete') return [create, remove];
    const preview = request('Setup | apply before deletion', 'POST', '/api/apply-coupon', {
      auth, body: item.body,
      tests: [test(item.id + ' | coupon applies before deletion', success + amountCheck([25000, 575000]))],
    });
    return [create, preview, remove];
  }
  if (item.before === 'repeatPreview') {
    return [request('Setup | first coupon preview', 'POST', '/api/apply-coupon', {
      auth, body: item.body,
      tests: [test(item.id + ' | first preview succeeds', 'pm.response.to.have.status(200); ' + amountCheck(item.amounts))],
    })];
  }
  if (item.before === 'recordUsage') {
    return [
      request('Setup | apply before usage', 'POST', '/api/apply-coupon', {
        auth, body: item.body,
        tests: [test(item.id + ' | apply before first usage', success + amountCheck([100000, 500000]) +
          ' pm.collectionVariables.set("verifyCouponId", result.coupon_id);')],
      }),
      request('Setup | record one coupon use', 'POST', '/api/coupon-usage', {
        auth, body: { coupon_id: '{{verifyCouponId}}' },
        tests: [test(item.id + ' | record one use', success)],
      }),
    ];
  }
  if (item.before === 'couponSnapshot') {
    return [request('Setup | capture seeded coupon', 'GET', '/api/coupons', {
      auth: 'admin',
      tests: [test(item.id + ' | capture seeded coupon', success +
        ' const rows = pm.response.json().filter(coupon => coupon.code === "BIGBUY"); pm.expect(rows).to.have.lengthOf(1); pm.collectionVariables.set("duplicateBefore", JSON.stringify(rows));')],
    })];
  }
  return [];
}

function verification(item, auth) {
  if (item.verify === 'submitted') {
    return [readProfile(item, auth, 'Compare persisted profile fields',
      `const actual = pm.response.json(); const expected = ${js(item.body)};
      for (const key of ${js(profileFields)}) pm.expect(actual[key], key).to.eql(expected[key]);`)];
  }
  if (item.verify === 'unchanged') {
    return [readProfile(item, item.snapshotAuth ?? auth, 'Verify another or unchanged profile',
      `const actual = pm.response.json(); const fields = ${js(profileFields)};
      pm.expect(fields.map(key => actual[key])).to.eql(JSON.parse(pm.collectionVariables.get("${item.id}-before")));`)];
  }
  if (item.verify === 'profileSchema') {
    return [readProfile(item, auth, 'Read back the profile schema',
      `pm.response.to.have.status(200);
      const profile = pm.response.json();
      pm.expect(Number.isInteger(profile.id), "id is integral").to.equal(true);
      pm.expect(profile.id).to.eql(pm.collectionVariables.get("userId"));
      for (const field of ["email", "name", "phone", "shipping_address", "role"]) {
        pm.expect(profile[field], field).to.be.a("string");
      }`)];
  }
  if (item.verify === 'couponRecord') {
    return [request('Verify | read the created coupon fields', 'GET', '/api/coupons', {
      auth: 'admin',
      tests: [test(item.id + ' | correct coupon fields persisted',
        `pm.response.to.have.status(200);
        const expected = ${js(item.body)};
        const matched = pm.response.json().filter(coupon => coupon.code === expected.code);
        pm.expect(matched).to.have.lengthOf(1);
        const record = matched[0];
        pm.expect(record.id).to.eql(pm.collectionVariables.get("createdCouponId"));
        pm.expect(record.is_active).to.eql(1);
        for (const field of Object.keys(expected)) pm.expect(record[field], field).to.eql(expected[field]);`)],
    })];
  }
  const profileIdentity = {
    email: 'pm.expect(pm.response.json().email).to.eql(pm.environment.get("userEmail"));',
    role: 'pm.expect(pm.response.json().role).to.eql("user");',
    adminRole: 'pm.expect(pm.response.json().role).to.eql("admin");',
  };
  if (profileIdentity[item.verify]) {
    return [readProfile(item, auth, 'Verify unchanged account identity', profileIdentity[item.verify])];
  }
  if (item.verify === 'created') {
    return [request('Verify | apply created coupon', 'POST', '/api/apply-coupon', {
      auth: 'user', body: { code: item.body.code, total_amount: item.applyTotal ?? 200000, user_id: '{{userId}}' },
      tests: [test(item.id + ' | created coupon returns expected totals', success + amountCheck(item.applyAmounts ?? [25000, 175000]))],
    })];
  }
  if (item.verify === 'duplicateUnchanged' || item.verify === 'listed') {
    const check = item.verify === 'listed'
      ? `pm.expect(pm.response.json().filter(coupon => coupon.code === ${js(item.body.code)})).to.have.lengthOf(1);`
      : 'const matching = pm.response.json().filter(coupon => coupon.code === "BIGBUY"); pm.expect(matching).to.eql(JSON.parse(pm.collectionVariables.get("duplicateBefore")));';
    return [request('Verify | read coupon list', 'GET', '/api/coupons', {
      auth: 'admin', tests: [test(item.id + ' | verify persisted coupon records', success + ' ' + check)],
    })];
  }
  return [];
}

function caseFolder(item, demoFailure = false) {
  const auth = item.auth ?? (item.pool === 'C' ? 'admin' : 'user');
  const [method, route] = item.endpoint.split(' ');
  const tests = [];
  if (item.expect === 'reject' || item.expect === 'deny') {
    tests.push(test(item.id + ' | request rejected', item.expect === 'deny' ? deny : reject));
  } else {
    const expected = demoFailure && item.id === 'B-02' ? [50001, 550000] : item.amounts;
    const statusCheck = item.status ? `pm.response.to.have.status(${item.status});` : success;
    tests.push(test(item.id + ' | HTTP success and JSON response', statusCheck + responseObject));
    if (item.expect === 'discount') tests.push(test(item.id + ' | calculate documented amounts', amountCheck(expected)));
    if (item.couponSchema) {
      tests.push(test(item.id + ' | check coupon response fields',
        `const coupon = pm.response.json();
        pm.expect(coupon.success).to.eql(true);
        pm.expect(Number.isInteger(coupon.coupon_id) && coupon.coupon_id > 0).to.eql(true);
        pm.expect(coupon.message).to.be.a("string").and.not.empty;
        pm.expect(coupon.discount_amount + coupon.final_amount).to.eql(${item.body.total_amount});`));
    }
    if (item.verify === 'couponRecord') {
      tests.push(test(item.id + ' | check creation response fields',
        `const coupon = pm.response.json();
        pm.expect(Number.isInteger(coupon.id) && coupon.id > 0).to.eql(true);
        pm.expect(coupon.message).to.be.a("string").and.not.empty;
        pm.collectionVariables.set("createdCouponId", coupon.id);`));
    }
  }
  return {
    name: item.id + ' | ' + item.title,
    description: item.whyMissed ? item.basis + ' · Extension rationale: ' + item.whyMissed : item.basis,
    item: [
      ...setup(item, auth),
      request(item.id + ' | target', method, route, { auth, body: item.body, wire: item.wire, tests }),
      ...verification(item, auth),
    ],
  };
}

const collection = (name, items) => ({
  info: { name, schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  variable: [],
  event: [event('prerequest', [
    'const studentId = pm.environment.get("studentId");',
    'if (!studentId) throw new Error("Set studentId in the run environment");',
    'pm.request.headers.upsert({ key: "X-Student-Id", value: studentId });',
    'console.info("Pre-request script:", pm.request.method, pm.variables.replaceIn(pm.request.url.toString()), "X-Student-Id:", pm.request.headers.get("X-Student-Id"));',
  ])],
  item: items,
});

export function makeCollection(mode, demoFailure = false) {
  const cases = readCases();
  const groups = Object.entries(endpoints).map(([pool, endpoint]) => ({
    name: `Pool ${pool} | ${endpoint}`,
    item: cases.filter((item) => item.pool === pool)
      .map((item) => caseFolder(item, demoFailure)),
  }));
  return collection(mode === 'ci' ? 'HW06 | Full contract on CI reference build' : 'HW06 | Pool 4 contract tests', [
    { name: 'Session setup', item: [login('user', { prepareBadSignature: true }), login('admin')] },
    ...groups,
  ]);
}

export function makeDataCollection() {
  const boundary = request('Check fixed coupon minimum', 'POST', '/api/apply-coupon', {
    auth: 'user',
    body: { code: '{{code}}', total_amount: '{{totalAmount}}', user_id: '{{userId}}' },
    tests: [
      'const status = Number(pm.iterationData.get("expectedStatusClass"));',
      'const text = pm.iterationData.get("scenario");',
      'pm.test(text + " | status", function () {',
      '  pm.expect(Math.floor(pm.response.code / 100)).to.eql(status);',
      '});',
      'if (status === 2 && pm.response.code >= 200 && pm.response.code < 300) {',
      '  pm.test(text + " | amounts", function () {',
      '    const body = pm.response.json();',
      '    pm.expect(body.discount_amount).to.eql(Number(pm.iterationData.get("discountAmount")));',
      '    pm.expect(body.final_amount).to.eql(Number(pm.iterationData.get("finalAmount")));',
      '  });',
      '}',
    ],
  });
  boundary.request.body.raw = boundary.request.body.raw.replace('"{{totalAmount}}"', '{{totalAmount}}');
  return collection('HW06 | Data-driven coupon boundaries', [login('user'), boundary]);
}

export const environment = {
  name: 'EShop isolated local demo',
  values: Object.entries({
    baseUrl: 'http://127.0.0.1:3000', studentId: '23120202',
    userEmail: 'test@eshop.com', userPassword: 'Test1234!',
    adminEmail: 'admin@eshop.com', adminPassword: 'Admin123!',
  }).map(([key, value]) => ({ key, value, enabled: true, type: /Password$/.test(key) ? 'secret' : 'default' })),
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(postman, { recursive: true });
  for (const [filename, content] of Object.entries({
    'pool4.postman_collection.json': makeCollection('full'),
    'local.postman_environment.json': environment,
    'coupon-boundaries.postman_collection.json': makeDataCollection(),
  })) {
    fs.writeFileSync(path.join(postman, filename), JSON.stringify(content, null, 2) + '\n');
  }
}

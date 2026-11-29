import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import newman from 'newman';
import { checkReferenceControls } from './check-reference-controls.mjs';
import { environment, makeCollection, makeDataCollection, readCases, root } from './build-collection.mjs';

const revision = '85af3ba875c88283615e22cb108f13e2fccaf0e9';
const upstream = 'https://github.com/ttbhanh/eshop-sut.git';
const mode = process.argv[2] ?? 'full';
if (!['full', 'ci', 'data'].includes(mode)) throw new Error('Use full, ci or data');
const work = path.join(root, '.work', 'sut');
const sourceBackend = path.join(work, 'backend');
const output = path.resolve(process.env.HW06_OUTPUT ?? path.join(root, 'raw-results', mode));
const base = 'http://127.0.0.1:3000';
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, stdio: 'inherit' });

fs.mkdirSync(path.dirname(work), { recursive: true });
fs.mkdirSync(output, { recursive: true });
if (!fs.existsSync(path.join(work, '.git'))) {
  const sibling = path.resolve(root, '../eshop-sut');
  run('git', ['clone', fs.existsSync(path.join(sibling, '.git')) ? sibling : upstream, work]);
}
run('git', ['checkout', '--detach', revision], work);
if (!fs.existsSync(path.join(sourceBackend, 'node_modules/sqlite3'))) run('npm', ['ci'], sourceBackend);

const runtime = fs.mkdtempSync(path.join(root, '.work', 'backend-run-'));
const backend = path.join(runtime, 'backend');
fs.mkdirSync(backend);
for (const filename of ['server.js', 'database.js']) {
  const content = execFileSync('git', ['show', revision + ':backend/' + filename], { cwd: work });
  fs.writeFileSync(path.join(backend, filename), content);
}
fs.symlinkSync(path.join(sourceBackend, 'node_modules'), path.join(backend, 'node_modules'), 'dir');
if (mode === 'ci') {
  run('git', ['apply', path.join(root, 'patches', 'ci-reference-contract.patch')], runtime);
  const controls = checkReferenceControls(path.join(backend, 'server.js'));
  fs.writeFileSync(path.join(output, 'security-controls.json'),
    JSON.stringify({ build: 'CI reference patch', mode: 'in-process', cases: controls }, null, 2) + '\n');
  for (const result of controls) {
    console.log(`Reference authorization | ${result.id} | ${result.pass ? 'PASS' : 'FAIL'} | ${result.control}`);
  }
  if (controls.some((result) => !result.pass)) {
    fs.rmSync(runtime, { recursive: true, force: true });
    throw new Error('A reference authorization control failed. See security-controls.json.');
  }
}

try {
  await fetch(base, { signal: AbortSignal.timeout(350) });
  throw new Error('Port 3000 already has an HTTP server. The test runner needs its own isolated SUT.');
} catch (error) {
  if (!(error instanceof TypeError)) throw error;
}
const serverLog = fs.createWriteStream(path.join(output, 'eshop.log'));
const server = spawn(process.execPath, ['--require', path.join(root, 'scripts/loopback.cjs'), 'server.js'], {
  cwd: backend, stdio: ['ignore', 'pipe', 'pipe'],
});
server.stdout.pipe(serverLog, { end: false });
server.stderr.pipe(serverLog, { end: false });
try {
  for (let attempt = 0; ; attempt += 1) {
    if (server.exitCode !== null || attempt === 100) throw new Error('EShop failed to start. See eshop.log.');
    try {
      const response = await fetch(base + '/api/products', { signal: AbortSignal.timeout(500) });
      if (response.ok && (await response.json()).length >= 5) break;
    } catch {
      // Wait for the demo server and its SQLite bootstrap.
    }
    await delay(100);
  }
  run('python3', [path.join(root, 'scripts/seed.py'), path.join(backend, 'database.sqlite')]);
  const runEnvironment = structuredClone(environment);
  runEnvironment.values.find((entry) => entry.key === 'baseUrl').value = base;
  if (process.env.HW06_STUDENT_ID) {
    runEnvironment.values.find((entry) => entry.key === 'studentId').value = process.env.HW06_STUDENT_ID;
  }
  const summaries = new Map((mode === "data" ? [] : readCases())
    .map((item) => [item.id, { id: item.id, pool: item.pool, title: item.title, endpoint: item.endpoint, assertions: [], observed: {} }]));
  const fixtureFailures = [];
  const consoleProof = [];
  const summary = await new Promise((resolve, reject) => {
    const runner = newman.run({
      collection: mode === 'data' ? makeDataCollection() : makeCollection(mode, mode === 'ci' && process.env.HW06_DEMO_FAILURE === '1'),
      iterationData: mode === 'data' ? path.join(root, 'postman', 'coupon-boundaries.csv') : undefined,
      environment: runEnvironment,
      reporters: ['cli', 'htmlextra'],
      reporter: {
        cli: { noConsole: true, noBanner: true },
        htmlextra: { export: path.join(output, 'newman.html'), skipSensitiveData: true, showOnlyFails: false },
      },
      timeoutRequest: 5000,
    }, (error, result) => error ? reject(error) : resolve(result));

    runner.on('console', (error, args) => {
      if (!error && args.messages[0] === 'Pre-request script:') {
        consoleProof.push(args.messages.join(' '));
      }
    });
    runner.on('request', (error, args) => {
      if (error || !args?.response) return;
      const match = args.item.name.match(/^([ABC]-H?\d{2}) \| target$/);
      if (!match) return;
      const record = summaries.get(match[1]);
      record.observed.status = args.response.code;
      record.observed.url = args.request.url.toString();
      try {
        const payload = args.response.json();
        for (const key of ['discount_amount', 'final_amount']) {
          if (typeof payload[key] === 'number') record.observed[key] = payload[key];
        }
      } catch {
        // Some malformed JSON requests are rejected before the JSON handler.
      }
    });
    runner.on('assertion', (error, args) => {
      const match = args.assertion.match(/^([ABC]-H?\d{2}) \|/);
      const assertion = { label: args.assertion, pass: !error };
      if (error) {
        assertion.detail = error.message
          .replace(/eyJ[A-Za-z0-9._-]+/g, '[redacted token]')
          .slice(0, 300);
      }
      if (match) summaries.get(match[1]).assertions.push(assertion);
      else if (error && args.assertion.startsWith("Fixture ")) fixtureFailures.push(assertion);
    });
  });
  const cases = [...summaries.values()].map((item) => ({
    ...item, pass: Object.hasOwn(item.observed, 'status') && item.assertions.length > 0 && item.assertions.every((assertion) => assertion.pass),
  }));
  const result = {
    mode, build: mode === 'ci' ? 'CI reference patch' : 'original EShop', base, revision, studentId: runEnvironment.values.find((entry) => entry.key === 'studentId').value,
    ranAt: new Date().toISOString(), cases,
    iterations: summary.run.stats.iterations.total,
    requests: summary.run.stats.requests.total,
    assertions: summary.run.stats.assertions.total,
    engineFailures: summary.run.failures.length,
    fixtureFailures,
  };
  if (consoleProof.length !== result.requests) {
    throw new Error(`Expected a header log for every request. Observed ${consoleProof.length} logs and ${result.requests} requests.`);
  }
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(result, null, 2) + '\n');
  fs.writeFileSync(path.join(output, 'header-console.txt'), consoleProof.join('\n') + '\n');
  for (const record of [...summaries.values()].filter((item, index, records) => records.findIndex((entry) => entry.pool === item.pool) === index)) {
    const [method, route] = record.endpoint.split(' ');
    const line = consoleProof.find((message) => message.startsWith(`Pre-request script: ${method} ${base}${route} X-Student-Id:`));
    if (line) console.log(line);
  }
  const failed = cases.filter((item) => !item.pass).length;
  const line = mode === 'data'
    ? `${result.iterations} CSV iterations | ${result.engineFailures} assertion failure(s)`
    : `${cases.length - failed}/${cases.length} cases passing`;
  console.log(`HW06 | ${mode} | ${line} | ${result.requests} requests | ${result.assertions} assertions`);
  if (failed || result.engineFailures || fixtureFailures.length) process.exitCode = 1;
} finally {
  if (server.exitCode === null) {
    server.kill();
    await once(server, 'exit');
  }
  serverLog.end();
  fs.rmSync(runtime, { recursive: true, force: true });
}

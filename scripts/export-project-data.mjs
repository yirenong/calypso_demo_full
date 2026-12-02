import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { parse } from '@babel/parser'

const root = process.cwd()
const previousData = fs.existsSync('calypso-project-data.js')
  ? (await import('../calypso-project-data.js')).projectData : null
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replace(/^\uFEFF/, '')
const originalScript = (name, script) => script.includes('calypso-project-data.js')
  ? previousData?.viewDataLogic[name.replaceAll('\\', '/')] || script : script
const files = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const name = path.join(dir, entry.name)
  return entry.isDirectory() ? files(name) : [name]
})
const data = {
  metadata: {
    project: 'calypso', exportedAt: new Date().toISOString(), timezone: 'Asia/Singapore',
    notes: ['Database rows are a local snapshot. The running demo uses generated API data.',
      'Browser localStorage edits and external live readings are not included.',
      'Dynamic view expressions are preserved as source and require adaptation to the destination UI.'],
  },
  jsonFiles: {}, databases: {}, views: {}, viewDataLogic: {},
}
for (const file of files('public').filter(name => name.endsWith('.json'))) {
  data.jsonFiles[path.basename(file)] = JSON.parse(read(file))
}
for (const file of files('api').filter(name => name.endsWith('.json'))) {
  data.jsonFiles[file.replaceAll('\\', '/')] = JSON.parse(read(file))
}
for (const file of files('api').filter(name => name.endsWith('.sqlite'))) {
  const db = new DatabaseSync(path.resolve(file), { readOnly: true })
  const tables = {}
  for (const table of db.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' ORDER BY name").all()) {
    const quoted = '"' + table.name.replaceAll('"', '""') + '"'
    const rows = db.prepare(`SELECT * FROM ${quoted}`).all()
    tables[table.name] = { schema: table.sql, rowCount: rows.length, rows }
  }
  data.databases[file.replaceAll('\\', '/')] = tables
  db.close()
}
function literal(node) {
  if (!node) throw Error('dynamic')
  if (['StringLiteral', 'NumericLiteral', 'BooleanLiteral'].includes(node.type)) return node.value
  if (node.type === 'NullLiteral') return null
  if (node.type === 'ArrayExpression') return node.elements.map(literal)
  if (node.type === 'ObjectExpression') return Object.fromEntries(node.properties.map(p => {
    if (p.type !== 'ObjectProperty' || p.computed) throw Error('dynamic')
    return [p.key.name ?? p.key.value, literal(p.value)]
  }))
  if (node.type === 'UnaryExpression' && node.operator === '-') return -literal(node.argument)
  if (node.type === 'CallExpression' && ['ref', 'reactive'].includes(node.callee.name) && node.arguments.length === 1) return literal(node.arguments[0])
  throw Error('dynamic')
}
for (const file of files('src').filter(name => /\.(vue|js|ts)$/.test(name))) {
  const source = read(file)
  const script = originalScript(file, file.endsWith('.vue') ? source.match(/<script\b[^>]*>([\s\S]*?)<\/script>/)?.[1] || '' : source)
  if (!script) continue
  const key = file.replaceAll('\\', '/')
  const ast = parse(script, { sourceType: 'module', plugins: ['typescript', 'jsx'] })
  const values = {}, dynamicExpressions = {}
  for (const statement of ast.program.body) {
    const declaration = statement.declaration || statement
    if (declaration.type !== 'VariableDeclaration') continue
    for (const item of declaration.declarations) {
      if (item.id.type !== 'Identifier' || !item.init) continue
      try { values[item.id.name] = literal(item.init) }
      catch { dynamicExpressions[item.id.name] = script.slice(item.init.start, item.init.end) }
    }
  }
  data.views[key] = { values, dynamicExpressions }
  // Preserve calculation functions and generated chart logic, including legacy pages.
  data.viewDataLogic[key] = script
}

let fake = originalScript('src/utils/fakeData.js', read('src/utils/fakeData.js')).replace("import axios from 'axios'", '').replace('export function installFakeData()', 'function installFakeData()')
let mqtt = originalScript('src/composables/useMqtt.js', read('src/composables/useMqtt.js')).replace("import { reactive, ref } from 'vue'", '').replace('export function useMqtt()', 'function useMqtt()')
const output = `/** Portable Calypso data. See calypso-project-data.README.md. */
export const projectData = ${JSON.stringify(data, (_key, value) => typeof value === 'bigint' ? value.toString() : value)};
export default projectData;

export function getPageData(page, key) {
  return structuredClone(projectData.views[page].values[key]);
}

/** Install the same demo APIs and serve bundled JSON for every page. */
export function installProjectData(options = {}) {
  const target = options.window || globalThis.window;
  if (!target || target.__CALYPSO_PROJECT_DATA__) return;
  const demo = createDemoData({ ...options, localStorage: options.localStorage || target.localStorage,
    origin: target.location.origin });
  const nativeFetch = target.fetch.bind(target);
  target.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, target.location.origin);
    const name = url.pathname.replace(/^\\//, '');
    if (url.origin === target.location.origin && Object.hasOwn(projectData.jsonFiles, name)) {
      return new Response(JSON.stringify(projectData.jsonFiles[name]), { headers: { 'Content-Type': 'application/json' } });
    }
    return (await demo.request(input instanceof URL ? input.href : input, init)) || nativeFetch(input, init);
  };
  if (options.axios) demo.installAxios();
  target.__ITECC_FAKE_DATA__ = true;
  target.__CALYPSO_PROJECT_DATA__ = true;
  return demo;
}

/** Exact demo generators with isolated storage. No dependencies required. */
export function createDemoData(options = {}) {
  const memory = new Map(Object.entries(options.storage || {}));
  const localStorage = options.localStorage || {
    getItem: key => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, String(value)),
    removeItem: key => memory.delete(key),
  };
  const window = { location: { origin: options.origin || 'http://localhost:5174' } };
  const axios = options.axios || { defaults: {} };
  ${fake}
  return {
    request: fakeFetch,
    tenantSummary: fakeTenantSummary,
    tenantGraph: fakeTenantGraph,
    waterSummary: fakeWaterSummary,
    waterSeries: fakeWaterSeries,
    hierarchy: fakeHierarchy,
    powerRows: fakePowerRows,
    chillerPoints: fakeChillerPoints,
    wasteRows: fakeWasteRows,
    saveWasteRows,
    installAxios,
    constants: { BLOCKS, LEVELS, ENERGY_BLOCKS, TENANT_DEVICES, SHARED_AIRSIDE_KW_RT, SHARED_WATERSIDE_KW_RT },
  };
}

/** Same seeded MQTT demo store, using plain objects instead of Vue refs. */
export function createMqttDemoData(options = {}) {
  const reactive = options.reactive || (value => value);
  const ref = options.ref || (value => ({ value }));
  const window = options.window || {};
  ${mqtt}
  ensureConnected();
  return useMqtt();
}
`
fs.writeFileSync('calypso-project-data.js', output)
console.log(JSON.stringify({ bytes: Buffer.byteLength(output), jsonFiles: Object.keys(data.jsonFiles).length,
  sourceModules: Object.keys(data.views).length,
  databases: Object.fromEntries(Object.entries(data.databases).map(([name, tables]) => [name, Object.fromEntries(Object.entries(tables).map(([table, value]) => [table, value.rowCount]))])) }, null, 2))

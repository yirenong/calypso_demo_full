# Calypso portable data

Send `calypso-project-data.js` to the other project. It is a standalone ES module with no npm dependencies. It contains all project JSON datasets, all rows and table schemas from both local SQLite databases, embedded page values, original page calculation source, and the current demo data generators. It includes legacy backup pages under their original paths.

This file is now applied to the current project. Active pages read their embedded initial values through `getPageData(pagePath, key)`, the startup installer serves bundled JSON and demo APIs, and the MQTT composable uses this module's generator with Vue reactivity. Chart rendering and UI-dependent calculations remain in the page components; their original source is also included in the export for adaptation.

For another browser project, call `installProjectData({ axios })` before mounting the UI (Axios is optional), use `getPageData` for page values, and use `createMqttDemoData({ reactive, ref, window })` when using Vue. The existing `src/utils/fakeData.js` and `src/composables/useMqtt.js` are thin integration wrappers.

```js
import projectData, {
  createDemoData,
  createMqttDemoData,
  getPageData,
  installProjectData,
} from './calypso-project-data.js'

const waterMeters = projectData.jsonFiles['water_meters_combined_full_sorted.json']
const energyTables = projectData.databases['api/power/energy_meters.sqlite']
const meterHistory = energyTables.meter_hourly.rows
const pageValues = projectData.views['src/views/WaterManagement.vue'].values

const demo = createDemoData()
const water = demo.waterSummary('2026-10-11')
const tenants = demo.tenantSummary('2026-10-11')
const response = await demo.request('http://localhost:8081/meta/hierarchy')
const hierarchy = await response.json()
const mqtt = createMqttDemoData()
const hourlyAirside = mqtt.metrics.hourly.airside.business.slot
```

`demo.request(url, options)` returns a standard `Response`, or `null` for an unhandled URL. It preserves the existing project's localhost endpoint routing, query parameters, response shapes, CSV exports, and waste mutations. It requires a runtime with standard `Response` and `URL` support (modern browsers or Node 18+).

Tenant endpoints originally use Axios. Use `tenantSummary(date)` and `tenantGraph(params)` directly, or pass your Axios instance with `createDemoData({ axios })` and call `demo.installAxios()`. As in the original project, installing this adapter replaces that instance's default adapter; use a dedicated instance.

Waste edits use isolated memory by default. To retain edits in the destination browser, pass `createDemoData({ localStorage: window.localStorage })`. Existing saved edits from the source browser are not in this export.

`projectData.views[path].values` contains statically evaluable top-level values, including literal ref/reactive initial values. `dynamicExpressions` contains other initializers as source strings. `projectData.viewDataLogic[path]` preserves the complete original script for calculations and generated charts; these strings are reference source, not executable exports. Adapt them to your destination framework and components. Random page charts change each time in the original project; their formulas are preserved, not an exact browser screenshot's random values.

`createMqttDemoData()` returns the existing seeded demo store and its helper API using plain objects and `{ value }` wrappers by default. Pass your framework's `reactive` and `ref` functions to retain Vue reactivity. Its timestamps, and other unspecified generator dates, use the runtime clock and local timezone as in the original; run the destination in Asia/Singapore for matching date boundaries.

The SQLite snapshot is historical stored data; the current UI installs fake API responses instead of displaying those databases directly. Use the generators to reproduce the current demo behavior. This file transfers data and calculation source; matching the full interface also requires the Vue components, styles, images, and routing from the original project. Those assets are not bundled here.

To regenerate from the project root using Node 22 with SQLite support and the project's installed dependencies:

```sh
node scripts/export-project-data.mjs
```

The file is approximately 36.6 MB because it retains every stored database row. Load it on demand if your destination only needs it on some pages.

Regeneration preserves original scripts already archived in the JS file when a source module is an integration wrapper. Edit central page values or generator logic in `calypso-project-data.js` directly; regenerating replaces those manual edits with the archived original scripts and refreshed database/JSON snapshot.

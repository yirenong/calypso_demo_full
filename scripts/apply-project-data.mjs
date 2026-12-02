import fs from 'node:fs'
import { parse } from '@babel/parser'
import { projectData } from '../calypso-project-data.js'

let count = 0
for (const [file, page] of Object.entries(projectData.views)) {
  if (!file.startsWith('src/views/') || file.includes('/backup/')) continue
  const source = fs.readFileSync(file, 'utf8')
  if (source.includes("import { getPageData }")) continue
  const match = /<script\b[^>]*>([\s\S]*?)<\/script>/.exec(source)
  if (!match) continue
  let script = match[1]
  const ast = parse(script, { sourceType: 'module', plugins: ['typescript', 'jsx'] })
  const edits = []
  for (const statement of ast.program.body) {
    const declaration = statement.declaration || statement
    if (declaration.type !== 'VariableDeclaration') continue
    for (const item of declaration.declarations) {
      if (!item.init || !Object.hasOwn(page.values, item.id.name)) continue
      const wrapped = item.init.type === 'CallExpression' && ['ref', 'reactive'].includes(item.init.callee.name)
      const node = wrapped ? item.init.arguments[0] : item.init
      edits.push({ start: node.start, end: node.end, text: `getPageData(${JSON.stringify(file)}, ${JSON.stringify(item.id.name)})` })
    }
  }
  if (!edits.length) continue
  for (const edit of edits.sort((a, b) => b.start - a.start)) script = script.slice(0, edit.start) + edit.text + script.slice(edit.end)
  script = '\nimport { getPageData } from "../../calypso-project-data.js"\n' + script
  const offset = match.index + match[0].indexOf('>') + 1
  fs.writeFileSync(file, source.slice(0, offset) + script + source.slice(offset + match[1].length))
  count += edits.length
}
fs.writeFileSync('src/utils/fakeData.js', `import axios from 'axios'\nimport { installProjectData } from '../../calypso-project-data.js'\n\nexport function installFakeData() {\n  return installProjectData({ axios })\n}\n`)
fs.writeFileSync('src/composables/useMqtt.js', `import { reactive, ref } from 'vue'\nimport { createMqttDemoData } from '../../calypso-project-data.js'\n\nlet store\nexport function useMqtt() {\n  if (!store) store = createMqttDemoData({ reactive, ref, window: typeof window === 'undefined' ? {} : window })\n  return store\n}\n`)
console.log(`Connected ${count} page values and the API/JSON/MQTT data providers to calypso-project-data.js`)

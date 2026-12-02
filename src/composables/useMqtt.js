import { reactive, ref } from 'vue'
import { createMqttDemoData } from '../../calypso-project-data.js'

let store
export function useMqtt() {
  if (!store) store = createMqttDemoData({ reactive, ref, window: typeof window === 'undefined' ? {} : window })
  return store
}

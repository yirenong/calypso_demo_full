import axios from 'axios'
import { installProjectData } from '../../calypso-project-data.js'

export function installFakeData() {
  return installProjectData({ axios })
}

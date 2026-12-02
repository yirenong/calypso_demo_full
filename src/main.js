import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { installFakeData } from './utils/fakeData'
import './assets/styles.css'
import './assets/base.css' 
import '@fortawesome/fontawesome-free/css/all.css'
import './assets/design-system.css'
import './utils/chartTheme'

installFakeData()

document.body.classList.toggle('dark-mode', localStorage.getItem('calypso-theme') !== 'light')

createApp(App)
    .use(router)
    .mount('#app')

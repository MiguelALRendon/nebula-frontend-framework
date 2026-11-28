import { createApp } from 'vue'
import { NebulaUI } from '@nebula/ui'
import '@nebula/tokens'
import '@nebula/ui/style.css'
import App from './App.vue'

createApp(App).use(NebulaUI, { theme: { storageKey: 'nebula-demo' } }).mount('#app')

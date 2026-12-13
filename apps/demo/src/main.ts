import { createApp } from 'vue'
import { NebulaUI, loadRegions, type RegionalFormat } from '@nebula/ui'
import '@nebula/tokens'
import '@nebula/ui/style.css'
import App from './App.vue'
import regions from './nebula.regions.json'

loadRegions(regions as RegionalFormat[])

createApp(App)
  .use(NebulaUI, { theme: { storageKey: 'nebula-demo' } })
  .mount('#app')

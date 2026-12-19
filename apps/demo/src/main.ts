import { createApp } from 'vue'
import { NebulaUI, loadRegions, type RegionalFormat } from '@nebula/ui'
import '@nebula/tokens'
import '@nebula/ui/style.css'
import App from './App.vue'
import regions from './nebula.regions.json'
import { registerDemoTexts } from './texts'

loadRegions(regions as RegionalFormat[])
registerDemoTexts()

createApp(App)
  .use(NebulaUI, { theme: { storageKey: 'nebula-demo' } })
  .mount('#app')

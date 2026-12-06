import { defineConfig } from 'histoire'
import { HstVue } from '@histoire/plugin-vue'

export default defineConfig({
  plugins: [HstVue()],
  setupFile: { browser: 'histoire.setup.ts' },
  storyMatch: ['src/**/*.story.vue', 'e2e/fixtures/**/*.story.vue'],
})

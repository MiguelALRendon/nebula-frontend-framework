import { defineConfig } from 'histoire'
import { HstVue } from '@histoire/plugin-vue'

export default defineConfig({
  plugins: [HstVue()],
  setupFile: { browser: 'histoire.setup.ts' },
  storyMatch: ['src/**/*.story.vue', ...(process.env.NEBULA_STORY_FIXTURES ? ['e2e/fixtures/**/*.story.vue'] : [])],
})

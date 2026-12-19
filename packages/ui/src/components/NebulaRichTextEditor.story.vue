<script setup lang="ts">
import { ref } from 'vue'
import NebulaRichTextEditor from './NebulaRichTextEditor.vue'
import NebulaProvider from './NebulaProvider.vue'
import { richTextLoader } from '../utils/lazy/richText'

const STALLED = 'nebularichtexteditor-cargando'
const FAILING = 'nebularichtexteditor-error'
const load = richTextLoader.load
richTextLoader.load = () => {
  const variant = new URLSearchParams(window.location.search).get('variantId')
  if (variant === STALLED) return new Promise(() => undefined)
  if (variant === FAILING) return Promise.reject(new Error('sin red'))
  return load()
}

const sample =
  '<h2>Informe semanal</h2><p>Resumen con <strong>negrita</strong>, <em>cursiva</em> y <u>subrayado</u>.</p><h3>Pendientes</h3><ul><li>Revisar el presupuesto</li><li>Enviar la propuesta</li></ul><ol><li>Primero</li><li>Después</li></ol><p>Más en <a href="https://example.com">el sitio</a>.</p>'
const english = '<h2>Weekly report</h2><p>Summary with <strong>bold</strong>, <em>italic</em> and <u>underline</u>.</p><ul><li>Review the budget</li></ul>'
const tag = (name: string, closing = false): string => `<${closing ? '/' : ''}${name}>`
const hostile = [
  `<h2>${'Título '.repeat(40)}</h2>`,
  `<p>${'palabra'.repeat(200)}</p>`,
  '<p onclick="alert(1)">x</p>',
  `${tag('script')}alert(1)${tag('script', true)}`,
  '<img src=x onerror=alert(1)>',
  '<a href="javascript:alert(1)">enlace</a>',
  `<p>${'larga '.repeat(600)}</p>`,
].join('')

const cases = [
  { id: 'vacio', value: '', placeholder: 'Escribe una nota' },
  { id: 'con-contenido', value: sample },
  { id: 'deshabilitado', value: sample, disabled: true },
  { id: 'cargando', value: sample },
  { id: 'error', value: sample },
  { id: 'error-enlace', value: '<p>Texto con enlace</p>' },
  { id: 'ingles', value: english, locale: 'en', placeholder: 'Write a note' },
  { id: 'extremo', value: hostile },
] as const

const values = ref<Record<string, string>>(Object.fromEntries(cases.map((item) => [item.id, item.value])))
</script>

<template>
  <Story id="nebularichtexteditor" title="NebulaRichTextEditor">
    <Variant v-for="item in cases" :id="`nebularichtexteditor-${item.id}`" :key="item.id" :title="item.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="'locale' in item ? item.locale : 'es'" />
        <NebulaRichTextEditor
          v-model="values[item.id]"
          label="Notas"
          :placeholder="'placeholder' in item ? item.placeholder : undefined"
          :disabled="'disabled' in item"
        />
        <output class="log" data-testid="log">{{ values[item.id] }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 44rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.log {
  display: block;
  min-height: var(--sp-5);
  max-height: calc(var(--sp-8) * 3);
  overflow: hidden;
  margin-top: var(--sp-3);
  color: var(--text-2);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  overflow-wrap: anywhere;
}
</style>

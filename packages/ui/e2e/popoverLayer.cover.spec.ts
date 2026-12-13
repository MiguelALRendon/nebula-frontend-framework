import { expect, test, type Locator, type Page } from '@playwright/test'
import { openVariant, settled } from './helpers'

interface Case {
  name: string
  story: string
  variant: string
  height: number
  opener?: string
  field: (root: Locator, page: Page) => Promise<Locator> | Locator
}

const combobox = (root: Locator) => root.getByRole('combobox').first()

const CASES: Case[] = [
  { name: 'hora', story: 'nebulatimepicker', variant: 'con-valor', height: 420, field: combobox, opener: '.tp-open' },
  { name: 'fecha y hora', story: 'nebuladatetimepicker', variant: 'con-valor', height: 520, field: combobox },
  { name: 'periodo', story: 'nebuladaterangepicker', variant: 'con-rango', height: 520, field: combobox },
  { name: 'mes', story: 'nebulamonthpicker', variant: 'con-valor', height: 420, field: combobox },
  { name: 'cascada', story: 'nebulacascader', variant: 'cerrado', height: 300, field: combobox },
  {
    name: 'fecha',
    story: 'superposicion',
    variant: 'modal',
    height: 440,
    field: async (root, page) => {
      await root.getByRole('button', { name: 'Abrir ventana' }).click()
      return page.getByRole('button', { name: 'Fecha' })
    },
  },
]

for (const { name, story, variant, height, field, opener } of CASES) {
  test(`@layer ${name} sin sitio a ningun lado se recorta sin tapar el campo`, async ({ page }) => {
    await page.setViewportSize({ width: 900, height })
    const root = await openVariant(page, story, `${story}-${variant}`)
    const trigger = await field(root, page)
    if (story !== 'superposicion') {
      await root.evaluate((element) => (element.style.paddingBlock = '600px'))
      await trigger.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - (innerHeight / 2 - 40)))
    }
    await settled(trigger)
    await (opener ? root.locator(opener).first() : trigger).click()
    const pop = page.locator('.n-picker-pop, .cs-pop, .cal')
    await settled(pop)
    const box = (await trigger.boundingBox())!
    const overlap = async () => {
      const open = (await pop.boundingBox())!
      return Math.min(open.y + open.height, box.y + box.height) - Math.max(open.y, box.y)
    }
    await expect.poll(overlap).toBeLessThanOrEqual(0)
    const scrolls = () => pop.evaluate((element) => element.scrollHeight > element.clientHeight)
    expect(await scrolls()).toBe(true)
    await pop.evaluate((element) => (element.scrollTop = 30))
    await page.waitForFunction(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))))
    expect(await pop.evaluate((element) => element.scrollTop)).toBe(30)
  })
}

import { expect, test } from '@playwright/test'
import { content } from '../../src/content/generated'

const authorCount = content.authors.length
const recommendationCount = content.authors.reduce((total, author) => total + author.recommendations.length, 0)
const drinkCount = new Set(content.authors.flatMap((author) => author.recommendations.map((recommendation) => recommendation.drink.id))).size

test('búsqueda y ficha se pueden recorrer sin exponer la procedencia', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('textbox', { name: '¿A quién lees?' }).fill('onetti')
  await page.getByRole('option', { name: /Juan Carlos Onetti/i }).click()
  await expect(page.getByRole('heading', { name: 'Juan Carlos Onetti' })).toBeVisible()
  await expect(page.getByText('La recomendación')).toBeVisible()
  await expect(page.getByText('La preparación')).toBeVisible()
  await expect(page.getByText('Alternativa sin alcohol')).toHaveCount(0)
})

test('la interfaz funciona con teclado y respeta movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('textbox', { name: '¿A quién lees?' }).focus()
  await page.keyboard.type('cortazar')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Julio Cortázar' })).toBeVisible()
})

test('el acceso rápido Poe abre la ficha correcta', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Poe', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Edgar Allan Poe' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Charles Bukowski' })).toHaveCount(0)
})

test('la navegación pública permite consultar los créditos y las fuentes', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Hallazgos' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Fuentes y créditos' }).click()
  await expect(page.getByRole('heading', { name: 'Fuentes y créditos' })).toBeVisible()
  const sources = page.getByRole('list', { name: 'Fuentes del catálogo' })
  await expect(sources.getByRole('listitem')).toHaveCount(content.sources.length)
  await expect(sources.getByRole('link', { name: 'Big Blonde' })).toBeVisible()
})

test('la búsqueda por obra abre el ponche de Dostoievski y muestra su preparación', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('textbox', { name: '¿A quién lees?' }).fill('El doble')
  await page.getByRole('option', { name: /Dostoyevsky/i }).click()
  await expect(page.getByRole('heading', { name: 'Ponche caliente de ron' })).toBeVisible()
  await expect(page.getByText('Rusia / Imperio ruso')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Receta adaptada' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Ingredientes' }).getByText('ron añejo de Jamaica')).toBeVisible()

  await page.getByRole('button', { name: 'Fuentes y créditos' }).click()
  await expect(page.getByRole('link', { name: 'Двойник (El doble)' }))
    .toHaveAttribute('href', 'https://rvb.ru/dostoevski/01text/vol1/02-07.htm')
})

test('una ficha nueva enlaza país, obras y distintas preparaciones', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('textbox', { name: '¿A quién lees?' }).fill('pushkin')
  await page.getByRole('option', { name: /Aleksandr Pushkin/i }).click()
  await expect(page.getByText('Rusia / Imperio ruso')).toBeVisible()
  await expect(page.getByText('Eugenio Oneguin', { exact: true })).toBeVisible()
  await expect(page.getByText('El disparo', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Champaña' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Servicio directo' })).toBeVisible()
  await page.getByRole('button', { name: 'Otra opción' }).click()
  await expect(page.getByRole('heading', { name: 'Bordeaux' })).toBeVisible()
  await page.getByRole('button', { name: 'Otra opción' }).click()
  await expect(page.getByRole('heading', { name: 'Ponche clásico' })).toBeVisible()
})

test('la búsqueda por el nombre español del destilado abre el servicio de Svevo', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('textbox', { name: '¿A quién lees?' }).fill('Coñac')
  await page.getByRole('option', { name: /Italo Svevo/i }).click()
  await expect(page.getByRole('heading', { name: 'Cognac' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Servicio directo' })).toBeVisible()
  await expect(page.getByText('Sirve 45 ml a temperatura ambiente o apenas refrescado.')).toBeVisible()
})

test('una ficha mínima promovida participa en la búsqueda principal', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('textbox', { name: '¿A quién lees?' }).fill('Eudora Welty')
  await page.getByRole('option', { name: 'Eudora Welty' }).click()
  await expect(page.getByRole('heading', { name: 'Eudora Welty' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Mint Julep' })).toBeVisible()
})

test('el índice reúne los autores canónicos promovidos', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Índice' }).click()
  await expect(page.getByRole('heading', { name: 'Autores, de la A a la Z.' })).toBeVisible()
  await expect(page.getByText(`${authorCount} autores · ${recommendationCount} recomendaciones y sugerencias de bebidas.`)).toBeVisible()
  await expect(page.getByRole('list', { name: 'Índice alfabético de autores' }).getByRole('listitem')).toHaveCount(authorCount)
  await expect(page.getByRole('heading', { name: 'Tragos, de la A a la (glup) Z.' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Índice alfabético de bebidas' }).getByRole('listitem')).toHaveCount(drinkCount)
  await expect(page.getByRole('link', { name: 'Daniel Salas' })).toHaveAttribute('href', 'https://bio.link/danielsalasj')
})

test('la búsqueda abre una ficha promovida sin mostrar su confianza', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('textbox', { name: '¿A quién lees?' }).fill('Homer')
  await page.getByRole('option', { name: 'Homer' }).click()
  await expect(page.getByRole('heading', { name: 'Homer' })).toBeVisible()
  await expect(page.getByText('Confianza baja')).toHaveCount(0)
  await expect(page.getByText('Literary Libations')).toHaveCount(0)
})

for (const viewport of [{ width: 390, height: 844 }, { width: 1200, height: 900 }]) {
  test(`la ficha promovida se mantiene utilizable a ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/')
    await page.getByRole('textbox', { name: '¿A quién lees?' }).fill('Mark Twain')
    await page.getByRole('textbox', { name: '¿A quién lees?' }).press('ArrowDown')
    await page.getByRole('textbox', { name: '¿A quién lees?' }).press('Enter')
    await expect(page.getByRole('heading', { name: 'Mark Twain' })).toBeVisible()
    const widths = await page.locator('body').evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }))
    expect(widths.scroll).toBeLessThanOrEqual(widths.client)
  })
}

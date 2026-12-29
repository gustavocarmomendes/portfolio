import { expect, test, type Page } from '@playwright/test'
import { corePose, lidFloor, platform } from '../src/graphics/coreMotion'

test.beforeEach(async ({ page }) => {
  await page.route('https://api.github.com/**', (route) => route.fulfill({ json: [] }))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
})

async function scrollToPoint(page: Page, chapter: string, position: number) {
  await page.locator('#' + chapter).evaluate((track, f) => {
    const { top, height } = track.getBoundingClientRect()
    const panel = track.querySelector<HTMLElement>('.chapter')!
    const offset = scrollY + top + Math.max(0, panel.offsetHeight - innerHeight)
    window.scrollTo({ top: offset + f * (height - panel.offsetHeight), behavior: 'instant' })
  }, position)
}

test('a rolagem aciona a tecla, abre o núcleo e atravessa os capítulos', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/webgl/)
  await expect(page.locator('h1')).toHaveAccessibleName('Gustavo do Carmo Mendes')
  await expect(page.locator('.signature')).toContainText('Gustavo Mendes')
  await page.mouse.wheel(0, 410)
  await expect(page.locator('#inicio .copy')).toHaveCSS('opacity', '0')
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.locator('#sobre .copy')).toHaveCSS('opacity', '0')
  await expect(page.locator('#inicio .kicker')).toHaveText('Desenvolvedor Back-End')
  await scrollToPoint(page, 'sobre', 0.9)
  await expect(page.getByText('Remontar núcleo')).toBeVisible()
  await page.getByText('Remontar núcleo').click()
  await expect(page.getByText('Abrir núcleo')).toBeVisible()
  await scrollToPoint(page, 'tecnologias', 0.34)
  await expect(page.locator('.selection h3')).toHaveText('React')
  await scrollToPoint(page, 'tecnologias', 0.68)
  await expect(page.locator('.selection h3')).toHaveText('PostgreSQL')
  await scrollToPoint(page, 'projetos', 0.5)
  await expect(page.locator('.project-list [aria-pressed=true]')).toContainText('Caixa de peixaria')
  await scrollToPoint(page, 'projetos', 0.95)
  await expect(page.locator('.project-list [aria-pressed=true]')).toContainText('Cadastro de atletas')
  await scrollToPoint(page, 'contato', 0)
  await expect(page.locator('#contato [data-active-model]')).toHaveCount(1)
})

for (const [width, height] of [
  [1366, 768],
  [390, 844],
  [360, 667],
]) {
  test('a trajetória avança e volta sem cliques em ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('./#trajetoria')
    await expect(page.locator('body')).toHaveClass(/webgl/)
    await expect(page.locator('#trajetoria [data-active-model]')).toHaveCount(1)
    const titles = [
      'Quero ser programador.',
      'Será que vou ficar?',
      'Sou programador.',
      'Minha vez de ajudar.',
    ]
    await scrollToPoint(page, 'trajetoria', 1 / 6)
    await expect
      .poll(async () =>
        Number(await page.locator('.memories').evaluate((el) => getComputedStyle(el).opacity)),
      )
      .toBeLessThan(0.05)
    for (const n of [0, 1, 2, 3, 1, 0]) {
      await scrollToPoint(page, 'trajetoria', n / 3)
      await expect(page.locator('.memory h2')).toHaveText(titles[n])
      await expect(page.locator('.memories')).toHaveCSS('opacity', '1')
      await expect(page.locator('.stops button').nth(n)).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.timeline')).toBeInViewport({ ratio: 0.98 })
      const bounds = await page.locator('.timeline').boundingBox()
      expect(bounds!.y).toBeGreaterThan((await page.locator('.mast').boundingBox())!.height - 6)
    }
  })
}

test('assistir, pausar, retomar e retornar à rolagem manual', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/webgl/)
  await page.getByRole('button', { name: 'Assistir à história' }).click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(90)
  await page.locator('.playing button').first().click()
  await expect(page.locator('.playing')).toHaveText('Continuar')
  const y = await page.evaluate(() => scrollY)
  await page.waitForTimeout(380)
  expect(await page.evaluate(() => scrollY)).toBe(y)
  await page.locator('.playing button').first().click()
  await expect(page.locator('.playing')).toHaveText('Pausar')
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y + 5)
  await page.mouse.wheel(0, 300)
  await expect(page.locator('.playing')).toHaveText('Continuar')
  await page.mouse.wheel(0, 150)
  await page.waitForTimeout(800)
  const point = await page.evaluate(() => scrollY)
  expect(point).toBeGreaterThan(y + 300)
  await page.locator('.playing button').first().click()
  await expect(page.locator('.playing')).toHaveText('Pausar')
  expect(await page.evaluate(() => scrollY)).toBeGreaterThanOrEqual(point - 3)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(point + 6)
  await page.keyboard.press('PageDown')
  await expect(page.locator('.playing')).toHaveText('Continuar')
  await page.getByRole('button', { name: 'Encerrar reprodução' }).click()
  await expect(page.locator('.playing')).toHaveCount(0)
})

test('a cápsula fica entre a plataforma e a tampa em todo o curso de abertura', () => {
  expect(corePose(0).radius).toBe(0)
  expect(corePose(1).radius).toBeGreaterThan(0.8)
  let radius = 0
  for (let i = 0; i <= 100; i++) {
    const pose = corePose(i / 100)
    expect(pose.center - pose.radius).toBeGreaterThan(pose.carrier + platform)
    expect(pose.center + pose.radius).toBeLessThan(pose.lid + lidFloor)
    expect(pose.radius).toBeGreaterThanOrEqual(radius)
    radius = pose.radius
  }
})

test('o menu percorre todas as cenas intermediárias nos dois sentidos', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/webgl/)
  const trips = [
    [0, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 4],
    [4, 0],
    [0, 3],
  ]
  for (const [from, to] of trips) {
    const motion = await page.evaluate(async (index) => {
      const link = document.querySelectorAll<HTMLAnchorElement>('#nav a')[index]
      const wrapper = document.querySelector<HTMLElement>('.portfolio')!
      const seen = new Set<number>()
      let previous = scrollY
      let largest = 0
      let moving = 0
      const start = performance.now()
      link.click()
      while (performance.now() - start < 8000) {
        await new Promise(requestAnimationFrame)
        const delta = Math.abs(scrollY - previous)
        if (delta > 0) moving++
        largest = Math.max(largest, delta / innerHeight)
        previous = scrollY
        seen.add(Number(wrapper.dataset.current))
        if (location.hash === link.hash && Number(wrapper.dataset.current) === index) break
      }
      return { seen: [...seen], largest, moving, hash: location.hash, target: link.hash }
    }, to)
    expect(motion.hash).toBe(motion.target)
    expect(motion.seen).toEqual(
      Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from + i * Math.sign(to - from)),
    )
    expect(motion.moving).toBeGreaterThan(12)
    expect(motion.largest).toBeLessThan(0.33)
  }
})

test('a apresentação mostra tecnologias, as duas galerias, o Lab e termina em Contato', async ({
  page,
}) => {
  // The virtual clock advances the entire tour without rendering 6,500 GPU frames.
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  )
  const start = new Date('2026-01-01T00:00:00Z')
  await page.clock.install({ time: start })
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/no-gl/)
  await page.clock.pauseAt(new Date(+start + 30000))
  await page.getByRole('button', { name: 'Assistir à história' }).click()
  const current = page.locator('.portfolio')
  // Check what a visitor can actually read during each stop, not just the scroll offset.
  for (const [seconds, caption] of [
    [22, 'meu primo Bruno'],
    [11, 'não iam me efetivar'],
    [11, 'a frase que eu sonhava dizer'],
    [11, 'oriento um estagiário'],
  ] as const) {
    await page.clock.runFor(seconds * 1000)
    await expect(current).toHaveAttribute('data-current', '2')
    await expect(page.locator('.memory p')).toContainText(caption)
    await expect(page.locator('.memories')).toHaveCSS('opacity', '1')
  }
  await expect(page.locator('.memory time')).toHaveText('Hoje')
  await page.clock.runFor(10000)
  await expect(current).toHaveAttribute('data-current', '3')
  await page.clock.runFor(26000)
  await expect(current).toHaveAttribute('data-current', '4')
  await expect(page.locator('.switch [aria-pressed=true]')).toHaveText('Pessoais')
  await page.clock.runFor(17000)
  await expect(page.locator('.switch [aria-pressed=true]')).toHaveText('Corporativos')
  await page.clock.runFor(21000)
  await expect(current).toHaveAttribute('data-current', '5')
  await expect(page.getByRole('status')).toContainText('Regras de negócio')
  await page.clock.runFor(5000)
  await expect(page.getByRole('status')).toContainText('HTTP 201')
  await page.clock.runFor(8000)
  await expect(current).toHaveAttribute('data-current', '6')
  await expect(page).toHaveURL(/#contato$/)
  await expect(page.locator('.playing')).toHaveCount(0)
})

test('um impulso da roda move a câmera na primeira visita mesmo com movimento reduzido no sistema', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const originalLocation = gl.getUniformLocation
    const originalMatrix = gl.uniformMatrix4fv
    const views = new WeakSet<WebGLUniformLocation>()
    const samples = new Set<number>()
    gl.getUniformLocation = function (program, name) {
      const loc = originalLocation.call(this, program, name)
      if (loc && name === 'viewMatrix') views.add(loc)
      return loc
    }
    gl.uniformMatrix4fv = function (loc, transpose, values, offset = 0, length = 0) {
      if (
        loc &&
        views.has(loc) &&
        scrollY > 0 &&
        values instanceof Float32Array &&
        this.canvas instanceof HTMLCanvasElement
      ) {
        const size = samples.size
        samples.add(Math.round(values[14] * 10000))
        if (samples.size !== size) this.canvas.dataset.views = String(samples.size)
      }
      originalMatrix.call(this, loc, transpose, values, offset, length)
    }
  })
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/webgl/)
  await page.waitForTimeout(1250)
  await page.mouse.wheel(0, 133)
  await expect
    .poll(async () => Number(await page.locator('canvas').getAttribute('data-views')))
    .toBeGreaterThan(6)
  await page.mouse.wheel(0, -133)
  await expect(page.locator('#inicio .copy')).toHaveCSS('opacity', '1')
})

test('links antigos e preferências salvas não desativam o percurso', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.setItem('gm-portfolio-motion', 'reduced'))
  await page.goto('./?movimento=reduzido')
  await expect(page.locator('body')).toHaveClass(/webgl/)
  await page.mouse.wheel(0, 410)
  await expect(page.locator('#inicio .copy')).toHaveCSS('opacity', '0')
  await expect(page.locator('#sobre .copy')).toHaveCSS('opacity', '0')
  await page.mouse.wheel(0, 410)
  await expect(page.locator('#sobre .copy')).toHaveCSS('opacity', '1')
})

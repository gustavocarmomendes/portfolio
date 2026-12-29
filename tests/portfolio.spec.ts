import { expect, test, type Page } from '@playwright/test'

async function enterScene(page: Page, index: number) {
  const link = page.locator('#nav a').nth(index)
  if (!(await link.isVisible())) await page.getByRole('button', { name: 'Menu' }).click()
  await link.click()
  await expect(page.locator('.portfolio')).toHaveAttribute('data-current', String(index))
}

test.beforeEach(async ({ page }) => {
  await page.route('https://api.github.com/**', (route) =>
    route.fulfill({
      json: [
        { name: 'Time-Manager-Project', updated_at: '2025-05-04T13:00:00Z' },
        { name: 'Another-Project', archived: false, fork: false },
      ],
    }),
  )
})

test('Enter, núcleo, tecnologias e trajetória pelo teclado', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/webgl/)
  await page.keyboard.press('Enter')
  await expect(page.locator('.portfolio')).toHaveAttribute('data-current', '1')
  await expect(page.locator('#sobre .copy')).toHaveCSS('opacity', '1')
  await expect(page.locator('#sobre .narrative')).toContainText('Photoshop')
  await expect(page.locator('#sobre .narrative')).not.toContainText('nota fiscal')
  await page.getByRole('button', { name: 'Abrir núcleo' }).press('Enter')
  await expect(page.getByText('Remontar núcleo')).toBeVisible()
  await enterScene(page, 3)
  await page.getByRole('button', { name: 'Java', exact: true }).click()
  await expect(page.locator('.scene-3 .selection p')).toContainText('UNIPDS')
  await page.locator('.scene-3 [data-node="2"]').click()
  await expect(page.locator('.selection h3')).toHaveText('PostgreSQL')
  await page.getByRole('button', { name: 'SQL', exact: true }).click()
  await expect(page.locator('.selection h3')).toHaveText('SQL')
  await page.locator('.layers button').last().click()
  await page.getByRole('button', { name: 'RabbitMQ' }).click()
  await expect(page.locator('.selection h3')).toHaveText('RabbitMQ')
  await enterScene(page, 2)
  await expect(page.locator('.timeline')).toBeVisible()
  await page.locator('.timeline button').first().press('Enter')
  await expect(page.locator('.timeline .memory p')).toContainText('auxiliar de manutenção')
  await page.locator('.timeline button').nth(2).press('Enter')
  await expect(page.locator('.timeline .memory p')).toContainText('menos de quatro meses')
  await expect(page.locator('.timeline .memory p')).toContainText('janeiro de 2025')
  await page.locator('.timeline button').last().press('Enter')
  await expect(page.locator('.timeline .memory p')).toContainText('Java Applied Engineering na UNIPDS')
  await enterScene(page, 6)
  await page.getByText('Reiniciar experiência').click()
  await expect(page.locator('.portfolio')).toHaveAttribute('data-current', '0')
  await expect(page.locator('.selection h3')).toHaveText('C#')
  expect(errors).toEqual([])
})

test('galeria, imagens locais, atualização via GitHub e módulos corporativos', async ({ page }) => {
  await page.goto('./')
  await page.getByText('Ver projetos', { exact: true }).click()
  await page.getByText('Outros repositórios').click()
  await expect(page.getByText('Another-Project')).toHaveAttribute(
    'href',
    /gustavocarmomendes\/Another-Project$/,
  )
  await page.getByText('Ver detalhes', { exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('LocalTime')
  await expect(dialog).toContainText('Atualização no GitHub')
  await expect
    .poll(() => dialog.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.locator('.project-list button').nth(1).click()
  await page.getByText('Ver detalhes', { exact: true }).click()
  await expect(dialog).toContainText('JComboBox')
  await dialog.getByRole('button', { name: 'Fechar' }).click()
  await page.getByText('Corporativos', { exact: true }).click()
  await expect(page.locator('.scene-4 [data-node]')).toHaveCount(4)
  await page.locator('.project-list button').last().click()
  await expect(page.locator('.flow')).toContainText('Serviço')
})

test('simulação de sucesso, reenvio e dois erros externos', async ({ page }) => {
  await page.goto('./#laboratorio')
  await expect(page.locator('.portfolio')).toHaveAttribute('data-current', '5')
  const result = page.getByRole('status')
  const send = page.locator('.lab-bar .primary')
  await page.getByText('Detalhes técnicos').click()
  await send.click()
  await expect(result).toContainText('HTTP 201')
  await expect(page.locator('.logs code')).toHaveCount(6)
  await expect(send).toHaveText('Reenviar nota')
  await send.click()
  await expect(result).toContainText('HTTP 409')
  await expect(page.locator('.logs')).not.toContainText('COMMIT')
  for (const [i, code] of [
    [2, 502],
    [3, 503],
  ]) {
    await page.locator('select').selectOption(String(i))
    await send.click()
    await expect(result).toContainText('HTTP ' + code)
    await expect(page.locator('.logs code')).toHaveCount(5)
    await expect(page.locator('.logs')).not.toContainText('COMMIT')
  }
  await page.locator('.lab-bar .secondary').click()
  await send.click()
  await page.getByText('Cancelar', { exact: true }).click()
  await expect(result).toContainText('Aguardando')
})

test('currículo, PDF, idioma e links diretos', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.dock button')).toHaveCount(2)
  await expect(page.locator('audio, .audio, .motion-toggle')).toHaveCount(0)
  await page.locator('.modes button').last().click()
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.resume')).toContainText('Senac Paraná')
  await expect(page.locator('.resume')).toContainText('UNIPDS')
  await expect(page.locator('.resume')).toContainText('menos de quatro meses')
  await expect(page.locator('.cv-row').first()).toContainText('Jan 2025')
  await expect(page.locator('.cv-row').last()).toContainText('nov 2024')
  await expect(page.locator('.resume')).not.toContainText('animes')
  const downloadPromise = page.waitForEvent('download')
  await page.locator('.download').click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('curriculo-gustavo-mendes.pdf')
  expect(await download.failure()).toBeNull()
  await page.locator('.language>button').click()
  await page.getByText('English', { exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.reload()
  await expect(page.locator('.resume')).toContainText('Personal projects')
  await expect(page.locator('.resume')).toContainText('under four months')
  const englishCV = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download CV' }).click()
  const english = await englishCV
  expect(english.suggestedFilename()).toBe('resume-gustavo-mendes.pdf')
  expect(await english.failure()).toBeNull()
  await expect(page.locator('.dock button')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Language' })).toBeVisible()
  await page.locator('.cv-project').last().click()
  await expect(page.getByRole('dialog')).toContainText('Athlete registry')
  await page.keyboard.press('Escape')
  await page.locator('.modes button').first().click()
  await expect(page.locator('body')).toHaveClass(/webgl/)
  await expect(page.locator('h1')).toHaveAccessibleName('Gustavo do Carmo Mendes')
  await expect(page.locator('.intro')).toContainText('I build')
  await expect(page.locator('#inicio .kicker')).toHaveText('Back-End Developer')
  await expect(page.locator('.dock button')).toHaveCount(2)
  await expect(page.locator('audio, .audio, .motion-toggle')).toHaveCount(0)
})

test('celular sem WebGL e sem API, com navegação por toque', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  )
  await page.route('https://api.github.com/**', (route) => route.abort())
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/no-gl/)
  await expect(page.locator('#inicio .fallback')).toBeVisible()
  const source = await page
    .locator('#inicio .fallback')
    .evaluate((el) => getComputedStyle(el).backgroundImage)
  expect((await page.request.get(source.slice(5, -2))).ok()).toBeTruthy()
  await page.locator('#inicio .key-action').click()
  await expect(page.locator('.portfolio')).toHaveAttribute('data-current', '1')
  await page.getByText('Abrir núcleo').click()
  await expect(page.locator('#sobre .fallback')).toHaveCSS('background-image', /core\.webp/)
  await enterScene(page, 2)
  await page.locator('.stops button').nth(1).click()
  const fallback = page.locator('#trajetoria .fallback')
  await expect(fallback).toHaveCSS('background-image', /career-1\.webp/)
  const graduation = await fallback.evaluate((el) => getComputedStyle(el).backgroundImage)
  expect((await page.request.get(graduation.slice(5, -2))).ok()).toBeTruthy()
  await enterScene(page, 4)
  await page.getByText('Ver detalhes', { exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('MySQL')
  await page.keyboard.press('Escape')
  await enterScene(page, 5)
  await expect(page.locator('.steps li')).toHaveCount(6)
  await page.locator('select').selectOption('1')
  await page.locator('.lab-bar .primary').click()
  await expect(page.getByRole('status')).toContainText('HTTP 409')
})

test('carregamento progressivo e animação automática do WebGL', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/webgl/)
  const assets = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name))
  expect(assets.filter((name) => name.includes('/scenes/'))).toEqual([
    expect.stringContaining('enter.webp'),
  ])
  const frameCount = await page.evaluate(async () => {
    const gl = document.querySelector('canvas')!.getContext('webgl2')!
    let count = 0
    const clear = gl.clear.bind(gl)
    gl.clear = (mask) => {
      count++
      clear(mask)
    }
    await new Promise((resolve) => setTimeout(resolve, 550))
    return count
  })
  expect(frameCount).toBeGreaterThan(1)
  await page.mouse.move(661, 403)
  await page.mouse.wheel(0, 350)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await page.mouse.wheel(0, 460)
  await expect(page.locator('.portfolio')).toHaveAttribute('data-current', '1')
})

test('WebGL em movimento, rolagem e telas estreitas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./')
  await expect(page.locator('body')).toHaveClass(/webgl/)
  await page.locator('#inicio .key-action').click()
  await expect(page.locator('.portfolio')).toHaveAttribute('data-current', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [320, 390, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await page.waitForTimeout(150)
    const problems = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll('.copy h1,.copy h2,.mast button,.actions a,.actions button,.links a'),
      )
        .filter((el) => {
          const b = el.getBoundingClientRect()
          return b.left < -1 || b.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2
        })
        .map((el) => el.textContent),
    )
    expect(problems, 'width=' + width).toEqual([])
  }
})

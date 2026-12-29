// Capture the actual GPU scenes, with transparent edges, for non-WebGL clients.
// Run against a local dev server with a WebGL-capable Chrome or Chromium.
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
const base = process.argv[2] || 'http://127.0.0.1:3000'
const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 810 },
  })
  await page.route('https://api.github.com/**', (route) => route.fulfill({ json: [] }))
  await page.goto(base)
  await page.waitForSelector('body.webgl')
  await page.waitForTimeout(2450)
  await page.screenshot({ path: 'public/portfolio.jpg', quality: 92 })
  // Re-mount the WebGL canvas with transparency enabled for standalone models.
  await page.locator('.modes button').last().click()
  await page.locator('.resume').waitFor()
  await page.setViewportSize({ width: 1200, height: 1200 })
  await page.evaluate(() => document.documentElement.setAttribute('data-stills', ''))
  await page.locator('.modes button').first().click()
  await page.waitForSelector('body.webgl')
  await page.addStyleTag({
    content: `
    html,body,.portfolio { background:none!important }
    header,footer,main,nextjs-portal {visibility:hidden!important}
  `,
  })
  await mkdir('public/scenes', { recursive: true })
  const stills = [
    ['enter', 0],
    ['1', 1],
    ['core', 1, 1],
    ['career-0', 2, 0],
    ['career-1', 2, 1 / 3],
    ['career-2', 2, 2 / 3],
    ['career-3', 2, 1],
    ['2', 3],
    ['3', 4],
    ['work', 4],
    ['4', 5],
  ]
  for (const [name, index, position = 0] of stills) {
    const section = page.locator('[data-track]').nth(index)
    await section.evaluate((el, fraction) => {
      const rect = el.getBoundingClientRect()
      const hold = rect.height - el.querySelector('.chapter').offsetHeight
      window.scrollTo({ top: Math.round(scrollY + rect.top + fraction * hold), behavior: 'instant' })
    }, position)
    // Wait for the camera and the selected landmark to reach this position.
    await section.locator('[data-active-model]').waitFor({ state: 'attached' })
    await page.waitForFunction(
      ({ index, position }) => {
        const frame = document.querySelectorAll('[data-track] .chapter')[index]
        const phase = frame.style.getPropertyValue('--phase')
        return phase !== '' && Math.abs(Number(phase) - position) < 0.001
      },
      { index, position },
    )
    if (name === 'work')
      await section
        .locator('.switch button')
        .last()
        .evaluate((el) => el.click())
    await page.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    const png = await page.screenshot({ omitBackground: true })
    const webp = await page.evaluate(async (raw) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + raw
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1200
      canvas.getContext('2d').drawImage(image, 0, 0)
      return canvas.toDataURL('image/webp', 0.92).split(',')[1]
    }, png.toString('base64'))
    await writeFile('public/scenes/' + name + '.webp', Buffer.from(webp, 'base64'))
  }
} finally {
  await browser.close()
}

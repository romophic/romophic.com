import { describe, it, expect } from 'vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import Footer from './Footer.astro'
import { NAV_LINKS, SITE, SOCIAL_LINKS } from '@/consts'

describe('Footer.astro (Test as Documentation)', () => {
  it('renders deep-black footer with brand, Site and Connect link groups, and current year without filler copy', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(Footer)

    expect(html).toContain(SITE.title)
    expect(html).toContain('bg-rock')
    expect(html).toContain('Site')
    expect(html).toContain('Connect')
    expect(html).not.toContain('Technical notes, visualizers')
    expect(html).not.toContain('Tokyo')

    const currentYear = new Date().getFullYear()
    expect(html).toContain(`&copy; ${currentYear}`)

    for (const link of NAV_LINKS.filter((l) => l.href !== '/')) {
      expect(html).toContain(`href="${link.href}"`)
    }

    for (const link of SOCIAL_LINKS) {
      expect(html).toContain(`href="${link.href}"`)
    }
  })
})

import { describe, it, expect } from 'vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import Header from './Header.astro'
import { NAV_LINKS } from '@/consts'

describe('Header.astro (Test as Documentation)', () => {
  it('renders centered navigation links and search link without redundant brand logo or dark mode toggle', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(Header)

    for (const link of NAV_LINKS) {
      expect(html).toContain(`href="${link.href}"`)
      expect(html).toContain(link.label)
    }

    expect(html).not.toContain('data-theme-toggle')
    expect(html).toContain('aria-label="Search blog posts"')
  })

  it('marks only the active section with aria-current="page"', async () => {
    const container = await AstroContainer.create()

    const homeHtml = await container.renderToString(Header, {
      request: new Request('https://romophic.com/'),
    })
    const homeMatches = homeHtml.match(/<a[^>]*aria-current="page"[^>]*>/g)
    expect(homeMatches).toHaveLength(1)
    expect(homeMatches?.[0]).toContain('href="/"')

    const blogHtml = await container.renderToString(Header, {
      request: new Request('https://romophic.com/blog/some-post'),
    })
    const blogMatches = blogHtml.match(/<a[^>]*aria-current="page"[^>]*>/g)
    expect(blogMatches).toHaveLength(1)
    expect(blogMatches?.[0]).toContain('href="/blog"')

    const toolsHtml = await container.renderToString(Header, {
      request: new Request('https://romophic.com/tools'),
    })
    const toolsMatches = toolsHtml.match(/<a[^>]*aria-current="page"[^>]*>/g)
    expect(toolsMatches).toHaveLength(1)
    expect(toolsMatches?.[0]).toContain('href="/tools"')
  })
})

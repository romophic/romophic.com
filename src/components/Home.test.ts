import { describe, it, expect } from 'vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import Home from './Home.astro'

describe('Home.astro (Test as Documentation)', () => {
  it('renders the open editorial home layout with Profile, Knowledge Graph, Writings, Activity, and Footer', async () => {
    const container = await AstroContainer.create()
    const request = new Request('https://romophic.com/')
    const html = await container.renderToString(Home, { request })

    // Skip link lands after sticky header
    expect(html).toContain('href="#main-content"')
    const targetIndex = html.indexOf('id="main-content"')
    expect(targetIndex).toBeGreaterThan(html.indexOf('<header'))
    expect(html.slice(targetIndex, targetIndex + 200)).toContain('tabindex="-1"')

    // Hero identity & direct About CTA
    expect(html).toContain('romophic')
    expect(html).toContain('href="/about"')
    expect(html).toContain('Career, Education &amp; Projects')

    // Interactive Knowledge Graph + expand button + caption
    expect(html).toContain('id="graph-expand-btn"')
    expect(html).toContain('Knowledge Graph')
    expect(html).not.toContain('Fig. 01')

    // Writings and Activity sections
    expect(html).toMatch(/<h2[^>]*>\s*Writings\s*<\/h2>/)
    expect(html).toMatch(/<h2[^>]*>\s*Activity\s*<\/h2>/)

    // GS-inspired black footer
    expect(html).toContain('bg-rock')
  })
})

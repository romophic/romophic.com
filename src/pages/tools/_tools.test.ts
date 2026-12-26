import { getContainerRenderer as getReactRenderer } from '@astrojs/react/container-renderer'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { loadRenderers } from 'astro:container'
import { describe, expect, it } from 'vitest'
import ToolsPage from './index.astro'

describe('src/pages/tools/index.astro (Test as Documentation)', () => {
  it('renders the Tools page with KaTeX Preview and Character Counter tabs', async () => {
    const renderers = await loadRenderers([getReactRenderer()])
    const container = await AstroContainer.create({ renderers })
    const request = new Request('https://romophic.com/tools')
    const html = await container.renderToString(ToolsPage, { request })

    expect(html).toContain('Tools')
    expect(html).toContain('KaTeX Preview')
    expect(html).toContain('Character Counter')
    expect(html).toContain('role="tablist"')
    expect(html).toContain('katex')
  })
})

import { describe, it, expect } from 'vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import PhotosPage from './index.astro'

describe('src/pages/photos/index.astro (Test as Documentation)', () => {
  it('renders the Photos archive page', async () => {
    const container = await AstroContainer.create()
    const request = new Request('https://romophic.com/photos')
    const html = await container.renderToString(PhotosPage, { request })

    expect(html).toContain('Photos')
    expect(html).toContain('Palimpsest visual archive.')
  })
})

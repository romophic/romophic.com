import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, it } from 'vitest'
import ColorSystem from './ColorSystem.astro'

describe('ColorSystem.astro (Test as Documentation)', () => {
  it('renders the five slanted riverside palette stripes (Water, Slate, Moss, Stone, Rock)', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(ColorSystem)

    expect(html).toContain('Color System')
    expect(html).toContain('Water')
    expect(html).toContain('#2C4A5E')
    expect(html).toContain('Slate')
    expect(html).toContain('Moss')
    expect(html).toContain('Stone')
    expect(html).toContain('Rock')
    expect(html).toContain('skewX(-20deg)')
  })
})

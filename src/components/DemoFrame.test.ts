import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, it } from 'vitest'
import DemoFrame from './DemoFrame.astro'

describe('DemoFrame.astro (Test as Documentation)', () => {
  it('renders a minimal not-prose figure frame with slot content and caption', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(DemoFrame, {
      props: {
        caption: 'Click a node to change the start vertex.',
      },
      slots: {
        default: '<div data-testid="demo-body">Demo Content</div>',
      },
    })

    expect(html).toContain('not-prose')
    expect(html).toContain('Demo Content')
    expect(html).toContain('Click a node to change the start vertex.')
  })
})

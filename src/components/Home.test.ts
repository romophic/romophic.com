import { describe, it, expect, vi } from 'vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { makeBlogPost } from '@/test-utils/make-post'
import * as astroContent from 'astro:content'
import Home from './Home.astro'

describe('Home.astro (Test as Documentation)', () => {
  it('renders the open editorial home layout with Profile, Knowledge Graph, Writings, Activity, and Footer', async () => {
    const spy = vi.spyOn(astroContent, 'getCollection').mockResolvedValue([
      makeBlogPost({
        id: 'jp-post',
        data: {
          title: '日本語の記事タイトル',
          description: '説明',
          date: new Date('2026-05-01T00:00:00+09:00'),
          tags: ['c++'],
        },
      }),
      makeBlogPost({
        id: 'en-post',
        data: {
          title: 'English Technical Note',
          description: 'Desc',
          date: new Date('2026-04-15T00:00:00+09:00'),
          tags: ['math'],
        },
      }),
    ] as never)

    try {
      const container = await AstroContainer.create()
      const request = new Request('https://romophic.com/')
      const html = await container.renderToString(Home, { request })

      // Skip link lands after sticky header
      expect(html).toContain('href="#main-content"')
      const targetIndex = html.indexOf('id="main-content"')
      expect(targetIndex).toBeGreaterThan(html.indexOf('<header'))
      expect(html.slice(targetIndex, targetIndex + 200)).toContain(
        'tabindex="-1"',
      )

      // Hero identity & direct About CTA
      expect(html).toContain('romophic')
      expect(html).toContain('href="/about"')
      expect(html).toContain('Career, Education &amp; Projects')

      // Interactive Knowledge Graph + expand button + caption
      expect(html).toContain('id="graph-expand-btn"')
      expect(html).toContain('Knowledge Graph')
      expect(html).not.toContain('Fig. 01')

      // Writings with dot-formatted dates and CJK/Latin titles
      expect(html).toMatch(/<h2[^>]*>\s*Writings\s*<\/h2>/)
      expect(html).toContain('日本語の記事タイトル')
      expect(html).toContain('English Technical Note')
      expect(html).toContain('2026.05.01')
      expect(html).toContain('2026.04.15')
      expect(html).toContain('href="/blog/jp-post"')

      // Activity section & GS-inspired black footer
      expect(html).toMatch(/<h2[^>]*>\s*Activity\s*<\/h2>/)
      expect(html).toContain('bg-rock')
    } finally {
      spy.mockRestore()
    }
  })
})

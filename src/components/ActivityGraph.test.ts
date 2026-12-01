import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import ActivityGraph from './ActivityGraph.astro'
import * as dataUtils from '@/lib/data-utils'
import type { CollectionEntry } from 'astro:content'

vi.mock('@/lib/data-utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/data-utils')>()
  return {
    ...actual,
    getAllPosts: vi.fn(),
  }
})

describe('ActivityGraph.astro (Test as Documentation)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(dataUtils.getAllPosts).mockResolvedValue([])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders a full-width 52-week editorial activity grid with month labels and legend', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(ActivityGraph)

    expect(html).toContain('grid-cols-[repeat(52,minmax(0,1fr))]')
    expect(html).toContain('grid-rows-7')
    expect(html).toMatch(/<h2[^>]*>\s*Activity\s*<\/h2>/)
    expect(html).toMatch(/<span[^>]*>Less<\/span>/)
    expect(html).toMatch(/<span[^>]*>More<\/span>/)
  })

  it('renders cells with intensity colors based on post counts', async () => {
    const today = new Date()
    const createMockPost = (date: Date) =>
      ({ data: { date } }) as CollectionEntry<'blog'>

    const mockPosts: CollectionEntry<'blog'>[] = [
      createMockPost(today),
      createMockPost(new Date(today.getTime() - 86400000)),
      createMockPost(new Date(today.getTime() - 86400000)),
      createMockPost(new Date(today.getTime() - 86400000 * 2)),
      createMockPost(new Date(today.getTime() - 86400000 * 2)),
      createMockPost(new Date(today.getTime() - 86400000 * 2)),
      createMockPost(new Date(today.getTime() - 86400000 * 3)),
      createMockPost(new Date(today.getTime() - 86400000 * 3)),
      createMockPost(new Date(today.getTime() - 86400000 * 3)),
      createMockPost(new Date(today.getTime() - 86400000 * 3)),
      createMockPost(new Date(today.getTime() - 86400000 * 3)),
    ]

    vi.mocked(dataUtils.getAllPosts).mockResolvedValue(mockPosts)

    const container = await AstroContainer.create()
    const html = await container.renderToString(ActivityGraph)

    expect(html).toContain('1 post on')
    expect(html).toContain('2 posts on')
    expect(html).toContain('3 posts on')
    expect(html).toContain('5 posts on')
    expect(html).toContain('11 contributions in the last year')
  })

  it('counts only contributions inside the displayed 52-week window', async () => {
    const today = new Date()
    const oldPostDate = new Date(today)
    oldPostDate.setFullYear(oldPostDate.getFullYear() - 2)
    vi.mocked(dataUtils.getAllPosts).mockResolvedValue([
      { data: { date: today } },
      { data: { date: oldPostDate } },
    ] as CollectionEntry<'blog'>[])

    const container = await AstroContainer.create()
    const html = await container.renderToString(ActivityGraph)

    expect(html).toContain('1 contribution in the last year')
    expect(html).not.toContain('2 contributions in the last year')
  })
})

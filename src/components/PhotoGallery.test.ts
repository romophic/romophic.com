import { describe, it, expect } from 'vitest'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import type { PhotoEntry } from '@/lib/content/photos'
import PhotoGallery from './PhotoGallery.astro'

function makePhoto(overrides: {
  id: string
  date: string
  title?: string
  caption?: string
  location?: string
  camera?: string
}): PhotoEntry {
  return {
    id: overrides.id,
    collection: 'photos',
    data: {
      image: {
        src: `/_astro/${overrides.id}.webp`,
        width: 800,
        height: 800,
        format: 'webp',
      },
      date: new Date(overrides.date),
      title: overrides.title,
      caption: overrides.caption,
      location: overrides.location,
      camera: overrides.camera,
      tags: ['palimpsest'],
    },
  } as unknown as PhotoEntry
}

describe('PhotoGallery.astro (Test as Documentation)', () => {
  it('renders a minimal square photo grid with year filters, dates, and optional metadata', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(PhotoGallery, {
      props: {
        photos: [
          makePhoto({
            id: 'frame-1',
            date: '2025-09-03T00:00:00+09:00',
            caption: 'Morning light by the river',
            location: 'Tokyo',
            camera: 'GR III',
          }),
          makePhoto({
            id: 'frame-2',
            date: '2024-09-04T00:00:00+09:00',
            title: 'Autumn rain',
          }),
          makePhoto({
            id: 'frame-3',
            date: '2023-03-11T00:00:00+09:00',
          }),
        ],
      },
    })

    expect(html).toContain('Photos')
    expect(html).toContain('3 frames')
    expect(html).toContain('data-year-filter="all"')
    expect(html).toContain('data-year-filter="2025"')
    expect(html).toContain('data-year-filter="2024"')
    expect(html).toContain('data-year-filter="2023"')
    expect(html).toContain('2025.09.03')
    expect(html).toContain('Morning light by the river')
    expect(html).toContain('Tokyo · GR III')
    expect(html).toContain('fetchpriority="high"')
    expect(html).toContain('loading="lazy"')
  })

  it('renders an empty state when no photos exist', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(PhotoGallery, {
      props: { photos: [] },
    })

    expect(html).toContain('0 frames')
    expect(html).toContain('No photos yet.')
    expect(html).not.toContain('data-year-filter=')
  })
})

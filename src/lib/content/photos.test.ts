import { describe, it, expect, vi } from 'vitest'
import * as astroContent from 'astro:content'
import {
  formatPhotoDate,
  getAllPhotos,
  getPhotoYear,
  getPhotoYears,
  type PhotoEntry,
} from './photos'

function makePhoto(id: string, date: string, tags: string[] = []): PhotoEntry {
  return {
    id,
    collection: 'photos',
    data: {
      image: {
        src: `/_astro/${id}.webp`,
        width: 1200,
        height: 1200,
        format: 'webp',
      },
      date: new Date(date),
      title: id,
      tags,
    },
  } as unknown as PhotoEntry
}

describe('photos content utilities (Test as Documentation)', () => {
  it('sorts photos newest-first with deterministic ID tie-breaking', async () => {
    const spy = vi
      .spyOn(astroContent, 'getCollection')
      .mockResolvedValueOnce([
        makePhoto('2023-b', '2023-03-11T00:00:00+09:00'),
        makePhoto('2025-a', '2025-09-03T00:00:00+09:00'),
        makePhoto('2023-a', '2023-03-11T00:00:00+09:00'),
      ] as never)

    try {
      const photos = await getAllPhotos()
      expect(photos.map((p) => p.id)).toEqual(['2025-a', '2023-a', '2023-b'])
    } finally {
      spy.mockRestore()
    }
  })

  it('extracts unique JST years in descending order and formats dot dates', () => {
    const items = [
      makePhoto('a', '2023-03-11T00:00:00+09:00'),
      makePhoto('b', '2025-09-03T00:00:00+09:00'),
      makePhoto('c', '2025-01-01T00:00:00+09:00'),
      makePhoto('d', '2024-09-04T00:00:00+09:00'),
    ]

    expect(getPhotoYears(items)).toEqual(['2025', '2024', '2023'])
    expect(getPhotoYear(new Date('2025-09-03T00:00:00+09:00'))).toBe('2025')
    expect(formatPhotoDate(new Date('2025-09-03T00:00:00+09:00'))).toBe(
      '2025.09.03',
    )
  })
})

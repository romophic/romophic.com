import { getCollection, type CollectionEntry } from 'astro:content'
import { dateKey } from '@/lib/utils'

export type PhotoEntry = CollectionEntry<'photos'>

export async function getAllPhotos(): Promise<PhotoEntry[]> {
  const photos = await getCollection('photos')
  return [...photos].sort(
    (a, b) =>
      b.data.date.valueOf() - a.data.date.valueOf() ||
      a.id.localeCompare(b.id),
  )
}

export function getPhotoYear(date: Date): string {
  return dateKey(date).slice(0, 4)
}

export function getPhotoYears(photos: readonly PhotoEntry[]): string[] {
  const years = new Set<string>()
  for (const photo of photos) {
    years.add(getPhotoYear(photo.data.date))
  }
  return [...years].sort((a, b) => b.localeCompare(a))
}

export function formatPhotoDate(date: Date): string {
  return dateKey(date).replaceAll('-', '.')
}

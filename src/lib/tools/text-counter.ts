export interface TextCountStats {
  characters: number
  charactersNoSpaces: number
  lines: number
  nonEmptyLines: number
  paragraphs: number
  words: number
  bytes: number
  readingTimeMinutes: number
}

const graphemeSegmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('ja', { granularity: 'grapheme' })
    : null

function countGraphemes(text: string): number {
  if (!text) return 0
  if (graphemeSegmenter) {
    return [...graphemeSegmenter.segment(text)].length
  }
  return Array.from(text).length
}

/**
 * Counts characters, lines, paragraphs, words, UTF-8 bytes, and estimated
 * reading time for mixed Japanese and English text.
 */
export function analyzeText(input: string): TextCountStats {
  const normalized = input.replace(/\r\n?/g, '\n')

  if (normalized.length === 0) {
    return {
      characters: 0,
      charactersNoSpaces: 0,
      lines: 0,
      nonEmptyLines: 0,
      paragraphs: 0,
      words: 0,
      bytes: 0,
      readingTimeMinutes: 0,
    }
  }

  const characters = countGraphemes(normalized)
  const withoutSpaces = normalized.replace(/\s+/g, '')
  const charactersNoSpaces = countGraphemes(withoutSpaces)

  const splitLines = normalized.split('\n')
  const lines = splitLines.length
  const nonEmptyLines = splitLines.filter((line) => line.trim().length > 0).length

  const paragraphs = normalized
    .split(/\n\s*\n/)
    .filter((block) => block.trim().length > 0).length

  const trimmed = normalized.trim()
  const words = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length

  const bytes = new TextEncoder().encode(normalized).byteLength
  const readingTimeMinutes =
    charactersNoSpaces === 0
      ? 0
      : Math.max(1, Math.ceil(charactersNoSpaces / 400))

  return {
    characters,
    charactersNoSpaces,
    lines,
    nonEmptyLines,
    paragraphs,
    words,
    bytes,
    readingTimeMinutes,
  }
}

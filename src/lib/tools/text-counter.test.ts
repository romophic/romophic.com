import { describe, it, expect } from 'vitest'
import { analyzeText } from './text-counter'

describe('analyzeText (Test as Documentation)', () => {
  it('returns all zeros for empty input', () => {
    expect(analyzeText('')).toEqual({
      characters: 0,
      charactersNoSpaces: 0,
      lines: 0,
      nonEmptyLines: 0,
      paragraphs: 0,
      words: 0,
      bytes: 0,
      readingTimeMinutes: 0,
    })
  })

  it('counts mixed Japanese and English text accurately', () => {
    const sample = 'Hello world\n\n日本語のテスト 123'
    const stats = analyzeText(sample)

    expect(stats.characters).toBe(24)
    expect(stats.charactersNoSpaces).toBe(20)
    expect(stats.lines).toBe(3)
    expect(stats.nonEmptyLines).toBe(2)
    expect(stats.paragraphs).toBe(2)
    expect(stats.words).toBe(4)
    expect(stats.bytes).toBe(new TextEncoder().encode(sample).byteLength)
    expect(stats.readingTimeMinutes).toBe(1)
  })

  it('normalizes CRLF line endings and handles whitespace-only input', () => {
    const crlf = analyzeText('a\r\nb')
    expect(crlf.lines).toBe(2)
    expect(crlf.characters).toBe(3)

    const spaces = analyzeText('   \n\t  ')
    expect(spaces.charactersNoSpaces).toBe(0)
    expect(spaces.words).toBe(0)
    expect(spaces.paragraphs).toBe(0)
    expect(spaces.readingTimeMinutes).toBe(0)
  })

  it('counts multi-codepoint emoji as single graphemes and scales reading time', () => {
    const emojiStats = analyzeText('👨‍👩‍👧‍👦')
    expect(emojiStats.characters).toBe(1)

    const longText = 'あ'.repeat(801)
    expect(analyzeText(longText).readingTimeMinutes).toBe(3)
  })
})

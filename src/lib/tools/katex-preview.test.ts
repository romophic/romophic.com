import { describe, it, expect } from 'vitest'
import { KATEX_PRESETS, renderKatexPreview } from './katex-preview'

describe('renderKatexPreview (Test as Documentation)', () => {
  it('returns empty output and no error for blank input', () => {
    expect(renderKatexPreview('   ', true)).toEqual({ html: '', error: null })
  })

  it('renders valid LaTeX in display and inline modes', () => {
    const display = renderKatexPreview('x^2 + y^2 = z^2', true)
    expect(display.error).toBeNull()
    expect(display.html).toContain('katex-display')

    const inline = renderKatexPreview('O(N \\log N)', false)
    expect(inline.error).toBeNull()
    expect(inline.html).toContain('katex')
    expect(inline.html).not.toContain('katex-display')
  })

  it('returns a clean error message on invalid LaTeX syntax', () => {
    const broken = renderKatexPreview('\\frac{1}{', true)
    expect(broken.html).toBe('')
    expect(broken.error).toBeTruthy()
    expect(broken.error).not.toContain('KaTeX parse error:')
  })

  it('renders every built-in preset cleanly', () => {
    for (const preset of KATEX_PRESETS) {
      const result = renderKatexPreview(preset.latex, preset.displayMode)
      expect(result.error).toBeNull()
      expect(result.html.length).toBeGreaterThan(0)
    }
  })
})

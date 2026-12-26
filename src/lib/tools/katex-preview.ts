import katex from 'katex'

export interface KatexRenderResult {
  html: string
  error: string | null
}

export interface KatexPreset {
  label: string
  latex: string
  displayMode: boolean
}

export const KATEX_PRESETS: readonly KatexPreset[] = [
  {
    label: 'Dijkstra relaxation',
    latex: String.raw`d[v] = \min\bigl(d[v],\; d[u] + w(u, v)\bigr)`,
    displayMode: true,
  },
  {
    label: 'Gaussian integral',
    latex: String.raw`\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}`,
    displayMode: true,
  },
  {
    label: 'Matrix',
    latex: String.raw`\begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} ax + by \\ cx + dy \end{pmatrix}`,
    displayMode: true,
  },
  {
    label: 'Binomial sum',
    latex: String.raw`\sum_{k=0}^{n} \binom{n}{k} x^k y^{n-k} = (x + y)^n`,
    displayMode: true,
  },
]

export function renderKatexPreview(
  latex: string,
  displayMode: boolean,
): KatexRenderResult {
  const trimmed = latex.trim()
  if (!trimmed) {
    return { html: '', error: null }
  }

  try {
    const html = katex.renderToString(trimmed, {
      displayMode,
      output: 'htmlAndMathml',
      throwOnError: true,
      strict: 'ignore',
    })
    return { html, error: null }
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message.replace(/^KaTeX parse error:\s*/, '')
        : 'Failed to parse LaTeX expression.'
    return { html: '', error: message }
  }
}

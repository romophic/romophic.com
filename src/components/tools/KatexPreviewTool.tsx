import { useMemo, useState } from 'react'
import { KATEX_PRESETS, renderKatexPreview } from '@/lib/tools/katex-preview'

export function KatexPreviewTool() {
  const [latex, setLatex] = useState(KATEX_PRESETS[0].latex)
  const [displayMode, setDisplayMode] = useState(true)
  const [copied, setCopied] = useState(false)

  const result = useMemo(
    () => renderKatexPreview(latex, displayMode),
    [latex, displayMode],
  )

  const handleCopy = async () => {
    if (!latex.trim() || typeof navigator === 'undefined' || !navigator.clipboard)
      return
    try {
      await navigator.clipboard.writeText(latex)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {KATEX_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setLatex(preset.latex)
                setDisplayMode(preset.displayMode)
              }}
              className="border-border bg-background text-muted-foreground hover:border-water hover:text-foreground rounded-[3px] border px-2.5 py-1 text-[12.5px] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div
          className="border-border bg-tint inline-flex rounded-[3px] border p-0.5"
          role="group"
          aria-label="Rendering mode"
        >
          <button
            type="button"
            aria-pressed={displayMode}
            onClick={() => setDisplayMode(true)}
            className={`rounded-[2px] px-2.5 py-1 text-[12.5px] font-medium transition-colors ${
              displayMode
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Display
          </button>
          <button
            type="button"
            aria-pressed={!displayMode}
            onClick={() => setDisplayMode(false)}
            className={`rounded-[2px] px-2.5 py-1 text-[12.5px] font-medium transition-colors ${
              !displayMode
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Inline
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="katex-input"
            className="text-muted-foreground text-[13px] font-medium"
          >
            LaTeX expression
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!latex.trim()}
              className="border-border text-muted-foreground hover:border-water hover:text-foreground disabled:opacity-40 rounded-[3px] border px-2.5 py-1 text-[12px] transition-colors"
            >
              {copied ? 'Copied' : 'Copy LaTeX'}
            </button>
            <button
              type="button"
              onClick={() => setLatex('')}
              disabled={!latex}
              className="border-border text-muted-foreground hover:border-foreground hover:text-foreground disabled:opacity-40 rounded-[3px] border px-2.5 py-1 text-[12px] transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        <textarea
          id="katex-input"
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder="Type a LaTeX formula, e.g. \sum_{i=1}^{n} i = \frac{n(n+1)}{2}"
          className="border-input bg-background text-foreground placeholder:text-subtle focus-visible:border-water focus-visible:ring-water/30 w-full resize-y rounded-[3px] border px-3.5 py-3 font-mono text-[13.5px] leading-relaxed outline-none focus-visible:ring-2"
        />
      </div>

      <div className="space-y-2">
        <p className="text-muted-foreground text-[13px] font-medium">Preview</p>
        <div
          aria-live="polite"
          className="border-border bg-tint flex min-h-[120px] items-center justify-center overflow-x-auto rounded-[3px] border px-6 py-8"
        >
          {result.error ? (
            <p className="text-destructive text-[13.5px] leading-relaxed">
              {result.error}
            </p>
          ) : result.html ? (
            <div
              className="text-foreground text-[17px]"
              dangerouslySetInnerHTML={{ __html: result.html }}
            />
          ) : (
            <p className="text-subtle text-[13.5px]">
              Rendered output appears here.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

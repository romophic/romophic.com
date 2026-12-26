import { useState } from 'react'
import { KatexPreviewTool } from './KatexPreviewTool'
import { TextCounterTool } from './TextCounterTool'

type ToolId = 'katex' | 'counter'

const TOOLS: ReadonlyArray<{
  id: ToolId
  label: string
  summary: string
}> = [
  {
    id: 'katex',
    label: 'KaTeX Preview',
    summary: 'LaTeX 数式のリアルタイム描画と構文確認',
  },
  {
    id: 'counter',
    label: 'Character Counter',
    summary: '日本語・英語の文字数、行数、バイト数、読了目安の集計',
  },
]

export function ToolsWorkspace() {
  const [activeTool, setActiveTool] = useState<ToolId>('katex')
  const current = TOOLS.find((t) => t.id === activeTool) ?? TOOLS[0]

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Browser utilities"
        className="border-border flex items-center gap-1 overflow-x-auto border-b"
      >
        {TOOLS.map((tool) => {
          const selected = tool.id === activeTool
          return (
            <button
              key={tool.id}
              id={`tab-${tool.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTool(tool.id)}
              className={`relative shrink-0 px-4 py-2.5 text-[14px] font-medium transition-colors ${
                selected
                  ? 'text-foreground after:border-water after:absolute after:inset-x-0 after:bottom-0 after:border-b-2'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tool.label}
            </button>
          )
        })}
      </div>

      <p className="text-muted-foreground text-[13.5px]">{current.summary}</p>

      <div
        role="tabpanel"
        aria-labelledby={`tab-${activeTool}`}
      >
        {activeTool === 'katex' ? <KatexPreviewTool /> : <TextCounterTool />}
      </div>
    </div>
  )
}

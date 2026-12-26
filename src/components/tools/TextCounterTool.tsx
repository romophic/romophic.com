import { useMemo, useState } from 'react'
import { analyzeText } from '@/lib/tools/text-counter'

export function TextCounterTool() {
  const [text, setText] = useState('')

  const stats = useMemo(() => analyzeText(text), [text])

  const metrics = [
    { label: '文字数', value: stats.characters.toLocaleString('en-US') },
    {
      label: '空白を除く',
      value: stats.charactersNoSpaces.toLocaleString('en-US'),
    },
    { label: '行数', value: stats.lines.toLocaleString('en-US') },
    { label: '非空行', value: stats.nonEmptyLines.toLocaleString('en-US') },
    { label: '段落数', value: stats.paragraphs.toLocaleString('en-US') },
    { label: '単語数', value: stats.words.toLocaleString('en-US') },
    {
      label: 'UTF-8 バイト',
      value: stats.bytes.toLocaleString('en-US'),
    },
    {
      label: '読了目安',
      value:
        stats.readingTimeMinutes === 0
          ? '0 min'
          : `${stats.readingTimeMinutes} min`,
    },
  ]

  return (
    <div className="space-y-6">
      <dl className="border-border grid grid-cols-2 border-t border-l sm:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="border-border bg-background border-r border-b px-4 py-3.5"
          >
            <dt className="text-subtle text-[12px] font-medium">
              {metric.label}
            </dt>
            <dd className="text-foreground mt-1 text-[22px] font-semibold tracking-[-0.02em] tabular-nums">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="text-counter-input"
            className="text-muted-foreground text-[13px] font-medium"
          >
            テキスト入力
          </label>
          <button
            type="button"
            onClick={() => setText('')}
            disabled={!text}
            className="border-border text-muted-foreground hover:border-foreground hover:text-foreground disabled:opacity-40 rounded-[3px] border px-2.5 py-1 text-[12px] transition-colors"
          >
            Clear
          </button>
        </div>

        <textarea
          id="text-counter-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={9}
          placeholder="ここにテキストを貼り付けると、文字数・行数・段落数・バイト数・読了目安をリアルタイムに集計します。"
          className="border-input bg-background text-foreground placeholder:text-subtle focus-visible:border-water focus-visible:ring-water/30 w-full resize-y rounded-[3px] border px-4 py-3.5 text-[14.5px] leading-relaxed outline-none focus-visible:ring-2"
        />
      </div>
    </div>
  )
}

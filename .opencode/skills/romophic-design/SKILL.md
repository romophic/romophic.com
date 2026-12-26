---
name: romophic-design
description: Use when designing or changing any visual output of romophic.com — UI components (.astro), React Islands (.tsx), Tailwind classes, or global.css tokens. Aligns with root DESIGN.md (light-only German Industrial Design, riverside palette, no UI monospace, anti-slop).
---

# romophic.com デザイン規約

UI やスタイルを変更するときは、ルートの [DESIGN.md](../../../DESIGN.md) を正（Single Source of Truth）として従う。

## 必須ルール（DESIGN.md 要約）

- **ライトモード単一**: `.dark` トークンやテーマ切替トグルを追加しない。
- **水辺パレット**: Canvas (`#ffffff`)、Tint (`#f2f5f7`)、Water (`#2c4a5e`)、Slate (`#7c92a6`)、Moss (`#3a5543`)、Stone (`#e5e9ec`)、Rock (`#111518`) を `src/styles/global.css` のセマンティックトークン経由で使う。
- **統一サンセリフ**: `Plus Jakarta Sans Variable` + `Noto Sans JP Variable`。UI の日付・件数・ナビには `tabular-nums` を使い、等幅フォントはコードブロック・インラインコード・コード/数式エディタのみに限定する。
- **構造と余白**: カードの入れ子や過剰なドロップシャドウを避け、1px 罫線・余白・タイポグラフィで階層を作る。角丸は `2px–4px`（アバターのみ `rounded-full`）。
- **検証**: 変更後は `pnpm lint`、`pnpm test:coverage`、`pnpm build` を通し、PC・モバイル（375px）の両幅で崩れがないことを確認する。

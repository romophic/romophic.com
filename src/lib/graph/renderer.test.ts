import { describe, it, expect, vi, beforeEach } from 'vitest'
import { _resetLabelWidthCache, getNodeColor, renderGraph } from './renderer'
import { GRAPH_CONFIG } from '@/consts'
import type { D3GraphNode, D3GraphLink } from '@/types'
import type { GraphThemeColors } from './types'

const mockTheme: GraphThemeColors = {
  nodeDefault: '#2c4a5e',
  link: 'rgba(17, 21, 24, 0.09)',
  linkHighlight: '#2c4a5e',
  grid: 'rgba(17, 21, 24, 0.03)',
  glowIntensity: 5,
  glowIntensityHover: 12,
}

function makeNode(overrides: Partial<D3GraphNode> = {}): D3GraphNode {
  return {
    id: 'test',
    name: 'Test',
    group: 'post',
    val: 2,
    ...overrides,
  }
}

function makeCtx(): CanvasRenderingContext2D {
  return {
    clearRect: vi.fn(),
    save: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    arc: vi.fn(),
    closePath: vi.fn(),
    restore: vi.fn(),
    measureText: vi.fn(() => ({ width: 42 })),
    fillText: vi.fn(),
  } as unknown as CanvasRenderingContext2D
}

describe('getNodeColor', () => {
  it('returns nodeDefault when category is undefined', () => {
    const node = makeNode()
    expect(getNodeColor(node, mockTheme)).toBe('#2c4a5e')
  })

  it('returns a mineral palette color matching the tag category', () => {
    const node = makeNode({ category: 0 })
    expect(getNodeColor(node, mockTheme)).toBe(
      GRAPH_CONFIG.theme.palettes.light[0],
    )
  })
})

describe('renderGraph (Refined Light Precision Style)', () => {
  beforeEach(() => {
    _resetLabelWidthCache()
  })

  it('renders hairline links, solid nodes with hover halo, and frosted micro-pill labels', () => {
    const ctx = makeCtx()
    const nodes = [
      makeNode({ id: '1', name: 'Dijkstra', degree: 8, category: 0 }),
      makeNode({ id: '2', name: 'algo', group: 'tag', degree: 1, category: 0 }),
      makeNode({ id: '3', name: 'Other', degree: 1, category: 1 }),
    ]
    nodes[0].x = 0
    nodes[0].y = 0
    nodes[1].x = 100
    nodes[1].y = 100
    nodes[2].x = 200
    nodes[2].y = 50

    const links: D3GraphLink[] = [
      { source: nodes[0], target: nodes[1], value: 1 },
      { source: nodes[1], target: nodes[0], value: 1, isReverse: true },
      { source: nodes[0], target: nodes[0], value: 1 },
    ]

    renderGraph(
      ctx,
      800,
      600,
      nodes,
      links,
      { x: 0, y: 0, k: 1 },
      mockTheme,
      nodes[0],
      new Set(['2']),
      true,
    )

    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 800, 600)
    expect(ctx.fill).toHaveBeenCalled()
    expect(ctx.stroke).toHaveBeenCalled()
    expect(ctx.quadraticCurveTo).toHaveBeenCalled()
    expect(ctx.fillText).toHaveBeenCalledWith('Dijkstra', 0, expect.any(Number))
    expect(ctx.fillText).toHaveBeenCalledTimes(1)
  })

  it('hides all labels at default zoom when no node is hovered', () => {
    const ctx = makeCtx()
    const nodes = [makeNode({ id: '1', name: 'Hub', degree: 12 })]
    nodes[0].x = 50
    nodes[0].y = 50

    renderGraph(
      ctx,
      800,
      600,
      nodes,
      [],
      { x: 0, y: 0, k: 1 },
      mockTheme,
      null,
      new Set(),
      true,
    )

    expect(ctx.fillText).not.toHaveBeenCalled()
  })

  it('skips labels when isInteractive is false', () => {
    const ctx = makeCtx()
    const nodes = [makeNode({ id: '1', name: 'Hidden', degree: 8 })]
    nodes[0].x = 50
    nodes[0].y = 50

    renderGraph(
      ctx,
      800,
      600,
      nodes,
      [],
      { x: 0, y: 0, k: 2 },
      mockTheme,
      null,
      new Set(),
      false,
    )

    expect(ctx.fillText).not.toHaveBeenCalled()
  })
})

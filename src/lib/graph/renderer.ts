import { GRAPH_CONFIG } from '@/consts'
import type { D3GraphNode, D3GraphLink } from '@/types'
import type { GraphThemeColors } from './types'

/** Rendering constants for the refined light-mode graph canvas. */
const RENDER = {
  link: { widthDefault: 0.65, widthHighlight: 1.25 },
  node: {
    radiusTag: 3.8,
    radiusPost: 5.6,
    hoverScale: 1.45,
    haloOffset: 5.5,
  },
  label: {
    fontSize: 11.5,
    paddingX: 5,
    paddingY: 6,
    height: 19,
    borderRadius: 3,
    textOffsetY: 9,
  },
  surface: {
    labelBg: 'rgba(255, 255, 255, 0.88)',
    labelBorder: 'rgba(17, 21, 24, 0.09)',
    labelBorderWidth: 0.6,
    shadow: 'rgba(17, 21, 24, 0.22)',
    textPrimary: '#111518',
    textSecondary: '#38444e',
  },
} as const

/**
 * Determine a node's color from the Color System mineral palette.
 */
export function getNodeColor(
  node: D3GraphNode,
  activeTheme: GraphThemeColors,
): string {
  if (node.category !== undefined) {
    const palette = GRAPH_CONFIG.theme.palettes.light
    return palette[node.category % palette.length]
  }
  return activeTheme.nodeDefault
}

/** Visual radius for a node, enlarged while hovered. */
function nodeRadius(node: D3GraphNode, hoverNode: D3GraphNode | null): number {
  const baseRadius =
    node.group === 'tag' ? RENDER.node.radiusTag : RENDER.node.radiusPost
  return hoverNode?.id === node.id
    ? baseRadius * RENDER.node.hoverScale
    : baseRadius
}

// Label metrics are stable for a given font + text, so cache across frames.
const labelWidthCache = new Map<string, number>()

/** Test-only: clear the label width cache. */
export function _resetLabelWidthCache(): void {
  labelWidthCache.clear()
}

function measureLabelWidth(
  ctx: CanvasRenderingContext2D,
  label: string,
  font: string,
): number {
  const key = `${font}\u0000${label}`
  const cached = labelWidthCache.get(key)
  if (cached !== undefined) return cached

  ctx.font = font
  const width = ctx.measureText(label).width
  labelWidthCache.set(key, width)
  return width
}

/**
 * Render the full graph scene onto a 2D canvas context:
 * - Ultra-fine hairline links that illuminate on hover
 * - Solid precision nodes in the mineral tag palette with subtle hover halos
 * - Frosted micro-pill labels so text stays legible over any canvas tint
 */
export function renderGraph(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  nodes: D3GraphNode[],
  links: D3GraphLink[],
  transform: { x: number; y: number; k: number },
  activeTheme: GraphThemeColors,
  hoverNode: D3GraphNode | null,
  neighborIds: ReadonlySet<string>,
  isInteractive: boolean,
) {
  ctx.clearRect(0, 0, width, height)

  ctx.save()
  ctx.translate(transform.x, transform.y)
  ctx.scale(transform.k, transform.k)

  const hasHover = hoverNode !== null

  // 1. Hairline Links
  links.forEach((link) => {
    const source = link.source as D3GraphNode
    const target = link.target as D3GraphNode

    if (link.isReverse) return

    const isRelated =
      hasHover && (source.id === hoverNode.id || target.id === hoverNode.id)

    const sx = source.x!
    const sy = source.y!
    const tx = target.x!
    const ty = target.y!

    const rSource = nodeRadius(source, hoverNode)
    const rTarget = nodeRadius(target, hoverNode)

    const dx = tx - sx
    const dy = ty - sy
    const len = Math.hypot(dx, dy)

    if (len > rSource + rTarget) {
      const nx = dx / len
      const ny = dy / len

      ctx.save()
      ctx.globalAlpha = hasHover ? (isRelated ? 0.82 : 0.22) : 1
      ctx.beginPath()
      ctx.moveTo(sx + nx * rSource, sy + ny * rSource)
      ctx.lineTo(tx - nx * rTarget, ty - ny * rTarget)
      ctx.strokeStyle = isRelated
        ? getNodeColor(hoverNode!, activeTheme)
        : activeTheme.link
      ctx.lineWidth =
        (isRelated ? RENDER.link.widthHighlight : RENDER.link.widthDefault) /
        Math.sqrt(transform.k)
      ctx.stroke()
      ctx.restore()
    }
  })

  // 2. Solid Precision Nodes
  nodes.forEach((node) => {
    const isHover = hoverNode?.id === node.id
    const isNeighbor = hasHover && neighborIds.has(node.id)
    const isImportant =
      (node.degree || 0) > GRAPH_CONFIG.interaction.importantDegree
    const dimmed = hasHover && !isHover && !isNeighbor

    const radius = nodeRadius(node, hoverNode)
    const nodeColor = getNodeColor(node, activeTheme)

    ctx.save()
    ctx.globalAlpha = dimmed ? 0.22 : 1

    // Soft tinted halo on hovered and adjacent nodes
    if (isHover || isNeighbor) {
      ctx.beginPath()
      ctx.arc(
        node.x!,
        node.y!,
        radius + RENDER.node.haloOffset,
        0,
        2 * Math.PI,
      )
      ctx.fillStyle = nodeColor
      ctx.globalAlpha = isHover ? 0.16 : 0.09
      ctx.fill()
      ctx.globalAlpha = dimmed ? 0.22 : 1
    }

    // Core dot with subtle depth shadow on hover / hubs
    ctx.beginPath()
    ctx.arc(node.x!, node.y!, radius, 0, 2 * Math.PI)
    ctx.shadowColor = RENDER.surface.shadow
    ctx.shadowBlur = isHover
      ? activeTheme.glowIntensityHover
      : isImportant || isNeighbor
        ? activeTheme.glowIntensity
        : 0

    ctx.fillStyle = nodeColor
    ctx.fill()
    ctx.shadowBlur = 0

    ctx.restore()
  })

  // 3. Frosted Micro-Pill Labels (only on hover or when sufficiently zoomed in)
  if (isInteractive) {
    nodes.forEach((node) => {
      const isHover = hoverNode?.id === node.id
      const isNeighbor = hasHover && neighborIds.has(node.id)
      const isImportant =
        (node.degree || 0) > GRAPH_CONFIG.interaction.importantDegree

      const showLabel =
        isHover || transform.k > GRAPH_CONFIG.interaction.lodThreshold

      if (!showLabel) return

      const radius = nodeRadius(node, hoverNode)
      const dimmed = hasHover && !isHover && !isNeighbor
      const label = node.name

      ctx.save()
      ctx.globalAlpha = dimmed ? 0.22 : 1
      ctx.translate(node.x!, node.y!)
      ctx.scale(1 / transform.k, 1 / transform.k)

      const font = `${isHover || isImportant ? '600' : '500'} ${RENDER.label.fontSize}px 'Plus Jakarta Sans Variable', 'Noto Sans JP Variable', -apple-system, sans-serif`
      const textWidth = measureLabelWidth(ctx, label, font)
      ctx.font = font

      const px = -textWidth / 2 - RENDER.label.paddingX
      const py = radius * transform.k + RENDER.label.paddingY
      const pw = textWidth + RENDER.label.paddingX * 2
      const ph = RENDER.label.height
      const pr = RENDER.label.borderRadius

      ctx.fillStyle = RENDER.surface.labelBg
      ctx.beginPath()
      ctx.moveTo(px + pr, py)
      ctx.lineTo(px + pw - pr, py)
      ctx.quadraticCurveTo(px + pw, py, px + pw, py + pr)
      ctx.lineTo(px + pw, py + ph - pr)
      ctx.quadraticCurveTo(px + pw, py + ph, px + pw - pr, py + ph)
      ctx.lineTo(px + pr, py + ph)
      ctx.quadraticCurveTo(px, py + ph, px, py + ph - pr)
      ctx.lineTo(px, py + pr)
      ctx.quadraticCurveTo(px, py, px + pr, py)
      ctx.fill()

      ctx.strokeStyle = RENDER.surface.labelBorder
      ctx.lineWidth = RENDER.surface.labelBorderWidth
      ctx.stroke()

      ctx.fillStyle = isHover
        ? RENDER.surface.textPrimary
        : RENDER.surface.textSecondary
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillText(label, 0, radius * transform.k + RENDER.label.textOffsetY)

      ctx.restore()
    })
  }

  ctx.restore()
}

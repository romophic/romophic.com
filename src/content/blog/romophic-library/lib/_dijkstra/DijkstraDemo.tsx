import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  GRAPH_PRESETS,
  runDijkstraSteps,
  type GraphEdge,
} from './simulation'

const NODE_RADIUS = 21
const SPEEDS = [
  { label: '0.5×', ms: 1400 },
  { label: '1×', ms: 800 },
  { label: '2×', ms: 380 },
] as const

function getEdgeGeometry(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1
  const dy = y2 - y1
  const dist = Math.hypot(dx, dy) || 1
  const ux = dx / dist
  const uy = dy / dist

  const startX = x1 + ux * (NODE_RADIUS + 3)
  const startY = y1 + uy * (NODE_RADIUS + 3)
  const endX = x2 - ux * (NODE_RADIUS + 9)
  const endY = y2 - uy * (NODE_RADIUS + 9)

  const midX = (startX + endX) / 2
  const midY = (startY + endY) / 2
  const nx = -uy * 13
  const ny = ux * 13

  return {
    startX,
    startY,
    endX,
    endY,
    labelX: midX + nx,
    labelY: midY + ny,
  }
}

export default function DijkstraDemo() {
  const [presetId, setPresetId] = useState(GRAPH_PRESETS[0].id)
  const preset = useMemo(
    () => GRAPH_PRESETS.find((p) => p.id === presetId) ?? GRAPH_PRESETS[0],
    [presetId],
  )

  const [edges, setEdges] = useState<GraphEdge[]>(preset.edges)
  const [startId, setStartId] = useState(preset.defaultStart)
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speedIdx, setSpeedIdx] = useState(1)

  const steps = useMemo(
    () => runDijkstraSteps(preset.nodes, edges, startId),
    [preset.nodes, edges, startId],
  )

  const safeStepIndex = Math.min(stepIndex, steps.length - 1)
  const currentStep = steps[safeStepIndex]
  const settledSet = useMemo(
    () => new Set(currentStep.settled),
    [currentStep.settled],
  )
  const sptEdgeSet = useMemo(
    () =>
      new Set(
        Object.values(currentStep.parentEdge).filter(
          (id): id is string => id !== null,
        ),
      ),
    [currentStep.parentEdge],
  )
  const nodeMap = useMemo(
    () => new Map(preset.nodes.map((n) => [n.id, n])),
    [preset.nodes],
  )

  useEffect(() => {
    if (!isPlaying) return
    if (safeStepIndex >= steps.length - 1) {
      setIsPlaying(false)
      return
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1))
    }, SPEEDS[speedIdx].ms)
    return () => window.clearTimeout(timer)
  }, [isPlaying, safeStepIndex, steps.length, speedIdx])

  const handleSelectPreset = (nextPresetId: string) => {
    const next =
      GRAPH_PRESETS.find((p) => p.id === nextPresetId) ?? GRAPH_PRESETS[0]
    setPresetId(next.id)
    setEdges(next.edges)
    setStartId(next.defaultStart)
    setStepIndex(0)
    setIsPlaying(false)
  }

  const handleSelectStart = (nodeId: string) => {
    setStartId(nodeId)
    setStepIndex(0)
    setIsPlaying(false)
  }

  const handleEditEdgeCost = (edgeId: string, decrement: boolean) => {
    setEdges((prev) =>
      prev.map((edge) => {
        if (edge.id !== edgeId) return edge
        const nextCost = decrement
          ? edge.cost <= 1
            ? 15
            : edge.cost - 1
          : edge.cost >= 15
            ? 1
            : edge.cost + 1
        return { ...edge, cost: nextCost }
      }),
    )
    setStepIndex(0)
    setIsPlaying(false)
  }

  const handleTogglePlay = () => {
    if (safeStepIndex >= steps.length - 1) {
      setStepIndex(0)
      setIsPlaying(true)
    } else {
      setIsPlaying((prev) => !prev)
    }
  }

  const progress =
    steps.length > 1 ? (safeStepIndex / (steps.length - 1)) * 100 : 0

  return (
    <div className="flex flex-col">
      {/* Header: quiet underline tabs + tabular step count */}
      <div className="border-border flex items-center justify-between border-b px-5 pt-3">
        <div className="flex items-center gap-5">
          {GRAPH_PRESETS.map((p) => {
            const active = p.id === preset.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPreset(p.id)}
                className={`relative cursor-pointer pb-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {p.name}
                {active && (
                  <motion.span
                    layoutId="dijkstra-preset-indicator"
                    className="bg-water absolute right-0 bottom-0 left-0 h-[1.5px]"
                    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <span className="text-subtle pb-2.5 text-xs tabular-nums">
          {String(safeStepIndex + 1).padStart(2, '0')} /{' '}
          {String(steps.length).padStart(2, '0')}
        </span>
      </div>

      {/* Borderless SVG Stage */}
      <div className="px-3 py-4 sm:px-5 sm:py-6">
        <svg
          viewBox="0 0 590 300"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Dijkstra shortest path interactive diagram"
        >
          <defs>
            <marker
              id="dijkstra-arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 1.5 L 10 5 L 0 8.5 z"
                className="fill-muted-foreground/35"
              />
            </marker>
            <marker
              id="dijkstra-arrow-solid"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 1.5 L 10 5 L 0 8.5 z"
                className="fill-foreground"
              />
            </marker>
            <marker
              id="dijkstra-arrow-water"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-water" />
            </marker>
          </defs>

          {/* Directed Edges */}
          {edges.map((edge) => {
            const from = nodeMap.get(edge.from)
            const to = nodeMap.get(edge.to)
            if (!from || !to) return null

            const geo = getEdgeGeometry(from.x, from.y, to.x, to.y)
            const isActiveEdge = currentStep.activeEdge === edge.id
            const isUpdate =
              isActiveEdge && currentStep.kind === 'relax-update'
            const isNoop = isActiveEdge && currentStep.kind === 'relax-noop'
            const isSpt = sptEdgeSet.has(edge.id)

            let strokeClass = 'stroke-muted-foreground/25'
            let markerEnd = 'url(#dijkstra-arrow-muted)'
            let strokeWidth = 1.5

            if (isUpdate) {
              strokeClass = 'stroke-water'
              markerEnd = 'url(#dijkstra-arrow-water)'
              strokeWidth = 2.6
            } else if (isNoop) {
              strokeClass = 'stroke-muted-foreground/70'
              markerEnd = 'url(#dijkstra-arrow-muted)'
              strokeWidth = 1.8
            } else if (isSpt) {
              strokeClass = 'stroke-foreground'
              markerEnd = 'url(#dijkstra-arrow-solid)'
              strokeWidth = 2.2
            }

            return (
              <g key={edge.id}>
                <motion.line
                  x1={geo.startX}
                  y1={geo.startY}
                  x2={geo.endX}
                  y2={geo.endY}
                  className={strokeClass}
                  strokeDasharray={isNoop ? '4 4' : undefined}
                  markerEnd={markerEnd}
                  animate={{ strokeWidth }}
                  transition={{ duration: 0.2 }}
                />
                <g
                  onClick={(e) => handleEditEdgeCost(edge.id, e.shiftKey)}
                  className="group cursor-pointer"
                >
                  <title>{`Cost ${edge.cost} (click +1 / Shift+click -1)`}</title>
                  <circle
                    cx={geo.labelX}
                    cy={geo.labelY}
                    r="11"
                    className="fill-background group-hover:fill-tint transition-colors"
                  />
                  <text
                    x={geo.labelX}
                    y={geo.labelY + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`text-[11.5px] tabular-nums transition-colors ${
                      isUpdate
                        ? 'fill-water font-semibold'
                        : isSpt
                          ? 'fill-foreground font-semibold'
                          : 'fill-muted-foreground group-hover:fill-foreground'
                    }`}
                  >
                    {edge.cost}
                  </text>
                </g>
              </g>
            )
          })}

          {/* Vertices */}
          {preset.nodes.map((node) => {
            const dist = currentStep.distances[node.id]
            const isStart = node.id === startId
            const isSettled = settledSet.has(node.id)
            const isActive = currentStep.activeNode === node.id
            const isSkip = isActive && currentStep.kind === 'skip'
            const isDiscovered = dist !== null && !isSettled

            let circleClass = 'fill-background stroke-muted-foreground/35'
            let labelClass = 'fill-foreground'
            let distClass = 'fill-muted-foreground/70'

            if (isSettled) {
              circleClass = 'fill-foreground stroke-foreground'
              labelClass = 'fill-background'
              distClass = 'fill-background/75'
            } else if (isDiscovered) {
              circleClass = 'fill-background stroke-water'
              labelClass = 'fill-foreground'
              distClass = 'fill-water'
            }

            if (isActive && !isSkip) {
              circleClass = isSettled
                ? 'fill-water stroke-water'
                : 'fill-background stroke-water'
            }

            return (
              <g
                key={node.id}
                onClick={() => handleSelectStart(node.id)}
                className="cursor-pointer"
              >
                <title>{`Set vertex ${node.label} as start`}</title>

                {isActive && (
                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r={NODE_RADIUS + 6}
                    fill="none"
                    className={
                      isSkip ? 'stroke-muted-foreground/50' : 'stroke-water/45'
                    }
                    strokeWidth="1.5"
                    strokeDasharray={isSkip ? '3 3' : undefined}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  />
                )}

                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={NODE_RADIUS}
                  className={circleClass}
                  strokeWidth={isActive ? 2.2 : 1.5}
                  whileHover={{ scale: 1.07 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                />

                <text
                  x={node.x}
                  y={node.y - 4}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className={`text-[13px] font-semibold ${labelClass}`}
                >
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={node.y + 10}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className={`text-[10.5px] tabular-nums ${distClass}`}
                >
                  {dist === null ? '∞' : dist}
                </text>

                {isStart && (
                  <text
                    x={node.x}
                    y={node.y - NODE_RADIUS - 10}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[10px] font-medium tracking-wider uppercase"
                  >
                    s
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Quiet Inline Telemetry & Transport */}
      <div className="border-border flex flex-col gap-3 border-t px-5 py-4">
        <div className="flex items-baseline gap-2.5 text-xs leading-relaxed">
          <span
            className={`mt-1 inline-block size-1.5 shrink-0 rounded-full ${
              currentStep.kind === 'relax-update' || currentStep.kind === 'pop'
                ? 'bg-water'
                : currentStep.kind === 'done'
                  ? 'bg-foreground'
                  : 'bg-muted-foreground/50'
            }`}
          />
          <p className="text-foreground m-0">{currentStep.message}</p>
        </div>

        {/* Inline Priority Queue Strip (code tokens) */}
        <div className="flex min-h-[24px] flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px]">
          <span className="text-muted-foreground mr-1">pq</span>
          <AnimatePresence mode="popLayout">
            {currentStep.queue.length === 0 ? (
              <motion.span
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-muted-foreground/60"
              >
                ∅
              </motion.span>
            ) : (
              currentStep.queue.map((item, idx) => {
                const latestDist = currentStep.distances[item.node]
                const isStale = latestDist !== null && latestDist < item.dist
                return (
                  <motion.span
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: isStale ? 0.4 : 1, y: 0 }}
                    exit={{ opacity: 0, y: 3 }}
                    transition={{ duration: 0.18 }}
                    className={
                      isStale
                        ? 'text-muted-foreground line-through'
                        : idx === 0
                          ? 'text-water font-semibold'
                          : 'text-foreground/80'
                    }
                  >
                    ({item.dist},{item.node})
                  </motion.span>
                )
              })
            )}
          </AnimatePresence>
        </div>

        {/* Minimal Transport Bar */}
        <div className="flex items-center gap-3 pt-1">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false)
                setStepIndex(0)
              }}
              disabled={safeStepIndex === 0}
              aria-label="Reset"
              className="text-muted-foreground hover:text-foreground hover:bg-tint flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors disabled:cursor-not-allowed disabled:opacity-30"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false)
                setStepIndex((prev) => Math.max(0, prev - 1))
              }}
              disabled={safeStepIndex === 0}
              aria-label="Previous step"
              className="text-muted-foreground hover:text-foreground hover:bg-tint flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors disabled:cursor-not-allowed disabled:opacity-30"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="bg-water hover:bg-water-hover flex size-7 cursor-pointer items-center justify-center rounded-full text-white transition-colors"
            >
              {isPlaying ? (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="ml-0.5"
                >
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false)
                setStepIndex((prev) => Math.min(steps.length - 1, prev + 1))
              }}
              disabled={safeStepIndex >= steps.length - 1}
              aria-label="Next step"
              className="text-muted-foreground hover:text-foreground hover:bg-tint flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors disabled:cursor-not-allowed disabled:opacity-30"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="relative flex flex-1 items-center">
            <div className="bg-border h-[2px] w-full overflow-hidden rounded-full">
              <div
                className="bg-water h-full transition-[width] duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={steps.length - 1}
              value={safeStepIndex}
              onChange={(e) => {
                setIsPlaying(false)
                setStepIndex(Number(e.target.value))
              }}
              aria-label="Step progress"
              className="absolute inset-0 h-5 w-full cursor-pointer opacity-0"
            />
          </div>

          <button
            type="button"
            onClick={() => setSpeedIdx((prev) => (prev + 1) % SPEEDS.length)}
            className="text-muted-foreground hover:text-foreground cursor-pointer text-xs tabular-nums transition-colors"
            title="Playback speed"
          >
            {SPEEDS[speedIdx].label}
          </button>
        </div>
      </div>
    </div>
  )
}

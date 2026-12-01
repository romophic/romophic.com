export interface GraphNode {
  id: string
  label: string
  x: number
  y: number
}

export interface GraphEdge {
  id: string
  from: string
  to: string
  cost: number
}

export interface GraphPreset {
  id: string
  name: string
  description: string
  defaultStart: string
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export interface QueueEntry {
  id: number
  node: string
  dist: number
}

export type StepKind =
  | 'init'
  | 'pop'
  | 'skip'
  | 'relax-update'
  | 'relax-noop'
  | 'done'

export interface DijkstraStep {
  index: number
  kind: StepKind
  distances: Record<string, number | null>
  settled: string[]
  parentEdge: Record<string, string | null>
  queue: QueueEntry[]
  activeNode: string | null
  activeEdge: string | null
  poppedEntry: { node: string; dist: number } | null
  message: string
}

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'standard',
    name: '基本グラフ',
    description: '緩和と古いキュー要素のスキップが自然に起きる標準例',
    defaultStart: 'A',
    nodes: [
      { id: 'A', label: 'A', x: 75, y: 155 },
      { id: 'B', label: 'B', x: 215, y: 65 },
      { id: 'C', label: 'C', x: 215, y: 245 },
      { id: 'D', label: 'D', x: 375, y: 65 },
      { id: 'E', label: 'E', x: 375, y: 245 },
      { id: 'F', label: 'F', x: 515, y: 155 },
    ],
    edges: [
      { id: 'A-B', from: 'A', to: 'B', cost: 4 },
      { id: 'A-C', from: 'A', to: 'C', cost: 2 },
      { id: 'C-B', from: 'C', to: 'B', cost: 1 },
      { id: 'B-D', from: 'B', to: 'D', cost: 5 },
      { id: 'C-E', from: 'C', to: 'E', cost: 8 },
      { id: 'B-E', from: 'B', to: 'E', cost: 3 },
      { id: 'E-D', from: 'E', to: 'D', cost: 1 },
      { id: 'D-F', from: 'D', to: 'F', cost: 2 },
      { id: 'E-F', from: 'E', to: 'F', cost: 6 },
    ],
  },
  {
    id: 'detour',
    name: '迂回路が最短',
    description: '直接の重い辺より、複数ホップの迂回路が後から勝つ例',
    defaultStart: 'A',
    nodes: [
      { id: 'A', label: 'A', x: 75, y: 155 },
      { id: 'B', label: 'B', x: 210, y: 60 },
      { id: 'C', label: 'C', x: 365, y: 60 },
      { id: 'D', label: 'D', x: 515, y: 155 },
      { id: 'E', label: 'E', x: 290, y: 250 },
    ],
    edges: [
      { id: 'A-D', from: 'A', to: 'D', cost: 12 },
      { id: 'A-B', from: 'A', to: 'B', cost: 2 },
      { id: 'B-C', from: 'B', to: 'C', cost: 2 },
      { id: 'C-D', from: 'C', to: 'D', cost: 3 },
      { id: 'A-E', from: 'A', to: 'E', cost: 5 },
      { id: 'E-D', from: 'E', to: 'D', cost: 4 },
      { id: 'B-E', from: 'B', to: 'E', cost: 2 },
    ],
  },
  {
    id: 'unreachable',
    name: '到達不能あり',
    description: '始点から辿れない頂点が ∞ のまま残る有向グラフ',
    defaultStart: 'A',
    nodes: [
      { id: 'A', label: 'A', x: 80, y: 155 },
      { id: 'B', label: 'B', x: 225, y: 75 },
      { id: 'C', label: 'C', x: 225, y: 235 },
      { id: 'D', label: 'D', x: 375, y: 155 },
      { id: 'E', label: 'E', x: 510, y: 75 },
      { id: 'F', label: 'F', x: 510, y: 235 },
    ],
    edges: [
      { id: 'A-B', from: 'A', to: 'B', cost: 3 },
      { id: 'A-C', from: 'A', to: 'C', cost: 6 },
      { id: 'B-C', from: 'B', to: 'C', cost: 2 },
      { id: 'B-D', from: 'B', to: 'D', cost: 4 },
      { id: 'C-D', from: 'C', to: 'D', cost: 1 },
      { id: 'E-D', from: 'E', to: 'D', cost: 2 },
      { id: 'E-F', from: 'E', to: 'F', cost: 3 },
    ],
  },
]

function sortQueue(queue: QueueEntry[]): QueueEntry[] {
  return [...queue].sort((a, b) => {
    if (a.dist !== b.dist) return a.dist - b.dist
    if (a.node !== b.node) return a.node.localeCompare(b.node)
    return a.id - b.id
  })
}

export function runDijkstraSteps(
  nodes: GraphNode[],
  edges: GraphEdge[],
  startId: string,
): DijkstraStep[] {
  const distances: Record<string, number | null> = {}
  const parentEdge: Record<string, string | null> = {}
  for (const node of nodes) {
    distances[node.id] = null
    parentEdge[node.id] = null
  }

  const adj = new Map<string, GraphEdge[]>()
  for (const node of nodes) {
    adj.set(node.id, [])
  }
  for (const edge of edges) {
    adj.get(edge.from)?.push(edge)
  }

  const steps: DijkstraStep[] = []
  const settledSet = new Set<string>()
  let nextQueueId = 1
  let queue: QueueEntry[] = []

  const snapshot = (
    kind: StepKind,
    activeNode: string | null,
    activeEdge: string | null,
    poppedEntry: { node: string; dist: number } | null,
    message: string,
  ) => {
    steps.push({
      index: steps.length,
      kind,
      distances: { ...distances },
      settled: [...settledSet],
      parentEdge: { ...parentEdge },
      queue: sortQueue(queue),
      activeNode,
      activeEdge,
      poppedEntry,
      message,
    })
  }

  if (!(startId in distances)) {
    snapshot('done', null, null, null, '始点が存在しません')
    return steps
  }

  distances[startId] = 0
  queue.push({ id: nextQueueId++, node: startId, dist: 0 })
  snapshot(
    'init',
    startId,
    null,
    null,
    `始点 ${startId} の距離を 0 に設定し、キューに (0, ${startId}) を追加`,
  )

  while (queue.length > 0) {
    queue = sortQueue(queue)
    const entry = queue.shift()!
    const v = entry.node
    const currentDist = distances[v]

    if (currentDist !== null && currentDist < entry.dist) {
      snapshot(
        'skip',
        v,
        null,
        { node: v, dist: entry.dist },
        `(${entry.dist}, ${v}) は古い情報（d[${v}] = ${currentDist} < ${entry.dist}）のためスキップ`,
      )
      continue
    }

    settledSet.add(v)
    snapshot(
      'pop',
      v,
      null,
      { node: v, dist: entry.dist },
      `最小の (${entry.dist}, ${v}) を取り出し、頂点 ${v} の最短距離 ${entry.dist} を確定`,
    )

    const outgoing = adj.get(v) ?? []
    for (const edge of outgoing) {
      const nextDist = entry.dist + edge.cost
      const prevDist = distances[edge.to]

      if (prevDist === null || prevDist > nextDist) {
        distances[edge.to] = nextDist
        parentEdge[edge.to] = edge.id
        queue.push({ id: nextQueueId++, node: edge.to, dist: nextDist })
        const prevText = prevDist === null ? '∞' : String(prevDist)
        snapshot(
          'relax-update',
          v,
          edge.id,
          null,
          `辺 ${v} → ${edge.to} (コスト ${edge.cost}): ${entry.dist} + ${edge.cost} < ${prevText} のため d[${edge.to}] = ${nextDist} に更新`,
        )
      } else {
        snapshot(
          'relax-noop',
          v,
          edge.id,
          null,
          `辺 ${v} → ${edge.to} (コスト ${edge.cost}): ${entry.dist} + ${edge.cost} ≥ ${prevDist} のため更新なし`,
        )
      }
    }
  }

  snapshot(
    'done',
    null,
    null,
    null,
    `キューが空になりました。始点 ${startId} からの全最短距離が確定しました`,
  )

  return steps
}

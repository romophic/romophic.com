import { describe, expect, it } from 'vitest'
import { GRAPH_PRESETS, runDijkstraSteps } from './simulation'

describe('Dijkstra Simulation (Test as Documentation)', () => {
  it('computes exact shortest distances for the standard preset from A', () => {
    const preset = GRAPH_PRESETS.find((p) => p.id === 'standard')!
    const steps = runDijkstraSteps(preset.nodes, preset.edges, 'A')
    const finalStep = steps[steps.length - 1]

    expect(steps[0].kind).toBe('init')
    expect(finalStep.kind).toBe('done')
    expect(finalStep.distances).toEqual({
      A: 0,
      B: 3, // A -> C (2) -> B (1)
      C: 2, // A -> C (2)
      D: 7, // A -> C (2) -> B (1) -> E (3) -> D (1)
      E: 6, // A -> C (2) -> B (1) -> E (3)
      F: 9, // A -> C -> B -> E -> D -> F (7 + 2)
    })
  })

  it('records stale queue entry skips matching d[v] < dist in the C++ implementation', () => {
    const preset = GRAPH_PRESETS.find((p) => p.id === 'standard')!
    const steps = runDijkstraSteps(preset.nodes, preset.edges, 'A')

    const skipSteps = steps.filter((s) => s.kind === 'skip')
    expect(skipSteps.length).toBeGreaterThan(0)
    // (4, B) is pushed first via A->B, then improved to (3, B) via A->C->B, so (4, B) must be skipped
    expect(
      skipSteps.some(
        (s) => s.poppedEntry?.node === 'B' && s.poppedEntry?.dist === 4,
      ),
    ).toBe(true)
  })

  it('keeps unreachable vertices as null (infinity) in directed graphs', () => {
    const preset = GRAPH_PRESETS.find((p) => p.id === 'unreachable')!
    const steps = runDijkstraSteps(preset.nodes, preset.edges, 'A')
    const finalStep = steps[steps.length - 1]

    expect(finalStep.distances).toEqual({
      A: 0,
      B: 3,
      C: 5,
      D: 6,
      E: null,
      F: null,
    })
    expect(finalStep.settled).not.toContain('E')
    expect(finalStep.settled).not.toContain('F')
  })

  it('tracks shortest-path tree parent edges for every reachable vertex', () => {
    const preset = GRAPH_PRESETS.find((p) => p.id === 'detour')!
    const steps = runDijkstraSteps(preset.nodes, preset.edges, 'A')
    const finalStep = steps[steps.length - 1]

    // Shortest path to D is A -> B (2) -> C (2) -> D (3) = 7
    expect(finalStep.distances.D).toBe(7)
    expect(finalStep.parentEdge.D).toBe('C-D')
    expect(finalStep.parentEdge.C).toBe('B-C')
    expect(finalStep.parentEdge.B).toBe('A-B')
    expect(finalStep.parentEdge.A).toBeNull()
  })
})

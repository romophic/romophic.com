import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { D3GraphNode, D3GraphLink } from '@/types'

const h = vi.hoisted(() => ({
  data: { nodes: [] as D3GraphNode[], links: [] as D3GraphLink[] },
  interactionSetup: vi.fn(),
  interactionCleanup: vi.fn(),
  getInitialTransform: vi.fn(),
  physicsSetup: vi.fn(),
  physicsDestroy: vi.fn(),
  renderGraph: vi.fn(),
}))

vi.mock('./interaction', () => ({
  EMPTY_SET: new Set<string>(),
  setupInteraction: (...args: unknown[]) => h.interactionSetup(...args),
}))

vi.mock('./physics', () => ({
  setupPhysics: (...args: unknown[]) => h.physicsSetup(...args),
}))

vi.mock('./renderer', () => ({
  renderGraph: (...args: unknown[]) => h.renderGraph(...args),
}))

vi.mock('./data', () => ({
  buildGraphData: vi.fn(() => h.data),
}))

import { GraphViewManager } from './manager'

const g = () =>
  globalThis as unknown as {
    fetch: ReturnType<typeof vi.fn>
    console: { error: ReturnType<typeof vi.fn> }
    window: {
      location: { href: string }
      dispatchEvent: ReturnType<typeof vi.fn>
    }
    cancelAnimationFrame: ReturnType<typeof vi.fn>
  }

function makeNodes(): D3GraphNode[] {
  return [
    { id: 'post-1', name: 'Post 1', group: 'post', val: 2 },
    { id: 'tag-ml', name: 'ml', group: 'tag', val: 1 },
  ]
}

function makeLinks() {
  return [{ source: 'post-1', target: 'tag-ml' }] as unknown as D3GraphLink[]
}

function makeDom(graph?: { nodes: D3GraphNode[]; links: D3GraphLink[] }) {
  h.data.nodes = graph?.nodes ?? makeNodes()
  h.data.links = graph?.links ?? makeLinks()

  const rafCallbacks: Array<(time: number) => void> = []
  const mutationCallbacks: Array<() => void> = []
  const resizeCallbacks: Array<() => void> = []

  const container = {
    clientWidth: 400,
    clientHeight: 300,
    getAttribute: vi.fn(() => 'true'),
    classList: { add: vi.fn(), remove: vi.fn() },
    closest: vi.fn((): unknown => null),
    parentElement: null,
    style: {},
  }

  const ctx = { setTransform: vi.fn() }
  const canvas = {
    width: 0,
    height: 0,
    style: {} as Record<string, string>,
    getContext: vi.fn(() => ctx),
  }

  class FakeMutationObserver {
    constructor(cb: () => void) {
      mutationCallbacks.push(cb)
    }
    observe = vi.fn()
    disconnect = vi.fn()
  }
  class FakeResizeObserver {
    constructor(cb: () => void) {
      resizeCallbacks.push(cb)
    }
    observe = vi.fn()
    disconnect = vi.fn()
  }

  const docListeners = new Map<string, () => void>()
  const winListeners = new Map<string, (ev: Event) => void>()

  ;(globalThis as unknown as Record<string, unknown>).document = {
    getElementById: vi.fn((id: string) =>
      id === 'graph-container' ? container : canvas,
    ),
    addEventListener: vi.fn((type: string, fn: () => void) =>
      docListeners.set(type, fn),
    ),
    hidden: false,
  }
  ;(globalThis as unknown as Record<string, unknown>).window = {
    matchMedia: vi.fn(() => ({ matches: true })),
    location: { href: 'https://romophic.com/' },
    devicePixelRatio: 2,
    innerWidth: 800,
    innerHeight: 600,
    addEventListener: vi.fn((type: string, fn: (ev: Event) => void) =>
      winListeners.set(type, fn),
    ),
    dispatchEvent: vi.fn(),
  }
  ;(globalThis as unknown as Record<string, unknown>).MutationObserver =
    FakeMutationObserver
  ;(globalThis as unknown as Record<string, unknown>).ResizeObserver =
    FakeResizeObserver
  ;(globalThis as unknown as Record<string, unknown>).requestAnimationFrame =
    vi.fn((cb: (t: number) => void) => {
      rafCallbacks.push(cb)
      return rafCallbacks.length
    })
  ;(globalThis as unknown as Record<string, unknown>).cancelAnimationFrame =
    vi.fn()
  g().fetch = vi
    .fn()
    .mockResolvedValue({ ok: true, json: async () => ({ nodes: [], links: [] }) })
  ;(globalThis as unknown as Record<string, unknown>).console = {
    ...console,
    error: vi.fn(),
  }

  return {
    container,
    canvas,
    ctx,
    docListeners,
    winListeners,
    mutationCallbacks,
    resizeCallbacks,
    rafCallbacks,
    flush: () => new Promise((resolve) => setTimeout(resolve, 0)),
  }
}

async function createManager(dom: ReturnType<typeof makeDom>) {
  const manager = new GraphViewManager('graph-container', 'graph-canvas')
  await dom.flush()
  return manager
}

function runFrame(dom: ReturnType<typeof makeDom>, time: number): number {
  const count = dom.rafCallbacks.length
  dom.rafCallbacks.splice(0).forEach((cb) => cb(time))
  return count
}

describe('GraphViewManager (Test as Documentation)', () => {
  let dom: ReturnType<typeof makeDom>

  beforeEach(() => {
    vi.clearAllMocks()
    h.getInitialTransform.mockReturnValue({ k: 1, x: 0, y: 0 })
    h.interactionSetup.mockReturnValue({
      cleanup: h.interactionCleanup,
      getInitialTransform: h.getInitialTransform,
    })
    h.physicsSetup.mockReturnValue({
      resize: vi.fn(),
      setVisible: vi.fn(),
      setInteractive: vi.fn(),
      destroy: h.physicsDestroy,
    })
    dom = makeDom()
  })

  afterEach(() => {
    for (const key of [
      'document',
      'window',
      'MutationObserver',
      'ResizeObserver',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'fetch',
    ]) {
      delete (globalThis as unknown as Record<string, unknown>)[key]
    }
  })

  it('fetches /graph.json and wires physics, interaction, and the first light-mode render', async () => {
    const manager = await createManager(dom)

    expect(g().fetch).toHaveBeenCalledWith(
      '/graph.json',
      expect.objectContaining({ signal: expect.anything() }),
    )

    expect(dom.canvas.width).toBe(800)
    expect(dom.canvas.height).toBe(600)
    expect(dom.ctx.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0)

    expect(h.physicsSetup).toHaveBeenCalledTimes(1)
    expect(h.physicsSetup.mock.calls[0][5]).toBe(true)
    expect(dom.docListeners.has('visibilitychange')).toBe(true)
    expect(dom.winListeners.has('graph:highlight')).toBe(true)

    expect(runFrame(dom, 1000)).toBe(1)
    expect(h.renderGraph).toHaveBeenCalledTimes(1)
    const renderArgs = h.renderGraph.mock.calls[0]
    expect(renderArgs[0]).toBe(dom.ctx)
    expect(renderArgs[1]).toBe(400)
    expect(renderArgs[2]).toBe(300)
    expect(renderArgs[9]).toBe(true) // interactive by default

    manager.destroy()
  })

  it('routes post and tag clicks to their pages', async () => {
    const manager = await createManager(dom)
    const onClick = h.interactionSetup.mock.calls[0][8]

    onClick({ id: 'post-1', group: 'post' })
    expect(g().window.location.href).toBe('/blog/post-1')

    onClick({ id: 'tag-ml', group: 'tag' })
    expect(g().window.location.href).toBe('/tags/ml/')

    onClick(null)
    onClick({ id: 'x', group: 'other' } as unknown as D3GraphNode)
    expect(g().window.location.href).toBe('/tags/ml/')

    manager.destroy()
  })

  it('highlights matching node and neighbors on external graph:highlight events', async () => {
    const manager = await createManager(dom)
    runFrame(dom, 1000)

    const handler = dom.winListeners.get('graph:highlight')!
    handler(new CustomEvent('graph:highlight', { detail: { id: 'post-1' } }))
    runFrame(dom, 1100)

    const lastCall = h.renderGraph.mock.calls.at(-1)!
    expect(lastCall[7]).toBe(h.data.nodes[0])
    expect(lastCall[8]).toEqual(new Set(['tag-ml']))

    handler(new CustomEvent('graph:highlight', { detail: { id: null } }))
    runFrame(dom, 1200)
    expect(h.renderGraph.mock.calls.at(-1)![7]).toBeNull()

    manager.destroy()
  })

  it('dispatches graph:hover events and feeds hover state to renderer', async () => {
    const manager = await createManager(dom)
    const onHover = h.interactionSetup.mock.calls[0][7]

    onHover(h.data.nodes[0], new Set(['tag-ml']))
    runFrame(dom, 1200)

    expect(g().window.dispatchEvent).toHaveBeenCalled()
    expect(h.renderGraph.mock.calls.at(-1)![7]).toBe(h.data.nodes[0])
    expect(h.renderGraph.mock.calls.at(-1)![8]).toEqual(new Set(['tag-ml']))

    manager.destroy()
  })

  it('keeps the canvas and simulation in sync on container resizes', async () => {
    const manager = await createManager(dom)
    const controller = h.physicsSetup.mock.results[0].value

    dom.container.clientWidth = 600
    dom.resizeCallbacks.forEach((cb) => cb())

    expect(dom.canvas.width).toBe(1200)
    expect(controller.resize).toHaveBeenCalledWith(600, 300)
    expect(runFrame(dom, 1500)).toBe(1)

    manager.destroy()
  })

  it('tears everything down on destroy', async () => {
    const manager = await createManager(dom)
    manager.destroy()

    expect(h.interactionCleanup).toHaveBeenCalled()
    expect(h.physicsDestroy).toHaveBeenCalled()
    expect(g().cancelAnimationFrame).toHaveBeenCalled()
    expect(() => manager.destroy()).not.toThrow()
  })

  it('exits early when container, canvas, or 2D context is missing', () => {
    ;(globalThis as unknown as { document: { getElementById: ReturnType<typeof vi.fn> } }).document.getElementById =
      vi.fn(() => null)
    const manager = new GraphViewManager('missing', 'missing')
    expect(g().fetch).not.toHaveBeenCalled()
    manager.destroy()
  })

  it('logs an error when /graph.json fails and ignores errors after destroy', async () => {
    g().fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 })
    const manager = await createManager(dom)
    expect(g().console.error).toHaveBeenCalled()
    manager.destroy()

    let rejectFetch!: (err: Error) => void
    g().fetch = vi.fn(
      () =>
        new Promise((_resolve, reject) => {
          rejectFetch = reject
        }),
    )
    const aborted = new GraphViewManager('graph-container', 'graph-canvas')
    aborted.destroy()
    rejectFetch(new Error('aborted'))
    await dom.flush()
    expect(g().console.error).toHaveBeenCalledTimes(1)
  })

  it('skips physics setup when graph data has no nodes', async () => {
    dom = makeDom({ nodes: [], links: [] })
    const manager = await createManager(dom)
    expect(h.physicsSetup).not.toHaveBeenCalled()
    manager.destroy()
  })

  it('applies physics tick positions, reveals container, and updates zoom transform', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const manager = new GraphViewManager('graph-container', 'graph-canvas')
      await vi.advanceTimersByTimeAsync(0)

      const onTick = h.physicsSetup.mock.calls[0][4] as (
        nodes: Array<{ id: string; x: number; y: number; vx: number; vy: number }>,
      ) => void
      onTick([{ id: 'post-1', x: 42, y: 84, vx: 1, vy: -1 }])
      expect(h.data.nodes[0].x).toBe(42)
      expect(h.data.nodes[0].y).toBe(84)

      vi.advanceTimersByTime(40)
      expect(dom.container.classList.remove).toHaveBeenCalledWith('opacity-0')
      expect(dom.container.classList.add).toHaveBeenCalledWith('opacity-100')

      const onTransform = h.interactionSetup.mock.calls[0][6] as (t: {
        k: number
        x: number
        y: number
      }) => void
      onTransform({ k: 2, x: 10, y: 20 })
      runFrame(dom, 2000)
      expect(h.renderGraph.mock.calls.at(-1)![5]).toEqual({ k: 2, x: 10, y: 20 })

      manager.destroy()
    } finally {
      vi.useRealTimers()
    }
  })

  it('tracks wrapper interactivity, throttles background rendering, and forwards visibilitychange', async () => {
    const wrapper = { style: { pointerEvents: 'none' } }
    dom.container.closest = vi.fn(() => wrapper)

    const manager = await createManager(dom)
    const controller = h.physicsSetup.mock.results[0].value
    expect(controller.setInteractive).toHaveBeenCalledWith(false)

    // First frame draws; a frame 10ms later while non-interactive is throttled (< 33ms)
    runFrame(dom, 100)
    const drawsBefore = h.renderGraph.mock.calls.length
    const onTransform = h.interactionSetup.mock.calls[0][6] as (t: {
      k: number
      x: number
      y: number
    }) => void
    onTransform({ k: 1.5, x: 0, y: 0 })
    runFrame(dom, 110)
    expect(h.renderGraph.mock.calls.length).toBe(drawsBefore)
    runFrame(dom, 150)
    expect(h.renderGraph.mock.calls.length).toBe(drawsBefore + 1)

    // Re-enabling pointerEvents triggers MutationObserver and interactive mode
    wrapper.style.pointerEvents = 'auto'
    dom.mutationCallbacks.forEach((cb) => cb())
    expect(controller.setInteractive).toHaveBeenCalledWith(true)

    // Visibility changes forward to physicsController
    ;(globalThis as unknown as { document: { hidden: boolean } }).document.hidden = true
    dom.docListeners.get('visibilitychange')?.()
    expect(controller.setVisible).toHaveBeenCalledWith(false)

    // No-op resize when dimensions are unchanged
    const resizeCallsBefore = controller.resize.mock.calls.length
    dom.resizeCallbacks.forEach((cb) => cb())
    expect(controller.resize.mock.calls.length).toBe(resizeCallsBefore)

    // External highlight with unknown id clears hover
    const handler = dom.winListeners.get('graph:highlight')!
    handler(new CustomEvent('graph:highlight', { detail: { id: 'non-existent' } }))
    runFrame(dom, 200)
    expect(h.renderGraph.mock.calls.at(-1)![7]).toBeNull()

    // Neighbor lookup works when links use object endpoints
    h.data.links = [
      { source: h.data.nodes[1], target: h.data.nodes[0] },
    ] as unknown as D3GraphLink[]
    handler(new CustomEvent('graph:highlight', { detail: { id: 'post-1' } }))
    runFrame(dom, 250)
    expect(h.renderGraph.mock.calls.at(-1)![8]).toEqual(new Set(['tag-ml']))

    manager.destroy()
  })
})

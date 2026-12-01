import { GRAPH_CONFIG } from '@/consts'
import type { D3GraphLink, D3GraphNode } from '@/types'
import { zoomIdentity, type ZoomTransform } from 'd3-zoom'
import { buildGraphData, type RawGraphData } from './data'
import type { PhysicsController } from './physics'
import { renderGraph } from './renderer'
import { setupPhysics } from './physics'
import { setupInteraction, EMPTY_SET } from './interaction'

export class GraphViewManager {
  private container: HTMLDivElement
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D | null

  private data: { nodes: D3GraphNode[]; links: D3GraphLink[] } | null = null
  private fullInteraction = true

  private hoverNode: D3GraphNode | null = null
  private neighborIds: ReadonlySet<string> = EMPTY_SET
  private currentTransform: ZoomTransform = zoomIdentity

  private size = { width: 0, height: 0 }
  private animationFrameId: number | null = null
  private fadeInTimeoutId: ReturnType<typeof setTimeout> | null = null
  private hasRevealed = false
  private needsRedraw = true
  private lastDrawTime = 0
  private isInteractive = true

  private physicsController: PhysicsController | null = null
  private resizeObserver: ResizeObserver | null = null
  private styleObserver: MutationObserver | null = null

  private interactionCleanup: (() => void) | null = null

  private abortController = new AbortController()
  private destroyed = false

  constructor(containerId: string, canvasId: string) {
    this.container = document.getElementById(containerId) as HTMLDivElement
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement
    this.ctx = this.canvas?.getContext('2d')

    this.fullInteraction =
      this.container?.getAttribute('data-full-interaction') !== 'false'

    if (!this.container || !this.canvas || !this.ctx) return

    this.scheduleRender = this.scheduleRender.bind(this)
    this.render = this.render.bind(this)
    this.updateCanvasSize = this.updateCanvasSize.bind(this)
    this.handleNodeClick = this.handleNodeClick.bind(this)
    this.handleExternalHighlight = this.handleExternalHighlight.bind(this)

    this.fetchData()
      .then(() => {
        if (this.destroyed) return
        this.initVisualization()
      })
      .catch((err) => {
        if (!this.destroyed) {
          console.error('Graph initialization failed:', err)
        }
      })
  }

  private async fetchData() {
    const endpoint = '/graph.json'
    const res = await fetch(endpoint, { signal: this.abortController.signal })
    if (!res.ok)
      throw new Error(`HTTP ${res.status}: Failed to fetch ${endpoint}`)
    const raw: RawGraphData = await res.json()

    const initialX = this.container.clientWidth / 2 || window.innerWidth / 2
    const initialY = this.container.clientHeight / 2 || window.innerHeight / 2
    this.data = buildGraphData(raw, { x: initialX, y: initialY })
  }

  private scheduleReveal(delayMs: number) {
    if (this.hasRevealed || this.destroyed) return
    if (this.fadeInTimeoutId !== null) {
      clearTimeout(this.fadeInTimeoutId)
    }
    this.fadeInTimeoutId = setTimeout(() => {
      this.fadeInTimeoutId = null
      if (this.hasRevealed || this.destroyed) return
      this.hasRevealed = true
      this.container.classList.remove('opacity-0')
      this.container.classList.add('opacity-100')
    }, delayMs)
  }

  private updateCanvasSize() {
    const width = this.container.clientWidth
    const height = this.container.clientHeight
    const dpr = window.devicePixelRatio || 1
    this.canvas.width = width * dpr
    this.canvas.height = height * dpr
    this.canvas.style.width = `${width}px`
    this.canvas.style.height = `${height}px`
    this.ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.size = { width, height }
  }

  private getNeighborSet(nodeId: string): ReadonlySet<string> {
    if (!this.data) return EMPTY_SET
    const set = new Set<string>()
    for (const link of this.data.links) {
      const s =
        typeof link.source === 'object' ? link.source.id : String(link.source)
      const t =
        typeof link.target === 'object' ? link.target.id : String(link.target)
      if (s === nodeId) set.add(t)
      else if (t === nodeId) set.add(s)
    }
    return set
  }

  private handleExternalHighlight(event: Event) {
    if (!this.data) return
    const detail = (event as CustomEvent<{ id: string | null }>).detail
    const id = detail?.id ?? null
    if (!id) {
      this.hoverNode = null
      this.neighborIds = EMPTY_SET
      this.scheduleRender()
      return
    }
    const found = this.data.nodes.find((n) => n.id === id) ?? null
    this.hoverNode = found
    this.neighborIds = found ? this.getNeighborSet(found.id) : EMPTY_SET
    this.scheduleRender()
  }

  private initVisualization() {
    if (this.destroyed || !this.data || !this.ctx) return

    this.updateCanvasSize()
    const { width, height } = this.size

    if (!this.data.nodes.length) return

    let receivedFirstTick = false
    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    this.physicsController = setupPhysics(
      this.data.nodes,
      this.data.links,
      width,
      height,
      (updatedNodes) => {
        if (!this.data) return
        const nodeMap = new Map(this.data.nodes.map((n) => [n.id, n]))
        for (const un of updatedNodes) {
          const n = nodeMap.get(un.id)
          if (n) {
            n.x = un.x
            n.y = un.y
            n.vx = un.vx
            n.vy = un.vy
          }
        }
        this.scheduleRender()
        if (!receivedFirstTick) {
          receivedFirstTick = true
          this.scheduleReveal(40)
        }
      },
      reducedMotion,
    )

    // Fallback reveal in case the worker takes unusually long to post the first tick
    this.scheduleReveal(600)

    this.resizeObserver = new ResizeObserver(() => {
      if (
        this.container.clientWidth === this.size.width &&
        this.container.clientHeight === this.size.height
      ) {
        return
      }
      this.updateCanvasSize()
      this.physicsController?.resize(this.size.width, this.size.height)
      this.scheduleRender()
    })
    this.resizeObserver.observe(this.container)

    document.addEventListener(
      'visibilitychange',
      () => this.physicsController?.setVisible(!document.hidden),
      { signal: this.abortController.signal },
    )

    window.addEventListener?.('graph:highlight', this.handleExternalHighlight, {
      signal: this.abortController.signal,
    })

    const { cleanup, getInitialTransform } = setupInteraction(
      this.canvas,
      this.data.nodes,
      this.data.links,
      this.physicsController,
      width,
      height,
      (t) => {
        this.currentTransform = t
        this.scheduleRender()
      },
      (hovered, neighbors) => {
        this.hoverNode = hovered
        this.neighborIds = neighbors
        window.dispatchEvent?.(
          new CustomEvent('graph:hover', {
            detail: { id: hovered?.id ?? null, name: hovered?.name ?? null },
          }),
        )
        this.scheduleRender()
      },
      this.handleNodeClick,
      this.fullInteraction,
    )
    this.interactionCleanup = cleanup
    this.currentTransform = getInitialTransform()

    const wrapper = this.container.closest('[data-graph-wrapper]')
    if (wrapper) {
      this.isInteractive =
        (wrapper as HTMLElement).style.pointerEvents !== 'none'
      this.styleObserver = new MutationObserver(() => {
        this.isInteractive =
          (wrapper as HTMLElement).style.pointerEvents !== 'none'
        this.physicsController?.setInteractive(this.isInteractive)
        if (this.isInteractive) this.scheduleRender()
      })
      this.styleObserver.observe(wrapper, {
        attributes: true,
        attributeFilter: ['style'],
      })
    } else {
      this.isInteractive = true
    }

    this.physicsController?.setInteractive(this.isInteractive)
    this.scheduleRender()
  }

  private scheduleRender() {
    this.needsRedraw = true
    if (this.animationFrameId === null) {
      this.animationFrameId = requestAnimationFrame((time) => {
        this.animationFrameId = null
        this.render(time)
      })
    }
  }

  private render(time: number) {
    if (!this.needsRedraw || !this.data || !this.ctx) return

    if (!this.isInteractive) {
      const elapsed = time - this.lastDrawTime
      if (elapsed < 33) {
        this.scheduleRender()
        return
      }
    }
    this.lastDrawTime = time

    const { width: w, height: h } = this.size
    const activeTheme = GRAPH_CONFIG.theme.light

    renderGraph(
      this.ctx,
      w,
      h,
      this.data.nodes,
      this.data.links,
      this.currentTransform,
      activeTheme,
      this.hoverNode,
      this.neighborIds,
      this.isInteractive,
    )

    this.needsRedraw = false
  }

  private handleNodeClick(target: D3GraphNode | null) {
    if (!target) return
    if (target.group === 'post') {
      window.location.href = `/blog/${target.id}`
    } else if (target.group === 'tag') {
      window.location.href = `/tags/${encodeURIComponent(target.id.replace(/^tag-/, ''))}/`
    }
  }

  public destroy() {
    if (this.destroyed) return
    this.destroyed = true
    this.abortController.abort()

    this.resizeObserver?.disconnect()
    this.styleObserver?.disconnect()

    if (this.interactionCleanup) this.interactionCleanup()
    this.interactionCleanup = null

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
    if (this.fadeInTimeoutId !== null) {
      clearTimeout(this.fadeInTimeoutId)
      this.fadeInTimeoutId = null
    }

    this.physicsController?.destroy()
    this.physicsController = null
    this.data = null
  }
}

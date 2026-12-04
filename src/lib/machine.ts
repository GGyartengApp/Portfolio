import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, Box3, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture,
  Color, CylinderGeometry, DirectionalLight, EdgesGeometry, ExtrudeGeometry, Group, InstancedMesh, LineBasicMaterial,
  LineLoop, LineSegments, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PCFSoftShadowMap, Path, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, PointLight, Raycaster, Scene, Shape,
  SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three'
import type { BufferGeometry as Geo, Material, Object3D } from 'three'

/**
 * The machine: five plates that sit together as one block and come apart as the page scrolls.
 * It knows nothing about React. Feed it a scroll progress and it reports where the active plate is on screen.
 */

export const LAYERS = 5
/** Scroll positions (0 to 1) where each act begins. */
export const ACT = { open: 0.1, overview: 0.24, layers: 0.3, end: 0.97 }
export const layerAt = (p: number) =>
  p < ACT.layers ? -1 : Math.min(LAYERS - 1, Math.floor(((p - ACT.layers) / (ACT.end - ACT.layers)) * LAYERS))
/** Scroll position that puts layer i in the middle of its act. */
export const progressFor = (i: number) => ACT.layers + ((i + 0.5) / LAYERS) * (ACT.end - ACT.layers)

export interface Frame { x: number; y: number; active: number; open: number }
interface Options {
  canvas: HTMLCanvasElement
  reduced: boolean
  onFrame: (f: Frame) => void
  onPick: (layer: number) => void
}

const EMBER = '#ff7a1f'
const W = 2.7
const THICK = [0.42, 0.5, 0.62, 0.86, 0.62]
const SEAM = 0.055
const GAP = 1.2

const { damp, clamp, smoothstep, lerp } = MathUtils
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 4)

function roundedRect(target: Shape | Path, w: number, d: number, r: number) {
  const x = w / 2, y = d / 2
  target.moveTo(-x + r, -y)
  target.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  target.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  target.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  target.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
}

/** A rounded plate lying flat, centred on its origin. `hole` cuts a rounded window through it. */
function slab(w: number, h: number, { d = w, r = 0.3, bevel = 0.03, hole = 0 } = {}) {
  const shape = new Shape()
  roundedRect(shape, w - bevel * 2, d - bevel * 2, r)
  if (hole) {
    const p = new Path()
    roundedRect(p, hole, hole, Math.max(0.05, r - (w - hole) / 2 + 0.05))
    shape.holes.push(p)
  }
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - bevel * 2), bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8,
  })
  g.rotateX(-Math.PI / 2)
  g.center()
  return g
}

function canvasTexture(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void) {
  const el = document.createElement('canvas')
  el.width = el.height = size
  draw(el.getContext('2d')!, size)
  const t = new CanvasTexture(el)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** The gauge and monogram on the top plate. */
const drawFace = (c: CanvasRenderingContext2D, s: number) => {
  c.fillStyle = '#000'
  c.fillRect(0, 0, s, s)
  c.translate(s / 2, s / 2)
  for (let i = 0; i < 120; i++) {
    c.save()
    c.rotate((i / 120) * Math.PI * 2)
    c.fillStyle = i % 10 === 0 ? '#d8d5cd' : '#4a4e50'
    c.fillRect(-1.5, -s * 0.44, 3, i % 10 === 0 ? s * 0.035 : s * 0.018)
    c.restore()
  }
  c.strokeStyle = '#34393b'
  c.lineWidth = 2
  c.beginPath(); c.arc(0, 0, s * 0.36, 0, Math.PI * 2); c.stroke()
  // a G: an open ring with a bar
  c.strokeStyle = EMBER
  c.lineWidth = s * 0.062
  c.lineCap = 'butt'
  c.beginPath(); c.arc(0, 0, s * 0.235, 0, Math.PI * 1.74); c.stroke()
  c.beginPath(); c.moveTo(s * 0.02, 0); c.lineTo(s * 0.266, 0); c.stroke()
}

const drawPhone = (c: CanvasRenderingContext2D, s: number) => {
  c.fillStyle = '#000'
  c.fillRect(0, 0, s, s)
  c.fillStyle = EMBER
  c.fillRect(s * 0.1, s * 0.1, s * 0.46, s * 0.05)
  c.fillRect(s * 0.1, s * 0.72, s * 0.8, s * 0.12)
  c.fillStyle = '#6b7174'
  for (let i = 0; i < 4; i++) c.fillRect(s * 0.1, s * (0.24 + i * 0.11), s * (i % 2 ? 0.62 : 0.8), s * 0.045)
}

export class Machine {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(26, 1, 0.1, 80)
  private rig = new Group()
  private plates: Group[] = []
  private pickers: Mesh[] = []
  private restY: number[] = []
  private rods: Mesh[] = []
  private pulses: Mesh[] = []
  private lit: InstancedMesh[] = []
  private glows: PointLight[] = []
  private halo!: Sprite
  private key!: DirectionalLight
  private scan!: LineLoop
  private solidClip = new Plane(new Vector3(0, -1, 0), 9)
  private wireClip = new Plane(new Vector3(0, 1, 0), -9)
  private ray = new Raycaster()
  private pointer = new Vector2(9, 9)
  private anchor = new Vector3()
  private ember = new MeshBasicMaterial({ color: EMBER, toneMapped: false })
  private wire = new LineBasicMaterial({ color: '#ffc79c', transparent: true, opacity: 0.6 })

  private w = 1
  private h = 1
  private raf = 0
  private last = 0
  private time = 0
  private intro = 0
  private running = false
  private slow = 0
  private frames = 0
  private progress = 0
  private xray = false
  private hover = false
  private dragging = false
  private moved = 0
  private px = 0
  private py = 0
  private spin = 0
  private vSpin = 0
  private tip = 0
  // damped state
  private s = { open: 0, dist: 15, offX: 0, offY: 0, focus: 0, turn: 0, sweep: 9, breathe: 0, slide: [0, 0, 0, 0, 0] }

  constructor(private o: Options) {
    const r = (this.renderer = new WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }))
    r.toneMapping = ACESFilmicToneMapping
    r.toneMappingExposure = 1.05
    r.localClippingEnabled = true
    r.shadowMap.enabled = true
    r.shadowMap.type = PCFSoftShadowMap
    this.lightRoom()
    this.build()
    this.scene.add(this.rig)
    if (o.reduced) this.intro = 9
    const c = o.canvas
    c.addEventListener('pointerdown', this.down)
    c.addEventListener('pointerleave', this.leave)
    window.addEventListener('pointermove', this.move, { passive: true })
    window.addEventListener('pointerup', this.up)
    window.addEventListener('pointercancel', this.up)
  }

  /* ---------- public ---------- */

  setProgress(p: number) { this.progress = p }
  setXray(on: boolean) { this.xray = on }

  resize(w: number, h: number) {
    this.w = w
    this.h = h
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.slow > 1 ? 1 : 1.75))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    if (!this.running) this.draw(0.016)
  }

  start() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.tick)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  dispose() {
    this.stop()
    const c = this.o.canvas
    c.removeEventListener('pointerdown', this.down)
    c.removeEventListener('pointerleave', this.leave)
    window.removeEventListener('pointermove', this.move)
    window.removeEventListener('pointerup', this.up)
    window.removeEventListener('pointercancel', this.up)
    this.scene.traverse((n: Object3D) => {
      const m = n as Mesh
      m.geometry?.dispose()
      for (const mat of ([] as Material[]).concat(m.material ?? [])) {
        for (const v of Object.values(mat)) if (v instanceof CanvasTexture) v.dispose()
        mat.dispose()
      }
    })
    this.scene.environment?.dispose()
    this.renderer.dispose()
  }

  /* ---------- input ---------- */

  private aim(e: PointerEvent) {
    const b = this.o.canvas.getBoundingClientRect()
    this.pointer.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1)
  }
  private pick() {
    this.ray.setFromCamera(this.pointer, this.camera)
    const hit = this.ray.intersectObjects(this.pickers, false)[0]
    return hit ? this.pickers.indexOf(hit.object as Mesh) : -1
  }
  private down = (e: PointerEvent) => {
    this.aim(e)
    if (this.pick() < 0) return
    this.dragging = true
    this.moved = 0
    this.px = e.clientX
    this.py = e.clientY
    this.o.canvas.style.cursor = 'grabbing'
  }
  private move = (e: PointerEvent) => {
    if (!this.running) return
    if (this.dragging) {
      const dx = e.clientX - this.px
      const dy = e.clientY - this.py
      this.px = e.clientX
      this.py = e.clientY
      this.moved += Math.abs(dx) + Math.abs(dy)
      this.spin += dx * 0.008
      this.vSpin = dx * 0.4
      if (e.pointerType === 'mouse') this.tip = clamp(this.tip + dy * 0.003, -0.35, 0.45)
      return
    }
    if (e.target !== this.o.canvas || e.pointerType !== 'mouse') { this.hover = false; return }
    this.aim(e)
    this.hover = this.pick() >= 0
    this.o.canvas.style.cursor = this.hover ? 'grab' : ''
  }
  private up = (e: PointerEvent) => {
    if (!this.dragging) return
    this.dragging = false
    this.o.canvas.style.cursor = ''
    if (e.type === 'pointerup' && this.moved < 6) {
      const i = this.pick()
      if (i >= 0) this.o.onPick(i)
    }
  }
  private leave = () => { this.hover = false }

  /* ---------- frame ---------- */

  private tick = (now: number) => {
    if (!this.running) return
    const dt = Math.min(0.05, (now - this.last) / 1000)
    // Drop resolution, then shadows, on machines that can't keep up.
    if (this.frames++ > 20 && this.slow < 3) {
      if (now - this.last > 34 && now - this.last < 400) {
        if (++this.slowRun > 24) {
          this.slow++
          this.slowRun = 0
          if (this.slow === 2) this.resize(this.w, this.h)
          if (this.slow === 3) this.key.castShadow = false
        }
      } else this.slowRun = Math.max(0, this.slowRun - 1)
    }
    this.last = now
    this.draw(dt)
    this.raf = requestAnimationFrame(this.tick)
  }
  private slowRun = 0

  private draw(dt: number) {
    const { s, o } = this
    const p = this.progress
    const narrow = this.w < 900
    const k = o.reduced ? 60 : 5
    this.time += o.reduced ? 0 : dt
    this.intro += dt / 1.9

    const active = layerAt(p)
    const opened = smoothstep(p, ACT.open, ACT.overview)
    const zoom = smoothstep(p, ACT.overview, ACT.layers + 0.03)

    s.open = damp(s.open, opened, k, dt)
    s.breathe = damp(s.breathe, this.hover && p < ACT.open ? 1 : 0, 6, dt)
    for (let i = 0; i < LAYERS; i++) s.slide[i] = damp(s.slide[i], i === active ? 1 : 0, k * 0.9, dt)

    // Portrait screens are limited by width, so pull back until the block fits.
    const fit = Math.max(1, 1.06 / this.camera.aspect)
    const heroDist = narrow ? 14.5 * fit : 14.2
    const allDist = narrow ? 24 * Math.max(1, fit * 0.72) : 25
    const layerDist = narrow ? 13 * fit : 12.6
    s.dist = damp(s.dist, lerp(lerp(heroDist, allDist, opened), layerDist, zoom), k, dt)
    s.offX = damp(s.offX, narrow ? 0 : 0.22, k, dt)
    s.offY = damp(s.offY, narrow ? lerp(lerp(-0.005, -0.14, opened), -0.2, zoom) : lerp(0.075, 0, opened), k, dt)

    // Plates
    const gap = s.open * GAP + s.breathe * 0.09
    for (let i = 0; i < LAYERS; i++) {
      const plate = this.plates[i]
      // Assemble from the bottom up.
      const drop = 1 - easeOut((this.intro - (LAYERS - 1 - i) * 0.13) / 0.5)
      plate.position.y = this.restY[i] + (2 - i) * gap + drop * 7
      plate.position.z = s.slide[i] * 0.95
      plate.visible = drop < 0.995
    }
    const wantFocus = active < 0 ? 0 : this.restY[active] + (2 - active) * GAP
    s.focus = damp(s.focus, wantFocus * zoom, k, dt)

    // Turn: a slow sway, the scroll, and whatever the visitor does with their hands.
    if (!this.dragging) {
      this.spin += this.vSpin * dt
      this.vSpin = damp(this.vSpin, 0, 3, dt)
      if (Math.abs(this.vSpin) < 0.2) {
        const home = Math.round(this.spin / (Math.PI * 2)) * Math.PI * 2
        this.spin = damp(this.spin, home, 0.9, dt)
        this.tip = damp(this.tip, 0, 0.9, dt)
      }
    }
    const base = -0.62 + Math.sin(this.time * 0.35) * 0.06 * (1 - zoom) + opened * 0.1
    s.turn = damp(s.turn, base, k, dt)
    this.rig.rotation.y = s.turn + this.spin + (1 - easeOut(this.intro / 1.1)) * -1.1
    this.rig.position.y = -s.focus + Math.sin(this.time * 0.8) * 0.03 * (1 - s.open)

    // Camera
    const tilt = lerp(0.5, 0.42, s.open) + this.tip
    this.camera.position.set(0, Math.sin(tilt) * s.dist, Math.cos(tilt) * s.dist)
    this.camera.lookAt(0, 0, 0)
    this.camera.setViewOffset(this.w, this.h, -s.offX * this.w, -s.offY * this.h, this.w, this.h)

    // Rods and pulses that hold the open machine together
    const span = LAYERS * gap + 2.4
    for (const rod of this.rods) {
      rod.scale.y = span
      rod.visible = this.intro > 1
    }
    this.pulses.forEach((m, i) => {
      const t = (this.time * 0.22 + i / this.pulses.length) % 1
      m.position.y = (i % 2 ? t - 0.5 : 0.5 - t) * span
      m.visible = s.open > 0.15
    })

    // Ember
    const ignite = smoothstep(this.intro, 0.75, 1.15)
    const beat = 0.92 + Math.sin(this.time * 1.7) * 0.08
    this.ember.color.set(EMBER).multiplyScalar((0.12 + ignite * 0.88) * (1 + s.breathe * 0.25) * beat)
    this.glows.forEach((g, i) => {
      g.position.y = (this.plates[i].position.y + this.plates[i + 1].position.y) / 2
      g.intensity = ignite * (1.2 + s.open * 5 + s.breathe * 4)
    })
    const hm = this.halo.material
    hm.opacity = ignite * (0.2 + s.breathe * 0.14 + s.open * 0.04)
    this.halo.position.set(0, s.open > 0.5 ? 0 : -0.3, -2.5)
    for (const m of this.lit) m.visible = true

    // X-ray: one plane sweeps down, and the solid gives way to its drawing.
    const reach = 7 + s.open * 1.5
    s.sweep = o.reduced ? (this.xray ? -reach : reach) : moveTo(s.sweep, this.xray ? -reach : reach, dt * 11)
    this.solidClip.constant = s.sweep
    this.wireClip.constant = -s.sweep
    this.scan.position.y = s.sweep - this.rig.position.y
    this.scan.visible = Math.abs(s.sweep) < reach - 0.1

    this.renderer.render(this.scene, this.camera)

    // Tell the page where the active plate's near corner is.
    const a = Math.max(0, active)
    this.anchor.set(-W / 2, 0, W / 2)
    this.plates[a].localToWorld(this.anchor).project(this.camera)
    o.onFrame({ x: ((this.anchor.x + 1) / 2) * this.w, y: ((1 - this.anchor.y) / 2) * this.h, active, open: s.open })
  }

  /* ---------- construction ---------- */

  private lightRoom() {
    // A small photo studio, baked into the reflections.
    const studio = new Scene()
    const box = new BoxGeometry()
    const add = (color: string, power: number, pos: [number, number, number], size: [number, number, number]) => {
      const m = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }))
      m.position.set(...pos)
      m.scale.set(...size)
      studio.add(m)
    }
    const walls = new Mesh(box, new MeshBasicMaterial({ color: '#33383a', side: BackSide }))
    walls.scale.setScalar(20)
    studio.add(walls)
    add('#ffffff', 9, [0, 9.5, 2], [9, 0.1, 5])
    add('#eef4f6', 6, [-9.5, 3, 3], [0.1, 6, 7])
    add('#cfd8dc', 2.5, [9.5, 1, -2], [0.1, 8, 3])
    add(EMBER, 3, [4, -9.5, 2], [8, 0.1, 5])
    const pm = new PMREMGenerator(this.renderer)
    this.scene.environment = pm.fromScene(studio, 0.03).texture
    this.scene.environmentIntensity = 0.75
    pm.dispose()
    studio.traverse((n) => { const m = n as Mesh; if (m.material) (m.material as Material).dispose() })
    box.dispose()

    const key = (this.key = new DirectionalLight('#fff6ec', 2.4))
    key.position.set(-5, 9, 6)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.bias = -0.0006
    key.shadow.normalBias = 0.02
    Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6, near: 1, far: 26 })
    this.scene.add(key)
    const rim = new DirectionalLight('#c9dbe4', 1.4)
    rim.position.set(6, 3, -7)
    this.scene.add(rim)
  }

  private build() {
    const clip = { clippingPlanes: [this.solidClip] }
    const ceramic = new MeshPhysicalMaterial({ color: '#e6e3dc', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, ...clip })
    const graphite = new MeshStandardMaterial({ color: '#2a2f32', roughness: 0.48, metalness: 0.7, ...clip })
    const black = new MeshStandardMaterial({ color: '#0d0f10', roughness: 0.35, metalness: 0.4, ...clip })
    const steel = new MeshStandardMaterial({ color: '#9aa1a4', roughness: 0.28, metalness: 1, ...clip })
    const ember = this.ember
    ember.clippingPlanes = [this.solidClip]
    this.wire.clippingPlanes = [this.wireClip]

    const total = THICK.reduce((a, b) => a + b, 0) + SEAM * (LAYERS - 1)
    let y = total / 2
    for (const t of THICK) {
      this.restY.push(y - t / 2)
      y -= t + SEAM
      const g = new Group()
      this.plates.push(g)
      this.rig.add(g)
    }

    const put = (i: number, geo: Geo, mat: Material, x = 0, yy = 0, z = 0) => {
      const m = new Mesh(geo, mat)
      m.position.set(x, yy, z)
      m.castShadow = m.receiveShadow = mat !== ember
      this.plates[i].add(m)
      return m
    }
    const instanced = (i: number, geo: Geo, mat: Material, list: { p: [number, number, number]; s?: [number, number, number] }[]) => {
      const m = new InstancedMesh(geo, mat, list.length)
      const mx = new Matrix4()
      list.forEach(({ p, s = [1, 1, 1] }, n) => m.setMatrixAt(n, mx.makeScale(...s).setPosition(...p)))
      m.castShadow = m.receiveShadow = mat !== ember
      this.plates[i].add(m)
      return m
    }
    const corners = (d: number): [number, number][] => [[d, d], [-d, d], [d, -d], [-d, -d]]
    const bolt = new CylinderGeometry(0.055, 0.055, 0.03, 20)

    // 0 · Interface: a ceramic bezel around a black glass face
    {
      const t = THICK[0]
      put(0, slab(W, t - 0.12), ceramic, 0, 0.06)
      put(0, slab(W - 0.16, 0.14), graphite, 0, -t / 2 + 0.07)
      put(0, slab(2.12, 0.05, { r: 0.2, bevel: 0.015 }), black, 0, t / 2 + 0.01)
      const face = new PlaneGeometry(2.0, 2.0)
      face.rotateX(-Math.PI / 2)
      const glass = new MeshPhysicalMaterial({
        color: '#0b0d0e', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08,
        emissive: '#ffffff', emissiveMap: canvasTexture(1024, drawFace), emissiveIntensity: 1.15, ...clip,
      })
      put(0, face, glass, 0, t / 2 + 0.038).castShadow = false
      for (const [x, z] of corners(1.17)) put(0, bolt, steel, x, t / 2 + 0.005, z)
    }

    // 1 · Mobile: a tray with three handsets lying in it
    {
      const t = THICK[1]
      put(1, slab(W, t, { hole: 2.16 }), ceramic)
      put(1, slab(W - 0.2, 0.14), graphite, 0, -t / 2 + 0.07)
      const screen = new MeshStandardMaterial({
        color: '#0b0d0e', roughness: 0.2, emissive: '#ffffff', emissiveMap: canvasTexture(256, drawPhone), emissiveIntensity: 1, ...clip,
      })
      const body = slab(0.56, 0.1, { d: 1.4, r: 0.09, bevel: 0.018 })
      const glass = new PlaneGeometry(0.48, 1.3)
      glass.rotateX(-Math.PI / 2)
      ;[-0.68, 0, 0.68].forEach((x, n) => {
        const lift = n === 1 ? 0.12 : 0.02
        put(1, body, n === 1 ? steel : black, x, lift, 0)
        put(1, glass, screen, x, lift + 0.053, 0).castShadow = false
      })
    }

    // 2 · API: a field of pins, some of them answering
    {
      const t = THICK[2]
      put(2, slab(W, 0.18), graphite, 0, -t / 2 + 0.09)
      put(2, slab(W - 0.5, 0.06, { r: 0.2 }), black, 0, -t / 2 + 0.2)
      const pin = new BoxGeometry(0.13, 1, 0.13)
      const cold: { p: [number, number, number]; s: [number, number, number] }[] = []
      const hot: typeof cold = []
      for (let a = 0; a < 9; a++)
        for (let b = 0; b < 9; b++) {
          const n = Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1
          const h = 0.1 + n * 0.22
          const isHot = n > 0.8
          ;(isHot ? hot : cold).push({ p: [(a - 4) * 0.225, -t / 2 + 0.22 + h / 2, (b - 4) * 0.225], s: [1, h, 1] })
        }
      instanced(2, pin, steel, cold)
      this.lit.push(instanced(2, pin, ember, hot))
      const post = new CylinderGeometry(0.12, 0.12, t - 0.16, 28)
      for (const [x, z] of corners(1.14)) put(2, post, ceramic, x, 0.08, z)
    }

    // 3 · Data: four stacks of platters
    {
      const t = THICK[3]
      put(3, slab(W, 0.16), ceramic, 0, -t / 2 + 0.08)
      const disc = new CylinderGeometry(0.5, 0.5, 0.115, 56)
      const gapDisc = new CylinderGeometry(0.44, 0.44, 0.05, 40)
      const hub = new CylinderGeometry(0.13, 0.13, 0.05, 28)
      for (const [x, z] of corners(0.6)) {
        for (let n = 0; n < 4; n++) {
          const yy = -t / 2 + 0.24 + n * 0.165
          put(3, disc, n % 2 ? graphite : steel, x, yy, z)
          if (n < 3) put(3, gapDisc, n === 1 ? ember : black, x, yy + 0.083, z)
        }
        put(3, hub, black, x, -t / 2 + 0.24 + 3 * 0.165 + 0.07, z)
      }
      const post = new CylinderGeometry(0.06, 0.06, t - 0.16, 20)
      for (const [x, z] of corners(1.2)) put(3, post, graphite, x, 0.08, z)
    }

    // 4 · Delivery: cooling fins, and a light to say it's on
    {
      const t = THICK[4]
      put(4, slab(W, 0.16), ceramic, 0, t / 2 - 0.08)
      put(4, slab(W - 0.06, 0.12), graphite, 0, -t / 2 + 0.06)
      const fin = new BoxGeometry(0.05, t - 0.26, 2.3)
      instanced(4, fin, graphite, Array.from({ length: 17 }, (_, n) => ({ p: [(n - 8) * 0.142, 0, 0] as [number, number, number] })))
      put(4, new BoxGeometry(2.2, 0.16, 1.9), ember, 0, 0, 0)
      for (const [x, z] of corners(1.0)) put(4, new CylinderGeometry(0.13, 0.1, 0.1, 24), black, x, -t / 2 - 0.04, z)
    }

    // The glowing seam under every plate but the last
    for (let i = 0; i < LAYERS - 1; i++) put(i, slab(W - 0.34, SEAM, { r: 0.22, bevel: 0.01 }), ember, 0, -THICK[i] / 2 - SEAM / 2)

    // Drawn version of each plate, for x-ray
    const mx = new Matrix4()
    this.plates.forEach((plate) => {
      const out: number[] = []
      const v = new Vector3()
      for (const child of [...plate.children] as Mesh[]) {
        child.updateMatrix()
        const e = new EdgesGeometry(child.geometry, 32)
        const pos = e.attributes.position
        const inst = child as InstancedMesh
        const n = inst.isInstancedMesh ? inst.count : 1
        for (let c = 0; c < n; c++) {
          if (inst.isInstancedMesh) inst.getMatrixAt(c, mx)
          else mx.copy(child.matrix)
          for (let j = 0; j < pos.count; j++) {
            v.fromBufferAttribute(pos, j).applyMatrix4(mx)
            out.push(v.x, v.y, v.z)
          }
        }
        e.dispose()
      }
      const g = new BufferGeometry()
      g.setAttribute('position', new BufferAttribute(new Float32Array(out), 3))
      plate.add(new LineSegments(g, this.wire))
    })

    // Invisible boxes for pointer hits
    this.plates.forEach((plate, i) => {
      const m = new Mesh(new BoxGeometry(W, THICK[i] + SEAM, W), new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }))
      plate.add(m)
      this.pickers.push(m)
    })

    // Rods, pulses, lights between the plates
    const rodGeo = new CylinderGeometry(0.022, 0.022, 1, 10)
    const pulseGeo = new SphereGeometry(0.055, 14, 10)
    for (const [x, z] of corners(0.98)) {
      const rod = new Mesh(rodGeo, steel)
      rod.position.set(x, 0, z)
      this.rods.push(rod)
      this.rig.add(rod)
      for (let n = 0; n < 2; n++) {
        const m = new Mesh(pulseGeo, ember)
        m.position.set(x, 0, z)
        this.pulses.push(m)
        this.rig.add(m)
      }
    }
    for (let i = 0; i < LAYERS - 1; i++) {
      const l = new PointLight(EMBER, 0, 4.5, 1.8)
      this.glows.push(l)
      this.rig.add(l)
    }

    // The warm air behind it
    const haloTex = canvasTexture(256, (c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
      g.addColorStop(0, 'rgba(255,122,31,1)')
      g.addColorStop(0.35, 'rgba(255,122,31,.35)')
      g.addColorStop(1, 'rgba(255,122,31,0)')
      c.fillStyle = g
      c.fillRect(0, 0, s, s)
    })
    this.halo = new Sprite(new SpriteMaterial({ map: haloTex, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }))
    this.halo.scale.setScalar(9)
    this.scene.add(this.halo)

    // The line that does the scanning
    const b = new Box3().setFromCenterAndSize(new Vector3(), new Vector3(3.5, 0, 3.5))
    const sq = new BufferGeometry().setFromPoints([
      new Vector3(b.min.x, 0, b.min.z), new Vector3(b.max.x, 0, b.min.z), new Vector3(b.max.x, 0, b.max.z), new Vector3(b.min.x, 0, b.max.z),
    ])
    this.scan = new LineLoop(sq, new LineBasicMaterial({ color: EMBER, toneMapped: false }))
    this.rig.add(this.scan)
  }
}

function moveTo(from: number, to: number, step: number) {
  return Math.abs(to - from) <= step ? to : from + Math.sign(to - from) * step
}

"use client";

import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, PMREMGenerator, Raycaster, RepeatWrapping, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { faceAt, type Face, foldBox, type Model } from "@/lib/box";
import { options } from "@/content/prices";
import type { Item } from "@/lib/pricing";

type Part = "outside" | "inside" | "edge";
const parts: Part[] = ["outside", "inside", "edge"];
export type Spot = { face: Face; x: number; y: number };

/** The cut edge of corrugated board: two flat papers with a wave between them. */
function edgePicture() {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#3b2a1a"; ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = "#b98d5c"; ctx.lineWidth = 9; ctx.beginPath();
  for (let x = -4; x <= 132; x += 2) ctx.lineTo(x, 32 + Math.sin((x / 128) * Math.PI * 2) * 20);
  ctx.stroke();
  ctx.fillStyle = "#c79a68"; ctx.fillRect(0, 0, 128, 9); ctx.fillRect(0, 55, 128, 9);
  return c;
}

/** The 3D box. Plain three.js; React only tells it what changed. */
export class BoxScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(26, 1, 1, 20000);
  private controls: OrbitControls;
  private box = new Group();
  private meshes: Record<Part, Mesh<BufferGeometry, MeshStandardMaterial>>;
  private sun = new DirectionalLight(0xffffff, 1.5);
  private sheets: Partial<Record<"outside" | "inside", CanvasTexture>> = {};
  private model: Model | null = null;
  private open = 0;
  private target = 0;
  private zoom = 1;
  private frame = 0;
  private last = 0;
  private calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  private resize: ResizeObserver;
  private away = new Vector3(0, 0.78, 1).normalize();
  private edge: CanvasTexture;
  private seen = true;

  /** `onLost` runs if the browser takes the graphics card away. */
  constructor(private host: HTMLElement, { scroll, onLost }: { scroll: boolean; onLost: () => void }) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    const canvas = this.renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;outline:none";
    canvas.setAttribute("aria-hidden", "true");
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onLost(); });
    host.append(canvas);

    const maker = new PMREMGenerator(this.renderer);
    this.scene.environment = maker.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.16;
    maker.dispose();
    this.scene.add(new HemisphereLight(0xffffff, 0xc4bbac, 1.22), this.sun, this.sun.target, this.box);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 5;

    const edge = this.edge = new CanvasTexture(edgePicture());
    edge.colorSpace = SRGBColorSpace; edge.wrapS = RepeatWrapping; edge.anisotropy = 8;
    const make = () => {
      const mesh = new Mesh(new BufferGeometry(), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.92, map: null }));
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.box.add(mesh);
      return mesh;
    };
    this.meshes = { outside: make(), inside: make(), edge: make() };

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.enableDamping = !this.calm;
    this.controls.dampingFactor = 0.09;
    this.controls.minPolarAngle = 0.05;
    this.controls.maxPolarAngle = Math.PI - 0.05;
    this.controls.addEventListener("change", () => this.wake());
    // On a page that scrolls, an up or down swipe must still scroll the page.
    if (scroll) canvas.style.touchAction = "pan-y";
    this.resize = new ResizeObserver(() => { this.fit(); this.draw(); });
    this.resize.observe(host);
  }

  setModel(model: Model) {
    if (!this.model) this.away.set(...model.view).normalize();
    this.model = model; this.build(); this.fit(); this.wake();
  }

  setLook(item: Pick<Item, "slug" | "finish" | "board">) {
    const shine = item.finish === "Gloss" ? 0.28 : item.finish === "Matte" ? 0.7 : 0.94;
    for (const part of ["outside", "inside"] as const) this.meshes[part].material.roughness = shine;
    // Corrugated board shows its wave where it is cut. Folding board is one solid sheet.
    const solid = options[item.slug].shape === "tuck", edge = this.meshes.edge.material;
    if (edge.map !== (solid ? null : this.edge)) { edge.map = solid ? null : this.edge; edge.needsUpdate = true; }
    edge.color = new Color(!solid ? 0xffffff : item.board === "Kraft" ? 0xb98d5c : 0xe9e6de);
    this.wake();
  }

  /** Puts a drawn sheet on the box. The same canvas can be drawn on again and passed back in. */
  setSheet(side: "outside" | "inside", canvas: HTMLCanvasElement) {
    let texture = this.sheets[side];
    if (!texture || texture.image !== canvas || texture.userData.w !== canvas.width || texture.userData.h !== canvas.height) {
      texture?.dispose();
      texture = this.sheets[side] = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 8;
      texture.userData = { w: canvas.width, h: canvas.height };
      this.meshes[side].material.map = texture;
      this.meshes[side].material.needsUpdate = true;
    }
    texture.needsUpdate = true;
    this.wake();
  }

  setOpen(open: boolean) { this.target = open ? 1 : 0; if (this.calm) { this.open = this.target; this.build(); this.fit(); } this.wake(); }
  setZoom(zoom: number) { this.zoom = zoom; this.fit(); this.wake(); }
  onWheel(run: (up: boolean) => void) { this.renderer.domElement.addEventListener("wheel", (e) => { e.preventDefault(); run(e.deltaY < 0); }, { passive: false }); }
  /** Stops drawing while the box is not on screen. */
  setSeen(seen: boolean) { this.seen = seen; if (seen) this.wake(); }

  /** Turns the box so a face looks at you. */
  look(turn: [number, number, number]) { this.away.set(...turn).normalize(); this.fit(true); this.wake(); }

  /** The face under the pointer. */
  spot(clientX: number, clientY: number): Spot | null {
    const m = this.model, r = this.renderer.domElement.getBoundingClientRect();
    if (!m) return null;
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2(((clientX - r.left) / r.width) * 2 - 1, 1 - ((clientY - r.top) / r.height) * 2), this.camera);
    const hits = ray.intersectObjects(this.box.children, false);
    if (!hits.length) return null;
    // Printed and plain sides are 3 mm apart, so pick the one that is nearest.
    const hit = hits[0], side = hit.object === this.meshes.outside ? "outside" : hit.object === this.meshes.inside ? "inside" : null;
    if (!side || !hit.uv) return null;
    // Each side's texture is its own drawing, so the same sum works for both.
    const x = hit.uv.x * m.width, y = (1 - hit.uv.y) * m.height;
    const face = faceAt(m, side, x, y);
    return face ? { face, x, y } : null;
  }

  /** A picture of the box from the front, closed, whatever is on screen now. */
  picture(size: number) {
    const held = { open: this.open, position: this.camera.position.clone(), away: this.away.clone(), zoom: this.zoom };
    this.open = 0; this.zoom = 1; this.away.set(...(this.model?.thumb ?? [0, 0.78, 1])).normalize();
    this.build();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(size * 2, size * 2, false);
    this.fit(true, 1);
    this.renderer.render(this.scene, this.camera);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#f6f3ec"; ctx.fillRect(0, 0, size, size);
    ctx.drawImage(this.renderer.domElement, 0, 0, size, size);
    this.open = held.open; this.zoom = held.zoom; this.away.copy(held.away);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.build(); this.fit(); this.camera.position.copy(held.position); this.controls.update(); this.draw();
    return canvas.toDataURL("image/jpeg", 0.82);
  }

  private build() {
    if (!this.model) return;
    const shape = foldBox(this.model, this.open);
    for (const part of parts) {
      const g = this.meshes[part].geometry, s = shape[part];
      const set = (name: string, data: number[], size: number) => {
        const old = g.getAttribute(name) as BufferAttribute | undefined;
        if (old && old.array.length === data.length) { (old.array as Float32Array).set(data); old.needsUpdate = true; } else g.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
      };
      set("position", s.position, 3); set("normal", s.normal, 3); set("uv", s.uv, 2);
      g.computeBoundingSphere(); g.computeBoundingBox();
    }
  }

  /** Moves the camera so the whole box fits, keeping the angle you turned it to. */
  private fit(reset = false, ratio?: number) {
    const m = this.model;
    if (!m) return;
    const w = this.host.clientWidth || 1, h = this.host.clientHeight || 1;
    // Setting the size wipes the picture, so only do it when it really changed.
    const now = this.renderer.getSize(new Vector2());
    if (!ratio && (now.x !== w || now.y !== h)) this.renderer.setSize(w, h, false);
    this.camera.aspect = ratio ?? w / h;
    const k = this.open;
    const [shut, wide] = m.frames.map((f) => ({ centre: new Vector3(...f.centre), size: new Vector3(...f.size) }));
    const centre = shut.centre.lerp(wide.centre, k), radius = shut.size.lerp(wide.size, k).length() / 2 + 2 * m.T;
    const up = (this.camera.fov * Math.PI) / 360, across = Math.atan(Math.tan(up) * this.camera.aspect);
    const distance = (radius / Math.sin(Math.min(up, across))) * m.room / this.zoom;
    const from = this.camera.position.clone().sub(this.controls.target);
    const direction = reset || from.lengthSq() < 1 || !Number.isFinite(from.lengthSq()) || this.first ? this.away.clone() : from.normalize();
    this.first = false;
    // A little below the middle, because the buttons sit along the bottom.
    const aim = centre.clone(); aim.y -= (m.room - 1.04) * radius * 0.5 / this.zoom;
    this.controls.target.copy(aim);
    this.camera.position.copy(aim).addScaledVector(direction, distance);
    this.camera.near = distance / 50; this.camera.far = distance * 6;
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.sun.position.copy(centre).add(new Vector3(...m.light).multiplyScalar(radius * 2));
    this.sun.target.position.copy(centre);
    const s = this.sun.shadow.camera;
    s.left = s.bottom = -radius * 1.2; s.right = s.top = radius * 1.2; s.near = 1; s.far = radius * 6;
    s.updateProjectionMatrix();
    this.sun.shadow.normalBias = 1.2;
  }
  private first = true;

  private wake() { if (!this.frame && this.seen) { this.last = performance.now(); this.frame = requestAnimationFrame(this.tick); } }
  private tick = (now: number) => {
    this.frame = 0;
    const step = Math.min(50, Math.max(0, now - this.last)) / 1100;
    if (this.open !== this.target) {
      this.open = this.target > this.open ? Math.min(this.target, this.open + step) : Math.max(this.target, this.open - step);
      this.build(); this.fit();
    }
    // Returns true while the box is still gliding to a stop, which calls wake() again.
    this.controls.update();
    this.draw();
    // wake() asks for one frame at most, however many things call it.
    if (this.open !== this.target) this.wake();
    this.last = now;
  };
  private draw() { this.renderer.render(this.scene, this.camera); }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.seen = false;
    this.resize.disconnect();
    this.controls.dispose();
    for (const part of parts) { this.meshes[part].geometry.dispose(); this.meshes[part].material.map?.dispose(); this.meshes[part].material.dispose(); }
    this.edge.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}

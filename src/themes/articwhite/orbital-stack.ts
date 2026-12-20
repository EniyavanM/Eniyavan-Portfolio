import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';

const tau = 2 * Math.PI;

// Broad studio windows and dark flags give the polished gold its moving reflections.
function studio() {
  const surface = document.createElement('canvas');
  surface.width = 512;
  surface.height = 256;
  const ctx = surface.getContext('2d');
  if (!ctx) return null;
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [height, color] of [
    [0, '#fff8e7'],
    [0.22, '#807f7c'],
    [0.42, '#ffffff'],
    [0.51, '#352d29'],
    [0.56, '#171717'],
    [0.67, '#d0cfce'],
    [1, '#ffffff'],
  ] as const)
    sky.addColorStop(height, color);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 256);
  for (const x of [12, 120, 222, 347, 428]) {
    ctx.fillStyle = '#1c1b1a';
    ctx.fillRect(x, 68, 27, 130);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 27, 45, 32, 130);
  }
  const texture = new THREE.CanvasTexture(surface);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function marble() {
  const size = 256;
  const surface = document.createElement('canvas');
  surface.width = surface.height = size;
  const ctx = surface.getContext('2d');
  if (!ctx) return null;
  const data = ctx.createImageData(size, size);
  const noise = new ImprovedNoise();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let vein = x * 0.023 + y * 0.031;
      for (let f = 1; f < 64; f *= 2) {
        vein += (noise.noise((x * f) / 70, (y * f) / 85, 0.4) * 1.9) / f;
      }
      const v = Math.abs(Math.sin(vein));
      const shade = 245 - 22 * Math.exp(-v * 4) - 62 * Math.exp(-v * 60);
      data.data.set([shade + 5, shade + 5, shade + 4, 255], (y * size + x) * 4);
    }
  }
  ctx.putImageData(data, 0, 0);
  const map = new THREE.CanvasTexture(surface);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function sculpture() {
  const gold = new THREE.MeshStandardMaterial({
    color: 0xffce7c,
    metalness: 0.97,
    roughness: 0.135,
    envMapIntensity: 2.25,
  });
  const stone = new THREE.MeshStandardMaterial({
    map: marble(),
    roughness: 0.5,
    envMapIntensity: 0.55,
  });
  const ink = new THREE.MeshStandardMaterial({ color: 0x312b22, roughness: 0.55 });
  const frame = new THREE.Group();
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  type Material = THREE.MeshStandardMaterial;
  const point = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  function mesh(
    parent: THREE.Group,
    geometry: THREE.BufferGeometry,
    material: Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }
  function bead(
    parent: THREE.Group,
    material: Material,
    radius: number,
    x: number,
    y: number,
    z: number,
  ) {
    const part = mesh(parent, sphere, material, x, y, z);
    part.scale.setScalar(radius);
    return part;
  }
  function wire(
    parent: THREE.Group,
    path: THREE.Curve<THREE.Vector3>,
    radius: number,
    material = gold,
  ) {
    return mesh(parent, new THREE.TubeGeometry(path, 48, radius, 10), material);
  }
  function stroke(parent: THREE.Group, radius: number, ...points: THREE.Vector3[]) {
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 1; i < points.length; i++)
      path.add(new THREE.LineCurve3(points[i - 1], points[i]));
    wire(parent, path, radius);
  }

  // The graduated halo sits behind the deployment, leaving the signal paths unobstructed.
  const halo = new THREE.Group();
  halo.position.set(0, 0.12, -1.16);
  frame.add(halo);
  mesh(halo, new THREE.TorusGeometry(2.41, 0.044, 12, 192), gold);
  mesh(halo, new THREE.TorusGeometry(2.27, 0.012, 8, 160), gold);
  const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.055, 0.017), gold, 144);
  const marker = new THREE.Object3D();
  for (let i = 0; i < ticks.count; i++) {
    const a = (i * tau) / ticks.count;
    marker.position.set(-2.34 * Math.sin(a), 2.34 * Math.cos(a), 0);
    marker.rotation.z = a;
    marker.scale.y = i % 6 === 0 ? 2.25 : 1;
    marker.updateMatrix();
    ticks.setMatrixAt(i, marker.matrix);
  }
  halo.add(ticks);
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4;
    bead(halo, gold, 0.084, 2.41 * Math.cos(a), 2.41 * Math.sin(a), 0);
  }

  // Layered marble turntable with concentric conductive tracks.
  const platform = new THREE.Group();
  platform.position.y = -1.17;
  platform.rotation.x = 0.24;
  frame.add(platform);
  const disc = (radius: number, height: number, y: number, material: Material) =>
    mesh(platform, new THREE.CylinderGeometry(radius, radius, height, 128), material, 0, y, 0);
  disc(2.03, 0.13, -0.3, gold);
  disc(2.12, 0.16, -0.17, stone);
  disc(2.18, 0.055, -0.07, gold);
  disc(2.18, 0.16, 0.035, stone);
  disc(2.19, 0.018, 0.1, gold);
  for (const radius of [1.92, 2.02, 2.11]) {
    mesh(platform, new THREE.TorusGeometry(radius, 0.011, 8, 144), gold, 0, 0.116).rotation.x =
      Math.PI / 2;
  }

  // Soft contact shadows on the stone keep floating parts visually anchored.
  const surface = document.createElement('canvas');
  surface.width = surface.height = 128;
  const ctx = surface.getContext('2d');
  if (ctx) {
    const shade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    shade.addColorStop(0, '#3a230f9e');
    shade.addColorStop(0.44, '#46311c59');
    shade.addColorStop(1, '#5c4f3600');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(surface),
      transparent: true,
      depthWrite: false,
    });
    const plane = new THREE.PlaneGeometry(1.35, 1.55);
    for (const x of [-1.38, 0, 1.38]) {
      const contact = new THREE.Mesh(plane, shadow);
      contact.rotation.x = -Math.PI / 2;
      contact.position.set(x, 0.118, x === 0 ? 0.74 : 0.05);
      platform.add(contact);
    }
  }
  // Engraved infinity track, echoing the CI/CD loop in the intro.
  const loop = Array.from({ length: 80 }, (_, i) => {
    const a = (tau * i) / 80;
    return point(1.17 * Math.cos(a), 0.13, 0.82 + 0.45 * Math.sin(a * 2));
  });
  wire(platform, new THREE.CatmullRomCurve3(loop, true), 0.021);

  // A carved cloud above the cluster, with an inset gold border and raised code mark.
  const cloud = new THREE.Group();
  frame.add(cloud);
  const outline = new THREE.Shape();
  outline.moveTo(-0.76, 0);
  outline.lineTo(0.76, 0);
  outline.bezierCurveTo(1.32, 0, 1.35, 0.86, 0.73, 0.88);
  outline.bezierCurveTo(0.55, 1.56, -0.4, 1.59, -0.6, 0.91);
  outline.bezierCurveTo(-1.35, 0.94, -1.38, 0, -0.76, 0);
  function cloudLayer(depth: number, bevel: number, z: number, material: Material) {
    const geometry = new THREE.ExtrudeGeometry(outline, {
      depth,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 4,
      curveSegments: 28,
    });
    const uv = geometry.getAttribute('uv');
    const pos = geometry.getAttribute('position');
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (pos.getX(i) + 1.45) / 2.9, (pos.getY(i) + 0.12) / 1.72);
    }
    mesh(cloud, geometry, material, 0, 0, z);
  }
  cloudLayer(0.31, 0.104, -0.255, gold);
  cloudLayer(0.07, 0.06, 0.106, stone);
  cloud.scale.setScalar(0.89);
  const glyph = new THREE.Group();
  glyph.position.y = 0.55;
  cloud.add(glyph);
  for (const side of [-1, 1]) {
    stroke(
      glyph,
      0.052,
      point(0.3 * side, 0.2, 0.26),
      point(0.54 * side, 0, 0.26),
      point(0.3 * side, -0.2, 0.26),
    );
  }
  stroke(glyph, 0.052, point(-0.1, -0.3, 0.26), point(0.1, 0.3, 0.26));

  // Source control is a raised Git branch on an enamel tile.
  const source = new THREE.Group();
  source.position.set(-1.39, -0.34, 0.13);
  source.rotation.set(-0.07, 0.38, -0.05);
  frame.add(source);
  mesh(source, new RoundedBoxGeometry(1.07, 1.07, 0.24, 5, 0.12), gold);
  mesh(source, new RoundedBoxGeometry(0.99, 0.99, 0.15, 5, 0.075), stone, 0, 0, 0.078);
  const branch = new THREE.Group();
  source.add(branch);
  stroke(branch, 0.039, point(-0.18, -0.26, 0.18), point(-0.18, 0.26, 0.18));
  wire(
    branch,
    new THREE.CubicBezierCurve3(
      point(-0.18, -0.19, 0.18),
      point(-0.17, 0.06, 0.18),
      point(0.2, -0.09, 0.18),
      point(0.2, 0.22, 0.18),
    ),
    0.039,
  );
  for (const [x, y] of [
    [-0.18, 0.27],
    [-0.18, -0.27],
    [0.2, 0.24],
  ]) {
    mesh(branch, new THREE.TorusGeometry(0.091, 0.039, 10, 32), gold, x, y, 0.197);
  }

  // Three compute nodes with independent drive lights and a common chassis.
  const cluster = new THREE.Group();
  cluster.position.set(1.38, -0.37, 0.06);
  cluster.rotation.y = -0.43;
  frame.add(cluster);
  const housing = new RoundedBoxGeometry(1.04, 0.29, 0.86, 3, 0.05);
  const bezel = new RoundedBoxGeometry(1.05, 0.062, 0.87, 2, 0.025);
  const panel = new RoundedBoxGeometry(0.8, 0.138, 0.045, 2, 0.022);
  const grille = new THREE.BoxGeometry(0.018, 0.078, 0.016);
  const lights = [-1, 0, 1].map((n) => {
    const y = n * 0.37;
    mesh(cluster, housing, stone, 0, y);
    mesh(cluster, bezel, gold, 0, y - 0.117);
    mesh(cluster, panel, ink, 0, y + 0.021, 0.432);
    const lamp = gold.clone();
    for (const x of [-0.285, -0.18]) bead(cluster, lamp, 0.037, x, y + 0.021, 0.46);
    for (let j = 0; j < 7; j++) mesh(cluster, grille, gold, 0.02 + j * 0.05, y + 0.021, 0.46);
    return lamp;
  });
  // A rotating build artifact floats above the center of the turntable.
  const artifact = new THREE.Group();
  frame.add(artifact);
  mesh(artifact, new RoundedBoxGeometry(0.6, 0.6, 0.6, 3, 0.048), gold);
  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    face.rotation.y = (i * tau) / 4;
    mesh(face, new RoundedBoxGeometry(0.48, 0.48, 0.04, 2, 0.02), stone, 0, 0, 0.296);
    mesh(face, new THREE.BoxGeometry(0.094, 0.18, 0.03), gold, 0, 0.152, 0.317);
    artifact.add(face);
  }
  mesh(artifact, new RoundedBoxGeometry(0.47, 0.04, 0.47, 2, 0.015), stone, 0, 0.297, 0);
  mesh(artifact, new THREE.BoxGeometry(0.49, 0.02, 0.094), gold, 0, 0.32, 0);
  mesh(artifact, new THREE.BoxGeometry(0.094, 0.02, 0.49), gold, 0, 0.32, 0);

  // The signal follows source → package → servers → cloud, then returns to source.
  const paths = [
    new THREE.CubicBezierCurve3(
      point(-0.91, -0.34, -0.025),
      point(-0.68, -0.34, 0.05),
      point(-0.62, -0.34, 0.72),
      point(-0.28, -0.34, 0.72),
    ),
    new THREE.CubicBezierCurve3(
      point(0.28, -0.34, 0.72),
      point(0.62, -0.34, 0.72),
      point(0.68, -0.34, 0.05),
      point(0.97, -0.34, 0.03),
    ),
    new THREE.CubicBezierCurve3(
      point(1.38, 0.1, 0.04),
      point(1.38, 0.95, -0.18),
      point(1.44, 0.95, -0.18),
      point(0.94, 0.95, -0.18),
    ),
    new THREE.CubicBezierCurve3(
      point(-0.94, 0.95, -0.18),
      point(-1.44, 0.95, -0.18),
      point(-1.39, 0.95, -0.18),
      point(-1.39, 0.14, 0.11),
    ),
  ];
  for (const path of paths) wire(frame, path, 0.03);
  const signal = gold.clone();
  signal.emissive.set(0xffb225);
  signal.emissiveIntensity = 1.5;
  const packet = bead(frame, signal, 0.078, 0, 0, 0);
  const reflection = new THREE.PointLight(0xffb440, 0.65, 1.3);
  packet.add(reflection);

  function pose(time: number, x: number, y: number) {
    frame.rotation.set(y * 0.09, x * 0.19 + 0.065 * Math.sin(time * 0.64), 0);
    frame.position.y = 0.04 * Math.sin(time * 1.1);
    halo.rotation.z = time * 0.09;
    cloud.position.y = 0.56 + 0.032 * Math.sin(time * 1.25);
    cloud.rotation.y = -0.12 + 0.09 * Math.sin(time * 0.8);
    artifact.position.set(0, -0.35 + 0.055 * Math.sin(time * 2), 0.72);
    artifact.rotation.set(0.38, 0.68 + time * 0.64, 0);
    const phase = (time * 0.7 + 0.15) % paths.length;
    const segment = Math.floor(phase);
    const t = phase - segment;
    paths[segment].getPointAt(t, packet.position);
    // Dissolve the signal into each component before it emerges at the next port.
    const strength = THREE.MathUtils.smoothstep(Math.min(t, 1 - t), 0, 0.17);
    packet.scale.setScalar(0.085 * strength);
    reflection.intensity = 0.78 * strength;
    for (const [i, lamp] of lights.entries()) {
      const age = phase - 1.76 - i * 0.13;
      lamp.emissive.set(0xffb329);
      lamp.emissiveIntensity = age >= 0 ? 0.22 + 3 * Math.exp(-age * 3.2) : 0.06;
    }
  }
  return { frame, pose };
}

export function start(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  toggle: HTMLButtonElement,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  scene.environment = studio();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
  camera.position.z = 9.9;
  const sun = new THREE.DirectionalLight(0xfff7eb, 1.8);
  sun.position.set(4, 6, -2);
  const fill = new THREE.DirectionalLight(0xffffff, 1.03);
  fill.position.set(-4, 3, 4);
  const { frame, pose } = sculpture();
  scene.add(frame, sun, fill);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = new THREE.Vector2();
  const tilt = new THREE.Vector2();
  let visible = false;
  let paused = false;
  let request = 0;
  let last = 0;
  let time = 0;
  function draw() {
    pose(time, tilt.x, tilt.y);
    renderer.render(scene, camera);
  }
  function animate(now: number) {
    request = requestAnimationFrame(animate);
    if (now - last < 1000 / 40) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    tilt.lerp(pointer, 1 - Math.exp(-dt * 4));
    draw();
  }
  function sync() {
    cancelAnimationFrame(request);
    toggle.hidden = reduced.matches || context.isContextLost();
    if (!visible || document.hidden || toggle.hidden || paused) return;
    last = performance.now();
    request = requestAnimationFrame(animate);
  }
  new ResizeObserver(() => {
    const size = Math.min(
      1024,
      Math.round(canvas.clientWidth * Math.min(Math.max(devicePixelRatio, 1.45), 2)),
    );
    if (!size) return;
    renderer.setSize(size, size, false);
    draw();
    canvas.toggleAttribute('data-ready', true);
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.set(
      (e.offsetX / canvas.clientWidth) * 2 - 1,
      (e.offsetY / canvas.clientHeight) * 2 - 1,
    );
  });
  canvas.addEventListener('pointerleave', () => pointer.set(0, 0));
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-label', paused ? 'Play 3D animation' : 'Pause 3D animation');
    toggle.toggleAttribute('data-paused', paused);
    sync();
  });
  canvas.addEventListener('webglcontextlost', () => {
    canvas.removeAttribute('data-ready');
    sync();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    draw();
    canvas.toggleAttribute('data-ready', true);
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
}

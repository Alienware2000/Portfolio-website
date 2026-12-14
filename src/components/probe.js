import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { frameHeight, frameOffset, shotAt, shotDensity } from "./wake.js";
import { dressCanopy, dressCuff, dressSide } from "./foliage.js";
import { makeDrawing } from "./drawing.js";
import { sunMark } from "./sunrise.js";
import { nurseryDrone } from "./courier.js";

// Each module gets its own direction in the exploded view.
export function launch(canvas, controls) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);
  camera.position.z = 20;
  const bot = new T.Group();
  const breeze = { value: new T.Vector2() };
  const fill = new T.HemisphereLight(0xf2ffff, 0x99cabb, 1.62);
  scene.add(bot, fill);
  function light(color, power, x, y, z) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  }
  const key = light(0xfff0cc, 2.25, -5, 7, 4);
  const rim = light(0xffda88, 3, 5, 2, -3);
  const bounce = light(0x56d1ca, 1.9, 0, -3, -2);
  const white = 0xfff6de,
    dark = 0x24404d,
    ink = 0x081827,
    jade = 0x16948b,
    brass = 0xf3ae3e,
    steel = 0x8da6a9;
  const modules = [];
  function part(x, y, z) {
    const g = new T.Group();
    modules.push({ g, travel: new T.Vector3(x, y, z) });
    bot.add(g);
    return g;
  }
  const housings = new Set();
  function box(g, color, x, y, z, w, h, d, r = 0.035, lit = false) {
    if (!lit) housings.add(g);
    const material = lit
      ? new T.MeshBasicMaterial({ color })
      : new T.MeshStandardMaterial({ color, roughness: 0.52, metalness: 0.15 });
    // Only the large shells and luminous eyes fill the opening close-up.
    const segments = r >= 0.36 ? 4 : r < 0.07 && !lit ? 1 : 2;
    const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, segments, r), material);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  }
  const fly = nurseryDrone(scene, box);
  const brain = part(0, 0, 0);
  box(brain, dark, 0, 0.35, 0, 3, 2.06, 2.12, 0.37);
  box(brain, steel, 0, 0.3, 1, 2.66, 1.7, 0.24, 0.3);
  box(brain, ink, 0, 0.3, 1.1, 2.51, 1.55, 0.23, 0.3);
  // Recessed drive with an independently rotating aperture and a light behind it.
  const core = new T.Group();
  core.position.set(0, 0.3, 1.26);
  brain.add(core);
  const rings = [];
  function track(radius, thickness, count, length, color) {
    const carrier = new T.Group();
    const geo = new T.RingGeometry(radius - thickness, radius, 48, 1, 0, (length * Math.PI * 2) / count);
    const material = new T.MeshBasicMaterial({ color, side: T.DoubleSide });
    for (let j = 0; j < count; j++) {
      const arc = new T.Mesh(geo, material);
      arc.rotation.z = (j * Math.PI * 2) / count;
      carrier.add(arc);
    }
    core.add(carrier);
    rings.push(carrier);
  }
  track(0.69, 0.038, 4, 0.9, 0x52edcc);
  track(0.6, 0.023, 6, 0.65, 0xfff2c3);
  track(0.51, 0.061, 40, 0.4, 0xffca82);
  track(0.395, 0.014, 3, 0.88, 0x83f9cb);
  const lens = new T.Shape();
  lens.moveTo(0, 0.34);
  for (const [x, y, s, t] of [
    [0.026, 0.026, 0.31, 0],
    [0.026, -0.026, 0, -0.34],
    [-0.026, -0.026, -0.31, 0],
    [-0.026, 0.026, 0, 0.34],
  ]) {
    lens.quadraticCurveTo(x, y, s, t);
  }
  const spark = new T.Mesh(
    new T.ShapeGeometry(lens),
    new T.MeshBasicMaterial({ color: 0xfff6d9, side: T.DoubleSide }),
  );
  core.add(spark);
  // Linear filtering keeps the glow smooth at close range. Use a radial
  // texture directly so transparent canvas readback can't dither the eyes.
  const pixels = new Uint8Array(128 * 128 * 4).fill(255);
  for (let i = 0; i < 128 * 128; i++) {
    const d = Math.hypot((i % 128) - 63.5, Math.floor(i / 128) - 63.5) / 64;
    pixels[i * 4 + 3] = Math.round(245 * Math.max(0, 1 - d) ** 2.88);
  }
  const map = new T.DataTexture(pixels, 128, 128);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const glows = [];
  function glow(g, x, y, z, size, color) {
    const light = new T.Sprite(
      new T.SpriteMaterial({ map, color, blending: T.AdditiveBlending, depthWrite: false }),
    );
    light.position.set(x, y, z);
    light.scale.setScalar(size);
    g.add(light);
    glows.push(light);
    return light;
  }
  const pulse = glow(core, 0, 0, 0.025, 1.9, 0xffaf21);
  for (const side of [-1, 1]) {
    box(brain, steel, 0.99 * side, 0.3, 1.22, 0.22, 0.92, 0.045);
    for (let j = -2; j <= 2; j++)
      box(
        brain,
        j === 0 ? 0x55fbd0 : ink,
        0.99 * side,
        0.3 + j * 0.15,
        1.25,
        0.14,
        0.08,
        0.028,
        0.01,
        j === 0,
      );
  }
  const head = part(0, 2.04, -0.19);
  box(head, white, 0, 0.58, 0, 3.66, 2.54, 2.49, 0.46);
  box(head, dark, 0, 0.51, 1.04, 3.43, 2.16, 0.66, 0.42);
  box(head, ink, 0, 0.51, 1.2, 3.2, 1.94, 0.52, 0.39);
  const visor = box(head, 0x0b2233, 0, 0.58, 1.28, 3.06, 1.72, 0.41, 0.38);
  box(head, 0x305163, -0.84, 1.32, 1.464, 0.68, 0.046, 0.04);
  // Light across the curved visor, evaluated on its surface so the
  // reflection follows the face when the camera pulls back.
  const reflection = { value: -2 };
  const valley = canvas.closest(".stage").querySelector(".valley");
  // Sample a fixed resolution so resizing the terrain never changes the
  // dimensions of a texture that's already been allocated on the GPU.
  const surface = document.createElement("canvas");
  surface.width = 512;
  surface.height = 256;
  const surfaceCtx = surface.getContext("2d");
  surfaceCtx.imageSmoothingEnabled = false;
  const horizon = new T.CanvasTexture(surface);
  horizon.minFilter = horizon.magFilter = T.NearestFilter;
  horizon.generateMipmaps = false;
  const look = { value: new T.Vector2() };
  visor.material.onBeforeCompile = (shader) => {
    shader.uniforms.sweep = reflection;
    shader.uniforms.land = { value: horizon };
    shader.uniforms.look = look;
    shader.vertexShader =
      "varying vec3 localPos;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nlocalPos = position;");
    shader.fragmentShader =
      "uniform float sweep; uniform sampler2D land; uniform vec2 look; varying vec3 localPos;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        float stripe = localPos.x + 0.43 * localPos.y - sweep;
        float glint = 0.018 * exp(-stripe * stripe * 13.0)
                    + 0.008 * exp(-pow(abs(stripe + 0.38),2.0)*180.0);
        // The very same pixel mountains seen over the robot's shoulder.
        vec2 sight = vec2(.445-localPos.x*.287+look.x, .546+localPos.y*.42);
        sight.x -= .032*localPos.x*localPos.x*localPos.x;
        sight.y += .06*localPos.x*localPos.x;
        vec4 ridge = texture2D(land,clamp(sight,0.,1.));
        float sky = smoothstep(.05,.34,sight.y)*(1.-smoothstep(.37,.68,sight.y));
        vec3 reflected = vec3(.007,.021,.033)*mix(1.,.12,ridge.a)+.004*ridge.rgb;
        outgoingLight += vec3(1.0,0.91,0.76)*glint + reflected*look.y*sky;
        #include <opaque_fragment>`,
      );
  };
  // Paint the opaque front glass before the recessed shells. The depth
  // test can then discard covered pixels during the full-screen close-up.
  visor.renderOrder = -1;
  const eyes = [],
    smile = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      smile.push(
        box(
          head,
          0xffc565,
          s * (0.189 + 0.071 * i),
          0.198 + 0.073 * i,
          1.51,
          0.084,
          0.087,
          0.058,
          0.012,
          true,
        ),
      );
    }
    eyes.push(box(head, 0xffad45, s * 0.63, 0.62, 1.51, 0.32, 0.67, 0.09, 0.04, true));
    for (let k = 0; k < 3; k++)
      box(head, 0x7bffd3, s * (0.93 + 0.13 * k), 0.08, 1.5, 0.059, 0.14, 0.05, 0.01, true);
  }
  box(head, 0xffc565, 0, 0.15, 1.51, 0.31, 0.075, 0.06, 0.02, true);
  // The sensor mast doubles as the hinge for the solar leaves.
  box(head, jade, 0.96, 1.88, -0.22, 0.46, 0.21, 0.46, 0.075);
  box(head, brass, 0.96, 1.993, -0.22, 0.32, 0.052, 0.32);
  box(head, dark, 0.96, 2.16, -0.22, 0.098, 0.4, 0.098);
  box(head, brass, 0.96, 2.37, -0.22, 0.325, 0.325, 0.325, 0.115);
  box(head, 0xffeb91, 0.96, 2.37, -0.055, 0.155, 0.155, 0.026, 0.028, true);
  glow(head, 0.96, 2.37, -0.01, 0.83, 0xffbf39);
  dressCanopy(head, breeze);
  const hull = part(0, -1.4, 0.15);
  box(hull, ink, 0, -0.73, 0, 1.9, 0.44, 1.69, 0.12);
  box(hull, white, 0, -1.36, 0, 2.27, 1.14, 1.8, 0.26);
  box(hull, jade, 0, -1.29, 0.89, 1.34, 0.72, 0.13, 0.11);
  box(hull, brass, 0.479, -1.28, 0.96, 0.125, 0.189, 0.065);
  box(hull, dark, 0, -1.28, 0.97, 0.96, 0.42, 0.12, 0.06);
  const charge = [-1, 0, 1].map((k) =>
    box(hull, 0xb3ff9f, k * 0.23, -1.28, 1.04, 0.135, 0.2, 0.03, 0.01, true),
  );
  box(hull, dark, 0, -1.97, 0, 1.63, 0.32, 1.36, 0.09);
  box(hull, 0x53ebc0, 0, -2.14, 0, 1.23, 0.16, 1.1, 0.055, true);
  // The pixel sun from the opening is printed on the enamel of one cuff.
  const badge = document.createElement("canvas");
  badge.width = 96;
  badge.height = 72;
  const stamp = badge.getContext("2d");
  stamp.scale(4, 4);
  stamp.fillStyle = "#c27b18";
  stamp.fill(new Path2D(sunMark));
  stamp.fillStyle = "#0c685c";
  stamp.fillRect(0, 16, 24, 1);
  const decal = new T.CanvasTexture(badge);
  decal.colorSpace = T.SRGBColorSpace;
  const jets = [];
  for (const s of [-1, 1]) {
    const ear = part(s * 1.58, 0.72, 0);
    box(ear, dark, s * 1.86, 0.53, 0, 0.38, 1.56, 1.53, 0.18);
    box(ear, jade, s * 2.09, 0.53, 0, 0.39, 1.34, 1.33, 0.17);
    box(ear, brass, s * 2.29, 0.53, 0, 0.08, 0.93, 0.89, 0.064);
    box(ear, ink, s * 2.333, 0.53, 0, 0.038, 0.824, 0.79, 0.027);
    for (const j of [-1, 0, 1]) {
      for (const k of [-1, 1]) {
        const cell = box(
          ear,
          j === 0 ? 0x2f6487 : 0x275273,
          s * 2.357,
          0.53 + j * 0.255,
          k * 0.183,
          0.02,
          0.223,
          0.335,
          0.008,
        );
        cell.material.roughness = 0.21;
      }
    }
    if (s > 0) dressSide(ear, breeze);
    // Contact plate and pins are hidden inside the shell until it unlocks.
    box(ear, steel, s * 1.66, 0.53, 0, 0.065, 0.89, 0.91, 0.045);
    box(ear, ink, s * 1.625, 0.53, 0, 0.05, 0.64, 0.66, 0.04);
    for (let k = -1; k <= 1; k++)
      box(ear, 0xffbe6b, s * 1.59, 0.53, k * 0.16, 0.066, 0.33, 0.065, 0.01, true);

    const arm = part(s * 1.72, -0.93, 0);
    const hand = new T.Group();
    arm.add(hand);
    hand.position.set(s * 1.58, -1.38, 0);
    hand.rotation.z = s * 0.31;
    box(hand, dark, 0, 0.09, 0, 0.81, 1.24, 1.05, 0.24);
    box(hand, white, 0, 0.05, 0, 0.99, 1, 1.22, 0.19);
    box(hand, jade, 0, -0.25, 0, 1, 0.21, 1.23, 0.06);
    box(hand, brass, 0, -0.39, 0, 0.895, 0.072, 1.03, 0.028);
    if (s < 0) dressCuff(hand, breeze);
    else {
      const label = new T.Mesh(
        new T.PlaneGeometry(0.4, 0.3),
        new T.MeshStandardMaterial({ map: decal, alphaTest: 0.12 }),
      );
      label.position.set(0, 0.154, 0.612);
      hand.add(label);
    }
    box(hand, dark, 0, -0.65, 0, 0.82, 0.47, 0.94, 0.11);
    box(hand, 0x42ffdf, 0, -0.91, 0, 0.62, 0.09, 0.76, 0.02, true);
    glow(hand, 0, -1.1, 0.24, 1.35, 0x8ff6c4);
    for (let k = -1; k <= 1; k++) {
      const jet = box(hand, k ? 0x74e3bd : 0xfff1a8, k * 0.16, -1.17, 0, 0.145, 0.5, 0.22, 0.02, true);
      jets.push(jet);
    }
  }
  // One reversible playhead drives the exploded view. The same poses run in
  // reverse during ignition, timed independently of the loader and GPU warmup.
  // The exploded view uses local pivots so a housing rolls about its own
  // center instead of swinging around the middle of the robot.
  const guides = new T.Group();
  bot.add(guides);
  const guideMaterial = new T.LineDashedMaterial({
    color: 0x10396a,
    dashSize: 0.063,
    gapSize: 0.047,
    transparent: true,
    depthWrite: false,
  });
  for (const module of modules) {
    if (module.g === brain) continue;
    const center = new T.Box3().setFromObject(module.g).getCenter(new T.Vector3());
    for (const child of module.g.children) child.position.sub(center);
    module.center = center;
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints([center, center.clone().add(module.travel)]),
      guideMaterial,
    );
    line.computeLineDistances();
    guides.add(line);
  }
  // Each housing moves as a unit. Submit its rigid enamel panels together,
  // keeping the reflective visor, light-up pieces and foliage independent.
  for (const housing of housings) {
    const panels = housing.children.filter(
      (mesh) =>
        mesh !== visor && mesh.geometry instanceof RoundedBoxGeometry && mesh.material.isMeshStandardMaterial,
    );
    for (const roughness of new Set(panels.map((mesh) => mesh.material.roughness))) {
      const batch = panels.filter((mesh) => mesh.material.roughness === roughness);
      if (batch.length < 2) continue;
      const shapes = batch.map((mesh) => {
        const { geometry, material } = mesh;
        mesh.updateMatrix();
        geometry.applyMatrix4(mesh.matrix);
        const colors = new Float32Array(geometry.attributes.position.count * 3);
        for (let i = 0; i < colors.length; i += 3) material.color.toArray(colors, i);
        geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
        return geometry;
      });
      const material = new T.MeshStandardMaterial({ vertexColors: true, roughness, metalness: 0.15 });
      housing.remove(...batch);
      housing.add(new T.Mesh(mergeGeometries(shapes), material));
    }
  }
  const eyeLights = eyes.map((eye) =>
    glow(head, eye.position.x, eye.position.y, eye.position.z + 0.095, 1.4, 0xffb139),
  );
  const pupils = eyes.map((eye) => eye.position.clone());
  const litParts = [];
  bot.traverse((obj) => {
    if (obj.material?.isMeshBasicMaterial && !eyes.includes(obj) && !charge.includes(obj))
      litParts.push([obj.material, obj.material.color.clone()]);
  });
  const landing = { wake: 1, pan: 1, closeup: 1.46 };
  // During ignition the whole viewport is the viewfinder. Move the frustum
  // into position before handing back to the square, in-page canvas. This
  // keeps the jets visible as they enter the shot, including on narrow screens.
  const sheetRect = new T.Vector4();
  let viewport,
    drawing,
    drawingMix = 1,
    displayWidth = 1;
  function resizeCamera() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    displayWidth = width;
    surfaceCtx.clearRect(0, 0, surface.width, surface.height);
    surfaceCtx.drawImage(valley, 0, 0, surface.width, surface.height);
    horizon.needsUpdate = true;
    const full = phase === "loading" || phase === "reveal";
    // Preserve the phone's physical pixels throughout the dolly back. The
    // close-up uses the same density as the small, interactive landing pose.
    const density = import.meta.env.DEV && controls.film ? 1 : shotDensity(width, height);
    if (canvas.width !== Math.floor(width * density) || canvas.height !== Math.floor(height * density))
      renderer.setSize(width * density, height * density, false);
    viewport = full ? { width, height, figure: canvas.parentNode.getBoundingClientRect() } : null;
    if (!full) {
      const page = stage.getBoundingClientRect();
      const model = canvas.getBoundingClientRect();
      sheetRect.set(
        (model.left - page.left) / page.width,
        (page.bottom - model.bottom) / page.height,
        width / page.width,
        height / page.height,
      );
      camera.left = camera.bottom = -4;
      camera.right = camera.top = 4;
      camera.updateProjectionMatrix();
    }
  }
  function frameShot({ x, y, size, closeup, pan }) {
    const { width, height } = viewport;
    if (import.meta.env.DEV && controls.film) {
      // Bake only the moving character. RecordedWake applies the same
      // camera move at playback so it can land on any size of phone.
      x = width / 2;
      y = height * (0.5 - frameOffset / frameHeight);
      size = height / (frameHeight * T.MathUtils.lerp(closeup, 1.11, pan));
    }
    const unit = size / 8;
    camera.left = -x / unit;
    camera.right = (width - x) / unit;
    camera.top = y / unit;
    camera.bottom = (y - height) / unit;
    camera.updateProjectionMatrix();
  }
  let phase,
    entered = 0,
    lastGreeting = -10;
  let frame,
    time = 0,
    last = 0,
    drag,
    yaw = 0,
    pitch = 0,
    visible = false;
  let open = 0,
    expanded = false,
    lastScroll = window.scrollY;
  const smooth = (a, b, x) => {
    const t = T.MathUtils.clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const stage = canvas.closest(".stage");
  const scrollRange = () => canvas.closest("#top").offsetHeight - stage.offsetHeight;
  // The leaders follow three actual points on the model, even while dragging.
  const point = new T.Vector3();
  const leaders = [...canvas.parentNode.querySelectorAll(".callout path")];
  const anchors = [
    [head, 12, 19],
    [brain, 92, 57],
    [hull, 13, 87],
  ];
  function annotate() {
    anchors.forEach(([module, x, y], i) => {
      module.getWorldPosition(point).project(camera);
      const px = 50 + point.x * 50;
      const py = 50 - point.y * 50;
      const end = (px - x) * 0.68 + x;
      leaders[i].setAttribute("d", `M${x} ${y} H${(px + x) / 2} L${end} ${y + (py - y) * 0.68}`);
    });
  }
  let lastDepth = -1;
  let distance = scrollRange();
  function draw(dt = 0) {
    if (phase !== controls.phase) {
      phase = controls.phase;
      resizeCamera();
      if (phase === "loading") {
        yaw = pitch = time = open = 0;
        drawingMix = 1;
        lastGreeting = -10;
        controls.override = null;
        lastScroll = window.scrollY;
      }
      if (phase === "launch" || phase === "skip") {
        entered = time;
      }
    }
    if (!controls.paused && lastScroll !== window.scrollY) {
      controls.override = null;
      lastScroll = window.scrollY;
    }
    const target =
      controls.override ?? (distance > 0 ? T.MathUtils.clamp(lastScroll / (distance * 0.78), 0, 1) : 0);
    if (!controls.paused) open = T.MathUtils.damp(open, target, controls.override === null ? 13 : 5.5, dt);
    else if (controls.override !== null) open = controls.override;
    const shot = viewport ? shotAt(time * 1000, viewport) : landing;
    const { wake, pan, closeup } = shot;
    if (viewport) frameShot(shot);
    const progress = pan * open;
    // The eyes lead each turn. On arrival the little courier dips, then the
    // larger robot answers. Skipping the opening goes straight to their rest pose.
    const visit = viewport ? -1 : time - entered + (phase === "skip" ? 4 : 0);
    fly(visit, progress);
    const free = 1 - smooth(0, 0.21, progress);
    const glance = (smooth(0.35, 0.72, visit) - smooth(2.34, 2.62, visit)) * free;
    const follow = (smooth(0.59, 1.51, visit) - smooth(2.4, 3.14, visit)) * free;
    const nod = (smooth(2.08, 2.33, visit) - smooth(2.33, 2.68, visit)) * free;
    const tap = time - lastGreeting;
    const hello = (smooth(0.11, 0.37, tap) - smooth(0.98, 1.4, tap)) * free;
    const hop =
      (smooth(0.13, 0.41, tap) -
        smooth(0.41, 0.91, tap) -
        0.21 * (smooth(0, 0.12, tap) - smooth(0.12, 0.21, tap))) *
      free;
    const happy = Math.max((smooth(1.61, 1.91, visit) - smooth(2.88, 3.36, visit)) * free, hello);
    for (const [i, corner] of smile.entries()) {
      const amount = smooth((i % 2) * 0.28, 0.72 + (i % 2) * 0.28, happy);
      corner.visible = amount > 0.01;
      corner.scale.setScalar(amount);
    }
    controls.landscape.current?.(time, smooth(0.14, 1, wake));
    breeze.value.set(
      time,
      -0.19 * (1 - smooth(0.64, 1, wake)) -
        0.076 * (1 - pan) +
        0.06 * Math.sin(pan * Math.PI * 3) +
        0.04 * Math.sin(progress * Math.PI * 2),
    );
    reflection.value = -2.7 + 5.4 * smooth(0.32, 0.98, wake);
    const powerUp = smooth(0.02, 0.38, wake);
    const edge = smooth(0.21, 0.86, wake);
    // A narrow pool of light picks out the rim and the ivy before the
    // wide daylight key arrives. Keep the interactive lighting unchanged.
    const dawn = edge * (1 - pan);
    fill.intensity = 0.08 + 0.41 * edge + 1.02 * pan + 0.14 * dawn;
    key.intensity = 0.48 * edge + 1.86 * pan + 0.61 * dawn;
    rim.position.x = 5 * pan + (-5 + 10 * wake) * (1 - pan);
    rim.position.z = -9 + 6 * pan;
    rim.intensity = 5.5 * edge - 3.8 * pan;
    bounce.intensity = 0.63 * edge + 0.38 * pan;
    for (const [material, color] of litParts)
      material.color.copy(color).multiplyScalar(0.23 * smooth(0.56, 0.94, wake) + 0.77 * pan);
    charge.forEach((cell, i) => {
      const start = 0.62 + 0.105 * i;
      cell.material.color
        .setHex(0xb3ff9f)
        .multiplyScalar(0.56 * smooth(start, start + 0.115, wake) + 0.44 * pan);
    });
    const depth = Math.round(progress * 1500) / 1500;
    if (depth !== lastDepth) {
      stage.style.setProperty("--unfold", depth);
      lastDepth = depth;
    }
    if (expanded !== open > 0.5) {
      expanded = open > 0.5;
      controls.setExpanded(expanded);
    }
    const unlock = smooth(0.03, 0.53, progress);
    const lift = smooth(0.19, 0.86, progress);
    const spread = smooth(0.32, 0.94, progress);
    const power = smooth(0.57, 0.98, progress);
    // The drive and its 53 rotating segments sit behind the sealed visor.
    brain.visible = progress > 0.01;
    core.visible = progress > 0.14;
    guides.visible = progress > 0.28;
    guideMaterial.opacity = 0.82 * smooth(0.28, 0.82, progress);
    for (const { g, travel, center } of modules) {
      if (g === brain) continue;
      const side = Math.sign(travel.x);
      const isEar = side && travel.y > 0;
      const amount = g === head ? lift : g === hull ? spread : isEar ? unlock : smooth(0.09, 0.77, progress);
      g.position.copy(center).addScaledVector(travel, amount);
      if (g === head) {
        g.rotation.x = -0.09 * lift + 0.052 * nod;
        g.rotation.z = -0.049 * follow + 0.065 * hello;
      }
      if (g === hull) g.rotation.x = 0.17 * spread;
      if (side) {
        g.rotation.y = side * (isEar ? 0.52 : -0.4) * amount;
        g.rotation.z = side * (isEar ? 0.13 : -0.16) * amount;
        if (!isEar) {
          g.rotation.z += side * (0.16 * hop + 0.09 * nod);
          if (side === 1) {
            g.rotation.z += hello * (0.8 + 0.26 * Math.sin(tap * 17));
            g.position.x += hello * 0.75;
            g.position.y += hello * 0.99;
          }
        }
      }
    }
    // Start face-on, then track out and arc around the shell. On scroll
    // the shoulder pods clear the head before the drive moves forward.
    const arc = Math.sin(progress * Math.PI);
    const turn = -0.49 + 0.96 * progress - 0.45 * arc;
    const magnify = 1.11 - 0.365 * smooth(0, 0.9, progress) - 0.058 * hello;
    bot.scale.setScalar(T.MathUtils.lerp(closeup, magnify, pan));
    bot.rotation.set(
      pitch +
        pan * (0.17 - 0.28 * progress + 0.035 * Math.sin(time)) +
        0.18 * arc -
        0.34 * follow +
        0.155 * nod -
        0.07 * hop,
      yaw +
        pan * (turn + 0.11 * Math.sin(time * 0.72)) +
        (1 - pan) * (0.14 * (1 - wake) - 0.055) -
        0.26 * Math.sin(pan * Math.PI) -
        0.22 * follow +
        0.34 * hello,
      pan * (0.085 - 0.14 * progress + 0.035 * Math.cos(time)) - 0.1 * arc - 0.115 * follow + 0.063 * hello,
    );
    bot.position.x = 0.21 * follow - 0.147 * hello;
    bot.position.y =
      0.232 * hop -
      0.112 * nod +
      pan * (0.115 * Math.sin(time * 1.6) - 0.13 * progress) -
      0.16 * arc -
      (1 - pan) * closeup * 0.58;
    look.value.set(0.145 * Math.sin(bot.rotation.y), 0.46 * edge + 0.54 * pan);
    const shine = power * (0.86 + 0.14 * Math.sin(time * 3));
    pulse.material.opacity = shine;
    spark.scale.setScalar(0.85 + 0.22 * shine);
    core.position.z = 1.26 + 0.45 * power;
    rings.forEach((ring, i) => {
      ring.rotation.z = (i % 2 ? -1 : 1) * (time * 0.48 + progress * (1 + i * 0.52));
      ring.position.z = (3 - i) * 0.055 * power;
    });
    const blink = 1 - 0.92 * smooth(0.987, 1, Math.cos(time * 1.3 + 2));
    eyes.forEach((eye, i) => {
      const rise = smooth(0.24 + i * 0.04, 0.57 + i * 0.04, wake);
      eye.material.color.setHex(0xffc058).multiplyScalar(powerUp);
      eye.scale.x = 0.03 + powerUp * (1.62 - 0.65 * rise);
      eye.position.x = pupils[i].x - 0.134 * glance;
      eye.position.y = pupils[i].y + 0.149 * glance + 0.048 * happy;
      eyeLights[i].position.x = eye.position.x;
      eyeLights[i].position.y = eye.position.y;
      eye.scale.y = (0.047 + 0.953 * rise) * blink * (1 - 0.26 * nod - 0.19 * hop);
      eyeLights[i].scale.set(2.1 - rise, 0.23 + rise * 1.3, 1).multiplyScalar(0.74 + 0.26 * pan);
      eyeLights[i].material.opacity = powerUp * (0.73 - 0.25 * rise - 0.28 * pan) * blink;
    });
    jets.forEach((m, i) => {
      m.scale.y = (0.84 + 0.27 * Math.sin(time * 18 + i) + (i % 3 === 1 ? 0.56 : 0)) * (1 - 0.7 * spread);
      if (i >= 3) m.scale.y *= 1 - 0.65 * hello;
      m.position.y = -0.95 - 0.25 * m.scale.y;
    });
    // Scroll drives a single, reversible wipe across the whole scene. A
    // reader can bring the color model back while keeping the notes in view.
    if (progress < 0.02 && !controls.drawing) controls.resetDrawing();
    drawingMix = controls.paused
      ? Number(controls.drawing)
      : T.MathUtils.clamp(drawingMix + (controls.drawing ? 1 : -1) * dt * 1.75, 0, 1);
    const trace = drawingMix * T.MathUtils.clamp((depth - 0.06) / 0.79, 0, 1);
    if (trace > 0 && !viewport) {
      drawing ??= makeDrawing(renderer);
      for (const sprite of glows) sprite.visible = false;
      drawing.render(scene, camera, trace, displayWidth, sheetRect);
      for (const sprite of glows) sprite.visible = true;
    } else {
      renderer.render(scene, camera);
    }
    if (expanded) annotate();
    canvas.style.opacity = 1;
  }
  // BootScreen paints every opening pose. The interactive animation loop
  // takes over on launch, so a slow frame can't get overtaken by a timeout.
  controls.shot.paint = (ms) => {
    time = ms / 1000;
    draw();
  };
  function loop(now) {
    if (!visible) return;
    if (!controls.paused && now - last >= 15) {
      const dt = Math.min(0.08, (now - last) / 1000);
      time += dt;
      last = now;
      draw(dt);
    }
    frame = requestAnimationFrame(loop);
  }
  let onScreen = false;
  function sync() {
    visible =
      !viewport && onScreen && document.documentElement.dataset.overlay !== "open" && !controls.paused;
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(loop);
  }
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    sync();
  });
  window.addEventListener("overlaychange", sync);
  io.observe(canvas);
  const resize = new ResizeObserver(() => {
    resizeCamera();
    distance = scrollRange();
    if (!visible && !viewport) draw();
  });
  resize.observe(canvas);
  resize.observe(stage);
  controls.draw = () => {
    // The reveal keeps the full-screen buffer and the same clock.
    if (phase === "loading" && controls.phase === "reveal") {
      phase = controls.phase;
      return;
    }
    draw();
    last = performance.now();
    sync();
  };
  const greet = () => {
    if (!controls.paused && !viewport && open < 0.03 && time - lastGreeting > 1.4) lastGreeting = time;
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, 0];
  };
  canvas.onpointerup = () => {
    if (drag && drag[2] < 5) greet();
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (!drag) return;
    yaw += (e.clientX - drag[0]) * 0.012;
    pitch += (e.clientY - drag[1]) * 0.012;
    drag = [e.clientX, e.clientY, drag[2] + Math.hypot(e.movementX, e.movementY)];
    draw();
  };
  canvas.ondblclick = () => {
    yaw = pitch = 0;
    draw();
  };
  canvas.onkeydown = (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const step = Math.PI / 12;
    if (event.key === "ArrowLeft") yaw -= step;
    else if (event.key === "ArrowRight") yaw += step;
    else if (event.key === "ArrowUp") pitch -= step;
    else if (event.key === "ArrowDown") pitch += step;
    else if (event.key === "Enter" || event.key === " ") greet();
    else if (event.key === "Home") yaw = pitch = 0;
    else return;
    event.preventDefault();
    draw();
  };
  return () => {
    window.removeEventListener("overlaychange", sync);
    controls.shot.paint = null;
    cancelAnimationFrame(frame);
    io.disconnect();
    resize.disconnect();
    canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = null;
    canvas.ondblclick = canvas.onkeydown = canvas.onpointerup = null;
    scene.traverse((obj) => {
      obj.geometry?.dispose();
      obj.material?.dispose();
    });
    map.dispose();
    horizon.dispose();
    decal.dispose();
    drawing?.dispose();
    renderer.dispose();
    stage.style.removeProperty("--unfold");
    controls.draw = null;
  };
}

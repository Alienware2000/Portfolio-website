import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";

// The plants belong to the individual pieces of the shell. Bake the leaves,
// stems and flowers of each piece into one mesh, with flexible leaf tips.
const vec = (p) => new Vector3(...p);
const herbs = [0x298059, 0x51a344, 0x93c942, 0x237752, 0x65b54a, 0xb8d952, 0x35885d];
const front = [0, 0.1, 1];
const top = [0, 1, 0.38];

function plant(parent, breeze) {
  const xyz = [],
    rgb = [],
    flex = [],
    faces = [];
  function vertex(p, color, weight = 0) {
    xyz.push(p.x, p.y, p.z);
    rgb.push(color.r, color.g, color.b);
    return flex.push(weight) - 1;
  }
  function addGeometry(geo, color, weight = 0) {
    const offset = flex.length;
    const p = new Vector3();
    const pigment = new Color(color);
    for (let i = 0; i < geo.attributes.position.count; i++) {
      vertex(p.fromBufferAttribute(geo.attributes.position, i), pigment, weight);
    }
    for (const id of geo.index.array) faces.push(offset + id);
    geo.dispose();
  }
  function stem(points, r = 0.022, color = 0x46753c) {
    const path = new CatmullRomCurve3(points.map(vec));
    addGeometry(new TubeGeometry(path, points.length * 4, r, 6, false), color);
  }
  // Fold the blade along a pale midrib. The sides have slightly different
  // curvature so that the direction of the sunlight is visible as it turns.
  function leaf(start, end, width, tone, normal = front, solar = false) {
    const a = vec(start),
      b = vec(end),
      axis = b.clone().sub(a);
    const cross = vec(normal).cross(axis).normalize();
    const up = axis.clone().cross(cross).normalize();
    const base = new Color(solar ? 0x0d726a : herbs[tone % herbs.length]);
    const vein = new Color(solar ? 0xffd679 : 0xdaf26c);
    const shape = solar
      ? [0.065, 0.52, 0.86, 1, 0.95, 0.76, 0.51, 0.28, 0.008]
      : [0.045, 0.65, 0.91, 1, 0.91, 0.74, 0.54, 0.3, 0.01];
    let prev;
    shape.forEach((r, i) => {
      const f = i / (shape.length - 1),
        arc = Math.sin(f * Math.PI);
      const w = width * r;
      const mid = a
        .clone()
        .addScaledVector(axis, f)
        .addScaledVector(up, arc * width * 0.56)
        .addScaledVector(cross, arc * width * (tone % 2 === 0 ? 0.19 : -0.14));
      const row = [];
      const data = solar ? [-1, -0.89, -0.1, -0.03, 0.03, 0.1, 0.89, 1] : [-1, -0.1, -0.029, 0.029, 0.1, 1];
      data.forEach((x) => {
        const p = mid
          .clone()
          .addScaledVector(cross, x * w)
          .addScaledVector(up, -w * Math.abs(x) * (x > 0 ? 0.41 : 0.23));
        const highlight = Math.abs(x) < 0.06 ? (solar ? 1 : 0.48) : solar && Math.abs(x) > 0.93 ? 0.78 : 0;
        const pigment = base
          .clone()
          .multiplyScalar((x > 0 ? 1.1 : 0.73) * (0.72 + f * 0.6))
          .lerp(vein, highlight);
        if (solar && i % 2 === 0 && Math.abs(x) > 0.06) pigment.lerp(vein, 0.12);
        row.push(vertex(p, pigment, f * f * (solar ? 2.2 : 1)));
      });
      if (prev)
        for (let j = 1; j < row.length; j++) {
          faces.push(prev[j - 1], row[j - 1], prev[j], prev[j], row[j - 1], row[j]);
        }
      prev = row;
    });
  }
  function flower(center, size, normal = front) {
    const z = vec(normal).normalize();
    const x = vec([0, 1, 0]).cross(z).normalize(),
      y = z.clone().cross(x);
    const a = vec(center);
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3 + 0.33;
      const along = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t));
      const p = a.clone().addScaledVector(along, size * 0.59);
      const petal = new SphereGeometry(size * 0.435, 7, 5);
      petal.translate(p.x, p.y, p.z);
      addGeometry(petal, 0xfff8cf);
    }
    const centerPoint = a.clone().addScaledVector(z, size * 0.33);
    addGeometry(new SphereGeometry(size * 0.45, 9, 6).translate(...centerPoint.toArray()), 0xffba29);
  }
  function finish() {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(xyz, 3));
    geometry.setAttribute("color", new Float32BufferAttribute(rgb, 3));
    geometry.setAttribute("flexibility", new Float32BufferAttribute(flex, 1));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    const material = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.76 });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = breeze;
      shader.vertexShader =
        "uniform vec2 breeze; attribute float flexibility;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
        float flutter = sin(breeze.x * 2.2 + position.x * 3.1 + position.y * 1.7);
        transformed.y += flexibility * (.023 * flutter + breeze.y);
        transformed.x += flexibility * .011 * sin(breeze.x * 1.6 + position.y * 2.);
        transformed.z += flexibility * .009 * flutter;`,
        );
    };
    parent.add(new Mesh(geometry, material));
  }
  return { stem, leaf, flower, finish };
}

export function dressCanopy(head, breeze) {
  const { stem, leaf, flower, finish } = plant(head, breeze);
  // One strand crosses the crown and hangs over the left corner of the visor.
  const a = [-0.45, 1.88, -0.55],
    b = [-0.65, 1.898, 0.12],
    c = [-0.91, 1.88, 0.65],
    d = [-1.26, 1.854, 0.93],
    e = [-1.49, 1.66, 1.21],
    f = [-1.45, 1.38, 1.4],
    g = [-1.24, 1.24, 1.51],
    h = [-1.15, 1.01, 1.535],
    i = [-1.29, 0.78, 1.535],
    j = [-1.33, 0.55, 1.52];
  stem([a, b, c, d, e, f, g, h, i, j, [-1.23, 0.41, 1.55]], 0.024);
  stem([d, [-1.58, 1.77, 0.9], [-1.78, 1.57, 0.76], [-1.87, 1.31, 0.74]], 0.02);
  leaf(a, [-1.02, 2.04, -0.68], 0.206, 1, top);
  leaf(b, [-0.25, 2.055, 0.56], 0.205, 2, top);
  leaf(b, [-1.24, 2.18, 0.29], 0.236, 4, [0, 1, 0.63]);
  leaf(c, [-1.55, 2.045, 0.49], 0.224, 0, top);
  leaf(c, [-0.63, 1.94, 1.12], 0.216, 1, [0, 1, 0.76]);
  leaf(d, [-1.86, 1.84, 1.02], 0.177, 4, [0, 0.76, 1]);
  leaf(d, [-1.01, 1.53, 1.44], 0.204, 5, [0, 0.7, 1]);
  leaf(e, [-1.855, 1.31, 1.28], 0.215, 0);
  leaf(f, [-1.68, 0.952, 1.46], 0.15, 2);
  leaf(g, [-0.866, 1.164, 1.581], 0.145, 1);
  leaf(g, [-1.036, 0.922, 1.594], 0.117, 5);
  leaf(h, [-1.5, 0.77, 1.544], 0.135, 3);
  leaf(i, [-1.025, 0.595, 1.565], 0.112, 4);
  leaf(j, [-1.465, 0.29, 1.515], 0.107, 2);
  leaf([-1.78, 1.57, 0.76], [-1.953, 1.189, 0.854], 0.169, 1, [-0.8, 0.2, 1]);
  flower([-1.34, 1.719, 1.345], 0.135, [0, 0.41, 1]);
  flower([-0.822, 2.045, 0.53], 0.1, [0.28, 1, 0.585]);
  // A finer runner from the antenna socket back across the curved shell.
  const k = [0.76, 1.928, -0.14],
    l = [0.51, 1.899, 0.304],
    m = [0.72, 1.894, 0.87],
    n = [0.64, 1.723, 1.219],
    o = [0.418, 1.571, 1.316],
    p = [0.16, 1.493, 1.391];
  stem([k, l, m, n, o, p, [-0.087, 1.549, 1.36], [-0.23, 1.674, 1.26]], 0.018);
  leaf([-0.178, 1.638, 1.29], [-0.49, 1.71, 1.277], 0.102, 2, [0, 0.34, 1]);
  leaf(k, [0.408, 2.026, -0.442], 0.16, 2, top);
  leaf(l, [0.066, 1.967, 0.38], 0.153, 0, top);
  leaf(l, [0.858, 2.017, 0.592], 0.163, 4, top);
  leaf(m, [1.105, 1.782, 1.219], 0.18, 3, [0, 0.9, 0.9]);
  leaf(m, [0.342, 1.9, 1.08], 0.137, 2, top);
  leaf(n, [0.842, 1.405, 1.48], 0.112, 1, [0, 0.5, 1]);
  leaf(o, [0.362, 1.261, 1.565], 0.109, 4);
  leaf(p, [-0.047, 1.358, 1.543], 0.093, 2);
  flower([0.613, 1.775, 1.272], 0.083);
  // Two articulated solar leaves at the tip of the old antenna.
  const socket = [0.957, 2.412, -0.2];
  leaf(socket, [1.79, 2.96, -0.285], 0.236, 2, [0.2, 0.6, 1], true);
  leaf(socket, [0.335, 2.81, -0.27], 0.186, 1, [0.3, 0.32, 1], true);
  finish();
}

export function dressSide(ear, breeze) {
  const { stem, leaf, flower, finish } = plant(ear, breeze);
  const side = [1, 0.2, 0.6];
  const a = [1.944, 1.305, -0.595],
    b = [2.235, 1.213, -0.505],
    c = [2.31, 1.06, -0.35],
    d = [2.347, 0.82, -0.585],
    e = [2.331, 0.484, -0.738];
  stem([a, b, c, d, e, [2.308, 0.179, -0.71]], 0.024);
  leaf(a, [1.93, 1.66, -0.45], 0.142, 1, [0.75, 0.22, 1]);
  leaf(a, [2.17, 1.422, -0.99], 0.206, 2, side);
  leaf(b, [2.373, 1.215, -0.064], 0.16, 4, side);
  leaf(c, [2.469, 0.927, -0.842], 0.167, 0, side);
  leaf(d, [2.462, 0.53, -0.43], 0.128, 5, side);
  leaf(e, [2.414, 0.205, -0.94], 0.1, 1, side);
  flower([2.331, 1.138, -0.412], 0.1, side);
  finish();
}

export function dressCuff(hand, breeze) {
  const { stem, leaf, finish } = plant(hand, breeze);
  const a = [-0.219, 0.545, 0.39],
    b = [-0.276, 0.385, 0.618],
    c = [-0.107, 0.219, 0.641],
    d = [0.125, 0.25, 0.639];
  stem([[-0.18, 0.536, -0.28], a, b, c, d, [0.343, 0.34, 0.607]], 0.015);
  leaf(a, [-0.523, 0.637, 0.543], 0.12, 4, [0, 1, 1]);
  leaf(b, [-0.499, 0.189, 0.651], 0.095, 0);
  leaf(c, [-0.174, -0.037, 0.677], 0.106, 1);
  leaf(d, [0.331, 0.097, 0.678], 0.09, 2);
  finish();
}

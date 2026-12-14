import * as T from "three";

// A twin-rotor nursery drone. The payload is suspended from the airframe
// so that its pendulum motion can lag a change of heading.
export function nurseryDrone(scene, box) {
  const craft = new T.Group();
  const cargo = new T.Group();
  const rotors = [],
    lights = [];
  scene.add(craft);
  const enamel = 0xfff5d7,
    amber = 0xffb93d,
    sea = 0x158b81,
    ink = 0x153649;
  function shape(group, geo, color, x, y, z) {
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.44 }));
    group.add(mesh);
    mesh.position.set(x, y, z);
    return mesh;
  }
  const cylinder = (group, x, y, z, top, base, h, color) =>
    shape(group, new T.CylinderGeometry(top, base, h, 20), color, x, y, z);
  box(craft, amber, 0, 0.15, 0, 1.26, 0.82, 0.88, 0.32);
  box(craft, enamel, 0, 0.19, 0.17, 1.21, 0.77, 0.76, 0.28);
  box(craft, ink, 0, 0.18, 0.49, 1.09, 0.606, 0.34, 0.23);
  box(craft, 0x0c2333, 0, 0.18, 0.6, 0.995, 0.53, 0.194, 0.178);
  box(craft, sea, 0, 0.56, 0, 0.5, 0.085, 0.465);
  box(craft, 0xffda75, 0, 0.648, 0, 0.176, 0.109, 0.176, 0.038, true);
  box(craft, ink, 0, -0.285, 0, 0.685, 0.145, 0.63);
  for (const side of [-1, 1]) {
    lights.push(box(craft, 0x8dffdd, 0.215 * side, 0.192, 0.704, 0.098, 0.26, 0.047, 0.023, true));
    const axle = 0.963 * side;
    box(craft, ink, side * 0.695, 0.18, 0, 0.51, 0.117, 0.196);
    cylinder(craft, axle, 0.256, 0, 0.154, 0.121, 0.276, sea);
    cylinder(craft, axle, 0.412, 0, 0.16, 0.16, 0.052, amber);
    const rotor = new T.Group();
    rotor.position.set(axle, 0.5, 0);
    craft.add(rotor);
    rotors.push(rotor);
    const rim = shape(craft, new T.TorusGeometry(0.469, 0.038, 5, 32), ink, axle, 0.48, 0);
    rim.rotation.x = Math.PI / 2;
    cylinder(craft, axle, 0.51, 0, 0.071, 0.114, 0.105, enamel);
    box(rotor, 0x40637b, 0, 0, 0, 0.88, 0.032, 0.101, 0.018);
    // Two thin supporting cables keep the seedling clear of the fans.
    const wire = cylinder(cargo, 0.297 * side, -0.425, -0.016, 0.021, 0.021, 0.901, ink);
    wire.rotation.z = -0.23 * side;
  }
  craft.add(cargo);
  cargo.position.y = -0.263;
  cylinder(cargo, 0, -0.99, 0, 0.303, 0.227, 0.372, 0xcd6a38);
  cylinder(cargo, 0, -0.825, 0, 0.335, 0.335, 0.125, 0xffab58);
  cylinder(cargo, 0, -0.765, 0, 0.27, 0.27, 0.04, 0x5d432c);
  cylinder(cargo, 0, -0.611, 0.055, 0.029, 0.031, 0.32, 0x387446);
  for (const side of [-1, 1]) {
    const leaf = shape(
      cargo,
      new T.SphereGeometry(1, 10, 7),
      side < 0 ? 0x4b9c42 : 0x8ac83f,
      0.156 * side,
      -0.46 + 0.047 * side,
      0.118,
    );
    leaf.scale.set(0.26, 0.094, 0.11);
    leaf.rotation.z = side * 0.55;
  }

  // The drone climbs out from behind the shoulder, brakes, dips in
  // acknowledgement, then settles. It retreats when the robot opens.
  return function fly(time, progress) {
    const ease = (a, b) => T.MathUtils.smoothstep(time, a, b);
    const approach = ease(0.06, 1.52);
    const depart = T.MathUtils.smoothstep(progress, 0.012, 0.315);
    const visible = approach * (1 - depart);
    craft.visible = visible > 0.003;
    if (!craft.visible) return;
    const lift = ease(0.29, 1.65);
    const braking = ease(0.67, 1.35) - ease(1.35, 1.84);
    const nod = ease(1.81, 2.08) - ease(2.08, 2.5);
    const t = time - 1.6;
    const bob = Math.sin(t * 2.64);
    craft.scale.setScalar((0.235 + 0.255 * approach) * (1 - depart * 0.72));
    craft.position.set(
      -1.26 - 1.586 * ease(0, 0.94) + 0.84 * depart - 0.135 * braking + 0.085 * Math.sin(t * 1.7),
      -0.54 + lift * 3.219 + 0.11 * bob + 0.133 * braking - 0.139 * nod + depart * 0.65,
      -3.5 + 4.45 * visible,
    );
    craft.rotation.set(
      0.2 + 0.19 * nod - 0.28 * (1 - lift) + 0.038 * bob,
      0.46 - 0.86 * (1 - ease(0.7, 1.46)) + 0.18 * Math.sin(t * 1.34) - 0.44 * depart,
      0.15 * (1 - approach) - 0.24 * braking - 0.075 * bob - 0.062 * nod - 0.27 * depart,
    );
    cargo.rotation.z =
      0.24 * Math.sin(t * 4.1) * Math.exp(-Math.max(0, t) * 1.98) + 0.053 * Math.sin(t * 2.28);
    cargo.rotation.x = -0.19 + 0.06 * Math.cos(t * 2.4);
    for (const [i, rotor] of rotors.entries()) {
      rotor.rotation.y = time * 24 * (i ? 1 : -1);
      lights[i].scale.y = 1 - 0.9 * (ease(1.935, 2.032) - ease(2.032, 2.142));
    }
  };
}

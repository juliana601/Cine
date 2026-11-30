import { BufferAttribute, PlaneGeometry } from "three";

// Each header pinch has its own spacing, depth and bias in the hanging cloth.
function headerPleats(side, count) {
  let seed = side < 0 ? 2389 : 7513;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  let rail = -0.035;
  const pleats = [];
  while (rail < 1.08) {
    const span = (0.69 + random() * 0.64) / count;
    pleats.push({
      rail, span, width: span * (0.20 + 0.17 * random()),
      depth: 0.19 + random() * 0.18, lean: (random() - 0.5) * span,
      split: 0.23 + random() * 0.53, phase: random() * Math.PI * 2,
    });
    rail += span;
  }
  return pleats;
}

function profile(u, drop, side, pleats, opening) {
  // The lower folds drift across their suspension points. The smaller ridge
  // beside a pinch can disappear halfway down instead of reaching the hem.
  const hangingArc = Math.sin(Math.PI * drop * 0.87);
  const bow = 0.085 * hangingArc * Math.sin(5.7 * u + side)
    - drop ** 1.7 * (0.105 + 0.052 * Math.cos(4 * u + side))
    + opening * drop * 0.105 * (1 - u);
  let depth = 0;
  for (const pleat of pleats) {
    const center = pleat.rail + bow + pleat.lean * 1.65 * drop ** 1.6
      + 0.012 * drop * Math.sin(5 * drop + pleat.phase);
    const offset = (u - center) / pleat.width;
    if (Math.abs(offset) > 4.5) continue;
    const broad = Math.exp(-offset * offset * (0.94 - 0.29 * drop));
    const pocket = Math.exp(-((offset - 1.1) ** 2) * 3);
    const branch = offset + 1.7 * (drop - pleat.split);
    const tuck = Math.exp(-branch * branch * 6 - ((drop - pleat.split) ** 2) * 9);
    const fullness = 0.78 + 0.29 * Math.sin(pleat.phase + 3.6 * drop);
    depth += fullness * pleat.depth * (broad - 0.41 * pocket + 0.38 * tuck);
  }
  return depth;
}

export function createCurtainGeometry(side, narrow) {
  const geometry = new PlaneGeometry(1, 1, narrow ? 136 : 216, 52);
  const pleats = headerPleats(side, narrow ? 6 : 12);
  const uv = geometry.attributes.uv;
  const positions = [];
  const normals = [];
  for (const opening of [0, 1 / 3, 2 / 3, 1]) {
    const data = new Float32Array(uv.count * 3);
    for (let i = 0; i < uv.count; i++) {
      const u = side === 1 ? uv.getX(i) : 1 - uv.getX(i);
      const drop = 1 - uv.getY(i);
      // The heading travels along the rail first. The hem hangs behind it,
      // particularly during the middle of the pull, without bouncing back.
      const hemLag = drop ** 1.45 * (0.23 + 0.28 * (1 - opening));
      const edge = -0.023 + opening * (0.93 - hemLag);
      const tension = opening * Math.sin(Math.PI * drop) * (1 - u);
      const x = edge + (1.15 - edge) * u + 0.049 * tension;
      const fold = profile(u, drop, side, pleats, opening);
      const sag = 0.065 * Math.sin(u * 10.4 + side) * drop;
      const y = 7.65 * (0.5 - drop) + sag + (fold * 0.27 + 0.09 * tension) * drop;
      const z = (fold * (1 + 0.24 * opening) + 0.08 * Math.sin(8 * u + 2 * drop + side))
        * (narrow ? 0.63 : 1) + 0.14 * side;
      data.set([side * x, y, z], i * 3);
    }
    const attribute = new BufferAttribute(data, 3);
    geometry.setAttribute("position", attribute);
    geometry.computeVertexNormals();
    positions.push(attribute);
    normals.push(geometry.attributes.normal.clone());
  }
  geometry.setAttribute("position", positions.shift());
  geometry.setAttribute("normal", normals.shift());
  geometry.morphAttributes.position = positions;
  geometry.morphAttributes.normal = normals;
  return geometry;
}

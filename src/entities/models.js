import * as THREE from 'three';
import { createMobModel } from './modelLoader.js';

const materialCache = new Map();
const geometryCache = new Map();

function material(color) {
  let mat = materialCache.get(color);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ color, fog: true });
    materialCache.set(color, mat);
  }
  return mat;
}

function geometry(w, h, d) {
  const key = `${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`;
  let geo = geometryCache.get(key);
  if (!geo) {
    geo = new THREE.BoxGeometry(w, h, d);
    geometryCache.set(key, geo);
  }
  return geo;
}

function box(parent, w, h, d, color, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry(w, h, d), material(color));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function leg(parent, x, y, z, w, h, d, color) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  box(pivot, w, h, d, color, 0, -h / 2, 0);
  parent.add(pivot);
  return pivot;
}

function quadruped({
  bodyColor, headColor, legColor = bodyColor, bodySize, legHeight, headSize,
  bodyY, headZ, snout, ears, tail, mane, extra,
}) {
  const group = new THREE.Group();
  const [bw, bh, bd] = bodySize;
  const [hw, hh, hd] = headSize;
  box(group, bw, bh, bd, bodyColor, 0, bodyY, 0);
  const head = new THREE.Group();
  head.position.set(0, bodyY + bh / 2 + hh * 0.15, headZ);
  box(head, hw, hh, hd, headColor);
  if (snout) box(head, snout[0], snout[1], snout[2], snout[3], 0, -hh * 0.18, -hd * 0.62);
  if (ears) {
    box(head, 0.11, 0.22, 0.1, ears, -hw * 0.3, hh * 0.62, 0);
    box(head, 0.11, 0.22, 0.1, ears, hw * 0.3, hh * 0.62, 0);
  }
  group.add(head);
  const legs = [];
  const sx = bw * 0.34;
  const sz = bd * 0.34;
  for (const x of [-sx, sx]) {
    for (const z of [-sz, sz]) legs.push(leg(group, x, bodyY - bh / 2 + legHeight, z, 0.2, legHeight, 0.2, legColor));
  }
  if (tail) box(group, tail[0], tail[1], tail[2], tail[3], 0, bodyY + bh * 0.1, bd * 0.55);
  if (mane) box(group, 0.16, 0.3, bd * 0.5, mane, 0, bodyY + bh / 2, headZ * 0.4);
  extra?.(group, head, bodyY, bh);
  return { group, legs, head };
}

/** Shared hull for the two boat variants; models are centred on block origin. */
function boatModel(withChest = false) {
  const group = new THREE.Group();
  box(group, 1.2, 0.16, 1.8, 0x6b4325, 0, 0.2, 0);
  box(group, 1.0, 0.06, 1.5, 0x3f2a19, 0, 0.31, 0);
  for (const side of [-1, 1]) {
    box(group, 0.14, 0.34, 1.8, 0x8a5a31, side * 0.58, 0.38, 0);
    box(group, 1.2, 0.34, 0.14, 0x8a5a31, 0, 0.38, side * 0.84);
  }
  box(group, 0.9, 0.05, 0.12, 0xa06a3d, 0, 0.48, -0.62);
  if (withChest) {
    box(group, 0.66, 0.44, 0.6, 0x7a542c, 0, 0.57, 0.2);
    box(group, 0.7, 0.1, 0.64, 0x9a7040, 0, 0.82, 0.2);
    box(group, 0.16, 0.12, 0.06, 0xd4c07a, 0, 0.62, -0.12);
  }
  return { group, legs: [], head: null };
}

const builders = {
  cow() {
    return quadruped({
      bodyColor: 0x5a3b25, headColor: 0x6b4a2f, legColor: 0x4b3220,
      bodySize: [0.9, 0.78, 1.4], legHeight: 0.5, headSize: [0.55, 0.55, 0.55],
      bodyY: 0.92, headZ: -0.92,
      snout: [0.36, 0.26, 0.22, 0xd9c4b0], ears: 0x6b4a2f, tail: [0.09, 0.55, 0.09, 0x4b3220],
      extra(group, head, bodyY, bh) {
        box(group, 0.55, 0.5, 0.55, 0xe8e0d0, 0.16, bodyY + 0.12, 0.18);
        box(group, 0.36, 0.34, 0.4, 0xe8e0d0, -0.2, bodyY - 0.15, -0.28);
        box(head, 0.08, 0.12, 0.08, 0xe8e0d0, -0.18, 0.3, 0);
        box(head, 0.08, 0.12, 0.08, 0xe8e0d0, 0.18, 0.3, 0);
      },
    });
  },
  pig() {
    return quadruped({
      bodyColor: 0xe89aa8, headColor: 0xf0aab8, legColor: 0xd88a98,
      bodySize: [0.78, 0.6, 1.05], legHeight: 0.34, headSize: [0.5, 0.5, 0.5],
      bodyY: 0.65, headZ: -0.7,
      snout: [0.24, 0.2, 0.18, 0xd97f92], ears: 0xe89aa8, tail: [0.08, 0.08, 0.08, 0xd88a98],
    });
  },
  nether_pig() {
    const model = quadruped({
      bodyColor: 0x7a1e1e, headColor: 0x942727, legColor: 0x5c1414,
      bodySize: [0.86, 0.66, 1.12], legHeight: 0.36, headSize: [0.54, 0.52, 0.54],
      bodyY: 0.68, headZ: -0.76,
      snout: [0.28, 0.22, 0.2, 0x4a1010], ears: 0x942727, tail: [0.08, 0.12, 0.08, 0x5c1414],
      extra(group, head, bodyY, bh) {
        box(head, 0.1, 0.09, 0.03, 0xffb02e, -0.16, 0.08, -0.28);
        box(head, 0.1, 0.09, 0.03, 0xffb02e, 0.16, 0.08, -0.28);
        for (let i = -1; i <= 1; i++) {
          box(group, 0.09, 0.22, 0.09, 0xff6a1e, 0, bodyY + bh / 2 + 0.08, i * 0.28);
        }
      },
    });
    return model;
  },
  sheep() {
    const model = quadruped({
      bodyColor: 0xf2f0e6, headColor: 0xd8cab4, legColor: 0xc8bca8,
      bodySize: [0.95, 0.8, 1.15], legHeight: 0.42, headSize: [0.44, 0.46, 0.46],
      bodyY: 0.9, headZ: -0.66, ears: 0xd8cab4, tail: [0.12, 0.16, 0.12, 0xf2f0e6],
    });
    // Fluffy outline: a few extra wool lumps.
    box(model.group, 0.5, 0.34, 0.7, 0xf8f6ee, -0.3, 1.24, 0.16);
    box(model.group, 0.5, 0.34, 0.7, 0xf8f6ee, 0.3, 1.24, -0.16);
    return model;
  },
  chicken() {
    const group = new THREE.Group();
    box(group, 0.42, 0.4, 0.5, 0xf4f0e8, 0, 0.55, 0.05);
    const head = new THREE.Group();
    head.position.set(0, 0.86, -0.2);
    box(head, 0.26, 0.26, 0.26, 0xf4f0e8);
    box(head, 0.12, 0.1, 0.14, 0xe8a92a, 0, -0.02, -0.2);
    box(head, 0.08, 0.14, 0.08, 0xd23a2e, 0, 0.18, 0);
    box(head, 0.06, 0.1, 0.05, 0xd23a2e, 0, -0.1, -0.12);
    group.add(head);
    const wings = [];
    const left = box(group, 0.08, 0.3, 0.4, 0xe8e0d4, -0.25, 0.62, 0.02);
    const right = box(group, 0.08, 0.3, 0.4, 0xe8e0d4, 0.25, 0.62, 0.02);
    wings.push(left, right);
    const legs = [];
    legs.push(leg(group, -0.1, 0.37, 0.05, 0.06, 0.34, 0.06, 0xe8a92a));
    legs.push(leg(group, 0.1, 0.37, 0.05, 0.06, 0.34, 0.06, 0xe8a92a));
    return { group, legs, wings, head };
  },
  rabbit() {
    const model = quadruped({
      bodyColor: 0xd8cbb8, headColor: 0xe4d8c6, legColor: 0xc4b6a2,
      bodySize: [0.36, 0.34, 0.5], legHeight: 0.16, headSize: [0.3, 0.3, 0.3],
      bodyY: 0.34, headZ: -0.32, tail: [0.1, 0.1, 0.1, 0xf4efe6],
    });
    box(model.head, 0.08, 0.42, 0.06, 0xd8cbb8, -0.08, 0.3, 0.02);
    box(model.head, 0.08, 0.42, 0.06, 0xd8cbb8, 0.08, 0.3, 0.02);
    return model;
  },
  horse() {
    const model = quadruped({
      bodyColor: 0x7a4b2a, headColor: 0x87552f, legColor: 0x5c3820,
      bodySize: [0.85, 0.8, 1.55], legHeight: 0.72, headSize: [0.46, 0.52, 0.95],
      bodyY: 1.12, headZ: -1.02, mane: 0x2e1d12,
      tail: [0.12, 0.6, 0.12, 0x2e1d12],
    });
    box(model.group, 0.32, 0.4, 0.7, 0x7a4b2a, 0, 1.55, -0.6);
    box(model.head, 0.3, 0.22, 0.3, 0x2e1d12, 0, 0.28, 0.1);
    return model;
  },
  camel() {
    const model = quadruped({
      bodyColor: 0xc9a15f, headColor: 0xd4ac6b, legColor: 0xb08a4c,
      bodySize: [0.95, 0.85, 1.75], legHeight: 0.9, headSize: [0.48, 0.5, 0.85],
      bodyY: 1.35, headZ: -1.12,
      tail: [0.1, 0.45, 0.1, 0xb08a4c],
    });
    box(model.group, 0.6, 0.42, 0.8, 0xc9a15f, 0, 1.9, 0.05);
    box(model.group, 0.34, 0.5, 0.65, 0xc9a15f, 0, 1.45, -0.75);
    return model;
  },
  wolf() {
    return quadruped({
      bodyColor: 0x8b8d94, headColor: 0x9a9ca3, legColor: 0x74767c,
      bodySize: [0.5, 0.42, 0.85], legHeight: 0.34, headSize: [0.36, 0.34, 0.42],
      bodyY: 0.56, headZ: -0.52, snout: [0.2, 0.16, 0.2, 0x6e7076],
      ears: 0x74767c, tail: [0.12, 0.16, 0.4, 0x8b8d94],
    });
  },
  fox() {
    return quadruped({
      bodyColor: 0xc96a28, headColor: 0xd8772f, legColor: 0x4a3324,
      bodySize: [0.42, 0.36, 0.72], legHeight: 0.28, headSize: [0.34, 0.3, 0.4],
      bodyY: 0.48, headZ: -0.45, snout: [0.16, 0.13, 0.18, 0xf4efe6],
      ears: 0xb85e22, tail: [0.2, 0.2, 0.45, 0xc96a28],
    });
  },
  bee() {
    const group = new THREE.Group();
    box(group, 0.34, 0.28, 0.46, 0xf2c22e, 0, 0.4, 0);
    box(group, 0.36, 0.29, 0.09, 0x2c2114, 0, 0.4, -0.1);
    box(group, 0.36, 0.29, 0.09, 0x2c2114, 0, 0.4, 0.13);
    box(group, 0.22, 0.22, 0.22, 0x2c2114, 0, 0.42, -0.3);
    box(group, 0.08, 0.08, 0.05, 0xf2c22e, 0, 0.42, -0.44);
    const wings = [];
    for (const x of [-0.24, 0.24]) {
      const wing = new THREE.Mesh(
        geometry(0.34, 0.03, 0.22),
        new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.55, fog: true }),
      );
      wing.position.set(x, 0.6, 0.02);
      group.add(wing);
      wings.push(wing);
    }
    return { group, legs: [], wings, head: null };
  },
  bird() {
    const group = new THREE.Group();
    box(group, 0.26, 0.26, 0.4, 0x4a8fd4, 0, 0.42, 0);
    box(group, 0.24, 0.24, 0.24, 0x5aa0e0, 0, 0.66, -0.22);
    box(group, 0.1, 0.08, 0.16, 0xe8a92a, 0, 0.64, -0.4);
    const wings = [];
    const left = box(group, 0.34, 0.05, 0.26, 0x3b78b8, -0.28, 0.46, -0.02);
    const right = box(group, 0.34, 0.05, 0.26, 0x3b78b8, 0.28, 0.46, -0.02);
    wings.push(left, right);
    const legs = [leg(group, -0.07, 0.3, 0.02, 0.05, 0.26, 0.05, 0xe8a92a), leg(group, 0.07, 0.3, 0.02, 0.05, 0.26, 0.05, 0xe8a92a)];
    return { group, legs, wings, head: null };
  },
  villager() {
    const group = new THREE.Group();
    const legs = [];
    legs.push(leg(group, -0.13, 0.72, 0, 0.18, 0.72, 0.21, 0x4a3b2a));
    legs.push(leg(group, 0.13, 0.72, 0, 0.18, 0.72, 0.21, 0x4a3b2a));
    // Long robe with a lighter apron and a belt sash.
    box(group, 0.58, 0.72, 0.34, 0x6a4a2c, 0, 1.06, 0);
    box(group, 0.34, 0.56, 0.36, 0x9b7a4b, 0, 0.98, -0.02);
    box(group, 0.6, 0.08, 0.36, 0x3f2f20, 0, 0.78, 0);
    box(group, 0.16, 0.5, 0.04, 0xb08a5c, 0, 1.05, -0.19);

    const head = new THREE.Group();
    head.position.set(0, 1.58, 0);
    box(head, 0.42, 0.42, 0.42, 0xc79a6b);
    // Large villager nose, heavy unibrow and a white beard.
    box(head, 0.13, 0.18, 0.16, 0xb08a5c, 0, -0.03, -0.27);
    box(head, 0.44, 0.08, 0.44, 0x3a2a1a, 0, 0.22, 0);
    box(head, 0.36, 0.2, 0.16, 0xe8e2d2, 0, -0.25, -0.14);
    box(head, 0.1, 0.07, 0.02, 0x2b211a, -0.11, 0.04, -0.22);
    box(head, 0.1, 0.07, 0.02, 0x2b211a, 0.11, 0.04, -0.22);
    box(head, 0.12, 0.05, 0.02, 0x5a3b24, -0.11, 0.11, -0.22);
    box(head, 0.12, 0.05, 0.02, 0x5a3b24, 0.11, 0.11, -0.22);
    box(head, 0.06, 0.06, 0.02, 0xf5f1e6, -0.11, 0.04, -0.235);
    box(head, 0.06, 0.06, 0.02, 0xf5f1e6, 0.11, 0.04, -0.235);
    group.add(head);

    const arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.37, 1.35, 0);
      box(arm, 0.16, 0.42, 0.2, 0x7a5a3a, 0, -0.2, 0);
      box(arm, 0.14, 0.16, 0.18, 0xc79a6b, 0, -0.48, 0);
      group.add(arm);
      arms.push(arm);
    }
    return { group, legs, arms, head };
  },
  iron_golem() {
    const group = new THREE.Group();
    const legs = [];
    legs.push(leg(group, -0.28, 0.95, 0, 0.34, 0.95, 0.36, 0x9aa09b));
    legs.push(leg(group, 0.28, 0.95, 0, 0.34, 0.95, 0.36, 0x9aa09b));
    box(group, 1.0, 0.9, 0.6, 0xb8beb8, 0, 1.55, 0);
    box(group, 0.72, 0.3, 0.5, 0xa8aea8, 0, 1.18, 0);
    const head = new THREE.Group();
    head.position.set(0, 2.18, 0);
    box(head, 0.46, 0.5, 0.46, 0xc2c8c0);
    box(head, 0.16, 0.2, 0.14, 0x8f958d, 0, -0.02, -0.3);
    box(head, 0.08, 0.06, 0.02, 0x373d3b, -0.11, 0.08, -0.24);
    box(head, 0.08, 0.06, 0.02, 0x373d3b, 0.11, 0.08, -0.24);
    group.add(head);
    box(group, 0.3, 1.3, 0.32, 0xadb3ad, -0.68, 1.4, 0);
    box(group, 0.3, 1.3, 0.32, 0xadb3ad, 0.68, 1.4, 0);
    // A few mossy vines to sell the "iron golem" look.
    box(group, 0.12, 0.5, 0.02, 0x4a7a3a, -0.2, 1.4, -0.31);
    box(group, 0.1, 0.3, 0.02, 0x4a7a3a, 0.25, 1.7, -0.31);
    return { group, legs, head };
  },
  zombie() {
    const group = new THREE.Group();
    const legs = [];
    legs.push(leg(group, -0.13, 0.72, 0, 0.2, 0.72, 0.22, 0x2c3d6b));
    legs.push(leg(group, 0.13, 0.72, 0, 0.2, 0.72, 0.22, 0x2c3d6b));
    box(group, 0.52, 0.72, 0.28, 0x2f8f6a, 0, 1.08, 0);
    const head = new THREE.Group();
    head.position.set(0, 1.6, 0);
    box(head, 0.44, 0.44, 0.44, 0x3f9a72);
    box(head, 0.08, 0.06, 0.02, 0x101010, -0.1, 0.06, -0.23);
    box(head, 0.08, 0.06, 0.02, 0x101010, 0.1, 0.06, -0.23);
    box(head, 0.22, 0.06, 0.02, 0x1a3a2a, 0, -0.12, -0.23);
    group.add(head);
    const arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.33, 1.48, -0.2);
      box(arm, 0.16, 0.62, 0.18, 0x2f8f6a, 0, -0.31, 0);
      group.add(arm);
      arms.push(arm);
    }
    return { group, legs, arms, head };
  },
  skeleton() {
    const group = new THREE.Group();
    const legs = [];
    legs.push(leg(group, -0.12, 0.74, 0, 0.1, 0.74, 0.1, 0xd8d8d0));
    legs.push(leg(group, 0.12, 0.74, 0, 0.1, 0.74, 0.1, 0xd8d8d0));
    box(group, 0.36, 0.66, 0.16, 0xd8d8d0, 0, 1.1, 0);
    box(group, 0.44, 0.1, 0.12, 0xc8c8c0, 0, 1.32, 0);
    const head = new THREE.Group();
    head.position.set(0, 1.62, 0);
    box(head, 0.36, 0.36, 0.36, 0xe4e4dc);
    box(head, 0.09, 0.09, 0.02, 0x1a1a1a, -0.09, 0.04, -0.19);
    box(head, 0.09, 0.09, 0.02, 0x1a1a1a, 0.09, 0.04, -0.19);
    group.add(head);
    const arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.28, 1.42, 0);
      box(arm, 0.08, 0.62, 0.08, 0xd8d8d0, 0, -0.31, 0);
      group.add(arm);
      arms.push(arm);
    }
    return { group, legs, arms, head };
  },
  spider() {
    const group = new THREE.Group();
    box(group, 0.8, 0.42, 0.7, 0x2a2224, 0, 0.6, 0.1);
    box(group, 0.42, 0.34, 0.4, 0x3a3034, 0, 0.6, -0.42);
    box(group, 0.08, 0.08, 0.04, 0xd23a2e, -0.1, 0.67, -0.63);
    box(group, 0.08, 0.08, 0.04, 0xd23a2e, 0.1, 0.67, -0.63);
    const legs = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.34, 0.5, -0.3 + i * 0.22);
        const segment = box(pivot, 0.06, 0.06, 0.7, 0x2a2224, side * 0.22, -0.1, 0.14);
        segment.rotation.y = side * (0.5 + i * 0.12);
        group.add(pivot);
        legs.push(pivot);
      }
    }
    return { group, legs, head: null };
  },
  creeper() {
    const group = new THREE.Group();
    const legs = [];
    legs.push(leg(group, -0.14, 0.4, 0, 0.22, 0.4, 0.22, 0x3a8f3a));
    legs.push(leg(group, 0.14, 0.4, 0, 0.22, 0.4, 0.22, 0x3a8f3a));
    legs.push(leg(group, -0.14, 0.4, 0.36, 0.22, 0.4, 0.22, 0x3a8f3a));
    legs.push(leg(group, 0.14, 0.4, 0.36, 0.22, 0.4, 0.22, 0x3a8f3a));
    box(group, 0.5, 0.85, 0.34, 0x3a9f3a, 0, 0.9, 0);
    const head = new THREE.Group();
    head.position.set(0, 1.55, 0);
    box(head, 0.46, 0.46, 0.46, 0x45aa45);
    box(head, 0.1, 0.1, 0.02, 0x101010, -0.1, 0.05, -0.24);
    box(head, 0.1, 0.1, 0.02, 0x101010, 0.1, 0.05, -0.24);
    box(head, 0.12, 0.2, 0.02, 0x101010, 0, -0.12, -0.24);
    group.add(head);
    return { group, legs, head };
  },
  enderman() {
    const group = new THREE.Group();
    const legs = [];
    legs.push(leg(group, -0.13, 1.35, 0, 0.13, 1.35, 0.13, 0x14121a));
    legs.push(leg(group, 0.13, 1.35, 0, 0.13, 1.35, 0.13, 0x14121a));
    box(group, 0.4, 0.8, 0.22, 0x14121a, 0, 1.75, 0);
    const head = new THREE.Group();
    head.position.set(0, 2.35, 0);
    box(head, 0.42, 0.42, 0.42, 0x1a1722);
    box(head, 0.28, 0.07, 0.02, 0xb74af0, 0, 0.06, -0.22);
    group.add(head);
    box(group, 0.1, 1.15, 0.1, 0x14121a, -0.3, 1.7, 0);
    box(group, 0.1, 1.15, 0.1, 0x14121a, 0.3, 1.7, 0);
    return { group, legs, head };
  },
  blaze() {
    const group = new THREE.Group();
    box(group, 0.42, 0.42, 0.42, 0xf2c22e, 0, 1.1, 0);
    box(group, 0.24, 0.24, 0.24, 0xffe36a, 0, 1.42, 0);
    const rods = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(0, 1.05, 0);
      const rod = box(pivot, 0.1, 0.5, 0.1, 0xf0a01c, Math.cos(angle) * 0.34, 0, Math.sin(angle) * 0.34);
      rod.rotation.z = angle;
      group.add(pivot);
      rods.push(pivot);
    }
    return { group, legs: [], rods, head: null };
  },
  ender_dragon() {
    const group = new THREE.Group();
    const legs = [];
    for (const side of [-1, 1]) {
      legs.push(leg(group, side * 0.55, 1.35, 0.35, 0.32, 1.35, 0.38, 0x171326));
      legs.push(leg(group, side * 0.45, 1.1, -0.85, 0.26, 1.1, 0.3, 0x171326));
    }
    box(group, 1.5, 0.9, 2.6, 0x211a33, 0, 1.9, 0.2);
    box(group, 1.1, 0.55, 1.2, 0x33254d, 0, 2.25, 0.6);
    // Segmented tail tapering away behind the body.
    for (let i = 0; i < 5; i++) {
      const scale = 1 - i * 0.14;
      box(group, 0.42 * scale, 0.42 * scale, 0.7, 0x2b2142, 0, 1.85, 1.55 + i * 0.55);
    }

    const head = new THREE.Group();
    head.position.set(0, 2.2, -1.55);
    box(head, 0.8, 0.6, 1.0, 0x2b2142);
    box(head, 0.55, 0.22, 0.7, 0x171326, 0, -0.1, -0.75);
    box(head, 0.12, 0.1, 0.04, 0xff4fd8, -0.25, 0.12, -0.52);
    box(head, 0.12, 0.1, 0.04, 0xff4fd8, 0.25, 0.12, -0.52);
    box(head, 0.12, 0.5, 0.12, 0x6f4aa8, -0.32, 0.42, 0.1);
    box(head, 0.12, 0.5, 0.12, 0x6f4aa8, 0.32, 0.42, 0.1);
    group.add(head);

    const wings = [];
    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.7, 2.35, 0.1);
      const membrane = box(wing, 2.2, 0.08, 1.5, 0x4b2f75, side * 1.1, 0, 0);
      membrane.rotation.z = side * 0.12;
      box(wing, 0.12, 0.12, 1.7, 0x8a5fc0, side * 2.15, 0, 0.1);
      group.add(wing);
      wings.push(wing);
    }
    return { group, legs, wings, head };
  },
  slime() {
    const group = new THREE.Group();
    box(group, 0.9, 0.08, 0.9, 0x3d9c3c, 0, 0.06, 0);
    box(group, 0.86, 0.72, 0.86, 0x58c452, 0, 0.44, 0);
    box(group, 0.09, 0.12, 0.03, 0x101810, -0.18, 0.54, -0.44);
    box(group, 0.09, 0.12, 0.03, 0x101810, 0.18, 0.54, -0.44);
    box(group, 0.24, 0.05, 0.03, 0x2e7c34, 0, 0.33, -0.44);
    return { group, legs: [], head: null };
  },
  witch() {
    const group = new THREE.Group();
    const legs = [];
    legs.push(leg(group, -0.12, 0.72, 0, 0.16, 0.72, 0.18, 0x2b2133));
    legs.push(leg(group, 0.12, 0.72, 0, 0.16, 0.72, 0.18, 0x2b2133));
    box(group, 0.56, 0.74, 0.34, 0x4a2b63, 0, 1.08, 0);
    box(group, 0.6, 0.08, 0.36, 0x2b1a33, 0, 0.78, 0);
    const head = new THREE.Group();
    head.position.set(0, 1.58, 0);
    box(head, 0.42, 0.42, 0.42, 0x8fbf72);
    box(head, 0.1, 0.08, 0.03, 0x1a1410, -0.11, 0.04, -0.22);
    box(head, 0.1, 0.08, 0.03, 0x1a1410, 0.11, 0.04, -0.22);
    box(head, 0.16, 0.04, 0.03, 0x6b8a4e, 0, -0.12, -0.22);
    box(head, 0.62, 0.08, 0.62, 0x2b1a33, 0, 0.24, 0);
    box(head, 0.32, 0.32, 0.32, 0x3a2348, 0, 0.4, 0);
    box(head, 0.16, 0.3, 0.16, 0x3a2348, 0, 0.65, 0);
    group.add(head);
    const arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.36, 1.36, 0);
      box(arm, 0.14, 0.6, 0.16, 0x4a2b63, 0, -0.3, 0);
      box(arm, 0.12, 0.16, 0.14, 0x8fbf72, 0, -0.66, 0);
      group.add(arm);
      arms.push(arm);
    }
    return { group, legs, arms, head };
  },
  ghast() {
    const group = new THREE.Group();
    box(group, 1.3, 1.18, 1.05, 0xe6e1d4, 0, 0.8, 0);
    box(group, 0.13, 0.18, 0.04, 0x241d1d, -0.29, 0.95, -0.54);
    box(group, 0.13, 0.18, 0.04, 0x241d1d, 0.29, 0.95, -0.54);
    box(group, 0.2, 0.24, 0.04, 0x4a3b34, -0.29, 0.62, -0.54);
    box(group, 0.2, 0.24, 0.04, 0x4a3b34, 0.29, 0.62, -0.54);
    box(group, 0.16, 0.14, 0.04, 0x8c2f24, 0, 0.5, -0.54);
    const tentacles = [];
    for (let i = 0; i < 8; i++) {
      const x = -0.52 + (i % 4) * 0.35;
      const z = i < 4 ? -0.36 : 0.36;
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.24, z);
      box(pivot, 0.1, 0.45, 0.1, 0xd6d0c2, 0, -0.22, 0);
      group.add(pivot);
      tentacles.push(pivot);
    }
    return { group, legs: tentacles, head: null };
  },
  fish() {
    const group = new THREE.Group();
    box(group, 0.28, 0.22, 0.52, 0x49a8c4, 0, 0.22, 0);
    box(group, 0.2, 0.16, 0.24, 0x7fd8e8, 0, 0.23, -0.31);
    box(group, 0.05, 0.24, 0.2, 0x3b8fb0, 0, 0.22, 0.38);
    box(group, 0.16, 0.08, 0.14, 0x3b8fb0, 0, 0.35, 0.02);

    const wings = [];
    for (const side of [-1, 1]) {
      const fin = new THREE.Group();
      fin.position.set(side * 0.14, 0.22, 0.02);
      box(fin, 0.16, 0.03, 0.18, 0x3b8fb0, side * 0.08, 0, 0);
      group.add(fin);
      wings.push(fin);
    }

    const head = new THREE.Group();
    head.position.set(0, 0.23, -0.31);
    box(head, 0.04, 0.04, 0.04, 0x102a38, -0.08, 0.04, -0.1);
    box(head, 0.04, 0.04, 0.04, 0x102a38, 0.08, 0.04, -0.1);
    group.add(head);
    return { group, legs: [], wings, head };
  },
  axolotl() {
    const group = new THREE.Group();
    const legs = [];
    for (const side of [-1, 1]) {
      legs.push(leg(group, side * 0.16, 0.24, -0.16, 0.1, 0.2, 0.1, 0xe88bae));
      legs.push(leg(group, side * 0.16, 0.24, 0.2, 0.1, 0.2, 0.1, 0xe88bae));
    }
    box(group, 0.42, 0.24, 0.58, 0xf3a8c4, 0, 0.3, 0.04);
    for (let i = 0; i < 3; i++) {
      box(group, 0.34 - i * 0.07, 0.18, 0.16, 0xe88bae, 0, 0.29, 0.37 + i * 0.14);
    }

    const head = new THREE.Group();
    head.position.set(0, 0.31, -0.35);
    box(head, 0.42, 0.28, 0.3, 0xf6b8d0);
    box(head, 0.05, 0.05, 0.04, 0x2a1620, -0.12, 0.05, -0.16);
    box(head, 0.05, 0.05, 0.04, 0x2a1620, 0.12, 0.05, -0.16);
    box(head, 0.12, 0.03, 0.03, 0xb85f7f, 0, -0.08, -0.16);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const gill = new THREE.Group();
        gill.position.set(side * 0.2, 0.04 - i * 0.07, 0.02 + i * 0.06);
        box(gill, 0.18, 0.05, 0.05, 0xe06f9c, side * 0.09, 0, 0);
        box(gill, 0.06, 0.06, 0.06, 0xffc2d8, side * 0.18, 0, 0);
        head.add(gill);
      }
    }
    group.add(head);
    return { group, legs, head };
  },
  boat() {
    return boatModel(false);
  },
  chest_boat() {
    return boatModel(true);
  },
  minecart() {
    const group = new THREE.Group();
    box(group, 1.0, 0.5, 1.0, 0x5d5f66, 0, 0.56, 0);
    box(group, 0.82, 0.1, 0.82, 0x34363b, 0, 0.82, 0);
    box(group, 1.06, 0.1, 1.06, 0x9a9ca3, 0, 0.34, 0);
    box(group, 0.62, 0.28, 0.62, 0x6b4325, 0, 0.92, 0);
    for (const x of [-0.44, 0.44]) {
      for (const z of [-0.34, 0.34]) {
        const wheel = box(group, 0.12, 0.26, 0.26, 0x2c2d31, x, 0.22, z);
        wheel.rotation.x = Math.PI / 2;
      }
    }
    return { group, legs: [], head: null };
  },
};

/** Weapons carried by hostile mobs. The model keeps a `weapon` pivot for swings. */
const MOB_WEAPONS = Object.freeze({
  zombie: 'sword',
  skeleton: 'bow',
  spider: 'fangs',
  wolf: 'fangs',
  enderman: 'claws',
  blaze: 'staff',
  witch: 'staff',
});

function attachMobWeapon(model, key) {
  const kind = MOB_WEAPONS[key];
  if (!kind) return;
  const weapon = new THREE.Group();
  if (kind === 'sword') {
    box(weapon, 0.08, 0.62, 0.04, 0xd9dde4, 0, 0.28, 0);
    box(weapon, 0.24, 0.06, 0.06, 0x9a7538, 0, -0.04, 0);
    box(weapon, 0.07, 0.2, 0.07, 0x5c4124, 0, -0.16, 0);
    weapon.position.set(0.43, 1.02, -0.3);
    weapon.rotation.set(-0.4, 0, 0.12);
  } else if (kind === 'bow') {
    box(weapon, 0.05, 0.5, 0.05, 0x8a6a3c, -0.1, 0.25, 0);
    box(weapon, 0.05, 0.5, 0.05, 0x8a6a3c, 0.1, 0.25, 0);
    box(weapon, 0.24, 0.05, 0.05, 0x8a6a3c, 0, 0.5, 0);
    box(weapon, 0.015, 0.5, 0.015, 0xe6e6d8, 0, 0.25, 0.03);
    weapon.position.set(0.38, 0.92, -0.26);
    weapon.rotation.set(-0.25, 0, 0.1);
  } else if (kind === 'staff') {
    box(weapon, 0.07, 0.95, 0.07, 0x5a3f24, 0, 0.35, 0);
    box(weapon, 0.17, 0.17, 0.17, 0xffb32e, 0, 0.88, 0);
    weapon.position.set(0.4, 0.95, -0.2);
    weapon.rotation.set(-0.3, 0, 0.14);
  } else if (kind === 'claws') {
    for (let i = -1; i <= 1; i++) {
      const claw = box(weapon, 0.05, 0.3, 0.05, 0xe4e0f0, i * 0.07, 0.12, 0);
      claw.rotation.z = i * 0.18;
    }
    weapon.position.set(0.34, 1.15, -0.24);
    weapon.rotation.set(-0.5, 0, 0);
  } else if (kind === 'fangs') {
    for (const side of [-1, 1]) {
      const fang = box(weapon, 0.06, 0.22, 0.06, 0xefe6cf, side * 0.09, 0, 0);
      fang.rotation.z = side * 0.25;
    }
    weapon.position.set(0, 0.62, -0.62);
  }
  weapon.userData.restX = weapon.rotation.x;
  model.group.add(weapon);
  model.weapon = weapon;
}

export function buildMobModel(key) {
  // Blender GLB first; procedural boxes stay as the fallback.
  const model = createMobModel(key) ?? (builders[key] ?? builders.pig)();
  // Aquatic mobs are tiny; a slight scale boost keeps them readable in water.
  if (key === 'fish') model.group.scale.setScalar(1.3);
  if (key === 'axolotl') model.group.scale.setScalar(1.15);
  attachMobWeapon(model, key);
  return model;
}

export function disposeMobModel(model) {
  if (!model) return;
  // Geometries and materials are shared caches, so only detach the hierarchy.
  model.group.removeFromParent();
}

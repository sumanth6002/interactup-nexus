import { districtIndex } from "./district-stops";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const locations = [
  [-2.2, 0, 1.2], [1.65, 0, -9.6], [-2.25, 0, -20.4], [1.5, 0, -31.2],
  [-9.2, 0, -31.7], [-13.4, 0, -21.3], [-12.4, 0, -9.2],
] as const;

const copper = "#c58252", paper = "#efd5a1";

export function createDistrictModels(scene: THREE.Scene) {
  const standard = (color: string, metalness = .2, roughness = .45) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const brass = standard(copper, .72, .28);
  const ink = standard("#29212d", .54, .34);
  const wine = standard("#6d1939", .25, .36);
  const cream = standard(paper, .18, .42);
  const blue = standard("#94c5de", .36, .36);
  const stone = standard("#a66d59", .13, .78);
  const bark = standard("#613423", .16, .66);
  const warm = new THREE.MeshBasicMaterial({ color: "#ffcc7e" });
  const cold = new THREE.MeshBasicMaterial({ color: "#a9dafa" });
  const block = new RoundedBoxGeometry(1, 1, 1, 2, .09);
  const cylinder = new THREE.CylinderGeometry(.5, .5, 1, 20);
  const sphere = new THREE.SphereGeometry(.5, 12, 9);

  function mount(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material,
    size: [number, number, number], at: [number, number, number]) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(...size);
    mesh.position.set(...at);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const box = (parent: THREE.Object3D, mat: THREE.Material, size: [number, number, number], at: [number, number, number]) =>
    mount(parent, block, mat, size, at);
  const drum = (parent: THREE.Object3D, mat: THREE.Material, size: [number, number, number], at: [number, number, number]) =>
    mount(parent, cylinder, mat, size, at);

  function wire(parent: THREE.Object3D, mat: THREE.Material, vectors: [number, number, number][], radius: number) {
    const line = new THREE.CatmullRomCurve3(vectors.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    mount(parent, new THREE.TubeGeometry(line, 36, radius, 5, false), mat, [1, 1, 1], [0, 0, 0]).castShadow = false;
    return line;
  }

  function texture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext("2d");
    if (context) paint(context);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }
  const wood = texture(256, 256, (ctx) => {
    ctx.fillStyle = "#a36342"; ctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 210; row++) {
      ctx.strokeStyle = row % 3 ? "#c3865c45" : "#2f121a55";
      ctx.beginPath(); ctx.moveTo(0, row * 1.23);
      ctx.bezierCurveTo(88, row * 1.23 + Math.sin(row) * 5, 150, row * 1.23 - 4, 256, row * 1.23 + 1);
      ctx.stroke();
    }
  });
  const timber = new THREE.MeshStandardMaterial({ map: wood, roughness: .62, metalness: .12 });
  const weave = texture(128, 128, (ctx) => {
    ctx.fillStyle = "#b74062"; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#e3a89955"; ctx.lineWidth = 1;
    for (let y = 0; y < 128; y += 4) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y); ctx.stroke(); }
    for (let x = 0; x < 128; x += 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke(); }
  });
  const cloth = new THREE.MeshStandardMaterial({ map: weave, side: THREE.DoubleSide, roughness: .92 });
  const ivoryCloth = new THREE.MeshStandardMaterial({ color: paper, side: THREE.DoubleSide, roughness: .96 });

  const displays = locations.map(([x, y, z], i) => {
    const group = new THREE.Group(); group.position.set(x, y, z); scene.add(group);
    box(group, ink, [7.2, .39, 5.6], [0, -.23, 0]);
    box(group, brass, [7.2, .055, 5.66], [0, -.10, 0]);
    box(group, i === districtIndex.immersion ? stone : wine, [6.96, .12, 5.38], [0, -.035, 0]);
    for (const side of [-1, 1]) {
      box(group, warm, [5.87, .015, .022], [0, .037, side * 2.54]);
      box(group, warm, [.022, .015, 4.28], [side * 3.35, .037, 0]);
      for (const z of [-2.32, 2.32]) drum(group, brass, [.13, .065, .13], [side * 3.16, .062, z]);
    }
    return group;
  });

  const market = displays[districtIndex.market];
  for (const x of [-2.04, 2.04]) for (const z of [-1.31, 1.05]) {
    box(market, bark, [.17, 2.91, .17], [x, 1.52, z]);
    box(market, brass, [.22, .13, .22], [x, .15, z]);
    box(market, brass, [.22, .09, .22], [x, 2.52, z]);
  }
  box(market, timber, [4.25, .17, 1.77], [0, 1.14, .35]);
  box(market, wine, [3.95, .87, .18], [0, .65, 1.08]);
  box(market, brass, [3.95, .04, .21], [0, .37, 1.09]);
  for (let slat = 0; slat < 24; slat++) box(market, timber, [.046, .63, .065], [-1.76 + slat * .151, .71, 1.19]);
  box(market, bark, [1.9, .48, .045], [0, .75, 1.23]);
  for (const side of [-1, 1]) {
    box(market, brass, [1.77, .027, .045], [0, .75 + side * .196, 1.26]);
    box(market, brass, [.025, .40, .045], [side * .873, .75, 1.26]);
  }
  for (const x of [-.49, -.245, 0, .245, .49]) {
    box(market, brass, [.15, .15, .023], [x, .75, 1.27]).rotation.z = Math.PI * .25;
  }

  for (let stripe = 0; stripe < 12; stripe++) {
    const canopy = new THREE.PlaneGeometry(.403, 3.5, 1, 12);
    const positions = canopy.attributes.position;
    for (let vertex = 0; vertex < positions.count; vertex++) {
      const depth = positions.getY(vertex) / 3.5 + .5;
      positions.setXYZ(vertex, positions.getX(vertex), 3.02 + Math.sin(depth * Math.PI) * .42 - depth * .26, -1.9 + depth * 3.5);
    }
    canopy.computeVertexNormals();
    const mat = stripe % 2 ? ivoryCloth : cloth;
    mount(market, canopy, mat, [1, 1, 1], [-2.2 + stripe * .4, 0, 0]);
    box(market, stripe % 2 ? cream : wine, [.397, .23, .06], [-2.2 + stripe * .4, 2.67, 1.6]);
  }
  for (const x of [-1.46, 0, 1.46]) {
    drum(market, brass, [.19, .15, .19], [x, 2.57, .7]);
    mount(market, sphere, warm, [.13, .14, .13], [x, 2.47, .7]).castShadow = false;
  }
  const light = new THREE.PointLight("#ffba70", 20, 6, 2);
  light.position.set(0, 2.38, .85); market.add(light);
  for (const side of [-1, 1]) {
    box(market, timber, [.46, .12, .64], [side * 2.63, .45, -1.18]);
    box(market, bark, [.47, .37, .64], [side * 2.63, .25, -1.18]);
    const lamp = new THREE.Group();
    lamp.position.set(side * 2.8, .12, 1.35);
    market.add(lamp);
    drum(lamp, ink, [.31, .09, .31], [0, .08, 0]);
    drum(lamp, brass, [.075, 1.04, .075], [0, .58, 0]);
    box(lamp, warm, [.16, .21, .16], [0, 1.21, 0]).castShadow = false;
    box(lamp, brass, [.25, .066, .25], [0, 1.36, 0]);
    for (const x of [-.1, .1]) for (const z of [-.1, .1]) box(lamp, ink, [.025, .3, .025], [x, 1.22, z]);
  }
  const festoon = wire(market, ink, [[-2.15, 2.62, 1.60], [-.65, 2.34, 1.69], [.8, 2.36, 1.69], [2.15, 2.60, 1.60]], .012);
  for (let i = 0; i < 9; i++) {
    const { x, y, z } = festoon.getPoint(.06 + i * .11);
    drum(market, brass, [.05, .065, .05], [x, y - .02, z]);
    mount(market, sphere, warm, [.076, .11, .076], [x, y - .08, z]).castShadow = false;
  }
  const textile = texture(128, 256, (context) => {
    context.fillStyle = "#234044"; context.fillRect(0, 0, 128, 256);
    for (let y = 8; y < 256; y += 16) {
      context.fillStyle = y % 32 === 8 ? "#d89b63" : "#cf6b70";
      context.fillRect(9, y, 5, 7); context.fillRect(114, y, 5, 7);
      context.fillRect(19, y + 2, 90, 2);
    }
    for (let y = 32; y < 252; y += 48) for (let x = 31; x <= 96; x += 32) {
      context.save(); context.translate(x, y); context.rotate(Math.PI / 4);
      context.strokeStyle = "#f1c991"; context.strokeRect(-8, -8, 16, 16); context.restore();
    }
  });
  const rug = new THREE.MeshStandardMaterial({ map: textile, side: THREE.DoubleSide, roughness: .95 });
  const fabricPanel = new THREE.PlaneGeometry(.67, 1.6, 9, 2);
  const fabricPositions = fabricPanel.attributes.position;
  for (let i = 0; i < fabricPositions.count; i++) fabricPositions.setZ(i, Math.cos(fabricPositions.getX(i) * 24) * .031);
  fabricPanel.computeVertexNormals();
  mount(market, fabricPanel, rug, [1, 1, 1], [-2.13, 1.7, -.41]).rotation.y = -.67;
  mount(market, fabricPanel, rug, [.73, .84, 1], [2.08, 1.79, -1.0]).rotation.y = .78;
  for (let i = 0; i < 4; i++) {
    const mat = [blue, wine, cream, stone][i];
    box(market, mat, [.61, .085, .43], [-2.59, .25 + i * .081, -.81]).rotation.y = i * .045;
  }
  const register = new THREE.Group();
  register.position.set(1.75, 1.25, .07); register.rotation.y = -.1; market.add(register);
  box(register, ink, [.37, .16, .35], [0, .108, 0]);
  box(register, brass, [.33, .025, .3], [0, .186, 0]);
  box(register, blue, [.23, .047, .105], [0, .20, -.06]);
  for (const x of [-.082, 0, .082]) box(register, cream, [.047, .02, .046], [x, .205, .068]);

  const kulhad = new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(.085, 0), new THREE.Vector2(.096, .033),
    new THREE.Vector2(.135, .23), new THREE.Vector2(.147, .291), new THREE.Vector2(.137, .306),
    new THREE.Vector2(.125, .293), new THREE.Vector2(.110, .226),
    new THREE.Vector2(.078, .047), new THREE.Vector2(0, .047),
  ], 24);
  const clay = standard("#b97554", .025, .88);
  const masala = standard("#a16030", .032, .42);
  const goods = [0, 1, 2].map((which) => Array.from({ length: 8 }, (_, index) => {
    const item = new THREE.Group(); market.add(item);
    item.position.set(-1.49 + index % 4 * .95, 1.27, index < 4 ? .73 : -.12);
    item.rotation.y = index % 2 ? .075 : -.095;
    if (which === 0) {
      box(item, cream, [.59, .1, .43], [0, .05, 0]);
      box(item, index % 2 ? wine : blue, [.62, .034, .45], [0, .13, 0]);
      box(item, brass, [.22, .012, .049], [0, .154, .02]);
      box(item, ink, [.036, .13, .44], [-.28, .077, 0]);
    } else if (which === 1) {
      mount(item, kulhad, clay, [1, 1, 1], [0, 0, 0]);
      drum(item, masala, [.239, .012, .239], [0, .263, 0]);
    } else {
      box(item, index % 2 ? blue : cream, [.41, .46, .17], [0, .24, 0]);
      const handle = new THREE.TorusGeometry(.12, .018, 6, 15, Math.PI);
      mount(item, handle, wine, [1, 1, 1], [0, .44, 0]);
      for (const x of [-.11, 0, .11]) box(item, wine, [.042, .083, .012], [x, .22, .092]).rotation.z = Math.PI / 4;
    }
    return item;
  }));

  const visitors = Array.from({ length: 6 }, (_, i) => {
    const person = new THREE.Group(); market.add(person);
    const coat = [blue, wine, cream, ink, stone, brass][i];
    mount(person, sphere, standard(i % 2 ? "#9d6750" : "#754337"), [.25, .26, .26], [0, 1.23, 0]);
    box(person, coat, [.33, .53, .23], [0, .83, 0]);
    for (const x of [-.09, .09]) box(person, ink, [.12, .46, .14], [x, .34, 0]);
    person.visible = false;
    return person;
  });

  const accents: Record<number, THREE.Object3D[]> = {};
  const arena = displays[districtIndex.arena];
  drum(arena, ink, [4.5, .28, 4.5], [0, .17, -.32]);
  drum(arena, brass, [4.23, .09, 4.23], [0, .34, -.32]);
  drum(arena, timber, [4.04, .09, 4.04], [0, .41, -.32]);
  box(arena, ink, [4.48, 2.18, .12], [0, 1.53, -1.62]);
  const acoustic = standard("#3e292c", .12, .72);
  for (let slat = 0; slat < 16; slat++) box(arena, slat % 2 ? acoustic : bark, [.067, 1.92, .09], [-1.98 + slat * .265, 1.52, -1.52]);
  for (const side of [-1, 1]) {
    for (let pleat = 0; pleat < 7; pleat++) {
      drum(arena, wine, [.135, 2.61, .17], [side * (1.49 + pleat * .116), 1.74, -1.39 + .05 * pleat]);
    }
    box(arena, brass, [.56, .062, .2], [side * 1.91, 1.19, -1.18]);
  }
  box(arena, ink, [4.86, .19, .46], [0, 3.09, -1.14]);
  box(arena, brass, [4.83, .045, .09], [0, 3.015, -.92]);
  for (const x of [-1.33, 0, 1.33]) {
    const can = drum(arena, ink, [.20, .27, .20], [x, 2.83, -.94]);
    can.rotation.x = Math.PI / 6;
    const lens = drum(arena, warm, [.15, .023, .15], [x, 2.70, -1.016]);
    lens.rotation.x = Math.PI / 6;
    lens.castShadow = false;
  }
  for (let step = 0; step < 3; step++) {
    box(arena, ink, [1.38 + step * .21, .09, .43], [0, .365 - step * .086, 1.57 + step * .27]);
    box(arena, brass, [1.37 + step * .21, .023, .033], [0, .414 - step * .086, 1.73 + step * .27]);
  }
  for (const side of [-1, 1]) {
    box(arena, ink, [.47, 1.31, .36], [side * 2.22, .71, -.94]);
    for (const y of [.45, .93]) {
      drum(arena, brass, [.26, .052, .26], [side * 2.22, y, -.74]).rotation.x = Math.PI / 2;
      drum(arena, ink, [.196, .065, .196], [side * 2.22, y, -.72]).rotation.x = Math.PI / 2;
      drum(arena, acoustic, [.094, .07, .094], [side * 2.22, y, -.70]).rotation.x = Math.PI / 2;
    }
    box(arena, ink, [.52, .23, .46], [side * .97, .54, 1.27]).rotation.x = -.29;
  }
  drum(arena, ink, [.58, .072, .58], [0, .50, -.16]);
  drum(arena, brass, [.046, 1.12, .046], [0, 1.06, -.16]);
  drum(arena, ink, [.124, .34, .124], [.036, 1.70, -.13]).rotation.z = -.34;
  const grille = standard("#bac4c7", .62, .32);
  mount(arena, sphere, grille, [.167, .161, .167], [.102, 1.887, -.13]);
  for (const r of [-.039, -.018, .006, .033]) {
    const rim = new THREE.TorusGeometry(Math.sqrt(.078 * .078 - r * r), .0035, 4, 20);
    mount(arena, rim, ink, [1, 1, 1], [.102, 1.887 + r, -.13]).rotation.x = Math.PI / 2;
  }
  wire(arena, ink, [[-.01, 1.55, -.14], [-.14, 1.03, -.18], [-.3, .49, -.19], [-.95, .47, -.64], [-1.66, .46, -.49]], .017);
  const arenaLight = new THREE.PointLight("#ffd3a7", 3.8, 7, 2);
  arenaLight.position.set(0, 2.73, .37); arena.add(arenaLight);
  accents[districtIndex.arena] = [warm, cold, warm].map((mat, i) => {
    const ring = mount(arena, new THREE.TorusGeometry(.37 + i * .035, .021, 5, 38), mat, [1, 1, 1], [0, .466, -.14]);
    ring.rotation.x = Math.PI / 2; ring.castShadow = false;
    return ring;
  });

  const immersion = displays[districtIndex.immersion];
  const plaza = standard("#9c8e7e", .03, .92);
  const sandstone = standard("#c49371", .04, .87);
  const cutStone = standard("#edbe97", .04, .86);
  const redStone = standard("#955941", .04, .91);
  const lime = standard("#e2d9c2", .05, .76);
  const recessed = standard("#493c39", .06, .83);
  box(immersion, plaza, [6.61, .064, 4.62], [0, .065, 0]);

  const gate = new THREE.Group();
  gate.name = "India Gate";
  gate.position.set(0, .11, -.86);
  immersion.add(gate);

  function archFace(half: number, height: number, opening: number, spring: number, depth: number) {
    const outline = new THREE.Shape();
    outline.moveTo(-half, 0); outline.lineTo(-half, height); outline.lineTo(half, height); outline.lineTo(half, 0);
    outline.lineTo(opening, 0); outline.lineTo(opening, spring);
    outline.absarc(0, spring, opening, 0, Math.PI); outline.lineTo(-opening, 0); outline.closePath();
    return new THREE.ExtrudeGeometry(outline, { depth, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 1, curveSegments: 28 });
  }

  const gateFront = archFace(1.025, 2.85, .392, 1.597, .164);
  const gateSide = archFace(.662, 2.85, .238, 1.276, .164);
  for (const side of [-1, 1]) {
    const front = new THREE.Group();
    front.position.z = side * .613;
    front.rotation.y = side === 1 ? 0 : Math.PI;
    gate.add(front);
    mount(front, gateFront, sandstone, [1, 1, 1], [0, 0, -.164]);
    box(front, cutStone, [2.092, .051, .091], [0, 2.21, .003]);

    const trim = new THREE.TorusGeometry(.415, .034, 6, 36, Math.PI);
    mount(front, trim, cutStone, [1, 1, .74], [0, 1.597, .015]);
    for (const pier of [-1, 1]) {
      box(front, cutStone, [.064, 1.605, .062], [pier * .415, .799, .015]);
      box(front, sandstone, [.284, 1.54, .128], [pier * .764, .838, .046]);
      box(front, cutStone, [.328, .059, .149], [pier * .764, 1.628, .042]);
      box(front, cutStone, [.336, .079, .169], [pier * .764, .101, .073]);
      box(front, redStone, [.385, .062, .171], [pier * .764, .04, .078]);
      for (let course = 1; course <= 7; course++) {
        box(front, redStone, [.246, .007, .009], [pier * .764, .193 + course * .165, .115]).castShadow = false;
      }
      mount(front, new THREE.TorusGeometry(.102, .011, 5, 25), cutStone, [1, 1, 1], [pier * .708, 1.94, .034]);
      drum(front, sandstone, [.137, .021, .137], [pier * .708, 1.94, .047]).rotation.x = Math.PI / 2;
    }
    const cross = mount(gate, gateSide, sandstone, [1, 1, 1], [side * .86, 0, 0]);
    cross.rotation.y = side * Math.PI / 2;
    for (const sign of [-1, 1]) {
      box(gate, redStone, [.71, .092, .43], [sign * .779, .018, side * .45]);
      box(gate, sandstone, [.58, .093, .416], [sign * .767, .105, side * .451]);
    }
  }
  const crown = [
    [2.17, .096, 1.37, 2.72], [2.28, .063, 1.44, 2.79], [2.25, .074, 1.42, 2.859],
    [2.04, .282, 1.30, 3.013], [2.22, .082, 1.39, 3.198], [2.32, .074, 1.48, 3.268],
    [1.935, .179, 1.226, 3.378], [1.74, .124, 1.157, 3.522], [1.51, .087, 1.084, 3.624],
  ];
  crown.forEach(([w, h, d, y], index) => box(gate, index % 2 ? cutStone : sandstone, [w, h, d], [0, y, 0]));
  const inscription: [number, number][][][] = [
    [[[.5, 0], [.5, 1]]],
    [[[0, 0], [0, 1], [1, 0], [1, 1]]],
    [[[0, 0], [0, 1], [.55, 1], [1, .73], [1, .27], [.55, 0], [0, 0]]],
    [[[.5, 0], [.5, 1]]],
    [[[0, 0], [.5, 1], [1, 0]], [[.23, .36], [.77, .36]]],
  ];
  for (const side of [-1, 1]) {
    const frieze = new THREE.Group();
    frieze.position.set(0, 2.959, side * .655);
    frieze.rotation.y = side === 1 ? 0 : Math.PI;
    gate.add(frieze);
    inscription.forEach((glyph, letter) => {
      const startX = -.252 + letter * .105;
      for (const stroke of glyph) for (let i = 1; i < stroke.length; i++) {
        const [x0, y0] = stroke[i - 1], [x1, y1] = stroke[i];
        const dx = (x1 - x0) * .061, dy = (y1 - y0) * .115;
        const cut = box(frieze, redStone, [Math.hypot(dx, dy) + .008, .009, .003],
          [startX + (x0 + x1) * .0305, (y0 + y1) * .0575, 0]);
        cut.rotation.z = Math.atan2(dy, dx);
        cut.castShadow = false;
      }
    });
    for (const x of [-.72, .72]) {
      drum(gate, redStone, [.101, .021, .101], [x, 3.015, side * .657]).rotation.x = Math.PI / 2;
      mount(gate, new THREE.TorusGeometry(.061, .009, 5, 20), cutStone, [1, 1, 1], [x, 3.015, side * .671]);
    }
    for (let tooth = 0; tooth < 20; tooth++) box(gate, cutStone, [.049, .034, .034], [-.99 + tooth * .104, 3.151, side * .688]);
  }
  for (const [i, length] of [2.55, 2.35, 2.16].entries()) box(immersion, i === 0 ? redStone : cutStone,
    [length, .031, 1.78 - i * .15], [0, .102 + i * .029, -.86]);

  // Two wings of small shops behind a curved, two-storey Georgian colonnade.
  const connaught = new THREE.Group();
  connaught.name = "Connaught Place";
  connaught.position.set(-2.24, .109, .075);
  connaught.rotation.y = .22;
  immersion.add(connaught);
  for (let bay = 0; bay < 5; bay++) {
    const archBay = new THREE.Group();
    const curve = bay - 2;
    archBay.position.set(curve * .432, 0, -.012 * curve * curve);
    archBay.rotation.y = curve * .104;
    connaught.add(archBay);
    box(archBay, lime, [.463, 1.798, .422], [0, .94, -.201]);
    box(archBay, recessed, [.319, .702, .026], [0, .458, .023]);
    box(archBay, ink, [.257, .539, .015], [0, .379, .042]);
    box(archBay, brass, [.253, .045, .016], [0, .692, .044]);
    box(archBay, recessed, [.239, .431, .025], [0, 1.392, .032]);
    box(archBay, blue, [.178, .344, .014], [0, 1.392, .047]);
    box(archBay, lime, [.031, .348, .024], [0, 1.392, .058]);
    box(archBay, lime, [.201, .023, .024], [0, 1.435, .058]);
    box(archBay, cutStone, [.271, .034, .073], [0, 1.163, .067]);
    box(archBay, lime, [.478, .087, .816], [0, .916, .126]);
    box(archBay, lime, [.477, .050, .778], [0, .989, .111]);
    box(archBay, lime, [.478, .077, .463], [0, 1.839, -.173]);
    box(archBay, lime, [.477, .046, .443], [0, 1.911, -.177]);
    box(archBay, plaza, [.476, .054, .867], [0, .024, .122]);
    for (const x of bay === 4 ? [-.205, .206] : [-.205]) {
      drum(archBay, lime, [.111, .788, .111], [x, .454, .444]);
      box(archBay, lime, [.153, .044, .155], [x, .065, .444]);
      drum(archBay, lime, [.133, .041, .133], [x, .842, .444]);
      box(archBay, lime, [.150, .042, .157], [x, .875, .444]);
    }
  }

  const janpath = new THREE.Group();
  janpath.name = "Janpath Market";
  janpath.position.set(2.23, .111, .152);
  janpath.rotation.y = -.19;
  immersion.add(janpath);
  const shopWall = standard("#b2a08a", .04, .81);
  for (let shop = 0; shop < 3; shop++) {
    const x = (shop - 1) * .687;
    box(janpath, shopWall, [.683, 1.28, .55], [x, .66, -.278]);
    box(janpath, recessed, [.555, .691, .048], [x, .686, .017]);
    box(janpath, bark, [.551, .259, .317], [x, .271, .206]);
    box(janpath, timber, [.584, .038, .361], [x, .415, .207]);
    box(janpath, ink, [.624, .153, .051], [x, 1.125, .035]);
    for (const strip of [-2, -1, 0, 1, 2]) {
      const canvas = box(janpath, strip % 2 ? ivoryCloth : cloth, [.133, .035, .457], [x + strip * .133, 1.004, .242]);
      canvas.rotation.x = -.20;
      box(janpath, strip % 2 ? cream : wine, [.133, .107, .033], [x + strip * .133, .923, .462]);
    }
    for (let i = 0; i < 3; i++) {
      box(janpath, [blue, wine, cream][(i + shop) % 3], [.105, .035, .081], [x - .15 + i * .15, .45, .293]);
    }
    mount(janpath, sphere, warm, [.058, .082, .058], [x, .822, .105]).castShadow = false;
  }
  const flags = wire(janpath, ink, [[-1.07, 1.239, .174], [0, 1.128, .275], [1.07, 1.252, .174]], .008);
  for (let i = 0; i < 11; i++) {
    const point = flags.getPoint(.072 + i * .086);
    box(janpath, [wine, cream, blue, stone][i % 4], [.062, .079, .012], [point.x, point.y - .042, point.z]).rotation.z = Math.sin(i) * .13;
  }
  const commons = displays[districtIndex.campus];
  drum(commons, rug, [4.44, .026, 4.44], [0, .075, -.28]);
  drum(commons, ink, [.65, .085, .65], [0, .15, -.28]);
  drum(commons, brass, [.33, .59, .33], [0, .48, -.28]);
  drum(commons, timber, [2.75, .16, 2.75], [0, .84, -.28]);
  drum(commons, ink, [2.48, .023, 2.48], [0, .928, -.28]);
  mount(commons, new THREE.TorusGeometry(.58, .013, 5, 45), brass, [1, 1, 1], [0, .949, -.28]).rotation.x = Math.PI / 2;
  drum(commons, stone, [.32, .09, .32], [0, .98, -.28]);
  drum(commons, cream, [.13, .16, .13], [-.15, 1.018, -.22]);
  drum(commons, brass, [.138, .03, .138], [-.15, 1.082, -.22]);
  accents[districtIndex.campus] = [];
  for (let i = 0; i < 6; i++) {
    const chair = new THREE.Group(); commons.add(chair);
    const angle = i * Math.PI / 3;
    chair.position.set(Math.cos(angle) * 1.93, 0, Math.sin(angle) * 1.93 - .28);
    chair.rotation.y = -angle + Math.PI / 2;
    for (const x of [-.21, .21]) for (const z of [-.19, .19]) box(chair, ink, [.034, .46, .034], [x, .29, z]).rotation.z = x * .43;
    box(chair, brass, [.53, .038, .50], [0, .492, 0]);
    box(chair, wine, [.53, .096, .49], [0, .55, 0]);
    box(chair, wine, [.53, .33, .084], [0, .83, .226]).rotation.x = .11;
    for (const x of [-.23, .23]) box(chair, brass, [.036, .43, .04], [x, .67, .214]);
    box(commons, cream, [.32, .026, .26], [Math.cos(angle) * .79, .962, Math.sin(angle) * .79 - .28]).rotation.y = -angle;
    if (i % 2 === 0) {
      const indicator = drum(commons, warm, [.12, .028, .12], [Math.cos(angle) * 1.16, .959, Math.sin(angle) * 1.16 - .28]);
      indicator.castShadow = false;
      accents[districtIndex.campus].push(indicator);
    }
  }
  const circleEnd = mount(commons, new THREE.TorusGeometry(.27, .027, 5, 28), cold, [1, 1, 1], [0, .955, -.28]);
  circleEnd.rotation.x = Math.PI / 2; circleEnd.castShadow = false;
  accents[districtIndex.campus].push(circleEnd);
  const screen = new THREE.Group();
  screen.position.set(-2.78, .12, -1.83); screen.rotation.y = .59; commons.add(screen);
  for (const x of [-.52, .52]) box(screen, brass, [.042, 1.94, .073], [x, 1, 0]);
  box(screen, bark, [1.22, 1.06, .10], [0, 1.3, 0]);
  box(screen, standard("#566f6a", .04, .91), [1.1, .93, .05], [0, 1.31, .062]);
  for (const [i, mat] of [cream, blue, stone].entries()) {
    box(screen, mat, [.22, .23, .016], [-.30 + i * .27, 1.44 + i % 2 * .12, .095]).rotation.z = (i - 1) * .14;
  }

  const workshop = displays[districtIndex.workshop];
  box(workshop, ink, [4.55, 2.37, .2], [0, 1.53, -1.02]);
  box(workshop, brass, [4.75, .17, .3], [0, 2.78, -1]);
  for (const x of [-2.24, 2.24]) box(workshop, brass, [.17, 2.64, .31], [x, 1.39, -1]);
  for (let row = 0; row < 5; row++) for (let column = 0; column < 15; column++) {
    const peg = drum(workshop, row === 3 ? stone : brass, [.046, .035, .046], [-1.91 + column * .273, .71 + row * .367, -.895]);
    peg.rotation.x = Math.PI / 2;
    peg.castShadow = false;
  }
  const cuttingMat = standard("#416760", .07, .87);
  const workSamples = new THREE.Group();
  workSamples.position.set(.40, 1.12, .37); workshop.add(workSamples);
  box(workSamples, cuttingMat, [1.61, .019, .85], [0, 0, 0]);
  for (let i = 1; i < 12; i++) box(workSamples, cream, [.006, .003, .83], [-.8 + i * .134, .013, 0]).castShadow = false;
  for (let i = 1; i < 6; i++) box(workSamples, cream, [1.60, .003, .005], [0, .013, -.42 + i * .14]).castShadow = false;
  accents[districtIndex.workshop] = [wine, blue, cream].map((mat, i) => {
    const prototype = new THREE.Group(); workSamples.add(prototype);
    box(prototype, mat, [.53, .06, .36], [0, .043, 0]).rotation.y = (i - 1) * .19;
    for (let j = 0; j <= i; j++) box(prototype, brass, [.057, .13, .073], [j * .14 - .12, .114, .017]).rotation.z = j * .12;
    return prototype;
  });
  box(workshop, timber, [4.75, .18, 1.46], [0, 1.02, .34]);
  for (const x of [-2.09, 2.09]) {
    box(workshop, brass, [.17, .95, 1.05], [x, .53, .34]);
    drum(workshop, ink, [.22, .11, .22], [x, .10, .82]);
  }
  for (const [i, mat] of [cream, blue, wine].entries()) {
    box(workshop, mat, [.46, .56, .034], [-1.38 + i * .69, 1.99 + i % 2 * .14, -.846]).rotation.z = (i - 1) * .14;
    box(workshop, brass, [.10, .093, .046], [-1.38 + i * .69, 2.27 + i % 2 * .14, -.816]);
  }
  drum(workshop, brass, [.25, .14, .25], [-1.29, 1.196, .44]);
  drum(workshop, ink, [.14, .143, .14], [-1.29, 1.198, .44]);
  box(workshop, ink, [.27, .25, .34], [1.80, 1.20, .74]);
  box(workshop, brass, [.55, .05, .29], [1.80, 1.27, .79]);
  for (const x of [1.65, 1.96]) box(workshop, stone, [.08, .11, .31], [x, 1.31, .8]);
  const lamp = wire(workshop, ink, [[1.86, 1.08, -.51], [1.77, 1.73, -.55], [1.46, 2.34, -.57], [1.1, 2.34, -.48]], .037);
  const hood = lamp.getPoint(1);
  drum(workshop, brass, [.45, .18, .40], [hood.x, hood.y, hood.z]);
  drum(workshop, warm, [.32, .018, .31], [hood.x, hood.y - .096, hood.z]).castShadow = false;

  const library = displays[districtIndex.library];
  for (const x of [-2.27, 0, 2.27]) box(library, brass, [.12, 2.91, .68], [x, 1.51, -.78]);
  box(library, ink, [4.5, 2.77, .1], [0, 1.53, -1.08]);
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = .39 + shelf * .72;
    box(library, timber, [4.65, .095, .75], [0, y, -.74]);
    box(library, warm, [4.45, .017, .02], [0, y - .04, -.35]);
    if (shelf === 3) continue;
    for (let i = 0; i < 16; i++) {
      const height = .27 + (i * 3 + shelf * 2) % 7 * .045;
      const x = -2.12 + i * .276 + (i >= 8 ? .12 : 0);
      box(library, [wine, cream, blue, stone][(i + shelf * 3) % 4], [.182, height, .33], [x, y + .055 + height / 2, -.65]).rotation.z = i % 5 === 0 ? -.09 : 0;
      box(library, cream, [.12, .025, .011], [x, y + height * .74, -.48]).castShadow = false;
    }
  }
  drum(library, ink, [1.94, .18, 1.94], [0, .16, 1.39]);
  drum(library, brass, [.24, .51, .24], [0, .4, 1.39]);
  drum(library, timber, [1.39, .12, 1.39], [0, .68, 1.39]);
  for (const side of [-1, 1]) box(library, cream, [.34, .054, .47], [side * .17, .77, 1.34]).rotation.z = side * .13;

  const welcome = displays[districtIndex.welcome];
  const wall = standard("#3d4549", .18, .69);
  box(welcome, wall, [4.42, 2.63, .21], [0, 1.41, -1.24]);
  box(welcome, brass, [4.55, .112, .27], [0, 2.76, -1.19]);
  for (let i = 0; i < 15; i++) box(welcome, i % 3 === 0 ? brass : timber, [.061, 2.48, .09], [-2.02 + i * .287, 1.43, -1.066]);
  box(welcome, ink, [1.77, 1.27, .05], [0, 1.91, -.99]);
  const artwork = new THREE.TorusGeometry(.39, .025, 5, 37, Math.PI * 1.53);
  for (const [i, mat] of [brass, cold, warm].entries()) {
    mount(welcome, artwork, mat, [1 + i * .23, .78 + i * .21, 1], [0, 1.91, -.939]).rotation.z = -.34 + .52 * i;
  }
  const desk = new THREE.Group();
  welcome.add(desk);
  for (const [i, mat] of [wine, timber, wine].entries()) {
    const panel = box(desk, mat, [1.51, .98, .25], [(i - 1) * 1.4, .59, .74 - Math.abs(i - 1) * .21]);
    panel.rotation.y = (i - 1) * .3;
    const top = box(desk, brass, [1.55, .064, .68], [panel.position.x, 1.09, panel.position.z - .17]);
    top.rotation.y = panel.rotation.y;
  }
  for (let i = 0; i < 19; i++) box(desk, brass, [.015, .63, .029], [-.65 + i * .072, .57, .89]).castShadow = false;
  box(desk, ink, [.38, .047, .36], [1.46, 1.143, .43]);
  drum(desk, brass, [.052, .34, .052], [1.46, 1.31, .43]);
  drum(desk, cream, [.39, .18, .38], [1.46, 1.51, .43]);
  drum(desk, warm, [.30, .026, .29], [1.46, 1.425, .43]).castShadow = false;
  accents[districtIndex.welcome] = [blue, wine, cream].map((mat, i) => {
    const group = new THREE.Group(); welcome.add(group);
    box(group, ink, [.61, .067, .40], [-.83, 1.15, .47]);
    box(group, mat, [.49, .04, .28], [-.83, 1.191, .48]).rotation.y = (i - 1) * .16;
    box(group, warm, [.19, .011, .021], [-.83, 1.216, .46]).castShadow = false;
    return group;
  });
  for (const x of [-2.52, 2.52]) {
    drum(welcome, stone, [.49, .42, .49], [x, .27, -.3]);
    const plant = standard("#4e736d", .1, .78);
    for (let leaf = 0; leaf < 5; leaf++) {
      const leafMesh = mount(welcome, sphere, plant, [.12, .49, .19], [x + (leaf - 2) * .1, .63, -.3]);
      leafMesh.rotation.z = (leaf - 2) * -.27;
    }
  }

  const route = new THREE.CatmullRomCurve3(locations.map(([x, , z]) => new THREE.Vector3(x + 3.1, -.12, z)));
  const rail = new THREE.TubeGeometry(route, 170, .035, 5, false);
  mount(scene, rail, warm, [1, 1, 1], [0, 0, 0]).castShadow = false;
  const beacon = mount(scene, sphere, warm, [.19, .19, .19], [0, 0, 0]);
  beacon.castShadow = false;
  const trailCoordinates: number[] = [];
  for (let index = 0; index <= 100; index++) {
    const point = route.getPoint(index / 100);
    trailCoordinates.push(point.x + .2, point.y + .079, point.z);
  }
  const trail = new THREE.BufferGeometry();
  trail.setAttribute("position", new THREE.Float32BufferAttribute(trailCoordinates, 3));
  scene.add(new THREE.Points(trail, new THREE.PointsMaterial({ color: "#eab47b", size: .069 })));

  const pickTargets = locations.map(([x, , z], index) => {
    const item = new THREE.Mesh(new THREE.BoxGeometry(6.9, 2.8, 5.3), new THREE.MeshBasicMaterial({ visible: false }));
    item.position.set(x, 1.15, z);
    item.userData.stop = index; scene.add(item);
    return item;
  });
  const dynamic = new Set<THREE.Object3D>([...goods.flat(), ...visitors, ...Object.values(accents).flat()]);
  for (const display of displays) batchStaticDetails(display, dynamic);
  return { goods, visitors, pickTargets, light, route, beacon, accents };
}

function batchStaticDetails(room: THREE.Group, dynamic: Set<THREE.Object3D>) {
  const batches = new Map<string, THREE.Mesh[]>();
  function collect(parent: THREE.Object3D) {
    for (const child of parent.children) {
      if (dynamic.has(child)) continue;
      if (child instanceof THREE.Mesh && child.material instanceof THREE.Material) {
        const key = [child.geometry.uuid, child.material.uuid, child.castShadow, child.receiveShadow].join(":");
        const batch = batches.get(key) ?? [];
        batch.push(child);
        batches.set(key, batch);
      }
      collect(child);
    }
  }
  collect(room);
  room.updateWorldMatrix(true, true);
  const inverse = room.matrixWorld.clone().invert();
  const matrix = new THREE.Matrix4();
  for (const batch of batches.values()) {
    if (batch.length < 3) continue;
    const [sample] = batch;
    const instances = new THREE.InstancedMesh(sample.geometry, sample.material, batch.length);
    instances.castShadow = sample.castShadow;
    instances.receiveShadow = sample.receiveShadow;
    batch.forEach((mesh, index) => {
      instances.setMatrixAt(index, matrix.multiplyMatrices(inverse, mesh.matrixWorld));
      mesh.removeFromParent();
    });
    room.add(instances);
  }
}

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
  const plane = new THREE.PlaneGeometry(1, 1);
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

  function sign(parent: THREE.Object3D, title: string, subtitle: string, width: number, height: number, xyz: [number, number, number]) {
    box(parent, brass, [width + .05, height + .05, .04], xyz);
    const map = texture(512, 160, (ctx) => {
      ctx.fillStyle = "#281622"; ctx.fillRect(0, 0, 512, 160);
      ctx.strokeStyle = "#bd8052"; ctx.strokeRect(7, 7, 498, 146);
      ctx.fillStyle = "#ffe4a1"; ctx.font = "bold 57px Georgia"; ctx.textAlign = "center";
      ctx.fillText(title, 256, 76, 474);
      ctx.fillStyle = "#f8dbb0"; ctx.font = "20px monospace"; ctx.fillText(subtitle, 256, 124, 466);
    });
    const lettering = mount(parent, plane, new THREE.MeshBasicMaterial({ map }), [width, height, 1], [xyz[0], xyz[1], xyz[2] + .024]);
    lettering.castShadow = false; lettering.receiveShadow = false;
  }

  const displays = locations.map(([x, y, z], i) => {
    const group = new THREE.Group(); group.position.set(x, y, z); scene.add(group);
    box(group, ink, [7.2, .39, 5.6], [0, -.23, 0]);
    box(group, brass, [7.2, .055, 5.66], [0, -.10, 0]);
    box(group, i === 2 ? stone : wine, [6.96, .12, 5.38], [0, -.035, 0]);
    for (const side of [-1, 1]) {
      box(group, warm, [5.87, .015, .022], [0, .037, side * 2.54]);
      box(group, warm, [.022, .015, 4.28], [side * 3.35, .037, 0]);
      for (const z of [-2.32, 2.32]) drum(group, brass, [.13, .065, .13], [side * 3.16, .062, z]);
    }
    return group;
  });

  const market = displays[0];
  for (const x of [-2.04, 2.04]) for (const z of [-1.31, 1.05]) {
    box(market, bark, [.17, 2.91, .17], [x, 1.52, z]);
    box(market, brass, [.22, .13, .22], [x, .15, z]);
    box(market, brass, [.22, .09, .22], [x, 2.52, z]);
  }
  box(market, timber, [4.25, .17, 1.77], [0, 1.14, .35]);
  box(market, wine, [3.95, .87, .18], [0, .65, 1.08]);
  box(market, brass, [3.95, .04, .21], [0, .37, 1.09]);
  for (let slat = 0; slat < 24; slat++) box(market, timber, [.046, .63, .065], [-1.76 + slat * .151, .71, 1.19]);
  sign(market, "JANPATH", "01  /  MARKET", 1.7, .5, [0, .77, 1.24]);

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
      drum(item, index % 2 ? wine : brass, [.29, .49, .29], [0, .245, 0]);
      drum(item, cream, [.26, .13, .26], [0, .30, 0]);
      drum(item, brass, [.17, .075, .17], [0, .516, 0]);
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

  const arena = displays[1];
  drum(arena, ink, [4.5, .28, 4.5], [0, .17, -.32]);
  drum(arena, brass, [4.23, .09, 4.23], [0, .34, -.32]);
  drum(arena, wine, [4.04, .09, 4.04], [0, .41, -.32]);
  const portal = new THREE.TorusGeometry(1.65, .055, 10, 50);
  mount(arena, portal, cold, [1.2, 1.08, 1], [0, 1.8, -1.13]);
  mount(arena, portal, warm, [1.12, 1, 1], [0, 1.8, -1.12]);
  mount(arena, new THREE.TorusGeometry(1.88, .017, 5, 62), warm, [1, 1, 1], [0, .461, -.32]).rotation.x = Math.PI / 2;
  for (let step = 0; step < 3; step++) {
    box(arena, ink, [1.38 + step * .21, .09, .43], [0, .365 - step * .086, 1.57 + step * .27]);
    box(arena, brass, [1.37 + step * .21, .023, .033], [0, .414 - step * .086, 1.73 + step * .27]);
  }
  for (const side of [-1, 1]) {
    box(arena, ink, [.47, 1.31, .36], [side * 2.22, .71, -.94]);
    for (const y of [.45, .93]) drum(arena, brass, [.25, .07, .25], [side * 2.22, y, -.74]).rotation.x = Math.PI / 2;
  }
  drum(arena, brass, [.52, .09, .52], [0, .51, -.16]);
  drum(arena, brass, [.043, 1.04, .043], [0, 1.03, -.16]);
  drum(arena, ink, [.2, .35, .2], [.03, 1.66, -.11]).rotation.z = -.34;
  mount(arena, sphere, blue, [.19, .17, .18], [.11, 1.81, -.1]);
  sign(arena, "ARENA", "02  /  TAKE THE MIC", 1.42, .36, [2.25, .35, 2.12]);

  const immersion = displays[2];
  const arch = new THREE.Shape();
  arch.moveTo(-2.05, 0); arch.lineTo(-2.05, 3); arch.lineTo(2.05, 3); arch.lineTo(2.05, 0);
  arch.lineTo(.83, 0); arch.lineTo(.83, 1.55);
  arch.absarc(0, 1.55, .83, 0, Math.PI);
  arch.lineTo(-.83, 0); arch.lineTo(-2.05, 0);
  const masonry = new THREE.ExtrudeGeometry(arch, { depth: .54, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2, curveSegments: 24 });
  mount(immersion, masonry, stone, [1, 1, 1], [0, .12, -.7]);
  for (const y of [2.55, 2.87, 3.12]) box(immersion, cream, [4.44, .15, .8], [0, y, -.44]);
  for (const x of [-1.47, 1.47]) {
    box(immersion, cream, [.49, 2.37, .18], [x, 1.24, -.05]);
    box(immersion, brass, [.53, .11, .23], [x, .20, -.01]);
    box(immersion, cream, [.63, .09, .23], [x, 2.35, -.01]);
    box(immersion, stone, [.22, 1.61, .032], [x, 1.32, .06]);
    for (const y of [.48, .56, 2.16]) box(immersion, cream, [.57, .048, .21], [x, y, -.012]);
    drum(immersion, brass, [.22, .045, .22], [x, 2.48, -.015]).rotation.x = Math.PI / 2;
  }
  box(immersion, stone, [3.74, .35, .63], [0, 3.32, -.46]);
  box(immersion, cream, [3.28, .14, .53], [0, 3.56, -.46]);
  const arcade = new THREE.Group();
  arcade.position.set(2.02, .08, -1.79);
  arcade.rotation.y = -.67;
  immersion.add(arcade);
  for (const height of [.12, 1.32, 1.49]) box(arcade, cream, [2.55, .13, .58], [0, height, 0]);
  for (let i = 0; i < 5; i++) {
    const x = -1.12 + .56 * i;
    drum(arcade, cream, [.15, 1.04, .15], [x, .71, .06]);
    box(arcade, stone, [.23, .11, .22], [x, .25, .06]);
    box(arcade, stone, [.23, .10, .22], [x, 1.2, .06]);
  }
  for (let step = 0; step < 5; step++) {
    box(immersion, stone, [2.44 + step * .26, .1, .34], [0, .54 - step * .09, .15 + step * .34]);
    box(immersion, warm, [2.34 + step * .26, .014, .018], [0, .594 - step * .09, .318 + step * .34]);
  }
  sign(immersion, "DELHI", "03  /  IN THE FIELD", 1.95, .47, [0, 2.87, -.018]);

  const commons = displays[3];
  drum(commons, ink, [3.36, .13, 3.36], [0, .14, -.28]);
  drum(commons, brass, [.44, .64, .44], [0, .46, -.28]);
  drum(commons, timber, [2.73, .17, 2.73], [0, .83, -.28]);
  drum(commons, cold, [2.37, .02, 2.37], [0, .925, -.28]);
  drum(commons, ink, [2.31, .035, 2.31], [0, .93, -.28]);
  mount(commons, new THREE.TorusGeometry(.54, .012, 5, 45), brass, [1, 1, 1], [0, .958, -.28]).rotation.x = Math.PI / 2;
  drum(commons, blue, [.31, .08, .31], [0, .98, -.28]);
  for (let i = 0; i < 6; i++) {
    const chair = new THREE.Group(); commons.add(chair);
    const angle = i * Math.PI / 3;
    chair.position.set(Math.cos(angle) * 1.93, 0, Math.sin(angle) * 1.93 - .28);
    chair.rotation.y = -angle + Math.PI / 2;
    box(chair, brass, [.37, .47, .37], [0, .32, 0]);
    box(chair, wine, [.55, .10, .51], [0, .57, 0]);
    box(chair, wine, [.57, .46, .1], [0, .77, .25]);
    for (const x of [-.27, .27]) box(chair, brass, [.034, .21, .49], [x, .69, .02]);
    box(commons, cream, [.32, .026, .26], [Math.cos(angle) * .79, .962, Math.sin(angle) * .79 - .28]).rotation.y = -angle;
  }
  sign(commons, "COMMONS", "04  /  CAMPUS", 2.13, .48, [0, .39, 2.16]);

  const workshop = displays[4];
  box(workshop, ink, [4.55, 2.37, .2], [0, 1.53, -1.02]);
  box(workshop, brass, [4.75, .17, .3], [0, 2.78, -1]);
  for (const x of [-2.24, 2.24]) box(workshop, brass, [.17, 2.64, .31], [x, 1.39, -1]);
  for (let row = 0; row < 5; row++) for (let column = 0; column < 15; column++) {
    const peg = drum(workshop, row === 3 ? stone : brass, [.046, .035, .046], [-1.91 + column * .273, .71 + row * .367, -.895]);
    peg.rotation.x = Math.PI / 2;
    peg.castShadow = false;
  }
  for (const [i, mat] of [blue, cream, wine].entries()) {
    box(workshop, mat, [.72, .66, .08], [-1.35 + i * 1.35, 1.87, -.85]).rotation.z = (i - 1) * .14;
    box(workshop, warm, [.52, .046, .021], [-1.35 + i * 1.35, 1.96, -.797]);
  }
  box(workshop, timber, [4.75, .18, 1.46], [0, 1.02, .34]);
  for (const x of [-2.09, 2.09]) {
    box(workshop, brass, [.17, .95, 1.05], [x, .53, .34]);
    drum(workshop, ink, [.22, .11, .22], [x, .10, .82]);
  }
  for (const [i, mat] of [wine, blue, cream].entries()) {
    box(workshop, mat, [.71, .067, .54], [-1.37 + i * 1.13, 1.14, .45]).rotation.y = (i - 1) * .23;
  }
  sign(workshop, "WORKSHOP", "05  /  PROJECTS LAB", 2.46, .47, [0, .69, 1.07]);

  const library = displays[5];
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
  sign(library, "LIBRARY", "06  /  PROGRAMMES", 2.25, .49, [0, 3.03, -.37]);

  const welcome = displays[6];
  const halo = new THREE.TorusGeometry(1.55, .046, 8, 60);
  mount(welcome, halo, cold, [1.15, 1, 1], [0, 1.84, -1.24]);
  mount(welcome, halo, warm, [1.03, .91, 1], [0, 1.84, -1.23]);
  const desk = new THREE.Group();
  welcome.add(desk);
  for (const [i, mat] of [wine, timber, wine].entries()) {
    const panel = box(desk, mat, [1.51, .98, .25], [(i - 1) * 1.4, .59, .74 - Math.abs(i - 1) * .21]);
    panel.rotation.y = (i - 1) * .3;
    const top = box(desk, brass, [1.55, .064, .68], [panel.position.x, 1.09, panel.position.z - .17]);
    top.rotation.y = panel.rotation.y;
  }
  sign(welcome, "INTERACTUP", "07  /  WELCOME DESK", 2.33, .54, [0, 1.92, -1.03]);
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
  return { goods, visitors, pickTargets, light, route, beacon };
}

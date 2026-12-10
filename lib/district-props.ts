import * as THREE from "three";
import { programmes } from "../data/programmes";
import { districtIndex } from "./district-stops";
import { wrapText } from "./exports";
import { topics } from "./prompts";

export type PropHelpers = {
  box: (parent: THREE.Object3D, mat: THREE.Material, size: [number, number, number], at: [number, number, number]) => THREE.Mesh;
  drum: (parent: THREE.Object3D, mat: THREE.Material, size: [number, number, number], at: [number, number, number]) => THREE.Mesh;
  mount: (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    size: [number, number, number],
    at: [number, number, number],
  ) => THREE.Mesh;
  standard: (color: string, metalness?: number, roughness?: number) => THREE.MeshStandardMaterial;
  wire: (parent: THREE.Object3D, mat: THREE.Material, vectors: [number, number, number][], radius: number) => THREE.CatmullRomCurve3;
  materials: {
    brass: THREE.MeshStandardMaterial;
    ink: THREE.MeshStandardMaterial;
    wine: THREE.MeshStandardMaterial;
    cream: THREE.MeshStandardMaterial;
    blue: THREE.MeshStandardMaterial;
    stone: THREE.MeshStandardMaterial;
    bark: THREE.MeshStandardMaterial;
    timber: THREE.MeshStandardMaterial;
    warm: THREE.MeshBasicMaterial;
  };
  geometries: {
    sphere: THREE.BufferGeometry;
  };
};

function makeCanvasTexture(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { canvas, ctx, texture };
}

export function buildArenaPrompt(stage: THREE.Group, h: PropHelpers) {
  const { canvas, ctx, texture } = makeCanvasTexture(960, 336);
  const { brass, ink } = h.materials;
  h.box(stage, ink, [2.88, 1.19, .085], [0, 2.32, -1.306]).castShadow = false;
  h.box(stage, brass, [2.93, 1.22, .045], [0, 2.32, -1.34]).castShadow = false;
  const screen = h.mount(stage, new THREE.PlaneGeometry(2.78, 1.08),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, fog: false }), [1, 1, 1], [0, 2.32, -1.25]);
  screen.castShadow = screen.receiveShadow = false;
  let previous = "";

  function update(prompt = topics.Reflection[0], phase = "") {
    const signature = `${phase}|${prompt}`;
    if (signature === previous) return;
    previous = signature;
    ctx.fillStyle = "#1d1422";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = phase === "Speaking" ? "#790c35" : "#2d1e30";
    ctx.fillRect(0, 0, canvas.width, 69);

    ctx.fillStyle = "#ffdd85";
    ctx.font = "700 34px monospace";
    ctx.fillText("PROMPT", 38, 47);

    ctx.fillStyle = "#fff6ea";
    let font = 78;
    ctx.font = `700 ${font}px Arial, sans-serif`;
    let lines = wrapText(ctx, prompt, canvas.width - 76);
    while (lines.length * font * 1.12 > 238) {
      font -= 2;
      ctx.font = `700 ${font}px Arial, sans-serif`;
      lines = wrapText(ctx, prompt, canvas.width - 76);
    }
    const lineHeight = font * 1.12;
    const baseline = 69 + (canvas.height - 69 - lines.length * lineHeight) / 2 + font * .87;
    lines.forEach((line, index) => ctx.fillText(line, 38, baseline + index * lineHeight));
    texture.needsUpdate = true;
  }

  update();
  return { update };
}

export function buildLibraryScene(library: THREE.Group, h: PropHelpers) {
  const dynamic: THREE.Object3D[] = [];
  const subTargets: THREE.Object3D[] = [];
  const { brass, ink, wine, cream, blue, stone, timber, warm } = h.materials;

  // Bookshelf frame + warm woven runner beneath podium
  for (const x of [-2.27, 0, 2.27]) h.box(library, brass, [0.12, 2.91, 0.68], [x, 1.51, -0.78]);
  h.box(library, ink, [4.5, 2.77, 0.1], [0, 1.53, -1.08]);
  h.box(library, wine, [3.1, 0.02, 1.85], [0, 0.055, 1.25]);
  h.box(library, brass, [3.22, 0.015, 1.97], [0, 0.048, 1.25]);

  // 15 distinct programme volumes across 3 shelves (5 per shelf)
  const palette = [wine, blue, cream, stone, h.standard("#4b5f69", 0.18, 0.45)];
  const volumes: { book: THREE.Group; cover: THREE.MeshStandardMaterial; restZ: number; pull: number }[] = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 0.39 + shelf * 0.72;
    h.box(library, timber, [4.65, 0.095, 0.75], [0, y, -0.74]);
    h.box(library, warm, [4.45, 0.017, 0.02], [0, y - 0.04, -0.35]).castShadow = false;
  }

  programmes.forEach((programme, idx) => {
    const shelf = 2 - Math.floor(idx / 5);
    const slot = idx % 5;
    const shelfY = 0.39 + shelf * 0.72;
    const height = .455 + (idx * 3 % 6) * .019;
    const x = [-1.89, -1.25, -.53, .74, 1.61][slot];
    const z = -.625;
    const y = shelfY + 0.055 + height / 2;

    const book = new THREE.Group();
    book.position.set(x, y, z);
    library.add(book);
    dynamic.push(book);

    const coverMat = palette[idx % palette.length].clone();
    coverMat.emissive.set("#ffc47f");
    volumes.push({ book, cover: coverMat, restZ: z, pull: 0 });
    const thickness = .20 + idx % 4 * .022;
    const spine = h.box(book, coverMat, [thickness, height, .044], [0, 0, .158]);
    for (const side of [-1, 1]) {
      h.box(book, coverMat, [.025, height, .334], [side * (thickness - .025) / 2, 0, -.008]);
    }
    h.box(book, cream, [thickness - .045, height * .92, .30], [0, 0, -.023]).castShadow = false;
    for (const y of [-.32, .36]) h.box(book, brass, [thickness * .84, .012, .012], [0, height * y, .183]).castShadow = false;
    const label = makeCanvasTexture(128, 256);
    label.ctx.fillStyle = idx % 5 === 2 ? "#532c35" : "#ffebbd";
    label.ctx.textAlign = "center";
    label.ctx.font = "bold 29px Georgia";
    wrapText(label.ctx, programme.name, 112).slice(0, 5).forEach((line, row) => label.ctx.fillText(line, 64, 62 + row * 33));
    label.ctx.font = "bold 18px monospace";
    label.ctx.fillText(String(idx + 1).padStart(2, "0"), 64, 230);
    label.texture.needsUpdate = true;
    h.mount(book, new THREE.PlaneGeometry(thickness * .89, height * .86),
      new THREE.MeshBasicMaterial({ map: label.texture, transparent: true, alphaTest: .2 }), [1, 1, 1], [0, 0, .187]).castShadow = false;
    spine.receiveShadow = false;
    const band = h.box(book, brass, [0.16, 0.035, 0.015], [0, height * 0.25, 0.182]);
    band.castShadow = false;
    band.receiveShadow = false;

    // Companion decorative books beside the interactive volume
    const neighborX = x + (slot % 2 === 0 ? 0.26 : -0.26);
    const nh = height * 0.88;
    h.box(library, palette[(idx + 2) % palette.length], [0.15, nh, 0.32], [neighborX, shelfY + 0.055 + nh / 2, z]).rotation.z =
      slot % 2 === 0 ? -0.07 : 0.06;

    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.56, 0.52), hitMat);
    hit.position.z = .08;
    hit.userData = { stop: districtIndex.library, book: idx };
    book.add(hit);
    subTargets.push(hit);


  });

  // Top decorative archive boxes & brass bookends
  for (const bx of [-1.7, 0.8, 1.7]) {
    h.box(library, stone, [0.56, 0.22, 0.42], [bx, 2.68, -0.72]);
    h.box(library, brass, [0.16, 0.04, 0.02], [bx, 2.68, -0.50]).castShadow = false;
  }

  // Central reading podium + hinged open book spread showing live programme content
  h.drum(library, ink, [1.94, 0.18, 1.94], [0, 0.16, 1.39]);
  h.drum(library, brass, [0.24, 0.51, 0.24], [0, 0.4, 1.39]);
  h.drum(library, timber, [1.39, 0.12, 1.39], [0, 0.68, 1.39]);

  // Brass floor reading lamp beside podium
  h.drum(library, ink, [0.34, 0.06, 0.34], [-1.32, 0.09, 1.15]);
  h.drum(library, brass, [0.05, 1.55, 0.05], [-1.32, 0.86, 1.15]);
  h.drum(library, cream, [0.38, 0.22, 0.38], [-1.18, 1.62, 1.18]).rotation.z = -0.25;
  h.drum(library, warm, [0.26, 0.02, 0.26], [-1.18, 1.53, 1.18]).castShadow = false;

  const spreadBoard = makeCanvasTexture(768, 440);
  const spreadMat = new THREE.MeshBasicMaterial({ map: spreadBoard.texture, toneMapped: false });

  const openBook = new THREE.Group();
  openBook.position.set(0, 0.78, 1.39);
  openBook.rotation.x = 0.22;
  library.add(openBook);
  dynamic.push(openBook);

  h.box(openBook, wine, [0.92, 0.04, 0.58], [0, 0, 0]);
  const leftLeaf = new THREE.Group();
  leftLeaf.position.set(-0.02, 0.03, 0);
  leftLeaf.rotation.z = 0.08;
  openBook.add(leftLeaf);
  h.box(leftLeaf, cream, [0.42, 0.03, 0.52], [-0.21, 0, 0]);

  const rightLeaf = new THREE.Group();
  rightLeaf.position.set(0.02, 0.03, 0);
  rightLeaf.rotation.z = -0.08;
  openBook.add(rightLeaf);
  h.box(rightLeaf, cream, [0.42, 0.03, 0.52], [0.21, 0, 0]);

  const spreadPlane = h.mount(openBook, new THREE.PlaneGeometry(0.84, 0.49), spreadMat, [1, 1, 1], [0, 0.056, 0]);
  spreadPlane.rotation.x = -Math.PI / 2;
  spreadPlane.castShadow = false;

  let activeIndex = -1;
  let flipTimer = 1;

  function paintSpread(index: number) {
    const item = programmes[index] ?? programmes[0];
    const { ctx, canvas, texture } = spreadBoard;
    ctx.fillStyle = "#f9efdf";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Center gutter shadow
    const gutter = ctx.createLinearGradient(canvas.width / 2 - 22, 0, canvas.width / 2 + 22, 0);
    gutter.addColorStop(0, "rgba(121,12,53,0)");
    gutter.addColorStop(0.5, "rgba(25,30,41,0.18)");
    gutter.addColorStop(1, "rgba(121,12,53,0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(canvas.width / 2 - 22, 0, 44, canvas.height);

    // Left page: index & category badge
    ctx.strokeStyle = "#790c35";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, canvas.width / 2 - 48, canvas.height - 48);
    ctx.fillStyle = "#790c35";
    ctx.font = "600 18px monospace";
    ctx.fillText(`PROGRAMME ${String(index + 1).padStart(2, "0")} / ${programmes.length}`, 44, 68);
    ctx.fillStyle = "#c6e8fa";
    ctx.fillRect(44, 92, canvas.width / 2 - 92, 42);
    ctx.fillStyle = "#790c35";
    ctx.font = "bold 19px Arial, sans-serif";
    ctx.fillText(item.category.toUpperCase(), 58, 119);

    ctx.fillStyle = "#191e29";
    ctx.font = "bold 36px Georgia, serif";
    wrapText(ctx, item.name, canvas.width / 2 - 96).slice(0, 4).forEach((line, i) => {
      ctx.fillText(line, 44, 194 + i * 44);
    });

    // Right page: format & summary
    const rx = canvas.width / 2 + 32;
    ctx.fillStyle = "#790c35";
    ctx.font = "600 17px monospace";
    ctx.fillText(`FORMAT · ${item.format.toUpperCase()}`, rx, 68);
    ctx.fillStyle = "#191e29";
    ctx.font = "24px Arial, sans-serif";
    wrapText(ctx, item.description, canvas.width / 2 - 72).slice(0, 6).forEach((line, i) => {
      ctx.fillText(line, rx, 132 + i * 34);
    });
    ctx.fillStyle = "#790c35";
    ctx.font = "600 17px monospace";
    ctx.fillText(item.audience.join(" · ").toUpperCase(), rx, canvas.height - 46);
    texture.needsUpdate = true;
  }

  function update(selected: number, dt: number, reduced: boolean) {
    const idx = ((selected % programmes.length) + programmes.length) % programmes.length;
    if (idx !== activeIndex) {
      activeIndex = idx;
      paintSpread(idx);
      flipTimer = reduced ? 1 : 0;
    }
    if (flipTimer < 1) {
      flipTimer = Math.min(1, flipTimer + dt * 2.1);
    }
    const eased = THREE.MathUtils.smoothstep(flipTimer, 0, 1);

    const slide = reduced ? 1 : 1 - Math.exp(-dt * 9);
    for (const [index, volume] of volumes.entries()) {
      volume.pull = THREE.MathUtils.lerp(volume.pull, Number(index === idx), slide);
      volume.book.position.z = volume.restZ + volume.pull * .245;
      volume.cover.emissiveIntensity = .025 + volume.pull * .52;
    }

    // Subtle lift & cover settle on the podium book when flipping programmes
    const pulse = Math.sin(Math.PI * eased);
    openBook.position.y = 0.78 + pulse * 0.09;
    openBook.rotation.y = Math.sin(Math.PI * eased) * 0.14;
    leftLeaf.rotation.z = 0.08 + pulse * 0.35;
    rightLeaf.rotation.z = -0.08 - pulse * 0.35;

  }

  paintSpread(0);
  return { dynamic, subTargets, update };
}

const briefSpecs = [
  { label: "01 · CAMPUS EVENT", headline: "One skill. One hour.", accent: "#790c35", bg: "#f9efdf" },
  { label: "02 · LOCAL MAKER", headline: "Meet the maker.", accent: "#191e29", bg: "#c6e8fa" },
  { label: "03 · REUSE DRIVE", headline: "Second semester.", accent: "#790c35", bg: "#ffdd85" },
] as const;

export function buildWorkshopScene(workshop: THREE.Group, h: PropHelpers) {
  const dynamic: THREE.Object3D[] = [];
  const subTargets: THREE.Object3D[] = [];
  const { brass, ink, wine, cream, blue, stone, timber, warm } = h.materials;

  // Pegboard + brass frame
  h.box(workshop, ink, [4.55, 2.37, 0.2], [0, 1.53, -1.02]);
  h.box(workshop, brass, [4.75, 0.17, 0.3], [0, 2.78, -1]);
  for (const x of [-2.24, 2.24]) h.box(workshop, brass, [0.17, 2.64, 0.31], [x, 1.39, -1]);
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 15; column++) {
      const peg = h.drum(workshop, row === 3 ? stone : brass, [0.046, 0.035, 0.046], [-1.91 + column * 0.273, 0.71 + row * 0.367, -0.895]);
      peg.rotation.x = Math.PI / 2;
      peg.castShadow = false;
    }
  }

  // Hanging tools on right side of pegboard (T-square, shears, blueprint roll)
  h.box(workshop, brass, [0.06, 0.92, 0.03], [1.45, 1.88, -0.84]);
  h.box(workshop, brass, [0.46, 0.06, 0.03], [1.45, 2.31, -0.84]);
  h.box(workshop, stone, [0.07, 0.56, 0.04], [1.88, 1.98, -0.84]).rotation.z = 0.16;

  // Workbench + lower storage shelf + material tubes
  h.box(workshop, timber, [4.75, 0.18, 1.46], [0, 1.02, 0.34]);
  h.box(workshop, timber, [4.25, 0.08, 1.08], [0, 0.36, 0.32]);
  for (const x of [-2.09, 2.09]) {
    h.box(workshop, brass, [0.17, 0.95, 1.05], [x, 0.53, 0.34]);
    h.drum(workshop, ink, [0.22, 0.11, 0.22], [x, 0.10, 0.82]);
  }
  // Cutting mat + precision calipers, steel scale, sketchbook & pen cup
  const cuttingMat = h.standard("#356159", 0.07, 0.87);
  const workSurface = new THREE.Group();
  workSurface.position.set(0.35, 1.12, 0.37);
  workshop.add(workSurface);
  h.box(workSurface, cuttingMat, [1.72, 0.019, 0.92], [0, 0, 0]);
  for (let i = 1; i < 12; i++) h.box(workSurface, cream, [0.006, 0.003, 0.88], [-0.84 + i * 0.14, 0.013, 0]).castShadow = false;
  for (let i = 1; i < 6; i++) h.box(workSurface, cream, [1.68, 0.003, 0.005], [0, 0.013, -0.44 + i * 0.15]).castShadow = false;

  // Brass calipers & ruler on workbench
  h.box(workshop, brass, [0.78, 0.015, 0.09], [-1.35, 1.13, 0.72]).rotation.y = 0.18;
  h.box(workshop, cream, [0.62, 0.045, 0.46], [-1.52, 1.14, 0.12]).rotation.y = -0.14;
  h.box(workshop, wine, [0.63, 0.018, 0.06], [-1.52, 1.17, 0.33]).rotation.y = -0.14;

  // Tape dispenser, ink jars, ceramic pen cup with pencils
  h.drum(workshop, brass, [0.25, 0.14, 0.25], [-0.88, 1.196, 0.72]);
  h.drum(workshop, ink, [0.14, 0.143, 0.14], [-0.88, 1.198, 0.72]);
  h.drum(workshop, stone, [0.18, 0.24, 0.18], [1.72, 1.24, -0.05]);
  for (let p = 0; p < 3; p++) {
    h.drum(workshop, [wine, brass, blue][p], [0.024, 0.28, 0.024], [1.7 + (p - 1) * 0.03, 1.38, -0.05]).rotation.z = (p - 1) * 0.18;
  }
  h.box(workshop, ink, [0.27, 0.25, 0.34], [1.80, 1.20, 0.74]);
  h.box(workshop, brass, [0.55, 0.05, 0.29], [1.80, 1.27, 0.79]);
  for (const x of [1.65, 1.96]) h.box(workshop, stone, [0.08, 0.11, 0.31], [x, 1.31, 0.8]);

  // Articulated lamp + coiled cord
  const lamp = h.wire(workshop, ink, [[1.86, 1.08, -0.51], [1.77, 1.73, -0.55], [1.46, 2.34, -0.57], [1.05, 2.34, -0.35]], 0.037);
  const hood = lamp.getPoint(1);
  h.drum(workshop, brass, [0.45, 0.18, 0.40], [hood.x, hood.y, hood.z]);
  h.drum(workshop, warm, [0.32, 0.018, 0.31], [hood.x, hood.y - 0.096, hood.z]).castShadow = false;
  h.wire(workshop, ink, [[1.86, 1.08, -0.51], [2.02, 0.92, -0.62], [1.92, 0.65, -0.78]], 0.016);

  // 3 Interactive Physical Campaign Brief Sheets with custom CanvasTextures
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const sheets = briefSpecs.map((spec, idx) => {
    const sheetBoard = makeCanvasTexture(256, 320);
    const { ctx, canvas, texture } = sheetBoard;
    ctx.fillStyle = spec.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
    ctx.fillStyle = spec.accent;
    ctx.fillRect(24, 24, canvas.width - 48, 46);
    ctx.fillStyle = spec.bg;
    ctx.font = "bold 18px monospace";
    ctx.fillText(spec.label, 36, 54);
    ctx.fillStyle = spec.accent;
    ctx.font = "bold 28px Georgia, serif";
    wrapText(ctx, spec.headline, canvas.width - 64).forEach((line, l) => ctx.fillText(line, 32, 126 + l * 34));
    ctx.fillStyle = "#c6e8fa";
    ctx.fillRect(32, 224, 56, 56);
    ctx.fillStyle = "#790c35";
    ctx.fillRect(98, 224, 56, 56);
    ctx.fillStyle = "#ffdd85";
    ctx.fillRect(164, 224, 56, 56);
    texture.needsUpdate = true;

    const pinX = -1.45 + idx * 0.82;
    const pinY = 2.02 + (idx % 2) * 0.14;
    const pinZ = -0.84;

    // Brass pin remains on board
    h.box(workshop, brass, [0.10, 0.09, 0.045], [pinX, pinY + 0.31, pinZ + 0.02]);

    const sheetGroup = new THREE.Group();
    sheetGroup.position.set(pinX, pinY, pinZ);
    workshop.add(sheetGroup);
    dynamic.push(sheetGroup);

    const sheetMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.72, side: THREE.DoubleSide });
    h.box(sheetGroup, cream, [0.54, 0.66, 0.012], [0, 0, 0]);
    const face = h.mount(sheetGroup, new THREE.PlaneGeometry(0.51, 0.63), sheetMat, [1, 1, 1], [0, 0, 0.008]);
    face.castShadow = false;

    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 0.25), hitMat);
    hit.position.set(pinX, pinY, pinZ + 0.08);
    hit.userData = { stop: districtIndex.workshop, sheet: idx };
    workshop.add(hit);
    subTargets.push(hit);

    return {
      group: sheetGroup,
      pinX,
      pinY,
      pinZ,
      pinRotZ: (idx - 1) * 0.11,
      blend: idx === 0 ? 1 : 0,
    };
  });

  function update(selected: number, dt: number, reduced: boolean) {
    const idx = ((selected % sheets.length) + sheets.length) % sheets.length;
    sheets.forEach((sheet, i) => {
      const target = i === idx ? 1 : 0;
      sheet.blend = reduced ? target : sheet.blend + (target - sheet.blend) * Math.min(1, dt * 6.5);
      const u = THREE.MathUtils.smoothstep(sheet.blend, 0, 1);
      const lift = Math.sin(Math.PI * u) * 0.55;

      // Desk destination on cutting mat
      const deskX = 0.28 + (i - 1) * 0.04;
      const deskY = 1.155;
      const deskZ = 0.36;

      sheet.group.position.set(
        THREE.MathUtils.lerp(sheet.pinX, deskX, u),
        THREE.MathUtils.lerp(sheet.pinY, deskY, u) + lift,
        THREE.MathUtils.lerp(sheet.pinZ, deskZ, u) + Math.sin(Math.PI * u) * 0.25,
      );
      sheet.group.rotation.set(
        THREE.MathUtils.lerp(0, -Math.PI / 2, u),
        THREE.MathUtils.lerp(0, 0.08, u),
        THREE.MathUtils.lerp(sheet.pinRotZ, 0.05, u),
      );
      const s = 1 + u * 0.38;
      sheet.group.scale.set(s, s, 1);
    });
  }

  return { dynamic, subTargets, update };
}

export function buildDelhiCourtyard(immersion: THREE.Group, h: PropHelpers) {
  const { brass, ink, cream, stone, bark } = h.materials;
  const water = h.standard("#356178", 0.58, 0.14);
  const foliageDark = h.standard("#33534b", 0.05, 0.85);
  const foliageMid = h.standard("#476b5e", 0.05, 0.82);
  const redPaving = h.standard("#7e453b", 0.06, 0.88);
  const warmBulb = h.materials.warm;

  // Extended ceremonial sandstone plaza & reflecting water pools flanking India Gate axis
  h.box(immersion, redPaving, [7.6, 0.04, 5.2], [0, 0.05, 0.1]);
  for (const side of [-1, 1]) {
    // Reflecting channels along the central vista
    h.box(immersion, cream, [0.48, 0.05, 1.85], [side * 1.18, 0.085, 1.05]);
    h.box(immersion, water, [0.36, 0.055, 1.72], [side * 1.18, 0.09, 1.05]).castShadow = false;

    // Boulevard trees framing the courtyard
    for (const tz of [-1.75, 0.35, 1.95]) {
      const tx = side * 3.18;
      h.drum(immersion, bark, [0.11, 0.62, 0.11], [tx, 0.38, tz]);
      h.mount(immersion, h.geometries.sphere, foliageDark, [0.56, 0.44, 0.56], [tx, 0.84, tz]);
      h.mount(immersion, h.geometries.sphere, foliageMid, [0.42, 0.35, 0.42], [tx + side * 0.12, 1.04, tz - 0.08]);
    }

    // Heritage iron & brass streetlamps
    for (const lz of [-0.55, 1.55]) {
      const lx = side * 1.52;
      h.drum(immersion, ink, [0.14, 0.08, 0.14], [lx, 0.12, lz]);
      h.drum(immersion, ink, [0.036, 0.78, 0.036], [lx, 0.52, lz]);
      h.drum(immersion, brass, [0.09, 0.04, 0.09], [lx, 0.92, lz]);
      h.mount(immersion, h.geometries.sphere, warmBulb, [0.11, 0.14, 0.11], [lx, 1.0, lz]).castShadow = false;
    }

    // Low stone bollards at entrance edge
    for (const bx of [0.58, 0.86]) {
      h.drum(immersion, stone, [0.075, 0.19, 0.075], [side * bx, 0.18, 2.24]);
    }
  }

  // Distant perimeter Lutyens colonnade silhouettes framing the back horizon
  for (let p = -5; p <= 5; p++) {
    if (Math.abs(p) <= 1) continue;
    const px = p * 0.56;
    h.box(immersion, stone, [0.14, 0.66, 0.14], [px, 0.41, -2.32]);
  }
  h.box(immersion, cream, [6.4, 0.10, 0.24], [0, 0.78, -2.32]);
}

export function buildCampusCommunity(commons: THREE.Group, h: PropHelpers) {
  const dynamic: THREE.Object3D[] = [];
  const { brass, ink, blue, stone } = h.materials;
  const skins = ["#9a5f4c", "#b87f5a", "#c8976d", "#845544"].map((c) => h.standard(c, 0.04, 0.84));
  const outfits = [blue, h.standard("#476a68", 0.14, 0.68), h.standard("#c7975e", 0.12, 0.72), h.standard("#4f516f", 0.16, 0.62)];
  const hairMat = h.standard("#29212a", 0.08, 0.76);
  const trouserMat = h.standard("#2f2c3a", 0.1, 0.8);

  // Chairs 0, 1, 2, 4 have seated participants; chairs 3 and 5 remain open & welcoming
  const occupiedChairs = [0, 1, 2, 4];
  const characters: {
    group: THREE.Group;
    torso: THREE.Group;
    head: THREE.Group;
    rightArm: THREE.Group;
    leftArm: THREE.Group;
    chairIndex: number;
  }[] = [];

  occupiedChairs.forEach((chairIndex, idx) => {
    const angle = (chairIndex * Math.PI) / 3;
    const cx = Math.cos(angle) * 1.84;
    const cz = Math.sin(angle) * 1.84 - 0.28;

    const person = new THREE.Group();
    person.position.set(cx, 0, cz);
    person.rotation.y = Math.atan2(-cx, -0.28 - cz);
    commons.add(person);
    dynamic.push(person);

    const skin = skins[idx % skins.length];
    const outfit = outfits[idx % outfits.length];

    // Seated lower body (hips, thighs angled forward toward table, calves, shoes)
    const pelvis = h.box(person, trouserMat, [0.34, 0.12, 0.28], [0, 0.63, -0.02]);
    pelvis.castShadow = false;
    for (const side of [-1, 1]) {
      const thigh = h.box(person, trouserMat, [0.13, 0.12, 0.36], [side * 0.10, 0.61, 0.15]);
      thigh.rotation.x = 0.08;
      thigh.castShadow = false;
      h.drum(person, trouserMat, [0.11, 0.44, 0.11], [side * 0.10, 0.33, 0.30]).castShadow = false;
      h.box(person, ink, [0.12, 0.07, 0.19], [side * 0.10, 0.12, 0.35]).castShadow = false;
    }

    // Upper torso + shoulders + neck + head + hair
    const torso = new THREE.Group();
    torso.position.set(0, 0.69, -0.04);
    person.add(torso);

    h.box(torso, outfit, [0.34, 0.44, 0.20], [0, 0.22, 0]);
    h.box(torso, outfit, [0.38, 0.12, 0.20], [0, 0.39, 0]).castShadow = false;
    h.drum(torso, skin, [0.09, 0.11, 0.09], [0, 0.49, 0.01]).castShadow = false;

    const head = new THREE.Group();
    head.position.set(0, 0.60, 0.02);
    torso.add(head);
    h.mount(head, h.geometries.sphere, skin, [0.22, 0.25, 0.22], [0, 0, 0]).castShadow = false;
    h.mount(head, h.geometries.sphere, hairMat, [0.23, 0.18, 0.23], [0, 0.06, -0.02]).castShadow = false;
    if (idx % 2 === 0) {
      h.mount(head, h.geometries.sphere, hairMat, [0.11, 0.11, 0.11], [0, 0.06, -0.14]).castShadow = false;
    }

    // Arms resting comfortably toward the table
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.21, 0.39, 0.01);
    torso.add(leftArm);
    const lUpper = h.drum(leftArm, outfit, [0.09, 0.25, 0.09], [0, -0.11, 0.05]);
    lUpper.rotation.x = -0.45;
    lUpper.castShadow = false;
    const lFore = h.drum(leftArm, skin, [0.075, 0.22, 0.075], [0.03, -0.19, 0.19]);
    lFore.rotation.x = -1.2;
    lFore.castShadow = false;

    const rightArm = new THREE.Group();
    rightArm.position.set(0.21, 0.39, 0.01);
    torso.add(rightArm);
    const rUpper = h.drum(rightArm, outfit, [0.09, 0.25, 0.09], [0, -0.11, 0.05]);
    rUpper.rotation.x = -0.45;
    rUpper.castShadow = false;
    const rFore = h.drum(rightArm, skin, [0.075, 0.22, 0.075], [-0.03, -0.19, 0.19]);
    rFore.rotation.x = -1.2;
    rFore.castShadow = false;

    // Ceramic cup & brass pen on the table near each participant
    const cupX = Math.cos(angle + 0.18) * 0.96;
    const cupZ = Math.sin(angle + 0.18) * 0.96 - 0.28;
    h.drum(commons, stone, [0.10, 0.12, 0.10], [cupX, 1.01, cupZ]);
    h.box(commons, brass, [0.02, 0.015, 0.18], [cupX * 0.88, 0.96, cupZ * 0.92]).rotation.y = -angle + 0.3;

    characters.push({ group: person, torso, head, rightArm, leftArm, chairIndex });
  });

  function update(activeCue: number, now: number, reduced: boolean) {
    const activeChair = activeCue * 2;
    characters.forEach((char, idx) => {
      const speaking = char.chairIndex === activeChair;
      if (reduced) {
        char.torso.rotation.set(speaking ? 0.09 : 0.02, 0, 0);
        char.head.rotation.set(0, 0, 0);
        char.rightArm.rotation.x = speaking ? -0.24 : 0;
        return;
      }
      const breath = Math.sin(now * 2.1 + idx * 1.4) * 0.022;
      char.torso.rotation.x = (speaking ? 0.10 : 0.02) + breath;
      char.head.rotation.y = speaking ? Math.sin(now * 1.3) * 0.18 : Math.sin(now * 0.8 + idx * 2) * 0.08;
      char.head.rotation.x = speaking ? -0.04 : Math.sin(now * 1.6 + idx) * 0.035;
      char.rightArm.rotation.x = speaking ? -0.26 - Math.sin(now * 3.4) * 0.14 : -0.02;
      char.leftArm.rotation.x = speaking ? -0.12 + Math.cos(now * 2.7) * 0.07 : 0;
    });
  }

  return { dynamic, update };
}

const visitorProfiles = [
  { label: "STUDENTS", title: "Weekly fluency & campus chapters", action: "Start with speaking practice", accent: "#c6e8fa" },
  { label: "PROFESSIONALS", title: "Domain circles & peer referrals", action: "Explore executive workshops", accent: "#ffdd85" },
  { label: "INSTITUTIONS", title: "New Delhi cohort immersion", action: "Plan a 2–7 day itinerary", accent: "#f4b9ce" },
] as const;

export function buildWelcomeLounge(welcome: THREE.Group, h: PropHelpers) {
  const dynamic: THREE.Object3D[] = [];
  const { brass, ink, wine, cream, blue, timber, warm } = h.materials;
  const terrazzo = h.standard("#352b38", 0.1, 0.72);
  const outfit = h.standard("#c6e8fa", 0.12, 0.58);
  const skin = h.standard("#a96e52", 0.04, 0.84);
  const hair = h.standard("#29212a", 0.08, 0.76);

  // Glazed office wings behind the reception desk
  const mullion = h.standard("#544653", .46, .48);
  const skyline = h.standard("#536271", .04, .84);
  const glazing = new THREE.MeshBasicMaterial({ color: "#abb8c3", fog: true, toneMapped: false });
  const ceiling = h.standard("#877473", .19, .68);
  const upholstery = h.standard("#637984", .05, .9);
  h.box(welcome, ceiling, [7.08, .128, .46], [0, 3.22, -2.43]);
  h.box(welcome, warm, [6.82, .032, .043], [0, 3.134, -2.235]).castShadow = false;
  for (const x of [-3.48, -1.30, 1.30, 3.48]) {
    h.box(welcome, mullion, [.095, 3.17, .18], [x, 1.62, -2.43]);
  }
  for (const side of [-1, 1]) {
    const x = side * 2.4;
    h.box(welcome, glazing, [2.15, 2.88, .03], [x, 1.67, -2.53]).castShadow = false;
    h.box(welcome, mullion, [2.20, .49, .13], [x, .30, -2.43]);
    h.box(welcome, brass, [2.18, .035, .15], [x, .63, -2.40]);
    h.box(welcome, mullion, [2.18, .045, .15], [x, 2.64, -2.415]);
    h.box(welcome, mullion, [.048, 2.59, .11], [x, 1.83, -2.42]);
    for (const [column, height] of [.52, .70, .40, .84, .64].entries()) {
      const bx = x + (column - 2) * .44;
      const by = .54 + height * .5;
      h.box(welcome, skyline, [.38, height, .025], [bx, by, -2.49]).castShadow = false;
      for (const y of [by + height * .12, by + height * .32]) {
        h.box(welcome, blue, [.19, .025, .013], [bx, y, -2.47]).castShadow = false;
      }
    }
    const outer = side * 3.48;
    h.box(welcome, mullion, [.10, .095, 1.52], [outer, 3.2, -1.68]);
    h.box(welcome, mullion, [.10, 3.17, .115], [outer, 1.62, -.94]);
    h.box(welcome, timber, [.094, .49, 1.49], [outer, .30, -1.68]);
    h.box(welcome, brass, [.12, .035, 1.49], [outer, .555, -1.68]);

    h.box(welcome, timber, [1.70, .075, .66], [x, .88, -1.90]);
    for (const dx of [-.75, .75]) {
      h.box(welcome, ink, [.065, .76, .50], [x + dx, .46, -1.90]);
    }
    h.box(welcome, timber, [.40, .66, .51], [x + side * .49, .43, -1.87]);
    for (const y of [.34, .56]) h.box(welcome, brass, [.15, .021, .043], [x + side * .49, y, -1.60]);
    const monitorX = x - side * .14;
    h.box(welcome, ink, [.72, .43, .066], [monitorX, 1.25, -2.02]);
    h.box(welcome, upholstery, [.65, .36, .024], [monitorX, 1.25, -1.983]);
    h.box(welcome, ink, [.047, .18, .046], [monitorX, .99, -2.02]);
    h.box(welcome, ink, [.31, .027, .13], [monitorX, .932, -1.76]);
    h.box(welcome, cream, [.18, .02, .24], [x + side * .49, .93, -1.80]).rotation.y = side * .1;

    const chairX = x - side * .11;
    h.drum(welcome, ink, [.42, .057, .39], [chairX, .16, -1.21]);
    h.drum(welcome, brass, [.047, .34, .047], [chairX, .34, -1.21]);
    h.box(welcome, upholstery, [.42, .064, .39], [chairX, .52, -1.21]);
    h.box(welcome, ink, [.036, .42, .049], [chairX, .65, -.99]);
    h.box(welcome, upholstery, [.40, .32, .064], [chairX, .83, -.99]);
  }

  // Terrazzo reception floor and pendant globes
  h.box(welcome, terrazzo, [6.6, 0.04, 4.9], [0, 0.04, 0.08]);
  h.box(welcome, brass, [3.8, 0.04, 0.05], [0, 2.95, 0.35]).castShadow = false;
  for (const px of [-1.4, 0, 1.4]) {
    h.drum(welcome, brass, [0.02, 0.42, 0.02], [px, 2.72, 0.35]);
    h.mount(welcome, h.geometries.sphere, warm, [0.19, 0.22, 0.19], [px, 2.48, 0.35]).castShadow = false;
  }

  // Welcoming concierge/mentor figure standing behind the reception desk
  const mentor = new THREE.Group();
  mentor.position.set(0.15, 0.06, 0.05);
  welcome.add(mentor);
  dynamic.push(mentor);
  h.box(mentor, ink, [0.36, 0.78, 0.22], [0, 0.42, 0]);
  h.box(mentor, outfit, [0.38, 0.46, 0.21], [0, 1.02, 0]);
  h.drum(mentor, skin, [0.09, 0.11, 0.09], [0, 1.29, 0]);
  const mentorHead = new THREE.Group();
  mentorHead.position.set(0, 1.40, 0.01);
  mentor.add(mentorHead);
  h.mount(mentorHead, h.geometries.sphere, skin, [0.22, 0.25, 0.22], [0, 0, 0]);
  h.mount(mentorHead, h.geometries.sphere, hair, [0.23, 0.18, 0.23], [0, 0.06, -0.02]);
  h.drum(mentor, outfit, [0.09, 0.32, 0.09], [-0.23, 0.98, 0.08]).rotation.x = -0.35;
  h.drum(mentor, outfit, [0.09, 0.32, 0.09], [0.23, 0.98, 0.08]).rotation.x = -0.35;

  // Discovery lounge nook on the left (armchairs + coffee table + brochures)
  for (const [lx, lz, rot] of [[-2.35, 0.85, 0.75], [-2.05, 1.65, 1.35]] as const) {
    const armchair = new THREE.Group();
    armchair.position.set(lx, 0.06, lz);
    armchair.rotation.y = rot;
    welcome.add(armchair);
    h.box(armchair, brass, [0.64, 0.06, 0.62], [0, 0.28, 0]);
    h.box(armchair, wine, [0.62, 0.16, 0.58], [0, 0.38, 0]);
    h.box(armchair, wine, [0.62, 0.38, 0.12], [0, 0.58, -0.23]);
    for (const ax of [-0.28, 0.28]) h.box(armchair, timber, [0.08, 0.28, 0.52], [ax, 0.44, 0]);
  }
  h.drum(welcome, brass, [0.58, 0.34, 0.58], [-1.45, 0.23, 1.35]);
  h.drum(welcome, timber, [0.76, 0.05, 0.76], [-1.45, 0.41, 1.35]);
  h.box(welcome, cream, [0.26, 0.025, 0.20], [-1.48, 0.45, 1.32]).rotation.y = 0.22;
  h.box(welcome, blue, [0.22, 0.02, 0.18], [-1.36, 0.45, 1.40]).rotation.y = -0.35;

  // Interactive standing Opportunity Totem on the right (CanvasTexture synced to Visitor Profile)
  const totemBoard = makeCanvasTexture(576, 768);
  const totemMat = new THREE.MeshBasicMaterial({ map: totemBoard.texture, toneMapped: false });
  const totem = new THREE.Group();
  totem.position.set(2.24, 0.06, 1.12);
  totem.rotation.y = -.08;
  totem.scale.set(1.18, 1.12, 1);
  welcome.add(totem);
  h.box(totem, ink, [0.84, 1.72, 0.16], [0, 0.86, 0]);
  h.box(totem, brass, [0.90, 1.78, 0.06], [0, 0.86, -0.02]).castShadow = false;
  const screenMesh = h.mount(totem, new THREE.PlaneGeometry(0.74, 1.32), totemMat, [1, 1, 1], [0, 0.96, 0.086]);
  screenMesh.castShadow = false;
  dynamic.push(screenMesh);

  let lastProfile = -1;
  function update(profileIndex: number, now: number, reduced: boolean) {
    const idx = ((profileIndex % visitorProfiles.length) + visitorProfiles.length) % visitorProfiles.length;
    if (idx !== lastProfile) {
      lastProfile = idx;
      const spec = visitorProfiles[idx];
      const { ctx, canvas, texture } = totemBoard;
      ctx.fillStyle = "#211823";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
      ctx.fillStyle = spec.accent;
      ctx.fillRect(28, 32, canvas.width - 56, 54);
      ctx.fillStyle = "#191e29";
      ctx.font = "bold 37px Arial, sans-serif";
      ctx.fillText(spec.label, 42, 74);

      ctx.fillStyle = "#f6f8fc";
      ctx.font = "bold 68px Georgia, serif";
      wrapText(ctx, spec.title, canvas.width - 64).slice(0, 4).forEach((line, i) => {
        ctx.fillText(line, 32, 214 + i * 79);
      });

      ctx.fillStyle = spec.accent;
      ctx.font = "bold 39px Arial, sans-serif";
      wrapText(ctx, spec.action, canvas.width - 64).slice(0, 3).forEach((line, i) => {
        ctx.fillText(line, 32, 580 + i * 46);
      });
      texture.needsUpdate = true;
    }

    if (!reduced) {
      mentorHead.rotation.y = Math.sin(now * 1.1) * 0.14;
      mentor.position.y = 0.06 + Math.sin(now * 2.0) * 0.01;
    }
  }

  update(0, 0, true);
  return { dynamic, update };
}

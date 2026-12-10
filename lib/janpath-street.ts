import * as THREE from "three";

const coord = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tau = 2 * Math.PI;

export function createJanpathStreet() {
  const street = new THREE.Group();
  const block = new THREE.BoxGeometry(1, 1, 1);
  const balloon = new THREE.SphereGeometry(.5, 10, 6);
  const plane = new THREE.PlaneGeometry(1, 1, 10, 4);
  const folds = plane.attributes.position;
  for (let i = 0; i < folds.count; i++) {
    folds.setZ(i, Math.cos(folds.getX(i) * 39) * .029 + Math.sin(folds.getY(i) * 5) * .043);
  }
  plane.computeVertexNormals();

  const paint = (color: string, roughness = .93) => new THREE.MeshStandardMaterial({ color, roughness });
  const timber = paint("#493030");
  const shutter = paint("#382a34");
  const iron = paint("#262433", .58);
  const sandstone = paint("#c09373");
  const fadedPaint = [paint("#ba9873"), paint("#bd7568"), paint("#a6a0a2"), paint("#b1a387")];
  const textile = ["#b74e6c", "#507f88", "#ceaa69", "#684972", "#b46b4e"].map(color => paint(color));
  const awnings = [textile[0], textile[1], textile[2], textile[4]];
  const pattern = surfacePattern(false);
  const fabric = textile.map(material => {
    const face = material.clone();
    face.side = THREE.DoubleSide;
    face.map = pattern;
    return face;
  });
  const lit = new THREE.MeshBasicMaterial({ color: "#ffcc87" });
  const interior = new THREE.MeshBasicMaterial({ color: "#5b302b" });
  const pavements = surfacePattern(true);
  pavements.wrapS = pavements.wrapT = THREE.RepeatWrapping;
  pavements.repeat.set(4, 9);
  const paving = new THREE.MeshStandardMaterial({ map: pavements, roughness: .97 });

  function mesh(parent: THREE.Object3D, shape: THREE.BufferGeometry, material: THREE.Material,
    size: [number, number, number], x: number, y: number, z: number) {
    const object = new THREE.Mesh(shape, material);
    object.scale.set(...size);
    object.position.set(x, y, z);
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  const ground = mesh(street, new THREE.PlaneGeometry(12, 34), paving, [1, 1, 1], 0, .054, -3);
  ground.rotation.x = -Math.PI / 2;
  for (const side of [-1, 1]) {
    mesh(street, block, sandstone, [1.37, .16, 34], side * 4.66, .055, -3);
    mesh(street, block, timber, [.058, .075, 33.9], side * 3.97, .134, -3);
    for (let row = 0; row < 6; row++) {
      const storefront = new THREE.Group();
      storefront.position.set(side * 4.65, .13, 7 - row * 4.35);
      storefront.rotation.y = -side * Math.PI / 2;
      street.add(storefront);

      const plaster = fadedPaint[(row + (side > 0 ? 2 : 0)) % fadedPaint.length];
      const height = 5.12 + ((row * 7 + (side > 0 ? 3 : 0)) % 5) * .27;
      mesh(storefront, block, plaster, [4.35, height, 1.08], 0, height / 2, -.54);
      mesh(storefront, block, sandstone, [4.39, .16, .57], 0, 3.41, .03);
      mesh(storefront, block, sandstone, [4.42, .17, .53], 0, height - .09, -.01);
      mesh(storefront, block, interior, [3.61, 2.43, .073], 0, 1.37, .06);
      mesh(storefront, block, timber, [3.89, .28, .16], 0, 2.64, .13);
      mesh(storefront, block, sandstone, [3.7, .104, .6], 0, .12, .31);
      for (const edge of [-1, 1]) {
        mesh(storefront, block, sandstone, [.20, 3.27, .21], edge * 2.05, 1.67, .08);
        mesh(storefront, block, iron, [.21, 1.15, .11], edge * .98, 4.28, .06);
        mesh(storefront, block, shutter, [.82, 1.14, .065], edge * .98, 4.27, .085);
        mesh(storefront, block, sandstone, [.99, .11, .22], edge * .98, 3.7, .14);
        for (let bar = 0; bar < 3; bar++) {
          mesh(storefront, block, iron, [.029, 1.02, .031], edge * .98 + (bar - 1) * .18, 4.28, .14);
        }
      }
      const canvas = awnings[(row + (side > 0 ? 1 : 0)) % awnings.length];
      for (let band = 0; band < 10; band++) {
        const material = band % 3 === 1 ? sandstone : canvas;
        mesh(storefront, block, material, [.393, .046, 1.38], -1.75 + band * .389, 2.83, .72).rotation.x = .13;
        mesh(storefront, block, material, [.392, .20, .043], -1.75 + band * .389, 2.65, 1.398);
      }
      mesh(storefront, balloon, lit, [.17, .24, .17], 0, 2.43, .41);
      mesh(storefront, block, timber, [3.62, .065, .27], 0, 2.32, .52);
      for (let cloth = 0; cloth < 5; cloth++) {
        const fabricIndex = (cloth + row * 2) % fabric.length;
        const drape = mesh(storefront, plane, fabric[fabricIndex], [.52, 1.11 + cloth % 3 * .22, .83],
          -1.34 + cloth * .65, 1.54, .62 + cloth % 2 * .17);
        drape.rotation.set(-.07, (cloth - 2) * .11, Math.sin(cloth * 29 + row) * .08);
      }
      for (let pile = 0; pile < 3; pile++) {
        const x = -.8 + pile * .77;
        mesh(storefront, block, timber, [.57, .38, .45], x, .20, .98);
        for (let fold = 0; fold < 3; fold++) {
          mesh(storefront, block, textile[(row + pile + fold) % textile.length],
            [.51, .079, .36], x, .42 + .082 * fold, .98).rotation.y = .11 * (fold - 1);
        }
      }
    }
  }

  const pennant = new THREE.BufferGeometry();
  pennant.setAttribute("position", new THREE.Float32BufferAttribute([-.13, 0, 0, 0, -.29, .065, .13, 0, 0], 3));
  pennant.computeVertexNormals();
  for (let row = 0; row < 5; row++) {
    const z = 6 - row * 5.7;
    const cable = new THREE.QuadraticBezierCurve3(coord(-4.63, 4.8, z - .7), coord(0, 2.92, z), coord(4.63, 4.72, z + .68));
    street.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 28, .014, 4, false), iron));
    for (let item = 0; item < 19; item++) {
      const at = cable.getPoint((item + 1) / 20);
      if (row % 2 === 0) {
        mesh(street, balloon, lit, [.102, .155, .102], at.x, at.y - .072, at.z);
      } else {
        const flag = mesh(street, pennant, fabric[item % fabric.length], [1, 1, 1], at.x, at.y, at.z);
        flag.rotation.y = Math.sin(item * 2) * .42;
      }
    }
  }

  // The rear walls and warm windows close the lane at a real depth behind the stall.
  for (let col = 0; col < 5; col++) {
    const x = -4.76 + 2.38 * col;
    const height = col % 2 ? 5.8 : 6.85;
    mesh(street, block, fadedPaint[col % fadedPaint.length], [2.4, height, 1.2], x, height * .5, -17.8);
    for (let floor = 0; floor < 2; floor++) {
      const y = 2.2 + floor * 2.22;
      mesh(street, block, sandstone, [1.34, 1.35, .11], x, y, -17.13);
      mesh(street, block, col % 2 ? interior : shutter, [1.1, 1.12, .12], x, y, -17.04);
      mesh(street, block, iron, [.07, 1.11, .14], x, y, -16.97);
    }
  }
  street.visible = false;
  return street;
}

function surfacePattern(paving: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d")!;
  let seed = 23;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  context.fillStyle = paving ? "#4d4144" : "#cbb6a5";
  context.fillRect(0, 0, 256, 256);
  if (paving) {
    for (let row = 0; row < 8; row++) for (let col = -1; col < 4; col++) {
      const light = 107 + Math.floor(random() * 19);
      const x = col * 64 + (row % 2) * 32;
      context.fillStyle = `rgb(${light + 16}, ${light}, ${light - 5})`;
      context.fillRect(x + 1, row * 32 + 1, 62, 30);
      context.fillStyle = "#dac4a13e";
      context.fillRect(x + 1, row * 32 + 1, 61, 1);
    }
  } else {
    context.strokeStyle = "#5140387f";
    context.lineWidth = 3;
    for (const y of [18, 35, 220, 237]) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(256, y);
      context.stroke();
    }
    for (let y = 64; y < 208; y += 33) for (let x = 18; x < 248; x += 35) {
      context.beginPath();
      context.ellipse(x, y, 4, 8, .8, 0, tau);
      context.stroke();
    }
  }
  for (let i = 0; i < 4400; i++) {
    context.fillStyle = random() > .5 ? "#f9d1a52b" : "#392a3a23";
    context.fillRect(random() * 256, random() * 256, 1 + random() * 3, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

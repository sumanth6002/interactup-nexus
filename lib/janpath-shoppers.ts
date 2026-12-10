import * as THREE from "three";
import type { StallDemand } from "./district-market";

const smooth = (value: number) => THREE.MathUtils.smoothstep(value, 0, 1);
const coats = ["#638d92", "#a14c6d", "#b08c5d", "#ded4b4", "#556180", "#aa6358", "#336667", "#725575"];
const skin = ["#995c49", "#a57452", "#c49267", "#805242"];

export function createJanpathShoppers(market: THREE.Group) {
  const rounded = new THREE.SphereGeometry(1, 12, 8);
  const clothing = new THREE.CylinderGeometry(1, .86, 1, 9);
  const cloth = new THREE.BoxGeometry(1, 1, 1);
  const matte = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: .91 });
  const trousers = [matte("#35323f"), matte("#414356"), matte("#625350")];
  const faces = skin.map(matte);
  const tops = coats.map(matte);
  const hair = matte("#2d242b");
  const shoes = matte("#372c31");
  const kraft = matte("#b58555");
  const highlight = matte("#cbac81");

  function limb(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material,
    dimensions: [number, number, number], at: [number, number, number]) {
    const object = new THREE.Mesh(geometry, material);
    object.scale.set(...dimensions);
    object.position.set(...at);
    parent.add(object);
    return object;
  }

  return tops.map((top, index) => {
    const person = new THREE.Group();
    person.scale.setScalar(.88 + (index % 4) * .058);
    market.add(person);
    const upperBody = new THREE.Group();
    upperBody.position.y = .81;
    person.add(upperBody);
    const face = faces[index % faces.length];
    const pants = trousers[index % trousers.length];
    limb(upperBody, clothing, top, [.182, .48, .113], [0, .239, 0]);
    limb(upperBody, clothing, face, [.065, .115, .06], [0, .517, 0]);
    const head = new THREE.Group();
    head.position.y = .65;
    upperBody.add(head);
    limb(head, rounded, face, [.111, .132, .102], [0, 0, 0]);
    limb(head, rounded, hair, [.118, .09 + (index % 2) * .026, .106], [0, .067, -.025]);
    limb(head, rounded, face, [.035, .041, .038], [0, -.014, .093]);
    for (const side of [-1, 1]) limb(head, rounded, face, [.024, .038, .024], [side * .107, .001, 0]);
    if (index % 2) {
      limb(upperBody, cloth, pants, [.24, .28, .145], [0, .232, -.14]).rotation.x = -.11;
      for (const side of [-1, 1]) limb(upperBody, cloth, pants, [.035, .365, .029], [.101 * side, .293, .114]).rotation.z = side * .16;
    } else {
      limb(upperBody, cloth, highlight, [.082, .45, .031], [.082, .32, .112]).rotation.z = -.22;
    }

    const arms = [-1, 1].map(side => {
      const pivot = new THREE.Group();
      pivot.position.set(side * .174, .396, .003);
      pivot.rotation.z = side * .15;
      upperBody.add(pivot);
      limb(pivot, clothing, top, [.062, .335, .056], [0, -.142, 0]);
      limb(pivot, rounded, face, [.053, .067, .049], [0, -.334, 0]);
      return pivot;
    });
    const legs = [-1, 1].map(side => {
      const pivot = new THREE.Group();
      pivot.position.set(.088 * side, .82, 0);
      person.add(pivot);
      limb(pivot, clothing, pants, [.074, .686, .078], [0, -.347, 0]);
      limb(pivot, rounded, shoes, [.081, .053, .13], [0, -.738, .041]);
      return pivot;
    });
    const bag = new THREE.Group();
    bag.position.set(.022, -.455, .005);
    arms[1].add(bag);
    limb(bag, cloth, kraft, [.191, .245, .099], [0, 0, 0]).rotation.x = .05;
    const handle = new THREE.TorusGeometry(.045, .007, 4, 10, Math.PI);
    limb(bag, handle, highlight, [1, 1, 1], [0, .116, .029]);
    limb(bag, handle, highlight, [1, 1, 1], [0, .116, -.029]);
    person.visible = false;
    return { person, upperBody, head, arms, legs, bag };
  });
}

type CrowdFrame = {
  visible: boolean; elapsed: number; age: number; now: number; sold: number | null;
  traffic: StallDemand | undefined; reduced: boolean;
};

export function drawJanpathShoppers(shoppers: ReturnType<typeof createJanpathShoppers>, frame: CrowdFrame) {
  const visitors = Math.min(shoppers.length, frame.traffic?.visitors ?? 6);
  const buyers = frame.sold ?? frame.traffic?.buyers ?? 4;
  for (const [index, { person, upperBody, head, arms, legs, bag }] of shoppers.entries()) {
    const wasVisible = person.visible;
    person.visible = frame.visible && index < visitors;
    if (!person.visible) continue;

    const side = index % 2 ? 1 : -1;
    const order = Math.floor(index / 2);
    const visiting = index < buyers;
    const settled = frame.sold !== null;
    const age = frame.reduced ? (settled ? 2.65 : 1.4) : frame.age - index * .076;
    const interest = frame.reduced ? 1 : smooth((frame.elapsed - index * .047) / .74);
    const arrival = smooth(age / 1.28);
    const leaving = settled ? smooth((age - (visiting ? 1.95 : .85)) / 1.1) : 0;
    const shouldTurn = !visiting || leaving > .16;

    const queueX = side * (.31 + order * .34);
    const queueZ = 2.23 + order * .63;
    const passX = side * (1.76 + order * .23);
    const passZ = 2.90 + order * .68;
    const close = settled ? arrival * (visiting ? 1 : .42) : visiting ? interest * .83 : 0;
    const pass = settled ? leaving * (visiting ? .89 : 1) : visiting ? 0 : interest * .64;
    const targetX = THREE.MathUtils.lerp(THREE.MathUtils.lerp(passX, queueX, close), passX + side * .69, pass);
    const targetZ = THREE.MathUtils.lerp(THREE.MathUtils.lerp(passZ + (settled ? 1.3 : .3), queueZ, close), passZ - 4.9, pass);
    const easing = frame.reduced || !wasVisible ? 1 : .22;
    person.position.set(THREE.MathUtils.lerp(person.position.x, targetX, easing), .075,
      THREE.MathUtils.lerp(person.position.z, targetZ, easing));

    const movement = !frame.reduced && (settled ? (age > 0 && age < 1.3) || (leaving > 0 && leaving < 1) : frame.elapsed < 1.05);
    const gait = movement ? Math.sin(frame.now * 9.4 + index * 1.2) * .45 : 0;
    const idle = frame.reduced ? 0 : Math.sin(frame.now * 2.9 + index * 2) * .035;
    person.rotation.y = Math.PI + (shouldTurn ? (-side * .92 - side * pass * .43) : side * .19);
    upperBody.rotation.x = idle - .13 * close;
    head.rotation.y = shouldTurn ? Math.sin(index + 1) * .19 + side * .48 : idle * 2;
    head.rotation.z = !visiting && settled && age > .58 && age < 1.15 ? idle * 7 : 0;
    const exchange = settled && visiting ? smooth((age - 1.07) / .27) * (1 - smooth((age - 1.49) / .27)) : 0;
    arms[0].rotation.x = gait * .62 - (!visiting && close > .01 && pass < .35 ? .40 : 0);
    arms[1].rotation.x = -gait * .62 - exchange * .80;
    legs[0].rotation.x = -gait;
    legs[1].rotation.x = gait;
    bag.visible = settled && visiting && age > 1.39;
  }
}

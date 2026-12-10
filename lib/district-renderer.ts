import * as THREE from "three";
import { createDistrictModels, locations } from "./district-models";
import { districtIndex } from "./district-stops";
import type { StallDemand } from "./district-market";
import { drawJanpathShoppers } from "./janpath-shoppers";

export type DistrictDisplay = { round: number; good: number; sold: number | null; stock?: number; traffic?: StallDemand };
type Frame = DistrictDisplay & {
  stop: number; x: number; y: number; age: number; overview: number; reduced: boolean; interior: number; walk: number; landmark: number;
  travelling: boolean; now: number; elapsed: number;
  cues: Readonly<Record<number, number>>;
};

export function createDistrictRenderer(canvas: HTMLCanvasElement, onAssetReady: () => void) {
  const context = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!context) throw new Error("WebGL 2 is unavailable.");
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.48;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#211823");
  const fog = new THREE.FogExp2("#211823", .027);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(39, 1, .08, 115);
  const ray = new THREE.Raycaster();
  scene.add(new THREE.HemisphereLight("#ffe4ba", "#755b86", 2.25));
  const key = new THREE.DirectionalLight("#ffcc9b", 3.05);
  key.position.set(-18, 24, -2);
  key.target.position.set(-4, 0, -14);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -23; key.shadow.camera.right = 23;
  key.shadow.camera.top = 23; key.shadow.camera.bottom = -23;
  key.shadow.camera.far = 67;
  key.shadow.normalBias = .035;
  key.shadow.bias = -.00015;
  scene.add(key, key.target);
  const dusk = new THREE.DirectionalLight("#8eb8ff", 2.5);
  dusk.position.set(8, 5, -10);
  scene.add(dusk);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260),
    new THREE.MeshStandardMaterial({ color: "#241928", roughness: .92, metalness: .18 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.45;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(100, 120, "#665568", "#665568");
  grid.position.set(0, -.444, -12);
  grid.material.transparent = true;
  grid.material.opacity = .28;
  scene.add(grid);

  const shadows = new THREE.CanvasTexture(makeShadow());
  const shadowMaterial = new THREE.MeshBasicMaterial({ map: shadows, transparent: true, depthWrite: false });
  const shadowShape = new THREE.PlaneGeometry(12, 9.2);
  for (const [x, , z] of locations) {
    const shadow = new THREE.Mesh(shadowShape, shadowMaterial);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, -.438, z);
    scene.add(shadow);
  }

  const { displays, marketStreet, track, goods, visitors, pickTargets, light, arenaLight, route, beacon, accents, landmarkMaterials, illuminatedSeats } =
    createDistrictModels(scene, onAssetReady);
  const look = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const position = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const anchors: Record<number, [number, number, number]> = {
    [districtIndex.library]: [-.12, 1.03, 1.21],
    [districtIndex.workshop]: [.62, 1.30, .60],
    [districtIndex.arena]: [.12, 1.91, -.05],
    [districtIndex.market]: [.25, 2.07, 1.40],
    [districtIndex.immersion]: [0, .59, 1.42],
    [districtIndex.campus]: [0, 1.66, -.32],
    [districtIndex.welcome]: [.30, 1.24, .64],
  };
  let narrow = false, width = 1, height = 1;
  let activeLandmark = 0;
  let shadowGood = -1, shadowSold: number | null = null;
  let shadowStock: number | undefined, shadowCues: Frame["cues"] | undefined;
  let litLandmark: number | undefined, litSeat: number | undefined, mic: number | undefined;
  const daylight = ["#ffb47a", "#f6aacb", "#a6dbff"].map((color) => new THREE.Color(color));
  const marketLighting = ["#e6af8f", "#e6a985", "#a381a9"].map((color) => new THREE.Color(color));
  const districtLighting = new THREE.Color("#ffcc9b");
  const backdrop = new THREE.Color("#211823");
  const streetSky = new THREE.Color("#533949");
  let insideMarket = false;
  let cartRequested = false;
  let disposed = false;

  async function loadMarketCart(street: THREE.Group) {
    try {
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      const { scene: cart } = await new GLTFLoader().loadAsync("/media/janpath-textile-cart.glb");
      if (disposed) return;
      const bounds = new THREE.Box3().setFromObject(cart);
      const center = bounds.getCenter(new THREE.Vector3());
      const scale = 1.41 / (bounds.max.y - bounds.min.y);
      cart.scale.setScalar(scale);
      cart.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      cart.traverse((part) => {
        if (part instanceof THREE.Mesh) {
          if (!part.geometry.hasAttribute("normal")) part.geometry.computeVertexNormals();
          part.castShadow = true;
          part.receiveShadow = true;
        }
      });
      const handcart = new THREE.Group();
      handcart.position.set(-2.87, .06, -.61);
      handcart.rotation.y = .49;
      handcart.add(cart);
      street.add(handcart);
      canvas.dataset.marketCart = "meshy";
      renderer.shadowMap.needsUpdate = true;
      onAssetReady();
    } catch {
      // Keep the market playable if the optional street prop is unavailable.
    }
  }

  function resize(w: number, h: number) {
    width = w; height = h; narrow = w <= 820;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.35 : 1.65));
    renderer.setSize(w, h, false);
  }

  function draw(frame: Frame) {
    const stop = Math.min(locations.length - 1, Math.max(0, frame.stop));
    const index = Math.min(Math.floor(stop), locations.length - 2);
    const t = THREE.MathUtils.smoothstep(stop - index, 0, 1);
    const [x, , z] = locations[index];
    const [nextX, , nextZ] = locations[index + 1];
    const side = Math.cos(stop * Math.PI) * 3.1 + frame.interior * (1.95 - frame.walk * 2);
    const centerX = THREE.MathUtils.lerp(x, nextX, t);
    const centerZ = THREE.MathUtils.lerp(z, nextZ, t);
    const delhi = 1 - THREE.MathUtils.smoothstep(Math.abs(stop - districtIndex.immersion), 0, .65);
    const marketView = (1 - THREE.MathUtils.smoothstep(Math.abs(stop - districtIndex.market), 0, .48)) * (1 - frame.overview);
    const streetVisible = marketView > .55;
    if (streetVisible !== insideMarket) {
      insideMarket = streetVisible;
      const street = marketStreet();
      street.visible = insideMarket;
      if (insideMarket && !cartRequested) {
        cartRequested = true;
        void loadMarketCart(street);
      }
      track.visible = grid.visible = ground.visible = !insideMarket;
      displays.forEach((display, index) => { display.visible = !insideMarket || index === districtIndex.market; });
      renderer.shadowMap.needsUpdate = true;
    }
    activeLandmark = frame.landmark;
    const pan = frame.landmark * delhi * .60;
    look.set(centerX + pan, 1.18 + frame.walk * .36 + delhi * .25, centerZ);
    const distance = (narrow ? 17.25 : 11.5) + frame.interior * ((narrow ? 1.4 : 2.95) - frame.walk * 2.95) +
      delhi * (narrow ? 2.15 : 1.2);
    position.set(centerX + side + frame.x * .62 + pan, 5.45 + frame.y * .45 + frame.interior * (1.35 - frame.walk * 1.64), centerZ + distance);
    const marketX = locations[districtIndex.market][0];
    const marketZ = locations[districtIndex.market][2];
    aim.set(marketX - .25, narrow ? 1.28 : 1.66, marketZ -.38);
    desired.set(marketX + (narrow ? .24 : 1.48) + frame.x * .4,
      (narrow ? 5.3 : 3.37) + frame.y * .30 + frame.walk * .45,
      marketZ + (narrow ? 16.3 : 9.75) - frame.walk * 1.25);
    look.lerp(aim, marketView);
    position.lerp(desired, marketView);
    aim.set(-4.6, 0, -16);
    desired.set(narrow ? 6 : 30, narrow ? 37 : 29, narrow ? 51 : 25);
    const blend = frame.overview;
    look.lerp(aim, blend);
    position.lerp(desired, blend);
    const shiftX = narrow ? -.035 * blend : THREE.MathUtils.lerp(.185 + frame.interior * .115, .18, marketView) * (1 - blend);
    const shiftY = narrow
      ? THREE.MathUtils.lerp(THREE.MathUtils.lerp(.199 + frame.interior * .117, .232 + frame.interior * .06, marketView), 0, blend)
      : THREE.MathUtils.lerp(.008, -.045, blend);
    camera.setViewOffset(width, height, width * shiftX, height * shiftY, width, height);
    camera.position.copy(position);
    camera.lookAt(look);
    fog.density = THREE.MathUtils.lerp(THREE.MathUtils.lerp(.027, .012, blend), .035, marketView);
    fog.color.copy(backdrop).lerp(streetSky, marketView);
    (scene.background as THREE.Color).copy(fog.color);
    key.color.copy(districtLighting).lerp(marketLighting[Math.min(frame.round, 2)], marketView);
    beacon.visible = !insideMarket && frame.travelling && !frame.reduced && blend < .075 && Math.abs(stop - Math.round(stop)) > .09;
    if (beacon.visible) {
      route.getPoint(stop / (locations.length - 1), beacon.position);
      beacon.position.y += .115;
    }

    const age = frame.reduced ? 4 : frame.age;
    for (let product = 0; product < goods.length; product++) {
      goods[product].forEach((item, i) => {
        const stock = frame.stock ?? goods[product].length;
        const bought = frame.sold !== null && i >= stock - frame.sold;
        const exit = bought ? THREE.MathUtils.smoothstep(age - 1.25 - (stock - i - 1) * .076, 0, .30) : 0;
        item.visible = product === frame.good && i < stock && exit < 1;
        if (!item.visible) return;
        item.position.y = 1.28 + exit * .62;
        item.scale.setScalar(1 - exit * .92);
      });
    }
    drawJanpathShoppers(visitors, { visible: insideMarket, sold: frame.sold, traffic: frame.traffic, elapsed: frame.elapsed,
      age: frame.age, now: frame.now, reduced: frame.reduced });
    light.color.copy(daylight[Math.min(frame.round, daylight.length - 1)]);
    light.intensity = 22 + (frame.sold ? Math.sin(Math.PI * Math.min(1, age / 1.5)) * 15 : 0);
    const selected = frame.cues[districtIndex.immersion] ?? 0;
    if (selected !== litLandmark) {
      litLandmark = selected;
      landmarkMaterials.forEach((palette, index) => {
        const tone = selected < 0 || index === selected ? 1 : .41;
        palette.forEach(({ material, color }) => material.color.copy(color).multiplyScalar(tone));
      });
    }
    const seat = frame.cues[districtIndex.campus] ?? 0;
    if (seat !== litSeat) {
      litSeat = seat;
      illuminatedSeats.forEach((material, index) => {
        material.emissive.set("#ff9e51");
        material.emissiveIntensity = index === seat ? .86 : seat === illuminatedSeats.length ? .17 : 0;
      });
    }
    const session = frame.cues[districtIndex.arena] ?? 0;
    if (session !== mic) {
      mic = session;
      arenaLight.color.set(session === 1 ? "#d4e8ff" : "#ffd3a7");
      arenaLight.intensity = session === 1 ? 8.0 : 3.8;
    }
    for (const [room, variations] of Object.entries(accents)) {
      variations.forEach((variant, index) => { variant.visible = index === (frame.cues[Number(room)] ?? 0); });
    }
    if (frame.good !== shadowGood || frame.sold !== shadowSold || frame.stock !== shadowStock ||
      frame.cues !== shadowCues || (frame.sold !== null && age < 2.35)) {
      shadowGood = frame.good;
      shadowSold = frame.sold;
      shadowStock = frame.stock;
      shadowCues = frame.cues;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }

  return {
    resize,
    draw,
    projectAnchor(index: number) {
      const anchor = anchors[index];
      const location = locations[index];
      if (!anchor || !location) return null;
      const xOffset = index === districtIndex.immersion ? activeLandmark : anchor[0];
      projected.set(location[0] + xOffset, location[1] + anchor[1], location[2] + anchor[2]).project(camera);
      const x = (projected.x + 1) * .5;
      const y = (1 - projected.y) * .5;
      return projected.z < 1 && x > .08 && x < .88 && y > .14 && y < .85 ? { x, y } : null;
    },
    pick(x: number, y: number) {
      if (insideMarket) return districtIndex.market;
      ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera);
      const target = ray.intersectObjects(pickTargets, false)[0]?.object;
      return target?.userData.stop as number | undefined;
    },
    dispose() {
      disposed = true;
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const maps = new Set<THREE.Texture>();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.LineSegments || object instanceof THREE.Points)) return;
        if (object instanceof THREE.InstancedMesh) object.dispose();
        geometries.add(object.geometry);
        for (const material of [object.material].flat()) {
          materials.add(material);
          if ("map" in material && material.map instanceof THREE.Texture) maps.add(material.map);
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      maps.forEach((map) => map.dispose());
      key.shadow.dispose();
      renderer.dispose();
    },
  };
}

function makeShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const shade = ctx.createRadialGradient(64, 64, 14, 64, 64, 64);
    shade.addColorStop(0, "#0e0a10ef");
    shade.addColorStop(.59, "#130a13bd");
    shade.addColorStop(1, "#130a1300");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 128, 128);
  }
  return canvas;
}

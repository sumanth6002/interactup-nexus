import * as THREE from "three";
import { createDistrictModels, locations } from "./district-models";
import { districtIndex, isMarketPitchPassage, type LabStationKey } from "./district-stops";
import type { StallDemand } from "./district-market";
import { drawJanpathShoppers } from "./janpath-shoppers";
import {
  createArenaAuditorium,
  createCreativeAtelier,
  createPitchStudio,
  type ArenaTelemetry,
  type CreativeTelemetry,
  type PitchTelemetry,
} from "./lab-environments";

export type DistrictDisplay = {
  round: number;
  good: number;
  sold: number | null;
  stock?: number;
  traffic?: StallDemand;
  labStation?: LabStationKey | null;
  arena?: ArenaTelemetry;
  pitch?: PitchTelemetry;
  creative?: CreativeTelemetry;
};

type Frame = DistrictDisplay & {
  stop: number;
  intro: number;
  x: number;
  y: number;
  age: number;
  overview: number;
  reduced: boolean;
  interior: number;
  walk: number;
  landmark: number;
  travelling: boolean;
  now: number;
  dt: number;
  elapsed: number;
  cues: Readonly<Record<number, number>>;
  flightId: number;
  flightProgress: number;
  fromLab: LabStationKey | null;
};

type PoseSnapshot = {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
  shiftX: number;
  shiftY: number;
  fogDensity: number;
  fogColor: THREE.Color;
  keyColor: THREE.Color;
};

export type OverviewPin = { stop: number; x: number; y: number };
type PickResult = { stop: number; book?: number; sheet?: number };

// Six distinct cinematographic transition profiles between the seven district stops
const legChoreography = [
  { arcLift: 2.2, lateralSweep: 3.1, fovBoost: 4.2, rollAmp: 0.022, dollyIn: -1.4 }, // Library -> Workshop
  { arcLift: 2.8, lateralSweep: -3.6, fovBoost: 4.8, rollAmp: -0.024, dollyIn: 1.1 }, // Workshop -> Arena
  { arcLift: 3.3, lateralSweep: 2.7, fovBoost: 5.2, rollAmp: 0.025, dollyIn: -1.6 }, // Arena -> Market
  { arcLift: 3.9, lateralSweep: -3.2, fovBoost: 5.6, rollAmp: -0.023, dollyIn: 1.5 }, // Market -> Immersion
  { arcLift: 2.6, lateralSweep: 3.0, fovBoost: 4.0, rollAmp: 0.02, dollyIn: -1.0 }, // Immersion -> Campus
  { arcLift: 2.3, lateralSweep: -2.7, fovBoost: 3.8, rollAmp: -0.019, dollyIn: 0.8 }, // Campus -> Welcome
] as const;

// The opening plates use these reference frames, with overscan around each crop.
const openingShots = {
  wide: { width: 1440, height: 828, fov: 36.6, x: -.185, y: .01 },
  portrait: { width: 390, height: 780, fov: 48, x: -.015, y: -.08 },
  compact: { width: 360, height: 576, fov: 60, x: -.015, y: -.118 },
} as const;

// Heroic camera choreography per Delhi landmark (India Gate, Connaught Place, Janpath)
const delhiLandmarkViews = [
  { panX: 0.0, panZ: -0.75, camX: 0.25, camY: -0.35, camZ: -2.15 },
  { panX: -2.18, panZ: 0.05, camX: -1.65, camY: 0.22, camZ: -2.65 },
  { panX: 2.18, panZ: 0.12, camX: 1.85, camY: 0.15, camZ: -2.55 },
] as const;

export function createDistrictRenderer(canvas: HTMLCanvasElement, onAssetReady: () => void) {
  const context = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!context) throw new Error("WebGL 2 is unavailable.");
  const debugRenderer = context.getExtension("WEBGL_debug_renderer_info");
  const rendererName = debugRenderer ? String(context.getParameter(debugRenderer.UNMASKED_RENDERER_WEBGL)) : "";
  const software = /swiftshader|llvmpipe|software|basic render|\bwarp\b/i.test(rendererName);
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  const portraitOpening = matchMedia("(max-aspect-ratio: 5/4)");
  const compactOpening = matchMedia("(max-height: 720px)");
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.48;
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const districtAir = "#17191d";
  scene.background = new THREE.Color(districtAir);
  const fog = new THREE.FogExp2(districtAir, 0.027);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(39, 1, 0.08, 115);
  const ray = new THREE.Raycaster();
  scene.add(new THREE.HemisphereLight("#ffe4ba", "#755b86", 2.25));
  const key = new THREE.DirectionalLight("#ffcc9b", 3.05);
  key.position.set(-18, 24, -2);
  key.target.position.set(-4, 0, -14);
  key.castShadow = !software;
  const shadowSize = (canvas.clientWidth || window.innerWidth) <= 820 ? 1024 : 2048;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.camera.left = -23;
  key.shadow.camera.right = 23;
  key.shadow.camera.top = 23;
  key.shadow.camera.bottom = -23;
  key.shadow.camera.far = 67;
  key.shadow.normalBias = 0.035;
  key.shadow.bias = -0.00015;
  scene.add(key, key.target);
  const dusk = new THREE.DirectionalLight("#8eb8ff", 2.5);
  dusk.position.set(8, 5, -10);
  scene.add(dusk);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260),
    new THREE.MeshStandardMaterial({ color: "#202227", roughness: 0.92, metalness: 0.18 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.45;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = makeFadedGrid();
  grid.position.set(-5.2, -0.443, -15.5);
  scene.add(grid);

  const shadows = new THREE.CanvasTexture(makeShadow());
  const shadowMaterial = new THREE.MeshBasicMaterial({ map: shadows, transparent: true, depthWrite: false });
  const shadowShape = new THREE.PlaneGeometry(12, 9.2);
  for (const [x, , z] of locations) {
    const shadow = new THREE.Mesh(shadowShape, shadowMaterial);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, -0.438, z);
    scene.add(shadow);
  }

  let openingArtReady = false;
  const {
    displays,
    marketStreet,
    track,
    goods,
    visitors,
    pickTargets,
    subTargets,
    libraryScene,
    workshopScene,
    campusCommunity,
    welcomeLounge,
    light,
    arenaLight,
    arenaPrompt,
    route,
    beacon,
    accents,
    landmarkMaterials,
    illuminatedSeats,
  } = createDistrictModels(scene, () => {
    openingArtReady = true;
    onAssetReady();
  });

  let arenaRoom: ReturnType<typeof createArenaAuditorium> | undefined;
  let pitchRoom: ReturnType<typeof createPitchStudio> | undefined;
  let creativeRoom: ReturnType<typeof createCreativeAtelier> | undefined;

  function getArenaRoom() {
    if (!arenaRoom) {
      arenaRoom = createArenaAuditorium();
      const [ax, ay, az] = locations[districtIndex.arena];
      arenaRoom.group.position.set(ax, ay, az);
      arenaRoom.group.visible = false;
      scene.add(arenaRoom.group);
    }
    return arenaRoom;
  }

  function getPitchRoom() {
    if (!pitchRoom) {
      pitchRoom = createPitchStudio();
      const [wx, wy, wz] = locations[districtIndex.workshop];
      pitchRoom.group.position.set(wx, wy, wz);
      pitchRoom.group.visible = false;
      scene.add(pitchRoom.group);
    }
    return pitchRoom;
  }

  function getCreativeRoom() {
    if (!creativeRoom) {
      creativeRoom = createCreativeAtelier();
      const [wx, wy, wz] = locations[districtIndex.workshop];
      creativeRoom.group.position.set(wx, wy, wz);
      creativeRoom.group.visible = false;
      scene.add(creativeRoom.group);
    }
    return creativeRoom;
  }

  function prewarmLab(station: LabStationKey | null) {
    if (station === "market") marketStreet();
    else if (station === "arena") getArenaRoom();
    else if (station === "pitch") getPitchRoom();
    else if (station === "admack") getCreativeRoom();
  }

  const look = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const position = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const curveDir = new THREE.Vector3();
  const curvePerp = new THREE.Vector3();
  const cp1 = new THREE.Vector3();
  const cp2 = new THREE.Vector3();
  const bezierCurve = new THREE.CubicBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());

  // Carefully placed floating + anchors so they frame focal geometry without obstructing books, sheets, arches or screens
  const anchors: Record<number, [number, number, number]> = {
    [districtIndex.library]: [0.0, 0.56, 1.56],
    [districtIndex.workshop]: [0.42, 1.06, 1.02],
    [districtIndex.arena]: [0.12, 1.26, -0.05],
    [districtIndex.market]: [0.25, 2.07, 1.40],
    [districtIndex.immersion]: [0, 0.22, 2.08],
    [districtIndex.campus]: [0, 1.38, 0.72],
    [districtIndex.welcome]: [-0.15, 0.98, 1.05],
  };

  let narrow = false;
  let width = 1;
  let height = 1;
  let pixelScale = software ? .72 : 1;
  let slowTravelFrames = 0;
  let lastLiveShadow = -Infinity;
  let activeLandmark = 0;
  let activeLabMode: "district" | "market" | "arena" | "pitch" | "admack" = "district";
  let shadowGood = -1;
  let shadowSold: number | null = null;
  let shadowStock: number | undefined;
  let shadowCues: Frame["cues"] | undefined;
  let litLandmark: number | undefined;
  let litSeat: number | undefined;
  let mic: number | undefined;
  const daylight = ["#ffb47a", "#f6aacb", "#a6dbff"].map((color) => new THREE.Color(color));
  const marketLighting = ["#e6af8f", "#e6a985", "#a381a9"].map((color) => new THREE.Color(color));
  const districtLighting = new THREE.Color("#ffcc9b");
  const overviewLighting = new THREE.Color("#ffe7d2");
  const arenaLighting = new THREE.Color("#ffdcb8");
  const pitchLighting = new THREE.Color("#f9dfb9");
  const creativeLighting = new THREE.Color("#dff2ff");
  const backdrop = new THREE.Color(districtAir);
  const streetSky = new THREE.Color("#533949");
  const arenaSky = new THREE.Color("#1f1625");
  const pitchSky = new THREE.Color("#241927");
  const creativeSky = new THREE.Color("#252230");
  const transitionMist = new THREE.Color("#302a32");

  let cartRequested = false;
  let disposed = false;

  // Smooth landmark camera pose tracking
  const delhiPose = { panX: 0, panZ: -0.75, camX: 0.25, camY: -0.35, camZ: -0.55 };

  // Live pose tracking for seamless, interruptible spline transitions
  let lastFlightId = 0;
  let flightStart: PoseSnapshot | null = null;
  let currentSweep = 1;
  const livePose: PoseSnapshot = {
    pos: new THREE.Vector3(0, 5, 12),
    look: new THREE.Vector3(0, 1, 0),
    fov: 39,
    roll: 0,
    shiftX: 0,
    shiftY: 0,
    fogDensity: 0.027,
    fogColor: new THREE.Color(districtAir),
    keyColor: new THREE.Color("#ffcc9b"),
  };
  let hasLivePose = false;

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
      handcart.position.set(-2.87, 0.06, -0.61);
      handcart.rotation.y = 0.49;
      handcart.add(cart);
      street.add(handcart);
      canvas.dataset.marketCart = "meshy";
      renderer.shadowMap.needsUpdate = true;
      onAssetReady();
    } catch {
      // Keep the market playable if the optional street prop is unavailable.
    }
  }

  function applyShellVisibility(mode: "district" | "market" | "arena" | "pitch" | "admack") {
    if (mode === activeLabMode) return;
    activeLabMode = mode;

    const showDistrict = mode === "district";
    const showMarket = mode === "market";
    const showArena = mode === "arena";
    const showPitch = mode === "pitch";
    const showCreative = mode === "admack";

    if (showMarket) {
      const street = marketStreet();
      street.visible = true;
      if (!cartRequested) {
        cartRequested = true;
        void loadMarketCart(street);
      }
    } else if (cartRequested) {
      marketStreet().visible = false;
    }

    if (showArena) getArenaRoom().group.visible = true;
    else if (arenaRoom) arenaRoom.group.visible = false;

    if (showPitch) getPitchRoom().group.visible = true;
    else if (pitchRoom) pitchRoom.group.visible = false;

    if (showCreative) getCreativeRoom().group.visible = true;
    else if (creativeRoom) creativeRoom.group.visible = false;

    track.visible = grid.visible = ground.visible = showDistrict;
    displays.forEach((display, idx) => {
      if (showDistrict) display.visible = true;
      else if (showMarket) display.visible = idx === districtIndex.market;
      else if (showArena) display.visible = idx === districtIndex.arena;
      else display.visible = false;
    });
    renderer.shadowMap.needsUpdate = true;
  }

  function resize(w: number, h: number) {
    if (width === w && height === h) return;
    width = w;
    height = h;
    narrow = w <= 820;
    updatePixelRatio();
    renderer.setSize(w, h, false);
  }

  function updatePixelRatio() {
    const ratio = software ? .72 : Math.max(.85, Math.min(window.devicePixelRatio, narrow ? 1.35 : 1.65) * pixelScale);
    if (Math.abs(renderer.getPixelRatio() - ratio) > .01) renderer.setPixelRatio(ratio);
  }

  function draw(frame: Frame) {
    if (frame.travelling && !frame.reduced) {
      slowTravelFrames = Math.max(0, slowTravelFrames + (frame.dt > .026 ? 1 : -2));
      if (slowTravelFrames >= 12 && pixelScale > .82) {
        pixelScale = .82;
        updatePixelRatio();
      }
    } else {
      slowTravelFrames = 0;
    }
    const stop = Math.min(locations.length - 1, Math.max(0, frame.stop));
    const index = Math.min(Math.floor(stop), locations.length - 2);
    const rawT = stop - index;
    const t = THREE.MathUtils.smoothstep(rawT, 0, 1);
    const [x, , z] = locations[index];
    const [nextX, , nextZ] = locations[index + 1];
    const leg = legChoreography[index] ?? legChoreography[0];
    const arch = frame.reduced ? 0 : Math.sin(Math.PI * t);

    const side = Math.cos(stop * Math.PI) * 3.1 + frame.interior * (1.95 - frame.walk * 2);
    const centerX = THREE.MathUtils.lerp(x, nextX, t);
    const centerZ = THREE.MathUtils.lerp(z, nextZ, t);
    const delhi = 1 - THREE.MathUtils.smoothstep(Math.abs(stop - districtIndex.immersion), 0, 0.65);

    const inOverview = frame.overview > 0.08;
    const marketView = (1 - THREE.MathUtils.smoothstep(Math.abs(stop - districtIndex.market), 0, 0.48)) * (1 - frame.overview);
    const arenaView =
      !inOverview && frame.interior > 0.5 && (frame.labStation === "arena" || Math.abs(stop - districtIndex.arena) < 0.45)
        ? (1 - frame.overview) * frame.interior
        : 0;
    const pitchView = !inOverview && frame.interior > 0.5 && frame.labStation === "pitch" ? 1 - frame.overview : 0;
    const creativeView = !inOverview && frame.interior > 0.5 && frame.labStation === "admack" ? 1 - frame.overview : 0;

    const targetMode: "district" | "market" | "arena" | "pitch" | "admack" = inOverview
      ? "district"
      : marketView > 0.55
        ? "market"
        : pitchView > 0.55
          ? "pitch"
          : creativeView > 0.55
            ? "admack"
            : arenaView > 0.55
              ? "arena"
              : "district";

    const flying = !frame.reduced && frame.flightId > 0 && frame.flightProgress < 1;
    const matchRooms = isMarketPitchPassage(frame.fromLab, frame.labStation);
    if (frame.flightId !== lastFlightId) {
      lastFlightId = frame.flightId;
      if (hasLivePose && !frame.reduced) {
        flightStart = {
          pos: livePose.pos.clone(),
          look: livePose.look.clone(),
          fov: livePose.fov,
          roll: livePose.roll,
          shiftX: livePose.shiftX,
          shiftY: livePose.shiftY,
          fogDensity: livePose.fogDensity,
          fogColor: livePose.fogColor.clone(),
          keyColor: livePose.keyColor.clone(),
        };
        currentSweep =
          (frame.fromLab === "market" && frame.labStation === "arena") ||
          (frame.fromLab === "pitch" && frame.labStation === "admack")
            ? 1
            : -1;
        if (matchRooms) {
          // Keep the outgoing framing, but place that pose around the incoming set.
          const [mx, , mz] = locations[districtIndex.market];
          const [px, , pz] = locations[districtIndex.workshop];
          const direction = frame.labStation === "pitch" ? 1 : -1;
          desired.set((px - mx) * direction, 0, (pz - mz) * direction);
          flightStart.pos.add(desired);
          flightStart.look.add(desired);
          currentSweep = direction;
        }
      } else {
        flightStart = null;
      }
    }

    const desiredMode = flying && !matchRooms && frame.flightProgress < 0.48 ? activeLabMode : targetMode;
    applyShellVisibility(desiredMode);

    // Delhi landmark orbital camera choreography
    const selectedLandmarkIdx = Math.max(0, Math.min(2, frame.cues[districtIndex.immersion] ?? 0));
    const targetDelhi = (frame.cues[districtIndex.immersion] ?? -1) < 0
      ? { panX: 0, panZ: 0, camX: 0, camY: 0, camZ: 1 }
      : delhiLandmarkViews[selectedLandmarkIdx];
    const dEase = frame.reduced ? 1 : Math.min(1, frame.dt * 5.2);
    delhiPose.panX += (targetDelhi.panX - delhiPose.panX) * dEase;
    delhiPose.panZ += (targetDelhi.panZ - delhiPose.panZ) * dEase;
    delhiPose.camX += (targetDelhi.camX - delhiPose.camX) * dEase;
    delhiPose.camY += (targetDelhi.camY - delhiPose.camY) * dEase;
    delhiPose.camZ += (targetDelhi.camZ - delhiPose.camZ) * dEase;
    activeLandmark = delhiPose.panX;

    // Perpendicular vector for curved spline travel between stops
    const dxLeg = nextX - x;
    const dzLeg = nextZ - z;
    const lenLeg = Math.hypot(dxLeg, dzLeg) || 1;
    const perpX = -dzLeg / lenLeg;
    const perpZ = dxLeg / lenLeg;

    look.set(
      centerX + delhiPose.panX * delhi * .88 + perpX * leg.lateralSweep * arch * 0.14,
      1.18 + frame.walk * 0.36 + delhi * 0.24 + arch * 0.45,
      centerZ + delhiPose.panZ * delhi * 0.42 + perpZ * leg.lateralSweep * arch * 0.14,
    );
    const distance =
      (narrow ? 17.25 : 11.5) +
      frame.interior * ((narrow ? 1.4 : 2.95) - frame.walk * 2.95) +
      delhi * ((narrow ? 2.75 : .75) + delhiPose.camZ) +
      leg.dollyIn * arch;

    position.set(
      centerX + side + frame.x * 0.62 + delhiPose.camX * delhi + perpX * leg.lateralSweep * arch,
      5.45 + frame.y * 0.45 + frame.interior * (1.35 - frame.walk * 1.64) + delhiPose.camY * delhi + leg.arcLift * arch,
      centerZ + distance + perpZ * leg.lateralSweep * arch,
    );

    if (marketView > 0.001) {
      const marketX = locations[districtIndex.market][0];
      const marketZ = locations[districtIndex.market][2];
      aim.set(marketX - 0.15, narrow ? 1.28 : 1.66, marketZ - 0.38);
      desired.set(
        marketX + (narrow ? 0.24 : 1.52) + frame.x * 0.4,
        (narrow ? 5.3 : 3.45) + frame.y * 0.3 + frame.walk * 0.45,
        marketZ + (narrow ? 16.3 : 10.1) - frame.walk * 1.25,
      );
      look.lerp(aim, marketView);
      position.lerp(desired, marketView);
    }

    if (arenaView > 0.001) {
      const arenaX = locations[districtIndex.arena][0];
      const arenaZ = locations[districtIndex.arena][2];
      aim.set(arenaX, narrow ? 1.42 : 1.68, arenaZ - 0.55);
      desired.set(
        arenaX + (narrow ? 0.22 : 1.85) + frame.x * 0.42,
        (narrow ? 4.4 : 3.22) + frame.y * 0.28 + frame.walk * 0.38,
        arenaZ + (narrow ? 12.1 : 8.15) - frame.walk * 1.05,
      );
      look.lerp(aim, arenaView);
      position.lerp(desired, arenaView);
    }

    if (pitchView > 0.001) {
      const wx = locations[districtIndex.workshop][0];
      const wz = locations[districtIndex.workshop][2];
      aim.set(wx + 0.15, narrow ? 1.38 : 1.54, wz - 0.85);
      desired.set(
        wx + (narrow ? 0.2 : 1.95) + frame.x * 0.4,
        (narrow ? 4.25 : 3.0) + frame.y * 0.26 + frame.walk * 0.35,
        wz + (narrow ? 11.4 : 7.8) - frame.walk * 0.95,
      );
      look.lerp(aim, pitchView);
      position.lerp(desired, pitchView);
    }

    if (creativeView > 0.001) {
      const wx = locations[districtIndex.workshop][0];
      const wz = locations[districtIndex.workshop][2];
      aim.set(wx - 0.15, narrow ? 1.46 : 1.62, wz - 0.85);
      desired.set(
        wx + (narrow ? -0.15 : 1.82) + frame.x * 0.4,
        (narrow ? 4.15 : 3.0) + frame.y * 0.26 + frame.walk * 0.35,
        wz + (narrow ? 11.2 : 7.65) - frame.walk * 0.95,
      );
      look.lerp(aim, creativeView);
      position.lerp(desired, creativeView);
    }

    aim.set(-4.6, 0, -16);
    desired.set(narrow ? 6 : 30, narrow ? 37 : 29, narrow ? 51 : 25);
    const blend = frame.overview;
    look.lerp(aim, blend);
    position.lerp(desired, blend);

    const labInside = Math.max(marketView, arenaView, pitchView, creativeView);
    let destShiftX = narrow ? -0.035 * blend : THREE.MathUtils.lerp(0.18 + frame.interior * 0.09, 0.23, labInside) * (1 - blend);
    let destShiftY = narrow
      ? THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.199 + frame.interior * 0.117, 0.232 + frame.interior * 0.06, labInside), 0, blend)
      : THREE.MathUtils.lerp(0.008, -0.045, blend);
    if (narrow) destShiftY -= .046 * arenaView;
    let destFov = 39 + leg.fovBoost * arch * (1 - frame.interior) * (1 - blend);
    let destRoll = leg.rollAmp * arch * (1 - frame.interior) * (1 - blend);

    let destFogDensity = THREE.MathUtils.lerp(0.027, 0.012, blend);
    destFogDensity = THREE.MathUtils.lerp(destFogDensity, 0.035, marketView);
    destFogDensity = THREE.MathUtils.lerp(destFogDensity, 0.029, Math.max(arenaView, pitchView, creativeView));

    const destFogColor = backdrop
      .clone()
      .lerp(streetSky, marketView)
      .lerp(arenaSky, arenaView)
      .lerp(pitchSky, pitchView)
      .lerp(creativeSky, creativeView);

    const destKeyColor = districtLighting
      .clone()
      .lerp(marketLighting[Math.min(frame.round, 2)], marketView)
      .lerp(arenaLighting, arenaView)
      .lerp(pitchLighting, pitchView)
      .lerp(creativeLighting, creativeView);

    const opening = frame.intro * (1 - blend);
    if (opening > 0) {
      const portrait = portraitOpening.matches;
      const shot = portrait ? (compactOpening.matches ? openingShots.compact : openingShots.portrait) : openingShots.wide;
      const shotScale = Math.min(width / shot.width, height / shot.height);
      const openingFov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(shot.fov / 2)) * height / (shot.height * shotScale)));
      aim.set(-5, 0, portrait ? -15 : -14);
      desired.set(portrait ? 7 : 30, portrait ? 32 : 29, portrait ? 35 : 25);
      cp1.lerpVectors(desired, position, .28);
      cp1.x += portrait ? 2.2 : 5.1;
      cp1.y = THREE.MathUtils.lerp(desired.y, position.y, .19);
      cp2.lerpVectors(desired, position, .73);
      cp2.x += portrait ? 1.7 : 2.6;
      cp2.y = position.y + 2;
      bezierCurve.v0.copy(desired);
      bezierCurve.v1.copy(cp1);
      bezierCurve.v2.copy(cp2);
      bezierCurve.v3.copy(position);
      bezierCurve.getPoint(1 - opening, position);
      look.lerp(aim, opening);
      destFov = THREE.MathUtils.lerp(destFov, openingFov, opening);
      destShiftX = THREE.MathUtils.lerp(destShiftX, shot.x * shot.width * shotScale / width, opening);
      destShiftY = THREE.MathUtils.lerp(destShiftY, shot.y * shot.height * shotScale / height, opening);
      destRoll -= Math.sin(Math.PI * opening) * .024;
      destFogDensity = THREE.MathUtils.lerp(destFogDensity, .0095, opening);
      destKeyColor.lerp(overviewLighting, opening);
    }

    if (flying && flightStart) {
      const u = Math.max(0, Math.min(1, frame.flightProgress));
      const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

      curveDir.subVectors(position, flightStart.pos);
      const flightDist = curveDir.length();
      if (flightDist > 0.01) curvePerp.set(-curveDir.z, 0, curveDir.x).normalize();
      else curvePerp.set(1, 0, 0);

      const lift = matchRooms ? .52 : 3.8 + Math.min(4.0, flightDist * 0.18);
      const sweep = currentSweep * (matchRooms ? .62 : Math.min(4.4, 1.8 + flightDist * 0.18));
      const apexY = Math.max(flightStart.pos.y, position.y) + lift;

      cp1.lerpVectors(flightStart.pos, position, 0.33).addScaledVector(curvePerp, sweep);
      cp1.y = apexY;
      cp2.lerpVectors(flightStart.pos, position, 0.68).addScaledVector(curvePerp, sweep * 0.45);
      cp2.y = apexY * 0.94;

      bezierCurve.v0.copy(flightStart.pos);
      bezierCurve.v1.copy(cp1);
      bezierCurve.v2.copy(cp2);
      bezierCurve.v3.copy(position);
      bezierCurve.getPoint(eased, position);

      look.lerpVectors(flightStart.look, look, eased);
      destShiftX = THREE.MathUtils.lerp(flightStart.shiftX, destShiftX, eased);
      destShiftY = THREE.MathUtils.lerp(flightStart.shiftY, destShiftY, eased);

      const arcPulse = Math.sin(Math.PI * eased);
      destFov = THREE.MathUtils.lerp(flightStart.fov, destFov, eased) + arcPulse * (matchRooms ? 1.4 : 6.5);
      destRoll = THREE.MathUtils.lerp(flightStart.roll, 0, eased) + arcPulse * 0.032 * currentSweep;

      destFogDensity = THREE.MathUtils.lerp(flightStart.fogDensity, destFogDensity, eased) + arcPulse * (matchRooms ? .004 : .02);
      if (!matchRooms) destFogColor.lerp(flightStart.fogColor, 1 - eased).lerp(transitionMist, arcPulse * .38);
      destKeyColor.copy(flightStart.keyColor).lerp(destKeyColor, eased);
    } else if (!flying) {
      flightStart = null;
    }

    if (Math.abs(camera.fov - destFov) > 0.01) {
      camera.fov = destFov;
      camera.updateProjectionMatrix();
    }
    camera.up.set(Math.sin(destRoll), Math.cos(destRoll), 0);
    camera.setViewOffset(width, height, width * destShiftX, height * destShiftY, width, height);
    camera.position.copy(position);
    camera.lookAt(look);

    fog.density = destFogDensity;
    fog.color.copy(destFogColor);
    (scene.background as THREE.Color).copy(destFogColor);
    key.color.copy(destKeyColor);
    key.intensity = THREE.MathUtils.lerp(3.05, 3.54, opening);
    key.shadow.intensity = 1 - opening;

    livePose.pos.copy(position);
    livePose.look.copy(look);
    livePose.fov = destFov;
    livePose.roll = destRoll;
    livePose.shiftX = destShiftX;
    livePose.shiftY = destShiftY;
    livePose.fogDensity = destFogDensity;
    livePose.fogColor.copy(destFogColor);
    livePose.keyColor.copy(destKeyColor);
    hasLivePose = true;

    const insideMarket = activeLabMode === "market";
    beacon.visible =
      activeLabMode === "district" && frame.travelling && !frame.reduced && blend < 0.075 && Math.abs(stop - Math.round(stop)) > 0.09;
    if (beacon.visible) {
      route.getPoint(stop / (locations.length - 1), beacon.position);
      beacon.position.y += 0.115;
    }

    const age = frame.reduced ? 4 : frame.age;
    for (let product = 0; product < goods.length; product++) {
      goods[product].forEach((item, i) => {
        const stock = frame.stock ?? goods[product].length;
        const bought = frame.sold !== null && i >= stock - frame.sold;
        const exit = bought ? THREE.MathUtils.smoothstep(age - 1.25 - (stock - i - 1) * 0.076, 0, 0.3) : 0;
        item.visible = product === frame.good && i < stock && exit < 1;
        if (!item.visible) return;
        item.position.y = 1.28 + exit * 0.62;
        item.scale.setScalar(1 - exit * 0.92);
      });
    }
    drawJanpathShoppers(visitors, {
      visible: insideMarket,
      sold: frame.sold,
      traffic: frame.traffic,
      elapsed: frame.elapsed,
      age: frame.age,
      now: frame.now,
      reduced: frame.reduced,
    });

    // Update interactive station animations
    libraryScene.update(frame.cues[districtIndex.library] ?? 0, frame.dt, frame.reduced);
    workshopScene.update(frame.cues[districtIndex.workshop] ?? 0, frame.dt, frame.reduced);
    campusCommunity.update(frame.cues[districtIndex.campus] ?? 0, frame.now, frame.reduced);
    welcomeLounge.update(frame.cues[districtIndex.welcome] ?? 0, frame.now, frame.reduced);

    if (arenaRoom && arenaRoom.group.visible) {
      arenaPrompt.update(frame.arena?.prompt, frame.arena?.phase);
      arenaRoom.update({ ...frame.arena, now: frame.now, reduced: frame.reduced });
    } else {
      arenaPrompt.update();
    }
    if (pitchRoom && pitchRoom.group.visible) {
      pitchRoom.update({ ...frame.pitch, now: frame.now, reduced: frame.reduced });
    }
    if (creativeRoom && creativeRoom.group.visible) {
      creativeRoom.update({ ...frame.creative, now: frame.now, reduced: frame.reduced });
    }

    light.color.copy(daylight[Math.min(frame.round, daylight.length - 1)]);
    light.intensity = 22 + (frame.sold ? Math.sin(Math.PI * Math.min(1, age / 1.5)) * 15 : 0);
    const selected = frame.cues[districtIndex.immersion] ?? -1;
    if (selected !== litLandmark) {
      litLandmark = selected;
      landmarkMaterials.forEach((palette, index) => {
        const tone = selected < 0 || index === selected ? 1 : 0.44;
        palette.forEach(({ material, color }) => material.color.copy(color).multiplyScalar(tone));
      });
    }
    const seat = frame.cues[districtIndex.campus] ?? 0;
    if (seat !== litSeat) {
      litSeat = seat;
      illuminatedSeats.forEach((material, index) => {
        material.emissive.set("#ff9e51");
        material.emissiveIntensity = index === seat ? 0.86 : seat === illuminatedSeats.length ? 0.17 : 0;
      });
    }
    const session = frame.cues[districtIndex.arena] ?? 0;
    if (session !== mic) {
      mic = session;
      arenaLight.color.set(session === 1 ? "#d4e8ff" : "#ffd3a7");
      arenaLight.intensity = session === 1 ? 8.0 : 3.8;
    }
    for (const [room, variations] of Object.entries(accents)) {
      variations.forEach((variant, index) => {
        variant.visible = index === (frame.cues[Number(room)] ?? 0);
      });
    }
    if (
      frame.good !== shadowGood ||
      frame.sold !== shadowSold ||
      frame.stock !== shadowStock ||
      frame.cues !== shadowCues ||
      (activeLabMode === "market" && frame.sold !== null && age < 2.35 && frame.now - lastLiveShadow >= .09)
    ) {
      shadowGood = frame.good;
      shadowSold = frame.sold;
      shadowStock = frame.stock;
      shadowCues = frame.cues;
      lastLiveShadow = frame.now;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (canvas.dataset.sceneMode !== activeLabMode) canvas.dataset.sceneMode = activeLabMode;
  }

  return {
    resize,
    draw,
    readyForOpening: () => openingArtReady,
    prewarmLab,
    projectAnchor(index: number, labStation?: LabStationKey | null) {
      if (index === districtIndex.workshop && labStation === "pitch") {
        const [wx, wy, wz] = locations[districtIndex.workshop];
        projected.set(wx - 1.35, wy + 0.55, wz + 0.45).project(camera);
      } else if (index === districtIndex.workshop && labStation === "admack") {
        const [wx, wy, wz] = locations[districtIndex.workshop];
        projected.set(wx - 1.35, wy + 0.55, wz + 0.35).project(camera);
      } else {
        const anchor = anchors[index];
        const location = locations[index];
        if (!anchor || !location) return null;
        const xOffset = index === districtIndex.immersion ? activeLandmark * 0.5 : anchor[0];
        const yOffset = index === districtIndex.arena && labStation !== "arena" ? .98 : anchor[1];
        const stackedPanelClearance = narrow && index === districtIndex.immersion ? .75 : 0;
        projected.set(location[0] + xOffset, location[1] + yOffset + stackedPanelClearance, location[2] + anchor[2]).project(camera);
      }
      const x = (projected.x + 1) * 0.5;
      const y = (1 - projected.y) * 0.5;
      return projected.z < 1 && x > 0.06 && x < 0.88 && y > 0.14 && y < 0.86 ? { x, y } : null;
    },
    projectOverviewAnchors(): OverviewPin[] {
      const pins: OverviewPin[] = [];
      for (let i = 0; i < locations.length; i++) {
        const [lx, ly, lz] = locations[i];
        projected.set(lx, ly + 2.45, lz).project(camera);
        const x = (projected.x + 1) * 0.5;
        const y = (1 - projected.y) * 0.5;
        if (projected.z < 1 && x > 0.05 && x < 0.95 && y > 0.16 && y < 0.88) {
          pins.push({ stop: i, x, y });
        }
      }
      return pins;
    },
    pick(x: number, y: number, allowSubTargets = false): PickResult | undefined {
      if (activeLabMode !== "district") return undefined;
      ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera);
      if (allowSubTargets) {
        const subHit = ray.intersectObjects(subTargets, false)[0]?.object;
        if (subHit?.userData.stop !== undefined) {
          return {
            stop: subHit.userData.stop as number,
            book: subHit.userData.book as number | undefined,
            sheet: subHit.userData.sheet as number | undefined,
          };
        }
      }
      const target = ray.intersectObjects(pickTargets, false)[0]?.object;
      return target ? { stop: target.userData.stop as number } : undefined;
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
    shade.addColorStop(0.59, "#130a13bd");
    shade.addColorStop(1, "#130a1300");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 128, 128);
  }
  return canvas;
}

function makeFadedGrid() {
  const half = 50;
  const divisions = 64;
  const step = (half * 2) / divisions;
  const segments = 10;
  const positions: number[] = [];
  const colors: number[] = [];
  const base = new THREE.Color("#241928");
  const line = new THREE.Color("#5a475c");
  const color = new THREE.Color();

  function pushSegment(x0: number, z0: number, x1: number, z1: number) {
    const midX = (x0 + x1) * 0.5;
    const midZ = (z0 + z1) * 0.5;
    const dist = Math.hypot(midX, midZ) / half;
    const fade = Math.max(0, 1 - THREE.MathUtils.smoothstep(dist, 0.35, 0.98));
    if (fade <= 0.01) return;
    color.copy(base).lerp(line, fade);
    positions.push(x0, 0, z0, x1, 0, z1);
    colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
  }

  for (let i = 0; i <= divisions; i++) {
    const coord = -half + i * step;
    for (let s = 0; s < segments; s++) {
      const a = -half + (s / segments) * (half * 2);
      const b = -half + ((s + 1) / segments) * (half * 2);
      pushSegment(coord, a, coord, b);
      pushSegment(a, coord, b, coord);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ vertexColors: true }));
}

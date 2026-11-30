import * as THREE from 'three';
import {
  EXPO_DAILY_THEMES,
  HIDDEN_GREEN_RIBBONS,
  LANDMARKS,
  MUNICIPAL_EVENTS_CALENDAR,
  getCurrentExpoTheme,
  getCurrentMunicipalEvent,
} from '../data/worldData';
import { BuildingLandmark, GreenRibbonSpot } from '../types/game';
import { getTerrainHeightAt } from './terrainMath';
import {
  createFlagPole,
  createHumanoidMesh,
  createVehicleMesh,
  HumanoidVisual,
  WavingFlag,
} from './models';
import { createSignTexture, createTrilingualSignTexture, EmbassyCountryCode } from './textures';

export type TeleferikLineId = 'gadulu' | 'kaleon';

export interface TeleferikWaypoint {
  stationId: string;
  stationName: string;
  x: number;
  y: number;
  z: number;
}

export interface CableCarCabinRuntime {
  id: string;
  lineId: TeleferikLineId;
  lineLabel: string;
  group: THREE.Group;
  cabinBody: THREE.Group;
  /** Progress along full round-trip [0, 1) */
  t: number;
  speedT: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  heading: number;
  nearStationId: string | null;
  nearStationName: string | null;
  nearStationDist: number;
}

export interface GreenRibbonRuntime {
  spot: GreenRibbonSpot;
  group: THREE.Group;
  knot: THREE.Group;
  ring: THREE.Mesh;
  collected: boolean;
  phase: number;
}

interface ExpoRobotRuntime {
  group: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  head: THREE.Mesh;
  baseY: number;
  phase: number;
}

interface EventVisitorNpc {
  visual: HumanoidVisual;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  kind: 'dance' | 'photo' | 'walk';
  flashMesh?: THREE.Mesh;
}

interface MunicipalVenueStage {
  eventId: string;
  group: THREE.Group;
  beams: THREE.Mesh[];
  dancers: EventVisitorNpc[];
}

export interface WorldExpansionRuntime {
  cabins: CableCarCabinRuntime[];
  greenRibbons: GreenRibbonRuntime[];
  update: (
    dt: number,
    elapsed: number,
    totalGameHours: number,
    collectedRibbonIds: Set<string>,
    isNight: boolean
  ) => void;
  getNearestBoardableCabin: (px: number, py: number, pz: number, maxDist?: number) => CableCarCabinRuntime | null;
  getCabinById: (id: string) => CableCarCabinRuntime | null;
  getStationLandingPos: (stationId: string) => { x: number; y: number; z: number } | null;
}

export interface BuildWorldExpansionOpts {
  scene: THREE.Scene;
  maxAniso: number;
  addCollider: (cx: number, cz: number, w: number, d: number, height?: number, label?: string) => void;
  wavingFlags: WavingFlag[];
  nightEmissiveMaterials: THREE.MeshStandardMaterial[];
  olipstanFlagTex: THREE.CanvasTexture;
  embassyFlagTexs: Record<EmbassyCountryCode, THREE.CanvasTexture>;
  roadMatEW: THREE.MeshStandardMaterial;
  roadMatNS: THREE.MeshStandardMaterial;
  marbleMat: THREE.MeshStandardMaterial;
  darkSlateMat: THREE.MeshStandardMaterial;
  glassTowerMat: THREE.MeshPhysicalMaterial;
  facadeStone: THREE.CanvasTexture;
  facadeBrick: THREE.CanvasTexture;
  cobbleTex: THREE.CanvasTexture;
  getBuildingTrilingual: (b: BuildingLandmark) => { ar: string; tr: string; en: string };
}

// Reusable temp vector to guarantee zero allocations per frame
const _tmpVec = new THREE.Vector3();

function buildTerrainMesh(
  centerX: number,
  centerZ: number,
  sizeX: number,
  sizeZ: number,
  segX: number,
  segZ: number,
  theme: 'gadulu' | 'kaleon'
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(sizeX, sizeZ, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const wx = pos.getX(i) + centerX;
    const wz = pos.getZ(i) + centerZ;
    const h = getTerrainHeightAt(wx, wz);
    pos.setY(i, h > 0.04 ? h : -0.15);

    if (theme === 'gadulu') {
      if (h > 74) {
        // Pure crisp snow cap
        c.setRGB(0.94, 0.97, 1.0);
      } else if (h > 44) {
        // Granite rock transitioning to snow patches
        const t = (h - 44) / 30;
        c.setRGB(0.42 + t * 0.48, 0.45 + t * 0.48, 0.5 + t * 0.46);
      } else if (h > 12) {
        // High alpine pine slopes
        const t = (h - 12) / 32;
        c.setRGB(0.2 + t * 0.22, 0.36 + t * 0.09, 0.19 + t * 0.28);
      } else {
        // Lush emerald meadow foothill
        c.setRGB(0.24, 0.42, 0.2);
      }
    } else {
      // Kaleon Dağı: Red canyon sandstone, warm ochre, dark basalt & autumn foliage
      if (h > 68) {
        const t = Math.min(1, (h - 68) / 28);
        c.setRGB(0.68 + t * 0.18, 0.42 + t * 0.18, 0.32 + t * 0.14);
      } else if (h > 34) {
        const t = (h - 34) / 34;
        c.setRGB(0.55 + t * 0.13, 0.28 + t * 0.14, 0.2 + t * 0.1);
      } else if (h > 9) {
        const t = (h - 9) / 25;
        c.setRGB(0.45 + t * 0.1, 0.34 - t * 0.06, 0.19);
      } else {
        c.setRGB(0.38, 0.43, 0.22);
      }
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.03,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(centerX, 0, centerZ);
  mesh.receiveShadow = true;
  return mesh;
}

export function createGreenRibbonMesh(scale = 1): {
  group: THREE.Group;
  knot: THREE.Group;
  ring: THREE.Mesh;
} {
  const group = new THREE.Group();
  const knot = new THREE.Group();

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.95,
    roughness: 0.25,
    metalness: 0.3,
    side: THREE.DoubleSide,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x6ee7b7,
    emissive: 0x34d399,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });

  // Bow loops
  const loopL = new THREE.Mesh(new THREE.TorusGeometry(0.32 * scale, 0.09 * scale, 8, 18), ribbonMat);
  loopL.position.set(-0.28 * scale, 0.25 * scale, 0);
  loopL.rotation.z = 0.45;
  const loopR = new THREE.Mesh(new THREE.TorusGeometry(0.32 * scale, 0.09 * scale, 8, 18), ribbonMat);
  loopR.position.set(0.28 * scale, 0.25 * scale, 0);
  loopR.rotation.z = -0.45;

  // Flowing tails
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 0.52 * scale, 0.06 * scale), ribbonMat);
  tailL.position.set(-0.18 * scale, -0.22 * scale, 0);
  tailL.rotation.z = -0.28;
  const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 0.52 * scale, 0.06 * scale), ribbonMat);
  tailR.position.set(0.18 * scale, -0.22 * scale, 0);
  tailR.rotation.z = 0.28;

  // Center jewel knot
  const centerNode = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 * scale, 0), coreMat);
  centerNode.position.set(0, 0.14 * scale, 0);

  knot.add(loopL, loopR, tailL, tailR, centerNode);
  group.add(knot);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.65 * scale, 0.92 * scale, 24),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.85 * scale;
  group.add(ring);

  return { group, knot, ring };
}

export function buildWorldExpansion(opts: BuildWorldExpansionOpts): WorldExpansionRuntime {
  const {
    scene,
    maxAniso,
    addCollider,
    wavingFlags,
    nightEmissiveMaterials,
    olipstanFlagTex,
    embassyFlagTexs,
    roadMatEW,
    roadMatNS,
    marbleMat,
    darkSlateMat,
    glassTowerMat,
    facadeStone,
    facadeBrick,
    cobbleTex,
    getBuildingTrilingual,
  } = opts;

  const expoRobots: ExpoRobotRuntime[] = [];
  const expoSpotlightBeams: THREE.Mesh[] = [];
  const expoVisitors: EventVisitorNpc[] = [];
  const municipalStages: MunicipalVenueStage[] = [];
  const jellyGummyPuffs: Array<{ mesh: THREE.Mesh; baseX: number; offset: number; dir: number }> = [];
  const cabins: CableCarCabinRuntime[] = [];
  const greenRibbons: GreenRibbonRuntime[] = [];

  const signHelper = (
    x: number,
    y: number,
    z: number,
    title: string,
    sub: string,
    bg: string,
    fg: string,
    accent: string,
    w = 18,
    h = 4.4,
    rotY = 0
  ) => {
    const tex = createSignTexture(title, sub, bg, fg, accent, maxAniso);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(bg),
      emissiveMap: tex,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.45), mat);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    scene.add(m);
    return m;
  };

  const trilingualSignHelper = (
    b: BuildingLandmark,
    x: number,
    y: number,
    z: number,
    bg: string,
    fg: string,
    accent: string,
    w = 20,
    h = 4.6,
    rotY = 0
  ) => {
    const tri = getBuildingTrilingual(b);
    const tex = createTrilingualSignTexture(tri.ar, tri.tr, tri.en, bg, fg, accent, maxAniso);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(bg),
      emissiveMap: tex,
      emissiveIntensity: 0.32,
      roughness: 0.4,
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.45), mat);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    scene.add(m);
    return m;
  };

  // =========================================================================
  // 1. WEST DIPLOMATIC BOULEVARD + 6 RESTORED EMBASSIES (ALL 8 ACTIVE)
  // =========================================================================
  const westBlvdApron = new THREE.Mesh(
    new THREE.PlaneGeometry(148, 820),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 })
  );
  westBlvdApron.rotation.x = -Math.PI / 2;
  westBlvdApron.position.set(-515, -0.012, 0);
  westBlvdApron.receiveShadow = true;
  scene.add(westBlvdApron);

  // North & South diplomatic avenue segments (leaving West Border Gate z = -30..30 clear)
  const blvdN = new THREE.Mesh(new THREE.PlaneGeometry(18, 344), roadMatNS);
  blvdN.rotation.x = -Math.PI / 2;
  blvdN.position.set(-492, 0.015, -204);
  blvdN.receiveShadow = true;
  const blvdS = new THREE.Mesh(new THREE.PlaneGeometry(18, 344), roadMatNS);
  blvdS.rotation.x = -Math.PI / 2;
  blvdS.position.set(-492, 0.015, 204);
  blvdS.receiveShadow = true;
  scene.add(blvdN, blvdS);

  // East-West connectors from x = -360 to x = -492 at z = ±120, ±240, ±360
  for (const rz of [-360, -240, -120, 120, 240, 360]) {
    const conn = new THREE.Mesh(new THREE.PlaneGeometry(138, 18), roadMatEW);
    conn.rotation.x = -Math.PI / 2;
    conn.position.set(-428, 0.014, rz);
    conn.receiveShadow = true;
    scene.add(conn);
  }

  // West Diplomatic Boulevard Arch Banner
  signHelper(
    -492,
    10.5,
    -356,
    'DİPLOMATİK BULVAR',
    '8 BÜYÜKELÇİLİK BÖLGESİ · TR · US · GB · DE · FR · SA · SY · JP',
    '#0f172a',
    '#ffffff',
    '#38bdf8',
    26,
    4.2
  );

  const embassyMeta: Record<
    string,
    {
      wallColor: number;
      accentColor: number;
      roofColor: number;
      flagWidth: number;
      hasColumns?: boolean;
      hasBrick?: boolean;
      hasGlass?: boolean;
      hasArches?: boolean;
    }
  > = {
    embassy_tr: { wallColor: 0xf8fafc, accentColor: 0xe30a17, roofColor: 0x991b1b, flagWidth: 5.4, hasColumns: true },
    embassy_us: { wallColor: 0xe2e8f0, accentColor: 0x1e3a8a, roofColor: 0x334155, flagWidth: 5.6, hasColumns: true },
    embassy_gb: { wallColor: 0x9a3412, accentColor: 0xf8fafc, roofColor: 0x1e293b, flagWidth: 5.2, hasBrick: true },
    embassy_de: { wallColor: 0x334155, accentColor: 0xfacc15, roofColor: 0x09090b, flagWidth: 5.2, hasGlass: true },
    embassy_fr: { wallColor: 0xfef3c7, accentColor: 0x1d4ed8, roofColor: 0x475569, flagWidth: 5.2, hasColumns: true },
    embassy_sa: { wallColor: 0xe7e2d5, accentColor: 0x15803d, roofColor: 0x78350f, flagWidth: 5.4, hasArches: true },
  };

  const secBoothMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });

  for (const b of LANDMARKS) {
    if (b.category !== 'embassy' || b.id === 'embassy_sy' || b.id === 'embassy_jp') continue;
    const style = embassyMeta[b.id] || {
      wallColor: 0xe2e8f0,
      accentColor: 0x0284c7,
      roofColor: 0x1e293b,
      flagWidth: 5.0,
    };

    // Embassy Courtyard Stone Plaza
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(b.width + 18, 0.22, b.depth + 14),
      new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.8 })
    );
    plaza.position.set(b.x + 4, 0.11, b.z);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Main Embassy Structure
    const wallMat = style.hasGlass
      ? glassTowerMat
      : style.hasBrick
      ? new THREE.MeshStandardMaterial({ map: facadeBrick, roughness: 0.65 })
      : new THREE.MeshStandardMaterial({ color: style.wallColor, map: facadeStone, roughness: 0.5 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), wallMat);
    body.position.set(b.x, b.height / 2 + 0.15, b.z);
    body.castShadow = true;
    body.receiveShadow = true;

    const accentBand = new THREE.Mesh(
      new THREE.BoxGeometry(b.width + 0.7, 1.3, b.depth + 0.7),
      new THREE.MeshStandardMaterial({ color: style.accentColor, roughness: 0.4 })
    );
    accentBand.position.set(b.x, b.height - 1.0, b.z);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(b.width + 1.6, 1.4, b.depth + 1.6),
      new THREE.MeshStandardMaterial({ color: style.roofColor, roughness: 0.55 })
    );
    roof.position.set(b.x, b.height + 0.85, b.z);
    scene.add(body, accentBand, roof);

    // Portico Columns / Arches facing East (Diplomatic Blvd)
    if (style.hasColumns || style.hasArches) {
      for (let cz = -10; cz <= 10; cz += 5) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, b.height * 0.72, 10), marbleMat);
        col.position.set(b.x + b.width / 2 + 1.8, b.height * 0.36, b.z + cz);
        scene.add(col);
      }
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.9, 24),
        new THREE.MeshStandardMaterial({ color: style.accentColor, roughness: 0.4 })
      );
      canopy.position.set(b.x + b.width / 2 + 1.8, b.height * 0.72 + 0.4, b.z);
      scene.add(canopy);
    }

    // Waving Country Flag Pole + Olipstan Courtesy Flag
    const cc = (b.countryCode || 'TR') as EmbassyCountryCode;
    const countryPole = createFlagPole(embassyFlagTexs[cc], 15, style.flagWidth, 3.4, wavingFlags, false);
    countryPole.position.set(b.x + b.width / 2 + 5.5, 0.1, b.z - 8);
    const olipPole = createFlagPole(olipstanFlagTex, 13, 4.4, 2.9, wavingFlags, true);
    olipPole.position.set(b.x + b.width / 2 + 5.5, 0.1, b.z + 8);
    scene.add(countryPole, olipPole);

    // Security Checkpoint Booth & Drop-bar Gate
    const booth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 2.8), secBoothMat);
    booth.position.set(b.entranceX - 2, 1.5, b.z - 6.5);
    const barrierPost = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.3, 8), darkSlateMat);
    barrierPost.position.set(b.entranceX - 0.5, 0.65, b.z - 3.8);
    const barrierArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 5.2), barrierMat);
    barrierArm.position.set(b.entranceX - 0.5, 1.22, b.z - 1.2);
    scene.add(booth, barrierPost, barrierArm);

    // Diplomatic Guard & Protocol Diplomat standing outside
    const guard = createHumanoidMesh(0x0f172a, 0x1e293b, 0xe0ac69);
    guard.group.position.set(b.entranceX + 0.8, 0.08, b.z - 5.2);
    guard.group.rotation.y = Math.PI / 2;
    const diplomat = createHumanoidMesh(style.accentColor, 0x18181b, 0xf1c27d);
    diplomat.group.position.set(b.entranceX + 1.4, 0.08, b.z + 4.5);
    diplomat.group.rotation.y = Math.PI / 2;
    scene.add(guard.group, diplomat.group);

    // Trilingual Sign facing East Boulevard
    trilingualSignHelper(
      b,
      b.x + b.width / 2 + 0.4,
      b.height - 1.8,
      b.z,
      '#0f172a',
      '#ffffff',
      '#facc15',
      20,
      4.4,
      Math.PI / 2
    );
    addCollider(b.x, b.z, b.width, b.depth, b.height, b.name);
  }

  // =========================================================================
  // 2. EAST EXPANSION BOULEVARD + EXPO LIVE + JELİBON FABRİKASI + MEGA ELEKTRONİK
  // =========================================================================
  const eastSlab = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 900),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 })
  );
  eastSlab.rotation.x = -Math.PI / 2;
  eastSlab.position.set(740, -0.012, 40);
  eastSlab.receiveShadow = true;
  scene.add(eastSlab);

  // North-South East Boulevard at x = 665 (clear of ALAZBULL at x=575 w=116 => 633)
  const eastBlvd = new THREE.Mesh(new THREE.PlaneGeometry(20, 760), roadMatNS);
  eastBlvd.rotation.x = -Math.PI / 2;
  eastBlvd.position.set(665, 0.015, 10);
  eastBlvd.receiveShadow = true;
  scene.add(eastBlvd);

  // Clean East-West road connectors at z = -360, 240, 360 (x: 360 -> 665)
  for (const rz of [-360, 240, 360]) {
    const conn = new THREE.Mesh(new THREE.PlaneGeometry(312, 18), roadMatEW);
    conn.rotation.x = -Math.PI / 2;
    conn.position.set(512, 0.014, rz);
    conn.receiveShadow = true;
    scene.add(conn);
  }
  // Connector lane at z = 120 from x = 500 to 665 (links Kongre/Ofis avenue to EXPO)
  const midConn = new THREE.Mesh(new THREE.PlaneGeometry(175, 18), roadMatEW);
  midConn.rotation.x = -Math.PI / 2;
  midConn.position.set(582, 0.014, 120);
  midConn.receiveShadow = true;
  scene.add(midConn);

  // --- 2A. OLİPSTAN EXPO LIVE (x: 765, z: 180) ---
  const expoLandmark = LANDMARKS.find((l) => l.id === 'expo_live');
  if (expoLandmark) {
    const ex = expoLandmark.x;
    const ez = expoLandmark.z;

    const expoPlaza = new THREE.Mesh(
      new THREE.BoxGeometry(126, 0.24, 114),
      new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.75 })
    );
    expoPlaza.position.set(ex, 0.12, ez);
    expoPlaza.receiveShadow = true;
    scene.add(expoPlaza);

    // Grand Glowing Entrance Arch on West Side (x = 702, z = 180)
    const archMat = new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      emissive: 0x5b21b6,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const archL = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 14, 10), archMat);
    archL.position.set(702, 7, ez - 14);
    const archR = archL.clone();
    archR.position.set(702, 7, ez + 14);
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 32), archMat);
    archTop.position.set(702, 14.5, ez);
    scene.add(archL, archR, archTop);
    trilingualSignHelper(expoLandmark, 700.5, 14.5, ez, '#3b0764', '#ffffff', '#facc15', 28, 4.6, -Math.PI / 2);

    // 6 Country & Brand Exhibition Pavilions around the EXPO perimeter
    const pavilionConfigs: Array<{ name: string; sub: string; ox: number; oz: number; col: number; hex: string }> = [
      { name: 'TÜRKİYE PAVYONU', sub: 'KÜLTÜR & TEKNOLOJİ', ox: -34, oz: -38, col: 0xdc2626, hex: '#991b1b' },
      { name: 'JAPONYA PAVYONU', sub: 'ROBOTİK & OTOMASYON', ox: 0, oz: -42, col: 0xf8fafc, hex: '#be123c' },
      { name: 'SURİYE & KÖRFEZ', sub: 'MİRAS & GASTRONOMİ', ox: 34, oz: -38, col: 0x15803d, hex: '#14532d' },
      { name: 'MOSSERNAM MOTORS', sub: 'GELECEĞİN ARAÇLARI', ox: -34, oz: 38, col: 0x0284c7, hex: '#0c4a6e' },
      { name: 'OLİPTECH AI LAB', sub: 'YAPAY ZEKA & DRONE', ox: 0, oz: 42, col: 0x7c3aed, hex: '#4c1d95' },
      { name: 'OLİPSTAN MARKALARI', sub: 'OLİPSU · OLİPPAY · ALAZBULL', ox: 34, oz: 38, col: 0x608400, hex: '#365314' },
    ];

    for (const pv of pavilionConfigs) {
      const px = ex + pv.ox;
      const pz = ez + pv.oz;
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(22, 9.5, 16),
        new THREE.MeshStandardMaterial({ color: pv.col, roughness: 0.42, metalness: 0.18 })
      );
      base.position.set(px, 4.75, pz);
      base.castShadow = true;
      base.receiveShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(24, 1.1, 18), darkSlateMat);
      roof.position.set(px, 10.0, pz);
      scene.add(base, roof);
      signHelper(px, 8.2, pz + (pv.oz < 0 ? 8.3 : -8.3), pv.name, pv.sub, pv.hex, '#ffffff', '#facc15', 16, 3.2, pv.oz < 0 ? 0 : Math.PI);
      addCollider(px, pz, 22, 16, 10, pv.name);
    }

    // Open-Air Concert Stage & Twin Giant LED Screens on East Edge (x = ex + 44, z = ez)
    const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 34), darkSlateMat);
    stageDeck.position.set(ex + 42, 1.1, ez);
    const stageBackdrop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 13, 32), darkSlateMat);
    stageBackdrop.position.set(ex + 49, 7.5, ez);
    const ledScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 8.5, 24),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPSTAN EXPO LIVE', 'CANLI KONSER · ROBOT & OTOMOBİL FUARI', '#1e1b4b', '#ffffff', '#e879f9', maxAniso),
        emissive: 0xa855f7,
        emissiveIntensity: 0.55,
      })
    );
    ledScreen.position.set(ex + 47.8, 8.2, ez);
    scene.add(stageDeck, stageBackdrop, ledScreen);
    addCollider(ex + 44, ez, 16, 34, 14, 'EXPO Live Sahnesi');

    // Stage Spotlight Beams
    const beamColors = [0xd946ef, 0x38bdf8, 0xfacc15];
    for (let bi = 0; bi < 3; bi++) {
      const bMat = new THREE.MeshBasicMaterial({
        color: beamColors[bi],
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(new THREE.ConeGeometry(4.5, 24, 10, 1, true), bMat);
      beam.position.set(ex + 36, 13, ez + (bi - 1) * 11);
      beam.rotation.z = 0.35;
      scene.add(beam);
      expoSpotlightBeams.push(beam);
    }

    // Display Cars on Rotating Turntables inside EXPO Courtyard
    const expoCars: Array<[number, number, 'mossernam_suvella' | 'luxury', number]> = [
      [ex - 16, ez - 10, 'mossernam_suvella', 0x608400],
      [ex - 16, ez + 12, 'luxury', 0xe11d48],
    ];
    for (const [cx, cz, vType, vCol] of expoCars) {
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.5, 20), marbleMat);
      plinth.position.set(cx, 0.28, cz);
      const carVis = createVehicleMesh(vType, vCol, maxAniso);
      carVis.group.position.set(cx, 0.56, cz);
      carVis.group.rotation.y = Math.PI / 5;
      scene.add(plinth, carVis.group);
    }

    // 2 Animated EXPO Showcase Robots on Pedestals
    const robotBodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.22 });
    const robotGlowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.0,
    });
    for (let ri = 0; ri < 2; ri++) {
      const rx = ex + 14;
      const rz = ez + (ri === 0 ? -12 : 12);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.8, 14), darkSlateMat);
      ped.position.set(rx, 0.45, rz);
      scene.add(ped);

      const rGroup = new THREE.Group();
      rGroup.position.set(rx, 0.85, rz);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.75), robotBodyMat);
      torso.position.y = 1.6;
      const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), robotGlowMat);
      chestCore.rotation.z = Math.PI / 2;
      chestCore.position.set(-0.56, 1.65, 0);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 0.7), robotBodyMat);
      head.position.y = 2.65;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.54), robotGlowMat);
      visor.position.set(-0.34, 2.68, 0);
      head.add(visor);
      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.28), robotBodyMat);
      leftArm.position.set(0, 1.6, -0.62);
      const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.28), robotBodyMat);
      rightArm.position.set(0, 1.6, 0.62);
      const legs = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 0.6), darkSlateMat);
      legs.position.y = 0.45;
      rGroup.add(torso, chestCore, head, leftArm, rightArm, legs);
      scene.add(rGroup);
      expoRobots.push({ group: rGroup, leftArm, rightArm, head, baseY: 0.85, phase: ri * 1.7 });
    }

    // EXPO Visitors (Dancing, Shopping, & Taking Photos with Flashes)
    const flashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    const visitorSpots: Array<[number, number, 'dance' | 'photo' | 'walk', number]> = [
      [ex + 26, ez - 8, 'dance', 0xec4899],
      [ex + 28, ez + 4, 'dance', 0x38bdf8],
      [ex + 22, ez + 11, 'photo', 0xfacc15],
      [ex - 4, ez - 2, 'photo', 0x10b981],
      [ex - 26, ez - 22, 'walk', 0xf97316],
      [ex + 8, ez + 22, 'walk', 0xa855f7],
    ];
    visitorSpots.forEach(([vx, vz, kind, shirtCol], idx) => {
      const vis = createHumanoidMesh(shirtCol, 0x1e293b, 0xf1c27d);
      vis.group.position.set(vx, 0.14, vz);
      vis.group.rotation.y = kind === 'photo' ? -Math.PI / 2 : idx * 0.9;
      let flashMesh: THREE.Mesh | undefined;
      if (kind === 'photo') {
        flashMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), flashMat.clone());
        flashMesh.position.set(0, 1.55, 0.55);
        vis.group.add(flashMesh);
      }
      scene.add(vis.group);
      expoVisitors.push({ visual: vis, baseX: vx, baseY: 0.14, baseZ: vz, phase: idx * 1.1, kind, flashMesh });
    });
  }

  // --- 2B. OLİPSTAN JELİBON FABRİKASI (x: 755, z: -20) ---
  const jellyLandmark = LANDMARKS.find((l) => l.id === 'jelibon_fabrikasi');
  if (jellyLandmark) {
    const jx = jellyLandmark.x;
    const jz = jellyLandmark.z;

    const factoryPad = new THREE.Mesh(
      new THREE.BoxGeometry(96, 0.24, 78),
      new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.72 })
    );
    factoryPad.position.set(jx, 0.12, jz);
    factoryPad.receiveShadow = true;

    const hallMat = new THREE.MeshStandardMaterial({ color: 0xffe4e6, roughness: 0.48 });
    const trimPinkMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    });
    const factoryBody = new THREE.Mesh(new THREE.BoxGeometry(62, 16, 52), hallMat);
    factoryBody.position.set(jx + 6, 8.1, jz);
    factoryBody.castShadow = true;
    factoryBody.receiveShadow = true;

    const candyStripe = new THREE.Mesh(new THREE.BoxGeometry(63, 1.6, 53), trimPinkMat);
    candyStripe.position.set(jx + 6, 15.2, jz);
    scene.add(factoryPad, factoryBody, candyStripe);

    // 4 Giant Translucent Gummy Silos (Strawberry, Green Apple, Lemon, Blueberry)
    const siloColors = [0xf43f5e, 0x22c55e, 0xfacc15, 0x3b82f6];
    siloColors.forEach((sc, idx) => {
      const sz = jz - 18 + idx * 12;
      const silo = new THREE.Mesh(
        new THREE.CylinderGeometry(3.8, 3.8, 17, 16),
        new THREE.MeshPhysicalMaterial({ color: sc, roughness: 0.18, clearcoat: 0.85, transparent: true, opacity: 0.88 })
      );
      silo.position.set(jx - 32, 8.6, sz);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.5, 16), darkSlateMat);
      cap.position.set(jx - 32, 18.2, sz);
      scene.add(silo, cap);
    });

    // Exterior Glass Showcase Conveyor Tube with Moving Colorful Gummy Drops!
    const tubeFrame = new THREE.Mesh(
      new THREE.BoxGeometry(36, 2.4, 3.6),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.36, roughness: 0.12 })
    );
    tubeFrame.position.set(jx - 10, 4.4, jz + 29);
    const beltTrack = new THREE.Mesh(new THREE.BoxGeometry(36, 0.35, 2.4), darkSlateMat);
    beltTrack.position.set(jx - 10, 3.3, jz + 29);
    scene.add(tubeFrame, beltTrack);

    for (let gi = 0; gi < 10; gi++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 10, 8),
        new THREE.MeshStandardMaterial({ color: siloColors[gi % siloColors.length], roughness: 0.25 })
      );
      puff.position.set(jx - 26 + gi * 3.4, 4.0, jz + 29);
      scene.add(puff);
      jellyGummyPuffs.push({ mesh: puff, baseX: jx - 10, offset: gi * 3.4, dir: 1 });
    }

    // Worker & Tour Guide outside
    const tourGuide = createHumanoidMesh(0xf43f5e, 0xf8fafc, 0xf1c27d);
    tourGuide.group.position.set(jellyLandmark.entranceX + 2, 0.12, jz + 6);
    tourGuide.group.rotation.y = -Math.PI / 2;
    scene.add(tourGuide.group);

    trilingualSignHelper(jellyLandmark, jx - 25.4, 12.5, jz, '#881337', '#ffffff', '#fde047', 24, 4.8, -Math.PI / 2);
    addCollider(jx + 6, jz, 62, 52, 18, jellyLandmark.name);
  }

  // --- 2C. DEVASA ELEKTRONİK MAĞAZASI (x: 755, z: 340) ---
  const megaLandmark = LANDMARKS.find((l) => l.id === 'mega_elektronik');
  if (megaLandmark) {
    const mx = megaLandmark.x;
    const mz = megaLandmark.z;

    const megaPlaza = new THREE.Mesh(
      new THREE.BoxGeometry(88, 0.24, 72),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
    );
    megaPlaza.position.set(mx, 0.12, mz);
    megaPlaza.receiveShadow = true;

    // 3-Tier Glass Flagship Megastore
    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(62, 10, 52), glassTowerMat);
    tier1.position.set(mx + 6, 5.1, mz);
    tier1.castShadow = true;
    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(54, 9, 44), glassTowerMat);
    tier2.position.set(mx + 6, 14.6, mz);
    const tier3 = new THREE.Mesh(new THREE.BoxGeometry(44, 8, 36), glassTowerMat);
    tier3.position.set(mx + 6, 23.1, mz);

    const cyanTrimMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
    });
    nightEmissiveMaterials.push(cyanTrimMat);
    for (const ty of [10.1, 19.1, 27.1]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(62.6, 0.55, 52.6), cyanTrimMat);
      band.position.set(mx + 6, ty, mz);
      scene.add(band);
    }

    // Giant Digital Ad Billboards on facade
    const adBanner = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 8.5, 34),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPTECH MEGA STORE', 'OLİPPHONE · 4K QLED TV · OLİPBOOK · KONSOL', '#082f49', '#ffffff', '#22d3ee', maxAniso),
        emissive: 0x0284c7,
        emissiveIntensity: 0.5,
      })
    );
    adBanner.position.set(mx - 25.5, 14.5, mz);

    // Giant Outdoor OlipPhone Totem next to entrance
    const phoneStand = new THREE.Mesh(new THREE.BoxGeometry(1.2, 11.5, 5.2), darkSlateMat);
    phoneStand.position.set(megaLandmark.entranceX + 6, 5.75, mz - 16);
    const phoneScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 10.2, 4.4),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPPHONE 15 PRO', 'DEMO & SATIŞ REYONU', '#1e1b4b', '#ffffff', '#38bdf8', maxAniso),
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
      })
    );
    phoneScreen.position.set(megaLandmark.entranceX + 5.3, 5.75, mz - 16);

    scene.add(megaPlaza, tier1, tier2, tier3, adBanner, phoneStand, phoneScreen);
    trilingualSignHelper(megaLandmark, mx - 25.5, 23.5, mz, '#0f172a', '#ffffff', '#22d3ee', 26, 4.8, -Math.PI / 2);
    addCollider(mx + 6, mz, 62, 52, 28, megaLandmark.name);
  }

  // =========================================================================
  // 3. ĞADULU DAĞI (NORTH ALPINE SNOW PEAK) & KALEON DAĞI (WEST CANYON PEAK)
  // =========================================================================
  const gaduluMesh = buildTerrainMesh(220, -820, 560, 660, 72, 82, 'gadulu');
  scene.add(gaduluMesh);

  const kaleonMesh = buildTerrainMesh(-820, -220, 560, 560, 72, 72, 'kaleon');
  scene.add(kaleonMesh);

  // Instanced Pine Trees on Ğadulu Dağı slopes
  const pinePositions: Array<{ x: number; y: number; z: number; s: number }> = [];
  for (let i = 0; i < 160; i++) {
    const ang = i * 2.39996;
    const rad = 42 + ((i * 37) % 185);
    const px = 220 + Math.cos(ang) * rad;
    const pz = -820 + Math.sin(ang) * rad;
    if (pz > -515 || (Math.abs(px - 220) < 28 && pz > -610)) continue;
    const py = getTerrainHeightAt(px, pz);
    if (py > 1.5 && py < 78) {
      pinePositions.push({ x: px, y: py, z: pz, s: 0.85 + (i % 5) * 0.16 });
    }
  }
  if (pinePositions.length > 0) {
    const trunkMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.28, 0.45, 3.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88 }),
      pinePositions.length
    );
    const crownMesh = new THREE.InstancedMesh(
      new THREE.ConeGeometry(2.3, 6.2, 7),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 }),
      pinePositions.length
    );
    const dm = new THREE.Object3D();
    pinePositions.forEach((p, idx) => {
      dm.position.set(p.x, p.y + 1.5 * p.s, p.z);
      dm.rotation.set(0, idx * 0.7, 0);
      dm.scale.setScalar(p.s);
      dm.updateMatrix();
      trunkMesh.setMatrixAt(idx, dm.matrix);

      dm.position.set(p.x, p.y + 4.8 * p.s, p.z);
      dm.updateMatrix();
      crownMesh.setMatrixAt(idx, dm.matrix);
    });
    trunkMesh.computeBoundingSphere();
    crownMesh.computeBoundingSphere();
    scene.add(trunkMesh, crownMesh);
  }

  // Instanced Autumn / Canyon Trees on Kaleon Dağı slopes
  const kaleonTrees: Array<{ x: number; y: number; z: number; s: number }> = [];
  for (let i = 0; i < 140; i++) {
    const ang = i * 2.39996 + 0.5;
    const rad = 40 + ((i * 41) % 175);
    const px = -820 + Math.cos(ang) * rad;
    const pz = -220 + Math.sin(ang) * rad;
    if (px > -588 || (Math.abs(pz + 230) < 26 && px > -655)) continue;
    const py = getTerrainHeightAt(px, pz);
    if (py > 1.5 && py < 70) {
      kaleonTrees.push({ x: px, y: py, z: pz, s: 0.9 + (i % 4) * 0.18 });
    }
  }
  if (kaleonTrees.length > 0) {
    const kTrunk = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.28, 0.42, 3.0, 6),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }),
      kaleonTrees.length
    );
    const kCrown = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(2.2, 0),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 }),
      kaleonTrees.length
    );
    const dm = new THREE.Object3D();
    kaleonTrees.forEach((p, idx) => {
      dm.position.set(p.x, p.y + 1.4 * p.s, p.z);
      dm.rotation.set(0, idx * 0.9, 0);
      dm.scale.setScalar(p.s);
      dm.updateMatrix();
      kTrunk.setMatrixAt(idx, dm.matrix);

      dm.position.set(p.x, p.y + 3.9 * p.s, p.z);
      dm.updateMatrix();
      kCrown.setMatrixAt(idx, dm.matrix);
    });
    kTrunk.computeBoundingSphere();
    kCrown.computeBoundingSphere();
    scene.add(kTrunk, kCrown);
  }

  // Mountain Roads & Foothill Villages + Summit Observation Decks
  const buildChalet = (cx: number, cy: number, cz: number, wallHex: number, roofHex: number, title: string, sub: string) => {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(14, 5.2, 11),
      new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.72 })
    );
    base.position.set(cx, cy + 2.6, cz);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(10, 4.2, 4),
      new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.75 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.set(cx, cy + 7.2, cz);
    scene.add(base, roof);
    signHelper(cx, cy + 5.8, cz + 5.8, title, sub, '#1e293b', '#ffffff', '#facc15', 11, 2.2);
    addCollider(cx, cz, 14, 11, cy + 8, title);
  };

  // Ğadulu Foothill Tourist Village (around x: 220, z: -568, y: 4.5m)
  const gFootPad = new THREE.Mesh(
    new THREE.CylinderGeometry(36, 38, 0.4, 24),
    new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.85 })
  );
  gFootPad.position.set(220, 4.4, -568);
  scene.add(gFootPad);
  buildChalet(198, 4.5, -566, 0x78350f, 0x0f172a, 'ĞADULU DAĞ EVİ & RESTORAN', 'GÜVEÇ · SICAK SALEP');
  buildChalet(244, 4.5, -564, 0x9a6b54, 0x334155, 'ĞADULU KAFE & ÇAY BAHÇESİ', 'SEYİR NOKTASI');

  // Ğadulu Summit Observation Deck (x: 220, z: -820, y: 115m)
  const gDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(24, 26, 0.7, 24),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
  );
  gDeck.position.set(220, 114.8, -820);
  scene.add(gDeck);
  buildChalet(206, 115, -834, 0x5c3a21, 0x1e293b, 'ĞADULU ZİRVE SEYİR TERASI', 'RAKIM 115M · KARLI ZİRVE');
  const gFlag = createFlagPole(olipstanFlagTex, 14, 5, 3.2, wavingFlags, true);
  gFlag.position.set(234, 115, -830);
  scene.add(gFlag);

  // Kaleon Foothill Village (around x: -622, z: -230, y: 4.0m)
  const kFootPad = new THREE.Mesh(
    new THREE.CylinderGeometry(34, 36, 0.4, 24),
    new THREE.MeshStandardMaterial({ color: 0xd6bfa3, roughness: 0.88 })
  );
  kFootPad.position.set(-622, 3.9, -230);
  scene.add(kFootPad);
  buildChalet(-638, 4.0, -214, 0xd6bfa3, 0x9a3412, 'KALEON KÖYÜ GÖZLEME EVİ', 'TAŞ FIRIN · AYRAN');
  buildChalet(-638, 4.0, -248, 0xc2b29b, 0x78350f, 'KALEON KANYON KAFESİ', 'DOĞA YÜRÜYÜŞÜ ROTASI');

  // Kaleon Summit Observation Terrace (x: -820, z: -220, y: 96m)
  const kDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(22, 24, 0.7, 22),
    new THREE.MeshStandardMaterial({ color: 0xc2b29b, roughness: 0.78 })
  );
  kDeck.position.set(-820, 95.8, -220);
  scene.add(kDeck);
  buildChalet(-834, 96, -234, 0x9a3412, 0x451a03, 'KALEON ZİRVE GÖZLEM KÖŞKÜ', 'RAKIM 96M · KIZIL KANYON');
  const kFlag = createFlagPole(olipstanFlagTex, 13, 4.6, 3.0, wavingFlags, true);
  kFlag.position.set(-834, 96, -206);
  scene.add(kFlag);

  // Winding Hiking Trail Markers (Wooden Signposts leading up both mountains)
  for (let s = 0; s < 12; s++) {
    const t = s / 11;
    const gx = 220 + Math.sin(t * Math.PI * 2.5) * 42;
    const gz = -585 - t * 215;
    const gy = getTerrainHeightAt(gx, gz);
    const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    marker.position.set(gx, gy + 1.1, gz);
    scene.add(marker);

    const kx = -630 - t * 175;
    const kz = -230 + Math.sin(t * Math.PI * 2.5) * 38;
    const ky = getTerrainHeightAt(kx, kz);
    const kMarker = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
    kMarker.position.set(kx, ky + 1.1, kz);
    scene.add(kMarker);
  }

  // =========================================================================
  // 4. OLİPSTAN TELEFERİK SİSTEMİ (DUAL LINES, STATIONS, PYLONS, 8 CABINS)
  // =========================================================================
  const teleferikLines: Array<{
    lineId: TeleferikLineId;
    lineLabel: string;
    accentColor: number;
    waypoints: TeleferikWaypoint[];
    pylons: Array<{ x: number; z: number }>;
  }> = [
    {
      lineId: 'gadulu',
      lineLabel: 'Ğadulu Dağı Hattı',
      accentColor: 0x0ea5e9,
      waypoints: [
        { stationId: 'teleferik_gadulu_sehir', stationName: 'Ğadulu Şehir İstasyonu', x: 220, y: 0, z: -476 },
        { stationId: 'teleferik_gadulu_etek', stationName: 'Ğadulu Dağ Eteği İstasyonu', x: 220, y: 4.5, z: -585 },
        { stationId: 'teleferik_gadulu_zirve', stationName: 'Ğadulu Zirve İstasyonu (115m)', x: 220, y: 115, z: -804 },
      ],
      pylons: [
        { x: 220, z: -530 },
        { x: 220, z: -655 },
        { x: 220, z: -730 },
      ],
    },
    {
      lineId: 'kaleon',
      lineLabel: 'Kaleon Dağı Hattı',
      accentColor: 0xf97316,
      waypoints: [
        { stationId: 'teleferik_kaleon_sehir', stationName: 'Kaleon Batı Şehir İstasyonu', x: -468, y: 0, z: -240 },
        { stationId: 'teleferik_kaleon_etek', stationName: 'Kaleon Köy & Kanyon İstasyonu', x: -618, y: 4.0, z: -240 },
        { stationId: 'teleferik_kaleon_zirve', stationName: 'Kaleon Zirve İstasyonu (96m)', x: -804, y: 96, z: -220 },
      ],
      pylons: [
        { x: -545, z: -240 },
        { x: -682, z: -234 },
        { x: -745, z: -226 },
      ],
    },
  ];

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.35 });
  const cableMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  const glassCabinMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.45,
    roughness: 0.08,
    side: THREE.DoubleSide,
  });

  const stationLandings = new Map<string, { x: number; y: number; z: number }>();

  const evalSplinePoint = (pts: THREE.Vector3[], roundTripT: number, out: THREE.Vector3): number => {
    // 0 -> 0.5 goes up (0->1->2), 0.5 -> 1 goes down (2->1->0)
    const clamped = ((roundTripT % 1) + 1) % 1;
    const forward = clamped < 0.5;
    const u = forward ? clamped * 2 : (1 - clamped) * 2; // 0..1
    const segFloat = u * (pts.length - 1);
    const idx = Math.min(pts.length - 2, Math.floor(segFloat));
    const localT = segFloat - idx;
    out.lerpVectors(pts[idx], pts[idx + 1], localT);
    const dx = pts[idx + 1].x - pts[idx].x;
    const dz = pts[idx + 1].z - pts[idx].z;
    const heading = Math.atan2(dx, dz) + (forward ? 0 : Math.PI);
    return heading;
  };

  for (const line of teleferikLines) {
    // Build 6 Stations with Ticket Booths, Turnstiles, Waiting Benches, Signage & NPC Crowds
    const cablePts: THREE.Vector3[] = [];
    line.waypoints.forEach((wp, wIdx) => {
      const lm = LANDMARKS.find((l) => l.id === wp.stationId);
      const stY = wp.y;
      cablePts.push(new THREE.Vector3(wp.x, stY + 6.4, wp.z));
      stationLandings.set(wp.stationId, {
        x: lm ? lm.entranceX : wp.x,
        y: stY + 0.1,
        z: lm ? lm.entranceZ : wp.z + 10,
      });

      // Station Concrete Platform
      const plat = new THREE.Mesh(new THREE.BoxGeometry(20, 0.7, 16), marbleMat);
      plat.position.set(wp.x, stY + 0.35, wp.z);
      plat.receiveShadow = true;

      // Overhead Arch Roof
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(20, 0.8, 16),
        new THREE.MeshStandardMaterial({ color: line.accentColor, roughness: 0.35 })
      );
      canopy.position.set(wp.x, stY + 7.2, wp.z);

      // 4 Steel Support Pillars
      for (const [px, pz] of [[-8.5, -6.5], [8.5, -6.5], [-8.5, 6.5], [8.5, 6.5]]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 6.8, 8), steelMat);
        p.position.set(wp.x + px, stY + 3.5, wp.z + pz);
        scene.add(p);
      }

      // Ticket Booth & Turnstile Bar
      const ticketBooth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 2.8), darkSlateMat);
      ticketBooth.position.set(wp.x - 5.5, stY + 1.8, wp.z + 4.5);
      const turnstile = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 1.1, 0.5),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 })
      );
      turnstile.position.set(wp.x + 1.5, stY + 0.9, wp.z + 4.5);

      // Waiting Bench & Crowds
      const bench = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.65, 1.1), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      bench.position.set(wp.x + 5.5, stY + 0.7, wp.z - 4.0);
      scene.add(plat, canopy, ticketBooth, turnstile, bench);

      for (let ni = 0; ni < 3; ni++) {
        const npc = createHumanoidMesh(
          ni === 0 ? line.accentColor : ni === 1 ? 0xfacc15 : 0x608400,
          0x1e293b,
          0xf1c27d
        );
        npc.group.position.set(wp.x - 2 + ni * 2.8, stY + 0.7, wp.z + 2.2 - (ni % 2) * 3.5);
        npc.group.rotation.y = ni * 1.2;
        scene.add(npc.group);
      }

      signHelper(
        wp.x,
        stY + 8.5,
        wp.z + (line.lineId === 'gadulu' ? 8.2 : 0),
        wp.stationName.toUpperCase(),
        'OLİPTELEFERİK · BİLET 5 OLI · KART 25 OLI',
        '#0f172a',
        '#ffffff',
        line.lineId === 'gadulu' ? '#38bdf8' : '#fb923c',
        18,
        3.4,
        line.lineId === 'kaleon' ? Math.PI / 2 : 0
      );

      // Add subtle collider only on ticket booth so player can walk onto station platform freely
      addCollider(wp.x - 5.5, wp.z + 4.5, 4.2, 2.8, stY + 4, `${wp.stationName} Bilet Gişesi`);
      void wIdx;
    });

    // Support Pylons along span
    for (const py of line.pylons) {
      const groundH = getTerrainHeightAt(py.x, py.z);
      const pylonH = 18;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, pylonH, 8), steelMat);
      mast.position.set(py.x, groundH + pylonH / 2, py.z);
      const crossArm = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.7, 0.9), steelMat);
      crossArm.position.set(py.x, groundH + pylonH, py.z);
      if (line.lineId === 'kaleon') crossArm.rotation.y = Math.PI / 2;
      scene.add(mast, crossArm);
    }

    // Twin Steel Cables spanning between waypoints
    for (let wi = 0; wi < cablePts.length - 1; wi++) {
      const a = cablePts[wi];
      const bPt = cablePts[wi + 1];
      const dist = a.distanceTo(bPt);
      const mid = new THREE.Vector3().addVectors(a, bPt).multiplyScalar(0.5);
      const dir = new THREE.Vector3().subVectors(bPt, a).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

      for (const offset of [-1.4, 1.4]) {
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, dist, 6), cableMat);
        cable.position.copy(mid);
        if (line.lineId === 'gadulu') cable.position.x += offset;
        else cable.position.z += offset;
        cable.quaternion.copy(quat);
        scene.add(cable);
      }
    }

    // Build 4 Detailed Panoramic Cabins per line (8 total)
    const cabinBodyMat = new THREE.MeshStandardMaterial({ color: line.accentColor, roughness: 0.28, metalness: 0.35 });
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
    for (let ci = 0; ci < 4; ci++) {
      const cGroup = new THREE.Group();
      const bodyGroup = new THREE.Group();

      // Hanger arm up to overhead cable
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 6), steelMat);
      arm.position.y = 2.55;
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.55), steelMat);
      clamp.position.y = 3.65;

      // Detailed cabin shell: floor, roof, 4 corner struts, glass enclosure, interior benches, seated NPC
      const floor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 3.8), darkSlateMat);
      floor.position.y = 0.12;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 4.0), cabinBodyMat);
      roof.position.y = 2.42;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(3.05, 2.05, 3.65), glassCabinMat);
      glass.position.y = 1.25;

      // Interior wooden benches on left & right + center grab pole
      const benchL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 2.8), benchMat);
      benchL.position.set(-1.0, 0.42, 0);
      const benchR = benchL.clone();
      benchR.position.set(1.0, 0.42, 0);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
      pole.position.y = 1.25;

      // Seated NPC passenger inside cabin
      const pax = createHumanoidMesh(ci % 2 === 0 ? 0xf8fafc : 0xfacc15, 0x1e293b, 0xf1c27d);
      pax.group.position.set(-0.95, 0.25, 0.2);
      pax.group.rotation.y = Math.PI / 2;

      bodyGroup.add(floor, roof, glass, benchL, benchR, pole, pax.group);
      cGroup.add(arm, clamp, bodyGroup);
      scene.add(cGroup);

      cabins.push({
        id: `${line.lineId}_cabin_${ci}`,
        lineId: line.lineId,
        lineLabel: line.lineLabel,
        group: cGroup,
        cabinBody: bodyGroup,
        t: ci * 0.25,
        speedT: 0.0115,
        worldX: cablePts[0].x,
        worldY: cablePts[0].y - 3.65,
        worldZ: cablePts[0].z,
        heading: 0,
        nearStationId: null,
        nearStationName: null,
        nearStationDist: 999,
      });
    }
  }

  // =========================================================================
  // 5. OLİPSTAN BELEDİYE ETKİNLİKLERİ (CALENDAR STAGES & DIGITAL BILLBOARDS)
  // =========================================================================
  for (const ev of MUNICIPAL_EVENTS_CALENDAR) {
    const evGroup = new THREE.Group();
    const baseY = 0.14;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(16, 1.3, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 })
    );
    deck.position.set(ev.x, baseY + 0.65, ev.z);
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(15, 4.2, 0.4),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPSTAN BELEDİYESİ ETKİNLİĞİ', ev.title.toUpperCase(), '#064e3b', '#ffffff', ev.accentHex, maxAniso),
        emissive: new THREE.Color(ev.accentHex),
        emissiveIntensity: 0.4,
      })
    );
    banner.position.set(ev.x, baseY + 4.4, ev.z - 4.4);
    evGroup.add(deck, banner);

    const beams: THREE.Mesh[] = [];
    for (const bx of [-5, 5]) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.8, 1.4), darkSlateMat);
      spk.position.set(ev.x + bx, baseY + 2.6, ev.z - 3.2);
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(2.4, 14, 8, 1, true),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(ev.accentHex), transparent: true, opacity: 0.2, side: THREE.DoubleSide })
      );
      beam.position.set(ev.x + bx, baseY + 8, ev.z + 2);
      evGroup.add(spk, beam);
      beams.push(beam);
    }

    const dancers: EventVisitorNpc[] = [];
    for (let di = 0; di < 4; di++) {
      const dx = ev.x - 4.5 + di * 3;
      const dz = ev.z + 6.5 + (di % 2) * 1.8;
      const npc = createHumanoidMesh(di === 0 ? 0x84cc16 : di === 1 ? 0x06b6d4 : 0xfacc15, 0x1e293b, 0xf1c27d);
      npc.group.position.set(dx, baseY, dz);
      npc.group.rotation.y = Math.PI;
      evGroup.add(npc.group);
      dancers.push({ visual: npc, baseX: dx, baseY, baseZ: dz, phase: di * 1.3, kind: 'dance' });
    }

    scene.add(evGroup);
    municipalStages.push({ eventId: ev.id, group: evGroup, beams, dancers });
  }

  // City-wide Digital Municipal Announcement Billboards
  const billboardCoords: Array<[number, number, number]> = [
    [-26, -130, 0],
    [138, 14, -Math.PI / 2],
    [52, 366, Math.PI],
    [-476, -110, Math.PI / 2],
  ];
  for (const [bx, bz, ry] of billboardCoords) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 7.5, 8), darkSlateMat);
    post.position.set(bx, 3.75, bz);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 4.2, 0.45),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(
          'BELEDİYE & EXPO TAKVİMİ',
          'KONSER · FESTİVAL · TELEFERİK · 8 BÜYÜKELÇİLİK',
          '#064e3b',
          '#ffffff',
          '#a3e635',
          maxAniso
        ),
        emissive: 0x14532d,
        emissiveIntensity: 0.45,
      })
    );
    board.position.set(bx, 8.2, bz);
    board.rotation.y = ry;
    scene.add(post, board);
  }

  // =========================================================================
  // 6. 24 GİZLİ YEŞİL KURDELE (OUTDOOR INSTANCES)
  // =========================================================================
  HIDDEN_GREEN_RIBBONS.forEach((spot, idx) => {
    if (spot.insideBuildingId) return; // Interior ribbons are spawned inside populateInteriorScene
    const vis = createGreenRibbonMesh(1.0);
    const terrainY = getTerrainHeightAt(spot.x, spot.z);
    const baseY = Math.max(spot.y, terrainY + 1.35);
    vis.group.position.set(spot.x, baseY, spot.z);
    scene.add(vis.group);
    greenRibbons.push({
      spot,
      group: vis.group,
      knot: vis.knot,
      ring: vis.ring,
      collected: false,
      phase: idx * 0.7,
    });
  });

  // =========================================================================
  // RUNTIME ANIMATION & QUERY API (ZERO-GC PER FRAME)
  // =========================================================================
  const gaduluCurvePts = teleferikLines[0].waypoints.map((w) => new THREE.Vector3(w.x, w.y + 6.4, w.z));
  const kaleonCurvePts = teleferikLines[1].waypoints.map((w) => new THREE.Vector3(w.x, w.y + 6.4, w.z));

  const update = (
    dt: number,
    elapsed: number,
    totalGameHours: number,
    collectedRibbonIds: Set<string>,
    isNight: boolean
  ) => {
    // 1. Continuous Cable Car Motion
    for (const cabin of cabins) {
      cabin.t = (cabin.t + cabin.speedT * dt) % 1;
      const pts = cabin.lineId === 'gadulu' ? gaduluCurvePts : kaleonCurvePts;
      const wps = cabin.lineId === 'gadulu' ? teleferikLines[0].waypoints : teleferikLines[1].waypoints;
      const heading = evalSplinePoint(pts, cabin.t, _tmpVec);
      // Hang cabin 3.65m below cable clamp
      cabin.worldX = _tmpVec.x;
      cabin.worldY = _tmpVec.y - 3.65;
      cabin.worldZ = _tmpVec.z;
      cabin.heading = heading;

      cabin.group.position.set(cabin.worldX, cabin.worldY, cabin.worldZ);
      cabin.group.rotation.y = heading;
      cabin.cabinBody.rotation.z = Math.sin(elapsed * 1.4 + cabin.t * 12) * 0.025;

      // Nearest station check
      let bestDist = 9999;
      let bestId: string | null = null;
      let bestName: string | null = null;
      for (const wp of wps) {
        const d = Math.hypot(cabin.worldX - wp.x, cabin.worldZ - wp.z);
        if (d < bestDist) {
          bestDist = d;
          bestId = wp.stationId;
          bestName = wp.stationName;
        }
      }
      cabin.nearStationDist = bestDist;
      if (bestDist < 22) {
        cabin.nearStationId = bestId;
        cabin.nearStationName = bestName;
      } else {
        cabin.nearStationId = null;
        cabin.nearStationName = null;
      }
    }

    // 2. EXPO Live Robots, Stage Lights, Visitors & Camera Flashes
    for (const rob of expoRobots) {
      rob.group.rotation.y = Math.sin(elapsed * 0.9 + rob.phase) * 0.8;
      rob.leftArm.rotation.x = Math.sin(elapsed * 3.5 + rob.phase) * 0.7;
      rob.rightArm.rotation.x = -Math.sin(elapsed * 3.5 + rob.phase) * 0.7;
      rob.head.rotation.y = Math.sin(elapsed * 2.1 + rob.phase) * 0.45;
    }
    expoSpotlightBeams.forEach((beam, idx) => {
      beam.rotation.z = 0.25 + Math.sin(elapsed * 1.8 + idx) * 0.28;
      beam.visible = isNight || Math.sin(elapsed * 0.7) > -0.2;
    });
    for (const vis of expoVisitors) {
      if (vis.kind === 'dance') {
        vis.visual.group.position.y = vis.baseY + Math.abs(Math.sin(elapsed * 4.8 + vis.phase)) * 0.22;
        vis.visual.leftArm.rotation.x = -0.9 + Math.sin(elapsed * 6.2 + vis.phase) * 0.4;
        vis.visual.rightArm.rotation.x = -0.9 - Math.sin(elapsed * 6.2 + vis.phase) * 0.4;
      } else if (vis.kind === 'photo' && vis.flashMesh) {
        const pulse = Math.sin(elapsed * 2.4 + vis.phase);
        const mat = vis.flashMesh.material as THREE.MeshBasicMaterial;
        mat.opacity = pulse > 0.92 ? 0.95 : 0;
        vis.visual.rightArm.rotation.x = -1.1;
      }
    }

    // 3. Jelly Candy Conveyor Motion
    for (const puff of jellyGummyPuffs) {
      const span = ((puff.offset + elapsed * 2.6 * puff.dir) % 34 + 34) % 34;
      puff.mesh.position.x = puff.baseX - 17 + span;
    }

    // 4. Calendar-Driven Municipal Event Stage Activation
    const activeEvent = getCurrentMunicipalEvent(totalGameHours);
    for (const st of municipalStages) {
      const active = st.eventId === activeEvent.id;
      st.group.visible = active;
      if (active) {
        st.beams.forEach((bm, bi) => {
          bm.rotation.z = Math.sin(elapsed * 2.2 + bi * 1.5) * 0.35;
        });
        for (const d of st.dancers) {
          d.visual.group.position.y = d.baseY + Math.abs(Math.sin(elapsed * 5.0 + d.phase)) * 0.22;
          d.visual.leftArm.rotation.x = -1.0 + Math.sin(elapsed * 5.5 + d.phase) * 0.35;
          d.visual.rightArm.rotation.x = -1.0 - Math.sin(elapsed * 5.5 + d.phase) * 0.35;
        }
      }
    }

    // 5. Hidden Green Ribbons Spin & Collected Toggle
    for (const gr of greenRibbons) {
      const isCol = collectedRibbonIds.has(gr.spot.id);
      gr.collected = isCol;
      gr.group.visible = !isCol;
      if (!isCol) {
        gr.knot.rotation.y = elapsed * 2.1 + gr.phase;
        gr.knot.position.y = Math.sin(elapsed * 2.8 + gr.phase) * 0.22;
        const s = 0.9 + Math.sin(elapsed * 3.5 + gr.phase) * 0.14;
        gr.ring.scale.set(s, s, 1);
      }
    }
  };

  const getNearestBoardableCabin = (px: number, py: number, pz: number, maxDist = 28): CableCarCabinRuntime | null => {
    let best: CableCarCabinRuntime | null = null;
    let bestDist = maxDist;
    for (const c of cabins) {
      const d = Math.hypot(c.worldX - px, c.worldY - py, c.worldZ - pz);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  };

  const getCabinById = (id: string) => cabins.find((c) => c.id === id) || null;

  const getStationLandingPos = (stationId: string) => stationLandings.get(stationId) || null;

  void EXPO_DAILY_THEMES;
  void getCurrentExpoTheme;

  return {
    cabins,
    greenRibbons,
    update,
    getNearestBoardableCabin,
    getCabinById,
    getStationLandingPos,
  };
}

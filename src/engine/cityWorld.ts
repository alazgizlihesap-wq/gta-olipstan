import * as THREE from 'three';
import {
  getBuildingTrilingual,
  MUSEUM_EXHIBITS,
  STREET_SIGNS_TRILINGUAL,
  STREET_VENDORS,
} from '../data/olipstanLore';
import {
  ATM_SPOTS,
  CHILD_PROFILES,
  CITIZEN_PROFILES,
  DIVA_PROFILES,
  HIDDEN_GREEN_RIBBONS,
  KEKO_PROFILES,
  LANDMARKS,
  METRO_STATIONS_META,
  OLIPSTAN_PRESIDENT,
  PET_CATALOG,
  ROAD_COORDS,
  VEHICLE_CATALOG,
} from '../data/worldData';
import { BuildingLandmark, GoldenCoinSpawn, NpcProfile, OliDenom, StuntRampSpawn, VehicleType } from '../types/game';
import {
  buildWorldExpansion,
  createGreenRibbonMesh,
  WorldExpansionRuntime,
} from './worldExpansion';
import {
  createAircraftMesh,
  createFighterJetMesh,
  createFlagPole,
  createHumanoidMesh,
  createPepsiRobotStatueMesh,
  createPetMesh,
  createProtestPlacard,
  createPs5OlipstanMesh,
  createRoamingAnimalMesh,
  createStreetClockMesh,
  createTrafficLightMesh,
  createTramMesh,
  createVehicleMesh,
  createVendorStallMesh,
  HumanoidVisual,
  RoamingAnimalKind,
  RoamingAnimalVisual,
  setHumanoidHandNoteDenom,
  TrafficSignalVisual,
  VehicleVisual,
  WavingFlag,
} from './models';
import { buildTrafficInfrastructure, BuiltTrafficInfra } from './trafficInfrastructure';
import {
  createBuildingFacadeTexture,
  createClockFaceTexture,
  createCobblestoneTexture,
  createCrosswalkTexture,
  createEmbassyFlagTexture,
  createMarketAwningTexture,
  createOliBanknoteTexture,
  createOlipstanFlagTexture,
  createOutdoorScreenTexture,
  createPitchTexture,
  createRoadTexture,
  createRunwayTexture,
  createSandTexture,
  createSignTexture,
  createTrilingualSignTexture,
  EmbassyCountryCode,
} from './textures';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  label?: string;
}

export interface DrivableVehicle {
  id: string;
  type: VehicleType;
  name: string;
  visual: VehicleVisual;
  x: number;
  z: number;
  heading: number;
  speed: number;
  steerAngle: number;
  isTraffic: boolean;
  isPolice?: boolean;
  active: boolean;
  trafficAxis: 'x' | 'z';
  trafficDir: 1 | -1;
  laneCoord: number;
  stopTimer: number;
  fuel: number;
  altitude?: number;
  pitch?: number;
  roll?: number;
  verticalVel?: number;
  crashing?: boolean;
  crashSpinDir?: number;
  crashedWreck?: boolean;
  wreckTimer?: number;
  missilesLeft?: number;
  missileRechargeTimer?: number;
}

export interface PedestrianNPC {
  visual: HumanoidVisual;
  profile: NpcProfile;
  x: number;
  z: number;
  heading: number;
  speed: number;
  axis: 'x' | 'z';
  dir: 1 | -1;
  walkPhase: number;
  turnCooldown: number;
  hp: number;
  isDead?: boolean;
  deathTimer?: number;
  hostileTimer?: number;
  attackCooldown?: number;
  isPoliceOfficer?: boolean;
  spawnX?: number;
  spawnZ?: number;
  archetype?: 'citizen' | 'diva' | 'keko' | 'child';
  behaviorState?: 'walk' | 'chat' | 'phone' | 'drive';
  stateTimer?: number;
  pairedVehicle?: DrivableVehicle;
}

export interface ProtesterNPC {
  visual: HumanoidVisual;
  placard: THREE.Group;
  baseX: number;
  baseZ: number;
  phase: number;
}

export interface ConcertDancer {
  visual: HumanoidVisual;
  baseX: number;
  baseZ: number;
  phase: number;
}

export interface MovingTram {
  mesh: THREE.Group;
  z: number;
  dir: 1 | -1;
}

export interface BuiltWorld {
  colliders: ColliderBox[];
  vehicles: DrivableVehicle[];
  pedestrians: PedestrianNPC[];
  protesters: ProtesterNPC[];
  concertDancers: ConcertDancer[];
  concertLights: THREE.MeshStandardMaterial[];
  barberPoles: THREE.Object3D[];
  wavingFlags: WavingFlag[];
  nightEmissiveMaterials: THREE.MeshStandardMaterial[];
  streetLampBulbs: THREE.MeshStandardMaterial[];
  radarDishes: THREE.Object3D[];
  beaconRings: THREE.Mesh[];
  ferrisWheels: Array<{ wheel: THREE.Group; gondolas: THREE.Object3D[] }>;
  helipadRotors: THREE.Object3D[];
  trams: MovingTram[];
  trafficLights: TrafficSignalVisual[];
  outdoorScreens: THREE.MeshStandardMaterial[];
  screenTexNormal: THREE.CanvasTexture;
  screenTexMemorial: THREE.CanvasTexture;
  screenTexRepublic: THREE.CanvasTexture;
  clockMaterials: THREE.MeshBasicMaterial[];
  clockTexCache: Record<string, THREE.CanvasTexture>;
  republicBanners: THREE.Group;
  lighthouseBeam: THREE.Object3D | null;
  museumExhibitMeshes: THREE.Mesh[];
  raceBeaconMesh: THREE.Group;
  taxiBeaconMesh: THREE.Group;
  busBeaconMesh: THREE.Group;
  cargoBeaconMesh: THREE.Group;
  marineBeaconMesh: THREE.Group;
  heroPlane: THREE.Group;
  tornadoGroup: THREE.Group;
  tornadoSpinners: THREE.Object3D[];
  tornadoDebris: Array<{ mesh: THREE.Object3D; radius: number; height: number; speed: number; angle: number }>;
  olipstanFlagTex: THREE.CanvasTexture;
  embassyFlagTexs: Record<EmbassyCountryCode, THREE.CanvasTexture>;
  interiorPropsGroup: THREE.Group;
  interiorNpc: HumanoidVisual;
  policeOfficers: PedestrianNPC[];
  fighterJets: THREE.Group[];
  spaceRocket: THREE.Group | null;
  rocketPlume: THREE.Mesh | null;
  orbitalStation: THREE.Group | null;
  spaceStars: THREE.Points;
  animals: RoamingAnimal[];
  goldenCoins: GoldenCoinRuntime[];
  stuntRamps: StuntRampSpawn[];
  medkits: MedkitRuntime[];
  covertTargets: PedestrianNPC[];
  underwaterTreasures: UnderwaterTreasureRuntime[];
  roadMatEW: THREE.MeshStandardMaterial;
  roadMatNS: THREE.MeshStandardMaterial;
  trafficInfra: BuiltTrafficInfra;
  worldExpansion: WorldExpansionRuntime;
  conveyorJellies: Array<{ mesh: THREE.Object3D; baseX: number; offset: number }>;
}

export interface UnderwaterTreasureRuntime {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  root: THREE.Group;
  beacon: THREE.Mesh;
  collected: boolean;
  phase: number;
}

export interface MedkitRuntime {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  root: THREE.Group;
  crossGroup: THREE.Group;
  active: boolean;
  respawnTimer: number;
  phase: number;
  isCovertOnly?: boolean;
}

export interface GoldenCoinRuntime {
  spawn: GoldenCoinSpawn;
  collected: boolean;
  root: THREE.Group;
  spinner: THREE.Group;
  phase: number;
}

export const GOLDEN_COIN_SPAWNS: GoldenCoinSpawn[] = [
  { id: 'coin_olippark', label: 'OlipPark Merkez Çeşmesi', district: 'OlipPark Meydanı', x: -55, y: 1.65, z: -55 },
  { id: 'coin_state_plaza', label: 'Devlet Meydanı Anıtı', district: 'Devlet Meydanı', x: 0, y: 1.65, z: -172 },
  { id: 'coin_olip_tower', label: 'Olip Tower Ön Meydan', district: 'Downtown · Olip Tower', x: 52, y: 1.65, z: -48 },
  { id: 'coin_gordion', label: 'Gordion AVM Terası', district: 'Gordion & Kültür', x: 162, y: 1.65, z: 8 },
  { id: 'coin_university', label: 'Alaz Kadir Üniversitesi', district: 'Kuzey Yargı & Üniversite', x: 118, y: 1.65, z: -380 },
  { id: 'coin_lunapark', label: 'Olipli Lunapark Girişi', district: 'Olipli Lunapark', x: 292, y: 1.65, z: -272 },
  { id: 'coin_oranboga', label: 'Oranboğa Pisti Güneyi', district: 'Oranboğa Havalimanı', x: 472, y: 2.1, z: 105 },
  { id: 'coin_everton', label: 'EVERTON Uzay Üssü', district: 'EVERTON Uzay Alanı', x: 536, y: 1.75, z: -145 },
  { id: 'coin_port', label: 'Olipstan Limanı İskelesi', district: 'Güney Kıyı · Liman', x: -365, y: 1.75, z: 425 },
  { id: 'coin_lighthouse', label: 'Deniz Feneri Burnu', district: 'Sahil Promenadı', x: 220, y: 1.85, z: 452 },
  { id: 'coin_olive_island', label: 'Zeytin Adası Kıyısı', district: 'Zeytin Adası', x: -140, y: 2.1, z: 650 },
  { id: 'coin_fiji', label: 'Fiji Adaları Lagünü', district: 'Fiji Adaları', x: 320, y: 2.1, z: 690 },
];

export const STUNT_RAMP_SPAWNS: StuntRampSpawn[] = [
  { id: 'ramp_alazbull_north', label: 'ALAZBULL Kuzey Mega Atlayışı', x: 554, z: -6, rotY: 0, length: 14, width: 8.4, height: 3.3 },
  { id: 'ramp_alazbull_south', label: 'ALAZBULL Güney Nitro Atlayışı', x: 598, z: 74, rotY: Math.PI, length: 14, width: 8.4, height: 3.3 },
  { id: 'ramp_alazbull_center', label: 'ALAZBULL Çift Kule Atlayışı', x: 576, z: 34, rotY: -Math.PI / 2, length: 13, width: 8.0, height: 3.0 },
  { id: 'ramp_alazbull_west', label: 'ALAZBULL Boğa Çemberi Rampası', x: 554, z: 78, rotY: Math.PI / 2, length: 12, width: 7.8, height: 2.8 },
];

export interface RoamingAnimal {
  kind: RoamingAnimalKind;
  visual: RoamingAnimalVisual;
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeZ: number;
  heading: number;
  speed: number;
  phase: number;
  radius: number;
}

export function buildOlipliWorld(scene: THREE.Scene, maxAniso: number): BuiltWorld {
  const colliders: ColliderBox[] = [];
  let activeColliderHeight = 20;
  let activeColliderLabel: string | undefined;

  function addCollider(cx: number, cz: number, w: number, d: number, height?: number, label?: string) {
    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      height: height ?? activeColliderHeight,
      label: label ?? activeColliderLabel,
    });
  }
  const vehicles: DrivableVehicle[] = [];
  const pedestrians: PedestrianNPC[] = [];
  const policeOfficers: PedestrianNPC[] = [];
  const fighterJets: THREE.Group[] = [];
  const protesters: ProtesterNPC[] = [];
  const concertDancers: ConcertDancer[] = [];
  const concertLights: THREE.MeshStandardMaterial[] = [];
  const barberPoles: THREE.Object3D[] = [];
  const wavingFlags: WavingFlag[] = [];
  const nightEmissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const streetLampBulbs: THREE.MeshStandardMaterial[] = [];
  const radarDishes: THREE.Object3D[] = [];
  const beaconRings: THREE.Mesh[] = [];
  const ferrisWheels: Array<{ wheel: THREE.Group; gondolas: THREE.Object3D[] }> = [];
  const helipadRotors: THREE.Object3D[] = [];
  const trams: MovingTram[] = [];
  const trafficLights: TrafficSignalVisual[] = [];
  const outdoorScreens: THREE.MeshStandardMaterial[] = [];
  const clockMaterials: THREE.MeshBasicMaterial[] = [];
  const clockTexCache: Record<string, THREE.CanvasTexture> = {};
  const museumExhibitMeshes: THREE.Mesh[] = [];
  let lighthouseBeam: THREE.Object3D | null = null;
  let spaceRocket: THREE.Group | null = null;
  let rocketPlume: THREE.Mesh | null = null;
  let orbitalStation: THREE.Group | null = null;
  const animals: RoamingAnimal[] = [];

  // High-altitude Stratosphere & Space Starfield (appears as player pilots rocket skyward)
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = 180 + Math.random() * 680;
    starPos[i * 3] = 220 + Math.cos(theta) * r;
    starPos[i * 3 + 1] = 260 + Math.random() * 340;
    starPos[i * 3 + 2] = Math.sin(theta) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf8fafc,
    size: 2.8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const spaceStars = new THREE.Points(starGeo, starMat);
  spaceStars.visible = false;
  scene.add(spaceStars);

  // Multi-layer 3D Tornado ("Kasırga") Vortex Funnel (hidden until storm/tornado triggered)
  const tornadoGroup = new THREE.Group();
  tornadoGroup.visible = false;
  const tornadoSpinners: THREE.Object3D[] = [];
  const tornadoDebris: Array<{ mesh: THREE.Object3D; radius: number; height: number; speed: number; angle: number }> = [];

  const funnelCoreMat = new THREE.MeshBasicMaterial({
    color: 0x334155,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const funnelMidMat = new THREE.MeshBasicMaterial({
    color: 0x475569,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const funnelOuterMat = new THREE.MeshBasicMaterial({
    color: 0x64748b,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const coreFunnel = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 1.5, 92, 16, 1, true), funnelCoreMat);
  coreFunnel.position.y = 46;
  const midFunnel = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 3.0, 96, 18, 1, true), funnelMidMat);
  midFunnel.position.y = 48;
  const outerFunnel = new THREE.Mesh(new THREE.CylinderGeometry(28.0, 5.2, 100, 18, 1, true), funnelOuterMat);
  outerFunnel.position.y = 50;

  const dustBase = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 1.8, 8, 22),
    new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.52 })
  );
  dustBase.rotation.x = Math.PI / 2;
  dustBase.position.y = 1.6;

  const stormCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(42, 24, 14, 18),
    new THREE.MeshBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.78 })
  );
  stormCrown.position.y = 97;

  tornadoGroup.add(coreFunnel, midFunnel, outerFunnel, dustBase, stormCrown);
  tornadoSpinners.push(coreFunnel, midFunnel, outerFunnel, dustBase);

  const debrisMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  for (let di = 0; di < 16; di++) {
    const piece = new THREE.Mesh(
      new THREE.BoxGeometry(0.9 + (di % 3) * 0.4, 0.35, 1.2),
      debrisMat
    );
    const height = 3 + di * 4.6;
    const radius = 3.2 + (height / 90) * 14.5;
    const angle = (di / 16) * Math.PI * 2;
    piece.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    tornadoGroup.add(piece);
    tornadoDebris.push({
      mesh: piece,
      radius,
      height,
      speed: 3.4 + (di % 4) * 0.65,
      angle,
    });
  }
  scene.add(tornadoGroup);

  // Reusable glowing 3D checkpoint & taxi beacons (zero runtime allocation)
  const raceBeaconMesh = new THREE.Group();
  const raceCol = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 22, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  raceCol.position.y = 11;
  const raceRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.28, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
  );
  raceRing.rotation.x = Math.PI / 2;
  raceRing.position.y = 0.45;
  raceBeaconMesh.add(raceCol, raceRing);
  raceBeaconMesh.visible = false;
  scene.add(raceBeaconMesh);

  const taxiBeaconMesh = new THREE.Group();
  const taxiCol = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 20, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })
  );
  taxiCol.position.y = 10;
  const taxiRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.24, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x65a30d, emissiveIntensity: 1.3 })
  );
  taxiRing.rotation.x = Math.PI / 2;
  taxiRing.position.y = 0.4;
  taxiBeaconMesh.add(taxiCol, taxiRing);
  taxiBeaconMesh.visible = false;
  scene.add(taxiBeaconMesh);

  const busBeaconMesh = new THREE.Group();
  const busCol = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.8, 20, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  busCol.position.y = 10;
  const busRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.25, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 1.3 })
  );
  busRing.rotation.x = Math.PI / 2;
  busRing.position.y = 0.4;
  busBeaconMesh.add(busCol, busRing);
  busBeaconMesh.visible = false;
  scene.add(busBeaconMesh);

  const cargoBeaconMesh = new THREE.Group();
  const cargoCol = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.8, 20, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  cargoCol.position.y = 10;
  const cargoRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.25, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 1.3 })
  );
  cargoRing.rotation.x = Math.PI / 2;
  cargoRing.position.y = 0.4;
  cargoBeaconMesh.add(cargoCol, cargoRing);
  cargoBeaconMesh.visible = false;
  scene.add(cargoBeaconMesh);

  const marineBeaconMesh = new THREE.Group();
  const marineCol = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 24, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })
  );
  marineCol.position.y = 12;
  const marineRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.28, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 1.45 })
  );
  marineRing.rotation.x = Math.PI / 2;
  marineRing.position.y = 0.55;
  marineBeaconMesh.add(marineCol, marineRing);
  marineBeaconMesh.visible = false;
  scene.add(marineBeaconMesh);

  const olipstanFlagTex = createOlipstanFlagTexture(maxAniso);
  const embassyFlagTexs: Record<EmbassyCountryCode, THREE.CanvasTexture> = {
    SY: createEmbassyFlagTexture('SY', maxAniso),
    JP: createEmbassyFlagTexture('JP', maxAniso),
    TR: createEmbassyFlagTexture('TR', maxAniso),
    US: createEmbassyFlagTexture('US', maxAniso),
    GB: createEmbassyFlagTexture('GB', maxAniso),
    DE: createEmbassyFlagTexture('DE', maxAniso),
    FR: createEmbassyFlagTexture('FR', maxAniso),
    SA: createEmbassyFlagTexture('SA', maxAniso),
  };
  const conveyorJellies: Array<{ mesh: THREE.Object3D; baseX: number; offset: number }> = [];

  const screenTexNormal = createOutdoorScreenTexture('normal', maxAniso);
  const screenTexMemorial = createOutdoorScreenTexture('memorial', maxAniso);
  const screenTexRepublic = createOutdoorScreenTexture('republic', maxAniso);

  // === 1. CONTINUOUS TERRAIN, OUTER HILLS & OLIPSTAN SEA ===
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x3b582e,
    roughness: 0.92,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  scene.add(ground);

  // Expanded Urban concrete base slab covering central blocks + North/West/South Harbor quay
  const citySlabMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.88,
    metalness: 0.04,
  });
  const citySlab = new THREE.Mesh(new THREE.PlaneGeometry(1060, 920), citySlabMat);
  citySlab.rotation.x = -Math.PI / 2;
  citySlab.position.set(15, -0.02, -5);
  citySlab.receiveShadow = true;
  scene.add(citySlab);

  const eastApron = new THREE.Mesh(new THREE.PlaneGeometry(116, 920), citySlabMat);
  eastApron.rotation.x = -Math.PI / 2;
  eastApron.position.set(538, -0.015, -5);
  eastApron.receiveShadow = true;
  scene.add(eastApron);

  // Olipstan Sea along South Waterfront (z > 445) + Coastal Quay Wall + Underwater Seabed
  const seaMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
  });
  const olipstanSea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 720), seaMat);
  olipstanSea.rotation.x = -Math.PI / 2;
  olipstanSea.position.set(20, 0.02, 805);
  scene.add(olipstanSea);

  const seabedMat = new THREE.MeshStandardMaterial({ color: 0x164e63, roughness: 0.95 });
  const seabedMesh = new THREE.Mesh(new THREE.PlaneGeometry(2400, 720), seabedMat);
  seabedMesh.rotation.x = -Math.PI / 2;
  seabedMesh.position.set(20, -15.5, 805);
  seabedMesh.receiveShadow = true;
  scene.add(seabedMesh);

  const quayWall = new THREE.Mesh(
    new THREE.BoxGeometry(1060, 2.2, 6),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 })
  );
  quayWall.position.set(15, 0.3, 444);
  scene.add(quayWall);

  // Distant rolling olive hills around northern/western/eastern horizon
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x2f4b26, roughness: 0.95 });
  for (let i = 0; i < 30; i++) {
    const angle = Math.PI + (i / 30) * Math.PI; // keep southern horizon open to sea
    const dist = 840 + (i % 3) * 140;
    const radius = 140 + (i % 4) * 45;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(radius, 55 + (i % 5) * 18, 8), hillMat);
    hill.position.set(Math.cos(angle) * dist, 20, Math.sin(angle) * dist);
    scene.add(hill);
  }

  // === 2. ROAD NETWORK, ZEBRA CROSSWALKS, TRAFFIC LIGHTS & TRAMWAY ===
  const roadTexEW = createRoadTexture(maxAniso, 1, 26);
  const roadTexNS = createRoadTexture(maxAniso, 1, 26);
  const roadMatEW = new THREE.MeshStandardMaterial({ map: roadTexEW, roughness: 0.8, metalness: 0.05 });
  const roadMatNS = new THREE.MeshStandardMaterial({ map: roadTexNS, roughness: 0.8, metalness: 0.05 });
  const intersectionMat = new THREE.MeshStandardMaterial({ color: 0x272a31, roughness: 0.82 });

  const roadLength = 940;
  const roadWidth = 18;

  for (const coord of ROAD_COORDS) {
    const nsRoad = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth, roadLength), roadMatNS);
    nsRoad.rotation.x = -Math.PI / 2;
    nsRoad.position.set(coord, 0.02, -5);
    nsRoad.receiveShadow = true;
    scene.add(nsRoad);

    const ewRoad = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth, roadLength), roadMatEW);
    ewRoad.rotation.x = -Math.PI / 2;
    ewRoad.rotation.z = Math.PI / 2;
    ewRoad.position.set(15, 0.025, coord);
    ewRoad.receiveShadow = true;
    scene.add(ewRoad);
  }

  // Intersections + Zebra Crosswalks + Traffic Lights
  const crosswalkTex = createCrosswalkTexture(maxAniso);
  const crosswalkMat = new THREE.MeshStandardMaterial({ map: crosswalkTex, roughness: 0.78 });
  for (const rx of ROAD_COORDS) {
    for (const rz of ROAD_COORDS) {
      const patch = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth + 0.5, roadWidth + 0.5), intersectionMat);
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(rx, 0.035, rz);
      patch.receiveShadow = true;
      scene.add(patch);

      // Add zebra crosswalks & animated 3D traffic signals on inner city intersections
      if (Math.abs(rx) <= 240 && Math.abs(rz) <= 240) {
        const cwN = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), crosswalkMat);
        cwN.rotation.x = -Math.PI / 2;
        cwN.position.set(rx, 0.04, rz - 11.2);
        const cwS = cwN.clone();
        cwS.position.z = rz + 11.2;
        const cwE = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), crosswalkMat);
        cwE.rotation.x = -Math.PI / 2;
        cwE.rotation.z = Math.PI / 2;
        cwE.position.set(rx + 11.2, 0.04, rz);
        const cwW = cwE.clone();
        cwW.position.x = rx - 11.2;
        scene.add(cwN, cwS, cwE, cwW);

        if (Math.abs(rx) <= 120 && Math.abs(rz) <= 120) {
          const sigZ = createTrafficLightMesh('z');
          sigZ.group.position.set(rx + 10.6, 0, rz - 10.6);
          scene.add(sigZ.group);
          trafficLights.push(sigZ);

          const sigX = createTrafficLightMesh('x');
          sigX.group.position.set(rx - 10.6, 0, rz + 10.6);
          scene.add(sigX.group);
          trafficLights.push(sigX);
        }
      }
    }
  }

  // Massive Realistic Nationwide Traffic Infrastructure (Signs, Direction Gantries, Roundabouts, Tunnel, Bridge, Push-Button Crosswalks, Roadworks, Bike/Bus Lanes, EDS Cameras, VMS Boards)
  const trafficInfra = buildTrafficInfrastructure(
    scene,
    maxAniso,
    trafficLights,
    roadMatEW,
    roadMatNS,
    addCollider,
    crosswalkMat
  );

  // OlipTram T1 Steel Rails along Central Avenue (x = 0) & Animated Trams!
  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.3 });
  for (const rOff of [-0.95, 0.95]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 720), railMat);
    rail.position.set(rOff, 0.05, 0);
    scene.add(rail);
  }
  const tram1 = createTramMesh(maxAniso);
  tram1.position.set(0, 0.06, -120);
  scene.add(tram1);
  trams.push({ mesh: tram1, z: -120, dir: 1 });

  const tram2 = createTramMesh(maxAniso);
  tram2.position.set(0, 0.06, 180);
  tram2.rotation.y = Math.PI;
  scene.add(tram2);
  trams.push({ mesh: tram2, z: 180, dir: -1 });

  // Sidewalk curbed blocks between avenues
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.85 });
  const blockCenters = [-300, -180, -60, 60, 180, 300];
  for (const bx of blockCenters) {
    for (const bz of blockCenters) {
      if (bx === 300 && Math.abs(bz) <= 180) continue;
      const block = new THREE.Mesh(new THREE.BoxGeometry(100, 0.16, 100), sidewalkMat);
      block.position.set(bx, 0.02, bz);
      block.receiveShadow = true;
      scene.add(block);
    }
  }

  // Streetlights along main avenues (Instanced poles + emissive bulbs)
  const poleGeo = new THREE.CylinderGeometry(0.11, 0.14, 6.2, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.2,
    roughness: 0.2,
  });
  streetLampBulbs.push(bulbMat);

  const lampCoords: [number, number][] = [];
  for (const coord of [-240, -120, 0, 120, 240]) {
    for (let d = -300; d <= 300; d += 60) {
      if (Math.abs(d % 120) < 15) continue; // skip intersections
      lampCoords.push([coord - 10.2, d]);
      lampCoords.push([d, coord + 10.2]);
    }
  }
  const lampPoles = new THREE.InstancedMesh(poleGeo, poleMat, lampCoords.length);
  const lampBulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.22, 0.45), bulbMat, lampCoords.length);
  const dummy = new THREE.Object3D();
  lampCoords.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 3.1, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lampPoles.setMatrixAt(i, dummy.matrix);
    dummy.position.set(lx, 6.25, lz);
    dummy.updateMatrix();
    lampBulbs.setMatrixAt(i, dummy.matrix);
  });
  lampPoles.computeBoundingSphere();
  lampBulbs.computeBoundingSphere();
  scene.add(lampPoles, lampBulbs);

  // === 3. SHARED BUILDING MATERIALS ===
  const facadeDarkGlass = createBuildingFacadeTexture('#1e293b', '#93c5fd', 8, 16, maxAniso);
  const facadeWarmApt = createBuildingFacadeTexture('#cbd5e1', '#fef08a', 6, 12, maxAniso);
  const facadeStone = createBuildingFacadeTexture('#e2e8f0', '#38bdf8', 6, 8, maxAniso);
  const facadeBrick = createBuildingFacadeTexture('#9a6b54', '#fde68a', 5, 10, maxAniso);
  const sandTex = createSandTexture(maxAniso);
  const cobbleTex = createCobblestoneTexture(maxAniso);
  const awningRedCream = createMarketAwningTexture('#b91c1c', '#fef3c7', maxAniso);
  const awningGreenGold = createMarketAwningTexture('#15803d', '#fde047', maxAniso);
  const awningBlueWhite = createMarketAwningTexture('#0284c7', '#f8fafc', maxAniso);

  const glassTowerMat = new THREE.MeshPhysicalMaterial({
    map: facadeDarkGlass,
    roughness: 0.16,
    metalness: 0.65,
    clearcoat: 0.8,
    emissive: 0x38bdf8,
    emissiveMap: facadeDarkGlass,
    emissiveIntensity: 0.18,
  });
  nightEmissiveMaterials.push(glassTowerMat);

  const warmAptMat = new THREE.MeshStandardMaterial({
    map: facadeWarmApt,
    roughness: 0.72,
    metalness: 0.08,
    emissive: 0xfde047,
    emissiveMap: facadeWarmApt,
    emissiveIntensity: 0.12,
  });
  nightEmissiveMaterials.push(warmAptMat);

  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, metalness: 0.08 });
  const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xe7e2d5, roughness: 0.65, metalness: 0.05 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.3 });
  const oliveAccentMat = new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.4, metalness: 0.25 });

  function addRoofSign(
    x: number,
    y: number,
    z: number,
    title: string,
    sub: string,
    bg: string,
    fg: string,
    accent: string,
    w = 16,
    h = 4.6,
    arOverride?: string
  ) {
    const tex = createSignTexture(title, sub, bg, fg, accent, maxAniso, arOverride);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(bg === '#ffffff' ? '#475569' : bg),
      emissiveMap: tex,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), mat);
    sign.position.set(x, y, z);
    scene.add(sign);
  }

  function addTrilingualLandmarkSign(
    b: BuildingLandmark,
    x: number,
    y: number,
    z: number,
    bg: string,
    fg: string,
    accent: string,
    w = 18,
    h = 4.8
  ) {
    const tri = getBuildingTrilingual(b);
    const tex = createTrilingualSignTexture(tri.ar, tri.tr, tri.en, bg, fg, accent, maxAniso);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(bg === '#ffffff' ? '#475569' : bg),
      emissiveMap: tex,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), mat);
    sign.position.set(x, y, z);
    scene.add(sign);
    return sign;
  }

  function addBeacon(b: BuildingLandmark) {
    const color =
      b.category === 'government'
        ? 0x608400
        : b.category === 'airport'
        ? 0x38bdf8
        : b.category === 'bank'
        ? 0xfacc15
        : b.category === 'embassy'
        ? 0xf97316
        : b.category === 'secret'
        ? 0xef4444
        : b.category === 'property' || b.category === 'family_home' || b.category === 'friend_home'
        ? 0x10b981
        : b.category === 'concert'
        ? 0xd946ef
        : b.category === 'aquapark' || b.category === 'water_market' || b.category === 'metro' || b.category === 'port'
        ? 0x06b6d4
        : b.category === 'clinic'
        ? 0xf43f5e
        : b.category === 'lunapark' || b.category === 'culture'
        ? 0xfacc15
        : b.category === 'garage' || b.category === 'gas_station' || b.category === 'cld_restaurant'
        ? 0xf97316
        : b.category === 'bus_stop' || b.category === 'transit' || b.category === 'cld_prayer'
        ? 0x10b981
        : b.category === 'parking'
        ? 0x3b82f6
        : b.category === 'museum' || b.category === 'monument'
        ? 0xfbbf24
        : 0xa3e635;
    const ringGeo = new THREE.RingGeometry(1.7, 2.25, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(b.entranceX, 0.16, b.entranceZ);
    scene.add(ring);
    beaconRings.push(ring);
  }

  // === 4. BUILD ALL LANDMARKS ===
  for (const b of LANDMARKS) {
    activeColliderHeight = Math.max(8, b.height + 2);
    activeColliderLabel = b.name;
    addBeacon(b);
    const tri = getBuildingTrilingual(b);

    if (b.id === 'memorial_monument') {
      // === 7 MART ANMA ANITI (MARCH 7 MEMORIAL OBELISK & ETERNAL FLAME) ===
      const monumentGroup = new THREE.Group();
      monumentGroup.position.set(b.x, 0, b.z);

      const step1 = new THREE.Mesh(new THREE.BoxGeometry(11, 0.7, 11), marbleMat);
      step1.position.y = 0.35;
      step1.receiveShadow = true;
      const step2 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.8, 7.6), marbleMat);
      step2.position.y = 1.1;
      step2.receiveShadow = true;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 4.2), darkSlateMat);
      plinth.position.y = 2.8;
      plinth.castShadow = true;

      // Brushed dark granite memorial shaft tapering upward
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.45, 11.5, 4), darkSlateMat);
      obelisk.rotation.y = Math.PI / 4;
      obelisk.position.y = 9.8;
      obelisk.castShadow = true;

      // Golden crescent & cap finial
      const monumentGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 });
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 4), monumentGoldMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 16.4;

      // Eternal Flame bronze bowl & glowing ember at front plinth
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.45, 0.55, 12),
        new THREE.MeshStandardMaterial({ color: 0x78350f, metalness: 0.8, roughness: 0.3 })
      );
      bowl.position.set(0, 1.75, 3.3);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.9, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 2.2 })
      );
      flame.position.set(0, 2.35, 3.3);

      // Olive tribute wreaths on left and right steps
      for (const wx of [-3.1, 3.1]) {
        const wreath = new THREE.Mesh(
          new THREE.TorusGeometry(0.55, 0.14, 8, 16),
          new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.65 })
        );
        wreath.position.set(wx, 1.65, 3.1);
        wreath.rotation.x = -0.35;
        monumentGroup.add(wreath);
      }

      // Trilingual Plaque
      const plaqueTex = createTrilingualSignTexture(
        tri.ar,
        '7 MART ANMA ANITI · SAAT 21.15',
        tri.en,
        '#09090b',
        '#ffffff',
        '#fbbf24',
        maxAniso
      );
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 2.1, 0.25),
        new THREE.MeshStandardMaterial({ map: plaqueTex, emissive: 0x451a03, emissiveIntensity: 0.35 })
      );
      plaque.position.set(0, 3.1, 2.25);

      monumentGroup.add(step1, step2, plinth, obelisk, cap, bowl, flame, plaque);
      scene.add(monumentGroup);
      addCollider(b.x, b.z, 7.6, 7.6);
    } else if (b.id === 'pepsi_robot_statue') {
      // === PEPSİ ROBOTU HEYKELİ (ORANBOĞA HAVALİMANI MEYDANI) ===
      const plazaPad = new THREE.Mesh(new THREE.BoxGeometry(11, 0.16, 11), marbleMat);
      plazaPad.position.set(b.x, 0.08, b.z);
      plazaPad.receiveShadow = true;
      const statue = createPepsiRobotStatueMesh(maxAniso);
      statue.position.set(b.x, 0.16, b.z);
      statue.rotation.y = -Math.PI / 2; // Facing Oranboğa Airport Boulevard (-X)
      scene.add(plazaPad, statue);
      addCollider(b.x, b.z, 7.2, 7.2);
    } else if (b.id === 'presidential_palace') {
      // Grand Marble Palace + Dome + Colonnade + Giant Waving Olipstan Flag
      const base = new THREE.Mesh(new THREE.BoxGeometry(b.width, 3, b.depth), marbleMat);
      base.position.set(b.x, 1.5, b.z);
      base.receiveShadow = true;
      scene.add(base);

      const main = new THREE.Mesh(new THREE.BoxGeometry(52, 16, 36), limestoneMat);
      main.position.set(b.x, 10, b.z - 2);
      main.castShadow = true;
      main.receiveShadow = true;
      scene.add(main);

      // Dome
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.5, 6, 20), marbleMat);
      drum.position.set(b.x, 21, b.z - 2);
      scene.add(drum);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(10.8, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        oliveAccentMat
      );
      dome.position.set(b.x, 24, b.z - 2);
      scene.add(dome);

      // Front marble columns
      for (let cx = -18; cx <= 18; cx += 6) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 15, 10), marbleMat);
        col.position.set(b.x + cx, 10, b.z + 18);
        col.castShadow = true;
        scene.add(col);
      }

      // Pediment roof
      const portico = new THREE.Mesh(new THREE.BoxGeometry(44, 2.4, 7), marbleMat);
      portico.position.set(b.x, 18.2, b.z + 17.5);
      scene.add(portico);

      addTrilingualLandmarkSign(b, b.x, 20.5, b.z + 20.5, '#0f172a', '#ffffff', '#84cc16', 24, 4.8);

      // Hero Waving Olipstan Flag directly in front of Başkanlık Sarayı
      const mainFlag = createFlagPole(olipstanFlagTex, 26, 10.5, 6.8, wavingFlags);
      mainFlag.position.set(b.x, 0.1, b.z + 30);
      scene.add(mainFlag);

      addCollider(b.x, b.z - 2, 54, 40);
    } else if (b.id === 'parliament') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(56, 16, 40), limestoneMat);
      body.position.set(b.x, 8, b.z);
      body.castShadow = true;
      body.receiveShadow = true;
      scene.add(body);

      const hall = new THREE.Mesh(new THREE.CylinderGeometry(18, 20, 10, 24), marbleMat);
      hall.position.set(b.x, 19, b.z);
      scene.add(hall);

      for (let cx = -20; cx <= 20; cx += 8) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 15, 10), marbleMat);
        col.position.set(b.x + cx, 7.5, b.z + 21);
        scene.add(col);
      }
      addTrilingualLandmarkSign(b, b.x, 17.5, b.z + 21, '#1e293b', '#ffffff', '#84cc16', 24, 4.8);

      const flag = createFlagPole(olipstanFlagTex, 18, 6.5, 4.2, wavingFlags);
      flag.position.set(b.x - 22, 0.1, b.z + 26);
      scene.add(flag);

      addCollider(b.x, b.z, 58, 42);
    } else if (b.id === 'foreign_ministry') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(46, 22, 36), new THREE.MeshStandardMaterial({ map: facadeStone, roughness: 0.45 }));
      body.position.set(b.x, 11, b.z);
      body.castShadow = true;
      scene.add(body);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(48, 2.5, 38), oliveAccentMat);
      crown.position.set(b.x, 23, b.z);
      scene.add(crown);
      addRoofSign(b.x, 21, b.z + 19, 'DIŞİŞLERİ BAKANLIĞI', 'OLİPSTAN DİPLOMASİ', '#0f172a', '#ffffff', '#608400', 20, 4);
      const flag = createFlagPole(olipstanFlagTex, 16, 6, 4, wavingFlags);
      flag.position.set(b.x + 18, 0.1, b.z + 24);
      scene.add(flag);
      addCollider(b.x, b.z, 46, 36);
    } else if (b.id === 'central_bank') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(48, 24, 38), marbleMat);
      body.position.set(b.x, 12, b.z);
      body.castShadow = true;
      scene.add(body);
      for (let cx = -16; cx <= 16; cx += 8) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(2.2, 20, 2.2), darkSlateMat);
        col.position.set(b.x + cx, 10, b.z + 20);
        scene.add(col);
      }
      addRoofSign(b.x, 22.5, b.z + 20.5, 'MERKEZ BANKASI', '1 OLI = 12 USD', '#064e3b', '#fef08a', '#facc15', 22, 4.4);
      const flag = createFlagPole(olipstanFlagTex, 16, 6, 4, wavingFlags);
      flag.position.set(b.x - 20, 0.1, b.z + 24);
      scene.add(flag);
      addCollider(b.x, b.z, 48, 38);
    } else if (b.id === 'federal_prison') {
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.85 });
      const towerMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.7 });
      // Perimeter walls
      const backW = new THREE.Mesh(new THREE.BoxGeometry(76, 9, 3), wallMat);
      backW.position.set(b.x, 4.5, b.z - 36);
      const leftW = new THREE.Mesh(new THREE.BoxGeometry(3, 9, 76), wallMat);
      leftW.position.set(b.x - 36, 4.5, b.z);
      const rightW = new THREE.Mesh(new THREE.BoxGeometry(3, 9, 76), wallMat);
      rightW.position.set(b.x + 36, 4.5, b.z);
      const frontL = new THREE.Mesh(new THREE.BoxGeometry(28, 9, 3), wallMat);
      frontL.position.set(b.x - 24, 4.5, b.z + 36);
      const frontR = new THREE.Mesh(new THREE.BoxGeometry(28, 9, 3), wallMat);
      frontR.position.set(b.x + 24, 4.5, b.z + 36);
      scene.add(backW, leftW, rightW, frontL, frontR);

      // 4 Watchtowers
      for (const [tx, tz] of [[-36, -36], [36, -36], [-36, 36], [36, 36]]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(6, 16, 6), towerMat);
        tower.position.set(b.x + tx, 8, b.z + tz);
        tower.castShadow = true;
        scene.add(tower);
      }

      // Main Cellblock
      const cellblock = new THREE.Mesh(new THREE.BoxGeometry(44, 14, 34), wallMat);
      cellblock.position.set(b.x, 7, b.z);
      cellblock.castShadow = true;
      scene.add(cellblock);

      addRoofSign(b.x, 12.5, b.z + 18, 'FEDERAL PRISON', 'YÜKSEK GÜVENLİK', '#18181b', '#f87171', '#ef4444', 22, 4.2);
      addCollider(b.x, b.z, 70, 68);
    } else if (b.id === 'solla_facility') {
      const concreteMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.78, metalness: 0.2 });
      const bunkerMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.55 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(64, 10, 56), concreteMat);
      base.position.set(b.x, 5, b.z);
      base.castShadow = true;
      scene.add(base);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(16, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), bunkerMat);
      dome.position.set(b.x - 10, 10, b.z);
      scene.add(dome);

      // Twin rotating radar dishes
      for (const rx of [12, 22]) {
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 10, 8), bunkerMat);
        mast.position.set(b.x + rx, 15, b.z - 10);
        scene.add(mast);

        const dishGroup = new THREE.Group();
        dishGroup.position.set(b.x + rx, 20.5, b.z - 10);
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 0.8, 2.2, 16), marbleMat);
        dish.rotation.x = Math.PI / 3;
        dishGroup.add(dish);
        scene.add(dishGroup);
        radarDishes.push(dishGroup);
      }

      // Security gate & warning sign
      addRoofSign(b.x, 13, b.z + 29, 'SOLLA', 'GİZLİ DEVLET TESİSİ', '#09090b', '#ef4444', '#facc15', 20, 4.4);
      addCollider(b.x, b.z, 64, 56);
    } else if (b.id === 'oranboga_airport') {
      // === ORANBOĞA HAVALİMANI ===
      // Tarmac & Apron
      const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.85 });
      const tarmac = new THREE.Mesh(new THREE.PlaneGeometry(220, 460), tarmacMat);
      tarmac.rotation.x = -Math.PI / 2;
      tarmac.position.set(420, 0.01, 0);
      tarmac.receiveShadow = true;
      scene.add(tarmac);

      // Runway 09 / 27
      const runwayTex = createRunwayTexture(maxAniso);
      const runway = new THREE.Mesh(
        new THREE.PlaneGeometry(42, 420),
        new THREE.MeshStandardMaterial({ map: runwayTex, roughness: 0.78 })
      );
      runway.rotation.x = -Math.PI / 2;
      runway.position.set(482, 0.04, 0);
      runway.receiveShadow = true;
      scene.add(runway);

      // Terminal Building (with glass facade, check-in desks, baggage area, lounge visible inside)
      const terminalRoof = new THREE.Mesh(new THREE.BoxGeometry(58, 3.2, 114), marbleMat);
      terminalRoof.position.set(b.x, 16.5, b.z);
      terminalRoof.castShadow = true;
      scene.add(terminalRoof);

      const terminalGlass = new THREE.Mesh(
        new THREE.BoxGeometry(54, 14, 110),
        new THREE.MeshPhysicalMaterial({
          color: 0x0ea5e9,
          roughness: 0.1,
          metalness: 0.2,
          transparent: true,
          opacity: 0.55,
          clearcoat: 1,
        })
      );
      terminalGlass.position.set(b.x, 7.5, b.z);
      scene.add(terminalGlass);

      // Visible Interior Check-in Desks, Baggage Carousel & Lounge Seats inside Terminal
      const deskMat = new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.4 });
      for (let i = -32; i <= -8; i += 12) {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(4, 1.4, 5), deskMat);
        desk.position.set(b.x - 10, 0.8, b.z + i);
        scene.add(desk);
      }
      const baggageBelt = new THREE.Mesh(new THREE.TorusGeometry(6, 1.1, 8, 20), darkSlateMat);
      baggageBelt.rotation.x = Math.PI / 2;
      baggageBelt.position.set(b.x + 8, 0.7, b.z + 24);
      scene.add(baggageBelt);

      // ATC Control Tower
      const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.5, 42, 12), limestoneMat);
      towerShaft.position.set(b.x + 15, 21, b.z - 75);
      towerShaft.castShadow = true;
      scene.add(towerShaft);
      const towerCab = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 6.2, 6.5, 12), glassTowerMat);
      towerCab.position.set(b.x + 15, 44, b.z - 75);
      scene.add(towerCab);

      addRoofSign(b.x - 28, 19.5, b.z, 'ORANBOĞA HAVALİMANI', 'OLİPSTAN AIR TERMİNALİ', '#0c4a6e', '#ffffff', '#608400', 30, 5);
      const signFace = scene.children[scene.children.length - 1];
      signFace.rotation.y = -Math.PI / 2;

      const airportFlag = createFlagPole(olipstanFlagTex, 22, 8, 5, wavingFlags);
      airportFlag.position.set(b.x - 36, 0.1, b.z - 42);
      scene.add(airportFlag);

      // Parked Olipstan Air Aircraft on Apron
      for (const pz of [-95, 95]) {
        const parkedPlane = createAircraftMesh(olipstanFlagTex, maxAniso);
        parkedPlane.position.set(420, 0, pz);
        parkedPlane.rotation.y = Math.PI / 2;
        scene.add(parkedPlane);
      }

      addCollider(b.x, b.z, 54, 110, 18, 'Oranboğa Havalimanı Terminali');
      addCollider(b.x + 15, b.z - 75, 14, 14, 48, 'Oranboğa Hava Kontrol Kulesi');
    } else if (b.id === 'olip_tower') {
      // Tallest Skyscraper in Olipli
      const tier1 = new THREE.Mesh(new THREE.BoxGeometry(40, 48, 40), glassTowerMat);
      tier1.position.set(b.x, 24, b.z);
      tier1.castShadow = true;
      const tier2 = new THREE.Mesh(new THREE.BoxGeometry(30, 28, 30), glassTowerMat);
      tier2.position.set(b.x, 62, b.z);
      tier2.castShadow = true;
      const tier3 = new THREE.Mesh(new THREE.BoxGeometry(18, 16, 18), oliveAccentMat);
      tier3.position.set(b.x, 84, b.z);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.4, 22, 8), marbleMat);
      spire.position.set(b.x, 102, b.z);
      scene.add(tier1, tier2, tier3, spire);

      addRoofSign(b.x, 49, b.z + 20.5, 'OLİP TOWER', 'OLİPTEL · OLİPPAY HQ', '#09090b', '#ffffff', '#84cc16', 24, 5);
      addCollider(b.x, b.z, 40, 40, 112, 'Olip Tower Gökdeleni');
    } else if (b.id === 'alaz_tower') {
      // Monumental 90-Story (270m) Alaz Tower Skyscraper
      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85 });
      const tier1 = new THREE.Mesh(new THREE.BoxGeometry(44, 110, 44), glassTowerMat);
      tier1.position.set(b.x, 55, b.z);
      tier1.castShadow = true;
      const tier2 = new THREE.Mesh(new THREE.BoxGeometry(36, 85, 36), glassTowerMat);
      tier2.position.set(b.x, 152.5, b.z);
      tier2.castShadow = true;
      const tier3 = new THREE.Mesh(new THREE.BoxGeometry(26, 52, 26), glassTowerMat);
      tier3.position.set(b.x, 221, b.z);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(28, 4.5, 28), goldTrimMat);
      crown.position.set(b.x, 249, b.z);
      const tier4 = new THREE.Mesh(new THREE.BoxGeometry(16, 18, 16), oliveAccentMat);
      tier4.position.set(b.x, 259, b.z);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.8, 32, 8), goldTrimMat);
      spire.position.set(b.x, 284, b.z);
      scene.add(tier1, tier2, tier3, crown, tier4, spire);

      addRoofSign(b.x, 38, b.z + 22.8, 'ALAZ TOWER · 90 KAT', 'BAŞKAN ALAZ KADİR ÖZTÜRK', '#0f172a', '#fef08a', '#facc15', 30, 5.5);
      addRoofSign(b.x, 246, b.z + 14.5, 'ALAZ TOWER 90', 'SEYİR TERASI 270M', '#09090b', '#ffffff', '#facc15', 22, 4.6);
      addCollider(b.x, b.z, 44, 44, 296, 'Alaz Tower (90 Kat)');
    } else if (b.id === 'olippet_store') {
      const petMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });
      const awningMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.45 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), petMat);
      body.position.set(b.x, b.height / 2, b.z);
      body.castShadow = true;
      body.receiveShadow = true;
      const awning = new THREE.Mesh(new THREE.BoxGeometry(b.width + 1.5, 1.4, 3.2), awningMat);
      awning.position.set(b.x, 4.4, b.z + b.depth / 2 + 1.2);
      scene.add(body, awning);
      addRoofSign(b.x, b.height + 2.2, b.z + b.depth / 2, 'OLİPPET STORE', 'EVCİL HAYVAN SAHİPLENME', '#065f46', '#ffffff', '#fbbf24', 20, 4);
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.id === 'gordion_avm') {
      const mall = new THREE.Mesh(new THREE.BoxGeometry(64, 20, 58), new THREE.MeshStandardMaterial({ map: facadeStone, roughness: 0.4 }));
      mall.position.set(b.x, 10, b.z);
      mall.castShadow = true;
      mall.receiveShadow = true;
      scene.add(mall);

      const glassAtrium = new THREE.Mesh(new THREE.CylinderGeometry(18, 22, 6, 16), glassTowerMat);
      glassAtrium.position.set(b.x, 22, b.z);
      scene.add(glassAtrium);

      addRoofSign(b.x, 18, b.z + 29.5, 'GORDİON AVM', 'OLİPMARKET · OLİPFASHION · OLİPPHONE', '#1e1b4b', '#ffffff', '#facc15', 34, 5.2);
      addCollider(b.x, b.z, 64, 58);
    } else if (b.id === 'alaz_kadir_school') {
      const schoolMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });

      const mainWing = new THREE.Mesh(new THREE.BoxGeometry(52, 12, 22), schoolMat);
      mainWing.position.set(b.x, 6, b.z - 8);
      mainWing.castShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(54, 2.2, 24), roofMat);
      roof.position.set(b.x, 13, b.z - 8);
      scene.add(mainWing, roof);

      // Paved central campus promenade linking Devlet Okulu, İlkokul, Anaokulu & Playground
      const promoMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.84 });
      const plazaStrip = new THREE.Mesh(new THREE.BoxGeometry(92, 0.14, 14), promoMat);
      plazaStrip.position.set(b.x, 0.1, b.z - 25);
      plazaStrip.receiveShadow = true;
      const crossLink = new THREE.Mesh(new THREE.BoxGeometry(14, 0.14, 42), promoMat);
      crossLink.position.set(b.x - 14, 0.1, b.z + 10);
      crossLink.receiveShadow = true;
      scene.add(plazaStrip, crossLink);

      addRoofSign(b.x, 15, b.z + 3.5, 'ALAZ KADİR DEVLET OKULU', 'OLİPSTAN MİLLİ EĞİTİMİ', '#7f1d1d', '#ffffff', '#facc15', 28, 4.4);
      const flag = createFlagPole(olipstanFlagTex, 15, 5.5, 3.6, wavingFlags);
      flag.position.set(b.x + 20, 0.1, b.z + 16);
      scene.add(flag);
      addCollider(b.x, b.z - 8, 52, 22);
    } else if (b.id === 'alaz_kadir_ilkokulu') {
      // Alaz Kadir Devlet Okulu İlkokulu (East Campus Wing)
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.72 });
      const blueTrimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55 });
      const terraRoofMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(18, 9.5, 22), wallMat);
      base.position.set(b.x, 4.75, b.z);
      base.castShadow = true;
      base.receiveShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(19.6, 1.8, 23.6), terraRoofMat);
      roof.position.set(b.x, 10.4, b.z);
      roof.castShadow = true;
      const belt = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.9, 22.4), blueTrimMat);
      belt.position.set(b.x, 5.2, b.z);
      scene.add(base, roof, belt);

      // Cheerful front porch canopy & painted hopscotch pad on North entrance plaza
      const porch = new THREE.Mesh(new THREE.BoxGeometry(8, 0.5, 4.2), blueTrimMat);
      porch.position.set(b.x, 3.8, b.z - 12.8);
      scene.add(porch);
      const hopColors = [0xfacc15, 0x38bdf8, 0x4ade80, 0xfb7185, 0xc084fc];
      hopColors.forEach((hc, hi) => {
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.08, 1.4),
          new THREE.MeshStandardMaterial({ color: hc, roughness: 0.8 })
        );
        tile.position.set(b.x - 4.5 + hi * 2.1, 0.16, b.z - 15.2);
        scene.add(tile);
      });

      addTrilingualLandmarkSign(b, b.x, 12.6, b.z - 11.4, '#0369a1', '#ffffff', '#fde047', 17, 3.6);
      addCollider(b.x, b.z, 18.5, 22.5);
    } else if (b.id === 'alaz_kadir_anaokulu') {
      // Alaz Kadir Devlet Okulu Anaokulu (West Campus Wing — Pastel Colors & Giant Pencil Gate)
      const pastelWallMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.72 });
      const mintMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.55 });
      const coralMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.55 });
      const skyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.55 });
      const rubberMat = new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.9 });

      const softYard = new THREE.Mesh(new THREE.BoxGeometry(21, 0.16, 26), rubberMat);
      softYard.position.set(b.x, 0.08, b.z - 2);
      softYard.receiveShadow = true;
      scene.add(softYard);

      const hall = new THREE.Mesh(new THREE.BoxGeometry(18, 6.8, 19), pastelWallMat);
      hall.position.set(b.x, 3.4, b.z + 0.5);
      hall.castShadow = true;
      hall.receiveShadow = true;
      scene.add(hall);

      // 3 Colorful pitched playroom roof blocks (mint, coral, sky)
      const roofSpecs: Array<[number, THREE.MeshStandardMaterial]> = [
        [-5.8, coralMat],
        [0, mintMat],
        [5.8, skyMat],
      ];
      roofSpecs.forEach(([rx, rmat]) => {
        const cap = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.0, 4), rmat);
        cap.rotation.y = Math.PI / 4;
        cap.position.set(b.x + rx, 8.3, b.z + 0.5);
        cap.castShadow = true;
        scene.add(cap);
      });

      // Giant colorful pencil pillars flanking the kindergarten entrance
      const pencilColors = [0xf43f5e, 0x3b82f6, 0xf59e0b, 0x10b981];
      [-5.2, -2.8, 2.8, 5.2].forEach((px, pIdx) => {
        const shaft = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.42, 4.4, 8),
          new THREE.MeshStandardMaterial({ color: pencilColors[pIdx], roughness: 0.5 })
        );
        shaft.position.set(b.x + px, 2.2, b.z - 10.6);
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.42, 1.0, 8),
          new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
        );
        cone.position.set(b.x + px, 4.9, b.z - 10.6);
        scene.add(shaft, cone);
      });

      addTrilingualLandmarkSign(b, b.x, 10.6, b.z - 9.4, '#db2777', '#ffffff', '#fef08a', 17.5, 3.6);
      addCollider(b.x, b.z + 0.5, 18.5, 19.5);
    } else if (b.id === 'alaz_kadir_kampus_park') {
      // Alaz Kadir Çocuk Oyun Parkı & STEM Bilim Köşkü (South Courtyard)
      const safetyFloor = new THREE.Mesh(
        new THREE.BoxGeometry(34, 0.18, 18),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.9 })
      );
      safetyFloor.position.set(b.x, 0.09, b.z);
      safetyFloor.receiveShadow = true;
      scene.add(safetyFloor);

      // Soft play zone pad (sky-blue rubber)
      const playPad = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.22, 13),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.85 })
      );
      playPad.position.set(b.x - 7.5, 0.12, b.z);
      scene.add(playPad);

      // Rainbow Slide Tower
      const slideDeck = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.4, 2.6),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 })
      );
      slideDeck.position.set(b.x - 11.5, 1.2, b.z - 2.5);
      const slideChute = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.25, 4.4),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
      );
      slideChute.rotation.x = 0.5;
      slideChute.position.set(b.x - 11.5, 1.25, b.z + 0.6);
      scene.add(slideDeck, slideChute);

      // Twin Swings A-Frame
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.5 });
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 8), frameMat);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(b.x - 4.5, 3.1, b.z - 2.5);
      scene.add(topBar);
      for (const sx of [-7.0, -2.0]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.3, 8), frameMat);
        leg.position.set(b.x + sx, 1.65, b.z - 2.5);
        scene.add(leg);
      }
      for (const swX of [-5.6, -3.4]) {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), darkSlateMat);
        rope.position.set(b.x + swX, 2.0, b.z - 2.5);
        const seat = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 0.12, 0.45),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
        );
        seat.position.set(b.x + swX, 0.88, b.z - 2.5);
        scene.add(rope, seat);
      }

      // Seesaw
      const pivot = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 0.85, 6),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.5 })
      );
      pivot.position.set(b.x - 6.5, 0.42, b.z + 3.2);
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.18, 0.55),
        new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.5 })
      );
      plank.rotation.z = 0.18;
      plank.position.set(b.x - 6.5, 0.88, b.z + 3.2);
      scene.add(pivot, plank);

      // STEM Science & Reading Gazebo (East half of courtyard)
      const gazeboFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(6.2, 6.5, 0.3, 8),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
      );
      gazeboFloor.position.set(b.x + 8.5, 0.16, b.z);
      const gazeboRoof = new THREE.Mesh(
        new THREE.ConeGeometry(6.8, 2.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55 })
      );
      gazeboRoof.position.set(b.x + 8.5, 5.4, b.z);
      gazeboRoof.castShadow = true;
      scene.add(gazeboFloor, gazeboRoof);
      for (let g = 0; g < 6; g++) {
        const ang = (g * Math.PI * 2) / 6;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.1, 8), woodMat);
        post.position.set(b.x + 8.5 + Math.cos(ang) * 5.2, 2.2, b.z + Math.sin(ang) * 5.2);
        scene.add(post);
      }
      // Glowing mini sun sphere inside STEM gazebo
      const miniSun = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
      );
      miniSun.position.set(b.x + 8.5, 2.3, b.z);
      scene.add(miniSun);

      addTrilingualLandmarkSign(b, b.x, 7.6, b.z + 8.2, '#065f46', '#ffffff', '#fde047', 20, 3.6);
      addCollider(b.x + 8.5, b.z, 9.5, 9.5);
    } else if (b.id === 'olip_stadium') {
      const bowlMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
      const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
      // Stadium outer ring built from 4 grandstands
      const nStand = new THREE.Mesh(new THREE.BoxGeometry(78, 18, 12), bowlMat);
      nStand.position.set(b.x, 9, b.z - 31);
      const sStand = new THREE.Mesh(new THREE.BoxGeometry(78, 18, 12), bowlMat);
      sStand.position.set(b.x, 9, b.z + 31);
      const wStand = new THREE.Mesh(new THREE.BoxGeometry(12, 18, 56), bowlMat);
      wStand.position.set(b.x - 33, 9, b.z);
      const eStand = new THREE.Mesh(new THREE.BoxGeometry(12, 18, 56), bowlMat);
      eStand.position.set(b.x + 33, 9, b.z);
      nStand.castShadow = sStand.castShadow = wStand.castShadow = eStand.castShadow = true;
      scene.add(nStand, sStand, wStand, eStand);

      // Green pitch
      const pitchTex = createPitchTexture(maxAniso);
      const pitch = new THREE.Mesh(
        new THREE.PlaneGeometry(54, 48),
        new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.85 })
      );
      pitch.rotation.x = -Math.PI / 2;
      pitch.position.set(b.x, 0.22, b.z);
      scene.add(pitch);

      // 4 Floodlight towers
      for (const [fx, fz] of [[-35, -33], [35, -33], [-35, 33], [35, 33]]) {
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 30, 8), standMat);
        mast.position.set(b.x + fx, 15, b.z + fz);
        const lightHead = new THREE.Mesh(new THREE.BoxGeometry(5, 2.5, 1.5), bulbMat);
        lightHead.position.set(b.x + fx, 30, b.z + fz);
        scene.add(mast, lightHead);
      }

      addRoofSign(b.x, 20, b.z + 37.5, 'OLİP STADIUM', '45.000 KAPASİTELİ ARENA', '#14532d', '#ffffff', '#84cc16', 24, 4.4);
      addCollider(b.x, b.z, 76, 70);
    } else if (b.id === 'olippark') {
      // Green Park Lawn, Paths, Fountain, Benches
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(88, 0.25, 88),
        new THREE.MeshStandardMaterial({ color: 0x3f7a2c, roughness: 0.92 })
      );
      lawn.position.set(b.x, 0.14, b.z);
      lawn.receiveShadow = true;
      scene.add(lawn);

      // Central fountain
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, 1.1, 20), marbleMat);
      basin.position.set(b.x, 0.65, b.z);
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(8.2, 8.2, 0.8, 20),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.08, metalness: 0.1, clearcoat: 1 })
      );
      water.position.set(b.x, 0.85, b.z);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.8, 4.2, 12), marbleMat);
      spire.position.set(b.x, 2.3, b.z);
      scene.add(basin, water, spire);

      addRoofSign(b.x, 4.2, b.z + 40, 'OLİPPARK', 'MERKEZ ŞEHİR PARKI', '#14532d', '#ffffff', '#a3e635', 14, 3);
    } else if (b.category === 'embassy') {
      if (b.id === 'embassy_sy' || b.id === 'embassy_jp') {
        // Keep original Syria & Japan Embassies intact
        const embMat = new THREE.MeshStandardMaterial({ map: facadeStone, roughness: 0.5 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), embMat);
        body.position.set(b.x, b.height / 2, b.z);
        body.castShadow = true;
        body.receiveShadow = true;
        scene.add(body);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(b.width + 1.2, 1.2, b.depth + 1.2), darkSlateMat);
        roof.position.set(b.x, b.height + 0.6, b.z);
        scene.add(roof);

        addTrilingualLandmarkSign(b, b.x, b.height - 1.5, b.z + b.depth / 2 + 0.3, '#0f172a', '#ffffff', '#f59e0b', 18, 4.2);

        const tex = embassyFlagTexs[b.countryCode as EmbassyCountryCode];
        const flagPole = createFlagPole(tex, 13, 4.8, 3.2, wavingFlags, false);
        flagPole.position.set(b.x + 10, 0.1, b.z + b.depth / 2 + 3.5);
        scene.add(flagPole);
        addCollider(b.x, b.z, b.width, b.depth);
      }
      // Restored 6 embassies along West Diplomatic Blvd are built in buildWorldExpansion
    } else if (b.category === 'property') {
      if (b.id === 'apt_panorama') {
        const apt = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), warmAptMat);
        apt.position.set(b.x, b.height / 2, b.z);
        apt.castShadow = true;
        scene.add(apt);
        addRoofSign(b.x, b.height + 2.2, b.z + b.depth / 2, 'OLİPLİ PANORAMA', `SATILIK REZİDANS · ${b.buyPriceOli} OLI`, '#065f46', '#ffffff', '#34d399', 20, 3.8);
        addCollider(b.x, b.z, b.width, b.depth);
      } else {
        // Villa / Garden House with yard wall & pitched roof
        const yard = new THREE.Mesh(
          new THREE.BoxGeometry(b.width + 18, 0.25, b.depth + 18),
          new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 })
        );
        yard.position.set(b.x, 0.15, b.z);
        scene.add(yard);

        const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.65 });
        const house = new THREE.Mesh(new THREE.BoxGeometry(b.width * 0.72, b.height, b.depth * 0.72), wallMat);
        house.position.set(b.x, b.height / 2, b.z);
        house.castShadow = true;
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(b.width * 0.58, 5, 4),
          new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 })
        );
        roof.rotation.y = Math.PI / 4;
        roof.position.set(b.x, b.height + 2.5, b.z);
        scene.add(house, roof);

        addRoofSign(b.x, b.height + 5.5, b.z + b.depth * 0.4, b.name.toUpperCase(), `SATILIK · ${b.buyPriceOli} OLI`, '#064e3b', '#ffffff', '#a3e635', 16, 3.4);
        addCollider(b.x, b.z, b.width * 0.72, b.depth * 0.72);
      }
    } else if (b.category === 'family_home' || b.category === 'friend_home') {
      const yard = new THREE.Mesh(
        new THREE.BoxGeometry(b.width + 16, 0.25, b.depth + 16),
        new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 })
      );
      yard.position.set(b.x, 0.15, b.z);
      scene.add(yard);

      const wallColor = b.category === 'family_home' ? 0xfef3c7 : b.id === 'house_friend_kaan' ? 0xe0f2fe : 0xfce7f3;
      const roofColor = b.category === 'family_home' ? 0xb45309 : b.id === 'house_friend_kaan' ? 0x1d4ed8 : 0xbe185d;
      const house = new THREE.Mesh(
        new THREE.BoxGeometry(b.width * 0.72, b.height, b.depth * 0.72),
        new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.65 })
      );
      house.position.set(b.x, b.height / 2, b.z);
      house.castShadow = true;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(b.width * 0.58, 4.8, 4),
        new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.7 })
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.set(b.x, b.height + 2.4, b.z);
      scene.add(house, roof);

      addRoofSign(
        b.x,
        b.height + 5.2,
        b.z + b.depth * 0.4,
        b.name.toUpperCase(),
        b.category === 'family_home' ? 'AİLE EVİ · HOŞ GELDİN' : 'ARKADAŞ EVİ · ZİYARET',
        b.category === 'family_home' ? '#78350f' : '#1e3a8a',
        '#ffffff',
        '#facc15',
        18,
        3.5
      );
      addCollider(b.x, b.z, b.width * 0.72, b.depth * 0.72);
    } else if (b.category === 'showroom') {
      const showroomGlass = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 10, b.depth),
        new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.52 })
      );
      showroomGlass.position.set(b.x, 5.2, b.z);
      const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(b.width + 2, 2.2, b.depth + 2), darkSlateMat);
      roofSlab.position.set(b.x, 11.2, b.z);
      roofSlab.castShadow = true;
      // Display platform + Mossernam hero car out front
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6, 0.7, 20), marbleMat);
      plinth.position.set(b.x + 12, 0.35, b.z + 12);
      const displayCar = createVehicleMesh('mossernam_suvella', 0x608400, maxAniso);
      displayCar.group.position.set(b.x + 12, 0.7, b.z + 12);
      displayCar.group.rotation.y = -Math.PI / 4;
      scene.add(showroomGlass, roofSlab, plinth, displayCar.group);
      addRoofSign(b.x + b.width / 2 + 0.3, 14, b.z, 'MOSSERNAM GALERİ', 'SUVELLA 1 · GT LÜKS · OLİPMOTO', '#0f172a', '#ffffff', '#84cc16', 24, 4.6);
      const sSign = scene.children[scene.children.length - 1];
      sSign.rotation.y = Math.PI / 2;
      addCollider(b.x, b.z, b.width - 2, b.depth - 2);
    } else if (b.category === 'aquapark') {
      // Bright Turquoise Pool + Colorful Water Slides + Lifeguard Stand
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 0.5, b.depth),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
      );
      deck.position.set(b.x, 0.25, b.z);
      const pool = new THREE.Mesh(
        new THREE.BoxGeometry(40, 0.4, 34),
        new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.08, clearcoat: 1 })
      );
      pool.position.set(b.x + 4, 0.48, b.z);
      const slideTower = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 12), darkSlateMat);
      slideTower.position.set(b.x - 18, 7, b.z);
      slideTower.castShadow = true;
      scene.add(deck, pool, slideTower);

      const slideColors = [0xef4444, 0xfacc15, 0x3b82f6];
      slideColors.forEach((sc, sIdx) => {
        const chute = new THREE.Mesh(
          new THREE.BoxGeometry(24, 0.6, 2.8),
          new THREE.MeshPhysicalMaterial({ color: sc, roughness: 0.2, clearcoat: 0.9 })
        );
        chute.position.set(b.x - 4, 7.2, b.z - 6 + sIdx * 6);
        chute.rotation.z = -0.46;
        scene.add(chute);
      });

      addRoofSign(b.x + 24, 10, b.z, 'OLİPLİ AQUAPARK', 'SU KAYDIRAKLARI & HAVUZ', '#0891b2', '#ffffff', '#fde047', 22, 4.4);
      const aSign = scene.children[scene.children.length - 1];
      aSign.rotation.y = Math.PI / 2;
      addCollider(b.x - 18, b.z, 12, 14);
    } else if (b.category === 'concert') {
      // Open-air Manifest Konser Arenası Stage + Lights + Band + Dancers
      const arenaFloor = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 0.4, b.depth),
        new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 })
      );
      arenaFloor.position.set(b.x, 0.2, b.z);
      const stage = new THREE.Mesh(
        new THREE.BoxGeometry(18, 2.2, 28),
        new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5 })
      );
      stage.position.set(b.x - 16, 1.1, b.z);
      const backdrop = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 12, 26),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('MANIFEST · CANLI KONSER', 'OLİPLİ ARENA TURNEMİZ', '#4c1d95', '#ffffff', '#f43f5e', maxAniso),
          emissive: 0x7e22ce,
          emissiveIntensity: 0.55,
        })
      );
      backdrop.position.set(b.x - 24, 8, b.z);
      backdrop.rotation.y = Math.PI / 2;
      scene.add(arenaFloor, stage, backdrop);

      // Animated neon stage light panels
      const lightColors = [0xec4899, 0x38bdf8, 0xfacc15, 0xa855f7];
      lightColors.forEach((lc, lIdx) => {
        const lMat = new THREE.MeshStandardMaterial({ color: lc, emissive: lc, emissiveIntensity: 1.4 });
        concertLights.push(lMat);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.6, 3.2), lMat);
        panel.position.set(b.x - 14, 13.5, b.z - 9 + lIdx * 6);
        scene.add(panel);
      });

      // 4 Manifest performers on stage
      const bandShirts = [0xf43f5e, 0xa855f7, 0xec4899, 0x38bdf8];
      for (let m = 0; m < 4; m++) {
        const singer = createHumanoidMesh(bandShirts[m], 0x09090b, 0xf1c27d);
        singer.group.position.set(b.x - 12, 2.2, b.z - 7.5 + m * 5);
        singer.group.rotation.y = -Math.PI / 2;
        scene.add(singer.group);
        concertDancers.push({ visual: singer, baseX: b.x - 12, baseZ: b.z - 7.5 + m * 5, phase: m * 1.1 });
      }

      // 12 Dancing crowd fans in front of stage
      for (let f = 0; f < 12; f++) {
        const fx = b.x + 2 + (f % 3) * 5.2;
        const fz = b.z - 12 + Math.floor(f / 3) * 7.5;
        const fan = createHumanoidMesh(bandShirts[f % 4], 0x1e293b, 0xf1c27d);
        fan.group.position.set(fx, 0.12, fz);
        fan.group.rotation.y = Math.PI / 2;
        scene.add(fan.group);
        concertDancers.push({ visual: fan, baseX: fx, baseZ: fz, phase: f * 0.7 });
      }

      addRoofSign(b.x + 24, 9.5, b.z, 'MANİFEST KONSER ARENASI', 'CANLI MÜZİK & FESTİVAL', '#581c87', '#ffffff', '#f43f5e', 24, 4.5);
      const cSign = scene.children[scene.children.length - 1];
      cSign.rotation.y = Math.PI / 2;
      addCollider(b.x - 16, b.z, 18, 28);
    } else if (b.category === 'clinic') {
      const clinicMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), clinicMat);
      body.position.set(b.x, b.height / 2, b.z);
      body.castShadow = true;
      const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.4 });
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.5, 1.6), redMat);
      crossV.position.set(b.x + b.width / 2 + 0.3, 9, b.z);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.6, 5.5), redMat);
      crossH.position.set(b.x + b.width / 2 + 0.3, 9, b.z);
      scene.add(body, crossV, crossH);
      addRoofSign(b.x + b.width / 2 + 0.4, b.height + 2.2, b.z, 'OLİPTIP KLİNİĞİ', 'DOKTOR ARDA BEY · 7/24 SAĞLIK', '#991b1b', '#ffffff', '#f8fafc', 22, 4.2);
      const clSign = scene.children[scene.children.length - 1];
      clSign.rotation.y = Math.PI / 2;
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'barber') {
      const barberBody = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, b.height, b.depth),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 })
      );
      barberBody.position.set(b.x, b.height / 2, b.z);
      barberBody.castShadow = true;
      // Rotating 3D Barber Pole
      const poleGrp = new THREE.Group();
      poleGrp.position.set(b.x - 6, 3.2, b.z + b.depth / 2 + 0.8);
      const cylRed = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 2.2, 10), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      const cylBlue = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.2, 0.25), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
      const cylWhite = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.8, 0.82), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      poleGrp.add(cylRed, cylBlue, cylWhite);
      barberPoles.push(poleGrp);
      scene.add(barberBody, poleGrp);
      addRoofSign(b.x, b.height + 2.2, b.z + b.depth / 2, 'OLİPBERBER', 'SAÇ KESİMİ & TARZ YENİLEME', '#0f172a', '#ffffff', '#38bdf8', 18, 3.8);
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'toy_store') {
      const toyBody = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, b.height, b.depth),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.6 })
      );
      toyBody.position.set(b.x, b.height / 2, b.z);
      toyBody.castShadow = true;
      // Decorative colorful toy blocks on roof
      const blk1 = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      blk1.position.set(b.x - 5, b.height + 2, b.z);
      const blk2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.6, 3.6), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
      blk2.position.set(b.x + 5, b.height + 1.8, b.z);
      scene.add(toyBody, blk1, blk2);
      addRoofSign(b.x, b.height + 3.2, b.z + b.depth / 2, 'OLİPTOYZ OYUNCAKÇI', 'ÇOCUKLAR & OYUNCAK DÜNYASI', '#db2777', '#ffffff', '#fde047', 19, 3.8);
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'water_market') {
      const wBody = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, b.height, b.depth),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.45 })
      );
      wBody.position.set(b.x, b.height / 2, b.z);
      wBody.castShadow = true;
      // Giant 3D water bottle on roof
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.4, 6.2, 16),
        new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.15, transparent: true, opacity: 0.85 })
      );
      bottle.position.set(b.x, b.height + 3.1, b.z);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.0, 12), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }));
      cap.position.set(b.x, b.height + 6.5, b.z);
      scene.add(wBody, bottle, cap);
      addRoofSign(b.x, b.height + 2.2, b.z + b.depth / 2, 'OLİPSU MARKETİ', 'SU MARKETİ · ŞİŞE & DAMACANA', '#0284c7', '#ffffff', '#bae6fd', 19, 3.8);
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'restaurant') {
      const isMadasco = b.id === 'madasco_rest';
      const restMat = new THREE.MeshStandardMaterial({
        color: isMadasco
          ? 0xb91c1c
          : b.id === 'restaurant_kebap'
          ? 0x9a3412
          : b.id === 'bakery_cafe'
          ? 0xd97706
          : 0x0f766e,
        roughness: 0.55,
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), restMat);
      body.position.set(b.x, b.height / 2, b.z);
      body.castShadow = true;
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(b.width + 1.5, 0.8, 3.4),
        new THREE.MeshStandardMaterial({ color: isMadasco ? 0xfacc15 : 0xfef3c7, roughness: 0.65 })
      );
      const awningZ = b.entranceZ > b.z ? b.z + b.depth / 2 + 1.4 : b.z - b.depth / 2 - 1.4;
      awning.position.set(b.x, 4.0, awningZ);
      scene.add(body, awning);
      if (isMadasco) {
        // Outdoor patio tables & crimson umbrellas for MADASCO
        const patMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
        const umbMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
        for (const ox of [-5.5, 5.5]) {
          const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.75, 12), patMat);
          tbl.position.set(b.x + ox, 0.4, b.z - b.depth / 2 - 3.6);
          const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8), darkSlateMat);
          umbPole.position.set(b.x + ox, 1.55, b.z - b.depth / 2 - 3.6);
          const umbTop = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.65, 10), umbMat);
          umbTop.position.set(b.x + ox, 2.85, b.z - b.depth / 2 - 3.6);
          scene.add(tbl, umbPole, umbTop);
        }
      }
      addRoofSign(
        b.x,
        b.height + 2.2,
        b.entranceZ > b.z ? b.z + b.depth / 2 : b.z - b.depth / 2,
        b.name.toUpperCase(),
        isMadasco ? 'GURME MUTFAK & EVE SİPARİŞ' : b.brand || 'RESTORAN & KAFE',
        isMadasco ? '#991b1b' : '#7c2d12',
        '#ffffff',
        '#facc15',
        18,
        3.6
      );
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'metro') {
      // Sleek OlipMetro Station Pavilion + Totem + Contactless OlipKart Turnstile Gate
      const meta = METRO_STATIONS_META[b.id];
      const lineBadge = meta ? meta.lines.join(' & ') : 'M1/M2';
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.7 });
      const metroGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        roughness: 0.12,
        metalness: 0.25,
        transparent: true,
        opacity: 0.52,
      });

      const base = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.35, b.depth), darkSlateMat);
      base.position.set(b.x, 0.18, b.z);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.6, 0.7, b.depth + 0.6), steelMat);
      canopy.position.set(b.x, 4.9, b.z);
      canopy.castShadow = true;
      const glassWall = new THREE.Mesh(new THREE.BoxGeometry(b.width - 0.6, 4.2, b.depth - 0.6), metroGlassMat);
      glassWall.position.set(b.x, 2.4, b.z);
      const stairwellDark = new THREE.Mesh(
        new THREE.BoxGeometry(b.width * 0.55, 1.4, b.depth * 0.55),
        new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 })
      );
      stairwellDark.position.set(b.x, 0.75, b.z);
      scene.add(base, canopy, glassWall, stairwellDark);

      // Sidewalk OlipMetro Totem Pylon with glowing M emblem
      const dirX = Math.sign(b.entranceX - b.x);
      const dirZ = Math.sign(b.entranceZ - b.z);
      const pylonX = b.x + (dirX !== 0 ? dirX * (b.width / 2 + 1.4) : -4.2);
      const pylonZ = b.z + (dirZ !== 0 ? dirZ * (b.depth / 2 + 1.4) : 4.2);
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.4, 1.1), steelMat);
      pylon.position.set(pylonX, 3.2, pylonZ);
      const mSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.6, 1.25),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('M', `${lineBadge} METRO`, '#0284c7', '#ffffff', '#84cc16', maxAniso),
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.65,
        })
      );
      mSign.position.set(pylonX, 6.4, pylonZ);
      scene.add(pylon, mSign);

      // Roof Station Sign facing entrance
      const signX = dirX !== 0 ? b.x + dirX * (b.width / 2 + 0.35) : b.x;
      const signZ = dirZ !== 0 ? b.z + dirZ * (b.depth / 2 + 0.35) : b.z;
      addRoofSign(
        signX,
        5.8,
        signZ,
        `OLİPMETRO · ${lineBadge}`,
        b.name.replace(' Metro İstasyonu', '').toUpperCase(),
        '#0c4a6e',
        '#ffffff',
        '#84cc16',
        12,
        2.9
      );
      if (dirX !== 0) {
        const mRoofSign = scene.children[scene.children.length - 1];
        mRoofSign.rotation.y = dirX > 0 ? Math.PI / 2 : -Math.PI / 2;
      }

      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'lunapark') {
      // === OLİPLİ LUNAPARK & DEV DÖNME DOLAP ===
      const plazaMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.35, b.depth), plazaMat);
      plaza.position.set(b.x, 0.18, b.z);
      plaza.receiveShadow = true;
      scene.add(plaza);

      // Ticket kiosk at entrance
      const booth = new THREE.Mesh(
        new THREE.BoxGeometry(10, 4.4, 7),
        new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.5 })
      );
      booth.position.set(b.x - 16, 2.2, b.z + 18);
      booth.castShadow = true;
      const boothRoof = new THREE.Mesh(
        new THREE.ConeGeometry(6.8, 2.8, 4),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
      );
      boothRoof.rotation.y = Math.PI / 4;
      boothRoof.position.set(b.x - 16, 5.8, b.z + 18);
      scene.add(booth, boothRoof);

      // Steel A-frame support towers for Ferris Wheel
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.7 });
      for (const sideZ of [-3.4, 3.4]) {
        for (const angle of [-0.32, 0.32]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 21, 0.95), frameMat);
          leg.position.set(b.x + Math.sin(angle) * 6.2, 9.8, b.z - 2 + sideZ);
          leg.rotation.z = angle;
          leg.castShadow = true;
          scene.add(leg);
        }
      }

      // Rotating Ferris Wheel Group (centered at (300, 18, -302))
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(b.x, 18, b.z - 2);
      const rimMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.65,
        roughness: 0.3,
        metalness: 0.6,
      });
      const outerRim = new THREE.Mesh(new THREE.TorusGeometry(14, 0.42, 10, 32), rimMat);
      const innerRim = new THREE.Mesh(new THREE.TorusGeometry(9.5, 0.25, 8, 28), rimMat);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 7.6, 14), frameMat);
      hub.rotation.x = Math.PI / 2;
      wheelGroup.add(outerRim, innerRim, hub);

      const spokeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.5 });
      const gondolaColors = [0xef4444, 0x3b82f6, 0x10b981, 0xfacc15, 0xec4899, 0x06b6d4];
      const gondolas: THREE.Object3D[] = [];
      for (let i = 0; i < 12; i++) {
        const theta = (i / 12) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.24, 28, 0.24), spokeMat);
        spoke.rotation.z = theta;
        wheelGroup.add(spoke);

        const gondolaPivot = new THREE.Group();
        gondolaPivot.position.set(Math.cos(theta) * 14, Math.sin(theta) * 14, 0);
        const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 0.2), frameMat);
        hanger.position.y = -0.7;
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 1.8, 2.4),
          new THREE.MeshStandardMaterial({
            color: gondolaColors[i % gondolaColors.length],
            emissive: gondolaColors[i % gondolaColors.length],
            emissiveIntensity: 0.22,
            roughness: 0.35,
          })
        );
        cabin.position.y = -2.0;
        gondolaPivot.add(hanger, cabin);
        wheelGroup.add(gondolaPivot);
        gondolas.push(gondolaPivot);
      }
      scene.add(wheelGroup);
      ferrisWheels.push({ wheel: wheelGroup, gondolas });

      addRoofSign(b.x, 8.5, b.z + b.depth / 2 - 2, 'OLİPLİ LUNAPARK', 'DÖNME DOLAP · ŞANS ÇARKI', '#be185d', '#ffffff', '#facc15', 24, 4.4);
      addCollider(b.x - 16, b.z + 18, 10, 7);
      addCollider(b.x, b.z - 2, 16, 10);
    } else if (b.category === 'garage') {
      // === OLİPENERGY İSTASYONU & MODİFİYE GARAJI ===
      const garageFloor = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 0.3, b.depth),
        new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.78 })
      );
      garageFloor.position.set(b.x, 0.15, b.z);
      garageFloor.receiveShadow = true;
      scene.add(garageFloor);

      // Garage Workshop Building (back half)
      const bayMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.4 });
      const workshop = new THREE.Mesh(new THREE.BoxGeometry(36, 10, 20), bayMat);
      workshop.position.set(b.x, 5, b.z + 8);
      workshop.castShadow = true;
      const neonTrim = new THREE.Mesh(
        new THREE.BoxGeometry(36.4, 0.8, 20.4),
        new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x65a30d, emissiveIntensity: 0.9 })
      );
      neonTrim.position.set(b.x, 10.2, b.z + 8);
      const garageDoor = new THREE.Mesh(
        new THREE.BoxGeometry(12, 6.2, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.3 })
      );
      garageDoor.position.set(b.x, 3.1, b.z - 2.1);
      scene.add(workshop, neonTrim, garageDoor);

      // OlipEnergy Fuel Canopy + Twin Pumps in front
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(24, 1.1, 10), oliveAccentMat);
      canopy.position.set(b.x, 6.4, b.z - 12);
      for (const px of [-8, 8]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.2, 0.9), darkSlateMat);
        pillar.position.set(b.x + px, 3.1, b.z - 12);
        const pump = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 2.2, 1.1),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
        );
        pump.position.set(b.x + px * 0.45, 1.1, b.z - 12);
        scene.add(pillar, pump);
      }
      scene.add(canopy);

      addRoofSign(b.x, 12.6, b.z - 2, 'OLİPENERGY & GARAJ', '3D ARAÇ BOYAMA · TURBO · TAMİR', '#0f172a', '#ffffff', '#f97316', 26, 4.6);
      addCollider(b.x, b.z + 8, 36, 20);
    } else if (b.category === 'raceway') {
      // === OLİPRACEWAY HIZ & DRİFT PİSTİ (-180, 300) ===
      const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      const kerbRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
      const kerbWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
      const trackPad = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.24, b.depth), asphaltMat);
      trackPad.position.set(b.x, 0.14, b.z);
      trackPad.receiveShadow = true;
      const infield = new THREE.Mesh(
        new THREE.BoxGeometry(46, 0.28, 38),
        new THREE.MeshStandardMaterial({ color: 0x3f7a2c, roughness: 0.9 })
      );
      infield.position.set(b.x, 0.18, b.z + 4);
      scene.add(trackPad, infield);

      // Red & white racing kerbs along inner infield perimeter
      for (let k = -20; k <= 20; k += 4) {
        const mat = Math.abs(k) % 8 === 0 ? kerbRed : kerbWhite;
        const kTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 1.4), mat);
        kTop.position.set(b.x + k, 0.3, b.z - 15);
        const kBot = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 1.4), mat);
        kBot.position.set(b.x + k, 0.3, b.z + 23);
        scene.add(kTop, kBot);
      }

      // Checkered Start / Finish Gantry Arch on South Straight (b.z + 30)
      const gantryMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.7 });
      const postL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.2, 1.1), gantryMat);
      postL.position.set(b.x - 1, 3.6, b.z + 22.5);
      const postR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.2, 1.1), gantryMat);
      postR.position.set(b.x - 1, 3.6, b.z + 39.5);
      const gantrySpan = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 2.2, 18.2),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('OLİPRACEWAY · START / FİNİSH', 'TUR YARIŞI · +100 OLI ÖDÜL', '#09090b', '#ffffff', '#facc15', maxAniso),
          emissive: 0x1e293b,
          emissiveIntensity: 0.45,
        })
      );
      gantrySpan.position.set(b.x - 1, 7.2, b.z + 31);
      gantrySpan.rotation.y = Math.PI / 2;
      scene.add(postL, postR, gantrySpan);

      // Pit Office & Grandstand on North side (near entrance)
      const pitOffice = new THREE.Mesh(new THREE.BoxGeometry(28, 6.5, 11), darkSlateMat);
      pitOffice.position.set(b.x, 3.25, b.z - 31);
      pitOffice.castShadow = true;
      const grandstand = new THREE.Mesh(
        new THREE.BoxGeometry(30, 5.5, 9),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
      );
      grandstand.position.set(b.x, 2.75, b.z);
      grandstand.castShadow = true;
      scene.add(pitOffice, grandstand);

      addRoofSign(b.x, 8.6, b.z - 36.6, 'OLİPRACEWAY PİT', 'ZAMAN KARŞI TUR YARIŞI [E]', '#991b1b', '#ffffff', '#facc15', 24, 4.2);
      addCollider(b.x, b.z - 31, 28, 11);
      addCollider(b.x, b.z, 30, 9);
    } else if (b.category === 'media_hq') {
      // === OLİPSTANNEWS MEDYA KULESİ & ÇATI HELİPAD (278, -180) ===
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(52, 0.25, 56), sidewalkMat);
      plaza.position.set(b.x, 0.08, b.z);
      plaza.receiveShadow = true;
      scene.add(plaza);

      const towerBody = new THREE.Mesh(new THREE.BoxGeometry(30, b.height, 28), glassTowerMat);
      towerBody.position.set(b.x, b.height / 2, b.z);
      towerBody.castShadow = true;
      const redCrown = new THREE.Mesh(
        new THREE.BoxGeometry(31, 2.6, 29),
        new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x7f1d1d, emissiveIntensity: 0.45, roughness: 0.35 })
      );
      redCrown.position.set(b.x, b.height + 1.3, b.z);

      // Rooftop Helipad Pad ("H") + 3D OlipstanNews Media Helicopter
      const helipad = new THREE.Mesh(
        new THREE.CylinderGeometry(11.5, 11.8, 0.6, 24),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
      );
      helipad.position.set(b.x, b.height + 2.9, b.z);
      const padRing = new THREE.Mesh(
        new THREE.RingGeometry(8.5, 9.6, 24),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
      );
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.set(b.x, b.height + 3.24, b.z);

      // 3D Multi-part Media Helicopter on Helipad
      const heliGroup = new THREE.Group();
      heliGroup.position.set(b.x, b.height + 3.25, b.z);
      const heliMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.3 });
      const heliCabin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.4, 2.8), heliMat);
      heliCabin.position.y = 1.6;
      const heliGlass = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.5, 2.5),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.7 })
      );
      heliGlass.position.set(-2.2, 1.75, 0);
      const heliTail = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.7, 0.7), heliMat);
      heliTail.position.set(4.8, 1.9, 0);
      const skidMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
      for (const sz of [-1.2, 1.2]) {
        const skid = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.18, 0.18), skidMat);
        skid.position.set(-0.3, 0.15, sz);
        heliGroup.add(skid);
      }
      const rotorHub = new THREE.Group();
      rotorHub.position.set(0, 3.05, 0);
      const blade1 = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.08, 0.45), darkSlateMat);
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 12.5), darkSlateMat);
      rotorHub.add(blade1, blade2);
      helipadRotors.push(rotorHub);
      heliGroup.add(heliCabin, heliGlass, heliTail, rotorHub);

      // Rooftop Broadcast Dish
      const dishMast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 6, 8), darkSlateMat);
      dishMast.position.set(b.x - 11, b.height + 5, b.z - 10);
      const dishHead = new THREE.Group();
      dishHead.position.set(b.x - 11, b.height + 8.4, b.z - 10);
      const dishBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 0.5, 1.4, 14), marbleMat);
      dishBowl.rotation.x = Math.PI / 3;
      dishHead.add(dishBowl);
      radarDishes.push(dishHead);

      scene.add(towerBody, redCrown, helipad, padRing, heliGroup, dishMast, dishHead);

      addRoofSign(b.x - 15.6, 16, b.z, 'OLİPSTAN NEWS TV', 'CANLI YAYIN STÜDYOSU & HELİPAD', '#7f1d1d', '#ffffff', '#facc15', 26, 4.8);
      const nSign = scene.children[scene.children.length - 1];
      nSign.rotation.y = -Math.PI / 2;
      addCollider(b.x, b.z, 30, 28);
    } else if (b.category === 'gas_station') {
      // === OLİPOİL BENZİNCİ & OTO YIKAMA ===
      const forecourt = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 0.26, b.depth),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 })
      );
      forecourt.position.set(b.x, 0.13, b.z);
      forecourt.receiveShadow = true;
      scene.add(forecourt);

      const frontDir = Math.sign(b.entranceZ - b.z) || 1;
      // Market building at the back
      const storeZ = b.z - frontDir * 6.5;
      const storeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(16, 6.2, 8.5),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
      );
      storeMesh.position.set(b.x - 5, 3.1, storeZ);
      storeMesh.castShadow = true;
      const storeBand = new THREE.Mesh(
        new THREE.BoxGeometry(16.3, 1.1, 8.8),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x15803d, emissiveIntensity: 0.4 })
      );
      storeBand.position.set(b.x - 5, 6.0, storeZ);
      scene.add(storeMesh, storeBand);

      // 3D Automatic Car Wash Arch (OlipWash) next to market
      const washArch = new THREE.Mesh(
        new THREE.BoxGeometry(7.5, 4.8, 7.2),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
      );
      washArch.position.set(b.x + 8.5, 2.4, storeZ);
      const washTunnel = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 3.6, 7.4),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
      );
      washTunnel.position.set(b.x + 8.5, 1.8, storeZ);
      scene.add(washArch, washTunnel);

      // Illuminated OlipOil Canopy & 4 Fuel Pumps in front
      const pumpZ = b.z + frontDir * 4.5;
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(22, 1.1, 9.5),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.35, metalness: 0.25 })
      );
      canopy.position.set(b.x, 6.2, pumpZ);
      canopy.castShadow = true;
      const canopyTrim = new THREE.Mesh(
        new THREE.BoxGeometry(22.3, 0.45, 9.8),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.65 })
      );
      canopyTrim.position.set(b.x, 5.65, pumpZ);
      scene.add(canopy, canopyTrim);

      for (const px of [-8.2, 8.2]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 5.8, 0.85), marbleMat);
        pillar.position.set(b.x + px, 2.9, pumpZ);
        scene.add(pillar);
      }

      const pumpMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
      const pumpScreenMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.9 });
      for (const px of [-5.2, -1.8, 1.8, 5.2]) {
        const island = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 2.2), marbleMat);
        island.position.set(b.x + px, 0.28, pumpZ);
        const pump = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.1, 0.75), pumpMat);
        pump.position.set(b.x + px, 1.35, pumpZ);
        const pScreen = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.8), pumpScreenMat);
        pScreen.position.set(b.x + px, 1.7, pumpZ);
        scene.add(island, pump, pScreen);
      }

      addRoofSign(
        b.x,
        7.6,
        pumpZ + frontDir * 4.9,
        'OLİPOİL BENZİNCİ',
        'YAKIT [R] · OTO YIKAMA · MARKET',
        '#14532d',
        '#ffffff',
        '#facc15',
        20,
        3.6
      );
      addCollider(b.x - 5, storeZ, 16, 8.5);
      addCollider(b.x + 8.5, storeZ, 7.5, 7.2);
    } else if (b.category === 'bus_stop') {
      // === ALOTO OTOBÜS DURAĞI ===
      const stopMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 });
      const shelterGlass = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.1,
        transparent: true,
        opacity: 0.45,
      });
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 0.2, b.depth),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 })
      );
      pad.position.set(b.x, 0.12, b.z);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(b.width - 0.4, 0.25, b.depth - 0.2), stopMat);
      roof.position.set(b.x, 3.2, b.z);
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(b.width - 0.8, 2.8, 0.14), shelterGlass);
      backGlass.position.set(b.x, 1.65, b.z - (Math.sign(b.entranceZ - b.z) || 0) * 1.3);
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.55, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
      );
      bench.position.set(b.x, 0.45, b.z);

      // Aloto Bus Stop Totem Sign
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.2, 8), stopMat);
      pylon.position.set(b.x - b.width / 2 - 0.6, 2.1, b.z);
      const signBox = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.4, 0.3),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('ALOTO DURAK', 'OTOBÜS YOLCULUĞU [E]', '#14532d', '#ffffff', '#facc15', maxAniso),
          emissive: 0x15803d,
          emissiveIntensity: 0.35,
        })
      );
      signBox.position.set(b.x - b.width / 2 - 0.6, 4.0, b.z);
      scene.add(pad, roof, backGlass, bench, pylon, signBox);
      addCollider(b.x, b.z, b.width - 1.2, b.depth - 0.8);
    } else if (b.category === 'parking') {
      // === KATLI OTOPARK (MULTI-STORY PARKING GARAGE) ===
      const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
      const deckMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
      const parkBlueMat = new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.45,
      });
      const floors = b.height >= 20 ? 5 : 4;
      const floorH = b.height / floors;

      // Ground asphalt slab
      const groundPad = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.24, b.depth), deckMat);
      groundPad.position.set(b.x, 0.12, b.z);
      groundPad.receiveShadow = true;
      scene.add(groundPad);

      // Stacked open concrete decks + parapet safety rails
      for (let f = 1; f <= floors; f++) {
        const y = f * floorH;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.55, b.depth), concreteMat);
        slab.position.set(b.x, y, b.z);
        slab.castShadow = true;
        slab.receiveShadow = true;
        scene.add(slab);

        const railN = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.9, 0.35), f % 2 === 0 ? parkBlueMat : concreteMat);
        railN.position.set(b.x, y + 0.7, b.z - b.depth / 2 + 0.2);
        const railS = railN.clone();
        railS.position.z = b.z + b.depth / 2 - 0.2;
        const railW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, b.depth), concreteMat);
        railW.position.set(b.x - b.width / 2 + 0.2, y + 0.7, b.z);
        const railE = railW.clone();
        railE.position.x = b.x + b.width / 2 - 0.2;
        scene.add(railN, railS, railW, railE);
      }

      // Vertical structural columns
      for (const cx of [-b.width / 2 + 1.2, 0, b.width / 2 - 1.2]) {
        for (const cz of [-b.depth / 2 + 1.2, b.depth / 2 - 1.2]) {
          const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, b.height + 0.8, 1.1), concreteMat);
          col.position.set(b.x + cx, (b.height + 0.8) / 2, b.z + cz);
          col.castShadow = true;
          scene.add(col);
        }
      }

      // Entrance Barrier Gate + Ticket Booth + Blue "P" Totem
      const isEastWest = Math.abs(b.entranceX - b.x) > Math.abs(b.entranceZ - b.z);
      const dirX = isEastWest ? Math.sign(b.entranceX - b.x) : 0;
      const dirZ = isEastWest ? 0 : Math.sign(b.entranceZ - b.z);
      const gateX = isEastWest ? b.x + dirX * (b.width / 2 + 1.8) : b.x;
      const gateZ = isEastWest ? b.z : b.z + dirZ * (b.depth / 2 + 1.8);

      const booth = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.5, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
      );
      booth.position.set(gateX + (isEastWest ? 0 : 4.2), 1.25, gateZ + (isEastWest ? 4.2 : 0));
      const barrierPost = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 0.45), parkBlueMat);
      barrierPost.position.set(gateX + (isEastWest ? 0 : 2.6), 0.6, gateZ + (isEastWest ? 2.6 : 0));
      const barrierArm = new THREE.Mesh(
        new THREE.BoxGeometry(isEastWest ? 0.14 : 4.8, 0.16, isEastWest ? 4.8 : 0.14),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
      );
      barrierArm.position.set(gateX, 1.05, gateZ);
      scene.add(booth, barrierPost, barrierArm);

      // P Totem Pylon
      const pSign = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 3.0, 0.5),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('P', 'OTOPARK', '#1d4ed8', '#ffffff', '#93c5fd', maxAniso),
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.45,
        })
      );
      pSign.position.set(gateX - (isEastWest ? 0 : 4.2), 4.6, gateZ - (isEastWest ? 4.2 : 0));
      if (isEastWest) pSign.rotation.y = Math.PI / 2;
      const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.2, 8), deckMat);
      pPole.position.set(pSign.position.x, 2.1, pSign.position.z);
      scene.add(pPole, pSign);

      const signPosX = isEastWest ? b.x + dirX * (b.width / 2) : b.x;
      const signPosZ = isEastWest ? b.z : b.z + dirZ * (b.depth / 2);
      addRoofSign(
        signPosX,
        b.height + 2.4,
        signPosZ,
        b.name.toUpperCase(),
        'KATLI OTOPARK · [E] PARK ET & ÖDE',
        '#1e3a8a',
        '#ffffff',
        '#93c5fd',
        20,
        3.6
      );
      if (isEastWest) {
        scene.children[scene.children.length - 1].rotation.y = dirX > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'museum') {
      // === OLİPSTAN ULUSAL TARİH & BİLİM MÜZESİ ===
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
      const goldTrim = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.5 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), stoneMat);
      body.position.set(b.x, b.height / 2, b.z);
      body.castShadow = true;
      body.receiveShadow = true;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(8.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.2, transmission: 0.25 })
      );
      dome.position.set(b.x, b.height, b.z);
      const domeRing = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 9.1, 1.2, 20), goldTrim);
      domeRing.position.set(b.x, b.height + 0.5, b.z);
      scene.add(body, dome, domeRing);

      // Classical Front Colonnade facing West entrance
      for (const cz of [-10, -5, 0, 5, 10]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, b.height - 1.5, 10), stoneMat);
        pillar.position.set(b.x - b.width / 2 - 1.4, (b.height - 1.5) / 2, b.z + cz);
        pillar.castShadow = true;
        scene.add(pillar);
      }
      addRoofSign(
        b.x - b.width / 2,
        b.height + 2.4,
        b.z,
        'OLİPSTAN ULUSAL MÜZESİ',
        'TARİH · BİLİM · ANTİK GORDİON',
        '#78350f',
        '#fef3c7',
        '#fbbf24',
        22,
        3.8
      );
      addTrilingualLandmarkSign(b, b.x - b.width / 2, b.height + 2.4, b.z, '#78350f', '#fef3c7', '#fbbf24', 22, 4.4).rotation.y = -Math.PI / 2;
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.id === 'cld_namaz') {
      // Shares the 4-story CLD complex structure built in cld_restoran; just add south Prayer Assembly entrance sign & arch!
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(10, 5.2, 1.8),
        new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4 })
      );
      arch.position.set(b.x, 2.6, b.z + b.depth / 2 + 0.8);
      scene.add(arch);
      addTrilingualLandmarkSign(b, b.x, 7.6, b.z + b.depth / 2 + 1.2, '#064e3b', '#fef08a', '#34d399', 22, 4.4);
    } else if (b.id === 'cld_restoran') {
      // === 4-STORY CLD – CUMHURİYET LEZZET DÜNYASI COMPLEX ===
      const floorH = b.height / 4;
      const cldStone = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.45 });
      const cldRestMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45 });
      const cldPrayerMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.5 });

      // Floor 1: Restaurant Level
      const f1 = new THREE.Mesh(new THREE.BoxGeometry(b.width, floorH, b.depth), cldRestMat);
      f1.position.set(b.x, floorH / 2, b.z);
      f1.castShadow = true;
      f1.receiveShadow = true;
      scene.add(f1);

      // Floors 2, 3, 4: Namaz Meclisi Levels
      for (let fl = 2; fl <= 4; fl++) {
        const y = (fl - 1) * floorH + floorH / 2;
        const body = new THREE.Mesh(new THREE.BoxGeometry(b.width - 1.5, floorH - 0.3, b.depth - 1.5), cldStone);
        body.position.set(b.x, y, b.z);
        body.castShadow = true;
        const band = new THREE.Mesh(new THREE.BoxGeometry(b.width - 1.0, 0.85, b.depth - 1.0), cldPrayerMat);
        band.position.set(b.x, y + floorH / 2 - 0.45, b.z);
        scene.add(body, band);
      }

      // Grand Crescent Dome on Roof
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(10, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        cldPrayerMat
      );
      dome.position.set(b.x, b.height, b.z);
      scene.add(dome);

      // West Entrance Sign (1. Kat Restoran)
      addTrilingualLandmarkSign(b, b.x - b.width / 2 - 0.5, 9.2, b.z, '#7c2d12', '#ffffff', '#facc15', 22, 4.6).rotation.y = -Math.PI / 2;
      const cldFlag = createFlagPole(olipstanFlagTex, 20, 6.8, 4.4, wavingFlags, true);
      cldFlag.position.set(b.x - b.width / 2 - 4, 0.1, b.z + 14);
      scene.add(cldFlag);
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.id === 'olipstan_port') {
      // === OLİPSTAN LİMANI (PORT TERMINAL, CRANES, CONTAINERS & FERRY) ===
      const term = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth * 0.72), marbleMat);
      term.position.set(b.x, b.height / 2, b.z - 4);
      term.castShadow = true;
      scene.add(term);
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(b.width + 18, 1.4, 34),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 })
      );
      pier.position.set(b.x, 0.6, b.z + 44);
      scene.add(pier);

      // Cargo Containers & Cranes
      const contColors = [0xdc2626, 0x0284c7, 0x16a34a, 0xea580c];
      for (let i = 0; i < 4; i++) {
        const cont = new THREE.Mesh(
          new THREE.BoxGeometry(10, 3.6, 4.2),
          new THREE.MeshStandardMaterial({ color: contColors[i], roughness: 0.6 })
        );
        cont.position.set(b.x - 24 + i * 16, 3.1, b.z + 36);
        scene.add(cont);
      }
      for (const cx of [-20, 20]) {
        const craneMast = new THREE.Mesh(new THREE.BoxGeometry(1.8, 22, 1.8), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
        craneMast.position.set(b.x + cx, 11, b.z + 48);
        const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 24), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
        craneBoom.position.set(b.x + cx, 21.5, b.z + 55);
        scene.add(craneMast, craneBoom);
      }
      // Moored Ferry Ship in Olipstan Sea
      const hull = new THREE.Mesh(new THREE.BoxGeometry(36, 4.2, 11), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      hull.position.set(b.x, 2.2, b.z + 68);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(26, 3.8, 9), marbleMat);
      deck.position.set(b.x - 2, 6.0, b.z + 68);
      scene.add(hull, deck);

      addTrilingualLandmarkSign(b, b.x, b.height + 2.4, b.z - b.depth * 0.36, '#0c4a6e', '#ffffff', '#38bdf8', 24, 5.0);
      const portFlag = createFlagPole(olipstanFlagTex, 20, 7, 4.5, wavingFlags, true);
      portFlag.position.set(b.x - 36, 0.1, b.z - 16);
      scene.add(portFlag);
      addCollider(b.x, b.z - 4, b.width, b.depth * 0.72);
    } else if (b.id === 'olip_lighthouse') {
      // === OLİPSTAN DENİZ FENERİ ===
      const jetty = new THREE.Mesh(
        new THREE.BoxGeometry(22, 1.8, 40),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78 })
      );
      jetty.position.set(b.x, 0.7, b.z - 8);
      scene.add(jetty);
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 5.2, 30, 14),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
      );
      tower.position.set(b.x, 16, b.z);
      tower.castShadow = true;
      const stripe = new THREE.Mesh(
        new THREE.CylinderGeometry(4.0, 4.4, 8, 14),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
      );
      stripe.position.set(b.x, 14, b.z);
      const lantern = new THREE.Mesh(
        new THREE.CylinderGeometry(3.6, 3.6, 3.8, 12),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.5 })
      );
      lantern.position.set(b.x, 32.5, b.z);
      const beamPivot = new THREE.Group();
      beamPivot.position.set(b.x, 32.5, b.z);
      const beamCone = new THREE.Mesh(
        new THREE.ConeGeometry(5, 36, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })
      );
      beamCone.rotation.z = Math.PI / 2;
      beamCone.position.x = 18;
      beamPivot.add(beamCone);
      lighthouseBeam = beamPivot;
      scene.add(tower, stripe, lantern, beamPivot);
      addTrilingualLandmarkSign(b, b.x, 8.5, b.z - 6, '#7f1d1d', '#ffffff', '#facc15', 16, 3.8);
      addCollider(b.x, b.z, 11, 11);
    } else if (b.id === 'train_station') {
      // === TREN İSTASYONU + PARKED EXPRESS TRAIN ===
      const hall = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth * 0.72), marbleMat);
      hall.position.set(b.x, b.height / 2, b.z - 4);
      hall.castShadow = true;
      const roofArch = new THREE.Mesh(new THREE.BoxGeometry(b.width + 2, 2.2, b.depth * 0.8), darkSlateMat);
      roofArch.position.set(b.x, b.height + 1.1, b.z - 4);
      // Railway track + Express Train behind platform
      const track = new THREE.Mesh(new THREE.BoxGeometry(160, 0.25, 4.2), darkSlateMat);
      track.position.set(b.x, 0.12, b.z + 22);
      const trainEngine = new THREE.Mesh(
        new THREE.BoxGeometry(44, 3.6, 3.0),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
      );
      trainEngine.position.set(b.x, 1.9, b.z + 22);
      const trainStripe = new THREE.Mesh(new THREE.BoxGeometry(44.2, 0.8, 3.06), oliveAccentMat);
      trainStripe.position.set(b.x, 1.9, b.z + 22);
      scene.add(hall, roofArch, track, trainEngine, trainStripe);
      addTrilingualLandmarkSign(b, b.x, b.height + 3.2, b.z - b.depth * 0.36, '#0f172a', '#ffffff', '#facc15', 22, 4.6);
      addCollider(b.x, b.z - 4, b.width, b.depth * 0.72);
    } else if (b.id === 'heliport_merkez') {
      // === HELİKOPTER PİSTLERİ & HANGARLAR ===
      const padBase = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.3, b.depth), darkSlateMat);
      padBase.position.set(b.x, 0.15, b.z);
      const hangar = new THREE.Mesh(
        new THREE.BoxGeometry(24, b.height, 26),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55 })
      );
      hangar.position.set(b.x - 16, b.height / 2, b.z);
      hangar.castShadow = true;
      for (const hz of [-10, 10]) {
        const hRing = new THREE.Mesh(
          new THREE.RingGeometry(6.2, 7.2, 24),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.45 })
        );
        hRing.rotation.x = -Math.PI / 2;
        hRing.position.set(b.x + 12, 0.32, b.z + hz);
        scene.add(hRing);
      }
      scene.add(padBase, hangar);
      addTrilingualLandmarkSign(b, b.x - 16, b.height + 2.5, b.z - 13.5, '#0f172a', '#fef08a', '#84cc16', 20, 4.2);
      addCollider(b.x - 16, b.z, 24, 26);
    } else if (b.id.startsWith('tram_stop_') || b.id.startsWith('taxi_stand_')) {
      const isTaxiStand = b.id.startsWith('taxi_stand_');
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 0.28, b.depth),
        isTaxiStand ? new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }) : darkSlateMat
      );
      canopy.position.set(b.x, b.height, b.z);
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, b.height, 0.45),
        isTaxiStand ? darkSlateMat : oliveAccentMat
      );
      post.position.set(b.x, b.height / 2, b.z);
      scene.add(canopy, post);
      if (isTaxiStand) {
        const trimBand = new THREE.Mesh(
          new THREE.BoxGeometry(b.width + 0.2, 0.35, b.depth + 0.2),
          new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.5 })
        );
        trimBand.position.set(b.x, b.height - 0.28, b.z);
        const callBox = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 2.2, 0.9),
          new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 })
        );
        callBox.position.set(b.x - b.width * 0.35, 1.1, b.z);
        scene.add(trimBand, callBox);
      }
      const bg = b.id.startsWith('tram') ? '#14532d' : '#78350f';
      const acc = b.id.startsWith('tram') ? '#84cc16' : '#facc15';
      const ts = addTrilingualLandmarkSign(b, b.x, b.height + 1.2, b.z, bg, '#ffffff', acc, 7.2, 2.2);
      if (b.id.startsWith('tram')) ts.rotation.y = Math.PI / 2;
    } else if (b.category === 'university') {
      // === 1. ALAZ KADİR ÜNİVERSİTESİ KAMPÜSÜ (Fakülteler, Kütüphane, Yurtlar, Kantin, Spor Alanı, Konferans Salonu) ===
      const campusLawn = new THREE.Mesh(
        new THREE.BoxGeometry(102, 0.22, 86),
        new THREE.MeshStandardMaterial({ color: 0x3f7a2c, roughness: 0.9 })
      );
      campusLawn.position.set(b.x, 0.11, b.z + 2);
      campusLawn.receiveShadow = true;
      scene.add(campusLawn);

      const plaza = new THREE.Mesh(
        new THREE.BoxGeometry(58, 0.25, 22),
        new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.78 })
      );
      plaza.position.set(b.x, 0.14, b.z + 24);
      scene.add(plaza);

      // Ana Fakülte & Derslik Binası (Kuzey kanadı)
      const mainFac = new THREE.Mesh(
        new THREE.BoxGeometry(46, 15, 18),
        new THREE.MeshStandardMaterial({ map: facadeStone, roughness: 0.45 })
      );
      mainFac.position.set(b.x, 7.5, b.z - 22);
      mainFac.castShadow = true;
      mainFac.receiveShadow = true;
      const facRoof = new THREE.Mesh(new THREE.BoxGeometry(48, 1.4, 20), oliveAccentMat);
      facRoof.position.set(b.x, 15.7, b.z - 22);
      scene.add(mainFac, facRoof);
      for (let cx = -16; cx <= 16; cx += 8) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 14.5, 10), marbleMat);
        col.position.set(b.x + cx, 7.25, b.z - 12.2);
        scene.add(col);
      }

      // Üniversite Kütüphanesi (Batı kanadı - cam cepheli ve kubbeli)
      const libBody = new THREE.Mesh(new THREE.BoxGeometry(18, 11, 20), glassTowerMat);
      libBody.position.set(b.x - 34, 5.5, b.z - 4);
      libBody.castShadow = true;
      const libDome = new THREE.Mesh(
        new THREE.SphereGeometry(7, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.4 })
      );
      libDome.position.set(b.x - 34, 11, b.z - 4);
      scene.add(libBody, libDome);

      // Öğrenci Yurtları (Doğu kanadı - 2 blok)
      for (const dz of [-14, 10]) {
        const dorm = new THREE.Mesh(new THREE.BoxGeometry(18, 16, 16), warmAptMat);
        dorm.position.set(b.x + 34, 8, b.z + dz);
        dorm.castShadow = true;
        scene.add(dorm);
        addCollider(b.x + 34, b.z + dz, 18, 16);
      }

      // Konferans Salonu & Kantin (Güney-Batı ve Orta-Batı)
      const confHall = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.5, 9, 18), marbleMat);
      confHall.position.set(b.x - 28, 4.5, b.z + 20);
      confHall.castShadow = true;
      const confRoof = new THREE.Mesh(
        new THREE.SphereGeometry(9.6, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        darkSlateMat
      );
      confRoof.position.set(b.x - 28, 9, b.z + 20);
      scene.add(confHall, confRoof);

      const canteen = new THREE.Mesh(
        new THREE.BoxGeometry(16, 5.5, 12),
        new THREE.MeshStandardMaterial({ map: facadeBrick, roughness: 0.65 })
      );
      canteen.position.set(b.x - 8, 2.75, b.z + 4);
      const canteenAwning = new THREE.Mesh(
        new THREE.BoxGeometry(17, 0.5, 5),
        new THREE.MeshStandardMaterial({ map: awningGreenGold, roughness: 0.6 })
      );
      canteenAwning.position.set(b.x - 8, 4.2, b.z + 11.5);
      scene.add(canteen, canteenAwning);

      // Açık Kampüs Spor Sahası (Basketbol / Mini Futbol)
      const court = new THREE.Mesh(
        new THREE.BoxGeometry(22, 0.28, 15),
        new THREE.MeshStandardMaterial({ map: createPitchTexture(maxAniso), roughness: 0.85 })
      );
      court.position.set(b.x + 12, 0.16, b.z + 4);
      scene.add(court);

      const uniFlag = createFlagPole(olipstanFlagTex, 18, 6.0, 3.8, wavingFlags, true);
      uniFlag.position.set(b.x + 14, 0.1, b.z + 29);
      scene.add(uniFlag);

      addTrilingualLandmarkSign(b, b.x, 18.5, b.z - 11.8, '#14532d', '#ffffff', '#facc15', 26, 4.8);
      addCollider(b.x, b.z - 22, 46, 18);
      addCollider(b.x - 34, b.z - 4, 18, 20);
      addCollider(b.x - 28, b.z + 20, 19, 19);
      addCollider(b.x - 8, b.z + 4, 16, 12);
    } else if (b.category === 'beach') {
      // === 2. OLİPSTAN SAHİLİ (Altın Kumsal, Yürüyüş Yolu, 3 İskele, Deniz Manzaralı Restoran & Kafe, Şezlong & Şemsiyeler) ===
      const sandMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.92 });
      const woodPierMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });

      // Batı & Doğu altın kumsallar (Liman rıhtımı x=14..180 arasını koruyarak sahil şeridi)
      const westBeach = new THREE.Mesh(new THREE.BoxGeometry(460, 0.45, 44), sandMat);
      westBeach.position.set(-220, 0.22, 464);
      westBeach.receiveShadow = true;
      const eastBeach = new THREE.Mesh(new THREE.BoxGeometry(300, 0.45, 44), sandMat);
      eastBeach.position.set(330, 0.22, 464);
      eastBeach.receiveShadow = true;
      scene.add(westBeach, eastBeach);

      // Sahil ahşap yürüyüş yolu (Coastal Boardwalk)
      const boardwalkW = new THREE.Mesh(new THREE.BoxGeometry(460, 0.5, 6), woodPierMat);
      boardwalkW.position.set(-220, 0.28, 444);
      const boardwalkE = new THREE.Mesh(new THREE.BoxGeometry(300, 0.5, 6), woodPierMat);
      boardwalkE.position.set(330, 0.28, 444);
      scene.add(boardwalkW, boardwalkE);

      // 3 Ahşap Deniz İskelesi (Olipstan Denizi üzerine uzanır)
      for (const pierX of [-120, 240, 365]) {
        const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(8, 0.55, 42), woodPierMat);
        pierDeck.position.set(pierX, 0.52, 503);
        pierDeck.receiveShadow = true;
        scene.add(pierDeck);
        for (let pz = 486; pz <= 522; pz += 9) {
          for (const pxOff of [-3.4, 3.4]) {
            const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 2.2, 8), darkSlateMat);
            piling.position.set(pierX + pxOff, -0.2, pz);
            scene.add(piling);
          }
        }
      }

      // Deniz Manzaralı Restoran & Sahil Kafesi (x=296, z=454 ve x=385, z=456)
      const seaRest = new THREE.Mesh(new THREE.BoxGeometry(24, 6.2, 14), marbleMat);
      seaRest.position.set(b.x, 3.1, b.z);
      seaRest.castShadow = true;
      const restAwning = new THREE.Mesh(
        new THREE.BoxGeometry(26, 0.5, 8),
        new THREE.MeshStandardMaterial({ map: awningBlueWhite, roughness: 0.55 })
      );
      restAwning.position.set(b.x, 4.4, b.z + 9);
      const beachCafe = new THREE.Mesh(
        new THREE.BoxGeometry(16, 5.2, 11),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
      );
      beachCafe.position.set(b.x + 88, 2.6, b.z + 2);
      const cafeAwning = new THREE.Mesh(
        new THREE.BoxGeometry(17, 0.45, 6),
        new THREE.MeshStandardMaterial({ map: awningGreenGold, roughness: 0.6 })
      );
      cafeAwning.position.set(b.x + 88, 3.8, b.z + 7);
      scene.add(seaRest, restAwning, beachCafe, cafeAwning);

      // Sahil Şezlongları & Renkli Plaj Şemsiyeleri
      const umbrellaColors = [0xef4444, 0x0284c7, 0xfacc15, 0x10b981, 0xf97316];
      const loungerSpots = [-210, -170, -140, -90, -50, 198, 218, 260, 280, 315, 338, 385, 410, 430];
      loungerSpots.forEach((lx, idx) => {
        const lz = 472 + (idx % 2) * 5;
        const chair = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.35, 2.4),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
        );
        chair.position.set(lx, 0.55, lz);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), darkSlateMat);
        pole.position.set(lx + 1.1, 1.5, lz);
        const canopy = new THREE.Mesh(
          new THREE.ConeGeometry(1.65, 0.65, 8),
          new THREE.MeshStandardMaterial({ color: umbrellaColors[idx % umbrellaColors.length], roughness: 0.6 })
        );
        canopy.position.set(lx + 1.1, 2.85, lz);
        scene.add(chair, pole, canopy);
      });

      // Sahil Parkı Ağaçları
      for (const tx of [-185, -100, -40, 205, 255, 345, 415]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 3.8, 7), woodPierMat);
        trunk.position.set(tx, 2.1, 449);
        const crown = new THREE.Mesh(
          new THREE.SphereGeometry(2.1, 8, 6),
          new THREE.MeshStandardMaterial({ color: 0x3f7a2c, roughness: 0.85 })
        );
        crown.position.set(tx, 4.4, 449);
        scene.add(trunk, crown);
      }

      addTrilingualLandmarkSign(b, b.x, 8.8, b.z - 7.3, '#0c4a6e', '#ffffff', '#38bdf8', 22, 4.4);
      addCollider(b.x, b.z, 24, 14);
      addCollider(b.x + 88, b.z + 2, 16, 11);
    } else if (b.category === 'market') {
      // === 3. OLİPSTAN PAZARI (Meyve/Sebze, Kıyafet, Elektronik, Baharat Tezgâhları & Kalabalık Pazar Sokakları) ===
      const marketFloor = new THREE.Mesh(
        new THREE.BoxGeometry(84, 0.22, 76),
        new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.82 })
      );
      marketFloor.position.set(b.x, 0.11, b.z);
      marketFloor.receiveShadow = true;
      scene.add(marketFloor);

      // Batı girişinde görkemli üç dilli Pazar Takı (Archway facing X=378)
      const pillarL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.5, 2.2), limestoneMat);
      pillarL.position.set(b.x - 41, 4.25, b.z - 6);
      const pillarR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.5, 2.2), limestoneMat);
      pillarR.position.set(b.x - 41, 4.25, b.z + 6);
      const archBeam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 15.2), oliveAccentMat);
      archBeam.position.set(b.x - 41, 8.6, b.z);
      scene.add(pillarL, pillarR, archBeam);
      const gateSign = addTrilingualLandmarkSign(b, b.x - 42.6, 8.8, b.z, '#14532d', '#ffffff', '#facc15', 14.5, 4.0);
      gateSign.rotation.y = -Math.PI / 2;

      // 8 Renkli Pazar Tezgâhı & Dükkân (Kuzey ve Güney sıraları)
      const stallDefs = [
        { ox: -22, oz: -20, tex: awningGreenGold, color: 0x16a34a, label: 'MEYVE & SEBZE · الفواكه والخضروات' },
        { ox: 0, oz: -20, tex: awningRedCream, color: 0xea580c, label: 'BAHARATÇI · متجر التوابل' },
        { ox: 22, oz: -20, tex: awningBlueWhite, color: 0x0284c7, label: 'ELEKTRONİK · الإلكترونيات' },
        { ox: -22, oz: 20, tex: awningRedCream, color: 0xdb2777, label: 'KIYAFET · متجر الملابس' },
        { ox: 0, oz: 20, tex: awningGreenGold, color: 0xca8a04, label: 'MANAV · سوق الخضار' },
        { ox: 22, oz: 20, tex: awningBlueWhite, color: 0x4f46e5, label: 'KUMAŞ & ÇARŞI · الأقمشة' },
      ];
      stallDefs.forEach((st) => {
        const sx = b.x + st.ox;
        const sz = b.z + st.oz;
        const booth = new THREE.Mesh(new THREE.BoxGeometry(14, 4.4, 9), limestoneMat);
        booth.position.set(sx, 2.2, sz);
        booth.castShadow = true;
        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(15, 0.5, 11.2),
          new THREE.MeshStandardMaterial({ map: st.tex, roughness: 0.6 })
        );
        awning.position.set(sx, 4.6, sz);
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(11, 1.2, 2.4),
          new THREE.MeshStandardMaterial({ color: st.color, roughness: 0.65 })
        );
        crate.position.set(sx, 0.7, sz + (st.oz < 0 ? 5.2 : -5.2));
        scene.add(booth, awning, crate);
        addCollider(sx, sz, 14, 9);
      });

      // Pazarlık yapan kalabalık satıcı & müşteri NPC'leri (ellerinde fiziksel OLI banknotları!)
      const marketNpcCoords: Array<[number, number, number, OliDenom]> = [
        [b.x - 22, b.z - 12, 0, 20],
        [b.x, b.z - 12, 0.3, 50],
        [b.x + 22, b.z - 12, -0.3, 200],
        [b.x - 22, b.z + 12, Math.PI, 100],
        [b.x, b.z + 12, Math.PI - 0.3, 10],
        [b.x + 22, b.z + 12, Math.PI + 0.3, 500],
      ];
      marketNpcCoords.forEach(([nx, nz, nRot, denom], idx) => {
        const seller = createHumanoidMesh(
          [0x15803d, 0xd97706, 0x0284c7, 0xb91c1c, 0xca8a04, 0x4338ca][idx],
          0x1e293b,
          0xe0ac69
        );
        seller.group.position.set(nx, 0.08, nz);
        seller.group.rotation.y = nRot;
        seller.handNote.visible = true;
        setHumanoidHandNoteDenom(seller, denom);
        seller.rightArm.rotation.x = -0.65;
        scene.add(seller.group);
      });
    } else if (b.category === 'historic') {
      // === 4. SAKSUNk – ESKİ ŞEHİR (Şehir Surları, Taş Sokaklar, Tarihî Evler, Eski Çarşı, Tarihî Meydan) ===
      const oldPlaza = new THREE.Mesh(
        new THREE.BoxGeometry(86, 0.24, 80),
        new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.85 })
      );
      oldPlaza.position.set(b.x, 0.12, b.z);
      oldPlaza.receiveShadow = true;
      scene.add(oldPlaza);

      const wallStoneMat = new THREE.MeshStandardMaterial({ color: 0xc2b29b, roughness: 0.82 });
      const timberMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.78 });
      const roofTileMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.72 });

      // Şehir Surları (Kuzey, Güney, Doğu + Batı Kapısı)
      const wallN = new THREE.Mesh(new THREE.BoxGeometry(84, 7.5, 3.2), wallStoneMat);
      wallN.position.set(b.x, 3.75, b.z - 38);
      const wallS = new THREE.Mesh(new THREE.BoxGeometry(84, 7.5, 3.2), wallStoneMat);
      wallS.position.set(b.x, 3.75, b.z + 38);
      const wallE = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.5, 76), wallStoneMat);
      wallE.position.set(b.x + 41, 3.75, b.z);
      const wallWN = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.5, 30), wallStoneMat);
      wallWN.position.set(b.x - 41, 3.75, b.z - 23);
      const wallWS = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.5, 30), wallStoneMat);
      wallWS.position.set(b.x - 41, 3.75, b.z + 23);
      const gateArch = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.5, 16), wallStoneMat);
      gateArch.position.set(b.x - 41, 8.8, b.z);
      scene.add(wallN, wallS, wallE, wallWN, wallWS, gateArch);

      // 4 Köşe Sur Kulesi
      for (const [tx, tz] of [[-41, -38], [41, -38], [-41, 38], [41, 38]]) {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.1, 13, 10), wallStoneMat);
        tower.position.set(b.x + tx, 6.5, b.z + tz);
        tower.castShadow = true;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.4, 10), roofTileMat);
        cap.position.set(b.x + tx, 14.5, b.z + tz);
        scene.add(tower, cap);
      }

      // Merkez Tarihî Meydan Çeşmesi (Saksunk Meydanı)
      const histBasin = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 1.0, 14), wallStoneMat);
      histBasin.position.set(b.x, 0.5, b.z);
      const histWater = new THREE.Mesh(
        new THREE.CylinderGeometry(4.8, 4.8, 0.85, 14),
        new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.1, clearcoat: 0.9 })
      );
      histWater.position.set(b.x, 0.65, b.z);
      const histPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 3.4, 10), wallStoneMat);
      histPillar.position.set(b.x, 2.0, b.z);
      scene.add(histBasin, histWater, histPillar);

      // Tarihî Ahşap Cumbalı Evler & Eski Çarşı Kemerleri
      for (const [hx, hz] of [[-20, -21], [20, -21], [-20, 21], [20, 21]]) {
        const base = new THREE.Mesh(new THREE.BoxGeometry(16, 4.8, 12), wallStoneMat);
        base.position.set(b.x + hx, 2.4, b.z + hz);
        const upper = new THREE.Mesh(new THREE.BoxGeometry(17.4, 4.2, 13.4), timberMat);
        upper.position.set(b.x + hx, 6.8, b.z + hz);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(11.5, 3.6, 4), roofTileMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(b.x + hx, 10.6, b.z + hz);
        base.castShadow = upper.castShadow = true;
        scene.add(base, upper, roof);
        addCollider(b.x + hx, b.z + hz, 16, 12);
      }

      // Eski Çarşı esnafı ellerinde fiziksel banknotlarla
      for (const [sx, sz, denom] of [
        [b.x - 10, b.z - 12, 100] as const,
        [b.x + 10, b.z - 12, 50] as const,
        [b.x - 10, b.z + 12, 20] as const,
        [b.x + 10, b.z + 12, 500] as const,
      ]) {
        const artisan = createHumanoidMesh(0x78350f, 0x1e293b, 0xe0ac69);
        artisan.group.position.set(sx, 0.08, sz);
        artisan.handNote.visible = true;
        setHumanoidHandNoteDenom(artisan, denom);
        artisan.rightArm.rotation.x = -0.6;
        scene.add(artisan.group);
      }

      const oldSign = addTrilingualLandmarkSign(b, b.x - 43.2, 9.0, b.z, '#451a03', '#fef3c7', '#fbbf24', 15, 4.0);
      oldSign.rotation.y = -Math.PI / 2;
      addCollider(b.x, b.z - 38, 84, 3.2);
      addCollider(b.x, b.z + 38, 84, 3.2);
      addCollider(b.x + 41, b.z, 3.2, 76);
      addCollider(b.x - 41, b.z - 23, 3.2, 30);
      addCollider(b.x - 41, b.z + 23, 3.2, 30);
    } else if (b.id === 'fiji_islands') {
      // === FİJİ ADALARI (Tropikal Takımada, Turkuaz Lagün, Palmiyeler, Tiki Kulübeleri & İskele) ===
      const woodDockMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });
      const lagoonMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
      });
      const lagoonRing = new THREE.Mesh(new THREE.RingGeometry(42, 74, 32), lagoonMat);
      lagoonRing.rotation.x = -Math.PI / 2;
      lagoonRing.position.set(b.x, 0.08, b.z);
      scene.add(lagoonRing);

      // Main Fiji Island + East Coral Islet
      const mainSand = new THREE.Mesh(
        new THREE.CylinderGeometry(52, 58, 1.4, 28),
        new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.92 })
      );
      mainSand.position.set(b.x, 0.34, b.z);
      mainSand.receiveShadow = true;
      const lushJungle = new THREE.Mesh(
        new THREE.CylinderGeometry(36, 40, 1.7, 24),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.88 })
      );
      lushJungle.position.set(b.x, 0.56, b.z + 2);
      const eastIslet = new THREE.Mesh(
        new THREE.CylinderGeometry(24, 29, 1.3, 20),
        new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.92 })
      );
      eastIslet.position.set(412, 0.32, 762);
      const eastGrass = new THREE.Mesh(
        new THREE.CylinderGeometry(16, 18, 1.5, 18),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.88 })
      );
      eastGrass.position.set(412, 0.52, 762);
      scene.add(mainSand, lushJungle, eastIslet, eastGrass);

      // Wooden Ferry Jetty at Fiji Entrance (x: 310, z: 626..668)
      const fijiPier = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.55, 42), woodDockMat);
      fijiPier.position.set(310, 0.54, 646);
      fijiPier.receiveShadow = true;
      scene.add(fijiPier);

      // Tiki Huts & Tropical Umbrellas
      const thatchMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88 });
      for (const [hx, hz] of [[b.x - 16, b.z - 6], [b.x + 18, b.z + 10], [412, 760]]) {
        const hutFloor = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6, 0.5, 10), woodDockMat);
        hutFloor.position.set(hx, 1.1, hz);
        const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 3.8, 10), thatchMat);
        hutRoof.position.set(hx, 5.2, hz);
        hutRoof.castShadow = true;
        scene.add(hutFloor, hutRoof);
        for (let p = 0; p < 4; p++) {
          const ang = (p * Math.PI) / 2;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.4, 6), woodDockMat);
          post.position.set(hx + Math.cos(ang) * 4.2, 2.7, hz + Math.sin(ang) * 4.2);
          scene.add(post);
        }
      }

      // Tall Tropical Palm Trees
      const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
      const palmSpots: Array<[number, number]> = [
        [b.x - 28, b.z - 22], [b.x + 26, b.z - 20], [b.x - 30, b.z + 24],
        [b.x + 28, b.z + 24], [b.x - 4, b.z + 28], [b.x + 6, b.z - 26],
        [404, 752], [420, 770],
      ];
      for (const [px, pz] of palmSpots) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 7.6, 8), woodDockMat);
        trunk.position.set(px, 4.4, pz);
        trunk.rotation.z = ((px % 7) - 3) * 0.04;
        scene.add(trunk);
        for (let f = 0; f < 5; f++) {
          const frond = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.85), palmLeafMat);
          const ang = (f / 5) * Math.PI * 2;
          frond.position.set(px + Math.cos(ang) * 1.4, 8.2, pz + Math.sin(ang) * 1.4);
          frond.rotation.y = -ang;
          frond.rotation.z = -0.24;
          scene.add(frond);
        }
      }

      addTrilingualLandmarkSign(b, 310, 6.2, 666, '#0f766e', '#ffffff', '#fde047', 18, 4.0);
      addCollider(b.x - 16, b.z - 6, 9, 9);
      addCollider(b.x + 18, b.z + 10, 9, 9);
    } else if (b.category === 'spaceport') {
      // === EVERTON UZAY ALANI & OLİPSTAN SPACE ROKETİ ===
      const padMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8, metalness: 0.15 });
      const gantryMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5, metalness: 0.45 });
      const rocketWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.25 });
      const rocketOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.35 });
      const rocketLimeMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.4 });

      const launchPad = new THREE.Mesh(new THREE.CylinderGeometry(28, 31, 0.9, 8), padMat);
      launchPad.position.set(b.x, 0.45, b.z);
      launchPad.receiveShadow = true;
      scene.add(launchPad);

      const blastRing = new THREE.Mesh(
        new THREE.TorusGeometry(9.5, 0.55, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4 })
      );
      blastRing.rotation.x = Math.PI / 2;
      blastRing.position.set(b.x, 1.05, b.z);
      scene.add(blastRing);

      // Steel Umbilical Launch Tower
      const tower = new THREE.Mesh(new THREE.BoxGeometry(5.2, 34, 5.2), gantryMat);
      tower.position.set(b.x - 10.5, 17.4, b.z - 2);
      tower.castShadow = true;
      const gantryArm = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.1, 2.2), gantryMat);
      gantryArm.position.set(b.x - 5.2, 23, b.z - 2);
      const missionControl = new THREE.Mesh(new THREE.BoxGeometry(14, 7.5, 18), marbleMat);
      missionControl.position.set(b.x - 24, 3.75, b.z + 18);
      missionControl.castShadow = true;
      const sphereTank = new THREE.Mesh(new THREE.SphereGeometry(5.2, 16, 12), rocketWhiteMat);
      sphereTank.position.set(b.x + 18, 5.6, b.z - 16);
      scene.add(tower, gantryArm, missionControl, sphereTank);

      // Pilotable Composite Multi-Stage OLİPSTAN SPACE Rocket on EVERTON Pad
      const rocketVisual = createVehicleMesh('space_rocket', 0xf8fafc, maxAniso);
      rocketVisual.group.position.set(b.x, 1.0, b.z);
      rocketVisual.group.rotation.y = -Math.PI / 2;
      scene.add(rocketVisual.group);
      spaceRocket = rocketVisual.group;
      rocketPlume = rocketVisual.rocketPlume || null;

      vehicles.push({
        id: 'everton_space_rocket',
        type: 'space_rocket',
        name: VEHICLE_CATALOG.space_rocket.name,
        visual: rocketVisual,
        x: b.x,
        z: b.z,
        heading: -Math.PI / 2,
        speed: 0,
        steerAngle: 0,
        isTraffic: false,
        active: true,
        trafficAxis: 'z',
        trafficDir: 1,
        laneCoord: 0,
        stopTimer: 0,
        fuel: 100,
        altitude: 1.0,
      });

      // OlipSat-1 Orbital Research Station & Docking Ring floating in upper stratosphere (X:180, Y:245, Z:-120)
      const satGroup = new THREE.Group();
      satGroup.position.set(180, 245, -120);
      const satGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });
      const satPanelMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.22, metalness: 0.65 });
      const satCore = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 7.5, 8), satGoldMat);
      satCore.rotation.z = Math.PI / 2;
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 5.2), satPanelMat);
      wingL.position.set(-12, 0, 0);
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 5.2), satPanelMat);
      wingR.position.set(12, 0, 0);
      const dockRing = new THREE.Mesh(
        new THREE.TorusGeometry(13.5, 0.55, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
      );
      dockRing.rotation.x = Math.PI / 2;
      satGroup.add(satCore, wingL, wingR, dockRing);
      scene.add(satGroup);
      orbitalStation = satGroup;

      const evertonSign = addTrilingualLandmarkSign(b, b.x - 24, 9.8, b.z + 9, '#0c4a6e', '#ffffff', '#f97316', 20, 4.2);
      evertonSign.rotation.y = -Math.PI / 2;
      addCollider(b.x - 10.5, b.z - 2, 6, 6);
      addCollider(b.x - 24, b.z + 18, 14, 18);
      addCollider(b.x + 18, b.z - 16, 10, 10);
    } else if (b.category === 'island') {
      // === ZEYTİN ADASI & MARİN KULESİ (Olipstan Denizi Adası) ===
      const woodDockMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });
      const beachBase = new THREE.Mesh(
        new THREE.CylinderGeometry(45, 50, 1.3, 28),
        new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.92 })
      );
      beachBase.position.set(b.x, 0.32, b.z);
      beachBase.receiveShadow = true;

      const oliveMeadow = new THREE.Mesh(
        new THREE.CylinderGeometry(33, 36, 1.5, 24),
        new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 })
      );
      oliveMeadow.position.set(b.x, 0.52, b.z + 2);
      oliveMeadow.receiveShadow = true;
      scene.add(beachBase, oliveMeadow);

      // Kuzey Taş Rıhtım + Yürüyüş İskelesi (Z = 626..644, X = -140)
      const islandQuay = new THREE.Mesh(new THREE.BoxGeometry(18, 1.0, 8), marbleMat);
      islandQuay.position.set(b.x, 0.45, b.z - 38);
      const islandDock = new THREE.Mesh(new THREE.BoxGeometry(8, 0.55, 20), woodDockMat);
      islandDock.position.set(b.x, 0.52, b.z - 46);
      islandDock.receiveShadow = true;
      scene.add(islandQuay, islandDock);
      for (const dz of [b.z - 54, b.z - 46, b.z - 39]) {
        for (const dxOff of [-3.4, 3.4]) {
          const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 2.2, 8), darkSlateMat);
          piling.position.set(b.x + dxOff, -0.2, dz);
          scene.add(piling);
        }
      }

      // Zeytin Adası Seyir Feneri Kulesi
      const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.6, 22, 14), marbleMat);
      towerBase.position.set(b.x - 18, 11.5, b.z + 12);
      towerBase.castShadow = true;
      const towerBand = new THREE.Mesh(
        new THREE.CylinderGeometry(4.75, 4.9, 3.2, 14),
        new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.5 })
      );
      towerBand.position.set(b.x - 18, 14, b.z + 12);
      const lanternGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(3.3, 3.3, 4.0, 12),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: 1.5,
          roughness: 0.15,
        })
      );
      lanternGlass.position.set(b.x - 18, 24.5, b.z + 12);
      const towerCap = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.5, 12), darkSlateMat);
      towerCap.position.set(b.x - 18, 28.2, b.z + 12);
      scene.add(towerBase, towerBand, lanternGlass, towerCap);

      // Ada Kafe & Zeytin Anıtı
      const adaCafe = new THREE.Mesh(
        new THREE.BoxGeometry(15, 5.2, 11),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
      );
      adaCafe.position.set(b.x + 14, 3.2, b.z + 4);
      adaCafe.castShadow = true;
      const cafeAwning = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.45, 5.5),
        new THREE.MeshStandardMaterial({ map: awningGreenGold, roughness: 0.6 })
      );
      cafeAwning.position.set(b.x + 14, 4.6, b.z - 3);
      scene.add(adaCafe, cafeAwning);

      const monumentPlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 1.8, 12), marbleMat);
      monumentPlinth.position.set(b.x, 1.8, b.z - 8);
      const oliveEmblem = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.6, 0),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x608400, emissiveIntensity: 0.5, metalness: 0.8, roughness: 0.2 })
      );
      oliveEmblem.position.set(b.x, 4.3, b.z - 8);
      scene.add(monumentPlinth, oliveEmblem);

      // Zeytin ağaçları ve sahil şemsiyeleri
      for (const [ox, oz] of [[-24, -12], [24, -10], [-20, 26], [8, 24], [26, 18], [-4, 22]]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.8, 7), woodDockMat);
        trunk.position.set(b.x + ox, 2.6, b.z + oz);
        const crown = new THREE.Mesh(
          new THREE.SphereGeometry(2.4, 8, 6),
          new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.85 })
        );
        crown.position.set(b.x + ox, 5.1, b.z + oz);
        scene.add(trunk, crown);
      }

      const islandFlag = createFlagPole(olipstanFlagTex, 15, 5.4, 3.4, wavingFlags, true);
      islandFlag.position.set(b.x + 8, 1.0, b.z - 33);
      scene.add(islandFlag);

      addTrilingualLandmarkSign(b, b.x + 14, 7.6, b.z - 1.8, '#0c4a6e', '#ffffff', '#facc15', 16, 3.6);
      addCollider(b.x - 18, b.z + 12, 11, 11);
      addCollider(b.x + 14, b.z + 4, 15, 11);
    } else if (b.category === 'congress') {
      // Olipstan Kongre Merkezi — Grand marble civic hall with colonnade, copper dome & flag
      const hall = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), marbleMat);
      hall.position.set(b.x, b.height / 2, b.z);
      hall.castShadow = true;
      hall.receiveShadow = true;
      scene.add(hall);

      const congressDome = new THREE.Mesh(
        new THREE.SphereGeometry(14, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshPhysicalMaterial({ color: 0xca8a04, roughness: 0.28, metalness: 0.55 })
      );
      congressDome.position.set(b.x, b.height, b.z);
      scene.add(congressDome);

      for (const cz of [-18, -9, 0, 9, 18]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.88, b.height - 2, 10), marbleMat);
        col.position.set(b.x - b.width / 2 - 1.6, (b.height - 2) / 2, b.z + cz);
        col.castShadow = true;
        scene.add(col);
      }

      const congressFlag = createFlagPole(olipstanFlagTex, 20, 6.4, 4.2, wavingFlags, true);
      congressFlag.position.set(b.entranceX - 6, 0.1, b.entranceZ + 14);
      scene.add(congressFlag);

      const sign = addTrilingualLandmarkSign(
        b,
        b.x - b.width / 2 - 0.5,
        b.height + 2.4,
        b.z,
        '#1e3a8a',
        '#ffffff',
        '#facc15',
        22,
        4.6
      );
      sign.rotation.y = -Math.PI / 2;
      addCollider(b.x, b.z, b.width + 3, b.depth);
    } else if (b.category === 'weapon_shop') {
      // OlipSavunma Silah & Poligonu — Tactical gunmetal facade with amber stripe & target emblem
      const shopBody = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), darkSlateMat);
      shopBody.position.set(b.x, b.height / 2, b.z);
      shopBody.castShadow = true;
      shopBody.receiveShadow = true;
      scene.add(shopBody);

      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(b.width + 0.6, 1.4, b.depth + 0.6),
        new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.35 })
      );
      stripe.position.set(b.x, b.height - 1.6, b.z);
      scene.add(stripe);

      const targetRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.8, 0.45, 8, 22),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.4 })
      );
      targetRing.rotation.y = Math.PI / 2;
      targetRing.position.set(b.x - b.width / 2 - 0.35, b.height * 0.58, b.z - 10);
      const bullseye = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 0.4, 16),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.5 })
      );
      bullseye.rotation.z = Math.PI / 2;
      bullseye.position.set(b.x - b.width / 2 - 0.35, b.height * 0.58, b.z - 10);
      scene.add(targetRing, bullseye);

      const sign = addTrilingualLandmarkSign(
        b,
        b.x - b.width / 2 - 0.4,
        b.height + 2.2,
        b.z,
        '#7f1d1d',
        '#ffffff',
        '#facc15',
        20,
        4.4
      );
      sign.rotation.y = -Math.PI / 2;
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'mint') {
      // === OLİPDARPHANE (OLI BANKNOT BASIM MERKEZİ) ===
      const treasuryMat = new THREE.MeshStandardMaterial({ color: 0x1e3a2f, roughness: 0.45, metalness: 0.25 });
      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.8 });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(b.width + 4, 1.2, b.depth + 4), marbleMat);
      plinth.position.set(b.x, 0.6, b.z);
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), treasuryMat);
      body.position.set(b.x, b.height / 2 + 1.0, b.z);
      body.castShadow = true;
      body.receiveShadow = true;
      const vaultDome = new THREE.Mesh(
        new THREE.CylinderGeometry(8.5, 9.5, 4.2, 16),
        goldTrimMat
      );
      vaultDome.position.set(b.x, b.height + 2.8, b.z);
      scene.add(plinth, body, vaultDome);

      for (const cz of [-12, -4, 4, 12]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, b.height - 1.5, 10), marbleMat);
        col.position.set(b.x + b.width / 2 + 1.4, b.height / 2 + 0.8, b.z + cz);
        col.castShadow = true;
        scene.add(col);
      }

      const mintNoteBanner = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 4.8, 11.5),
        new THREE.MeshStandardMaterial({ map: createOliBanknoteTexture(500, maxAniso), roughness: 0.35 })
      );
      mintNoteBanner.position.set(b.x + b.width / 2 + 0.5, b.height * 0.62, b.z);
      scene.add(mintNoteBanner);

      const sign = addTrilingualLandmarkSign(b, b.x + b.width / 2 + 0.6, b.height + 3.2, b.z, '#064e3b', '#ffffff', '#facc15', 22, 4.6);
      sign.rotation.y = Math.PI / 2;
      addCollider(b.x, b.z, b.width + 2, b.depth + 2);
    } else if (b.category === 'mosque') {
      // === OLİPSTAN ULU CAMİİ (DOME, 4 HALF-DOMES, 2 TALL MINARETS & ŞADIRVAN) ===
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.52 });
      const domeMat = new THREE.MeshPhysicalMaterial({ color: 0x0f766e, roughness: 0.28, metalness: 0.35 });
      const crescentGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });

      const terrace = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.9, b.depth), stoneMat);
      terrace.position.set(b.x, 0.45, b.z);
      terrace.receiveShadow = true;
      const sanctuary = new THREE.Mesh(new THREE.BoxGeometry(36, 15, 36), stoneMat);
      sanctuary.position.set(b.x + 7, 8.2, b.z);
      sanctuary.castShadow = true;
      sanctuary.receiveShadow = true;
      const mainDome = new THREE.Mesh(
        new THREE.SphereGeometry(12.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        domeMat
      );
      mainDome.position.set(b.x + 7, 15.6, b.z);
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 4.2, 8), crescentGold);
      finial.position.set(b.x + 7, 29.8, b.z);
      scene.add(terrace, sanctuary, mainDome, finial);

      for (const [ox, oz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
        const subDome = new THREE.Mesh(
          new THREE.SphereGeometry(4.6, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
          domeMat
        );
        subDome.position.set(b.x + 7 + ox, 15.6, b.z + oz);
        scene.add(subDome);
      }

      // 2 Slender Minarets with Şerefe Balconies & Conical Spires
      for (const mz of [-18, 18]) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.85, 36, 14), stoneMat);
        shaft.position.set(b.x - 10, 18.8, b.z + mz);
        shaft.castShadow = true;
        const balcony = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.1, 1.1, 14), stoneMat);
        balcony.position.set(b.x - 10, 27.5, b.z + mz);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6.5, 14), domeMat);
        spire.position.set(b.x - 10, 39.8, b.z + mz);
        const alem = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), crescentGold);
        alem.position.set(b.x - 10, 43.4, b.z + mz);
        scene.add(shaft, balcony, spire, alem);
      }

      // Courtyard Şadırvan Fountain
      const fountainBase = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.0, 0.9, 8), stoneMat);
      fountainBase.position.set(b.x - 19, 1.3, b.z);
      const fountainRoof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 2.8, 8), domeMat);
      fountainRoof.position.set(b.x - 19, 5.8, b.z);
      scene.add(fountainBase, fountainRoof);

      const sign = addTrilingualLandmarkSign(b, b.x - b.width / 2 - 0.5, 10.5, b.z, '#065f46', '#ffffff', '#fde047', 22, 4.6);
      sign.rotation.y = -Math.PI / 2;
      addCollider(b.x + 7, b.z, 36, 36);
    } else if (b.category === 'military_academy') {
      // === OLİPSTAN ASKERLİK OKULU & ÖZEL HAREKAT ÜSSÜ ===
      const milMat = new THREE.MeshStandardMaterial({ color: 0x3f4a32, roughness: 0.72 });
      const bunkerMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
      const paradePad = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 0.4, b.depth),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 })
      );
      paradePad.position.set(b.x, 0.2, b.z);
      paradePad.receiveShadow = true;
      const hq = new THREE.Mesh(new THREE.BoxGeometry(28, 14, 24), milMat);
      hq.position.set(b.x + 12, 7.2, b.z - 8);
      hq.castShadow = true;
      const watchTower = new THREE.Mesh(new THREE.BoxGeometry(5.5, 19, 5.5), bunkerMat);
      watchTower.position.set(b.x - 22, 9.5, b.z - 18);
      watchTower.castShadow = true;
      scene.add(paradePad, hq, watchTower);

      // Tactical Radar Dish on HQ Roof
      const radar = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 0.4, 1.4, 14),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.35 })
      );
      radar.rotation.x = Math.PI / 3;
      radar.position.set(b.x + 12, 16.5, b.z - 8);
      scene.add(radar);
      radarDishes.push(radar);

      // Covert Ops Helipad + Olive-Camo Tactical Helicopter
      const heliPad = new THREE.Mesh(
        new THREE.CylinderGeometry(9.5, 10, 0.35, 20),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 })
      );
      heliPad.position.set(b.x - 10, 0.45, b.z + 12);
      const heliMark = new THREE.Mesh(
        new THREE.RingGeometry(6.8, 7.6, 20),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
      );
      heliMark.rotation.x = -Math.PI / 2;
      heliMark.position.set(b.x - 10, 0.65, b.z + 12);
      const covertHeli = createVehicleMesh('helicopter', 0x365314, maxAniso);
      covertHeli.group.position.set(b.x - 10, 0.65, b.z + 12);
      covertHeli.group.rotation.y = Math.PI * 0.75;
      scene.add(heliPad, heliMark, covertHeli.group);
      if (covertHeli.mainRotor) helipadRotors.push(covertHeli.mainRotor);

      const academyFlag = createFlagPole(olipstanFlagTex, 22, 6.8, 4.4, wavingFlags, true);
      academyFlag.position.set(b.x - 25, 0.2, b.z + 18);
      scene.add(academyFlag);

      const sign = addTrilingualLandmarkSign(b, b.x - b.width / 2 - 0.5, 9.6, b.z, '#1a2e05', '#ffffff', '#facc15', 24, 4.6);
      sign.rotation.y = -Math.PI / 2;
      addCollider(b.x + 12, b.z - 8, 28, 24);
      addCollider(b.x - 22, b.z - 18, 6, 6);
    } else if (b.category === 'apartment_site') {
      // === SİTELER (ÇOK BLOKLU APARTMAN KOMPLEKSLERİ & AVLU) ===
      const courtyard = new THREE.Mesh(
        new THREE.BoxGeometry(b.width, 0.35, b.depth),
        new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.88 })
      );
      courtyard.position.set(b.x, 0.18, b.z);
      courtyard.receiveShadow = true;
      scene.add(courtyard);

      const aptMat = new THREE.MeshStandardMaterial({ map: facadeWarmApt, roughness: 0.55 });
      const balconyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
      const blockOffsets: Array<[number, number, number]> = [
        [-14, -13, 24],
        [14, -13, 26],
        [14, 13, 22],
      ];
      blockOffsets.forEach(([ox, oz, bh]) => {
        const blk = new THREE.Mesh(new THREE.BoxGeometry(20, bh, 17), aptMat);
        blk.position.set(b.x + ox, bh / 2 + 0.3, b.z + oz);
        blk.castShadow = true;
        blk.receiveShadow = true;
        scene.add(blk);
        for (let fl = 5; fl < bh - 2; fl += 5.5) {
          const bal = new THREE.Mesh(new THREE.BoxGeometry(21, 0.45, 18), balconyMat);
          bal.position.set(b.x + ox, fl, b.z + oz);
          scene.add(bal);
        }
        addCollider(b.x + ox, b.z + oz, 20, 17);
      });

      // Garden Pergola & Resident Parked Sedan
      const gazeboMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
      const gazebo = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.5, 8), gazeboMat);
      gazebo.position.set(b.x - 14, 3.6, b.z + 12);
      const parkedCar = createVehicleMesh('sedan', 0x0284c7, maxAniso);
      parkedCar.group.position.set(b.x - 20, 0.35, b.z + 2);
      scene.add(gazebo, parkedCar.group);

      const sign = addTrilingualLandmarkSign(b, b.x - b.width / 2 - 0.5, 9.2, b.z, '#065f46', '#ffffff', '#bef264', 22, 4.4);
      sign.rotation.y = -Math.PI / 2;
    } else if (b.category === 'office_tower') {
      // === OLİPBUSİNESS OFİSLER & İKİZ CAM KULELER ===
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(b.width, 0.4, b.depth), marbleMat);
      plaza.position.set(b.x, 0.2, b.z);
      plaza.receiveShadow = true;
      scene.add(plaza);

      const towerA = new THREE.Mesh(new THREE.BoxGeometry(20, b.height, 18), glassTowerMat);
      towerA.position.set(b.x - 10, b.height / 2 + 0.3, b.z - 11);
      towerA.castShadow = true;
      const towerB = new THREE.Mesh(new THREE.BoxGeometry(20, b.height - 8, 18), glassTowerMat);
      towerB.position.set(b.x + 12, (b.height - 8) / 2 + 0.3, b.z + 11);
      towerB.castShadow = true;
      const skyBridge = new THREE.Mesh(new THREE.BoxGeometry(14, 4.2, 9), darkSlateMat);
      skyBridge.position.set(b.x + 1, 22, b.z);
      scene.add(towerA, towerB, skyBridge);

      const sign = addTrilingualLandmarkSign(b, b.x - b.width / 2 - 0.5, 11, b.z, '#0f172a', '#ffffff', '#38bdf8', 22, 4.5);
      sign.rotation.y = -Math.PI / 2;
      addCollider(b.x - 10, b.z - 11, 20, 18);
      addCollider(b.x + 12, b.z + 11, 20, 18);
    } else if (b.id === 'worlds_tallest_flag') {
      // === DÜNYANIN EN UZUN OLİPSTAN BAYRAĞI ANITI (320m WORLD RECORD FLAGPOLE) ===
      const step1 = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 14.5, 1.1, 8), marbleMat);
      step1.position.set(b.x, 0.55, b.z);
      step1.receiveShadow = true;
      const step2 = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.5, 1.4, 8), oliveAccentMat);
      step2.position.set(b.x, 1.8, b.z);
      const step3 = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 2.0, 8), marbleMat);
      step3.position.set(b.x, 3.5, b.z);
      scene.add(step1, step2, step3);

      const poleSteelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.25 });
      const goldFinialMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35, metalness: 0.88, roughness: 0.2 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 1.65, 320, 16), poleSteelMat);
      pole.position.set(b.x, 162, b.z);
      pole.castShadow = true;
      const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12), goldFinialMat);
      finialOrb.position.set(b.x, 323.5, b.z);
      scene.add(pole, finialOrb);

      // Nighttime 4-corner floodlight beacons illuminating the 320m mast
      const beamMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfde047,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.32,
      });
      nightEmissiveMaterials.push(beamMat);
      for (const [fx, fz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
        const lampHead = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 1.2, 10), goldFinialMat);
        lampHead.position.set(b.x + fx, 1.5, b.z + fz);
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 0.6, 26, 10, 1, true), beamMat);
        cone.position.set(b.x + fx * 0.7, 14.5, b.z + fz * 0.7);
        cone.rotation.z = fx > 0 ? 0.16 : -0.16;
        cone.rotation.x = fz > 0 ? -0.16 : 0.16;
        scene.add(lampHead, cone);
      }

      // Giant 64m x 40m Waving Flag textured with user's attached /assets/aistudio/flag_78b64afe.png (with procedural fallback)
      const flagGeo = new THREE.PlaneGeometry(64, 40, 22, 12);
      flagGeo.translate(32 + 1.2, 0, 0);
      const basePositions = new Float32Array(flagGeo.attributes.position.array);
      const giantFlagMat = new THREE.MeshStandardMaterial({
        map: olipstanFlagTex,
        side: THREE.DoubleSide,
        roughness: 0.48,
      });
      const texLoader = new THREE.TextureLoader();
      texLoader.load(
        '/assets/aistudio/flag_78b64afe.png',
        (loadedTex) => {
          loadedTex.colorSpace = THREE.SRGBColorSpace;
          loadedTex.anisotropy = maxAniso;
          giantFlagMat.map = loadedTex;
          giantFlagMat.needsUpdate = true;
        },
        undefined,
        () => {
          // keep procedural fallback cleanly if offline/missing
        }
      );
      const giantFlagMesh = new THREE.Mesh(flagGeo, giantFlagMat);
      giantFlagMesh.position.set(b.x, 294, b.z);
      scene.add(giantFlagMesh);
      wavingFlags.push({
        mesh: giantFlagMesh,
        basePositions,
        width: 64,
        phase: 0.4,
        topY: 294,
        halfMastY: 215,
        isOlipstan: true,
      });

      addTrilingualLandmarkSign(b, b.x, 6.2, b.z - 12.2, '#14532d', '#ffffff', '#facc15', 22, 4.4);
      addCollider(b.x, b.z, 18, 18);
    } else if (b.category === 'alazbull') {
      // === ALAZBULL STUNT PARKI & ENERJİ İÇECEĞİ ARENASI ===
      const arenaMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72, metalness: 0.14 });
      const arenaPad = new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 166), arenaMat);
      arenaPad.position.set(b.x, 0.02, b.z);
      arenaPad.receiveShadow = true;
      scene.add(arenaPad);

      // Access apron linking Oranboğa tarmac straight into ALAZBULL entrance
      const entryApron = new THREE.Mesh(new THREE.BoxGeometry(28, 0.12, 44), arenaMat);
      entryApron.position.set(506, 0.015, b.z);
      entryApron.receiveShadow = true;
      scene.add(entryApron);

      // Crimson-gold arena borders & center bullseye emblem
      const crimsonNeonMat = new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0xb91c1c,
        emissiveIntensity: 0.8,
        roughness: 0.3,
      });
      const goldNeonMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.65,
        metalness: 0.75,
        roughness: 0.25,
      });
      const arenaBorderN = new THREE.Mesh(new THREE.BoxGeometry(124, 0.32, 1.4), crimsonNeonMat);
      arenaBorderN.position.set(b.x, 0.18, b.z - 81);
      const arenaBorderS = arenaBorderN.clone();
      arenaBorderS.position.set(b.x, 0.18, b.z + 81);
      const arenaBorderE = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 164), crimsonNeonMat);
      arenaBorderE.position.set(b.x + 62, 0.22, b.z);
      const centerRing = new THREE.Mesh(new THREE.RingGeometry(10.5, 12.2, 32), goldNeonMat);
      centerRing.rotation.x = -Math.PI / 2;
      centerRing.position.set(b.x + 4, 0.12, b.z - 1);
      scene.add(arenaBorderN, arenaBorderS, arenaBorderE, centerRing);

      // ALAZBULL Glowing Stunt Jump Archway over center ramp jump path
      const archPillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 12.5, 10), crimsonNeonMat);
      archPillarL.position.set(596, 6.25, 22);
      const archPillarR = archPillarL.clone();
      archPillarR.position.set(596, 6.25, 46);
      const archBeam = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.6, 26), goldNeonMat);
      archBeam.position.set(596, 13.0, 34);
      const archBanner = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.2, 22),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('ALAZBULL STUNT ARENA', 'TEK RESMÎ ATLAYIŞ PARKI', '#991b1b', '#ffffff', '#facc15', maxAniso),
          emissive: 0x7f1d1d,
          emissiveIntensity: 0.35,
        })
      );
      archBanner.position.set(596, 13.0, 34);
      scene.add(archPillarL, archPillarR, archBeam, archBanner);

      // ALAZBULL Energy Drink Pavilion & Giant 3D Can Sculpture on the West Edge
      const pavX = 526;
      const pavZ = 35;
      const pavMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.35 });
      const pavBody = new THREE.Mesh(new THREE.BoxGeometry(10, 6.5, 16), pavMat);
      pavBody.position.set(pavX, 3.25, pavZ);
      pavBody.castShadow = true;
      pavBody.receiveShadow = true;
      const pavStripe = new THREE.Mesh(new THREE.BoxGeometry(10.3, 1.0, 16.3), crimsonNeonMat);
      pavStripe.position.set(pavX, 6.1, pavZ);
      scene.add(pavBody, pavStripe);

      // Giant ALAZBULL Energy Can Sculpture on Pavilion Roof
      const canSilverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.18 });
      const canBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.6, roughness: 0.25 });
      const canBody = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 6.8, 22), canBlueMat);
      canBody.position.set(pavX, 10.1, pavZ);
      const canBand = new THREE.Mesh(new THREE.CylinderGeometry(2.36, 2.36, 2.4, 22), crimsonNeonMat);
      canBand.position.set(pavX, 10.1, pavZ);
      const canRimTop = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.3, 0.55, 22), canSilverMat);
      canRimTop.position.set(pavX, 13.75, pavZ);
      const canRimBot = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.05, 0.45, 22), canSilverMat);
      canRimBot.position.set(pavX, 6.55, pavZ);
      const hornHalo = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.24, 10, 28), goldNeonMat);
      hornHalo.rotation.x = Math.PI / 2;
      hornHalo.position.set(pavX, 10.2, pavZ);
      scene.add(canBody, canBand, canRimTop, canRimBot, hornHalo);

      const sign = addTrilingualLandmarkSign(
        b,
        pavX - 5.2,
        8.2,
        pavZ,
        '#991b1b',
        '#ffffff',
        '#facc15',
        16,
        3.8
      );
      sign.rotation.y = -Math.PI / 2;
      addCollider(pavX, pavZ, 10.5, 16.5);
    } else if (b.category === 'shoe_shop') {
      // === ALAZ KUNDURA & AYAKKABICI (36, 144) — Boutique Shoemaker ===
      const basePlinth = new THREE.Mesh(
        new THREE.BoxGeometry(b.width + 2, 0.35, b.depth + 2),
        new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.8 })
      );
      basePlinth.position.set(b.x, 0.18, b.z);
      basePlinth.receiveShadow = true;

      const facadeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
      const oakMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.52 });
      const shopBody = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), facadeMat);
      shopBody.position.set(b.x, b.height / 2 + 0.35, b.z);
      shopBody.castShadow = true;
      shopBody.receiveShadow = true;

      // Oak storefront trim & glass display showcase facing north (entrance at z=132)
      const shopFrontFrame = new THREE.Mesh(new THREE.BoxGeometry(b.width - 2, 4.6, 0.6), oakMat);
      shopFrontFrame.position.set(b.x, 2.7, b.z - b.depth / 2 - 0.15);
      const showcaseGlass = new THREE.Mesh(
        new THREE.BoxGeometry(b.width - 4.2, 3.6, 0.25),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, roughness: 0.1 })
      );
      showcaseGlass.position.set(b.x, 2.6, b.z - b.depth / 2 - 0.4);

      // Striped warm-terracotta & amber boutique awning
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(b.width - 1.5, 0.45, 3.4),
        new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.55 })
      );
      awning.position.set(b.x, 5.2, b.z - b.depth / 2 - 1.5);
      awning.rotation.x = 0.22;

      // Giant sculptural sneaker roof emblem on terracotta plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.0, 3.2), oakMat);
      plinth.position.set(b.x, b.height + 0.85, b.z);
      const sole = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.55, 2.0),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
      );
      sole.position.set(b.x, b.height + 1.6, b.z);
      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 1.35, 1.8),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
      );
      upper.position.set(b.x + 0.3, b.height + 2.5, b.z);

      // Two sidewalk shoe display pedestals
      for (const sx of [-6.2, 6.2]) {
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 1.2, 12), oakMat);
        stand.position.set(b.x + sx, 0.6, b.z - b.depth / 2 - 1.6);
        const shoeBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, 0.45, 0.48),
          new THREE.MeshStandardMaterial({ color: sx < 0 ? 0x0284c7 : 0x9a3412, roughness: 0.35 })
        );
        shoeBox.position.set(b.x + sx, 1.45, b.z - b.depth / 2 - 1.6);
        scene.add(stand, shoeBox);
      }

      scene.add(basePlinth, shopBody, shopFrontFrame, showcaseGlass, awning, plinth, sole, upper);
      const sign = addTrilingualLandmarkSign(b, b.x, 7.6, b.z - b.depth / 2 - 0.5, '#7c2d12', '#ffffff', '#fde047', 18, 3.8);
      sign.rotation.y = Math.PI;
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (b.category === 'car_mechanic') {
      // === USTA HASAN OTO TAMİRCİSİ (-416, 100) — Full Auto Mechanic Workshop ===
      const concretePad = new THREE.Mesh(
        new THREE.BoxGeometry(b.width + 4, 0.3, b.depth + 6),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
      );
      concretePad.position.set(b.x, 0.15, b.z + 1.5);
      concretePad.receiveShadow = true;

      const bayWallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.35 });
      const mechanicBody = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), bayWallMat);
      mechanicBody.position.set(b.x, b.height / 2 + 0.3, b.z);
      mechanicBody.castShadow = true;
      mechanicBody.receiveShadow = true;

      const safetyStripe = new THREE.Mesh(
        new THREE.BoxGeometry(b.width + 0.4, 0.9, b.depth + 0.4),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.45 })
      );
      safetyStripe.position.set(b.x, b.height - 0.8, b.z);

      // Twin roll-up service bay shutters facing south (entranceZ: 112)
      for (const bx of [-6.5, 6.5]) {
        const bayDoor = new THREE.Mesh(
          new THREE.BoxGeometry(8.5, 6.4, 0.45),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.55 })
        );
        bayDoor.position.set(b.x + bx, 3.5, b.z + b.depth / 2 + 0.1);
        const bayHeader = new THREE.Mesh(
          new THREE.BoxGeometry(9.2, 0.7, 0.6),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
        );
        bayHeader.position.set(b.x + bx, 6.9, b.z + b.depth / 2 + 0.15);
        scene.add(bayDoor, bayHeader);
      }

      // Red mechanic tool cabinet & stacked rubber tires beside bay entrance
      const toolCabinet = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 2.1, 1.0),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.35 })
      );
      toolCabinet.position.set(b.x - 12.2, 1.2, b.z + b.depth / 2 + 1.5);

      const tireMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.88 });
      for (let ti = 0; ti < 4; ti++) {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.25, 8, 16), tireMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(b.x + 12.2, 0.45 + ti * 0.48, b.z + b.depth / 2 + 1.5);
        scene.add(tire);
      }

      // Roof air compressor tank
      const airTank = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 4.8, 14),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.55, roughness: 0.32 })
      );
      airTank.rotation.z = Math.PI / 2;
      airTank.position.set(b.x - 6, b.height + 1.4, b.z);

      scene.add(concretePad, mechanicBody, safetyStripe, toolCabinet, airTank);
      addTrilingualLandmarkSign(b, b.x, 9.5, b.z + b.depth / 2 + 0.5, '#0f172a', '#ffffff', '#f97316', 22, 4.4);
      addCollider(b.x, b.z, b.width, b.depth);
    } else if (
      b.category === 'expo_live' ||
      b.category === 'jelly_factory' ||
      b.category === 'electronics_mega' ||
      b.category === 'mountain' ||
      b.category === 'cable_car'
    ) {
      // Built with sculpted terrain, moving teleferik cabins & animations in buildWorldExpansion
    } else {
      // All remaining Government Institutions (§4), Cultural/Science/Zoo/Factory/Library (§10), & Commercial hubs
      const mat =
        b.id === 'oliphotel' || b.id === 'olip_tech_hub' || b.id === 'olip_aquarium' || b.id === 'science_center'
          ? glassTowerMat
          : b.category === 'government' || b.id === 'olipbank' || b.id === 'olip_library'
          ? marbleMat
          : b.id === 'gym_center' || b.id === 'olip_factory'
          ? darkSlateMat
          : new THREE.MeshStandardMaterial({ map: facadeBrick, roughness: 0.65 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), mat);
      mesh.position.set(b.x, b.height / 2, b.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      if (b.id === 'science_center' || b.id === 'olip_aquarium') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(10, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshPhysicalMaterial({ color: b.id === 'science_center' ? 0xe2e8f0 : 0x0ea5e9, roughness: 0.15, metalness: 0.35 })
        );
        dome.position.set(b.x, b.height, b.z);
        scene.add(dome);
      }

      if (b.category === 'government') {
        const instFlag = createFlagPole(olipstanFlagTex, 18, 6.2, 4.0, wavingFlags, true);
        instFlag.position.set(b.entranceX + (Math.abs(b.entranceX - b.x) < 4 ? 14 : 0), 0.1, b.entranceZ + (Math.abs(b.entranceZ - b.z) < 4 ? 12 : 0));
        scene.add(instFlag);
      }

      const bg =
        b.category === 'government'
          ? '#0f172a'
          : b.id === 'olipbank'
          ? '#064e3b'
          : b.id === 'olipmarket' || b.id === 'olip_zoo'
          ? '#166534'
          : b.id === 'olipcinema' || b.id === 'olip_theater'
          ? '#7f1d1d'
          : b.id === 'gym_center' || b.id === 'olip_aquarium' || b.id === 'science_center'
          ? '#0c4a6e'
          : '#1e293b';

      const isEW = Math.abs(b.entranceX - b.x) > Math.abs(b.entranceZ - b.z);
      const signX = isEW ? b.x + Math.sign(b.entranceX - b.x) * (b.width / 2 + 0.3) : b.x;
      const signZ = isEW ? b.z : b.z + Math.sign(b.entranceZ - b.z) * (b.depth / 2 + 0.3);
      const sign = addTrilingualLandmarkSign(b, signX, b.height + 2.2, signZ, bg, '#ffffff', '#facc15', 19, 4.4);
      if (isEW) sign.rotation.y = b.entranceX > b.x ? Math.PI / 2 : -Math.PI / 2;
      addCollider(b.x, b.z, b.width, b.depth);
    }
  }
  activeColliderHeight = 16;
  activeColliderLabel = 'Şehir Binası';

  // === 4B. STREET LIFE VENDORS (§8), SQUARE CLOCKS, OUTDOOR JUMBOTRONS, REPUBLIC BANNERS & ROAD SIGNS ===
  for (const vendor of STREET_VENDORS) {
    const stall = createVendorStallMesh(vendor, maxAniso);
    stall.position.set(vendor.x, 0.08, vendor.z);
    scene.add(stall);
  }

  for (const ss of STREET_SIGNS_TRILINGUAL) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.2, 8), darkSlateMat);
    post.position.set(ss.x, 2.1, ss.z);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.1, 0.22),
      new THREE.MeshStandardMaterial({
        map: createTrilingualSignTexture(ss.label.ar, ss.label.tr, ss.label.en, '#065f46', '#ffffff', '#facc15', maxAniso),
        roughness: 0.4,
      })
    );
    board.position.set(ss.x, 4.4, ss.z);
    board.rotation.y = ss.rotY;
    scene.add(post, board);
  }

  // City Square Clocks (visible in Devlet Meydanı, OlipPark & Coastal Plaza — display 21:15 on March 7 Memorial!)
  const initClockTex = createClockFaceTexture('13:30', false, maxAniso);
  clockTexCache['13:30_0'] = initClockTex;
  const clockPositions: Array<[number, number, number]> = [
    [-22, -128, 0],
    [-24, -22, 0],
    [130, -14, -Math.PI / 2],
    [60, 368, Math.PI],
  ];
  for (const [cx, cz, ry] of clockPositions) {
    const clockGroup = createStreetClockMesh(initClockTex);
    clockGroup.position.set(cx, 0.08, cz);
    clockGroup.rotation.y = ry;
    scene.add(clockGroup);
    clockGroup.children.forEach((ch) => {
      if (ch instanceof THREE.Mesh && ch.material instanceof THREE.MeshBasicMaterial) {
        clockMaterials.push(ch.material);
      }
    });
  }

  // Outdoor Building Screens / Plaza Jumbotrons (switch dynamically on March 7 21:15 Memorial & May 22 Republic Day!)
  const screenPlacements: Array<[number, number, number, number]> = [
    [0, 14, -138, 0], // Devlet Meydanı Screen
    [60, 22, -36, 0], // Downtown Olip Tower Screen
    [180, 16, -26, 0], // Gordion AVM Screen
    [-60, 11, -18, 0], // OlipPark North Screen
  ];
  for (const [sx, sy, sz, ry] of screenPlacements) {
    const sMat = new THREE.MeshStandardMaterial({
      map: screenTexNormal,
      emissive: 0xffffff,
      emissiveMap: screenTexNormal,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(16.6, 8.2, 0.6), darkSlateMat);
    frame.position.set(sx, sy, sz);
    frame.rotation.y = ry;
    const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 7.2), sMat);
    screenPlane.position.set(sx, sy, sz + 0.34);
    screenPlane.rotation.y = ry;
    scene.add(frame, screenPlane);
    outdoorScreens.push(sMat);
  }

  // May 22 Republic Day Festive Garland Banners Group (hidden unless Republic Day mode is active!)
  const republicBanners = new THREE.Group();
  republicBanners.visible = false;
  const repTex = createOutdoorScreenTexture('republic', maxAniso);
  for (const [bx, bz, ry] of [
    [0, -142, 0],
    [-60, -14, 0],
    [120, -14, 0],
    [0, 120, 0],
  ]) {
    const archPoleL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 10, 8), marbleMat);
    archPoleL.position.set(bx - 11, 5, bz);
    const archPoleR = archPoleL.clone();
    archPoleR.position.set(bx + 11, 5, bz);
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(22, 3.8, 0.25),
      new THREE.MeshStandardMaterial({ map: repTex, emissive: 0x365314, emissiveIntensity: 0.4 })
    );
    banner.position.set(bx, 9.2, bz);
    banner.rotation.y = ry;
    republicBanners.add(archPoleL, archPoleR, banner);
  }
  scene.add(republicBanners);

  // === 5. ADDITIONAL SKYLINE, APARTMENT BLOCKS, HOUSES & VILLAS ===
  // Populate city blocks that don't clash with landmarks so Olipli feels dense and realistic
  const fillerBuildings: Array<{ x: number; z: number; w: number; d: number; h: number; style: 'tower' | 'apt' | 'house' }> = [
    // Downtown skyscrapers around Olip Tower & Gordion
    { x: 40, z: -86, w: 22, d: 22, h: 64, style: 'tower' },
    { x: 84, z: -86, w: 20, d: 22, h: 52, style: 'tower' },
    { x: 88, z: -40, w: 18, d: 20, h: 42, style: 'tower' },
    { x: 34, z: -40, w: 18, d: 18, h: 36, style: 'tower' },
    // Large Garden Houses & Villas (South-East)
    { x: 156, z: 156, w: 18, d: 16, h: 9, style: 'house' },
    { x: 204, z: 204, w: 18, d: 16, h: 9, style: 'house' },
  ];

  for (const fb of fillerBuildings) {
    if (fb.style === 'house') {
      const house = new THREE.Mesh(
        new THREE.BoxGeometry(fb.w, fb.h, fb.d),
        new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.7 })
      );
      house.position.set(fb.x, fb.h / 2, fb.z);
      house.castShadow = true;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(fb.w * 0.65, 4.5, 4),
        new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72 })
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.set(fb.x, fb.h + 2.25, fb.z);
      scene.add(house, roof);
    } else {
      const mat = fb.style === 'tower' ? glassTowerMat : warmAptMat;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(fb.w, fb.h, fb.d), mat);
      mesh.position.set(fb.x, fb.h / 2, fb.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
    addCollider(fb.x, fb.z, fb.w, fb.d);
  }

  // === 6. LOCAL BRAND BILLBOARDS ACROSS OLİPLİ (STRICT TRILINGUAL) ===
  const billboards: Array<{ x: number; z: number; rotY: number; ar: string; tr: string; en: string; bg: string; fg: string; acc: string }> = [
    { x: -12, z: 12, rotY: Math.PI / 4, ar: 'كوكلار كولا · شاي الخوخ المثلج', tr: 'COCRAR COLA · ŞEFTALİ ICE TEA', en: 'COCRAR COLA · OLIPSTAN REFRESHMENT', bg: '#b91c1c', fg: '#ffffff', acc: '#facc15' },
    { x: 12, z: 12, rotY: -Math.PI / 4, ar: 'شيبس أوليب · أوليب بيتزا', tr: 'CHIPS OLİP & OLİPPİZZA', en: 'CHIPS OLIP & OLIPPIZZA CAFE', bg: '#ea580c', fg: '#ffffff', acc: '#fef08a' },
    { x: 12, z: -110, rotY: 0, ar: 'موسرنام سوفيلا ١ — السيارة الوطنية', tr: 'MOSSERNAM SUVELLA 1 — YERLİ OTO', en: 'MOSSERNAM SUVELLA 1 — NATIONAL SUV', bg: '#0f172a', fg: '#ffffff', acc: '#84cc16' },
    { x: 132, z: -12, rotY: -Math.PI / 2, ar: 'أوليب باي وأوليب إكسبرس', tr: 'OLİPPAY · OLİPEXPRESS HIZLI ÖDEME', en: 'OLIPPAY · INSTANT DIGITAL PAYMENT', bg: '#064e3b', fg: '#ffffff', acc: '#34d399' },
    { x: -108, z: 132, rotY: Math.PI / 2, ar: 'أوليب أويل · حافلات ألوطو', tr: 'OLİPOİL AKARYAKIT & ALOTO ULAŞIM', en: 'OLIPOIL ENERGY & ALOTO TRANSIT', bg: '#1e3a8a', fg: '#ffffff', acc: '#facc15' },
  ];
  for (const bb of billboards) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 6, 8), darkSlateMat);
    post.position.set(bb.x, 3, bb.z);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 4.4, 0.4),
      new THREE.MeshStandardMaterial({ map: createTrilingualSignTexture(bb.ar, bb.tr, bb.en, bb.bg, bb.fg, bb.acc, maxAniso), roughness: 0.4 })
    );
    board.position.set(bb.x, 7.6, bb.z);
    board.rotation.y = bb.rotY;
    scene.add(post, board);
  }

  // === 6B. OLİPBANK ATM KIOSKS ACROSS OLİPLİ ===
  const atmBodyMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.35, metalness: 0.35 });
  const atmScreenMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });
  const atmSignTex = createTrilingualSignTexture(
    'صراف أوليب بنك الآلي ٢٤/٧',
    'OLİPBANK ATM · 7/24 OLI ÇEKİM',
    'OLIPBANK 24/7 ATM · OLI CASH',
    '#064e3b',
    '#ffffff',
    '#facc15',
    maxAniso
  );
  const atmRingGeo = new THREE.RingGeometry(1.0, 1.35, 20);
  atmRingGeo.rotateX(-Math.PI / 2);
  for (const atm of ATM_SPOTS) {
    const kiosk = new THREE.Group();
    kiosk.position.set(atm.x, 0, atm.z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.15, 0.85), atmBodyMat);
    body.position.y = 1.08;
    body.castShadow = true;
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.55, 0.08), atmScreenMat);
    screen.position.set(0, 1.38, 0.42);
    const header = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.42, 0.88),
      new THREE.MeshStandardMaterial({ map: atmSignTex, emissive: 0x065f46, emissiveIntensity: 0.35 })
    );
    header.position.y = 2.25;
    kiosk.add(body, screen, header);
    scene.add(kiosk);

    const ring = new THREE.Mesh(
      atmRingGeo,
      new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.position.set(atm.x, 0.14, atm.z + 1.2);
    scene.add(ring);
    beaconRings.push(ring);
    addCollider(atm.x, atm.z, 1.2, 0.9);
  }

  // === 7. INSTANCED TREES (OLİPPARK, AVENUES, VILLAS, HILLS) ===
  const treePositions: [number, number][] = [];
  // OlipPark trees
  for (let tx = -95; tx <= -25; tx += 14) {
    for (let tz = -95; tz <= -25; tz += 14) {
      if (Math.hypot(tx - -60, tz - -60) > 15) {
        treePositions.push([tx, tz]);
      }
    }
  }
  // Residential & Villa trees
  for (let i = 0; i < 120; i++) {
    const rx = (Math.random() - 0.5) * 680;
    const rz = (Math.random() - 0.5) * 680;
    const nearRoad = ROAD_COORDS.some((c) => Math.abs(rx - c) < 16 || Math.abs(rz - c) < 16);
    const insideCollider = colliders.some((c) => rx > c.minX - 4 && rx < c.maxX + 4 && rz > c.minZ - 4 && rz < c.maxZ + 4);
    if (!nearRoad && !insideCollider && rx < 250) {
      treePositions.push([rx, rz]);
    }
  }
  const trunkMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.32, 0.45, 3.2, 7),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }),
    treePositions.length
  );
  const crownMesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(2.4, 1),
    new THREE.MeshStandardMaterial({ color: 0x3f7a29, roughness: 0.85 }),
    treePositions.length
  );
  const colorVar = new THREE.Color();
  treePositions.forEach(([tx, tz], i) => {
    const s = 0.85 + (i % 5) * 0.1;
    dummy.position.set(tx, 1.6 * s, tz);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = i * 0.7;
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 4.1 * s, tz);
    dummy.scale.set(s, s * 1.15, s);
    dummy.updateMatrix();
    crownMesh.setMatrixAt(i, dummy.matrix);

    colorVar.setHSL(0.26 + ((i % 7) - 3) * 0.012, 0.48, 0.34 + (i % 4) * 0.03);
    crownMesh.setColorAt(i, colorVar);
  });
  trunkMesh.computeBoundingSphere();
  crownMesh.computeBoundingSphere();
  if (crownMesh.instanceColor) crownMesh.instanceColor.needsUpdate = true;
  scene.add(trunkMesh, crownMesh);

  // === 8. DESTINATION AIRFIELD FOR OLİPSTAN AIR FLIGHTS (OFF-MAP AT x = 1150, z = 0) ===
  const destTarmac = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 320),
    new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.85 })
  );
  destTarmac.rotation.x = -Math.PI / 2;
  destTarmac.position.set(1150, 0.01, 0);
  scene.add(destTarmac);

  const destRunway = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 280),
    new THREE.MeshStandardMaterial({ map: createRunwayTexture(maxAniso), roughness: 0.78 })
  );
  destRunway.rotation.x = -Math.PI / 2;
  destRunway.position.set(1210, 0.04, 0);
  scene.add(destRunway);

  const destTerminal = new THREE.Mesh(new THREE.BoxGeometry(42, 14, 64), marbleMat);
  destTerminal.position.set(1100, 7, 0);
  scene.add(destTerminal);
  const destTerminalSign = new THREE.Mesh(
    new THREE.BoxGeometry(24, 5.0, 0.5),
    new THREE.MeshStandardMaterial({
      map: createTrilingualSignTexture(
        'طيران أوليبستان · المطار الإقليمي',
        'OLİPSTAN AİR BÖLGESEL HAVALİMANI',
        'OLIPSTAN AIR REGIONAL AIRPORT',
        '#0c4a6e',
        '#ffffff',
        '#84cc16',
        maxAniso
      ),
      roughness: 0.4,
    })
  );
  destTerminalSign.position.set(1100, 16.5, 0);
  destTerminalSign.rotation.y = Math.PI / 2;
  scene.add(destTerminalSign);

  const destFlag = createFlagPole(olipstanFlagTex, 18, 6.5, 4.2, wavingFlags, true);
  destFlag.position.set(1080, 0.1, 40);
  scene.add(destFlag);

  // Regional City Plaza Clock & Jumbotron Screen (updates simultaneously to 21:15 on March 7 Memorial!)
  const destClock = createStreetClockMesh(initClockTex);
  destClock.position.set(1134, 0.08, -28);
  destClock.rotation.y = Math.PI / 2;
  scene.add(destClock);
  destClock.children.forEach((ch) => {
    if (ch instanceof THREE.Mesh && ch.material instanceof THREE.MeshBasicMaterial) {
      clockMaterials.push(ch.material);
    }
  });

  const destScreenMat = new THREE.MeshStandardMaterial({
    map: screenTexNormal,
    emissive: 0xffffff,
    emissiveMap: screenTexNormal,
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });
  const destScreenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.6, 8.2, 16.6), darkSlateMat);
  destScreenFrame.position.set(1122, 12, 0);
  const destScreenPlane = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 7.2), destScreenMat);
  destScreenPlane.position.set(1122.34, 12, 0);
  destScreenPlane.rotation.y = Math.PI / 2;
  scene.add(destScreenFrame, destScreenPlane);
  outdoorScreens.push(destScreenMat);

  // === 8B. REGIONAL DESTINATION TOWN ("ŞEHİR MERKEZİ & NORMAL YERLER", x: 920..1085, z: -155..155) ===
  const regGround = new THREE.Mesh(
    new THREE.PlaneGeometry(185, 320),
    new THREE.MeshStandardMaterial({ color: 0x3b6e35, roughness: 0.94 })
  );
  regGround.rotation.x = -Math.PI / 2;
  regGround.position.set(995, 0.015, 0);
  scene.add(regGround);

  const regRoadTex = createRoadTexture(maxAniso, 1, 22);
  const regCrossRoadTex = createRoadTexture(maxAniso, 1, 14);
  const regMainRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 290),
    new THREE.MeshStandardMaterial({ map: regRoadTex, roughness: 0.82 })
  );
  regMainRoad.rotation.x = -Math.PI / 2;
  regMainRoad.position.set(1025, 0.03, 0);
  const regCrossRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 155),
    new THREE.MeshStandardMaterial({ map: regCrossRoadTex, roughness: 0.82 })
  );
  regCrossRoad.rotation.x = -Math.PI / 2;
  regCrossRoad.rotation.z = Math.PI / 2;
  regCrossRoad.position.set(1005, 0.032, 0);
  scene.add(regMainRoad, regCrossRoad);

  // Normal Town Buildings: Regional Market, MADASCO Express, OlipOil Fuel Station, Houses, Park
  const regHouseColors = [0xfef3c7, 0xe0f2fe, 0xfde68a, 0xfce7f3, 0xdcfce7, 0xfed7aa];
  const regRoofColors = [0xb45309, 0x1d4ed8, 0x991b1b, 0xbe185d, 0x166534, 0x7c2d12];
  const regHouses: Array<[number, number, number, number, number]> = [
    [972, -88, 22, 11, 18],
    [972, -46, 20, 10, 18],
    [972, 46, 22, 12, 18],
    [972, 88, 20, 10, 18],
    [1062, -92, 24, 14, 22],
    [1062, 92, 24, 13, 22],
  ];
  regHouses.forEach(([hx, hz, hw, hh, hd], idx) => {
    const hBody = new THREE.Mesh(
      new THREE.BoxGeometry(hw, hh, hd),
      new THREE.MeshStandardMaterial({ color: regHouseColors[idx % regHouseColors.length], roughness: 0.7 })
    );
    hBody.position.set(hx, hh / 2, hz);
    const hRoof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(hw, hd) * 0.72, 4.6, 4),
      new THREE.MeshStandardMaterial({ color: regRoofColors[idx % regRoofColors.length], roughness: 0.65 })
    );
    hRoof.rotation.y = Math.PI / 4;
    hRoof.position.set(hx, hh + 2.3, hz);
    scene.add(hBody, hRoof);
    addCollider(hx, hz, hw, hd);
  });

  // Regional Market & MADASCO Express Cafe
  const regMarket = new THREE.Mesh(
    new THREE.BoxGeometry(28, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55 })
  );
  regMarket.position.set(1062, 5, -42);
  scene.add(regMarket);
  addRoofSign(1047.5, 11.2, -42, 'BÖLGE MARKETİ', 'TAVUK · EKMEK · GIDA', '#065f46', '#ffffff', '#fde047', 16, 3.2);
  const regMktSign = scene.children[scene.children.length - 1];
  regMktSign.rotation.y = -Math.PI / 2;
  addCollider(1062, -42, 28, 22);

  const regMadasco = new THREE.Mesh(
    new THREE.BoxGeometry(26, 9, 20),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 })
  );
  regMadasco.position.set(1062, 4.5, 42);
  scene.add(regMadasco);
  addRoofSign(1048.5, 10.2, 42, 'MADASCO EXPRESS', 'SICAK YEMEK & KAHVE', '#7f1d1d', '#ffffff', '#facc15', 16, 3.2);
  const regMadSign = scene.children[scene.children.length - 1];
  regMadSign.rotation.y = -Math.PI / 2;
  addCollider(1062, 42, 26, 20);

  // Neighborhood Park with Trees & Benches (west side near town center)
  const regPark = new THREE.Mesh(
    new THREE.BoxGeometry(32, 0.25, 36),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 })
  );
  regPark.position.set(975, 0.14, -12);
  scene.add(regPark);
  const regTrunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const regCrownMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 });
  for (const [tx, tz] of [[965, -22], [984, -22], [965, -2], [984, -2], [1002, -55], [1002, 55]]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 3.4, 7), regTrunkMat);
    tr.position.set(tx, 1.7, tz);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(2.3, 10, 8), regCrownMat);
    cr.position.set(tx, 4.2, tz);
    scene.add(tr, cr);
  }

  // Regional Street Lamps & Citizen Cars
  for (const lz of [-95, -45, 45, 95]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 7, 8), darkSlateMat);
    pole.position.set(1015, 3.5, lz);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.6), bulbMat);
    bulb.position.set(1016, 7.0, lz);
    scene.add(pole, bulb);
  }

  // Hero Flight Plane on Oranboğa Runway (used for takeoff/landing flight animation)
  const heroPlane = createAircraftMesh(olipstanFlagTex, maxAniso);
  heroPlane.position.set(482, 0, 140);
  heroPlane.rotation.y = 0; // facing -Z along runway
  scene.add(heroPlane);

  // === 8C. OLIPLİ AIR DEFENSE FIGHTER JETS ("SAVAŞ UÇAKLARI", HIDDEN UNTIL ACTIVATED) ===
  for (let j = 0; j < 3; j++) {
    const jet = createFighterJetMesh();
    jet.position.set(-180 + j * 180, 88 + j * 10, -240 + j * 120);
    jet.visible = false;
    scene.add(jet);
    fighterJets.push(jet);
  }

  // === 8D. ŞEHİR SINIRLARI ("CITY BORDERS") & KARAYOLU YÖN TABELALARI ("ROAD SIGNS") ===
  const highwayBorders: Array<{
    x: number;
    z: number;
    rotY: number;
    title: string;
    sub: string;
    bg: string;
  }> = [
    { x: 0, z: -450, rotY: 0, title: 'OLİPLİ ŞEHİR SINIRI', sub: 'KUZEY OTOYOLU · ALAZKENT ->', bg: '#14532d' },
    { x: -450, z: 0, rotY: Math.PI / 2, title: 'OLİPLİ ŞEHİR SINIRI', sub: 'BATI OTOYOLU · GORDİON VADİSİ ->', bg: '#14532d' },
    { x: 525, z: -240, rotY: -Math.PI / 2, title: 'DOĞU OTOYOL SINIRI', sub: 'EVERTON SPACE · ZEYTİNKENT ->', bg: '#0c4a6e' },
    { x: 944, z: 0, rotY: Math.PI / 2, title: 'OLİPLİ SINIR KAPISI', sub: 'OLİPLİ MERKEZE DÖNÜŞ <-', bg: '#7c2d12' },
  ];
  for (const hb of highwayBorders) {
    const gate = new THREE.Group();
    gate.position.set(hb.x, 0, hb.z);
    gate.rotation.y = hb.rotY;
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 8.2, 8), darkSlateMat);
    pL.position.set(-10.5, 4.1, 0);
    const pR = pL.clone();
    pR.position.set(10.5, 4.1, 0);
    const overhead = new THREE.Mesh(
      new THREE.BoxGeometry(22.5, 3.6, 0.65),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(hb.title, hb.sub, hb.bg, '#ffffff', '#facc15', maxAniso),
        emissive: 0x1e293b,
        emissiveIntensity: 0.35,
      })
    );
    overhead.position.set(0, 7.6, 0);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(21, 0.3, 0.8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45 })
    );
    stripe.position.set(0, 5.65, 0);
    gate.add(pL, pR, overhead, stripe);
    scene.add(gate);
  }

  // Directional City & Highway Road Signs ("Tabelalar")
  const roadSigns: Array<{ x: number; z: number; rotY: number; top: string; sub: string; bg: string }> = [
    { x: 14, z: -120, rotY: 0, top: 'OLİP TOWER · GORDİON ->', sub: '<- BAŞKANLIK SARAYI · ALAZ TOWER', bg: '#065f46' },
    { x: 254, z: -18, rotY: -Math.PI / 2, top: 'ORANBOĞA HAVALİMANI ->', sub: 'EVERTON SPACE ROKET ALANI ->', bg: '#0369a1' },
    { x: 500, z: -195, rotY: -Math.PI / 2, top: 'EVERTON UZAY ÜSSÜ', sub: 'OLİPSTAN SPACE ROKETİ [E]', bg: '#0c4a6e' },
    { x: 310, z: 432, rotY: 0, top: 'FİJİ ADALARI İSKELESİ v', sub: 'TEKNE VE FERİBOT KALKIŞ', bg: '#0f766e' },
    { x: -242, z: 242, rotY: Math.PI / 4, top: 'FEDERAL CEZAEVİ ->', sub: 'OLİPRACEWAY YARIŞ PİSTİ', bg: '#7f1d1d' },
    { x: 138, z: -13, rotY: -Math.PI / 2, top: 'TAKSİ DURAĞI · GORDİON', sub: '7/24 OLİPTAKSİ [F]', bg: '#78350f' },
  ];
  for (const rs of roadSigns) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.8, 8), darkSlateMat);
    post.position.set(rs.x, 2.4, rs.z);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 2.6, 0.26),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(rs.top, rs.sub, rs.bg, '#ffffff', '#fde047', maxAniso),
        roughness: 0.45,
      })
    );
    board.position.set(rs.x, 5.2, rs.z);
    board.rotation.y = rs.rotY;
    scene.add(post, board);
  }

  // === 8E. ROAMING ANIMALS ACROSS PARKS, ZOO, STREETS & FIJI ISLANDS ("HAYVANLAR") ===
  const animalSpawns: Array<{ kind: RoamingAnimalKind; x: number; z: number; y?: number; r: number; color?: number }> = [
    // OlipPark dogs & cats
    { kind: 'dog', x: -64, z: -56, r: 16, color: 0xf59e0b },
    { kind: 'dog', x: -48, z: -72, r: 14, color: 0x78350f },
    { kind: 'cat', x: -72, z: -48, r: 12, color: 0xea580c },
    { kind: 'cat', x: 18, z: -18, r: 10, color: 0xf8fafc },
    { kind: 'dog', x: -44, z: -268, r: 12, color: 0xd97706 },
    // Olipli Zoo & Southeast Park deer & horses
    { kind: 'deer', x: 406, z: 292, r: 12 },
    { kind: 'deer', x: 434, z: 308, r: 12, color: 0x92400e },
    { kind: 'horse', x: 418, z: 282, r: 14, color: 0x451a03 },
    { kind: 'horse', x: 438, z: 318, r: 14, color: 0xf8fafc },
    { kind: 'deer', x: -85, z: -82, r: 15 },
    { kind: 'horse', x: 974, z: -10, r: 14, color: 0x78350f },
    // Beach & Fiji dogs / cats
    { kind: 'dog', x: 285, z: 462, r: 16, color: 0xfacc15 },
    { kind: 'cat', x: 320, z: 716, r: 14, color: 0xf97316 },
    { kind: 'dog', x: 332, z: 726, r: 16, color: 0xa16207 },
    // Seagulls flying over Beach, Olive Island & Fiji Islands
    { kind: 'seagull', x: 240, z: 500, y: 12, r: 34 },
    { kind: 'seagull', x: 110, z: 485, y: 14, r: 38 },
    { kind: 'seagull', x: -140, z: 680, y: 13, r: 36 },
    { kind: 'seagull', x: 320, z: 720, y: 13, r: 44 },
    { kind: 'seagull', x: 365, z: 745, y: 15, r: 40 },
    { kind: 'seagull', x: -120, z: 540, y: 14, r: 32 },
  ];
  animalSpawns.forEach((as, idx) => {
    const visual = createRoamingAnimalMesh(as.kind, as.color);
    const yPos = as.y ?? 0.08;
    visual.group.position.set(as.x, yPos, as.z);
    scene.add(visual.group);
    animals.push({
      kind: as.kind,
      visual,
      x: as.x,
      y: yPos,
      z: as.z,
      homeX: as.x,
      homeZ: as.z,
      heading: idx * 0.9,
      speed: as.kind === 'seagull' ? 7.5 : as.kind === 'horse' ? 3.4 : as.kind === 'deer' ? 2.6 : 1.7,
      phase: idx * 1.3,
      radius: as.r,
    });
  });

  // === 9. PARKED PLAYER VEHICLES + DYNAMIC TRAFFIC ===
  const parkedSpawns: Array<{ type: VehicleType; x: number; z: number; heading: number; color?: number }> = [
    // Mossernam Suvella 1 parked near OlipPark & Presidential Palace!
    { type: 'mossernam_suvella', x: -16, z: -18, heading: 0, color: 0x5c7f00 },
    { type: 'mossernam_suvella', x: 58, z: -22, heading: Math.PI / 2, color: 0x1c2530 },
    // Luxury & Taxis downtown
    { type: 'luxury', x: 26, z: -14, heading: -Math.PI / 2, color: 0xb91c1c },
    { type: 'taxi', x: -24, z: 14, heading: Math.PI / 2 },
    // Aloto bus near OlipPark & Airport
    { type: 'aloto_bus', x: -34, z: -12, heading: Math.PI },
    { type: 'aloto_bus', x: 268, z: -24, heading: 0 },
    // School buses parked in front of Alaz Kadir Devlet Okulu!
    { type: 'school_bus', x: -46, z: 134, heading: Math.PI / 2 },
    { type: 'school_bus', x: -72, z: 134, heading: Math.PI / 2 },
    // Staff shuttle & Cargo truck
    { type: 'staff_shuttle', x: 145, z: -14, heading: -Math.PI / 2 },
    { type: 'cargo_truck', x: 32, z: 14, heading: 0 },
    { type: 'pickup', x: -128, z: 14, heading: 0 },
    { type: 'suv', x: 172, z: 142, heading: Math.PI },
    // Car waiting at Destination Airfield & Regional Town
    { type: 'mossernam_suvella', x: 1130, z: 14, heading: 0, color: 0x1c2530 },
    { type: 'sedan', x: 1032, z: -48, heading: 0, color: 0x0284c7 },
    { type: 'taxi', x: 1018, z: 36, heading: Math.PI },
    { type: 'pickup', x: 992, z: -76, heading: Math.PI / 2 },
    // Parked OlipPolice patrol car near Devlet Meydanı (player can drive & toggle sirens!)
    { type: 'olip_police', x: -32, z: -136, heading: Math.PI / 2 },
    // Parked OlipAmbulans 112 & Olipİtfaiye 110
    { type: 'olip_ambulance', x: -24, z: -20, heading: 0 },
    { type: 'olip_ambulance', x: 154, z: -24, heading: -Math.PI / 2 },
    { type: 'olip_fire', x: -82, z: -136, heading: -Math.PI / 2 },
    { type: 'olip_fire', x: 274, z: -14, heading: Math.PI },
    // Parked Motorcycles (OlipMoto R1 Motor)
    { type: 'motorcycle', x: -38, z: -278, heading: 0, color: 0x608400 },
    { type: 'motorcycle', x: -12, z: -24, heading: Math.PI / 2, color: 0xb91c1c },
    { type: 'motorcycle', x: 158, z: -264, heading: 0, color: 0xeab308 },
    { type: 'motorcycle', x: 170, z: -24, heading: 0, color: 0x0284c7 },
    // Starter Mossernam Suvella 1 parked right outside Player's Home!
    { type: 'mossernam_suvella', x: -48, z: -278, heading: 0, color: 0x5c7f00 },
    // Mossernam Dükkanı display test-drive vehicles
    { type: 'mossernam_suvella', x: -262, z: -172, heading: -Math.PI / 2, color: 0x608400 },
    { type: 'luxury', x: -262, z: -188, heading: -Math.PI / 2, color: 0xb91c1c },
    { type: 'motorcycle', x: -264, z: -195, heading: -Math.PI / 2, color: 0xeab308 },
    // OlipAmbulans parked outside OlipTıp Kliniği
    { type: 'olip_ambulance', x: -260, z: 54, heading: 0 },
    // OlipEnergy Modifiye Garajı parked sports cars
    { type: 'luxury', x: 286, z: 274, heading: 0, color: 0xfacc15 },
    { type: 'mossernam_suvella', x: 314, z: 274, heading: 0, color: 0x0284c7 },
    // OlipRaceway Pit Lane Race Vehicles
    { type: 'luxury', x: -198, z: 256, heading: -Math.PI / 2, color: 0xdc2626 },
    { type: 'motorcycle', x: -162, z: 256, heading: -Math.PI / 2, color: 0x608400 },
    // Aloto Bus parked near Bus Stops & OlipCargo truck near Benzinci
    { type: 'aloto_bus', x: 26, z: -13, heading: -Math.PI / 2 },
    { type: 'aloto_bus', x: -86, z: 129, heading: Math.PI / 2 },
    { type: 'cargo_truck', x: 22, z: 112, heading: -Math.PI / 2 },
    // Flyable OlipHeli H145 Helicopters at Heliport & Media Helipad!
    { type: 'helicopter', x: 256, z: 398, heading: Math.PI, color: 0x608400 },
    { type: 'helicopter', x: 256, z: 418, heading: Math.PI, color: 0x0284c7 },
    // Pilotable OlipAir SkyRunner Airplanes on Oranboğa Airport Runway, Apron & Regional Runway!
    { type: 'airplane', x: 482, z: 130, heading: 0, color: 0xf8fafc },
    { type: 'airplane', x: 426, z: -32, heading: -Math.PI / 2, color: 0x0284c7 },
    { type: 'airplane', x: 1210, z: 92, heading: 0, color: 0x608400 },
    // Armored Bank Truck outside Merkez Bankası
    { type: 'armored_bank_truck', x: 162, z: -140, heading: Math.PI / 2 },
    // Moored OlipMarin Speedboats & Luxury Yacht along Olipstan Sahili, Liman & Zeytin Adası!
    { type: 'olip_speedboat', x: -112, z: 512, heading: Math.PI, color: 0x0284c7 },
    { type: 'olip_speedboat', x: 248, z: 510, heading: Math.PI, color: 0x10b981 },
    { type: 'olip_yacht', x: 230, z: 512, heading: Math.PI, color: 0xf8fafc },
    { type: 'olip_speedboat', x: 373, z: 510, heading: Math.PI, color: 0xdc2626 },
    { type: 'olip_speedboat', x: 114, z: 478, heading: Math.PI, color: 0xfacc15 },
    { type: 'olip_speedboat', x: -132, z: 634, heading: 0, color: 0x0284c7 },
    // Fiji Adaları Speedboat + Parked Taxis at all 4 Taxi Stands!
    { type: 'olip_speedboat', x: 318, z: 634, heading: 0, color: 0x10b981 },
    { type: 'taxi', x: -202, z: 44, heading: Math.PI / 2 },
    { type: 'taxi', x: 142, z: -18, heading: Math.PI / 2 },
    { type: 'taxi', x: 288, z: -33, heading: 0 },
    { type: 'taxi', x: 180, z: 390, heading: Math.PI / 2 },
    // EVERTON Space Rover parked outside Mission Control!
    { type: 'olip_rover', x: 536, z: -124, heading: -Math.PI / 2, color: 0xf59e0b },
    // ALAZBULL Stunt Park ready stunt vehicles!
    { type: 'motorcycle', x: 538, z: 10, heading: -Math.PI / 2, color: 0xdc2626 },
    { type: 'luxury', x: 538, z: 60, heading: -Math.PI / 2, color: 0xfacc15 },
    // Copyright-free DOÇMAN Missile Cars (OlipPark, Mossernam Galeri, ALAZBULL, Garaj, Askerlik Okulu)
    { type: 'docman_sarjor_missile', x: -36, z: -26, heading: 0, color: 0xb91c1c },
    { type: 'docman_meydan_missile', x: -262, z: -204, heading: -Math.PI / 2, color: 0x7e22ce },
    { type: 'docman_meydan_missile', x: 540, z: 36, heading: -Math.PI / 2, color: 0xf97316 },
    { type: 'docman_trx_missile', x: 298, z: 274, heading: 0, color: 0x1e293b },
    { type: 'docman_trx_missile', x: 520, z: -380, heading: Math.PI / 2, color: 0x4d7c0f },
  ];

  parkedSpawns.forEach((sp, idx) => {
    const cfg = VEHICLE_CATALOG[sp.type];
    const color = sp.color ?? cfg.colorOptions[idx % cfg.colorOptions.length];
    const visual = createVehicleMesh(sp.type, color, maxAniso);
    visual.group.position.set(sp.x, 0, sp.z);
    visual.group.rotation.y = sp.heading;
    scene.add(visual.group);

    const isMissileCar =
      sp.type === 'docman_sarjor_missile' ||
      sp.type === 'docman_meydan_missile' ||
      sp.type === 'docman_trx_missile';

    vehicles.push({
      id: `parked_${idx}`,
      type: sp.type,
      name: cfg.name,
      visual,
      x: sp.x,
      z: sp.z,
      heading: sp.heading,
      speed: 0,
      steerAngle: 0,
      isTraffic: false,
      active: true,
      trafficAxis: 'z',
      trafficDir: 1,
      laneCoord: 0,
      stopTimer: 0,
      fuel: 82 + (idx % 4) * 5,
      altitude: 0,
      missilesLeft: isMissileCar ? 12 : undefined,
      missileRechargeTimer: 0,
    });
  });

  // Dynamic AI Traffic (cars, buses, taxis, motorcycles, emergency units, armored Central Bank trucks)
  const trafficPool: VehicleType[] = [
    'sedan', 'sedan', 'sedan', 'sedan', 'sedan',
    'suv', 'suv', 'suv',
    'taxi', 'taxi', 'taxi',
    'mossernam_suvella', 'mossernam_suvella', 'mossernam_suvella',
    'luxury', 'luxury',
    'motorcycle', 'motorcycle', 'motorcycle',
    'pickup', 'pickup',
    'school_bus', 'school_bus', 'school_bus',
    'staff_shuttle', 'staff_shuttle', 'staff_shuttle',
    'aloto_bus', 'aloto_bus', 'aloto_bus',
    'olip_ambulance', 'olip_fire', 'armored_bank_truck',
    'cargo_truck', 'cargo_truck',
  ];

  const activeAvenues = [-240, -120, 0, 120, 240];
  const initialActiveTraffic = 34;
  for (let i = 0; i < 64; i++) {
    const type = trafficPool[i % trafficPool.length];
    const cfg = VEHICLE_CATALOG[type];
    const color = cfg.colorOptions[i % cfg.colorOptions.length];
    const visual = createVehicleMesh(type, color, maxAniso);

    const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
    const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
    const roadCoord = activeAvenues[i % activeAvenues.length];
    // Right-hand driving lane offset (4.2m from center)
    const laneOffset = dir === 1 ? 4.2 : -4.2;
    const progress = -300 + ((i * 53) % 600);

    const x = axis === 'x' ? progress : roadCoord - laneOffset;
    const z = axis === 'z' ? progress : roadCoord + laneOffset;
    const heading =
      axis === 'z'
        ? dir === 1
          ? Math.PI
          : 0
        : dir === 1
        ? -Math.PI / 2
        : Math.PI / 2;

    const isActive = i < initialActiveTraffic;
    visual.group.position.set(x, 0, z);
    visual.group.rotation.y = heading;
    visual.group.visible = isActive;
    scene.add(visual.group);

    vehicles.push({
      id: `traffic_${i}`,
      type,
      name: cfg.name,
      visual,
      x,
      z,
      heading,
      speed: 11 + (i % 5) * 1.5,
      steerAngle: 0,
      isTraffic: true,
      active: isActive,
      trafficAxis: axis,
      trafficDir: dir,
      laneCoord: axis === 'x' ? roadCoord + laneOffset : roadCoord - laneOffset,
      stopTimer: 0,
      fuel: 90,
    });
  }

  // Regional Town Local Traffic (x = 1025 main road & z = 0 crossroad)
  const regTypes: VehicleType[] = ['sedan', 'pickup', 'taxi', 'aloto_bus'];
  regTypes.forEach((rType, rIdx) => {
    const cfg = VEHICLE_CATALOG[rType];
    const visual = createVehicleMesh(rType, cfg.colorOptions[rIdx % cfg.colorOptions.length], maxAniso);
    const isEW = rIdx === 3;
    const dir: 1 | -1 = rIdx % 2 === 0 ? 1 : -1;
    const rx = isEW ? (dir === 1 ? 960 : 1070) : 1025 - (dir === 1 ? 3.8 : -3.8);
    const rz = isEW ? (dir === 1 ? 3.8 : -3.8) : -95 + rIdx * 65;
    const heading = isEW ? (dir === 1 ? -Math.PI / 2 : Math.PI / 2) : dir === 1 ? Math.PI : 0;
    visual.group.position.set(rx, 0, rz);
    visual.group.rotation.y = heading;
    scene.add(visual.group);
    vehicles.push({
      id: `reg_traffic_${rIdx}`,
      type: rType,
      name: cfg.name,
      visual,
      x: rx,
      z: rz,
      heading,
      speed: 9.5 + rIdx,
      steerAngle: 0,
      isTraffic: true,
      active: true,
      trafficAxis: isEW ? 'x' : 'z',
      trafficDir: dir,
      laneCoord: isEW ? (dir === 1 ? 3.8 : -3.8) : 1025 - (dir === 1 ? 3.8 : -3.8),
      stopTimer: 0,
      fuel: 95,
    });
  });

  // OlipPolice Patrol Units (patrol city avenues, pursue player on wantedLevel > 0)
  const policeSpawns: Array<{ x: number; z: number; axis: 'x' | 'z'; dir: 1 | -1; lane: number }> = [
    { x: -120, z: -124.2, axis: 'x', dir: 1, lane: -124.2 },
    { x: 124.2, z: -40, axis: 'z', dir: 1, lane: 124.2 },
    { x: 0, z: 115.8, axis: 'x', dir: -1, lane: 115.8 },
    { x: -115.8, z: 60, axis: 'z', dir: -1, lane: -115.8 },
    { x: -244.2, z: 180, axis: 'z', dir: -1, lane: -244.2 },
  ];

  policeSpawns.forEach((ps, idx) => {
    const cfg = VEHICLE_CATALOG.olip_police;
    const visual = createVehicleMesh('olip_police', cfg.colorOptions[0], maxAniso);
    const heading =
      ps.axis === 'z'
        ? ps.dir === 1
          ? Math.PI
          : 0
        : ps.dir === 1
        ? -Math.PI / 2
        : Math.PI / 2;

    visual.group.position.set(ps.x, 0, ps.z);
    visual.group.rotation.y = heading;
    scene.add(visual.group);

    const polVeh: DrivableVehicle = {
      id: `olip_police_${idx}`,
      type: 'olip_police',
      name: cfg.name,
      visual,
      x: ps.x,
      z: ps.z,
      heading,
      speed: 13,
      steerAngle: 0,
      isTraffic: true,
      isPolice: true,
      active: true,
      trafficAxis: ps.axis,
      trafficDir: ps.dir,
      laneCoord: ps.lane,
      stopTimer: 0,
      fuel: 100,
    };
    vehicles.push(polVeh);

    // Dismountable Police Officer paired to each OlipPolice vehicle
    const copVis = createHumanoidMesh(0x1e3a8a, 0x0f172a, 0xf1c27d, false, 0x111827, 100, {
      capColor: 0x1e3a8a,
      shoeColor: 0x09090b,
    });
    copVis.group.visible = false;
    copVis.group.position.set(ps.x + 2, 0.08, ps.z + 2);
    scene.add(copVis.group);
    policeOfficers.push({
      visual: copVis,
      profile: {
        id: `police_officer_${idx}`,
        name: `OlipPolice Memuru ${idx + 1}`,
        role: 'OlipPolice Devriyesi',
        greeting: 'Dur! OlipPolice kimlik kontrolü yapıyor. Kurallara uyun!',
        rumor: 'Aranma seviyeniz varsa kuytu sokaklara veya binalara saklanarak iz kaybettirebilirsiniz.',
      },
      x: ps.x,
      z: ps.z,
      heading,
      speed: 6.4,
      axis: ps.axis,
      dir: ps.dir,
      walkPhase: 0,
      turnCooldown: 0,
      hp: 100,
      isPoliceOfficer: true,
      behaviorState: 'drive',
      pairedVehicle: polVeh,
    });
  });

  // === 10. LIVING PEDESTRIAN NPCS ALONG SIDEWALKS ===
  const shirtPalette = [0x1d4ed8, 0xb91c1c, 0x047857, 0xd97706, 0x4338ca, 0xf8fafc, 0x334155, 0x608400];
  const pantsPalette = [0x1e293b, 0x334155, 0x0f172a, 0x78350f];
  const skinPalette = [0xf1c27d, 0xe0ac69, 0xc68642, 0xffdbac];

  for (let i = 0; i < 44; i++) {
    const visual = createHumanoidMesh(
      shirtPalette[i % shirtPalette.length],
      pantsPalette[i % pantsPalette.length],
      skinPalette[i % skinPalette.length]
    );
    const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
    const dir: 1 | -1 = i % 3 === 0 ? -1 : 1;
    const roadCoord = activeAvenues[i % activeAvenues.length];
    const sideSign = i % 4 < 2 ? 1 : -1;
    const sidewalkOffset = sideSign * 11.2;
    const along = -280 + ((i * 47) % 560);

    const x = axis === 'x' ? along : roadCoord + sidewalkOffset;
    const z = axis === 'z' ? along : roadCoord + sidewalkOffset;
    const heading =
      axis === 'z'
        ? dir === 1
          ? Math.PI
          : 0
        : dir === 1
        ? -Math.PI / 2
        : Math.PI / 2;

    visual.group.position.set(x, 0.08, z);
    visual.group.rotation.y = heading;
    // ~45% of city citizens carry physical Oli paper banknotes in hand
    if (i % 9 < 4) {
      const denoms: OliDenom[] = [10, 20, 50, 100, 200, 500];
      visual.handNote.visible = true;
      setHumanoidHandNoteDenom(visual, denoms[i % denoms.length]);
    }
    scene.add(visual.group);

    const baseProf = CITIZEN_PROFILES[i % CITIZEN_PROFILES.length];
    pedestrians.push({
      visual,
      profile: {
        id: `ped_${i}`,
        name: baseProf.name,
        role: baseProf.role,
        greeting: baseProf.greeting,
        rumor: baseProf.rumor,
      },
      x,
      z,
      heading,
      speed: 2.2 + (i % 4) * 0.45,
      axis,
      dir,
      walkPhase: Math.random() * Math.PI * 2,
      turnCooldown: 0,
      hp: 100,
      spawnX: x,
      spawnZ: z,
    });
  }

  // Dedicated strolling shoppers in Olipstan Pazarı & Saksunk Eski Şehir holding Oli banknotes
  const bazaarWalkers: Array<{ x: number; z: number; axis: 'x' | 'z'; name: string; role: string; denom: OliDenom }> = [
    { x: 396, z: -182, axis: 'x', name: 'Pazar Müşterisi Kerime', role: 'Olipstan Pazarı Müşterisi', denom: 100 },
    { x: 432, z: -176, axis: 'x', name: 'Baharat Tüccarı Harun', role: 'Olipstan Pazarı Esnafı', denom: 50 },
    { x: 416, z: -190, axis: 'z', name: 'Elektronikçi Emir', role: 'Pazar Satıcısı', denom: 200 },
    { x: 400, z: 184, axis: 'x', name: 'Saksunk Antikacısı Mahmut', role: 'Saksunk Eski Çarşı', denom: 500 },
    { x: 424, z: 174, axis: 'z', name: 'Tarih Gezgini Leyla', role: 'Saksunk Ziyaretçisi', denom: 20 },
  ];
  bazaarWalkers.forEach((bw, idx) => {
    const visual = createHumanoidMesh(
      shirtPalette[(idx + 3) % shirtPalette.length],
      pantsPalette[idx % pantsPalette.length],
      skinPalette[idx % skinPalette.length]
    );
    visual.handNote.visible = true;
    setHumanoidHandNoteDenom(visual, bw.denom);
    visual.group.position.set(bw.x, 0.08, bw.z);
    scene.add(visual.group);
    pedestrians.push({
      visual,
      profile: {
        id: `bazaar_ped_${idx}`,
        name: bw.name,
        role: bw.role,
        greeting: `Merhaba! Elimdeki ${bw.denom} OLI banknotla alışveriş ve pazarlık yapıyorum.`,
        rumor: 'Olipstan Pazarı ve Saksunk Eski Çarşı’da nakit banknotla pazarlık her zaman kazandırır!',
      },
      x: bw.x,
      z: bw.z,
      heading: 0,
      speed: 1.9,
      axis: bw.axis,
      dir: idx % 2 === 0 ? 1 : -1,
      walkPhase: idx * 0.9,
      turnCooldown: 0,
      hp: 100,
      spawnX: bw.x,
      spawnZ: bw.z,
    });
  });

  // === 10B. CHILD NPCS (ÇOCUKLAR) NEAR PARK, SCHOOL, UNIVERSITY, TOY STORE, AQUAPARK & REGIONAL TOWN ===
  const kidSpots: Array<[number, number, 'x' | 'z']> = [
    [-55, -24, 'x'], [-66, -30, 'z'], [-45, -70, 'x'],
    // Alaz Kadir Devlet Okulu, İlkokulu, Anaokulu & Çocuk Oyun Parkı önü ve bahçesi
    [-72, 138, 'x'], [-52, 142, 'x'], [-64, 152, 'x'], [-46, 156, 'x'], [-78, 150, 'z'],
    [-24, 156, 'x'], [-18, 158, 'z'], [-95, 156, 'x'], [-100, 158, 'z'],
    [-60, 202, 'x'], [-46, 224, 'x'], [-62, 226, 'z'],
    // Alaz Kadir Üniversitesi bahçesi (genç öğrenciler)
    [282, -378, 'x'], [304, -376, 'x'], [316, -384, 'x'],
    [-160, 106, 'x'], [-148, 108, 'z'], [-256, -65, 'z'],
    [-256, -52, 'z'], [58, 136, 'x'], [66, -274, 'x'], [-180, -274, 'x'],
    // Regional town children & residents
    [996, -24, 'x'], [1004, 28, 'z'],
  ];
  kidSpots.forEach(([kx, kz, kAxis], idx) => {
    const visual = createHumanoidMesh(
      shirtPalette[(idx + 2) % shirtPalette.length],
      pantsPalette[idx % pantsPalette.length],
      skinPalette[idx % skinPalette.length],
      true
    );
    visual.group.position.set(kx, 0.08, kz);
    scene.add(visual.group);
    const cp = CHILD_PROFILES[idx % CHILD_PROFILES.length];
    pedestrians.push({
      visual,
      profile: {
        id: `kid_${idx}`,
        name: cp.name,
        role: cp.role,
        greeting: cp.greeting,
        rumor: cp.rumor,
      },
      x: kx,
      z: kz,
      heading: 0,
      speed: 2.6 + (idx % 3) * 0.35,
      axis: kAxis,
      dir: idx % 2 === 0 ? 1 : -1,
      walkPhase: idx * 0.8,
      turnCooldown: 0,
      hp: 100,
      spawnX: kx,
      spawnZ: kz,
      archetype: 'child',
      behaviorState: 'walk',
      stateTimer: 4 + (idx % 3),
    });
  });

  // Regional Town Adult Citizens (x: 980..1045)
  const regionalFolks: Array<{ x: number; z: number; axis: 'x' | 'z'; name: string; role: string }> = [
    { x: 1036, z: -34, axis: 'z', name: 'Bölge Sakini Kerim', role: 'Bölge Esnafı' },
    { x: 1012, z: 22, axis: 'x', name: 'Fırıncı Zeliha', role: 'Mahalle Sakinleri' },
    { x: 988, z: -12, axis: 'z', name: 'Emekli Öğretmen Nuri', role: 'Park Ziyaretçisi' },
  ];
  regionalFolks.forEach((rf, idx) => {
    const vis = createHumanoidMesh(shirtPalette[(idx + 1) % shirtPalette.length], 0x1e293b, skinPalette[idx % skinPalette.length]);
    vis.group.position.set(rf.x, 0.08, rf.z);
    scene.add(vis.group);
    pedestrians.push({
      visual: vis,
      profile: {
        id: `reg_ped_${idx}`,
        name: rf.name,
        role: rf.role,
        greeting: 'Bölgesel şehrimize hoş geldin! Buradaki evler, market ve MADASCO Express her gün açık.',
        rumor: 'Havalimanı servisine geri dönüp Olipli’ye uçabilirsin.',
      },
      x: rf.x,
      z: rf.z,
      heading: 0,
      speed: 2.0,
      axis: rf.axis,
      dir: idx % 2 === 0 ? 1 : -1,
      walkPhase: idx * 0.7,
      turnCooldown: 0,
      hp: 100,
      spawnX: rf.x,
      spawnZ: rf.z,
    });
  });

  // === 10A2. PLAYABLE HERO NPCS IN WORLD: LEYLA & SERDAR ===
  const leylaVis = createHumanoidMesh(0x7c3aed, 0x0f172a, 0xf1c27d, false, 0x3b1f0e, 100, {
    hasHandbag: true,
    hasPhone: true,
    shoeColor: 0x111827,
  });
  leylaVis.group.position.set(232, 0.08, -162);
  scene.add(leylaVis.group);
  pedestrians.push({
    visual: leylaVis,
    profile: {
      id: 'npc_leyla',
      name: 'Leyla Aksoy',
      role: 'OlipstanNews Araştırmacı Muhabiri (Oynanabilir)',
      greeting: 'Selam Cem! Bugün Gordion ve OlipstanNews’te büyük bir haber peşindeyim. İstersen kontrolü bana devredebilirsin!',
      rumor: 'Sakaap üzerinden sana özel muhabirlik görevi gönderdim — telefonundan kontrol et!',
      characterSwitchId: 'leyla',
    },
    x: 232,
    z: -162,
    heading: Math.PI,
    speed: 1.8,
    axis: 'x',
    dir: 1,
    walkPhase: 0,
    turnCooldown: 0,
    hp: 100,
    spawnX: 232,
    spawnZ: -162,
    archetype: 'diva',
    behaviorState: 'phone',
    stateTimer: 5,
  });

  const serdarVis = createHumanoidMesh(0xd97706, 0x1e293b, 0xe0ac69, false, 0x1c1917, 100, {
    hasSunglasses: true,
    shoeColor: 0xf8fafc,
  });
  serdarVis.group.position.set(-168, 0.08, 246);
  scene.add(serdarVis.group);
  pedestrians.push({
    visual: serdarVis,
    profile: {
      id: 'npc_serdar',
      name: 'Serdar Demir',
      role: 'Eski Pilot & Pist Şampiyonu (Oynanabilir)',
      greeting: 'Hoş geldin dostum! Pistte lastik yakmaya veya Olipstan Hava Kuvvetleri tatbikatını izlemeye hazır mısın?',
      rumor: 'Karakter menüsünden ya da doğrudan buradan benimle oynamaya geçebilirsin!',
      characterSwitchId: 'serdar',
    },
    x: -168,
    z: 246,
    heading: 0,
    speed: 2.1,
    axis: 'x',
    dir: 1,
    walkPhase: 0.5,
    turnCooldown: 0,
    hp: 100,
    spawnX: -168,
    spawnZ: 246,
    archetype: 'citizen',
    behaviorState: 'chat',
    stateTimer: 6,
  });

  // === 10B2. DİVALAR (STYLISH FASHIONABLE WOMEN AROUND GORDION AVM, CAFES & OLİPPARK) ===
  const divaCoats = [0xe11d48, 0x9333ea, 0x0f172a, 0xd97706, 0xdb2777, 0x0284c7];
  const divaSpots: Array<[number, number, 'x' | 'z']> = [
    [-132, 134, 'x'], [-135, 136, 'x'], [-146, 132, 'x'], [-126, 146, 'z'],
    [-72, 46, 'x'], [-76, 49, 'x'], [-14, 14, 'z'], [-10, 18, 'z'],
    [14, -12, 'x'], [18, -14, 'x'], [-112, 62, 'z'], [112, 68, 'z'],
    [136, 134, 'x'], [220, 132, 'x'],
  ];
  divaSpots.forEach(([dx, dz, dAxis], idx) => {
    const coatHex = divaCoats[idx % divaCoats.length];
    const visual = createHumanoidMesh(
      coatHex,
      0x18181b,
      skinPalette[(idx + 1) % skinPalette.length],
      false,
      idx % 3 === 0 ? 0xfacc15 : idx % 3 === 1 ? 0x78350f : 0x1c1917,
      100,
      {
        roleVariant: 'diva',
        hasSunglasses: true,
        hasHandbag: true,
        hasPhone: true,
        shoeColor: 0x111827,
      }
    );
    visual.group.position.set(dx, 0.08, dz);
    scene.add(visual.group);
    const dp = DIVA_PROFILES[idx % DIVA_PROFILES.length];
    pedestrians.push({
      visual,
      profile: {
        id: `diva_${idx}`,
        name: dp.name,
        role: dp.role,
        greeting: dp.greeting,
        rumor: dp.rumor,
        archetype: 'diva',
      },
      x: dx,
      z: dz,
      heading: dAxis === 'x' ? -Math.PI / 2 : 0,
      speed: 2.3 + (idx % 3) * 0.25,
      axis: dAxis,
      dir: idx % 2 === 0 ? 1 : -1,
      walkPhase: idx * 1.1,
      turnCooldown: 0,
      hp: 100,
      spawnX: dx,
      spawnZ: dz,
      archetype: 'diva',
      behaviorState: idx % 3 === 0 ? 'phone' : idx % 3 === 1 ? 'chat' : 'walk',
      stateTimer: 3 + (idx % 4) * 1.4,
    });
  });

  // === 10B3. KEKOLAR (STREET-STYLE CREWS IN TRACKSUITS, CAPS & GOLD CHAINS + PAIRED CARS) ===
  const kekoJackets = [0x111827, 0xdc2626, 0x1d4ed8, 0x047857, 0x334155];
  const kekoStripes = [0xf8fafc, 0xfacc15, 0xf97316, 0x38bdf8];
  const kekoSpots: Array<[number, number, 'x' | 'z']> = [
    [-112, 112, 'x'], [-109, 113, 'x'], [-115, 114, 'x'],
    [110, 112, 'z'], [112, 115, 'z'], [114, 110, 'z'],
    [-112, -110, 'x'], [-108, -112, 'x'],
    [110, -110, 'z'], [113, -108, 'z'],
    [12, 112, 'x'], [16, 114, 'x'],
    [-228, 112, 'x'], [-224, 114, 'x'],
    [228, -112, 'z'], [230, -108, 'z'],
  ];
  kekoSpots.forEach(([kx, kz, kAxis], idx) => {
    const visual = createHumanoidMesh(
      kekoJackets[idx % kekoJackets.length],
      0x0f172a,
      skinPalette[(idx + 2) % skinPalette.length],
      false,
      0x111827,
      100,
      {
        roleVariant: 'keko',
        capColor: idx % 2 === 0 ? 0x0f172a : 0xb91c1c,
        hasChain: true,
        hasSunglasses: idx % 3 === 0,
        stripeColor: kekoStripes[idx % kekoStripes.length],
        shoeColor: 0xf8fafc,
      }
    );
    visual.group.position.set(kx, 0.08, kz);
    scene.add(visual.group);

    let pairedVehicle: DrivableVehicle | undefined;
    if (idx === 0 || idx === 3 || idx === 6 || idx === 10) {
      const carColor = idx === 0 ? 0x111827 : idx === 3 ? 0xb91c1c : idx === 6 ? 0x1d4ed8 : 0xfacc15;
      const carVisual = createVehicleMesh('sedan', carColor, maxAniso);
      const laneCoord = kAxis === 'x' ? Math.round(kz / 120) * 120 + 4.2 : Math.round(kx / 120) * 120 - 4.2;
      const cx = kAxis === 'x' ? kx + 4 : laneCoord;
      const cz = kAxis === 'z' ? kz + 4 : laneCoord;
      carVisual.group.position.set(cx, 0, cz);
      const heading = kAxis === 'x' ? -Math.PI / 2 : Math.PI;
      carVisual.group.rotation.y = heading;
      scene.add(carVisual.group);
      pairedVehicle = {
        id: `keko_car_${idx}`,
        type: 'sedan',
        name: 'Tofaş/Olip Sedan (Keko)',
        visual: carVisual,
        x: cx,
        z: cz,
        heading,
        speed: 14,
        steerAngle: 0,
        isTraffic: false,
        active: true,
        trafficAxis: kAxis,
        trafficDir: 1,
        laneCoord,
        stopTimer: 0,
        fuel: 100,
      };
      vehicles.push(pairedVehicle);
    }

    const kp = KEKO_PROFILES[idx % KEKO_PROFILES.length];
    const demandOli = 15 + (idx % 3) * 10;
    pedestrians.push({
      visual,
      profile: {
        id: `keko_${idx}`,
        name: kp.name,
        role: kp.role,
        greeting: kp.greeting,
        rumor: kp.rumor,
        archetype: 'keko',
        demandOli,
        demandLine: `Hayırdır kardeş, mahalle geçiş ücreti ${demandOli} OLI! Verecek misin yoksa hayır mı diyorsun?`,
      },
      x: kx,
      z: kz,
      heading: kAxis === 'x' ? -Math.PI / 2 : Math.PI,
      speed: 2.9 + (idx % 3) * 0.3,
      axis: kAxis,
      dir: idx % 2 === 0 ? 1 : -1,
      walkPhase: idx * 0.95,
      turnCooldown: 0,
      hp: 100,
      spawnX: kx,
      spawnZ: kz,
      archetype: 'keko',
      behaviorState: pairedVehicle ? 'walk' : idx % 2 === 0 ? 'chat' : 'walk',
      stateTimer: 4 + (idx % 5) * 1.3,
      pairedVehicle,
    });
  });

  // === 10C. PROTESTERS WITH PLACARDS (HIDDEN UNTIL PROTEST BUTTON PRESSED) ===
  const protestSlogans = [
    'DAHA FAZLA OLI!',
    'ÖZGÜR OLİPLİ!',
    'SU VE ADALET!',
    'HALK MEYDANDA!',
  ];
  for (let p = 0; p < 14; p++) {
    const visual = createHumanoidMesh(
      p % 2 === 0 ? 0xdc2626 : 0xf59e0b,
      0x1e293b,
      skinPalette[p % skinPalette.length]
    );
    const placard = createProtestPlacard(protestSlogans[p % protestSlogans.length], maxAniso);
    placard.position.set(0.45, 0.45, -0.25);
    visual.group.add(placard);
    const px = -76 + (p % 7) * 5.2;
    const pz = -132 + Math.floor(p / 7) * 5.5;
    visual.group.position.set(px, 0.08, pz);
    visual.group.visible = false;
    scene.add(visual.group);
    protesters.push({
      visual,
      placard,
      baseX: px,
      baseZ: pz,
      phase: p * 0.65,
    });
  }

  // === 11. WALKABLE 3D INTERIOR ROOM STUDIO (OFF-MAP AT x = 0, z = 1200) ===
  const interiorGroup = new THREE.Group();
  interiorGroup.position.set(0, 0, 1200);
  scene.add(interiorGroup);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.45, metalness: 0.08 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });

  const iFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 24), floorMat);
  iFloor.rotation.x = -Math.PI / 2;
  iFloor.position.y = 0.04;
  iFloor.receiveShadow = true;
  interiorGroup.add(iFloor);

  const iCeiling = new THREE.Mesh(new THREE.PlaneGeometry(28, 24), ceilingMat);
  iCeiling.rotation.x = Math.PI / 2;
  iCeiling.position.y = 7;
  interiorGroup.add(iCeiling);

  // Back, Left, Right, Front Walls (room spans x: -14..14, z: -12..12 relative to 1200)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, 7, 0.5), wallMat);
  backWall.position.set(0, 3.5, -12);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(28, 7, 0.5), wallMat);
  frontWall.position.set(0, 3.5, 12);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 24), wallMat);
  leftWall.position.set(-14, 3.5, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 24), wallMat);
  rightWall.position.set(14, 3.5, 0);
  interiorGroup.add(backWall, frontWall, leftWall, rightWall);

  // Ceiling light strips
  const panelLightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef9c3,
    emissiveIntensity: 1.4,
  });
  for (const lz of [-5, 3]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(10, 0.12, 1.4), panelLightMat);
    strip.position.set(0, 6.9, lz);
    interiorGroup.add(strip);
  }

  // Exit Door on South Wall (z = +11.65 relative -> 1211.65 world)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.8, 0.3), trimMat);
  doorFrame.position.set(0, 1.9, 11.65);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 3.4, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45 })
  );
  doorLeaf.position.set(0, 1.75, 11.6);
  const exitSignMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.7, 0.2),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('ÇIKIŞ', 'DIŞARI ÇIK [E]', '#064e3b', '#ffffff', '#34d399', maxAniso),
      emissive: 0x10b981,
      emissiveIntensity: 0.35,
    })
  );
  exitSignMesh.position.set(0, 4.3, 11.55);
  interiorGroup.add(doorFrame, doorLeaf, exitSignMesh);

  // Glowing Beacons inside Interior (Service Desk at z = 1192, Exit Door at z = 1210.5)
  const exitRingGeo = new THREE.RingGeometry(1.1, 1.55, 24);
  exitRingGeo.rotateX(-Math.PI / 2);
  const exitRing = new THREE.Mesh(
    exitRingGeo,
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  exitRing.position.set(0, 0.12, 1210.5);
  scene.add(exitRing);
  beaconRings.push(exitRing);

  const serviceRing = new THREE.Mesh(
    exitRingGeo.clone(),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  serviceRing.position.set(0, 0.12, 1192.5);
  scene.add(serviceRing);
  beaconRings.push(serviceRing);

  // Dynamic furniture container & Staff NPC inside room
  const interiorPropsGroup = new THREE.Group();
  interiorGroup.add(interiorPropsGroup);

  const interiorNpc = createHumanoidMesh(0x0f172a, 0x1e293b, 0xf1c27d);
  interiorNpc.group.position.set(2.4, 0.08, 1190.2);
  interiorNpc.group.rotation.y = 0; // facing +Z toward player
  scene.add(interiorNpc.group);

  // === 12. GOLDEN OLI COLLECTIBLES (12 SCENIC WORLD COINS) ===
  const goldenCoins: GoldenCoinRuntime[] = [];
  const coinGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.88,
    roughness: 0.22,
    emissive: 0x854d0e,
    emissiveIntensity: 0.35,
  });
  const coinRimMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    metalness: 0.92,
    roughness: 0.16,
    emissive: 0xa16207,
    emissiveIntensity: 0.25,
  });
  const coinCenterMat = new THREE.MeshStandardMaterial({
    color: 0x3f6212,
    metalness: 0.35,
    roughness: 0.4,
    emissive: 0x1a2e05,
    emissiveIntensity: 0.25,
  });
  const coinCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    metalness: 0.65,
    roughness: 0.2,
    emissive: 0xfacc15,
    emissiveIntensity: 0.65,
  });
  const coinHaloMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
  });

  const coinOuterGeo = new THREE.CylinderGeometry(0.92, 0.92, 0.18, 28);
  coinOuterGeo.rotateX(Math.PI / 2);
  const coinRimGeo = new THREE.TorusGeometry(0.9, 0.08, 10, 28);
  const coinCenterGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.21, 24);
  coinCenterGeo.rotateX(Math.PI / 2);
  const coinStarGeo = new THREE.OctahedronGeometry(0.26, 0);
  coinStarGeo.scale(1, 1, 0.42);
  const coinHaloGeo = new THREE.RingGeometry(0.75, 1.15, 24);
  coinHaloGeo.rotateX(-Math.PI / 2);

  GOLDEN_COIN_SPAWNS.forEach((spawn, idx) => {
    const root = new THREE.Group();
    root.position.set(spawn.x, 0, spawn.z);

    const halo = new THREE.Mesh(coinHaloGeo, coinHaloMat);
    halo.position.y = 0.08;
    root.add(halo);

    const spinner = new THREE.Group();
    spinner.position.y = spawn.y;

    const outer = new THREE.Mesh(coinOuterGeo, coinGoldMat);
    const rim = new THREE.Mesh(coinRimGeo, coinRimMat);
    const inner = new THREE.Mesh(coinCenterGeo, coinCenterMat);
    const star = new THREE.Mesh(coinStarGeo, coinCoreMat);
    outer.castShadow = true;
    spinner.add(outer, rim, inner, star);
    root.add(spinner);

    scene.add(root);
    goldenCoins.push({
      spawn,
      collected: false,
      root,
      spinner,
      phase: idx * 0.65,
    });
  });

  // === 13. STUNT JUMP RAMPS (EXCLUSIVELY AT ALAZBULL ARENA) ===
  const rampCanvas = document.createElement('canvas');
  rampCanvas.width = 256;
  rampCanvas.height = 512;
  const rctx = rampCanvas.getContext('2d');
  if (rctx) {
    rctx.fillStyle = '#18181b';
    rctx.fillRect(0, 0, 256, 512);
    // Hazard side stripes
    for (let y = 0; y < 512; y += 32) {
      rctx.fillStyle = (y / 32) % 2 === 0 ? '#facc15' : '#dc2626';
      rctx.fillRect(0, y, 26, 32);
      rctx.fillRect(230, y, 26, 32);
    }
    // Forward ALAZBULL boost chevrons pointing up (-Z in local ramp space)
    rctx.strokeStyle = '#ef4444';
    rctx.lineWidth = 14;
    rctx.lineCap = 'round';
    rctx.lineJoin = 'round';
    for (let cy = 440; cy >= 70; cy -= 86) {
      rctx.beginPath();
      rctx.moveTo(64, cy + 28);
      rctx.lineTo(128, cy - 18);
      rctx.lineTo(192, cy + 28);
      rctx.stroke();
    }
  }
  const rampTex = new THREE.CanvasTexture(rampCanvas);
  rampTex.anisotropy = maxAniso;
  rampTex.colorSpace = THREE.SRGBColorSpace;

  const rampDeckMat = new THREE.MeshStandardMaterial({
    map: rampTex,
    roughness: 0.52,
    metalness: 0.28,
    emissive: 0xdc2626,
    emissiveIntensity: 0.16,
  });
  const rampSteelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.4,
    metalness: 0.72,
  });
  const rampBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.9,
  });

  STUNT_RAMP_SPAWNS.forEach((r) => {
    const group = new THREE.Group();
    group.position.set(r.x, 0, r.z);
    group.rotation.y = r.rotY;

    const hw = r.width / 2;
    const hl = r.length / 2;
    const h = r.height;

    // Sloped ramp deck (bottom flush at y=0.04, entry at +hl, launch lip at -hl)
    const slopeLen = Math.hypot(r.length, h);
    const slopeAngle = Math.atan2(h, r.length);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(r.width, 0.24, slopeLen), rampDeckMat);
    deck.position.set(0, h / 2, 0);
    deck.rotation.x = slopeAngle;
    deck.castShadow = true;
    deck.receiveShadow = true;
    group.add(deck);

    // Side rails along the slope
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, slopeLen), rampSteelMat);
      rail.position.set(side * (hw - 0.12), h / 2 + 0.18, 0);
      rail.rotation.x = slopeAngle;
      group.add(rail);

      // Rear steel support columns at launch lip (-hl)
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, 0.36), rampSteelMat);
      strut.position.set(side * (hw - 0.32), h / 2, -hl + 0.28);
      strut.castShadow = true;
      group.add(strut);

      // Launch lip glowing beacons
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), rampBeaconMat);
      beacon.position.set(side * (hw - 0.16), h + 0.45, -hl + 0.15);
      group.add(beacon);
    }

    // Center support crossbeam & anchor base
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(r.width - 0.4, 0.28, 0.3), rampSteelMat);
    crossBeam.position.set(0, h - 0.22, -hl + 0.28);
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(r.width + 0.2, 0.06, r.length + 0.4), rampSteelMat);
    basePlate.position.set(0, 0.03, 0);
    group.add(crossBeam, basePlate);

    scene.add(group);
  });

  // === 14. COVERT SYRIA TACTICAL SECTOR (OFF-MAP AT x = 1720, z = -620) ===
  const covertTargets: PedestrianNPC[] = [];
  const desertGroundMat = new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.94 });
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xa17e4f, roughness: 0.88 });
  const syriaSector = new THREE.Group();
  const syriaFloor = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), desertGroundMat);
  syriaFloor.rotation.x = -Math.PI / 2;
  syriaFloor.position.set(1720, 0.01, -620);
  syriaFloor.receiveShadow = true;
  syriaSector.add(syriaFloor);

  // Extraction Helipad (x: 1625, z: -620)
  const extPad = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.5, 0.35, 20), darkSlateMat);
  extPad.position.set(1625, 0.18, -620);
  const extRing = new THREE.Mesh(
    new THREE.RingGeometry(7.8, 8.8, 22),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
  );
  extRing.rotation.x = -Math.PI / 2;
  extRing.position.set(1625, 0.38, -620);
  const extHeli = createVehicleMesh('helicopter', 0x365314, maxAniso);
  extHeli.group.position.set(1625, 0.38, -620);
  extHeli.group.rotation.y = -Math.PI / 2;
  syriaSector.add(extPad, extRing, extHeli.group);

  // Desert Compound Buildings & Tactical Cover Crates
  const compoundSpecs: Array<[number, number, number, number, number]> = [
    [1715, -660, 26, 9, 16],
    [1768, -638, 22, 11, 24],
    [1756, -584, 28, 8, 16],
    [1688, -604, 14, 6, 12],
  ];
  compoundSpecs.forEach(([cx, cz, cw, ch, cd]) => {
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), sandstoneMat);
    bldg.position.set(cx, ch / 2, cz);
    bldg.castShadow = true;
    bldg.receiveShadow = true;
    syriaSector.add(bldg);
    addCollider(cx, cz, cw, cd, ch, 'Gizli Üs Yapısı');
  });

  for (const [kx, kz] of [[1666, -632], [1695, -635], [1728, -612], [1738, -638]]) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 3.2), new THREE.MeshStandardMaterial({ color: 0x3f4a32, roughness: 0.8 }));
    crate.position.set(kx, 1.1, kz);
    crate.castShadow = true;
    syriaSector.add(crate);
    addCollider(kx, kz, 3.2, 3.2, 2.4, 'Mühimmat Sandığı');
  }
  scene.add(syriaSector);

  const covertSpawnCoords: Array<[number, number, string]> = [
    [1712, -636, 'Gözcü Komutanı #1'],
    [1742, -622, 'Radar Operatörü #2'],
    [1762, -646, 'Nöbetçi Birim #3'],
    [1746, -596, 'İletişim Sorumlusu #4'],
  ];
  covertSpawnCoords.forEach(([tx, tz, label], idx) => {
    const vis = createHumanoidMesh(0x7c2d12, 0x292524, 0xd6a374, false, 0x111827, 100, {
      capColor: 0x78350f,
      hasSunglasses: idx % 2 === 0,
    });
    vis.group.position.set(tx, 0.08, tz);
    vis.group.visible = false;
    scene.add(vis.group);
    covertTargets.push({
      visual: vis,
      profile: {
        id: `covert_target_${idx}`,
        name: label,
        role: 'Sınır Ötesi Hedef',
        greeting: 'Kim var orada?!',
        rumor: '',
      },
      x: tx,
      z: tz,
      heading: Math.PI / 2,
      speed: 3.1,
      axis: idx % 2 === 0 ? 'x' : 'z',
      dir: 1,
      walkPhase: idx * 0.8,
      turnCooldown: 0,
      hp: 80,
      isDead: false,
      hostileTimer: 0,
      attackCooldown: 0.8,
      spawnX: tx,
      spawnZ: tz,
    });
  });

  // === 15. WORLD 3D MEDKIT CRATES (YARDIM KİTLERİ) ===
  const medkits: MedkitRuntime[] = [];
  const medkitSpawns: Array<[string, string, number, number, boolean?]> = [
    ['mk_clinic', 'OlipTıp Kliniği Yardım Kiti', -266, 66],
    ['mk_academy', 'Askerlik Okulu Saha Yardım Kiti', 494, -402],
    ['mk_police', 'Merkez Karakol Yardım Kiti', -388, -172],
    ['mk_park', 'OlipPark İlk Yardım Noktası', -54, -22],
    ['mk_gordion', 'Gordion AVM Sağlık Kiti', 152, -16],
    ['mk_airport', 'Oranboğa Pisti Sağlık Kiti', 292, 8],
    ['mk_site', 'OlipKent Site Yardım Kiti', 495, 294],
    ['mk_harbor', 'Olipstan Limanı İlk Yardım Kiti', 54, 386],
    ['mk_syria_1', 'Saha Gizli Yardım Kiti #1', 1656, -618, true],
    ['mk_syria_2', 'Saha Gizli Yardım Kiti #2', 1732, -606, true],
  ];
  const mkCaseMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const mkRedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.7,
    roughness: 0.3,
  });
  const mkRingMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.8, side: THREE.DoubleSide });

  medkitSpawns.forEach(([id, label, mx, mz, isCovertOnly], idx) => {
    const root = new THREE.Group();
    root.position.set(mx, 0.75, mz);
    const crossGroup = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.78, 0.85), mkCaseMat);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.9), mkRedMat);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.9), mkRedMat);
    const glowRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.08, 18), mkRingMat);
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = -0.62;
    crossGroup.add(box, crossV, crossH);
    root.add(crossGroup, glowRing);
    scene.add(root);
    medkits.push({
      id,
      label,
      x: mx,
      y: 0.75,
      z: mz,
      root,
      crossGroup,
      active: true,
      respawnTimer: 0,
      phase: idx * 0.75,
      isCovertOnly,
    });
  });

  // === 16. UNDERWATER CORAL REEFS & SUNKEN OLI TREASURE CHESTS ===
  const underwaterTreasures: UnderwaterTreasureRuntime[] = [];
  const treasureSpawns: Array<[string, string, number, number]> = [
    ['tr_coast_west', 'Sahil Batık Sandığı', -175, 540],
    ['tr_harbor', 'Liman Altın Sandığı', 75, 535],
    ['tr_olive_reef', 'Zeytin Resifi Hazinesi', -140, 585],
    ['tr_lighthouse', 'Fener Kayalığı Hazinesi', 225, 555],
    ['tr_fiji_lagoon', 'Fiji Lagünü Sandığı', 275, 655],
    ['tr_east_pearl', 'Doğu İnci Sandığı', 385, 565],
  ];
  const chestWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
  const chestGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.55,
    metalness: 0.85,
    roughness: 0.25,
  });
  const coralColors = [0xf43f5e, 0x2dd4bf, 0xa855f7, 0xfb923c];

  treasureSpawns.forEach(([id, label, tx, tz], idx) => {
    const root = new THREE.Group();
    root.position.set(tx, -14.2, tz);

    const chestBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.2, 1.4), chestWoodMat);
    const chestBand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 1.46), chestGoldMat);
    chestBand.position.y = 0.25;
    const chestLid = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.55, 1.44), chestGoldMat);
    chestLid.position.y = 0.72;
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.55, 7.5, 10),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.48 })
    );
    beacon.position.y = 4.2;
    root.add(chestBase, chestBand, chestLid, beacon);

    // Surrounding underwater coral formations
    for (let c = 0; c < 4; c++) {
      const ang = (c / 4) * Math.PI * 2 + idx * 0.5;
      const dist = 3.2 + (c % 2) * 1.4;
      const coral = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.85 + (c % 2) * 0.45, 0),
        new THREE.MeshStandardMaterial({ color: coralColors[(idx + c) % coralColors.length], roughness: 0.8 })
      );
      coral.position.set(Math.cos(ang) * dist, -0.4, Math.sin(ang) * dist);
      root.add(coral);
    }

    scene.add(root);
    underwaterTreasures.push({
      id,
      label,
      x: tx,
      y: -14.2,
      z: tz,
      root,
      beacon,
      collected: false,
      phase: idx * 0.9,
    });
  });

  const worldExpansion = buildWorldExpansion({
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
  });

  return {
    colliders,
    vehicles,
    pedestrians,
    protesters,
    concertDancers,
    concertLights,
    barberPoles,
    wavingFlags,
    nightEmissiveMaterials,
    streetLampBulbs,
    radarDishes,
    beaconRings,
    ferrisWheels,
    helipadRotors,
    trams,
    trafficLights,
    outdoorScreens,
    screenTexNormal,
    screenTexMemorial,
    screenTexRepublic,
    clockMaterials,
    clockTexCache,
    republicBanners,
    lighthouseBeam,
    museumExhibitMeshes,
    raceBeaconMesh,
    taxiBeaconMesh,
    busBeaconMesh,
    cargoBeaconMesh,
    marineBeaconMesh,
    heroPlane,
    tornadoGroup,
    tornadoSpinners,
    tornadoDebris,
    olipstanFlagTex,
    embassyFlagTexs,
    interiorPropsGroup,
    interiorNpc,
    policeOfficers,
    fighterJets,
    spaceRocket,
    rocketPlume,
    orbitalStation,
    spaceStars,
    animals,
    goldenCoins,
    stuntRamps: STUNT_RAMP_SPAWNS,
    medkits,
    covertTargets,
    underwaterTreasures,
    roadMatEW,
    roadMatNS,
    trafficInfra,
    worldExpansion,
    conveyorJellies,
  };
}

export function getInteriorStaffProfile(b: BuildingLandmark): NpcProfile {
  if (b.category === 'property') {
    return {
      id: `staff_${b.id}`,
      name: 'Akıllı Ev Asistanı',
      role: b.name,
      greeting: 'Evinize hoş geldiniz! Koltukta veya yatakta dinlenerek enerjinizi %100 doldurabilirsiniz.',
      rumor: 'Bahçe kapısının önünde size özel park edilmiş bir Mossernam Suvella 1 hazır bekliyor.',
      buildingId: b.id,
    };
  }
  if (b.id === 'presidential_palace') {
    return {
      id: `staff_${b.id}`,
      name: `Cumhurbaşkanı ${OLIPSTAN_PRESIDENT}`,
      role: 'Olipstan Cumhuriyeti Başkanı',
      greeting: `Merhaba vatandaş! Ben Olipstan Başkanı ${OLIPSTAN_PRESIDENT}. Olipstan Limanı, 4 Katlı CLD, Ulusal Müze ve Suriye ile Japonya Büyükelçiliklerimiz şehrimize hayırlı olsun!`,
      rumor: 'Her 7 Mart saat tam 21.15’te alarmlar çalar ve tüm Olipstan saygı duruşuna geçer; 22 Mayıs ise Cumhuriyet Bayramımızdır!',
      buildingId: b.id,
    };
  }
  if (b.id === 'parliament' || b.id === 'foreign_ministry') {
    return {
      id: `staff_${b.id}`,
      name: 'Protokol Müdürü Hakan Bey',
      role: b.name,
      greeting: `Sayın konuk, ${b.name} binasına hoş geldiniz. Cumhurbaşkanımız ${OLIPSTAN_PRESIDENT} liderliğinde hizmet veriyoruz.`,
      rumor: 'Başkanlık Sarayı önündeki meydanda bir OlipPolice devriye aracı görev başında bekliyor.',
      buildingId: b.id,
    };
  }
  if (b.category === 'pet_store') {
    return {
      id: `staff_${b.id}`,
      name: 'Veteriner Melis Hanım',
      role: 'OlipPet Mağazası',
      greeting: 'OlipPet Store’a hoş geldiniz! İşlem masasından [E] ile kedi, köpek, Olipstan papağanı veya bahçe tavşanı sahiplenebilirsiniz.',
      rumor: 'Sahiplendiğiniz sevimli dostlar kendi evinizin oturma odasında sizi karşılar!',
      buildingId: b.id,
    };
  }
  if (b.id === 'alaz_tower') {
    return {
      id: `staff_${b.id}`,
      name: 'Alaz Tower VIP Resepsiyon',
      role: '90 Katlı Gökdelen Lobisi',
      greeting: '90 katlı Alaz Tower’a hoş geldiniz! [E] tuşuyla yüksek hızlı asansörle 90. kat seyir terasına çıkabilirsiniz.',
      rumor: '270 metre yüksekliğiyle Alaz Tower, Olipli’nin açık ara en yüksek yapısıdır.',
      buildingId: b.id,
    };
  }
  if (b.category === 'bank') {
    return {
      id: `staff_${b.id}`,
      name: 'Müşteri Temsilcisi Selda Hanım',
      role: b.name,
      greeting: 'OlipBank’a hoş geldiniz! İşlem masasından [E] ile kağıt OLI banknotlarını inceleyip 8 para biriminde döviz bozdurabilirsiniz.',
      rumor: '1 OLI değeri Merkez Bankası güvencesiyle sabit 12 USD seviyesinde işlem görüyor.',
      buildingId: b.id,
    };
  }
  if (b.category === 'airport') {
    return {
      id: `staff_${b.id}`,
      name: 'Olipstan Air Kaptanı Onur',
      role: 'Oranboğa Havalimanı',
      greeting: 'Oranboğa Terminaline hoş geldiniz! Tek yön 50 OLI, gidiş-dönüş 180 OLI tarifesiyle uçuşlarımız hazır.',
      rumor: 'Zeytinkent Kıyısı, Gordion Vadisi ve Kuzey Alazkent seferleri pistten anında kalkıyor.',
      buildingId: b.id,
    };
  }
  if (b.category === 'embassy') {
    const attacheNames: Record<string, string> = {
      SY: 'Suriye Büyükelçiliği Ataşesi',
      JP: 'Japonya Büyükelçiliği Ataşesi',
      TR: 'Türkiye Büyükelçiliği Müsteşarı',
      US: 'ABD Büyükelçiliği Başkonsolosu',
      GB: 'Birleşik Krallık Büyükelçiliği Ataşesi',
      DE: 'Almanya Büyükelçiliği Ataşesi',
      FR: 'Fransa Büyükelçiliği Kültür Ataşesi',
      SA: 'Suudi Arabistan Büyükelçiliği Ataşesi',
    };
    return {
      id: `staff_${b.id}`,
      name: attacheNames[b.countryCode || 'TR'] || `${b.name} Ataşesi`,
      role: b.name,
      greeting: `${b.name} misyonuna hoş geldiniz! İşlem masasından pasaportunuz için resmi diplomatik damga alabilirsiniz.`,
      rumor: 'Olipstan’da akredite 8 büyükelçilik (Suriye, Japonya ve Batı Diplomatik Bulvarı’ndaki 6 elçilik) aktif hizmet vermektedir.',
      buildingId: b.id,
    };
  }
  if (b.category === 'secret') {
    return {
      id: `staff_${b.id}`,
      name: 'SOLLA Güvenlik Şefi',
      role: 'SOLLA Gizli Tesisi',
      greeting: 'Dikkat! SOLLA yüksek güvenlikli devlet tesisidir. Yalnızca yetkili personel radar verilerini görebilir.',
      rumor: 'Dışarıdaki yasak alana araçla girerseniz OlipPolice alarma geçebilir.',
      buildingId: b.id,
    };
  }
  if (b.category === 'family_home') {
    return {
      id: `staff_${b.id}`,
      name: 'Anne (Fatma Hanım)',
      role: 'Annenin Evi',
      greeting: 'Canım evladım hoş geldin! Senin için sıcacık çorba ve mantı yaptım, hemen işlem masasından [E] ile ye ve harçlığını al.',
      rumor: 'OlipSu Marketi’nden eve gelirken bir bidon su almayı unutma, dikkatli sür!',
      buildingId: b.id,
    };
  }
  if (b.category === 'friend_home') {
    const isKaan = b.id === 'house_friend_kaan';
    return {
      id: `staff_${b.id}`,
      name: isKaan ? 'Kaan Yılmaz' : 'Selin Aydın',
      role: 'Yakın Arkadaşın',
      greeting: isKaan
        ? 'Kanka hoş geldin! Konsolu açtım, kahveler de hazır. [E] ile hemen maça girelim!'
        : 'Selam! Akşamki Manifest konserine hazır mısın? Kahve içip müzik dinleyelim!',
      rumor: isKaan
        ? 'Mossernam Dükkanı’nda yeni GT Lüks çıkmış, gidip test sürüşü yapmalısın!'
        : 'OlipBerber Kemal Usta saç stillerini yenilemiş, uğramayı unutma.',
      buildingId: b.id,
    };
  }
  if (b.category === 'showroom') {
    return {
      id: `staff_${b.id}`,
      name: 'Mossernam Satış Müdürü Kerem',
      role: 'Mossernam Dükkanı & Galerisi',
      greeting: 'Mossernam resmi galerisine hoş geldiniz! [E] tuşuyla Suvella 1, GT Lüks veya OlipMoto R1 test aracı çıkarabilirsiniz.',
      rumor: 'Tüm Mossernam araçları Olipli yolları için özel olarak geliştirilmiştir.',
      buildingId: b.id,
    };
  }
  if (b.category === 'barber') {
    return {
      id: `staff_${b.id}`,
      name: 'Berber Kemal Usta',
      role: 'OlipBerber',
      greeting: 'Hoş geldin yakışıklı! [E] tuşuyla koltuğa otur, saç rengini ve ceket tarzını hemen yenileyelim.',
      rumor: 'Manifest konserine yeni saç stiliyle gidenler çok havalı görünüyor!',
      buildingId: b.id,
    };
  }
  if (b.category === 'toy_store') {
    return {
      id: `staff_${b.id}`,
      name: 'Oyuncakçı Emre Bey',
      role: 'OlipToyz Oyuncakçı',
      greeting: 'OlipToyz’a hoş geldiniz! [E] ile kumandalı Suvella, Peluş OlipAyı ve Alaz Tower yapı seti alabilirsiniz.',
      rumor: 'Alaz Kadir Devlet Okulu çıkışında çocuklar hep bizim vitrine geliyor.',
      buildingId: b.id,
    };
  }
  if (b.category === 'water_market') {
    return {
      id: `staff_${b.id}`,
      name: 'Su Marketi Görevlisi',
      role: 'OlipSu Marketi',
      greeting: 'OlipSu Marketi’ne hoş geldiniz! [E] tuşuyla 500 ml şişe su, 5L bidon veya buzlu kaynak suyu alabilirsiniz.',
      rumor: 'Aquapark ziyaretçileri yanlarına mutlaka buzlu OlipSu alıyor.',
      buildingId: b.id,
    };
  }
  if (b.category === 'clinic') {
    return {
      id: `staff_${b.id}`,
      name: 'Doktor Arda Bey',
      role: 'OlipTıp Kliniği',
      greeting: 'Geçmiş olsun! [E] tuşuyla muayene olabilir, enerjinizi %100 yenileyip OlipVitamin alabilirsiniz.',
      rumor: 'Acil durumlarda kapının önündeki OlipAmbulans 112 her an hazır!',
      buildingId: b.id,
    };
  }
  if (b.category === 'restaurant') {
    return {
      id: `staff_${b.id}`,
      name: 'Şef Hasan Usta',
      role: b.name,
      greeting: `${b.name} mutfağına hoş geldiniz! [E] tuşuna basıp sıcacık yemek ve içecek sipariş edebilirsiniz.`,
      rumor: 'İskender kebap ve taze simit enerjinizi anında yükseltir.',
      buildingId: b.id,
    };
  }
  if (b.category === 'concert') {
    return {
      id: `staff_${b.id}`,
      name: 'Manifest Sahne Ekibi',
      role: 'Manifest Konser Arenası',
      greeting: 'Manifest canlı konser alanına hoş geldin! [E] ile konseri başlatıp sahne ışıklarını ve müziği açabilirsin!',
      rumor: 'Konser başlayınca tüm kalabalık sahne önünde dans etmeye başlıyor!',
      buildingId: b.id,
    };
  }
  if (b.category === 'aquapark') {
    return {
      id: `staff_${b.id}`,
      name: 'Cankurtaran Can',
      role: 'Olipli Aquapark',
      greeting: 'Olipli Aquapark’a hoş geldin! [E] tuşuyla dev su kaydırağından kayıp havuzda serinleyebilirsin.',
      rumor: 'Kaydıraktan kaydıktan sonra OlipSu içmek enerjini tazeler!',
      buildingId: b.id,
    };
  }
  if (b.category === 'metro') {
    return {
      id: `staff_${b.id}`,
      name: 'OlipMetro İstasyon Şefi Emre',
      role: b.name,
      greeting: 'OlipMetro’ya hoş geldiniz! [E] tuşuyla OlipKart turnikesine kart basarak M1 ve M2 hatlarındaki 8 istasyona anında hızlı seyahat edebilirsiniz.',
      rumor: 'Tek biniş yalnızca 2 OLI; OlipKart bakiyenizi de buradan doldurabilirsiniz!',
      buildingId: b.id,
    };
  }
  if (b.category === 'lunapark') {
    return {
      id: `staff_${b.id}`,
      name: 'Lunapark Görevlisi Batu',
      role: 'Olipli Lunapark & Dönme Dolap',
      greeting: 'Olipli Lunapark’a hoş geldin! [E] tuşuna basıp 34 metrelik dev dönme dolaba binebilir veya Olipli Şans Çarkı’nı çevirerek OLI kazanabilirsin!',
      rumor: 'Şans Çarkı’nda 50 OLI büyük ödülünü yakalayan çok vatandaş oldu!',
      buildingId: b.id,
    };
  }
  if (b.category === 'garage') {
    return {
      id: `staff_${b.id}`,
      name: 'Baş Mekanik Usta Barış',
      role: 'OlipEnergy Modifiye Garajı',
      greeting: 'Garaja hoş geldin! [E] tuşuyla son sürdüğün aracı canlı 3D olarak dilediğin renge boyayabilir ve [Shift] OlipEnergy Turbo Paketini açtırabilirsin!',
      rumor: 'Turbo paketiyle yollarda çok hızlısın ama 85 km/s üstünde OlipPolice radarlarına dikkat et!',
      buildingId: b.id,
    };
  }
  if (b.category === 'raceway') {
    return {
      id: `staff_${b.id}`,
      name: 'Yarış Direktörü Kerem',
      role: 'OlipRaceway Hız & Drift Pisti',
      greeting: 'OlipRaceway’e hoş geldin! [E] tuşuyla Zaman Karşı Tur Yarışını başlatabilir, hız cezası olmadan tam gaz 4 kontrol noktasını geçip OLI kazanabilirsin!',
      rumor: '22 saniyenin altında tur atan sürücülere 100 OLI Altın Kupa ödülü veriyoruz!',
      buildingId: b.id,
    };
  }
  if (b.category === 'media_hq') {
    return {
      id: `staff_${b.id}`,
      name: 'Elif Şahin',
      role: 'OlipstanNews Baş Sunucusu',
      greeting: 'OlipstanNews canlı yayın stüdyosuna hoş geldin! [E] tuşuna basıp şehre kendi haber bültenini yayınlayabilir ve +35 OLI muhabir telifi kazanabilirsin.',
      rumor: 'Çatıdaki helipad pistimizde medya helikopterimiz her an son dakika çekimine hazır!',
      buildingId: b.id,
    };
  }
  if (b.category === 'gas_station') {
    return {
      id: `staff_${b.id}`,
      name: 'Pompacı Murat Usta',
      role: b.name,
      greeting: 'OlipOil Benzinci’ye hoş geldin! [E] tuşuna basıp aracına full depo yakıt alabilir, otomatik oto yıkamaya sokabilir veya yol marketinden içecek alabilirsin.',
      rumor: 'Yakıt göstergen %0’a düşerse aracın yavaşlar; pompaların yanından [R] ile inmeden de yakıt alabilirsin!',
      buildingId: b.id,
    };
  }
  if (b.category === 'bus_stop') {
    return {
      id: `staff_${b.id}`,
      name: 'Aloto Sefer Görevlisi Emre',
      role: b.name,
      greeting: 'Aloto Otobüs Durağı’na hoş geldiniz! [E] tuşuyla sadece 1.5 OLI’ye bilet alıp Olipli’nin istediğiniz durağına otobüs yolculuğu yapabilirsiniz.',
      rumor: 'Eğer duraktaki Aloto Şehir Otobüsü’nün direksiyonuna [F] ile geçerseniz [R] tuşuyla kendiniz otobüs şoförlüğü yapıp OLI kazanabilirsiniz!',
      buildingId: b.id,
    };
  }
  if (b.category === 'parking') {
    return {
      id: `staff_${b.id}`,
      name: 'Otopark Sorumlusu Kemal',
      role: b.name,
      greeting: 'OlipPark Katlı Otoparkı’na hoş geldiniz! [E] tuşuyla otopark bariyer ve fiş panelini açıp aracınızı park edebilir, çıkışta saatlik park ücretini ödeyebilirsiniz.',
      rumor: 'Başka bir semtteki katlı otoparka bıraktığınız aracınızı da küçük bir vale ücretiyle buradan çağırabilirsiniz!',
      buildingId: b.id,
    };
  }
  if (b.category === 'museum') {
    return {
      id: `staff_${b.id}`,
      name: 'Prof. Dr. Zeynep Kaya',
      role: 'Müze Küratörü',
      greeting: 'Olipstan Ulusal Tarih & Bilim Müzesi’ne hoş geldiniz! Salondaki 5 sergiden dilediğinizin yanına yürüyüp [E] tuşuna basarak üç dilli tarihî bilgileri okuyabilirsiniz.',
      rumor: 'Antik Gordion eserleri, ilk OLI banknotları ve 7 Mart 21.15 Tarihî Saati bu galeride sergileniyor!',
      buildingId: b.id,
    };
  }
  if (b.category === 'cld_restaurant' || b.category === 'cld_prayer') {
    return {
      id: `staff_${b.id}`,
      name: b.category === 'cld_restaurant' ? 'CLD Şef Aşçı Salih Usta' : 'CLD Namaz Meclisi Görevlisi',
      role: b.name,
      greeting:
        b.category === 'cld_restaurant'
          ? 'CLD – Cumhuriyet Lezzet Dünyası 1. Kat Restoran bölümüne hoş geldiniz! Açık mutfak, kasalar ve aile masalarımız hizmetinizde.'
          : 'CLD – Namaz Meclisi özel girişine hoş geldiniz! Asansör ve merdivenle 2., 3. ve 4. kat Namaz Meclisi bölümlerine çıkabilirsiniz.',
      rumor: 'Restoranımız 1. katta, Namaz Meclisi salonlarımız ise ayrı girişli 2., 3. ve 4. katlardadır.',
      buildingId: b.id,
    };
  }
  if (b.category === 'university') {
    return {
      id: `staff_${b.id}`,
      name: 'Prof. Dr. Alaz Kadir Dekanı',
      role: 'Alaz Kadir Üniversitesi',
      greeting: 'Alaz Kadir Üniversitesi Rektörlüğü ve Kampüsü’ne hoş geldiniz! [E] tuşuyla fakülteleri, kütüphaneyi, yurtları, kantini ve konferans salonunu ziyaret edebilirsiniz.',
      rumor: 'Üniversite kütüphanesinde ders çalışıp kantinde nakit OLI banknotla taze kahve alabilirsiniz!',
      buildingId: b.id,
    };
  }
  if (b.category === 'beach') {
    return {
      id: `staff_${b.id}`,
      name: 'Sahil İşletmecisi Deniz Bey',
      role: 'Olipstan Sahili & Restoran',
      greeting: 'Olipstan Sahili’ne hoş geldiniz! Altın kumsal, 3 ahşap iskele, şezlonglar ve deniz manzaralı restoran-kafelerimiz emrinizde. [E] ile menüyü açın.',
      rumor: 'Şezlonglarda güneşlenip deniz havası alırsanız enerjiniz hızla yükselir.',
      buildingId: b.id,
    };
  }
  if (b.category === 'market') {
    return {
      id: `staff_${b.id}`,
      name: 'Pazar Kâhyası Salih Efendi',
      role: 'Olipstan Pazarı',
      greeting: 'Olipstan Pazarı’na hoş geldin! Meyve-sebze, kıyafet, elektronik ve baharat tezgâhlarında [E] ile fiziksel OLI banknotlarıyla pazarlık yapabilirsin.',
      rumor: 'Satıcıların elindeki kağıt OLI banknotlarını görüyor musun? Nakit pazarlıkla %25’e varan indirim alabilirsin!',
      buildingId: b.id,
    };
  }
  if (b.category === 'historic') {
    return {
      id: `staff_${b.id}`,
      name: 'Eski Çarşı Ustası Haydar Bey',
      role: 'Saksunk – Eski Şehir',
      greeting: 'Tarihî Saksunk Surları ve Eski Çarşı’ya hoş geldiniz! [E] tuşuyla taş sokaklardaki geleneksel dükkânlardan fiziksel OLI banknotlarıyla alışveriş yapabilirsiniz.',
      rumor: 'Saksunk surları Olipstan’ın en eski yerleşimidir; çarşıda 500 OLI’ye kadar banknotlar el değiştirir.',
      buildingId: b.id,
    };
  }
  if (b.category === 'island') {
    return {
      id: `staff_${b.id}`,
      name: 'Kaptan Tarık · OlipMarin Feneri',
      role: 'Zeytin Adası & Marin Kulesi',
      greeting: 'Zeytin Adası’na hoş geldiniz! Teknenizi kuzey iskelemize bağlayıp Ada Kafe’de dinlenebilir veya fener kulesinden Olipstan Sahili’ni seyredebilirsiniz.',
      rumor: 'Teknenizle [R] tuşuna basarsanız Liman, İskeleler ve Zeytin Adası arasında VIP Deniz Seferi başlatabilirsiniz!',
      buildingId: b.id,
    };
  }
  if (b.id === 'pepsi_robot_statue') {
    return {
      id: `staff_${b.id}`,
      name: 'Meydan Rehberi Emir Bey',
      role: 'Pepsi Robotu Heykeli · Oranboğa',
      greeting: 'Oranboğa Havalimanı önündeki ünlü Pepsi Robotu Heykeli’ne hoş geldiniz! Çarklı hasır şapkası, PEPSI AD rozeti ve 4 pirinç örümcek bacağıyla şehrimizin sevilen simgesidir.',
      rumor: 'Heykelin altındaki üç dilli plakette PEPSİ ROBOTU HEYKELİ yazar; [E] ile anıt bilgisini okuyup fotoğraf çekebilirsiniz!',
      buildingId: b.id,
    };
  }
  if (b.category === 'weapon_shop') {
    return {
      id: `staff_${b.id}`,
      name: 'Poligon Ustası Hakan',
      role: 'OlipSavunma Silah & Poligonu',
      greeting: 'OlipSavunma’ya hoş geldin Cem! [E] ile ruhsatlı teçhizat kataloğunu inceleyip mermi stoklayabilir veya atış poligonunu kullanabilirsin.',
      rumor: 'Tabanca, hafif makineli, pompalı ve piyade tüfeği envanterinde [Tab] menüsünden anında değiştirilebilir.',
      buildingId: b.id,
    };
  }
  if (b.category === 'congress') {
    return {
      id: `staff_${b.id}`,
      name: 'Genel Sekreter Aslıhan',
      role: 'Olipstan Kongre Merkezi',
      greeting: 'Olipstan Kongre Merkezi’ne hoş geldiniz! Burada uluslararası diplomasi zirveleri ve büyük şehir çalıştayları düzenlenir.',
      rumor: 'Ana salondaki [E] kürsü menüsünden zirve oturumlarına katılıp şehircilik ödeneği kazanabilirsiniz.',
      buildingId: b.id,
    };
  }
  if (b.category === 'mint') {
    return {
      id: `staff_${b.id}`,
      name: 'Baş Darphaneci Haluk Bey',
      role: 'OlipDarphane · Banknot Basım Merkezi',
      greeting: 'OlipDarphane’ye hoş geldin! [E] tuşuyla yüksek güvenlikli basım tezgâhını açıp yeni seri OLI banknotları basabilirsin.',
      rumor: '50, 100, 200 ve 500 OLI kalıplarımız altın rezerv mührüyle basılır!',
      buildingId: b.id,
    };
  }
  if (b.category === 'mosque') {
    return {
      id: `staff_${b.id}`,
      name: 'İmam Hafız Yusuf Hoca',
      role: 'Olipstan Ulu Camii',
      greeting: 'Olipstan Ulu Camii’ne hoş geldiniz. [E] tuşuyla ibadet ve huzur panelini açıp dinlenebilir, sadaka bırakabilir veya misafirhanede uyuyabilirsiniz.',
      rumor: 'İki minaremiz ve turkuaz kubbemiz Olipli’nin doğu ufkuna huzur verir.',
      buildingId: b.id,
    };
  }
  if (b.category === 'military_academy') {
    return {
      id: `staff_${b.id}`,
      name: 'Komutan Albay Tamer',
      role: 'Olipstan Askerlik Okulu · Özel Harekat',
      greeting: 'Asker! [E] tuşuyla Suriye sınır ötesi GİZLİ operasyon brifingini açabilir veya saha Yardım Kiti alabilirsin.',
      rumor: 'Gizlilik çok önemli: alarm çalmadan hedefleri temizlersen haberlere sızmaz ve tam gizlilik ödülü alırsın!',
      buildingId: b.id,
    };
  }
  if (b.category === 'apartment_site') {
    return {
      id: `staff_${b.id}`,
      name: 'Site Yöneticisi Mehmet Bey',
      role: b.name,
      greeting: `${b.name} apartmanlarına hoş geldiniz! [E] ile dairenizi yönetip yatakta uyuyabilir ve +8 saat dinlenebilirsiniz.`,
      rumor: 'Site avlusunda Yardım Kiti noktası ve sakin otoparkı da mevcuttur.',
      buildingId: b.id,
    };
  }
  if (b.category === 'office_tower') {
    return {
      id: `staff_${b.id}`,
      name: 'Operasyon Direktörü Selin Hanım',
      role: 'OlipBusiness Ofis & Plaza',
      greeting: 'OlipBusiness Ofis Kulelerine hoş geldiniz! [E] ile ofis vardiyası yapıp OLI kazanabilir veya üst kattaki yönetici süitinde uyuyabilirsiniz.',
      rumor: 'İkiz cam kulelerimizin gökyüzü köprüsünden tüm doğu yakası görünür.',
      buildingId: b.id,
    };
  }
  if (b.category === 'alazbull') {
    return {
      id: `staff_${b.id}`,
      name: 'ALAZBULL Kaptan Barış',
      role: 'ALAZBULL Stunt Parkı & İçecek Barı',
      greeting: 'ALAZBULL Arenası’na hoş geldin! Şehirdeki tek rampa atlayışları burada! [E] ile soğuk ALAZBULL Enerji İçeceği içip stunt aracı çağırabilirsin.',
      rumor: 'ALAZBULL içeceği içtikten sonra 4 mega rampamızdan atlarsan ekstra sponsor OLI bonusu kazanırsın!',
      buildingId: b.id,
    };
  }
  if (b.category === 'shoe_shop') {
    return {
      id: `staff_${b.id}`,
      name: 'Kundura Ustası Kerim Usta',
      role: 'Alaz Kundura & Ayakkabıcı',
      greeting: 'Alaz Kundura’ya hoş geldin! [E] tuşuyla OlipKoşu spor ayakkabı alıp yürüme hızını artırabilir ya da ayakkabılarını lostrada boyatıp tamir ettirebilirsin.',
      rumor: 'Hakiki deri kunduralarımız ve hafif tabanlı koşu ayakkabılarımız el işçiliğiyle yapılır.',
      buildingId: b.id,
    };
  }
  if (b.category === 'car_mechanic') {
    return {
      id: `staff_${b.id}`,
      name: 'Baş Oto Tamirci Hasan Usta',
      role: 'Usta Hasan Oto Tamircisi',
      greeting: 'Oto tamirhanemize hoş geldin! [E] tuşuyla hasarlı aracını onartabilir, motor tuningiyle +%20 hız kazandırabilir, lastik-fren bakımı ve tam yakıt ikmali yaptırabilirsin.',
      rumor: 'Motor ve balans ayarını aksatmayan şoförler Olipli bulvarlarında bile kaymak gibi sürer!',
      buildingId: b.id,
    };
  }
  if (b.category === 'expo_live') {
    return {
      id: `staff_${b.id}`,
      name: 'EXPO Direktörü Deniz Hanım',
      role: 'Olipstan EXPO Live',
      greeting: 'Olipstan EXPO Live’a hoş geldiniz! [E] tuşuyla günün özel sergisini, robot gösterisini ve konser sahnesi programını yönetebilirsiniz.',
      rumor: 'Dışarıdaki açık hava pavyonlarında ülke kültürleri ve Mossernam prototipleri sergileniyor!',
      buildingId: b.id,
    };
  }
  if (b.category === 'jelly_factory') {
    return {
      id: `staff_${b.id}`,
      name: 'Baş Şeker Ustası Şef Murat',
      role: 'Olipstan Jelibon Fabrikası',
      greeting: 'OlipJelibon Fabrikasına hoş geldin! Arkamızdaki canlı üretim bandında çilek, elma ve tropikal jelibonlar paketleniyor. [E] ile tur atıp satın alabilirsin.',
      rumor: 'Dev Fabrika Parti Kutusu enerjini neredeyse tamamen doldurur!',
      buildingId: b.id,
    };
  }
  if (b.category === 'electronics_mega') {
    return {
      id: `staff_${b.id}`,
      name: 'Teknoloji Danışmanı Mert',
      role: 'OlipTech Devasa Elektronik Mağazası',
      greeting: 'OlipTech Mega Store’a hoş geldin! [E] ile OlipPhone, OlipBook Pro, 4K QLED TV ve OlipStation 5 cihazlarını demo alanında deneyip satın alabilirsin.',
      rumor: 'Demo standlarımızda her cihazı satın almadan önce canlı test edebilirsin.',
      buildingId: b.id,
    };
  }
  if (b.category === 'cable_car') {
    return {
      id: `staff_${b.id}`,
      name: 'Teleferik Şefi Kaptan Erkan',
      role: b.name,
      greeting: `${b.name} terminaline hoş geldiniz! [E] tuşuyla tek biniş bilet veya Sınırsız Teleferik Kartı alıp kabine binerek dağ zirvesine çıkabilirsiniz.`,
      rumor: 'Yolculuk sırasında kabinin camından tüm Olipli’yi ve dağ hava değişimini izleyebilirsiniz.',
      buildingId: b.id,
    };
  }
  if (b.category === 'mountain') {
    return {
      id: `staff_${b.id}`,
      name: b.id === 'gadulu_dagi' ? 'Dağ Rehberi Alper' : 'Kanyon Rehberi Ece',
      role: b.name,
      greeting: `${b.name} tesisine hoş geldiniz! [E] ile sıcak dağ ikramlarından tadabilir, hava durumunu ve zirve seyir noktalarını inceleyebilirsiniz.`,
      rumor: 'Zirvede şehir merkezinden farklı olarak kar, sis veya sert dağ rüzgarı yaşanabilir.',
      buildingId: b.id,
    };
  }
  if (b.id === 'alaz_kadir_school') {
    return {
      id: `staff_${b.id}`,
      name: 'Müdür Mehmet Emin Bey',
      role: 'Alaz Kadir Devlet Okulu',
      greeting:
        'Alaz Kadir Devlet Okulu’na hoş geldiniz! Doğumuzda İlkokulumuz, batımızda renkli Anaokulumuz ve güney avlumuzda Çocuk Oyun & Bilim Parkımız var. [E] ile kampüs panelini açabilirsiniz.',
      rumor: 'Sabahları kampüs önündeki iki sarı okul servisi ücretsiz mahalle turu yapar!',
      buildingId: b.id,
    };
  }
  if (b.id === 'alaz_kadir_ilkokulu') {
    return {
      id: `staff_${b.id}`,
      name: 'Sınıf Öğretmeni Ayşe Hoca',
      role: 'Alaz Kadir Devlet Okulu İlkokulu',
      greeting:
        'Alaz Kadir İlkokulu’na hoş geldiniz! [E] tuşuyla okuma-yazma ve matematik dersine katılabilir, avlumuzda seksek oynayabilir veya okul kantininden beslenme çantası alabilirsiniz.',
      rumor: 'Hemen yan tarafta minik kardeşlerimiz için Anaokulu ve güneyde Gökkuşağı Kaydıraklı Oyun Parkımız bulunuyor!',
      buildingId: b.id,
    };
  }
  if (b.id === 'alaz_kadir_anaokulu') {
    return {
      id: `staff_${b.id}`,
      name: 'Anaokulu Öğretmeni Elif Abla',
      role: 'Alaz Kadir Devlet Okulu Anaokulu',
      greeting:
        'Renkli kalem kapılı Alaz Kadir Anaokulu’na hoş geldin! [E] ile pastel boyama atölyesine, masal saatine veya sıcak süt & kurabiye ikramına katılabilirsin.',
      rumor: 'Her sabah taze kurabiyemiz ve ılık sütümüz miniklere tam enerji verir!',
      buildingId: b.id,
    };
  }
  if (b.id === 'alaz_kadir_kampus_park') {
    return {
      id: `staff_${b.id}`,
      name: 'Bilim & Oyun Rehberi Can Öğretmen',
      role: 'Çocuk Oyun Parkı & STEM Bilim Köşkü',
      greeting:
        'Alaz Kadir Çocuk Parkı ve STEM Köşkü’ne hoş geldin! [E] tuşuyla salıncakta sallanabilir, gökkuşağı kaydıraktan kayabilir veya Güneş Sistemi atölyesinde deney yapabilirsin.',
      rumor: 'Kampüsün 4 birimi yürüyüş yoluyla birbirine bağlıdır; parktan tüm okullara anında geçebilirsin!',
      buildingId: b.id,
    };
  }
  return {
    id: `staff_${b.id}`,
    name: `${b.brand || b.name} Görevlisi`,
    role: b.name,
    greeting: `${b.name} içine hoş geldiniz! [E] tuşuyla işlem masasını kullanabilir veya içeriyi gezebilirsiniz.`,
    rumor: 'Şehirde yeni bir kurye veya VIP transfer görevi isterseniz hemen teklif verebilirim.',
    buildingId: b.id,
  };
}

export function populateInteriorScene(
  world: BuiltWorld,
  b: BuildingLandmark,
  maxAniso: number,
  ownedPets: string[] = [],
  ownedItems: string[] = [],
  collectedRibbonIds: Set<string> = new Set()
) {
  const group = world.interiorPropsGroup;
  const hasPs5 = ownedItems.includes('ps5_olipstan_edition');
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
  }
  world.museumExhibitMeshes.length = 0;
  world.conveyorJellies.length = 0;

  // Show physical OLI banknote in cashier/staff NPC hand in shops, markets, bank & historic bazaars
  const cashCategories = new Set(['market', 'historic', 'beach', 'island', 'university', 'commerce', 'restaurant', 'bank', 'water_market', 'toy_store']);
  if (cashCategories.has(b.category)) {
    world.interiorNpc.handNote.visible = true;
    setHumanoidHandNoteDenom(
      world.interiorNpc,
      b.category === 'bank' ? 500 : b.category === 'historic' ? 200 : b.category === 'market' ? 100 : 50
    );
    world.interiorNpc.rightArm.rotation.x = -0.55;
  } else {
    world.interiorNpc.handNote.visible = false;
    world.interiorNpc.rightArm.rotation.x = 0;
  }

  const deskMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.8 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.7 });

  const tri = getBuildingTrilingual(b);
  // Mandatory Trilingual Main Header Sign on Back Wall
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(12.5, 2.8, 0.2),
    new THREE.MeshStandardMaterial({
      map: createTrilingualSignTexture(tri.ar, tri.tr, tri.en, '#0f172a', '#ffffff', '#84cc16', maxAniso),
      emissive: 0x1e293b,
      emissiveIntensity: 0.35,
    })
  );
  signMesh.position.set(0, 5.0, -11.65);
  group.add(signMesh);

  // Service Desk (at local z = -9.5 => world z = 1190.5)
  const desk = new THREE.Mesh(new THREE.BoxGeometry(6, 1.15, 1.6), b.category === 'property' ? woodMat : deskMat);
  desk.position.set(0, 0.58, -9.5);
  group.add(desk);

  // Category-tailored 3D interior furniture
  if (b.category === 'property') {
    // Cozy Living Room + Bedroom inside Player's House / Villa
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.05, 6),
      new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 })
    );
    rug.position.set(-2, 0.06, -1);
    group.add(rug);

    // Sofa + Coffee table + TV stand (watchable with [K]!)
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 1.4), sofaMat);
    sofa.position.set(-4.5, 0.48, -1);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.8, 0.35), sofaMat);
    sofaBack.position.set(-4.5, 1.0, -1.55);
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 1.2), woodMat);
    table.position.set(-4.5, 0.28, 1.2);
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.7, 0.9), woodMat);
    tvStand.position.set(-4.5, 0.36, 4.5);
    const tvScreen = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.6, 0.12),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPSTAN TV', '[K] TELEVİZYON İZLE', '#09090b', '#ffffff', '#ef4444', maxAniso),
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
      })
    );
    tvScreen.position.set(-4.5, 1.6, 4.5);
    group.add(sofa, sofaBack, table, tvStand, tvScreen);
    if (hasPs5) {
      const ps5 = createPs5OlipstanMesh();
      ps5.position.set(-2.95, 0.72, 4.45);
      ps5.rotation.y = Math.PI;
      group.add(ps5);
    }

    // Bed on right side
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 4.2), woodMat);
    bedFrame.position.set(7.5, 0.3, -3);
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.35, 3.8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
    );
    mattress.position.set(7.5, 0.72, -3);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.38, 2.2), oliveMat);
    blanket.position.set(7.5, 0.74, -2.1);
    group.add(bedFrame, mattress, blanket);

    // Render Player's Adopted 3D Pets inside their home!
    ownedPets.forEach((petId, idx) => {
      const petCfg = PET_CATALOG.find((p) => p.id === petId);
      if (!petCfg) return;
      const petMesh = createPetMesh(petCfg.id, petCfg.color);
      petMesh.position.set(-1.5 + idx * 1.4, 0.1, -0.4 + (idx % 2) * 1.2);
      petMesh.rotation.y = Math.PI / 6 + idx * 0.4;
      group.add(petMesh);
    });
  } else if (b.category === 'pet_store') {
    // 3D Pet Store Display Pens with cute animals
    const penMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.35 });
    PET_CATALOG.forEach((pet, idx) => {
      const px = -9 + idx * 6;
      const stand = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 3.0), penMat);
      stand.position.set(px, 0.32, -3.5);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 2.8), glassMat);
      glass.position.set(px, 1.3, -3.5);
      const petMesh = createPetMesh(pet.id, pet.color);
      petMesh.position.set(px, 0.65, -3.5);
      petMesh.scale.setScalar(1.35);
      const label = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.65, 0.12),
        new THREE.MeshStandardMaterial({
          map: createSignTexture(pet.name.toUpperCase(), `${pet.priceOli} OLI`, '#065f46', '#ffffff', '#fbbf24', maxAniso),
        })
      );
      label.position.set(px, 2.35, -3.5);
      group.add(stand, glass, petMesh, label);
    });
  } else if (b.category === 'government' || b.category === 'embassy') {
    // Red ceremonial carpet + Flag banners + Marble columns
    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.04, 18),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 })
    );
    carpet.position.set(0, 0.06, 0);
    group.add(carpet);

    if (b.id === 'presidential_palace') {
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 1.3, 0.2),
        new THREE.MeshStandardMaterial({
          map: createSignTexture(
            `BAŞKAN ${OLIPSTAN_PRESIDENT.toUpperCase()}`,
            'OLİPSTAN CUMHURİYETİ MAKAMI',
            '#451a03',
            '#fef08a',
            '#facc15',
            maxAniso
          ),
        })
      );
      plaque.position.set(0, 2.9, -11.6);
      group.add(plaque);
    }

    const flagTex =
      b.category === 'embassy' && b.countryCode && b.countryCode !== 'OL'
        ? world.embassyFlagTexs[b.countryCode as EmbassyCountryCode] || world.olipstanFlagTex
        : world.olipstanFlagTex;
    for (const fx of [-8.5, 8.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.8, 8), goldMat);
      pole.position.set(fx, 2.4, -10.2);
      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.1),
        new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide })
      );
      banner.position.set(fx, 3.6, -10.1);
      group.add(pole, banner);
    }

    for (const px of [-9.5, 9.5]) {
      for (const pz of [-4, 4]) {
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.65, 6.8, 12),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
        );
        col.position.set(px, 3.4, pz);
        group.add(col);
      }
    }
  } else if (b.category === 'bank') {
    // Vault door + gold bars + Framed Paper OLI Banknote Exhibition + waiting bench
    const vault = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.2, 0.5, 20),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 })
    );
    vault.rotation.x = Math.PI / 2;
    vault.position.set(-8.5, 2.4, -11.5);
    const goldStack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 1.2), goldMat);
    goldStack.position.set(7.5, 0.45, -7);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(5, 0.7, 1.2), sofaMat);
    bench.position.set(-7.5, 0.38, 3);

    // Official Paper OLI Banknotes framed on right wall
    const note100 = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 2.7, 0.14),
      new THREE.MeshStandardMaterial({ map: createOliBanknoteTexture(100, maxAniso), roughness: 0.35 })
    );
    note100.position.set(8.2, 3.4, -11.6);
    group.add(vault, goldStack, bench, note100);
  } else if (b.category === 'airport') {
    // Check-in screens + Baggage carousel + Boarding seats
    const carousel = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.55, 8, 20), deskMat);
    carousel.rotation.x = Math.PI / 2;
    carousel.position.set(-7.5, 0.55, -2);
    const gateScreen = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 1.8, 0.2),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPSTAN AIR', 'TEK YÖN 50 · GİDİŞ-DÖNÜŞ 180 OLI', '#0c4a6e', '#ffffff', '#38bdf8', maxAniso),
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
      })
    );
    gateScreen.position.set(7.5, 3.6, -11.4);
    const seats = new THREE.Mesh(new THREE.BoxGeometry(6, 0.7, 1.3), sofaMat);
    seats.position.set(6.5, 0.38, 2.5);
    group.add(carousel, gateScreen, seats);
  } else if (b.category === 'secret') {
    // SOLLA Radar Hologram Table + Server Racks
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.6, roughness: 0.4 });
    for (const sx of [-9, -6, 6, 9]) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.2, 1.4), rackMat);
      rack.position.set(sx, 2.1, -6);
      group.add(rack);
    }
    const holoTable = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 1.1, 16), rackMat);
    holoTable.position.set(0, 0.55, -1);
    const holoGlow = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xef4444, wireframe: true })
    );
    holoGlow.position.set(0, 2.2, -1);
    group.add(holoTable, holoGlow);
  } else if (b.category === 'family_home' || b.category === 'friend_home') {
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.05, 6),
      new THREE.MeshStandardMaterial({ color: b.category === 'family_home' ? 0xb45309 : 0x1d4ed8, roughness: 0.9 })
    );
    rug.position.set(-2, 0.06, -1);
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 1.4), sofaMat);
    sofa.position.set(-4.5, 0.48, -1);
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 1.5), woodMat);
    table.position.set(5.5, 0.36, -2);
    const tvScreen = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.6, 0.12),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(
          b.category === 'family_home' ? 'AİLE SOFRASI & TV' : 'OYUN KONSOLU & TV',
          '[K] TV İZLE · [E] ETKİLEŞİM',
          '#09090b',
          '#ffffff',
          '#facc15',
          maxAniso
        ),
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
      })
    );
    tvScreen.position.set(-4.5, 1.6, 4.5);
    group.add(rug, sofa, table, tvScreen);

    if (hasPs5 || b.id === 'house_friend_kaan') {
      const ps5 = createPs5OlipstanMesh();
      ps5.position.set(-2.95, 0.1, 4.45);
      ps5.rotation.y = Math.PI;
      group.add(ps5);
    }
  } else if (b.category === 'showroom') {
    const car = createVehicleMesh('mossernam_suvella', 0x608400, maxAniso);
    car.group.position.set(-5.5, 0.08, -1.5);
    car.group.rotation.y = Math.PI / 5;
    const moto = createVehicleMesh('motorcycle', 0xeab308, maxAniso);
    moto.group.position.set(6.5, 0.08, -1.5);
    moto.group.rotation.y = -Math.PI / 5;
    group.add(car.group, moto.group);
  } else if (b.category === 'barber') {
    const chair = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.4), new THREE.MeshStandardMaterial({ color: 0xb91c1c }));
    chair.position.set(-5.5, 0.6, -2);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 0.15), new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.9, roughness: 0.1 }));
    mirror.position.set(-5.5, 2.2, -5.5);
    group.add(chair, mirror);
  } else if (b.category === 'water_market') {
    const jugMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.15, transparent: true, opacity: 0.85 });
    for (let j = 0; j < 6; j++) {
      const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 1.05, 12), jugMat);
      jug.position.set(-8 + (j % 3) * 1.4, 0.58, -4 + Math.floor(j / 3) * 2.2);
      group.add(jug);
    }
  } else if (b.category === 'toy_store') {
    const toyColors = [0xef4444, 0xfacc15, 0x3b82f6, 0xec4899];
    toyColors.forEach((tc, idx) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), new THREE.MeshStandardMaterial({ color: tc }));
      box.position.set(-7 + idx * 4.5, 0.8, -3);
      group.add(box);
    });
  } else if (b.category === 'clinic') {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 4.4), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    bed.position.set(-6, 0.45, -2);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.2), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    cross.position.set(-6, 2.8, -11.5);
    group.add(bed, cross);
  } else if (b.category === 'restaurant') {
    for (const tx of [-7, 7]) {
      const table = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.8, 12), woodMat);
      table.position.set(tx, 0.45, -1);
      group.add(table);
    }
    if (b.id === 'madasco_rest') {
      const oven = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 2.4, 1.8),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 })
      );
      oven.position.set(-7.5, 1.2, -9.8);
      const ember = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.7, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 1.5 })
      );
      ember.position.set(-7.5, 1.0, -8.88);
      const madascoBoard = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 2.0, 0.16),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('MADASCO MUTFAĞI', 'PİZZA · BURGER · EVE TESLİMAT', '#991b1b', '#ffffff', '#facc15', maxAniso),
          emissive: 0x991b1b,
          emissiveIntensity: 0.35,
        })
      );
      madascoBoard.position.set(7.2, 3.1, -11.4);
      group.add(oven, ember, madascoBoard);
    }
  } else if (b.category === 'aquapark') {
    const pool = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 8), new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.1 }));
    pool.position.set(0, 0.12, -1);
    group.add(pool);
  } else if (b.category === 'concert') {
    const speakerL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 2.0), deskMat);
    speakerL.position.set(-8, 2.1, -6);
    const speakerR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 2.0), deskMat);
    speakerR.position.set(8, 2.1, -6);
    group.add(speakerL, speakerR);
  } else if (b.category === 'metro') {
    // 3D Underground Metro Platform, Yellow Tactile Safety Strip, Turnstiles, and Parked OlipMetro Train
    const safetyStrip = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.06, 0.6),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
    );
    safetyStrip.position.set(0, 0.06, -4.6);
    const trackBed = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.05, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 })
    );
    trackBed.position.set(0, 0.03, -7.1);

    // 3D OlipMetro Train parked along platform!
    const trainBody = new THREE.Mesh(
      new THREE.BoxGeometry(21, 3.1, 2.7),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.25 })
    );
    trainBody.position.set(-1, 1.65, -7.1);
    const trainStripe = new THREE.Mesh(
      new THREE.BoxGeometry(21.1, 0.75, 2.74),
      oliveMat
    );
    trainStripe.position.set(-1, 1.55, -7.1);
    const trainWinMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.65,
    });
    for (let wx = -9; wx <= 7; wx += 3.2) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.95, 2.78), trainWinMat);
      win.position.set(wx, 2.25, -7.1);
      group.add(win);
    }
    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.45, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 1.8 })
    );
    headlight.position.set(9.55, 1.1, -7.1);

    // 3D OlipKart Contactless Turnstiles in the foreground
    const gateSteel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 });
    const readerGlow = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x10b981, emissiveIntensity: 1.4 });
    for (const tx of [-3.2, -1.2, 0.8, 2.8]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.15, 1.4), gateSteel);
      pillar.position.set(tx, 0.6, 1.8);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.32), readerGlow);
      pad.position.set(tx, 1.2, 2.2);
      group.add(pillar, pad);
    }

    // Illuminated Metro Line Map Sign on Back Wall
    const mapBoard = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 2.3, 0.16),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('M1 ZEYTİN · M2 BAŞKENT', 'OLİPKART BAS & HIZLI SEYAHAT [E]', '#0c4a6e', '#ffffff', '#84cc16', maxAniso),
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
      })
    );
    mapBoard.position.set(-7.8, 2.9, -11.5);
    group.add(safetyStrip, trackBed, trainBody, trainStripe, headlight, mapBoard);
  } else if (b.category === 'lunapark') {
    // 3D Prize Wheel Board + Colorful Carnival Pillars
    const wheelStand = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 2.6, 10), deskMat);
    wheelStand.position.set(-6.5, 1.3, -4);
    const prizeWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.3, 0.28, 16),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('ŞANS ÇARKI', '50 OLI BÜYÜK ÖDÜL!', '#be185d', '#ffffff', '#facc15', maxAniso),
        emissive: 0xdb2777,
        emissiveIntensity: 0.4,
      })
    );
    prizeWheel.rotation.x = Math.PI / 2;
    prizeWheel.position.set(-6.5, 3.0, -3.7);
    const pillarColors = [0xfacc15, 0x3b82f6, 0xef4444, 0x10b981];
    pillarColors.forEach((pc, idx) => {
      const pMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 5.5, 12),
        new THREE.MeshStandardMaterial({ color: pc, emissive: pc, emissiveIntensity: 0.25 })
      );
      pMesh.position.set(idx < 2 ? -10 : 10, 2.75, idx % 2 === 0 ? -5 : 3);
      group.add(pMesh);
    });
    group.add(wheelStand, prizeWheel);
  } else if (b.category === 'garage') {
    // 3D Car Lift with Mossernam Suvella + Tool Rack + OlipEnergy Pump
    const liftBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.55, 8.2), deskMat);
    liftBase.position.set(-4.5, 0.28, -2);
    const demoCar = createVehicleMesh('mossernam_suvella', 0xdc2626, maxAniso);
    demoCar.group.position.set(-4.5, 0.56, -2);
    demoCar.group.rotation.y = Math.PI / 7;
    const toolRack = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.4, 0.8),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 })
    );
    toolRack.position.set(7.5, 1.2, -5.5);
    const fuelPump = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.3, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x608400, emissive: 0x365314, emissiveIntensity: 0.35 })
    );
    fuelPump.position.set(7.5, 1.15, 1);
    group.add(liftBase, demoCar.group, toolRack, fuelPump);
  } else if (b.category === 'raceway') {
    // 3D Raceway Trophy Case, Tire Stack & Telemetry Screen
    const trophyPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), deskMat);
    trophyPedestal.position.set(-7, 0.7, -4);
    const trophyCup = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.25, 0.9, 12), goldMat);
    trophyCup.position.set(-7, 1.85, -4);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.85 });
    for (let t = 0; t < 3; t++) {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.28, 8, 16), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(7.5, 0.3 + t * 0.52, -4);
      group.add(tire);
    }
    const telemetry = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 2.2, 0.16),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPRACEWAY TELEMETRİ', 'ALTIN KUPA HEDEFİ: < 22.0 SN', '#7f1d1d', '#ffffff', '#facc15', maxAniso),
        emissive: 0xdc2626,
        emissiveIntensity: 0.35,
      })
    );
    telemetry.position.set(7, 3.0, -11.5);
    group.add(trophyPedestal, trophyCup, telemetry);
  } else if (b.category === 'media_hq') {
    // 3D Live TV Broadcast Studio (Anchor Desk, Cameras, Green Screen Wall)
    const greenWall = new THREE.Mesh(
      new THREE.BoxGeometry(11, 4.2, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x15803d, emissiveIntensity: 0.25, roughness: 0.7 })
    );
    greenWall.position.set(-6.5, 2.2, -11.4);
    const liveBadge = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1.2, 0.2),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPSTAN NEWS', 'CANLI YAYIN STÜDYOSU', '#b91c1c', '#ffffff', '#facc15', maxAniso),
        emissive: 0xef4444,
        emissiveIntensity: 0.55,
      })
    );
    liveBadge.position.set(7.5, 3.2, -11.4);
    for (const cx of [-4.5, 4.5]) {
      const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.35, 1.6, 8), deskMat);
      tripod.position.set(cx, 0.8, 0.5);
      const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 1.1), deskMat);
      camBody.position.set(cx, 1.75, 0.5);
      group.add(tripod, camBody);
    }
    group.add(greenWall, liveBadge);
  } else if (b.category === 'gas_station') {
    // 3D OlipOil Market Shelves, Coffee Machine & Fuel Payment Terminal
    const fridge = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.35 })
    );
    fridge.position.set(-7.5, 1.4, -5.5);
    const oilRack = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 2.2, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 })
    );
    oilRack.position.set(7.5, 1.1, -4.5);
    const pumpSign = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 2.0, 0.16),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPOİL 98 AKARYAKIT', 'FULL DEPO 3 OLI · OTO YIKAMA 5 OLI', '#14532d', '#ffffff', '#facc15', maxAniso),
        emissive: 0x15803d,
        emissiveIntensity: 0.35,
      })
    );
    pumpSign.position.set(-7, 3.0, -11.5);
    group.add(fridge, oilRack, pumpSign);
  } else if (b.category === 'bus_stop') {
    // 3D Bus Lounge / Ticket Kiosk with Aloto Bus Route Map & Benches
    const busDisplay = createVehicleMesh('aloto_bus', 0x166534, maxAniso);
    busDisplay.group.scale.setScalar(0.55);
    busDisplay.group.position.set(-6.5, 0.08, -3.5);
    busDisplay.group.rotation.y = Math.PI / 5;
    const bench = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.75, 1.3), oliveMat);
    bench.position.set(6.5, 0.4, 1.2);
    const routeBoard = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 2.2, 0.16),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('ALOTO OTOBÜS HATLARI', 'TEK BİNİŞ 1.5 OLI · 5 DURAK', '#14532d', '#ffffff', '#facc15', maxAniso),
        emissive: 0x15803d,
        emissiveIntensity: 0.35,
      })
    );
    routeBoard.position.set(6.8, 3.1, -11.5);
    group.add(busDisplay.group, bench, routeBoard);
  } else if (b.category === 'parking') {
    // 3D Multi-Story Garage Interior: Parking Bays, Barrier Arm, Ticket Kiosk & Parked Cars
    const bayMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 });
    for (const bx of [-8.5, -4.5, 4.5, 8.5]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 5.2), bayMat);
      line.position.set(bx, 0.04, -3.5);
      group.add(line);
    }
    const parked1 = createVehicleMesh('sedan', 0x0284c7, maxAniso);
    parked1.group.position.set(-6.5, 0.08, -3.5);
    const parked2 = createVehicleMesh('mossernam_suvella', 0x5c7f00, maxAniso);
    parked2.group.position.set(6.5, 0.08, -3.5);
    const gateSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 2.2, 0.16),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPPARK OTOPARK', 'KATLI PARK · [E] ÖDEME VE FİŞ', '#1e3a8a', '#ffffff', '#93c5fd', maxAniso),
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.4,
      })
    );
    gateSign.position.set(0, 3.5, -11.5);
    group.add(parked1.group, parked2.group, gateSign);
  } else if (b.category === 'museum') {
    // 3D Walkable Olipstan Museum Exhibition Hall with 5 Interactive Trilingual Exhibit Pedestals!
    const pedMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const ringGeo = new THREE.RingGeometry(1.15, 1.45, 22);
    ringGeo.rotateX(-Math.PI / 2);

    MUSEUM_EXHIBITS.forEach((ex, idx) => {
      const px = ex.localX;
      const pz = ex.localZ + 2.8; // easy walkable circle in center-north of hall!
      const ped = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 2.0), pedMat);
      ped.position.set(px, 0.7, pz);
      const relicGeo =
        idx === 0
          ? new THREE.CylinderGeometry(0.55, 0.55, 0.9, 12)
          : idx === 1
          ? new THREE.OctahedronGeometry(0.65, 0)
          : idx === 2
          ? new THREE.DodecahedronGeometry(0.6, 0)
          : idx === 3
          ? new THREE.BoxGeometry(1.1, 0.75, 0.75)
          : new THREE.TorusGeometry(0.55, 0.16, 10, 20);
      const relic = new THREE.Mesh(
        relicGeo,
        new THREE.MeshStandardMaterial({ color: ex.artifactColor, metalness: 0.68, roughness: 0.22 })
      );
      relic.position.set(px, 2.15, pz);
      world.museumExhibitMeshes.push(relic);

      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 1.35, 0.14),
        new THREE.MeshStandardMaterial({
          map: createTrilingualSignTexture(ex.title.ar, ex.title.tr, ex.title.en, '#1e293b', '#ffffff', '#fbbf24', maxAniso),
          emissive: 0x334155,
          emissiveIntensity: 0.3,
        })
      );
      plaque.position.set(px, 3.25, pz - 0.8);

      const spotRing = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      spotRing.position.set(px, 0.08, pz + 2.0);
      group.add(ped, relic, plaque, spotRing);
    });
  } else if (b.category === 'cld_restaurant' || b.category === 'cld_prayer') {
    // 4-Story CLD Interior: Restaurant Kitchen/Registers/Tables OR Namaz Meclisi + Elevator & Stairs!
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.25 });
    const elev = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.8, 2.8), steelMat);
    elev.position.set(-10.5, 2.9, -4);
    const elevSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.0, 0.16),
      new THREE.MeshStandardMaterial({
        map: createTrilingualSignTexture('مصعد · الطوابق ١–٤', 'ASANSÖR (KAT 1–4)', 'ELEVATOR (FLOORS 1–4)', '#0f172a', '#fef08a', '#84cc16', maxAniso),
      })
    );
    elevSign.position.set(-10.5, 4.6, -2.5);
    group.add(elev, elevSign);

    for (let s = 0; s < 6; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 0.8), woodMat);
      step.position.set(10.5, 0.25 + s * 0.45, -6 + s * 0.9);
      group.add(step);
    }

    if (b.category === 'cld_restaurant') {
      // Kitchen counter + cash registers + dining tables
      const kitchen = new THREE.Mesh(new THREE.BoxGeometry(8, 1.5, 2.2), steelMat);
      kitchen.position.set(0, 0.75, -5.8);
      group.add(kitchen);
      for (const tx of [-4.5, 0, 4.5]) {
        const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.8, 12), woodMat);
        tbl.position.set(tx, 0.45, 1.5);
        group.add(tbl);
      }
    } else {
      // Namaz Meclisi prayer carpet + peaceful mihrab arch
      const prayerRug = new THREE.Mesh(
        new THREE.BoxGeometry(14, 0.08, 10),
        new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.9 })
      );
      prayerRug.position.set(0, 0.06, -1.5);
      const arch = new THREE.Mesh(new THREE.BoxGeometry(4.5, 4.8, 0.4), goldMat);
      arch.position.set(0, 2.4, -7.2);
      group.add(prayerRug, arch);
    }
  } else if (b.category === 'university') {
    // 3D University Lecture Hall + Library Bookcases + Campus Podium + Students
    for (const bx of [-8.5, 8.5]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 6.2), woodMat);
      shelf.position.set(bx, 1.6, -2);
      group.add(shelf);
    }
    const podium = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 1.4), oliveMat);
    podium.position.set(-4.5, 0.65, -4);
    const deskRow = new THREE.Mesh(new THREE.BoxGeometry(8, 0.8, 1.8), woodMat);
    deskRow.position.set(0, 0.4, 2.5);
    group.add(podium, deskRow);
    // Visible students inside Alaz Kadir Üniversitesi
    const stShirts = [0x0284c7, 0xd97706, 0x059669];
    [-2.5, 0, 2.5].forEach((sx, sIdx) => {
      const student = createHumanoidMesh(stShirts[sIdx], 0x1e293b, 0xf1c27d, true);
      student.group.position.set(sx, 0.08, 4.2);
      student.group.rotation.y = Math.PI;
      group.add(student.group);
    });
  } else if (b.category === 'education') {
    if (b.id === 'alaz_kadir_anaokulu') {
      // Colorful Kindergarten Classroom: Alphabet Board, Round Play Tables, Toy Shelf, Story Carpet & Toddlers
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 2.4, 0.16),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('ALAZ KADİR ANAOKULU', 'OYUN · BOYAMA · MASAL SAATİ', '#db2777', '#ffffff', '#fef08a', maxAniso),
        })
      );
      board.position.set(0, 2.5, -11.4);
      const carpet = new THREE.Mesh(
        new THREE.CircleGeometry(4.8, 24),
        new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.9 })
      );
      carpet.rotation.x = -Math.PI / 2;
      carpet.position.set(0, 0.09, 1.2);
      group.add(board, carpet);

      const tblColors = [0xfb7185, 0x38bdf8, 0x34d399];
      [-5.5, 0, 5.5].forEach((tx, ti) => {
        const playTbl = new THREE.Mesh(
          new THREE.CylinderGeometry(1.35, 1.35, 0.55, 16),
          new THREE.MeshStandardMaterial({ color: tblColors[ti], roughness: 0.6 })
        );
        playTbl.position.set(tx, 0.28, -2.5);
        group.add(playTbl);
      });

      const toyShelf = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 0.8), woodMat);
      toyShelf.position.set(-7.5, 0.8, -8.5);
      group.add(toyShelf);

      const kidColors = [0xf43f5e, 0x38bdf8, 0x34d399, 0xf59e0b];
      [[-5.5, -0.8], [0, -0.8], [5.5, -0.8], [0, 2.6]].forEach(([kx, kz], idx) => {
        const toddler = createHumanoidMesh(kidColors[idx], 0x1e293b, 0xf1c27d, true);
        toddler.group.scale.set(0.84, 0.82, 0.84);
        toddler.group.position.set(kx, 0.08, kz);
        toddler.group.rotation.y = Math.PI;
        group.add(toddler.group);
      });
    } else if (b.id === 'alaz_kadir_ilkokulu') {
      // Primary School Classroom: Blue/Green Chalkboard, Desks, World Globe & Young Pupils
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 2.4, 0.16),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('ALAZ KADİR İLKOKULU', 'A B C · 1 2 3 · HOŞ GELDİNİZ!', '#0369a1', '#ffffff', '#fde047', maxAniso),
        })
      );
      board.position.set(-4.5, 2.6, -11.4);
      const bookCase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 0.7), woodMat);
      bookCase.position.set(7.5, 1.1, -10.8);
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 })
      );
      globe.position.set(-8.2, 1.25, -8.2);
      group.add(board, bookCase, globe);

      for (const rowZ of [-2.2, 1.6]) {
        for (const colX of [-5.2, 0, 5.2]) {
          const schoolDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 1.15), woodMat);
          schoolDesk.position.set(colX, 0.35, rowZ);
          group.add(schoolDesk);
        }
      }
      const kidColors = [0x0284c7, 0xf59e0b, 0x10b981, 0xec4899];
      [[-5.2, -0.5], [0, -0.5], [5.2, 3.2], [-5.2, 3.2]].forEach(([kx, kz], idx) => {
        const pupil = createHumanoidMesh(kidColors[idx], 0x0f172a, 0xf1c27d, true);
        pupil.group.position.set(kx, 0.08, kz);
        pupil.group.rotation.y = Math.PI;
        group.add(pupil.group);
      });
    } else if (b.id === 'alaz_kadir_kampus_park') {
      // STEM Bilim Köşkü & Çocuk Kütüphanesi Pavilion Interior
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(7.4, 2.4, 0.16),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('BİLİM KÖŞKÜ & OYUN PARKI', 'TELESKOP · GÜNEŞ SİSTEMİ · KİTAPLAR', '#065f46', '#ffffff', '#fde047', maxAniso),
        })
      );
      board.position.set(0, 2.6, -11.4);
      const sciTable = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.8, 16), woodMat);
      sciTable.position.set(0, 0.4, -1.5);
      const sunOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
      );
      sunOrb.position.set(0, 1.45, -1.5);
      const planetOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
      );
      planetOrb.position.set(1.3, 1.35, -1.5);
      group.add(board, sciTable, sunOrb, planetOrb);
    } else {
      // Alaz Kadir Devlet Okulu Classroom + Blackboard + Desks + Children inside!
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 2.4, 0.16),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('ALAZ KADİR DEVLET OKULU', 'HOŞ GELDİNİZ ÇOCUKLAR!', '#14532d', '#ffffff', '#fde047', maxAniso),
        })
      );
      board.position.set(-6.5, 2.6, -11.4);
      group.add(board);
      for (const rowZ of [-1.5, 2.2]) {
        for (const colX of [-5.5, 0, 5.5]) {
          const schoolDesk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.75, 1.2), woodMat);
          schoolDesk.position.set(colX, 0.38, rowZ);
          group.add(schoolDesk);
        }
      }
      const kidColors = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981];
      [[-5.5, 0.2], [0, 0.2], [5.5, 3.8], [-5.5, 3.8]].forEach(([kx, kz], idx) => {
        const pupil = createHumanoidMesh(kidColors[idx], 0x0f172a, 0xf1c27d, true);
        pupil.group.position.set(kx, 0.08, kz);
        pupil.group.rotation.y = Math.PI;
        group.add(pupil.group);
      });
    }
  } else if (b.category === 'beach') {
    // 3D Sea-view Cafe Tables + Surfboards + Umbrella Stand
    for (const tx of [-6.5, 6.5]) {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.85, 14), woodMat);
      tbl.position.set(tx, 0.45, -1);
      group.add(tbl);
    }
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 3.0, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.3 })
    );
    board.position.set(-9.5, 1.5, -10.5);
    group.add(board);
  } else if (b.category === 'island') {
    // Zeytin Adası Sea Chart Table + Olive Branch Display + Lighthouse Beacon Lens
    const mapTable = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 3.2), woodMat);
    mapTable.position.set(-5.5, 0.45, -1.5);
    const seaMap = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
    );
    seaMap.rotation.x = -Math.PI / 2;
    seaMap.position.set(-5.5, 0.92, -1.5);
    const lensPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.5, 12), deskMat);
    lensPedestal.position.set(7.5, 0.75, -2);
    const lens = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 1),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.85 })
    );
    lens.position.set(7.5, 2.1, -2);
    group.add(mapTable, seaMap, lensPedestal, lens);
  } else if (b.category === 'market' || b.category === 'historic') {
    // 3D Market Crates, Spice Jars / Traditional Carpets & Framed Banknotes
    const crateColors = [0x16a34a, 0xea580c, 0xfacc15, 0x0284c7];
    crateColors.forEach((cc, idx) => {
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.25, 2.2),
        new THREE.MeshStandardMaterial({ color: cc, roughness: 0.7 })
      );
      stand.position.set(-7.5 + idx * 5.0, 0.65, -2.5);
      group.add(stand);
    });
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.05, 5.5),
      new THREE.MeshStandardMaterial({ color: b.category === 'historic' ? 0x991b1b : 0x15803d, roughness: 0.9 })
    );
    rug.position.set(0, 0.06, 2.5);
    group.add(rug);
  } else if (b.category === 'weapon_shop') {
    // 3D Poligon Targets & Weapon Display Racks
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
    for (const rx of [-8.5, 8.5]) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.8, 5.2), rackMat);
      rack.position.set(rx, 1.4, -2);
      const accent = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.25, 5.3),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.45 })
      );
      accent.position.set(rx, 2.7, -2);
      group.add(rack, accent);
    }
    for (const tx of [-3.6, 0, 3.6]) {
      const laneFloor = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.06, 9),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
      );
      laneFloor.position.set(tx, 0.05, 1.8);
      const targetBoard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 0.12, 18),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.35 })
      );
      targetBoard.rotation.x = Math.PI / 2;
      targetBoard.position.set(tx, 1.85, -3.5);
      const centerDot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.15, 14),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.5 })
      );
      centerDot.rotation.x = Math.PI / 2;
      centerDot.position.set(tx, 1.85, -3.45);
      group.add(laneFloor, targetBoard, centerDot);
    }
  } else if (b.category === 'congress') {
    // 3D Congress Speaker Podium & Delegate Seating
    const podium = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 1.25, 16), woodMat);
    podium.position.set(0, 0.65, -4.5);
    const micMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
    const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8), micMat);
    mic.position.set(0, 1.48, -4.1);
    const crestBanner = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 2.8, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPSTAN KONGRE MERKEZİ', 'BÜYÜK GENEL KURUL SALONU', '#1e3a8a', '#ffffff', '#facc15', maxAniso),
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.35,
      })
    );
    crestBanner.position.set(0, 3.6, -11.4);
    group.add(podium, mic, crestBanner);
    for (const rowZ of [0.5, 4.2]) {
      for (const colX of [-6.5, 0, 6.5]) {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.85, 1.3), oliveMat);
        desk.position.set(colX, 0.45, rowZ);
        group.add(desk);
      }
    }
  } else if (b.category === 'mint') {
    // OlipDarphane Printing Press, Uncut OLI Sheets & Vault Door
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.28 });
    const pressMachine = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.5, 3.2), steelMat);
    pressMachine.position.set(-5.5, 1.25, -3.5);
    const sheetStack = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.55, 1.8),
      new THREE.MeshStandardMaterial({ map: createOliBanknoteTexture(500, maxAniso) })
    );
    sheetStack.position.set(5.5, 1.2, -2.5);
    const table = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 2.6), woodMat);
    table.position.set(5.5, 0.45, -2.5);
    const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.5, 20), goldMat);
    vaultDoor.rotation.x = Math.PI / 2;
    vaultDoor.position.set(0, 2.6, -11.4);
    group.add(pressMachine, table, sheetStack, vaultDoor);
  } else if (b.category === 'alazbull') {
    // ALAZBULL Energy Drink Lounge Counter & Giant Chilled ALAZBULL Can Display
    const barMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.35 });
    const barCounter = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.15, 2.2), barMat);
    barCounter.position.set(0, 0.58, -3.5);
    const barRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.55 });
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.18, 2.4), barRedMat);
    barTop.position.set(0, 1.2, -3.5);
    const displayCan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 2.6, 18),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.7, roughness: 0.2 })
    );
    displayCan.position.set(6.5, 1.35, -3.0);
    const alazBanner = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 2.6, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('ALAZBULL ENERJİ İÇECEĞİ', 'SOĞUK BAR & STUNT ARENASI', '#991b1b', '#ffffff', '#facc15', maxAniso),
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.35,
      })
    );
    alazBanner.position.set(0, 3.6, -11.4);
    group.add(barCounter, barTop, displayCan, alazBanner);
  } else if (b.category === 'mosque') {
    // Olipstan Ulu Camii Prayer Hall: Emerald Carpet, Gilded Mihrab & Wooden Minbar
    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.92 })
    );
    carpet.position.set(0, 0.06, -1);
    const mihrab = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.2, 0.45), goldMat);
    mihrab.position.set(0, 2.6, -7.8);
    const minbar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 3.8), woodMat);
    minbar.position.set(4.5, 1.6, -6);
    group.add(carpet, mihrab, minbar);
  } else if (b.category === 'military_academy') {
    // Tactical Briefing Room: Holomap Table, Weapon Locker & Covert Ops Board
    const mapTable = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.0, 4.0), deskMat);
    mapTable.position.set(0, 0.5, -2.5);
    const desertHolo = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.25, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xb45309, emissiveIntensity: 0.4 })
    );
    desertHolo.position.set(0, 1.12, -2.5);
    const opsBoard = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 2.6, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('ÖZEL HAREKAT BRİFİNG', 'SURİYE GİZLİ OPERASYONU [E]', '#1a2e05', '#ffffff', '#facc15', maxAniso),
      })
    );
    opsBoard.position.set(-6.5, 3.2, -11.4);
    group.add(mapTable, desertHolo, opsBoard);
  } else if (b.category === 'apartment_site' || b.category === 'office_tower') {
    // Cozy Apartment / Executive Office Suite with Bed for Sleeping (+8 Saat) & Desk
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 4.6), woodMat);
    bedFrame.position.set(-8.5, 0.35, -3.5);
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(3.1, 0.4, 4.2),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 })
    );
    mattress.position.set(-8.5, 0.72, -3.5);
    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(3.15, 0.44, 2.5),
      new THREE.MeshStandardMaterial({ color: b.category === 'office_tower' ? 0x1e3a8a : 0x15803d, roughness: 0.8 })
    );
    blanket.position.set(-8.5, 0.74, -2.6);
    const execDesk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.9, 2.0), woodMat);
    execDesk.position.set(7.5, 0.45, -3);
    group.add(bedFrame, mattress, blanket, execDesk);
  } else if (b.category === 'shoe_shop') {
    // Shoe Boutique Display Racks, Footwear Pairs, Leather Bench & Cobbler Workbench
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
    const shoeColors = [0xdc2626, 0x0284c7, 0x9a3412, 0x18181b, 0x608400, 0xfacc15];
    for (const sideX of [-8.5, 8.5]) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.0, 7.6), shelfMat);
      rack.position.set(sideX, 1.5, -2.0);
      group.add(rack);
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const shoe = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.34, 0.95),
            new THREE.MeshStandardMaterial({ color: shoeColors[(row * 3 + col) % shoeColors.length], roughness: 0.35 })
          );
          shoe.position.set(sideX + (sideX < 0 ? 0.45 : -0.45), 0.75 + row * 0.85, -4.5 + col * 2.2);
          group.add(shoe);
        }
      }
    }
    const tryBench = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.65, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.65 })
    );
    tryBench.position.set(0, 0.35, 1.8);
    const boutiqueSign = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 2.3, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('ALAZ KUNDURA & AYAKKABICI', 'SPOR AYAKKABI · LOSTRA · TAMİR', '#7c2d12', '#ffffff', '#facc15', maxAniso),
      })
    );
    boutiqueSign.position.set(0, 3.6, -11.4);
    group.add(tryBench, boutiqueSign);
  } else if (b.category === 'car_mechanic') {
    // Mechanic Garage Interior: Raised Sedan on Hydraulic Lift, Red Tool Chest & Tire Rack
    const liftPad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.4, 8.0), deskMat);
    liftPad.position.set(-4.5, 0.85, -2.5);
    const liftPostL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.45), deskMat);
    liftPostL.position.set(-7.1, 1.1, -2.5);
    const liftPostR = liftPostL.clone();
    liftPostR.position.set(-1.9, 1.1, -2.5);
    const repairCar = createVehicleMesh('sedan', 0x0284c7, maxAniso);
    repairCar.group.position.set(-4.5, 1.08, -2.5);
    repairCar.group.rotation.y = Math.PI / 8;

    const toolChest = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 2.3, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.35 })
    );
    toolChest.position.set(7.5, 1.15, -4.5);

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.85 });
    for (let t = 0; t < 4; t++) {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.25, 8, 16), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(7.5, 0.35 + t * 0.5, 0.5);
      group.add(tire);
    }
    const mechSign = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 2.4, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('USTA HASAN OTO TAMİR', 'MOTOR REVİZYON · TUNİNG · LASTİK', '#0f172a', '#ffffff', '#f97316', maxAniso),
      })
    );
    mechSign.position.set(0, 3.6, -11.4);
    group.add(liftPad, liftPostL, liftPostR, repairCar.group, toolChest, mechSign);
  } else if (b.category === 'jelly_factory') {
    // Live Animated Gummy Conveyor Belt, Flavor Vats, Packaging Crates & OlipJelibon Retail Showcase
    const beltBase = new THREE.Mesh(new THREE.BoxGeometry(16, 0.9, 2.2), deskMat);
    beltBase.position.set(0, 0.45, -3.5);
    const beltSurface = new THREE.Mesh(
      new THREE.BoxGeometry(15.8, 0.08, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 })
    );
    beltSurface.position.set(0, 0.94, -3.5);
    const packerArch = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 }));
    packerArch.position.set(4.5, 1.5, -3.5);
    group.add(beltBase, beltSurface, packerArch);

    const gummyColors = [0xf43f5e, 0x22c55e, 0xfacc15, 0x3b82f6, 0xa855f7];
    for (let gi = 0; gi < 9; gi++) {
      const gummy = new THREE.Mesh(
        gi % 2 === 0 ? new THREE.SphereGeometry(0.32, 10, 8) : new THREE.BoxGeometry(0.55, 0.45, 0.55),
        new THREE.MeshStandardMaterial({ color: gummyColors[gi % gummyColors.length], roughness: 0.25 })
      );
      gummy.position.set(-7.5 + gi * 1.8, 1.25, -3.5);
      group.add(gummy);
      world.conveyorJellies.push({ mesh: gummy, baseX: 0, offset: gi * 1.8 });
    }

    // Flavor Mixing Vats on Left
    gummyColors.slice(0, 3).forEach((gc, idx) => {
      const vat = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 2.8, 14),
        new THREE.MeshPhysicalMaterial({ color: gc, roughness: 0.2, clearcoat: 0.8 })
      );
      vat.position.set(-9.5, 1.4, -7 + idx * 3.5);
      group.add(vat);
    });

    const shopBanner = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 2.4, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPJELİBON ÜRETİM HATTI', 'CANLI BANT · FABRİKA TURU · SATIŞ', '#881337', '#ffffff', '#fde047', maxAniso),
      })
    );
    shopBanner.position.set(0, 3.6, -11.4);
    group.add(shopBanner);
  } else if (b.category === 'electronics_mega') {
    // Multi-Zone Mega Electronics Showroom: Phone Tables, 65" 4K TV Wall & Demo Consoles
    const displayTableMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    for (const tx of [-7.5, 0, 7.5]) {
      const table = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.95, 2.2), displayTableMat);
      table.position.set(tx, 0.48, -2.5);
      group.add(table);
      for (let pi = -1; pi <= 1; pi++) {
        const device = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.08, 1.15),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.45 })
        );
        device.position.set(tx + pi * 1.3, 1.0, -2.5);
        group.add(device);
      }
    }
    const tvWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 4.2, 0.2),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPTV 65" 4K QLED', 'DEMO ALANI · OLİPBOOK · OLİPSTATION 5 [E]', '#082f49', '#ffffff', '#22d3ee', maxAniso),
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
      })
    );
    tvWall.position.set(-6.8, 2.8, -11.4);
    const consoleStand = createPs5OlipstanMesh();
    consoleStand.position.set(7.5, 0.95, -2.5);
    group.add(tvWall, consoleStand);
  } else if (b.category === 'expo_live') {
    // Indoor EXPO Robotics & VIP Pavilion Lounge
    const stage = new THREE.Mesh(new THREE.BoxGeometry(10, 0.75, 5), deskMat);
    stage.position.set(0, 0.38, -4.5);
    const expoScreen = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 3.6, 0.2),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPSTAN EXPO LIVE VIP', 'ROBOTİK · OTOMOBİL · KONSER SAHNESİ [E]', '#3b0764', '#ffffff', '#facc15', maxAniso),
        emissive: 0x7c3aed,
        emissiveIntensity: 0.5,
      })
    );
    expoScreen.position.set(0, 3.2, -11.4);
    const carModel = createVehicleMesh('luxury', 0xe11d48, maxAniso);
    carModel.group.position.set(-7.5, 0.1, 1.5);
    carModel.group.scale.setScalar(0.55);
    group.add(stage, expoScreen, carModel.group);
  } else if (b.category === 'cable_car') {
    // Cable Car Ticket Hall, Turnstile Gates, Route Board & Waiting Bench
    const turnstile = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.0, 0.5), goldMat);
    turnstile.position.set(0, 0.5, -4.5);
    const waitBench = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 1.3), woodMat);
    waitBench.position.set(-7.5, 0.35, 1.5);
    const routeBoard = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 3.2, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPTELEFERİK TERMİNALİ', 'TEK BİNİŞ 5 OLI · KART 25 OLI · ZİRVE HATTI [E]', '#0c4a6e', '#ffffff', '#facc15', maxAniso),
      })
    );
    routeBoard.position.set(0, 3.2, -11.4);
    group.add(turnstile, waitBench, routeBoard);
  } else if (b.category === 'mountain') {
    // Mountain Chalet Dining Lounge & Fireplace Glow
    const hearth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 1.4), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
    hearth.position.set(-8.5, 1.4, -10.6);
    const fireGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.1, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.4 })
    );
    fireGlow.position.set(-8.5, 0.85, -9.85);
    const diningTable = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.85, 2.2), woodMat);
    diningTable.position.set(5.5, 0.44, -2.5);
    const chaletBoard = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 2.6, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(b.name.toUpperCase(), 'DAĞ EVİ RESTORAN · SICAK İKRAMLAR [E]', '#1e293b', '#ffffff', '#facc15', maxAniso),
      })
    );
    chaletBoard.position.set(0, 3.4, -11.4);
    group.add(hearth, fireGlow, diningTable, chaletBoard);
  } else {
    // Commerce / Education / Sports / Hospitality shelves & seating (+ 90th floor lobby sign for Alaz Tower)
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55 });
    const itemColors = [0xb91c1c, 0xf97316, 0x608400, 0x0284c7];
    for (let i = 0; i < 4; i++) {
      const sx = i < 2 ? -8.5 : 8.5;
      const sz = i % 2 === 0 ? -4.5 : 1.5;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 4.2), shelfMat);
      shelf.position.set(sx, 1.3, sz);
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.7, 3.2),
        new THREE.MeshStandardMaterial({ color: itemColors[i] })
      );
      box.position.set(sx, 2.1, sz);
      group.add(shelf, box);
    }
    if (b.id === 'alaz_tower') {
      const skyWin = new THREE.Mesh(
        new THREE.BoxGeometry(8.5, 2.6, 0.2),
        new THREE.MeshStandardMaterial({
          map: createSignTexture('90. KAT SEYİR LOBİSİ', '270M YÜKSEKLİK · OLİPLİ MANZARASI', '#0c4a6e', '#fef08a', '#facc15', maxAniso),
          emissive: 0x0284c7,
          emissiveIntensity: 0.4,
        })
      );
      skyWin.position.set(-7.5, 3.2, -11.5);
      group.add(skyWin);
    }
    const lounge = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.75, 1.4), oliveMat);
    lounge.position.set(0, 0.4, 2);
    group.add(lounge);
  }

  // Spawn Interior Hidden Green Ribbon if this building hosts an uncollected ribbon!
  const interiorRibbon = HIDDEN_GREEN_RIBBONS.find(
    (r) => r.insideBuildingId === b.id && !collectedRibbonIds.has(r.id)
  );
  if (interiorRibbon) {
    const ribMesh = createGreenRibbonMesh(0.95);
    // interiorPropsGroup is centered at (0, 0, 1200)
    ribMesh.group.position.set(interiorRibbon.x, interiorRibbon.y, interiorRibbon.z - 1200);
    group.add(ribMesh.group);
  }
}

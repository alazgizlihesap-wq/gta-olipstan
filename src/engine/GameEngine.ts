import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { MUSEUM_EXHIBITS, STREET_VENDORS } from '../data/olipstanLore';
import {
  ATM_SPOTS,
  BUS_STOP_IDS,
  getCurrentExpoTheme,
  getCurrentMunicipalEvent,
  getDistrictName,
  HIDDEN_GREEN_RIBBONS,
  LANDMARKS,
  OLIPSTAN_CITIES,
  ROAD_COORDS,
  VEHICLE_CATALOG,
} from '../data/worldData';
import {
  AtmSpot,
  BuildingLandmark,
  CemOutfitPreset,
  GreenRibbonSpot,
  HudState,
  MuseumExhibit,
  NpcProfile,
  OliDenom,
  ParkedVehicleRecord,
  PhotoModeSettings,
  PlayableCharacterId,
  PlayableCharacterProfile,
  RadioStation,
  RingtoneId,
  StreetVendorSpot,
  TrafficPeriodId,
  VehicleShopItem,
  VehicleType,
  WeaponId,
  WeatherType,
} from '../types/game';
import { WEAPON_CATALOG } from '../data/olipstanLore';
import { soundEngine } from './audio';
import {
  computeDirectionHint,
  computeWeatherTrafficMod,
  getZoneTrafficInfo,
  SignalSnapshot,
  TrafficSignalController,
} from './trafficSystem';
import {
  buildOlipliWorld,
  BuiltWorld,
  DrivableVehicle,
  getInteriorStaffProfile,
  PedestrianNPC,
  populateInteriorScene,
} from './cityWorld';
import {
  applyOutfitToHumanoid,
  createHumanoidMesh,
  createVehicleMesh,
  HumanoidVisual,
  setHumanoidEquippedWeapon,
  setHumanoidHandNoteDenom,
} from './models';
import { createClockFaceTexture } from './textures';
import { getMountainWeatherInfo, getTerrainHeightAt } from './terrainMath';
import { EngineSaveSnapshot } from '../utils/saveSystem';
export type { EngineSaveSnapshot };

// Pre-allocated math helpers for zero-GC render loop
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _skyColor = new THREE.Color();
const _dayColor = new THREE.Color(0x6fb1e8);
const _sunsetColor = new THREE.Color(0xe67e51);
const _nightColor = new THREE.Color(0x090f1f);
const _memorialTint = new THREE.Color(0x090e1c);
const _spaceColor = new THREE.Color(0x020617);
const _fogTint = new THREE.Color();

const PhotoGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uFilterMode: { value: 0 },
    uVignette: { value: 0.25 },
    uGrain: { value: 0.08 },
    uTime: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform int uFilterMode;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uTime;
    varying vec2 vUv;

    float randHash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453);
    }

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 c = tex.rgb;
      float lum = dot(c, vec3(0.299, 0.587, 0.114));

      if (uFilterMode == 1) {
        c = mix(vec3(lum), c, 1.18);
        c *= vec3(1.10, 1.01, 0.84);
        c += vec3(0.03, 0.015, 0.0);
      } else if (uFilterMode == 2) {
        vec3 shadows = vec3(0.0, 0.04, 0.08);
        vec3 highlights = vec3(1.08, 0.98, 0.90);
        c = mix(c + shadows * (1.0 - lum), c * highlights, smoothstep(0.25, 0.85, lum));
        c = (c - 0.5) * 1.14 + 0.5;
      } else if (uFilterMode == 3) {
        float bw = smoothstep(0.04, 0.96, lum);
        c = vec3((bw - 0.5) * 1.24 + 0.5);
      } else if (uFilterMode == 4) {
        c.r = c.r * 1.08 + 0.03;
        c.g = c.g * 1.01 + 0.02;
        c.b = c.b * 0.88 + 0.05;
        c = (c - 0.5) * 0.94 + 0.5;
      } else if (uFilterMode == 5) {
        c = mix(vec3(lum), c, 1.22);
        c *= vec3(0.98, 1.07, 0.90);
      }

      float d = distance(vUv, vec2(0.5));
      float vig = smoothstep(0.32, 0.95, d);
      c *= (1.0 - vig * uVignette * 0.85);

      float n = (randHash(vUv * 512.0) - 0.5) * uGrain * 0.14;
      c += n;

      gl_FragColor = vec4(clamp(c, 0.0, 1.0), tex.a);
    }
  `,
};

export interface EngineCallbacks {
  onHudUpdate: (hud: HudState) => void;
  onInteractBuilding: (building: BuildingLandmark) => void;
  onOpenAtm: (atm: AtmSpot) => void;
  onOpenTv: () => void;
  onTalkToNpc: (npc: NpcProfile) => void;
  onTogglePhone: () => void;
  onToggleHudDock: () => void;
  onToggleProtest: () => void;
  onToast: (msg: string) => void;
  onCrimeCommitted: (wantedLevel: number, reason: string) => void;
  onBusted: (wantedLevel: number, reason: string) => void;
  onWantedCleared: () => void;
  onRaceComplete: (timeSec: number, isGold: boolean, isRecord: boolean, rewardOli: number) => void;
  onTaxiFareComplete: (destName: string, fareOli: number) => void;
  onBusStopComplete: (stopName: string, rewardOli: number) => void;
  onBusRouteComplete: (rewardOli: number) => void;
  onCargoComplete: (destName: string, rewardOli: number) => void;
  onMarineComplete: (destName: string, rewardOli: number) => void;
  onRequestRefuel: (vehicleName: string) => void;
  onInteractVendor: (vendor: StreetVendorSpot) => void;
  onInspectMuseumExhibit: (exhibit: MuseumExhibit) => void;
  onMemorialStart: () => void;
  onMemorialEnd: () => void;
  onWeaponFired?: (weaponId: WeaponId) => boolean;
  onNpcDefeated?: (npc: NpcProfile, wasHostile: boolean) => void;
  onPlayerDamaged?: (amount: number, reason: string) => void;
  onWakeUp?: (hoursSlept: number) => void;
  onAircraftCrash?: (info: {
    vehicleName: string;
    vehicleKind: 'airplane' | 'helicopter';
    district: string;
    impactTarget: string;
    stage: 'falling' | 'impact';
    x: number;
    z: number;
  }) => void;
  onRocketLaunched?: () => void;
  onOrbitalMissionComplete?: (rewardOli: number) => void;
  onBorderCrossed?: (cityId: string, cityName: string) => void;
  onGoldenCoinCollected?: (
    coinId: string,
    label: string,
    collectedCount: number,
    totalCount: number,
    allDoneBonus: boolean
  ) => void;
  onStuntBonus?: (kind: 'jump' | 'drift', label: string, rewardOli: number) => void;
  onMedkitPickedUp?: (label: string) => void;
  onUseMedkit?: () => void;
  onPlayerRespawnAfterDeath?: () => void;
  onCovertSyriaComplete?: (stealthIntact: boolean, rewardOli: number) => void;
  onUnderwaterTreasureCollected?: (
    id: string,
    label: string,
    rewardOli: number,
    collectedCount: number,
    totalCount: number,
    allDoneBonus: boolean
  ) => void;
  onPhotoSettingsChange?: (settings: PhotoModeSettings) => void;
  onTrafficPeriodChanged?: (info: {
    period: TrafficPeriodId;
    label: 'Sakin' | 'Normal' | 'Yoğun Saat';
    hour: number;
    realTimeSynced: boolean;
    activeTrafficCount: number;
    targetCount: number;
  }) => void;
  onDiscoverGreenRibbon?: (spot: GreenRibbonSpot) => void;
  onCableCarBoard?: (lineLabel: string) => void;
  onCableCarExit?: (stationName: string) => void;
}

export class GameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private world: BuiltWorld;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;

  // Lighting
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private interiorLight: THREE.PointLight;
  private headSpotL: THREE.SpotLight;
  private headSpotR: THREE.SpotLight;
  private rainPoints: THREE.Points;
  private rainPositions: Float32Array;
  private snowPoints: THREE.Points;
  private snowPositions: Float32Array;
  private maxAniso = 1;

  // Player state
  private playerVisual: HumanoidVisual;
  private playerX = -8;
  private playerY = 0.08;
  private playerZ = -26;
  private playerVy = 0;
  private playerHeading = Math.PI; // looking towards -Z (OlipPark / Başkanlık Sarayı)
  private walkPhase = 0;
  private activeVehicle: DrivableVehicle | null = null;
  private lastDrivenVehicle: DrivableVehicle | null = null;
  private turboUnlocked = false;
  private turboActive = false;
  private headlightsOn = false;
  private playerSirenOn = false;
  private protestActive = false;
  private concertActive = false;
  private radioStation: RadioStation = 'Kapalı';
  private cameraMode: 'third' | 'first' = 'third';

  // Walkable 3D interior & physical Oli banknote handoff state
  private inInterior = false;
  private interiorBuilding: BuildingLandmark | null = null;
  private savedOutdoorPos = { x: -8, z: -26, heading: Math.PI };
  private ownedPets: string[] = [];
  private ownedItems: string[] = [];
  private cashHandoffTimer = 0;

  // Tornado ("Kasırga") & Civil-Defense Tornado Siren ("Kasırga Alarmı")
  private tornadoActive = false;
  private tornadoSirenOn = false;
  private tornadoX = 110;
  private tornadoZ = -110;
  private tornadoOrbitPhase = 0;

  // Camera orbit / chase angles & menu flyover
  private camYaw = Math.PI;
  private camPitch = 0.28;
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private menuPreviewMode = true;
  private uiBlocked = false;

  // Cem Weapon, Health, Playable Hero & Subtitle system
  private playerHp = 100;
  private deathWantedTimer = 0;
  private deathReason: string | null = null;
  private activeCharacterId: PlayableCharacterId = 'cem';
  private sleepTransitionTimer = 0;
  private fighterJetsActive = false;
  private jetFlybyTimer = 0;
  private honkCooldown = 0;
  private covertMissionActive = false;
  private covertStealthIntact = true;
  private covertExtractionReady = false;
  private covertAlarmCountdown = 0;
  private equippedWeaponId: WeaponId = 'fists';
  private equippedWeaponAmmo = 0;
  private weaponCooldown = 0;
  private weaponSwingTimer = 0;
  private publicShotsCount = 0;
  private tracers: Array<{ mesh: THREE.Mesh; life: number }> = [];
  private muzzleFlash!: THREE.Mesh;
  private muzzleFlashTimer = 0;
  private activeSubtitle: string | null = null;
  private subtitleTimer = 0;
  private ambientSubCooldown = 0;

  // Aviation, Parachute & 911 Crash Emergency State
  private isParachuting = false;
  private crashAlarmTimer = 0;
  private crashSiteX = 0;
  private crashSiteZ = 0;
  private terrainWarning = false;
  private terrainWarnBeepCooldown = 0;
  private crashShakeTimer = 0;
  private crashAlertSentForCurrent = false;
  private smokeTrailTimer = 0;
  private explosionParticles: Array<{
    mesh: THREE.Mesh;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    maxLife: number;
    isFire: boolean;
  }> = [];
  private missileCooldown = 0;
  private activeMissiles: Array<{
    mesh: THREE.Group;
    flame: THREE.Mesh;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    active: boolean;
    smokeTimer: number;
  }> = [];

  // World simulation
  private timeOfDay = 13.5; // 13:30 afternoon start (or synced to real time)
  private autoTime = true;
  private realTimeClockSync = true;
  private weather: WeatherType = 'sunny';
  private currentCityId = 'olipli';

  // Dynamic Traffic System
  private trafficSpawnTimer = 0;
  private trafficDespawnTimer = 0;
  private activeTrafficCount = 34;
  private trafficDensityLabel: 'Sakin' | 'Normal' | 'Yoğun Saat' = 'Normal';
  private trafficPeriod: TrafficPeriodId = 'day_normal';
  private lastTrafficPeriod: TrafficPeriodId | null = null;

  // Shoemaker & Car Mechanic Upgrades
  private shoeSprintMult = 1.0;
  private vehicleTuneBoosts: Map<string, number> = new Map();

  // Flight state
  private isFlying = false;
  private flightProgress = 0;
  private flightDuration = 8.5;
  private flightDestinationId: string | null = null;
  private flightReturnToOlipli = false;

  // OlipPolice & Wanted state (+ Secluded/Interior Slow Decay)
  private wantedLevel = 0;
  private wantedReason: string | null = null;
  private speedingTimer = 0;
  private crimeCooldown = 0;
  private escapeTimer = 0;
  private wantedDecayTimer = 0;
  private isHiding = false;
  private bustedTimer = 0;
  private policePursuingCount = 0;
  private sirenFlashTimer = 0;

  // OlipRaceway Time-Trial & OlipTaksi Passenger Job
  private raceActive = false;
  private raceCheckpointIndex = 0;
  private raceElapsedSec = 0;
  private raceBestSec: number | null = null;
  private readonly raceCheckpoints = [
    { x: -146, z: 300 },
    { x: -180, z: 270 },
    { x: -214, z: 300 },
    { x: -180, z: 330 },
  ];

  private taxiActive = false;
  private taxiStage: 'pickup' | 'dropoff' | null = null;
  private taxiTargetName: string | null = null;
  private taxiTargetX: number | null = null;
  private taxiTargetZ: number | null = null;
  private taxiRewardOli = 0;

  // Aloto Bus Driver Route, OlipCargo Delivery & Fuel Warning
  private busJobActive = false;
  private busStopIndex = 0;
  private busRouteStops: BuildingLandmark[] = [];

  private cargoJobActive = false;
  private cargoTargetName: string | null = null;
  private cargoTargetX: number | null = null;
  private cargoTargetZ: number | null = null;
  private cargoRewardOli = 0;

  private marineJobActive = false;
  private marineTargetName: string | null = null;
  private marineTargetX: number | null = null;
  private marineTargetZ: number | null = null;
  private marineRewardOli = 0;
  private simElapsed = 0;
  private lowFuelWarnCooldown = 0;

  // Continuous elapsed game hours, Katlı Otopark records, Olipstan events & signals
  private totalGameHours = 13.5;
  private parkedVehicles: ParkedVehicleRecord[] = [];
  private memorialEnabled = true;
  private memorialActive = false;
  private memorialTimer = 0;
  private memorialTriggerCooldown = 0;
  private republicDayActive = false;
  private trafficLightPhase: 'ns_green' | 'ew_green' = 'ns_green';
  private trafficLightTimer = 0;
  private trafficController = new TrafficSignalController();
  private signalSnap: SignalSnapshot = {
    phase: 'ns_green',
    nsGreen: true,
    nsYellow: false,
    nsTurn: false,
    ewGreen: false,
    ewYellow: false,
    ewTurn: false,
    pedNsWalk: true,
    pedEwWalk: false,
    pedFlash: false,
  };
  private bulbCheckTimer = 0;
  private leftSignalOn = false;
  private rightSignalOn = false;
  private hazardOn = false;
  private beamMode: 'low' | 'high' = 'low';
  private fogLightsOn = false;
  private wipersOn = false;
  private wiperPhase = 0;
  private seatbeltOn = true;
  private doorOpenTimer = 0;
  private damageLevel = 0;
  private absActiveTimer = 0;
  private espActiveTimer = 0;
  private blinkerSoundAccum = 0;
  private blinkerBlinkState = false;
  private speedCameraCooldown = 0;
  private speedCameraFlashTimer = 0;
  private speedCameraFlashMsg: string | null = null;
  private lastClockKey = '';

  // Federal Prison sentence state ("Hapise Girebilirsin")
  private inPrison = false;
  private prisonTimer = 0;
  private prisonReason: string | null = null;
  private prisonBailOli = 0;
  private prisonCooldown = 0;

  // EVERTON Spaceport Rocket state
  private rocketCountdown = 0;
  private rocketLaunched = false;
  private rocketAltitude = 0;
  private rocketVel = 0;
  private rocketResetTimer = 0;
  private rocketMissionDone = false;
  private rocketIgnited = false;

  // Highway border crossing cooldown ("Şehir Sınırı")
  private borderCooldown = 0;

  // Golden OLI Collectibles, Stunt Jumps & Drift Bonuses
  private goldenCoinsCollectedCount = 0;
  private activeStuntJump = false;
  private stuntJumpStartX = 0;
  private stuntJumpStartZ = 0;
  private stuntJumpRampLabel = '';
  private stuntRampCooldown = 0;
  private driftTimer = 0;
  private driftCooldown = 0;

  // Underwater Diving & Oxygen / Breath System
  private oxygenPercent = 100;
  private drownDamageCooldown = 0;
  private oxygenWarnToastCooldown = 0;
  private underwaterTreasuresCollectedCount = 0;
  private alazbullBoostTimer = 0;
  private discoveredRibbonIds = new Set<string>();
  private ridingCabinId: string | null = null;
  private mountainWindStrength = 0;
  private mountainWeatherLabel: string | null = null;

  // Input
  private keys: Record<string, boolean> = {};
  private clock = new THREE.Clock();
  private hudTimer = 0;

  // Photo Mode ("Olipli Fotoğraf Modu") & Post-Processing
  private photoMode = false;
  private photoSettings: PhotoModeSettings = {
    focusDist: 9.5,
    aperture: 55,
    maxBlur: 0.014,
    fov: 50,
    rollDeg: 0,
    exposure: 1.08,
    vignette: 0.25,
    grain: 0.08,
    filter: 'natural',
    ruleOfThirds: true,
    showWatermark: true,
    hideControls: false,
  };
  private photoSavedExposure = 1.08;
  private photoSavedFov = 62;
  private photoCamPos = new THREE.Vector3();
  private photoCamAnchor = new THREE.Vector3();
  private photoYaw = Math.PI;
  private photoPitch = 0.2;
  private composer: EffectComposer | null = null;
  private bokehPass: BokehPass | null = null;
  private gradePass: ShaderPass | null = null;

  // Bound listeners
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: () => void;
  private onResizeBound: () => void;
  private onContextLostBound: (e: Event) => void;
  private onWheelBound: (e: WheelEvent) => void;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    if (this.realTimeClockSync) {
      const now = new Date();
      this.timeOfDay = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
      this.trafficPeriod = this.getTrafficPeriod(this.timeOfDay);
    }

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x6fb1e8);
    this.scene.fog = new THREE.FogExp2(0x6fb1e8, 0.0014);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(62, w / h, 0.3, 1600);

    // Balanced Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xa5d8ff, 0x3b4d2b, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4dc, 1.85);
    this.sunLight.position.set(120, 180, 90);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    const d = 140;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 450;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Vehicle Headlight SpotLights
    this.headSpotL = new THREE.SpotLight(0xfffbeb, 0, 55, Math.PI / 5, 0.45, 1.5);
    this.headSpotR = new THREE.SpotLight(0xfffbeb, 0, 55, Math.PI / 5, 0.45, 1.5);
    this.scene.add(this.headSpotL, this.headSpotL.target, this.headSpotR, this.headSpotR.target);

    // Interior ceiling light (at z = 1200)
    this.interiorLight = new THREE.PointLight(0xfff7ed, 0, 38, 1.1);
    this.interiorLight.position.set(0, 6.1, 1200);
    this.scene.add(this.interiorLight);

    // Build World
    this.maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.world = buildOlipliWorld(this.scene, this.maxAniso);

    // Player Character (Cem — olive-green Olipstan jacket + pre-built toggleable weapon rig)
    this.playerVisual = createHumanoidMesh(0x5c7f00, 0x1e293b, 0xf1c27d, false, 0x1f1916, 100, {
      roleVariant: 'cem',
      includeWeaponRig: true,
    });
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.scene.add(this.playerVisual.group);

    // Pre-allocated Weapon Tracer Pool & Muzzle Flash (zero GC during shooting)
    const tracerGeo = new THREE.BoxGeometry(0.08, 0.08, 1);
    const tracerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(tracerGeo, tracerMat);
      m.visible = false;
      this.scene.add(m);
      this.tracers.push({ mesh: m, life: 0 });
    }
    this.muzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    this.muzzleFlash.visible = false;
    this.scene.add(this.muzzleFlash);

    // Pre-allocated Crash Explosion & Smoke Plume Pool (zero GC)
    const expGeo = new THREE.SphereGeometry(1.15, 8, 8);
    for (let i = 0; i < 28; i++) {
      const isFire = i % 2 === 0;
      const mat = new THREE.MeshBasicMaterial({
        color: isFire ? (i % 4 === 0 ? 0xf97316 : 0xfacc15) : 0x1f2937,
        transparent: true,
        opacity: 0.9,
      });
      const m = new THREE.Mesh(expGeo, mat);
      m.visible = false;
      this.scene.add(m);
      this.explosionParticles.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, isFire });
    }

    // Pre-allocated DOÇMAN Vehicle Missile Pool (zero GC)
    const mBodyGeo = new THREE.CylinderGeometry(0.11, 0.12, 1.35, 10);
    mBodyGeo.rotateX(Math.PI / 2);
    const mTipGeo = new THREE.ConeGeometry(0.12, 0.34, 10);
    mTipGeo.rotateX(-Math.PI / 2);
    const mFinGeo = new THREE.BoxGeometry(0.36, 0.04, 0.24);
    const mFlameGeo = new THREE.ConeGeometry(0.11, 0.55, 8);
    mFlameGeo.rotateX(Math.PI / 2);
    const mBodyMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.35, metalness: 0.55 });
    const mTipMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const mFlameMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    for (let i = 0; i < 8; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(mBodyGeo, mBodyMat);
      const tip = new THREE.Mesh(mTipGeo, mTipMat);
      tip.position.z = -0.82;
      const finH = new THREE.Mesh(mFinGeo, mBodyMat);
      finH.position.z = 0.52;
      const finV = new THREE.Mesh(mFinGeo, mBodyMat);
      finV.rotation.z = Math.PI / 2;
      finV.position.z = 0.52;
      const flame = new THREE.Mesh(mFlameGeo, mFlameMat);
      flame.position.z = 0.92;
      grp.add(body, tip, finH, finV, flame);
      grp.visible = false;
      this.scene.add(grp);
      this.activeMissiles.push({
        mesh: grp,
        flame,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        active: false,
        smokeTimer: 0,
      });
    }

    // Rain Particles
    const rainCount = 900;
    this.rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      this.rainPositions[i * 3] = (Math.random() - 0.5) * 90;
      this.rainPositions[i * 3 + 1] = Math.random() * 40;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.25,
      transparent: true,
      opacity: 0.65,
    });
    this.rainPoints = new THREE.Points(rainGeo, rainMat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);

    // Mountain Alpine Snow Particles
    const snowCount = 700;
    this.snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      this.snowPositions[i * 3] = (Math.random() - 0.5) * 95;
      this.snowPositions[i * 3 + 1] = Math.random() * 44;
      this.snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 95;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 0.42,
      transparent: true,
      opacity: 0.85,
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.snowPoints.visible = false;
    this.scene.add(this.snowPoints);

    // Set initial camera behind player looking toward OlipPark & Başkanlık Sarayı
    this.camera.position.set(this.playerX, 3.8, this.playerZ + 8);
    this.camera.lookAt(this.playerX, 1.8, this.playerZ - 12);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerUpBound = (e?: PointerEvent) => {
      const moved = e
        ? Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY)
        : 999;
      if (
        this.isDragging &&
        e?.button === 0 &&
        moved < 5 &&
        !this.menuPreviewMode &&
        !this.uiBlocked &&
        !this.isFlying &&
        !this.photoMode
      ) {
        if (this.activeVehicle && this.isMissileVehicle(this.activeVehicle.type)) {
          this.fireVehicleMissile();
        } else if (!this.activeVehicle) {
          this.triggerWeaponAction();
        }
      }
      this.isDragging = false;
    };
    this.onResizeBound = this.handleResize.bind(this);
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
    };
    this.onWheelBound = this.handleWheel.bind(this);

    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound as EventListener);
    window.addEventListener('resize', this.onResizeBound);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLostBound);
    this.renderer.domElement.addEventListener('wheel', this.onWheelBound, { passive: false });

    this.clock.start();
    this.tick();
  }

  private handleKeyDown(e: KeyboardEvent) {
    // Ignore shortcuts when typing inside inputs or during menu flyover / modal lock
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) {
      return;
    }
    if (this.menuPreviewMode || this.uiBlocked || this.deathWantedTimer > 0) {
      return;
    }
    soundEngine.init();
    this.keys[e.code] = true;
    if (this.photoMode) {
      return;
    }

    if (e.code === 'KeyF') {
      this.enterOrExitVehicle();
    } else if (e.code === 'KeyE') {
      if (this.ridingCabinId) {
        this.exitCableCar();
      } else {
        this.interactNearest();
      }
    } else if (e.code === 'KeyU') {
      this.callbacks.onUseMedkit?.();
    } else if (e.code === 'KeyX') {
      if (this.activeVehicle && this.isMissileVehicle(this.activeVehicle.type)) {
        this.fireVehicleMissile();
      } else if (
        this.activeVehicle &&
        (this.activeVehicle.type === 'airplane' ||
          this.activeVehicle.type === 'helicopter' ||
          this.activeVehicle.type === 'space_rocket') &&
        ((this.activeVehicle.crashing && (this.activeVehicle.altitude ?? 0) > 3.5) ||
          (this.activeVehicle.altitude ?? 0) > 10)
      ) {
        this.ejectWithParachute();
      } else {
        this.triggerWeaponAction();
      }
    } else if (e.code === 'KeyC') {
      if (
        this.activeVehicle?.type !== 'helicopter' &&
        this.activeVehicle?.type !== 'airplane' &&
        this.activeVehicle?.type !== 'space_rocket' &&
        !this.isSwimmingAt(this.playerX, this.playerZ)
      ) {
        this.talkToNearestNpc();
      }
    } else if (e.code === 'KeyJ') {
      this.togglePlayerSiren();
    } else if (e.code === 'KeyN') {
      this.cycleRadio();
    } else if (e.code === 'KeyV') {
      this.toggleCamera();
    } else if (e.code === 'KeyL') {
      this.toggleHeadlights();
    } else if (e.code === 'Comma') {
      this.toggleLeftSignal();
    } else if (e.code === 'Period') {
      this.toggleRightSignal();
    } else if (e.code === 'Slash') {
      this.toggleHazardLights();
    } else if (e.code === 'KeyI') {
      this.cycleBeamMode();
    } else if (e.code === 'KeyY') {
      this.toggleWipers();
    } else if (e.code === 'Semicolon') {
      this.toggleSeatbelt();
    } else if (e.code === 'KeyG') {
      this.honk();
    } else if (e.code === 'KeyK') {
      this.callbacks.onOpenTv();
    } else if (e.code === 'KeyP' || e.code === 'KeyT') {
      this.callbacks.onTogglePhone();
    } else if (e.code === 'KeyH') {
      this.callbacks.onToggleHudDock();
    } else if (e.code === 'KeyB') {
      this.callbacks.onToggleProtest();
    } else if (e.code === 'KeyR') {
      if (
        this.activeVehicle &&
        this.isNearFuelStation() &&
        (this.activeVehicle.fuel < 98 ||
          (this.isMissileVehicle(this.activeVehicle.type) && (this.activeVehicle.missilesLeft ?? 12) < 12))
      ) {
        this.callbacks.onRequestRefuel(this.activeVehicle.name);
      } else if (this.activeVehicle?.type === 'taxi') {
        this.toggleTaxiJob();
      } else if (
        this.activeVehicle &&
        (this.activeVehicle.type === 'aloto_bus' ||
          this.activeVehicle.type === 'school_bus' ||
          this.activeVehicle.type === 'staff_shuttle')
      ) {
        this.toggleBusJob();
      } else if (
        this.activeVehicle &&
        (this.activeVehicle.type === 'cargo_truck' || this.activeVehicle.type === 'pickup')
      ) {
        this.toggleCargoJob();
      } else if (this.activeVehicle && this.isWatercraft(this.activeVehicle.type)) {
        this.toggleMarineJob();
      } else if (this.raceActive) {
        this.stopRacewayChallenge();
      } else if (Math.hypot(this.playerX - -180, this.playerZ - 300) < 75) {
        this.startRacewayChallenge();
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys[e.code] = false;
  }

  private handlePointerDown(e: PointerEvent) {
    soundEngine.init();
    this.isDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
  }

  private handlePointerMove(e: PointerEvent) {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    if (this.photoMode) {
      this.photoYaw -= dx * 0.0045;
      this.photoPitch = THREE.MathUtils.clamp(this.photoPitch - dy * 0.0045, -1.25, 1.25);
      return;
    }
    this.camYaw -= dx * 0.006;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.005, -0.25, 1.1);
  }

  private handleWheel(e: WheelEvent) {
    if (!this.photoMode) return;
    e.preventDefault();
    const nextFov = THREE.MathUtils.clamp(this.photoSettings.fov + Math.sign(e.deltaY) * 2.5, 24, 95);
    if (nextFov !== this.photoSettings.fov) {
      this.photoSettings = { ...this.photoSettings, fov: nextFov };
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
      this.callbacks.onPhotoSettingsChange?.(this.photoSettings);
    }
  }

  private handleResize() {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
    if (this.bokehPass) {
      (this.bokehPass.uniforms as Record<string, THREE.IUniform>)['aspect'].value = this.camera.aspect;
    }
  }

  public toggleCamera() {
    this.cameraMode = this.cameraMode === 'third' ? 'first' : 'third';
    this.callbacks.onToast(this.cameraMode === 'first' ? '1. Şahıs Kamera' : '3. Şahıs Kamera');
  }

  public toggleHeadlights() {
    this.headlightsOn = !this.headlightsOn;
    this.callbacks.onToast(this.headlightsOn ? 'Araç Farları Açık' : 'Araç Farları Kapalı');
  }

  public toggleLeftSignal() {
    if (!this.activeVehicle) return;
    this.leftSignalOn = !this.leftSignalOn;
    if (this.leftSignalOn) {
      this.rightSignalOn = false;
      this.hazardOn = false;
    }
    this.callbacks.onToast(this.leftSignalOn ? 'Sol Sinyal Açık' : 'Sol Sinyal Kapalı');
  }

  public toggleRightSignal() {
    if (!this.activeVehicle) return;
    this.rightSignalOn = !this.rightSignalOn;
    if (this.rightSignalOn) {
      this.leftSignalOn = false;
      this.hazardOn = false;
    }
    this.callbacks.onToast(this.rightSignalOn ? 'Sağ Sinyal Açık' : 'Sağ Sinyal Kapalı');
  }

  public toggleHazardLights() {
    if (!this.activeVehicle) return;
    this.hazardOn = !this.hazardOn;
    if (this.hazardOn) {
      this.leftSignalOn = false;
      this.rightSignalOn = false;
    }
    this.callbacks.onToast(this.hazardOn ? 'Dörtlü Flaşörler Açık' : 'Dörtlü Flaşörler Kapalı');
  }

  public cycleBeamMode() {
    if (!this.activeVehicle) return;
    if (!this.headlightsOn) {
      this.headlightsOn = true;
      this.beamMode = 'low';
    } else {
      this.beamMode = this.beamMode === 'low' ? 'high' : 'low';
    }
    this.callbacks.onToast(this.beamMode === 'high' ? 'Uzun Farlar Aktif' : 'Kısa Farlar Aktif');
  }

  public toggleFogLights() {
    if (!this.activeVehicle) return;
    this.fogLightsOn = !this.fogLightsOn;
    this.callbacks.onToast(this.fogLightsOn ? 'Sis Farları Açık' : 'Sis Farları Kapalı');
  }

  public toggleWipers() {
    if (!this.activeVehicle) return;
    this.wipersOn = !this.wipersOn;
    this.callbacks.onToast(this.wipersOn ? 'Cam Silecekleri Açık' : 'Cam Silecekleri Kapalı');
  }

  public toggleSeatbelt() {
    if (!this.activeVehicle) return;
    this.seatbeltOn = !this.seatbeltOn;
    soundEngine.playDoor();
    this.callbacks.onToast(this.seatbeltOn ? 'Emniyet Kemeri Takıldı' : 'Emniyet Kemeri Çıkarıldı!');
  }

  public setOwnedPets(pets: string[]) {
    this.ownedPets = pets;
    if (this.inInterior && this.interiorBuilding) {
      populateInteriorScene(this.world, this.interiorBuilding, this.maxAniso, this.ownedPets, this.ownedItems);
    }
  }

  public setOwnedItems(items: string[]) {
    this.ownedItems = items;
    if (this.inInterior && this.interiorBuilding) {
      populateInteriorScene(this.world, this.interiorBuilding, this.maxAniso, this.ownedPets, this.ownedItems);
    }
  }

  public togglePlayerSiren() {
    soundEngine.init();
    this.playerSirenOn = !this.playerSirenOn;
    this.callbacks.onToast(this.playerSirenOn ? 'Sirenler Çalıyor!' : 'Sirenler Kapatıldı');
  }

  public toggleProtest(): boolean {
    soundEngine.init();
    this.protestActive = !this.protestActive;
    // Anchor protesters at Devlet Meydanı or around player's nearby plaza if in Olipli
    const anchorX = !this.inInterior && this.currentCityId === 'olipli' && Math.hypot(this.playerX, this.playerZ) < 280
      ? this.playerX
      : -60;
    const anchorZ = !this.inInterior && this.currentCityId === 'olipli' && Math.hypot(this.playerX, this.playerZ) < 280
      ? this.playerZ - 10
      : -132;
    this.world.protesters.forEach((p, idx) => {
      p.visual.group.visible = this.protestActive;
      p.baseX = anchorX - 14 + (idx % 7) * 4.6;
      p.baseZ = anchorZ + Math.floor(idx / 7) * 4.6;
      p.visual.group.position.set(p.baseX, 0.08, p.baseZ);
      p.visual.group.rotation.y = 0;
    });
    if (this.protestActive) {
      this.callbacks.onToast('Olipli Halk Protestosu Başladı! Pankartlı kalabalık meydanda!');
    } else {
      this.callbacks.onToast('Protesto sona erdi, kalabalık dağıldı');
    }
    return this.protestActive;
  }

  public toggleConcert(): boolean {
    soundEngine.init();
    this.concertActive = !this.concertActive;
    this.callbacks.onToast(
      this.concertActive
        ? 'Manifest Canlı Konseri Başladı! Sahne ışıkları ve müzik aktif!'
        : 'Manifest konseri molaya girdi'
    );
    return this.concertActive;
  }

  public setMenuPreview(active: boolean) {
    this.menuPreviewMode = active;
    if (active) {
      this.keys = {};
      if (this.activeVehicle) this.exitVehicle();
      if (this.inInterior) this.exitBuildingInterior(false);
    } else {
      this.lastTrafficPeriod = null;
    }
  }

  public setUiBlocked(blocked: boolean) {
    this.uiBlocked = blocked;
    if (blocked) this.keys = {};
  }

  public setPlayerOutfit(outfit: CemOutfitPreset) {
    applyOutfitToHumanoid(this.playerVisual, outfit);
  }

  public setEquippedWeapon(weaponId: WeaponId, ammo: number) {
    this.equippedWeaponId = weaponId;
    this.equippedWeaponAmmo = ammo;
    setHumanoidEquippedWeapon(this.playerVisual, weaponId);
    soundEngine.playWeaponSwitch();
  }

  public setWeaponAmmo(ammo: number) {
    this.equippedWeaponAmmo = ammo;
  }

  public setPlayerHp(hp: number) {
    this.playerHp = THREE.MathUtils.clamp(hp, 0, 100);
  }

  public getPlayerHp(): number {
    return this.playerHp;
  }

  public triggerPlayerDeath(reason: string) {
    if (this.deathWantedTimer > 0) return;
    soundEngine.init();
    this.playerHp = 0;
    this.deathWantedTimer = 3.4;
    this.deathReason = reason;
    this.keys = {};
    this.isParachuting = false;
    if (this.playerVisual.parachuteGroup) {
      this.playerVisual.parachuteGroup.visible = false;
    }
    if (this.activeVehicle) {
      this.activeVehicle.speed = 0;
      this.activeVehicle = null;
    }
    this.playerVisual.group.visible = true;
    this.playerVisual.group.rotation.x = Math.PI / 2;
    this.playerVisual.group.position.set(this.playerX, 0.25, this.playerZ);
    soundEngine.playHitImpact();
  }

  public startCovertSyriaMission() {
    soundEngine.init();
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.isParachuting = false;
    if (this.playerVisual.parachuteGroup) {
      this.playerVisual.parachuteGroup.visible = false;
    }
    this.clearWanted();
    this.currentCityId = 'olipli';
    this.covertMissionActive = true;
    this.covertStealthIntact = true;
    this.covertExtractionReady = false;
    this.covertAlarmCountdown = 0;

    for (const t of this.world.covertTargets) {
      t.hp = 80;
      t.isDead = false;
      t.hostileTimer = 0;
      t.attackCooldown = 0.8;
      t.x = t.spawnX ?? t.x;
      t.z = t.spawnZ ?? t.z;
      t.visual.group.rotation.x = 0;
      t.visual.group.position.set(t.x, 0.08, t.z);
      t.visual.group.visible = true;
    }
    for (const mk of this.world.medkits) {
      if (mk.isCovertOnly) {
        mk.active = true;
        mk.respawnTimer = 0;
        mk.root.visible = true;
      }
    }

    this.playerX = 1632;
    this.playerZ = -620;
    this.playerY = 0.08;
    this.playerHeading = -Math.PI / 2;
    this.camYaw = -Math.PI / 2;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.rotation.x = 0;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
    soundEngine.playJetFlyby();
    this.callbacks.onToast(
      'GİZLİ SURİYE OPERASYONU: 4 hedefi alarm çalmadan sessizce etkisiz hale getir!'
    );
  }

  public extractCovertSyriaMission(aborted = false) {
    soundEngine.init();
    const stealthIntact = this.covertStealthIntact;
    this.covertMissionActive = false;
    this.covertExtractionReady = false;
    this.covertAlarmCountdown = 0;
    for (const t of this.world.covertTargets) {
      t.visual.group.visible = false;
      t.hostileTimer = 0;
    }
    this.currentCityId = 'olipli';
    this.playerX = 496;
    this.playerZ = -410;
    this.playerY = 0.08;
    this.playerHeading = Math.PI;
    this.camYaw = Math.PI;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.rotation.x = 0;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
    soundEngine.playJetFlyby();
    if (!aborted) {
      const reward = stealthIntact ? 160 : 95;
      soundEngine.playCash();
      this.callbacks.onCovertSyriaComplete?.(stealthIntact, reward);
    } else {
      this.callbacks.onToast('Sınır ötesi gizli operasyondan Olipstan Askerlik Okulu’na dönüldü.');
    }
  }

  public setActiveCharacter(char: PlayableCharacterProfile) {
    this.activeCharacterId = char.id;
    this.playerVisual.shirtMat?.color.setHex(char.shirtColor);
    this.playerVisual.pantsMat?.color.setHex(char.pantsColor);
    this.playerVisual.hairMat?.color.setHex(char.hairColor);
    if (this.playerVisual.sunglassesGroup) {
      this.playerVisual.sunglassesGroup.visible = Boolean(char.hasSunglasses);
    }
    if (this.playerVisual.handbagMesh) {
      this.playerVisual.handbagMesh.visible = Boolean(char.hasHandbag);
    }
    // Toggle world Leyla / Serdar companion NPC visibility so player doesn't see a duplicate of themselves
    for (const ped of this.world.pedestrians) {
      if (ped.profile.characterSwitchId) {
        ped.visual.group.visible = ped.profile.characterSwitchId !== char.id;
      }
    }
    soundEngine.speakNpcVoice(`${char.name} kontrolü devraldı!`, char.title.tr, true);
    this.callbacks.onToast(`Aktif karakter: ${char.name} (${char.title.tr})`);
  }

  public setFighterJetsActive(active: boolean) {
    soundEngine.init();
    this.fighterJetsActive = active;
    for (const jet of this.world.fighterJets) {
      jet.visible = active && !this.inInterior;
    }
    if (active) {
      this.jetFlybyTimer = 0.5;
      soundEngine.playJetFlyby();
      this.callbacks.onToast('HAVA ALARMI! Olipstan Savaş Uçakları Olipli semalarında!');
    } else {
      this.callbacks.onToast('Hava sahası alarmı ve savaş uçağı devriyesi kapatıldı.');
    }
  }

  public toggleFighterJets(): boolean {
    this.setFighterJetsActive(!this.fighterJetsActive);
    return this.fighterJetsActive;
  }

  public triggerSleep(hours = 8) {
    soundEngine.init();
    soundEngine.playSleepChime();
    this.sleepTransitionTimer = 1.8;
    this.setTimeOfDay((this.timeOfDay + hours) % 24);
    this.playerHp = 100;
    if (this.wantedLevel > 0) {
      this.wantedLevel = Math.max(0, this.wantedLevel - 1);
      if (this.wantedLevel === 0) {
        this.clearWanted();
        this.callbacks.onWantedCleared();
      }
    }
    this.callbacks.onWakeUp?.(hours);
  }

  public sendToPrison(level: number, reason: string) {
    soundEngine.init();
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.clearWanted();
    // Push nearby police back so player isn't immediately re-busted upon release
    for (const tv of this.world.vehicles) {
      if (tv.isPolice) {
        tv.x += 28;
        tv.z += 28;
      }
    }
    this.currentCityId = 'olipli';
    this.inPrison = true;
    this.prisonTimer = Math.min(48, 18 + Math.max(1, level) * 6);
    this.prisonReason = reason;
    this.prisonBailOli = Math.max(25, level * 30);
    this.playerX = -300;
    this.playerZ = 325;
    this.playerY = 0.08;
    this.playerHeading = 0;
    this.camYaw = 0;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.rotation.x = 0;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
    soundEngine.playPrisonCellClank();
    this.callbacks.onBusted(level, reason);
  }

  private releaseFromPrison(escaped = false) {
    this.inPrison = false;
    this.prisonTimer = 0;
    this.prisonReason = null;
    this.prisonBailOli = 0;
    this.prisonCooldown = 8;
    if (escaped) {
      this.playerX = -346;
      this.playerZ = 248;
      this.playerHeading = Math.PI;
      this.camYaw = Math.PI;
    } else {
      this.playerX = -300;
      this.playerZ = 244;
      this.playerHeading = Math.PI;
      this.camYaw = Math.PI;
    }
    this.playerY = 0.08;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
    soundEngine.playDoor();
  }

  public payPrisonBail() {
    if (!this.inPrison) return;
    this.releaseFromPrison(false);
    soundEngine.playCash();
    this.callbacks.onToast('Kefalet ödendi — Olipstan Federal Cezaevi’nden tahliye edildiniz!');
  }

  public exerciseInPrison() {
    if (!this.inPrison) return;
    this.prisonTimer = Math.max(0, this.prisonTimer - 6);
    soundEngine.playDoor();
    if (this.prisonTimer <= 0) {
      this.releaseFromPrison(false);
      this.callbacks.onToast('İyi hal indirimi tamamlandı! Federal Cezaevi’nden serbest kaldınız!');
    } else {
      this.callbacks.onToast(`Avluda spor yapıldı (-6 sn) · Kalan süre: ${Math.ceil(this.prisonTimer)} sn`);
    }
  }

  public attemptPrisonBreak() {
    if (!this.inPrison) return;
    this.releaseFromPrison(true);
    this.prisonCooldown = 0;
    this.addWanted('Federal Cezaevi Firarı!', 4);
    this.callbacks.onToast('Gizli tünelden firar ettin! OlipPolice 4★ peşinde!');
  }

  public launchSpaceRocket() {
    soundEngine.init();
    if (this.activeVehicle?.type === 'space_rocket') {
      this.activeVehicle.altitude = Math.max(2.5, this.activeVehicle.altitude ?? 1.0);
      this.activeVehicle.verticalVel = 36;
      if (this.activeVehicle.visual.rocketPlume) {
        this.activeVehicle.visual.rocketPlume.visible = true;
      }
      soundEngine.playRocketLaunch();
      this.callbacks.onRocketLaunched?.();
      this.callbacks.onToast('TAM GÜÇ! Olipstan Space Roketini bizzat sürüyorsunuz — [Space] Yüksel · [W/A/S/D] Yön!');
      return;
    }
    if (this.rocketCountdown > 0 || this.rocketLaunched) {
      this.callbacks.onToast('EVERTON Olipstan Space roketi zaten fırlatma aşamasında!');
      return;
    }
    this.rocketCountdown = 5;
    this.rocketLaunched = false;
    this.rocketAltitude = 0;
    this.rocketVel = 0;
    this.rocketResetTimer = 0;
    soundEngine.playHorn();
    this.callbacks.onToast('EVERTON Uzay Alanı: Olipstan Space Roketi geri sayımı başladı! T-5 sn');
  }

  public boardSpaceRocket() {
    soundEngine.init();
    if (this.inInterior) {
      this.exitBuildingInterior(true);
    }
    if (this.activeVehicle && this.activeVehicle.type !== 'space_rocket') {
      this.exitVehicle();
    }
    let rocket = this.world.vehicles.find((v) => v.type === 'space_rocket' && v.active);
    if (!rocket) {
      const cfg = VEHICLE_CATALOG.space_rocket;
      const visual = createVehicleMesh('space_rocket', 0xf8fafc, this.maxAniso);
      visual.group.position.set(565, 1.0, -150);
      visual.group.rotation.y = -Math.PI / 2;
      this.scene.add(visual.group);
      rocket = {
        id: `space_rocket_${Date.now()}`,
        type: 'space_rocket',
        name: cfg.name,
        visual,
        x: 565,
        z: -150,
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
      };
      this.world.vehicles.push(rocket);
    }
    this.rocketCountdown = 0;
    this.rocketLaunched = false;
    this.rocketAltitude = 0;
    this.rocketVel = 0;
    this.rocketIgnited = false;
    if ((rocket.altitude ?? 0) > 15 && this.activeVehicle !== rocket) {
      rocket.x = 565;
      rocket.z = -150;
      rocket.altitude = 1.0;
      rocket.speed = 0;
      rocket.pitch = 0;
      rocket.roll = 0;
      rocket.visual.group.position.set(565, 1.0, -150);
      rocket.visual.group.rotation.set(0, rocket.heading, 0);
      if (rocket.visual.rocketPlume) rocket.visual.rocketPlume.visible = false;
    }
    this.activeVehicle = rocket;
    this.lastDrivenVehicle = rocket;
    this.playerX = rocket.x;
    this.playerZ = rocket.z;
    this.playerHeading = rocket.heading;
    this.camYaw = rocket.heading;
    this.playerVisual.group.visible = false;
    soundEngine.playDoor();
    this.callbacks.onToast('Roket kokpitine geçildi! [Space] İtici · [W/A/S/D] Uçuş · [Shift] Turbo · [C] İniş!');
  }

  public spawnSpaceRover() {
    soundEngine.init();
    if (this.inInterior) {
      this.exitBuildingInterior(true);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const cfg = VEHICLE_CATALOG.olip_rover;
    const visual = createVehicleMesh('olip_rover', cfg.colorOptions[0], this.maxAniso);
    const [sx, sz] = this.resolveCollision(this.playerX + 4.8, this.playerZ + 4.2, 2.1);
    visual.group.position.set(sx, 0, sz);
    visual.group.rotation.y = this.playerHeading;
    this.scene.add(visual.group);
    this.world.vehicles.push({
      id: `rover_${Date.now()}`,
      type: 'olip_rover',
      name: cfg.name,
      visual,
      x: sx,
      z: sz,
      heading: this.playerHeading,
      speed: 0,
      steerAngle: 0,
      isTraffic: false,
      active: true,
      trafficAxis: 'z',
      trafficDir: 1,
      laneCoord: 0,
      stopTimer: 0,
      fuel: 100,
      altitude: 0,
    });
    soundEngine.playDoor();
    this.callbacks.onToast('EVERTON 6 Tekerlekli Ay Keşif Aracı yanınıza getirildi! [F] ile sürün.');
  }

  public setRingtone(id: RingtoneId) {
    soundEngine.init();
    soundEngine.setRingtone(id);
  }

  public provokeKekoGroup(npcId: string) {
    const origin = this.world.pedestrians.find((p) => p.profile.id === npcId);
    const ox = origin ? origin.x : this.playerX;
    const oz = origin ? origin.z : this.playerZ;
    let count = 0;
    for (const ped of this.world.pedestrians) {
      if (ped.archetype === 'keko' && !ped.isDead) {
        const d = Math.hypot(ped.x - ox, ped.z - oz);
        if (ped.profile.id === npcId || d < 24) {
          ped.hostileTimer = 32;
          ped.behaviorState = 'walk';
          ped.visual.group.visible = true;
          count++;
        }
      }
    }
    if (count > 0) {
      soundEngine.speakNpcVoice('Bize hayır dedin ha! Yakalayın şunu!', 'keko', true);
      this.activeSubtitle = `${origin?.profile.name || 'Keko'}: "Bize hayır ha?! Şimdi görürsün!"`;
      this.subtitleTimer = 4;
      this.callbacks.onToast('Dikkat! Teklifi reddettiğin için Kekolar saldırıya geçti!');
    }
  }

  public triggerWeaponAction() {
    if (this.menuPreviewMode || this.uiBlocked || this.activeVehicle || this.isFlying) return;
    if (this.weaponCooldown > 0) return;

    const spec = WEAPON_CATALOG.find((w) => w.id === this.equippedWeaponId) || WEAPON_CATALOG[0];
    const isFirearm = spec.category !== 'melee';
    if (isFirearm && this.equippedWeaponAmmo <= 0) {
      this.callbacks.onToast('Cephane tükendi! OlipSavunma Silah Dükkânından mermi alın.');
      this.weaponCooldown = 0.35;
      return;
    }

    if (this.callbacks.onWeaponFired) {
      const ok = this.callbacks.onWeaponFired(this.equippedWeaponId);
      if (!ok && isFirearm) return;
    }

    this.weaponCooldown = spec.fireRateSec;
    this.weaponSwingTimer = 0.24;
    soundEngine.init();
    soundEngine.playWeaponFire(spec.category);

    const fx = -Math.sin(this.playerHeading);
    const fz = -Math.cos(this.playerHeading);

    // Hit detection against outdoor pedestrians, dismounted police & covert Syria targets (children are protected)
    if (!this.inInterior) {
      const candidates: PedestrianNPC[] = [
        ...this.world.pedestrians,
        ...this.world.policeOfficers,
        ...(this.covertMissionActive ? this.world.covertTargets : []),
      ];
      let hitTarget: PedestrianNPC | null = null;
      let bestDist = spec.range + 0.8;
      const minDot = isFirearm ? 0.72 : 0.3;
      for (const npc of candidates) {
        if (npc.isDead || npc.archetype === 'child' || !npc.visual.group.visible) continue;
        const dx = npc.x - this.playerX;
        const dz = npc.z - this.playerZ;
        const dist = Math.hypot(dx, dz);
        if (dist > bestDist || dist < 0.15) continue;
        const dot = (dx / dist) * fx + (dz / dist) * fz;
        if (dot >= minDot) {
          bestDist = dist;
          hitTarget = npc;
        }
      }

      if (hitTarget) {
        soundEngine.playHitImpact();
        const isCovertTarget = hitTarget.profile.id.startsWith('covert_target_');
        const wasHostile = isCovertTarget || (hitTarget.hostileTimer ?? 0) > 0;
        hitTarget.hp -= spec.damage;

        if (isCovertTarget && hitTarget.hp > 0) {
          hitTarget.hostileTimer = 18;
        } else if (hitTarget.archetype === 'keko' && !wasHostile && hitTarget.hp > 0) {
          this.provokeKekoGroup(hitTarget.profile.id);
        } else if (hitTarget.archetype === 'diva') {
          // Divas NEVER attack back ("divalar hiç bişey yapmaz")
          hitTarget.behaviorState = 'walk';
          hitTarget.stateTimer = 6;
        }

        if (hitTarget.hp <= 0) {
          hitTarget.hp = 0;
          hitTarget.isDead = true;
          hitTarget.deathTimer = 28;
          hitTarget.hostileTimer = 0;
          hitTarget.visual.group.rotation.x = Math.PI / 2;
          hitTarget.visual.group.position.set(hitTarget.x, 0.25, hitTarget.z);
          this.callbacks.onNpcDefeated?.(hitTarget.profile, wasHostile);
          if (isCovertTarget) {
            const remaining = this.world.covertTargets.filter((t) => !t.isDead).length;
            if (remaining === 0) {
              this.covertExtractionReady = true;
              this.covertAlarmCountdown = 0;
              this.callbacks.onToast(
                'Tüm hedefler temizlendi! Yeşil helipad pistine (X:1625, Z:-620) dön!'
              );
            } else {
              this.callbacks.onToast(`Hedef etkisiz hale getirildi! Kalan hedef: ${remaining}`);
            }
          } else if (hitTarget.isPoliceOfficer) {
            this.addWanted('OlipPolice Memuruna Saldırı', 3);
          } else if (!wasHostile) {
            this.addWanted('Şehirde Silahlı Saldırı', 2);
          }
        }
      }
    }

    if (isFirearm) {
      this.muzzleFlashTimer = 0.08;
      this.muzzleFlash.position.set(
        this.playerX + fx * 1.05,
        this.playerY + 1.28,
        this.playerZ + fz * 1.05
      );
      this.muzzleFlash.visible = true;

      const slot = this.tracers.find((t) => t.life <= 0) || this.tracers[0];
      if (slot) {
        const range = Math.min(48, spec.range);
        slot.mesh.scale.set(1, 1, range);
        slot.mesh.position.set(
          this.playerX + fx * (range * 0.5 + 0.9),
          this.playerY + 1.28,
          this.playerZ + fz * (range * 0.5 + 0.9)
        );
        slot.mesh.rotation.set(0, this.playerHeading, 0);
        slot.mesh.visible = true;
        slot.life = 0.12;
      }

      // Startle nearby pedestrians cleanly
      for (const ped of this.world.pedestrians) {
        if (ped.isDead || (ped.hostileTimer ?? 0) > 0) continue;
        const d = Math.hypot(ped.x - this.playerX, ped.z - this.playerZ);
        if (d < 22) {
          ped.behaviorState = 'walk';
          ped.stateTimer = 4.5;
          ped.speed = 5.4;
        }
      }

      const inShootingRange =
        this.inInterior && this.interiorBuilding?.category === 'weapon_shop';
      if (!inShootingRange && this.currentCityId === 'olipli' && !this.covertMissionActive) {
        this.publicShotsCount++;
        if (this.publicShotsCount >= 2) {
          this.publicShotsCount = 0;
          this.addWanted('Şehir Merkezinde Silah Ateşi', 1);
        }
      }
    }
  }

  public getSaveSnapshot(): EngineSaveSnapshot {
    const px = this.inInterior && this.interiorBuilding ? this.interiorBuilding.entranceX : this.playerX;
    const pz = this.inInterior && this.interiorBuilding ? this.interiorBuilding.entranceZ : this.playerZ;
    return {
      playerX: px,
      playerY: 0.08,
      playerZ: pz,
      playerHeading: this.playerHeading,
      timeOfDay: this.timeOfDay,
      totalGameHours: this.totalGameHours,
      autoTime: this.autoTime,
      realTimeClockSync: this.realTimeClockSync,
      weather: this.weather,
      currentCityId: this.currentCityId,
      radioStation: this.radioStation,
    };
  }

  public applySaveSnapshot(snap: EngineSaveSnapshot) {
    if (this.activeVehicle) this.exitVehicle();
    if (this.inInterior) this.exitBuildingInterior(false);
    this.currentCityId = snap.currentCityId || 'olipli';
    this.playerX = snap.playerX;
    this.playerY = snap.playerY ?? 0.08;
    this.playerZ = snap.playerZ;
    this.playerHeading = snap.playerHeading ?? Math.PI;
    this.camYaw = this.playerHeading;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
    this.realTimeClockSync = snap.realTimeClockSync ?? false;
    if (this.realTimeClockSync) {
      const now = new Date();
      this.timeOfDay = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    } else {
      this.timeOfDay = (((snap.timeOfDay ?? 13.5) % 24) + 24) % 24;
    }
    this.totalGameHours = snap.totalGameHours ?? this.timeOfDay;
    this.autoTime = snap.autoTime ?? true;
    this.lastTrafficPeriod = null;
    this.setWeather(snap.weather ?? 'sunny');
    this.radioStation = snap.radioStation ?? 'Kapalı';
  }

  public setPlayerAppearance(hairColor: number, shirtColor: number) {
    if (this.playerVisual.hairMat) {
      this.playerVisual.hairMat.color.setHex(hairColor);
    }
    if (this.playerVisual.shirtMat) {
      this.playerVisual.shirtMat.color.setHex(shirtColor);
    }
  }

  public setTurboUnlocked(unlocked: boolean) {
    this.turboUnlocked = unlocked;
  }

  public repaintVehicle(hexColor: number): string | null {
    const target = this.activeVehicle ?? this.lastDrivenVehicle ?? this.findNearestVehicle(60);
    if (!target) return null;
    target.visual.bodyMat.color.setHex(hexColor);
    return target.name;
  }

  public isMissileVehicle(type: VehicleType): boolean {
    return (
      type === 'docman_sarjor_missile' ||
      type === 'docman_meydan_missile' ||
      type === 'docman_trx_missile'
    );
  }

  public fireVehicleMissile() {
    if (this.menuPreviewMode || this.uiBlocked || this.isFlying) return;
    if (!this.activeVehicle || !this.isMissileVehicle(this.activeVehicle.type)) return;
    if (this.missileCooldown > 0) return;

    const v = this.activeVehicle;
    const left = v.missilesLeft ?? 12;
    if (left <= 0) {
      this.callbacks.onToast('Füze podu boş! Otomatik doluyor veya benzincide [R] ile doldurun.');
      this.missileCooldown = 0.4;
      return;
    }

    const slot = this.activeMissiles.find((m) => !m.active);
    if (!slot) return;

    v.missilesLeft = left - 1;
    this.missileCooldown = 0.55;
    soundEngine.init();
    soundEngine.playMissileLaunch();

    const fx = -Math.sin(v.heading);
    const fz = -Math.cos(v.heading);
    const alt = Math.max(0, v.altitude ?? 0);
    const launchHeight = v.type === 'docman_trx_missile' ? 2.25 : 1.75;
    const sideOffset = (left % 2 === 0 ? 1 : -1) * 0.55;
    const rx = Math.cos(v.heading) * sideOffset;
    const rz = -Math.sin(v.heading) * sideOffset;

    slot.x = v.x + fx * 2.4 + rx;
    slot.y = alt + launchHeight;
    slot.z = v.z + fz * 2.4 + rz;
    const launchSpeed = 88 + Math.max(0, v.speed * 0.5);
    slot.vx = fx * launchSpeed;
    slot.vy = v.type === 'docman_trx_missile' ? 2.2 : 0.8;
    slot.vz = fz * launchSpeed;
    slot.life = 2.6;
    slot.smokeTimer = 0;
    slot.active = true;
    slot.mesh.position.set(slot.x, slot.y, slot.z);
    slot.mesh.rotation.set(0, v.heading, 0);
    slot.mesh.visible = true;

    this.spawnCrashSmokeOrFire(slot.x, slot.y, slot.z, 3, false);
  }

  private detonateMissile(x: number, y: number, z: number) {
    this.spawnCrashSmokeOrFire(x, Math.max(0.7, y), z, 18, true);
    soundEngine.playCrashExplosion();
    this.crashShakeTimer = Math.max(this.crashShakeTimer, 0.45);

    const blastRadius = 11.5;
    let damagedAnyCivilian = false;

    // Splash impulse & wrecking on nearby vehicles
    for (const veh of this.world.vehicles) {
      if (veh === this.activeVehicle || !veh.active) continue;
      if (veh.type === 'space_rocket') continue;
      const dx = veh.x - x;
      const dz = veh.z - z;
      const dy = (veh.altitude ?? 0) - y;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > blastRadius) continue;

      const push = ((blastRadius - dist) / blastRadius) * 24;
      const dirX = dist > 0.2 ? dx / dist : 0;
      const dirZ = dist > 0.2 ? dz / dist : 1;
      veh.x += dirX * (push * 0.18);
      veh.z += dirZ * (push * 0.18);
      veh.speed = 0;
      veh.fuel = 0;
      veh.stopTimer = 14;
      veh.visual.group.position.set(veh.x, Math.max(0, veh.altitude ?? 0), veh.z);
      veh.visual.group.rotation.z = (Math.random() > 0.5 ? 1 : -1) * 0.16;
      if (veh.isPolice) {
        this.addWanted('OlipPolice Aracına Füze Saldırısı', 4);
      } else {
        damagedAnyCivilian = true;
      }
    }

    // Splash damage on non-child outdoor pedestrians, dismounted police & covert Syria targets
    const candidates: PedestrianNPC[] = [
      ...this.world.pedestrians,
      ...this.world.policeOfficers,
      ...(this.covertMissionActive ? this.world.covertTargets : []),
    ];
    for (const npc of candidates) {
      if (npc.isDead || npc.archetype === 'child' || !npc.visual.group.visible) continue;
      const dist = Math.hypot(npc.x - x, npc.z - z);
      if (dist > blastRadius) continue;
      const isCovertTarget = npc.profile.id.startsWith('covert_target_');
      const wasHostile = isCovertTarget || (npc.hostileTimer ?? 0) > 0;
      npc.hp -= Math.round(140 * (1 - dist / (blastRadius + 1)));
      if (npc.hp <= 0) {
        npc.hp = 0;
        npc.isDead = true;
        npc.deathTimer = 28;
        npc.hostileTimer = 0;
        npc.visual.group.rotation.x = Math.PI / 2;
        npc.visual.group.position.set(npc.x, 0.25, npc.z);
        this.callbacks.onNpcDefeated?.(npc.profile, wasHostile);
        if (isCovertTarget) {
          const remaining = this.world.covertTargets.filter((t) => !t.isDead).length;
          if (remaining === 0) {
            this.covertExtractionReady = true;
            this.covertAlarmCountdown = 0;
            this.callbacks.onToast('Tüm hedefler temizlendi! Yeşil helipad pistine (X:1625, Z:-620) dön!');
          } else {
            this.callbacks.onToast(`Füze isabeti! Kalan hedef: ${remaining}`);
          }
        } else if (npc.isPoliceOfficer) {
          this.addWanted('OlipPolice Memuruna Füze Saldırısı', 4);
        } else if (!wasHostile) {
          damagedAnyCivilian = true;
        }
      }
    }

    const inFreeFireZone =
      this.covertMissionActive ||
      (x > 510 && x < 642 && z > -52 && z < 122) || // ALAZBULL Arena
      (x > -232 && x < -128 && z > 252 && z < 350); // OlipRaceway

    if (damagedAnyCivilian && !inFreeFireZone) {
      this.addWanted('Araçtan Füze Saldırısı', 3);
    }
  }

  private updateMissiles(dt: number) {
    for (const m of this.activeMissiles) {
      if (!m.active) continue;
      m.life -= dt;
      if (m.life <= 0) {
        m.active = false;
        m.mesh.visible = false;
        this.detonateMissile(m.x, m.y, m.z);
        continue;
      }

      // Soft forward target-assist homing toward vehicles or covert targets in narrow forward cone
      const speed = Math.hypot(m.vx, m.vy, m.vz);
      if (speed > 1) {
        const dirX = m.vx / speed;
        const dirZ = m.vz / speed;
        let targetX: number | null = null;
        let targetY: number | null = null;
        let targetZ: number | null = null;
        let bestScore = 0;

        for (const veh of this.world.vehicles) {
          if (veh === this.activeVehicle || !veh.active || veh.fuel <= 0) continue;
          const dx = veh.x - m.x;
          const dz = veh.z - m.z;
          const d = Math.hypot(dx, dz);
          if (d < 4 || d > 82) continue;
          const dot = (dx / d) * dirX + (dz / d) * dirZ;
          if (dot > 0.9 && dot / Math.max(10, d) > bestScore) {
            bestScore = dot / Math.max(10, d);
            targetX = veh.x;
            targetY = (veh.altitude ?? 0) + 1.0;
            targetZ = veh.z;
          }
        }
        if (this.covertMissionActive) {
          for (const t of this.world.covertTargets) {
            if (t.isDead || !t.visual.group.visible) continue;
            const dx = t.x - m.x;
            const dz = t.z - m.z;
            const d = Math.hypot(dx, dz);
            if (d < 4 || d > 85) continue;
            const dot = (dx / d) * dirX + (dz / d) * dirZ;
            if (dot > 0.88 && dot / Math.max(8, d) > bestScore) {
              bestScore = dot / Math.max(8, d);
              targetX = t.x;
              targetY = 1.0;
              targetZ = t.z;
            }
          }
        }
        if (targetX !== null && targetY !== null && targetZ !== null) {
          const tx = targetX - m.x;
          const ty = targetY - m.y;
          const tz = targetZ - m.z;
          const td = Math.hypot(tx, ty, tz) || 1;
          const turnRate = Math.min(1, dt * 3.8);
          m.vx = THREE.MathUtils.lerp(m.vx, (tx / td) * speed, turnRate);
          m.vy = THREE.MathUtils.lerp(m.vy, (ty / td) * speed, turnRate);
          m.vz = THREE.MathUtils.lerp(m.vz, (tz / td) * speed, turnRate);
        }
      }

      // Ballistic gravity sag
      m.vy -= 2.2 * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.z += m.vz * dt;
      m.mesh.position.set(m.x, m.y, m.z);
      m.mesh.rotation.y = Math.atan2(-m.vx, -m.vz);
      m.flame.scale.setScalar(0.85 + Math.random() * 0.45);

      m.smokeTimer += dt;
      if (m.smokeTimer >= 0.045) {
        m.smokeTimer = 0;
        this.spawnCrashSmokeOrFire(m.x, m.y, m.z, 1, false);
      }

      let hit = m.y <= 0.35;
      if (!hit && this.checkAircraftColliderHit(m.x, m.z, m.y, 0.7)) {
        hit = true;
      }
      if (!hit) {
        for (const veh of this.world.vehicles) {
          if (veh === this.activeVehicle || !veh.active) continue;
          const dist = Math.hypot(veh.x - m.x, (veh.altitude ?? 0) + 0.9 - m.y, veh.z - m.z);
          if (dist < Math.max(2.2, veh.visual.halfLength * 0.85)) {
            hit = true;
            break;
          }
        }
      }
      if (!hit && this.covertMissionActive) {
        for (const t of this.world.covertTargets) {
          if (t.isDead || !t.visual.group.visible) continue;
          if (Math.hypot(t.x - m.x, t.z - m.z) < 2.2 && m.y < 3.0) {
            hit = true;
            break;
          }
        }
      }
      if (hit) {
        m.active = false;
        m.mesh.visible = false;
        this.detonateMissile(m.x, Math.max(0.5, m.y), m.z);
      }
    }
  }

  public spawnShowroomVehicle(
    type:
      | 'mossernam_suvella'
      | 'luxury'
      | 'motorcycle'
      | 'docman_sarjor_missile'
      | 'docman_meydan_missile'
      | 'docman_trx_missile'
  ) {
    if (this.inInterior) {
      this.exitBuildingInterior(true);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const atAlazbull = this.playerX > 460 && Math.abs(this.playerZ - 40) < 120;
    const cfg = VEHICLE_CATALOG[type];
    const visual = createVehicleMesh(type, cfg.colorOptions[0], this.maxAniso);
    const spawnX = atAlazbull ? 538 : -258;
    const spawnZ = atAlazbull ? 26 + (Math.random() - 0.5) * 8 : -180 + (Math.random() - 0.5) * 10;
    const heading = -Math.PI / 2;
    visual.group.position.set(spawnX, 0, spawnZ);
    visual.group.rotation.y = heading;
    this.scene.add(visual.group);

    this.world.vehicles.push({
      id: `showroom_${Date.now()}`,
      type,
      name: cfg.name,
      visual,
      x: spawnX,
      z: spawnZ,
      heading,
      speed: 0,
      steerAngle: 0,
      isTraffic: false,
      active: true,
      trafficAxis: 'z',
      trafficDir: 1,
      laneCoord: 0,
      stopTimer: 0,
      fuel: 100,
      missilesLeft: this.isMissileVehicle(type) ? 12 : undefined,
      missileRechargeTimer: 0,
    });
    this.callbacks.onToast(
      atAlazbull
        ? `${cfg.name} ALAZBULL rampası önünde hazır! [F] ile sürün.`
        : `${cfg.name} Mossernam Galeri çıkışında hazır! [F] ile sürün.`
    );
  }

  public spawnEmergencyVehicle(type: 'olip_ambulance' | 'olip_fire' | 'olip_police') {
    if (this.inInterior) {
      this.exitBuildingInterior(true);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const cfg = VEHICLE_CATALOG[type];
    const visual = createVehicleMesh(type, cfg.colorOptions[0], this.maxAniso);
    const spawnX = this.playerX + 4.8;
    const spawnZ = this.playerZ + 4.8;
    visual.group.position.set(spawnX, 0, spawnZ);
    visual.group.rotation.y = this.playerHeading;
    this.scene.add(visual.group);

    this.world.vehicles.push({
      id: `emergency_${Date.now()}`,
      type,
      name: cfg.name,
      visual,
      x: spawnX,
      z: spawnZ,
      heading: this.playerHeading,
      speed: 0,
      steerAngle: 0,
      isTraffic: false,
      isPolice: type === 'olip_police',
      active: true,
      trafficAxis: 'z',
      trafficDir: 1,
      laneCoord: 0,
      stopTimer: 0,
      fuel: 100,
    });
    soundEngine.init();
    this.playerSirenOn = true;
    this.callbacks.onToast(`${cfg.name} olay yerine ulaştı! [F] ile binebilirsiniz.`);
  }

  public summonTaxiToMe() {
    if (this.inInterior) {
      this.exitBuildingInterior(true);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const cfg = VEHICLE_CATALOG.taxi;
    const visual = createVehicleMesh('taxi', cfg.colorOptions[0], this.maxAniso);
    const [sx, sz] = this.resolveCollision(this.playerX + 5.2, this.playerZ + 4.2, 2.2);
    visual.group.position.set(sx, 0, sz);
    visual.group.rotation.y = this.playerHeading;
    this.scene.add(visual.group);

    this.world.vehicles.push({
      id: `summon_taxi_${Date.now()}`,
      type: 'taxi',
      name: cfg.name,
      visual,
      x: sx,
      z: sz,
      heading: this.playerHeading,
      speed: 0,
      steerAngle: 0,
      isTraffic: false,
      active: true,
      trafficAxis: 'z',
      trafficDir: 1,
      laneCoord: 0,
      stopTimer: 0,
      fuel: 100,
    });
    soundEngine.init();
    soundEngine.playHorn();
    this.callbacks.onToast('Sarı OlipTaksi kapınıza çağrıldı! [F] ile binip [R] ile yolcu alabilirsiniz.');
  }

  public cycleRadio() {
    soundEngine.init();
    const order: RadioStation[] = ['Kapalı', 'OlipJazz', 'OLI-Pop', 'Haber', 'Klasik', 'Yerel Türküler'];
    const idx = order.indexOf(this.radioStation);
    this.radioStation = order[(idx + 1) % order.length];
    this.callbacks.onToast(
      this.radioStation === 'Kapalı' ? 'OlipFM Radyo Kapatıldı' : `OlipFM Radyo: ${this.radioStation}`
    );
  }

  public setRadioStation(station: RadioStation) {
    soundEngine.init();
    this.radioStation = station;
    this.callbacks.onToast(station === 'Kapalı' ? 'OlipFM Radyo Kapatıldı' : `OlipFM Radyo: ${station}`);
  }

  public setMasterVolume(vol: number) {
    soundEngine.init();
    soundEngine.setMasterVolume(vol);
  }

  public setRadioVolume(vol: number) {
    soundEngine.init();
    soundEngine.setRadioVolume(vol);
  }

  public setTornadoActive(active: boolean) {
    soundEngine.init();
    this.tornadoActive = active;
    if (active) {
      this.tornadoSirenOn = true;
      this.weather = 'rainy';
      this.rainPoints.visible = !this.inInterior;
      this.callbacks.onToast('ACİL DURUM: Olipli’de Kasırga Oluştu! Kasırga Alarmı Devrede!');
    } else {
      this.tornadoSirenOn = false;
      this.world.tornadoGroup.visible = false;
      this.callbacks.onToast('Kasırga dağıldı ve hava normale döndü.');
    }
  }

  public toggleTornado(): boolean {
    this.setTornadoActive(!this.tornadoActive);
    return this.tornadoActive;
  }

  public setTornadoSiren(on: boolean) {
    soundEngine.init();
    this.tornadoSirenOn = on;
    this.callbacks.onToast(on ? 'Kasırga Alarmı (Acil Siren) Aktif!' : 'Kasırga Alarmı Susturuldu');
  }

  public toggleTornadoSiren(): boolean {
    this.setTornadoSiren(!this.tornadoSirenOn);
    return this.tornadoSirenOn;
  }

  public honk() {
    if (this.activeVehicle) {
      soundEngine.playHorn();
    }
  }

  public setWeather(weather: WeatherType) {
    this.weather = weather;
    this.rainPoints.visible = weather === 'rainy';
    if (weather === 'sunset') {
      this.timeOfDay = 18.4;
    }
  }

  public setTimeOfDay(hour: number, disableRealTimeSync = true) {
    if (disableRealTimeSync && this.realTimeClockSync) {
      this.realTimeClockSync = false;
    }
    const prev = this.timeOfDay;
    const next = ((hour % 24) + 24) % 24;
    const delta = (next - prev + 24) % 24;
    this.totalGameHours += delta;
    this.timeOfDay = next;
    // Trigger immediate traffic frequency adjustment when time jumps
    this.trafficSpawnTimer = 10;
    this.trafficDespawnTimer = 10;
    // Also trigger 7 Mart 21:15 memorial if user selects 21:15 directly
    if (this.memorialEnabled && !this.memorialActive && Math.abs(this.timeOfDay - 21.25) < 0.025) {
      this.startMemorialEvent();
    }
  }

  public setAutoTime(auto: boolean) {
    this.autoTime = auto;
    if (auto && this.realTimeClockSync) {
      this.realTimeClockSync = false;
    }
  }

  public setRealTimeClockSync(enabled: boolean) {
    this.realTimeClockSync = enabled;
    this.trafficSpawnTimer = 10;
    this.trafficDespawnTimer = 10;
    if (enabled) {
      const now = new Date();
      this.timeOfDay = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
      this.lastTrafficPeriod = null;
    } else {
      this.callbacks.onToast('Oyun saati moduna geçildi (trafik oyun saatine göre akacak).');
    }
  }

  public setMemorialEnabled(enabled: boolean) {
    this.memorialEnabled = enabled;
    if (!enabled && this.memorialActive) {
      this.endMemorialEvent();
      this.callbacks.onToast('7 Mart Anma Günü etkinliği ayarlardan kapatıldı.');
    }
  }

  public triggerMarch7MemorialNow() {
    soundEngine.init();
    this.memorialEnabled = true;
    this.timeOfDay = 21.25;
    this.startMemorialEvent();
  }

  public setRepublicDayActive(active: boolean) {
    this.republicDayActive = active;
    this.world.republicBanners.visible = active;
    this.updateOutdoorScreenTextures();
    this.callbacks.onToast(
      active
        ? '22 Mayıs Cumhuriyet Bayramı Kutlamaları Başladı! Bayraklar ve süslemeler asıldı!'
        : '22 Mayıs Cumhuriyet Bayramı süslemeleri toplandı.'
    );
  }

  private startMemorialEvent() {
    this.memorialActive = true;
    this.memorialTimer = 25;
    this.memorialTriggerCooldown = 60;
    this.timeOfDay = 21.25;
    soundEngine.init();
    soundEngine.playMemorialAlarm();
    this.updateOutdoorScreenTextures();
    this.callbacks.onMemorialStart();
    this.callbacks.onToast('7 Mart Anma Günü (21:15) — Olipstan genelinde saygı duruşu başladı.');
  }

  private endMemorialEvent() {
    if (!this.memorialActive) return;
    this.memorialActive = false;
    this.memorialTimer = 0;
    soundEngine.playMemorialEndChime();
    this.updateOutdoorScreenTextures();
    this.callbacks.onMemorialEnd();
    this.callbacks.onToast('Saygı duruşu sona erdi, şehir hayatı normale dönüyor.');
  }

  private updateOutdoorScreenTextures() {
    const tex = this.memorialActive
      ? this.world.screenTexMemorial
      : this.republicDayActive
      ? this.world.screenTexRepublic
      : this.world.screenTexNormal;
    for (const mat of this.world.outdoorScreens) {
      if (mat.map !== tex) {
        mat.map = tex;
        mat.emissiveMap = tex;
        mat.needsUpdate = true;
      }
    }
  }

  private updateCityClocks() {
    let hh = Math.floor(this.timeOfDay) % 24;
    let mm = Math.floor((this.timeOfDay % 1) * 60) % 60;
    if (this.memorialActive) {
      hh = 21;
      mm = 15;
    }
    const timeStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    const key = `${timeStr}:${this.memorialActive ? 'mem' : 'norm'}`;
    if (key === this.lastClockKey) return;
    this.lastClockKey = key;

    let tex = this.world.clockTexCache[key];
    if (!tex) {
      tex = createClockFaceTexture(timeStr, this.memorialActive, this.maxAniso);
      this.world.clockTexCache[key] = tex;
    }
    for (const mat of this.world.clockMaterials) {
      mat.map = tex;
      mat.needsUpdate = true;
    }
  }

  public getNearbyParkableVehicle(garage: BuildingLandmark): DrivableVehicle | null {
    if (this.activeVehicle && this.activeVehicle.type !== 'helicopter' && !this.isWatercraft(this.activeVehicle.type)) {
      return this.activeVehicle;
    }
    if (
      this.lastDrivenVehicle &&
      this.lastDrivenVehicle.active &&
      this.lastDrivenVehicle.type !== 'helicopter' &&
      !this.isWatercraft(this.lastDrivenVehicle.type) &&
      Math.hypot(this.lastDrivenVehicle.x - garage.entranceX, this.lastDrivenVehicle.z - garage.entranceZ) < 60
    ) {
      return this.lastDrivenVehicle;
    }
    let best: DrivableVehicle | null = null;
    let bestD = 38;
    for (const v of this.world.vehicles) {
      if (!v.active || v.isPolice || v.type === 'helicopter' || this.isWatercraft(v.type)) continue;
      const d = Math.hypot(v.x - garage.entranceX, v.z - garage.entranceZ);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  public triggerCashHandoff(denom: OliDenom = 100) {
    this.cashHandoffTimer = 2.6;
    setHumanoidHandNoteDenom(this.playerVisual, denom);
    this.playerVisual.handNote.visible = true;
    if (this.inInterior) {
      setHumanoidHandNoteDenom(this.world.interiorNpc, denom);
      this.world.interiorNpc.handNote.visible = true;
    }
  }

  public parkVehicleInGarage(garage: BuildingLandmark, slotCode: string): ParkedVehicleRecord | null {
    const v = this.getNearbyParkableVehicle(garage);
    if (!v) return null;

    if (this.activeVehicle === v) {
      this.activeVehicle = null;
      this.playerVisual.group.visible = !this.inInterior;
    }
    v.active = false;
    v.isTraffic = false;
    v.speed = 0;
    v.visual.group.visible = false;

    const record: ParkedVehicleRecord = {
      vehicleId: v.id,
      vehicleName: v.name,
      vehicleType: v.type,
      garageId: garage.id,
      garageName: garage.name,
      slotCode,
      parkedAtGameHour: this.totalGameHours,
      hourlyRateOli: garage.id === 'parking_havalimani' ? 6 : 4,
    };
    this.parkedVehicles = [
      ...this.parkedVehicles.filter((p) => p.vehicleId !== v.id),
      record,
    ];
    soundEngine.playDoor();
    return record;
  }

  public retrieveParkedVehicle(vehicleId: string, spawnGarage?: BuildingLandmark): DrivableVehicle | null {
    const rec = this.parkedVehicles.find((p) => p.vehicleId === vehicleId);
    if (!rec) return null;
    this.parkedVehicles = this.parkedVehicles.filter((p) => p.vehicleId !== vehicleId);

    const v = this.world.vehicles.find((item) => item.id === vehicleId);
    if (!v) return null;

    const targetGarage = spawnGarage || LANDMARKS.find((b) => b.id === rec.garageId);
    const outX = targetGarage ? targetGarage.entranceX + (Math.random() - 0.5) * 6 : this.playerX + 4;
    const outZ = targetGarage ? targetGarage.entranceZ + 4.5 : this.playerZ + 4;
    v.x = outX;
    v.z = outZ;
    v.altitude = 0;
    v.speed = 0;
    v.active = true;
    v.isTraffic = false;
    v.visual.group.position.set(outX, 0, outZ);
    v.visual.group.visible = true;
    this.lastDrivenVehicle = v;
    soundEngine.playDoor();
    return v;
  }

  public activateAlazbullBoost(durationSec = 40) {
    this.alazbullBoostTimer = Math.max(this.alazbullBoostTimer, durationSec);
    soundEngine.playCash();
  }

  public spawnPurchasedVehicle(item: VehicleShopItem) {
    if (this.inInterior) {
      this.exitBuildingInterior(true);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const visual = createVehicleMesh(item.type, item.color, this.maxAniso);
    const isPlane = item.type === 'airplane';
    const isHeli = item.type === 'helicopter';
    const isRocket = item.type === 'space_rocket';
    const isRover = item.type === 'olip_rover';
    const isBoat = this.isWatercraft(item.type);
    const spawnX = isRocket
      ? 565
      : isRover
      ? 536
      : isPlane
      ? 482
      : isHeli
      ? 242
      : isBoat
      ? 247
      : -258;
    const spawnZ = isRocket
      ? -150
      : isRover
      ? -124
      : isPlane
      ? 95 + (Math.random() - 0.5) * 14
      : isHeli
      ? -196
      : isBoat
      ? 510 + (Math.random() - 0.5) * 6
      : -180 + (Math.random() - 0.5) * 8;
    const heading = isRocket || isRover ? -Math.PI / 2 : isPlane || isHeli ? 0 : isBoat ? Math.PI : -Math.PI / 2;
    visual.group.position.set(spawnX, isBoat ? 0.08 : isRocket ? 1.0 : 0, spawnZ);
    visual.group.rotation.y = heading;
    this.scene.add(visual.group);

    this.world.vehicles.push({
      id: `owned_${item.id}_${Date.now()}`,
      type: item.type,
      name: item.name.tr,
      visual,
      x: spawnX,
      z: spawnZ,
      heading,
      speed: 0,
      steerAngle: 0,
      isTraffic: false,
      active: true,
      trafficAxis: 'z',
      trafficDir: 1,
      laneCoord: 0,
      stopTimer: 0,
      fuel: 100,
      altitude: isRocket ? 1.0 : 0,
      missilesLeft: this.isMissileVehicle(item.type) ? 12 : undefined,
      missileRechargeTimer: 0,
    });
    soundEngine.playCash();
    this.callbacks.onToast(
      isRocket
        ? `${item.name.tr} EVERTON Rampası’nda (X:565, Z:-150) fırlatmaya hazır! [F] ile sürün.`
        : isRover
        ? `${item.name.tr} EVERTON Görev Kontrol önünde teslim edildi! [F] ile sürün.`
        : isPlane
        ? `${item.name.tr} Oranboğa Havalimanı Pisti’nde (X:482, Z:95) kalkışa hazır!`
        : isHeli
        ? `${item.name.tr} Olipstan Helikopter Pisti’nde (X:242, Z:-196) uçuşa hazır!`
        : isBoat
        ? `${item.name.tr} Olipstan Sahili 2. İskele’ye (OlipMarin) indirildi! [F] ile denize açılın.`
        : `${item.name.tr} Mossernam Galeri çıkışında teslim edildi! [F] ile sürün.`
    );
  }

  public spawnAirportAircraft(kind: 'airplane' | 'helicopter') {
    if (this.inInterior) {
      this.exitBuildingInterior(true);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const isPlane = kind === 'airplane';
    const spawnX = isPlane ? 482 : 418;
    const spawnZ = isPlane ? 110 : -14;
    const heading = isPlane ? 0 : Math.PI * 0.5;
    const color = isPlane ? 0xe0f2fe : 0x0284c7;
    const label = isPlane ? 'OlipAir SkyRunner Uçağı' : 'OlipHeli H145 Helikopter';
    const visual = createVehicleMesh(kind, color, this.maxAniso);
    visual.group.position.set(spawnX, 0, spawnZ);
    visual.group.rotation.y = heading;
    this.scene.add(visual.group);

    const aircraft: DrivableVehicle = {
      id: `airport_${kind}_${Date.now()}`,
      type: kind,
      name: label,
      visual,
      x: spawnX,
      z: spawnZ,
      heading,
      speed: 0,
      steerAngle: 0,
      isTraffic: false,
      active: true,
      trafficAxis: 'z',
      trafficDir: 1,
      laneCoord: 0,
      stopTimer: 0,
      fuel: 100,
      altitude: 0,
    };
    this.world.vehicles.push(aircraft);

    // Move player near cockpit on tarmac ready to board or take off
    this.playerX = spawnX - 4.8;
    this.playerZ = spawnZ + 2;
    this.playerY = 0;
    this.playerVisual.group.position.set(this.playerX, 0, this.playerZ);
    this.playerVisual.group.visible = true;
    this.lastDrivenVehicle = aircraft;
    soundEngine.playDoor();
    this.callbacks.onToast(
      isPlane
        ? `${label} Oranboğa Pisti’nde hazır! [F] ile kokpite bin, [W]+[Space] ile havalan.`
        : `${label} Oranboğa Apronu’nda hazır! [F] ile bin, [Space] ile yüksel.`
    );
  }

  public startRacewayChallenge() {
    soundEngine.init();
    if (this.isFlying) return;
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    this.currentCityId = 'olipli';

    if (!this.activeVehicle) {
      // Find a fast pit/sports vehicle or fallback to nearest parked car
      const pitCar =
        this.world.vehicles.find((v) => !v.isTraffic && v.type === 'luxury') ||
        this.world.vehicles.find((v) => !v.isTraffic && v.active);
      if (pitCar) {
        this.activeVehicle = pitCar;
        this.lastDrivenVehicle = pitCar;
        pitCar.isTraffic = false;
        pitCar.active = true;
        pitCar.visual.group.visible = true;
        this.playerVisual.group.visible = false;
      }
    }

    if (this.activeVehicle) {
      this.activeVehicle.x = -196;
      this.activeVehicle.z = 330;
      this.activeVehicle.heading = -Math.PI / 2; // Facing East along South Straight
      this.activeVehicle.speed = 0;
      this.activeVehicle.visual.group.position.set(-196, 0, 330);
      this.activeVehicle.visual.group.rotation.y = -Math.PI / 2;
      this.playerX = -196;
      this.playerZ = 330;
      this.playerHeading = -Math.PI / 2;
      this.camYaw = -Math.PI / 2;
    }

    this.raceActive = true;
    this.raceCheckpointIndex = 0;
    this.raceElapsedSec = 0;
    const first = this.raceCheckpoints[0];
    this.world.raceBeaconMesh.position.set(first.x, 0.1, first.z);
    this.world.raceBeaconMesh.visible = true;
    soundEngine.playHorn();
    this.callbacks.onToast('OlipRaceway Tur Yarışı Başladı! 4 kontrol noktasını tam gaz geçin!');
  }

  public stopRacewayChallenge() {
    this.raceActive = false;
    this.world.raceBeaconMesh.visible = false;
    this.callbacks.onToast('Pist yarışı sonlandırıldı');
  }

  public toggleTaxiJob() {
    soundEngine.init();
    if (this.taxiActive) {
      this.taxiActive = false;
      this.taxiStage = null;
      this.taxiTargetName = null;
      this.taxiTargetX = null;
      this.taxiTargetZ = null;
      this.taxiRewardOli = 0;
      this.world.taxiBeaconMesh.visible = false;
      this.callbacks.onToast('OlipTaksi yolcu görevi iptal edildi');
      return;
    }
    if (!this.activeVehicle || this.activeVehicle.type !== 'taxi') {
      this.callbacks.onToast('Taksi görevi başlatmak için bir OlipTaksi sürün!');
      return;
    }
    const candidates = LANDMARKS.filter(
      (b) =>
        b.category !== 'secret' &&
        b.id !== 'federal_prison' &&
        Math.hypot(b.entranceX - this.playerX, b.entranceZ - this.playerZ) > 70
    );
    const pick = candidates[Math.floor(Math.random() * candidates.length)] || LANDMARKS[6];
    this.taxiActive = true;
    this.taxiStage = 'pickup';
    this.taxiTargetName = pick.name;
    this.taxiTargetX = pick.entranceX;
    this.taxiTargetZ = pick.entranceZ;
    this.taxiRewardOli = 0;
    this.world.taxiBeaconMesh.position.set(pick.entranceX, 0.1, pick.entranceZ);
    this.world.taxiBeaconMesh.visible = true;
    soundEngine.playHorn();
    this.callbacks.onToast(`Taksi Çağrısı: ${pick.name} önünden yolcuyu alın!`);
  }

  public toggleBusJob() {
    soundEngine.init();
    if (this.busJobActive) {
      this.busJobActive = false;
      this.busStopIndex = 0;
      this.busRouteStops = [];
      this.world.busBeaconMesh.visible = false;
      this.callbacks.onToast('Aloto otobüs seferi sonlandırıldı');
      return;
    }
    if (
      !this.activeVehicle ||
      (this.activeVehicle.type !== 'aloto_bus' &&
        this.activeVehicle.type !== 'school_bus' &&
        this.activeVehicle.type !== 'staff_shuttle')
    ) {
      this.callbacks.onToast('Otobüs şoförlüğü için Aloto Otobüsü veya Servis Aracı sürün!');
      return;
    }
    const allStops = BUS_STOP_IDS.map((id) => LANDMARKS.find((b) => b.id === id)).filter(
      (b): b is BuildingLandmark => Boolean(b)
    );
    const farStops = allStops.filter(
      (b) => Math.hypot(b.entranceX - this.playerX, b.entranceZ - this.playerZ) > 25
    );
    const pool = farStops.length >= 4 ? farStops : allStops;
    // Shuffle for varied routes and pick 4 stops
    const route = [...pool].sort(() => Math.random() - 0.5).slice(0, 4);
    if (route.length === 0) return;

    this.busJobActive = true;
    this.busStopIndex = 0;
    this.busRouteStops = route;
    const first = route[0];
    this.world.busBeaconMesh.position.set(first.entranceX, 0.1, first.entranceZ);
    this.world.busBeaconMesh.visible = true;
    soundEngine.playHorn();
    this.callbacks.onToast(`Aloto Otobüs Seferi Başladı! 1. Durak: ${first.name}`);
  }

  public toggleCargoJob() {
    soundEngine.init();
    if (this.cargoJobActive) {
      this.cargoJobActive = false;
      this.cargoTargetName = null;
      this.cargoTargetX = null;
      this.cargoTargetZ = null;
      this.cargoRewardOli = 0;
      this.world.cargoBeaconMesh.visible = false;
      this.callbacks.onToast('OlipCargo dağıtım görevi iptal edildi');
      return;
    }
    if (
      !this.activeVehicle ||
      (this.activeVehicle.type !== 'cargo_truck' && this.activeVehicle.type !== 'pickup')
    ) {
      this.callbacks.onToast('Kargo teslimatı için Kargo Kamyonu veya Pikap sürün!');
      return;
    }
    const candidates = LANDMARKS.filter(
      (b) =>
        b.category !== 'secret' &&
        b.id !== 'federal_prison' &&
        [
          'commerce',
          'restaurant',
          'gas_station',
          'airport',
          'water_market',
          'toy_store',
          'garage',
          'shoe_shop',
          'car_mechanic',
        ].includes(b.category) &&
        Math.hypot(b.entranceX - this.playerX, b.entranceZ - this.playerZ) > 85
    );
    const pick = candidates[Math.floor(Math.random() * candidates.length)] || LANDMARKS[6];
    const dist = Math.hypot(pick.entranceX - this.playerX, pick.entranceZ - this.playerZ);
    const reward = Math.min(85, Math.max(50, Math.round(35 + dist / 8)));
    this.cargoJobActive = true;
    this.cargoTargetName = pick.name;
    this.cargoTargetX = pick.entranceX;
    this.cargoTargetZ = pick.entranceZ;
    this.cargoRewardOli = reward;
    this.world.cargoBeaconMesh.position.set(pick.entranceX, 0.1, pick.entranceZ);
    this.world.cargoBeaconMesh.visible = true;
    soundEngine.playHorn();
    this.callbacks.onToast(`OlipCargo Görevi: ${pick.name} (+${reward} OLI)`);
  }

  public toggleMarineJob() {
    soundEngine.init();
    if (this.marineJobActive) {
      this.marineJobActive = false;
      this.marineTargetName = null;
      this.marineTargetX = null;
      this.marineTargetZ = null;
      this.marineRewardOli = 0;
      this.world.marineBeaconMesh.visible = false;
      this.callbacks.onToast('OlipMarin deniz seferi iptal edildi');
      return;
    }
    if (!this.activeVehicle || !this.isWatercraft(this.activeVehicle.type)) {
      this.callbacks.onToast('Deniz seferi için OlipMarin sürat teknesi veya lüks yat kullanın!');
      return;
    }
    const docks = [
      { name: 'Olipstan Sahili 1. İskele', x: -120, z: 530 },
      { name: 'Olipstan Sahili 2. İskele (OlipMarin)', x: 240, z: 530 },
      { name: 'Olipstan Sahili 3. İskele', x: 365, z: 530 },
      { name: 'Olipstan Limanı Yolcu Rıhtımı', x: 112, z: 492 },
      { name: 'Zeytin Adası İskelesi', x: -140, z: 622 },
    ];
    const farDocks = docks.filter((d) => Math.hypot(d.x - this.playerX, d.z - this.playerZ) > 95);
    const pick = farDocks[Math.floor(Math.random() * farDocks.length)] || docks[4];
    const dist = Math.hypot(pick.x - this.playerX, pick.z - this.playerZ);
    const reward = Math.min(75, Math.max(45, Math.round(32 + dist / 8)));
    this.marineJobActive = true;
    this.marineTargetName = pick.name;
    this.marineTargetX = pick.x;
    this.marineTargetZ = pick.z;
    this.marineRewardOli = reward;
    this.world.marineBeaconMesh.position.set(pick.x, 0.1, pick.z);
    this.world.marineBeaconMesh.visible = true;
    soundEngine.playHorn();
    this.callbacks.onToast(`OlipMarin Deniz Seferi: ${pick.name} (+${reward} OLI)`);
  }

  public teleportToIslandFerry(toIsland: boolean, destIsland: 'olive' | 'fiji' = 'olive') {
    soundEngine.init();
    soundEngine.playHorn();
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.currentCityId = 'olipli';
    if (toIsland) {
      if (destIsland === 'fiji') {
        this.playerX = 310;
        this.playerZ = 640;
        this.playerY = 0.58;
        this.playerHeading = Math.PI;
        this.camYaw = Math.PI;
        this.callbacks.onToast('OlipMarin Feribotu ile Fiji Adaları iskelesine ulaşıldı!');
      } else {
        this.playerX = -140;
        this.playerZ = 636;
        this.playerY = 0.58;
        this.playerHeading = Math.PI;
        this.camYaw = Math.PI;
        this.callbacks.onToast('OlipMarin Feribotu ile Zeytin Adası iskelesine ulaşıldı!');
      }
    } else {
      this.playerX = 240;
      this.playerZ = 516;
      this.playerY = 0.58;
      this.playerHeading = 0;
      this.camYaw = 0;
      this.callbacks.onToast('OlipMarin Feribotu ile Olipstan Sahili 2. İskele’ye dönüldü!');
    }
    this.playerVisual.group.visible = true;
    this.playerVisual.group.rotation.x = 0;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
  }

  public fillActiveVehicleFuel(): string | null {
    const target = this.activeVehicle ?? this.lastDrivenVehicle ?? this.findNearestVehicle(25);
    if (!target) return null;
    target.fuel = 100;
    if (this.isMissileVehicle(target.type)) {
      target.missilesLeft = 12;
      target.missileRechargeTimer = 0;
    }
    soundEngine.playCash();
    return target.name;
  }

  public setShoeSprintBoost(mult: number) {
    this.shoeSprintMult = Math.max(1.0, Math.min(1.45, mult));
  }

  public repairVehicleAtMechanic(
    mode: 'full_repair' | 'engine_tune' | 'tire_brake' | 'oil_service'
  ): { vehicleName: string; details: string } | null {
    const target = this.activeVehicle ?? this.lastDrivenVehicle ?? this.findNearestVehicle(65);
    if (!target) return null;

    target.fuel = 100;
    target.crashing = false;
    target.crashedWreck = false;
    target.verticalVel = 0;
    target.pitch = 0;
    target.roll = 0;
    target.speed = 0;
    if (target.type !== 'helicopter' && target.type !== 'airplane' && target.type !== 'space_rocket') {
      target.altitude = 0;
    } else {
      target.altitude = Math.max(0, target.altitude ?? 0);
    }
    target.visual.group.rotation.order = 'YXZ';
    target.visual.group.rotation.set(0, target.heading, 0);

    if (this.isMissileVehicle(target.type)) {
      target.missilesLeft = 12;
      target.missileRechargeTimer = 0;
    }

    let details = 'Tam motor & şasi onarımı yapıldı, yakıt %100 dolduruldu.';
    if (mode === 'engine_tune') {
      this.vehicleTuneBoosts.set(target.id, 1.22);
      details = 'Hasan Usta motor tuningi uygulandı (+%22 hız & tork artışı, %100 yakıt)!';
    } else if (mode === 'tire_brake') {
      details = '4 lastik, rot-balans ve disk frenleri sıfırlandı!';
    } else if (mode === 'oil_service') {
      details = 'Sentetik motor yağı, filtreler ve akü yenilendi (%100 yakıt)!';
    }

    soundEngine.init();
    soundEngine.playCash();
    soundEngine.playHorn();
    return { vehicleName: target.name, details };
  }

  public requestRefuelActiveVehicle() {
    if (this.activeVehicle) {
      this.callbacks.onRequestRefuel(this.activeVehicle.name);
    }
  }

  public teleportTo(x: number, z: number, label?: string) {
    if (this.ridingCabinId) {
      this.ridingCabinId = null;
    }
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.currentCityId = x > 900 ? this.currentCityId : 'olipli';
    const th = x > 900 ? 0 : getTerrainHeightAt(x, z);
    this.playerX = x;
    this.playerZ = z;
    this.playerY = th + 0.08;
    this.playerVisual.group.position.set(x, this.playerY, z);
    soundEngine.playDoor();
    if (label) {
      this.callbacks.onToast(`${label} konumuna ulaşıldı`);
    }
  }

  public setDiscoveredRibbons(ids: string[]) {
    this.discoveredRibbonIds = new Set(ids);
  }

  public boardCableCar(stationId: string): boolean {
    if (this.isFlying) return false;
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const lineId = stationId.includes('kaleon') ? 'kaleon' : 'gadulu';
    const cabin = this.world.worldExpansion.cabins.find((c) => c.lineId === lineId);
    if (!cabin) return false;

    // Position cabin cleanly at boarding station
    if (stationId.endsWith('_sehir')) cabin.t = 0.015;
    else if (stationId.endsWith('_etek')) cabin.t = 0.25;
    else cabin.t = 0.485;

    this.world.worldExpansion.update(0.016, this.simElapsed, this.totalGameHours, this.discoveredRibbonIds, false);
    this.currentCityId = 'olipli';
    this.ridingCabinId = cabin.id;
    this.playerX = cabin.worldX + 0.65;
    this.playerY = cabin.worldY + 0.25;
    this.playerZ = cabin.worldZ;
    this.playerHeading = cabin.heading;
    this.camYaw = cabin.heading + Math.PI * 0.25;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    soundEngine.playDoor();
    this.callbacks.onCableCarBoard?.(cabin.lineLabel);
    this.callbacks.onToast(`${cabin.lineLabel} kabinine binildi! İstasyona yaklaşınca [E] ile inebilirsiniz.`);
    return true;
  }

  public exitCableCar(): boolean {
    if (!this.ridingCabinId) return false;
    const cabin = this.world.worldExpansion.getCabinById(this.ridingCabinId);
    if (!cabin) {
      this.ridingCabinId = null;
      return false;
    }
    if (!cabin.nearStationId) {
      this.callbacks.onToast('Kabin istasyona yaklaştığında [E] ile inebilirsiniz!');
      return false;
    }
    const landing = this.world.worldExpansion.getStationLandingPos(cabin.nearStationId);
    const lx = landing ? landing.x : cabin.worldX + 6;
    const lz = landing ? landing.z : cabin.worldZ + 6;
    const ly = landing ? landing.y : getTerrainHeightAt(lx, lz) + 0.65;
    const stationName = cabin.nearStationName || 'Teleferik İstasyonu';

    this.ridingCabinId = null;
    this.playerX = lx;
    this.playerY = Math.max(ly, getTerrainHeightAt(lx, lz) + 0.08);
    this.playerZ = lz;
    this.playerVisual.group.rotation.x = 0;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    soundEngine.playDoor();
    this.callbacks.onCableCarExit?.(stationName);
    this.callbacks.onToast(`${stationName} platformuna inildi!`);
    return true;
  }

  public rideMetroTo(dest: BuildingLandmark) {
    soundEngine.init();
    soundEngine.playMetroBeep();
    soundEngine.playMetroTrain();
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.currentCityId = 'olipli';
    this.playerX = dest.entranceX;
    this.playerZ = dest.entranceZ;
    this.playerY = 0.08;
    const outHeading = Math.atan2(dest.entranceX - dest.x, dest.entranceZ - dest.z);
    this.playerHeading = outHeading;
    this.camYaw = outHeading;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
    this.callbacks.onToast(`OlipMetro varışı: ${dest.name}`);
  }

  public rideBusTo(dest: BuildingLandmark) {
    soundEngine.init();
    soundEngine.playHorn();
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.currentCityId = 'olipli';
    this.playerX = dest.entranceX;
    this.playerZ = dest.entranceZ;
    this.playerY = 0.08;
    const outHeading = Math.atan2(dest.entranceX - dest.x, dest.entranceZ - dest.z);
    this.playerHeading = outHeading;
    this.camYaw = outHeading;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
    this.callbacks.onToast(`Aloto otobüsüyle varıldı: ${dest.name}`);
  }

  public clearWanted() {
    this.wantedLevel = 0;
    this.wantedReason = null;
    this.escapeTimer = 0;
    this.wantedDecayTimer = 0;
    this.isHiding = false;
    this.bustedTimer = 0;
    this.speedingTimer = 0;
    this.policePursuingCount = 0;
    for (const tv of this.world.vehicles) {
      if (tv.isPolice) {
        if (tv.visual.sirenRed) tv.visual.sirenRed.emissiveIntensity = 0.2;
        if (tv.visual.sirenBlue) tv.visual.sirenBlue.emissiveIntensity = 0.2;
      }
    }
    for (const cop of this.world.policeOfficers) {
      cop.behaviorState = 'drive';
      cop.visual.group.visible = false;
    }
  }

  private addWanted(reason: string, minLevel = 1) {
    if (this.crimeCooldown > 0 || this.isFlying || this.currentCityId !== 'olipli' || this.inPrison || this.prisonCooldown > 0) return;
    this.crimeCooldown = 4.5;
    this.escapeTimer = 0;
    const nextLevel = Math.min(5, Math.max(minLevel, this.wantedLevel + 1));
    this.wantedLevel = nextLevel;
    this.wantedReason = reason;
    this.callbacks.onCrimeCommitted(nextLevel, reason);
  }

  public enterOrExitVehicle() {
    if (this.isFlying || this.inInterior) return;
    if (this.activeVehicle) {
      this.exitVehicle();
      return;
    }
    const nearest = this.findNearestVehicle(10.5);
    if (nearest) {
      this.activeVehicle = nearest;
      this.lastDrivenVehicle = nearest;
      nearest.isTraffic = false;
      nearest.active = true;
      nearest.visual.group.visible = true;
      nearest.stopTimer = 0;
      this.playerVisual.group.visible = false;
      this.playerVisual.group.rotation.x = 0;
      this.headlightsOn = this.timeOfDay >= 19 || this.timeOfDay <= 6 || this.weather === 'rainy' || this.weather === 'foggy';
      this.bulbCheckTimer = 2.0;
      this.doorOpenTimer = 1.6;
      this.seatbeltOn = false;
      this.leftSignalOn = false;
      this.rightSignalOn = false;
      this.hazardOn = false;
      this.wipersOn = this.weather === 'rainy';
      this.fogLightsOn = this.weather === 'foggy';
      this.damageLevel = 0;
      soundEngine.playDoor();
      this.callbacks.onToast(`${nearest.name} aracına binildi · [;] Emniyet Kemeri`);
    }
  }

  private exitVehicle() {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    if ((v.type === 'helicopter' || v.type === 'airplane' || v.type === 'space_rocket') && (v.altitude ?? 0) > 2.6) {
      this.callbacks.onToast(
        v.crashing
          ? 'ACİL DURUM! [X] tuşuna basarak paraşütle atlayın!'
          : 'Havadayken inmek için önce [C] ile alçalın veya [X] ile paraşütle atlayın!'
      );
      return;
    }
    if (v.type === 'helicopter' || v.type === 'airplane' || v.type === 'space_rocket') {
      v.altitude = v.type === 'space_rocket' ? 1.0 : 0;
      v.pitch = 0;
      v.roll = 0;
      v.verticalVel = 0;
      v.visual.group.position.y = v.altitude;
      v.visual.group.rotation.x = 0;
      v.visual.group.rotation.z = 0;
      if (v.visual.rocketPlume) {
        v.visual.rocketPlume.visible = false;
      }
      this.rocketIgnited = false;
    }
    if (this.isWatercraft(v.type)) {
      // Snap safely onto nearby pier/island dock if close, otherwise step into water ready to swim
      let outX = v.x + Math.cos(v.heading) * 2.8;
      let outZ = v.z - Math.sin(v.heading) * 2.8;
      for (const pierX of [-120, 240, 365]) {
        if (Math.abs(v.x - pierX) < 10 && v.z >= 480 && v.z <= 532) {
          outX = pierX;
          outZ = THREE.MathUtils.clamp(v.z, 484, 520);
          break;
        }
      }
      if (Math.abs(v.x - -140) < 10 && v.z >= 620 && v.z <= 650) {
        outX = -140;
        outZ = THREE.MathUtils.clamp(v.z, 628, 644);
      } else if (v.x > 12 && v.x < 118 && v.z < 495) {
        outX = THREE.MathUtils.clamp(v.x, 18, 104);
        outZ = 480;
      }
      this.playerX = outX;
      this.playerZ = outZ;
      this.playerY = this.isSwimmingAt(outX, outZ) ? -0.35 : this.isOnPierDeck(outX, outZ) ? 0.58 : 0.08;
      v.visual.group.rotation.z = 0;
      v.visual.group.rotation.x = 0;
    } else {
      this.playerX = v.x + Math.cos(v.heading) * 2.4;
      this.playerZ = v.z - Math.sin(v.heading) * 2.4;
      this.playerY = this.isOnPierDeck(this.playerX, this.playerZ) ? 0.58 : 0.08;
    }
    this.playerVisual.group.visible = true;
    this.playerVisual.group.rotation.x = 0;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    v.speed = 0;
    if (v.visual.sirenRed) v.visual.sirenRed.emissiveIntensity = 0.2;
    if (v.visual.sirenBlue) v.visual.sirenBlue.emissiveIntensity = 0.2;
    this.activeVehicle = null;
    soundEngine.playDoor();
  }

  public enterBuildingInterior(b: BuildingLandmark) {
    if (this.isFlying) return;
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.savedOutdoorPos = {
      x: b.entranceX,
      z: b.entranceZ + 2,
      heading: this.playerHeading,
    };
    this.inInterior = true;
    this.interiorBuilding = b;
    populateInteriorScene(this.world, b, this.maxAniso, this.ownedPets, this.ownedItems, this.discoveredRibbonIds);
    this.playerX = 0;
    this.playerZ = 1207.8;
    this.playerY = 0.08;
    this.playerHeading = 0;
    this.camYaw = 0;
    this.camPitch = 0.24;
    this.playerVisual.group.visible = true;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;
    soundEngine.playDoor();
    this.callbacks.onToast(
      b.category === 'metro'
        ? `${b.name} peronuna inildi — [E] OlipKart Turnike · [C] İstasyon Şefi`
        : `${b.name} içine girildi — [E] İşlem · [C] Konuş · Çıkış kapısı arkada`
    );
  }

  public exitBuildingInterior(restorePos = true) {
    if (!this.inInterior) return;
    const bName = this.interiorBuilding?.name || 'Bina';
    this.inInterior = false;
    this.interiorBuilding = null;
    if (restorePos) {
      this.playerX = this.savedOutdoorPos.x;
      this.playerZ = this.savedOutdoorPos.z;
      this.playerHeading = this.savedOutdoorPos.heading;
      this.camYaw = this.savedOutdoorPos.heading;
      this.playerY = getTerrainHeightAt(this.playerX, this.playerZ) + 0.08;
      this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.callbacks.onToast(`${bName} dışına çıkıldı`);
    }
    soundEngine.playDoor();
  }

  public interactNearest() {
    if (this.isFlying) return;
    if (this.inPrison) {
      const prisonLandmark = LANDMARKS.find((l) => l.id === 'federal_prison');
      if (prisonLandmark) {
        soundEngine.playDoor();
        this.callbacks.onInteractBuilding(prisonLandmark);
      }
      return;
    }
    if (this.inInterior && this.interiorBuilding) {
      const distExit = Math.hypot(this.playerX - 0, this.playerZ - 1210.5);
      if (distExit < 4.2) {
        this.exitBuildingInterior(true);
        return;
      }
      if (this.interiorBuilding.id === 'olip_museum') {
        const exhibit = this.findNearestExhibit(3.8);
        if (exhibit) {
          soundEngine.playDoor();
          this.callbacks.onInspectMuseumExhibit(exhibit);
          return;
        }
      }
      soundEngine.playDoor();
      this.callbacks.onInteractBuilding(this.interiorBuilding);
      return;
    }
    const atm = this.findNearestAtm(4.2);
    if (atm) {
      soundEngine.playDoor();
      this.callbacks.onOpenAtm(atm);
      return;
    }
    let bestCw: (typeof this.world.trafficInfra.crosswalkButtons)[number] | null = null;
    let bestCwDist = 4.8;
    for (const cw of this.world.trafficInfra.crosswalkButtons) {
      const d = Math.hypot(this.playerX - cw.x, this.playerZ - cw.z);
      if (d < bestCwDist) {
        bestCwDist = d;
        bestCw = cw;
      }
    }
    if (bestCw) {
      bestCw.activeTimer = 12;
      this.trafficController.requestCrosswalk(bestCw.axis);
      soundEngine.playCrosswalkBeep();
      this.callbacks.onToast(`${bestCw.label}: Yaya Geçidi Butonu Basıldı — Araçlara Sarı/Kırmızı Uyarı Aktif!`);
      return;
    }
    const vendor = this.findNearestVendor(4.4);
    const b = this.findNearestBuilding(18);
    if (vendor) {
      const vDist = Math.hypot(this.playerX - vendor.x, this.playerZ - vendor.z);
      const bDist = b ? Math.hypot(this.playerX - b.entranceX, this.playerZ - b.entranceZ) : 999;
      if (!b || vDist <= bDist * 0.65) {
        soundEngine.playDoor();
        this.callbacks.onInteractVendor(vendor);
        return;
      }
    }
    if (b) {
      if (b.category === 'spaceport' || b.id === 'fiji_islands' || b.id.startsWith('taxi_stand_')) {
        soundEngine.playDoor();
        this.callbacks.onInteractBuilding(b);
        return;
      }
      this.enterBuildingInterior(b);
    }
  }

  public talkToNearestNpc() {
    if (this.isFlying) return;
    if (this.inInterior && this.interiorBuilding) {
      const staff = getInteriorStaffProfile(this.interiorBuilding);
      soundEngine.speakNpcVoice(staff.greeting, staff.role, true);
      this.callbacks.onTalkToNpc(staff);
      return;
    }
    const ped = this.findNearestPedestrian(5.5);
    if (ped && !ped.isDead) {
      soundEngine.speakNpcVoice(ped.profile.demandLine || ped.profile.greeting, ped.profile.role, true);
      this.callbacks.onTalkToNpc(ped.profile);
    } else {
      this.callbacks.onToast('Konuşmak için yaşayan bir yayaya veya bina görevlisine yaklaşın');
    }
  }

  public startFlight(destinationCityId: string) {
    if (this.isFlying) return;
    if (this.inInterior) {
      this.exitBuildingInterior(false);
    }
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    this.isFlying = true;
    this.flightProgress = 0;
    this.flightDestinationId = destinationCityId;
    this.flightReturnToOlipli = destinationCityId === 'olipli';
    this.playerVisual.group.visible = false;
    this.world.heroPlane.position.set(482, 0, 140);
    this.world.heroPlane.rotation.set(0, 0, 0);
    const city = OLIPSTAN_CITIES.find((c) => c.id === destinationCityId);
    this.callbacks.onToast(`Olipstan Air kalkışa hazırlanıyor: ${city?.name || destinationCityId}`);
  }

  private findNearestBuilding(maxDist: number): BuildingLandmark | null {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    let best: BuildingLandmark | null = null;
    let bestD = maxDist;
    for (const b of LANDMARKS) {
      const dist = Math.hypot(px - b.entranceX, pz - b.entranceZ);
      if (dist < bestD) {
        bestD = dist;
        best = b;
      }
    }
    return best;
  }

  private isNearFuelStation(): boolean {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    for (const b of LANDMARKS) {
      if (b.category === 'gas_station' || b.category === 'garage') {
        if (
          Math.hypot(px - b.x, pz - b.z) < 28 ||
          Math.hypot(px - b.entranceX, pz - b.entranceZ) < 24
        ) {
          return true;
        }
      }
    }
    return false;
  }

  private findNearestAtm(maxDist: number): AtmSpot | null {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    let best: AtmSpot | null = null;
    let bestD = maxDist;
    for (const atm of ATM_SPOTS) {
      const dist = Math.hypot(px - atm.x, pz - atm.z);
      if (dist < bestD) {
        bestD = dist;
        best = atm;
      }
    }
    return best;
  }

  private isWatercraft(type: VehicleType): boolean {
    return type === 'olip_speedboat' || type === 'olip_yacht';
  }

  private isOnOliveIsland(x: number, z: number): boolean {
    return Math.hypot(x - -140, z - 680) < 47 || (Math.abs(x - -140) < 4.5 && z >= 624 && z <= 648);
  }

  private isOnFijiIslands(x: number, z: number): boolean {
    return (
      Math.hypot(x - 320, z - 720) < 53 ||
      Math.hypot(x - 412, z - 762) < 25 ||
      (Math.abs(x - 310) < 5 && z >= 624 && z <= 670)
    );
  }

  private isOnPierDeck(x: number, z: number): boolean {
    const onBeachPier =
      (Math.abs(x - -120) < 4.2 || Math.abs(x - 240) < 4.2 || Math.abs(x - 365) < 4.2) && z >= 482 && z <= 524;
    const onIslandDock = Math.abs(x - -140) < 4.2 && z >= 624 && z <= 645;
    const onFijiJetty = Math.abs(x - 310) < 4.4 && z >= 624 && z <= 670;
    return onBeachPier || onIslandDock || onFijiJetty;
  }

  private isSwimmingAt(x: number, z: number): boolean {
    if (this.inInterior || this.activeVehicle) return false;
    if (z <= 484) {
      // Check water gap between port jetty and east/west beaches
      if (z > 442 && !((x >= -455 && x <= 108) || (x >= 184 && x <= 465)) && !this.isOnPierDeck(x, z)) {
        return true;
      }
      return false;
    }
    return !this.isOnPierDeck(x, z) && !this.isOnOliveIsland(x, z) && !this.isOnFijiIslands(x, z);
  }

  private findNearestVehicle(maxDist: number): DrivableVehicle | null {
    let best: DrivableVehicle | null = null;
    let bestD = maxDist;
    for (const v of this.world.vehicles) {
      if (!v.active) continue;
      const dist = Math.hypot(this.playerX - v.x, this.playerZ - v.z);
      const limit = this.isWatercraft(v.type) || v.type === 'space_rocket' ? maxDist : Math.min(maxDist, 6.5);
      if (dist < limit && dist < bestD) {
        bestD = dist;
        best = v;
      }
    }
    return best;
  }

  private findNearestPedestrian(maxDist: number): PedestrianNPC | null {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    let best: PedestrianNPC | null = null;
    let bestD = maxDist;
    for (const ped of [...this.world.pedestrians, ...this.world.policeOfficers]) {
      if (ped.isDead || !ped.visual.group.visible) continue;
      const dist = Math.hypot(px - ped.x, pz - ped.z);
      if (dist < bestD) {
        bestD = dist;
        best = ped;
      }
    }
    return best;
  }

  private findNearestVendor(maxDist: number): StreetVendorSpot | null {
    if (this.inInterior || this.activeVehicle) return null;
    let best: StreetVendorSpot | null = null;
    let bestD = maxDist;
    for (const v of STREET_VENDORS) {
      const dist = Math.hypot(this.playerX - v.x, this.playerZ - v.z);
      if (dist < bestD) {
        bestD = dist;
        best = v;
      }
    }
    return best;
  }

  private findNearestExhibit(maxDist: number): MuseumExhibit | null {
    if (!this.inInterior || this.interiorBuilding?.id !== 'olip_museum') return null;
    let best: MuseumExhibit | null = null;
    let bestD = maxDist;
    for (const ex of MUSEUM_EXHIBITS) {
      const worldZ = 1200 + ex.localZ;
      const dist = Math.hypot(this.playerX - ex.localX, this.playerZ - worldZ);
      if (dist < bestD) {
        bestD = dist;
        best = ex;
      }
    }
    return best;
  }

  private resolveCollision(
    x: number,
    z: number,
    radius: number,
    bypassWorldColliders = false,
    watercraftMode = false
  ): [number, number] {
    if (this.inPrison && !bypassWorldColliders) {
      let rx = THREE.MathUtils.clamp(x, -332 + radius, -268 - radius);
      let rz = THREE.MathUtils.clamp(z, 268 + radius, 332 - radius);
      // Keep clear of central cellblock (-322..-278, 283..317) while letting inmate walk the full yard
      const minX = -322.5 - radius;
      const maxX = -277.5 + radius;
      const minZ = 282.5 - radius;
      const maxZ = 317.5 + radius;
      if (rx > minX && rx < maxX && rz > minZ && rz < maxZ) {
        const dxLeft = Math.abs(rx - minX);
        const dxRight = Math.abs(maxX - rx);
        const dzTop = Math.abs(rz - minZ);
        const dzBottom = Math.abs(maxZ - rz);
        const m = Math.min(dxLeft, dxRight, dzTop, dzBottom);
        if (m === dzBottom) rz = maxZ;
        else if (m === dzTop) rz = minZ;
        else if (m === dxLeft) rx = minX;
        else rx = maxX;
      }
      return [rx, rz];
    }

    if (this.inInterior) {
      let rx = THREE.MathUtils.clamp(x, -12.6, 12.6);
      let rz = THREE.MathUtils.clamp(z, 1189.2, 1210.8);
      // Service counter collider at x in [-3.2, 3.2], z in [1189.6, 1191.6]
      const minX = -3.2 - radius;
      const maxX = 3.2 + radius;
      const minZ = 1189.6 - radius;
      const maxZ = 1191.6 + radius;
      if (rx > minX && rx < maxX && rz > minZ && rz < maxZ) {
        const dzBottom = Math.abs(maxZ - rz);
        const dxLeft = Math.abs(rx - minX);
        const dxRight = Math.abs(maxX - rx);
        const m = Math.min(dzBottom, dxLeft, dxRight);
        if (m === dzBottom) rz = maxZ;
        else if (m === dxLeft) rx = minX;
        else rx = maxX;
      }
      return [rx, rz];
    }

    if (watercraftMode) {
      let rx = THREE.MathUtils.clamp(x, -450, 560);
      let rz = THREE.MathUtils.clamp(z, 487, 920);
      // Keep clear of Olipstan Port quay wall
      if (rx > 10 && rx < 112 && rz < 490) {
        rz = 490;
      }
      // Keep clear of the 3 coastal wooden piers
      for (const pierX of [-120, 240, 365]) {
        const halfW = 4.2 + radius;
        if (Math.abs(rx - pierX) < halfW && rz < 525 + radius) {
          const pushSide = halfW - Math.abs(rx - pierX);
          const pushSouth = 525 + radius - rz;
          if (pushSouth < pushSide) rz = 525 + radius;
          else rx = rx >= pierX ? pierX + halfW : pierX - halfW;
        }
      }
      // Keep clear of Zeytin Adası island shore & dock
      const dxIsl = rx - -140;
      const dzIsl = rz - 680;
      const dIsl = Math.hypot(dxIsl, dzIsl);
      const minIslDist = 47 + radius;
      if (dIsl < minIslDist && dIsl > 0.01) {
        rx = -140 + (dxIsl / dIsl) * minIslDist;
        rz = 680 + (dzIsl / dIsl) * minIslDist;
      }
      const dockHalfW = 4.2 + radius;
      if (Math.abs(rx - -140) < dockHalfW && rz > 624 - radius && rz < 648) {
        const pushNorth = rz - (624 - radius);
        const pushSide = dockHalfW - Math.abs(rx - -140);
        if (pushNorth < pushSide) rz = 624 - radius;
        else rx = rx >= -140 ? -140 + dockHalfW : -140 - dockHalfW;
      }
      // Keep clear of Fiji Islands main shore, east coral islet & wooden jetty
      const dxFiji = rx - 320;
      const dzFiji = rz - 720;
      const dFiji = Math.hypot(dxFiji, dzFiji);
      const minFijiDist = 53 + radius;
      if (dFiji < minFijiDist && dFiji > 0.01) {
        rx = 320 + (dxFiji / dFiji) * minFijiDist;
        rz = 720 + (dzFiji / dFiji) * minFijiDist;
      }
      const dxFijiE = rx - 412;
      const dzFijiE = rz - 762;
      const dFijiE = Math.hypot(dxFijiE, dzFijiE);
      const minFijiEDist = 25 + radius;
      if (dFijiE < minFijiEDist && dFijiE > 0.01) {
        rx = 412 + (dxFijiE / dFijiE) * minFijiEDist;
        rz = 762 + (dzFijiE / dFijiE) * minFijiEDist;
      }
      const fijiDockHalfW = 4.5 + radius;
      if (Math.abs(rx - 310) < fijiDockHalfW && rz > 624 - radius && rz < 670) {
        const pushNorth = rz - (624 - radius);
        const pushSide = fijiDockHalfW - Math.abs(rx - 310);
        if (pushNorth < pushSide) rz = 624 - radius;
        else rx = rx >= 310 ? 310 + fijiDockHalfW : 310 - fijiDockHalfW;
      }
      return [rx, rz];
    }

    if (this.covertMissionActive && !bypassWorldColliders) {
      let rx = THREE.MathUtils.clamp(x, 1565 + radius, 1875 - radius);
      let rz = THREE.MathUtils.clamp(z, -775 + radius, -465 - radius);
      for (const c of this.world.colliders) {
        if (c.minX < 1550) continue;
        if (rx + radius > c.minX && rx - radius < c.maxX && rz + radius > c.minZ && rz - radius < c.maxZ) {
          const dxLeft = Math.abs(rx - (c.minX - radius));
          const dxRight = Math.abs(c.maxX + radius - rx);
          const dzTop = Math.abs(rz - (c.minZ - radius));
          const dzBottom = Math.abs(c.maxZ + radius - rz);
          const m = Math.min(dxLeft, dxRight, dzTop, dzBottom);
          if (m === dxLeft) rx = c.minX - radius;
          else if (m === dxRight) rx = c.maxX + radius;
          else if (m === dzTop) rz = c.minZ - radius;
          else rz = c.maxZ + radius;
        }
      }
      return [rx, rz];
    }

    // Regional cities (x > 900): allow driving freely between town & airport
    if (this.currentCityId !== 'olipli' && !bypassWorldColliders) {
      let rx = THREE.MathUtils.clamp(x, 926, 1255);
      let rz = THREE.MathUtils.clamp(z, -165, 165);
      for (const c of this.world.colliders) {
        if (c.minX < 850 || c.minX > 1500) continue;
        if (rx + radius > c.minX && rx - radius < c.maxX && rz + radius > c.minZ && rz - radius < c.maxZ) {
          const dxLeft = Math.abs(rx - (c.minX - radius));
          const dxRight = Math.abs(c.maxX + radius - rx);
          const dzTop = Math.abs(rz - (c.minZ - radius));
          const dzBottom = Math.abs(c.maxZ + radius - rz);
          const m = Math.min(dxLeft, dxRight, dzTop, dzBottom);
          if (m === dxLeft) rx = c.minX - radius;
          else if (m === dxRight) rx = c.maxX + radius;
          else if (m === dzTop) rz = c.minZ - radius;
          else rz = c.maxZ + radius;
        }
      }
      return [rx, rz];
    }

    const onFoot = !this.activeVehicle;
    const onPortPier = x > 14 && x < 108 && z > 420;
    const onBeachPier =
      (Math.abs(x - -120) < 4.5 || Math.abs(x - 240) < 4.5 || Math.abs(x - 365) < 4.5) && z > 440;
    const onSandBeach = (x >= -455 && x <= 10) || (x >= 184 && x <= 465);
    const inWestBorderLane = Math.abs(z) < 26 && x < -455 && z > -32 && z < 32;
    const inWestDiplomatic = z >= -395 && z <= 395 && Math.abs(z) >= 32;
    const inKaleonZone = z >= -495 && z <= 80;
    const inGaduluZone = x >= -80 && x <= 540;
    const inEastExpansion = z >= -395 && z <= 425;
    const inNorthBorderLane = Math.abs(x) < 26 && z < -455;
    const inEastSpaceOrBorder = z >= -272 && z <= -85;
    const minClampX = inKaleonZone && x < -550 ? -1040 : inWestDiplomatic ? -585 : inWestBorderLane ? -478 : -455;
    const maxClampX = inEastExpansion ? 890 : inEastSpaceOrBorder ? 612 : 1320;
    const minClampZ = inGaduluZone && z < -455 ? -1060 : inNorthBorderLane ? -484 : -468;
    let rx = THREE.MathUtils.clamp(x, minClampX, maxClampX);
    const maxSouth = bypassWorldColliders
      ? 920
      : onFoot && x <= 475 && (z > 440 || onSandBeach || onPortPier || onBeachPier)
      ? 920
      : onBeachPier
      ? 522
      : onPortPier || onSandBeach
      ? 482
      : 440;
    let rz = THREE.MathUtils.clamp(z, minClampZ, maxSouth);
    if (bypassWorldColliders) {
      return [rx, rz];
    }
    for (const c of this.world.colliders) {
      if (rx + radius > c.minX && rx - radius < c.maxX && rz + radius > c.minZ && rz - radius < c.maxZ) {
        const dxLeft = Math.abs(rx - (c.minX - radius));
        const dxRight = Math.abs(c.maxX + radius - rx);
        const dzTop = Math.abs(rz - (c.minZ - radius));
        const dzBottom = Math.abs(c.maxZ + radius - rz);
        const m = Math.min(dxLeft, dxRight, dzTop, dzBottom);
        if (m === dxLeft) rx = c.minX - radius;
        else if (m === dxRight) rx = c.maxX + radius;
        else if (m === dzTop) rz = c.minZ - radius;
        else rz = c.maxZ + radius;
      }
    }
    return [rx, rz];
  }

  private updateAtmosphere(dt: number, elapsed: number) {
    this.simElapsed = elapsed;
    const prevTime = this.timeOfDay;
    if (this.memorialActive) {
      // Keep clocks and evening light faithfully paused at 21:15 during the moment of silence
      this.timeOfDay = 21.25;
    } else if (this.realTimeClockSync) {
      const now = new Date();
      this.timeOfDay = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
      this.totalGameHours += dt * 0.04;
    } else if (this.autoTime) {
      this.timeOfDay = (this.timeOfDay + dt * 0.14) % 24;
      this.totalGameHours += dt * 0.14;
    }

    this.memorialTriggerCooldown = Math.max(0, this.memorialTriggerCooldown - dt);
    if (
      this.memorialEnabled &&
      !this.memorialActive &&
      this.memorialTriggerCooldown <= 0 &&
      prevTime < 21.25 &&
      this.timeOfDay >= 21.25
    ) {
      this.startMemorialEvent();
    }

    if (this.memorialActive) {
      this.memorialTimer -= dt;
      if (this.memorialTimer <= 0) {
        this.endMemorialEvent();
      }
    }

    this.updateCityClocks();

    const t = this.timeOfDay;
    const sunAngle = ((t - 6) / 24) * Math.PI * 2;
    const sunHeight = Math.sin(sunAngle);
    this.sunLight.position.set(
      (this.activeVehicle ? this.activeVehicle.x : this.playerX) + Math.cos(sunAngle) * 160,
      Math.max(12, sunHeight * 190),
      (this.activeVehicle ? this.activeVehicle.z : this.playerZ) + 75
    );
    this.sunLight.target.position.set(
      this.activeVehicle ? this.activeVehicle.x : this.playerX,
      0,
      this.activeVehicle ? this.activeVehicle.z : this.playerZ
    );

    const daylight = THREE.MathUtils.clamp((sunHeight + 0.18) / 0.9, 0, 1);
    const sunsetFactor = THREE.MathUtils.clamp(1 - Math.abs(sunHeight) * 4.2, 0, 1);

    _skyColor.copy(_nightColor).lerp(_dayColor, daylight);
    if (sunsetFactor > 0.05 || this.weather === 'sunset') {
      _skyColor.lerp(_sunsetColor, this.weather === 'sunset' ? 0.65 : sunsetFactor * 0.55);
    }
    if (this.weather === 'rainy' || this.weather === 'foggy') {
      _fogTint.setHex(daylight > 0.35 ? 0x7c8ea0 : 0x161f30);
      _skyColor.lerp(_fogTint, 0.55);
    }
    if (this.tornadoActive && !this.inInterior) {
      _fogTint.setHex(0x273549);
      _skyColor.lerp(_fogTint, 0.65);
    }
    if (this.memorialActive) {
      _skyColor.lerp(_memorialTint, 0.6);
    }

    // High-altitude Stratosphere & Space Sky + Stars when piloting Rocket / high aircraft
    const playerAlt = this.activeVehicle ? (this.activeVehicle.altitude ?? 0) : this.playerY;
    const spaceFactor = this.inInterior ? 0 : THREE.MathUtils.clamp((playerAlt - 75) / 140, 0, 1);
    if (spaceFactor > 0.01) {
      _skyColor.lerp(_spaceColor, spaceFactor);
    }
    if (this.world.spaceStars) {
      this.world.spaceStars.visible = !this.inInterior && spaceFactor > 0.05;
      (this.world.spaceStars.material as THREE.PointsMaterial).opacity = spaceFactor * 0.95;
    }
    if (this.world.orbitalStation) {
      this.world.orbitalStation.rotation.y += dt * 0.25;
    }

    const underwaterCam =
      !this.inInterior &&
      !this.activeVehicle &&
      this.isSwimmingAt(this.playerX, this.playerZ) &&
      this.playerY < -0.85;
    if (underwaterCam) {
      _skyColor.setHex(0x064e6b);
    }

    (this.scene.background as THREE.Color).copy(_skyColor);
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.copy(_skyColor);
    const mPx = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const mPy = this.activeVehicle ? (this.activeVehicle.altitude ?? 0) : this.playerY;
    const mPz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    const mWeather =
      this.inInterior || this.currentCityId !== 'olipli'
        ? getMountainWeatherInfo(0, 0, 0, this.weather, this.totalGameHours)
        : getMountainWeatherInfo(mPx, mPy, mPz, this.weather, this.totalGameHours);
    this.mountainWindStrength = mWeather.windStrength;
    this.mountainWeatherLabel = mWeather.inMountainZone ? mWeather.label : null;

    const baseFog = this.inInterior
      ? 0.0001
      : this.tornadoActive
      ? 0.0046
      : this.weather === 'foggy'
      ? 0.0052
      : this.weather === 'rainy'
      ? 0.0028
      : this.memorialActive
      ? 0.0018
      : 0.0014;
    fog.density = underwaterCam
      ? 0.022
      : THREE.MathUtils.lerp(baseFog + (this.inInterior ? 0 : mWeather.fogBoost), 0.00025, spaceFactor);

    this.interiorLight.intensity = this.inInterior ? 3.8 : 0;
    const mountainRain = mWeather.condition === 'rainy';
    this.rainPoints.visible = !underwaterCam && !this.inInterior && (this.weather === 'rainy' || this.tornadoActive || mountainRain);
    this.snowPoints.visible = !underwaterCam && !this.inInterior && mWeather.snowIntensity > 0.05;
    this.sleepTransitionTimer = Math.max(0, this.sleepTransitionTimer - dt);

    // Animated Fighter Jets patrol ("Savaş Uçakları") across Olipli sky
    if (this.fighterJetsActive && !this.inInterior) {
      this.jetFlybyTimer -= dt;
      if (this.jetFlybyTimer <= 0) {
        this.jetFlybyTimer = 6.5;
        soundEngine.playJetFlyby();
      }
      this.world.fighterJets.forEach((jet, idx) => {
        jet.visible = true;
        const speedMul = 0.34 + idx * 0.08;
        const angle = elapsed * speedMul + idx * 2.1;
        const rx = Math.sin(angle) * (220 + idx * 45);
        const rz = Math.cos(angle * 0.85) * (230 + idx * 35);
        const alt = 78 + idx * 14 + Math.sin(elapsed * 1.4 + idx) * 6;
        const nx = Math.sin(angle + 0.04) * (220 + idx * 45);
        const nz = Math.cos((angle + 0.04) * 0.85) * (230 + idx * 35);
        jet.position.set(rx, alt, rz);
        jet.rotation.y = Math.atan2(-(nx - rx), -(nz - rz));
        jet.rotation.z = Math.sin(angle) * 0.32;
      });
    } else {
      for (const jet of this.world.fighterJets) {
        jet.visible = false;
      }
    }

    this.sunLight.intensity = (0.25 + daylight * 1.75) * (this.memorialActive ? 0.72 : this.tornadoActive ? 0.58 : 1);
    this.hemiLight.intensity = this.inInterior ? 0.85 : (0.3 + daylight * 0.52) * (this.memorialActive ? 0.82 : this.tornadoActive ? 0.75 : 1);

    const nightAmount = 1 - daylight;
    for (const mat of this.world.nightEmissiveMaterials) {
      mat.emissiveIntensity = (0.12 + nightAmount * 0.95) * (this.memorialActive ? 0.65 : 1);
    }
    for (const bulb of this.world.streetLampBulbs) {
      bulb.emissiveIntensity = this.memorialActive ? 1.35 : 0.15 + nightAmount * 1.8;
    }

    // Rain update around player/camera
    if ((this.weather === 'rainy' || this.tornadoActive || mountainRain) && !this.inInterior) {
      this.rainPoints.position.set(mPx, Math.max(0, mPy), mPz);
      for (let i = 0; i < this.rainPositions.length; i += 3) {
        this.rainPositions[i + 1] -= dt * (this.tornadoActive ? 42 : 28);
        if (this.rainPositions[i + 1] < 0) {
          this.rainPositions[i + 1] = 36;
        }
      }
      this.rainPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Alpine Snow Particles on Ğadulu & Kaleon heights
    if (this.snowPoints.visible) {
      this.snowPoints.position.set(mPx, Math.max(0, mPy - 8), mPz);
      const windDriftX = mWeather.windX * mWeather.windStrength * 14 * dt;
      const windDriftZ = mWeather.windZ * mWeather.windStrength * 14 * dt;
      for (let i = 0; i < this.snowPositions.length; i += 3) {
        this.snowPositions[i] += windDriftX;
        this.snowPositions[i + 1] -= dt * (6.5 + mWeather.snowIntensity * 3.5);
        this.snowPositions[i + 2] += windDriftZ;
        if (this.snowPositions[i + 1] < -4) {
          this.snowPositions[i + 1] = 40;
          this.snowPositions[i] = (Math.random() - 0.5) * 90;
          this.snowPositions[i + 2] = (Math.random() - 0.5) * 90;
        }
      }
      this.snowPoints.geometry.attributes.position.needsUpdate = true;
    }

    // World Expansion runtime animations (Teleferik cabins, EXPO robots/stage/visitors, Municipal Events, Hidden Ribbons)
    this.world.worldExpansion.update(dt, elapsed, this.totalGameHours, this.discoveredRibbonIds, daylight < 0.35);

    // Interior Jelibon Factory conveyor gummies animation
    if (this.inInterior && this.interiorBuilding?.category === 'jelly_factory') {
      for (const cg of this.world.conveyorJellies) {
        const span = ((cg.offset + elapsed * 1.9) % 15.2 + 15.2) % 15.2;
        cg.mesh.position.x = -7.6 + span;
      }
    }

    // 3D Tornado ("Kasırga") funnel path, debris orbit & subtle wind pull
    this.world.tornadoGroup.visible = this.tornadoActive && !this.inInterior;
    if (this.tornadoActive) {
      this.tornadoOrbitPhase += dt * 0.14;
      this.tornadoX = Math.sin(this.tornadoOrbitPhase) * 145 + Math.cos(this.tornadoOrbitPhase * 0.6) * 45;
      this.tornadoZ = Math.cos(this.tornadoOrbitPhase * 0.85) * 145;
      this.world.tornadoGroup.position.set(this.tornadoX, 0, this.tornadoZ);
      for (let i = 0; i < this.world.tornadoSpinners.length; i++) {
        this.world.tornadoSpinners[i].rotation.y += dt * (4.2 + i * 1.1);
      }
      for (let i = 0; i < this.world.tornadoDebris.length; i++) {
        const d = this.world.tornadoDebris[i];
        d.angle += d.speed * dt;
        d.mesh.position.set(
          Math.cos(d.angle) * d.radius,
          d.height + Math.sin(d.angle * 2.1) * 1.6,
          Math.sin(d.angle) * d.radius
        );
        d.mesh.rotation.x += dt * 3.1;
        d.mesh.rotation.y += dt * 4.4;
      }
      // Gentle radial wind drift when outdoors near tornado vortex
      if (!this.inInterior && !this.isFlying && this.currentCityId === 'olipli') {
        const tx = this.activeVehicle ? this.activeVehicle.x : this.playerX;
        const tz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
        const dx = this.tornadoX - tx;
        const dz = this.tornadoZ - tz;
        const dist = Math.hypot(dx, dz);
        if (dist < 85 && dist > 6) {
          const pullStrength = (1 - dist / 85) * (this.activeVehicle ? 2.4 : 4.2) * dt;
          const nx = tx + (dx / dist) * pullStrength - (dz / dist) * pullStrength * 0.5;
          const nz = tz + (dz / dist) * pullStrength + (dx / dist) * pullStrength * 0.5;
          const [rx, rz] = this.resolveCollision(nx, nz, this.activeVehicle ? 2.2 : 0.55);
          if (this.activeVehicle) {
            this.activeVehicle.x = rx;
            this.activeVehicle.z = rz;
          } else {
            this.playerX = rx;
            this.playerZ = rz;
          }
        }
      }
    }

    // Waving flags animation + March 7 half-mast lowering for Olipstan flags
    for (const flag of this.world.wavingFlags) {
      const targetY = this.memorialActive && flag.isOlipstan ? flag.halfMastY : flag.topY;
      flag.mesh.position.y = THREE.MathUtils.damp(flag.mesh.position.y, targetY, 2.5, dt);
      const pos = flag.mesh.geometry.attributes.position;
      const base = flag.basePositions;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const distNorm = Math.max(0, bx / flag.width);
        const wave = Math.sin(elapsed * 4.5 + bx * 1.1 + by * 0.4 + flag.phase) * 0.35 * distNorm;
        pos.setZ(i, base[i * 3 + 2] + wave);
      }
      pos.needsUpdate = true;
    }

    // Coastal lighthouse rotating spotlight
    if (this.world.lighthouseBeam) {
      this.world.lighthouseBeam.rotation.y += dt * 0.85;
    }

    // Museum 3D exhibits gentle rotation
    for (const exMesh of this.world.museumExhibitMeshes) {
      exMesh.rotation.y = elapsed * 0.65;
    }

    // Moving Trams along central x = 0 boulevard & Automated Tram Crossing Barriers
    if (!this.memorialActive) {
      for (const tram of this.world.trams) {
        tram.z += tram.dir * 12 * dt;
        if (tram.z > 345) {
          tram.z = 345;
          tram.dir = -1;
        } else if (tram.z < -345) {
          tram.z = -345;
          tram.dir = 1;
        }
        tram.mesh.position.z = tram.z;
        tram.mesh.rotation.y = tram.dir === 1 ? Math.PI : 0;
      }
    }
    for (const tb of this.world.trafficInfra.tramBarriers) {
      const tramNear = this.world.trams.some((tr) => Math.abs(tr.z - tb.z) < 34);
      const targetAngle = tramNear ? 0 : 1.38;
      tb.armLeft.rotation.z = THREE.MathUtils.damp(tb.armLeft.rotation.z, targetAngle, 6, dt);
      tb.armRight.rotation.z = THREE.MathUtils.damp(tb.armRight.rotation.z, -targetAngle, 6, dt);
      tb.redLightMat.emissiveIntensity = tramNear && Math.sin(elapsed * 12) > 0 ? 3.2 : 0.15;
    }

    // Wet Asphalt Roads in Rain & Roadwork Beacons / Animated Crew
    const isRainNow = this.weather === 'rainy' || this.tornadoActive;
    this.world.trafficInfra.setWetRoads(isRainNow);
    for (const rb of this.world.trafficInfra.roadworkBeaconMats) {
      rb.emissiveIntensity = Math.sin(elapsed * 7) > 0 ? 2.6 : 0.25;
    }
    for (const rw of this.world.trafficInfra.roadworkWorkers) {
      rw.armRight.rotation.x = -0.55 + Math.sin(elapsed * 3.8 + rw.phase) * 0.45;
    }

    // Crosswalk Push-Buttons & Red/Yellow Warning Beacons
    let hasPedRequest = false;
    for (const cb of this.world.trafficInfra.crosswalkButtons) {
      if (cb.activeTimer > 0) {
        cb.activeTimer = Math.max(0, cb.activeTimer - dt);
        hasPedRequest = true;
        const flashOn = Math.sin(elapsed * 11) > 0;
        cb.amberBeaconMat.emissiveIntensity = flashOn ? 3.0 : 0.35;
        cb.redBeaconMat.emissiveIntensity = flashOn ? 0.35 : 3.0;
      } else {
        cb.amberBeaconMat.emissiveIntensity = Math.sin(elapsed * 3.5) > 0 ? 1.2 : 0.2;
        cb.redBeaconMat.emissiveIntensity = 0.18;
      }
    }

    // EDS Speed Camera flash decay
    for (const sc of this.world.trafficInfra.speedCameras) {
      if (sc.flashTimer > 0) {
        sc.flashTimer = Math.max(0, sc.flashTimer - dt);
        sc.flashMat.emissiveIntensity = sc.flashTimer > 0 ? 5.0 : 0.1;
      }
    }

    // Adaptive Multi-Phase Traffic Lights (Green -> Turn -> Yellow -> All Red)
    const densNorm = this.trafficDensityLabel === 'Yoğun Saat' ? 0.95 : this.trafficDensityLabel === 'Normal' ? 0.55 : 0.2;
    this.signalSnap = this.trafficController.update(dt, densNorm, hasPedRequest);
    this.trafficLightPhase =
      this.signalSnap.nsGreen || this.signalSnap.nsTurn || this.signalSnap.nsYellow ? 'ns_green' : 'ew_green';
    for (const tl of this.world.trafficLights) {
      const isNs = tl.axis === 'z';
      const isGreen = isNs ? this.signalSnap.nsGreen : this.signalSnap.ewGreen;
      const isYellow = isNs ? this.signalSnap.nsYellow : this.signalSnap.ewYellow;
      const isTurn = isNs ? this.signalSnap.nsTurn : this.signalSnap.ewTurn;
      const isPedWalk = isNs ? this.signalSnap.pedNsWalk : this.signalSnap.pedEwWalk;
      tl.greenMat.emissiveIntensity = isGreen ? 2.5 : 0.1;
      tl.yellowMat.emissiveIntensity = isYellow ? 2.6 : 0.1;
      tl.redMat.emissiveIntensity = !isGreen && !isYellow && !isTurn ? 2.5 : 0.1;
      tl.turnGreenMat.emissiveIntensity = isTurn ? 2.6 : 0.12;
      tl.pedGreenMat.emissiveIntensity = isPedWalk ? 2.4 : this.signalSnap.pedFlash ? 1.8 : 0.12;
      tl.pedRedMat.emissiveIntensity = !isPedWalk ? 2.2 : 0.12;
    }

    // Live Electronic VMS Highway Info Boards
    const vmsLine1 = this.memorialActive
      ? 'ANMA SAYGI DURUŞU · TRAFİK DURDU'
      : isRainNow
      ? 'YAĞIŞLI HAVA · KAYGAN YOL DİKKAT'
      : this.weather === 'foggy'
      ? 'YOĞUN SİS · SİS FARLARINI AÇIN'
      : this.trafficDensityLabel === 'Yoğun Saat'
      ? 'YOĞUN TRAFİK · TAKİP MESAFESİ'
      : 'OLİPSTAN OTOYOLU · GÜVENLİ SÜRÜŞ';
    const vmsLine2 = `YOĞUNLUK: ${this.trafficDensityLabel.toUpperCase()} · Z=120 YOL ÇALIŞMASI`;
    const vmsSpeed = isRainNow || this.weather === 'foggy' ? 70 : 90;
    this.world.trafficInfra.updateVmsText(
      vmsLine1,
      vmsLine2,
      vmsSpeed,
      `${this.weather}_${this.trafficDensityLabel}_${this.memorialActive}`
    );

    // Rotating SOLLA radar dishes, barber poles & Lunapark Ferris Wheel (pause respectfully during memorial)
    if (!this.memorialActive) {
      for (const dish of this.world.radarDishes) {
        dish.rotation.y = elapsed * 0.7;
      }
      for (const pole of this.world.barberPoles) {
        pole.rotation.y = elapsed * 2.4;
      }
      for (const fw of this.world.ferrisWheels) {
        fw.wheel.rotation.z += dt * 0.32;
        for (const g of fw.gondolas) {
          g.rotation.z = -fw.wheel.rotation.z;
        }
      }
    }

    // Beacon pulse rotation
    for (const ring of this.world.beaconRings) {
      ring.rotation.z = elapsed * (this.memorialActive ? 0.25 : 0.9);
    }

    // Spinning OlipstanNews Media Helicopter Rotors & Active Beacons
    for (const rotor of this.world.helipadRotors) {
      rotor.rotation.y = elapsed * (this.memorialActive ? 1.5 : 12);
    }
    if (this.world.raceBeaconMesh.visible) {
      this.world.raceBeaconMesh.rotation.y = elapsed * 2.4;
    }
    if (this.world.taxiBeaconMesh.visible) {
      this.world.taxiBeaconMesh.rotation.y = elapsed * 2.2;
    }
    if (this.world.busBeaconMesh.visible) {
      this.world.busBeaconMesh.rotation.y = elapsed * 2.2;
    }
    if (this.world.cargoBeaconMesh.visible) {
      this.world.cargoBeaconMesh.rotation.y = elapsed * 2.2;
    }
    if (this.world.marineBeaconMesh.visible) {
      this.world.marineBeaconMesh.rotation.y = elapsed * 2.2;
    }

    // Floating & spinning Golden OLI Coins
    for (const coin of this.world.goldenCoins) {
      if (coin.collected) continue;
      coin.spinner.rotation.y = elapsed * 2.3 + coin.phase;
      coin.spinner.position.y = coin.spawn.y + Math.sin(elapsed * 2.8 + coin.phase) * 0.24;
    }

    // Manifest concert stage lights & dancing crowd (stand silently & dim lights during March 7 memorial)
    if (this.memorialActive) {
      for (const mat of this.world.concertLights) {
        mat.emissiveIntensity = 0.16;
      }
      for (const d of this.world.concertDancers) {
        const baseH = d.baseX < -308 ? 2.2 : 0.12;
        d.visual.group.position.y = THREE.MathUtils.damp(d.visual.group.position.y, baseH, 8, dt);
        d.visual.leftArm.rotation.x = THREE.MathUtils.damp(d.visual.leftArm.rotation.x, 0, 8, dt);
        d.visual.rightArm.rotation.x = THREE.MathUtils.damp(d.visual.rightArm.rotation.x, 0, 8, dt);
      }
    } else {
      const concertEnergy = this.concertActive ? 1 : 0.35;
      this.world.concertLights.forEach((mat, idx) => {
        const pulse = 0.6 + 0.6 * Math.sin(elapsed * (this.concertActive ? 8 : 2.5) + idx * 1.3);
        mat.emissiveIntensity = (0.5 + pulse * 1.4) * concertEnergy;
      });
      for (const d of this.world.concertDancers) {
        const rate = this.concertActive ? 7.5 : 3.2;
        const bounce = Math.abs(Math.sin(elapsed * rate + d.phase)) * (this.concertActive ? 0.35 : 0.12);
        const baseH = d.baseX < -308 ? 2.2 : 0.12;
        d.visual.group.position.y = baseH + bounce;
        d.visual.leftArm.rotation.x = -0.7 - Math.sin(elapsed * rate + d.phase) * 0.8;
        d.visual.rightArm.rotation.x = -0.7 + Math.sin(elapsed * rate + d.phase) * 0.8;
      }
    }

    // Active Protest animation (stand still respectfully during March 7 memorial)
    if (this.protestActive) {
      for (const p of this.world.protesters) {
        if (this.memorialActive) {
          p.visual.group.position.y = THREE.MathUtils.damp(p.visual.group.position.y, 0.08, 8, dt);
          p.visual.rightArm.rotation.x = THREE.MathUtils.damp(p.visual.rightArm.rotation.x, 0, 8, dt);
          p.visual.leftArm.rotation.x = THREE.MathUtils.damp(p.visual.leftArm.rotation.x, 0, 8, dt);
        } else {
          const wave = Math.sin(elapsed * 6.5 + p.phase);
          p.visual.group.position.y = 0.08 + Math.abs(wave) * 0.22;
          p.visual.rightArm.rotation.x = -1.35 + wave * 0.35;
          p.visual.leftArm.rotation.x = -1.1 - wave * 0.35;
        }
      }
    }

    this.updateAnimals(dt, elapsed);
    this.updateRocket(dt);
    this.updatePrison(dt);
  }

  private updateAnimals(dt: number, elapsed: number) {
    if (!this.world.animals || this.world.animals.length === 0) return;
    for (const a of this.world.animals) {
      if (this.memorialActive) {
        for (const leg of a.visual.legs) {
          leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, 0, 8, dt);
        }
        continue;
      }
      if (a.kind === 'seagull') {
        const angle = elapsed * (a.speed / Math.max(12, a.radius)) + a.phase;
        const nx = a.homeX + Math.cos(angle) * a.radius;
        const nz = a.homeZ + Math.sin(angle) * a.radius;
        const ny = a.y + Math.sin(elapsed * 2.2 + a.phase) * 1.1;
        a.heading = Math.atan2(-(nx - a.x), -(nz - a.z));
        a.x = nx;
        a.z = nz;
        a.visual.group.position.set(nx, ny, nz);
        a.visual.group.rotation.y = a.heading;
        if (a.visual.wings && a.visual.wings.length >= 2) {
          const flap = Math.sin(elapsed * 9.5 + a.phase) * 0.52;
          a.visual.wings[0].rotation.z = flap;
          a.visual.wings[1].rotation.z = -flap;
        }
      } else {
        const patrolAngle = elapsed * (a.speed / Math.max(8, a.radius)) + a.phase;
        const nx = a.homeX + Math.cos(patrolAngle) * a.radius * 0.72;
        const nz = a.homeZ + Math.sin(patrolAngle * 0.85) * a.radius * 0.72;
        a.heading = Math.atan2(-(nx - a.x), -(nz - a.z));
        a.x = nx;
        a.z = nz;
        a.visual.group.position.set(nx, a.y, nz);
        a.visual.group.rotation.y = a.heading;
        const stride = Math.sin(elapsed * (a.speed * 4.2) + a.phase) * 0.55;
        a.visual.legs.forEach((leg, li) => {
          leg.rotation.x = li % 2 === 0 ? stride : -stride;
        });
        if (a.visual.tail) {
          a.visual.tail.rotation.y = Math.sin(elapsed * 7 + a.phase) * 0.35;
        }
      }
    }
  }

  private updateRocket(dt: number) {
    if (this.activeVehicle?.type === 'space_rocket') return;
    if (!this.world.spaceRocket) return;
    const rocketVeh = this.world.vehicles.find((v) => v.type === 'space_rocket');
    if (this.rocketCountdown > 0) {
      const prevCeil = Math.ceil(this.rocketCountdown);
      this.rocketCountdown = Math.max(0, this.rocketCountdown - dt);
      const nextCeil = Math.ceil(this.rocketCountdown);
      if (nextCeil !== prevCeil && nextCeil > 0) {
        soundEngine.playMessageBeep();
      }
      // Subtle pre-ignition tremor
      this.world.spaceRocket.position.x = 565 + Math.sin(this.simElapsed * 42) * 0.08;
      if (this.rocketCountdown <= 0) {
        this.rocketLaunched = true;
        this.rocketVel = 8;
        if (this.world.rocketPlume) {
          this.world.rocketPlume.visible = true;
        }
        soundEngine.playRocketLaunch();
        this.callbacks.onRocketLaunched?.();
        this.callbacks.onToast('ATEŞLEME! Olipstan Space Roketi EVERTON Uzay Alanı’ndan yükseliyor!');
      }
    } else if (this.rocketLaunched) {
      this.rocketVel = Math.min(95, this.rocketVel + 14 * dt);
      this.rocketAltitude += this.rocketVel * dt;
      this.world.spaceRocket.position.set(
        565 + Math.sin(this.simElapsed * 18) * 0.18,
        1.0 + this.rocketAltitude,
        -150
      );
      if (rocketVeh) {
        rocketVeh.altitude = 1.0 + this.rocketAltitude;
      }
      if (this.world.rocketPlume) {
        const flicker = 0.85 + Math.sin(this.simElapsed * 35) * 0.25;
        this.world.rocketPlume.scale.set(flicker, 1 + Math.min(1.4, this.rocketAltitude * 0.01), flicker);
      }
      if (this.rocketAltitude > 360) {
        this.rocketResetTimer += dt;
        if (this.rocketResetTimer > 4) {
          this.rocketLaunched = false;
          this.rocketAltitude = 0;
          this.rocketVel = 0;
          this.rocketResetTimer = 0;
          this.world.spaceRocket.position.set(565, 1.0, -150);
          if (rocketVeh) {
            rocketVeh.x = 565;
            rocketVeh.z = -150;
            rocketVeh.altitude = 1.0;
          }
          if (this.world.rocketPlume) {
            this.world.rocketPlume.visible = false;
            this.world.rocketPlume.scale.set(1, 1, 1);
          }
          this.callbacks.onToast('EVERTON Uzay Alanı: Yeni Olipstan Space roketi rampada hazır.');
        }
      }
    }
  }

  private updatePrison(dt: number) {
    this.prisonCooldown = Math.max(0, this.prisonCooldown - dt);
    if (!this.inPrison) return;
    this.prisonTimer = Math.max(0, this.prisonTimer - dt);
    if (this.prisonTimer <= 0) {
      this.releaseFromPrison(false);
      this.callbacks.onToast('Hapis süreniz doldu! Olipstan Federal Cezaevi kapısından tahliye edildiniz.');
    }
  }

  public triggerAircraftEmergencyEject() {
    if (
      this.activeVehicle &&
      (this.activeVehicle.type === 'airplane' || this.activeVehicle.type === 'helicopter') &&
      (this.activeVehicle.altitude ?? 0) > 3.5
    ) {
      this.ejectWithParachute();
    }
  }

  private checkAircraftColliderHit(x: number, z: number, alt: number, radius: number) {
    for (const c of this.world.colliders) {
      if (
        x + radius > c.minX &&
        x - radius < c.maxX &&
        z + radius > c.minZ &&
        z - radius < c.maxZ &&
        alt < c.height + 1.8
      ) {
        return c;
      }
    }
    return null;
  }

  private checkAircraftTerrainWarning(v: DrivableVehicle): boolean {
    const alt = v.altitude ?? 0;
    if (alt <= 2.2) return false;
    if ((v.verticalVel ?? 0) < -13 && alt < 28) return true;
    const lookDist = v.type === 'airplane' ? 42 : 24;
    const probeX = v.x - Math.sin(v.heading) * lookDist;
    const probeZ = v.z - Math.cos(v.heading) * lookDist;
    const hitAhead = this.checkAircraftColliderHit(probeX, probeZ, alt, v.type === 'airplane' ? 4.2 : 2.5);
    return Boolean(hitAhead);
  }

  private spawnCrashSmokeOrFire(x: number, y: number, z: number, count: number, burst = false) {
    let spawned = 0;
    for (const p of this.explosionParticles) {
      if (p.life > 0 && !burst) continue;
      if (p.life > 0 && burst && spawned >= count) break;
      p.mesh.position.set(
        x + (Math.random() - 0.5) * (burst ? 4.2 : 1.6),
        Math.max(0.4, y + (Math.random() - 0.5) * 1.8),
        z + (Math.random() - 0.5) * (burst ? 4.2 : 1.6)
      );
      const scale = burst ? (p.isFire ? 1.8 + Math.random() * 2.4 : 2.2 + Math.random() * 2.6) : 0.9 + Math.random() * 1.4;
      p.mesh.scale.setScalar(scale);
      p.vx = (Math.random() - 0.5) * (burst ? 16 : 3);
      p.vy = burst ? 4 + Math.random() * 14 : 3 + Math.random() * 5;
      p.vz = (Math.random() - 0.5) * (burst ? 16 : 3);
      p.maxLife = burst ? (p.isFire ? 1.1 : 2.4) : 1.6;
      p.life = p.maxLife;
      p.mesh.visible = true;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.92;
      spawned++;
      if (spawned >= count) break;
    }
  }

  private startAircraftCrash(v: DrivableVehicle, impactTarget: string) {
    if (v.crashing || v.crashedWreck) return;
    if ((v.altitude ?? 0) <= 3.5) {
      this.completeAircraftExplosion(v, impactTarget);
      return;
    }
    v.crashing = true;
    v.crashSpinDir = Math.random() > 0.5 ? 1 : -1;
    v.verticalVel = -5;
    this.crashShakeTimer = 0.75;
    this.crashAlarmTimer = 15;
    this.crashSiteX = v.x;
    this.crashSiteZ = v.z;
    soundEngine.playCrash();
    soundEngine.playEmergencyCrashAlarm();
    this.spawnCrashSmokeOrFire(v.x, (v.altitude ?? 6) + 1.5, v.z, 10, true);
    this.addWanted(`${v.name} ile Tehlikeli Hava Çarpışması`, 4);

    if (!this.crashAlertSentForCurrent) {
      this.crashAlertSentForCurrent = true;
      this.callbacks.onAircraftCrash?.({
        vehicleName: v.name,
        vehicleKind: v.type === 'airplane' ? 'airplane' : 'helicopter',
        district: getDistrictName(v.x, v.z),
        impactTarget,
        stage: 'falling',
        x: v.x,
        z: v.z,
      });
    }
    this.callbacks.onToast('ACİL DURUM! Hava aracı hasar aldı ve düşüyor! [X] ile paraşütle atlayın!');
  }

  private ejectWithParachute() {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    const alt = Math.max(4, v.altitude ?? 8);
    this.playerX = v.x + Math.cos(v.heading) * 3.5;
    this.playerZ = v.z - Math.sin(v.heading) * 3.5;
    this.playerY = alt;
    this.playerVy = -2.2;
    this.playerHeading = v.heading;
    this.isParachuting = true;
    if (this.playerVisual.parachuteGroup) {
      this.playerVisual.parachuteGroup.visible = true;
    }
    this.playerVisual.group.visible = true;
    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.activeVehicle = null;
    if (!v.crashing && !v.crashedWreck) {
      v.crashing = true;
      v.crashSpinDir = 1;
      v.verticalVel = -6;
    }
    soundEngine.playDoor();
    this.callbacks.onToast('Paraşüt açıldı! Yön tuşlarıyla güvenli iniş yapın!');
  }

  private completeAircraftExplosion(v: DrivableVehicle, impactTarget: string) {
    const boomY = Math.max(0.6, v.altitude ?? 0.6);
    v.crashing = false;
    v.crashedWreck = true;
    v.wreckTimer = 14;
    v.speed = 0;
    v.verticalVel = 0;
    v.altitude = 0;
    v.visual.group.position.set(v.x, 0.25, v.z);
    v.visual.group.rotation.z = (v.crashSpinDir ?? 1) * 0.42;
    v.visual.group.rotation.x = 0.24;

    this.spawnCrashSmokeOrFire(v.x, boomY + 1.2, v.z, 24, true);
    soundEngine.playCrashExplosion();
    soundEngine.playEmergencyCrashAlarm();
    this.crashShakeTimer = 1.25;
    this.crashAlarmTimer = 16;
    this.crashSiteX = v.x;
    this.crashSiteZ = v.z;
    this.addWanted(`911 Havacılık Kazası (${impactTarget})`, 5);

    this.callbacks.onAircraftCrash?.({
      vehicleName: v.name,
      vehicleKind: v.type === 'airplane' ? 'airplane' : 'helicopter',
      district: getDistrictName(v.x, v.z),
      impactTarget,
      stage: 'impact',
      x: v.x,
      z: v.z,
    });
    this.crashAlertSentForCurrent = false;

    if (this.activeVehicle === v) {
      const [safeX, safeZ] = this.resolveCollision(v.x + 5.2, v.z + 5.2, 0.6, false);
      this.playerX = safeX;
      this.playerZ = safeZ;
      this.playerY = this.isSwimmingAt(safeX, safeZ) ? -0.35 : 0.08;
      this.playerVy = 0;
      this.activeVehicle = null;
      this.playerVisual.group.visible = true;
      this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.callbacks.onPlayerDamaged?.(45, `${v.name} Kazası`);
    }
  }

  private updateExplosionParticles(dt: number) {
    for (const p of this.explosionParticles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= (p.isFire ? 6 : -1.8) * dt;
      const ratio = p.life / p.maxLife;
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = ratio * 0.9;
      p.mesh.scale.multiplyScalar(1 + dt * (p.isFire ? 0.55 : 0.35));
    }
  }

  private updatePlayer(dt: number) {
    this.weaponCooldown = Math.max(0, this.weaponCooldown - dt);
    this.missileCooldown = Math.max(0, this.missileCooldown - dt);
    this.weaponSwingTimer = Math.max(0, this.weaponSwingTimer - dt);
    this.subtitleTimer = Math.max(0, this.subtitleTimer - dt);
    this.ambientSubCooldown = Math.max(0, this.ambientSubCooldown - dt);
    this.crashAlarmTimer = Math.max(0, this.crashAlarmTimer - dt);
    this.crashShakeTimer = Math.max(0, this.crashShakeTimer - dt);
    this.terrainWarnBeepCooldown = Math.max(0, this.terrainWarnBeepCooldown - dt);
    this.drownDamageCooldown = Math.max(0, this.drownDamageCooldown - dt);
    this.oxygenWarnToastCooldown = Math.max(0, this.oxygenWarnToastCooldown - dt);
    this.alazbullBoostTimer = Math.max(0, this.alazbullBoostTimer - dt);
    this.updateExplosionParticles(dt);
    this.updateMissiles(dt);

    if (this.activeVehicle && this.isMissileVehicle(this.activeVehicle.type)) {
      const mLeft = this.activeVehicle.missilesLeft ?? 12;
      if (mLeft < 12) {
        this.activeVehicle.missileRechargeTimer = (this.activeVehicle.missileRechargeTimer ?? 0) + dt;
        if (this.activeVehicle.missileRechargeTimer >= 4.5) {
          this.activeVehicle.missileRechargeTimer = 0;
          this.activeVehicle.missilesLeft = mLeft + 1;
        }
      }
    }

    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= dt;
      if (this.muzzleFlashTimer <= 0) this.muzzleFlash.visible = false;
    }
    for (const t of this.tracers) {
      if (t.life > 0) {
        t.life -= dt;
        if (t.life <= 0) t.mesh.visible = false;
      }
    }

    if (this.menuPreviewMode) {
      soundEngine.update(
        dt,
        false,
        0,
        false,
        false,
        false,
        false,
        'Kapalı',
        false,
        false,
        false,
        false
      );
      return;
    }

    if (this.deathWantedTimer > 0) {
      this.deathWantedTimer = Math.max(0, this.deathWantedTimer - dt);
      soundEngine.update(dt, false, 0, false, false, false, false, 'Kapalı', false, false, false, false);
      if (this.deathWantedTimer <= 0) {
        this.deathReason = null;
        this.playerVisual.group.rotation.x = 0;
        this.clearWanted();
        if (this.covertMissionActive) {
          this.covertMissionActive = false;
          this.covertExtractionReady = false;
          this.covertAlarmCountdown = 0;
          for (const t of this.world.covertTargets) {
            t.visual.group.visible = false;
          }
        }
        this.currentCityId = 'olipli';
        this.playerX = -268;
        this.playerZ = 60;
        this.playerY = 0.08;
        this.playerHp = 100;
        this.oxygenPercent = 100;
        this.drownDamageCooldown = 0;
        this.playerVisual.group.visible = true;
        this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
        this.callbacks.onPlayerRespawnAfterDeath?.();
      }
      return;
    }

    if (this.activeVehicle || this.isFlying) {
      this.terrainWarning = false;
      return;
    }
    this.terrainWarning = false;

    if (this.ridingCabinId) {
      const cabin = this.world.worldExpansion.getCabinById(this.ridingCabinId);
      if (cabin) {
        this.playerX = cabin.worldX + 0.65;
        this.playerY = cabin.worldY + 0.25;
        this.playerZ = cabin.worldZ;
        this.playerHeading = cabin.heading;
        this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
        this.playerVisual.group.rotation.y = this.playerHeading;
        this.playerVisual.leftLeg.rotation.x = THREE.MathUtils.damp(this.playerVisual.leftLeg.rotation.x, 0, 10, dt);
        this.playerVisual.rightLeg.rotation.x = THREE.MathUtils.damp(this.playerVisual.rightLeg.rotation.x, 0, 10, dt);
        this.playerVisual.leftArm.rotation.x = THREE.MathUtils.damp(this.playerVisual.leftArm.rotation.x, 0, 10, dt);
        this.playerVisual.rightArm.rotation.x = THREE.MathUtils.damp(this.playerVisual.rightArm.rotation.x, 0, 10, dt);
        soundEngine.update(
          dt,
          false,
          0,
          false,
          !this.inInterior && (this.weather === 'rainy' || this.tornadoActive),
          false,
          false,
          this.radioStation,
          this.concertActive,
          this.protestActive,
          this.memorialActive,
          this.tornadoSirenOn,
          this.fighterJetsActive,
          this.crashAlarmTimer > 0 && !this.inInterior,
          undefined,
          this.mountainWindStrength
        );
        return;
      } else {
        this.ridingCabinId = null;
      }
    }

    const blocked = this.uiBlocked;
    const forward = blocked
      ? 0
      : (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) - (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
    const strafe = blocked
      ? 0
      : (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) - (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);

    // Optional keyboard camera turn Q / Z
    if (!blocked && this.keys['KeyQ']) this.camYaw += dt * 1.8;
    if (!blocked && this.keys['KeyZ']) this.camYaw -= dt * 1.8;

    const swimming = !this.isParachuting && this.isSwimmingAt(this.playerX, this.playerZ);
    const sprinting = !blocked && (this.keys['ShiftLeft'] || this.keys['ShiftRight']);
    const alazSpeedMul = this.alazbullBoostTimer > 0 ? 1.28 : 1;
    const moveSpeed =
      (this.isParachuting ? 15.5 : swimming ? (sprinting ? 8.4 : 5.4) : sprinting ? 13.5 : 7.2) *
      alazSpeedMul *
      this.shoeSprintMult;
    const isMoving = forward !== 0 || strafe !== 0;

    if (isMoving) {
      const inputAngle = Math.atan2(-strafe, -forward);
      const targetHeading = this.camYaw + inputAngle;
      // Shortest angle interpolation
      let diff = targetHeading - this.playerHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerHeading += diff * Math.min(1, dt * 12);

      const vx = -Math.sin(targetHeading) * moveSpeed * dt;
      const vz = -Math.cos(targetHeading) * moveSpeed * dt;
      const [nx, nz] = this.resolveCollision(this.playerX + vx, this.playerZ + vz, 0.55, this.isParachuting);
      this.playerX = nx;
      this.playerZ = nz;

      this.walkPhase += dt * (swimming ? 7.5 : sprinting ? 14 : 9);
      const swing = Math.sin(this.walkPhase) * (swimming ? 0.95 : 0.65);
      this.playerVisual.leftLeg.rotation.x = this.isParachuting ? 0.2 : swing;
      this.playerVisual.rightLeg.rotation.x = this.isParachuting ? 0.2 : -swing;
      this.playerVisual.leftArm.rotation.x = this.isParachuting ? -2.2 : swimming ? -1.4 + swing * 0.7 : -swing * 0.75;
      this.playerVisual.rightArm.rotation.x = this.isParachuting
        ? -2.2
        : swimming
        ? -1.4 - swing * 0.7
        : this.equippedWeaponId !== 'fists'
        ? -0.95 + swing * 0.15
        : swing * 0.75;
    } else {
      this.playerVisual.leftLeg.rotation.x = THREE.MathUtils.damp(this.playerVisual.leftLeg.rotation.x, 0, 10, dt);
      this.playerVisual.rightLeg.rotation.x = THREE.MathUtils.damp(this.playerVisual.rightLeg.rotation.x, 0, 10, dt);
      this.playerVisual.leftArm.rotation.x = THREE.MathUtils.damp(
        this.playerVisual.leftArm.rotation.x,
        this.isParachuting ? -2.2 : swimming ? -0.45 : 0,
        10,
        dt
      );
      const idleRightArm = this.isParachuting ? -2.2 : swimming ? -0.45 : this.equippedWeaponId !== 'fists' ? -0.75 : 0;
      this.playerVisual.rightArm.rotation.x = THREE.MathUtils.damp(this.playerVisual.rightArm.rotation.x, idleRightArm, 10, dt);
    }

    // Weapon fire / melee strike pose
    if (this.weaponSwingTimer > 0) {
      const p = this.weaponSwingTimer / 0.24;
      this.playerVisual.rightArm.rotation.x = -1.45 - Math.sin(p * Math.PI) * 0.55;
    }

    // Physical Oli banknote handoff animation in 3D player right arm
    if (this.cashHandoffTimer > 0) {
      this.cashHandoffTimer = Math.max(0, this.cashHandoffTimer - dt);
      this.playerVisual.handNote.visible = true;
      this.playerVisual.rightArm.rotation.x = -0.95 + Math.sin(this.cashHandoffTimer * 10) * 0.14;
      if (this.cashHandoffTimer <= 0) {
        this.playerVisual.handNote.visible = false;
      }
    }

    const terrainH = this.inInterior || this.currentCityId !== 'olipli' ? 0 : getTerrainHeightAt(this.playerX, this.playerZ);
    const floorY = this.isOnPierDeck(this.playerX, this.playerZ)
      ? 0.58
      : this.isSwimmingAt(this.playerX, this.playerZ)
      ? -0.35
      : terrainH + 0.08;
    if (this.isParachuting) {
      this.playerVy = -6.2;
      this.playerY += this.playerVy * dt;
      this.playerVisual.group.rotation.x = THREE.MathUtils.damp(this.playerVisual.group.rotation.x, forward * 0.14, 6, dt);
      if (this.playerY <= floorY + 0.05) {
        this.playerY = floorY;
        this.playerVy = 0;
        this.isParachuting = false;
        if (this.playerVisual.parachuteGroup) this.playerVisual.parachuteGroup.visible = false;
        this.callbacks.onToast('Paraşütle güvenli iniş yapıldı!');
      }
    } else if (swimming) {
      this.playerVy = 0;
      const diveDown = !blocked && (this.keys['KeyC'] || this.keys['ControlLeft']);
      const swimUp = !blocked && this.keys['Space'];
      if (diveDown) {
        this.playerY = Math.max(-14.2, this.playerY - 4.8 * dt);
      } else if (swimUp) {
        this.playerY = Math.min(-0.32, this.playerY + 5.4 * dt);
      } else if (this.playerY < -0.65) {
        this.playerY = Math.min(-0.35, this.playerY + 0.35 * dt);
      } else {
        const swimBob = Math.sin(this.simElapsed * 3.1) * 0.06;
        this.playerY = THREE.MathUtils.damp(this.playerY, -0.35 + swimBob, 8, dt);
      }
      this.playerVisual.group.rotation.x = THREE.MathUtils.damp(
        this.playerVisual.group.rotation.x,
        diveDown ? 1.25 : isMoving ? 0.95 : 0.25,
        8,
        dt
      );
    } else {
      this.playerVisual.group.rotation.x = THREE.MathUtils.damp(this.playerVisual.group.rotation.x, 0, 12, dt);
      if (!blocked && this.keys['Space'] && this.playerY <= floorY + 0.04) {
        this.playerVy = 7.4;
      }
      this.playerVy -= 20 * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY < floorY) {
        this.playerY = floorY;
        this.playerVy = 0;
      }
    }

    const isUnderwater = swimming && this.playerY < -0.85;
    if (isUnderwater) {
      this.oxygenPercent = Math.max(0, this.oxygenPercent - dt * 6.2);
      if (this.oxygenPercent <= 25 && this.oxygenPercent > 0 && this.oxygenWarnToastCooldown <= 0) {
        this.oxygenWarnToastCooldown = 6;
        this.callbacks.onToast('Nefesin azalıyor! [Space] ile yüzeye çık!');
      }
      if (this.oxygenPercent <= 0 && this.drownDamageCooldown <= 0) {
        this.drownDamageCooldown = 1.25;
        this.callbacks.onPlayerDamaged?.(14, 'Su Altında Boğulma');
      }
    } else {
      this.oxygenPercent = Math.min(100, this.oxygenPercent + dt * 22);
    }

    this.playerVisual.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerVisual.group.rotation.y = this.playerHeading;

    const sirenActive =
      !this.memorialActive &&
      (this.playerSirenOn || (this.wantedLevel > 0 && this.currentCityId === 'olipli' && !this.inInterior));
    soundEngine.update(
      dt,
      false,
      0,
      !swimming && !this.isParachuting && isMoving && this.playerY <= floorY + 0.06,
      !this.inInterior && (this.weather === 'rainy' || this.tornadoActive),
      false,
      sirenActive,
      this.radioStation,
      this.concertActive,
      this.protestActive,
      this.memorialActive,
      this.tornadoSirenOn,
      this.fighterJetsActive,
      this.crashAlarmTimer > 0 && !this.inInterior,
      undefined,
      this.mountainWindStrength
    );
  }

  private updateVehicle(dt: number) {
    const v = this.activeVehicle;
    if (!v || this.isFlying) {
      this.turboActive = false;
      this.headSpotL.intensity = 0;
      this.headSpotR.intensity = 0;
      return;
    }

    const cfg = VEHICLE_CATALOG[v.type];
    const throttle = (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) - (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
    const steer = (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0) - (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0);
    const braking = this.keys['Space'];
    const shiftDown = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
    this.turboActive = this.turboUnlocked && !braking && shiftDown && throttle !== 0;

    this.lowFuelWarnCooldown = Math.max(0, this.lowFuelWarnCooldown - dt);
    if (Math.abs(throttle) > 0 || Math.abs(v.speed) > 1.5) {
      const burn = (Math.abs(v.speed) * 0.015 + (this.turboActive ? 0.35 : 0.08)) * dt;
      v.fuel = Math.max(0, v.fuel - burn);
    }

    const lowFuel = v.fuel <= 0;
    if (lowFuel && Math.abs(throttle) > 0 && this.lowFuelWarnCooldown <= 0) {
      this.lowFuelWarnCooldown = 8;
      this.callbacks.onToast('Yakıt bitti! Araç yedek güçte — OlipOil Benzinci’ye gidin!');
    }

    const alazVehMul = this.alazbullBoostTimer > 0 ? 1.18 : 1;
    const mechTuneMul = this.vehicleTuneBoosts.get(v.id) ?? 1;
    const effAccel =
      (lowFuel ? cfg.accel * 0.4 : (this.turboActive ? cfg.accel * 1.38 : cfg.accel) * alazVehMul) *
      mechTuneMul;
    const effMaxSpeed =
      (lowFuel ? 7.5 : (this.turboActive ? cfg.maxSpeed * 1.28 : cfg.maxSpeed) * (this.alazbullBoostTimer > 0 ? 1.12 : 1)) *
      mechTuneMul;

    // Helicopter, Airplane & Pilotable Olipstan Space Rocket 3D flight controls + crash physics
    if (v.type === 'helicopter' || v.type === 'airplane' || v.type === 'space_rocket') {
      const isPlane = v.type === 'airplane';
      const isRocket = v.type === 'space_rocket';
      const airRadius = isRocket ? 3.2 : isPlane ? 4.1 : 2.5;

      // Crashing / Falling spiral physics
      if (v.crashing) {
        v.verticalVel = (v.verticalVel ?? -4) - 22 * dt;
        const nextAlt = (v.altitude ?? 5) + v.verticalVel * dt;
        v.altitude = nextAlt;
        v.heading += (v.crashSpinDir ?? 1) * 2.8 * dt;
        const driftSpeed = Math.max(12, Math.abs(v.speed) * 0.85);
        v.x = THREE.MathUtils.clamp(v.x - Math.sin(v.heading) * driftSpeed * dt, -1060, 1850);
        v.z = THREE.MathUtils.clamp(v.z - Math.cos(v.heading) * driftSpeed * dt, -1060, 960);
        this.playerX = v.x;
        this.playerZ = v.z;
        this.playerHeading = v.heading;

        const minGround = this.currentCityId === 'olipli' ? getTerrainHeightAt(v.x, v.z) : 0;
        v.visual.group.position.set(v.x, Math.max(minGround + 0.2, nextAlt), v.z);
        v.visual.group.rotation.y = v.heading;
        v.visual.group.rotation.x = -0.58;
        v.visual.group.rotation.z += (v.crashSpinDir ?? 1) * 4.4 * dt;

        this.smokeTrailTimer -= dt;
        if (this.smokeTrailTimer <= 0) {
          this.smokeTrailTimer = 0.06;
          this.spawnCrashSmokeOrFire(v.x, Math.max(minGround + 0.5, nextAlt) + 1.2, v.z, 2, false);
        }

        if (nextAlt <= minGround + 0.25) {
          this.completeAircraftExplosion(v, getDistrictName(v.x, v.z));
          return;
        }

        soundEngine.update(
          dt,
          true,
          80,
          false,
          this.weather === 'rainy' || this.tornadoActive,
          false,
          true,
          this.radioStation,
          this.concertActive,
          this.protestActive,
          this.memorialActive,
          this.tornadoSirenOn,
          this.fighterJetsActive,
          true
        );
        return;
      }

      const prevAlt = v.altitude ?? 0;
      let nextAlt = prevAlt;

      const terrainFloor = this.currentCityId === 'olipli' ? getTerrainHeightAt(v.x, v.z) : 0;

      if (isPlane) {
        const asc = (this.keys['Space'] ? 1 : 0) - (this.keys['KeyC'] || this.keys['KeyQ'] ? 1 : 0);
        if (throttle !== 0) {
          v.speed += throttle * effAccel * dt;
          v.speed = THREE.MathUtils.clamp(v.speed, prevAlt > terrainFloor + 0.3 ? 10 : -12, effMaxSpeed);
        } else if (prevAlt > terrainFloor + 0.3) {
          // Maintain steady cruise airspeed in flight unless braking
          v.speed = THREE.MathUtils.damp(v.speed, 38, 0.45, dt);
        } else {
          v.speed = THREE.MathUtils.damp(v.speed, 0, 1.5, dt);
        }

        const speedFactor = prevAlt > terrainFloor + 0.3 ? 1 : Math.min(1, Math.abs(v.speed) / 10);
        v.heading += steer * cfg.turnSpeed * speedFactor * dt;

        // Wing bank roll & nose pitch
        const targetRoll = prevAlt > terrainFloor + 0.3 ? steer * 0.56 : 0;
        v.roll = THREE.MathUtils.damp(v.roll ?? 0, targetRoll, 5.5, dt);

        if (prevAlt <= terrainFloor + 0.2 && v.speed >= 17 && asc > 0) {
          // Takeoff rotation!
          v.verticalVel = 12;
          nextAlt = terrainFloor + 0.6;
        } else if (prevAlt > terrainFloor + 0.2) {
          const stalled = v.speed < 15.5;
          const targetVVel = stalled ? -16 : asc !== 0 ? asc * 22 : 0;
          v.verticalVel = THREE.MathUtils.damp(v.verticalVel ?? 0, targetVVel, 4.2, dt);
          nextAlt = Math.max(terrainFloor, Math.min(310, prevAlt + (v.verticalVel ?? 0) * dt));
        } else {
          v.verticalVel = 0;
          nextAlt = terrainFloor;
        }

        const targetPitch =
          nextAlt > terrainFloor + 0.2
            ? THREE.MathUtils.clamp((v.verticalVel ?? 0) * 0.018, -0.44, 0.38)
            : v.speed >= 16 && asc > 0
            ? 0.14
            : 0;
        v.pitch = THREE.MathUtils.damp(v.pitch ?? 0, targetPitch, 5.5, dt);
        v.altitude = nextAlt;

        const vx = -Math.sin(v.heading) * v.speed * dt;
        const vz = -Math.cos(v.heading) * v.speed * dt;
        if (nextAlt <= terrainFloor + 0.25) {
          const [nx, nz] = this.resolveCollision(v.x + vx, v.z + vz, 3.6, false);
          const hitWall = Math.hypot(nx - (v.x + vx), nz - (v.z + vz)) > 0.12;
          v.x = nx;
          v.z = nz;
          if (hitWall && Math.abs(v.speed) > 19) {
            this.completeAircraftExplosion(v, getDistrictName(v.x, v.z));
            return;
          }
          // Check hard landing impact
          if (prevAlt > terrainFloor + 2.5 && (v.verticalVel ?? 0) < -11.5) {
            this.completeAircraftExplosion(v, 'Sert İniş Çarpışması');
            return;
          }
        } else {
          v.x = THREE.MathUtils.clamp(v.x + vx, -1060, 1850);
          v.z = THREE.MathUtils.clamp(v.z + vz, -1060, 960);
          const hitBuilding = this.checkAircraftColliderHit(v.x, v.z, nextAlt, airRadius);
          if (hitBuilding) {
            this.startAircraftCrash(v, hitBuilding.label || 'Şehir Binası');
            return;
          }
        }

        // Check mid-air or ground vehicle collision for airplane
        for (const other of this.world.vehicles) {
          if (other === v || !other.active) continue;
          const altDiff = Math.abs((other.altitude ?? 0) - nextAlt);
          if (altDiff < 3.5 && Math.hypot(v.x - other.x, v.z - other.z) < 4.5 + other.visual.halfWidth) {
            if (Math.abs(v.speed) > 18 || nextAlt > 2) {
              this.startAircraftCrash(v, other.name);
              return;
            }
          }
        }

        if (v.visual.propeller) {
          v.visual.propeller.rotation.z += dt * (10 + Math.abs(v.speed) * 0.75);
        }
        if (nextAlt <= 0.25) {
          for (const w of v.visual.wheels) {
            w.rotation.x -= (v.speed * dt) / 0.35;
          }
        }

        v.visual.group.position.set(v.x, nextAlt, v.z);
        v.visual.group.rotation.order = 'YXZ';
        v.visual.group.rotation.y = v.heading;
        v.visual.group.rotation.x = v.pitch ?? 0;
        v.visual.group.rotation.z = v.roll ?? 0;
      } else if (!isRocket) {
        // Helicopter 3D flight controls
        const asc = (this.keys['Space'] ? 1 : 0) - (this.keys['KeyC'] || this.keys['KeyQ'] ? 1 : 0);
        nextAlt = THREE.MathUtils.clamp(prevAlt + asc * 18 * dt, terrainFloor, 180);
        v.verticalVel = asc * 18;
        v.altitude = nextAlt;

        if (throttle !== 0) {
          v.speed += throttle * effAccel * dt;
          v.speed = THREE.MathUtils.clamp(v.speed, -effMaxSpeed * 0.4, effMaxSpeed);
        } else {
          v.speed = THREE.MathUtils.damp(v.speed, 0, 2.2, dt);
        }
        v.heading += steer * cfg.turnSpeed * dt;

        const airMove = nextAlt > terrainFloor + 0.4 ? 1 : 0.15;
        const vx = -Math.sin(v.heading) * v.speed * airMove * dt;
        const vz = -Math.cos(v.heading) * v.speed * airMove * dt;
        const candX = THREE.MathUtils.clamp(v.x + vx, -1060, 1850);
        const candZ = THREE.MathUtils.clamp(v.z + vz, -1060, 960);
        const hitBuilding = this.checkAircraftColliderHit(candX, candZ, nextAlt, airRadius);

        if (hitBuilding && (nextAlt > terrainFloor + 2.2 || Math.abs(v.speed) > 15)) {
          v.x = candX;
          v.z = candZ;
          this.startAircraftCrash(v, hitBuilding.label || 'Şehir Binası');
          return;
        }

        const [nx, nz] = this.resolveCollision(candX, candZ, 2.6, nextAlt > terrainFloor + 2.2);
        v.x = nx;
        v.z = nz;

        // Helicopter collision with vehicles at high speed
        for (const other of this.world.vehicles) {
          if (other === v || !other.active) continue;
          const altDiff = Math.abs((other.altitude ?? 0) - nextAlt);
          if (altDiff < 3.0 && Math.hypot(v.x - other.x, v.z - other.z) < 2.8 + other.visual.halfWidth) {
            if (Math.abs(v.speed) > 18) {
              this.startAircraftCrash(v, other.name);
              return;
            }
          }
        }

        v.visual.group.position.set(v.x, nextAlt, v.z);
        v.visual.group.rotation.order = 'YXZ';
        v.visual.group.rotation.y = v.heading;
        v.visual.group.rotation.x = THREE.MathUtils.clamp(-v.speed * 0.004, -0.18, 0.18);
        v.visual.group.rotation.z = steer * 0.18;

        const rotorSpeed = nextAlt > 0.5 || Math.abs(throttle) > 0 || asc > 0 ? 22 : 9;
        if (v.visual.mainRotor) v.visual.mainRotor.rotation.y += dt * rotorSpeed;
        if (v.visual.tailRotor) v.visual.tailRotor.rotation.x += dt * rotorSpeed;
      } else {
        // Pilotable Olipstan Space Rocket: [Space] vertical thrust, [W/S] forward/retro, [A/D] steer, [C/Q] descend, [Shift] Ion Turbo!
        const asc = (this.keys['Space'] ? 1 : 0) - (this.keys['KeyC'] || this.keys['KeyQ'] ? 1 : 0);
        const targetVVel =
          asc > 0
            ? shiftDown
              ? 52
              : 34
            : asc < 0
            ? -26
            : prevAlt > 1.3
            ? 0
            : 0;
        v.verticalVel = THREE.MathUtils.damp(v.verticalVel ?? 0, targetVVel, 4.5, dt);
        nextAlt = THREE.MathUtils.clamp(prevAlt + (v.verticalVel ?? 0) * dt, 1.0, 420);
        v.altitude = nextAlt;

        if (prevAlt <= 1.25 && asc > 0 && !this.rocketIgnited) {
          this.rocketIgnited = true;
          soundEngine.playRocketLaunch();
          this.callbacks.onRocketLaunched?.();
          this.callbacks.onToast('ATEŞLEME! Olipstan Space Roketini bizzat sürüyorsunuz — Yörüngeye tırmanın!');
        } else if (nextAlt <= 1.15 && asc <= 0) {
          this.rocketIgnited = false;
        }

        if (throttle !== 0) {
          const rAccel = shiftDown ? effAccel * 1.45 : effAccel;
          const rMax = shiftDown ? effMaxSpeed * 1.32 : effMaxSpeed;
          v.speed += throttle * rAccel * dt;
          v.speed = THREE.MathUtils.clamp(v.speed, -rMax * 0.45, rMax);
        } else {
          v.speed = THREE.MathUtils.damp(v.speed, 0, nextAlt > 1.4 ? 1.1 : 4.2, dt);
        }

        v.heading += steer * cfg.turnSpeed * dt;
        const airMove = nextAlt > 1.35 ? 1 : 0.32;
        const vx = -Math.sin(v.heading) * v.speed * airMove * dt;
        const vz = -Math.cos(v.heading) * v.speed * airMove * dt;
        const candX = THREE.MathUtils.clamp(v.x + vx, -1060, 1850);
        const candZ = THREE.MathUtils.clamp(v.z + vz, -1060, 960);
        const hitBuilding = this.checkAircraftColliderHit(candX, candZ, nextAlt, airRadius);

        if (hitBuilding && nextAlt > 3.5 && Math.abs(v.speed) > 26) {
          v.x = candX;
          v.z = candZ;
          this.startAircraftCrash(v, hitBuilding.label || 'Şehir Binası');
          return;
        }

        const [nx, nz] = this.resolveCollision(candX, candZ, 3.2, nextAlt > 3.5);
        v.x = nx;
        v.z = nz;

        // Dynamic forward pitch during supersonic cruise & upright leveling for VTOL landing
        const targetPitch =
          nextAlt > 2.2
            ? THREE.MathUtils.clamp(-v.speed * 0.0052, -0.68, 0.35)
            : 0;
        const targetRoll = nextAlt > 2.2 ? steer * 0.32 : 0;
        v.pitch = THREE.MathUtils.damp(v.pitch ?? 0, targetPitch, 4.8, dt);
        v.roll = THREE.MathUtils.damp(v.roll ?? 0, targetRoll, 4.8, dt);

        v.visual.group.position.set(v.x, nextAlt, v.z);
        v.visual.group.rotation.order = 'YXZ';
        v.visual.group.rotation.y = v.heading;
        v.visual.group.rotation.x = v.pitch ?? 0;
        v.visual.group.rotation.z = v.roll ?? 0;

        if (v.visual.rocketPlume) {
          const thrusting = nextAlt > 1.35 || asc > 0 || Math.abs(throttle) > 0;
          v.visual.rocketPlume.visible = thrusting;
          if (thrusting) {
            const flicker = 0.85 + Math.sin(this.simElapsed * 38) * 0.25;
            const lenScale = (shiftDown ? 1.85 : 1.05) + Math.min(0.85, Math.abs(v.speed) * 0.008);
            v.visual.rocketPlume.scale.set(flicker, lenScale, flicker);
            (v.visual.rocketPlume.material as THREE.MeshBasicMaterial).color.setHex(
              shiftDown ? 0x38bdf8 : 0xf97316
            );
          }
        }

        // Check OlipSat-1 Orbital Station Docking Mission (X:180, Y:245, Z:-120)
        if (!this.rocketMissionDone && Math.hypot(v.x - 180, nextAlt - 245, v.z + 120) < 38) {
          this.rocketMissionDone = true;
          soundEngine.playCash();
          this.callbacks.onOrbitalMissionComplete?.(60);
        }
      }

      this.playerX = v.x;
      this.playerZ = v.z;
      this.playerHeading = v.heading;

      this.terrainWarning = this.checkAircraftTerrainWarning(v);
      if (this.terrainWarning && this.terrainWarnBeepCooldown <= 0) {
        this.terrainWarnBeepCooldown = 0.85;
        soundEngine.playTerrainWarningBeep();
      }

      v.visual.headlights.emissiveIntensity = this.headlightsOn ? 1.8 : 0.3;
      this.headSpotL.intensity = 0;
      this.headSpotR.intensity = 0;

      if (!this.isDragging && Math.abs(v.speed) > 2) {
        let diff = v.heading - this.camYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.camYaw += diff * Math.min(1, dt * 3.2);
      }

      soundEngine.update(
        dt,
        true,
        Math.max(isRocket ? 34 : isPlane ? 22 : 12, Math.abs(v.speed)),
        false,
        this.weather === 'rainy' || this.tornadoActive,
        (isPlane || isRocket) && nextAlt > 2,
        false,
        this.radioStation,
        this.concertActive,
        this.protestActive,
        this.memorialActive,
        this.tornadoSirenOn,
        this.fighterJetsActive,
        this.crashAlarmTimer > 0
      );
      return;
    }

    if (braking) {
      v.speed = THREE.MathUtils.damp(v.speed, 0, 6.5, dt);
    } else if (throttle !== 0) {
      v.speed += throttle * effAccel * dt;
      v.speed = THREE.MathUtils.clamp(v.speed, -effMaxSpeed * 0.45, effMaxSpeed);
    } else {
      v.speed = THREE.MathUtils.damp(v.speed, 0, 1.8, dt);
    }

    if (Math.abs(v.speed) > 0.4) {
      const dirSign = v.speed >= 0 ? 1 : -1;
      const speedFactor = Math.min(1, Math.abs(v.speed) / 8);
      v.heading += steer * cfg.turnSpeed * speedFactor * dirSign * dt;
    }

    const isBoat = this.isWatercraft(v.type);
    const vx = -Math.sin(v.heading) * v.speed * dt;
    const vz = -Math.cos(v.heading) * v.speed * dt;
    const [nx, nz] = this.resolveCollision(
      v.x + vx,
      v.z + vz,
      Math.max(v.visual.halfWidth, v.visual.halfLength * (isBoat ? 0.55 : 0.65)),
      false,
      isBoat
    );

    const hitBuilding = Math.abs(nx - (v.x + vx)) > 0.05 || Math.abs(nz - (v.z + vz)) > 0.05;
    if (hitBuilding) {
      if (Math.abs(v.speed) > 14 && !isBoat) {
        soundEngine.playCrash();
        this.addWanted('Şehir İçi Kaza / Kamu Hasarı', 1);
      }
      v.speed *= -0.25;
    }
    v.x = nx;
    v.z = nz;

    // Intercity Highway Border Gate Crossing ("Şehir Sınırı · Şehirler Arası Sürüş")
    this.borderCooldown = Math.max(0, this.borderCooldown - dt);
    if (!isBoat && this.borderCooldown <= 0 && !this.menuPreviewMode) {
      if (this.currentCityId === 'olipli') {
        if (v.x < -462 && Math.abs(v.z) < 28) {
          this.crossBorderToCity(v, 'gordion_vadi', 'Gordion Vadi (Batı Sınırı)');
          return;
        } else if (v.z < -466 && Math.abs(v.x) < 28) {
          this.crossBorderToCity(v, 'kuzey_alaz', 'Kuzey Alaz (Kuzey Sınırı)');
          return;
        } else if (v.x > 555 && v.x < 612 && Math.abs(v.z + 240) < 26) {
          this.crossBorderToCity(v, 'zeytinkent', 'Zeytinkent (Doğu Sınırı)');
          return;
        }
      } else if (v.x < 934 && Math.abs(v.z) < 32) {
        this.crossBorderToOlipli(v);
        return;
      }
    }

    // Vehicle-to-vehicle collision detection
    for (const other of this.world.vehicles) {
      if (other === v || !other.active) continue;
      const dist = Math.hypot(v.x - other.x, v.z - other.z);
      const minSep = v.visual.halfWidth + other.visual.halfWidth + 0.7;
      if (dist < minSep && dist > 0.01) {
        const push = (minSep - dist) * 0.55;
        const ux = (v.x - other.x) / dist;
        const uz = (v.z - other.z) / dist;
        v.x += ux * push;
        v.z += uz * push;
        other.x -= ux * push;
        other.z -= uz * push;
        if (Math.abs(v.speed) > 6.5 && !isBoat) {
          soundEngine.playCrash();
          v.speed *= 0.35;
          other.stopTimer = 1.5;
          this.damageLevel = Math.min(1, this.damageLevel + 0.28);
          this.addWanted(other.isPolice ? 'OlipPolice Aracına Çarpma' : 'Trafik Kazası ve Çarpma', other.isPolice ? 2 : 1);
        }
      }
    }

    this.bulbCheckTimer = Math.max(0, this.bulbCheckTimer - dt);
    this.doorOpenTimer = Math.max(0, this.doorOpenTimer - dt);
    this.absActiveTimer = Math.max(0, this.absActiveTimer - dt);
    this.espActiveTimer = Math.max(0, this.espActiveTimer - dt);
    this.speedCameraCooldown = Math.max(0, this.speedCameraCooldown - dt);
    this.speedCameraFlashTimer = Math.max(0, this.speedCameraFlashTimer - dt);
    if (this.speedCameraFlashTimer <= 0) {
      this.speedCameraFlashMsg = null;
    }

    if (hitBuilding && Math.abs(v.speed) > 10 && !isBoat) {
      this.damageLevel = Math.min(1, this.damageLevel + 0.22);
    }
    if (braking && Math.abs(v.speed) > 10 && !isBoat) {
      this.absActiveTimer = 0.45;
    }
    if (Math.abs(steer) > 0 && Math.abs(v.speed) > 15 && (this.weather === 'rainy' || this.tornadoActive) && !isBoat) {
      this.espActiveTimer = 0.55;
    }

    // Zone-aware speed radar & EDS camera enforcement
    const speedKmh = Math.abs(v.speed) * 3.1;
    const zoneInfo = getZoneTrafficInfo(v.x, v.z, v.heading, this.currentCityId);
    const onRaceway = v.x > -232 && v.x < -128 && v.z > 252 && v.z < 350;
    const onAlazbull = v.x > 510 && v.x < 642 && v.z > -52 && v.z < 122;

    if (!isBoat && !onRaceway && !onAlazbull && this.speedCameraCooldown <= 0) {
      for (const sc of this.world.trafficInfra.speedCameras) {
        if (Math.hypot(v.x - sc.x, v.z - sc.z) < 20 && speedKmh > sc.speedLimitKmh + 8) {
          sc.flashTimer = 0.45;
          this.speedCameraCooldown = 8;
          this.speedCameraFlashTimer = 3.6;
          this.speedCameraFlashMsg = `EDS FLAŞ! ${sc.label} · ${Math.round(speedKmh)} km/s (Sınır ${sc.speedLimitKmh})`;
          soundEngine.playSpeedCameraFlash();
          this.addWanted(`EDS Hız Radarı İhlali (${Math.round(speedKmh)} / ${sc.speedLimitKmh} km/s)`, 1);
          break;
        }
      }
    }

    const effectiveLawLimit = Math.max(85, zoneInfo.speedLimitKmh + 10);
    if (speedKmh > effectiveLawLimit && this.currentCityId === 'olipli' && !onRaceway && !onAlazbull && !isBoat) {
      this.speedingTimer += dt;
      if (this.speedingTimer > 1.6) {
        this.speedingTimer = 0;
        this.addWanted(`Hız Sınırı İhlali (${Math.round(speedKmh)} / ${zoneInfo.speedLimitKmh} km/s)`, 1);
      }
    } else {
      this.speedingTimer = Math.max(0, this.speedingTimer - dt * 2);
    }

    this.playerX = v.x;
    this.playerZ = v.z;
    this.playerHeading = v.heading;

    if (isBoat) {
      const waveBob = Math.sin(this.simElapsed * 2.3 + v.x * 0.05 + v.z * 0.04) * 0.13;
      v.visual.group.position.set(v.x, 0.08 + waveBob, v.z);
      v.visual.group.rotation.y = v.heading;
      v.visual.group.rotation.z = THREE.MathUtils.clamp(-steer * (Math.abs(v.speed) / 36) * 0.14, -0.15, 0.15);
      v.visual.group.rotation.x = THREE.MathUtils.clamp(v.speed * 0.0032, -0.06, 0.11);
    } else {
      // Stunt Jump Ramps + Parabolic Air-Time Physics
      this.stuntRampCooldown = Math.max(0, this.stuntRampCooldown - dt);
      this.driftCooldown = Math.max(0, this.driftCooldown - dt);
      let rampSurfaceY = 0;
      let onRampAngle = 0;

      if (this.currentCityId === 'olipli') {
        for (const r of this.world.stuntRamps) {
          const dx = v.x - r.x;
          const dz = v.z - r.z;
          const cosR = Math.cos(r.rotY);
          const sinR = Math.sin(r.rotY);
          const lx = dx * cosR - dz * sinR;
          const lz = dx * sinR + dz * cosR;
          if (Math.abs(lx) < r.width * 0.5 + 0.6 && Math.abs(lz) < r.length * 0.5 + 0.6) {
            const progress = THREE.MathUtils.clamp((r.length * 0.5 - lz) / r.length, 0, 1);
            rampSurfaceY = progress * r.height;
            onRampAngle = Math.atan2(r.height, r.length);
            if (!this.activeStuntJump && this.stuntRampCooldown <= 0 && (v.altitude ?? 0) <= rampSurfaceY + 0.6) {
              v.altitude = Math.max(v.altitude ?? 0, rampSurfaceY);
              if (progress > 0.76 && Math.abs(v.speed) >= 16) {
                this.activeStuntJump = true;
                this.stuntJumpStartX = v.x;
                this.stuntJumpStartZ = v.z;
                this.stuntJumpRampLabel = r.label;
                this.stuntRampCooldown = 1.4;
                v.verticalVel = 7.2 + Math.min(11, Math.abs(v.speed) * 0.26) + (this.alazbullBoostTimer > 0 ? 2.4 : 0);
                soundEngine.playJetFlyby();
              }
            }
            break;
          }
        }
      }

      if (this.activeStuntJump || (v.altitude ?? 0) > rampSurfaceY || (v.verticalVel ?? 0) > 0) {
        v.verticalVel = (v.verticalVel ?? 0) - 21 * dt;
        v.altitude = (v.altitude ?? 0) + v.verticalVel * dt;
        if (v.altitude <= rampSurfaceY) {
          v.altitude = rampSurfaceY;
          v.verticalVel = 0;
          if (this.activeStuntJump) {
            this.activeStuntJump = false;
            const jumpDist = Math.round(Math.hypot(v.x - this.stuntJumpStartX, v.z - this.stuntJumpStartZ));
            if (jumpDist >= 14) {
              const sponsorBonus = this.alazbullBoostTimer > 0 ? 10 : 0;
              const reward = Math.min(40, 15 + Math.floor(jumpDist / 6)) + sponsorBonus;
              soundEngine.playCash();
              const labelText =
                sponsorBonus > 0
                  ? `${this.stuntJumpRampLabel} (${jumpDist}m · ALAZBULL Boost +${sponsorBonus} OLI)`
                  : `${this.stuntJumpRampLabel} (${jumpDist}m)`;
              this.callbacks.onStuntBonus?.('jump', labelText, reward);
            }
          }
        }
      } else {
        v.altitude = rampSurfaceY;
      }

      // High-Speed Cornering Drift Bonus
      if (!this.activeStuntJump && (v.altitude ?? 0) < 0.25 && this.currentCityId === 'olipli') {
        if (Math.abs(v.speed) > 19.5 && steer !== 0) {
          this.driftTimer += dt;
          if (this.driftTimer >= 1.65 && this.driftCooldown <= 0) {
            const reward = Math.min(18, 6 + Math.floor((Math.abs(v.speed) - 18) * 0.35));
            this.driftTimer = 0;
            this.driftCooldown = 7.5;
            soundEngine.playCash();
            this.callbacks.onStuntBonus?.('drift', `Yüksek Hızlı Drift (${Math.round(Math.abs(v.speed) * 3.1)} km/s)`, reward);
          }
        } else {
          this.driftTimer = Math.max(0, this.driftTimer - dt * 2.2);
        }
      }

      const terrainH = this.currentCityId === 'olipli' ? getTerrainHeightAt(v.x, v.z) : 0;
      const targetPitch = this.activeStuntJump
        ? THREE.MathUtils.clamp((v.verticalVel ?? 0) * 0.028, -0.28, 0.34)
        : onRampAngle;
      v.visual.group.position.set(v.x, terrainH + Math.max(0, v.altitude ?? 0), v.z);
      v.visual.group.rotation.y = v.heading;
      v.visual.group.rotation.x = THREE.MathUtils.damp(v.visual.group.rotation.x, targetPitch, 10, dt);
    }

    // Spin wheels
    const wheelSpin = (v.speed * dt) / 0.42;
    for (const w of v.visual.wheels) {
      w.rotation.x -= wheelSpin;
    }

    // Headlights, High/Low Beams, Fog Lamps, Brake/Reverse Lights, Turn Signals & Wipers
    const isHighBeam = this.beamMode === 'high';
    const hlIntensity = this.headlightsOn ? (isHighBeam ? 28 : 18) : 0;
    v.visual.headlights.emissiveIntensity = this.headlightsOn ? (isHighBeam ? 2.5 : 1.7) : 0.25;
    v.visual.taillights.emissiveIntensity = braking ? 2.5 : this.headlightsOn ? 1.1 : 0.25;
    if (v.visual.reverseMat) {
      v.visual.reverseMat.emissiveIntensity = v.speed < -0.5 ? 2.4 : 0.08;
    }
    if (v.visual.fogMat) {
      v.visual.fogMat.emissiveIntensity = this.fogLightsOn ? 2.2 : 0.08;
    }
    if (this.leftSignalOn || this.rightSignalOn || this.hazardOn) {
      this.blinkerSoundAccum += dt;
      if (this.blinkerSoundAccum >= 0.42) {
        this.blinkerSoundAccum = 0;
        this.blinkerBlinkState = !this.blinkerBlinkState;
        soundEngine.playBlinkerTick(this.blinkerBlinkState);
      }
    } else {
      this.blinkerSoundAccum = 0;
      this.blinkerBlinkState = false;
    }
    if (v.visual.leftSignalMat) {
      v.visual.leftSignalMat.emissiveIntensity =
        (this.leftSignalOn || this.hazardOn) && this.blinkerBlinkState ? 2.6 : 0.1;
    }
    if (v.visual.rightSignalMat) {
      v.visual.rightSignalMat.emissiveIntensity =
        (this.rightSignalOn || this.hazardOn) && this.blinkerBlinkState ? 2.6 : 0.1;
    }
    if (v.visual.wipers && v.visual.wipers.length > 0) {
      if (this.wipersOn || this.weather === 'rainy' || this.tornadoActive) {
        this.wiperPhase += dt * 7.5;
        const wipeAng = Math.sin(this.wiperPhase) * 0.52;
        for (const w of v.visual.wipers) {
          w.rotation.z = wipeAng;
        }
      } else {
        for (const w of v.visual.wipers) {
          w.rotation.z = THREE.MathUtils.damp(w.rotation.z, 0, 8, dt);
        }
      }
    }

    this.headSpotL.intensity = hlIntensity;
    this.headSpotR.intensity = hlIntensity;
    if (this.headlightsOn) {
      const fx = -Math.sin(v.heading);
      const fz = -Math.cos(v.heading);
      const rx = Math.cos(v.heading) * 0.7;
      const rz = -Math.sin(v.heading) * 0.7;
      const beamRange = isHighBeam ? 42 : 26;
      this.headSpotL.position.set(v.x + fx * 2 - rx, 1.0, v.z + fz * 2 - rz);
      this.headSpotL.target.position.set(v.x + fx * beamRange - rx, 0.2, v.z + fz * beamRange - rz);
      this.headSpotR.position.set(v.x + fx * 2 + rx, 1.0, v.z + fz * 2 + rz);
      this.headSpotR.target.position.set(v.x + fx * beamRange + rx, 0.2, v.z + fz * beamRange + rz);
    }

    // Player vehicle siren lightbars / strobes when [J] siren is active
    if (this.playerSirenOn) {
      const redOn = Math.sin(this.sirenFlashTimer * 1.2) > 0;
      if (v.visual.sirenRed) v.visual.sirenRed.emissiveIntensity = redOn ? 3.2 : 0.15;
      if (v.visual.sirenBlue) v.visual.sirenBlue.emissiveIntensity = redOn ? 0.15 : 3.2;
      if (!v.visual.sirenRed) {
        v.visual.headlights.emissiveIntensity = redOn ? 2.2 : 0.4;
      }
    } else if (v.visual.sirenRed && v.visual.sirenBlue) {
      v.visual.sirenRed.emissiveIntensity = 0.25;
      v.visual.sirenBlue.emissiveIntensity = 0.25;
    }

    if (!this.isDragging && Math.abs(v.speed) > 2) {
      let diff = v.heading - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(1, dt * 3.2);
    }

    const sirenActive =
      !this.memorialActive &&
      (this.playerSirenOn || (this.wantedLevel > 0 && this.currentCityId === 'olipli'));
    soundEngine.update(
      dt,
      true,
      v.speed,
      false,
      this.weather === 'rainy' || this.tornadoActive,
      false,
      sirenActive,
      this.radioStation,
      this.concertActive,
      this.protestActive,
      this.memorialActive,
      this.tornadoSirenOn,
      this.fighterJetsActive,
      this.crashAlarmTimer > 0,
      v.type,
      this.mountainWindStrength
    );
  }

  private getTrafficPeriod(hour: number): TrafficPeriodId {
    if (hour >= 7.0 && hour < 9.5) return 'morning_rush';
    if (hour >= 9.5 && hour < 17.0) return 'day_normal';
    if (hour >= 17.0 && hour < 19.5) return 'evening_rush';
    return 'night_calm';
  }

  private getDynamicTrafficProfile(hour: number) {
    const period = this.getTrafficPeriod(hour);
    // Gaussian peaks at morning rush (07:00-09:30) and evening rush (17:00-19:30)
    const morningRush = Math.exp(-Math.pow((hour - 8.1) / 1.45, 2));
    const eveningRush = Math.exp(-Math.pow((hour - 18.1) / 1.55, 2));
    const dayArc = hour >= 5.5 && hour <= 21.5 ? Math.sin(((hour - 5.5) / 16) * Math.PI) : 0;
    const dayBase = Math.max(0, dayArc) * 0.34;
    const periodBoost = period === 'morning_rush' || period === 'evening_rush' ? 0.25 : 0;
    const density = THREE.MathUtils.clamp(
      0.14 + dayBase + Math.max(morningRush, eveningRush) * 0.56 + periodBoost,
      0.14,
      1.0
    );

    const targetCount = Math.round(14 + density * 50); // 14..64 active civilian traffic vehicles
    const spawnInterval = Math.max(0.2, 2.2 - density * 1.98); // ~0.22s rush hour vs ~1.92s night
    const despawnInterval = 0.65;
    const speedMultiplier =
      period === 'morning_rush' || period === 'evening_rush' || density >= 0.72
        ? 0.84
        : period === 'night_calm' || density <= 0.25
        ? 1.14
        : 1.0;
    const label: 'Sakin' | 'Normal' | 'Yoğun Saat' =
      period === 'morning_rush' || period === 'evening_rush' || density >= 0.72
        ? 'Yoğun Saat'
        : period === 'day_normal' || density >= 0.36
        ? 'Normal'
        : 'Sakin';

    return { period, density, targetCount, spawnInterval, despawnInterval, speedMultiplier, label };
  }

  private spawnTrafficFromPool(px: number, pz: number, hour: number): boolean {
    const isMorningSchoolRush = hour >= 6.8 && hour <= 9.4;
    let candidate: DrivableVehicle | null = null;

    if (isMorningSchoolRush) {
      for (const tv of this.world.vehicles) {
        if (tv.isTraffic && !tv.isPolice && !tv.active && (tv.type === 'school_bus' || tv.type === 'staff_shuttle' || tv.type === 'aloto_bus')) {
          candidate = tv;
          break;
        }
      }
    }
    if (!candidate) {
      for (const tv of this.world.vehicles) {
        if (tv.isTraffic && !tv.isPolice && !tv.active) {
          candidate = tv;
          break;
        }
      }
    }
    if (!candidate) return false;

    const avenues = [-240, -120, 0, 120, 240];
    // Pick an avenue & entry edge far from the player so vehicles enter naturally
    const startOffset = Math.floor(Math.random() * avenues.length);
    for (let attempt = 0; attempt < 6; attempt++) {
      const axis: 'x' | 'z' = (attempt + Math.floor(Math.random() * 2)) % 2 === 0 ? 'x' : 'z';
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const roadCoord = avenues[(startOffset + attempt) % avenues.length];
      const laneOffset = dir === 1 ? 4.2 : -4.2;
      const laneCoord = axis === 'x' ? roadCoord + laneOffset : roadCoord - laneOffset;
      const entryEdge = dir === 1 ? -365 : 365;
      const sx = axis === 'x' ? entryEdge : laneCoord;
      const sz = axis === 'z' ? entryEdge : laneCoord;

      if (Math.hypot(sx - px, sz - pz) < 75) continue;

      let blocked = false;
      for (const other of this.world.vehicles) {
        if (!other.active) continue;
        if (Math.hypot(other.x - sx, other.z - sz) < 16) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      candidate.trafficAxis = axis;
      candidate.trafficDir = dir;
      candidate.laneCoord = laneCoord;
      candidate.x = sx;
      candidate.z = sz;
      candidate.heading =
        axis === 'z'
          ? dir === 1
            ? Math.PI
            : 0
          : dir === 1
          ? -Math.PI / 2
          : Math.PI / 2;
      candidate.stopTimer = 0;
      candidate.active = true;
      candidate.visual.group.position.set(sx, 0, sz);
      candidate.visual.group.rotation.y = candidate.heading;
      candidate.visual.group.visible = true;
      return true;
    }
    return false;
  }

  private retireExcessTraffic(px: number, pz: number): boolean {
    let best: DrivableVehicle | null = null;
    let bestScore = -1;
    for (const tv of this.world.vehicles) {
      if (!tv.isTraffic || tv.isPolice || !tv.active) continue;
      const dist = Math.hypot(tv.x - px, tv.z - pz);
      const nearEdge = Math.max(Math.abs(tv.x), Math.abs(tv.z)) > 310 ? 120 : 0;
      const score = dist + nearEdge;
      if (dist > 95 && score > bestScore) {
        bestScore = score;
        best = tv;
      }
    }
    if (!best) return false;
    best.active = false;
    best.visual.group.visible = false;
    return true;
  }

  private updateTrafficAndPeds(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    const isNight = this.timeOfDay >= 19 || this.timeOfDay <= 6;

    const weatherMod = computeWeatherTrafficMod(this.weather);
    const trafficProfile = this.getDynamicTrafficProfile(this.timeOfDay);
    const effectiveTargetCount = Math.max(10, Math.round(trafficProfile.targetCount * weatherMod.densityFactor));
    this.trafficDensityLabel = trafficProfile.label;
    this.trafficPeriod = trafficProfile.period;

    let currentTrafficActive = 0;
    for (const tv of this.world.vehicles) {
      if (tv.isTraffic && !tv.isPolice && tv.active) {
        currentTrafficActive++;
      }
    }

    // Dynamic Traffic Spawner & Despawner adjusted by active real/game clock & weather
    if (currentTrafficActive < effectiveTargetCount) {
      this.trafficSpawnTimer += dt;
      if (this.trafficSpawnTimer >= trafficProfile.spawnInterval) {
        this.trafficSpawnTimer = 0;
        if (this.spawnTrafficFromPool(px, pz, this.timeOfDay)) {
          currentTrafficActive++;
        }
      }
    } else if (currentTrafficActive > effectiveTargetCount) {
      this.trafficDespawnTimer += dt;
      if (this.trafficDespawnTimer >= trafficProfile.despawnInterval) {
        this.trafficDespawnTimer = 0;
        if (this.retireExcessTraffic(px, pz)) {
          currentTrafficActive--;
        }
      }
    }
    this.activeTrafficCount = currentTrafficActive;

    if (!this.menuPreviewMode && trafficProfile.period !== this.lastTrafficPeriod) {
      this.lastTrafficPeriod = trafficProfile.period;
      this.callbacks.onTrafficPeriodChanged?.({
        period: trafficProfile.period,
        label: trafficProfile.label,
        hour: this.timeOfDay,
        realTimeSynced: this.realTimeClockSync,
        activeTrafficCount: currentTrafficActive,
        targetCount: trafficProfile.targetCount,
      });
    }

    this.crimeCooldown = Math.max(0, this.crimeCooldown - dt);
    this.sirenFlashTimer += dt * 10;

    // SOLLA Restricted Zone check (skip when already inside SOLLA room)
    if (!this.inInterior && this.currentCityId === 'olipli' && Math.hypot(px - -300, pz - -300) < 42) {
      this.addWanted('SOLLA Yasak Bölge İhlali', 2);
    }

    let nearestPoliceDist = 9999;
    let activePoliceIndex = 0;
    const maxPursuers = this.wantedLevel > 0 ? Math.min(5, this.wantedLevel + 1) : 0;
    let pursuingCount = 0;

    // Unmanned crashing or wrecked aircraft updates (e.g. after player parachute eject!)
    for (const av of this.world.vehicles) {
      if (av === this.activeVehicle || !av.active) continue;
      if (av.crashing) {
        av.verticalVel = (av.verticalVel ?? -6) - 22 * dt;
        av.altitude = (av.altitude ?? 10) + av.verticalVel * dt;
        av.heading += (av.crashSpinDir ?? 1) * 2.8 * dt;
        av.x = THREE.MathUtils.clamp(av.x - Math.sin(av.heading) * 22 * dt, -455, 1320);
        av.z = THREE.MathUtils.clamp(av.z - Math.cos(av.heading) * 22 * dt, -468, 920);
        av.visual.group.position.set(av.x, Math.max(0.25, av.altitude), av.z);
        av.visual.group.rotation.y = av.heading;
        av.visual.group.rotation.x = -0.62;
        av.visual.group.rotation.z += (av.crashSpinDir ?? 1) * 4.5 * dt;
        if (Math.random() < 0.45) {
          this.spawnCrashSmokeOrFire(av.x, Math.max(0.6, av.altitude) + 1.2, av.z, 1, false);
        }
        if (av.altitude <= 0.25) {
          this.completeAircraftExplosion(av, getDistrictName(av.x, av.z));
        }
      } else if (av.crashedWreck) {
        av.wreckTimer = (av.wreckTimer ?? 0) - dt;
        if (Math.random() < 0.18) {
          this.spawnCrashSmokeOrFire(av.x, 1.2, av.z, 1, false);
        }
        if (av.wreckTimer <= 0) {
          av.crashedWreck = false;
          av.pitch = 0;
          av.roll = 0;
          av.altitude = 0;
          av.fuel = 100;
          if (av.type === 'airplane') {
            av.x = 482;
            av.z = 130;
            av.heading = 0;
          } else if (av.type === 'helicopter') {
            av.x = 256;
            av.z = 398;
            av.heading = Math.PI;
          } else if (av.type === 'space_rocket') {
            av.x = 565;
            av.z = -150;
            av.altitude = 1.0;
            av.heading = -Math.PI / 2;
            if (av.visual.rocketPlume) av.visual.rocketPlume.visible = false;
          }
          av.visual.group.position.set(av.x, av.altitude ?? 0, av.z);
          av.visual.group.rotation.set(0, av.heading, 0);
        }
      }
    }

    // Traffic & OlipPolice & 911 Emergency Dispatch AI
    for (const tv of this.world.vehicles) {
      if (!tv.isTraffic || !tv.active) continue;

      if (tv.type === 'helicopter' || tv.type === 'airplane') {
        if (tv.visual.mainRotor) tv.visual.mainRotor.rotation.y += dt * 16;
        if (tv.visual.tailRotor) tv.visual.tailRotor.rotation.x += dt * 16;
        continue;
      }

      // 911 Crash Emergency Dispatch: Fire trucks & Ambulances rush with flashing sirens to the crash site!
      const isEmergencyUnit = tv.type === 'olip_fire' || tv.type === 'olip_ambulance';
      if (isEmergencyUnit && this.crashAlarmTimer > 0 && !this.memorialActive && !this.inInterior) {
        const redOn = Math.sin(this.sirenFlashTimer * 1.3) > 0;
        if (tv.visual.sirenRed) tv.visual.sirenRed.emissiveIntensity = redOn ? 2.8 : 0.15;
        if (tv.visual.sirenBlue) tv.visual.sirenBlue.emissiveIntensity = redOn ? 0.15 : 2.8;
        const dxC = this.crashSiteX - tv.x;
        const dzC = this.crashSiteZ - tv.z;
        const distC = Math.hypot(dxC, dzC);
        if (distC > 14) {
          const targetH = Math.atan2(-dxC, -dzC);
          let diff = targetH - tv.heading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          tv.heading += diff * Math.min(1, dt * 4);
          const rushSpeed = 24;
          const [nx, nz] = this.resolveCollision(
            tv.x - Math.sin(tv.heading) * rushSpeed * dt,
            tv.z - Math.cos(tv.heading) * rushSpeed * dt,
            2.3
          );
          if (Math.hypot(nx - tv.x, nz - tv.z) < 0.05) tv.heading += dt * 2.5;
          tv.x = nx;
          tv.z = nz;
          for (const w of tv.visual.wheels) w.rotation.x -= (rushSpeed * dt) / 0.42;
        }
        tv.visual.group.position.set(tv.x, 0, tv.z);
        tv.visual.group.rotation.y = tv.heading;
        continue;
      } else if (isEmergencyUnit) {
        if (tv.visual.sirenRed) tv.visual.sirenRed.emissiveIntensity = 0.25;
        if (tv.visual.sirenBlue) tv.visual.sirenBlue.emissiveIntensity = 0.25;
      }

      tv.visual.headlights.emissiveIntensity =
        isNight || weatherMod.headlightNeeded || (tv.isPolice && this.wantedLevel > 0) ? 1.55 : 0.25;
      if (tv.visual.fogMat) {
        tv.visual.fogMat.emissiveIntensity = this.weather === 'foggy' ? 1.8 : 0.08;
      }
      if (tv.visual.wipers && tv.visual.wipers.length > 0) {
        const wAng = weatherMod.wiperNeeded ? Math.sin(this.simElapsed * 7.2 + tv.x * 0.2) * 0.45 : 0;
        for (const wp of tv.visual.wipers) wp.rotation.z = wAng;
      }

      // During 7 Mart Anma Günü (21:15): all traffic stops safely in silence!
      if (this.memorialActive) {
        if (tv.isPolice) {
          if (tv.visual.sirenRed) tv.visual.sirenRed.emissiveIntensity = 0.25;
          if (tv.visual.sirenBlue) tv.visual.sirenBlue.emissiveIntensity = 0.25;
        }
        tv.visual.group.position.set(tv.x, 0, tv.z);
        tv.visual.group.rotation.y = tv.heading;
        continue;
      }

      // OlipPolice Pursuit Mode
      if (tv.isPolice && this.wantedLevel > 0 && this.currentCityId === 'olipli' && !this.isFlying && activePoliceIndex < maxPursuers) {
        activePoliceIndex++;
        pursuingCount++;

        // Flash red & blue lightbars
        const redOn = Math.sin(this.sirenFlashTimer + activePoliceIndex) > 0;
        if (tv.visual.sirenRed) tv.visual.sirenRed.emissiveIntensity = redOn ? 2.8 : 0.15;
        if (tv.visual.sirenBlue) tv.visual.sirenBlue.emissiveIntensity = redOn ? 0.15 : 2.8;

        const dx = px - tv.x;
        const dz = pz - tv.z;
        const dist = Math.hypot(dx, dz);
        if (dist < nearestPoliceDist) nearestPoliceDist = dist;

        const pairedCop = this.world.policeOfficers.find((c) => c.pairedVehicle === tv);
        if (pairedCop && pairedCop.behaviorState === 'walk' && !pairedCop.isDead) {
          tv.visual.group.position.set(tv.x, 0, tv.z);
          tv.visual.group.rotation.y = tv.heading;
          continue;
        }

        const targetHeading = Math.atan2(-dx, -dz);
        let diff = targetHeading - tv.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        tv.heading += diff * Math.min(1, dt * 4.5);

        const chaseSpeed = dist > 8 ? 22 + this.wantedLevel * 3.2 : dist > 5.2 ? 12 : 0;
        if (chaseSpeed > 0) {
          const stepX = -Math.sin(tv.heading) * chaseSpeed * dt;
          const stepZ = -Math.cos(tv.heading) * chaseSpeed * dt;
          const [nx, nz] = this.resolveCollision(tv.x + stepX, tv.z + stepZ, 2.3);
          if (Math.hypot(nx - (tv.x + stepX), nz - (tv.z + stepZ)) > 0.08) {
            tv.heading += Math.PI * 0.35 * dt * 8;
          }
          tv.x = nx;
          tv.z = nz;
          for (const w of tv.visual.wheels) {
            w.rotation.x -= (chaseSpeed * dt) / 0.42;
          }
        }

        tv.visual.group.position.set(tv.x, 0, tv.z);
        tv.visual.group.rotation.y = tv.heading;
        continue;
      }

      if (tv.isPolice) {
        if (tv.visual.sirenRed) tv.visual.sirenRed.emissiveIntensity = 0.25;
        if (tv.visual.sirenBlue) tv.visual.sirenBlue.emissiveIntensity = 0.25;
      }

      // Obey multi-phase traffic signals + crosswalk buttons + pedestrians + same-lane safe headway
      const stopForSignalAxis =
        (tv.trafficAxis === 'z' && !this.signalSnap.nsGreen) ||
        (tv.trafficAxis === 'x' && !this.signalSnap.ewGreen);
      const axisPos = tv.trafficAxis === 'x' ? tv.x : tv.z;
      const crossCoordMod = Math.abs(axisPos) % 120;
      const nearRedStopLine =
        stopForSignalAxis &&
        Math.abs(axisPos) <= 256 &&
        Math.abs(crossCoordMod - 12.2) < 2.6 &&
        // Exclude roundabout intersections (±240, ±240)
        !(Math.abs(Math.abs(tv.x) - 240) < 16 && Math.abs(Math.abs(tv.z) - 240) < 16);

      const nearActiveCrosswalkBtn = this.world.trafficInfra.crosswalkButtons.some(
        (cb) => cb.activeTimer > 0 && Math.hypot(tv.x - cb.x, tv.z - cb.z) < 15.5
      );

      // Same-lane vehicle headway (prevent NPCs overlapping each other!)
      const fx = tv.trafficAxis === 'x' ? tv.trafficDir : 0;
      const fz = tv.trafficAxis === 'z' ? tv.trafficDir : 0;
      let leadVehicleClose = false;
      const minHeadway = 10.5 * weatherMod.headwayFactor;
      for (const other of this.world.vehicles) {
        if (other === tv || !other.active) continue;
        const odx = other.x - tv.x;
        const odz = other.z - tv.z;
        const fwd = odx * fx + odz * fz;
        if (fwd > 0.5 && fwd < minHeadway) {
          const lat = Math.abs(odx * fz - odz * fx);
          if (lat < 2.6) {
            leadVehicleClose = true;
            break;
          }
        }
      }

      const distPlayer = Math.hypot(tv.x - px, tv.z - pz);
      const shouldYield = distPlayer < 9 || nearRedStopLine || nearActiveCrosswalkBtn || leadVehicleClose;
      if (shouldYield) {
        tv.stopTimer = Math.max(tv.stopTimer, 0.35);
        tv.visual.taillights.emissiveIntensity = 2.4;
        if (distPlayer < 9 && !this.menuPreviewMode && !this.inInterior && this.honkCooldown <= 0) {
          this.honkCooldown = 2.8 + Math.random() * 2.2;
          soundEngine.playTrafficHorn();
        }
      } else {
        tv.stopTimer = Math.max(0, tv.stopTimer - dt);
        tv.visual.taillights.emissiveIntensity = isNight || weatherMod.headlightNeeded ? 1.0 : 0.25;
      }

      if (tv.stopTimer <= 0) {
        const effSpeed = tv.speed * trafficProfile.speedMultiplier * weatherMod.speedFactor;
        const isRegTraffic = tv.id.startsWith('reg_traffic_');
        if (tv.trafficAxis === 'x') {
          tv.x += tv.trafficDir * effSpeed * dt;
          if (isRegTraffic) {
            if (tv.x > 1075 || tv.x < 945) tv.x = tv.x > 1075 ? 945 : 1075;
          } else if (tv.x > 425 || tv.x < -425) {
            if (!tv.isPolice && currentTrafficActive > effectiveTargetCount) {
              tv.active = false;
              tv.visual.group.visible = false;
              currentTrafficActive--;
              continue;
            }
            tv.x = tv.x > 425 ? -425 : 425;
          }
          tv.heading = tv.trafficDir === 1 ? -Math.PI / 2 : Math.PI / 2;
        } else {
          tv.z += tv.trafficDir * effSpeed * dt;
          if (isRegTraffic) {
            if (tv.z > 135 || tv.z < -135) tv.z = tv.z > 135 ? -135 : 135;
          } else if (tv.z > 425 || tv.z < -425) {
            if (!tv.isPolice && currentTrafficActive > effectiveTargetCount) {
              tv.active = false;
              tv.visual.group.visible = false;
              currentTrafficActive--;
              continue;
            }
            tv.z = tv.z > 425 ? -425 : 425;
          }
          tv.heading = tv.trafficDir === 1 ? Math.PI : 0;
        }

        // Smooth roundabout deflection around (±240, ±240) islands & blinker indication
        let rounding = false;
        for (const rc of this.world.trafficInfra.roundaboutCenters) {
          const rx = tv.x - rc.x;
          const rz = tv.z - rc.z;
          const rDist = Math.hypot(rx, rz);
          if (rDist < 8.4 && rDist > 0.1) {
            const push = (8.4 - rDist) * 0.95;
            tv.x += (rx / rDist) * push;
            tv.z += (rz / rDist) * push;
            rounding = true;
          }
        }
        if (tv.visual.rightSignalMat) {
          tv.visual.rightSignalMat.emissiveIntensity =
            rounding && Math.sin(this.simElapsed * 10) > 0 ? 2.4 : 0.1;
        }
        for (const w of tv.visual.wheels) {
          w.rotation.x -= (effSpeed * dt) / 0.42;
        }
      }

      tv.visual.group.position.set(tv.x, 0, tv.z);
      tv.visual.group.rotation.y = tv.heading;
    }

    this.honkCooldown = Math.max(0, this.honkCooldown - dt);
    this.activeTrafficCount = currentTrafficActive;
    this.policePursuingCount = pursuingCount;

    // Dismountable Police Officers ("Polisler arabalarından çıkabilsin")
    const playerSpeedKmhNow = this.activeVehicle ? Math.abs(this.activeVehicle.speed) * 3.1 : 0;
    for (const cop of this.world.policeOfficers) {
      if (cop.isDead) {
        cop.deathTimer = (cop.deathTimer ?? 0) - dt;
        if (cop.deathTimer <= 0) {
          cop.isDead = false;
          cop.hp = 100;
          cop.visual.group.rotation.x = 0;
          cop.behaviorState = 'drive';
          cop.visual.group.visible = false;
        }
        continue;
      }
      const pv = cop.pairedVehicle;
      if (!pv) continue;
      const distCarToPlayer = Math.hypot(pv.x - px, pv.z - pz);
      const shouldDismount =
        !this.memorialActive &&
        this.wantedLevel > 0 &&
        !this.inInterior &&
        !this.isFlying &&
        this.currentCityId === 'olipli' &&
        distCarToPlayer < 26 &&
        playerSpeedKmhNow < 22;

      if (shouldDismount && cop.behaviorState === 'drive') {
        cop.behaviorState = 'walk';
        cop.x = pv.x + Math.cos(pv.heading) * 2.2;
        cop.z = pv.z - Math.sin(pv.heading) * 2.2;
        cop.visual.group.visible = true;
        soundEngine.speakNpcVoice('OlipPolice! Dur ve ellerini kaldır!', cop.profile.role);
      } else if ((!shouldDismount || distCarToPlayer > 42 || this.wantedLevel === 0) && cop.behaviorState !== 'drive') {
        cop.behaviorState = 'drive';
        cop.visual.group.visible = false;
      }

      if (cop.behaviorState === 'walk') {
        const dx = px - cop.x;
        const dz = pz - cop.z;
        const dCop = Math.hypot(dx, dz);
        if (dCop < nearestPoliceDist) nearestPoliceDist = dCop;
        cop.heading = Math.atan2(-dx, -dz);
        if (dCop > 2.2) {
          const step = cop.speed * dt;
          const [nx, nz] = this.resolveCollision(cop.x + (dx / dCop) * step, cop.z + (dz / dCop) * step, 0.55);
          cop.x = nx;
          cop.z = nz;
          cop.walkPhase += dt * cop.speed * 3.6;
          const swing = Math.sin(cop.walkPhase) * 0.55;
          cop.visual.leftLeg.rotation.x = swing;
          cop.visual.rightLeg.rotation.x = -swing;
          cop.visual.leftArm.rotation.x = -swing * 0.6;
          cop.visual.rightArm.rotation.x = swing * 0.6;
        }
        cop.visual.group.position.set(cop.x, 0.08, cop.z);
        cop.visual.group.rotation.y = cop.heading;
      }
    }

    // Secluded / Interior Slow Wanted Decay + Wanted Escape & Busted Logic
    if (this.wantedLevel > 0 && !this.isFlying && this.currentCityId === 'olipli') {
      let minRoadDist = 999;
      for (const rc of ROAD_COORDS) {
        minRoadDist = Math.min(minRoadDist, Math.abs(px - rc), Math.abs(pz - rc));
      }
      const inSecludedArea = this.inInterior || (minRoadDist > 26 && nearestPoliceDist > 48);
      this.isHiding = inSecludedArea;

      if (inSecludedArea) {
        this.wantedDecayTimer += dt;
        if (this.wantedDecayTimer >= 12) {
          this.wantedDecayTimer = 0;
          this.wantedLevel = Math.max(0, this.wantedLevel - 1);
          if (this.wantedLevel === 0) {
            this.clearWanted();
            this.callbacks.onWantedCleared();
          } else {
            this.callbacks.onToast(`Saklanma başarılı: Aranma seviyesi ${this.wantedLevel} yıldıza düştü!`);
          }
        }
      } else {
        this.wantedDecayTimer = Math.max(0, this.wantedDecayTimer - dt * 0.5);
      }

      if (!this.inInterior) {
        const playerSpeedKmh = this.activeVehicle ? Math.abs(this.activeVehicle.speed) * 3.1 : 0;
        if (nearestPoliceDist < 6.8 && playerSpeedKmh < 12) {
          this.bustedTimer += dt;
          this.escapeTimer = 0;
          if (this.bustedTimer > 2.2) {
            const level = this.wantedLevel;
            const reason = this.wantedReason || 'Trafik ve Asayiş İhlali';
            this.sendToPrison(level, reason);
          }
        } else {
          this.bustedTimer = Math.max(0, this.bustedTimer - dt * 1.5);
          if (nearestPoliceDist > 85) {
            this.escapeTimer += dt;
            if (this.escapeTimer >= 10) {
              this.clearWanted();
              this.callbacks.onWantedCleared();
            }
          } else {
            this.escapeTimer = Math.max(0, this.escapeTimer - dt * 0.6);
          }
        }
      }
    } else {
      this.isHiding = false;
      this.wantedDecayTimer = 0;
      this.escapeTimer = 0;
      this.bustedTimer = 0;
    }

    // Pedestrian NPCs (normal citizens, Divas using phones/shopping, Kekos in crews/cars, Hostile Kekos, Respawn)
    for (const ped of this.world.pedestrians) {
      if (ped.isDead) {
        ped.deathTimer = (ped.deathTimer ?? 0) - dt;
        if (ped.deathTimer <= 0) {
          ped.isDead = false;
          ped.hp = 100;
          ped.x = ped.spawnX ?? ped.x;
          ped.z = ped.spawnZ ?? ped.z;
          ped.visual.group.rotation.x = 0;
          ped.visual.group.position.set(ped.x, 0.08, ped.z);
        }
        continue;
      }

      if (this.memorialActive) {
        if (ped.behaviorState === 'drive') {
          ped.visual.group.visible = false;
          continue;
        }
        ped.visual.group.visible = true;
        ped.visual.leftLeg.rotation.x = THREE.MathUtils.damp(ped.visual.leftLeg.rotation.x, 0, 8, dt);
        ped.visual.rightLeg.rotation.x = THREE.MathUtils.damp(ped.visual.rightLeg.rotation.x, 0, 8, dt);
        ped.visual.leftArm.rotation.x = THREE.MathUtils.damp(ped.visual.leftArm.rotation.x, 0, 8, dt);
        ped.visual.rightArm.rotation.x = THREE.MathUtils.damp(ped.visual.rightArm.rotation.x, 0, 8, dt);
        ped.visual.group.position.set(ped.x, 0.08, ped.z);
        ped.visual.group.rotation.y = ped.heading;
        continue;
      }

      // Hostile Keko pursuit & melee attack (Divas NEVER retaliate)
      if (ped.archetype === 'keko' && (ped.hostileTimer ?? 0) > 0) {
        ped.hostileTimer = Math.max(0, (ped.hostileTimer ?? 0) - dt);
        ped.attackCooldown = Math.max(0, (ped.attackCooldown ?? 0) - dt);
        if (!this.inInterior && !this.isFlying) {
          const dx = px - ped.x;
          const dz = pz - ped.z;
          const d = Math.hypot(dx, dz);
          ped.heading = Math.atan2(-dx, -dz);
          if (d > 1.75) {
            const runSpeed = 4.9;
            const [nx, nz] = this.resolveCollision(ped.x + (dx / d) * runSpeed * dt, ped.z + (dz / d) * runSpeed * dt, 0.5);
            ped.x = nx;
            ped.z = nz;
            ped.walkPhase += dt * runSpeed * 3.8;
            const swing = Math.sin(ped.walkPhase) * 0.68;
            ped.visual.leftLeg.rotation.x = swing;
            ped.visual.rightLeg.rotation.x = -swing;
            ped.visual.leftArm.rotation.x = -swing * 0.8;
            ped.visual.rightArm.rotation.x = -0.9 + swing * 0.5;
          } else if (ped.attackCooldown <= 0 && !this.activeVehicle) {
            ped.attackCooldown = 1.35;
            ped.visual.rightArm.rotation.x = -1.6;
            soundEngine.playHitImpact();
            this.callbacks.onPlayerDamaged?.(12, `${ped.profile.name} saldırısı`);
          }
          ped.visual.group.position.set(ped.x, 0.08, ped.z);
          ped.visual.group.rotation.y = ped.heading;
          continue;
        }
      }

      // Diva & Keko state machines
      if (ped.archetype === 'diva' || ped.archetype === 'keko') {
        ped.stateTimer = (ped.stateTimer ?? 3) - dt;
        if (ped.stateTimer <= 0) {
          if (ped.archetype === 'diva') {
            const roll = Math.random();
            ped.behaviorState = roll < 0.48 ? 'walk' : roll < 0.78 ? 'phone' : 'chat';
            ped.stateTimer = ped.behaviorState === 'walk' ? 4.5 + Math.random() * 4 : 3.2 + Math.random() * 2.5;
          } else {
            // Keko state machine including hopping into paired car if not player-driven
            const car = ped.pairedVehicle;
            if (car && car !== this.activeVehicle && ped.behaviorState !== 'drive' && Math.random() < 0.45) {
              ped.behaviorState = 'drive';
              ped.stateTimer = 8 + Math.random() * 5;
              ped.visual.group.visible = false;
            } else if (ped.behaviorState === 'drive' && car && car !== this.activeVehicle) {
              ped.behaviorState = 'chat';
              ped.stateTimer = 4.5 + Math.random() * 3;
              ped.x = car.x + 2.2;
              ped.z = car.z + 2.2;
              ped.visual.group.visible = true;
            } else {
              ped.behaviorState = Math.random() < 0.58 ? 'walk' : 'chat';
              ped.stateTimer = 4 + Math.random() * 4;
            }
          }
        }

        // Handle Keko driving paired car
        if (ped.behaviorState === 'drive' && ped.pairedVehicle && ped.pairedVehicle !== this.activeVehicle) {
          const car = ped.pairedVehicle;
          const driveSpeed = 13.5;
          if (car.trafficAxis === 'x') {
            car.x += car.trafficDir * driveSpeed * dt;
            if (car.x > 340 || car.x < -340) car.trafficDir = (car.trafficDir * -1) as 1 | -1;
            car.heading = car.trafficDir === 1 ? -Math.PI / 2 : Math.PI / 2;
          } else {
            car.z += car.trafficDir * driveSpeed * dt;
            if (car.z > 340 || car.z < -340) car.trafficDir = (car.trafficDir * -1) as 1 | -1;
            car.heading = car.trafficDir === 1 ? Math.PI : 0;
          }
          car.visual.group.position.set(car.x, 0, car.z);
          car.visual.group.rotation.y = car.heading;
          for (const w of car.visual.wheels) w.rotation.x -= (driveSpeed * dt) / 0.42;
          ped.x = car.x;
          ped.z = car.z;
          continue;
        }

        if (ped.behaviorState === 'phone' || ped.behaviorState === 'chat') {
          ped.visual.leftLeg.rotation.x = THREE.MathUtils.damp(ped.visual.leftLeg.rotation.x, 0, 8, dt);
          ped.visual.rightLeg.rotation.x = THREE.MathUtils.damp(ped.visual.rightLeg.rotation.x, 0, 8, dt);
          if (ped.behaviorState === 'phone') {
            ped.visual.rightArm.rotation.x = THREE.MathUtils.damp(ped.visual.rightArm.rotation.x, -1.15, 8, dt);
            ped.visual.leftArm.rotation.x = THREE.MathUtils.damp(ped.visual.leftArm.rotation.x, 0, 8, dt);
          } else {
            const talkWave = Math.sin(this.simElapsed * 5.2 + ped.walkPhase) * 0.28;
            ped.visual.rightArm.rotation.x = -0.55 + talkWave;
            ped.visual.leftArm.rotation.x = -0.35 - talkWave * 0.7;
          }
          ped.visual.group.position.set(ped.x, 0.08, ped.z);
          ped.visual.group.rotation.y = ped.heading;

          // Emit ambient street subtitle & voice when player is nearby
          if (
            !this.menuPreviewMode &&
            !this.inInterior &&
            this.ambientSubCooldown <= 0 &&
            Math.hypot(ped.x - px, ped.z - pz) < 15
          ) {
            this.activeSubtitle = `${ped.profile.name}: "${ped.profile.greeting}"`;
            this.subtitleTimer = 4.2;
            this.ambientSubCooldown = 11;
            soundEngine.speakNpcVoice(ped.profile.greeting, ped.profile.role);
          }
          continue;
        }
      }

      // Pedestrians obey intersection walk lights before stepping onto crosswalk asphalt
      const pedAxisPos = ped.axis === 'x' ? ped.x : ped.z;
      const pedNearCurb = Math.abs((Math.abs(pedAxisPos) % 120) - 10.6) < 1.3 && Math.abs(pedAxisPos) <= 255;
      const walkAllowed = ped.axis === 'x' ? this.signalSnap.pedEwWalk : this.signalSnap.pedNsWalk;
      if (pedNearCurb && !walkAllowed) {
        ped.visual.leftLeg.rotation.x = THREE.MathUtils.damp(ped.visual.leftLeg.rotation.x, 0, 10, dt);
        ped.visual.rightLeg.rotation.x = THREE.MathUtils.damp(ped.visual.rightLeg.rotation.x, 0, 10, dt);
        ped.visual.group.position.set(ped.x, 0.08, ped.z);
        ped.visual.group.rotation.y = ped.heading;
        continue;
      }

      if (ped.axis === 'x') {
        ped.x += ped.dir * ped.speed * dt;
        if (ped.x > 360 || ped.x < -360) ped.dir = (ped.dir * -1) as 1 | -1;
        ped.heading = ped.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      } else {
        ped.z += ped.dir * ped.speed * dt;
        if (ped.z > 360 || ped.z < -360) ped.dir = (ped.dir * -1) as 1 | -1;
        ped.heading = ped.dir === 1 ? Math.PI : 0;
      }

      ped.walkPhase += dt * ped.speed * 3.5;
      const swing = Math.sin(ped.walkPhase) * 0.55;
      ped.visual.leftLeg.rotation.x = swing;
      ped.visual.rightLeg.rotation.x = -swing;
      ped.visual.leftArm.rotation.x = -swing * 0.6;
      ped.visual.rightArm.rotation.x = swing * 0.6;
      ped.visual.group.position.set(ped.x, 0.08, ped.z);
      ped.visual.group.rotation.y = ped.heading;
    }
  }

  private updateFlight(dt: number) {
    if (!this.isFlying) return;
    this.flightProgress += dt / this.flightDuration;
    const p = Math.min(1, this.flightProgress);
    const plane = this.world.heroPlane;

    if (!this.flightReturnToOlipli) {
      // Takeoff from Oranboğa Runway (482, 0, 140) flying East toward Destination City (1150, 0, 0)
      const x = THREE.MathUtils.lerp(482, 1180, p);
      const z = THREE.MathUtils.lerp(140, -20, p);
      const altitude = Math.sin(p * Math.PI) * 95;
      plane.position.set(x, altitude, z);
      plane.rotation.y = -Math.PI / 2.2;
      plane.rotation.x = p < 0.45 ? 0.18 * (p / 0.45) : p > 0.65 ? -0.14 : 0;
    } else {
      // Return flight from Destination Airfield to Oranboğa Havalimanı
      const x = THREE.MathUtils.lerp(1180, 482, p);
      const z = THREE.MathUtils.lerp(-20, 140, p);
      const altitude = Math.sin(p * Math.PI) * 95;
      plane.position.set(x, altitude, z);
      plane.rotation.y = Math.PI / 2.2;
      plane.rotation.x = p < 0.45 ? 0.18 * (p / 0.45) : p > 0.65 ? -0.14 : 0;
    }

    _vec3A.set(plane.position.x - 28, plane.position.y + 12, plane.position.z + 32);
    this.camera.position.lerp(_vec3A, 1 - Math.exp(-5 * dt));
    this.camera.lookAt(plane.position.x, plane.position.y + 3, plane.position.z);

    soundEngine.update(dt, false, 60, false, this.weather === 'rainy', true);

    if (p >= 1) {
      this.isFlying = false;
      this.currentCityId = this.flightDestinationId || 'olipli';
      this.playerVisual.group.visible = true;
      if (this.currentCityId === 'olipli') {
        this.playerX = 294;
        this.playerZ = 0;
      } else {
        this.playerX = 1135;
        this.playerZ = 10;
      }
      this.playerVisual.group.position.set(this.playerX, 0.08, this.playerZ);
      const destCity = OLIPSTAN_CITIES.find((c) => c.id === this.currentCityId);
      this.callbacks.onToast(`${destCity?.name || 'Şehir'} havalimanına iniş yapıldı!`);
      this.flightDestinationId = null;
    }
  }

  private updateCamera(dt: number) {
    if (this.isFlying) return;

    if (this.menuPreviewMode) {
      const orbitAngle = this.simElapsed * 0.095;
      const radius = 195 + Math.sin(this.simElapsed * 0.06) * 45;
      const camX = Math.cos(orbitAngle) * radius;
      const camZ = Math.sin(orbitAngle) * radius;
      const camY = 58 + Math.sin(this.simElapsed * 0.12) * 18;
      _vec3A.set(camX, camY, camZ);
      this.camera.position.lerp(_vec3A, 1 - Math.exp(-2.5 * dt));
      _vec3B.set(
        Math.sin(orbitAngle * 0.5) * 40,
        14,
        -20 + Math.cos(orbitAngle * 0.5) * 35
      );
      this.camera.lookAt(_vec3B);
      return;
    }

    const targetX = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const isRocketVeh = this.activeVehicle?.type === 'space_rocket';
    const targetY = this.activeVehicle
      ? (this.activeVehicle.altitude ?? 0) + (isRocketVeh ? 15 : 1.5)
      : this.playerY + 1.55;
    const targetZ = this.activeVehicle ? this.activeVehicle.z : this.playerZ;

    // Speed-based FOV boost (with extra Turbo kick)
    const speedMag = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;
    const targetFov = 62 + Math.min(20, speedMag * 0.25 + (this.turboActive ? 4 : 0));
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    const shakeAmp = this.crashShakeTimer > 0 ? this.crashShakeTimer * 0.55 : 0;
    const shakeX = shakeAmp > 0 ? Math.sin(this.simElapsed * 52) * shakeAmp : 0;
    const shakeY = shakeAmp > 0 ? Math.cos(this.simElapsed * 44) * shakeAmp * 0.7 : 0;

    if (this.cameraMode === 'first') {
      const lookYaw = this.activeVehicle ? this.activeVehicle.heading : this.camYaw;
      this.camera.position.set(targetX + shakeX, targetY + (isRocketVeh ? 7.8 : this.activeVehicle ? 0.35 : 0.2) + shakeY, targetZ);
      _vec3B.set(
        targetX - Math.sin(lookYaw) * 20,
        targetY + (isRocketVeh ? 7.5 : 0) - Math.sin(this.camPitch - 0.1) * 14,
        targetZ - Math.cos(lookYaw) * 20
      );
      this.camera.lookAt(_vec3B);
    } else {
      const dist = this.inInterior
        ? 4.2
        : this.activeVehicle
        ? isRocketVeh
          ? 34.0
          : this.activeVehicle.type === 'airplane'
          ? 20.5
          : this.activeVehicle.type === 'helicopter'
          ? 16.5
          : this.activeVehicle.type === 'aloto_bus'
          ? 14.5
          : 9.8
        : this.isParachuting
        ? 9.5
        : 6.4;
      const horiz = Math.cos(this.camPitch) * dist;
      const vert = Math.sin(this.camPitch) * dist + (this.inInterior ? 1.15 : 1.8);

      const minCamY =
        this.isSwimmingAt(this.playerX, this.playerZ) && this.playerY < -0.85 && !this.activeVehicle
          ? -14.8
          : 1.2;
      _vec3A.set(
        targetX + Math.sin(this.camYaw) * horiz + shakeX,
        Math.max(minCamY, targetY + vert + shakeY),
        targetZ + Math.cos(this.camYaw) * horiz
      );

      if (this.inInterior) {
        _vec3A.x = THREE.MathUtils.clamp(_vec3A.x, -12.8, 12.8);
        _vec3A.y = THREE.MathUtils.clamp(_vec3A.y, 1.2, 6.2);
        _vec3A.z = THREE.MathUtils.clamp(_vec3A.z, 1189.2, 1210.8);
      }

      const alpha = 1 - Math.exp(-10 * dt);
      this.camera.position.lerp(_vec3A, alpha);
      _vec3B.set(targetX, targetY + 0.5, targetZ);
      this.camera.lookAt(_vec3B);
    }
  }

  private updateActivities(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;

    if (this.raceActive) {
      this.raceElapsedSec += dt;
      const cp = this.raceCheckpoints[this.raceCheckpointIndex];
      if (cp && Math.hypot(px - cp.x, pz - cp.z) < 12.5) {
        if (this.raceCheckpointIndex + 1 < this.raceCheckpoints.length) {
          this.raceCheckpointIndex++;
          const nextCp = this.raceCheckpoints[this.raceCheckpointIndex];
          this.world.raceBeaconMesh.position.set(nextCp.x, 0.1, nextCp.z);
          soundEngine.playMetroBeep();
          this.callbacks.onToast(`Kontrol Noktası ${this.raceCheckpointIndex}/${this.raceCheckpoints.length} geçildi!`);
        } else {
          const timeSec = this.raceElapsedSec;
          const isGold = timeSec <= 22.0;
          const isRecord = this.raceBestSec === null || timeSec < this.raceBestSec;
          if (isRecord) this.raceBestSec = timeSec;
          const rewardOli = isGold ? 100 : 55;
          this.raceActive = false;
          this.world.raceBeaconMesh.visible = false;
          soundEngine.playCash();
          this.callbacks.onRaceComplete(timeSec, isGold, isRecord, rewardOli);
        }
      }
    }

    if (this.taxiActive && this.taxiTargetX !== null && this.taxiTargetZ !== null) {
      if (this.activeVehicle?.type === 'taxi' && Math.hypot(px - this.taxiTargetX, pz - this.taxiTargetZ) < 13) {
        if (this.taxiStage === 'pickup') {
          const dropCandidates = LANDMARKS.filter(
            (b) =>
              b.category !== 'secret' &&
              b.id !== 'federal_prison' &&
              Math.hypot(b.entranceX - px, b.entranceZ - pz) > 130
          );
          const drop = dropCandidates[Math.floor(Math.random() * dropCandidates.length)] || LANDMARKS[6];
          const tripDist = Math.hypot(drop.entranceX - px, drop.entranceZ - pz);
          const fare = Math.min(75, Math.max(40, Math.round(30 + tripDist / 10)));
          this.taxiStage = 'dropoff';
          this.taxiTargetName = drop.name;
          this.taxiTargetX = drop.entranceX;
          this.taxiTargetZ = drop.entranceZ;
          this.taxiRewardOli = fare;
          this.world.taxiBeaconMesh.position.set(drop.entranceX, 0.1, drop.entranceZ);
          soundEngine.playMetroBeep();
          this.callbacks.onToast(`Yolcu bindi! Hedef: ${drop.name} (Ücret: +${fare} OLI)`);
        } else if (this.taxiStage === 'dropoff') {
          const destName = this.taxiTargetName || 'Hedef';
          const fare = this.taxiRewardOli || 45;
          this.taxiActive = false;
          this.taxiStage = null;
          this.taxiTargetName = null;
          this.taxiTargetX = null;
          this.taxiTargetZ = null;
          this.taxiRewardOli = 0;
          this.world.taxiBeaconMesh.visible = false;
          soundEngine.playCash();
          this.callbacks.onTaxiFareComplete(destName, fare);
        }
      }
    }

    if (this.busJobActive && this.busRouteStops.length > 0) {
      const targetStop = this.busRouteStops[this.busStopIndex];
      const isDrivingBus =
        this.activeVehicle &&
        (this.activeVehicle.type === 'aloto_bus' ||
          this.activeVehicle.type === 'school_bus' ||
          this.activeVehicle.type === 'staff_shuttle');
      if (isDrivingBus && targetStop && Math.hypot(px - targetStop.entranceX, pz - targetStop.entranceZ) < 15) {
        if (this.busStopIndex + 1 < this.busRouteStops.length) {
          this.callbacks.onBusStopComplete(targetStop.name, 12);
          this.busStopIndex++;
          const nextStop = this.busRouteStops[this.busStopIndex];
          this.world.busBeaconMesh.position.set(nextStop.entranceX, 0.1, nextStop.entranceZ);
          soundEngine.playMetroBeep();
          this.callbacks.onToast(`${targetStop.name} yolcuları alındı (+12 OLI)! Sıradaki durak: ${nextStop.name}`);
        } else {
          this.busJobActive = false;
          this.busStopIndex = 0;
          this.busRouteStops = [];
          this.world.busBeaconMesh.visible = false;
          soundEngine.playCash();
          this.callbacks.onBusRouteComplete(45);
        }
      }
    }

    if (this.cargoJobActive && this.cargoTargetX !== null && this.cargoTargetZ !== null) {
      const isCargoVeh =
        this.activeVehicle &&
        (this.activeVehicle.type === 'cargo_truck' || this.activeVehicle.type === 'pickup');
      if (isCargoVeh && Math.hypot(px - this.cargoTargetX, pz - this.cargoTargetZ) < 15) {
        const destName = this.cargoTargetName || 'Teslimat Noktası';
        const reward = this.cargoRewardOli || 55;
        this.cargoJobActive = false;
        this.cargoTargetName = null;
        this.cargoTargetX = null;
        this.cargoTargetZ = null;
        this.cargoRewardOli = 0;
        this.world.cargoBeaconMesh.visible = false;
        soundEngine.playCash();
        this.callbacks.onCargoComplete(destName, reward);
      }
    }

    if (this.marineJobActive && this.marineTargetX !== null && this.marineTargetZ !== null) {
      const isBoat = this.activeVehicle && this.isWatercraft(this.activeVehicle.type);
      if (isBoat && Math.hypot(px - this.marineTargetX, pz - this.marineTargetZ) < 19) {
        const destName = this.marineTargetName || 'OlipMarin İskelesi';
        const reward = this.marineRewardOli || 55;
        this.marineJobActive = false;
        this.marineTargetName = null;
        this.marineTargetX = null;
        this.marineTargetZ = null;
        this.marineRewardOli = 0;
        this.world.marineBeaconMesh.visible = false;
        soundEngine.playCash();
        this.callbacks.onMarineComplete(destName, reward);
      }
    }

    // Golden OLI Collectible pickup detection (on foot, cars, boats, aircraft)
    if (!this.inInterior && !this.isFlying && this.currentCityId === 'olipli' && !this.covertMissionActive && !this.menuPreviewMode) {
      const py = this.activeVehicle ? (this.activeVehicle.altitude ?? 0) : this.playerY;
      const pickupRadius = this.activeVehicle ? 4.4 : 2.7;
      for (const coin of this.world.goldenCoins) {
        if (coin.collected) continue;
        const distXZ = Math.hypot(px - coin.spawn.x, pz - coin.spawn.z);
        const distY = Math.abs(py + 1.1 - coin.spawn.y);
        if (distXZ < pickupRadius && distY < 4.8) {
          coin.collected = true;
          coin.root.visible = false;
          this.goldenCoinsCollectedCount++;
          soundEngine.playCash();
          const allDone = this.goldenCoinsCollectedCount >= this.world.goldenCoins.length;
          this.callbacks.onGoldenCoinCollected?.(
            coin.spawn.id,
            coin.spawn.label,
            this.goldenCoinsCollectedCount,
            this.world.goldenCoins.length,
            allDone
          );
        }
      }
    }

    // World 3D Medkit pickup & 45s respawn loop
    if (!this.menuPreviewMode && !this.isFlying) {
      for (const mk of this.world.medkits) {
        const domainMatch = mk.isCovertOnly ? this.covertMissionActive : !this.covertMissionActive;
        if (!mk.active) {
          mk.respawnTimer -= dt;
          if (mk.respawnTimer <= 0) {
            mk.active = true;
            mk.respawnTimer = 0;
          }
        }
        mk.root.visible = mk.active && domainMatch && !this.inInterior;
        if (mk.root.visible) {
          mk.crossGroup.rotation.y += dt * 1.9;
          mk.crossGroup.position.y = Math.sin(this.simElapsed * 3.1 + mk.phase) * 0.14;
          if (!this.activeVehicle && this.deathWantedTimer <= 0 && Math.hypot(px - mk.x, pz - mk.z) < 2.35) {
            mk.active = false;
            mk.respawnTimer = 45;
            mk.root.visible = false;
            this.playerHp = Math.min(100, this.playerHp + 65);
            soundEngine.playCash();
            this.callbacks.onMedkitPickedUp?.(mk.label);
          }
        }
      }
    }

    // Sunken Seabed OLI Treasure Chests animation & diving pickup
    if (!this.menuPreviewMode && !this.inInterior) {
      for (const tr of this.world.underwaterTreasures) {
        if (tr.collected) continue;
        tr.beacon.rotation.y += dt * 1.5;
        tr.root.position.y = tr.y + Math.sin(this.simElapsed * 2 + tr.phase) * 0.18;
        if (
          !this.activeVehicle &&
          this.deathWantedTimer <= 0 &&
          Math.hypot(px - tr.x, pz - tr.z) < 4.0 &&
          Math.abs(this.playerY - tr.y) < 3.6
        ) {
          tr.collected = true;
          tr.root.visible = false;
          this.underwaterTreasuresCollectedCount++;
          const allDone = this.underwaterTreasuresCollectedCount >= this.world.underwaterTreasures.length;
          const reward = allDone ? 105 : 30;
          soundEngine.playCash();
          this.callbacks.onUnderwaterTreasureCollected?.(
            tr.id,
            tr.label,
            reward,
            this.underwaterTreasuresCollectedCount,
            this.world.underwaterTreasures.length,
            allDone
          );
        }
      }
    }

    // Hidden Green Ribbon discovery across outdoor world & interiors (optional non-mission surprises)
    if (!this.menuPreviewMode && !this.isFlying && this.deathWantedTimer <= 0) {
      const pyActual = this.activeVehicle ? getTerrainHeightAt(px, pz) + (this.activeVehicle.altitude ?? 0) : this.playerY;
      for (const spot of HIDDEN_GREEN_RIBBONS) {
        if (this.discoveredRibbonIds.has(spot.id)) continue;
        if (spot.insideBuildingId) {
          if (this.inInterior && this.interiorBuilding?.id === spot.insideBuildingId) {
            if (Math.hypot(px - spot.x, pz - spot.z) < 2.8) {
              this.discoveredRibbonIds.add(spot.id);
              soundEngine.playRibbonChime();
              populateInteriorScene(
                this.world,
                this.interiorBuilding,
                this.maxAniso,
                this.ownedPets,
                this.ownedItems,
                this.discoveredRibbonIds
              );
              this.callbacks.onDiscoverGreenRibbon?.(spot);
              break;
            }
          }
        } else if (!this.inInterior && this.currentCityId === 'olipli') {
          const spotY = Math.max(spot.y, getTerrainHeightAt(spot.x, spot.z) + 1.35);
          if (Math.hypot(px - spot.x, pz - spot.z) < 3.4 && Math.abs(pyActual - spotY) < 4.5) {
            this.discoveredRibbonIds.add(spot.id);
            soundEngine.playRibbonChime();
            this.callbacks.onDiscoverGreenRibbon?.(spot);
            break;
          }
        }
      }
    }

    // Covert Syria Tactical Sector Patrol, Stealth Detection & Extraction
    if (this.covertMissionActive && !this.inInterior && this.deathWantedTimer <= 0) {
      let anyAlerted = false;
      for (const t of this.world.covertTargets) {
        if (t.isDead) continue;
        t.visual.group.visible = true;
        const dx = px - t.x;
        const dz = pz - t.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 22) {
          t.hostileTimer = Math.max(t.hostileTimer ?? 0, 12);
        }
        if ((t.hostileTimer ?? 0) > 0) {
          anyAlerted = true;
          t.hostileTimer = Math.max(0, (t.hostileTimer ?? 0) - dt);
          t.attackCooldown = Math.max(0, (t.attackCooldown ?? 0) - dt);
          t.heading = Math.atan2(-dx, -dz);
          if (dist > 7.5) {
            const step = 4.1 * dt;
            const [nx, nz] = this.resolveCollision(t.x + (dx / dist) * step, t.z + (dz / dist) * step, 0.55);
            t.x = nx;
            t.z = nz;
            t.walkPhase += dt * 12;
            const swing = Math.sin(t.walkPhase) * 0.55;
            t.visual.leftLeg.rotation.x = swing;
            t.visual.rightLeg.rotation.x = -swing;
          } else if (t.attackCooldown <= 0) {
            t.attackCooldown = 1.45;
            soundEngine.playWeaponFire('rifle');
            this.callbacks.onPlayerDamaged?.(10, `${t.profile.name} Ateşi`);
          }
        } else {
          if (t.axis === 'x') {
            t.x += t.dir * t.speed * dt;
            if (t.x > (t.spawnX ?? 1730) + 18 || t.x < (t.spawnX ?? 1730) - 18) t.dir = (t.dir * -1) as 1 | -1;
            t.heading = t.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
          } else {
            t.z += t.dir * t.speed * dt;
            if (t.z > (t.spawnZ ?? -620) + 18 || t.z < (t.spawnZ ?? -620) - 18) t.dir = (t.dir * -1) as 1 | -1;
            t.heading = t.dir === 1 ? Math.PI : 0;
          }
          t.walkPhase += dt * 8.5;
          const swing = Math.sin(t.walkPhase) * 0.45;
          t.visual.leftLeg.rotation.x = swing;
          t.visual.rightLeg.rotation.x = -swing;
        }
        t.visual.group.position.set(t.x, 0.08, t.z);
        t.visual.group.rotation.y = t.heading;
      }

      if (anyAlerted && this.covertStealthIntact) {
        this.covertAlarmCountdown += dt;
        if (this.covertAlarmCountdown > 6.5) {
          this.covertStealthIntact = false;
          soundEngine.playEmergencyCrashAlarm();
          this.callbacks.onToast('GİZLİLİK BOZULDU! Taktik alarm çaldı — hedefleri temizle ve çekil!');
        }
      } else {
        this.covertAlarmCountdown = Math.max(0, this.covertAlarmCountdown - dt);
      }

      if (this.covertExtractionReady && Math.hypot(px - 1625, pz - -620) < 12) {
        this.extractCovertSyriaMission(false);
      }
    }
  }

  public setCollectedGoldenCoins(ids: string[]) {
    const idSet = new Set(ids);
    let count = 0;
    for (const coin of this.world.goldenCoins) {
      const isCollected = idSet.has(coin.spawn.id);
      coin.collected = isCollected;
      coin.root.visible = !isCollected;
      if (isCollected) count++;
    }
    this.goldenCoinsCollectedCount = count;
  }

  private emitHud(dt: number) {
    this.hudTimer += dt;
    if (this.hudTimer < 0.08) return;
    this.hudTimer = 0;

    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    const nearestAtm = this.inInterior ? null : this.findNearestAtm(4.2);
    const nearestBuilding = this.inInterior ? null : this.findNearestBuilding(18);
    const nearestVendor = this.inInterior ? null : this.findNearestVendor(4.4);
    const nearestExhibit = this.inInterior ? this.findNearestExhibit(3.8) : null;
    const nearestVehicle = this.activeVehicle || this.inInterior ? null : this.findNearestVehicle(10.5);
    const nearestPed = this.inInterior ? null : this.findNearestPedestrian(5.5);
    const nearestNpcName = this.inInterior && this.interiorBuilding
      ? getInteriorStaffProfile(this.interiorBuilding).name
      : nearestPed
      ? nearestPed.profile.name
      : null;

    const nearInteriorExit = this.inInterior && Math.hypot(px - 0, pz - 1210.5) < 4.2;
    const nearInteriorService = this.inInterior && !nearInteriorExit;
    const cityObj = OLIPSTAN_CITIES.find((c) => c.id === this.currentCityId);
    const activeCp = this.raceActive ? this.raceCheckpoints[this.raceCheckpointIndex] : null;
    const activeBusStop = this.busJobActive ? this.busRouteStops[this.busStopIndex] : null;
    const nearbyParkable =
      nearestBuilding && nearestBuilding.category === 'parking'
        ? this.getNearbyParkableVehicle(nearestBuilding)
        : null;

    this.callbacks.onHudUpdate({
      playerX: this.inInterior && this.interiorBuilding ? this.interiorBuilding.entranceX : px,
      playerY:
        this.activeVehicle?.type === 'helicopter' ||
        this.activeVehicle?.type === 'airplane' ||
        this.activeVehicle?.type === 'space_rocket'
          ? Math.round(this.activeVehicle.altitude ?? 0)
          : Math.round(this.playerY),
      playerZ: this.inInterior && this.interiorBuilding ? this.interiorBuilding.entranceZ : pz,
      playerHeading: this.activeVehicle ? this.activeVehicle.heading : this.playerHeading,
      speedKmh: this.activeVehicle ? Math.round(Math.abs(this.activeVehicle.speed) * 3.1) : 0,
      inVehicle: Boolean(this.activeVehicle),
      vehicleName: this.activeVehicle ? this.activeVehicle.name : null,
      vehicleType: this.activeVehicle ? this.activeVehicle.type : null,
      isHelicopter: this.activeVehicle?.type === 'helicopter',
      isAirplane: this.activeVehicle?.type === 'airplane',
      isRocket: this.activeVehicle?.type === 'space_rocket',
      isAircraftCrashing: Boolean(this.activeVehicle?.crashing),
      isParachuting: this.isParachuting,
      terrainWarning: this.terrainWarning,
      crashAlarmActive: this.crashAlarmTimer > 0,
      fuelPercent: this.activeVehicle ? Math.round(this.activeVehicle.fuel) : 100,
      nearFuelStation: !this.inInterior && this.isNearFuelStation(),
      hasTurbo: this.turboUnlocked,
      turboActive: this.turboActive,
      headlightsOn: this.headlightsOn,
      playerSirenOn: this.playerSirenOn,
      protestActive: this.protestActive,
      concertActive: this.concertActive,
      radioStation: this.radioStation,
      masterVolume: soundEngine.getMasterVolume(),
      radioVolume: soundEngine.getRadioVolume(),
      tornadoActive: this.tornadoActive,
      tornadoSirenOn: this.tornadoSirenOn,
      tornadoX: this.tornadoActive ? this.tornadoX : null,
      tornadoZ: this.tornadoActive ? this.tornadoZ : null,
      cameraMode: this.cameraMode,
      district:
        this.covertMissionActive
          ? 'Gizli Suriye Operasyon Sahası'
          : this.inPrison
          ? 'Federal Cezaevi · Avlu'
          : this.inInterior && this.interiorBuilding
          ? `${this.interiorBuilding.name} (İç Mekan)`
          : this.currentCityId === 'olipli'
          ? getDistrictName(px, pz)
          : `${cityObj?.name || 'Bölgesel Şehir'} · ${px < 1085 ? 'Şehir Merkezi' : 'Havalimanı'}`,
      nearestBuilding,
      nearestAtm,
      nearestVehicleName: nearestVehicle ? nearestVehicle.name : null,
      nearestNpcName,
      nearestVendor,
      nearestExhibit,
      inInterior: this.inInterior,
      interiorBuilding: this.interiorBuilding,
      nearInteriorService,
      nearInteriorExit,
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      autoTime: this.autoTime,
      realTimeClockSync: this.realTimeClockSync,
      trafficPeriod: this.trafficPeriod,
      trafficDensityLabel: this.trafficDensityLabel,
      activeTrafficCount: this.activeTrafficCount,
      currentCityId: this.currentCityId,
      isFlying: this.isFlying,
      flightDestination: this.flightDestinationId
        ? OLIPSTAN_CITIES.find((c) => c.id === this.flightDestinationId)?.name || null
        : null,
      wantedLevel: this.wantedLevel,
      wantedReason: this.wantedReason,
      policePursuing: this.policePursuingCount,
      escapeProgress: Math.min(100, Math.round((this.escapeTimer / 10) * 100)),
      isHiding: this.isHiding,
      wantedDecayProgress: Math.min(100, Math.round((this.wantedDecayTimer / 12) * 100)),
      hp: Math.round(this.playerHp),
      fighterJetsActive: this.fighterJetsActive,
      sleepTransitionActive: this.sleepTransitionTimer > 0,
      activeCharacterId: this.activeCharacterId,
      raceActive: this.raceActive,
      raceCheckpointIndex: this.raceCheckpointIndex,
      raceTotalCheckpoints: this.raceCheckpoints.length,
      raceElapsedSec: this.raceElapsedSec,
      raceBestSec: this.raceBestSec,
      raceTargetX: activeCp ? activeCp.x : null,
      raceTargetZ: activeCp ? activeCp.z : null,
      taxiActive: this.taxiActive,
      taxiStage: this.taxiStage,
      taxiTargetName: this.taxiTargetName,
      taxiTargetX: this.taxiTargetX,
      taxiTargetZ: this.taxiTargetZ,
      taxiRewardOli: this.taxiRewardOli,
      busJobActive: this.busJobActive,
      busStopIndex: this.busStopIndex,
      busTotalStops: this.busRouteStops.length,
      busTargetName: activeBusStop ? activeBusStop.name : null,
      busTargetX: activeBusStop ? activeBusStop.entranceX : null,
      busTargetZ: activeBusStop ? activeBusStop.entranceZ : null,
      cargoJobActive: this.cargoJobActive,
      cargoTargetName: this.cargoTargetName,
      cargoTargetX: this.cargoTargetX,
      cargoTargetZ: this.cargoTargetZ,
      cargoRewardOli: this.cargoRewardOli,
      totalGameHours: this.totalGameHours,
      parkedVehicles: this.parkedVehicles,
      nearbyParkableVehicleName: nearbyParkable ? nearbyParkable.name : null,
      memorialEnabled: this.memorialEnabled,
      memorialActive: this.memorialActive,
      memorialSecondsLeft: Math.max(0, Math.ceil(this.memorialTimer)),
      republicDayActive: this.republicDayActive,
      isWatercraft: Boolean(this.activeVehicle && this.isWatercraft(this.activeVehicle.type)),
      isSwimming: this.isSwimmingAt(this.playerX, this.playerZ),
      marineJobActive: this.marineJobActive,
      marineTargetName: this.marineTargetName,
      marineTargetX: this.marineTargetX,
      marineTargetZ: this.marineTargetZ,
      marineRewardOli: this.marineRewardOli,
      equippedWeaponId: this.equippedWeaponId,
      equippedWeaponAmmo: this.equippedWeaponAmmo,
      activeSubtitle: this.subtitleTimer > 0 ? this.activeSubtitle : null,
      inPrison: this.inPrison,
      prisonSecondsLeft: Math.max(0, Math.ceil(this.prisonTimer)),
      prisonReason: this.prisonReason,
      prisonBailOli: this.prisonBailOli,
      rocketCountdown: Math.max(0, Math.ceil(this.rocketCountdown)),
      rocketLaunched: this.rocketLaunched,
      rocketAltitude: Math.round(this.rocketAltitude),
      rocketMissionDone: this.rocketMissionDone,
      orbitalTargetDist:
        this.activeVehicle?.type === 'space_rocket'
          ? Math.round(Math.hypot(px - 180, (this.activeVehicle.altitude ?? 0) - 245, pz + 120))
          : null,
      ringtoneId: soundEngine.getRingtone(),
      goldenCoinsCollected: this.goldenCoinsCollectedCount,
      goldenCoinsTotal: this.world.goldenCoins.length,
      deathWantedActive: this.deathWantedTimer > 0,
      deathReason: this.deathReason,
      covertMissionActive: this.covertMissionActive,
      covertTargetsRemaining: this.world.covertTargets.filter((t) => !t.isDead).length,
      covertStealthIntact: this.covertStealthIntact,
      covertExtractionReady: this.covertExtractionReady,
      oxygenPercent: Math.round(this.oxygenPercent),
      isUnderwater: this.isSwimmingAt(this.playerX, this.playerZ) && this.playerY < -0.85,
      underwaterDepthM:
        this.isSwimmingAt(this.playerX, this.playerZ) && this.playerY < -0.85
          ? Math.max(1, Math.round(Math.abs(this.playerY)))
          : 0,
      underwaterTreasuresCollected: this.underwaterTreasuresCollectedCount,
      underwaterTreasuresTotal: this.world.underwaterTreasures.length,
      alazbullBoostSeconds: Math.ceil(this.alazbullBoostTimer),
      isMissileVehicle: Boolean(this.activeVehicle && this.isMissileVehicle(this.activeVehicle.type)),
      vehicleMissiles:
        this.activeVehicle && this.isMissileVehicle(this.activeVehicle.type)
          ? (this.activeVehicle.missilesLeft ?? 12)
          : 0,
      photoMode: this.photoMode,
      vehicleCluster: this.activeVehicle
        ? (() => {
            const av = this.activeVehicle!;
            const zInfo = getZoneTrafficInfo(av.x, av.z, av.heading, this.currentCityId);
            const kmh = Math.round(Math.abs(av.speed) * 3.1);
            const isCheck = this.bulbCheckTimer > 0;
            const rpm = Math.round(900 + Math.min(6200, kmh * 48 + (this.keys['KeyW'] ? 650 : 0)));
            const gear: 'P' | 'R' | 'N' | 'D' =
              av.speed < -0.5 ? 'R' : kmh > 1 ? 'D' : this.keys['Space'] ? 'P' : 'N';
            return {
              vehicleType: av.type,
              plateNumber: av.visual.plateNumber || 'OL 34 OLI 01',
              gear,
              rpm,
              speedLimitKmh: zInfo.speedLimitKmh,
              zoneLabel: zInfo.zoneLabel,
              oneWayWarning: zInfo.oneWayWarning,
              leftSignal: isCheck || this.leftSignalOn,
              rightSignal: isCheck || this.rightSignalOn,
              hazardOn: isCheck || this.hazardOn,
              lowBeam: isCheck || (this.headlightsOn && this.beamMode === 'low'),
              highBeam: isCheck || (this.headlightsOn && this.beamMode === 'high'),
              fogLights: isCheck || this.fogLightsOn,
              wipersOn: isCheck || this.wipersOn || this.weather === 'rainy',
              seatbeltOn: !isCheck && this.seatbeltOn,
              doorOpen: isCheck || this.doorOpenTimer > 0,
              bulbCheckActive: isCheck,
              absWarn: isCheck || this.absActiveTimer > 0,
              checkEngineWarn: isCheck || this.damageLevel >= 0.45,
              batteryWarn: isCheck || av.fuel <= 5,
              oilWarn: isCheck || this.damageLevel >= 0.65,
              tempWarn: isCheck || this.damageLevel >= 0.75 || (this.turboActive && kmh > 125),
              tpmsWarn: isCheck || this.damageLevel >= 0.55,
              airbagWarn: isCheck || this.damageLevel >= 0.85,
              espWarn: isCheck || this.espActiveTimer > 0,
              lowFuelWarn: isCheck || av.fuel <= 20,
              brakeWarn: isCheck || Boolean(this.keys['Space']),
              damageLevel: this.damageLevel,
            };
          })()
        : null,
      nearestCrosswalkLabel: (() => {
        if (this.activeVehicle || this.inInterior || this.isFlying) return null;
        for (const cw of this.world.trafficInfra.crosswalkButtons) {
          if (Math.hypot(this.playerX - cw.x, this.playerZ - cw.z) < 4.8) {
            return cw.label;
          }
        }
        return null;
      })(),
      nearestDirectionSign:
        !this.inInterior && !this.isFlying
          ? computeDirectionHint(px, pz, this.currentCityId)
          : null,
      speedCameraFlashMsg: this.speedCameraFlashMsg,
      onCableCar: Boolean(this.ridingCabinId),
      cableCarLineLabel: this.ridingCabinId
        ? this.world.worldExpansion.getCabinById(this.ridingCabinId)?.lineLabel || null
        : null,
      cableCarStationLabel: this.ridingCabinId
        ? this.world.worldExpansion.getCabinById(this.ridingCabinId)?.nearStationName || null
        : null,
      cableCarAltitudeM: this.ridingCabinId
        ? Math.max(0, Math.round(this.world.worldExpansion.getCabinById(this.ridingCabinId)?.worldY || 0))
        : 0,
      cableCarNearExitStation: this.ridingCabinId
        ? this.world.worldExpansion.getCabinById(this.ridingCabinId)?.nearStationName || null
        : null,
      mountainWeatherLabel: this.mountainWeatherLabel,
      activeMunicipalEventTitle: getCurrentMunicipalEvent(this.totalGameHours).title,
      activeExpoEventTitle: getCurrentExpoTheme(this.totalGameHours).title,
      discoveredRibbonsCount: this.discoveredRibbonIds.size,
      totalRibbonsCount: HIDDEN_GREEN_RIBBONS.length,
    });
  }

  private crossBorderToCity(v: DrivableVehicle, cityId: string, label: string) {
    this.borderCooldown = 3.2;
    this.currentCityId = cityId;
    this.clearWanted();
    v.x = 964;
    v.z = 0;
    v.heading = -Math.PI / 2;
    this.playerX = v.x;
    this.playerZ = v.z;
    this.playerHeading = v.heading;
    this.camYaw = v.heading;
    v.visual.group.position.set(v.x, 0, v.z);
    v.visual.group.rotation.y = v.heading;
    soundEngine.playHorn();
    this.callbacks.onBorderCrossed?.(cityId, label);
    this.callbacks.onToast(`Şehir Sınırı Geçildi → ${label}!`);
  }

  private crossBorderToOlipli(v: DrivableVehicle) {
    this.borderCooldown = 3.2;
    this.currentCityId = 'olipli';
    v.x = 518;
    v.z = -240;
    v.heading = Math.PI / 2;
    this.playerX = v.x;
    this.playerZ = v.z;
    this.playerHeading = v.heading;
    this.camYaw = v.heading;
    v.visual.group.position.set(v.x, 0, v.z);
    v.visual.group.rotation.y = v.heading;
    soundEngine.playHorn();
    this.callbacks.onBorderCrossed?.('olipli', 'Olipli Şehri');
    this.callbacks.onToast('Olipli Şehir Sınırından giriş yapıldı!');
  }

  private ensurePhotoComposer() {
    if (this.isSoftwareGl || this.composer) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const composer = new EffectComposer(this.renderer);
    composer.setSize(w, h);
    const renderPass = new RenderPass(this.scene, this.camera);
    const bokehPass = new BokehPass(this.scene, this.camera, {
      focus: this.photoSettings.focusDist,
      aperture: (this.photoSettings.aperture / 100) * 0.00085,
      maxblur: this.photoSettings.maxBlur,
    });
    const gradePass = new ShaderPass(PhotoGradeShader);
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bokehPass);
    composer.addPass(gradePass);
    composer.addPass(outputPass);
    this.composer = composer;
    this.bokehPass = bokehPass;
    this.gradePass = gradePass;
  }

  private syncPhotoPasses() {
    this.renderer.toneMappingExposure = this.photoSettings.exposure;
    if (Math.abs(this.camera.fov - this.photoSettings.fov) > 0.05) {
      this.camera.fov = this.photoSettings.fov;
      this.camera.updateProjectionMatrix();
    }
    if (this.bokehPass) {
      const uniforms = this.bokehPass.uniforms as Record<string, THREE.IUniform>;
      uniforms['focus'].value = this.photoSettings.focusDist;
      uniforms['aperture'].value = (this.photoSettings.aperture / 100) * 0.00085;
      uniforms['maxblur'].value = this.photoSettings.maxBlur;
      uniforms['aspect'].value = this.camera.aspect;
      uniforms['nearClip'].value = this.camera.near;
      uniforms['farClip'].value = this.camera.far;
    }
    if (this.gradePass) {
      const uniforms = this.gradePass.uniforms as Record<string, THREE.IUniform>;
      const filterMap: Record<PhotoModeSettings['filter'], number> = {
        natural: 0,
        golden: 1,
        cinema_teal: 2,
        noir: 3,
        retro95: 4,
        olipstan: 5,
      };
      uniforms['uFilterMode'].value = filterMap[this.photoSettings.filter] ?? 0;
      uniforms['uVignette'].value = this.photoSettings.vignette;
      uniforms['uGrain'].value = this.photoSettings.grain;
      uniforms['uTime'].value = this.simElapsed;
    }
  }

  public isPhotoMode(): boolean {
    return this.photoMode;
  }

  public enterPhotoMode(initialSettings?: PhotoModeSettings): PhotoModeSettings {
    if (this.menuPreviewMode || this.isFlying) return this.photoSettings;
    if (initialSettings) {
      this.photoSettings = { ...initialSettings };
    }
    this.photoMode = true;
    this.keys = {};
    this.photoSavedExposure = this.renderer.toneMappingExposure;
    this.photoSavedFov = this.camera.fov;

    const anchorX = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const anchorY = this.activeVehicle
      ? (this.activeVehicle.altitude ?? 0) + (this.activeVehicle.type === 'space_rocket' ? 14 : 1.5)
      : this.playerY + 1.55;
    const anchorZ = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    this.photoCamAnchor.set(anchorX, anchorY, anchorZ);

    this.photoCamPos.copy(this.camera.position);
    if (this.photoCamPos.distanceTo(this.photoCamAnchor) < 2.2) {
      const yaw = this.activeVehicle ? this.activeVehicle.heading : this.playerHeading;
      this.photoCamPos.set(
        anchorX + Math.sin(yaw) * 6.5,
        anchorY + 2.2,
        anchorZ + Math.cos(yaw) * 6.5
      );
    }

    _vec3A.copy(this.photoCamAnchor).sub(this.photoCamPos);
    const horiz = Math.max(0.001, Math.hypot(_vec3A.x, _vec3A.z));
    this.photoYaw = Math.atan2(_vec3A.x, _vec3A.z);
    this.photoPitch = THREE.MathUtils.clamp(Math.atan2(_vec3A.y, horiz), -1.1, 1.1);

    const subjectDist = THREE.MathUtils.clamp(
      Math.round(this.photoCamPos.distanceTo(this.photoCamAnchor) * 2) / 2,
      1.5,
      120
    );
    this.photoSettings = {
      ...this.photoSettings,
      focusDist: subjectDist,
    };

    this.ensurePhotoComposer();
    this.syncPhotoPasses();
    this.hudTimer = 1;
    this.emitHud(0);
    return this.photoSettings;
  }

  public exitPhotoMode() {
    if (!this.photoMode) return;
    this.photoMode = false;
    this.keys = {};
    this.camera.up.set(0, 1, 0);
    this.camera.fov = this.photoSavedFov || 62;
    this.camera.updateProjectionMatrix();
    this.renderer.toneMappingExposure = this.photoSavedExposure || 1.08;
    this.hudTimer = 1;
    this.emitHud(0);
  }

  public updatePhotoSettings(patch: Partial<PhotoModeSettings>): PhotoModeSettings {
    this.photoSettings = { ...this.photoSettings, ...patch };
    if (this.photoMode) {
      this.syncPhotoPasses();
    }
    return this.photoSettings;
  }

  public refocusPhotoOnSubject(): PhotoModeSettings {
    const dist = THREE.MathUtils.clamp(
      Math.round(this.photoCamPos.distanceTo(this.photoCamAnchor) * 2) / 2,
      1.5,
      120
    );
    return this.updatePhotoSettings({ focusDist: dist });
  }

  public resetPhotoCamera(): PhotoModeSettings {
    const yaw = this.activeVehicle ? this.activeVehicle.heading : this.playerHeading;
    const dist = this.activeVehicle?.type === 'space_rocket' ? 28 : this.activeVehicle ? 9.5 : 6.2;
    this.photoCamPos.set(
      this.photoCamAnchor.x + Math.sin(yaw + 0.35) * dist,
      this.photoCamAnchor.y + 2.0,
      this.photoCamAnchor.z + Math.cos(yaw + 0.35) * dist
    );
    _vec3A.copy(this.photoCamAnchor).sub(this.photoCamPos);
    const horiz = Math.max(0.001, Math.hypot(_vec3A.x, _vec3A.z));
    this.photoYaw = Math.atan2(_vec3A.x, _vec3A.z);
    this.photoPitch = THREE.MathUtils.clamp(Math.atan2(_vec3A.y, horiz), -1.1, 1.1);
    const focusDist = THREE.MathUtils.clamp(
      Math.round(this.photoCamPos.distanceTo(this.photoCamAnchor) * 2) / 2,
      1.5,
      120
    );
    return this.updatePhotoSettings({ rollDeg: 0, fov: 50, focusDist });
  }

  public capturePhotoDataUrl(districtLabel?: string, timeLabel?: string): string {
    this.renderScene();
    const srcCanvas = this.renderer.domElement;
    const w = srcCanvas.width || 1280;
    const h = srcCanvas.height || 720;
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');
    if (!ctx) return srcCanvas.toDataURL('image/png');

    if (this.isSoftwareGl) {
      const expPct = Math.round((this.photoSettings.exposure / 1.08) * 100);
      const filterMap: Record<PhotoModeSettings['filter'], string> = {
        natural: `brightness(${expPct}%)`,
        golden: `brightness(${expPct}%) sepia(28%) saturate(132%)`,
        cinema_teal: `brightness(${expPct}%) contrast(116%) saturate(110%) hue-rotate(-8deg)`,
        noir: `brightness(${expPct}%) grayscale(100%) contrast(128%)`,
        retro95: `brightness(${expPct}%) sepia(34%) contrast(94%) saturate(90%)`,
        olipstan: `brightness(${expPct}%) saturate(126%) hue-rotate(8deg)`,
      };
      ctx.filter = filterMap[this.photoSettings.filter] || 'none';
    }
    ctx.drawImage(srcCanvas, 0, 0, w, h);
    ctx.filter = 'none';

    if (this.isSoftwareGl && this.photoSettings.vignette > 0.02) {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${(this.photoSettings.vignette * 0.65).toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    if (this.photoSettings.showWatermark) {
      const approxFStop = (1.4 + ((100 - this.photoSettings.aperture) / 100) * 14.6).toFixed(1);
      const approxMm = Math.round(24 + ((95 - this.photoSettings.fov) / (95 - 24)) * 81);
      const pad = Math.max(20, Math.round(w * 0.022));
      const scale = Math.max(0.85, Math.min(1.6, w / 1280));
      ctx.save();
      ctx.textAlign = 'right';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `800 ${Math.round(16 * scale)}px system-ui, sans-serif`;
      ctx.fillText('OLİPSTAN · OLİPLİ', w - pad, h - pad - Math.round(20 * scale));
      ctx.fillStyle = 'rgba(228,228,231,0.88)';
      ctx.font = `600 ${Math.round(12 * scale)}px monospace`;
      const meta = `${districtLabel || 'Olipli'} · ${timeLabel || ''} · ${approxMm}mm f/${approxFStop}`;
      ctx.fillText(meta, w - pad, h - pad);
      ctx.restore();
    }

    return out.toDataURL('image/png');
  }

  private updatePhotoCamera(dt: number) {
    const fast = this.keys['ShiftLeft'] || this.keys['ShiftRight'] ? 2.4 : 1.0;
    const speed = 22 * fast * dt;

    // Forward direction in XZ + pitch
    const cosP = Math.cos(this.photoPitch);
    const fwdX = Math.sin(this.photoYaw) * cosP;
    const fwdY = Math.sin(this.photoPitch);
    const fwdZ = Math.cos(this.photoYaw) * cosP;

    // Right vector in horizontal plane (cross(fwd, up))
    const rightX = -Math.cos(this.photoYaw);
    const rightZ = Math.sin(this.photoYaw);

    let moveF = 0;
    let moveR = 0;
    let moveU = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveF += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveF -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveR += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveR -= 1;
    if (this.keys['Space'] || this.keys['KeyE']) moveU += 1;
    if (this.keys['KeyC'] || this.keys['KeyQ']) moveU -= 1;

    this.photoCamPos.x += (fwdX * moveF + rightX * moveR) * speed;
    this.photoCamPos.y += (fwdY * moveF + moveU) * speed;
    this.photoCamPos.z += (fwdZ * moveF + rightZ * moveR) * speed;

    // Keep camera inside a crisp 65m radius bubble around subject and above floor
    _vec3A.copy(this.photoCamPos).sub(this.photoCamAnchor);
    if (_vec3A.length() > 65) {
      _vec3A.setLength(65);
      this.photoCamPos.copy(this.photoCamAnchor).add(_vec3A);
    }
    const minY = this.photoCamAnchor.y < -0.5 ? -14.5 : 0.45;
    if (this.photoCamPos.y < minY) this.photoCamPos.y = minY;

    this.camera.position.copy(this.photoCamPos);
    _vec3A.set(
      this.photoCamPos.x + fwdX * 12,
      this.photoCamPos.y + fwdY * 12,
      this.photoCamPos.z + fwdZ * 12
    );

    // Apply camera roll around forward axis using zero-GC vector math
    const rollRad = THREE.MathUtils.degToRad(this.photoSettings.rollDeg);
    if (Math.abs(rollRad) > 0.001) {
      _vec3B.set(fwdX, fwdY, fwdZ).normalize();
      this.camera.up.set(0, 1, 0).applyAxisAngle(_vec3B, rollRad);
    } else {
      this.camera.up.set(0, 1, 0);
    }
    this.camera.lookAt(_vec3A);
  }

  private renderScene() {
    if (this.photoMode && !this.isSoftwareGl && this.composer) {
      this.syncPhotoPasses();
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    if (this.photoMode) {
      this.updatePhotoCamera(dt);
      this.emitHud(dt);
    } else {
      this.updateAtmosphere(dt, elapsed);
      this.updatePlayer(dt);
      this.updateVehicle(dt);
      this.updateTrafficAndPeds(dt);
      this.updateActivities(dt);
      this.updateFlight(dt);
      this.updateCamera(dt);
      this.emitHud(dt);
    }

    this.renderScene();

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    window.removeEventListener('resize', this.onResizeBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.renderer.domElement.removeEventListener('wheel', this.onWheelBound);
    this.composer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

export { ROAD_COORDS };

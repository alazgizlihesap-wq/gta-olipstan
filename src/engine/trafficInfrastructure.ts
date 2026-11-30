import * as THREE from 'three';
import { createTrafficLightMesh, TrafficSignalVisual } from './models';

export interface CrosswalkButtonUnit {
  id: string;
  label: string;
  x: number;
  z: number;
  axis: 'x' | 'z';
  amberBeaconMat: THREE.MeshStandardMaterial;
  redBeaconMat: THREE.MeshStandardMaterial;
  activeTimer: number;
}

export interface ElectronicVmsBoard {
  id: string;
  x: number;
  z: number;
  mat: THREE.MeshStandardMaterial;
  tex: THREE.CanvasTexture;
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  kind: 'speed' | 'highway';
}

export interface SpeedCameraUnit {
  id: string;
  label: string;
  x: number;
  z: number;
  speedLimitKmh: number;
  flashMat: THREE.MeshStandardMaterial;
  flashTimer: number;
}

export interface TramBarrierUnit {
  z: number;
  armLeft: THREE.Group;
  armRight: THREE.Group;
  redLightMat: THREE.MeshStandardMaterial;
}

export interface RoadworkWorker {
  group: THREE.Group;
  armRight: THREE.Mesh;
  phase: number;
}

export interface BuiltTrafficInfra {
  crosswalkButtons: CrosswalkButtonUnit[];
  electronicBoards: ElectronicVmsBoard[];
  speedCameras: SpeedCameraUnit[];
  tramBarriers: TramBarrierUnit[];
  roadworkWorkers: RoadworkWorker[];
  roadworkBeaconMats: THREE.MeshStandardMaterial[];
  roundaboutCenters: Array<{ x: number; z: number }>;
  tunnelBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  bridgeBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  setWetRoads: (isWet: boolean) => void;
  updateVmsText: (line1: string, line2: string, speedLimit: number, key: string) => void;
}

type SignShape = 'octagon' | 'triangle' | 'inv_triangle' | 'circle' | 'square' | 'diamond';

const signTextureCache = new Map<string, THREE.CanvasTexture>();

function getSignTexture(
  key: string,
  shape: SignShape,
  primary: string,
  secondary: string,
  maxAniso: number
): THREE.CanvasTexture {
  const cached = signTextureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  if (shape === 'octagon') {
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = 128 + Math.cos(a) * 114;
      const py = 128 + Math.sin(a) * 114;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 62px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(primary, 128, 130);
  } else if (shape === 'triangle' || shape === 'inv_triangle') {
    const up = shape === 'triangle';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 22;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (up) {
      ctx.moveTo(128, 22);
      ctx.lineTo(234, 226);
      ctx.lineTo(22, 226);
    } else {
      ctx.moveTo(22, 30);
      ctx.lineTo(234, 30);
      ctx.lineTo(128, 232);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = primary.length > 5 ? '800 32px system-ui, sans-serif' : '900 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(primary, 128, up ? 154 : 100);
    if (secondary) {
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillText(secondary, 128, up ? 194 : 138);
    }
  } else if (shape === 'circle') {
    const isBlue = key.startsWith('blue_');
    const isEnd = key.startsWith('end_');
    ctx.fillStyle = isBlue ? '#1d4ed8' : '#ffffff';
    ctx.strokeStyle = isBlue ? '#ffffff' : isEnd ? '#475569' : '#dc2626';
    ctx.lineWidth = isBlue ? 10 : 22;
    ctx.beginPath();
    ctx.arc(128, 128, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (key === 'no_entry') {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(128, 128, 108, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(42, 108, 172, 40);
    } else {
      ctx.fillStyle = isBlue ? '#ffffff' : '#0f172a';
      ctx.font = primary.length <= 3 ? '900 84px system-ui, sans-serif' : '800 32px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(primary, 128, secondary ? 114 : 130);
      if (secondary) {
        ctx.font = '700 22px system-ui, sans-serif';
        ctx.fillText(secondary, 128, 166);
      }
      if (key.includes('prohibit') || key === 'no_uturn' || key === 'no_overtake' || key === 'no_park') {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(52, 52);
        ctx.lineTo(204, 204);
        ctx.stroke();
      }
    }
  } else {
    // Square / Highway / Tunnel / Bridge / Crosswalk / Motorway blue or green rectangular sign
    const bg = primary.startsWith('#') ? primary : '#0284c7';
    ctx.fillStyle = bg;
    ctx.fillRect(10, 10, 236, 236);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 220, 220);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = secondary.split('|')[0] || '';
    const sub = secondary.split('|')[1] || '';
    ctx.fillText(label, 128, sub ? 104 : 128);
    if (sub) {
      ctx.fillStyle = '#fde047';
      ctx.font = '700 24px system-ui, sans-serif';
      ctx.fillText(sub, 128, 156);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  signTextureCache.set(key, tex);
  return tex;
}

function createDirectionalBoardTexture(
  lines: Array<{ label: string; dist: string }>,
  bg: string,
  textColor: string,
  accentColor: string,
  maxAniso: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);

  const rowH = 212 / Math.max(1, lines.length);
  lines.forEach((row, i) => {
    const y = 32 + i * rowH + rowH * 0.45;
    ctx.fillStyle = textColor;
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.label, 28, y);

    ctx.fillStyle = accentColor;
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(row.dist, 484, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function buildTrafficInfrastructure(
  scene: THREE.Scene,
  maxAniso: number,
  trafficLights: TrafficSignalVisual[],
  roadMatEW: THREE.MeshStandardMaterial,
  roadMatNS: THREE.MeshStandardMaterial,
  addCollider: (x: number, z: number, w: number, d: number) => void,
  crosswalkMat: THREE.MeshStandardMaterial
): BuiltTrafficInfra {
  const crosswalkButtons: CrosswalkButtonUnit[] = [];
  const electronicBoards: ElectronicVmsBoard[] = [];
  const speedCameras: SpeedCameraUnit[] = [];
  const tramBarriers: TramBarrierUnit[] = [];
  const roadworkWorkers: RoadworkWorker[] = [];
  const roadworkBeaconMats: THREE.MeshStandardMaterial[] = [];

  const poleMetalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.32 });
  const signBackMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.45 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });

  const placeSign = (
    x: number,
    z: number,
    rotY: number,
    key: string,
    shape: SignShape,
    primary: string,
    secondary = ''
  ) => {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = rotY;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 8), poleMetalMat);
    post.position.y = 1.6;
    const tex = getSignTexture(key, shape, primary, secondary, maxAniso);
    const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, transparent: true });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.06), [
      signBackMat,
      signBackMat,
      signBackMat,
      signBackMat,
      faceMat,
      signBackMat,
    ]);
    plate.position.set(0, 3.1, 0.06);
    grp.add(post, plate);
    scene.add(grp);
  };

  // === 1. ALL 22+ TRAFFIC SIGNS ACROSS STREETS, AVENUES, SCHOOLS, HOSPITALS, HIGHWAYS & VILLAGE ===
  const signSpecs: Array<[number, number, number, string, SignShape, string, string?]> = [
    // Speed limits 30, 50, 70, 90, 110, 120
    [129.6, -98, 0, 'spd_30_hosp', 'circle', '30', 'HASTANE'],
    [129.6, -278, 0, 'spd_30_school', 'circle', '30', 'OKUL'],
    [-76, 129.6, -Math.PI / 2, 'spd_30_alaz_campus', 'circle', '30', 'OKUL'],
    [-9.6, -152, Math.PI, 'spd_50_core', 'circle', '50', 'MERKEZ'],
    [129.6, 54, 0, 'spd_50_ave', 'circle', '50', 'CADDE'],
    [-129.6, 152, Math.PI, 'spd_70_blvd', 'circle', '70', 'BULVAR'],
    [249.6, -78, 0, 'spd_70_ring', 'circle', '70', 'BULVAR'],
    [369.6, -155, 0, 'spd_90_outer', 'circle', '90', 'ÇEVRE'],
    [-369.6, 155, Math.PI, 'spd_90_outer_w', 'circle', '90', 'ÇEVRE'],
    [435, -230.4, -Math.PI / 2, 'spd_110_east', 'circle', '110', 'OTOBAN'],
    [-9.6, -405, Math.PI, 'spd_120_north', 'circle', '120', 'OTOYOL'],
    [980, -9.6, -Math.PI / 2, 'spd_50_reg', 'circle', '50', 'MERKEZ'],

    // Mandatory Regulatory Signs: STOP, Yol Ver, Giriş Yasak, Park Yasak, Sollama Yasak, U Dönüşü Yasak
    [-109.5, -10.2, Math.PI / 2, 'stop_1', 'octagon', 'STOP', ''],
    [109.5, 10.2, -Math.PI / 2, 'stop_2', 'octagon', 'STOP', ''],
    [1034.5, 9.6, -Math.PI / 2, 'stop_reg', 'octagon', 'STOP', ''],
    [-228, -229.6, Math.PI / 2, 'yield_r1', 'inv_triangle', 'YOL', 'VER'],
    [228, 229.6, -Math.PI / 2, 'yield_r2', 'inv_triangle', 'YOL', 'VER'],
    [-110.2, -129.6, 0, 'no_entry', 'circle', '', ''],
    [-50.5, -50.5, 0, 'no_park', 'circle', 'P', 'YASAK'],
    [369.6, 75, 0, 'no_overtake', 'circle', 'SOLLAMA', 'YASAK'],
    [9.6, 145, 0, 'no_uturn', 'circle', 'U DÖNÜŞ', 'YASAK'],

    // Warning & Info Signs: Okul, Yaya Geçidi, Dönel Kavşak, Yol Çalışması, Yol Daralması, Kaygan Yol, Demiryolu, İki Yönlü, Bisiklet, Hayvan, Tünel, Köprü, Otoban Start/End
    [130.5, -295, 0, 'school_warn', 'triangle', 'OKUL', 'GEÇİDİ'],
    [-130.5, -162, Math.PI, 'school_warn2', 'triangle', 'OKUL', 'BÖLGESİ'],
    [-44, 110.4, Math.PI / 2, 'school_warn_alaz', 'triangle', 'OKUL', 'GEÇİDİ'],
    [-9.8, -102, Math.PI, 'ped_warn_c', 'triangle', 'YAYA', 'GEÇİDİ'],
    [1015.4, -18, 0, 'ped_warn_reg', 'triangle', 'YAYA', 'GEÇİDİ'],
    [-228, -252, 0, 'roundabout_nw', 'circle', 'DÖNEL', 'KAVŞAK'],
    [228, 252, Math.PI, 'roundabout_se', 'circle', 'DÖNEL', 'KAVŞAK'],
    [142, 129.6, -Math.PI / 2, 'roadwork_e', 'triangle', 'YOL', 'ÇALIŞMA'],
    [214, 110.4, Math.PI / 2, 'narrow_e', 'triangle', 'YOL', 'DARALMA'],
    [295, 369.6, -Math.PI / 2, 'slippery_coast', 'triangle', 'KAYGAN', 'YOL'],
    [10.2, -226, -Math.PI / 2, 'rail_cross_n', 'triangle', 'TRAMVAY', 'GEÇİDİ'],
    [-10.2, 226, Math.PI / 2, 'rail_cross_s', 'triangle', 'TRAMVAY', 'GEÇİDİ'],
    [995, 9.6, Math.PI / 2, 'two_way', 'triangle', 'İKİ YÖN', 'TRAFİK'],
    [130.2, 85, 0, 'blue_bike', 'circle', 'BİSİKLET', 'YOLU'],
    [392, 290, 0, 'animal_zoo', 'triangle', 'HAYVAN', 'GEÇİŞİ'],
    [-214, -350.4, -Math.PI / 2, 'sq_tunnel_w', 'square', '#0284c7', 'TÜNEL|50 m'],
    [-146, -369.6, Math.PI / 2, 'sq_tunnel_e', 'square', '#0284c7', 'TÜNEL|250 m'],
    [445, -230.4, -Math.PI / 2, 'sq_bridge_w', 'square', '#0284c7', 'KÖPRÜ|KANAL'],
    [514, -249.6, Math.PI / 2, 'sq_bridge_e', 'square', '#0284c7', 'KÖPRÜ|50 m'],
    [392, -230.4, -Math.PI / 2, 'sq_hw_start', 'square', '#15803d', 'OTOBAN|BAŞLANGIÇ'],
    [9.6, -420, 0, 'sq_hw_end', 'square', '#15803d', 'OTOBAN|BİTİŞ'],
  ];

  for (const [sx, sz, srot, skey, sshape, spri, ssec] of signSpecs) {
    placeSign(sx, sz, srot, skey, sshape, spri, ssec || '');
  }

  // === 2. GREEN, BLUE & WHITE DIRECTIONAL & DISTANCE SIGNS ===
  const dirBoards: Array<{
    x: number;
    z: number;
    rotY: number;
    bg: string;
    text: string;
    accent: string;
    rows: Array<{ label: string; dist: string }>;
  }> = [
    {
      x: 11,
      z: -245,
      rotY: 0,
      bg: '#14532d',
      text: '#ffffff',
      accent: '#fde047',
      rows: [
        { label: '↑ KUZEY ALAZKENT', dist: '200 m' },
        { label: '← OLİPSTAN MERKEZ', dist: '8 km' },
        { label: '→ ALAZKADİR ÜNİV.', dist: '3 km' },
      ],
    },
    {
      x: -11,
      z: 95,
      rotY: Math.PI,
      bg: '#0369a1',
      text: '#ffffff',
      accent: '#fde047',
      rows: [
        { label: '↑ OLİ MALL', dist: '1 km' },
        { label: '→ SAHİL', dist: '2 km' },
        { label: '↓ GÜNEY ALAZKENT', dist: '6 km' },
      ],
    },
    {
      x: 229,
      z: 102,
      rotY: -Math.PI / 2,
      bg: '#14532d',
      text: '#ffffff',
      accent: '#fde047',
      rows: [
        { label: '↑ MUBBUS TERMİNALİ', dist: '4 km' },
        { label: '→ SANKSUNK', dist: '12 km' },
        { label: '↑ HAVALİMANI', dist: '15 km' },
      ],
    },
    {
      x: 418,
      z: -251,
      rotY: -Math.PI / 2,
      bg: '#f8fafc',
      text: '#0f172a',
      accent: '#0369a1',
      rows: [
        { label: '↑ ALAZKADİR ÜNİV.', dist: '3 km' },
        { label: '→ HAVALİMANI', dist: '15 km' },
        { label: '← OLİPSTAN MERKEZ', dist: '8 km' },
      ],
    },
    {
      x: 1014,
      z: -14,
      rotY: Math.PI,
      bg: '#14532d',
      text: '#ffffff',
      accent: '#fde047',
      rows: [
        { label: '← OLİPSTAN MERKEZ', dist: '8 km' },
        { label: '→ HAVALİMANI', dist: '15 km' },
        { label: '↓ GÜNEY ALAZKENT', dist: '6 km' },
      ],
    },
  ];

  for (const db of dirBoards) {
    const grp = new THREE.Group();
    grp.position.set(db.x, 0, db.z);
    grp.rotation.y = db.rotY;
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.2, 8), poleMetalMat);
    p1.position.set(-2.4, 2.6, 0);
    const p2 = p1.clone();
    p2.position.set(2.4, 2.6, 0);
    const tex = createDirectionalBoardTexture(db.rows, db.bg, db.text, db.accent, maxAniso);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 3.3, 0.24),
      [
        signBackMat,
        signBackMat,
        signBackMat,
        signBackMat,
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }),
      ]
    );
    board.position.set(0, 5.1, 0);
    grp.add(p1, p2, board);
    scene.add(grp);
  }

  // === 3. ROUNDABOUTS AT (±240, ±240) ("DÖNEL KAVŞAKLAR") ===
  const roundaboutCenters: Array<{ x: number; z: number }> = [
    { x: -240, z: -240 },
    { x: 240, z: -240 },
    { x: -240, z: 240 },
    { x: 240, z: 240 },
  ];
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
  const turfMat = new THREE.MeshStandardMaterial({ color: 0x3f7d20, roughness: 0.9 });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });

  for (const rc of roundaboutCenters) {
    const apron = new THREE.Mesh(new THREE.CylinderGeometry(10.2, 10.2, 0.08, 28), apronMat);
    apron.position.set(rc.x, 0.04, rc.z);
    const curb = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.9, 0.48, 24), curbMat);
    curb.position.set(rc.x, 0.24, rc.z);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.9, 0.54, 24), turfMat);
    grass.position.set(rc.x, 0.27, rc.z);
    const tree = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.6, 10), bushMat);
    tree.position.set(rc.x, 2.3, rc.z);
    scene.add(apron, curb, grass, tree);
    // Keep collider compact so (-242, 242) existing sign sits gracefully inside without trapping drivers
    addCollider(rc.x, rc.z, 7.6, 7.6);
  }

  // === 4. EXPANDED TRAFFIC LIGHTS ON OUTER SIGNALIZED INTERSECTIONS + REGIONAL TOWN ===
  const extraSignalIntersections: Array<[number, number]> = [
    [0, -240],
    [0, 240],
    [-240, 0],
    [240, 0],
    [-120, -240],
    [120, -240],
    [-120, 240],
    [120, 240],
    [1025, 0],
  ];
  for (const [ix, iz] of extraSignalIntersections) {
    const sigZ = createTrafficLightMesh('z');
    sigZ.group.position.set(ix + 10.4, 0, iz - 10.4);
    scene.add(sigZ.group);
    trafficLights.push(sigZ);

    const sigX = createTrafficLightMesh('x');
    sigX.group.position.set(ix - 10.4, 0, iz + 10.4);
    scene.add(sigX.group);
    trafficLights.push(sigX);
  }

  // === 5. EXPANDED ZEBRA CROSSWALKS + INTERACTIVE PUSH-BUTTON POLES & BEACONS ===
  const extraCrosswalks: Array<{
    id: string;
    label: string;
    x: number;
    z: number;
    axis: 'x' | 'z';
  }> = [
    { id: 'cw_school_n', label: 'AlazKadir Okul Yaya Geçidi', x: 120, z: -292, axis: 'x' },
    { id: 'cw_hosp_c', label: 'OlipMedikal Hastane Yaya Geçidi', x: 120, z: -68, axis: 'x' },
    { id: 'cw_mall_w', label: 'Oli Mall Alışveriş Yaya Geçidi', x: -60, z: 0, axis: 'z' },
    { id: 'cw_park_n', label: 'OlipPark Merkez Yaya Geçidi', x: 0, z: -108.8, axis: 'x' },
    { id: 'cw_uni_n', label: 'Üniversite Bulvarı Yaya Geçidi', x: 240, z: -342, axis: 'x' },
    { id: 'cw_coast_s', label: 'Sahil Bulvarı Yaya Geçidi', x: 180, z: 360, axis: 'z' },
    { id: 'cw_reg_center', label: 'Bölge Merkezi Yaya Geçidi', x: 1025, z: -12, axis: 'x' },
    { id: 'cw_reg_mkt', label: 'Bölge Marketi Yaya Geçidi', x: 1025, z: -42, axis: 'x' },
    { id: 'cw_reg_madasco', label: 'Madasco Express Yaya Geçidi', x: 1025, z: 42, axis: 'x' },
    { id: 'cw_stadium', label: 'Stadyum & Pist Yaya Geçidi', x: -120, z: 288, axis: 'x' },
    { id: 'cw_alaz_kadir_campus', label: 'Alaz Kadir Okullar Kampüsü Yaya Geçidi', x: -60, z: 120, axis: 'z' },
  ];

  const yellowBoxMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.25 });
  const pushBtnMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

  for (const cw of extraCrosswalks) {
    // Draw zebra stripes mesh if outside inner city (|x|>240 or |z|>240 or regional) or mid-block crosswalk
    if (
      Math.abs(cw.x) > 240 ||
      Math.abs(cw.z) > 240 ||
      cw.x > 800 ||
      Math.abs(cw.z % 120) > 15 ||
      cw.id === 'cw_alaz_kadir_campus'
    ) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), crosswalkMat);
      strip.rotation.x = -Math.PI / 2;
      if (cw.axis === 'z') strip.rotation.z = Math.PI / 2;
      strip.position.set(cw.x, 0.042, cw.z);
      scene.add(strip);
    }

    // Build roadside push-button pole with Red & Yellow warning beacons
    const poleX = cw.axis === 'x' ? cw.x + 9.8 : cw.x;
    const poleZ = cw.axis === 'x' ? cw.z : cw.z + 9.8;
    const grp = new THREE.Group();
    grp.position.set(poleX, 0, poleZ);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.1, 8), poleMetalMat);
    pole.position.y = 1.55;
    const btnBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.24), yellowBoxMat);
    btnBox.position.set(0, 1.15, 0);
    const btnFace = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 12), pushBtnMat);
    btnFace.rotation.z = Math.PI / 2;
    btnFace.position.set(-0.13, 1.15, 0);

    const beaconHood = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.28), signBackMat);
    beaconHood.position.y = 3.0;
    const redBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xdc2626,
      emissiveIntensity: 0.2,
    });
    const amberBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
    });
    const redBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), redBeaconMat);
    redBulb.position.set(0, 3.16, 0.13);
    const amberBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), amberBeaconMat);
    amberBulb.position.set(0, 2.86, 0.13);
    const amberBulbBack = amberBulb.clone();
    amberBulbBack.position.z = -0.13;
    const redBulbBack = redBulb.clone();
    redBulbBack.position.z = -0.13;

    grp.add(pole, btnBox, btnFace, beaconHood, redBulb, amberBulb, redBulbBack, amberBulbBack);
    scene.add(grp);

    crosswalkButtons.push({
      id: cw.id,
      label: cw.label,
      x: poleX,
      z: poleZ,
      axis: cw.axis,
      amberBeaconMat,
      redBeaconMat,
      activeTimer: 0,
    });
  }

  // === 6. TUNNEL ON NORTH ARTERIAL (z = -360, x: -205..-155) ===
  const tunnelMinX = -205;
  const tunnelMaxX = -155;
  const tunnelLen = tunnelMaxX - tunnelMinX;
  const tunnelCenterX = (tunnelMinX + tunnelMaxX) / 2;
  const tunnelZ = -360;
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
  const roofHillMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.92 });
  const stripMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfef08a,
    emissiveIntensity: 1.5,
  });

  const tWallN = new THREE.Mesh(new THREE.BoxGeometry(tunnelLen, 6.8, 1.4), wallMat);
  tWallN.position.set(tunnelCenterX, 3.4, tunnelZ - 10.4);
  const tWallS = new THREE.Mesh(new THREE.BoxGeometry(tunnelLen, 6.8, 1.4), wallMat);
  tWallS.position.set(tunnelCenterX, 3.4, tunnelZ + 10.4);
  const tRoof = new THREE.Mesh(new THREE.BoxGeometry(tunnelLen, 1.2, 22.2), concreteMat);
  tRoof.position.set(tunnelCenterX, 7.2, tunnelZ);
  const tGrassTop = new THREE.Mesh(new THREE.BoxGeometry(tunnelLen - 2, 1.6, 20), roofHillMat);
  tGrassTop.position.set(tunnelCenterX, 8.6, tunnelZ);
  scene.add(tWallN, tWallS, tRoof, tGrassTop);
  addCollider(tunnelCenterX, tunnelZ - 10.4, tunnelLen, 1.4);
  addCollider(tunnelCenterX, tunnelZ + 10.4, tunnelLen, 1.4);

  for (let lx = tunnelMinX + 6; lx <= tunnelMaxX - 6; lx += 8) {
    const ceilingLamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.7), stripMat);
    ceilingLamp.position.set(lx, 6.5, tunnelZ);
    scene.add(ceilingLamp);
  }

  // === 7. CANAL STEEL ARCH BRIDGE ON EAST EXPRESSWAY (z = -240, x: 455..505) ===
  const canalWaterMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.22,
    metalness: 0.15,
  });
  const canalWater = new THREE.Mesh(new THREE.PlaneGeometry(24, 72), canalWaterMat);
  canalWater.rotation.x = -Math.PI / 2;
  canalWater.position.set(480, 0.018, -240);
  scene.add(canalWater);

  const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(50, 0.14, 18.6), bridgeDeckMat);
  bridgeDeck.position.set(480, 0.045, -240);
  scene.add(bridgeDeck);

  const archMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.5, roughness: 0.38 });
  for (const sideZ of [-249.4, -230.6]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(50, 1.0, 0.45), curbMat);
    rail.position.set(480, 0.55, sideZ);
    scene.add(rail);
    for (let s = 0; s < 12; s++) {
      const t0 = s / 12;
      const t1 = (s + 1) / 12;
      const x0 = 456 + t0 * 48;
      const x1 = 456 + t1 * 48;
      const y0 = 0.6 + Math.sin(t0 * Math.PI) * 8.2;
      const y1 = 0.6 + Math.sin(t1 * Math.PI) * 8.2;
      const len = Math.hypot(x1 - x0, y1 - y0);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.15, 0.55, 0.55), archMat);
      seg.position.set((x0 + x1) / 2, (y0 + y1) / 2, sideZ);
      seg.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      scene.add(seg);
      if (s % 2 === 1) {
        const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, y0 - 0.5, 6), poleMetalMat);
        hanger.position.set(x0, 0.5 + (y0 - 0.5) / 2, sideZ);
        scene.add(hanger);
      }
    }
  }

  // === 8. TRAM / RAILWAY CROSSING BARRIERS ALONG CENTRAL x = 0 ===
  const barrierArmMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
  const barrierStripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  for (const tz of [-240, -120, 120, 240]) {
    const redLMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xdc2626,
      emissiveIntensity: 0.15,
    });
    const buildGateSide = (px: number, pz: number, dirSign: number) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.4, 8), poleMetalMat);
      post.position.set(px, 0.7, pz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), redLMat);
      bulb.position.set(px, 1.55, pz);
      scene.add(post, bulb);

      const armPivot = new THREE.Group();
      armPivot.position.set(px, 1.05, pz);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.12), barrierArmMat);
      bar.position.x = dirSign * 2.6;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), barrierStripeMat);
      stripe.position.x = dirSign * 2.6;
      armPivot.add(bar, stripe);
      scene.add(armPivot);
      return armPivot;
    };

    const armLeft = buildGateSide(-4.8, tz - 10.4, 1);
    const armRight = buildGateSide(4.8, tz + 10.4, -1);
    tramBarriers.push({ z: tz, armLeft, armRight, redLightMat: redLMat });
  }

  // === 9. ROADWORKS WITH CONES, BARRIERS & ANIMATED MAINTENANCE CREW ===
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
  const coneBaseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.65 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe0ac69, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

  const roadworkSites = [
    { x: 180, z: 124.8, vertical: false },
    { x: -235.2, z: -180, vertical: true },
  ];
  for (const site of roadworkSites) {
    const amberFlash = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
    });
    roadworkBeaconMats.push(amberFlash);

    for (let k = -2; k <= 2; k++) {
      const cx = site.vertical ? site.x + 1.8 : site.x + k * 5.2;
      const cz = site.vertical ? site.z + k * 5.2 : site.z - 1.8;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.7, 10), coneMat);
      cone.position.set(cx, 0.35, cz);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), coneBaseMat);
      base.position.set(cx, 0.04, cz);
      scene.add(cone, base);
    }

    const barrier = new THREE.Mesh(
      new THREE.BoxGeometry(site.vertical ? 0.6 : 9.2, 1.0, site.vertical ? 9.2 : 0.6),
      barrierArmMat
    );
    barrier.position.set(site.x, 0.5, site.z);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), amberFlash);
    beacon.position.set(site.x, 1.2, site.z);
    scene.add(barrier, beacon);

    // Worker in high-vis vest
    const wGrp = new THREE.Group();
    wGrp.position.set(site.x + (site.vertical ? -1.4 : 0), 0, site.z + (site.vertical ? 0 : 1.5));
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.28), pantsMat);
    legs.position.y = 0.42;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.3), vestMat);
    torso.position.y = 1.16;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), skinMat);
    head.position.y = 1.66;
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
    helmet.position.y = 1.7;
    const armRight = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.55, 0.15), vestMat);
    armRight.position.set(0.32, 1.2, 0);
    wGrp.add(legs, torso, head, helmet, armRight);
    scene.add(wGrp);
    roadworkWorkers.push({ group: wGrp, armRight, phase: site.x * 0.1 });
  }

  // === 10. BIKE LANES, BUS LANES, MANHOLE COVERS (INSTANCED) & HIGHWAY GUARDRAILS (INSTANCED) ===
  const bikeLaneMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
  const busLaneMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78 });
  for (const bx of [-120, 120]) {
    const bikeStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 680), bikeLaneMat);
    bikeStrip.rotation.x = -Math.PI / 2;
    bikeStrip.position.set(bx + 7.9, 0.036, 0);
    scene.add(bikeStrip);
  }
  const coastBike = new THREE.Mesh(new THREE.PlaneGeometry(680, 1.7), bikeLaneMat);
  coastBike.rotation.x = -Math.PI / 2;
  coastBike.position.set(0, 0.036, 367.9);
  scene.add(coastBike);

  const busLaneEW = new THREE.Mesh(new THREE.PlaneGeometry(460, 2.2), busLaneMat);
  busLaneEW.rotation.x = -Math.PI / 2;
  busLaneEW.position.set(0, 0.037, -7.2);
  scene.add(busLaneEW);

  // Instanced manhole covers across road network (> 20 identical objects)
  const manholeGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.04, 12);
  const manholeMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.4 });
  const manholeCoords: Array<[number, number]> = [];
  for (const r of [-240, -120, 0, 120, 240]) {
    for (let p = -300; p <= 300; p += 100) {
      manholeCoords.push([r + 2.8, p + 18]);
      manholeCoords.push([p - 18, r - 2.8]);
    }
  }
  const manholeInst = new THREE.InstancedMesh(manholeGeo, manholeMat, manholeCoords.length);
  const dummy = new THREE.Object3D();
  manholeCoords.forEach(([mx, mz], idx) => {
    dummy.position.set(mx, 0.038, mz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    manholeInst.setMatrixAt(idx, dummy.matrix);
  });
  manholeInst.computeBoundingSphere();
  scene.add(manholeInst);

  // Instanced Steel Highway Guardrails along North & East Expressways
  const railGeo = new THREE.BoxGeometry(8.5, 0.55, 0.16);
  const guardrailMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.35 });
  const guardrailTransforms: Array<{ x: number; z: number; rotY: number }> = [];
  for (let gx = 372; gx <= 548; gx += 9) {
    if (gx >= 452 && gx <= 508) continue; // bridge has own parapets
    guardrailTransforms.push({ x: gx, z: -249.6, rotY: 0 });
    guardrailTransforms.push({ x: gx, z: -230.4, rotY: 0 });
  }
  for (let gz = -445; gz <= -372; gz += 9) {
    guardrailTransforms.push({ x: -9.6, z: gz, rotY: Math.PI / 2 });
    guardrailTransforms.push({ x: 9.6, z: gz, rotY: Math.PI / 2 });
  }
  const guardrailInst = new THREE.InstancedMesh(railGeo, guardrailMat, guardrailTransforms.length);
  guardrailTransforms.forEach((gt, idx) => {
    dummy.position.set(gt.x, 0.62, gt.z);
    dummy.rotation.set(0, gt.rotY, 0);
    dummy.updateMatrix();
    guardrailInst.setMatrixAt(idx, dummy.matrix);
  });
  guardrailInst.computeBoundingSphere();
  scene.add(guardrailInst);

  // === 11. EDS SPEED CAMERAS & LIVE ELECTRONIC VMS / SPEED BOARDS ===
  const speedCameraSpots: Array<{ id: string; label: string; x: number; z: number; limit: number }> = [
    { id: 'eds_center_n', label: 'EDS Merkez Kuzey (50)', x: 10.5, z: -85, limit: 50 },
    { id: 'eds_school_e', label: 'EDS Okul Bölgesi (30)', x: 130.5, z: -285, limit: 30 },
    { id: 'eds_hosp_e', label: 'EDS Hastane Önü (30)', x: 130.5, z: -55, limit: 30 },
    { id: 'eds_mall_w', label: 'EDS Oli Mall Bulvarı (70)', x: -78, z: 10.5, limit: 70 },
    { id: 'eds_ring_s', label: 'EDS Sahil Çevre Yolu (90)', x: 90, z: 370.5, limit: 90 },
    { id: 'eds_east_hw', label: 'EDS Doğu Otobanı (110)', x: 428, z: -229.5, limit: 110 },
    { id: 'eds_north_hw', label: 'EDS Kuzey Otobanı (120)', x: 10.5, z: -412, limit: 120 },
    { id: 'eds_reg', label: 'EDS Bölge Merkezi (50)', x: 1034, z: -45, limit: 50 },
  ];

  const camBodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.4 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.2, metalness: 0.8 });
  for (const sc of speedCameraSpots) {
    const grp = new THREE.Group();
    grp.position.set(sc.x, 0, sc.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8), poleMetalMat);
    pole.position.y = 2.6;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.14), poleMetalMat);
    arm.position.set(-0.6, 5.1, 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.72), camBodyMat);
    box.position.set(-1.15, 4.95, 0);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 10), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(-1.15, 4.92, 0.38);
    const flashMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 0.1,
    });
    const flash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), flashMat);
    flash.position.set(-1.15, 5.08, 0.37);
    grp.add(pole, arm, box, lens, flash);
    scene.add(grp);
    speedCameras.push({
      id: sc.id,
      label: sc.label,
      x: sc.x,
      z: sc.z,
      speedLimitKmh: sc.limit,
      flashMat,
      flashTimer: 0,
    });
  }

  // Electronic VMS Highway & Urban Information Boards
  const vmsSpots: Array<{ id: string; x: number; z: number; rotY: number; kind: 'speed' | 'highway' }> = [
    { id: 'vms_center', x: 0, z: -158, rotY: 0, kind: 'highway' },
    { id: 'vms_east', x: 405, z: -240, rotY: -Math.PI / 2, kind: 'highway' },
    { id: 'vms_north', x: 0, z: -385, rotY: 0, kind: 'speed' },
    { id: 'vms_south', x: 120, z: 162, rotY: Math.PI, kind: 'highway' },
    { id: 'vms_reg', x: 1025, z: -72, rotY: 0, kind: 'speed' },
  ];

  const vmsFrameMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.45, metalness: 0.5 });
  for (const vs of vmsSpots) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    });

    const grp = new THREE.Group();
    grp.position.set(vs.x, 0, vs.z);
    grp.rotation.y = vs.rotY;
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.8, 8), poleMetalMat);
    pL.position.set(-9.8, 3.4, 0);
    const pR = pL.clone();
    pR.position.set(9.8, 3.4, 0);
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.35, 0.35), poleMetalMat);
    crossBeam.position.set(0, 6.7, 0);
    const screenBox = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 2.5, 0.42),
      [vmsFrameMat, vmsFrameMat, vmsFrameMat, vmsFrameMat, mat, mat]
    );
    screenBox.position.set(0, 6.7, 0);
    grp.add(pL, pR, crossBeam, screenBox);
    scene.add(grp);

    electronicBoards.push({ id: vs.id, x: vs.x, z: vs.z, mat, tex, ctx, canvas, kind: vs.kind });
  }

  let lastVmsKey = '';
  const updateVmsText = (line1: string, line2: string, speedLimit: number, key: string) => {
    if (key === lastVmsKey) return;
    lastVmsKey = key;
    for (const b of electronicBoards) {
      const { ctx, canvas, tex, kind } = b;
      ctx.fillStyle = '#070a0f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

      if (kind === 'speed') {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(82, 96, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#070a0f';
        ctx.beginPath();
        ctx.arc(82, 96, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '900 42px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(speedLimit), 82, 98);

        ctx.fillStyle = '#fbbf24';
        ctx.font = '800 28px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(line1, 158, 72);
        ctx.fillStyle = '#38bdf8';
        ctx.font = '700 22px system-ui, sans-serif';
        ctx.fillText(line2, 158, 126);
      } else {
        ctx.fillStyle = '#fbbf24';
        ctx.font = '900 32px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(line1, 256, 68);
        ctx.fillStyle = '#a3e635';
        ctx.font = '700 24px system-ui, sans-serif';
        ctx.fillText(line2, 256, 128);
      }
      tex.needsUpdate = true;
    }
  };
  updateVmsText('OLİPSTAN TRAFİK KONTROL', 'SAĞDAN SÜR · YAYA GEÇİTLERİNE YOL VER', 50, 'init');

  let currentlyWet = false;
  const setWetRoads = (isWet: boolean) => {
    if (isWet === currentlyWet) return;
    currentlyWet = isWet;
    roadMatEW.roughness = isWet ? 0.24 : 0.8;
    roadMatEW.metalness = isWet ? 0.34 : 0.05;
    roadMatNS.roughness = isWet ? 0.24 : 0.8;
    roadMatNS.metalness = isWet ? 0.34 : 0.05;
  };

  return {
    crosswalkButtons,
    electronicBoards,
    speedCameras,
    tramBarriers,
    roadworkWorkers,
    roadworkBeaconMats,
    roundaboutCenters,
    tunnelBounds: { minX: tunnelMinX, maxX: tunnelMaxX, minZ: tunnelZ - 10, maxZ: tunnelZ + 10 },
    bridgeBounds: { minX: 455, maxX: 505, minZ: -250, maxZ: -230 },
    setWetRoads,
    updateVmsText,
  };
}

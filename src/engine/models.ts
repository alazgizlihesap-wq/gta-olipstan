import * as THREE from 'three';
import { CemOutfitPreset, StreetVendorSpot, VehicleType, WeaponId } from '../types/game';
import {
  createOliBanknoteTexture,
  createPepsiAdBadgeTexture,
  createPepsiCanTexture,
  createSignTexture,
  createTrilingualSignTexture,
} from './textures';

export interface VehicleVisual {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  bodyMat: THREE.MeshPhysicalMaterial;
  headlights: THREE.MeshStandardMaterial;
  taillights: THREE.MeshStandardMaterial;
  leftSignalMat?: THREE.MeshStandardMaterial;
  rightSignalMat?: THREE.MeshStandardMaterial;
  reverseMat?: THREE.MeshStandardMaterial;
  fogMat?: THREE.MeshStandardMaterial;
  wipers?: THREE.Object3D[];
  plateNumber?: string;
  sirenRed?: THREE.MeshStandardMaterial;
  sirenBlue?: THREE.MeshStandardMaterial;
  mainRotor?: THREE.Object3D;
  tailRotor?: THREE.Object3D;
  propeller?: THREE.Object3D;
  rocketPlume?: THREE.Mesh;
  missilePods?: THREE.Object3D[];
  halfWidth: number;
  halfLength: number;
}

export interface HumanoidVisual {
  group: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  hairMat?: THREE.MeshStandardMaterial;
  shirtMat?: THREE.MeshStandardMaterial;
  pantsMat?: THREE.MeshStandardMaterial;
  shoeMat?: THREE.MeshStandardMaterial;
  capGroup?: THREE.Group;
  capMat?: THREE.MeshStandardMaterial;
  chainMesh?: THREE.Mesh;
  sunglassesGroup?: THREE.Group;
  handbagMesh?: THREE.Mesh;
  phoneMesh?: THREE.Mesh;
  stripeMat?: THREE.MeshStandardMaterial;
  stripeMeshes?: THREE.Mesh[];
  weaponMount?: THREE.Group;
  weaponMeshes?: Partial<Record<WeaponId, THREE.Object3D>>;
  handNote: THREE.Mesh;
  parachuteGroup?: THREE.Group;
}

export interface HumanoidStyleOptions {
  roleVariant?: 'default' | 'diva' | 'keko' | 'cem';
  capColor?: number;
  hasChain?: boolean;
  hasSunglasses?: boolean;
  hasHandbag?: boolean;
  hasPhone?: boolean;
  stripeColor?: number;
  shoeColor?: number;
  includeWeaponRig?: boolean;
}

export interface WavingFlag {
  mesh: THREE.Mesh;
  basePositions: Float32Array;
  width: number;
  phase: number;
  topY: number;
  halfMastY: number;
  isOlipstan: boolean;
}

const sharedWheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14);
sharedWheelGeo.rotateZ(Math.PI / 2);

const sharedRimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.32, 10);
sharedRimGeo.rotateZ(Math.PI / 2);

const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9, metalness: 0.05 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.85 });
const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x1e293b,
  roughness: 0.08,
  metalness: 0.1,
  clearcoat: 1.0,
  clearcoatRoughness: 0.05,
});
const bumperMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.7, metalness: 0.2 });

let _plateCounter = 100;
const _plateTexCache = new Map<string, THREE.CanvasTexture>();

function generatePlateNumber(type: VehicleType): string {
  _plateCounter = (_plateCounter + 17) % 8999;
  const num = String(1000 + _plateCounter);
  if (type === 'olip_police') return `OL 155 ${num.slice(1)}`;
  if (type === 'olip_ambulance') return `OL 112 ${num.slice(1)}`;
  if (type === 'olip_fire') return `OL 110 ${num.slice(1)}`;
  if (type === 'taxi') return `OL 34 T ${num}`;
  if (type === 'aloto_bus' || type === 'school_bus' || type === 'staff_shuttle') return `OL 06 B ${num}`;
  const cities = ['34', '06', '35', '01', '77'];
  const letters = ['OLP', 'ALZ', 'MSR', 'OL', 'TR'];
  const c = cities[_plateCounter % cities.length];
  const l = letters[_plateCounter % letters.length];
  return `OL ${c} ${l} ${num.slice(1)}`;
}

function getLicensePlateMat(plateText: string, isPolice: boolean, maxAniso: number): THREE.MeshBasicMaterial {
  let tex = _plateTexCache.get(plateText);
  if (!tex) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = isPolice ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = isPolice ? '#1d4ed8' : '#166534';
    ctx.fillRect(0, 0, 34, 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OL', 17, 36);
    ctx.fillStyle = isPolice ? '#f8fafc' : '#09090b';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(plateText, 144, 34);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 60);
    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, maxAniso);
    _plateTexCache.set(plateText, tex);
  }
  return new THREE.MeshBasicMaterial({ map: tex });
}

export function createVehicleMesh(
  type: VehicleType,
  bodyColor: number,
  maxAniso: number
): VehicleVisual {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.28,
    metalness: 0.45,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const headlights = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const taillights = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });

  let width = 2.0;
  let length = 4.4;
  let chassisH = 0.72;
  let wheelScale = 1.0;

  if (type === 'aloto_bus') {
    width = 2.55;
    length = 9.6;
    chassisH = 1.65;
    wheelScale = 1.28;
  } else if (type === 'school_bus' || type === 'staff_shuttle') {
    width = 2.25;
    length = 6.5;
    chassisH = 1.45;
    wheelScale = 1.12;
  } else if (type === 'cargo_truck' || type === 'olip_fire' || type === 'armored_bank_truck') {
    width = 2.4;
    length = type === 'armored_bank_truck' ? 6.6 : 7.4;
    chassisH = 1.3;
    wheelScale = 1.22;
  } else if (type === 'olip_ambulance') {
    width = 2.25;
    length = 5.8;
    chassisH = 1.2;
    wheelScale = 1.1;
  } else if (type === 'suv' || type === 'mossernam_suvella' || type === 'olip_police') {
    width = 2.1;
    length = 4.75;
    chassisH = 0.88;
    wheelScale = 1.08;
  } else if (type === 'pickup') {
    width = 2.15;
    length = 5.1;
    chassisH = 0.86;
    wheelScale = 1.12;
  } else if (type === 'luxury') {
    width = 2.08;
    length = 4.65;
    chassisH = 0.58;
    wheelScale = 1.0;
  } else if (type === 'motorcycle') {
    width = 0.82;
    length = 2.3;
    chassisH = 0.52;
    wheelScale = 0.86;
  } else if (type === 'helicopter') {
    width = 2.6;
    length = 7.4;
    chassisH = 1.6;
    wheelScale = 1.0;
  } else if (type === 'airplane') {
    width = 11.4;
    length = 10.6;
    chassisH = 1.8;
    wheelScale = 0.85;
  } else if (type === 'olip_speedboat') {
    width = 2.45;
    length = 6.2;
    chassisH = 0.9;
    wheelScale = 1.0;
  } else if (type === 'olip_yacht') {
    width = 3.55;
    length = 9.8;
    chassisH = 1.35;
    wheelScale = 1.0;
  } else if (type === 'space_rocket') {
    width = 6.2;
    length = 6.2;
    chassisH = 28;
    wheelScale = 1.0;
  } else if (type === 'olip_rover') {
    width = 2.45;
    length = 4.6;
    chassisH = 0.72;
    wheelScale = 1.18;
  } else if (type === 'docman_sarjor_missile') {
    width = 2.18;
    length = 5.05;
    chassisH = 0.64;
    wheelScale = 1.06;
  } else if (type === 'docman_meydan_missile') {
    width = 2.24;
    length = 4.95;
    chassisH = 0.62;
    wheelScale = 1.08;
  } else if (type === 'docman_trx_missile') {
    width = 2.38;
    length = 5.45;
    chassisH = 0.96;
    wheelScale = 1.32;
  }

  let sirenRed: THREE.MeshStandardMaterial | undefined;
  let sirenBlue: THREE.MeshStandardMaterial | undefined;
  const missilePods: THREE.Object3D[] = [];

  if (type === 'helicopter') {
    // Sleek OlipHeli H145 Helicopter (drivable in 3D sky!)
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.55, 3.8), bodyMat);
    cabin.position.set(0, 1.65, -0.4);
    cabin.castShadow = true;
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.1, 1.35), glassMat);
    cockpit.position.set(0, 1.6, -2.55);
    const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 4.4, 10), bodyMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 1.82, 3.4);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.2, 0.75), bodyMat);
    tailFin.position.set(0, 2.2, 5.3);
    const oliveStripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.22, 0.24, 3.84),
      new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.35 })
    );
    oliveStripe.position.set(0, 1.25, -0.4);
    group.add(cabin, cockpit, tailBoom, tailFin, oliveStripe);

    const heliTex = createTrilingualSignTexture(
      'مروحية أوليب هيلي',
      'OLİPHELI HAVACILIK',
      'OLIPHELI H145',
      '#0f172a',
      '#ffffff',
      '#84cc16',
      maxAniso
    );
    for (const side of [-1, 1]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.65), new THREE.MeshBasicMaterial({ map: heliTex }));
      decal.position.set(side * 1.1, 1.72, -0.35);
      decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(decal);
    }

    // Skids
    for (const sx of [-1.05, 1.05]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.1, 8), rimMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.14, -0.3);
      const strutF = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), rimMat);
      strutF.position.set(sx * 0.85, 0.55, -1.3);
      const strutR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), rimMat);
      strutR.position.set(sx * 0.85, 0.55, 0.7);
      group.add(skid, strutF, strutR);
    }

    // Main spinning rotor
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 2.75, -0.25);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.5, 8), bumperMat);
    mast.position.y = -0.15;
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.05, 0.26), bumperMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 8.2), bumperMat);
    mainRotor.add(mast, blade1, blade2);
    group.add(mainRotor);

    // Tail rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.2, 2.28, 5.45);
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.35, 0.14), bumperMat);
    tailRotor.add(tBlade);
    group.add(tailRotor);

    return {
      group,
      wheels,
      bodyMat,
      headlights,
      taillights,
      mainRotor,
      tailRotor,
      halfWidth: 1.4,
      halfLength: 3.4,
    };
  }

  if (type === 'airplane') {
    // Sleek OlipAir SkyRunner pilotable aircraft (3-12 composite PBR parts)
    const accentOlive = new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.35, metalness: 0.25 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.78 });

    // 1. Streamlined fuselage + tapered nose cowling + tail cone
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.72, 7.6, 16), bodyMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.set(0, 1.45, 0.2);
    fuselage.castShadow = true;
    const noseCone = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.88, 1.9, 16), bodyMat);
    noseCone.rotation.x = Math.PI / 2;
    noseCone.position.set(0, 1.45, -4.5);
    const tailCone = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.2, 16), bodyMat);
    tailCone.rotation.x = Math.PI / 2;
    tailCone.position.set(0, 1.48, 5.05);
    group.add(fuselage, noseCone, tailCone);

    // 2. Cockpit canopy glass & OlipHavacılık olive stripe
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.78, 2.7), glassMat);
    canopy.position.set(0, 2.02, -1.65);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.2, 7.2), accentOlive);
    stripe.position.set(0, 1.38, 0.1);
    group.add(canopy, stripe);

    // 3. Swept main wings + wingtip navigation lights + underwing turbine pods
    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.2, 2.05), bodyMat);
    mainWing.position.set(0, 1.28, -0.45);
    mainWing.castShadow = true;
    const flapTrim = new THREE.Mesh(new THREE.BoxGeometry(11.65, 0.14, 0.42), accentOlive);
    flapTrim.position.set(0, 1.28, 0.6);
    const strobeL = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.6 })
    );
    strobeL.position.set(-5.85, 1.3, -0.45);
    const strobeR = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.6 })
    );
    strobeR.position.set(5.85, 1.3, -0.45);
    group.add(mainWing, flapTrim, strobeL, strobeR);

    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 2.0, 12), darkMetal);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(side * 2.55, 0.92, -0.55);
      group.add(pod);
    }

    // 4. Tail empennage & OlipAir trilingual livery decals
    const hTail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 1.15), accentOlive);
    hTail.position.set(0, 1.62, 5.1);
    const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.1, 1.55), accentOlive);
    vTail.position.set(0, 2.55, 4.95);
    group.add(hTail, vTail);

    const airTex = createTrilingualSignTexture(
      'طيران أوليب إير',
      'OLİPAİR HAVACILIK',
      'OLIPAIR SKYRUNNER',
      '#0f172a',
      '#ffffff',
      '#84cc16',
      maxAniso
    );
    for (const side of [-1, 1]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.55), new THREE.MeshBasicMaterial({ map: airTex }));
      decal.position.set(side * 0.9, 1.52, 0.7);
      decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(decal);
    }

    // 5. Spinning front nose propeller + spinner cone
    const propeller = new THREE.Group();
    propeller.position.set(0, 1.45, -5.55);
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.65, 12), darkMetal);
    spinner.rotation.x = -Math.PI / 2;
    const pBladeA = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.18, 0.05), darkMetal);
    const pBladeB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.05), darkMetal);
    propeller.add(spinner, pBladeA, pBladeB);
    group.add(propeller);

    // 6. Tricycle landing gear with rolling wheels
    const gearCoords: Array<[number, number]> = [
      [0, -3.5],
      [-1.55, 0.45],
      [1.55, 0.45],
    ];
    for (const [gx, gz] of gearCoords) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 8), rimMat);
      strut.position.set(gx, 0.68, gz);
      const wGrp = new THREE.Group();
      wGrp.position.set(gx, 0.28, gz);
      const tire = new THREE.Mesh(sharedWheelGeo, tireMat);
      tire.scale.setScalar(0.68);
      const rim = new THREE.Mesh(sharedRimGeo, rimMat);
      rim.scale.setScalar(0.68);
      wGrp.add(tire, rim);
      wheels.push(wGrp);
      group.add(strut, wGrp);
    }

    const noseLamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.12), headlights);
    noseLamp.position.set(0, 0.9, -3.65);
    group.add(noseLamp);

    return {
      group,
      wheels,
      bodyMat,
      headlights,
      taillights,
      propeller,
      halfWidth: 4.2,
      halfLength: 5.4,
    };
  }

  if (type === 'space_rocket') {
    // Composite Pilotable Multi-Stage Olipstan Space Rocket (EVERTON Launch System)
    const rocketWhiteMat = bodyMat;
    const rocketOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34, metalness: 0.35 });
    const rocketLimeMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.4, metalness: 0.25 });
    const gantryRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.45 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });

    const coreStage = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 17.5, 18), rocketWhiteMat);
    coreStage.position.y = 10.2;
    coreStage.castShadow = true;

    const upperStage = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 2.15, 7.0, 18), rocketOrangeMat);
    upperStage.position.y = 22.3;
    upperStage.castShadow = true;

    const oliveBand = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.22, 2.2, 18), rocketLimeMat);
    oliveBand.position.y = 13.8;

    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(1.72, 5.4, 18), rocketWhiteMat);
    noseCone.position.y = 28.5;

    // Forward-facing Command Capsule Canopy (-Z is forward heading)
    const commandWindow = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.95, 0.55), glassMat);
    commandWindow.position.set(0, 22.8, -1.78);
    const navBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.8 })
    );
    navBeacon.position.set(0, 31.3, 0);

    // Main central bell nozzle
    const mainNozzle = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.65, 1.9, 14), nozzleMat);
    mainNozzle.position.y = 0.95;

    const hullSign = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 3.0, 4.5),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('OLİPSTAN SPACE', 'EVERTON ROKETİ', '#0f172a', '#ffffff', '#f97316', maxAniso),
        roughness: 0.35,
      })
    );
    hullSign.position.y = 9.6;

    group.add(coreStage, upperStage, oliveBand, noseCone, commandWindow, navBeacon, mainNozzle, hullSign);

    // 4 Side Boosters, Landing Struts & Aerodynamic Fins
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const bx = Math.cos(ang) * 2.9;
      const bz = Math.sin(ang) * 2.9;
      const booster = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.88, 11.6, 12), rocketWhiteMat);
      booster.position.set(bx, 6.4, bz);
      booster.castShadow = true;
      const bTip = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.0, 12), rocketOrangeMat);
      bTip.position.set(bx, 13.2, bz);
      const bNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 0.9, 10), nozzleMat);
      bNozzle.position.set(bx, 0.45, bz);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.6, 2.1), gantryRedMat);
      fin.position.set(Math.cos(ang) * 3.45, 2.1, Math.sin(ang) * 3.45);
      fin.rotation.y = -ang;
      group.add(booster, bTip, bNozzle, fin);
    }

    const fwdSpot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.25), headlights);
    fwdSpot.position.set(0, 18.2, -2.0);
    const aftTail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.25), taillights);
    aftTail.position.set(0, 18.2, 2.0);
    group.add(fwdSpot, aftTail);

    const rocketPlume = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 12.5, 14),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
    );
    rocketPlume.rotation.x = Math.PI;
    rocketPlume.position.y = -6.0;
    rocketPlume.visible = false;
    group.add(rocketPlume);

    return {
      group,
      wheels,
      bodyMat,
      headlights,
      taillights,
      rocketPlume,
      halfWidth: 3.1,
      halfLength: 3.1,
    };
  }

  if (type === 'olip_rover') {
    // 6-Wheel EVERTON Space Exploration Rover (Gold foil + white composite + radar + solar wing)
    const goldFoilMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.85 });
    const whitePodMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.25 });
    const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.2, metalness: 0.65 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.44, 3.9), goldFoilMat);
    chassis.position.set(0, 0.72, 0);
    chassis.castShadow = true;
    const crewPod = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.88, 2.2), whitePodMat);
    crewPod.position.set(0, 1.32, -0.35);
    crewPod.castShadow = true;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.56, 0.95), glassMat);
    visor.position.set(0, 1.4, -1.18);
    const solarDeck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.3), solarMat);
    solarDeck.position.set(0, 1.08, 1.32);
    const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.05, 8), rimMat);
    mastPole.position.set(0.55, 2.05, 0.3);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.08, 0.22, 12), whitePodMat);
    dish.rotation.x = Math.PI / 3;
    dish.position.set(0.55, 2.55, 0.22);
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.14), headlights);
    ledBar.position.set(0, 1.84, -1.25);
    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.12), taillights);
    rearBar.position.set(0, 0.78, 1.98);
    group.add(chassis, crewPod, visor, solarDeck, mastPole, dish, ledBar, rearBar);

    const roverTex = createSignTexture('EVERTON ROVER', 'AY KEŞİF ARACI', '#0f172a', '#fde047', '#38bdf8', maxAniso);
    for (const side of [-1, 1]) {
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.42), new THREE.MeshBasicMaterial({ map: roverTex }));
      plaque.position.set(side * 0.9, 1.32, -0.35);
      plaque.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(plaque);
    }

    for (const wz of [-1.45, 0, 1.45]) {
      for (const wx of [-1.14, 1.14]) {
        const wPivot = new THREE.Group();
        wPivot.position.set(wx, 0.48, wz);
        const tire = new THREE.Mesh(sharedWheelGeo, tireMat);
        const rim = new THREE.Mesh(sharedRimGeo, goldFoilMat);
        tire.scale.setScalar(1.16);
        rim.scale.setScalar(1.16);
        tire.castShadow = true;
        wPivot.add(tire, rim);
        wheels.push(wPivot);
        group.add(wPivot);
      }
    }

    return {
      group,
      wheels,
      bodyMat,
      headlights,
      taillights,
      halfWidth: 1.35,
      halfLength: 2.35,
    };
  }

  if (type === 'motorcycle') {
    // Sleek 2-wheel sport motorcycle (OlipMoto R1)
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.85), bodyMat);
    tank.position.set(0, 0.88, -0.15);
    tank.castShadow = true;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.72), bumperMat);
    seat.position.set(0, 0.84, 0.52);
    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.62), frameMat);
    engineBlock.position.set(0, 0.52, 0.05);
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.85, 8), rimMat);
    fork.rotation.x = -0.32;
    fork.position.set(0, 0.76, -0.68);
    const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.08), rimMat);
    handleBar.position.set(0, 1.08, -0.52);
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.42), bodyMat);
    cowl.position.set(0, 0.96, -0.68);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.9, 8), rimMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.24, 0.36, 0.42);
    group.add(tank, seat, engineBlock, fork, handleBar, cowl, exhaust);

    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), headlights);
    hl.position.set(0, 0.92, -0.9);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.08), taillights);
    tl.position.set(0, 0.82, 0.92);
    group.add(hl, tl);

    for (const wz of [-0.78, 0.78]) {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(0, 0.36, wz);
      const tire = new THREE.Mesh(sharedWheelGeo, tireMat);
      const rim = new THREE.Mesh(sharedRimGeo, rimMat);
      tire.scale.set(0.65, 0.88, 0.88);
      rim.scale.set(0.68, 0.88, 0.88);
      tire.castShadow = true;
      wheelPivot.add(tire, rim);
      group.add(wheelPivot);
      wheels.push(wheelPivot);
    }

    const motoPlate = generatePlateNumber(type);
    const leftSignalMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.08, roughness: 0.25 });
    const rightSignalMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.08, roughness: 0.25 });
    const lSig = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), leftSignalMat);
    lSig.position.set(-0.24, 0.86, 0.86);
    const rSig = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), rightSignalMat);
    rSig.position.set(0.24, 0.86, 0.86);
    const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.12), getLicensePlateMat(motoPlate, false, maxAniso));
    rearPlate.position.set(0, 0.68, 0.96);
    group.add(lSig, rSig, rearPlate);

    return {
      group,
      wheels,
      bodyMat,
      headlights,
      taillights,
      leftSignalMat,
      rightSignalMat,
      plateNumber: motoPlate,
      halfWidth: 0.55,
      halfLength: 1.25,
    };
  }

  if (type === 'olip_speedboat' || type === 'olip_yacht') {
    const isYacht = type === 'olip_yacht';
    const deckMat = new THREE.MeshStandardMaterial({
      color: isYacht ? 0xb45309 : 0xe2e8f0,
      roughness: 0.65,
      metalness: 0.08,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: isYacht ? 0x608400 : 0x0f172a,
      roughness: 0.35,
      metalness: 0.45,
    });
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });

    const hullLen = isYacht ? 7.6 : 4.6;
    const hullH = isYacht ? 1.25 : 0.78;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(width, hullH, hullLen), bodyMat);
    hull.position.set(0, hullH * 0.45, isYacht ? 0.8 : 0.55);
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    // Pointed bow prow (oriented toward -Z forward)
    const bow = new THREE.Mesh(new THREE.ConeGeometry(width * 0.64, isYacht ? 2.6 : 1.9, 4), bodyMat);
    bow.rotation.y = Math.PI / 4;
    bow.rotation.x = -Math.PI / 2;
    bow.scale.set(1.0, 1.0, hullH / (width * 0.9));
    bow.position.set(0, hullH * 0.45, isYacht ? -3.9 : -2.5);
    bow.castShadow = true;
    group.add(bow);

    // Side waterline trim stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, isYacht ? 0.22 : 0.16, hullLen + 0.1), trimMat);
    stripe.position.set(0, hullH * 0.62, isYacht ? 0.8 : 0.55);
    group.add(stripe);

    // Teak or fiberglass upper deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.24, 0.14, hullLen - 0.3),
      deckMat
    );
    deck.position.set(0, hullH * 0.92, isYacht ? 0.85 : 0.6);
    group.add(deck);

    // Wraparound cockpit windshield & seats
    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.36, isYacht ? 0.78 : 0.52, isYacht ? 2.8 : 1.35),
      glassMat
    );
    windshield.position.set(0, hullH * 1.15, isYacht ? -0.35 : -0.35);
    group.add(windshield);

    const helm = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 0.46, 0.7), trimMat);
    helm.position.set(0, hullH * 1.05, isYacht ? 1.25 : 0.65);
    group.add(helm);

    if (isYacht) {
      // Upper flybridge sun-deck & radar arch
      const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(width - 0.55, 0.58, 3.6), bodyMat);
      upperDeck.position.set(0, hullH * 1.48, 0.75);
      upperDeck.castShadow = true;
      const radarArch = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.85, 0.28), trimMat);
      radarArch.position.set(0, hullH * 2.0, 1.55);
      const radarDome = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.26, 12), deckMat);
      radarDome.position.set(0, hullH * 2.52, 1.55);
      const swimPlatform = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.16, 0.95), deckMat);
      swimPlatform.position.set(0, 0.28, 4.95);
      group.add(upperDeck, radarArch, radarDome, swimPlatform);
    } else {
      // Twin stern outboard engines for speedboat
      for (const mx of [-0.45, 0.45]) {
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.44), motorMat);
        cowl.position.set(mx, 0.68, 3.02);
        const skeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.22), motorMat);
        skeg.position.set(mx, 0.25, 3.06);
        group.add(cowl, skeg);
      }
    }

    // Trilingual OlipMarin hull plaque on both port & starboard sides
    const marineTex = createTrilingualSignTexture(
      isYacht ? 'يخت أوليب مارين الفاخر' : 'قارب أوليب مارين السريع',
      isYacht ? 'OLİPMARİN LÜKS YAT' : 'OLİPMARİN SÜRAT TEKNESİ',
      isYacht ? 'OLIPMARIN LUXURY YACHT' : 'OLIPMARIN SPEEDBOAT',
      '#0c4a6e',
      '#ffffff',
      '#facc15',
      maxAniso
    );
    const decalMat = new THREE.MeshBasicMaterial({ map: marineTex });
    const decalLen = isYacht ? 3.2 : 2.1;
    const decalH = isYacht ? 0.56 : 0.42;
    for (const side of [-1, 1]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(decalLen, decalH), decalMat);
      decal.position.set(side * (width / 2 + 0.04), hullH * 0.55, isYacht ? 0.8 : 0.55);
      decal.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
      group.add(decal);
    }

    // Bow spotlight & Port (red) / Starboard (green) navigation lights
    const bowLamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.14), headlights);
    bowLamp.position.set(0, hullH * 0.92, isYacht ? -4.3 : -2.85);
    const portNav = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 })
    );
    portNav.position.set(-width / 2 + 0.06, hullH * 1.0, isYacht ? -1.4 : -0.9);
    const stbdNav = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.4 })
    );
    stbdNav.position.set(width / 2 - 0.06, hullH * 1.0, isYacht ? -1.4 : -0.9);
    const sternLight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.12), taillights);
    sternLight.position.set(0, hullH * 1.05, isYacht ? 4.55 : 2.85);
    group.add(bowLamp, portNav, stbdNav, sternLight);

    return {
      group,
      wheels,
      bodyMat,
      headlights,
      taillights,
      halfWidth: isYacht ? 1.85 : 1.3,
      halfLength: isYacht ? 4.9 : 3.1,
    };
  }

  // Primary lower hull
  if (type === 'aloto_bus') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(width, 2.35, length), bodyMat);
    hull.position.y = 1.68;
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    // Side windows band
    const winBand = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.9, length - 0.8), glassMat);
    winBand.position.y = 2.18;
    group.add(winBand);

    // Roof AC pods
    const acMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6, metalness: 0.1 });
    for (const zOff of [-2.0, 1.5]) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 1.4), acMat);
      ac.position.set(0, 2.98, zOff);
      group.add(ac);
    }

    // Aloto destination sign (Trilingual)
    const signTex = createTrilingualSignTexture(
      'حافلة ألوطو · خط أوليبلي',
      'ALOTO OTOBÜSÜ',
      'ALOTO CITY BUS',
      '#0f172a',
      '#fde047',
      '#22c55e',
      maxAniso
    );
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.56),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    sign.position.set(0, 2.65, -length / 2 - 0.02);
    sign.rotation.y = Math.PI;
    group.add(sign);
  } else if (type === 'school_bus' || type === 'staff_shuttle') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(width, 1.75, length), bodyMat);
    hull.position.y = 1.38;
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    // Nose hood
    const hood = new THREE.Mesh(new THREE.BoxGeometry(width - 0.15, 0.85, 1.15), bodyMat);
    hood.position.set(0, 0.92, -length / 2 - 0.35);
    hood.castShadow = true;
    group.add(hood);

    const winBand = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.68, length - 0.7), glassMat);
    winBand.position.y = 1.76;
    group.add(winBand);

    const stripeColor = type === 'school_bus' ? 0x18181b : 0x1d4ed8;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.05, 0.2, length + 0.02),
      new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.5 })
    );
    stripe.position.y = 1.1;
    group.add(stripe);

    const signTex = createSignTexture(
      type === 'school_bus' ? 'OKUL SERVİSİ' : 'PERSONEL SERVİSİ',
      type === 'school_bus' ? 'ALAZ KADİR OKULU' : 'OLİPSTAN KURUMSAL',
      type === 'school_bus' ? '#facc15' : '#1e3a8a',
      type === 'school_bus' ? '#18181b' : '#ffffff',
      '#608400',
      maxAniso
    );
    const roofSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.32, 0.18),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    roofSign.position.set(0, 2.4, -length / 2 + 0.6);
    group.add(roofSign);
  } else if (type === 'cargo_truck') {
    // Cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 1.75, 2.1), bodyMat);
    cab.position.set(0, 1.38, -length / 2 + 1.15);
    cab.castShadow = true;
    group.add(cab);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(width - 0.25, 0.75, 0.1), glassMat);
    windshield.position.set(0, 1.65, -length / 2 + 0.08);
    group.add(windshield);

    // Cargo box
    const cargoTex = createSignTexture('OLİPCARGO', 'HIZLI TESLİMAT', '#f8fafc', '#ea580c', '#18181b', maxAniso);
    const cargoMat = new THREE.MeshStandardMaterial({ map: cargoTex, roughness: 0.55 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(width, 2.25, length - 2.3), cargoMat);
    box.position.set(0, 1.68, 1.1);
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);
  } else if (type === 'pickup') {
    const lower = new THREE.Mesh(new THREE.BoxGeometry(width, chassisH, length), bodyMat);
    lower.position.y = 0.84;
    lower.castShadow = true;
    group.add(lower);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.85, 2.0), bodyMat);
    cab.position.set(0, 1.65, -0.55);
    cab.castShadow = true;
    group.add(cab);

    const win = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.58, 1.8), glassMat);
    win.position.set(0, 1.68, -0.55);
    group.add(win);

    // Bed liner
    const bed = new THREE.Mesh(new THREE.BoxGeometry(width - 0.35, 0.35, 1.9), bumperMat);
    bed.position.set(0, 1.15, 1.45);
    group.add(bed);
  } else if (type === 'olip_ambulance') {
    // White Ambulance cab + medical box + red/olive stripes + strobes
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 1.5, 1.8), bodyMat);
    cab.position.set(0, 1.15, -length / 2 + 1.0);
    cab.castShadow = true;
    const medBox = new THREE.Mesh(new THREE.BoxGeometry(width, 2.05, length - 1.9), bodyMat);
    medBox.position.set(0, 1.48, 0.95);
    medBox.castShadow = true;
    const win = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.62, 0.12), glassMat);
    win.position.set(0, 1.5, -length / 2 + 0.1);
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.04, 0.24, length - 1.85),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
    );
    stripe.position.set(0, 1.05, 0.95);
    group.add(cab, medBox, win, stripe);

    const ambTex = createSignTexture('OLİP AMBULANS', '112 ACİL SAĞLIK', '#f8fafc', '#dc2626', '#608400', maxAniso);
    for (const side of [-1, 1]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.65), new THREE.MeshBasicMaterial({ map: ambTex }));
      decal.position.set(side * (width / 2 + 0.03), 1.68, 0.95);
      decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(decal);
    }

    sirenRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.4 });
    sirenBlue = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.4 });
    const bRed = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.34), sirenRed);
    bRed.position.set(-0.4, 2.6, -1.2);
    const bBlue = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.34), sirenBlue);
    bBlue.position.set(0.4, 2.6, -1.2);
    group.add(bRed, bBlue);
  } else if (type === 'olip_fire') {
    // Red Fire Truck with silver ladder rack, water pump panels, and strobes
    const fireRedMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.28, clearcoat: 0.85 });
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, 2.0, 2.2), fireRedMat);
    cab.position.set(0, 1.5, -length / 2 + 1.15);
    cab.castShadow = true;
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, 2.1, length - 2.3), fireRedMat);
    body.position.set(0, 1.55, 1.15);
    body.castShadow = true;
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 });
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 1.2, 3.2), shutterMat);
    shutter.position.set(0, 1.4, 1.15);
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, length - 1.2), rimMat);
    ladder.position.set(0, 2.75, 0.6);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(width - 0.22, 0.78, 0.1), glassMat);
    windshield.position.set(0, 1.85, -length / 2 + 0.08);
    group.add(cab, body, shutter, ladder, windshield);

    const fireTex = createSignTexture('OLİP İTFAİYE', '110 ACİL KURTARMA', '#991b1b', '#ffffff', '#facc15', maxAniso);
    for (const side of [-1, 1]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.65), new THREE.MeshBasicMaterial({ map: fireTex }));
      decal.position.set(side * (width / 2 + 0.03), 2.18, 1.15);
      decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(decal);
    }

    sirenRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.45 });
    sirenBlue = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.45 });
    const fRed = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.34), sirenRed);
    fRed.position.set(-0.42, 2.62, -length / 2 + 1.0);
    const fBlue = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.34), sirenBlue);
    fBlue.position.set(0.42, 2.62, -length / 2 + 1.0);
    group.add(fRed, fBlue);
  } else if (type === 'armored_bank_truck') {
    // Armored Central Bank Cash Transport Vehicle
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.72 });
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 1.75, 2.0), armorMat);
    cab.position.set(0, 1.38, -length / 2 + 1.05);
    cab.castShadow = true;
    const vaultBody = new THREE.Mesh(new THREE.BoxGeometry(width, 2.15, length - 2.1), armorMat);
    vaultBody.position.set(0, 1.58, 1.05);
    vaultBody.castShadow = true;
    const goldBand = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.04, 0.24, length - 2.05),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 })
    );
    goldBand.position.set(0, 1.25, 1.05);
    const armoredWin = new THREE.Mesh(new THREE.BoxGeometry(width - 0.32, 0.5, 0.1), glassMat);
    armoredWin.position.set(0, 1.72, -length / 2 + 0.06);
    group.add(cab, vaultBody, goldBand, armoredWin);

    const bankTex = createTrilingualSignTexture(
      'نقل أموال مصرف أوليبستان',
      'MERKEZ BANKASI ZIRHLI ARAÇ',
      'ARMORED CASH TRANSPORT',
      '#0f172a',
      '#fef08a',
      '#eab308',
      maxAniso
    );
    for (const side of [-1, 1]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.9), new THREE.MeshBasicMaterial({ map: bankTex }));
      decal.position.set(side * (width / 2 + 0.03), 1.88, 1.05);
      decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(decal);
    }

    sirenRed = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.5 });
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.24, 10), sirenRed);
    beacon.position.set(0, 2.75, -length / 2 + 1.0);
    group.add(beacon);
  } else if (
    type === 'docman_sarjor_missile' ||
    type === 'docman_meydan_missile' ||
    type === 'docman_trx_missile'
  ) {
    // Copyright-free DOÇMAN Missile Cars (widebody American muscle & off-road truck tributes)
    const satinBlack = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.4 });
    const chromeAccent = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.25 });
    const podBodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 });
    const missileTubeMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.42, metalness: 0.5 });
    const warheadMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      roughness: 0.28,
      metalness: 0.4,
    });
    const amberMarkerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });

    const addMissileTube = (parent: THREE.Object3D, lx: number, ly: number, lz: number, tubeLen = 1.25) => {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, tubeLen, 10), missileTubeMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(lx, ly, lz);
      tube.castShadow = true;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.3, 10), warheadMat);
      tip.rotation.x = -Math.PI / 2;
      tip.position.set(lx, ly, lz - tubeLen * 0.5 - 0.14);
      parent.add(tube, tip);
    };

    if (type === 'docman_trx_missile') {
      // DOÇMAN KocaBoğa 4x4 Füze (Lifted wide-track desert muscle truck + 6-tube bed launcher)
      const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(width, chassisH, length), bodyMat);
      lowerBody.position.set(0, 0.58 + chassisH / 2, 0);
      lowerBody.castShadow = true;
      lowerBody.receiveShadow = true;
      group.add(lowerBody);

      // Raised crew cab + windshield + bull bar
      const cab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 0.92, 2.35), bodyMat);
      cab.position.set(0, 0.58 + chassisH + 0.42, -0.58);
      cab.castShadow = true;
      const win = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, 0.62, 2.15), glassMat);
      win.position.set(0, 0.58 + chassisH + 0.44, -0.58);
      const hoodScoop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 1.3), satinBlack);
      hoodScoop.position.set(0, 0.58 + chassisH + 0.09, -1.85);
      group.add(cab, win, hoodScoop);

      // Wide black off-road fender flares & front skid plate
      for (const side of [-1, 1]) {
        for (const fz of [-length * 0.32, length * 0.32]) {
          const flare = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 1.18), satinBlack);
          flare.position.set(side * (width / 2 + 0.05), 0.96, fz);
          group.add(flare);
        }
      }
      const skidPlate = new THREE.Mesh(new THREE.BoxGeometry(width - 0.3, 0.36, 0.25), chromeAccent);
      skidPlate.position.set(0, 0.56, -length / 2 - 0.05);
      group.add(skidPlate);

      // Signature 3 amber clearance grille lights + bold split crosshair bar
      const grilleMesh = new THREE.Mesh(new THREE.BoxGeometry(width - 0.46, 0.44, 0.12), satinBlack);
      grilleMesh.position.set(0, 1.12, -length / 2 - 0.02);
      group.add(grilleMesh);
      for (const ax of [-0.26, 0, 0.26]) {
        const amber = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.08), amberMarkerMat);
        amber.position.set(ax, 1.44, -length / 2 - 0.04);
        group.add(amber);
      }

      // Bed roll bar + 6-tube heavy missile launcher rack in the pickup bed
      const rollBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.28, 0.72, 0.18), satinBlack);
      rollBar.position.set(0, 0.58 + chassisH + 0.36, 0.68);
      group.add(rollBar);

      const bedRack = new THREE.Group();
      bedRack.position.set(0, 0.58 + chassisH + 0.28, 1.45);
      bedRack.rotation.x = 0.08; // Slight upward launch cant
      const rackBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.34, 1.35), podBodyMat);
      rackBase.castShadow = true;
      bedRack.add(rackBase);
      for (const rx of [-0.46, 0, 0.46]) {
        for (const ry of [0.22, 0.5]) {
          addMissileTube(bedRack, rx, ry, 0, 1.55);
        }
      }
      group.add(bedRack);
      missilePods.push(bedRack);

      const trxTex = createSignTexture('DOÇMAN KOCABOĞA', '4x4 FÜZE BATARYASI', '#0f172a', '#f8fafc', '#ef4444', maxAniso);
      for (const side of [-1, 1]) {
        const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.44), new THREE.MeshBasicMaterial({ map: trxTex }));
        decal.position.set(side * (width / 2 + 0.02), 1.12, -0.2);
        decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        group.add(decal);
      }
    } else {
      const isCoupe = type === 'docman_meydan_missile';
      // Widebody Dodge-inspired fastback (Şarjör V8) or 2-door retro drag coupe (Meydan 707)
      const lower = new THREE.Mesh(new THREE.BoxGeometry(width, chassisH, length), bodyMat);
      lower.position.y = 0.42 + chassisH / 2;
      lower.castShadow = true;
      lower.receiveShadow = true;
      group.add(lower);

      // Widebody muscular haunch arches
      for (const side of [-1, 1]) {
        for (const fz of [-length * 0.32, length * 0.32]) {
          const arch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 1.05), bodyMat);
          arch.position.set(side * (width / 2 + 0.04), 0.72, fz);
          arch.castShadow = true;
          group.add(arch);
        }
      }

      // Twin signature racing stripes running nose-to-tail
      for (const sx of [-0.26, 0.26]) {
        const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, length - 0.14), isCoupe ? satinBlack : stripeMat);
        hoodStripe.position.set(sx, 0.42 + chassisH + 0.012, 0);
        group.add(hoodStripe);
      }

      const cabinH = isCoupe ? 0.56 : 0.6;
      const cabinL = isCoupe ? 2.15 : 2.55;
      const cabinZ = isCoupe ? 0.32 : 0.18;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(width - 0.28, cabinH, cabinL), bodyMat);
      cabin.position.set(0, 0.42 + chassisH + cabinH / 2 - 0.04, cabinZ);
      cabin.castShadow = true;
      const win = new THREE.Mesh(new THREE.BoxGeometry(width - 0.22, cabinH * 0.72, cabinL + 0.08), glassMat);
      win.position.set(0, 0.42 + chassisH + cabinH / 2 - 0.03, cabinZ);
      group.add(cabin, win);

      // Satin black hood / supercharger shaker blower scoop
      if (isCoupe) {
        const satinHood = new THREE.Mesh(new THREE.BoxGeometry(width - 0.34, 0.04, 1.8), satinBlack);
        satinHood.position.set(0, 0.42 + chassisH + 0.02, -1.48);
        const shaker = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.85), chromeAccent);
        shaker.position.set(0, 0.42 + chassisH + 0.12, -1.45);
        group.add(satinHood, shaker);
      } else {
        const hoodBulge = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 1.35), satinBlack);
        hoodBulge.position.set(0, 0.42 + chassisH + 0.07, -1.5);
        group.add(hoodBulge);
      }

      // Copyright-free recessed muscle crosshair grille + aggressive front splitter
      const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(width - 0.24, 0.26, 0.1), satinBlack);
      frontGrille.position.set(0, 0.74, -length / 2 - 0.02);
      const crosshairV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.12), bodyMat);
      crosshairV.position.set(0, 0.74, -length / 2 - 0.03);
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.08, 0.34), satinBlack);
      splitter.position.set(0, 0.34, -length / 2 - 0.1);
      group.add(frontGrille, crosshairV, splitter);

      // Full-width LED rear racetrack taillight bar + ducktail/drag spoiler
      const rearBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.22, 0.18, 0.09), taillights);
      rearBar.position.set(0, 0.82, length / 2 + 0.03);
      const ducktail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 0.16, 0.32), satinBlack);
      ducktail.position.set(0, 0.42 + chassisH + 0.1, length / 2 - 0.22);
      group.add(rearBar, ducktail);

      // Dual missile launcher pods (Roof pods for Şarjör V8, Side quarter pods for Meydan 707)
      for (const side of [-1, 1]) {
        const pod = new THREE.Group();
        if (isCoupe) {
          pod.position.set(side * (width / 2 + 0.14), 0.94, 0.35);
          const podHousing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 1.25), podBodyMat);
          pod.add(podHousing);
          addMissileTube(pod, 0, 0.11, 0, 1.38);
          addMissileTube(pod, 0, -0.11, 0, 1.38);
        } else {
          pod.position.set(side * 0.56, 0.42 + chassisH + cabinH + 0.14, 0.18);
          const podHousing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 1.35), podBodyMat);
          pod.add(podHousing);
          addMissileTube(pod, -0.11, 0.04, 0, 1.45);
          addMissileTube(pod, 0.11, 0.04, 0, 1.45);
        }
        group.add(pod);
        missilePods.push(pod);
      }

      const sideTex = createSignTexture(
        isCoupe ? 'DOÇMAN MEYDAN 707' : 'DOÇMAN ŞARJÖR V8',
        'FÜZE İNTERSEPTÖRÜ',
        '#0f172a',
        '#f8fafc',
        '#ef4444',
        maxAniso
      );
      for (const side of [-1, 1]) {
        const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.4), new THREE.MeshBasicMaterial({ map: sideTex }));
        decal.position.set(side * (width / 2 + 0.02), 0.78, -0.05);
        decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        group.add(decal);
      }
    }
  } else {
    // Sedan / SUV / Mossernam Suvella 1 / Taxi / Luxury
    const lower = new THREE.Mesh(new THREE.BoxGeometry(width, chassisH, length), bodyMat);
    lower.position.y = 0.42 + chassisH / 2;
    lower.castShadow = true;
    lower.receiveShadow = true;
    group.add(lower);

    const cabinH = type === 'luxury' ? 0.55 : type === 'suv' || type === 'mossernam_suvella' || type === 'olip_police' ? 0.74 : 0.66;
    const cabinL = type === 'suv' || type === 'mossernam_suvella' || type === 'olip_police' ? 2.75 : 2.35;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(width - 0.24, cabinH, cabinL), bodyMat);
    cabin.position.set(0, 0.42 + chassisH + cabinH / 2 - 0.05, 0.2);
    cabin.castShadow = true;
    group.add(cabin);

    const win = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.18, cabinH * 0.72, cabinL + 0.08),
      glassMat
    );
    win.position.set(0, 0.42 + chassisH + cabinH / 2 - 0.04, 0.2);
    group.add(win);

    if (type === 'olip_police') {
      const whiteDoor = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.04, chassisH * 0.88, 1.9),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.2 })
      );
      whiteDoor.position.set(0, 0.42 + chassisH / 2, 0.1);
      group.add(whiteDoor);

      const policeTex = createSignTexture('OLİPPOLICE', '155 ACİL MÜDAHALE', '#0f172a', '#ffffff', '#38bdf8', maxAniso);
      for (const side of [-1, 1]) {
        const decal = new THREE.Mesh(
          new THREE.PlaneGeometry(1.75, 0.48),
          new THREE.MeshBasicMaterial({ map: policeTex })
        );
        decal.position.set(side * (width / 2 + 0.03), 0.92, 0.1);
        decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        group.add(decal);
      }

      // Roof lightbar (Red & Blue strobes)
      sirenRed = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xef4444,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      });
      sirenBlue = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x3b82f6,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      });
      const barY = 0.42 + chassisH + cabinH + 0.08;
      const barRed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.32), sirenRed);
      barRed.position.set(-0.36, barY, 0.15);
      const barBlue = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.32), sirenBlue);
      barBlue.position.set(0.36, barY, 0.15);
      group.add(barRed, barBlue);
    }

    // Mossernam Suvella 1 signature olive-gold trim + sporty spoiler
    if (type === 'mossernam_suvella') {
      const grille = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.34, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.25, metalness: 0.75 })
      );
      grille.position.set(0, 0.78, -length / 2 - 0.02);
      group.add(grille);

      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.1, 0.32), bumperMat);
      spoiler.position.set(0, 0.42 + chassisH + cabinH + 0.02, length / 2 - 0.28);
      group.add(spoiler);
    }

    if (type === 'luxury') {
      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.08, 0.36), bodyMat);
      spoiler.position.set(0, 0.42 + chassisH + 0.18, length / 2 - 0.2);
      group.add(spoiler);
    }

    if (type === 'taxi') {
      const taxiSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.24, 0.3),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: 0.6,
          roughness: 0.3,
        })
      );
      taxiSign.position.set(0, 0.42 + chassisH + cabinH + 0.08, 0.1);
      group.add(taxiSign);
    }
  }

  // Front & rear bumpers
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.22, 0.18), bumperMat);
  frontBumper.position.set(0, 0.45, -length / 2 - 0.04);
  group.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.22, 0.18), bumperMat);
  rearBumper.position.set(0, 0.45, length / 2 + 0.04);
  group.add(rearBumper);

  // Headlights, Taillights, Turn Signals, Reverse Lights, Fog Lights, License Plates & Wipers
  const leftSignalMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.08,
    roughness: 0.25,
  });
  const rightSignalMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.08,
    roughness: 0.25,
  });
  const reverseMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.05,
    roughness: 0.25,
  });
  const fogMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.05,
    roughness: 0.25,
  });

  for (const side of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), headlights);
    hl.position.set(side * (width / 2 - 0.32), 0.72, -length / 2 - 0.03);
    group.add(hl);

    const fog = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.07), fogMat);
    fog.position.set(side * (width / 2 - 0.34), 0.44, -length / 2 - 0.05);
    group.add(fog);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), taillights);
    tl.position.set(side * (width / 2 - 0.32), 0.76, length / 2 + 0.03);
    group.add(tl);

    const sigMat = side < 0 ? leftSignalMat : rightSignalMat;
    const sigFront = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.09), sigMat);
    sigFront.position.set(side * (width / 2 - 0.12), 0.72, -length / 2 - 0.03);
    const sigRear = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.09), sigMat);
    sigRear.position.set(side * (width / 2 - 0.12), 0.76, length / 2 + 0.03);
    group.add(sigFront, sigRear);

    const rev = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.08), reverseMat);
    rev.position.set(side * (width / 2 - 0.56), 0.72, length / 2 + 0.03);
    group.add(rev);
  }

  // Front & Rear 3D Olipstan License Plates
  const plateNumber = generatePlateNumber(type);
  const plateMat = getLicensePlateMat(plateNumber, type === 'olip_police', maxAniso);
  const plateGeo = new THREE.PlaneGeometry(0.68, 0.18);
  const frontPlate = new THREE.Mesh(plateGeo, plateMat);
  frontPlate.position.set(0, 0.47, -length / 2 - 0.14);
  frontPlate.rotation.y = Math.PI;
  const rearPlate = new THREE.Mesh(plateGeo, plateMat);
  rearPlate.position.set(0, 0.47, length / 2 + 0.14);
  group.add(frontPlate, rearPlate);

  // Windshield Wipers (for ground enclosed vehicles)
  const wipers: THREE.Object3D[] = [];
  const wiperY = 0.42 + chassisH + 0.06;
  const wiperZ = type === 'aloto_bus' ? -length / 2 - 0.02 : -1.04;
  for (const wx of [-0.36, 0.22]) {
    const pivot = new THREE.Group();
    pivot.position.set(wx, wiperY, wiperZ);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.03), tireMat);
    blade.position.set(0.22, 0.02, 0);
    pivot.add(blade);
    group.add(pivot);
    wipers.push(pivot);
  }

  // 4 Wheels
  const wheelZOffset = length * 0.32;
  const wheelXOffset = width / 2 - 0.05;
  const wheelPositions: [number, number][] = [
    [-wheelXOffset, -wheelZOffset],
    [wheelXOffset, -wheelZOffset],
    [-wheelXOffset, wheelZOffset],
    [wheelXOffset, wheelZOffset],
  ];

  for (const [wx, wz] of wheelPositions) {
    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(wx, 0.42 * wheelScale, wz);
    const tire = new THREE.Mesh(sharedWheelGeo, tireMat);
    const rim = new THREE.Mesh(sharedRimGeo, rimMat);
    tire.scale.setScalar(wheelScale);
    rim.scale.setScalar(wheelScale);
    tire.castShadow = true;
    wheelPivot.add(tire, rim);
    group.add(wheelPivot);
    wheels.push(wheelPivot);
  }

  return {
    group,
    wheels,
    bodyMat,
    headlights,
    taillights,
    leftSignalMat,
    rightSignalMat,
    reverseMat,
    fogMat,
    wipers: wipers.length > 0 ? wipers : undefined,
    plateNumber,
    sirenRed,
    sirenBlue,
    missilePods: missilePods.length > 0 ? missilePods : undefined,
    halfWidth: width / 2 + 0.15,
    halfLength: length / 2 + 0.2,
  };
}

export function createAircraftMesh(olipstanFlagTex: THREE.Texture, maxAniso: number): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 0.9,
  });
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x5c7f00, roughness: 0.35, metalness: 0.3 });
  const engineMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.7 });

  // Fuselage
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.0, 26, 20), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.y = 3.6;
  fuselage.castShadow = true;
  group.add(fuselage);

  // Nose cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.05, 4.8, 20), bodyMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 3.6, -15.3);
  group.add(nose);

  // Cockpit glass
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 1.8), glassMat);
  cockpit.position.set(0, 4.4, -12.6);
  group.add(cockpit);

  // Main wings
  const wing = new THREE.Mesh(new THREE.BoxGeometry(28, 0.38, 4.6), bodyMat);
  wing.position.set(0, 3.0, -1.2);
  wing.castShadow = true;
  group.add(wing);

  // Tail wings
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.28, 2.2), oliveMat);
  hTail.position.set(0, 4.0, 11.4);
  group.add(hTail);

  // Vertical stabilizer with Olipstan livery
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.4, 4.2), oliveMat);
  vTail.position.set(0, 6.6, 10.6);
  group.add(vTail);

  const flagDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.2),
    new THREE.MeshBasicMaterial({ map: olipstanFlagTex, side: THREE.DoubleSide })
  );
  flagDecal.position.set(0.24, 6.9, 10.6);
  flagDecal.rotation.y = Math.PI / 2;
  group.add(flagDecal);

  // Airline title banner
  const brandTex = createSignTexture('OLİPSTAN AIR', 'ORANBOĞA HAVAYOLLARI', '#ffffff', '#608400', '#0f172a', maxAniso);
  for (const side of [-1, 1]) {
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 1.3),
      new THREE.MeshBasicMaterial({ map: brandTex })
    );
    banner.position.set(side * 2.12, 4.1, -2);
    banner.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(banner);
  }

  // Jet engines
  for (const side of [-1, 1]) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.78, 3.6, 16), engineMat);
    eng.rotation.x = Math.PI / 2;
    eng.position.set(side * 6.5, 2.2, -2.5);
    eng.castShadow = true;
    group.add(eng);
  }

  // Landing gear struts & wheels
  const gearPositions: [number, number][] = [
    [0, -11.5],
    [-3.2, 1.5],
    [3.2, 1.5],
  ];
  for (const [gx, gz] of gearPositions) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.4, 8), rimMat);
    strut.position.set(gx, 1.2, gz);
    group.add(strut);
    const wheel = new THREE.Mesh(sharedWheelGeo, tireMat);
    wheel.position.set(gx, 0.45, gz);
    wheel.scale.setScalar(1.1);
    group.add(wheel);
  }

  return group;
}

export function createFlagPole(
  flagTex: THREE.Texture,
  poleHeight: number,
  flagWidth: number,
  flagHeight: number,
  wavingFlags: WavingFlag[],
  isOlipstan = true
): THREE.Group {
  const group = new THREE.Group();

  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.7,
    metalness: 0.2,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 0.5, 12), baseMat);
  plinth.position.y = 0.25;
  group.add(plinth);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, poleHeight, 10), poleMat);
  pole.position.y = poleHeight / 2;
  pole.castShadow = true;
  group.add(pole);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9 })
  );
  finial.position.y = poleHeight + 0.12;
  group.add(finial);

  const flagGeo = new THREE.PlaneGeometry(flagWidth, flagHeight, 14, 6);
  flagGeo.translate(flagWidth / 2 + 0.1, 0, 0);
  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    side: THREE.DoubleSide,
    roughness: 0.65,
    metalness: 0.02,
  });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  const topY = poleHeight - flagHeight / 2 - 0.3;
  const halfMastY = Math.max(flagHeight * 0.75 + 1.0, poleHeight * 0.55);
  flagMesh.position.set(0, topY, 0);
  flagMesh.castShadow = true;
  group.add(flagMesh);

  const posAttr = flagGeo.attributes.position;
  wavingFlags.push({
    mesh: flagMesh,
    basePositions: new Float32Array(posAttr.array as Float32Array),
    width: flagWidth,
    phase: Math.random() * Math.PI * 2,
    topY,
    halfMastY,
    isOlipstan,
  });

  return group;
}

const _cachedHandNoteGeo = new THREE.BoxGeometry(0.32, 0.015, 0.16);
const _cachedNoteMats: Partial<Record<number, THREE.MeshStandardMaterial>> = {};

function getHandNoteMaterial(denom: number): THREE.MeshStandardMaterial {
  if (!_cachedNoteMats[denom]) {
    _cachedNoteMats[denom] = new THREE.MeshStandardMaterial({
      map: createOliBanknoteTexture(denom, 2),
      roughness: 0.45,
      emissive: 0x1a2e05,
      emissiveIntensity: 0.18,
    });
  }
  return _cachedNoteMats[denom]!;
}

export function setHumanoidHandNoteDenom(visual: HumanoidVisual, denom: number) {
  visual.handNote.material = getHandNoteMaterial(denom);
}

export function createHumanoidMesh(
  shirtColor: number,
  pantsColor: number,
  skinColor = 0xf1c27d,
  isChild = false,
  hairColor = 0x1f1916,
  handNoteDenom = 100,
  opts: HumanoidStyleOptions = {}
): HumanoidVisual {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.75 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: opts.shoeColor ?? 0x18181b, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.9 });

  // Torso (Diva silhouette slightly sleeker with stylized coat flare)
  const isDiva = opts.roleVariant === 'diva';
  const isKeko = opts.roleVariant === 'keko';
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(isDiva ? 0.48 : 0.56, 0.72, isDiva ? 0.26 : 0.3),
    shirtMat
  );
  torso.position.y = 1.18;
  torso.castShadow = true;
  group.add(torso);

  if (isDiva) {
    // Stylish diva flared coat / skirt hem
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.33, 0.28, 10), shirtMat);
    hem.position.y = 0.76;
    hem.castShadow = true;
    group.add(hem);
  }

  // Backpack on kids for playful silhouette
  if (isChild) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.44, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 })
    );
    pack.position.set(0, 1.2, 0.22);
    group.add(pack);
  }

  // Head + Expressive 3D Face ("Yüzler")
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.36), skinMat);
  head.position.y = 1.76;
  head.castShadow = true;
  group.add(head);

  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const irisMat = new THREE.MeshStandardMaterial({
    color: isDiva ? 0x0284c7 : isKeko ? 0x18181b : 0x3b2f2f,
    roughness: 0.2,
  });
  const mouthMat = new THREE.MeshStandardMaterial({
    color: isDiva ? 0xdc2626 : 0x9a3412,
    roughness: 0.55,
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    roughness: 0.85,
    transparent: true,
    opacity: isDiva || isChild ? 0.55 : 0.25,
  });
  for (const side of [-1, 1]) {
    const eyeSclera = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.048, 0.02), scleraMat);
    eyeSclera.position.set(side * 0.082, 1.79, -0.182);
    const eyePupil = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.038, 0.024), irisMat);
    eyePupil.position.set(side * 0.082, 1.788, -0.186);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.022, 0.024), hairMat);
    brow.position.set(side * 0.082, 1.842, -0.184);
    if (isKeko) brow.rotation.z = side * -0.16;
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.028, 0.015), cheekMat);
    cheek.position.set(side * 0.115, 1.71, -0.178);
    group.add(eyeSclera, eyePupil, brow, cheek);
  }
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.062, 0.042), skinMat);
  nose.position.set(0, 1.735, -0.194);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(isDiva ? 0.11 : 0.1, 0.026, 0.02), mouthMat);
  mouth.position.set(0, 1.655, -0.183);
  group.add(nose, mouth);

  const hair = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, isDiva ? 0.26 : 0.14, isDiva ? 0.41 : 0.38),
    hairMat
  );
  hair.position.set(0, isDiva ? 1.88 : 1.94, isDiva ? 0.02 : 0);
  group.add(hair);

  // Optional Cap (Keko / Cem wardrobe)
  const capMat = new THREE.MeshStandardMaterial({ color: opts.capColor ?? 0x18181b, roughness: 0.7 });
  const capGroup = new THREE.Group();
  const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.14, 0.39), capMat);
  capCrown.position.y = 1.97;
  const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.22), capMat);
  capVisor.position.set(0, 1.91, isKeko ? 0.24 : -0.24); // Kekos often rock backwards cap
  capGroup.add(capCrown, capVisor);
  capGroup.visible = Boolean(opts.capColor !== undefined);
  group.add(capGroup);

  // Optional Sunglasses (Diva / Cem outfits)
  const sunglassesGroup = new THREE.Group();
  const shadeMat = new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.6, roughness: 0.15 });
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.04), shadeMat);
  lensL.position.set(-0.085, 1.78, -0.19);
  const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.04), shadeMat);
  lensR.position.set(0.085, 1.78, -0.19);
  const shadeBridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.03), shadeMat);
  shadeBridge.position.set(0, 1.79, -0.19);
  sunglassesGroup.add(lensL, lensR, shadeBridge);
  sunglassesGroup.visible = Boolean(opts.hasSunglasses);
  group.add(sunglassesGroup);

  // Optional Gold Neck Chain (Keko / Cem street outfits)
  const chainMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.85,
    roughness: 0.22,
    emissive: 0x713f12,
    emissiveIntensity: 0.2,
  });
  const chainMesh = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 14), chainMat);
  chainMesh.rotation.x = Math.PI / 2 + 0.35;
  chainMesh.position.set(0, 1.48, -0.1);
  chainMesh.visible = Boolean(opts.hasChain);
  group.add(chainMesh);

  // Arms pivoted at shoulder
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.39, 1.48, 0);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.64, 0.18), shirtMat);
  lArmMesh.position.y = -0.28;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);

  // Optional Diva Handbag on left arm
  const handbagMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.24, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4, metalness: 0.2 })
  );
  handbagMesh.position.set(-0.04, -0.62, 0.02);
  handbagMesh.visible = Boolean(opts.hasHandbag);
  leftArm.add(handbagMesh);
  group.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.39, 1.48, 0);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.64, 0.18), shirtMat);
  rArmMesh.position.y = -0.28;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);

  // Optional Smartphone prop on right hand (Divas)
  const phoneMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.15, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 0.8 })
  );
  phoneMesh.position.set(0.0, -0.58, -0.11);
  phoneMesh.rotation.x = -0.5;
  phoneMesh.visible = Boolean(opts.hasPhone);
  rightArm.add(phoneMesh);

  // Physical Oli Paper Banknote held in right hand (visible on cash-carrying NPCs & during player transactions)
  const handNote = new THREE.Mesh(_cachedHandNoteGeo, getHandNoteMaterial(handNoteDenom));
  handNote.position.set(0.02, -0.60, -0.14);
  handNote.rotation.set(-0.35, 0.25, 0.12);
  handNote.visible = false;
  rightArm.add(handNote);

  // Optional 3D Weapon Rig on right hand (for player Cem)
  let weaponMount: THREE.Group | undefined;
  let weaponMeshes: Partial<Record<WeaponId, THREE.Object3D>> | undefined;
  if (opts.includeWeaponRig) {
    weaponMount = new THREE.Group();
    weaponMount.position.set(0.0, -0.58, -0.12);
    rightArm.add(weaponMount);

    const gunMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.7 });
    const accentWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
    const batonMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.5, roughness: 0.35 });

    // Baton
    const baton = new THREE.Group();
    const bRod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.58, 8), batonMat);
    bRod.rotation.x = Math.PI / 2;
    bRod.position.z = -0.22;
    baton.add(bRod);
    baton.visible = false;

    // Pistol
    const pistol = new THREE.Group();
    const pSlide = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.32), gunMetal);
    pSlide.position.z = -0.12;
    const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.08), gripMat);
    pGrip.position.set(0, -0.08, 0.0);
    pistol.add(pSlide, pGrip);
    pistol.visible = false;

    // SMG
    const smg = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.44), gunMetal);
    sBody.position.z = -0.16;
    const sMag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.06), gripMat);
    sMag.position.set(0, -0.12, -0.2);
    const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.18), gripMat);
    sStock.position.set(0, 0.0, 0.12);
    smg.add(sBody, sMag, sStock);
    smg.visible = false;

    // Shotgun
    const shotgun = new THREE.Group();
    const shBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.68, 8), gunMetal);
    shBarrel.rotation.x = Math.PI / 2;
    shBarrel.position.set(0, 0.03, -0.28);
    const shPump = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.24), accentWood);
    shPump.position.set(0, -0.02, -0.28);
    const shStock = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.24), accentWood);
    shStock.position.set(0, -0.02, 0.12);
    shotgun.add(shBarrel, shPump, shStock);
    shotgun.visible = false;

    // Rifle
    const rifle = new THREE.Group();
    const rRec = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.12, 0.52), gunMetal);
    rRec.position.z = -0.18;
    const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.42, 8), gunMetal);
    rBarrel.rotation.x = Math.PI / 2;
    rBarrel.position.set(0, 0.02, -0.52);
    const rMag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.07), gripMat);
    rMag.position.set(0, -0.12, -0.24);
    rMag.rotation.x = 0.22;
    const rStock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.22), gripMat);
    rStock.position.set(0, 0, 0.14);
    rifle.add(rRec, rBarrel, rMag, rStock);
    rifle.visible = false;

    weaponMount.add(baton, pistol, smg, shotgun, rifle);
    weaponMeshes = {
      olip_baton: baton,
      olip_p9: pistol,
      olip_smg: smg,
      olip_shotgun: shotgun,
      olip_rifle: rifle,
    };
  }
  group.add(rightArm);

  // Legs pivoted at hip + optional tracksuit side stripes
  const stripeMat = new THREE.MeshStandardMaterial({ color: opts.stripeColor ?? 0xf8fafc, roughness: 0.5 });
  const stripeMeshes: THREE.Mesh[] = [];

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.82, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), pantsMat);
  lLegMesh.position.y = -0.36;
  lLegMesh.castShadow = true;
  const lStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.68, 0.06), stripeMat);
  lStripe.position.set(-0.115, -0.36, 0);
  lStripe.visible = Boolean(opts.stripeColor !== undefined);
  stripeMeshes.push(lStripe);
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.3), shoeMat);
  lShoe.position.set(0, -0.76, -0.03);
  leftLeg.add(lLegMesh, lStripe, lShoe);
  group.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.82, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), pantsMat);
  rLegMesh.position.y = -0.36;
  rLegMesh.castShadow = true;
  const rStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.68, 0.06), stripeMat);
  rStripe.position.set(0.115, -0.36, 0);
  rStripe.visible = Boolean(opts.stripeColor !== undefined);
  stripeMeshes.push(rStripe);
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.3), shoeMat);
  rShoe.position.set(0, -0.76, -0.03);
  rightLeg.add(rLegMesh, rStripe, rShoe);
  group.add(rightLeg);

  if (isChild) {
    group.scale.setScalar(0.66);
  }

  let parachuteGroup: THREE.Group | undefined;
  if (opts.includeWeaponRig) {
    parachuteGroup = new THREE.Group();
    parachuteGroup.position.set(0, 2.1, 0);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x84cc16,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
      canopyMat
    );
    dome.position.y = 2.05;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(2.33, 2.38, 0.38, 16, 1, true),
      trimMat
    );
    band.position.y = 2.05;
    parachuteGroup.add(dome, band);
    const cordMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    for (const [cx, cz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.8, 5), cordMat);
      cord.position.set(cx * 0.52, 0.95, cz * 0.52);
      cord.rotation.z = cx > 0 ? -0.45 : 0.45;
      cord.rotation.x = cz > 0 ? 0.45 : -0.45;
      parachuteGroup.add(cord);
    }
    parachuteGroup.visible = false;
    group.add(parachuteGroup);
  }

  return {
    group,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    hairMat,
    shirtMat,
    pantsMat,
    shoeMat,
    capGroup,
    capMat,
    chainMesh,
    sunglassesGroup,
    handbagMesh,
    phoneMesh,
    stripeMat,
    stripeMeshes,
    weaponMount,
    weaponMeshes,
    handNote,
    parachuteGroup,
  };
}

export function applyOutfitToHumanoid(visual: HumanoidVisual, outfit: CemOutfitPreset) {
  if (visual.shirtMat) visual.shirtMat.color.setHex(outfit.shirtColor);
  if (visual.pantsMat) visual.pantsMat.color.setHex(outfit.pantsColor);
  if (visual.shoeMat) visual.shoeMat.color.setHex(outfit.shoeColor);
  if (visual.hairMat) visual.hairMat.color.setHex(outfit.hairColor);
  if (visual.capGroup && visual.capMat) {
    visual.capGroup.visible = outfit.capColor !== undefined;
    if (outfit.capColor !== undefined) {
      visual.capMat.color.setHex(outfit.capColor);
    }
  }
  if (visual.chainMesh) {
    visual.chainMesh.visible = Boolean(outfit.hasChain);
  }
  if (visual.sunglassesGroup) {
    visual.sunglassesGroup.visible = Boolean(outfit.hasSunglasses);
  }
  if (visual.stripeMat && visual.stripeMeshes) {
    const showStripe = outfit.stripeColor !== undefined;
    if (outfit.stripeColor !== undefined) {
      visual.stripeMat.color.setHex(outfit.stripeColor);
    }
    for (const m of visual.stripeMeshes) {
      m.visible = showStripe;
    }
  }
}

export function setHumanoidEquippedWeapon(visual: HumanoidVisual, weaponId: WeaponId) {
  if (!visual.weaponMeshes) return;
  for (const [id, mesh] of Object.entries(visual.weaponMeshes)) {
    if (mesh) {
      mesh.visible = id === weaponId;
    }
  }
}

export function createProtestPlacard(text: string, maxAniso: number): THREE.Group {
  const group = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
  );
  stick.position.y = 0.7;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.62, 0.06),
    new THREE.MeshStandardMaterial({
      map: createSignTexture(text, 'OLİPLİ HALK HAREKETİ', '#dc2626', '#ffffff', '#facc15', maxAniso),
      roughness: 0.5,
    })
  );
  board.position.y = 1.45;
  group.add(stick, board);
  return group;
}

export function createPetMesh(petId: string, color: number): THREE.Group {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.2 });

  if (petId === 'pet_papagan') {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 10), furMat);
    body.position.y = 0.42;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), furMat);
    head.position.y = 0.72;
    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.14, 6),
      new THREE.MeshStandardMaterial({ color: 0xfacc15 })
    );
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.72, 0.18);
    const perch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f })
    );
    perch.position.y = 0.22;
    group.add(body, head, beak, perch);
    return group;
  }

  // Quadruped pet (Kedi / Köpek / Tavşan)
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.62), furMat);
  body.position.y = 0.34;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.26), furMat);
  head.position.set(0, 0.48, 0.34);
  const earH = petId === 'pet_tavsan' ? 0.28 : 0.12;
  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.07, earH, 0.07), furMat);
  earL.position.set(-0.08, 0.6 + earH * 0.3, 0.34);
  const earR = new THREE.Mesh(new THREE.BoxGeometry(0.07, earH, 0.07), furMat);
  earR.position.set(0.08, 0.6 + earH * 0.3, 0.34);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.28), furMat);
  tail.rotation.x = 0.5;
  tail.position.set(0, 0.42, -0.36);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), eyeMat);
  eyeL.position.set(-0.07, 0.52, 0.47);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), eyeMat);
  eyeR.position.set(0.07, 0.52, 0.47);
  group.add(body, head, earL, earR, tail, eyeL, eyeR);

  for (const [lx, lz] of [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.2, 0.09), furMat);
    leg.position.set(lx, 0.1, lz);
    group.add(leg);
  }
  return group;
}

export function createTramMesh(maxAniso: number): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x166534, roughness: 0.28, clearcoat: 0.8 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.4 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.35 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.7, 13.5), bodyMat);
  body.position.y = 1.65;
  body.castShadow = true;
  const topBand = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.65, 13.54), creamMat);
  topBand.position.y = 2.65;
  const win = new THREE.Mesh(new THREE.BoxGeometry(2.56, 1.0, 12.2), winMat);
  win.position.y = 1.95;

  // Roof pantograph diamond
  const panto = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.4), rimMat);
  panto.position.y = 3.35;

  const signTex = createTrilingualSignTexture(
    'ترام أوليبستان الكهربائي · T1',
    'OLİPTRAM T1 HALK HATTI',
    'OLIPTRAM CITY LINE T1',
    '#052e16',
    '#fef08a',
    '#84cc16',
    maxAniso
  );
  const frontSign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.6), new THREE.MeshBasicMaterial({ map: signTex }));
  frontSign.position.set(0, 2.58, -6.78);
  frontSign.rotation.y = Math.PI;

  group.add(body, topBand, win, panto, frontSign);
  return group;
}

export interface TrafficSignalVisual {
  group: THREE.Group;
  redMat: THREE.MeshStandardMaterial;
  yellowMat: THREE.MeshStandardMaterial;
  greenMat: THREE.MeshStandardMaterial;
  turnGreenMat: THREE.MeshStandardMaterial;
  pedRedMat: THREE.MeshStandardMaterial;
  pedGreenMat: THREE.MeshStandardMaterial;
  axis: 'x' | 'z';
}

export function createTrafficLightMesh(axis: 'x' | 'z'): TrafficSignalVisual {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.38 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 5.4, 8), poleMat);
  pole.position.y = 2.7;

  // Cantilever mast arm + main 3-color + protected turn signal housing
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 0.14), poleMat);
  arm.position.set(0.85, 5.3, 0);

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.75, 0.56), poleMat);
  housing.position.set(0, 5.45, 0);

  const turnHousing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.48), poleMat);
  turnHousing.position.set(0.52, 4.9, 0);

  const pedHousing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.36), poleMat);
  pedHousing.position.set(0, 2.55, 0.22);

  const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.1 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.15 });
  const turnGreenMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.1 });
  const pedRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.2 });
  const pedGreenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.1 });

  const bulbGeo = new THREE.SphereGeometry(0.17, 10, 10);
  const redBulb = new THREE.Mesh(bulbGeo, redMat);
  redBulb.position.set(0, 5.95, 0.26);
  const redBack = new THREE.Mesh(bulbGeo, redMat);
  redBack.position.set(0, 5.95, -0.26);

  const yellowBulb = new THREE.Mesh(bulbGeo, yellowMat);
  yellowBulb.position.set(0, 5.45, 0.26);
  const yellowBack = new THREE.Mesh(bulbGeo, yellowMat);
  yellowBack.position.set(0, 5.45, -0.26);

  const greenBulb = new THREE.Mesh(bulbGeo, greenMat);
  greenBulb.position.set(0, 4.95, 0.26);
  const greenBack = new THREE.Mesh(bulbGeo, greenMat);
  greenBack.position.set(0, 4.95, -0.26);

  const turnBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), turnGreenMat);
  turnBulb.position.set(0.52, 4.9, 0.22);
  const turnBack = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), turnGreenMat);
  turnBack.position.set(0.52, 4.9, -0.22);

  const pedR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.08), pedRedMat);
  pedR.position.set(0, 2.72, 0.39);
  const pedG = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.08), pedGreenMat);
  pedG.position.set(0, 2.38, 0.39);

  group.add(
    pole,
    arm,
    housing,
    turnHousing,
    pedHousing,
    redBulb,
    redBack,
    yellowBulb,
    yellowBack,
    greenBulb,
    greenBack,
    turnBulb,
    turnBack,
    pedR,
    pedG
  );
  if (axis === 'x') group.rotation.y = Math.PI / 2;
  return { group, redMat, yellowMat, greenMat, turnGreenMat, pedRedMat, pedGreenMat, axis };
}

export function createVendorStallMesh(vendor: StreetVendorSpot, maxAniso: number): THREE.Group {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: vendor.color, roughness: 0.6 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.65 });

  const cart = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 1.6), baseMat);
  cart.position.y = 0.72;
  cart.castShadow = true;

  for (const px of [-1.2, 1.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 6), woodMat);
    post.position.set(px, 1.95, -0.65);
    group.add(post);
  }

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.0), canopyMat);
  roof.position.y = 2.85;
  roof.castShadow = true;

  const signTex = createTrilingualSignTexture(
    vendor.title.ar,
    vendor.title.tr,
    vendor.title.en,
    '#0f172a',
    '#ffffff',
    '#facc15',
    maxAniso
  );
  const sign = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.92, 0.1), new THREE.MeshBasicMaterial({ map: signTex }));
  sign.position.set(0, 2.38, 0.85);

  // Cute vendor NPC behind stall
  const vendorNpc = createHumanoidMesh(vendor.color, 0x1e293b);
  vendorNpc.group.position.set(0, 0, -1.15);

  group.add(cart, roof, sign, vendorNpc.group);
  return group;
}

export function createStreetClockMesh(clockTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4), poleMat);
  plinth.position.y = 0.45;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 4.6, 10), poleMat);
  post.position.y = 2.6;
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.1, 0.7), poleMat);
  cabinet.position.y = 5.5;

  const faceMat = new THREE.MeshBasicMaterial({ map: clockTex });
  const faceF = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.85), faceMat);
  faceF.position.set(0, 5.5, 0.37);
  const faceB = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.85), faceMat);
  faceB.position.set(0, 5.5, -0.37);
  faceB.rotation.y = Math.PI;

  group.add(plinth, post, cabinet, faceF, faceB);
  return group;
}

export function createPepsiRobotStatueMesh(maxAniso: number): THREE.Group {
  const root = new THREE.Group();

  // Two-tier Stone Statue Pedestal
  const marbleBaseMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
  const darkPlinthMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.25 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a438, metalness: 0.82, roughness: 0.28 });
  const gunmetalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.3 });

  const step1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 7.2), marbleBaseMat);
  step1.position.y = 0.275;
  step1.receiveShadow = true;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.5, 5.2), darkPlinthMat);
  plinth.position.y = 1.3;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  const trimRing = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.22, 5.45), brassMat);
  trimRing.position.y = 2.08;
  root.add(step1, plinth, trimRing);

  // Explicit Trilingual Plaque Beneath the Statue ("PEPSİ ROBOTU HEYKELİ")
  const plaqueTex = createTrilingualSignTexture(
    'تمثال روبوت بيبسي',
    'PEPSİ ROBOTU HEYKELİ',
    'PEPSI ROBOT STATUE',
    '#09090b',
    '#ffffff',
    '#38bdf8',
    maxAniso
  );
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 1.35, 0.2),
    new THREE.MeshStandardMaterial({ map: plaqueTex, emissive: 0x0f172a, emissiveIntensity: 0.3 })
  );
  plaque.position.set(0, 1.32, 2.66);
  root.add(plaque);

  // Statue Pivot standing atop pedestal (y = 2.2)
  const robot = new THREE.Group();
  robot.position.y = 2.2;
  root.add(robot);

  // Mechanical Pelvic Hub under Can Body
  const hipHub = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.95, 0.45, 16), gunmetalMat);
  hipHub.position.y = 2.15;
  robot.add(hipHub);

  // 4 Articulated Brass Spider Legs
  const legAngles = [Math.PI * 0.24, Math.PI * 0.76, -Math.PI * 0.76, -Math.PI * 0.24];
  for (const ang of legAngles) {
    const legPivot = new THREE.Group();
    legPivot.position.set(Math.sin(ang) * 0.95, 2.05, Math.cos(ang) * 0.95);
    legPivot.rotation.y = ang;

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), gunmetalMat);
    const femur = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.25, 0.36), brassMat);
    femur.position.set(0, 0.25, 0.65);
    femur.rotation.x = Math.PI / 3;
    femur.castShadow = true;

    const kneeJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 10), gunmetalMat);
    kneeJoint.rotation.z = Math.PI / 2;
    kneeJoint.position.set(0, 0.62, 1.25);

    const tibia = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 2.55, 8), brassMat);
    tibia.position.set(0, -0.68, 1.48);
    tibia.rotation.x = -0.18;
    tibia.castShadow = true;

    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.85, 6), gunmetalMat);
    piston.position.set(0, -0.55, 1.25);
    piston.rotation.x = -0.08;

    const footTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 6), gunmetalMat);
    footTip.rotation.x = Math.PI;
    footTip.position.set(0, -1.9, 1.72);

    legPivot.add(hipJoint, femur, kneeJoint, tibia, piston, footTip);
    robot.add(legPivot);
  }

  // Pepsi Can Cylindrical Torso + Aluminum Top Rim
  const pepsiTex = createPepsiCanTexture(maxAniso);
  const canMat = new THREE.MeshStandardMaterial({ map: pepsiTex, metalness: 0.45, roughness: 0.25 });
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 3.65, 24), canMat);
  canBody.position.y = 4.2;
  canBody.rotation.y = -Math.PI / 2;
  canBody.castShadow = true;
  const canTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.04, 1.12, 0.26, 24),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.78, roughness: 0.22 })
  );
  canTop.position.y = 6.12;
  robot.add(canBody, canTop);

  // Purple Jacket with Yellow Collar, Trim & Pockets
  const purpleJacketMat = new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.68 });
  const yellowTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 });

  const jacketWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.26, 1.32, 1.85, 22, 1, false, Math.PI * 0.22, Math.PI * 1.56),
    purpleJacketMat
  );
  jacketWrap.position.y = 3.55;
  jacketWrap.castShadow = true;
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.36, 1.26, 0.48, 20, 1, false, Math.PI * 0.25, Math.PI * 1.5),
    purpleJacketMat
  );
  collar.position.y = 4.65;
  const hemBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.34, 1.34, 0.2, 22, 1, false, Math.PI * 0.22, Math.PI * 1.56),
    yellowTrimMat
  );
  hemBand.position.y = 2.66;
  robot.add(jacketWrap, collar, hemBand);

  // Yellow Jacket Pockets (left & right chest + hip pockets)
  for (const px of [-0.72, 0.72]) {
    const chestPocket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.16), yellowTrimMat);
    chestPocket.position.set(px, 3.88, 1.05);
    chestPocket.rotation.y = px > 0 ? 0.42 : -0.42;
    const hipPocket = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.16), yellowTrimMat);
    hipPocket.position.set(px * 1.15, 3.05, 0.92);
    hipPocket.rotation.y = px > 0 ? 0.5 : -0.5;
    robot.add(chestPocket, hipPocket);
  }

  // Hanging Chest Lanyard & "PEPSI AD" Badge
  const lanyardL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.06), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
  lanyardL.position.set(-0.26, 4.15, 1.12);
  lanyardL.rotation.z = -0.18;
  const lanyardR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.06), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
  lanyardR.position.set(0.26, 4.15, 1.12);
  lanyardR.rotation.z = 0.18;
  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.72, 0.08),
    new THREE.MeshStandardMaterial({ map: createPepsiAdBadgeTexture(maxAniso), roughness: 0.35 })
  );
  badge.position.set(0, 3.35, 1.24);
  robot.add(lanyardL, lanyardR, badge);

  // Patched Brown Messenger Satchel Bag + Cross-body Strap
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.78 });
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.55, 0.14), leatherMat);
  strap.position.set(0.05, 3.65, 1.24);
  strap.rotation.z = 0.65;
  const satchel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.46), leatherMat);
  satchel.position.set(1.22, 2.85, 0.55);
  satchel.rotation.y = 0.45;
  satchel.castShadow = true;
  const patchA = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.05), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
  patchA.position.set(1.38, 2.95, 0.74);
  patchA.rotation.y = 0.45;
  const patchB = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.05), new THREE.MeshStandardMaterial({ color: 0xb91c1c }));
  patchB.position.set(1.12, 2.68, 0.78);
  patchB.rotation.y = 0.45;
  robot.add(strap, satchel, patchA, patchB);

  // Articulated Sleeved Arms & Mechanical Hands
  const armL = new THREE.Group();
  armL.position.set(-1.35, 4.35, 0);
  const sleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.25, 10), purpleJacketMat);
  sleeveL.position.set(-0.22, -0.52, 0.05);
  sleeveL.rotation.z = -0.22;
  const cuffL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 10), yellowTrimMat);
  cuffL.position.set(-0.34, -1.12, 0.05);
  const forearmL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.85, 8), gunmetalMat);
  forearmL.position.set(-0.36, -1.58, 0.15);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), gunmetalMat);
  handL.position.set(-0.36, -2.02, 0.2);
  armL.add(sleeveL, cuffL, forearmL, handL);

  const armR = new THREE.Group();
  armR.position.set(1.35, 4.35, 0);
  const sleeveR = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.15, 10), purpleJacketMat);
  sleeveR.position.set(0.22, -0.45, 0.25);
  sleeveR.rotation.set(-0.55, 0, 0.25);
  const cuffR = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 10), yellowTrimMat);
  cuffR.position.set(0.32, -0.9, 0.56);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), gunmetalMat);
  handR.position.set(0.18, -1.08, 0.88);
  armR.add(sleeveR, cuffR, handR);
  robot.add(armL, armR);

  // Cyan Glowing Round Eyes with Glasses & Mouth Slot
  const glassFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.4, roughness: 0.35 });
  const eyeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
    roughness: 0.15,
  });
  for (const ex of [-0.42, 0.42]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 10, 20), glassFrameMat);
    rim.position.set(ex, 5.55, 1.16);
    rim.rotation.y = ex > 0 ? 0.22 : -0.22;
    const eyeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.1, 18), eyeGlowMat);
    eyeDisc.rotation.x = Math.PI / 2;
    eyeDisc.rotation.z = ex > 0 ? -0.22 : 0.22;
    eyeDisc.position.set(ex, 5.55, 1.12);
    robot.add(rim, eyeDisc);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.08), glassFrameMat);
  bridge.position.set(0, 5.58, 1.18);
  const mouthSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.16, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x7dd3fc, emissiveIntensity: 0.35 })
  );
  mouthSlot.position.set(0, 5.02, 1.12);
  robot.add(bridge, mouthSlot);

  // Woven Straw Hat ("Hasır Şapka") with Brass Gears on the Crown
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xe3b46b, roughness: 0.88 });
  const hatBandMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 0.12, 24), strawMat);
  brim.position.y = 6.24;
  brim.castShadow = true;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.24, 0.85, 20), strawMat);
  crown.position.y = 6.68;
  crown.castShadow = true;
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.25, 0.18, 20), hatBandMat);
  hatBand.position.y = 6.38;
  robot.add(brim, crown, hatBand);

  // Decorative Brass & Copper Steampunk Gears on Hat Front-Right
  for (const [gx, gy, gr] of [
    [0.62, 6.65, 0.24],
    [0.95, 6.52, 0.17],
    [0.42, 6.46, 0.14],
  ]) {
    const gear = new THREE.Mesh(new THREE.CylinderGeometry(gr, gr, 0.08, 8), brassMat);
    gear.rotation.x = Math.PI / 2;
    gear.position.set(gx, gy, 1.18);
    robot.add(gear);
  }

  return root;
}

export function createPs5OlipstanMesh(): THREE.Group {
  const group = new THREE.Group();
  const shellWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const coreBlack = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.2, metalness: 0.4 });
  const olipGlow = new THREE.MeshStandardMaterial({
    color: 0x84cc16,
    emissive: 0x608400,
    emissiveIntensity: 1.4,
  });
  const goldTrim = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.7,
  });

  // Console base stand
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 16), coreBlack);
  base.position.y = 0.02;

  // Center glossy core
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.42), coreBlack);
  core.position.y = 0.39;

  // Left & right white outer wing plates
  const plateL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.78, 0.46), shellWhite);
  plateL.position.set(-0.088, 0.41, 0);
  plateL.rotation.z = 0.05;
  const plateR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.78, 0.46), shellWhite);
  plateR.position.set(0.088, 0.41, 0);
  plateR.rotation.z = -0.05;

  // Olipstan olive-green & gold glowing vertical LED strips
  const ledL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.56, 0.02), olipGlow);
  ledL.position.set(-0.068, 0.44, 0.2);
  const ledR = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.56, 0.02), goldTrim);
  ledR.position.set(0.068, 0.44, 0.2);

  // DualSense Olipstan Edition Controller resting in front
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.16), shellWhite);
  pad.position.set(0.32, 0.04, 0.1);
  pad.rotation.y = -0.35;
  const padLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.08), olipGlow);
  padLed.position.set(0.32, 0.075, 0.1);
  padLed.rotation.y = -0.35;

  group.add(base, core, plateL, plateR, ledL, ledR, pad, padLed);
  return group;
}

export function createFighterJetMesh(): THREE.Group {
  const jet = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.32 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.2,
    roughness: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const oliveWingMat = new THREE.MeshStandardMaterial({ color: 0x608400, roughness: 0.45 });
  const afterburnerMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xf97316,
    emissiveIntensity: 2.4,
  });

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 9.2, 12), hullMat);
  fuselage.rotation.x = Math.PI / 2;
  jet.add(fuselage);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.8, 12), darkMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -6.0;
  jet.add(nose);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.68, 2.4), canopyMat);
  canopy.position.set(0, 0.72, -2.1);
  jet.add(canopy);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 3.0), hullMat);
    wing.position.set(side * 2.5, 0.0, 0.8);
    wing.rotation.y = side * 0.38;
    jet.add(wing);

    const wingTip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 1.4), oliveWingMat);
    wingTip.position.set(side * 4.4, 0.02, 1.65);
    wingTip.rotation.y = side * 0.38;
    jet.add(wingTip);

    const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.1, 8), darkMat);
    missile.rotation.x = Math.PI / 2;
    missile.position.set(side * 2.4, -0.32, 0.4);
    jet.add(missile);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.75, 1.55), hullMat);
    fin.position.set(side * 0.72, 0.95, 3.3);
    fin.rotation.z = -side * 0.24;
    jet.add(fin);
  }

  for (const ex of [-0.36, 0.36]) {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.9, 10), darkMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(ex, 0, 4.9);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.5, 10), afterburnerMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(ex, 0, 5.95);
    jet.add(nozzle, flame);
  }

  return jet;
}

export type RoamingAnimalKind = 'dog' | 'cat' | 'deer' | 'horse' | 'seagull';

export interface RoamingAnimalVisual {
  group: THREE.Group;
  legs: THREE.Object3D[];
  wings?: THREE.Object3D[];
  tail?: THREE.Object3D;
}

export function createRoamingAnimalMesh(kind: RoamingAnimalKind, colorHex?: number): RoamingAnimalVisual {
  const group = new THREE.Group();
  const legs: THREE.Object3D[] = [];
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.2 });

  if (kind === 'seagull') {
    const featherMat = new THREE.MeshStandardMaterial({ color: colorHex ?? 0xf8fafc, roughness: 0.65 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.56), featherMat);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.2), featherMat);
    head.position.set(0, 0.08, -0.32);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 6), beakMat);
    beak.rotation.x = -Math.PI / 2;
    beak.position.set(0, 0.07, -0.47);
    const wingL = new THREE.Group();
    wingL.position.set(-0.12, 0.04, 0);
    const wLM = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.24), featherMat);
    wLM.position.x = -0.29;
    const wLT = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.042, 0.2), tipMat);
    wLT.position.x = -0.62;
    wingL.add(wLM, wLT);

    const wingR = new THREE.Group();
    wingR.position.set(0.12, 0.04, 0);
    const wRM = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.24), featherMat);
    wRM.position.x = 0.29;
    const wRT = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.042, 0.2), tipMat);
    wRT.position.x = 0.62;
    wingR.add(wRM, wRT);

    group.add(body, head, beak, wingL, wingR);
    return { group, legs, wings: [wingL, wingR] };
  }

  const defaultColors: Record<Exclude<RoamingAnimalKind, 'seagull'>, number> = {
    dog: 0xd97706,
    cat: 0xea580c,
    deer: 0xb45309,
    horse: 0x78350f,
  };
  const coatMat = new THREE.MeshStandardMaterial({ color: colorHex ?? defaultColors[kind], roughness: 0.78 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });

  const scale = kind === 'horse' ? 1.55 : kind === 'deer' ? 1.25 : kind === 'dog' ? 0.92 : 0.66;
  const bodyH = 0.36 * scale;
  const bodyL = (kind === 'horse' ? 0.92 : 0.74) * scale;
  const bodyW = 0.34 * scale;
  const legH = (kind === 'horse' || kind === 'deer' ? 0.56 : 0.34) * scale;

  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyL), coatMat);
  body.position.y = legH + bodyH * 0.45;
  body.castShadow = true;
  group.add(body);

  const neck = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW * 0.56, (kind === 'horse' || kind === 'deer' ? 0.48 : 0.22) * scale, bodyW * 0.56),
    coatMat
  );
  neck.position.set(0, legH + bodyH * 0.9, -bodyL * 0.38);
  neck.rotation.x = 0.32;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.74, bodyW * 0.72, bodyW * 0.86), coatMat);
  head.position.set(0, legH + bodyH + (kind === 'horse' || kind === 'deer' ? 0.32 : 0.14) * scale, -bodyL * 0.48);
  head.castShadow = true;
  group.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.42, bodyW * 0.36, bodyW * 0.36), coatMat);
  snout.position.set(0, head.position.y - 0.04 * scale, head.position.z - bodyW * 0.48);
  const noseTip = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.22, bodyW * 0.16, 0.05), pupilMat);
  noseTip.position.set(0, snout.position.y + 0.03 * scale, snout.position.z - bodyW * 0.18);
  group.add(snout, noseTip);

  for (const side of [-1, 1]) {
    const eWhite = new THREE.Mesh(new THREE.BoxGeometry(0.05 * scale, 0.045 * scale, 0.03), eyeWhiteMat);
    eWhite.position.set(side * bodyW * 0.24, head.position.y + 0.05 * scale, head.position.z - bodyW * 0.42);
    const ePupil = new THREE.Mesh(new THREE.BoxGeometry(0.03 * scale, 0.032 * scale, 0.035), pupilMat);
    ePupil.position.set(side * bodyW * 0.24, head.position.y + 0.05 * scale, head.position.z - bodyW * 0.43);

    const ear = new THREE.Mesh(
      new THREE.BoxGeometry(0.07 * scale, (kind === 'cat' ? 0.16 : 0.13) * scale, 0.07 * scale),
      coatMat
    );
    ear.position.set(side * bodyW * 0.24, head.position.y + bodyW * 0.42, head.position.z + 0.02 * scale);
    group.add(eWhite, ePupil, ear);

    if (kind === 'deer') {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.34, 6), maneMat);
      antler.position.set(side * bodyW * 0.22, head.position.y + bodyW * 0.56, head.position.z);
      antler.rotation.z = side * -0.25;
      group.add(antler);
    }
  }

  if (kind === 'horse') {
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52 * scale, 0.14), maneMat);
    mane.position.set(0, legH + bodyH + 0.1 * scale, -bodyL * 0.32);
    mane.rotation.x = 0.32;
    group.add(mane);
  }

  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.08 * scale, (kind === 'horse' ? 0.48 : 0.1) * scale, (kind === 'horse' ? 0.12 : 0.34) * scale),
    kind === 'horse' ? maneMat : coatMat
  );
  tail.position.set(0, legH + bodyH * 0.68, bodyL * 0.52);
  tail.rotation.x = kind === 'horse' ? 0.28 : 0.55;
  group.add(tail);

  const legOffsets: Array<[number, number]> = [
    [-bodyW * 0.34, -bodyL * 0.34],
    [bodyW * 0.34, -bodyL * 0.34],
    [-bodyW * 0.34, bodyL * 0.34],
    [bodyW * 0.34, bodyL * 0.34],
  ];
  for (const [lx, lz] of legOffsets) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, legH, lz);
    const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.095 * scale, legH, 0.095 * scale), coatMat);
    legMesh.position.y = -legH * 0.5;
    legMesh.castShadow = true;
    legPivot.add(legMesh);
    group.add(legPivot);
    legs.push(legPivot);
  }

  return { group, legs, tail };
}




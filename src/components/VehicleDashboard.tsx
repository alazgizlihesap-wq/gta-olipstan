import React from 'react';
import { VehicleClusterState } from '../types/game';
import { selectVehicleDashboardTheme } from '../engine/trafficSystem';

interface VehicleDashboardProps {
  cluster: VehicleClusterState;
  vehicleName: string;
  speedKmh: number;
  fuelPercent: number;
  hasTurbo: boolean;
  turboActive: boolean;
  isMissileVehicle: boolean;
  vehicleMissiles: number;
  onToggleLeftSignal: () => void;
  onToggleRightSignal: () => void;
  onToggleHazard: () => void;
  onCycleBeam: () => void;
  onToggleFog: () => void;
  onToggleWipers: () => void;
  onToggleSeatbelt: () => void;
}

interface TelltaleSpec {
  id: string;
  label: string;
  active: boolean;
  tone: 'red' | 'amber' | 'green' | 'blue' | 'cyan';
  onClick?: () => void;
}

const TONE_CLASS: Record<TelltaleSpec['tone'], string> = {
  red: 'bg-red-600/90 text-white border-red-400',
  amber: 'bg-amber-500/90 text-zinc-950 border-amber-300',
  green: 'bg-emerald-500/90 text-zinc-950 border-emerald-300',
  blue: 'bg-blue-600/90 text-white border-blue-400',
  cyan: 'bg-cyan-500/90 text-zinc-950 border-cyan-300',
};

export const VehicleDashboard: React.FC<VehicleDashboardProps> = ({
  cluster,
  vehicleName,
  speedKmh,
  fuelPercent,
  hasTurbo,
  turboActive,
  isMissileVehicle,
  vehicleMissiles,
  onToggleLeftSignal,
  onToggleRightSignal,
  onToggleHazard,
  onCycleBeam,
  onToggleFog,
  onToggleWipers,
  onToggleSeatbelt,
}) => {
  const theme = selectVehicleDashboardTheme(cluster.vehicleType);

  const shellAccent =
    theme === 'sport'
      ? 'border-amber-500/60 bg-zinc-950/95'
      : theme === 'emergency'
      ? 'border-sky-500/60 bg-slate-950/95'
      : theme === 'commercial'
      ? 'border-emerald-500/50 bg-zinc-950/95'
      : theme === 'moto'
      ? 'border-red-500/60 bg-zinc-950/95'
      : 'border-zinc-700 bg-zinc-950/95';

  const speeding = speedKmh > cluster.speedLimitKmh && cluster.speedLimitKmh < 120;

  const telltales: TelltaleSpec[] = [
    { id: 'left', label: '◀ SOL', active: cluster.leftSignal, tone: 'green', onClick: onToggleLeftSignal },
    { id: 'right', label: 'SAĞ ▶', active: cluster.rightSignal, tone: 'green', onClick: onToggleRightSignal },
    { id: 'hazard', label: '▲ DÖRTLÜ', active: cluster.hazardOn, tone: 'red', onClick: onToggleHazard },
    { id: 'low', label: 'KISA FAR', active: cluster.lowBeam, tone: 'green', onClick: onCycleBeam },
    { id: 'high', label: 'UZUN FAR', active: cluster.highBeam, tone: 'blue', onClick: onCycleBeam },
    { id: 'fog', label: 'SİS', active: cluster.fogLights, tone: 'amber', onClick: onToggleFog },
    { id: 'wiper', label: 'SİLECEK', active: cluster.wipersOn, tone: 'cyan', onClick: onToggleWipers },
    { id: 'abs', label: 'ABS', active: cluster.absWarn, tone: 'amber' },
    { id: 'eng', label: 'MOTOR', active: cluster.checkEngineWarn, tone: 'amber' },
    { id: 'bat', label: 'AKÜ', active: cluster.batteryWarn, tone: 'red' },
    { id: 'oil', label: 'YAĞ', active: cluster.oilWarn, tone: 'red' },
    { id: 'temp', label: 'HARARET', active: cluster.tempWarn, tone: 'red' },
    { id: 'tpms', label: 'TPMS', active: cluster.tpmsWarn, tone: 'amber' },
    { id: 'abg', label: 'AİRBAG', active: cluster.airbagWarn, tone: 'red' },
    { id: 'esp', label: 'ESP', active: cluster.espWarn, tone: 'amber' },
    { id: 'fuel', label: 'YAKIT', active: cluster.lowFuelWarn, tone: 'amber' },
    {
      id: 'belt',
      label: 'KEMER',
      active: !cluster.seatbeltOn,
      tone: 'red',
      onClick: onToggleSeatbelt,
    },
    { id: 'door', label: 'KAPI', active: cluster.doorOpen, tone: 'red' },
    { id: 'brk', label: 'FREN', active: cluster.brakeWarn, tone: 'red' },
  ];

  const rpmPct = Math.min(100, Math.round((cluster.rpm / 7500) * 100));

  return (
    <div
      className={`pointer-events-auto border rounded-xl px-3.5 py-2 shadow-2xl max-w-3xl w-full ${shellAccent}`}
    >
      {/* Top Row: Plate, Zone Limit, Speed/Gear/RPM, Fuel, Specials */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-1.5 border-b border-zinc-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-1.5 py-0.5 rounded bg-blue-800 text-white text-[10px] font-black tracking-tight border border-slate-200/70">
            OL · {cluster.plateNumber}
          </span>
          <span className="text-xs font-semibold text-zinc-200 truncate max-w-[160px]">
            {vehicleName}
          </span>
          <span className="text-[11px] text-zinc-400 hidden sm:inline">
            · {cluster.zoneLabel}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Speed Limit Circle */}
          <div
            title={`Hız Sınırı: ${cluster.speedLimitKmh} km/s`}
            className={`w-7 h-7 rounded-full border-[3px] flex items-center justify-center font-mono text-[11px] font-black tabular-nums ${
              speeding
                ? 'border-red-500 bg-red-950 text-red-200'
                : 'border-red-600 bg-white text-zinc-950'
            }`}
          >
            {cluster.speedLimitKmh}
          </div>

          {/* Gear & Speedometer */}
          <div className="flex items-baseline gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-amber-300 font-mono text-xs font-black">
              {cluster.gear}
            </span>
            <span
              className={`font-mono text-xl font-black tabular-nums leading-none ${
                speeding ? 'text-red-400' : theme === 'sport' ? 'text-amber-300' : 'text-white'
              }`}
            >
              {speedKmh}
            </span>
            <span className="text-[10px] text-zinc-400">km/s</span>
          </div>

          {/* Compact RPM Bar */}
          <div className="hidden sm:flex flex-col w-20 gap-0.5">
            <div className="flex justify-between text-[9px] font-mono text-zinc-400 tabular-nums">
              <span>RPM</span>
              <span>{(cluster.rpm / 1000).toFixed(1)}k</span>
            </div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  rpmPct > 82 ? 'bg-red-500' : theme === 'sport' ? 'bg-amber-400' : 'bg-sky-400'
                }`}
                style={{ width: `${rpmPct}%` }}
              />
            </div>
          </div>

          {/* Fuel Gauge */}
          <div className="flex flex-col w-16 gap-0.5">
            <div className="flex justify-between text-[9px] font-mono text-zinc-400 tabular-nums">
              <span>YAKIT</span>
              <span>{fuelPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  fuelPercent <= 15
                    ? 'bg-red-500'
                    : fuelPercent <= 35
                    ? 'bg-orange-400'
                    : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, fuelPercent))}%` }}
              />
            </div>
          </div>

          {hasTurbo && (
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                turboActive ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-lime-400'
              }`}
            >
              TURBO
            </span>
          )}
          {isMissileVehicle && (
            <span className="px-1.5 py-0.5 rounded bg-red-700/80 text-white font-mono text-[10px] font-bold tabular-nums">
              FÜZE {vehicleMissiles}/12
            </span>
          )}
        </div>
      </div>

      {/* Warning Notice Row (One-Way / Bulb Check / Seatbelt) */}
      {(cluster.oneWayWarning || cluster.bulbCheckActive) && (
        <div className="flex items-center justify-between text-[10px] font-bold pt-1 text-amber-300">
          <span>
            {cluster.oneWayWarning
              ? 'TERS YÖN UYARISI! Sağ şeride geçin!'
              : 'GÖSTERGE PANELİ SİSTEM KONTROLÜ...'}
          </span>
          <span className="text-zinc-400 font-normal">
            [,] Sol · [.] Sağ · [/] Dörtlü · [I] Far Modu · [Y] Silecek · [;] Kemer
          </span>
        </div>
      )}

      {/* Full Telltale Strip (All 16+ Mandatory Instrument Cluster Lights + Interactive Switches) */}
      <div className="flex flex-wrap items-center justify-center gap-1 pt-1.5">
        {telltales.map((tt) => {
          const baseCls = tt.active
            ? TONE_CLASS[tt.tone]
            : 'bg-zinc-900/90 text-zinc-600 border-zinc-800';
          if (tt.onClick) {
            return (
              <button
                key={tt.id}
                type="button"
                onClick={tt.onClick}
                className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold tracking-tight cursor-pointer transition-colors whitespace-nowrap ${baseCls}`}
              >
                {tt.label}
              </button>
            );
          }
          return (
            <span
              key={tt.id}
              className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold tracking-tight whitespace-nowrap ${baseCls}`}
            >
              {tt.label}
            </span>
          );
        })}
      </div>
    </div>
  );
};

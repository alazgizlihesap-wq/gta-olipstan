import React, { useMemo, useState } from 'react';
import { Briefcase, MessageCircle, ShieldAlert, Sparkles, UserCheck, Volume2, X } from 'lucide-react';
import { CITY_MISSIONS } from '../data/worldData';
import { soundEngine } from '../engine/audio';
import { CityMission, NpcProfile, PlayableCharacterId } from '../types/game';

interface NpcChatModalProps {
  npc: NpcProfile;
  activeMission: CityMission | null;
  onClose: () => void;
  onAcceptMission: (mission: CityMission) => void;
  onAcceptKekoDemand?: (npc: NpcProfile) => void;
  onRefuseKeko?: (npc: NpcProfile) => void;
  onSwitchCharacter?: (charId: PlayableCharacterId) => void;
}

export const NpcChatModal: React.FC<NpcChatModalProps> = ({
  npc,
  activeMission,
  onClose,
  onAcceptMission,
  onAcceptKekoDemand,
  onRefuseKeko,
  onSwitchCharacter,
}) => {
  const [reply, setReply] = useState<string>(npc.demandLine || npc.greeting);

  const offeredMission = useMemo(() => {
    const others = CITY_MISSIONS.filter((m) => m.targetBuildingId !== npc.buildingId);
    const pool = others.length > 0 ? others : CITY_MISSIONS;
    return pool[Math.floor(Math.random() * pool.length)];
  }, [npc.buildingId]);

  const speakLine = (line: string) => {
    setReply(line);
    soundEngine.init();
    soundEngine.speakNpcVoice(line, npc.role, true);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/75 p-4">
      <div className="w-full max-w-md bg-zinc-950 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-lime-600/20 border border-lime-500/40 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4 text-lime-400" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base text-white truncate">{npc.name}</h2>
              <div className="text-xs text-lime-400 truncate">{npc.role}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => speakLine(reply)}
              title="Sesli Dinle"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sky-300 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              aria-label="Sohbeti kapat"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 leading-relaxed">
            “{reply}”
          </div>

          {/* Keko confrontation: refusing ("Hayır") makes them attack! */}
          {npc.archetype === 'keko' && npc.demandOli && (
            <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/50 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-red-300">
                <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                <span>Keko Grubu Haracı ({npc.demandOli} OLI) — Reddedersen saldırırlar!</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onAcceptKekoDemand?.(npc);
                    onClose();
                  }}
                  className="py-2 px-3 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  Evet, Al ({npc.demandOli} OLI)
                </button>
                <button
                  onClick={() => {
                    onRefuseKeko?.(npc);
                    onClose();
                  }}
                  className="py-2 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                >
                  Hayır! (Reddet)
                </button>
              </div>
            </div>
          )}

          {/* Divas stay completely peaceful even if provoked */}
          {npc.archetype === 'diva' && !npc.characterSwitchId && (
            <div className="px-3 py-2 rounded-lg bg-fuchsia-950/30 border border-fuchsia-500/30 text-[11px] text-fuchsia-200 flex items-center justify-between">
              <span>Diva zarafetiyle cevap veriyor (Hiçbir zaman saldırmaz).</span>
              <button
                onClick={() => speakLine('Şekerim ben sadece kahvemi içip alışverişime bakarım, hiç kavga etmem!')}
                className="text-fuchsia-300 font-bold underline cursor-pointer ml-2 shrink-0"
              >
                Hayır De
              </button>
            </div>
          )}

          {/* Switch playable hero directly from Leyla / Serdar */}
          {npc.characterSwitchId && onSwitchCharacter && (
            <button
              onClick={() => {
                onSwitchCharacter(npc.characterSwitchId!);
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>Kontrolü {npc.name} Karakterine Devret</span>
            </button>
          )}

          <div className="space-y-2">
            <button
              onClick={() => speakLine(npc.rumor)}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Şehirde Neler Oluyor? (Sesli İpucu Al)</span>
            </button>

            <button
              onClick={() => speakLine(npc.greeting)}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Kendinden ve İşinden Bahset</span>
            </button>

            {!activeMission ? (
              <div className="p-3.5 rounded-xl bg-lime-950/30 border border-lime-500/40 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-lime-400 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Şehir İşi: {offeredMission.title}</span>
                  </span>
                  <span className="font-mono-num font-bold text-amber-400">
                    +{offeredMission.rewardOli} OLI
                  </span>
                </div>
                <p className="text-xs text-zinc-300">{offeredMission.description}</p>
                <button
                  onClick={() => {
                    onAcceptMission(offeredMission);
                    onClose();
                  }}
                  className="w-full py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer transition-colors"
                >
                  Görevi Kabul Et (+{offeredMission.rewardOli} OLI)
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-400">
                Aktif göreviniz var: <span className="text-lime-400 font-semibold">{activeMission.title}</span> ({activeMission.targetBuildingName})
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

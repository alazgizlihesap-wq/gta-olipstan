import React, { useEffect, useState } from 'react';
import { X, Tv, Radio, Volume2, User } from 'lucide-react';
import { OLIPSTAN_PRESIDENT, TV_CHANNELS } from '../data/worldData';
import { soundEngine } from '../engine/audio';

export interface BreakingBroadcastInfo {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  district: string;
  vehicleName: string;
  timestamp: string;
}

interface OlipTvModalProps {
  onClose: () => void;
  breakingBroadcast?: BreakingBroadcastInfo | null;
}

export const OlipTvModal: React.FC<OlipTvModalProps> = ({ onClose, breakingBroadcast }) => {
  const [channelIdx, setChannelIdx] = useState(0);
  const [anchorBob, setAnchorBob] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const baseChannel = TV_CHANNELS[channelIdx];
  const isBreakingOverride = baseChannel.id === 'news' && Boolean(breakingBroadcast);
  const channel = isBreakingOverride && breakingBroadcast
    ? {
        ...baseChannel,
        badge: breakingBroadcast.code,
        accent: '#dc2626',
        title: breakingBroadcast.title,
        body: `${breakingBroadcast.subtitle} Olay yeri: ${breakingBroadcast.district} · Saat ${breakingBroadcast.timestamp} · Olipİtfaiye 110, OlipAmbulans 112 ve OlipPolice ekipleri acil müdahalede.`,
        ticker: `911 ACİL YAYIN: ${breakingBroadcast.title} — ${breakingBroadcast.subtitle} — Bölge: ${breakingBroadcast.district}`,
      }
    : baseChannel;

  useEffect(() => {
    const id = window.setInterval(() => setAnchorBob((p) => !p), 650);
    return () => window.clearInterval(id);
  }, []);

  const handleSpeakBroadcast = () => {
    soundEngine.init();
    setSpeaking(true);
    soundEngine.speakNpcVoice(`${channel.name} bülteni: ${channel.title}. ${channel.body}`, 'spiker', true);
    window.setTimeout(() => setSpeaking(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/88 p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border-2 border-zinc-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* TV Bezel Header */}
        <div className="px-5 py-3.5 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Tv className="w-5 h-5 text-sky-400" />
            <div>
              <div className="font-display font-bold text-base text-white">OLİPSTAN TELEVİZYONU · OLİPTV</div>
              <div className="text-[11px] text-zinc-400">OlipTel HD Uydu Yayını · Canlı Animasyonlu Stüdyo</div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Televizyonu kapat"
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TV Screen Display */}
        <div className="p-5 space-y-4">
          <div
            className={`relative rounded-xl border p-5 min-h-[255px] flex flex-col justify-between overflow-hidden ${
              isBreakingOverride
                ? 'border-red-500/80 bg-gradient-to-br from-red-950 via-zinc-950 to-slate-950'
                : 'border-zinc-700 bg-gradient-to-br from-slate-950 via-zinc-900 to-slate-950'
            }`}
          >
            {/* Subtle animated studio grid backdrop */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,#38bdf8,transparent_55%)] pointer-events-none" />

            {/* Top broadcast bar */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase tracking-wider"
                  style={{ backgroundColor: channel.accent }}
                >
                  {channel.badge}
                </span>
                <span className="font-display font-bold text-sm text-white">{channel.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSpeakBroadcast}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                    speaking ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 hover:bg-zinc-700 text-sky-300'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speaking ? 'Yayında...' : 'Spikeri Sesli Dinle'}</span>
                </button>
                <span className="font-mono-num text-xs text-zinc-400">KANAL 0{channel.number}</span>
              </div>
            </div>

            {/* Main Studio Content with Animated Anchor + Weather/Radar Widget */}
            <div className="relative z-10 my-4 grid grid-cols-1 sm:grid-cols-[1fr_118px] gap-4 items-center">
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/69OHHI5892P2HOXN139H_85a966ba.PNG"
                    alt="Olipstan Bayrağı"
                    referrerPolicy="no-referrer"
                    className="w-12 h-8 object-cover rounded border border-zinc-600 shrink-0"
                  />
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                    {channel.title}
                  </h3>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">{channel.body}</p>
                <div className="text-xs text-lime-400 font-medium">
                  Olipstan Cumhuriyeti Başkanı: {OLIPSTAN_PRESIDENT}
                </div>
              </div>

              {/* Animated News Anchor & Radar Sweep Box */}
              <div className="rounded-xl bg-zinc-950/90 border border-zinc-700/80 p-2.5 flex flex-col items-center justify-center gap-2">
                <div className="relative w-16 h-16 rounded-full border border-sky-500/50 bg-sky-950/50 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 rounded-full border-t-2 border-sky-400/70 animate-radar-sweep" />
                  <div
                    className="transition-transform duration-300 flex flex-col items-center"
                    style={{ transform: anchorBob ? 'translateY(-2px)' : 'translateY(1px)' }}
                  >
                    <User className="w-7 h-7 text-sky-300" />
                  </div>
                </div>
                <div className="text-[10px] font-bold text-sky-300 uppercase tracking-wider text-center">
                  {channel.id === 'news' ? 'Spiker Leyla' : 'Canlı Stüdyo'}
                </div>
                {/* Animated audio waveform bars */}
                <div className="flex items-end gap-0.5 h-3">
                  {[0.5, 0.9, 0.65, 1.0, 0.45].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 bg-sky-400 rounded-sm transition-all duration-300"
                      style={{
                        height: `${Math.round((anchorBob ? h : 1.15 - h * 0.7) * 11)}px`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Scrolling Bottom News Ticker */}
            <div className="relative z-10 rounded-lg bg-zinc-950/95 border border-zinc-800 px-3 py-2 flex items-center gap-2 text-xs text-amber-300 font-medium overflow-hidden">
              <Radio className="w-3.5 h-3.5 text-red-400 shrink-0" />
              <div className="flex-1 overflow-hidden whitespace-nowrap">
                <div className="inline-block animate-tv-ticker">
                  {channel.ticker} • {channel.ticker}
                </div>
              </div>
            </div>
          </div>

          {/* Remote Control Channel Switcher */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TV_CHANNELS.map((ch, idx) => (
              <button
                key={ch.id}
                onClick={() => setChannelIdx(idx)}
                className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  idx === channelIdx
                    ? 'bg-sky-600 border-sky-400 text-white font-bold'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <div className="font-mono-num text-[10px] opacity-80">CH 0{ch.number}</div>
                <div className="text-xs truncate">{ch.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  X,
  MapPin,
  Wallet,
  ShoppingBag,
  Home,
  CloudSun,
  Backpack,
  Navigation,
  Car,
  Newspaper,
  MessageSquare,
  PhoneCall,
  ShieldAlert,
  Ambulance,
  Flame,
  Briefcase,
  ParkingSquare,
  Calendar,
  Tornado,
  Siren,
  Radio,
  Send,
  Utensils,
  Plane,
  CheckCheck,
  Bell,
  BookOpen,
  Camera,
} from 'lucide-react';
import { NEWSPAPER_EDITIONS, RINGTONE_OPTIONS } from '../data/olipstanLore';
import { BRAND_PRODUCTS, CITY_MISSIONS, CURRENCY_LIST, LANDMARKS, PET_CATALOG } from '../data/worldData';
import { soundEngine } from '../engine/audio';
import { OliBanknote } from './OliBanknote';
import {
  BuildingLandmark,
  CityMission,
  HudState,
  NewsItem,
  NewspaperEdition,
  PhoneMessage,
  PlayerAccountState,
  RingtoneId,
  SakaapMessage,
  WeatherType,
} from '../types/game';

interface OlipPhoneModalProps {
  hud: HudState;
  account: PlayerAccountState;
  gpsTarget: BuildingLandmark | null;
  activeMission: CityMission | null;
  newsItems: NewsItem[];
  messages: PhoneMessage[];
  onClose: () => void;
  onSetGps: (b: BuildingLandmark | null) => void;
  onFastTravel: (b: BuildingLandmark) => void;
  onOrderProduct: (productId: string) => void;
  onUseItem: (productId: string) => void;
  onBuyProperty: (b: BuildingLandmark) => void;
  onRestAtHome: (b: BuildingLandmark) => void;
  onSetWeather: (w: WeatherType) => void;
  onSetTime: (hour: number) => void;
  onSetAutoTime: (auto: boolean) => void;
  onSetRealTimeClock: (enabled: boolean) => void;
  onReplyMessage: (msgId: string, reply: string) => void;
  onMarkMessagesRead: () => void;
  onPayPoliceFine: () => void;
  onCallNewsDesk: () => void;
  onCallEmergency: (type: 'olip_ambulance' | 'olip_fire' | 'olip_police') => void;
  onAcceptMission: (mission: CityMission) => void;
  onToggleMemorialEnabled: (enabled: boolean) => void;
  onTriggerMemorialNow: () => void;
  onToggleRepublicDay: (active: boolean) => void;
  onReadNewspaper: (edition: NewspaperEdition) => void;
  onToggleTornado: () => void;
  onToggleTornadoSiren: () => void;
  onOpenRadio: () => void;
  sakaapMessages: SakaapMessage[];
  onSendSakaapMessage: (contactId: SakaapMessage['contactId'], text: string) => void;
  onPlacePhoneCall: (contactId: 'leyla' | 'serdar' | 'madasco' | 'olipnews' | 'olippolice') => void;
  onToggleFighterJets: () => void;
  onChangeRingtone: (id: RingtoneId) => void;
  onOpenLore: () => void;
  onOpenPhotoMode: () => void;
}

type PhoneTab = 'news' | 'sakaap' | 'messages' | 'map' | 'pay' | 'express' | 'realty' | 'bag' | 'world';

const SAKAAP_CONTACTS: Array<{
  id: SakaapMessage['contactId'];
  name: string;
  role: string;
  accent: string;
}> = [
  { id: 'leyla', name: 'Leyla', role: 'Gazeteci · Görev', accent: 'bg-rose-600' },
  { id: 'serdar', name: 'Serdar', role: 'Pist Pilotu · Görev', accent: 'bg-amber-600' },
  { id: 'madasco', name: 'MADASCO', role: 'Restoran & Kurye', accent: 'bg-red-600' },
  { id: 'batu_keko', name: 'Batu (Keko)', role: 'Semt Tayfası', accent: 'bg-emerald-700' },
];

export const OlipPhoneModal: React.FC<OlipPhoneModalProps> = ({
  hud,
  account,
  gpsTarget,
  activeMission,
  newsItems,
  messages,
  onClose,
  onSetGps,
  onFastTravel,
  onOrderProduct,
  onUseItem,
  onBuyProperty,
  onRestAtHome,
  onSetWeather,
  onSetTime,
  onSetAutoTime,
  onSetRealTimeClock,
  onReplyMessage,
  onMarkMessagesRead,
  onPayPoliceFine,
  onCallNewsDesk,
  onCallEmergency,
  onAcceptMission,
  onToggleMemorialEnabled,
  onTriggerMemorialNow,
  onToggleRepublicDay,
  onReadNewspaper,
  onToggleTornado,
  onToggleTornadoSiren,
  onOpenRadio,
  sakaapMessages,
  onSendSakaapMessage,
  onPlacePhoneCall,
  onToggleFighterJets,
  onChangeRingtone,
  onOpenLore,
  onOpenPhotoMode,
}) => {
  const [tab, setTab] = useState<PhoneTab>('news');
  const [sakaapContact, setSakaapContact] = useState<SakaapMessage['contactId']>('leyla');
  const [sakaapDraft, setSakaapDraft] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'metro' | 'parking' | 'culture' | 'government' | 'embassy' | 'shops' | 'fun' | 'homes' | 'finance'>('all');
  const [jobsOpen, setJobsOpen] = useState(false);

  const filteredLandmarks = LANDMARKS.filter((b) => {
    if (catFilter === 'all') return true;
    if (catFilter === 'metro') return b.category === 'metro' || b.category === 'bus_stop' || b.category === 'port' || b.category === 'transit';
    if (catFilter === 'parking') return b.category === 'parking' || b.category === 'gas_station' || b.category === 'garage' || b.category === 'car_mechanic';
    if (catFilter === 'culture') return b.category === 'museum' || b.category === 'culture' || b.category === 'cld_restaurant' || b.category === 'cld_prayer' || b.category === 'monument';
    if (catFilter === 'government') return b.category === 'government' || b.category === 'secret';
    if (catFilter === 'embassy') return b.category === 'embassy';
    if (catFilter === 'shops')
      return ['commerce', 'showroom', 'restaurant', 'barber', 'toy_store', 'water_market', 'pet_store', 'shoe_shop'].includes(b.category);
    if (catFilter === 'fun')
      return ['concert', 'aquapark', 'lunapark', 'clinic', 'sports', 'hospitality', 'park', 'education', 'raceway', 'media_hq'].includes(b.category);
    if (catFilter === 'homes')
      return ['property', 'family_home', 'friend_home'].includes(b.category);
    if (catFilter === 'finance')
      return b.category === 'bank' || b.category === 'airport';
    return true;
  });

  const expressProducts = BRAND_PRODUCTS.filter((p) => p.category === 'food' || p.category === 'water' || p.category === 'fuel');
  const properties = LANDMARKS.filter((b) => b.category === 'property');
  const unreadCount = messages.filter((m) => m.unread).length;
  const unreadSakaap = sakaapMessages.filter((m) => m.unread && !m.fromMe).length;
  const activeSakaapContact = SAKAAP_CONTACTS.find((c) => c.id === sakaapContact) || SAKAAP_CONTACTS[0];
  const activeSakaapThread = sakaapMessages.filter((m) => m.contactId === sakaapContact);
  const fineCost = hud.wantedLevel * 25;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/75 p-4">
      <div className="w-full max-w-md bg-zinc-950 border-2 border-zinc-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Phone Top Status Bar */}
        <div className="px-5 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <div className="font-display font-bold text-sm text-white">
              {account.olipPhoneTier}
            </div>
            <div className="text-[11px] text-lime-400">OlipTel 5G · Olipli Şebekesi</div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenPhotoMode}
              title="Olipli Fotoğraf Modu [O]"
              className="px-2.5 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Kamera</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Telefonu kapat"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* App Navigation Bar */}
        <div className="grid grid-cols-5 gap-1 p-2 bg-zinc-900/60 border-b border-zinc-800">
          {[
            { id: 'news' as const, label: 'OlipNews', icon: Newspaper },
            { id: 'sakaap' as const, label: unreadSakaap > 0 ? `Sakaap (${unreadSakaap})` : 'Sakaap', icon: MessageSquare },
            { id: 'messages' as const, label: unreadCount > 0 ? `Çağrı (${unreadCount})` : 'Çağrı', icon: PhoneCall },
            { id: 'map' as const, label: 'Harita', icon: MapPin },
            { id: 'pay' as const, label: 'OlipPay', icon: Wallet },
            { id: 'express' as const, label: 'Express', icon: ShoppingBag },
            { id: 'realty' as const, label: 'Emlak', icon: Home },
            { id: 'bag' as const, label: 'Çanta', icon: Backpack },
            { id: 'world' as const, label: 'Dünya', icon: CloudSun },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  if (item.id === 'messages') onMarkMessagesRead();
                }}
                className={`py-1.5 px-1 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  active
                    ? item.id === 'sakaap'
                      ? 'bg-emerald-500 text-zinc-950 font-bold'
                      : 'bg-lime-600 text-zinc-950 font-bold'
                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={onOpenLore}
            className="py-1.5 px-1 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-semibold text-amber-300 bg-amber-950/40 hover:bg-amber-600 hover:text-zinc-950 border border-amber-500/40 transition-colors cursor-pointer"
            title="Olipstan Lore · Kent Tarihi Arşivi"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="truncate max-w-full">Olipstan Lore</span>
          </button>
        </div>

        {/* App Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tab === 'news' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/60 flex items-center justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-sm text-white">OLİPSTANNEWS</div>
                  <div className="text-[11px] text-red-300">Olipli Canlı Haber Merkezi</div>
                </div>
                <button
                  onClick={onCallNewsDesk}
                  className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>İhbar / Ara</span>
                </button>
              </div>

              {/* Emergency Services Dispatch 112, 110 & 155 */}
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => onCallEmergency('olip_ambulance')}
                  className="py-2 px-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <Ambulance className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Ambulans 112</span>
                </button>
                <button
                  onClick={() => onCallEmergency('olip_fire')}
                  className="py-2 px-1.5 rounded-xl bg-orange-950/60 hover:bg-orange-900/70 border border-orange-500/40 text-orange-200 text-[11px] font-bold flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  <span>İtfaiye 110</span>
                </button>
                <button
                  onClick={() => onCallEmergency('olip_police')}
                  className="py-2 px-1.5 rounded-xl bg-sky-950/60 hover:bg-sky-900/70 border border-sky-500/40 text-sky-200 text-[11px] font-bold flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-sky-400" />
                  <span>OlipPolice 155</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {newsItems.map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span className={item.isBreaking ? 'text-red-400 font-bold' : 'text-lime-400 font-medium'}>
                        {item.category}
                      </span>
                      <span className="font-mono-num">{item.timestamp}</span>
                    </div>
                    <div className="text-sm font-semibold text-white leading-snug">{item.headline}</div>
                    <p className="text-xs text-zinc-400 leading-relaxed">{item.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'sakaap' && (
            <div className="space-y-3">
              {/* Sakaap Brand Header */}
              <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 flex items-center justify-between gap-2">
                <div>
                  <div className="font-display font-extrabold text-sm text-emerald-300 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    <span>SAKAAP · Olipstan Mesajlaşma</span>
                  </div>
                  <div className="text-[11px] text-emerald-200/80">
                    Anlık sohbet, görev alma &amp; MADASCO hızlı sipariş
                  </div>
                </div>
                {(sakaapContact === 'leyla' || sakaapContact === 'serdar' || sakaapContact === 'madasco') && (
                  <button
                    onClick={() => {
                      onClose();
                      onPlacePhoneCall(sakaapContact);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>Ara</span>
                  </button>
                )}
              </div>

              {/* Contact Switcher Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {SAKAAP_CONTACTS.map((c) => {
                  const hasUnread = sakaapMessages.some((m) => m.contactId === c.id && m.unread && !m.fromMe);
                  const selected = sakaapContact === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSakaapContact(c.id)}
                      className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold shrink-0 cursor-pointer flex items-center gap-1.5 ${
                        selected
                          ? 'bg-emerald-600 border-emerald-400 text-white'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${c.accent}`} />
                      <span>{c.name}</span>
                      {hasUnread && <span className="w-1.5 h-1.5 rounded-full bg-lime-400" />}
                    </button>
                  );
                })}
              </div>

              {/* Thread Messages */}
              <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-2.5 max-h-60 overflow-y-auto">
                <div className="text-[10px] text-zinc-400 border-b border-zinc-800 pb-1.5 flex items-center justify-between">
                  <span className="font-bold text-emerald-300">{activeSakaapContact.name}</span>
                  <span>{activeSakaapContact.role} · Çevrimiçi</span>
                </div>
                {activeSakaapThread.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.fromMe ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                        m.fromMe
                          ? 'bg-emerald-700 text-white rounded-br-xs'
                          : 'bg-zinc-800 text-zinc-100 rounded-bl-xs'
                      }`}
                    >
                      <div>{m.text}</div>
                      <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-zinc-300/75 font-mono-num">
                        <span>{m.time}</span>
                        {m.fromMe && <CheckCheck className="w-3 h-3 text-sky-300" />}
                      </div>
                    </div>

                    {m.missionOffer && (
                      <button
                        onClick={() => {
                          onAcceptMission(m.missionOffer!);
                          onClose();
                        }}
                        className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-[11px] font-bold cursor-pointer"
                      >
                        Görevi Kabul Et: {m.missionOffer.title} (+{m.missionOffer.rewardOli} OLI)
                      </button>
                    )}

                    {!m.fromMe && m.quickReplies && m.quickReplies.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {m.quickReplies.map((qr) => (
                          <button
                            key={qr}
                            onClick={() => onSendSakaapMessage(sakaapContact, qr)}
                            className="px-2 py-0.5 rounded-md bg-zinc-950 hover:bg-emerald-600 border border-zinc-700 text-zinc-200 hover:text-white text-[10px] font-medium cursor-pointer"
                          >
                            {qr}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* MADASCO Direct Order Strip inside MADASCO Chat */}
              {sakaapContact === 'madasco' && (
                <div className="p-2.5 rounded-xl bg-red-950/40 border border-red-500/40 space-y-1.5">
                  <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5" />
                    <span>MADASCO Konuma Hızlı Sipariş</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => onOrderProduct('madasco_burger')}
                      className="px-2 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Smash Burger (6 OLI)
                    </button>
                    <button
                      onClick={() => onOrderProduct('madasco_steak')}
                      className="px-2 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-[10px] font-bold cursor-pointer"
                    >
                      Izgara Bonfile (9 OLI)
                    </button>
                  </div>
                </div>
              )}

              {/* Free Text Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = sakaapDraft.trim();
                  if (!clean) return;
                  onSendSakaapMessage(sakaapContact, clean);
                  setSakaapDraft('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={sakaapDraft}
                  onChange={(e) => setSakaapDraft(e.target.value)}
                  placeholder={`${activeSakaapContact.name} kişisine mesaj yaz...`}
                  className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  aria-label="Mesaj gönder"
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {tab === 'messages' && (
            <div className="space-y-3">
              {/* Working Outgoing Phone Dialer / Rehber */}
              <div className="p-3 rounded-xl bg-zinc-900 border border-sky-500/40 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>OlipTel Rehber · Gerçek Arama &amp; Görev Hattı</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'leyla' as const, label: 'Leyla’yı Ara', sub: 'Haber Görevi (+55 OLI)' },
                    { id: 'serdar' as const, label: 'Serdar’ı Ara', sub: 'Pist Görevi (+60 OLI)' },
                    { id: 'olippolice' as const, label: 'Polisi Ara (155)', sub: 'OlipPolice Acil Devriye' },
                    { id: 'madasco' as const, label: 'MADASCO Sipariş', sub: 'Restoran Hattı' },
                    { id: 'olipnews' as const, label: 'OlipstanNews', sub: 'Canlı İhbar Hattı' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        onClose();
                        onPlacePhoneCall(c.id);
                      }}
                      className="p-2 rounded-lg bg-zinc-950 hover:bg-sky-950/60 border border-zinc-800 hover:border-sky-500/50 text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-white flex items-center gap-1">
                        <PhoneCall className="w-3 h-3 text-emerald-400" />
                        <span>{c.label}</span>
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">{c.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {hud.wantedLevel > 0 && (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-600/60 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-300">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Aktif OlipPolice Aranması ({hud.wantedLevel} Yıldız)</span>
                  </div>
                  <p className="text-xs text-zinc-300">
                    OlipPay üzerinden idari trafik/asayiş cezasını ödeyerek takibi sonlandırabilirsiniz.
                  </p>
                  <button
                    onClick={onPayPoliceFine}
                    className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono-num text-xs font-bold cursor-pointer"
                  >
                    OlipPolice Cezasını Öde ({fineCost} OLI)
                  </button>
                </div>
              )}

              {messages.map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white">{m.sender}</span>
                      <span className="text-zinc-500"> · {m.role}</span>
                    </div>
                    <span className="font-mono-num text-[11px] text-zinc-500">{m.time}</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">{m.text}</p>
                  {m.repliedText ? (
                    <div className="text-[11px] text-lime-400 bg-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-800">
                      Yanıtınız: “{m.repliedText}”
                    </div>
                  ) : (
                    m.quickReplies && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.quickReplies.map((qr) => (
                          <button
                            key={qr}
                            onClick={() => onReplyMessage(m.id, qr)}
                            className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-lime-600 hover:text-zinc-950 text-zinc-200 text-[11px] font-medium cursor-pointer"
                          >
                            {qr}
                          </button>
                        ))}
                      </div>
                    )
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'map' && (
            <>
              {activeMission && (
                <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/40 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-300">Aktif Görev: {activeMission.title}</span>
                    <span className="font-mono-num text-lime-400 font-bold">+{activeMission.rewardOli} OLI</span>
                  </div>
                  <div className="text-[11px] text-zinc-300">{activeMission.description}</div>
                </div>
              )}

              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                <button
                  onClick={() => setJobsOpen((o) => !o)}
                  className="w-full flex items-center justify-between text-xs font-bold text-white cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Şehir İşleri / OLI Kazan ({CITY_MISSIONS.length})</span>
                  </span>
                  <span className="text-[11px] text-zinc-400">{jobsOpen ? 'Gizle' : 'Görev Seç'}</span>
                </button>
                {jobsOpen && (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pt-1">
                    {CITY_MISSIONS.map((m) => {
                      const isCurr = activeMission?.id === m.id;
                      return (
                        <div
                          key={m.id}
                          className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">{m.title}</div>
                            <div className="text-[11px] text-zinc-400 truncate">
                              {m.targetBuildingName} · <span className="font-mono-num text-lime-400">+{m.rewardOli} OLI</span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              onAcceptMission(m);
                              setJobsOpen(false);
                            }}
                            disabled={isCurr}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 cursor-pointer ${
                              isCurr
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-lime-600 hover:bg-lime-500 text-zinc-950'
                            }`}
                          >
                            {isCurr ? 'Aktif' : 'İşi Al'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'all' as const, label: 'Tümü' },
                  { id: 'parking' as const, label: 'Otopark & Yakıt' },
                  { id: 'culture' as const, label: 'Müze, CLD & Kültür' },
                  { id: 'metro' as const, label: 'Metro, Liman & Tren' },
                  { id: 'government' as const, label: 'Devlet' },
                  { id: 'embassy' as const, label: 'Elçilikler (2)' },
                  { id: 'shops' as const, label: 'Dükkan & Galeri' },
                  { id: 'fun' as const, label: 'Eğlence & Spor' },
                  { id: 'homes' as const, label: 'Evler' },
                  { id: 'finance' as const, label: 'Banka & Uçuş' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setCatFilter(f.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                      catFilter === f.id ? 'bg-lime-600 text-zinc-950' : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {filteredLandmarks.map((b) => {
                  const dist = Math.round(Math.hypot(b.entranceX - hud.playerX, b.entranceZ - hud.playerZ));
                  const isTarget = gpsTarget?.id === b.id;
                  const isOwnedHome = account.ownedPropertyIds.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white truncate">
                          {b.name} {isOwnedHome && <span className="text-[11px] text-emerald-400">· Evim</span>}
                        </div>
                        <div className="text-xs text-zinc-400 truncate">
                          {b.district} · <span className="font-mono-num">{dist}m</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => onSetGps(isTarget ? null : b)}
                          className={`p-2 rounded-lg text-xs cursor-pointer ${
                            isTarget
                              ? 'bg-cyan-500 text-zinc-950 font-bold'
                              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                          }`}
                          title="GPS İşaretle"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onFastTravel(b)}
                          className="px-2.5 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          title="OlipTaksi ile Git"
                        >
                          <Car className="w-3.5 h-3.5" />
                          <span>Git</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'pay' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                <div className="text-xs text-zinc-400">OlipPay Cüzdan</div>
                <div className="font-mono-num text-2xl font-bold text-lime-400 mt-0.5">
                  {account.walletOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
                </div>
                <div className="font-mono-num text-xs text-zinc-400 mt-1">
                  Karşılık: ${(account.walletOli * 12).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} USD · Banka: {account.bankOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-sky-950/50 border border-cyan-500/40 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">OlipKart (OlipMetro Ulaşım Kartı)</div>
                  <div className="text-[11px] text-cyan-200">
                    {account.olipKartUnlimited
                      ? 'Sınırsız Günlük Abonman Aktif'
                      : 'Tek biniş 2 OLI · Metro turnikelerinde geçerlidir'}
                  </div>
                </div>
                <div className="font-mono-num text-base font-bold text-lime-400">
                  {account.olipKartBalance.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                </div>
              </div>

              <OliBanknote denom={100} />

              <div className="text-xs font-semibold text-zinc-400">Döviz Portföyü (1 OLI = 12 USD)</div>
              <div className="grid grid-cols-2 gap-2">
                {CURRENCY_LIST.filter((c) => c.code !== 'OLI').map((c) => (
                  <div key={c.code} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">{c.code}</div>
                      <div className="text-[11px] text-zinc-500">{c.name}</div>
                    </div>
                    <div className="font-mono-num text-xs font-semibold text-zinc-200">
                      {(account.currencies[c.code] || 0).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-zinc-500">
                Döviz bozdurma ve para yatırma işlemleri için OlipBank şubelerini veya Merkez Bankası’nı ziyaret edin.
              </p>
            </div>
          )}

          {tab === 'express' && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-red-950/40 border border-amber-500/40 text-xs text-amber-200 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-red-400 shrink-0" />
                <span>MADASCO Restoran dahil yerli lezzetleri anında konumunuza sipariş edin.</span>
              </div>
              {expressProducts.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{p.name}</div>
                    <div className="text-xs text-zinc-400">
                      {p.brand} · +{p.energyGain} Enerji
                    </div>
                  </div>
                  <button
                    onClick={() => onOrderProduct(p.id)}
                    className="px-3 py-1.5 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 font-mono-num text-xs font-bold shrink-0 cursor-pointer"
                  >
                    {p.priceOli} OLI
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'realty' && (
            <div className="space-y-2.5">
              <div className="text-xs text-zinc-400">
                Olipli Şehri’nde satılık villalar, bahçeli müstakil evler ve daireler.
              </div>
              {properties.map((prop) => {
                const owned = account.ownedPropertyIds.includes(prop.id);
                return (
                  <div key={prop.id} className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-white">{prop.name}</div>
                        <div className="text-xs text-zinc-400">{prop.district}</div>
                      </div>
                      <span className="font-mono-num text-xs font-bold text-lime-400">
                        {owned ? 'SAHİBİSİNİZ' : `${prop.buyPriceOli} OLI`}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">{prop.description}</p>
                    <div className="flex items-center gap-2 pt-1">
                      {!owned ? (
                        <button
                          onClick={() => onBuyProperty(prop)}
                          className="flex-1 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                        >
                          Satın Al ({prop.buyPriceOli} OLI)
                        </button>
                      ) : (
                        <button
                          onClick={() => onRestAtHome(prop)}
                          className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                        >
                          Eve Git ve Dinlen
                        </button>
                      )}
                      <button
                        onClick={() => onFastTravel(prop)}
                        className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium cursor-pointer"
                      >
                        Konuma Git
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'bag' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                <div className="text-xs font-semibold text-white mb-1">
                  Diplomatik Pasaport Damgaları ({account.embassyStamps.length}/8)
                </div>
                <div className="text-xs text-zinc-400">
                  {account.embassyStamps.length > 0
                    ? account.embassyStamps.join(' · ')
                    : 'Suriye, Japonya, Türkiye, ABD, Birleşik Krallık, Almanya, Fransa ve Suudi Arabistan Büyükelçiliklerini ziyaret edebilirsiniz.'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <ParkingSquare className="w-3.5 h-3.5 text-blue-400" />
                  <span>Katlı Otoparkta Park Halindeki Araçlar ({hud.parkedVehicles.length})</span>
                </div>
                {hud.parkedVehicles.length > 0 ? (
                  hud.parkedVehicles.map((pv) => (
                    <div key={pv.vehicleId} className="text-[11px] text-zinc-300">
                      {pv.vehicleName} — {pv.garageName} [{pv.slotCode}]
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-zinc-400">Otoparkta araç yok.</div>
                )}
              </div>

              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                <div className="text-xs font-semibold text-white">
                  Fiziksel Gazetelerim ({account.purchasedNewspaperIds.length}/{NEWSPAPER_EDITIONS.length})
                </div>
                {account.purchasedNewspaperIds.length === 0 ? (
                  <div className="text-xs text-zinc-400">
                    Sokaktaki gazete satıcısından 2 OLI karşılığında basılı Olipstan Gazetesi satın alıp okuyabilirsiniz.
                  </div>
                ) : (
                  NEWSPAPER_EDITIONS.filter((ed) => account.purchasedNewspaperIds.includes(ed.id)).map((ed) => (
                    <div key={ed.id} className="flex items-center justify-between gap-2 bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{ed.headline.tr}</div>
                        <div className="text-[10px] text-zinc-400">{ed.issueNumber}</div>
                      </div>
                      <button
                        onClick={() => onReadNewspaper(ed)}
                        className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 text-[11px] font-bold cursor-pointer shrink-0"
                      >
                        Oku
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                <div className="text-xs font-semibold text-white mb-1">
                  Evcil Hayvanlarım ({account.pets.length})
                </div>
                <div className="text-xs text-zinc-400">
                  {account.pets.length > 0
                    ? account.pets
                        .map((id) => PET_CATALOG.find((p) => p.id === id)?.name || id)
                        .join(' · ')
                    : 'Henüz evcil hayvan sahiplenmediniz (OlipPet’i ziyaret edin).'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                <div className="text-xs font-semibold text-white">
                  Keşfedilen Binalar ({account.visitedBuildingIds.length}/{LANDMARKS.length}) · Müze ({account.discoveredExhibitIds.length}/5)
                </div>
                <div className="text-xs text-zinc-400">
                  Olipli’deki önemli yerleri ve müze eserlerini gezdikçe kayıt altına alınır.
                </div>
                <button
                  onClick={onOpenLore}
                  className="w-full py-1.5 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Olipstan Lore Arşivini Aç</span>
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-400">Ürün Çantası</div>
                {Object.entries(account.inventory).filter(([, qty]) => qty > 0).length === 0 ? (
                  <div className="text-xs text-zinc-500 py-4 text-center">
                    Çantanız boş. OlipMarket veya OlipExpress’ten ürün alabilirsiniz.
                  </div>
                ) : (
                  Object.entries(account.inventory)
                    .filter(([, qty]) => qty > 0)
                    .map(([id, qty]) => {
                      const prod = BRAND_PRODUCTS.find((p) => p.id === id);
                      if (!prod) return null;
                      return (
                        <div key={id} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                          <div>
                            <div className="text-xs font-semibold text-white">
                              {prod.name} <span className="font-mono-num text-lime-400">x{qty}</span>
                            </div>
                            <div className="text-[11px] text-zinc-400">{prod.brand}</div>
                          </div>
                          {prod.energyGain > 0 && (
                            <button
                              onClick={() => onUseItem(id)}
                              className="px-2.5 py-1 rounded bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                            >
                              {id === 'ps5_olipstan_edition' ? `Oyna (+${prod.energyGain})` : `Kullan (+${prod.energyGain})`}
                            </button>
                          )}
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          )}

          {tab === 'world' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-zinc-300 mb-2">Hava Durumu</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'sunny' as const, label: 'Güneşli & Açık' },
                    { id: 'rainy' as const, label: 'Yağmurlu' },
                    { id: 'foggy' as const, label: 'Sisli' },
                    { id: 'sunset' as const, label: 'Gün Batımı' },
                  ].map((w) => (
                    <button
                      key={w.id}
                      onClick={() => onSetWeather(w.id)}
                      className={`py-2 px-3 rounded-lg text-xs font-medium cursor-pointer ${
                        hud.weather === w.id
                          ? 'bg-lime-600 text-zinc-950 font-bold'
                          : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-zinc-300 mb-2">Günün Saati</div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Sabah (08:00)', hour: 8 },
                    { label: 'Öğle (13:30)', hour: 13.5 },
                    { label: 'Akşam (18:00)', hour: 18 },
                    { label: 'Gece (23:00)', hour: 23 },
                  ].map((t) => (
                    <button
                      key={t.label}
                      onClick={() => onSetTime(t.hour)}
                      className="py-2 px-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-[11px] font-medium cursor-pointer"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onSetRealTimeClock(!hud.realTimeClockSync)}
                    className={`py-2 px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                      hud.realTimeClockSync
                        ? 'bg-emerald-600 border-emerald-400 text-white'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    Gerçek Saat: {hud.realTimeClockSync ? 'Canlı Açık' : 'Kapalı'}
                  </button>
                  <button
                    onClick={() => onSetAutoTime(!hud.autoTime)}
                    className="py-2 px-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                  >
                    Gün Döngüsü: {hud.autoTime ? 'Açık' : 'Durdu'}
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-zinc-200">
                    Gerçek Zamanlı Trafik Yoğunluğu ·{' '}
                    {hud.trafficPeriod === 'morning_rush'
                      ? 'Sabah Trafiği'
                      : hud.trafficPeriod === 'evening_rush'
                      ? 'Akşam Trafiği'
                      : hud.trafficPeriod === 'night_calm'
                      ? 'Gece Sakin'
                      : 'Gündüz Normal'}
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    Yoğun saatler: 07:00–09:30 &amp; 17:00–19:30 (otomatik bildirimli)
                  </div>
                </div>
                <div
                  className={`font-mono-num font-bold shrink-0 ${
                    hud.trafficDensityLabel === 'Yoğun Saat'
                      ? 'text-amber-400'
                      : hud.trafficDensityLabel === 'Sakin'
                      ? 'text-emerald-400'
                      : 'text-sky-400'
                  }`}
                >
                  {hud.trafficDensityLabel} ({hud.activeTrafficCount})
                </div>
              </div>

              {/* Olipstan Özel Günler & Oyun Ayarları */}
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-amber-500/40 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Calendar className="w-4 h-4" />
                  <span>Olipstan Özel Günleri &amp; Ayarlar</span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold text-white">7 Mart Anma Günü (21:15)</div>
                    <div className="text-[10px] text-zinc-400">
                      Saat 21:15’te otomatik alarmlar, yarıya inen bayraklar ve saygı duruşu
                    </div>
                  </div>
                  <button
                    onClick={() => onToggleMemorialEnabled(!hud.memorialEnabled)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer shrink-0 ${
                      hud.memorialEnabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {hud.memorialEnabled ? 'Açık' : 'Kapalı'}
                  </button>
                </div>

                <button
                  onClick={onTriggerMemorialNow}
                  className="w-full py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold cursor-pointer"
                >
                  Saat 21:15’e Al &amp; 7 Mart Anmasını Şimdi Başlat
                </button>

                <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-zinc-800">
                  <div>
                    <div className="font-semibold text-white">22 Mayıs Cumhuriyet Bayramı</div>
                    <div className="text-[10px] text-zinc-400">
                      Meydan süslemeleri, bayraklar ve şenlik ekranları
                    </div>
                  </div>
                  <button
                    onClick={() => onToggleRepublicDay(!hud.republicDayActive)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer shrink-0 ${
                      hud.republicDayActive
                        ? 'bg-lime-600 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {hud.republicDayActive ? 'Kutlama Aktif' : 'Başlat'}
                  </button>
                </div>
              </div>
              {/* Kasırga, Kasırga Alarmı & OlipFM Radyo */}
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-red-500/40 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-300">
                    <Tornado className="w-4 h-4" />
                    <span>Kasırga &amp; Acil Durum Alarmı</span>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenRadio();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Radio className="w-3 h-3" />
                    <span>OlipFM</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={onToggleTornado}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      hud.tornadoActive
                        ? 'bg-red-600 text-white'
                        : 'bg-zinc-950 border border-zinc-800 text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    <Tornado className="w-3.5 h-3.5" />
                    <span>{hud.tornadoActive ? 'Kasırgayı Durdur' : 'Kasırga Başlat'}</span>
                  </button>
                  <button
                    onClick={onToggleTornadoSiren}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      hud.tornadoSirenOn
                        ? 'bg-amber-500 text-zinc-950'
                        : 'bg-zinc-950 border border-zinc-800 text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    <Siren className="w-3.5 h-3.5" />
                    <span>{hud.tornadoSirenOn ? 'Alarmı Sustur' : 'Kasırga Alarmı'}</span>
                  </button>
                </div>
                <button
                  onClick={onToggleFighterJets}
                  className={`w-full py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    hud.fighterJetsActive
                      ? 'bg-red-600 text-white'
                      : 'bg-zinc-950 border border-sky-500/40 text-sky-200 hover:bg-zinc-800'
                  }`}
                >
                  <Plane className="w-3.5 h-3.5" />
                  <span>
                    {hud.fighterJetsActive
                      ? 'Savaş Uçakları & Hava Alarmını Kapat'
                      : 'Savaş Uçakları & Hava Alarmı Başlat'}
                  </span>
                </button>
              </div>

              {/* Telefon Zil Sesi Seçici */}
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-sky-500/40 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <Bell className="w-3.5 h-3.5" />
                  <span>Telefon Çalma Sesi (Zil Sesi)</span>
                </div>
                <div className="space-y-1">
                  {RINGTONE_OPTIONS.map((opt) => {
                    const active = hud.ringtoneId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          soundEngine.init();
                          onChangeRingtone(opt.id);
                          soundEngine.previewRingtone(opt.id);
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-left text-[11px] flex items-center justify-between cursor-pointer ${
                          active
                            ? 'bg-sky-600 border-sky-300 text-white font-bold'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        <span>{opt.name}</span>
                        <span className="text-[10px] opacity-80">{active ? 'Seçili' : 'Dinle'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


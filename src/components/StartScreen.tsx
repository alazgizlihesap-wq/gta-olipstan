import React from 'react';
import { Compass, Plane, Car, Building2, Smartphone, Settings } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
  onOpenSettings: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, onOpenSettings }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/92 p-4">
      <div className="w-full max-w-4xl border border-zinc-800 bg-zinc-900 rounded-xl overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Left Flag & Identity Panel */}
          <div className="md:col-span-5 bg-zinc-950 p-6 md:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-zinc-800">
            <div>
              <div dir="rtl" lang="ar" className="text-sm font-semibold text-amber-300 mb-0.5">
                جمهورية أوليبستان · مدينة أوليبلي
              </div>
              <div className="text-xs font-medium tracking-wider text-lime-400">
                OLİPSTAN CUMHURİYETİ · OLİPLİ ŞEHRİ
              </div>
              <div className="text-[10px] font-semibold tracking-widest text-sky-300/90 mb-2">
                REPUBLIC OF OLIPSTAN · OLIPLI CITY
              </div>
              <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-white leading-none">
                GTA OLİPSTAN
              </h1>
              <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                Başkan Alaz Kadir Öztürk yönetimindeki Olipstan’da üç dilli şehir yaşamını, katlı otoparkları, 4 katlı CLD’yi, EXPO Live’ı, Ğadulu ve Kaleon Dağları teleferiklerini, Jelibon Fabrikası ve Mega Elektronik’i, Havalimanı ile 8 Büyükelçiliği keşfet.
              </p>
            </div>

            <div className="my-6">
              <div className="border border-zinc-700 rounded-lg overflow-hidden bg-zinc-900">
                <img
                  src="/assets/aistudio/69OHHI5892P2HOXN139H_85a966ba.PNG"
                  alt="Olipstan Bayrağı"
                  referrerPolicy="no-referrer"
                  className="w-full h-36 object-cover"
                />
              </div>
              <div className="text-xs text-zinc-500 mt-2 flex items-center justify-between">
                <span>Resmi Olipstan Bayrağı</span>
                <span className="font-mono-num text-lime-400">1 OLI = 12 USD</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={onStart}
                className="w-full py-3.5 px-6 bg-lime-600 hover:bg-lime-500 text-zinc-950 font-display font-bold text-lg rounded-lg transition-colors cursor-pointer"
              >
                Olipli Şehri’ne Giriş Yap
              </button>
              <button
                onClick={onOpenSettings}
                className="w-full py-2 px-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-amber-300 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Oyun Ayarları (7 Mart Anma Günü &amp; 22 Mayıs)</span>
              </button>
            </div>
          </div>

          {/* Right Controls & World Features */}
          <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between bg-zinc-900">
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-4">
                Şehir Rehberi ve Kontroller
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-2 font-semibold text-white mb-1">
                    <Compass className="w-4 h-4 text-lime-400" />
                    <span>Yürüyüş &amp; Üç Dilli Dünya</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    W A S D ile yürü, Shift ile koş, Space ile zıpla. Bütün tabelalar, sokak satıcıları ve gazeteler Olipstanca (Arap alfabesi), Türkçe ve İngilizce’dir.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-2 font-semibold text-white mb-1">
                    <Car className="w-4 h-4 text-amber-400" />
                    <span>Araçlar, Helikopter &amp; Otopark</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Otomobil, motosiklet, kamyon, taksi ve helikoptere [F] ile bin (Helikopterde Space yüksel / C alçal). Stratejik katlı otoparklara park edip saatlik ücret öde!
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-2 font-semibold text-white mb-1">
                    <Building2 className="w-4 h-4 text-sky-400" />
                    <span>Müze 3D, CLD &amp; Devlet Kurumları</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    [E] ile Olipstan Müzesi’nin 3D salonunda tarihi eserleri oku, 4 katlı CLD’yi, Cumhurbaşkanlığı Sarayı’nı, Yargıtay’ı, Liman’ı, Hayvanat Bahçesi’ni ve Akvaryum’u gez.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-2 font-semibold text-white mb-1">
                    <Plane className="w-4 h-4 text-emerald-400" />
                    <span>Özel Günler, Metro &amp; Telefon</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Saat 21:15’te 7 Mart Anma Günü alarmları ve saygı duruşu başlar; ayarlardan 22 Mayıs Cumhuriyet Bayramı’nı açabilirsin. [P] ile OlipPhone’u aç!
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <Smartphone className="w-3.5 h-3.5 text-lime-400" />
                <span>Yerli Markalar: Mossernam · Aloto · OlipPhone · Cocrar Cola · OlipPizza</span>
              </div>
              <span className="font-mono-num text-zinc-300">Başlangıç Bakiyesi: 600 OLI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

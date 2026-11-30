import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Wallet,
  Sparkles,
  CheckCircle2,
  ArrowDownToLine,
  Calculator,
  BarChart3,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { PlayerAccountState } from '../types/game';
import { computeCreditProfile, decomposeOliBanknotes } from '../utils/oliMoney';
import { OliBanknote } from './OliBanknote';
import { TrilingualHeader } from './TrilingualHeader';

interface WalletModalProps {
  account: PlayerAccountState;
  totalGameHours?: number;
  onClose: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({ account, totalGameHours = 13.5, onClose }) => {
  const breakdown = decomposeOliBanknotes(account.walletOli, 18);
  const credit = computeCreditProfile(account);

  const [countingIdx, setCountingIdx] = useState<number>(-1);
  const [countedTotal, setCountedTotal] = useState<number>(0);
  const [tuckedIntoWallet, setTuckedIntoWallet] = useState(false);
  const [chartTab, setChartTab] = useState<'spending_debt' | 'income_sources'>('spending_debt');

  const currentDay = Math.max(1, Math.floor(totalGameHours / 24) + 1);

  const chartData = useMemo(() => {
    const historyMap = new Map<number, NonNullable<PlayerAccountState['financialHistory']>[number]>();
    (account.financialHistory || []).forEach((rec) => {
      historyMap.set(rec.day, rec);
    });

    const rows: Array<{
      label: string;
      spending: number;
      loanDebt: number;
      incomeMission: number;
      incomeBusiness: number;
      incomeMintStunt: number;
    }> = [];

    for (let i = 6; i >= 0; i--) {
      const d = currentDay - i;
      const existing = historyMap.get(d);
      const isToday = d === currentDay;
      const label =
        isToday
          ? `Bugün (G${d})`
          : d === currentDay - 1
          ? 'Dün'
          : d > 0
          ? `Gün ${d}`
          : `Ö-${1 - d}g`;

      const fallbackSeed = Math.abs(d) + 1;
      rows.push({
        label,
        spending: existing ? Math.round(existing.spending * 10) / 10 : isToday ? 0 : (fallbackSeed * 17) % 45 + 12,
        loanDebt: isToday
          ? Math.round(account.loanDebtOli * 10) / 10
          : existing
          ? Math.round(existing.loanDebt * 10) / 10
          : 0,
        incomeMission: existing ? Math.round(existing.incomeMission * 10) / 10 : isToday ? 0 : (fallbackSeed * 25) % 80 + 20,
        incomeBusiness: existing ? Math.round(existing.incomeBusiness * 10) / 10 : isToday ? 0 : (fallbackSeed * 15) % 45 + 10,
        incomeMintStunt: existing ? Math.round(existing.incomeMintStunt * 10) / 10 : isToday ? 0 : (fallbackSeed * 11) % 35 + 5,
      });
    }
    return rows;
  }, [account.financialHistory, account.loanDebtOli, currentDay]);

  const weeklyTotals = useMemo(() => {
    return chartData.reduce(
      (acc, r) => ({
        spending: acc.spending + r.spending,
        income: acc.income + r.incomeMission + r.incomeBusiness + r.incomeMintStunt,
      }),
      { spending: 0, income: 0 }
    );
  }, [chartData]);

  const isCounting = countingIdx >= 0 && countingIdx < breakdown.flatNotes.length;

  useEffect(() => {
    if (!isCounting) return;
    const timer = window.setTimeout(() => {
      const denom = breakdown.flatNotes[countingIdx] || 0;
      setCountedTotal((prev) => prev + denom);
      if (countingIdx + 1 >= breakdown.flatNotes.length) {
        setCountingIdx(-2);
      } else {
        setCountingIdx((i) => i + 1);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [isCounting, countingIdx, breakdown.flatNotes]);

  const handleStartCount = () => {
    if (breakdown.flatNotes.length === 0) return;
    setTuckedIntoWallet(false);
    setCountedTotal(0);
    setCountingIdx(0);
  };

  const handleTuckIn = () => {
    setCountingIdx(-1);
    setTuckedIntoWallet(true);
    window.setTimeout(() => setTuckedIntoWallet(false), 1100);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/85 p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border border-lime-500/45 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Mandatory Trilingual Header */}
        <div className="px-5 py-4 bg-zinc-950 border-b border-zinc-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Wallet className="w-6 h-6 text-lime-400 mt-1 shrink-0" />
            <div>
              <TrilingualHeader
                text={{
                  ar: 'محفظة أولي النقدية — الأوراق النقدية الفعلية',
                  tr: 'FİZİKSEL OLİ CÜZDANIM',
                  en: 'PHYSICAL OLI PAPER CURRENCY WALLET',
                }}
                size="sm"
              />
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Cüzdanınızdaki gerçek Oli banknotlarını görün, sayın ve 7 günlük finansal grafiği inceleyin.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cüzdanı Kapat"
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-lime-500/40">
              <div className="text-[11px] text-zinc-400">Nakit Banknot Toplamı</div>
              <div className="font-mono-num text-xl font-extrabold text-lime-400">
                {account.walletOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
              </div>
              <div className="text-[11px] text-zinc-400 font-mono-num">
                ${(account.walletOli * 12).toLocaleString('tr-TR', { maximumFractionDigits: 0 })} USD
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="text-[11px] text-zinc-400">Bankadaki Bakiye</div>
              <div className="font-mono-num text-lg font-bold text-amber-400">
                {account.bankOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
              </div>
              <div className="text-[11px] text-zinc-500">
                Toplam {breakdown.totalNoteCount} adet kağıt banknot
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="text-[11px] text-zinc-400">OlipBank Kredi Notu</div>
              <div className={`font-mono-num text-lg font-bold ${credit.tierColor}`}>
                {credit.score} / 850
              </div>
              <div className="text-[11px] text-zinc-400">
                {account.loanDebtOli > 0
                  ? `Kredi Borcu: ${account.loanDebtOli.toFixed(1)} OLI`
                  : `Faiz: %${credit.interestRatePct} · Temiz`}
              </div>
            </div>
          </div>

          {/* 7-Game-Day Financial Analytics Chart */}
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-lime-400" />
                <div>
                  <div className="text-xs font-bold text-white">
                    Son 7 Oyun Günü Finansal Analizi (Gün {currentDay})
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    Harcamalar, gelir kaynakları ve kredi borcu trendi
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setChartTab('spending_debt')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    chartTab === 'spending_debt'
                      ? 'bg-lime-600 text-zinc-950'
                      : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700'
                  }`}
                >
                  Harcama &amp; Borç
                </button>
                <button
                  onClick={() => setChartTab('income_sources')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer flex items-center gap-1 ${
                    chartTab === 'income_sources'
                      ? 'bg-lime-600 text-zinc-950'
                      : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700'
                  }`}
                >
                  <TrendingUp className="w-3 h-3" />
                  <span>Gelir Kaynakları</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <div className="text-[10px] text-zinc-400">7 Gün Toplam Gelir</div>
                <div className="font-mono-num font-bold text-emerald-400">
                  +{weeklyTotals.income.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                </div>
              </div>
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <div className="text-[10px] text-zinc-400">7 Gün Harcama</div>
                <div className="font-mono-num font-bold text-rose-400">
                  -{weeklyTotals.spending.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                </div>
              </div>
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <div className="text-[10px] text-zinc-400">Güncel Kredi Borcu</div>
                <div className="font-mono-num font-bold text-amber-400">
                  {account.loanDebtOli.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} OLI
                </div>
              </div>
            </div>

            <div className="w-full h-52">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 6, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="label" tick={{ fill: '#a1a1aa', fontSize: 10 }} stroke="#3f3f46" />
                  <YAxis tick={{ fill: '#a1a1aa', fontSize: 10 }} stroke="#3f3f46" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#09090b',
                      borderColor: '#3f3f46',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: '#f4f4f5',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  {chartTab === 'spending_debt' ? (
                    <>
                      <Bar dataKey="spending" name="Harcama (OLI)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                      <Line
                        type="monotone"
                        dataKey="loanDebt"
                        name="Kredi Borcu (OLI)"
                        stroke="#f59e0b"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: '#f59e0b' }}
                      />
                    </>
                  ) : (
                    <>
                      <Bar
                        dataKey="incomeMission"
                        stackId="inc"
                        name="Görevler"
                        fill="#84cc16"
                        radius={[0, 0, 0, 0]}
                      />
                      <Bar
                        dataKey="incomeBusiness"
                        stackId="inc"
                        name="Ofis / Ulaşım"
                        fill="#38bdf8"
                        radius={[0, 0, 0, 0]}
                      />
                      <Bar
                        dataKey="incomeMintStunt"
                        stackId="inc"
                        name="Darphane / Dublör"
                        fill="#facc15"
                        radius={[4, 4, 0, 0]}
                      />
                    </>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive Action Controls: Para Sayma & Cüzdana Koyma */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-zinc-950 border border-zinc-800">
            <div className="text-xs text-zinc-300">
              {isCounting ? (
                <span className="text-lime-400 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Banknotlar sayılıyor... Sayılan: {countedTotal.toLocaleString('tr-TR')} OLI
                </span>
              ) : countingIdx === -2 ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Sayım tamamlandı! Elde sayılan banknot: {countedTotal.toLocaleString('tr-TR')} OLI
                </span>
              ) : tuckedIntoWallet ? (
                <span className="text-amber-300 font-bold">
                  Banknotlar cüzdana düzenli şekilde yerleştirildi!
                </span>
              ) : (
                <span>
                  Cüzdandaki {breakdown.notes.length} farklı değerde banknot destesi
                  {breakdown.coinRemainder > 0 ? ` (+ ${breakdown.coinRemainder} OLI bozukluk)` : ''}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleStartCount}
                disabled={breakdown.flatNotes.length === 0 || isCounting}
                className="px-3.5 py-2 rounded-lg bg-lime-600 hover:bg-lime-500 disabled:opacity-45 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Parayı Say</span>
              </button>
              <button
                onClick={handleTuckIn}
                disabled={breakdown.flatNotes.length === 0}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-45 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>Cüzdana Yerleştir</span>
              </button>
            </div>
          </div>

          {/* Denomination Stacks Breakdown */}
          {breakdown.notes.length > 0 ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {breakdown.notes.map((stack) => {
                  const activeInCount =
                    isCounting && breakdown.flatNotes[countingIdx] === stack.denom;
                  return (
                    <div key={stack.denom} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs px-1">
                        <span className="font-bold text-white">
                          {stack.count} × {stack.denom} OLI Banknot
                        </span>
                        <span className="font-mono-num text-lime-400 font-semibold">
                          = {(stack.count * stack.denom).toLocaleString('tr-TR')} OLI
                        </span>
                      </div>
                      <OliBanknote
                        denom={stack.denom}
                        compact
                        highlighted={activeInCount}
                        tucked={tuckedIntoWallet}
                        serialSuffix={String(2020 + stack.count).slice(-4)}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Animated Visual Fan of Individual Bills */}
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="text-[11px] font-semibold text-zinc-400">
                  El İçi Fiziksel Banknot Sırası ({breakdown.flatNotes.length} gösterilen banknot):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {breakdown.flatNotes.map((d, idx) => (
                    <span
                      key={`${d}_${idx}`}
                      className={`px-2.5 py-1 rounded-md font-mono-num text-xs font-bold border transition-all duration-200 ${
                        idx === countingIdx
                          ? 'bg-lime-500 text-zinc-950 border-white scale-110 shadow-lg'
                          : countingIdx === -2 || idx < countingIdx
                          ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                          : tuckedIntoWallet
                          ? 'bg-zinc-900 text-zinc-500 border-zinc-800 translate-y-1 opacity-50'
                          : 'bg-zinc-900 text-amber-200 border-zinc-700'
                      }`}
                    >
                      {d} OLI
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 text-center text-xs text-zinc-400">
              Cüzdanınızda henüz kağıt Oli banknotu yok. Bankamatikten çekebilir veya görevlerden kazanabilirsiniz!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

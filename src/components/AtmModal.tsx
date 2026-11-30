import React, { useState } from 'react';
import {
  X,
  CreditCard,
  Banknote,
  TrendingUp,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { AtmSpot, OliDenom, PlayerAccountState } from '../types/game';
import { computeCreditProfile, OLI_DENOMS } from '../utils/oliMoney';
import { OliBanknote } from './OliBanknote';
import { TrilingualHeader } from './TrilingualHeader';

interface AtmModalProps {
  atm: AtmSpot;
  account: PlayerAccountState;
  onClose: () => void;
  onDeposit: (amountOli: number) => void;
  onWithdraw: (amountOli: number) => void;
  onBorrowLoan: (amountOli: number) => void;
  onRepayLoan: (amountOli: number, source: 'wallet' | 'bank') => void;
}

export const AtmModal: React.FC<AtmModalProps> = ({
  atm,
  account,
  onClose,
  onDeposit,
  onWithdraw,
  onBorrowLoan,
  onRepayLoan,
}) => {
  const [tab, setTab] = useState<'cash' | 'loan'>('cash');
  const [selectedDenom, setSelectedDenom] = useState<OliDenom>(100);
  const [loanInput, setLoanInput] = useState('100');

  const credit = computeCreditProfile(account);
  const parsedLoan = Math.max(0, Math.round(Number(loanInput) || 0));
  const estimatedInterest = Math.round(parsedLoan * (credit.interestRatePct / 100) * 100) / 100;
  const estimatedTotalRepay = Math.round((parsedLoan + estimatedInterest) * 100) / 100;
  const canBorrow = parsedLoan >= 10 && parsedLoan <= credit.remainingLimitOli;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/85 p-4">
      <div className="w-full max-w-xl bg-zinc-900 border border-emerald-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 bg-zinc-950 border-b border-zinc-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CreditCard className="w-5 h-5 text-emerald-400 mt-1 shrink-0" />
            <div>
              <TrilingualHeader
                text={{
                  ar: 'صراف أوليب بنك الآلي · القروض والائتمان',
                  tr: atm.label.toUpperCase(),
                  en: 'OLIPBANK ATM · CASH & CREDIT LOANS',
                }}
                size="sm"
              />
              <p className="text-[11px] text-emerald-400 mt-0.5">
                7/24 Bankamatik · 1 OLI = 12 USD · Kredi Puanı: {credit.score}/850
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="ATM Kapat"
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-3 bg-zinc-900 border-b border-zinc-800 flex gap-2">
          <button
            onClick={() => setTab('cash')}
            className={`px-4 py-2 rounded-t-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border-b-2 ${
              tab === 'cash'
                ? 'bg-zinc-950 text-lime-400 border-lime-400'
                : 'text-zinc-400 border-transparent hover:text-zinc-200'
            }`}
          >
            <Banknote className="w-3.5 h-3.5" />
            <span>Kağıt Banknot Çek / Yatır</span>
          </button>
          <button
            onClick={() => setTab('loan')}
            className={`px-4 py-2 rounded-t-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border-b-2 ${
              tab === 'loan'
                ? 'bg-zinc-950 text-amber-400 border-amber-400'
                : 'text-zinc-400 border-transparent hover:text-zinc-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Kredi &amp; Kredi Puanı ({credit.score})</span>
            {account.loanDebtOli > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-red-600/30 text-red-300 text-[10px] font-mono-num">
                Borç
              </span>
            )}
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Balances */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="text-[11px] text-zinc-400">Cüzdan (Nakit)</div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-lime-400">
                {account.walletOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="text-[11px] text-zinc-400">OlipBank Hesabı</div>
              <div className="font-mono-num text-base sm:text-lg font-bold text-amber-400">
                {account.bankOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="text-[11px] text-zinc-400">Aktif Kredi Borcu</div>
              <div
                className={`font-mono-num text-base sm:text-lg font-bold ${
                  account.loanDebtOli > 0 ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {account.loanDebtOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
              </div>
            </div>
          </div>

          {tab === 'cash' ? (
            <>
              {/* Paper OLI Banknote Showcase (all 8 denominations: 1..500) */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-lime-400" />
                    Fiziksel OLI Banknotu Seçin (1 – 500 OLI)
                  </span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {[...OLI_DENOMS].reverse().map((d) => (
                    <button
                      key={d}
                      onClick={() => setSelectedDenom(d)}
                      className={`py-1.5 rounded-lg text-xs font-mono-num font-bold cursor-pointer ${
                        selectedDenom === d
                          ? 'bg-emerald-600 text-white ring-1 ring-lime-300'
                          : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <OliBanknote denom={selectedDenom} />
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={() => onWithdraw(selectedDenom)}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  ATM’den {selectedDenom} OLI Nakit Çek
                </button>
                <button
                  onClick={() => onDeposit(selectedDenom)}
                  className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  ATM’ye {selectedDenom} OLI Yatır
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {/* Credit Score Card */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div dir="rtl" lang="ar" className="text-[11px] font-bold text-amber-300">
                      {credit.tierAr}
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span className={`text-sm font-bold ${credit.tierColor}`}>{credit.tierLabel}</span>
                    </div>
                    <div className="text-[10px] text-sky-300">{credit.tierEn}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-num text-2xl font-extrabold text-white">
                      {credit.score} <span className="text-xs text-zinc-500">/ 850</span>
                    </div>
                    <div className="text-xs font-bold text-amber-400">
                      Faiz Oranı: %{credit.interestRatePct}
                    </div>
                  </div>
                </div>

                {/* Credit Score Progress Bar */}
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 via-lime-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${Math.round(((credit.score - 300) / 550) * 100)}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] pt-1">
                  <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between">
                    <span className="text-zinc-400">Görevler ({account.completedMissionsCount})</span>
                    <span className="font-mono-num text-lime-400 font-bold">+{credit.breakdown.missionsBonus}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between">
                    <span className="text-zinc-400">Binalar ({account.visitedBuildingIds.length})</span>
                    <span className="font-mono-num text-lime-400 font-bold">+{credit.breakdown.explorationBonus}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between">
                    <span className="text-zinc-400">Elçilikler ({account.embassyStamps.length})</span>
                    <span className="font-mono-num text-lime-400 font-bold">+{credit.breakdown.embassyBonus}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between">
                    <span className="text-zinc-400">Müze ({account.discoveredExhibitIds.length}/5)</span>
                    <span className="font-mono-num text-lime-400 font-bold">+{credit.breakdown.museumBonus}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between">
                    <span className="text-zinc-400">Ödenen Kredi ({account.totalLoansRepaid})</span>
                    <span className="font-mono-num text-emerald-400 font-bold">+{credit.breakdown.repaymentBonus}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex justify-between">
                    <span className="text-zinc-400">Aktif Borç Etkisi</span>
                    <span className="font-mono-num text-red-400 font-bold">-{credit.breakdown.debtPenalty}</span>
                  </div>
                </div>

                <div className="text-[11px] text-zinc-400">
                  Tamamlanan görevler, müze/elçilik ziyaretleri ve zamanında kredi geri ödemeleri kredi puanınızı yükseltir, faiz oranını %15’ten %3’e kadar düşürür!
                </div>
              </div>

              {/* Borrow Section */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Landmark className="w-4 h-4 text-emerald-400" />
                    <span>Kredi Kullan (Cüzdana Fiziksel OLI)</span>
                  </div>
                  <span className="font-mono-num text-xs text-emerald-300">
                    Kalan Limit: {credit.remainingLimitOli} / {credit.maxLimitOli} OLI
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[50, 100, 250, 500].map((preset) => (
                    <button
                      key={preset}
                      disabled={preset > credit.remainingLimitOli}
                      onClick={() => setLoanInput(String(preset))}
                      className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold cursor-pointer ${
                        preset > credit.remainingLimitOli
                          ? 'bg-zinc-900 text-zinc-600 cursor-not-allowed'
                          : Number(loanInput) === preset
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                      }`}
                    >
                      {preset} OLI
                    </button>
                  ))}
                  <input
                    type="number"
                    min={10}
                    max={Math.max(10, credit.remainingLimitOli)}
                    value={loanInput}
                    onChange={(e) => setLoanInput(e.target.value)}
                    aria-label="Kredi tutarı OLI"
                    className="flex-1 min-w-[90px] bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-mono-num text-white"
                  />
                </div>

                <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-zinc-300">
                    Ana Para: <strong className="font-mono-num text-white">{parsedLoan} OLI</strong> + Faiz (%{credit.interestRatePct}):{' '}
                    <strong className="font-mono-num text-amber-300">{estimatedInterest} OLI</strong>
                  </span>
                  <span className="font-mono-num font-bold text-lime-400">
                    Toplam Geri Ödeme: {estimatedTotalRepay} OLI
                  </span>
                </div>

                <button
                  disabled={!canBorrow}
                  onClick={() => onBorrowLoan(parsedLoan)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                    canBorrow
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  {credit.remainingLimitOli < 10
                    ? 'Kredi Limitiniz Dolu — Önce Mevcut Borcu Ödeyin'
                    : `${parsedLoan} OLI Kredi Çek (Cüzdana Al)`}
                </button>
              </div>

              {/* Active Loan Repayment Section */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5">
                {account.loanDebtOli > 0 ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-red-300">
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                        <span>Kredi Geri Ödeme</span>
                      </div>
                      <span className="font-mono-num text-sm font-bold text-red-400">
                        Kalan Borç: {account.loanDebtOli.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} OLI
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        onClick={() => onRepayLoan(Math.min(50, account.loanDebtOli), 'wallet')}
                        className="py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                      >
                        Cüzdandan {Math.min(50, account.loanDebtOli).toFixed(0)} OLI Taksit Öde
                      </button>
                      <button
                        onClick={() => onRepayLoan(account.loanDebtOli, 'wallet')}
                        className="py-2 px-3 rounded-lg bg-lime-600 hover:bg-lime-500 text-zinc-950 text-xs font-bold cursor-pointer"
                      >
                        Cüzdandan Tüm Borcu Kapat ({account.loanDebtOli.toFixed(1)} OLI)
                      </button>
                      <button
                        onClick={() => onRepayLoan(account.loanDebtOli, 'bank')}
                        className="sm:col-span-2 py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                      >
                        OlipBank Hesabından Tamamını Kapat
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Aktif kredi borcunuz bulunmuyor. Kredi notunuz temiz!</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

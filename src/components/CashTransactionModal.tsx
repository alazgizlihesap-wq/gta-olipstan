import React, { useEffect, useState } from 'react';
import { X, HandCoins, Sparkles, CheckCircle2, ArrowRight, Percent } from 'lucide-react';
import { OliDenom } from '../types/game';
import { decomposeOliBanknotes, OLI_DENOMS } from '../utils/oliMoney';
import { OliBanknote } from './OliBanknote';
import { TrilingualHeader } from './TrilingualHeader';

export interface PendingCashPurchase {
  itemId: string;
  itemName: string;
  sellerName: string;
  basePriceOli: number;
  allowHaggle: boolean;
  energyGain: number;
}

interface CashTransactionModalProps {
  purchase: PendingCashPurchase;
  walletOli: number;
  onClose: () => void;
  onComplete: (finalPriceOli: number, tenderedNote: OliDenom) => void;
}

export const CashTransactionModal: React.FC<CashTransactionModalProps> = ({
  purchase,
  walletOli,
  onClose,
  onComplete,
}) => {
  const [haggled, setHaggled] = useState(false);
  const [discountPct, setDiscountPct] = useState(0);
  const [haggleMsg, setHaggleMsg] = useState<string | null>(null);

  const finalPrice = Math.max(
    1,
    Math.round(purchase.basePriceOli * (1 - discountPct / 100) * 10) / 10
  );

  // Pick sensible default bill >= finalPrice
  const availableBills = [...OLI_DENOMS]
    .reverse()
    .filter((d) => d >= finalPrice && walletOli >= d);
  const [selectedBill, setSelectedBill] = useState<OliDenom>(
    availableBills[0] || ([...OLI_DENOMS].find((d) => walletOli >= d) ?? 1)
  );

  // Stage: 'select' -> 'handoff' -> 'change' -> 'done'
  const [stage, setStage] = useState<'select' | 'handoff' | 'change' | 'done'>('select');
  const [countedStep, setCountedStep] = useState(0);

  const changeAmount = Math.max(0, Math.round((selectedBill - finalPrice) * 100) / 100);
  const changeBreakdown = decomposeOliBanknotes(changeAmount, 12);
  const canPayExactOrWithNote = walletOli >= finalPrice;

  const handleHaggle = () => {
    if (haggled) return;
    setHaggled(true);
    const pct = purchase.basePriceOli >= 10 ? 20 : 15;
    setDiscountPct(pct);
    setHaggleMsg(
      `Pazarlık başarılı! Satıcı %${pct} indirim yaptı (${purchase.basePriceOli} OLI → ${Math.max(
        1,
        Math.round(purchase.basePriceOli * (1 - pct / 100) * 10) / 10
      )} OLI).`
    );
  };

  useEffect(() => {
    if (stage === 'handoff') {
      const t = window.setTimeout(() => {
        if (changeBreakdown.flatNotes.length > 0) {
          setStage('change');
          setCountedStep(0);
        } else {
          setStage('done');
        }
      }, 950);
      return () => window.clearTimeout(t);
    }
    if (stage === 'change') {
      if (countedStep < changeBreakdown.flatNotes.length) {
        const t = window.setTimeout(() => {
          setCountedStep((s) => s + 1);
        }, 280);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => setStage('done'), 450);
      return () => window.clearTimeout(t);
    }
    if (stage === 'done') {
      const t = window.setTimeout(() => {
        onComplete(finalPrice, selectedBill);
      }, 700);
      return () => window.clearTimeout(t);
    }
  }, [stage, countedStep, changeBreakdown.flatNotes.length, finalPrice, selectedBill, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/88 p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-amber-500/55 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 bg-zinc-950 border-b border-zinc-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <HandCoins className="w-5 h-5 text-amber-400 mt-1 shrink-0" />
            <div>
              <TrilingualHeader
                text={{
                  ar: 'الدفع النقدي بأوراق الأولي واستلام الباقي',
                  tr: 'FİZİKSEL OLI BANKNOT ÖDEMESİ',
                  en: 'PHYSICAL OLI CASH HANDOFF & CHANGE',
                }}
                size="sm"
              />
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {purchase.sellerName} · {purchase.itemName}
              </p>
            </div>
          </div>
          {stage === 'select' && (
            <button
              onClick={onClose}
              aria-label="İşlemi iptal et"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Price + Haggle Bar */}
          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-zinc-400">Ödenecek Tutar</div>
              <div className="flex items-baseline gap-2">
                {discountPct > 0 && (
                  <span className="font-mono-num text-sm line-through text-zinc-500">
                    {purchase.basePriceOli} OLI
                  </span>
                )}
                <span className="font-mono-num text-2xl font-extrabold text-lime-400">
                  {finalPrice} OLI
                </span>
              </div>
              <div className="text-[11px] text-zinc-400">
                Cüzdan: <strong className="font-mono-num text-white">{walletOli.toFixed(1)} OLI</strong>
              </div>
            </div>

            {purchase.allowHaggle && stage === 'select' && (
              <button
                onClick={handleHaggle}
                disabled={haggled}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  haggled
                    ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                }`}
              >
                <Percent className="w-3.5 h-3.5" />
                <span>{haggled ? `%${discountPct} İndirim Alındı` : 'Pazarlık Yap!'}</span>
              </button>
            )}
          </div>

          {haggleMsg && (
            <div className="p-2.5 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-200">
              {haggleMsg}
            </div>
          )}

          {stage === 'select' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-300">
                  Satıcıya Elinizle Uzatacağınız Banknotu Seçin:
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[...OLI_DENOMS].reverse().map((d) => {
                    const valid = d >= finalPrice && walletOli >= d;
                    return (
                      <button
                        key={d}
                        disabled={!valid}
                        onClick={() => setSelectedBill(d)}
                        className={`py-2 rounded-lg font-mono-num text-xs font-bold cursor-pointer ${
                          !valid
                            ? 'bg-zinc-900 text-zinc-600 cursor-not-allowed'
                            : selectedBill === d
                            ? 'bg-lime-600 text-zinc-950 ring-2 ring-lime-300'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                        }`}
                      >
                        {d} OLI
                      </button>
                    );
                  })}
                </div>
              </div>

              <OliBanknote denom={selectedBill} highlighted />

              {selectedBill >= finalPrice && (
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Kasiyer Para Üstü:</span>
                    <span className="font-mono-num font-bold text-amber-300">
                      {changeAmount} OLI
                    </span>
                  </div>
                  {changeBreakdown.notes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {changeBreakdown.notes.map((n) => (
                        <span
                          key={n.denom}
                          className="px-2 py-0.5 rounded bg-zinc-900 border border-amber-500/35 text-[11px] font-mono-num text-amber-200"
                        >
                          {n.count} × {n.denom} OLI
                        </span>
                      ))}
                      {changeBreakdown.coinRemainder > 0 && (
                        <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-[11px] font-mono-num text-zinc-300">
                          +{changeBreakdown.coinRemainder} OLI bozukluk
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              <button
                disabled={!canPayExactOrWithNote}
                onClick={() => setStage('handoff')}
                className="w-full py-3 rounded-xl bg-lime-600 hover:bg-lime-500 disabled:opacity-45 text-zinc-950 text-xs font-extrabold cursor-pointer flex items-center justify-center gap-2"
              >
                <HandCoins className="w-4 h-4" />
                <span>
                  {canPayExactOrWithNote
                    ? `Elden ${selectedBill >= finalPrice ? selectedBill : finalPrice} OLI Banknotu Uzat ve Öde`
                    : 'Cüzdanda Yeterli OLI Yok'}
                </span>
              </button>
            </>
          )}

          {stage === 'handoff' && (
            <div className="p-5 rounded-xl bg-zinc-950 border border-lime-500/40 text-center space-y-3">
              <div className="flex items-center justify-center gap-3 text-lime-400 font-bold text-sm">
                <span>Oyuncu</span>
                <ArrowRight className="w-5 h-5" />
                <span>{purchase.sellerName}</span>
              </div>
              <div className="animate-bounce">
                <OliBanknote denom={selectedBill} compact highlighted />
              </div>
              <div className="text-xs text-zinc-300">
                Fiziksel {selectedBill} OLI banknotu satıcının eline uzatılıyor...
              </div>
            </div>
          )}

          {(stage === 'change' || stage === 'done') && (
            <div className="p-5 rounded-xl bg-zinc-950 border border-amber-500/40 space-y-3 text-center">
              {stage === 'change' ? (
                <>
                  <div className="flex items-center justify-center gap-2 text-amber-300 text-sm font-bold">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Kasiyer para üstünü fiziksel banknotlarla sayıyor...</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    {changeBreakdown.flatNotes.map((d, idx) => (
                      <span
                        key={`${d}_${idx}`}
                        className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold border transition-all duration-200 ${
                          idx < countedStep
                            ? 'bg-amber-500 text-zinc-950 border-white scale-105'
                            : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                        }`}
                      >
                        +{d} OLI
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <CheckCircle2 className="w-9 h-9 text-emerald-400 mx-auto" />
                  <div className="text-sm font-bold text-white">
                    Ödeme Tamamlandı &amp; Banknotlar Cüzdana Yerleştirildi!
                  </div>
                  <div className="text-xs text-lime-400">
                    {purchase.itemName} teslim alındı (-{finalPrice} OLI)
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

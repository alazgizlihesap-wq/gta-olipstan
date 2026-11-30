import { OliDenom, PlayerAccountState } from '../types/game';

export const OLI_DENOMS: readonly OliDenom[] = [500, 200, 100, 50, 20, 10, 5, 1] as const;

export interface NoteStackItem {
  denom: OliDenom;
  count: number;
}

export interface BanknoteBreakdown {
  notes: NoteStackItem[];
  flatNotes: OliDenom[];
  coinRemainder: number;
  totalNoteCount: number;
}

/**
 * Decomposes an OLI amount into physical paper banknotes (500..1 OLI)
 * plus any fractional coin remainder (e.g. 0.5 OLI).
 */
export function decomposeOliBanknotes(amount: number, maxVisualNotes = 32): BanknoteBreakdown {
  const safe = Math.max(0, Math.round(amount * 100) / 100);
  let remainingWhole = Math.floor(safe);
  const coinRemainder = Math.round((safe - remainingWhole) * 100) / 100;

  const notes: NoteStackItem[] = [];
  const flatNotes: OliDenom[] = [];
  let totalNoteCount = 0;

  for (const denom of OLI_DENOMS) {
    if (remainingWhole >= denom) {
      const count = Math.floor(remainingWhole / denom);
      remainingWhole -= count * denom;
      notes.push({ denom, count });
      totalNoteCount += count;
      for (let i = 0; i < count && flatNotes.length < maxVisualNotes; i++) {
        flatNotes.push(denom);
      }
    }
  }

  return { notes, flatNotes, coinRemainder, totalNoteCount };
}

/**
 * Given a target price in OLI and a chosen tendered note/amount, computes
 * the exact physical change banknotes handed back by the cashier.
 */
export function computeCashPaymentOptions(priceOli: number, walletOli: number): OliDenom[] {
  const options: OliDenom[] = [];
  for (let i = OLI_DENOMS.length - 1; i >= 0; i--) {
    const d = OLI_DENOMS[i];
    if (d >= priceOli && walletOli >= d) {
      options.push(d);
    }
  }
  return options;
}

export interface CreditProfile {
  score: number;
  tierLabel: string;
  tierAr: string;
  tierEn: string;
  tierColor: string;
  interestRatePct: number;
  maxLimitOli: number;
  remainingLimitOli: number;
  breakdown: {
    base: number;
    missionsBonus: number;
    explorationBonus: number;
    embassyBonus: number;
    museumBonus: number;
    repaymentBonus: number;
    debtPenalty: number;
  };
}

/**
 * Calculates the player's OlipBank Credit Score (300 - 850) based on
 * completed missions, city exploration, embassy/museum activity, loan repayment
 * history, and active debt ratio.
 */
export function computeCreditProfile(account: PlayerAccountState): CreditProfile {
  const base = 500;
  const missionsBonus = Math.min(200, account.completedMissionsCount * 40);
  const explorationBonus = Math.min(70, account.visitedBuildingIds.length * 3);
  const embassyBonus = Math.min(80, account.embassyStamps.length * 10);
  const museumBonus = Math.min(40, account.discoveredExhibitIds.length * 8);
  const repaymentBonus = Math.min(60, account.totalLoansRepaid * 20);
  const debtPenalty =
    account.loanDebtOli > 0 ? Math.min(95, Math.round(account.loanDebtOli / 12)) : 0;

  const rawScore =
    base +
    missionsBonus +
    explorationBonus +
    embassyBonus +
    museumBonus +
    repaymentBonus -
    debtPenalty;
  const score = Math.max(300, Math.min(850, rawScore));

  let tierLabel = 'Başlangıç Kredi';
  let tierAr = 'تصنيف ائتماني أساسي';
  let tierEn = 'Starter Credit';
  let tierColor = 'text-amber-300';
  let interestRatePct = 15;
  let maxLimitOli = 300;

  if (score >= 760) {
    tierLabel = 'Platin Elit (AAA)';
    tierAr = 'التصنيف البلاتيني الممتاز';
    tierEn = 'Platinum Elite (AAA)';
    tierColor = 'text-emerald-300';
    interestRatePct = 3;
    maxLimitOli = 1500;
  } else if (score >= 660) {
    tierLabel = 'Altın Güvenilir (AA)';
    tierAr = 'التصنيف الذهبي الموثوق';
    tierEn = 'Gold Prime (AA)';
    tierColor = 'text-lime-300';
    interestRatePct = 6;
    maxLimitOli = 900;
  } else if (score >= 560) {
    tierLabel = 'Gümüş Standart (A)';
    tierAr = 'التصنيف الفضي الجيد';
    tierEn = 'Silver Good (A)';
    tierColor = 'text-sky-300';
    interestRatePct = 10;
    maxLimitOli = 550;
  }

  const remainingLimitOli = Math.max(0, Math.floor(maxLimitOli - account.loanDebtOli));

  return {
    score,
    tierLabel,
    tierAr,
    tierEn,
    tierColor,
    interestRatePct,
    maxLimitOli,
    remainingLimitOli,
    breakdown: {
      base,
      missionsBonus,
      explorationBonus,
      embassyBonus,
      museumBonus,
      repaymentBonus,
      debtPenalty,
    },
  };
}

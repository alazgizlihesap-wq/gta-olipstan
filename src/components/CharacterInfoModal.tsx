import React from 'react';
import { User, Shirt, Check, Lock, X, Wallet, Landmark, Briefcase, Building2, Moon, Users, Heart } from 'lucide-react';
import { AppLanguage, CemOutfitId, PlayableCharacterId, PlayerAccountState } from '../types/game';
import { CEM_OUTFITS, PLAYABLE_CHARACTERS } from '../data/olipstanLore';
import { UI_TRANSLATIONS } from '../i18n/translations';

interface Props {
  language: AppLanguage;
  account: PlayerAccountState;
  playerHp?: number;
  onEquipOutfit: (outfitId: CemOutfitId) => void;
  onBuyOutfit: (outfitId: CemOutfitId) => void;
  onSwitchCharacter?: (charId: PlayableCharacterId) => void;
  onSleep?: () => void;
  onClose: () => void;
}

export const CharacterInfoModal: React.FC<Props> = ({
  language,
  account,
  playerHp = 100,
  onEquipOutfit,
  onBuyOutfit,
  onSwitchCharacter,
  onSleep,
  onClose,
}) => {
  const t = UI_TRANSLATIONS[language];
  const isRtl = language === 'ar';
  const activeChar =
    PLAYABLE_CHARACTERS.find((c) => c.id === (account.activeCharacterId || 'cem')) || PLAYABLE_CHARACTERS[0];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#120e0b] border border-amber-500/40 text-stone-100 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-[#1a130e]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-600/20 border border-orange-500/50 flex items-center justify-center">
              <User className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase tracking-wide text-white">
                {t.character.title}
              </h2>
              <p className="text-xs text-stone-400">{t.character.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Character Bio + Sleep + City Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-stone-800 bg-stone-950/75 p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {t.character.statsTitle}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-400">{t.character.nameLabel}:</span>
                <span className="font-black text-white">{activeChar.name}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-400">{t.character.cityLabel}:</span>
                <span className="font-bold text-stone-200">Olipli Şehri, Olipstan</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-400 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-rose-400" /> Can / Enerji:
                </span>
                <span className="font-mono-num font-bold text-emerald-300">
                  {Math.round(playerHp)}% · {Math.round(account.energy)}%
                </span>
              </div>
              {onSleep && (
                <button
                  type="button"
                  onClick={() => {
                    onSleep();
                    onClose();
                  }}
                  className="w-full mt-2 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Uyu &amp; Dinlen (+8 Saat · %100 Can)</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="border border-stone-800 bg-stone-950/75 p-3">
                <div className="text-[11px] text-stone-400 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-lime-400" />
                  {t.character.walletLabel}
                </div>
                <div className="text-base font-black text-lime-300 mt-1">
                  {account.walletOli.toFixed(0)} OLI
                </div>
              </div>
              <div className="border border-stone-800 bg-stone-950/75 p-3">
                <div className="text-[11px] text-stone-400 flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-amber-400" />
                  {t.character.bankLabel}
                </div>
                <div className="text-base font-black text-amber-300 mt-1">
                  {account.bankOli.toFixed(0)} OLI
                </div>
              </div>
              <div className="border border-stone-800 bg-stone-950/75 p-3">
                <div className="text-[11px] text-stone-400 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-sky-400" />
                  {t.character.missionsLabel}
                </div>
                <div className="text-base font-black text-white mt-1">
                  {account.completedMissionsCount}
                </div>
              </div>
              <div className="border border-stone-800 bg-stone-950/75 p-3">
                <div className="text-[11px] text-stone-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-orange-400" />
                  {t.character.propertiesLabel}
                </div>
                <div className="text-base font-black text-white mt-1">
                  {account.ownedPropertyIds.length}
                </div>
              </div>
            </div>
          </div>

          {/* Playable Character Switcher: Cem, Leyla, Serdar */}
          {onSwitchCharacter && (
            <div>
              <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-amber-400 mb-3">
                <Users className="w-4 h-4" />
                <span>Oynanabilir Karakterler (Cem · Leyla · Serdar)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PLAYABLE_CHARACTERS.map((char) => {
                  const isCurrent = activeChar.id === char.id;
                  const swatch = `#${char.shirtColor.toString(16).padStart(6, '0')}`;
                  return (
                    <div
                      key={char.id}
                      className={`border p-3.5 flex flex-col justify-between gap-2.5 ${
                        isCurrent ? 'border-lime-400 bg-lime-950/30' : 'border-stone-800 bg-stone-950/80'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0" style={{ backgroundColor: swatch }} />
                          <span className="font-black text-sm text-white">{char.name}</span>
                        </div>
                        <div className="text-[11px] font-bold text-amber-300">{char.title[language]}</div>
                        <p className="text-[11px] text-stone-400 leading-snug">{char.bio[language]}</p>
                      </div>
                      {isCurrent ? (
                        <span className="text-[11px] font-black text-lime-300 uppercase flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Aktif Karakter
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSwitchCharacter(char.id)}
                          className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black uppercase cursor-pointer"
                        >
                          {char.name} İle Oyna
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Wardrobe Selector */}
          <div>
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-orange-400 mb-3">
              <Shirt className="w-4 h-4" />
              <span>{t.character.wardrobeTitle}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CEM_OUTFITS.map((outfit) => {
                const unlocked = account.unlockedOutfits.includes(outfit.id);
                const equipped = account.outfitId === outfit.id;
                const swatchHex = `#${outfit.shirtColor.toString(16).padStart(6, '0')}`;
                const pantsHex = `#${outfit.pantsColor.toString(16).padStart(6, '0')}`;
                const canAfford = account.walletOli >= outfit.priceOli;

                return (
                  <div
                    key={outfit.id}
                    className={`border p-4 flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'border-orange-400 bg-orange-950/35'
                        : 'border-stone-800 bg-stone-950/80'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col border border-stone-700 overflow-hidden shrink-0">
                        <div className="w-8 h-5" style={{ backgroundColor: swatchHex }} />
                        <div className="w-8 h-5" style={{ backgroundColor: pantsHex }} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-white">
                          {outfit.name[language]}
                        </div>
                        <p className="text-xs text-stone-400 mt-0.5 leading-snug">
                          {outfit.description[language]}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-stone-800/80">
                      <span className="text-xs font-bold text-amber-300">
                        {outfit.priceOli === 0 ? 'FREE' : `${outfit.priceOli} OLI`}
                      </span>
                      {equipped ? (
                        <span className="inline-flex items-center gap-1 text-xs font-black text-orange-300 uppercase">
                          <Check className="w-3.5 h-3.5" />
                          {t.character.equipped}
                        </span>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => onEquipOutfit(outfit.id)}
                          className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-stone-950 text-xs font-black uppercase cursor-pointer"
                        >
                          {t.character.wearBtn}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyOutfit(outfit.id)}
                          className={`px-3 py-1.5 text-xs font-black uppercase flex items-center gap-1.5 ${
                            canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 cursor-pointer'
                              : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          {!canAfford && <Lock className="w-3 h-3" />}
                          <span>{t.character.buyAndWear}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

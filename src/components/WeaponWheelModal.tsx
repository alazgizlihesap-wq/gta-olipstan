import React from 'react';
import { Crosshair, Shield, Check, Lock, X } from 'lucide-react';
import { AppLanguage, PlayerAccountState, WeaponId } from '../types/game';
import { WEAPON_CATALOG } from '../data/olipstanLore';
import { UI_TRANSLATIONS } from '../i18n/translations';

interface Props {
  language: AppLanguage;
  account: PlayerAccountState;
  onEquipWeapon: (weaponId: WeaponId) => void;
  onClose: () => void;
}

export const WeaponWheelModal: React.FC<Props> = ({
  language,
  account,
  onEquipWeapon,
  onClose,
}) => {
  const t = UI_TRANSLATIONS[language];
  const isRtl = language === 'ar';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-3xl bg-[#110f0e] border border-amber-500/45 text-stone-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#191512] border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/20 border border-amber-500/50 flex items-center justify-center">
              <Crosshair className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase tracking-wide text-white">
                {t.weapons.wheelTitle}
              </h2>
              <p className="text-xs text-stone-400">{t.weapons.wheelHint}</p>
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

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {WEAPON_CATALOG.map((spec, idx) => {
            const slot = account.weapons[spec.id] ?? { owned: spec.id === 'fists', ammo: 0 };
            const equipped = account.equippedWeaponId === spec.id;
            const isMelee = spec.category === 'melee';

            return (
              <div
                key={spec.id}
                className={`border p-4 flex flex-col justify-between gap-3 ${
                  equipped
                    ? 'border-amber-400 bg-amber-950/35'
                    : slot.owned
                    ? 'border-stone-700 bg-stone-950/85'
                    : 'border-stone-800/80 bg-stone-950/45 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 text-stone-950"
                      style={{ backgroundColor: spec.accentHex }}
                    >
                      {t.weapons.categories[spec.category]}
                    </span>
                    <span className="text-[11px] font-mono text-stone-400">[{idx + 1}]</span>
                  </div>
                  <h3 className="text-sm font-black text-white">{spec.name[language]}</h3>
                  <p className="text-xs text-stone-400 mt-1 leading-snug">
                    {spec.description[language]}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-stone-800/80 flex items-center justify-between gap-2">
                  <div className="text-xs text-stone-300 font-semibold">
                    {t.weapons.ammoLabel}:{' '}
                    <span className="text-amber-300 font-mono">
                      {isMelee ? t.weapons.unlimited : slot.ammo}
                    </span>
                  </div>
                  {equipped ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-amber-300 uppercase">
                      <Check className="w-3.5 h-3.5" />
                      {t.weapons.equipped}
                    </span>
                  ) : slot.owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        onEquipWeapon(spec.id);
                        onClose();
                      }}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black uppercase cursor-pointer"
                    >
                      {t.weapons.equipBtn}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-500">
                      <Lock className="w-3 h-3" />
                      {spec.priceOli} OLI
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-3 bg-[#171310] border-t border-stone-800 flex items-center justify-between text-xs text-stone-400">
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            {t.weapons.noWeaponOwned}
          </span>
          <span className="text-amber-300 font-semibold">{t.weapons.fireHint}</span>
        </div>
      </div>
    </div>
  );
};

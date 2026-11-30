import React from 'react';
import { TrilingualText } from '../types/game';

interface TrilingualHeaderProps {
  text: TrilingualText;
  align?: 'left' | 'center';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Mandatory Olipstan Trilingual Ordering:
 * 1. Top: Arabic script Olipstanca
 * 2. Middle: Türkçe
 * 3. Bottom: English
 */
export const TrilingualHeader: React.FC<TrilingualHeaderProps> = ({
  text,
  align = 'left',
  size = 'md',
  className = '',
}) => {
  const alignCls = align === 'center' ? 'text-center items-center' : 'text-left items-start';
  const arSize = size === 'lg' ? 'text-lg' : size === 'sm' ? 'text-xs' : 'text-base';
  const trSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-xs' : 'text-xl';
  const enSize = size === 'lg' ? 'text-xs' : size === 'sm' ? 'text-[10px]' : 'text-xs';

  return (
    <div className={`flex flex-col ${alignCls} ${className}`}>
      <div
        dir="rtl"
        lang="ar"
        className={`font-semibold text-amber-300 leading-snug tracking-normal ${arSize}`}
      >
        {text.ar}
      </div>
      <div className={`font-display font-bold text-white leading-tight ${trSize}`}>
        {text.tr}
      </div>
      <div className={`font-medium text-sky-300/90 uppercase tracking-wider leading-tight mt-0.5 ${enSize}`}>
        {text.en}
      </div>
    </div>
  );
};

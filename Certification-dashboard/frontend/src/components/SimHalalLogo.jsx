import React from 'react';

const SIZE_CLASSES = {
  sm: {
    box: 'w-9 h-9 rounded-xl',
    svg: 'w-6 h-6'
  },
  md: {
    box: 'w-10 h-10 sm:w-11 sm:h-11 rounded-xl',
    svg: 'w-6 h-6 sm:w-7 sm:h-7'
  },
  lg: {
    box: 'w-16 h-16 sm:w-20 sm:h-20 rounded-2xl',
    svg: 'w-10 h-10 sm:w-12 sm:h-12'
  }
};

/**
 * Logo resmi SIM-HALAL ("Goresan H"): inisial "h" Halal bergaya kuas organik
 * dengan tunas zaitun emas dalam palet solid Fatayat NU tanpa gradien atau glow.
 */
export default function SimHalalLogo({
  size = 'md',
  tone = 'dark',
  className = '',
  decorative = false
}) {
  const dims = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const isDarkTile = tone !== 'light';

  const boxClasses = isDarkTile
    ? 'bg-[#143D1F] border border-[#28663A]'
    : 'bg-[#EBF3ED] border border-[#B8D9C0]';

  const mainFill = isDarkTile ? '#EBF3ED' : '#143D1F';
  const accentFill = isDarkTile ? '#FBBF24' : '#92400E';

  return (
    <div
      className={`inline-flex flex-shrink-0 items-center justify-center ${dims.box} ${boxClasses} ${className}`.trim()}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <svg
        className={dims.svg}
        viewBox="0 0 64 64"
        fill="none"
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : 'Logo SIM-HALAL Fatayat NU Desa Mersi'}
        aria-hidden={decorative ? 'true' : undefined}
      >
        {!decorative && <title>SIM-HALAL Fatayat NU Desa Mersi</title>}
        <path
          fill={mainFill}
          d="M17.5 13 C19 11, 22 12, 22.5 14.5 C22 21, 22 26, 22 31 C27 25, 39 24, 46 32 C48.5 36, 48.5 43, 47.5 50 C46 52.5, 42.5 52.5, 41.5 50 C42 44, 42 39, 40.5 35.5 C36 30.5, 27 31, 22 37.5 C22 42, 22 46, 22.5 50 C21 52.5, 17 52.5, 16.5 50 C15.5 37, 15.5 24, 17.5 13 Z"
        />
        <path
          fill={accentFill}
          d="M47.5 12 C50 15.5, 49.5 20.5, 45.5 22 C42 23, 40.5 19.5, 42.5 15.5 C43.8 13, 46 12, 47.5 12 Z"
        />
      </svg>
    </div>
  );
}

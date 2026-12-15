import React from 'react';

interface BrandMarkProps {
  variant?: 'full' | 'monogram' | 'wordmark';
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark';
  responsiveHeader?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'full',
  size = 'md',
  tone = 'light',
  responsiveHeader = false,
}) => {
  const emblemSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-base tracking-[0.22em]',
    md: 'text-lg md:text-xl tracking-[0.24em]',
    lg: 'text-2xl md:text-3xl tracking-[0.26em]',
  };

  const inkColor = tone === 'light' ? 'text-[#F5F2EC]' : 'text-[#111113]';

  const emblem = (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${responsiveHeader ? 'w-7 h-7 sm:w-8 sm:h-8' : emblemSizes[size]} shrink-0`}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        stroke="#C9A86A"
        strokeWidth="1.25"
      />
      <rect
        x="5"
        y="5"
        width="30"
        height="30"
        stroke="#C9A86A"
        strokeOpacity="0.35"
        strokeWidth="0.75"
      />
      <path
        d="M25.5 13.5C25.5 11.2 23.1 9.75 20 9.75C16.8 9.75 14.5 11.4 14.5 13.8C14.5 16.5 17.2 17.6 20.3 18.4C23.5 19.2 26 20.5 26 23.7C26 26.6 23.4 28.5 19.8 28.5C16.2 28.5 13.9 26.7 13.8 24.2"
        stroke="#C9A86A"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
      <path
        d="M17.5 19.75H22.5"
        stroke="#C9A86A"
        strokeOpacity="0.6"
        strokeWidth="1"
      />
    </svg>
  );

  if (variant === 'monogram') {
    return emblem;
  }

  if (variant === 'wordmark') {
    return (
      <span
        className={`font-serif font-semibold uppercase whitespace-nowrap shrink-0 ${textSizes[size]} ${inkColor}`}
      >
        SAGE LUXURIES
      </span>
    );
  }

  if (responsiveHeader) {
    return (
      <span className="inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0">
        {emblem}
        <span
          className={`hidden min-[375px]:inline font-serif font-semibold uppercase whitespace-nowrap shrink-0 text-[12px] min-[430px]:text-sm sm:text-base xl:text-[17px] 2xl:text-lg tracking-[0.11em] min-[430px]:tracking-[0.16em] sm:tracking-[0.2em] ${inkColor}`}
        >
          SAGE LUXURIES
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      {emblem}
      <span
        className={`font-serif font-semibold uppercase whitespace-nowrap shrink-0 ${textSizes[size]} ${inkColor}`}
      >
        SAGE LUXURIES
      </span>
    </span>
  );
};

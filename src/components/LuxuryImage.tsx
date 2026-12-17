import React, { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  scale?: number;
  fit?: 'cover' | 'contain';
  label?: string;
}

export const LuxuryImage: React.FC<LuxuryImageProps> = ({
  src,
  alt,
  className = '',
  objectPosition = '50% 50%',
  scale = 1,
  fit = 'cover',
  label,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#16161A] via-[#111114] to-[#0A0A0B] border border-white/10 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BrandMark variant="monogram" size="lg" />
        <span className="mt-3 text-xs tracking-widest uppercase text-[#C9A86A]/80 font-medium">
          {label || alt}
        </span>
      </div>
    );
  }

  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{
        objectPosition,
        transform: fit === 'contain' ? undefined : scale !== 1 ? `scale(${scale})` : undefined,
      }}
      className={`w-full h-full ${fitClass} transition-transform duration-500 ease-out ${className}`}
    />
  );
};

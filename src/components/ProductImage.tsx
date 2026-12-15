import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ProductImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-gutter-xs bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-surface-variant text-light-primary p-gutter-md text-center"
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
          eco
        </span>
        {fallbackLabel && (
          <span className="font-label text-label-md text-light-on-surface-variant line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

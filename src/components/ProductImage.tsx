import { useEffect, useState } from 'react';

export function normalizeImageUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host === 'dropbox.com' || host === 'www.dropbox.com') {
      if (parsed.pathname.startsWith('/s/') || parsed.pathname.startsWith('/scl/fi/')) {
        parsed.searchParams.delete('dl');
        parsed.searchParams.set('raw', '1');
        return parsed.toString();
      }
    }
  } catch {
    return trimmed;
  }
  return trimmed;
}

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  priority = false,
}: ProductImageProps) {
  const normalizedSrc = normalizeImageUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [normalizedSrc]);

  if (failed || !normalizedSrc) {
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
      src={normalizedSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

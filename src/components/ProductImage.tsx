import { useEffect, useRef, useState } from 'react';

export function normalizeImageUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('public/images/')) {
    return `/${trimmed.slice('public/'.length)}`;
  }
  if (trimmed.startsWith('images/')) {
    return `/${trimmed}`;
  }
  if (!/^https?:\/\//i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      host.endsWith('.run.app') &&
      (host.startsWith('ais-dev-') || host.startsWith('ais-pre-')) &&
      parsed.pathname.startsWith('/images/')
    ) {
      return parsed.pathname;
    }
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
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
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
    <div className="relative w-full h-full overflow-hidden">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-surface-container-high animate-pulse"
        />
      )}
      <img
        ref={imgRef}
        src={normalizedSrc}
        alt={alt}
        loading="eager"
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

import { ChangeEvent, useEffect, useRef, useState } from 'react';

type OptimizerPreset = 'product' | 'hero' | 'keep';
type OutputFormat = 'image/jpeg' | 'image/webp';

interface PhotoOptimizerProps {
  defaultPreset?: OptimizerPreset;
  onNotify?: (msg: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function renderOptimizedBlob(
  img: HTMLImageElement,
  preset: OptimizerPreset,
  format: OutputFormat,
  quality: number
): Promise<{ blob: Blob; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) {
      reject(new Error('Could not read image dimensions.'));
      return;
    }

    let targetW = srcW;
    let targetH = srcH;
    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;

    if (preset === 'product') {
      targetW = 1000;
      targetH = 1000;
      const side = Math.min(srcW, srcH);
      sx = (srcW - side) / 2;
      sy = (srcH - side) / 2;
      sw = side;
      sh = side;
    } else if (preset === 'hero') {
      targetW = 1600;
      targetH = 900;
      const targetRatio = targetW / targetH;
      const srcRatio = srcW / srcH;
      if (srcRatio > targetRatio) {
        sw = srcH * targetRatio;
        sx = (srcW - sw) / 2;
      } else {
        sh = srcW / targetRatio;
        sy = (srcH - sh) / 2;
      }
    } else {
      const maxEdge = 1200;
      const longest = Math.max(srcW, srcH);
      if (longest > maxEdge) {
        const scale = maxEdge / longest;
        targetW = Math.round(srcW * scale);
        targetH = Math.round(srcH * scale);
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas is unavailable in this browser.'));
      return;
    }

    // Fill warm cream background for transparent PNGs converted to JPG
    ctx.fillStyle = '#FFF8F1';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to compress photo.'));
          return;
        }
        resolve({ blob, width: targetW, height: targetH });
      },
      format,
      quality
    );
  });
}

export function PhotoOptimizer({
  defaultPreset = 'product',
  onNotify,
}: PhotoOptimizerProps) {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<OptimizerPreset>(defaultPreset);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [quality, setQuality] = useState(0.78);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceDims, setSourceDims] = useState<{ w: number; h: number } | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);

  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState<number>(0);
  const [outputDims, setOutputDims] = useState<{ w: number; h: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prevUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (prevUrlRef.current) {
        URL.revokeObjectURL(prevUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!loadedImg) return;
    let cancelled = false;
    setProcessing(true);
    setError(null);

    void renderOptimizedBlob(loadedImg, preset, format, quality)
      .then(({ blob, width, height }) => {
        if (cancelled) return;
        const nextUrl = URL.createObjectURL(blob);
        if (prevUrlRef.current) {
          URL.revokeObjectURL(prevUrlRef.current);
        }
        prevUrlRef.current = nextUrl;
        setOutputUrl(nextUrl);
        setOutputSize(blob.size);
        setOutputDims({ w: width, h: height });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Could not optimize photo.');
      })
      .finally(() => {
        if (!cancelled) setProcessing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadedImg, preset, format, quality]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSourceFile(file);

    const readerUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSourceDims({ w: img.naturalWidth, h: img.naturalHeight });
      setLoadedImg(img);
      URL.revokeObjectURL(readerUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(readerUrl);
      setError('Could not open that file. Please choose a JPG, PNG, or WebP photo.');
    };
    img.src = readerUrl;
  };

  const handleDownload = () => {
    if (!outputUrl || !sourceFile) return;
    const baseName = sourceFile.name.replace(/\.[^.]+$/, '') || 'gibbles-photo';
    const ext = format === 'image/webp' ? 'webp' : 'jpg';
    const suffix =
      preset === 'product' ? '1000x1000' : preset === 'hero' ? '1600x900' : 'optimized';
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = `${baseName}-${suffix}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify?.('Optimized photo downloaded — ready to upload to Dropbox!');
  };

  const savingsPct =
    sourceFile && outputSize > 0
      ? Math.max(0, Math.round((1 - outputSize / sourceFile.size) * 100))
      : 0;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-start inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container px-gutter-md py-gutter-xs font-label text-label-md text-light-primary cursor-pointer"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          photo_size_select_large
        </span>
        Resize &amp; Optimize a High-Res Photo
      </button>
    );
  }

  return (
    <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
      <div className="flex items-start justify-between gap-gutter-sm">
        <div>
          <h4 className="font-title text-title-md text-light-on-surface flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
              photo_size_select_large
            </span>
            Auto Resize &amp; Optimize Photo
          </h4>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Shrinks large camera photos right in your browser (WebP makes files smallest). For the fastest loading speed, upload the downloaded photo to <strong>Cloudinary</strong> or <strong>ImgBB</strong> instead of Dropbox, then paste the link below.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close photo optimizer"
          className="w-8 h-8 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            close
          </span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-sm">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-xs font-label text-label-md hover:bg-light-primary-container cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            upload
          </span>
          {sourceFile ? 'Choose Different Photo' : 'Pick High-Res Photo'}
        </button>

        <div className="flex flex-wrap items-center gap-gutter-xs">
          {(
            [
              { id: 'product', label: 'Product (1000×1000)' },
              { id: 'hero', label: 'Hero (1600×900)' },
              { id: 'keep', label: 'Keep Shape (Max 1200px)' },
            ] as Array<{ id: OptimizerPreset; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPreset(opt.id)}
              className={`rounded-full px-gutter-md py-1 font-label text-label-md border cursor-pointer transition-colors ${
                preset === opt.id
                  ? 'bg-light-secondary-container border-light-primary text-light-on-secondary-container'
                  : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-lg">
        <label className="flex items-center gap-gutter-sm font-label text-label-md text-light-on-surface">
          <span>Format</span>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as OutputFormat)}
            className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-1 font-body text-body-md text-light-on-surface"
          >
            <option value="image/jpeg">JPG (best compatibility)</option>
            <option value="image/webp">WebP (smallest file)</option>
          </select>
        </label>

        <label className="flex items-center gap-gutter-sm font-label text-label-md text-light-on-surface">
          <span>Quality: {Math.round(quality * 100)}%</span>
          <input
            type="range"
            min={0.65}
            max={0.92}
            step={0.01}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="accent-light-primary cursor-pointer"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="font-body text-body-md text-light-error">
          {error}
        </p>
      )}

      {sourceFile && outputUrl && outputDims && (
        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col sm:flex-row items-start sm:items-center gap-gutter-md">
          <div className="w-24 h-24 rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-low shrink-0">
            <img
              src={outputUrl}
              alt="Optimized preview"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <p className="font-title text-title-md text-light-on-surface truncate">
              {sourceFile.name}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Original: {sourceDims ? `${sourceDims.w}×${sourceDims.h} px` : '—'} •{' '}
              <strong>{formatBytes(sourceFile.size)}</strong>
            </p>
            <p className="font-body text-body-md text-light-primary tabular-nums">
              {processing
                ? 'Optimizing...'
                : `Optimized: ${outputDims.w}×${outputDims.h} px • ${formatBytes(outputSize)}${
                    savingsPct > 0 ? ` (${savingsPct}% smaller)` : ''
                  }`}
            </p>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-md hover:bg-light-primary-container cursor-pointer disabled:opacity-60 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              download
            </span>
            Download Optimized
          </button>
        </div>
      )}
    </div>
  );
}

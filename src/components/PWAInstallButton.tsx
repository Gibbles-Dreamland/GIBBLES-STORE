import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer' | 'footer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const buttonClasses =
    variant === 'drawer'
      ? 'w-full py-2.5 px-4 rounded-xl text-sm font-label font-medium text-light-primary bg-light-secondary-container/35 hover:bg-light-secondary-container/50 border border-light-secondary-container/60 flex items-center justify-center gap-2 transition-colors cursor-pointer'
      : variant === 'footer'
      ? 'inline-flex items-center gap-1.5 text-sm font-label font-medium text-light-primary hover:underline cursor-pointer whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-label font-medium text-light-primary bg-light-surface-container-low hover:bg-light-secondary-container/35 border border-light-outline-variant transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={buttonClasses}
        aria-label="Install Gibbles app"
      >
        <span className="material-symbols-outlined text-[18px] leading-none">
          install_mobile
        </span>
        <span>Install App</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl max-w-sm w-full p-6 shadow-xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-light-secondary-container/40 text-light-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">
                    install_mobile
                  </span>
                </div>
                <h2
                  id="ios-install-title"
                  className="font-headline text-lg font-bold text-light-on-surface"
                >
                  Install Gibbles on iPhone
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 text-light-on-surface-variant hover:text-light-on-surface rounded-full transition-colors cursor-pointer"
                aria-label="Close install instructions"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>

            <p className="font-body text-sm text-light-on-surface-variant mb-4 leading-relaxed">
              Add Gibbles to your home screen for full-screen shopping and offline browsing:
            </p>

            <ol className="space-y-2.5 font-body text-sm text-light-on-surface mb-5">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-light-surface-container text-light-primary text-xs font-label font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-light-surface-container text-light-primary text-xs font-label font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-light-surface-container text-light-primary text-xs font-label font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Tap <strong>Add</strong> in the top-right corner.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 px-4 rounded-full bg-light-primary text-light-on-primary text-sm font-label font-medium hover:opacity-95 transition-opacity cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

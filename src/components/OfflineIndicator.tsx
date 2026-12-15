import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-4 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-light-on-surface text-light-surface shadow-lg border border-light-outline-variant/30 text-xs font-label font-medium"
    >
      <span className="material-symbols-outlined text-[16px] text-light-secondary-container">
        wifi_off
      </span>
      <span>Offline — Browsing cached storefront</span>
    </div>
  );
};

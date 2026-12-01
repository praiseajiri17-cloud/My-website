import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 p-4 bg-[#141418]/95 backdrop-blur-md border border-[#C9A86A]/40 text-[#F5F2EC] shadow-xl"
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          ) : toast.tone === 'gold' ? (
            <CheckCircle2 className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#A6A197] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold tracking-wide text-[#F5F2EC]">
              {toast.title}
            </p>
            {toast.detail && (
              <p className="mt-0.5 text-xs text-[#A6A197] truncate">{toast.detail}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-[#7D786F] hover:text-[#F5F2EC]"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

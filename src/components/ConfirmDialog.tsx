import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Mail, X, Loader2 } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  details?: { label: string; value: string }[];
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'default' | 'danger';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  details,
  confirmLabel,
  cancelLabel = 'Cancel',
  variant = 'default',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] bg-revolut-dark/65 backdrop-blur-xs flex items-center justify-center p-6"
          onClick={() => {
            if (!busy) onCancel();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="w-full max-w-md bg-white text-revolut-dark rounded-[24px] border border-rui-grey-20 p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              aria-label="Cancel confirmation"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-surface-light flex items-center justify-center hover:opacity-75 disabled:opacity-40"
            >
              <X size={16} />
            </button>

            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center mb-5 ${
                variant === 'danger' ? 'bg-[#e23b4a]/10 text-[#e23b4a]' : 'bg-revolut-blue/10 text-revolut-blue'
              }`}
            >
              {variant === 'danger' ? <AlertTriangle size={22} /> : <Mail size={22} />}
            </div>

            <h3 className="text-2xl font-medium tracking-tight mb-3 pr-8">{title}</h3>
            <p className="text-sm text-[#505a63] leading-relaxed mb-5">{description}</p>

            {details && details.length > 0 && (
              <div className="rounded-[12px] bg-surface-light border border-rui-grey-20 p-4 mb-6 space-y-2">
                {details.map((item) => (
                  <div key={item.label} className="text-xs flex gap-2">
                    <span className="font-semibold text-[#505a63] shrink-0">{item.label}:</span>
                    <span className="text-revolut-dark break-words min-w-0">{item.value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onConfirm}
                disabled={busy}
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-opacity hover:opacity-85 disabled:opacity-50 ${
                  variant === 'danger'
                    ? 'bg-[#e23b4a] text-white'
                    : 'bg-revolut-dark text-white'
                }`}
              >
                {busy && <Loader2 size={15} className="animate-spin" />}
                {confirmLabel}
              </button>
              <button
                type="button"
                onClick={onCancel}
                disabled={busy}
                className="btn-pill-light text-sm px-6 py-3 disabled:opacity-50"
              >
                {cancelLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

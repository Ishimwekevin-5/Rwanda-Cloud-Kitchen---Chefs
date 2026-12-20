import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertCircle, ShieldCheck, Loader2 } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.95H1.26v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.26a12 12 0 0 0 0 10.8l4.01-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.6l4.01 3.1c.95-2.84 3.6-4.95 6.73-4.95z"
      />
    </svg>
  );
}

export default function AuthModal() {
  const { t } = useLanguage();
  const {
    authModalOpen,
    authModalReason,
    closeAuthModal,
    signInWithGoogle,
    authBusy,
    authError,
    clearAuthError,
  } = useFirebase();

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-revolut-dark/60 backdrop-blur-xs flex items-center justify-center p-6"
          onClick={closeAuthModal}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md bg-white text-revolut-dark rounded-[24px] border border-rui-grey-20 p-10 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close sign-in dialog"
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-surface-light flex items-center justify-center text-revolut-dark hover:opacity-75 transition-opacity"
            >
              <X size={18} />
            </button>

            <span className="text-revolut-blue font-semibold text-xs tracking-widest uppercase block mb-4">
              {t.authModal.eyebrow}
            </span>
            <h2 className="text-3xl font-medium tracking-tight leading-tight mb-4">
              {t.authModal.title}
            </h2>
            <p className="text-base text-[#505a63] leading-relaxed tracking-[0.24px] mb-8">
              {authModalReason ?? t.authModal.defaultReason}
            </p>

            {authError && (
              <div className="mb-6 p-4 rounded-[12px] bg-[#e23b4a]/8 border border-[#e23b4a]/30 flex items-start gap-3">
                <AlertCircle size={18} className="text-[#e23b4a] shrink-0 mt-0.5" />
                <div className="flex-1 text-sm text-[#8b0000] leading-snug">
                  <p>{authError}</p>
                  <button
                    type="button"
                    onClick={clearAuthError}
                    className="mt-1 underline font-medium text-[#8b0000]/80 hover:text-[#8b0000]"
                  >
                    {t.authModal.dismiss}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={authBusy}
              className="w-full btn-pill-dark gap-3 text-base disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {authBusy ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center">
                  <GoogleMark />
                </span>
              )}
              {authBusy ? t.authModal.connecting : t.authModal.button}
            </button>

            <div className="mt-8 pt-6 border-t border-rui-grey-20 flex items-center gap-3 text-sm text-[#505a63]">
              <ShieldCheck size={18} className="text-rui-teal shrink-0" />
              <span>{t.authModal.note}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { ChefRequestRecord, useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import { ADMIN_EMAIL } from '../lib/firebase';
import { CHEF_REQUEST_LIMITS } from '../lib/validation';
import { DEFAULT_DISTRICT, RWANDA_PROVINCES } from '../lib/rwandaDistricts';
import ConfirmDialog from './ConfirmDialog';

export default function ChefRequestModal() {
  const { language, t } = useLanguage();
  const {
    chefRequestModalOpen,
    closeChefRequestModal,
    user,
    profile,
    gmailConnected,
    connectGmail,
    submitChefRequest,
    sendChefRequestNotificationEmail,
  } = useFirebase();

  const [chefName, setChefName] = useState('');
  const [phone, setPhone] = useState('');
  const [cuisineConcept, setCuisineConcept] = useState('');
  const [cityName, setCityName] = useState(DEFAULT_DISTRICT);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRecord, setCreatedRecord] = useState<ChefRequestRecord | null>(null);
  const [notifying, setNotifying] = useState(false);
  const [notifyDone, setNotifyDone] = useState(false);
  const [notifyError, setNotifyError] = useState<string | null>(null);
  const [showSendConfirm, setShowSendConfirm] = useState(false);

  useEffect(() => {
    if (chefRequestModalOpen) {
      setChefName(profile?.displayName || user?.displayName || '');
      setPhone('');
      setCuisineConcept('');
      setCityName(DEFAULT_DISTRICT);
      setMessage('');
      setError(null);
      setCreatedRecord(null);
      setNotifyDone(false);
      setNotifyError(null);
      setShowSendConfirm(false);
    }
  }, [chefRequestModalOpen, profile, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const result = await submitChefRequest({
      chefName,
      phone,
      cuisineConcept,
      cityName,
      message,
    });
    setSubmitting(false);

    if (!result.ok || !result.record) {
      setError(result.error ?? 'Error');
      return;
    }

    setCreatedRecord(result.record);
    setShowSendConfirm(true);
  };

  const handleConfirmedSend = async () => {
    if (!createdRecord) return;
    setNotifying(true);
    setNotifyError(null);

    if (!gmailConnected) {
      const token = await connectGmail();
      if (!token) {
        setNotifying(false);
        setNotifyError('Gmail permission was not granted. Your request is still saved for admin review.');
        setShowSendConfirm(false);
        return;
      }
    }

    const res = await sendChefRequestNotificationEmail(createdRecord);
    setNotifying(false);
    setShowSendConfirm(false);

    if (!res.ok) {
      setNotifyError(res.error ?? 'Could not send Gmail alert.');
      return;
    }
    setNotifyDone(true);
  };

  return (
    <>
      <AnimatePresence>
        {chefRequestModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-revolut-dark/60 backdrop-blur-xs flex items-center justify-center p-6"
            onClick={closeChefRequestModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg bg-white text-revolut-dark rounded-[24px] border border-rui-grey-20 p-10 relative max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={closeChefRequestModal}
                aria-label="Close chef request modal"
                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-surface-light flex items-center justify-center text-revolut-dark hover:opacity-75"
              >
                <X size={18} />
              </button>

              {createdRecord ? (
                <div className="py-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-rui-teal/10 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={32} className="text-rui-teal" />
                  </div>
                  <h2 className="text-3xl font-medium tracking-tight mb-3">
                    {notifyDone ? t.chefModal.sentTitle : t.chefModal.savedTitle}
                  </h2>
                  <p className="text-base text-[#505a63] leading-relaxed tracking-[0.24px] mb-6">
                    {notifyDone
                      ? `${t.chefModal.sentBody} ${ADMIN_EMAIL} (${createdRecord.chefName}).`
                      : t.chefModal.savedBody}
                  </p>

                  {notifyError && (
                    <div className="mb-6 p-4 rounded-[12px] bg-[#ec7e00]/10 border border-[#ec7e00]/30 text-sm text-[#191c1f] text-left">
                      {notifyError}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {!notifyDone && (
                      <button
                        type="button"
                        onClick={() => setShowSendConfirm(true)}
                        className="btn-pill-dark gap-2"
                      >
                        <Mail size={16} />
                        {t.chefModal.notifyAdmin}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={closeChefRequestModal}
                      className={notifyDone ? 'btn-pill-dark' : 'btn-pill-light'}
                    >
                      {t.chefModal.done}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span className="text-revolut-blue font-semibold text-xs tracking-widest uppercase block mb-4">
                    {t.chefModal.eyebrow}
                  </span>
                  <h2 className="text-3xl font-medium tracking-tight leading-tight mb-3">
                    {t.chefModal.title}
                  </h2>
                  <p className="text-base text-[#505a63] leading-relaxed tracking-[0.24px] mb-8">
                    {t.chefModal.subtitlePrefix} {ADMIN_EMAIL} {t.chefModal.subtitleSuffix}
                  </p>

                  {error && (
                    <div className="mb-6 p-4 rounded-[12px] bg-[#e23b4a]/8 border border-[#e23b4a]/30 flex items-start gap-3">
                      <AlertCircle size={18} className="text-[#e23b4a] shrink-0 mt-0.5" />
                      <p className="text-sm text-[#8b0000]">{error}</p>
                    </div>
                  )}

                  <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="chefName" className="block text-sm font-medium mb-2">
                          {t.chefModal.fullNameLabel}
                        </label>
                        <input
                          id="chefName"
                          type="text"
                          required
                          minLength={CHEF_REQUEST_LIMITS.chefNameMin}
                          maxLength={CHEF_REQUEST_LIMITS.chefNameMax}
                          value={chefName}
                          onChange={(e) => setChefName(e.target.value)}
                          placeholder={t.chefModal.fullNamePlaceholder}
                          className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-sm text-revolut-dark placeholder:text-[#8d969e] focus:outline-none focus:border-revolut-dark"
                        />
                      </div>
                      <div>
                        <label htmlFor="chefPhone" className="block text-sm font-medium mb-2">
                          {t.chefModal.phoneLabel}
                        </label>
                        <input
                          id="chefPhone"
                          type="tel"
                          maxLength={CHEF_REQUEST_LIMITS.phoneMax}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+250 788 000 000"
                          className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-sm text-revolut-dark placeholder:text-[#8d969e] focus:outline-none focus:border-revolut-dark"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="cuisineConcept" className="block text-sm font-medium mb-2">
                          {t.chefModal.cuisineLabel}
                        </label>
                        <input
                          id="cuisineConcept"
                          type="text"
                          required
                          minLength={CHEF_REQUEST_LIMITS.cuisineConceptMin}
                          maxLength={CHEF_REQUEST_LIMITS.cuisineConceptMax}
                          value={cuisineConcept}
                          onChange={(e) => setCuisineConcept(e.target.value)}
                          placeholder={t.chefModal.cuisinePlaceholder}
                          className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-sm text-revolut-dark placeholder:text-[#8d969e] focus:outline-none focus:border-revolut-dark"
                        />
                      </div>
                      <div>
                        <label htmlFor="chefCity" className="block text-sm font-medium mb-2">
                          {t.chefModal.districtLabel}
                        </label>
                        <select
                          id="chefCity"
                          value={cityName}
                          onChange={(e) => setCityName(e.target.value)}
                          className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-sm text-revolut-dark focus:outline-none focus:border-revolut-dark"
                        >
                          {RWANDA_PROVINCES.map((province) => (
                            <optgroup key={province.id} label={province.labels[language]}>
                              {province.districts.map((district) => (
                                <option key={district} value={district}>
                                  {district}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label htmlFor="chefMessage" className="block text-sm font-medium">
                          {t.chefModal.messageLabel}
                        </label>
                        <span className="text-xs text-[#8d969e]">
                          {message.length}/{CHEF_REQUEST_LIMITS.messageMax}
                        </span>
                      </div>
                      <textarea
                        id="chefMessage"
                        rows={3}
                        maxLength={CHEF_REQUEST_LIMITS.messageMax}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={t.chefModal.messagePlaceholder}
                        className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-sm text-revolut-dark placeholder:text-[#8d969e] focus:outline-none focus:border-revolut-dark resize-none"
                      />
                    </div>

                    <div className="text-xs text-[#505a63] bg-surface-light rounded-[12px] px-4 py-3">
                      {t.chefModal.submittingFrom}{' '}
                      <span className="font-semibold text-revolut-dark">{user?.email}</span>
                    </div>

                    <div className="pt-2 flex gap-3">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 btn-pill-dark gap-2 disabled:opacity-60"
                      >
                        {submitting && <Loader2 size={16} className="animate-spin" />}
                        {submitting ? t.chefModal.submitting : t.chefModal.submit}
                      </button>
                      <button
                        type="button"
                        onClick={closeChefRequestModal}
                        className="btn-pill-light"
                      >
                        {t.chefModal.cancel}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={showSendConfirm && Boolean(createdRecord)}
        title={t.chefModal.confirmTitle}
        description={t.chefModal.confirmDesc}
        details={
          createdRecord
            ? [
                { label: 'To', value: ADMIN_EMAIL },
                {
                  label: 'Subject',
                  value: `[CloudKitchens] New Chef Account Request: ${createdRecord.chefName} (${createdRecord.cityName})`,
                },
                { label: 'Concept', value: createdRecord.cuisineConcept },
              ]
            : undefined
        }
        confirmLabel={t.chefModal.confirmSend}
        cancelLabel={t.chefModal.skip}
        busy={notifying}
        onConfirm={() => void handleConfirmedSend()}
        onCancel={() => setShowSendConfirm(false)}
      />
    </>
  );
}

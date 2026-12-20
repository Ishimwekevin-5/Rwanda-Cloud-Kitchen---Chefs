import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import {
  LAUNCH_TIMELINES,
  LaunchTimeline,
  LIMITS,
  SOLUTION_TIERS,
  SolutionTier,
} from '../lib/validation';
import {
  ALL_RWANDA_DISTRICTS,
  DEFAULT_DISTRICT,
  RWANDA_PROVINCES,
} from '../lib/rwandaDistricts';

export default function InquiryModal() {
  const { language, t } = useLanguage();
  const {
    inquiryModalOpen,
    inquiryDefaults,
    closeInquiryModal,
    submitInquiry,
    openAccountDrawer,
  } = useFirebase();

  const [brandName, setBrandName] = useState('');
  const [cityName, setCityName] = useState(DEFAULT_DISTRICT);
  const [solutionTier, setSolutionTier] = useState<SolutionTier>('startup');
  const [launchTimeline, setLaunchTimeline] = useState<LaunchTimeline>('asap');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (inquiryModalOpen) {
      const requested = inquiryDefaults.cityName;
      setCityName(
        requested && ALL_RWANDA_DISTRICTS.includes(requested)
          ? requested
          : DEFAULT_DISTRICT
      );
      setSolutionTier(inquiryDefaults.solutionTier ?? 'startup');
      setError(null);
      setSubmitted(false);
    }
  }, [inquiryModalOpen, inquiryDefaults]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const result = await submitInquiry({
      brandName,
      cityName,
      solutionTier,
      launchTimeline,
      notes,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Error');
      return;
    }

    setSubmitted(true);
    setBrandName('');
    setNotes('');
  };

  return (
    <AnimatePresence>
      {inquiryModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-revolut-dark/60 backdrop-blur-xs flex items-center justify-center p-6"
          onClick={closeInquiryModal}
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
              onClick={closeInquiryModal}
              aria-label="Close inquiry dialog"
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-surface-light flex items-center justify-center text-revolut-dark hover:opacity-75 transition-opacity"
            >
              <X size={18} />
            </button>

            {submitted ? (
              <div className="py-6 text-center">
                <div className="w-16 h-16 rounded-full bg-rui-teal/10 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={32} className="text-rui-teal" />
                </div>
                <h2 className="text-3xl font-medium tracking-tight mb-4">
                  {t.inquiryModal.savedTitle}
                </h2>
                <p className="text-base text-[#505a63] leading-relaxed tracking-[0.24px] mb-8">
                  {t.inquiryModal.savedBody}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      closeInquiryModal();
                      openAccountDrawer();
                    }}
                    className="btn-pill-dark"
                  >
                    {t.inquiryModal.viewRequests}
                  </button>
                  <button
                    type="button"
                    onClick={closeInquiryModal}
                    className="btn-pill-light"
                  >
                    {t.inquiryModal.done}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <span className="text-revolut-blue font-semibold text-xs tracking-widest uppercase block mb-4">
                  {t.inquiryModal.eyebrow}
                </span>
                <h2 className="text-3xl font-medium tracking-tight leading-tight mb-3">
                  {t.inquiryModal.title}
                </h2>
                <p className="text-base text-[#505a63] leading-relaxed tracking-[0.24px] mb-8">
                  {t.inquiryModal.subtitle}
                </p>

                {error && (
                  <div className="mb-6 p-4 rounded-[12px] bg-[#e23b4a]/8 border border-[#e23b4a]/30 flex items-start gap-3">
                    <AlertCircle size={18} className="text-[#e23b4a] shrink-0 mt-0.5" />
                    <p className="text-sm text-[#8b0000]">{error}</p>
                  </div>
                )}

                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
                  <div>
                    <label htmlFor="brandName" className="block text-sm font-medium mb-2">
                      {t.inquiryModal.brandNameLabel}
                    </label>
                    <input
                      id="brandName"
                      type="text"
                      required
                      minLength={LIMITS.brandNameMin}
                      maxLength={LIMITS.brandNameMax}
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder={t.inquiryModal.brandNamePlaceholder}
                      className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-base text-revolut-dark placeholder:text-[#8d969e] focus:outline-none focus:border-revolut-dark"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="cityName" className="block text-sm font-medium mb-2">
                        {t.inquiryModal.districtLabel}
                      </label>
                      <select
                        id="cityName"
                        value={cityName}
                        onChange={(e) => setCityName(e.target.value)}
                        className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-base text-revolut-dark focus:outline-none focus:border-revolut-dark"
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

                    <div>
                      <label htmlFor="solutionTier" className="block text-sm font-medium mb-2">
                        {t.inquiryModal.stageLabel}
                      </label>
                      <select
                        id="solutionTier"
                        value={solutionTier}
                        onChange={(e) => setSolutionTier(e.target.value as SolutionTier)}
                        className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-base text-revolut-dark focus:outline-none focus:border-revolut-dark"
                      >
                        {SOLUTION_TIERS.map((tier) => (
                          <option key={tier} value={tier}>
                            {t.solutions.tierLabels[tier]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="launchTimeline" className="block text-sm font-medium mb-2">
                      {t.inquiryModal.timelineLabel}
                    </label>
                    <select
                      id="launchTimeline"
                      value={launchTimeline}
                      onChange={(e) => setLaunchTimeline(e.target.value as LaunchTimeline)}
                      className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-base text-revolut-dark focus:outline-none focus:border-revolut-dark"
                    >
                      {LAUNCH_TIMELINES.map((tl) => (
                        <option key={tl} value={tl}>
                          {t.solutions.timelineLabels[tl]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="notes" className="block text-sm font-medium">
                        {t.inquiryModal.notesLabel}
                      </label>
                      <span className="text-xs text-[#8d969e]">
                        {notes.length}/{LIMITS.notesMax}
                      </span>
                    </div>
                    <textarea
                      id="notes"
                      rows={3}
                      maxLength={LIMITS.notesMax}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.inquiryModal.notesPlaceholder}
                      className="w-full rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-3 text-base text-revolut-dark placeholder:text-[#8d969e] focus:outline-none focus:border-revolut-dark resize-none"
                    />
                  </div>

                  <div className="pt-2 flex gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 btn-pill-dark gap-2 disabled:opacity-60"
                    >
                      {submitting && <Loader2 size={18} className="animate-spin" />}
                      {submitting ? t.inquiryModal.submitting : t.inquiryModal.submit}
                    </button>
                    <button
                      type="button"
                      onClick={closeInquiryModal}
                      className="btn-pill-light"
                    >
                      {t.inquiryModal.cancel}
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

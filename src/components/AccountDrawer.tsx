import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  LogOut,
  MapPin,
  Trash2,
  BookmarkX,
  Plus,
  Check,
  Loader2,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import { LIMITS, SOLUTION_TIERS, SolutionTier } from '../lib/validation';

export default function AccountDrawer() {
  const { t } = useLanguage();
  const {
    accountDrawerOpen,
    closeAccountDrawer,
    user,
    profile,
    isAdmin,
    savedCities,
    inquiries,
    chefRequests,
    pendingChefRequestsCount,
    approvedChefRequestsCount,
    dataLoading,
    authBusy,
    signOutUser,
    toggleSavedCity,
    withdrawInquiry,
    deleteInquiry,
    updatePreferredSolution,
    updateProfileName,
    openInquiryModal,
    openSuperAdminPortal,
  } = useFirebase();

  const [nameDraft, setNameDraft] = useState('');
  const [nameSaving, setNameSaving] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    if (accountDrawerOpen && profile) {
      setNameDraft(profile.displayName);
      setNameSaved(false);
      setNameError(null);
    }
  }, [accountDrawerOpen, profile]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || nameDraft.trim() === profile.displayName) return;
    setNameSaving(true);
    setNameError(null);
    const result = await updateProfileName(nameDraft);
    setNameSaving(false);
    if (!result.ok) {
      setNameError(result.error ?? 'Error');
      return;
    }
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 2000);
  };

  const initial = (profile?.displayName || user?.displayName || user?.email || 'U')
    .charAt(0)
    .toUpperCase();

  return (
    <AnimatePresence>
      {accountDrawerOpen && user && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-revolut-dark/50 backdrop-blur-xs flex justify-end"
          onClick={closeAccountDrawer}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="w-full max-w-md bg-white text-revolut-dark h-full overflow-y-auto border-l border-rui-grey-20 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-8 border-b border-rui-grey-20 flex items-center justify-between">
              <div className="flex items-center gap-4 min-w-0">
                {profile?.photoURL || user.photoURL ? (
                  <img
                    src={profile?.photoURL || user.photoURL || ''}
                    alt={profile?.displayName || 'Account avatar'}
                    className="w-12 h-12 rounded-full object-cover border border-rui-grey-20 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-revolut-dark text-white flex items-center justify-center text-lg font-medium shrink-0">
                    {initial}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-lg font-medium tracking-tight truncate">
                      {profile?.displayName || user.displayName || 'Operator'}
                    </p>
                    {isAdmin && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-revolut-dark text-white text-[10px] font-semibold uppercase tracking-wide px-2.5 py-0.5 shrink-0">
                        <ShieldCheck size={11} className="text-rui-teal" />
                        {t.superAdmin.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#505a63] truncate">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAccountDrawer}
                aria-label="Close account panel"
                className="w-10 h-10 rounded-full bg-surface-light flex items-center justify-center text-revolut-dark hover:opacity-75 transition-opacity shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-8 space-y-10 flex-1">
              {/* Super Admin Portal Card */}
              {isAdmin && (
                <section className="rounded-[20px] bg-revolut-dark text-white p-6 space-y-5">
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-rui-teal">
                      <ShieldCheck size={13} />
                      {t.superAdmin.eyebrow}
                    </span>
                    <h3 className="text-xl font-medium tracking-tight">
                      {t.superAdmin.portalTitle}
                    </h3>
                    <p className="text-xs text-white/70 leading-relaxed">
                      {t.superAdmin.portalSubtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-[12px] bg-white/10 px-3 py-2.5">
                      <p className="text-[11px] text-white/65">{t.superAdmin.statAll}</p>
                      <p className="text-xl font-medium tracking-tight">{chefRequests.length}</p>
                    </div>
                    <div className="rounded-[12px] bg-white/10 px-3 py-2.5">
                      <p className="text-[11px] text-white/65">{t.superAdmin.statPending}</p>
                      <p className="text-xl font-medium tracking-tight text-[#ec7e00]">
                        {pendingChefRequestsCount}
                      </p>
                    </div>
                    <div className="rounded-[12px] bg-white/10 px-3 py-2.5">
                      <p className="text-[11px] text-white/65">{t.superAdmin.statApproved}</p>
                      <p className="text-xl font-medium tracking-tight text-rui-teal">
                        {approvedChefRequestsCount}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={openSuperAdminPortal}
                    className="btn-pill-light w-full text-sm py-3 gap-2"
                  >
                    <span>{t.superAdmin.openPortal}</span>
                    <ArrowUpRight size={16} />
                  </button>
                </section>
              )}

              {/* Profile Details */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#8d969e] mb-4">
                  {t.accountDrawer.profileHeading}
                </h3>
                <form onSubmit={(e) => void handleSaveName(e)} className="space-y-3">
                  <label htmlFor="profileName" className="block text-sm font-medium">
                    {t.accountDrawer.displayNameLabel}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="profileName"
                      type="text"
                      maxLength={LIMITS.displayNameMax}
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      className="flex-1 rounded-[12px] bg-surface-light border border-rui-grey-20 px-4 py-2.5 text-sm text-revolut-dark focus:outline-none focus:border-revolut-dark"
                    />
                    <button
                      type="submit"
                      disabled={
                        nameSaving ||
                        !nameDraft.trim() ||
                        nameDraft.trim() === profile?.displayName
                      }
                      className="btn-pill-dark text-sm px-5 py-2.5 disabled:opacity-40"
                    >
                      {nameSaving ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : nameSaved ? (
                        <Check size={15} />
                      ) : (
                        t.accountDrawer.save
                      )}
                    </button>
                  </div>
                  {nameError && <p className="text-xs text-[#e23b4a]">{nameError}</p>}
                </form>

                <div className="mt-6">
                  <p className="text-sm font-medium mb-3">
                    {t.accountDrawer.preferredStageLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SOLUTION_TIERS.map((tier: SolutionTier) => {
                      const active = profile?.preferredSolution === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => void updatePreferredSolution(tier)}
                          className={
                            active
                              ? 'btn-pill-dark text-xs px-4 py-2'
                              : 'btn-pill-light text-xs px-4 py-2'
                          }
                        >
                          {t.solutions.tierLabels[tier]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Saved Districts */}
              <section className="pt-8 border-t border-rui-grey-20">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-[#8d969e]">
                    {t.accountDrawer.savedMarketsHeading} ({savedCities.length})
                  </h3>
                </div>
                {dataLoading ? (
                  <p className="text-sm text-[#8d969e]">{t.accountDrawer.loadingShortlist}</p>
                ) : savedCities.length === 0 ? (
                  <p className="text-sm text-[#505a63]">{t.accountDrawer.noSavedMarkets}</p>
                ) : (
                  <ul className="space-y-2">
                    {savedCities.map((city) => (
                      <li
                        key={city.cityId}
                        className="flex items-center justify-between rounded-[12px] bg-surface-light px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <MapPin size={16} className="text-revolut-blue" />
                          <span className="text-sm font-medium">{city.cityName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void toggleSavedCity(city.cityName)}
                          aria-label={`Remove ${city.cityName}`}
                          className="text-[#8d969e] hover:text-[#e23b4a] transition-colors"
                        >
                          <BookmarkX size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Inquiries */}
              <section className="pt-8 border-t border-rui-grey-20">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-[#8d969e]">
                    {t.accountDrawer.requestsHeading} ({inquiries.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      closeAccountDrawer();
                      openInquiryModal();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-revolut-blue hover:opacity-75"
                  >
                    <Plus size={14} /> {t.accountDrawer.newButton}
                  </button>
                </div>

                {dataLoading ? (
                  <p className="text-sm text-[#8d969e]">{t.accountDrawer.loadingRequests}</p>
                ) : inquiries.length === 0 ? (
                  <p className="text-sm text-[#505a63]">{t.accountDrawer.noRequests}</p>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-[16px] border border-rui-grey-20 p-4 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium text-base tracking-tight">
                              {inq.brandName}
                            </p>
                            <p className="text-xs text-[#505a63]">
                              {inq.cityName} · {t.solutions.tierLabels[inq.solutionTier]}
                            </p>
                          </div>
                          <span
                            className={`text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${
                              inq.status === 'submitted'
                                ? 'bg-rui-teal/10 text-rui-teal'
                                : 'bg-surface-light text-[#8d969e]'
                            }`}
                          >
                            {inq.status === 'submitted'
                              ? t.accountDrawer.statusSubmitted
                              : t.accountDrawer.statusWithdrawn}
                          </span>
                        </div>
                        <p className="text-xs text-[#505a63]">
                          {t.solutions.timelineLabels[inq.launchTimeline]}
                        </p>
                        {inq.notes && (
                          <p className="text-xs text-[#505a63] bg-surface-light rounded-[8px] px-3 py-2">
                            {inq.notes}
                          </p>
                        )}
                        <div className="pt-2 flex items-center justify-end gap-4">
                          {inq.status === 'submitted' && (
                            <button
                              type="button"
                              onClick={() => void withdrawInquiry(inq.id)}
                              className="text-xs font-medium text-[#505a63] hover:text-revolut-dark"
                            >
                              {t.accountDrawer.withdraw}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void deleteInquiry(inq.id)}
                            aria-label={`Delete ${inq.brandName}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#e23b4a] hover:opacity-75"
                          >
                            <Trash2 size={13} /> {t.accountDrawer.delete}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Footer */}
            <div className="p-8 border-t border-rui-grey-20">
              <button
                type="button"
                onClick={() => void signOutUser()}
                disabled={authBusy}
                className="w-full btn-pill-outline gap-2 text-sm disabled:opacity-60"
              >
                <LogOut size={16} />
                {t.accountDrawer.signOut}
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

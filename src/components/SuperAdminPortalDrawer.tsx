import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Mail,
  Trash2,
  RefreshCw,
  Search,
  ArrowUpDown,
  MapPin,
  Utensils,
  Phone,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react';
import { ChefRequestRecord, useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import { ADMIN_EMAIL } from '../lib/firebase';
import { formatRelativeTime, formatRequestTimestamp, timestampToMillis } from '../lib/formatDate';
import { GmailAuthExpiredError, sendGmailMessage } from '../lib/gmail';
import ConfirmDialog from './ConfirmDialog';

type StatusFilter = 'all' | 'pending' | 'approved' | 'declined';
type SortOrder = 'newest' | 'oldest';

interface PendingConfirm {
  title: string;
  description: string;
  details?: { label: string; value: string }[];
  confirmLabel: string;
  variant?: 'default' | 'danger';
  action: () => Promise<void>;
}

export default function SuperAdminPortalDrawer() {
  const { language, t } = useLanguage();
  const {
    superAdminPortalOpen,
    closeSuperAdminPortal,
    openAccountDrawer,
    openGmailHub,
    isAdmin,
    user,
    gmailToken,
    gmailConnected,
    handleGmailTokenExpired,
    chefRequests,
    pendingChefRequestsCount,
    approvedChefRequestsCount,
    declinedChefRequestsCount,
    dataLoading,
    refreshUserData,
    updateChefRequestStatus,
    sendChefRequestNotificationEmail,
    deleteChefRequest,
  } = useFirebase();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchText, setSearchText] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const filteredRequests = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return chefRequests
      .filter((req) => (statusFilter === 'all' ? true : req.status === statusFilter))
      .filter((req) => {
        if (!query) return true;
        return [
          req.chefName,
          req.email,
          req.phone ?? '',
          req.cuisineConcept,
          req.cityName,
          req.id,
        ].some((field) => field.toLowerCase().includes(query));
      })
      .slice()
      .sort((a, b) => {
        const msA = timestampToMillis(a.createdAt) ?? Date.now();
        const msB = timestampToMillis(b.createdAt) ?? Date.now();
        return sortOrder === 'newest' ? msB - msA : msA - msB;
      });
  }, [chefRequests, statusFilter, searchText, sortOrder]);

  if (!isAdmin || !user) return null;

  const executeConfirm = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    setFeedback(null);
    try {
      await confirmState.action();
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  const requestStatusChange = (
    record: ChefRequestRecord,
    nextStatus: 'approved' | 'declined' | 'pending'
  ) => {
    const title =
      nextStatus === 'approved'
        ? t.superAdmin.confirmApproveTitle
        : nextStatus === 'declined'
        ? t.superAdmin.confirmDeclineTitle
        : t.superAdmin.confirmPendingTitle;

    const shouldEmail = nextStatus !== 'pending' && gmailConnected;
    const subject =
      nextStatus === 'approved'
        ? 'Your CloudKitchens Chef Account Request Is Approved'
        : 'Update on Your CloudKitchens Chef Account Request';
    const bodyText =
      nextStatus === 'approved'
        ? `Hi ${record.chefName},\n\nGreat news — your CloudKitchens chef account request for ${record.cuisineConcept} (${record.cityName}) has been approved.\n\nReply to this email to schedule your kitchen tour.\n\nBest,\nCloudKitchens Team`
        : `Hi ${record.chefName},\n\nThank you for reaching out about ${record.cuisineConcept} (${record.cityName}). We aren't able to approve your account request at this time, but we'll keep your details on file as capacity opens.\n\nBest,\nCloudKitchens Team`;

    setConfirmState({
      title,
      description: shouldEmail
        ? `${t.superAdmin.confirmEmailNote} ${record.email}.`
        : t.superAdmin.confirmNoEmailNote,
      details: [
        { label: 'Chef', value: `${record.chefName} (${record.cityName})` },
        { label: 'Email', value: record.email },
        ...(shouldEmail ? [{ label: 'Subject', value: subject }] : []),
      ],
      confirmLabel:
        nextStatus === 'approved'
          ? t.superAdmin.approve
          : nextStatus === 'declined'
          ? t.superAdmin.decline
          : t.superAdmin.markPending,
      variant: nextStatus === 'declined' ? 'danger' : 'default',
      action: async () => {
        await updateChefRequestStatus(record.id, nextStatus);
        if (shouldEmail && gmailToken) {
          try {
            await sendGmailMessage(gmailToken, {
              to: record.email,
              subject,
              bodyText,
            });
            setFeedback({
              kind: 'success',
              text: `${record.chefName} → ${nextStatus.toUpperCase()} (${record.email}).`,
            });
          } catch (error) {
            if (error instanceof GmailAuthExpiredError) {
              handleGmailTokenExpired();
            }
            setFeedback({
              kind: 'error',
              text: error instanceof Error ? error.message : 'Status updated, but email failed.',
            });
          }
        } else {
          setFeedback({
            kind: 'success',
            text: `${record.chefName} → ${nextStatus.toUpperCase()}.`,
          });
        }
      },
    });
  };

  const requestNotifySingle = (record: ChefRequestRecord) => {
    setConfirmState({
      title: t.superAdmin.confirmNotifyTitle,
      description: `${ADMIN_EMAIL} · ${record.chefName} (${record.cityName})`,
      details: [
        { label: 'To', value: ADMIN_EMAIL },
        { label: 'Chef', value: record.chefName },
        { label: 'Concept', value: record.cuisineConcept },
      ],
      confirmLabel: t.superAdmin.confirmBtn,
      action: async () => {
        const res = await sendChefRequestNotificationEmail(record);
        if (!res.ok) {
          setFeedback({ kind: 'error', text: res.error ?? 'Failed to send Gmail alert.' });
          return;
        }
        setFeedback({
          kind: 'success',
          text: `${t.superAdmin.gmailSent}: ${ADMIN_EMAIL}`,
        });
      },
    });
  };

  const requestDelete = (record: ChefRequestRecord) => {
    setConfirmState({
      title: t.superAdmin.confirmDeleteTitle,
      description: `${t.superAdmin.confirmDeleteDesc} (${record.chefName} — ${record.cuisineConcept})`,
      confirmLabel: t.superAdmin.delete,
      variant: 'danger',
      action: async () => {
        await deleteChefRequest(record.id);
        setFeedback({
          kind: 'success',
          text: `${record.chefName} deleted.`,
        });
      },
    });
  };

  const kpiCards: {
    key: StatusFilter;
    label: string;
    count: number;
    tone: string;
  }[] = [
    {
      key: 'all',
      label: t.superAdmin.statAll,
      count: chefRequests.length,
      tone: 'text-revolut-dark',
    },
    {
      key: 'pending',
      label: t.superAdmin.statPending,
      count: pendingChefRequestsCount,
      tone: 'text-[#ec7e00]',
    },
    {
      key: 'approved',
      label: t.superAdmin.statApproved,
      count: approvedChefRequestsCount,
      tone: 'text-rui-teal',
    },
    {
      key: 'declined',
      label: t.superAdmin.statDeclined,
      count: declinedChefRequestsCount,
      tone: 'text-[#e23b4a]',
    },
  ];

  const filterTabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: 'all', label: t.superAdmin.filterAll, count: chefRequests.length },
    { key: 'pending', label: t.superAdmin.filterPending, count: pendingChefRequestsCount },
    { key: 'approved', label: t.superAdmin.filterApproved, count: approvedChefRequestsCount },
    { key: 'declined', label: t.superAdmin.filterDeclined, count: declinedChefRequestsCount },
  ];

  return (
    <>
      <AnimatePresence>
        {superAdminPortalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-revolut-dark/60 backdrop-blur-xs flex justify-end"
            onClick={closeSuperAdminPortal}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-full max-w-4xl bg-white text-revolut-dark h-full overflow-hidden border-l border-rui-grey-20 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Dark Header */}
              <div className="bg-revolut-dark text-white px-6 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => {
                        closeSuperAdminPortal();
                        openAccountDrawer();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 hover:text-white transition-colors"
                    >
                      <ArrowLeft size={14} />
                      {t.superAdmin.backToProfile}
                    </button>
                    <span className="text-white/30">/</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-rui-teal">
                      <ShieldCheck size={13} />
                      {t.superAdmin.eyebrow}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
                    {t.superAdmin.portalTitle}
                  </h2>
                  <p className="text-sm text-white/70 mt-1">
                    {t.superAdmin.portalSubtitle}{' '}
                    <span className="text-white font-medium">{ADMIN_EMAIL}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      closeSuperAdminPortal();
                      openGmailHub();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 text-surface-light border border-white/30 text-xs font-medium px-4 py-2 hover:bg-white hover:text-revolut-dark transition-colors"
                  >
                    <Mail size={14} />
                    {t.superAdmin.openGmailHub}
                  </button>
                  <button
                    type="button"
                    onClick={() => void refreshUserData()}
                    aria-label={t.superAdmin.refresh}
                    className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
                  >
                    <RefreshCw size={16} className={dataLoading ? 'animate-spin' : ''} />
                  </button>
                  <button
                    type="button"
                    onClick={closeSuperAdminPortal}
                    aria-label="Close Super Admin Portal"
                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* KPI Summary Grid */}
              <div className="px-6 sm:px-8 py-5 bg-surface-light border-b border-rui-grey-20 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {kpiCards.map((card) => {
                  const active = statusFilter === card.key;
                  return (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() => setStatusFilter(card.key)}
                      className={`text-left rounded-[16px] px-4 py-3.5 border transition-colors ${
                        active
                          ? 'bg-white border-revolut-dark'
                          : 'bg-white border-rui-grey-20 hover:border-revolut-dark/40'
                      }`}
                    >
                      <p className="text-xs font-medium text-[#505a63] mb-1">{card.label}</p>
                      <p className={`text-3xl font-medium tracking-tight ${card.tone}`}>
                        {card.count}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Filters & Search */}
              <div className="px-6 sm:px-8 py-4 border-b border-rui-grey-20 space-y-3 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    {filterTabs.map((item) => {
                      const active = statusFilter === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setStatusFilter(item.key)}
                          className={
                            active
                              ? 'inline-flex items-center justify-center gap-1.5 rounded-full bg-revolut-dark text-white text-xs font-medium px-4 py-2 hover:opacity-85 transition-opacity'
                              : 'inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-light text-revolut-dark text-xs font-medium px-4 py-2 hover:opacity-80 transition-opacity'
                          }
                        >
                          <span>{item.label}</span>
                          <span className={active ? 'text-white/75' : 'text-[#505a63]'}>
                            {item.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-rui-grey-20 px-3.5 py-2 text-xs font-medium text-revolut-dark hover:border-revolut-dark transition-colors"
                  >
                    <ArrowUpDown size={13} />
                    {sortOrder === 'newest' ? t.superAdmin.sortNewest : t.superAdmin.sortOldest}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search
                      size={15}
                      className="text-[#8d969e] absolute left-4 top-1/2 -translate-y-1/2"
                    />
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder={t.superAdmin.searchPlaceholder}
                      className="w-full rounded-full bg-surface-light border border-rui-grey-20 pl-10 pr-4 py-2.5 text-sm text-revolut-dark focus:outline-none focus:border-revolut-dark"
                    />
                  </div>
                  <p className="text-xs font-medium text-[#505a63] shrink-0">
                    {t.superAdmin.showingPrefix} {filteredRequests.length}{' '}
                    {t.superAdmin.showingOf} {chefRequests.length} {t.superAdmin.requestsWord}
                  </p>
                </div>
              </div>

              {/* Request List */}
              <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-4">
                {feedback && (
                  <div
                    className={`p-4 rounded-[12px] text-sm border flex items-center justify-between gap-3 ${
                      feedback.kind === 'success'
                        ? 'bg-rui-teal/10 border-rui-teal/30 text-revolut-dark'
                        : 'bg-[#e23b4a]/8 border-[#e23b4a]/30 text-[#8b0000]'
                    }`}
                  >
                    <span>{feedback.text}</span>
                    <button
                      type="button"
                      onClick={() => setFeedback(null)}
                      aria-label="Dismiss"
                      className="opacity-60 hover:opacity-100"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {dataLoading ? (
                  <div className="py-16 text-center text-sm text-[#8d969e]">
                    {t.superAdmin.loading}
                  </div>
                ) : filteredRequests.length === 0 ? (
                  <div className="rounded-[20px] border border-rui-grey-20 bg-surface-light p-12 text-center">
                    <ShieldCheck size={32} className="text-[#8d969e] mx-auto mb-3" />
                    <h3 className="text-lg font-medium tracking-tight mb-1">
                      {t.superAdmin.emptyTitle}
                    </h3>
                    <p className="text-sm text-[#505a63] max-w-md mx-auto">
                      {chefRequests.length === 0
                        ? t.superAdmin.emptyAllBody
                        : t.superAdmin.emptyFilteredBody}
                    </p>
                  </div>
                ) : (
                  filteredRequests.map((req) => {
                    const createdMs = timestampToMillis(req.createdAt);
                    const updatedMs = timestampToMillis(req.updatedAt);
                    const showUpdated =
                      updatedMs !== null && createdMs !== null && Math.abs(updatedMs - createdMs) > 60_000;

                    return (
                      <article
                        key={req.id}
                        className="rounded-[20px] border border-rui-grey-20 bg-white p-5 sm:p-6 space-y-4 hover:border-revolut-dark/40 transition-colors"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-medium tracking-tight text-revolut-dark">
                                {req.chefName}
                              </h3>
                              <span
                                className={`text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${
                                  req.status === 'approved'
                                    ? 'bg-rui-teal/12 text-rui-teal'
                                    : req.status === 'declined'
                                    ? 'bg-[#e23b4a]/12 text-[#e23b4a]'
                                    : 'bg-[#ec7e00]/12 text-[#ec7e00]'
                                }`}
                              >
                                {req.status === 'approved'
                                  ? t.superAdmin.statusApproved
                                  : req.status === 'declined'
                                  ? t.superAdmin.statusDeclined
                                  : t.superAdmin.statusPending}
                              </span>
                              <span
                                className={`text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${
                                  req.notificationSent
                                    ? 'bg-revolut-blue/10 text-revolut-blue'
                                    : 'bg-surface-light text-[#505a63]'
                                }`}
                              >
                                {req.notificationSent
                                  ? t.superAdmin.gmailSent
                                  : t.superAdmin.notNotified}
                              </span>
                            </div>
                            <p className="text-sm text-[#505a63] break-all">{req.email}</p>
                          </div>

                          <div className="text-right shrink-0 space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-revolut-dark bg-surface-light px-3 py-1.5 rounded-full">
                              <Clock size={13} className="text-revolut-blue" />
                              <span>{formatRequestTimestamp(req.createdAt, language)}</span>
                            </div>
                            <p className="text-[11px] text-[#8d969e]">
                              {t.superAdmin.submittedAt} · {formatRelativeTime(req.createdAt, language)}
                            </p>
                          </div>
                        </div>

                        {/* Metadata chips */}
                        <div className="flex flex-wrap gap-3 text-sm text-[#505a63]">
                          <span className="inline-flex items-center gap-1.5 bg-surface-light px-3 py-1.5 rounded-[10px]">
                            <Utensils size={14} className="text-revolut-dark" />
                            <span className="font-medium text-revolut-dark">
                              {req.cuisineConcept}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 bg-surface-light px-3 py-1.5 rounded-[10px]">
                            <MapPin size={14} className="text-revolut-blue" />
                            <span>{req.cityName}</span>
                          </span>
                          {req.phone && (
                            <span className="inline-flex items-center gap-1.5 bg-surface-light px-3 py-1.5 rounded-[10px]">
                              <Phone size={14} className="text-[#505a63]" />
                              <span>{req.phone}</span>
                            </span>
                          )}
                        </div>

                        {req.message && (
                          <p className="text-sm text-revolut-dark bg-surface-light rounded-[12px] px-4 py-3 leading-relaxed">
                            {req.message}
                          </p>
                        )}

                        {/* Footer row: timestamps & actions */}
                        <div className="pt-3 border-t border-rui-grey-20 flex flex-wrap items-center justify-between gap-3">
                          <div className="text-[11px] text-[#8d969e] space-y-0.5">
                            <p>
                              {t.superAdmin.requestId}:{' '}
                              <span className="font-mono text-[#505a63]">{req.id}</span>
                            </p>
                            {showUpdated && (
                              <p>
                                {t.superAdmin.updatedAt}:{' '}
                                <span className="text-[#505a63]">
                                  {formatRequestTimestamp(req.updatedAt, language)}
                                </span>
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!req.notificationSent && gmailConnected && (
                              <button
                                type="button"
                                onClick={() => requestNotifySingle(req)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-revolut-blue/10 text-revolut-blue text-xs font-medium px-3.5 py-2 hover:opacity-80 transition-opacity"
                              >
                                <Mail size={13} />
                                {t.superAdmin.sendAlert}
                              </button>
                            )}

                            {req.status !== 'approved' && (
                              <button
                                type="button"
                                onClick={() => requestStatusChange(req, 'approved')}
                                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-rui-teal text-white text-xs font-medium px-4 py-2 hover:opacity-85 transition-opacity active:scale-[0.98]"
                              >
                                <CheckCircle2 size={14} />
                                {t.superAdmin.approve}
                              </button>
                            )}

                            {req.status !== 'declined' && (
                              <button
                                type="button"
                                onClick={() => requestStatusChange(req, 'declined')}
                                className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#e23b4a] text-[#e23b4a] text-xs font-medium px-4 py-1.5 hover:bg-[#e23b4a] hover:text-white transition-colors active:scale-[0.98]"
                              >
                                <XCircle size={14} />
                                {t.superAdmin.decline}
                              </button>
                            )}

                            {req.status !== 'pending' && (
                              <button
                                type="button"
                                onClick={() => requestStatusChange(req, 'pending')}
                                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-light text-revolut-dark text-xs font-medium px-3.5 py-2 hover:opacity-80 transition-opacity active:scale-[0.98]"
                              >
                                <RotateCcw size={13} />
                                {t.superAdmin.markPending}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => requestDelete(req)}
                              aria-label={`${t.superAdmin.delete} ${req.chefName}`}
                              className="w-9 h-9 rounded-full bg-surface-light flex items-center justify-center text-[#e23b4a] hover:bg-[#e23b4a]/10 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        details={confirmState?.details}
        confirmLabel={confirmState?.confirmLabel ?? t.superAdmin.confirmBtn}
        variant={confirmState?.variant}
        busy={confirmBusy}
        onConfirm={() => void executeConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </>
  );
}

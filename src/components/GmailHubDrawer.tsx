import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Mail,
  Bell,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Trash2,
  Send,
  Loader2,
  AlertCircle,
  Search,
  Inbox,
  Plus,
  Clock,
} from 'lucide-react';
import { ChefRequestRecord, useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import { ADMIN_EMAIL } from '../lib/firebase';
import { formatRequestTimestamp } from '../lib/formatDate';
import {
  GmailAuthExpiredError,
  GmailMessageSummary,
  listGmailMessages,
  sendGmailMessage,
  trashGmailMessage,
} from '../lib/gmail';
import ConfirmDialog from './ConfirmDialog';

type HubTab = 'requests' | 'inbox';
type InboxFilter = 'chef_requests' | 'all';

interface PendingConfirm {
  title: string;
  description: string;
  details?: { label: string; value: string }[];
  confirmLabel: string;
  variant?: 'default' | 'danger';
  action: () => Promise<void>;
}

export default function GmailHubDrawer() {
  const { language, t } = useLanguage();
  const {
    gmailHubOpen,
    closeGmailHub,
    isAdmin,
    user,
    gmailToken,
    gmailConnected,
    connectGmail,
    handleGmailTokenExpired,
    chefRequests,
    unnotifiedChefRequestsCount,
    dataLoading,
    authBusy,
    authError,
    clearAuthError,
    refreshUserData,
    sendChefRequestNotificationEmail,
    updateChefRequestStatus,
    deleteChefRequest,
    openChefRequestModal,
  } = useFirebase();

  const [tab, setTab] = useState<HubTab>('requests');
  const [inboxFilter, setInboxFilter] = useState<InboxFilter>('chef_requests');
  const [searchText, setSearchText] = useState('');
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageSummary | null>(null);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState(ADMIN_EMAIL);
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const loadInbox = useCallback(async () => {
    if (!gmailToken) return;
    setInboxLoading(true);
    setInboxError(null);

    const baseQuery =
      inboxFilter === 'chef_requests' ? 'subject:"Chef Account Request"' : '';
    const fullQuery = [baseQuery, searchText.trim()].filter(Boolean).join(' ');

    try {
      const result = await listGmailMessages(gmailToken, {
        query: fullQuery,
        maxResults: 15,
      });
      setMessages(result);
      setSelectedMessage((prev) =>
        prev ? result.find((m) => m.id === prev.id) ?? null : null
      );
    } catch (error) {
      if (error instanceof GmailAuthExpiredError) {
        handleGmailTokenExpired();
        setInboxError(error.message);
      } else {
        setInboxError(
          error instanceof Error ? error.message : 'Could not fetch Gmail messages.'
        );
      }
    } finally {
      setInboxLoading(false);
    }
  }, [gmailToken, inboxFilter, searchText, handleGmailTokenExpired]);

  useEffect(() => {
    if (gmailHubOpen && tab === 'inbox' && gmailToken) {
      void loadInbox();
    }
  }, [gmailHubOpen, tab, gmailToken, loadInbox]);

  useEffect(() => {
    if (!gmailHubOpen) {
      setFeedback(null);
      setComposeOpen(false);
      setConfirmState(null);
    }
  }, [gmailHubOpen]);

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

  const requestNotifySingle = (record: ChefRequestRecord) => {
    setConfirmState({
      title: 'Send Gmail notification?',
      description: `Send an alert email to ${ADMIN_EMAIL} for this chef account request.`,
      details: [
        { label: 'To', value: ADMIN_EMAIL },
        {
          label: 'Subject',
          value: `[CloudKitchens] New Chef Account Request: ${record.chefName} (${record.cityName})`,
        },
        { label: 'Chef email', value: record.email },
      ],
      confirmLabel: 'Confirm & Send',
      action: async () => {
        const res = await sendChefRequestNotificationEmail(record);
        if (!res.ok) {
          setFeedback({ kind: 'error', text: res.error ?? 'Failed to send notification.' });
          return;
        }
        setFeedback({
          kind: 'success',
          text: `Notification sent to ${ADMIN_EMAIL} for ${record.chefName}.`,
        });
      },
    });
  };

  const requestNotifyAllPending = () => {
    const pendingList = chefRequests.filter((r) => !r.notificationSent);
    if (pendingList.length === 0) return;

    setConfirmState({
      title: `Send ${pendingList.length} Gmail notification${pendingList.length === 1 ? '' : 's'}?`,
      description: `This will send ${pendingList.length} notification email(s) to ${ADMIN_EMAIL} via your Gmail account.`,
      details: [
        { label: 'Recipient', value: ADMIN_EMAIL },
        { label: 'Requests', value: pendingList.map((r) => r.chefName).join(', ') },
      ],
      confirmLabel: `Send ${pendingList.length} Email${pendingList.length === 1 ? '' : 's'}`,
      action: async () => {
        let sentCount = 0;
        let lastError: string | undefined;
        for (const item of pendingList) {
          const res = await sendChefRequestNotificationEmail(item);
          if (res.ok) sentCount += 1;
          else lastError = res.error;
        }
        if (lastError && sentCount === 0) {
          setFeedback({ kind: 'error', text: lastError });
        } else if (lastError) {
          setFeedback({
            kind: 'error',
            text: `Sent ${sentCount} of ${pendingList.length} notifications. Error: ${lastError}`,
          });
        } else {
          setFeedback({
            kind: 'success',
            text: `Sent ${sentCount} notification email(s) to ${ADMIN_EMAIL}.`,
          });
        }
      },
    });
  };

  const requestStatusChange = (record: ChefRequestRecord, status: 'approved' | 'declined') => {
    const subject =
      status === 'approved'
        ? 'Your CloudKitchens Chef Account Request Is Approved'
        : 'Update on Your CloudKitchens Chef Account Request';
    const bodyText =
      status === 'approved'
        ? `Hi ${record.chefName},\n\nGreat news — your CloudKitchens chef account request for ${record.cuisineConcept} (${record.cityName}) has been approved.\n\nReply to this email to schedule your kitchen tour.\n\nBest,\nCloudKitchens Team`
        : `Hi ${record.chefName},\n\nThank you for reaching out about ${record.cuisineConcept} (${record.cityName}). We aren't able to approve your account request at this time, but we'll keep your details on file as capacity opens.\n\nBest,\nCloudKitchens Team`;

    setConfirmState({
      title: status === 'approved' ? 'Approve & email chef?' : 'Decline & email chef?',
      description: gmailConnected
        ? `This will update the request to ${status} and send an email to ${record.email} via Gmail.`
        : `This will update the request status to ${status}. Connect Gmail if you also want to email ${record.email}.`,
      details: gmailConnected
        ? [
            { label: 'To', value: record.email },
            { label: 'Subject', value: subject },
          ]
        : [{ label: 'Request', value: `${record.chefName} — ${record.cuisineConcept}` }],
      confirmLabel: status === 'approved' ? 'Approve Request' : 'Decline Request',
      variant: status === 'declined' ? 'danger' : 'default',
      action: async () => {
        await updateChefRequestStatus(record.id, status);
        if (gmailToken) {
          try {
            await sendGmailMessage(gmailToken, {
              to: record.email,
              subject,
              bodyText,
            });
            setFeedback({
              kind: 'success',
              text: `Request ${status} and email sent to ${record.email}.`,
            });
          } catch (error) {
            if (error instanceof GmailAuthExpiredError) {
              handleGmailTokenExpired();
            }
            setFeedback({
              kind: 'error',
              text: `Status updated to ${status}, but email failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            });
          }
        } else {
          setFeedback({ kind: 'success', text: `Request marked as ${status}.` });
        }
      },
    });
  };

  const requestDeleteChefRequest = (record: ChefRequestRecord) => {
    setConfirmState({
      title: 'Delete chef request?',
      description: `Permanently delete the account request from ${record.chefName} (${record.cuisineConcept})?`,
      confirmLabel: 'Delete',
      variant: 'danger',
      action: async () => {
        await deleteChefRequest(record.id);
        setFeedback({ kind: 'success', text: `Deleted request from ${record.chefName}.` });
      },
    });
  };

  const requestTrashMessage = (msg: GmailMessageSummary) => {
    if (!gmailToken) return;
    setConfirmState({
      title: 'Move email to Trash?',
      description: 'This will move the selected message to your Gmail Trash.',
      details: [
        { label: 'Subject', value: msg.subject },
        { label: 'From', value: msg.from },
      ],
      confirmLabel: 'Move to Trash',
      variant: 'danger',
      action: async () => {
        try {
          await trashGmailMessage(gmailToken, msg.id);
          setMessages((prev) => prev.filter((item) => item.id !== msg.id));
          setSelectedMessage(null);
          setFeedback({ kind: 'success', text: 'Email moved to Trash.' });
        } catch (error) {
          if (error instanceof GmailAuthExpiredError) {
            handleGmailTokenExpired();
          }
          setFeedback({
            kind: 'error',
            text: error instanceof Error ? error.message : 'Could not move email to Trash.',
          });
        }
      },
    });
  };

  const requestSendCompose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gmailToken || !composeTo.trim() || !composeSubject.trim()) return;
    setConfirmState({
      title: 'Send email via Gmail?',
      description: 'Confirm the recipient and subject before sending from your Gmail account.',
      details: [
        { label: 'To', value: composeTo.trim() },
        { label: 'Subject', value: composeSubject.trim() },
      ],
      confirmLabel: 'Confirm & Send',
      action: async () => {
        try {
          await sendGmailMessage(gmailToken, {
            to: composeTo.trim(),
            subject: composeSubject.trim(),
            bodyText: composeBody,
          });
          setComposeOpen(false);
          setComposeSubject('');
          setComposeBody('');
          setFeedback({ kind: 'success', text: `Email sent to ${composeTo.trim()}.` });
          if (tab === 'inbox') {
            await loadInbox();
          }
        } catch (error) {
          if (error instanceof GmailAuthExpiredError) {
            handleGmailTokenExpired();
          }
          setFeedback({
            kind: 'error',
            text: error instanceof Error ? error.message : 'Failed to send email.',
          });
        }
      },
    });
  };

  return (
    <>
      <AnimatePresence>
        {gmailHubOpen && user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[105] bg-revolut-dark/55 backdrop-blur-xs flex justify-end"
            onClick={closeGmailHub}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-full max-w-2xl bg-white text-revolut-dark h-full overflow-hidden border-l border-rui-grey-20 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-8 border-b border-rui-grey-20 flex items-center justify-between gap-4">
                <div>
                  <span className="text-revolut-blue text-xs font-semibold uppercase tracking-widest block mb-1">
                    {isAdmin ? t.gmailHub.adminEyebrow : t.gmailHub.userEyebrow}
                  </span>
                  <h2 className="text-2xl font-medium tracking-tight">{t.gmailHub.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      closeGmailHub();
                      openChefRequestModal();
                    }}
                    className="btn-pill-light text-xs px-4 py-2 gap-1.5"
                  >
                    <Plus size={14} /> {t.gmailHub.newRequest}
                  </button>
                  <button
                    type="button"
                    onClick={closeGmailHub}
                    aria-label="Close Gmail Hub"
                    className="w-10 h-10 rounded-full bg-surface-light flex items-center justify-center hover:opacity-75"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Connection status bar */}
              <div className="px-8 py-4 bg-surface-light border-b border-rui-grey-20 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail size={16} className={gmailConnected ? 'text-rui-teal' : 'text-[#8d969e]'} />
                  {gmailConnected ? (
                    <span className="text-revolut-dark font-medium">
                      {t.gmailHub.connectedPrefix} <span className="text-revolut-blue">{ADMIN_EMAIL}</span>
                    </span>
                  ) : (
                    <span className="text-[#505a63]">
                      {t.gmailHub.notConnectedText}
                    </span>
                  )}
                </div>
                {!gmailConnected && (
                  <button
                    type="button"
                    onClick={() => void connectGmail()}
                    disabled={authBusy}
                    className="btn-pill-dark text-xs px-4 py-2 gap-2 disabled:opacity-50"
                  >
                    {authBusy && <Loader2 size={13} className="animate-spin" />}
                    {t.gmailHub.connectGmail}
                  </button>
                )}
              </div>

              {/* Tabs */}
              <div className="px-8 pt-4 border-b border-rui-grey-20 flex items-center justify-between gap-4">
                <div className="flex gap-6">
                  <button
                    type="button"
                    onClick={() => setTab('requests')}
                    className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                      tab === 'requests'
                        ? 'border-revolut-dark text-revolut-dark'
                        : 'border-transparent text-[#8d969e] hover:text-revolut-dark'
                    }`}
                  >
                    <Bell size={15} />
                    {t.gmailHub.tabRequests}
                    {unnotifiedChefRequestsCount > 0 && (
                      <span className="bg-revolut-blue text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                        {unnotifiedChefRequestsCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('inbox')}
                    className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                      tab === 'inbox'
                        ? 'border-revolut-dark text-revolut-dark'
                        : 'border-transparent text-[#8d969e] hover:text-revolut-dark'
                    }`}
                  >
                    <Inbox size={15} />
                    {t.gmailHub.tabInbox}
                  </button>
                </div>

                {gmailConnected && (
                  <button
                    type="button"
                    onClick={() => {
                      setComposeTo(ADMIN_EMAIL);
                      setComposeSubject('');
                      setComposeBody('');
                      setComposeOpen((v) => !v);
                    }}
                    className="pb-3 text-xs font-semibold text-revolut-blue hover:opacity-75 inline-flex items-center gap-1"
                  >
                    <Send size={13} /> {t.gmailHub.compose}
                  </button>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-8 space-y-5">
                {authError && (
                  <div className="p-4 rounded-[12px] bg-[#e23b4a]/8 border border-[#e23b4a]/30 flex items-start gap-3">
                    <AlertCircle size={16} className="text-[#e23b4a] shrink-0 mt-0.5" />
                    <div className="text-sm text-[#8b0000] flex-1">
                      <p>{authError}</p>
                      <button type="button" onClick={clearAuthError} className="underline text-xs mt-1">
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}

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
                      aria-label="Dismiss message"
                      className="opacity-60 hover:opacity-100"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {composeOpen && gmailConnected && (
                  <form
                    onSubmit={requestSendCompose}
                    className="rounded-[16px] border border-rui-grey-20 bg-surface-light p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">{t.gmailHub.newMessageTitle}</h3>
                      <button
                        type="button"
                        onClick={() => setComposeOpen(false)}
                        className="text-xs text-[#505a63] hover:text-revolut-dark"
                      >
                        {t.gmailHub.close}
                      </button>
                    </div>
                    <input
                      type="email"
                      required
                      value={composeTo}
                      onChange={(e) => setComposeTo(e.target.value)}
                      placeholder={t.gmailHub.recipientPlaceholder}
                      className="w-full rounded-[10px] bg-white border border-rui-grey-20 px-3 py-2 text-sm focus:outline-none focus:border-revolut-dark"
                    />
                    <input
                      type="text"
                      required
                      value={composeSubject}
                      onChange={(e) => setComposeSubject(e.target.value)}
                      placeholder={t.gmailHub.subjectPlaceholder}
                      className="w-full rounded-[10px] bg-white border border-rui-grey-20 px-3 py-2 text-sm focus:outline-none focus:border-revolut-dark"
                    />
                    <textarea
                      rows={4}
                      required
                      value={composeBody}
                      onChange={(e) => setComposeBody(e.target.value)}
                      placeholder={t.gmailHub.bodyPlaceholder}
                      className="w-full rounded-[10px] bg-white border border-rui-grey-20 px-3 py-2 text-sm focus:outline-none focus:border-revolut-dark resize-none"
                    />
                    <button type="submit" className="btn-pill-dark text-xs px-5 py-2.5 gap-2">
                      <Send size={13} /> {t.gmailHub.reviewAndSend}
                    </button>
                  </form>
                )}

                {tab === 'requests' ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-[#505a63]">
                        {isAdmin
                          ? `${chefRequests.length} ${t.gmailHub.requestsSummaryAdmin} ${unnotifiedChefRequestsCount}`
                          : t.gmailHub.requestsSummaryUser}
                      </p>
                      <div className="flex items-center gap-2">
                        {unnotifiedChefRequestsCount > 0 && gmailConnected && (
                          <button
                            type="button"
                            onClick={requestNotifyAllPending}
                            className="btn-pill-dark text-xs px-4 py-2 gap-1.5"
                          >
                            <Mail size={13} /> {t.gmailHub.notifyAll} ({unnotifiedChefRequestsCount})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void refreshUserData()}
                          aria-label="Refresh requests"
                          className="w-9 h-9 rounded-full bg-surface-light flex items-center justify-center hover:opacity-75"
                        >
                          <RefreshCw size={15} className={dataLoading ? 'animate-spin' : ''} />
                        </button>
                      </div>
                    </div>

                    {dataLoading ? (
                      <div className="py-12 text-center text-sm text-[#8d969e]">
                        {t.gmailHub.loadingRequests}
                      </div>
                    ) : chefRequests.length === 0 ? (
                      <div className="rounded-[20px] border border-rui-grey-20 bg-surface-light p-10 text-center">
                        <Bell size={28} className="text-[#8d969e] mx-auto mb-3" />
                        <p className="font-medium text-base mb-1">{t.gmailHub.emptyRequestsTitle}</p>
                        <p className="text-sm text-[#505a63] mb-5">
                          {t.gmailHub.emptyRequestsBody} {ADMIN_EMAIL}.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            closeGmailHub();
                            openChefRequestModal();
                          }}
                          className="btn-pill-dark text-sm"
                        >
                          {t.gmailHub.requestAccountBtn}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {chefRequests.map((req) => (
                          <div
                            key={req.id}
                            className="rounded-[16px] border border-rui-grey-20 p-5 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-lg font-medium tracking-tight">{req.chefName}</p>
                                <p className="text-xs text-[#505a63]">
                                  {req.email}
                                  {req.phone ? ` · ${req.phone}` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span
                                  className={`text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${
                                    req.status === 'approved'
                                      ? 'bg-rui-teal/10 text-rui-teal'
                                      : req.status === 'declined'
                                      ? 'bg-[#e23b4a]/10 text-[#e23b4a]'
                                      : 'bg-surface-light text-[#505a63]'
                                  }`}
                                >
                                  {req.status === 'approved'
                                    ? t.gmailHub.statusApproved
                                    : req.status === 'declined'
                                    ? t.gmailHub.statusDeclined
                                    : t.gmailHub.statusPending}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${
                                    req.notificationSent
                                      ? 'bg-revolut-blue/10 text-revolut-blue'
                                      : 'bg-[#ec7e00]/12 text-[#ec7e00]'
                                  }`}
                                >
                                  {req.notificationSent
                                    ? t.gmailHub.gmailSentBadge
                                    : t.gmailHub.notNotifiedBadge}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#505a63]">
                              <span>
                                <span className="font-medium text-revolut-dark">{req.cuisineConcept}</span> · {req.cityName}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs text-[#8d969e]">
                                <Clock size={12} />
                                {formatRequestTimestamp(req.createdAt, language)}
                              </span>
                            </div>

                            {req.message && (
                              <p className="text-sm text-[#505a63] bg-surface-light rounded-[10px] px-3.5 py-2.5">
                                {req.message}
                              </p>
                            )}

                            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-rui-grey-20">
                              <div className="flex flex-wrap items-center gap-2">
                                {!req.notificationSent && (
                                  <button
                                    type="button"
                                    disabled={!gmailConnected}
                                    onClick={() => requestNotifySingle(req)}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-revolut-blue hover:opacity-75 disabled:opacity-40"
                                  >
                                    <Mail size={13} /> {t.gmailHub.sendGmailAlert}
                                  </button>
                                )}
                                {isAdmin && gmailConnected && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setComposeTo(req.email);
                                      setComposeSubject(`Re: CloudKitchens Request — ${req.cuisineConcept}`);
                                      setComposeBody(`Hi ${req.chefName},\n\n`);
                                      setComposeOpen(true);
                                    }}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-[#505a63] hover:text-revolut-dark"
                                  >
                                    <Send size={12} /> {t.gmailHub.reply}
                                  </button>
                                )}
                              </div>

                              <div className="flex items-center gap-3">
                                {isAdmin && req.status === 'pending' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => requestStatusChange(req, 'approved')}
                                      className="inline-flex items-center gap-1 text-xs font-semibold text-rui-teal hover:opacity-75"
                                    >
                                      <CheckCircle2 size={14} /> {t.gmailHub.approve}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => requestStatusChange(req, 'declined')}
                                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#ec7e00] hover:opacity-75"
                                    >
                                      <XCircle size={14} /> {t.gmailHub.decline}
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => requestDeleteChefRequest(req)}
                                  aria-label={`Delete ${req.chefName}`}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-[#e23b4a] hover:opacity-75"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : !gmailConnected ? (
                  <div className="rounded-[20px] border border-rui-grey-20 bg-surface-light p-10 text-center">
                    <Mail size={32} className="text-revolut-blue mx-auto mb-4" />
                    <h3 className="text-xl font-medium tracking-tight mb-2">{t.gmailHub.connectInboxTitle}</h3>
                    <p className="text-sm text-[#505a63] mb-6 max-w-sm mx-auto">
                      {t.gmailHub.connectInboxBody}
                    </p>
                    <button
                      type="button"
                      onClick={() => void connectGmail()}
                      disabled={authBusy}
                      className="btn-pill-dark gap-2 disabled:opacity-60"
                    >
                      {authBusy && <Loader2 size={15} className="animate-spin" />}
                      {t.gmailHub.connectGmail}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setInboxFilter('chef_requests')}
                        className={
                          inboxFilter === 'chef_requests'
                            ? 'btn-pill-dark text-xs px-4 py-2'
                            : 'btn-pill-light text-xs px-4 py-2'
                        }
                      >
                        {t.gmailHub.filterChefAlerts}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInboxFilter('all')}
                        className={
                          inboxFilter === 'all'
                            ? 'btn-pill-dark text-xs px-4 py-2'
                            : 'btn-pill-light text-xs px-4 py-2'
                        }
                      >
                        {t.gmailHub.filterAllInbox}
                      </button>
                      <button
                        type="button"
                        onClick={() => void loadInbox()}
                        aria-label="Refresh Gmail inbox"
                        className="ml-auto w-9 h-9 rounded-full bg-surface-light flex items-center justify-center hover:opacity-75"
                      >
                        <RefreshCw size={15} className={inboxLoading ? 'animate-spin' : ''} />
                      </button>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void loadInbox();
                      }}
                      className="flex gap-2"
                    >
                      <div className="relative flex-1">
                        <Search size={15} className="text-[#8d969e] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                          placeholder={t.gmailHub.searchPlaceholder}
                          className="w-full rounded-full bg-surface-light border border-rui-grey-20 pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-revolut-dark"
                        />
                      </div>
                      <button type="submit" className="btn-pill-light text-xs px-5 py-2">
                        {t.gmailHub.searchBtn}
                      </button>
                    </form>

                    {inboxError && (
                      <div className="p-4 rounded-[12px] bg-[#e23b4a]/8 border border-[#e23b4a]/30 text-sm text-[#8b0000]">
                        {inboxError}
                      </div>
                    )}

                    {inboxLoading ? (
                      <div className="py-12 text-center text-sm text-[#8d969e]">
                        {t.gmailHub.loadingInbox}
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="rounded-[20px] border border-rui-grey-20 bg-surface-light p-10 text-center">
                        <Inbox size={28} className="text-[#8d969e] mx-auto mb-3" />
                        <p className="font-medium text-base mb-1">{t.gmailHub.emptyInboxTitle}</p>
                        <p className="text-sm text-[#505a63]">
                          {inboxFilter === 'chef_requests'
                            ? t.gmailHub.emptyInboxAlertsBody
                            : t.gmailHub.emptyInboxAllBody}
                        </p>
                      </div>
                    ) : selectedMessage ? (
                      <div className="rounded-[16px] border border-rui-grey-20 p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedMessage(null)}
                            className="text-xs font-semibold text-revolut-blue hover:opacity-75"
                          >
                            {t.gmailHub.backToMessages}
                          </button>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setComposeTo(selectedMessage.from.match(/<(.+)>/)?.[1] || selectedMessage.from);
                                setComposeSubject(
                                  selectedMessage.subject.startsWith('Re:')
                                    ? selectedMessage.subject
                                    : `Re: ${selectedMessage.subject}`
                                );
                                setComposeBody('');
                                setComposeOpen(true);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-revolut-dark hover:text-revolut-blue"
                            >
                              <Send size={12} /> {t.gmailHub.reply}
                            </button>
                            <button
                              type="button"
                              onClick={() => requestTrashMessage(selectedMessage)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#e23b4a] hover:opacity-75"
                            >
                              <Trash2 size={12} /> {t.gmailHub.trash}
                            </button>
                          </div>
                        </div>
                        <div className="border-b border-rui-grey-20 pb-3 space-y-1">
                          <h3 className="text-lg font-medium tracking-tight">{selectedMessage.subject}</h3>
                          <p className="text-xs text-[#505a63]">From: {selectedMessage.from}</p>
                          <p className="text-xs text-[#8d969e]">{selectedMessage.date}</p>
                        </div>
                        <pre className="whitespace-pre-wrap font-sans text-sm text-revolut-dark leading-relaxed">
                          {selectedMessage.bodyText}
                        </pre>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {messages.map((msg) => (
                          <button
                            key={msg.id}
                            type="button"
                            onClick={() => setSelectedMessage(msg)}
                            className="w-full text-left rounded-[14px] border border-rui-grey-20 p-4 hover:border-revolut-dark transition-colors space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-sm truncate ${
                                  msg.unread ? 'font-semibold text-revolut-dark' : 'font-medium text-revolut-dark'
                                }`}
                              >
                                {msg.subject}
                              </span>
                              {msg.unread && (
                                <span className="w-2 h-2 rounded-full bg-revolut-blue shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-[#505a63] truncate">{msg.from}</p>
                            <p className="text-xs text-[#8d969e] line-clamp-2">{msg.snippet}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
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
        confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
        variant={confirmState?.variant}
        busy={confirmBusy}
        onConfirm={() => void executeConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </>
  );
}

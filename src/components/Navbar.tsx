import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Mail, ShieldCheck } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { t } = useLanguage();
  const {
    authReady,
    user,
    profile,
    isAdmin,
    savedCities,
    inquiries,
    unnotifiedChefRequestsCount,
    openAuthModal,
    openAccountDrawer,
    openInquiryModal,
    openChefRequestModal,
    openGmailHub,
    openSuperAdminPortal,
  } = useFirebase();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const displayName =
    profile?.displayName || user?.displayName || user?.email?.split('@')[0] || t.nav.myAccount;
  const avatarUrl = profile?.photoURL || user?.photoURL || '';
  const initial = displayName.charAt(0).toUpperCase();
  const savedCount = savedCities.length + inquiries.length;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white border-b border-rui-grey-20 py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between gap-4">
        <a href="/" className="flex items-center gap-2 shrink-0">
          <span className="text-2xl font-bold tracking-tight text-revolut-dark">
            CloudKitchens
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-8">
          <NavLink href="#solutions">{t.nav.solutions}</NavLink>
          <NavLink href="#locations">{t.nav.locations}</NavLink>
          <NavLink href="#how-it-works">{t.nav.howItWorks}</NavLink>
          <button
            type="button"
            onClick={openChefRequestModal}
            className="text-sm font-medium text-revolut-dark hover:text-revolut-blue transition-colors"
          >
            {t.nav.forChefs}
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-3 justify-end">
          <LanguageSwitcher compact />

          {!authReady ? (
            <div className="h-9 w-36 rounded-full bg-surface-light animate-pulse" />
          ) : user ? (
            <>
              <button
                type="button"
                onClick={openGmailHub}
                aria-label={t.nav.gmailHub}
                className="relative inline-flex items-center gap-2 rounded-full bg-surface-light border border-rui-grey-20 px-3.5 py-1.5 text-sm font-medium text-revolut-dark hover:border-revolut-dark transition-colors"
              >
                <Mail size={16} className="text-revolut-blue" />
                <span>{isAdmin ? t.nav.alerts : t.nav.gmail}</span>
                {unnotifiedChefRequestsCount > 0 && (
                  <span className="bg-revolut-blue text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none">
                    {unnotifiedChefRequestsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={openAccountDrawer}
                className="inline-flex items-center gap-2.5 rounded-full bg-surface-light border border-rui-grey-20 pl-1.5 pr-4 py-1.5 hover:border-revolut-dark transition-colors"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="w-7 h-7 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-revolut-dark text-white text-xs font-medium flex items-center justify-center">
                    {initial}
                  </span>
                )}
                <span className="text-sm font-medium text-revolut-dark max-w-[110px] truncate">
                  {displayName}
                </span>
                {isAdmin && (
                  <ShieldCheck
                    size={15}
                    className="text-rui-teal shrink-0"
                    aria-label={t.superAdmin.badge}
                  />
                )}
                {savedCount > 0 && (
                  <span className="text-xs font-semibold text-revolut-blue">{savedCount}</span>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="text-sm font-medium text-revolut-dark hover:opacity-70 transition-opacity px-2"
              >
                {t.nav.logIn}
              </button>
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="btn-pill-dark text-sm py-2 px-5"
              >
                {t.nav.getStarted}
              </button>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="lg:hidden flex items-center gap-2">
          <LanguageSwitcher compact />
          <button
            type="button"
            className="p-2 text-revolut-dark"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 bg-white border-t border-rui-grey-20 p-8 flex flex-col gap-6 lg:hidden"
          >
            <MobileNavLink href="#solutions" onClick={() => setIsMobileMenuOpen(false)}>
              {t.nav.solutions}
            </MobileNavLink>
            <MobileNavLink href="#locations" onClick={() => setIsMobileMenuOpen(false)}>
              {t.nav.locations}
            </MobileNavLink>
            <MobileNavLink href="#how-it-works" onClick={() => setIsMobileMenuOpen(false)}>
              {t.nav.howItWorks}
            </MobileNavLink>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                openChefRequestModal();
              }}
              className="text-left text-3xl font-medium tracking-tight text-revolut-dark"
            >
              {t.nav.forChefs}
            </button>
            <div className="flex flex-col gap-3 mt-4">
              {user ? (
                <>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        openSuperAdminPortal();
                      }}
                      className="btn-pill-dark w-full gap-2"
                    >
                      <ShieldCheck size={16} className="text-rui-teal" />
                      {t.superAdmin.portalTitle}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openGmailHub();
                    }}
                    className={isAdmin ? 'btn-pill-outline w-full gap-2' : 'btn-pill-dark w-full gap-2'}
                  >
                    <Mail size={16} />
                    {t.nav.gmailHub}
                    {unnotifiedChefRequestsCount > 0 ? ` (${unnotifiedChefRequestsCount})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openAccountDrawer();
                    }}
                    className="btn-pill-light w-full"
                  >
                    {t.nav.myAccount} ({displayName})
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openInquiryModal();
                    }}
                    className="btn-pill-dark w-full"
                  >
                    {t.nav.getStarted}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openAuthModal();
                    }}
                    className="btn-pill-light w-full"
                  >
                    {t.nav.signInWithGoogle}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="text-sm font-medium text-revolut-dark hover:text-revolut-blue transition-colors"
    >
      {children}
    </a>
  );
}

function MobileNavLink({
  href,
  children,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      className="text-3xl font-medium tracking-tight text-revolut-dark"
    >
      {children}
    </a>
  );
}

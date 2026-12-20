import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-white text-revolut-dark pt-[120px] pb-16 border-t border-rui-grey-20">
      <div className="max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-10">
              <span className="text-2xl font-bold tracking-tight text-revolut-dark">
                CloudKitchens
              </span>
            </div>
            <p className="text-[#505a63] text-sm font-medium leading-[1.6] max-w-xs mb-10">
              {t.footer.tagline}
            </p>
            <div className="flex gap-4">
              <SocialIcon label="TW" />
              <SocialIcon label="IG" />
              <SocialIcon label="LI" />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold tracking-widest text-[#8d969e] uppercase mb-10">
              {t.footer.company}
            </h4>
            <ul className="flex flex-col gap-6 text-base font-medium">
              <FooterLink>{t.footer.about}</FooterLink>
              <FooterLink>{t.footer.careers}</FooterLink>
              <FooterLink>{t.footer.sustainability}</FooterLink>
              <FooterLink>{t.footer.newsroom}</FooterLink>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold tracking-widest text-[#8d969e] uppercase mb-10">
              {t.footer.platform}
            </h4>
            <ul className="flex flex-col gap-6 text-base font-medium">
              <FooterLink href="#solutions">{t.footer.solutions}</FooterLink>
              <FooterLink>{t.footer.software}</FooterLink>
              <FooterLink>{t.footer.successStories}</FooterLink>
              <FooterLink href="#locations">{t.footer.locations}</FooterLink>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold tracking-widest text-[#8d969e] uppercase mb-10">
              {t.footer.legal}
            </h4>
            <ul className="flex flex-col gap-6 text-base font-medium">
              <FooterLink>{t.footer.privacy}</FooterLink>
              <FooterLink>{t.footer.terms}</FooterLink>
              <FooterLink>{t.footer.cookies}</FooterLink>
              <FooterLink>{t.footer.complaints}</FooterLink>
            </ul>
          </div>
        </div>

        <div className="pt-16 border-t border-rui-grey-20 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 text-[13px] font-medium text-[#8d969e]">
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <span>© 2026 CloudKitchens Rwanda</span>
            <span>{t.footer.disclaimer}</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <span className="text-revolut-dark">{t.footer.country}</span>
            <LanguageSwitcher showFullNames />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  children,
  href = '#',
}: {
  children: React.ReactNode;
  href?: string;
}) {
  return (
    <li>
      <a href={href} className="hover:text-revolut-blue transition-colors block cursor-pointer">
        {children}
      </a>
    </li>
  );
}

function SocialIcon({ label }: { label: string }) {
  return (
    <div className="w-10 h-10 rounded-full bg-surface-light flex items-center justify-center text-[11px] font-bold text-revolut-dark hover:bg-revolut-dark hover:text-white transition-all cursor-pointer">
      {label}
    </div>
  );
}

import React from 'react';
import { motion } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';

export default function Hero() {
  const { openInquiryModal, openChefRequestModal } = useFirebase();
  const { t } = useLanguage();

  return (
    <section className="relative min-h-screen flex items-center bg-white overflow-hidden pt-20 md:pt-12">
      <div className="max-w-7xl mx-auto px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <h1 className="display-mega mb-12 text-revolut-dark font-medium tracking-[-1.5px] lg:tracking-[-2.72px]">
              {t.hero.titleLine1} <br />
              {t.hero.titleLine2}
            </h1>
            <p className="text-[1.13rem] text-[#505a63] font-normal leading-[1.56] tracking-[-0.09px] mb-12 max-w-lg">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={() => openInquiryModal()}
                className="btn-pill-dark md:text-lg"
              >
                {t.hero.getStarted}
              </button>
              <button
                type="button"
                onClick={openChefRequestModal}
                className="btn-pill-light md:text-lg px-8"
              >
                {t.hero.requestChefAccount}
              </button>
            </div>
          </motion.div>

          {/* Desktop/Visual Side */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="hidden lg:block relative"
          >
            <div className="aspect-[4/5] rounded-[32px] overflow-hidden bg-surface-light border border-rui-grey-20">
              <img
                src="https://picsum.photos/seed/clean/800/1000"
                alt="Modern Kitchen Tech"
                className="w-full h-full object-cover grayscale brightness-105"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="absolute -left-12 top-1/3 bg-white p-8 rounded-[24px] border border-rui-grey-20 flex flex-col gap-3 min-w-[240px]">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-revolut-blue animate-pulse"></div>
                <span className="text-revolut-blue font-semibold text-sm tracking-wide uppercase">
                  {t.hero.realtimeStats}
                </span>
              </div>
              <span className="text-revolut-dark font-medium text-4xl tracking-tight">
                +$12,480
              </span>
              <span className="text-[#505a63] text-sm">{t.hero.weeklyRevenueLabel}</span>
            </div>

            <div className="absolute -right-8 bottom-20 bg-revolut-dark text-white p-8 rounded-[24px] flex flex-col gap-2 min-w-[200px]">
              <span className="text-4xl font-medium">94%</span>
              <span className="text-white/60 text-sm font-medium uppercase tracking-widest">
                {t.hero.efficiencyLabel}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

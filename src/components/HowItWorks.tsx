import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

export default function HowItWorks() {
  const { t } = useLanguage();

  return (
    <section id="how-it-works" className="py-[120px] bg-revolut-dark text-white">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex flex-col lg:flex-row gap-20 items-end mb-32">
          <div className="lg:w-2/3">
            <h2 className="section-heading text-white mb-8">
              {t.howItWorks.headingLine1} <br /> {t.howItWorks.headingLine2}
            </h2>
            <p className="text-[1.13rem] text-white/60 max-w-xl">
              {t.howItWorks.subtitle}
            </p>
          </div>
          <div className="lg:w-1/3 flex lg:justify-end">
            <a href="#locations" className="btn-pill-ghost-dark">
              {t.howItWorks.guideCta}
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {t.howItWorks.steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex flex-col gap-10"
            >
              <div className="text-6xl font-medium tracking-tighter text-white/10 group-hover:text-revolut-blue transition-colors duration-500">
                {step.number}
              </div>
              <div>
                <h3 className="text-2xl font-medium tracking-tight mb-6">
                  {step.title}
                </h3>
                <p className="text-base text-white/50 leading-relaxed tracking-[0.24px] max-w-xs">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

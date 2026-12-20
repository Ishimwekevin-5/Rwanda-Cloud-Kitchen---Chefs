import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';

export default function Solutions() {
  const { openInquiryModal } = useFirebase();
  const { t } = useLanguage();

  return (
    <section id="solutions" className="py-[120px] bg-surface-light">
      <div className="max-w-7xl mx-auto px-8">
        <div className="mb-24">
          <h2 className="section-heading text-revolut-dark mb-8">
            {t.solutions.headingLine1} <br /> {t.solutions.headingLine2}
          </h2>
          <p className="text-[1.13rem] text-[#505a63] max-w-xl">
            {t.solutions.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {t.solutions.items.map((solution, index) => (
            <motion.div
              key={solution.tier}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="group bg-white p-12 rounded-[24px] border border-rui-grey-20 flex flex-col justify-between min-h-[400px] transition-all duration-300"
            >
              <div>
                <span className="text-revolut-blue font-semibold text-xs tracking-widest uppercase mb-4 block">
                  {solution.subtitle}
                </span>
                <h3 className="text-3xl font-medium tracking-tight mb-6 text-revolut-dark leading-tight">
                  {solution.title}
                </h3>
                <p className="text-base text-[#505a63] leading-relaxed tracking-[0.24px]">
                  {solution.description}
                </p>
              </div>

              <div className="mt-12">
                <button
                  type="button"
                  onClick={() => openInquiryModal({ solutionTier: solution.tier })}
                  className="flex items-center gap-2 group text-sm font-bold tracking-tight text-revolut-blue hover:opacity-70 transition-all"
                >
                  {t.solutions.getStarted} <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

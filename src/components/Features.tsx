import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const ICONS = [
  <TrendingUp key="trend" className="text-revolut-blue" size={28} />,
  <Clock key="clock" className="text-revolut-blue" size={28} />,
  <MapPin key="pin" className="text-revolut-blue" size={28} />,
  <ShieldCheck key="shield" className="text-revolut-blue" size={28} />,
];

export default function Features() {
  const { t } = useLanguage();

  return (
    <section id="features" className="py-[120px] bg-white border-t border-rui-grey-20">
      <div className="max-w-7xl mx-auto px-8">
        <div className="max-w-3xl mb-24">
          <h2 className="section-heading text-revolut-dark mb-8">
            {t.features.heading}
          </h2>
          <p className="text-[1.13rem] text-[#505a63] font-normal leading-[1.56] tracking-[-0.09px] max-w-xl">
            {t.features.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {t.features.items.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col gap-8"
            >
              <div className="w-14 h-14 rounded-[12px] bg-surface-light flex items-center justify-center">
                {ICONS[index]}
              </div>
              <div>
                <h3 className="text-2xl font-medium tracking-tight mb-4 text-revolut-dark">
                  {feature.title}
                </h3>
                <p className="text-base text-[#505a63] leading-relaxed tracking-[0.24px]">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

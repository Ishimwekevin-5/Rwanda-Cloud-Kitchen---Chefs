import React, { useMemo, useState } from 'react';
import { MapPin, Bookmark, Search } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import { slugifyCityId } from '../lib/validation';
import { ProvinceId, RWANDA_PROVINCES } from '../lib/rwandaDistricts';

export default function LocationsPreview() {
  const { savedCities, toggleSavedCity, openInquiryModal, user } = useFirebase();
  const { language, t } = useLanguage();
  const [selectedProvince, setSelectedProvince] = useState<'all' | ProvinceId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const savedSet = useMemo(
    () => new Set(savedCities.map((c) => c.cityId)),
    [savedCities]
  );

  const visibleDistricts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: { name: string; provinceLabel: string }[] = [];

    for (const province of RWANDA_PROVINCES) {
      if (selectedProvince !== 'all' && province.id !== selectedProvince) continue;
      for (const district of province.districts) {
        if (!q || district.toLowerCase().includes(q)) {
          list.push({ name: district, provinceLabel: province.labels[language] });
        }
      }
    }
    return list;
  }, [selectedProvince, searchQuery, language]);

  return (
    <section id="locations" className="py-[120px] bg-white">
      <div className="max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          <div className="lg:col-span-7">
            <h2 className="section-heading text-revolut-dark mb-8">
              {t.locations.heading}
            </h2>
            <p className="text-[1.13rem] text-[#505a63] mb-10 max-w-2xl">
              {user ? t.locations.subtitleSignedIn : t.locations.subtitleSignedOut}
            </p>

            {/* Province filter pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                type="button"
                onClick={() => setSelectedProvince('all')}
                className={
                  selectedProvince === 'all'
                    ? 'btn-pill-dark text-xs px-4 py-2'
                    : 'btn-pill-light text-xs px-4 py-2'
                }
              >
                {t.locations.allProvinces}
              </button>
              {RWANDA_PROVINCES.map((province) => {
                const active = selectedProvince === province.id;
                return (
                  <button
                    key={province.id}
                    type="button"
                    onClick={() => setSelectedProvince(province.id)}
                    className={
                      active
                        ? 'btn-pill-dark text-xs px-4 py-2'
                        : 'btn-pill-light text-xs px-4 py-2'
                    }
                  >
                    {province.labels[language]} ({province.districts.length})
                  </button>
                );
              })}
            </div>

            {/* Search bar */}
            <div className="relative max-w-sm mb-8">
              <Search
                size={16}
                className="text-[#8d969e] absolute left-4 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.locations.searchPlaceholder}
                className="w-full rounded-full bg-surface-light border border-rui-grey-20 pl-11 pr-4 py-2.5 text-sm text-revolut-dark placeholder:text-[#8d969e] focus:outline-none focus:border-revolut-dark"
              />
            </div>

            {/* Districts Grid */}
            {visibleDistricts.length === 0 ? (
              <div className="rounded-[16px] bg-surface-light border border-rui-grey-20 p-8 text-sm text-[#505a63] mb-10">
                {t.locations.noMatches}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 mb-10">
                {visibleDistricts.map((item) => {
                  const isSaved = savedSet.has(slugifyCityId(item.name));
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => void toggleSavedCity(item.name)}
                      className={`flex items-center justify-between gap-2 group cursor-pointer border-b pb-3.5 transition-colors text-left ${
                        isSaved
                          ? 'border-revolut-blue'
                          : 'border-rui-grey-20 hover:border-revolut-dark'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <MapPin size={16} className="text-revolut-blue shrink-0" />
                        <span className="min-w-0">
                          <span className="block font-medium tracking-tight text-revolut-dark truncate text-sm">
                            {item.name}
                          </span>
                          <span className="block text-[11px] text-[#8d969e] truncate">
                            {item.provinceLabel}
                          </span>
                        </span>
                      </span>
                      <Bookmark
                        size={15}
                        className={`shrink-0 transition-colors ${
                          isSaved
                            ? 'text-revolut-blue fill-revolut-blue'
                            : 'text-[#8d969e] opacity-60 group-hover:opacity-100'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  openInquiryModal(
                    savedCities.length > 0 ? { cityName: savedCities[0].cityName } : undefined
                  )
                }
                className="btn-pill-dark"
              >
                {t.locations.findMyKitchen}
              </button>
              <span className="text-sm text-[#8d969e]">
                {visibleDistricts.length} {t.locations.districtCountSuffix}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 relative aspect-square lg:sticky lg:top-28">
            <div className="absolute inset-0 bg-surface-light rounded-[32px] overflow-hidden border border-rui-grey-20">
              <img
                src="https://picsum.photos/seed/rwanda/1200/1200"
                alt="Rwanda Network Map"
                className="w-full h-full object-cover opacity-20 grayscale"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <div className="bg-white p-10 rounded-[28px] border border-rui-grey-20 max-w-sm text-center">
                  <span className="text-rui-pink font-bold text-sm tracking-widest uppercase block mb-4">
                    {t.locations.cardEyebrow}
                  </span>
                  <h4 className="text-4xl font-medium tracking-tighter text-revolut-dark mb-4">
                    {t.locations.cardTitle}
                  </h4>
                  <p className="text-sm text-[#505a63] leading-relaxed">
                    {t.locations.cardBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

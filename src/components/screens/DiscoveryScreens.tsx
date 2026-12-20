import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import {
  Currency,
  Language,
  PropertyRecord,
  PropertyType,
  SearchCriteria,
  VisitPurpose,
} from '../../types';
import { EGYPT_CITIES, PURPOSE_PACKS } from '../../data/catalog';
import { getCopy } from '../../data/translations';
import { calculateNights, formatMoney } from '../../lib/currency';
import { DriverCardModal, FallbackImage } from '../ui/Primitives';

interface SearchProps {
  lang: Language;
  currency: Currency;
  criteria: SearchCriteria;
  onChangeCriteria: (c: SearchCriteria) => void;
  onSearchSubmit: () => void;
}

export const SearchAccommodationScreen: React.FC<SearchProps> = ({
  lang,
  currency,
  criteria,
  onChangeCriteria,
  onSearchSubmit,
}) => {
  const t = getCopy(lang);
  const ForwardIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const update = <K extends keyof SearchCriteria>(key: K, val: SearchCriteria[K]) => {
    onChangeCriteria({ ...criteria, [key]: val });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 animate-settle">
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-medium text-[#8C6521] mb-2">
          {lang === 'ar' ? 'الخطوة ٣ من ٣' : 'Step 3 of 3'}
        </p>
        <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0E1F36]">
          {t.search.title}
        </h1>
        <p className="mt-3 text-base text-[#334254]">{t.search.subtitle}</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearchSubmit();
        }}
        className="bg-white border border-[#E2D7C3] rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-[#334254] mb-1.5">
              {t.search.cityLabel}
            </label>
            <select
              value={criteria.city}
              onChange={(e) => update('city', e.target.value as SearchCriteria['city'])}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm text-[#142233] focus:outline-none focus:border-[#0E1F36]"
            >
              <option value="All">{t.search.allCities}</option>
              {EGYPT_CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {lang === 'ar' ? city.ar : city.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334254] mb-1.5">
              {t.search.typeLabel}
            </label>
            <select
              value={criteria.propertyType}
              onChange={(e) =>
                update('propertyType', e.target.value as SearchCriteria['propertyType'])
              }
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm text-[#142233] focus:outline-none focus:border-[#0E1F36]"
            >
              <option value="all">{t.search.allTypes}</option>
              {(['hotel', 'serviced_apartment', 'executive_residence', 'medical_suite'] as PropertyType[]).map(
                (pt) => (
                  <option key={pt} value={pt}>
                    {t.search.types[pt]}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334254] mb-1.5">
              {t.search.checkIn}
            </label>
            <input
              type="date"
              value={criteria.checkIn}
              onChange={(e) => update('checkIn', e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm tabular-nums text-[#142233] focus:outline-none focus:border-[#0E1F36]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334254] mb-1.5">
              {t.search.checkOut}
            </label>
            <input
              type="date"
              value={criteria.checkOut}
              min={criteria.checkIn}
              onChange={(e) => update('checkOut', e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm tabular-nums text-[#142233] focus:outline-none focus:border-[#0E1F36]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334254] mb-1.5">
              {t.search.guests}
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={criteria.guests}
              onChange={(e) => update('guests', Math.max(1, Number(e.target.value) || 1))}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm tabular-nums text-[#142233] focus:outline-none focus:border-[#0E1F36]"
            />
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-medium text-[#334254] mb-1.5">
              <span>{t.search.budgetLabel}</span>
              <span className="font-mono tabular-nums text-[#0E1F36] font-semibold">
                {formatMoney(criteria.maxBudgetUsd, currency, lang)}
              </span>
            </label>
            <input
              type="range"
              min={100}
              max={400}
              step={10}
              value={criteria.maxBudgetUsd}
              onChange={(e) => update('maxBudgetUsd', Number(e.target.value))}
              className="w-full accent-[#0E1F36] mt-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#334254] mb-1.5">
            {t.search.requirementsLabel}
          </label>
          <textarea
            rows={2}
            value={criteria.specialRequirements}
            onChange={(e) => update('specialRequirements', e.target.value)}
            placeholder={t.search.requirementsPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm text-[#142233] focus:outline-none focus:border-[#0E1F36]"
          />
        </div>

        <label className="flex items-center gap-3 cursor-pointer select-none min-h-[44px]">
          <input
            type="checkbox"
            checked={criteria.accessibilityOnly}
            onChange={(e) => update('accessibilityOnly', e.target.checked)}
            className="h-4 w-4 accent-[#0E1F36]"
          />
          <span className="text-sm text-[#334254]">{t.search.accessibilityOnly}</span>
        </label>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-lg bg-[#0E1F36] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#173050] transition-colors"
          >
            <span>{t.search.showResults}</span>
            <ForwardIcon className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

interface ResultsProps {
  lang: Language;
  currency: Currency;
  criteria: SearchCriteria;
  properties: PropertyRecord[];
  visitPurpose: VisitPurpose;
  onChangeCriteria: (c: SearchCriteria) => void;
  onSelectProperty: (id: string) => void;
  onEditSearch: () => void;
}

export const AccommodationResultsScreen: React.FC<ResultsProps> = ({
  lang,
  currency,
  criteria,
  properties,
  visitPurpose,
  onChangeCriteria,
  onSelectProperty,
  onEditSearch,
}) => {
  const t = getCopy(lang);
  const nights = calculateNights(criteria.checkIn, criteria.checkOut);

  const filtered = properties.filter((p) => {
    if (criteria.city !== 'All' && p.city !== criteria.city) return false;
    if (criteria.propertyType !== 'all' && p.type !== criteria.propertyType) return false;
    if (p.nightlyRateUsd > criteria.maxBudgetUsd) return false;
    if (p.maxGuests < criteria.guests) return false;
    if (criteria.accessibilityOnly && !p.accessibilityReady) return false;
    return true;
  });

  // Sort properties matching the visitor's purpose first
  const sorted = [...filtered].sort((a, b) => {
    const aMatch = a.bestForPurposes.includes(visitPurpose) ? 1 : 0;
    const bMatch = b.bestForPurposes.includes(visitPurpose) ? 1 : 0;
    if (bMatch !== aMatch) return bMatch - aMatch;
    return b.rating - a.rating;
  });

  const resetFilters = () => {
    onChangeCriteria({
      ...criteria,
      city: 'All',
      propertyType: 'all',
      maxBudgetUsd: 400,
      guests: 1,
      accessibilityOnly: false,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 animate-settle">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2D7C3]">
        <div>
          <p className="text-xs text-[#8C6521] font-medium mb-1">
            {sorted.length} {lang === 'ar' ? 'إقامات معتمدة' : 'vetted options'} · {nights}{' '}
            {lang === 'ar' ? 'ليالٍ' : 'nights'} · {t.visitPurpose.purposes[visitPurpose].label}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
            {t.results.title}
          </h1>
        </div>

        <button
          onClick={onEditSearch}
          className="min-h-[44px] px-4 py-2 rounded-lg border border-[#CEBE9F] text-[#0E1F36] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#EFE9DC]/60 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{t.results.editSearch}</span>
        </button>
      </div>

      {/* City quick filter bar (interactive buttons) */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => onChangeCriteria({ ...criteria, city: 'All' })}
          className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            criteria.city === 'All'
              ? 'bg-[#0E1F36] text-white'
              : 'bg-[#EFE9DC]/80 text-[#334254] hover:text-[#0E1F36]'
          }`}
        >
          {t.search.allCities}
        </button>
        {EGYPT_CITIES.slice(0, 5).map((city) => (
          <button
            key={city.id}
            onClick={() => onChangeCriteria({ ...criteria, city: city.id })}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              criteria.city === city.id
                ? 'bg-[#0E1F36] text-white'
                : 'bg-[#EFE9DC]/80 text-[#334254] hover:text-[#0E1F36]'
            }`}
          >
            {lang === 'ar' ? city.ar : city.en}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="mt-12 bg-white border border-[#E2D7C3] rounded-2xl p-10 text-center space-y-3">
          <h2 className="text-xl font-editorial font-semibold text-[#0E1F36]">
            {t.results.emptyTitle}
          </h2>
          <p className="text-sm text-[#5D6A7B]">{t.results.emptyDesc}</p>
          <button
            onClick={resetFilters}
            className="mt-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E1F36] text-white text-sm font-medium"
          >
            {t.results.reset}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sorted.map((prop) => {
            const stayBase = prop.nightlyRateUsd * nights;
            const tax = Math.round((stayBase + prop.serviceFeeUsd) * (prop.taxPct / 100));
            const total = stayBase + prop.serviceFeeUsd + tax;

            return (
              <article
                key={prop.id}
                onClick={() => onSelectProperty(prop.id)}
                className="group bg-white border border-[#E2D7C3] rounded-2xl overflow-hidden flex flex-col cursor-pointer hover:border-[#0E1F36] transition-colors"
              >
                <div className="relative h-52 overflow-hidden bg-[#EFE9DC]">
                  <FallbackImage
                    src={prop.imageUrl}
                    alt={lang === 'ar' ? prop.nameAr : prop.nameEn}
                    objectPosition={
                      prop.id === 'prop-new-cairo-meridian' ? 'object-left-top' : 'object-center'
                    }
                    className="group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5D6A7B]">
                      <span>
                        {lang === 'ar' ? prop.districtAr : prop.districtEn} · {prop.city}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[#0E1F36] font-medium">
                        <Star className="h-3.5 w-3.5 text-[#B89352] fill-[#B89352]" />
                        {prop.rating.toFixed(1)}
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-[#0E1F36] leading-snug">
                      {lang === 'ar' ? prop.nameAr : prop.nameEn}
                    </h2>

                    <p className="text-xs text-[#5D6A7B]">
                      {t.search.types[prop.type]} · {prop.bedrooms}{' '}
                      {lang === 'ar' ? 'غرف' : 'BR'} · {prop.sizeSqm} m²
                    </p>

                    <p className="text-xs text-[#1B5E3F] pt-1">
                      {t.results.backupBadge} {prop.backupDistanceKm} km
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EFE9DC] flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#5D6A7B]">
                        <span className="font-mono text-base font-semibold text-[#0E1F36] tabular-nums">
                          {formatMoney(prop.nightlyRateUsd, currency, lang)}
                        </span>{' '}
                        / {t.results.perNight}
                      </p>
                      <p className="text-[11px] text-[#5D6A7B] tabular-nums mt-0.5">
                        {t.results.totalEst}: {formatMoney(total, currency, lang)}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#0E1F36] underline underline-offset-4 whitespace-nowrap shrink-0">
                      {t.results.inspectBtn}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface DetailsProps {
  lang: Language;
  currency: Currency;
  property: PropertyRecord;
  allProperties: PropertyRecord[];
  criteria: SearchCriteria;
  visitPurpose: VisitPurpose;
  selectedAddons: string[];
  onToggleAddon: (id: string) => void;
  onBack: () => void;
  onRequestBooking: () => void;
}

export const AccommodationDetailsScreen: React.FC<DetailsProps> = ({
  lang,
  currency,
  property,
  allProperties,
  criteria,
  visitPurpose,
  selectedAddons,
  onToggleAddon,
  onBack,
  onRequestBooking,
}) => {
  const t = getCopy(lang);
  const [driverOpen, setDriverOpen] = useState(false);
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const nights = calculateNights(criteria.checkIn, criteria.checkOut);
  const pack = PURPOSE_PACKS[visitPurpose];
  const backupProp = allProperties.find((p) => p.id === property.backupPropertyId);

  const addonsUsd = pack.addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.priceUsd, 0);

  const baseUsd = property.nightlyRateUsd * nights;
  const taxUsd = Math.round((baseUsd + property.serviceFeeUsd + addonsUsd) * (property.taxPct / 100));
  const totalUsd = baseUsd + property.serviceFeeUsd + addonsUsd + taxUsd;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 animate-settle">
      <button
        onClick={onBack}
        className="min-h-[40px] inline-flex items-center gap-2 text-sm text-[#334254] hover:text-[#0E1F36] mb-6"
      >
        <BackIcon className="h-4 w-4" />
        <span>{t.details.back}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-[#E2D7C3] h-[280px] sm:h-[380px]">
            <FallbackImage
              src={property.imageUrl}
              alt={lang === 'ar' ? property.nameAr : property.nameEn}
              objectPosition={
                property.id === 'prop-new-cairo-meridian' ? 'object-left-top' : 'object-center'
              }
            />
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium text-[#8C6521]">
              {t.details.managedNote} · {t.search.types[property.type]}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
              {lang === 'ar' ? property.nameAr : property.nameEn}
            </h1>
            <p className="text-sm text-[#5D6A7B] inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#B89352]" />
              <span>
                {lang === 'ar' ? property.addressAr : property.addressEn} · {property.city}
              </span>
            </p>
            <p className="text-[15px] text-[#334254] leading-relaxed pt-2">
              {lang === 'ar' ? property.descriptionAr : property.descriptionEn}
            </p>
          </div>

          {/* Backup Readiness Guarantee */}
          <div className="p-6 rounded-2xl bg-[#EFE9DC]/70 border border-[#CEBE9F] space-y-2">
            <div className="flex items-center gap-2 text-[#0E1F36] font-semibold">
              <ShieldCheck className="h-5 w-5 text-[#1B5E3F]" />
              <span>{t.details.backupSection}</span>
            </div>
            <p className="text-sm text-[#334254] leading-relaxed">{t.details.backupExplain}</p>
            <p className="text-xs text-[#0E1F36] font-medium pt-1 tabular-nums">
              {lang === 'ar' ? 'البديل المجهز' : 'Pre-vetted fallback'}:{' '}
              {backupProp
                ? lang === 'ar'
                  ? backupProp.nameAr
                  : backupProp.nameEn
                : lang === 'ar'
                  ? 'وحدة مكافئة معتمدة'
                  : 'Equivalent contracted residence'}{' '}
              · {property.backupDistanceKm} km · ~{property.backupReadinessMinutes} min
            </p>
          </div>

          {/* Purpose Smart Pack Add-ons */}
          <div className="space-y-4">
            <div>
              <p className="text-xs text-[#8C6521] font-medium">{t.details.purposePack}</p>
              <h2 className="text-xl font-semibold text-[#0E1F36] mt-0.5">
                {lang === 'ar' ? pack.titleAr : pack.titleEn}
              </h2>
            </div>
            <div className="divide-y divide-[#E2D7C3] border-t border-b border-[#E2D7C3]">
              {pack.addons.map((addon) => {
                const checked = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => onToggleAddon(addon.id)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-start hover:bg-[#EFE9DC]/35 px-2 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 h-5 w-5 rounded border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#0E1F36] border-[#0E1F36] text-white'
                            : 'border-[#CEBE9F] bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-[#0E1F36]">
                          {lang === 'ar' ? addon.labelAr : addon.labelEn}
                        </p>
                        <p className="text-xs text-[#5D6A7B] mt-0.5">
                          {lang === 'ar' ? addon.noteAr : addon.noteEn}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-medium text-[#0E1F36] tabular-nums whitespace-nowrap">
                      +{formatMoney(addon.priceUsd, currency, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div>
              <h3 className="text-base font-semibold text-[#0E1F36] mb-3">{t.details.amenities}</h3>
              <ul className="space-y-2 text-sm text-[#334254]">
                {(lang === 'ar' ? property.amenitiesAr : property.amenitiesEn).map((am) => (
                  <li key={am} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#B89352] shrink-0" />
                    <span>{am}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#0E1F36] mb-3">{t.details.proximity}</h3>
              <p className="text-sm text-[#334254] leading-relaxed">
                {lang === 'ar' ? property.proximityNoteAr : property.proximityNoteEn}
              </p>
              <button
                onClick={() => setDriverOpen(true)}
                className="mt-4 min-h-[40px] px-4 py-2 rounded-lg border border-[#CEBE9F] text-xs font-medium text-[#0E1F36] hover:bg-[#EFE9DC]/60 transition-colors"
              >
                {t.details.showDriverCard}
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Price Breakdown Card */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 bg-white border border-[#E2D7C3] rounded-2xl p-6 space-y-5">
            <div>
              <p className="text-xs text-[#5D6A7B]">{t.details.transparentBreakdown}</p>
              <p className="mt-1">
                <span className="font-editorial text-4xl font-semibold text-[#0E1F36] tabular-nums">
                  {formatMoney(property.nightlyRateUsd, currency, lang)}
                </span>{' '}
                <span className="text-sm text-[#5D6A7B]">/ {t.results.perNight}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs py-3 border-t border-b border-[#EFE9DC]">
              <div>
                <p className="text-[#5D6A7B]">{t.search.checkIn}</p>
                <p className="font-mono tabular-nums text-[#0E1F36] font-medium mt-0.5">
                  {criteria.checkIn}
                </p>
              </div>
              <div>
                <p className="text-[#5D6A7B]">{t.search.checkOut}</p>
                <p className="font-mono tabular-nums text-[#0E1F36] font-medium mt-0.5">
                  {criteria.checkOut}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#334254]">
                <span>
                  {t.details.nightlyRate} ({nights} × {formatMoney(property.nightlyRateUsd, currency, lang)})
                </span>
                <span className="font-mono tabular-nums">{formatMoney(baseUsd, currency, lang)}</span>
              </div>
              <div className="flex justify-between text-[#334254]">
                <span>{t.details.serviceFee}</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(property.serviceFeeUsd, currency, lang)}
                </span>
              </div>
              {addonsUsd > 0 && (
                <div className="flex justify-between text-[#334254]">
                  <span>{t.details.addons}</span>
                  <span className="font-mono tabular-nums">
                    {formatMoney(addonsUsd, currency, lang)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#334254]">
                <span>{t.details.taxes}</span>
                <span className="font-mono tabular-nums">{formatMoney(taxUsd, currency, lang)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E2D7C3] font-semibold text-[#0E1F36] text-base">
                <span>{t.details.total}</span>
                <span className="font-mono tabular-nums">{formatMoney(totalUsd, currency, lang)}</span>
              </div>
            </div>

            <button
              onClick={onRequestBooking}
              disabled={!property.available}
              className="w-full min-h-[48px] rounded-lg bg-[#0E1F36] text-white text-sm font-medium hover:bg-[#173050] disabled:bg-[#5D6A7B] transition-colors"
            >
              {property.available ? t.details.requestBooking : t.details.unavailable}
            </button>

            <p className="text-xs text-[#5D6A7B] text-center leading-relaxed">
              {t.demoNotice}
            </p>
          </div>
        </aside>
      </div>

      <DriverCardModal
        open={driverOpen}
        onClose={() => setDriverOpen(false)}
        property={property}
        lang={lang}
      />
    </div>
  );
};

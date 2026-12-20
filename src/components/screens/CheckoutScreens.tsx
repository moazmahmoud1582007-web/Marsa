import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  BookingRecord,
  Currency,
  Language,
  PropertyRecord,
  SearchCriteria,
  UserProfileData,
  VisitPurpose,
} from '../../types';
import { PURPOSE_PACKS } from '../../data/catalog';
import { getCopy } from '../../data/translations';
import { calculateNights, formatDateRange, formatMoney } from '../../lib/currency';

interface BookingReqProps {
  lang: Language;
  currency: Currency;
  property: PropertyRecord;
  criteria: SearchCriteria;
  visitPurpose: VisitPurpose;
  selectedAddons: string[];
  profile: UserProfileData;
  onUpdateProfile: (p: Partial<UserProfileData>) => void;
  specialNotes: string;
  onChangeNotes: (n: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const BookingRequestScreen: React.FC<BookingReqProps> = ({
  lang,
  currency,
  property,
  criteria,
  visitPurpose,
  selectedAddons,
  profile,
  onUpdateProfile,
  specialNotes,
  onChangeNotes,
  onBack,
  onContinue,
}) => {
  const t = getCopy(lang);
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const nights = calculateNights(criteria.checkIn, criteria.checkOut);
  const pack = PURPOSE_PACKS[visitPurpose];
  const addonsUsd = pack.addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.priceUsd, 0);
  const baseUsd = property.nightlyRateUsd * nights;
  const taxUsd = Math.round((baseUsd + property.serviceFeeUsd + addonsUsd) * (property.taxPct / 100));
  const totalUsd = baseUsd + property.serviceFeeUsd + addonsUsd + taxUsd;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 animate-settle">
      <button
        onClick={onBack}
        className="min-h-[40px] inline-flex items-center gap-2 text-sm text-[#334254] hover:text-[#0E1F36] mb-5"
      >
        <BackIcon className="h-4 w-4" />
        <span>{t.payment.back}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onContinue();
          }}
          className="lg:col-span-7 bg-white border border-[#E2D7C3] rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-[#0E1F36]">
              {t.bookingReq.title}
            </h1>
            <p className="text-sm text-[#5D6A7B] mt-1">{t.bookingReq.subtitle}</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[#0E1F36]">{t.bookingReq.guestInfo}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#334254] mb-1">{t.bookingReq.fullName}</label>
                <input
                  required
                  value={profile.displayName}
                  onChange={(e) => onUpdateProfile({ displayName: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#334254] mb-1">{t.bookingReq.phone}</label>
                <input
                  required
                  value={profile.phone}
                  onChange={(e) => onUpdateProfile({ phone: e.target.value })}
                  placeholder="+20 100 000 0000"
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#334254] mb-1">{t.bookingReq.email}</label>
                <input
                  type="email"
                  required
                  value={profile.email}
                  onChange={(e) => onUpdateProfile({ email: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#334254] mb-1">{t.bookingReq.notesLabel}</label>
            <textarea
              rows={3}
              value={specialNotes}
              onChange={(e) => onChangeNotes(e.target.value)}
              placeholder={t.search.requirementsPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm"
            />
          </div>

          <div className="p-4 rounded-xl bg-[#EFE9DC]/65 flex items-start gap-3 text-xs text-[#334254]">
            <ShieldCheck className="h-4 w-4 text-[#1B5E3F] shrink-0 mt-0.5" />
            <span>{t.bookingReq.privacyNote}</span>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-lg bg-[#0E1F36] text-white text-sm font-medium hover:bg-[#173050] transition-colors"
          >
            {t.bookingReq.proceedPayment}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="bg-white border border-[#E2D7C3] rounded-2xl p-6 space-y-4">
            <p className="text-xs text-[#8C6521] font-medium">{t.details.managedNote}</p>
            <h3 className="font-editorial text-2xl font-semibold text-[#0E1F36]">
              {lang === 'ar' ? property.nameAr : property.nameEn}
            </h3>
            <p className="text-xs text-[#5D6A7B]">
              {formatDateRange(criteria.checkIn, criteria.checkOut, lang)} · {nights}{' '}
              {lang === 'ar' ? 'ليالٍ' : 'nights'} · {criteria.guests}{' '}
              {lang === 'ar' ? 'ضيوف' : 'guests'}
            </p>
            <div className="pt-4 border-t border-[#EFE9DC] space-y-2 text-sm">
              <div className="flex justify-between text-[#334254]">
                <span>{t.details.nightlyRate}</span>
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
              <div className="flex justify-between pt-3 border-t border-[#E2D7C3] font-semibold text-[#0E1F36]">
                <span>{t.details.total}</span>
                <span className="font-mono tabular-nums">{formatMoney(totalUsd, currency, lang)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

interface PaymentProps {
  lang: Language;
  currency: Currency;
  totalUsd: number;
  guestName: string;
  submitting: boolean;
  onBack: () => void;
  onAuthorize: (method: 'card' | 'wallet' | 'corporate') => void;
}

export const PaymentScreen: React.FC<PaymentProps> = ({
  lang,
  currency,
  totalUsd,
  guestName,
  submitting,
  onBack,
  onAuthorize,
}) => {
  const t = getCopy(lang);
  const [method, setMethod] = useState<'card' | 'wallet' | 'corporate'>('card');

  const methods: { id: 'card' | 'wallet' | 'corporate'; icon: React.FC<{ className?: string }> }[] = [
    { id: 'card', icon: CreditCard },
    { id: 'wallet', icon: Wallet },
    { id: 'corporate', icon: FileText },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 animate-settle">
      <div className="bg-white border border-[#E2D7C3] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="p-3.5 rounded-xl bg-[#EFE9DC] border border-[#CEBE9F] text-xs font-medium text-[#0E1F36] flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#8C6521] shrink-0" />
          <span>{t.payment.banner}</span>
        </div>

        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#0E1F36]">
            {t.payment.title}
          </h1>
          <p className="text-sm text-[#5D6A7B] mt-1">{t.payment.subtitle}</p>
        </div>

        <div className="flex items-center justify-between py-4 border-t border-b border-[#EFE9DC]">
          <span className="text-sm text-[#334254]">{t.details.total}</span>
          <span className="font-editorial text-3xl font-semibold text-[#0E1F36] tabular-nums">
            {formatMoney(totalUsd, currency, lang)}
          </span>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#334254]">{t.payment.method}</p>
          {methods.map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMethod(id)}
              className={`w-full min-h-[52px] px-4 rounded-xl border text-start flex items-center justify-between transition-colors ${
                method === id
                  ? 'border-[#0E1F36] bg-[#0E1F36]/5 text-[#0E1F36]'
                  : 'border-[#E2D7C3] text-[#334254] hover:border-[#CEBE9F]'
              }`}
            >
              <span className="inline-flex items-center gap-3 text-sm font-medium">
                <Icon className="h-4 w-4 text-[#8C6521]" />
                {t.payment.methods[id]}
              </span>
              <span
                className={`h-4 w-4 rounded-full border ${
                  method === id ? 'border-[#0E1F36] bg-[#0E1F36]' : 'border-[#CEBE9F]'
                }`}
              />
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs text-[#334254] mb-1">{t.payment.cardHolder}</label>
          <input
            readOnly
            value={guestName || 'Demo Visitor'}
            className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#E2D7C3] bg-[#F8F5EE] text-sm text-[#5D6A7B]"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            disabled={submitting}
            className="min-h-[48px] px-6 rounded-lg border border-[#CEBE9F] text-[#0E1F36] text-sm font-medium"
          >
            {t.payment.back}
          </button>
          <button
            type="button"
            onClick={() => onAuthorize(method)}
            disabled={submitting}
            className="flex-1 min-h-[48px] px-6 rounded-lg bg-[#0E1F36] text-white text-sm font-medium hover:bg-[#173050] disabled:opacity-60 transition-colors"
          >
            {submitting ? t.payment.processing : t.payment.authorize}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ConfirmationProps {
  lang: Language;
  booking: BookingRecord | null;
  onOpenPass: () => void;
  onGoJourney: () => void;
  onGoTransport: () => void;
}

export const ConfirmationScreen: React.FC<ConfirmationProps> = ({
  lang,
  booking,
  onOpenPass,
  onGoJourney,
  onGoTransport,
}) => {
  const t = getCopy(lang);

  if (!booking) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 animate-settle">
      <div className="bg-white border border-[#E2D7C3] rounded-2xl p-8 text-center space-y-6">
        <div className="h-14 w-14 rounded-full bg-[#1B5E3F]/10 text-[#1B5E3F] flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <div>
          <p className="text-xs font-medium text-[#8C6521]">{t.confirmation.kicker}</p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36] mt-2">
            {t.confirmation.title}
          </h1>
          <p className="text-sm text-[#334254] mt-3 max-w-lg mx-auto leading-relaxed">
            {t.confirmation.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-t border-b border-[#EFE9DC] text-start">
          <div>
            <p className="text-xs text-[#5D6A7B]">{t.confirmation.refLabel}</p>
            <p className="font-mono text-base font-semibold text-[#0E1F36] tabular-nums mt-0.5">
              {booking.referenceCode}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5D6A7B]">{t.confirmation.passLabel}</p>
            <p className="font-mono text-base font-semibold text-[#8C6521] tabular-nums mt-0.5">
              {booking.stayPassCode}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5D6A7B]">{t.confirmation.statusLabel}</p>
            <p className="text-sm font-semibold text-[#1B5E3F] mt-0.5">
              {t.status[booking.status]}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onOpenPass}
            className="flex-1 min-h-[48px] px-5 rounded-lg bg-[#0E1F36] text-white text-sm font-medium hover:bg-[#173050] transition-colors"
          >
            {t.confirmation.openPass}
          </button>
          <button
            onClick={onGoJourney}
            className="flex-1 min-h-[48px] px-5 rounded-lg border border-[#0E1F36] text-[#0E1F36] text-sm font-medium hover:bg-[#EFE9DC]/60 transition-colors"
          >
            {t.confirmation.goJourney}
          </button>
        </div>

        <button
          onClick={onGoTransport}
          className="text-sm font-medium text-[#8C6521] hover:text-[#0E1F36] underline underline-offset-4"
        >
          {t.confirmation.bookTransport}
        </button>
      </div>
    </div>
  );
};

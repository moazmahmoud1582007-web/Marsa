import React, { useState } from 'react';
import { Building2, Check, Copy, QrCode, ShieldCheck, X } from 'lucide-react';
import { BookingRecord, Language, PropertyRecord } from '../../types';
import { formatDateRange } from '../../lib/currency';

interface FallbackImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
}

export const FallbackImage: React.FC<FallbackImageProps> = ({
  src,
  alt,
  className = '',
  objectPosition = 'object-center',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0E1F36] via-[#173050] to-[#23436C] text-[#E2D7C3] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="h-8 w-8 opacity-75 mb-2" />
        <span className="text-xs px-3 text-center opacity-85">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${objectPosition} ${className}`}
    />
  );
};

export const BrandMark: React.FC<{ lang: Language; inverted?: boolean }> = ({ lang, inverted }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M4 17.5C7 15.8 9.5 15.8 12 17.5C14.5 15.8 17 15.8 20 17.5"
          stroke="#B89352"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M7 14L12 5.5L17 14"
          stroke={inverted ? '#FCFBF8' : '#0E1F36'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="1.4" fill="#B89352" />
      </svg>
      <span
        className={`text-xl font-semibold tracking-tight font-editorial ${
          inverted ? 'text-[#FCFBF8]' : 'text-[#0E1F36]'
        }`}
      >
        {lang === 'ar' ? 'مرسي' : 'Marsa'}
      </span>
    </span>
  );
};

export const StatusText: React.FC<{ status: string; label: string }> = ({ status, label }) => {
  const tone =
    status === 'confirmed' ||
    status === 'approved' ||
    status === 'resolved' ||
    status === 'completed' ||
    status === 'assigned' ||
    status === 'approved_replacement'
      ? 'text-[#1B5E3F]'
      : status === 'disrupted' ||
          status === 'cancelled' ||
          status === 'suspended' ||
          status === 'high' ||
          status === 'critical'
        ? 'text-[#9B2C2C]'
        : 'text-[#8C6521]';

  return <span className={`text-xs font-semibold ${tone}`}>{label}</span>;
};

interface DriverCardModalProps {
  open: boolean;
  onClose: () => void;
  property: PropertyRecord;
  meetupCode?: string;
  lang: Language;
}

export const DriverCardModal: React.FC<DriverCardModalProps> = ({
  open,
  onClose,
  property,
  meetupCode,
  lang,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${property.addressAr} — ${property.landmarkAr}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091526]/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2D7C3] overflow-hidden animate-settle">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0E1F36] text-[#FCFBF8]">
          <div>
            <p className="text-xs text-[#CFAF72]">
              {lang === 'ar' ? 'بطاقة إرشاد السائق' : 'Show Driver · Bilingual Address Card'}
            </p>
            <h3 className="text-lg font-semibold mt-0.5">{property.city}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div dir="rtl" className="text-right space-y-2 pb-5 border-b border-[#EFE9DC]">
            <p className="text-xs text-[#5D6A7B]">العنوان للسائق (بالعربية)</p>
            <p className="text-2xl font-bold text-[#0E1F36] leading-snug">{property.nameAr}</p>
            <p className="text-lg text-[#142233] leading-relaxed">{property.addressAr}</p>
            <p className="text-sm text-[#8C6521]">{property.landmarkAr}</p>
          </div>

          <div dir="ltr" className="space-y-1">
            <p className="text-xs text-[#5D6A7B]">English Reference</p>
            <p className="text-base font-semibold text-[#0E1F36]">{property.nameEn}</p>
            <p className="text-sm text-[#334254]">{property.addressEn}</p>
            <p className="text-xs text-[#5D6A7B]">{property.landmarkEn}</p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#EFE9DC] text-xs text-[#334254]">
            <span>
              {lang === 'ar' ? 'مكتب تنسيق مرسي' : 'Marsa Dispatch'}:{' '}
              <span className="font-mono tabular-nums font-medium">+20 2 2790 4400</span>
            </span>
            {meetupCode && (
              <span className="font-mono tabular-nums font-semibold text-[#0E1F36]">
                {meetupCode}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={copyAddress}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0E1F36] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#173050] transition-colors"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied
                ? lang === 'ar'
                  ? 'تم النسخ'
                  : 'Copied'
                : lang === 'ar'
                  ? 'نسخ العنوان العربي'
                  : 'Copy Arabic Address'}
            </button>
            <button
              onClick={onClose}
              className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#E2D7C3] text-[#0E1F36] text-sm font-medium hover:bg-[#F8F5EE] transition-colors"
            >
              {lang === 'ar' ? 'إغلاق' : 'Done'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface StayPassModalProps {
  open: boolean;
  onClose: () => void;
  booking: BookingRecord | null;
  property?: PropertyRecord;
  lang: Language;
  guestName: string;
}

export const StayPassModal: React.FC<StayPassModalProps> = ({
  open,
  onClose,
  booking,
  property,
  lang,
  guestName,
}) => {
  if (!open || !booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091526]/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#FCFBF8] border border-[#CEBE9F] overflow-hidden animate-settle">
        <div className="bg-[#0E1F36] text-[#FCFBF8] px-6 py-5 flex items-start justify-between">
          <div>
            <p className="text-xs text-[#CFAF72] inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              {lang === 'ar' ? 'بطاقة الإقامة الرقمية' : 'Digital Stay Pass'}
            </p>
            <h3 className="text-2xl font-editorial font-semibold mt-1">
              {lang === 'ar' ? booking.propertyNameAr : booking.propertyNameEn}
            </h3>
            <p className="text-xs text-[#E2D7C3] mt-1">
              {booking.city} · {formatDateRange(booking.checkIn, booking.checkOut, lang)}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E2D7C3]">
            <div className="space-y-1">
              <p className="text-xs text-[#5D6A7B]">
                {lang === 'ar' ? 'مرجع مرسي' : 'Marsa Reference'}
              </p>
              <p className="font-mono text-xl font-semibold text-[#0E1F36] tabular-nums">
                {booking.referenceCode}
              </p>
              <p className="text-xs text-[#5D6A7B] pt-2">
                {lang === 'ar' ? 'رمز الوصول' : 'Arrival Check-In Code'}
              </p>
              <p className="font-mono text-sm font-medium text-[#8C6521] tabular-nums">
                {booking.stayPassCode}
              </p>
            </div>
            <div className="h-28 w-28 rounded-xl bg-white border border-[#E2D7C3] flex flex-col items-center justify-center shrink-0">
              <QrCode className="h-16 w-16 text-[#0E1F36]" strokeWidth={1.5} />
              <span className="font-mono text-[10px] text-[#5D6A7B] mt-1">
                {booking.stayPassCode.slice(-3)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#5D6A7B]">{lang === 'ar' ? 'الضيف' : 'Guest'}</p>
              <p className="font-medium text-[#142233] mt-0.5">{guestName}</p>
            </div>
            <div>
              <p className="text-xs text-[#5D6A7B]">{lang === 'ar' ? 'عدد الضيوف' : 'Guests'}</p>
              <p className="font-medium text-[#142233] tabular-nums mt-0.5">{booking.guests}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-[#5D6A7B]">
                {lang === 'ar' ? 'حماية الخصوصية للشريك' : 'Partner Privacy Shield'}
              </p>
              <p className="text-xs text-[#334254] mt-0.5 leading-relaxed">
                {lang === 'ar'
                  ? 'يعرض هذا التصريح صلاحية الدخول فقط دون كشف هاتفك أو بريدك الإلكتروني أو بيانات بطاقتك لمقدم السكن.'
                  : 'Reception verifies only this Marsa voucher code and dates. Your phone, email, and payment details remain private with Marsa.'}
              </p>
            </div>
            {property && (
              <div className="col-span-2 pt-3 border-t border-[#EFE9DC]">
                <p className="text-xs text-[#5D6A7B]">
                  {lang === 'ar' ? 'العنوان بالعربية' : 'Street Address (Arabic)'}
                </p>
                <p dir="rtl" className="text-sm font-medium text-[#0E1F36] mt-1 text-right">
                  {property.addressAr}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 pt-1 no-print">
            <button
              onClick={() => window.print()}
              className="flex-1 min-h-[44px] rounded-lg border border-[#0E1F36] text-[#0E1F36] text-sm font-medium hover:bg-[#EFE9DC]/60 transition-colors"
            >
              {lang === 'ar' ? 'طباعة / حفظ PDF' : 'Print / Save PDF'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 min-h-[44px] rounded-lg bg-[#0E1F36] text-white text-sm font-medium hover:bg-[#173050] transition-colors"
            >
              {lang === 'ar' ? 'إغلاق' : 'Close Pass'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F5EE] p-6">
          <div className="max-w-md w-full bg-white border border-[#E2D7C3] rounded-2xl p-6 space-y-3 text-center">
            <h2 className="text-xl font-editorial font-semibold text-[#0E1F36]">
              Something interrupted this view
            </h2>
            <p className="text-sm text-[#5D6A7B]">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E1F36] text-white text-sm font-medium"
            >
              Reload application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

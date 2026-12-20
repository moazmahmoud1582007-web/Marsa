import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  Car,
  Check,
  MessageSquare,
  QrCode,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  AppRole,
  BookingRecord,
  Currency,
  FeedbackRecord,
  IncidentCategory,
  Language,
  NotificationRecord,
  PropertyRecord,
  ProviderAdapter,
  SupportMessageRecord,
  TransportRequestRecord,
  TransportType,
  UserProfileData,
  VehicleTier,
} from '../../types';
import { IMAGES } from '../../data/catalog';
import { getCopy } from '../../data/translations';
import { formatDateRange, formatDateTime, formatMoney, getTodayPlus } from '../../lib/currency';
import { DriverCardModal, FallbackImage, StatusText } from '../ui/Primitives';
import { MarsaEssentialsHub } from '../MarsaEssentials';

interface JourneyProps {
  lang: Language;
  currency: Currency;
  visitorType: 'international' | 'egyptian';
  visitPurpose: 'tourism' | 'medical' | 'education' | 'business' | 'government' | 'family' | 'other';
  bookings: BookingRecord[];
  properties: PropertyRecord[];
  transports: TransportRequestRecord[];
  messages: SupportMessageRecord[];
  onOpenPass: (booking: BookingRecord) => void;
  onRequestExtension: (bookingId: string, newCheckOut: string) => void;
  onReportDisruption: (booking: BookingRecord, category: IncidentCategory, summary: string) => void;
  onGoSupport: () => void;
  onGoTransport: () => void;
  onGoSearch: () => void;
}

export const MyJourneyScreen: React.FC<JourneyProps> = ({
  lang,
  currency,
  visitorType,
  visitPurpose,
  bookings,
  properties,
  transports,
  messages,
  onOpenPass,
  onRequestExtension,
  onReportDisruption,
  onGoSupport,
  onGoTransport,
  onGoSearch,
}) => {
  const t = getCopy(lang);
  const [driverProp, setDriverProp] = useState<PropertyRecord | null>(null);
  const [extOpen, setExtOpen] = useState(false);
  const [extDate, setExtDate] = useState(getTodayPlus(10));
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueCat, setIssueCat] = useState<IncidentCategory>('room_unavailable');
  const [issueSummary, setIssueSummary] = useState('');

  const activeBooking =
    bookings.find((b) => b.status !== 'completed' && b.status !== 'cancelled') || bookings[0];
  const property = activeBooking
    ? properties.find((p) => p.id === activeBooking.propertyId) || properties[0]
    : undefined;
  const linkedTransport = activeBooking
    ? transports.find((tr) => tr.bookingId === activeBooking.id) || transports[0]
    : transports[0];

  if (!activeBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center animate-settle">
        <div className="bg-white border border-[#E2D7C3] rounded-2xl p-10 space-y-4">
          <h1 className="font-editorial text-3xl font-semibold text-[#0E1F36]">
            {t.journey.noBookings}
          </h1>
          <p className="text-sm text-[#5D6A7B]">{t.journey.noBookingsDesc}</p>
          <button
            onClick={onGoSearch}
            className="min-h-[48px] px-6 py-3 rounded-lg bg-[#0E1F36] text-white text-sm font-medium"
          >
            {t.journey.startPlan}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 animate-settle space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2D7C3]">
        <div>
          <p className="text-xs text-[#8C6521] font-medium mb-1">
            {activeBooking.referenceCode} · <StatusText status={activeBooking.status} label={t.status[activeBooking.status]} />
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0E1F36]">
            {t.journey.title}
          </h1>
          <p className="text-sm text-[#5D6A7B] mt-1">{t.journey.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => onOpenPass(activeBooking)}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0E1F36] text-white text-xs font-medium inline-flex items-center gap-2 hover:bg-[#173050]"
          >
            <QrCode className="h-4 w-4" />
            <span>{t.journey.stayPass}</span>
          </button>
          {property && (
            <button
              onClick={() => setDriverProp(property)}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#CEBE9F] text-[#0E1F36] text-xs font-medium hover:bg-[#EFE9DC]/60"
            >
              {t.journey.driverCard}
            </button>
          )}
        </div>
      </div>

      {/* Main Active Reservation Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E2D7C3] rounded-2xl overflow-hidden flex flex-col sm:flex-row">
          <div className="sm:w-52 h-44 sm:h-auto shrink-0 bg-[#EFE9DC]">
            {property && (
              <FallbackImage
                src={property.imageUrl}
                alt={lang === 'ar' ? activeBooking.propertyNameAr : activeBooking.propertyNameEn}
                objectPosition={
                  property.id === 'prop-new-cairo-meridian' ? 'object-left-top' : 'object-center'
                }
              />
            )}
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs text-[#5D6A7B]">
                {activeBooking.city} · {formatDateRange(activeBooking.checkIn, activeBooking.checkOut, lang)}
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[#0E1F36]">
                {lang === 'ar' ? activeBooking.propertyNameAr : activeBooking.propertyNameEn}
              </h2>
              <p className="text-xs text-[#334254] tabular-nums">
                {activeBooking.nights} {lang === 'ar' ? 'ليالٍ' : 'nights'} · {activeBooking.guests}{' '}
                {lang === 'ar' ? 'ضيوف' : 'guests'} ·{' '}
                {formatMoney(activeBooking.totalUsd, currency, lang)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EFE9DC]">
              <button
                onClick={() => {
                  setExtDate(activeBooking.checkOut);
                  setExtOpen((v) => !v);
                  setIssueOpen(false);
                }}
                className="min-h-[38px] px-3.5 rounded-lg border border-[#CEBE9F] text-xs font-medium text-[#0E1F36] hover:bg-[#EFE9DC]/50"
              >
                {t.journey.requestExt}
              </button>
              <button
                onClick={() => {
                  setIssueOpen((v) => !v);
                  setExtOpen(false);
                }}
                className="min-h-[38px] px-3.5 rounded-lg border border-[#9B2C2C]/35 text-xs font-medium text-[#9B2C2C] hover:bg-[#9B2C2C]/5"
              >
                {t.journey.reportIssue}
              </button>
            </div>
          </div>
        </div>

        {/* Transport & Support snapshot */}
        <div className="lg:col-span-5 bg-[#0E1F36] text-[#FCFBF8] rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <p className="text-xs text-[#CFAF72]">
              {lang === 'ar' ? 'تنسيق الوصول والمطار' : 'Arrival Coordination'}
            </p>
            {linkedTransport ? (
              <>
                <h3 className="text-lg font-semibold">{linkedTransport.pickupLocation}</h3>
                <p className="text-xs text-[#E2D7C3] leading-relaxed tabular-nums">
                  {formatDateTime(linkedTransport.pickupDateTime, lang)}
                  {linkedTransport.flightNumber ? ` · Flight ${linkedTransport.flightNumber}` : ''}
                </p>
                <p className="text-xs text-[#CFAF72] font-mono tabular-nums">
                  {lang === 'ar' ? 'رمز اللقاء' : 'Meetup code'}: {linkedTransport.meetupCode}
                </p>
              </>
            ) : (
              <p className="text-sm text-[#E2D7C3]">
                {lang === 'ar'
                  ? 'لم تضف خدمة توصيل المطار بعد.'
                  : 'No airport pickup scheduled yet for this stay.'}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-white/15">
            <button
              onClick={onGoTransport}
              className="flex-1 min-h-[40px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors"
            >
              {t.navTransport}
            </button>
            <button
              onClick={onGoSupport}
              className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#B89352] hover:bg-[#9A773B] text-white text-xs font-medium transition-colors"
            >
              {t.journey.supportQuick}
            </button>
          </div>
        </div>
      </div>

      {/* Inline Extension Request Form */}
      {extOpen && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onRequestExtension(activeBooking.id, extDate);
            setExtOpen(false);
          }}
          className="bg-white border border-[#CEBE9F] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-end gap-4"
        >
          <div className="flex-1">
            <label className="block text-xs font-medium text-[#334254] mb-1">
              {lang === 'ar' ? 'تاريخ المغادرة الجديد المطلوب' : 'Requested new departure date'}
            </label>
            <input
              type="date"
              min={activeBooking.checkOut}
              value={extDate}
              onChange={(e) => setExtDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] text-sm tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-6 rounded-lg bg-[#0E1F36] text-white text-sm font-medium"
          >
            {lang === 'ar' ? 'إرسال طلب التمديد' : 'Send Extension Request'}
          </button>
        </form>
      )}

      {/* Inline Report Disruption Form (feeds Visitor Backup Network) */}
      {issueOpen && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!issueSummary.trim()) return;
            onReportDisruption(activeBooking, issueCat, issueSummary.trim());
            setIssueSummary('');
            setIssueOpen(false);
          }}
          className="bg-white border border-[#9B2C2C]/35 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-start gap-2.5 text-sm text-[#0E1F36]">
            <AlertTriangle className="h-5 w-5 text-[#9B2C2C] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                {lang === 'ar' ? 'تفعيل بلاغ لشبكة البدائل' : 'Log Disruption to Visitor Backup Network'}
              </p>
              <p className="text-xs text-[#5D6A7B] mt-0.5">{t.incidents.policyNote}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select
              value={issueCat}
              onChange={(e) => setIssueCat(e.target.value as IncidentCategory)}
              className="min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] text-sm bg-[#FCFBF8]"
            >
              <option value="room_unavailable">
                {lang === 'ar' ? 'الغرفة غير متوفرة' : 'Room unavailable'}
              </option>
              <option value="accommodation_cancelled">
                {lang === 'ar' ? 'إلغاء الحجز من الشريك' : 'Accommodation cancelled'}
              </option>
              <option value="transport_delay">
                {lang === 'ar' ? 'تأخير النقل' : 'Transportation delay'}
              </option>
              <option value="provider_issue">
                {lang === 'ar' ? 'مشكلة في الخدمة' : 'Service provider issue'}
              </option>
            </select>
            <input
              required
              value={issueSummary}
              onChange={(e) => setIssueSummary(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'اشرح المشكلة بإيجاز ليراجعها فريقنا...'
                  : 'Briefly describe the disruption...'
              }
              className="sm:col-span-2 min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-lg bg-[#9B2C2C] text-white text-sm font-medium"
            >
              {t.incidents.registerBtn}
            </button>
          </div>
        </form>
      )}

      {/* Unified Stay Timeline */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-[#0E1F36]">{t.journey.timelineTitle}</h2>
        <div className="bg-white border border-[#E2D7C3] rounded-2xl divide-y divide-[#EFE9DC]">
          <div className="p-5 flex items-start gap-4">
            <CalendarClock className="h-5 w-5 text-[#8C6521] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#0E1F36]">
                {lang === 'ar' ? 'الوصول وتسجيل الدخول' : 'Check-in window'}
              </p>
              <p className="text-xs text-[#5D6A7B] mt-0.5 tabular-nums">
                {activeBooking.checkIn} · {lang === 'ar' ? activeBooking.propertyNameAr : activeBooking.propertyNameEn}
              </p>
            </div>
          </div>
          {linkedTransport && (
            <div className="p-5 flex items-start gap-4">
              <Car className="h-5 w-5 text-[#0E1F36] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#0E1F36]">
                  {t.transport.types[linkedTransport.type]} · {linkedTransport.pickupLocation}
                </p>
                <p className="text-xs text-[#5D6A7B] mt-0.5">
                  {t.transport.adapters[linkedTransport.providerAdapter]} ·{' '}
                  <StatusText status={linkedTransport.status} label={t.status[linkedTransport.status]} />
                </p>
              </div>
            </div>
          )}
          <div className="p-5 flex items-start gap-4">
            <MessageSquare className="h-5 w-5 text-[#1B5E3F] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#0E1F36]">
                {lang === 'ar' ? 'آخر تحديث من مكتب مرسي' : 'Latest Marsa Desk message'}
              </p>
              <p className="text-xs text-[#5D6A7B] mt-0.5">
                {messages[messages.length - 1]?.body ||
                  (lang === 'ar' ? 'لا توجد رسائل بعد.' : 'No messages yet.')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Unique Marsa Visitor Conveniences Hub */}
      <MarsaEssentialsHub
        lang={lang}
        currency={currency}
        visitorType={visitorType}
        visitPurpose={visitPurpose}
        activeBooking={activeBooking}
      />

      {driverProp && (
        <DriverCardModal
          open={!!driverProp}
          onClose={() => setDriverProp(null)}
          property={driverProp}
          meetupCode={linkedTransport?.meetupCode}
          lang={lang}
        />
      )}
    </div>
  );
};

interface TransportProps {
  lang: Language;
  currency: Currency;
  transports: TransportRequestRecord[];
  properties: PropertyRecord[];
  activeBookingId?: string;
  onCreateTransport: (req: Omit<TransportRequestRecord, 'id' | 'userId' | 'status' | 'meetupCode' | 'createdAt' | 'updatedAt'>) => void;
}

export const TransportScreen: React.FC<TransportProps> = ({
  lang,
  currency,
  transports,
  properties,
  activeBookingId,
  onCreateTransport,
}) => {
  const t = getCopy(lang);
  const [type, setType] = useState<TransportType>('airport_pickup');
  const [pickup, setPickup] = useState('Cairo International Airport (Terminal 3)');
  const [dropoff, setDropoff] = useState(
    lang === 'ar' ? properties[0]?.nameAr || '' : properties[0]?.nameEn || ''
  );
  const [when, setWhen] = useState(`${getTodayPlus(2)}T14:00`);
  const [flight, setFlight] = useState('');
  const [passengers, setPassengers] = useState(2);
  const [vehicleTier, setVehicleTier] = useState<VehicleTier>('executive_sedan');
  const [adapter, setAdapter] = useState<ProviderAdapter>('qafila_fleet');
  const [driverOpen, setDriverOpen] = useState(false);

  const fareMap: Record<VehicleTier, number> = {
    executive_sedan: 48,
    family_van: 62,
    accessible_van: 55,
    business_suv: 78,
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateTransport({
      bookingId: activeBookingId,
      type,
      pickupLocation: pickup,
      dropoffLocation: dropoff,
      dropoffAddressAr: properties[0]?.addressAr,
      pickupDateTime: when,
      flightNumber: flight || undefined,
      passengers,
      vehicleTier,
      providerAdapter: adapter,
      fareUsd: fareMap[vehicleTier],
    });
    setFlight('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 animate-settle space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-center space-y-3">
          <p className="text-xs font-medium text-[#8C6521]">
            {lang === 'ar' ? 'بنية قابلة للربط البرمجي' : 'Modular Partner Dispatch'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0E1F36]">
            {t.transport.title}
          </h1>
          <p className="text-sm text-[#334254] leading-relaxed">{t.transport.subtitle}</p>
        </div>
        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#E2D7C3] h-56 lg:h-64">
          <FallbackImage
            src={IMAGES.executiveTransport}
            alt={lang === 'ar' ? 'سيارة تنفيذية خاصة في القاهرة' : 'Private executive sedan outside a Cairo hotel'}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white border border-[#E2D7C3] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-[#0E1F36]">{t.transport.newRequest}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#334254] mb-1">{t.transport.type}</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as TransportType)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm"
              >
                {(['airport_pickup', 'airport_to_stay', 'scheduled_ride', 'medical_shuttle'] as TransportType[]).map(
                  (tp) => (
                    <option key={tp} value={tp}>
                      {t.transport.types[tp]}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#334254] mb-1">{t.transport.vehicle}</label>
              <select
                value={vehicleTier}
                onChange={(e) => setVehicleTier(e.target.value as VehicleTier)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm"
              >
                {(['executive_sedan', 'family_van', 'accessible_van', 'business_suv'] as VehicleTier[]).map(
                  (vt) => (
                    <option key={vt} value={vt}>
                      {t.transport.vehicles[vt]} ({formatMoney(fareMap[vt], currency, lang)})
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#334254] mb-1">{t.transport.pickup}</label>
            <input
              required
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-[#334254] mb-1">{t.transport.dropoff}</label>
            <input
              required
              value={dropoff}
              onChange={(e) => setDropoff(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#334254] mb-1">{t.transport.when}</label>
              <input
                type="datetime-local"
                value={when}
                onChange={(e) => setWhen(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#334254] mb-1">{t.transport.passengers}</label>
              <input
                type="number"
                min={1}
                max={12}
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value) || 1)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#334254] mb-1">{t.transport.flight}</label>
              <input
                value={flight}
                onChange={(e) => setFlight(e.target.value)}
                placeholder="MS 778"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-[#334254] mb-1">{t.transport.adapter}</label>
              <select
                value={adapter}
                onChange={(e) => setAdapter(e.target.value as ProviderAdapter)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] bg-[#FCFBF8] text-xs"
              >
                {(['qafila_fleet', 'indrive_api_ready', 'careem_partner_slot'] as ProviderAdapter[]).map(
                  (ad) => (
                    <option key={ad} value={ad}>
                      {t.transport.adapters[ad]}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-lg bg-[#0E1F36] text-white text-sm font-medium hover:bg-[#173050]"
          >
            {t.transport.submit} · {formatMoney(fareMap[vehicleTier], currency, lang)}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-4">
          {transports.length === 0 ? (
            <div className="bg-white border border-[#E2D7C3] rounded-2xl p-8 text-center text-sm text-[#5D6A7B]">
              {t.transport.empty}
            </div>
          ) : (
            transports.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#E2D7C3] rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#5D6A7B]">
                      {t.transport.types[item.type]} · {t.transport.vehicles[item.vehicleTier]}
                    </p>
                    <h3 className="text-base font-semibold text-[#0E1F36] mt-0.5">
                      {item.pickupLocation}
                    </h3>
                    <p className="text-xs text-[#334254]">→ {item.dropoffLocation}</p>
                  </div>
                  <StatusText status={item.status} label={t.status[item.status]} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#EFE9DC] text-xs text-[#5D6A7B]">
                  <span className="font-mono tabular-nums">
                    {item.meetupCode} · {formatDateTime(item.pickupDateTime, lang)}
                  </span>
                  <span className="font-mono font-semibold text-[#0E1F36] tabular-nums">
                    {formatMoney(item.fareUsd, currency, lang)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#8C6521]">
                    {t.transport.adapters[item.providerAdapter]}
                  </span>
                  <button
                    onClick={() => setDriverOpen(true)}
                    className="font-medium text-[#0E1F36] underline underline-offset-4"
                  >
                    {t.transport.driverCard}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {properties[0] && (
        <DriverCardModal
          open={driverOpen}
          onClose={() => setDriverOpen(false)}
          property={properties[0]}
          meetupCode={transports[0]?.meetupCode}
          lang={lang}
        />
      )}
    </div>
  );
};

interface SupportProps {
  lang: Language;
  messages: SupportMessageRecord[];
  activeBookingRef?: string;
  onSendMessage: (subject: string, body: string, isEmergency: boolean) => void;
}

export const SupportScreen: React.FC<SupportProps> = ({
  lang,
  messages,
  activeBookingRef,
  onSendMessage,
}) => {
  const t = getCopy(lang);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    onSendMessage(subject.trim() || (isEmergency ? 'Emergency Request' : 'General Inquiry'), body.trim(), isEmergency);
    setSubject('');
    setBody('');
    setIsEmergency(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 animate-settle space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8C6521] mb-1">
            {lang === 'ar' ? 'نقطة تواصل واحدة فقط' : 'Marsa Single-Desk Support'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
            {t.support.title}
          </h1>
          <p className="text-sm text-[#5D6A7B] mt-1">{t.support.subtitle}</p>
        </div>
        {activeBookingRef && (
          <span className="font-mono text-xs text-[#334254] tabular-nums">
            {activeBookingRef}
          </span>
        )}
      </div>

      <div className="bg-white border border-[#E2D7C3] rounded-2xl overflow-hidden">
        <div className="p-6 space-y-4 max-h-[380px] overflow-y-auto bg-[#FCFBF8]">
          {messages.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="font-medium text-[#0E1F36]">{t.support.empty}</p>
              <p className="text-xs text-[#5D6A7B]">{t.support.emptyDesc}</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isCust = msg.senderRole === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCust ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm space-y-1 ${
                      msg.isEmergency
                        ? 'bg-[#9B2C2C] text-white'
                        : isCust
                          ? 'bg-[#0E1F36] text-white'
                          : 'bg-[#EFE9DC] text-[#142233]'
                    }`}
                  >
                    <p
                      className={`text-[11px] font-medium ${
                        isCust || msg.isEmergency ? 'text-white/80' : 'text-[#8C6521]'
                      }`}
                    >
                      {msg.senderName}
                      {msg.subject ? ` · ${msg.subject}` : ''}
                      {msg.isEmergency ? ' · Urgent' : ''}
                    </p>
                    <p className="leading-relaxed">{msg.body}</p>
                  </div>
                  <span className="text-[10px] text-[#5D6A7B] mt-1 px-1 tabular-nums">
                    {formatDateTime(msg.createdAt, lang)}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-5 border-t border-[#E2D7C3] space-y-3 bg-white">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t.support.subject}
            className="w-full min-h-[40px] px-3.5 rounded-lg border border-[#E2D7C3] text-sm"
          />
          <textarea
            rows={2}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t.support.placeholder}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#CEBE9F] text-sm"
          />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#9B2C2C] cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={isEmergency}
                onChange={(e) => setIsEmergency(e.target.checked)}
                className="accent-[#9B2C2C]"
              />
              <span>{t.support.emergencyToggle}</span>
            </label>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-lg bg-[#0E1F36] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#173050]"
            >
              <Send className="h-4 w-4" />
              <span>{t.support.send}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const NotificationsScreen: React.FC<{
  lang: Language;
  notifications: NotificationRecord[];
  onMarkAllRead: () => void;
}> = ({ lang, notifications, onMarkAllRead }) => {
  const t = getCopy(lang);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 animate-settle space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#E2D7C3]">
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
          {t.notifications.title}
        </h1>
        {notifications.some((n) => !n.read) && (
          <button
            onClick={onMarkAllRead}
            className="text-xs font-medium text-[#8C6521] hover:text-[#0E1F36] underline underline-offset-4"
          >
            {t.notifications.markAllRead}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white border border-[#E2D7C3] rounded-2xl p-10 text-center text-sm text-[#5D6A7B]">
          {t.notifications.empty}
        </div>
      ) : (
        <div className="bg-white border border-[#E2D7C3] rounded-2xl divide-y divide-[#EFE9DC]">
          {notifications.map((n) => (
            <div key={n.id} className="p-5 flex items-start gap-3">
              <Bell
                className={`h-4 w-4 shrink-0 mt-1 ${n.read ? 'text-[#5D6A7B]' : 'text-[#8C6521]'}`}
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#0E1F36]">
                    {lang === 'ar' ? n.titleAr : n.titleEn}
                  </p>
                  <span className="text-[11px] text-[#5D6A7B] tabular-nums">
                    {formatDateTime(n.createdAt, lang)}
                  </span>
                </div>
                <p className="text-xs text-[#334254] leading-relaxed">
                  {lang === 'ar' ? n.bodyAr : n.bodyEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface ProfileProps {
  lang: Language;
  currency: Currency;
  role: AppRole;
  userSignedIn: boolean;
  authEmail?: string | null;
  profile: UserProfileData;
  onUpdateProfile: (p: Partial<UserProfileData>) => void;
  onSaveProfile: () => void;
  onSetLang: (l: Language) => void;
  onSetCurrency: (c: Currency) => void;
  onSetRole: (r: AppRole) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const ProfileScreen: React.FC<ProfileProps> = ({
  lang,
  currency,
  role,
  userSignedIn,
  authEmail,
  profile,
  onUpdateProfile,
  onSaveProfile,
  onSetLang,
  onSetCurrency,
  onSetRole,
  onSignIn,
  onSignOut,
}) => {
  const t = getCopy(lang);
  const [savedFlag, setSavedFlag] = useState(false);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 animate-settle space-y-6">
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
          {t.profile.title}
        </h1>
        <p className="text-sm text-[#5D6A7B] mt-1">{t.profile.subtitle}</p>
      </div>

      {/* Cloud Auth & Role Preview Switcher */}
      <div className="bg-[#0E1F36] text-[#FCFBF8] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold">{t.profile.authCardTitle}</h2>
            <p className="text-xs text-[#E2D7C3]">
              {userSignedIn ? `${t.profile.authSignedIn} (${authEmail})` : t.profile.authSignedOut}
            </p>
          </div>
          {userSignedIn ? (
            <button
              onClick={onSignOut}
              className="min-h-[42px] px-5 rounded-lg border border-white/25 text-xs font-medium hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              {t.signOut}
            </button>
          ) : (
            <button
              onClick={onSignIn}
              className="min-h-[42px] px-5 rounded-lg bg-[#B89352] hover:bg-[#9A773B] text-white text-xs font-medium whitespace-nowrap shrink-0"
            >
              {t.signIn} with Google
            </button>
          )}
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-[#CFAF72]">{t.roleLabel} (MVP Demo Preview)</span>
          <div className="flex items-center gap-1 p-1 bg-white/10 rounded-lg">
            {(['customer', 'employee', 'admin', 'partner'] as AppRole[]).map((r) => (
              <button
                key={r}
                onClick={() => onSetRole(r)}
                className={`min-h-[34px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  role === r ? 'bg-white text-[#0E1F36]' : 'text-[#E2D7C3] hover:text-white'
                }`}
              >
                {t.roles[r]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveProfile();
          setSavedFlag(true);
          setTimeout(() => setSavedFlag(false), 2000);
        }}
        className="bg-white border border-[#E2D7C3] rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#334254] mb-1">{t.bookingReq.fullName}</label>
            <input
              value={profile.displayName}
              onChange={(e) => onUpdateProfile({ displayName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#334254] mb-1">{t.bookingReq.phone}</label>
            <input
              value={profile.phone}
              onChange={(e) => onUpdateProfile({ phone: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[#334254] mb-1">{t.profile.language}</label>
            <select
              value={lang}
              onChange={(e) => onSetLang(e.target.value as Language)}
              className="w-full min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] text-sm bg-[#FCFBF8]"
            >
              <option value="en">English (LTR)</option>
              <option value="ar">العربية (RTL)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#334254] mb-1">{t.profile.currency}</label>
            <select
              value={currency}
              onChange={(e) => onSetCurrency(e.target.value as Currency)}
              className="w-full min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] text-sm bg-[#FCFBF8]"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="EGP">EGP (ج.م)</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFE9DC] space-y-2">
          <p className="text-sm font-semibold text-[#0E1F36] inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#1B5E3F]" />
            {t.profile.privacyTitle}
          </p>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.privacyShareMinimal}
              onChange={(e) => onUpdateProfile({ privacyShareMinimal: e.target.checked })}
              className="mt-1 accent-[#0E1F36]"
            />
            <span className="text-xs text-[#334254] leading-relaxed">
              {t.profile.privacyExplain}
            </span>
          </label>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="min-h-[44px] px-6 rounded-lg bg-[#0E1F36] text-white text-sm font-medium hover:bg-[#173050]"
          >
            {t.profile.save}
          </button>
          {savedFlag && (
            <span className="text-xs text-[#1B5E3F] font-medium inline-flex items-center gap-1">
              <Check className="h-4 w-4" />
              {t.profile.saved}
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

export const BookingHistoryScreen: React.FC<{
  lang: Language;
  currency: Currency;
  bookings: BookingRecord[];
  feedback: FeedbackRecord[];
  onSubmitFeedback: (bookingId: string, rating: number, comment: string) => void;
  onOpenPass: (b: BookingRecord) => void;
}> = ({ lang, currency, bookings, onSubmitFeedback, onOpenPass }) => {
  const t = getCopy(lang);
  const [selectedId, setSelectedId] = useState<string>('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [done, setDone] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 animate-settle space-y-8">
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
          {t.history.title}
        </h1>
        <p className="text-sm text-[#5D6A7B] mt-1">{t.history.subtitle}</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white border border-[#E2D7C3] rounded-2xl p-10 text-center text-sm text-[#5D6A7B]">
          {t.history.empty}
        </div>
      ) : (
        <div className="bg-white border border-[#E2D7C3] rounded-2xl divide-y divide-[#EFE9DC]">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#5D6A7B] tabular-nums">
                  {b.referenceCode} · {b.city} · {formatDateRange(b.checkIn, b.checkOut, lang)}
                </p>
                <h3 className="text-base font-semibold text-[#0E1F36]">
                  {lang === 'ar' ? b.propertyNameAr : b.propertyNameEn}
                </h3>
                <StatusText status={b.status} label={t.status[b.status]} />
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono text-sm font-semibold text-[#0E1F36] tabular-nums">
                  {formatMoney(b.totalUsd, currency, lang)}
                </span>
                <button
                  onClick={() => onOpenPass(b)}
                  className="text-xs font-medium text-[#0E1F36] underline underline-offset-4 whitespace-nowrap"
                >
                  {t.journey.stayPass}
                </button>
                <button
                  onClick={() => {
                    setSelectedId(b.id);
                    setDone(false);
                  }}
                  className="text-xs font-medium text-[#8C6521] hover:text-[#0E1F36] whitespace-nowrap"
                >
                  {t.history.leaveFeedback}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedId && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitFeedback(selectedId, rating, comment);
            setComment('');
            setDone(true);
            setSelectedId('');
          }}
          className="bg-white border border-[#CEBE9F] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setRating(s)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <Star
                  className={`h-5 w-5 ${
                    s <= rating ? 'text-[#B89352] fill-[#B89352]' : 'text-[#CEBE9F]'
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={lang === 'ar' ? 'شاركنا رأيك في تنظيم مرسي...' : 'Share your experience with Marsa...'}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#CEBE9F] text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-lg bg-[#0E1F36] text-white text-sm font-medium"
          >
            {t.history.leaveFeedback}
          </button>
        </form>
      )}

      {done && (
        <p className="text-sm text-[#1B5E3F] font-medium">{t.history.feedbackThanks}</p>
      )}
    </div>
  );
};

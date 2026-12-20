import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Check, Lock, Plus, ShieldCheck, Star } from 'lucide-react';
import {
  AppRole,
  BookingRecord,
  BookingStatus,
  Currency,
  FeedbackRecord,
  IncidentRecord,
  Language,
  PartnerDispatchRecord,
  PartnerRecord,
  PropertyRecord,
} from '../../types';
import { REVENUE_CHART_DATA } from '../../data/catalog';
import { getCopy } from '../../data/translations';
import { formatMoney } from '../../lib/currency';
import { StatusText } from '../ui/Primitives';

interface AdminProps {
  lang: Language;
  currency: Currency;
  role: AppRole;
  bookings: BookingRecord[];
  properties: PropertyRecord[];
  incidents: IncidentRecord[];
  feedback: FeedbackRecord[];
  canSyncCloud: boolean;
  onSyncCloud: () => void;
  onUpdateBookingStatus: (id: string, status: BookingStatus) => void;
  onUpdatePropertyPricing: (id: string, nightlyRateUsd: number, available: boolean) => void;
  onOpenIncidents: () => void;
  onOpenPartners: () => void;
}

export const AdminDashboardScreen: React.FC<AdminProps> = ({
  lang,
  currency,
  role,
  bookings,
  properties,
  incidents,
  feedback,
  canSyncCloud,
  onSyncCloud,
  onUpdateBookingStatus,
  onUpdatePropertyPricing,
  onOpenIncidents,
  onOpenPartners,
}) => {
  const t = getCopy(lang);
  const [tab, setTab] = useState<'overview' | 'pricing' | 'feedback'>('overview');

  if (role === 'partner') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 animate-settle">
        <div className="bg-white border border-[#E2D7C3] rounded-2xl p-8 space-y-3 text-center">
          <Lock className="h-7 w-7 text-[#8C6521] mx-auto" />
          <h2 className="font-editorial text-2xl font-semibold text-[#0E1F36]">
            {lang === 'ar' ? 'وصول محدود للشركاء' : 'Restricted Partner Boundary'}
          </h2>
          <p className="text-sm text-[#5D6A7B]">
            {lang === 'ar'
              ? 'لا يمكن للشركاء الاطلاع على إيرادات الشركة أو بيانات العملاء الشخصية. يمكنك فتح شاشة أوامر التنفيذ المجهّلة فقط.'
              : 'Service partners cannot view company revenue analytics or private customer records. Open Partner Dispatches to view anonymized fulfillment sheets.'}
          </p>
          <button
            onClick={onOpenPartners}
            className="min-h-[44px] px-5 rounded-lg bg-[#0E1F36] text-white text-sm font-medium"
          >
            {lang === 'ar' ? 'عرض أوامر التنفيذ' : 'View Partner Dispatches'}
          </button>
        </div>
      </div>
    );
  }

  const grossUsd = bookings.reduce((s, b) => s + (b.status !== 'cancelled' ? b.totalUsd : 0), 0);
  const estMarginUsd = Math.round(grossUsd * 0.21);
  const activeIncidents = incidents.filter((i) => i.status !== 'resolved').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 animate-settle space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#E2D7C3]">
        <div>
          <p className="text-xs font-medium text-[#8C6521] mb-1">
            {t.roles[role]} · {lang === 'ar' ? 'صلاحية مخوّلة' : 'Authorized Operations'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
            {t.admin.title}
          </h1>
          <p className="text-sm text-[#5D6A7B] mt-1">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onOpenPartners}
            className="min-h-[40px] px-4 rounded-lg border border-[#CEBE9F] text-xs font-medium text-[#0E1F36] hover:bg-[#EFE9DC]/60"
          >
            {t.partners.title}
          </button>
          <button
            onClick={onOpenIncidents}
            className="min-h-[40px] px-4 rounded-lg bg-[#0E1F36] text-white text-xs font-medium hover:bg-[#173050]"
          >
            {t.incidents.title} ({activeIncidents})
          </button>
          {canSyncCloud && (
            <button
              onClick={onSyncCloud}
              className="min-h-[40px] px-4 rounded-lg border border-[#1B5E3F] text-xs font-medium text-[#1B5E3F] hover:bg-[#1B5E3F]/5"
            >
              {t.admin.seedBtn}
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E2D7C3] rounded-xl p-5">
          <p className="text-xs text-[#5D6A7B]">{t.admin.kpiRevenue}</p>
          <p className="font-mono text-2xl font-semibold text-[#0E1F36] tabular-nums mt-1">
            {formatMoney(grossUsd + 149600, currency, lang)}
          </p>
        </div>
        <div className="bg-white border border-[#E2D7C3] rounded-xl p-5">
          <p className="text-xs text-[#5D6A7B]">{t.admin.kpiMargin}</p>
          <p className="font-mono text-2xl font-semibold text-[#1B5E3F] tabular-nums mt-1">
            {formatMoney(estMarginUsd + 31400, currency, lang)}
          </p>
        </div>
        <div className="bg-white border border-[#E2D7C3] rounded-xl p-5">
          <p className="text-xs text-[#5D6A7B]">{t.admin.kpiBookings}</p>
          <p className="font-mono text-2xl font-semibold text-[#0E1F36] tabular-nums mt-1">
            {bookings.length}
          </p>
        </div>
        <div className="bg-white border border-[#E2D7C3] rounded-xl p-5">
          <p className="text-xs text-[#5D6A7B]">{t.admin.kpiIncidents}</p>
          <p className="font-mono text-2xl font-semibold text-[#9B2C2C] tabular-nums mt-1">
            {activeIncidents}
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#EFE9DC] rounded-lg w-fit">
        {(['overview', 'pricing', 'feedback'] as const).map((tb) => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`min-h-[38px] px-4 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              tab === tb ? 'bg-white text-[#0E1F36] shadow-sm' : 'text-[#334254] hover:text-[#0E1F36]'
            }`}
          >
            {tb === 'overview'
              ? t.admin.tabOverview
              : tb === 'pricing'
                ? t.admin.tabPricing
                : t.admin.tabFeedback}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-8">
          {/* Revenue Analytics Chart */}
          <div className="bg-white border border-[#E2D7C3] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0E1F36]">
                {lang === 'ar' ? 'تحليل الإيرادات الشهرية (USD · عرض تجريبي)' : 'Monthly Volume Breakdown (USD · Sandbox)'}
              </h2>
              <span className="text-xs text-[#5D6A7B]">
                {lang === 'ar' ? 'إقامة · نقل · خدمات' : 'Stays · Transport · Services'}
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REVENUE_CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFE9DC" />
                  <XAxis dataKey="month" tick={{ fill: '#5D6A7B', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#5D6A7B', fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="accommodation" stackId="a" fill="#0E1F36" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="transport" stackId="a" fill="#B89352" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="services" stackId="a" fill="#CEBE9F" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bookings Management Table */}
          <div className="bg-white border border-[#E2D7C3] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#FCFBF8] border-b border-[#E2D7C3] text-xs text-[#5D6A7B]">
                  <tr>
                    <th className="py-3 px-4 text-start font-medium">Ref</th>
                    <th className="py-3 px-4 text-start font-medium">
                      {lang === 'ar' ? 'الإقامة' : 'Property'}
                    </th>
                    <th className="py-3 px-4 text-start font-medium">
                      {lang === 'ar' ? 'التواريخ' : 'Dates'}
                    </th>
                    <th className="py-3 px-4 text-end font-medium">
                      {lang === 'ar' ? 'الإجمالي' : 'Total'}
                    </th>
                    <th className="py-3 px-4 text-start font-medium">
                      {lang === 'ar' ? 'الحالة' : 'Status'}
                    </th>
                    <th className="py-3 px-4 text-end font-medium">
                      {lang === 'ar' ? 'الإجراء' : 'Action'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DC]">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FCFBF8]">
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums font-medium text-[#0E1F36]">
                        {b.referenceCode}
                      </td>
                      <td className="py-3.5 px-4 text-[#142233]">
                        {lang === 'ar' ? b.propertyNameAr : b.propertyNameEn}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#5D6A7B] tabular-nums whitespace-nowrap">
                        {b.checkIn} → {b.checkOut}
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono text-xs tabular-nums text-[#0E1F36]">
                        {formatMoney(b.totalUsd, currency, lang)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusText status={b.status} label={t.status[b.status]} />
                      </td>
                      <td className="py-3.5 px-4 text-end whitespace-nowrap space-x-2 rtl:space-x-reverse">
                        {b.status === 'pending_review' || b.status === 'extension_requested' ? (
                          <button
                            onClick={() => onUpdateBookingStatus(b.id, 'confirmed')}
                            className="text-xs font-medium text-[#1B5E3F] hover:underline"
                          >
                            {t.admin.confirmBtn}
                          </button>
                        ) : null}
                        {b.status === 'disrupted' && (
                          <button
                            onClick={onOpenIncidents}
                            className="text-xs font-medium text-[#8C6521] hover:underline"
                          >
                            {t.admin.reassignBtn}
                          </button>
                        )}
                        {b.status !== 'cancelled' && b.status !== 'completed' && (
                          <button
                            onClick={() => onUpdateBookingStatus(b.id, 'cancelled')}
                            className="text-xs font-medium text-[#9B2C2C] hover:underline"
                          >
                            {t.admin.cancelBtn}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'pricing' && (
        <div className="bg-white border border-[#E2D7C3] rounded-2xl divide-y divide-[#EFE9DC]">
          {properties.map((p) => (
            <div
              key={p.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-semibold text-[#0E1F36]">
                  {lang === 'ar' ? p.nameAr : p.nameEn}
                </h3>
                <p className="text-xs text-[#5D6A7B]">
                  {p.city} · {lang === 'ar' ? 'تكلفة التعاقد' : 'Contract cost'}: ${p.contractualCostUsd}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min={50}
                  max={2000}
                  value={p.nightlyRateUsd}
                  onChange={(e) =>
                    onUpdatePropertyPricing(p.id, Math.max(50, Number(e.target.value) || 50), p.available)
                  }
                  className="w-28 min-h-[40px] px-3 rounded-lg border border-[#CEBE9F] font-mono text-sm tabular-nums text-end"
                />
                <label className="inline-flex items-center gap-2 text-xs text-[#334254] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.available}
                    onChange={(e) => onUpdatePropertyPricing(p.id, p.nightlyRateUsd, e.target.checked)}
                    className="accent-[#0E1F36]"
                  />
                  <span>{lang === 'ar' ? 'متاح' : 'Available'}</span>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'feedback' && (
        <div className="bg-white border border-[#E2D7C3] rounded-2xl divide-y divide-[#EFE9DC]">
          {feedback.map((fb) => (
            <div key={fb.id} className="p-5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5D6A7B]">{fb.guestLabel}</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E1F36] tabular-nums">
                  <Star className="h-3.5 w-3.5 text-[#B89352] fill-[#B89352]" />
                  {fb.rating} / 5
                </span>
              </div>
              <p className="text-sm text-[#142233] leading-relaxed">{fb.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface PartnerProps {
  lang: Language;
  role: AppRole;
  partners: PartnerRecord[];
  dispatches: PartnerDispatchRecord[];
  onTogglePartnerStatus: (id: string, status: PartnerRecord['status']) => void;
  onAddPartner: (name: string, category: PartnerRecord['category'], city: string) => void;
}

export const PartnerManagementScreen: React.FC<PartnerProps> = ({
  lang,
  role,
  partners,
  dispatches,
  onTogglePartnerStatus,
  onAddPartner,
}) => {
  const t = getCopy(lang);
  const [name, setName] = useState('');
  const [cat, setCat] = useState<PartnerRecord['category']>('accommodation');
  const [city, setCity] = useState('Cairo');
  const isAdmin = role === 'admin';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 animate-settle space-y-8">
      <div>
        <p className="text-xs font-medium text-[#8C6521] mb-1">
          {role === 'partner'
            ? lang === 'ar'
              ? 'بوابة الشريك (مجهّلة البيانات)'
              : 'Partner Portal · Zero Customer PII'
            : t.roles[role]}
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
          {t.partners.title}
        </h1>
        <p className="text-sm text-[#5D6A7B] mt-1">{t.partners.subtitle}</p>
      </div>

      {/* Add partner form (Admin only) */}
      {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onAddPartner(name.trim(), cat, city);
            setName('');
          }}
          className="bg-white border border-[#E2D7C3] rounded-2xl p-5 flex flex-col sm:flex-row gap-3"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'ar' ? 'اسم الشركة الشريكة المتعاقدة...' : 'Contracted partner legal name...'}
            className="flex-1 min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] text-sm"
          />
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as PartnerRecord['category'])}
            className="min-h-[44px] px-3 rounded-lg border border-[#CEBE9F] text-sm bg-[#FCFBF8]"
          >
            <option value="accommodation">Accommodation</option>
            <option value="transportation">Transportation</option>
            <option value="medical_support">Medical Support</option>
            <option value="concierge">Concierge</option>
          </select>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="sm:w-32 min-h-[44px] px-3.5 rounded-lg border border-[#CEBE9F] text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-lg bg-[#0E1F36] text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>{t.partners.addPartner}</span>
          </button>
        </form>
      )}

      {/* Partner Directory (Hidden from external partners) */}
      {role !== 'partner' && (
        <div className="bg-white border border-[#E2D7C3] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FCFBF8] border-b border-[#E2D7C3] text-xs text-[#5D6A7B]">
                <tr>
                  <th className="py-3 px-4 text-start font-medium">Partner</th>
                  <th className="py-3 px-4 text-start font-medium">Category</th>
                  <th className="py-3 px-4 text-start font-medium">City</th>
                  <th className="py-3 px-4 text-end font-medium">Margin</th>
                  <th className="py-3 px-4 text-end font-medium">SLA</th>
                  <th className="py-3 px-4 text-start font-medium">Status</th>
                  {isAdmin && <th className="py-3 px-4 text-end font-medium">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]">
                {partners.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3.5 px-4 font-medium text-[#0E1F36]">{p.name}</td>
                    <td className="py-3.5 px-4 text-xs text-[#5D6A7B] capitalize">
                      {p.category.replace('_', ' ')}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#334254]">{p.city}</td>
                    <td className="py-3.5 px-4 text-end font-mono text-xs tabular-nums">
                      {p.contractRateMarginPct}%
                    </td>
                    <td className="py-3.5 px-4 text-end font-mono text-xs tabular-nums">
                      {p.slaMinutes}m
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusText status={p.status} label={t.status[p.status]} />
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 px-4 text-end whitespace-nowrap">
                        {p.status !== 'approved' ? (
                          <button
                            onClick={() => onTogglePartnerStatus(p.id, 'approved')}
                            className="text-xs font-medium text-[#1B5E3F] hover:underline"
                          >
                            {t.partners.approve}
                          </button>
                        ) : (
                          <button
                            onClick={() => onTogglePartnerStatus(p.id, 'suspended')}
                            className="text-xs font-medium text-[#9B2C2C] hover:underline"
                          >
                            {t.partners.suspend}
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Anonymized Partner Dispatches */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0E1F36]">
          <ShieldCheck className="h-4 w-4 text-[#1B5E3F]" />
          <span>{t.partners.dispatchesTitle}</span>
        </div>
        <div className="bg-white border border-[#E2D7C3] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FCFBF8] border-b border-[#E2D7C3] text-xs text-[#5D6A7B]">
                <tr>
                  <th className="py-3 px-4 text-start font-medium">Dispatch Ref</th>
                  <th className="py-3 px-4 text-start font-medium">Guest Initials</th>
                  <th className="py-3 px-4 text-start font-medium">Dates</th>
                  <th className="py-3 px-4 text-start font-medium">Tier</th>
                  <th className="py-3 px-4 text-end font-medium">Contract Payout</th>
                  <th className="py-3 px-4 text-start font-medium">Private PII</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]">
                {dispatches.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#0E1F36] tabular-nums">
                      {d.bookingRef}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold">{d.guestInitials}</td>
                    <td className="py-3.5 px-4 text-xs text-[#5D6A7B] tabular-nums">
                      {d.checkIn} → {d.checkOut}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#334254]">{d.roomOrVehicleTier}</td>
                    <td className="py-3.5 px-4 text-end font-mono text-xs tabular-nums">
                      ${d.contractPayoutUsd}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#1B5E3F]">Withheld</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

interface IncidentProps {
  lang: Language;
  currency: Currency;
  role: AppRole;
  incidents: IncidentRecord[];
  properties: PropertyRecord[];
  onApproveReplacement: (incidentId: string, replacementPropertyId: string) => void;
  onResolveIncident: (incidentId: string) => void;
}

const INCIDENT_STEPS = [
  { key: 'registered', en: 'Registered', ar: 'التسجيل' },
  { key: 'team_alerted', en: 'Alerted', ar: 'التنبيه' },
  { key: 'evaluating_alternatives', en: 'Comparing', ar: 'المقارنة' },
  { key: 'awaiting_approval', en: 'Approval', ar: 'الموافقة' },
  { key: 'approved_replacement', en: 'Replaced', ar: 'الاستبدال' },
  { key: 'guest_notified', en: 'Notified', ar: 'الإبلاغ' },
  { key: 'resolved', en: 'Resolved', ar: 'مكتمل' },
];

export const IncidentBackupScreen: React.FC<IncidentProps> = ({
  lang,
  currency,
  role,
  incidents,
  properties,
  onApproveReplacement,
  onResolveIncident,
}) => {
  const t = getCopy(lang);
  const canApprove = role === 'admin' || role === 'employee';
  const [selectedAlt, setSelectedAlt] = useState<Record<string, string>>({});

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 animate-settle space-y-6">
      <div>
        <p className="text-xs font-medium text-[#8C6521] mb-1">
          {lang === 'ar' ? 'الميزة التنافسية الأساسية' : 'Key Differentiator'}
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36]">
          {t.incidents.title}
        </h1>
        <p className="text-sm text-[#5D6A7B] mt-1">{t.incidents.subtitle}</p>
      </div>

      <div className="p-4 rounded-xl bg-[#EFE9DC] border border-[#CEBE9F] flex items-start gap-2.5 text-xs text-[#0E1F36]">
        <AlertTriangle className="h-4 w-4 text-[#8C6521] shrink-0 mt-0.5" />
        <span>{t.incidents.policyNote}</span>
      </div>

      <div className="space-y-6">
        {incidents.map((inc) => {
          const stepIndex = INCIDENT_STEPS.findIndex((s) => s.key === inc.status);
          const alternatives = properties.filter((p) => p.id !== inc.originalPropertyId && p.available).slice(0, 3);
          const chosenId = selectedAlt[inc.id] || inc.proposedPropertyId || alternatives[0]?.id;

          return (
            <div
              key={inc.id}
              className="bg-white border border-[#E2D7C3] rounded-2xl p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#5D6A7B] tabular-nums">
                    {inc.bookingRef} · {inc.guestLabel} · {inc.category.replace('_', ' ')}
                  </p>
                  <h2 className="text-lg font-semibold text-[#0E1F36]">{inc.summary}</h2>
                  {inc.resolutionNote && (
                    <p className="text-xs text-[#334254]">{inc.resolutionNote}</p>
                  )}
                </div>
                <StatusText status={inc.status} label={t.status[inc.status]} />
              </div>

              {/* 7-Step Lifecycle Tracker */}
              <div className="grid grid-cols-7 gap-1 pt-1">
                {INCIDENT_STEPS.map((st, idx) => (
                  <div key={st.key} className="space-y-1">
                    <div
                      className={`h-1.5 rounded-full ${
                        idx <= stepIndex ? 'bg-[#0E1F36]' : 'bg-[#EFE9DC]'
                      }`}
                    />
                    <p
                      className={`text-[10px] truncate ${
                        idx <= stepIndex ? 'text-[#0E1F36] font-medium' : 'text-[#5D6A7B]'
                      }`}
                    >
                      {lang === 'ar' ? st.ar : st.en}
                    </p>
                  </div>
                ))}
              </div>

              {/* Alternative Comparison & Authorized Approval */}
              {inc.status !== 'resolved' && canApprove && (
                <div className="pt-4 border-t border-[#EFE9DC] space-y-4">
                  <p className="text-xs font-semibold text-[#0E1F36]">
                    {t.incidents.compareTitle}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {alternatives.map((alt) => {
                      const active = chosenId === alt.id;
                      return (
                        <button
                          key={alt.id}
                          type="button"
                          onClick={() => setSelectedAlt({ ...selectedAlt, [inc.id]: alt.id })}
                          className={`text-start p-3.5 rounded-xl border transition-colors ${
                            active
                              ? 'border-[#0E1F36] bg-[#0E1F36]/5'
                              : 'border-[#E2D7C3] hover:border-[#CEBE9F]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0E1F36] truncate">
                              {lang === 'ar' ? alt.nameAr : alt.nameEn}
                            </span>
                            {active && <Check className="h-3.5 w-3.5 text-[#0E1F36] shrink-0" />}
                          </div>
                          <p className="text-[11px] text-[#5D6A7B] mt-1 tabular-nums">
                            {alt.city} · {formatMoney(alt.nightlyRateUsd, currency, lang)}/n · {alt.backupDistanceKm} km
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {inc.status !== 'approved_replacement' && inc.status !== 'guest_notified' && (
                      <button
                        onClick={() => chosenId && onApproveReplacement(inc.id, chosenId)}
                        className="min-h-[42px] px-5 rounded-lg bg-[#0E1F36] text-white text-xs font-medium hover:bg-[#173050]"
                      >
                        {t.incidents.approveBtn}
                      </button>
                    )}
                    <button
                      onClick={() => onResolveIncident(inc.id)}
                      className="min-h-[42px] px-5 rounded-lg border border-[#1B5E3F] text-[#1B5E3F] text-xs font-medium hover:bg-[#1B5E3F]/5"
                    >
                      {t.incidents.resolveBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

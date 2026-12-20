import React, { useState } from 'react';
import {
  Check,
  Copy,
  PhoneCall,
  Scale,
  Share2,
  ShieldCheck,
  Volume2,
  CheckSquare,
  Square,
  MessageCircle,
} from 'lucide-react';
import { BookingRecord, Currency, Language, VisitPurpose, VisitorType } from '../types';
import { formatMoney } from '../lib/currency';

interface EssentialsProps {
  lang: Language;
  currency: Currency;
  visitorType: VisitorType;
  visitPurpose: VisitPurpose;
  activeBooking?: BookingRecord;
}

interface FairPriceItem {
  id: string;
  labelEn: string;
  labelAr: string;
  category: 'transport' | 'essentials' | 'experience';
  minUsd: number;
  maxUsd: number;
  noteEn: string;
  noteAr: string;
}

const FAIR_PRICE_BENCHMARKS: FairPriceItem[] = [
  {
    id: 'fp-cai-zamalek',
    labelEn: 'Cairo Airport → Zamalek / Downtown (Private Sedan)',
    labelAr: 'مطار القاهرة ← الزمالك / وسط البلد (سيدان خاصة)',
    category: 'transport',
    minUsd: 32,
    maxUsd: 48,
    noteEn: 'Fixed company quote incl. airport parking & tolls',
    noteAr: 'سعر ثابت شامل رسوم المطار والبوابات دون أي زيادة',
  },
  {
    id: 'fp-cai-newcairo',
    labelEn: 'Cairo Airport → New Cairo / Fifth Settlement',
    labelAr: 'مطار القاهرة ← القاهرة الجديدة / التجمع الخامس',
    category: 'transport',
    minUsd: 26,
    maxUsd: 39,
    noteEn: 'Direct expressway route (22–35 min)',
    noteAr: 'مسار مباشر عبر طريق السويس أو المحور (٢٢–٣٥ دقيقة)',
  },
  {
    id: 'fp-esim',
    labelEn: 'Official Tourist SIM / eSIM (20 GB Data)',
    labelAr: 'شريحة اتصال رسمية / eSIM (٢٠ جيجا بيانات)',
    category: 'essentials',
    minUsd: 11,
    maxUsd: 16,
    noteEn: 'Registered officially via passport or national ID',
    noteAr: 'مسجلة رسمياً بجواز السفر أو البطاقة الشخصية',
  },
  {
    id: 'fp-clinic-wait',
    labelEn: 'Half-Day Medical / Errand Standby Car (4 hrs)',
    labelAr: 'سيارة بسائق منتظر لموعد طبي أو حكومي (٤ ساعات)',
    category: 'transport',
    minUsd: 42,
    maxUsd: 65,
    noteEn: 'Ideal for hospitals, embassies & ministry runs',
    noteAr: 'مثالية للمستشفيات والسفارات والمصالح الحكومية',
  },
  {
    id: 'fp-dining',
    labelEn: 'Quality Mid-Range Dining (per person)',
    labelAr: 'وجبة مطعم راقٍ متوسط (للفرد)',
    category: 'essentials',
    minUsd: 8,
    maxUsd: 18,
    noteEn: 'Cairo / Alexandria neighborhood benchmark',
    noteAr: 'المتوسط السعري المعتمد بالقاهرة والإسكندرية',
  },
  {
    id: 'fp-felucca',
    labelEn: 'Private Nile Felucca Sunset Hour',
    labelAr: 'رحلة فلوكة خاصة بالنيل وقت الغروب (ساعة)',
    category: 'experience',
    minUsd: 14,
    maxUsd: 24,
    noteEn: 'Standard licensed dock rate (up to 4 guests)',
    noteAr: 'تعريفة المرسى المرخص (حتى ٤ أشخاص)',
  },
];

const QUICK_PHRASES = [
  {
    id: 'ph-greet',
    contextEn: 'Polite arrival',
    contextAr: 'تحية راقية',
    ar: 'السلام عليكم، لو سمحت أنا ضيف مع شركة مرسي',
    phonetic: 'As-salamu alaykum, law samaht ana deif ma‘a sherket Marsa',
    en: 'Peace be upon you, excuse me, I am a guest hosted by Marsa.',
  },
  {
    id: 'ph-airport',
    contextEn: 'Driver pickup',
    contextAr: 'توجيه السائق',
    ar: 'ممكن نتحرك على العنوان ده من فضلك وبهدوء؟',
    phonetic: 'Mumkin netharrak ‘ala el-‘enwan da min fadlak?',
    en: 'Could we please head smoothly to this address?',
  },
  {
    id: 'ph-meter',
    contextEn: 'Clear pricing',
    contextAr: 'الالتزام بالسعر',
    ar: 'الرحلة مؤكدة ومدفوعة مسبقاً عن طريق مكتب مرسي',
    phonetic: 'El-rehla mo’akkada wa madfoo‘a mosbaqan ‘an tareeq Marsa',
    en: 'This trip is confirmed and arranged through the Marsa desk.',
  },
  {
    id: 'ph-medical',
    contextEn: 'Pharmacy / help',
    contextAr: 'مساعدة أو صيدلية',
    ar: 'محتاج أقرب صيدلية فاتحة دلوقتي لو سمحت',
    phonetic: 'Mehtag a’rab saydaleya fatha delwa’ty law samaht',
    en: 'I need the nearest open pharmacy please.',
  },
  {
    id: 'ph-water',
    contextEn: 'Dining / comfort',
    contextAr: 'طلب مياه',
    ar: 'لو سمحت عايز زجاجة مياه معدنية مقفولة',
    phonetic: 'Law samaht ‘ayez zogaget maya ma‘daneya ma’foola',
    en: 'Could I have a sealed bottle of still water, please?',
  },
];

const EMERGENCY_DIRECTORY = [
  { labelEn: 'Marsa 24/7 Duty Desk', labelAr: 'مناوب مرسي ٢٤ ساعة', number: '+20 2 2790 4400' },
  { labelEn: 'Tourist Police', labelAr: 'شرطة السياحة', number: '126' },
  { labelEn: 'Ambulance', labelAr: 'الإسعاف', number: '123' },
  { labelEn: 'Emergency Police', labelAr: 'النجدة', number: '122' },
];

export const MarsaEssentialsHub: React.FC<EssentialsProps> = ({
  lang,
  currency,
  visitorType,
  visitPurpose,
  activeBooking,
}) => {
  const [activeTab, setActiveTab] = useState<'checklist' | 'fairprice' | 'phrases' | 'share'>(
    'checklist'
  );
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('marsa_arrival_checks');
      return saved ? (JSON.parse(saved) as string[]) : ['chk-staypass'];
    } catch {
      return ['chk-staypass'];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const checklistItems = [
    {
      id: 'chk-staypass',
      en: 'Save your Marsa Digital Stay Pass offline before boarding',
      ar: 'حفظ بطاقة الإقامة الرقمية من مرسي للاستخدام دون إنترنت',
      tag: lang === 'ar' ? 'جاهز' : 'Essential',
    },
    ...(visitorType === 'international'
      ? [
          {
            id: 'chk-visa',
            en: 'Keep passport + Egypt entry visa confirmation screenshot handy',
            ar: 'الاحتفاظ بنسخة رقمية من جواز السفر وتأكيد التأشيرة',
            tag: lang === 'ar' ? 'دولي' : 'International',
          },
          {
            id: 'chk-esim',
            en: 'Activate local eSIM or official airport carrier SIM (Type C/F plug)',
            ar: 'تفعيل شريحة إنترنت رسمية وإحضار محول كهرباء ثنائي (Type C)',
            tag: lang === 'ar' ? 'اتصال' : 'Connectivity',
          },
        ]
      : [
          {
            id: 'chk-id',
            en: 'Keep National ID and Marsa reference code ready for quick check-in',
            ar: 'تجهيز البطاقة الشخصية ورمز مرسي لدخول فوري دون انتظار',
            tag: lang === 'ar' ? 'مصري' : 'Domestic',
          },
        ]),
    ...(visitPurpose === 'medical'
      ? [
          {
            id: 'chk-med',
            en: 'Organize prescriptions & hospital appointment slip in one folder',
            ar: 'جمع التقارير الطبية ومواعيد المستشفى في ملف واحد جاهز',
            tag: lang === 'ar' ? 'طبي' : 'Medical',
          },
        ]
      : []),
    ...(visitPurpose === 'government'
      ? [
          {
            id: 'chk-gov',
            en: 'Prepare printed copies + morning Marsa shuttle before 8:00 AM',
            ar: 'تجهيز صور الأوراق الرسمية وتأكيد توصيلة الصباح قبل الثامنة',
            tag: lang === 'ar' ? 'حكومي' : 'Procedures',
          },
        ]
      : []),
    {
      id: 'chk-driver',
      en: 'Bookmark your Arabic Driver Card with landmark instructions',
      ar: 'الاحتفاظ ببطاقة العنوان العربي وأقرب علامة مميزة للسائق',
      tag: lang === 'ar' ? 'تنقل' : 'Mobility',
    },
    {
      id: 'chk-exchange',
      en: 'Exchange small EGP notes only at official bank counters',
      ar: 'صرف العملة من البنوك الرسمية فقط والاحتفاظ بفئات صغيرة للمواصلات',
      tag: lang === 'ar' ? 'مالي' : 'Safe Money',
    },
  ];

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem('marsa_arrival_checks', JSON.stringify(next));
      return next;
    });
  };

  const speakArabic = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ar-EG';
      utter.rate = 0.88;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore if speech synthesis is blocked
    }
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const shareMessage = activeBooking
    ? lang === 'ar'
      ? `تحديث وصول آمن عبر مرسي — الإقامة في منطقة ${activeBooking.city} (${activeBooking.checkIn} إلى ${activeBooking.checkOut})، مرجع المتابعة: ${activeBooking.referenceCode}. خط طوارئ مرسي ٢٤/٧: +20 2 2790 4400`
      : `Safe arrival update via Marsa — Staying in ${activeBooking.city} (${activeBooking.checkIn} to ${activeBooking.checkOut}), managed ref: ${activeBooking.referenceCode}. Marsa 24/7 Duty Desk: +20 2 2790 4400.`
    : lang === 'ar'
      ? 'رحلتي إلى مصر تحت إشراف ومتابعة مكتب مرسي على مدار ٢٤ ساعة: +20 2 2790 4400'
      : 'My stay in Egypt is coordinated 24/7 by Marsa Duty Desk: +20 2 2790 4400.';

  const doneCount = checklistItems.filter((c) => checkedIds.includes(c.id)).length;

  return (
    <section className="bg-white/95 backdrop-blur-sm border border-[#E2D7C3] rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8C6521]">
            {lang === 'ar' ? 'تسهيلات حصرية لضيوف مرسي' : 'Exclusive Marsa Visitor Conveniences'}
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0E1F36] mt-0.5">
            {lang === 'ar' ? 'دليل الوصول الذكي والراحة اليومية' : 'Arrival Kit & Fair-Price Companion'}
          </h2>
        </div>

        {/* Clean segmented tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#EFE9DC] rounded-lg overflow-x-auto no-scrollbar">
          {[
            { id: 'checklist' as const, en: 'First 48h', ar: 'أول ٤٨ ساعة', icon: CheckSquare },
            { id: 'fairprice' as const, en: 'Fair-Price Guard', ar: 'السعر العادل', icon: Scale },
            { id: 'phrases' as const, en: 'Quick Phrases', ar: 'عبارات صوتية', icon: MessageCircle },
            { id: 'share' as const, en: 'Family Update', ar: 'طمأنينة الأهل', icon: Share2 },
          ].map(({ id, en, ar, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`min-h-[38px] px-3.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === id
                  ? 'bg-white text-[#0E1F36] shadow-sm'
                  : 'text-[#334254] hover:text-[#0E1F36]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? ar : en}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Smart Arrival Checklist */}
      {activeTab === 'checklist' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#5D6A7B]">
            <span>
              {lang === 'ar'
                ? 'تم تخصيص هذه القائمة تلقائياً حسب نوع زيارتك والغرض منها'
                : 'Auto-tailored to your visitor profile and visit purpose'}
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#0E1F36]">
              {doneCount} / {checklistItems.length}
            </span>
          </div>

          <div className="divide-y divide-[#EFE9DC] border-t border-b border-[#EFE9DC]">
            {checklistItems.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-start hover:bg-[#FCFBF8] px-2 transition-colors"
                >
                  <span className="inline-flex items-start gap-3">
                    {checked ? (
                      <CheckSquare className="h-4.5 w-4.5 text-[#1B5E3F] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="h-4.5 w-4.5 text-[#CEBE9F] shrink-0 mt-0.5" />
                    )}
                    <span
                      className={`text-sm ${
                        checked ? 'line-through text-[#5D6A7B]' : 'text-[#142233]'
                      }`}
                    >
                      {lang === 'ar' ? item.ar : item.en}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#8C6521] whitespace-nowrap shrink-0">
                    {item.tag}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Emergency quick numbers */}
          <div className="pt-2 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {EMERGENCY_DIRECTORY.map((em) => (
              <div
                key={em.number}
                className="p-3.5 rounded-xl bg-[#F8F5EE] border border-[#E2D7C3] flex flex-col gap-0.5"
              >
                <span className="text-[11px] text-[#5D6A7B] inline-flex items-center gap-1">
                  <PhoneCall className="h-3 w-3 text-[#8C6521]" />
                  {lang === 'ar' ? em.labelAr : em.labelEn}
                </span>
                <span className="font-mono text-sm font-semibold text-[#0E1F36] tabular-nums" dir="ltr">
                  {em.number}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Official Fair-Price Guard */}
      {activeTab === 'fairprice' && (
        <div className="space-y-4">
          <p className="text-xs text-[#334254] leading-relaxed">
            {lang === 'ar'
              ? 'أسعار استرشادية شفافة بالعملة المختارة لحمايتك من أي مغالاة في التنقلات أو الخدمات اليومية بمصر.'
              : 'Reference price bands in your active currency so you can verify fair rates for airport rides, SIMs, and everyday essentials across Egypt.'}
          </p>
          <div className="divide-y divide-[#EFE9DC] border-t border-b border-[#EFE9DC]">
            {FAIR_PRICE_BENCHMARKS.map((fp) => (
              <div
                key={fp.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-medium text-[#0E1F36]">
                    {lang === 'ar' ? fp.labelAr : fp.labelEn}
                  </p>
                  <p className="text-xs text-[#5D6A7B]">{lang === 'ar' ? fp.noteAr : fp.noteEn}</p>
                </div>
                <span className="font-mono text-sm font-semibold text-[#1B5E3F] tabular-nums whitespace-nowrap">
                  {formatMoney(fp.minUsd, currency, lang)} – {formatMoney(fp.maxUsd, currency, lang)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Spoken Arabic Phrasebook */}
      {activeTab === 'phrases' && (
        <div className="divide-y divide-[#EFE9DC] border-t border-b border-[#EFE9DC]">
          {QUICK_PHRASES.map((ph) => (
            <div
              key={ph.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[#8C6521]">
                  {lang === 'ar' ? ph.contextAr : ph.contextEn}
                </span>
                <p dir="rtl" className="text-base font-semibold text-[#0E1F36] text-right sm:text-start">
                  {ph.ar}
                </p>
                <p className="text-xs text-[#5D6A7B]">{ph.phonetic}</p>
                <p className="text-xs text-[#334254]">{ph.en}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => speakArabic(ph.ar)}
                  aria-label="Play pronunciation"
                  className="min-h-[40px] px-3 rounded-lg bg-[#0E1F36] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#173050]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'استماع' : 'Speak'}</span>
                </button>
                <button
                  onClick={() => void copyText(ph.id, ph.ar)}
                  aria-label="Copy phrase"
                  className="min-h-[40px] px-3 rounded-lg border border-[#CEBE9F] text-[#0E1F36] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#EFE9DC]/60"
                >
                  {copiedId === ph.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedId === ph.id ? (lang === 'ar' ? 'تم' : 'Copied') : lang === 'ar' ? 'نسخ' : 'Copy'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Privacy-Safe Family Peace of Mind Share */}
      {activeTab === 'share' && (
        <div className="p-5 rounded-xl bg-[#F8F5EE] border border-[#E2D7C3] space-y-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#1B5E3F] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#0E1F36]">
                {lang === 'ar' ? 'رسالة طمأنينة آمنة للعائلة' : 'Privacy-Safe Family Arrival Note'}
              </p>
              <p className="text-xs text-[#5D6A7B]">
                {lang === 'ar'
                  ? 'تُشارك المدينة وتاريخ الإقامة ورقم طوارئ مرسي فقط دون كشف رقم الغرفة أو جواز السفر.'
                  : 'Shares city, dates, and Marsa 24/7 duty phone only — never your room number or passport data.'}
              </p>
            </div>
          </div>
          <p className="text-sm text-[#142233] bg-white border border-[#E2D7C3] rounded-lg p-4 leading-relaxed">
            {shareMessage}
          </p>
          <button
            onClick={() => {
              void copyText('share', shareMessage);
              setShareCopied(true);
              setTimeout(() => setShareCopied(false), 2000);
            }}
            className="min-h-[44px] px-5 rounded-lg bg-[#0E1F36] text-white text-xs font-medium inline-flex items-center gap-2 hover:bg-[#173050]"
          >
            {shareCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>
              {shareCopied
                ? lang === 'ar'
                  ? 'تم نسخ الرسالة لإرسالها لعائلتك'
                  : 'Copied ready to send to family'
                : lang === 'ar'
                  ? 'نسخ رسالة الطمأنينة'
                  : 'Copy Arrival Update'}
            </span>
          </button>
        </div>
      )}
    </section>
  );
};

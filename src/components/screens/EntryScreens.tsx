import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building,
  Compass,
  Globe2,
  GraduationCap,
  HeartPulse,
  MapPin,
  MoreHorizontal,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Currency, Language, VisitPurpose, VisitorType } from '../../types';
import { getCopy } from '../../data/translations';
import { IMAGES, PURPOSE_PACKS } from '../../data/catalog';
import { FallbackImage } from '../ui/Primitives';
import { PWAInstallButton } from '../ui/PWAInstallButton';

interface EntryProps {
  lang: Language;
  currency: Currency;
  visitorType: VisitorType;
  visitPurpose: VisitPurpose;
  onSetVisitorType: (t: VisitorType) => void;
  onSetVisitPurpose: (p: VisitPurpose) => void;
  onNavigate: (screen: 'onboarding' | 'visitor_type' | 'visit_purpose' | 'search' | 'results') => void;
}

const PURPOSE_ICONS: Record<VisitPurpose, React.FC<{ className?: string }>> = {
  tourism: Compass,
  medical: HeartPulse,
  education: GraduationCap,
  business: Briefcase,
  government: Building,
  family: Users,
  other: MoreHorizontal,
};

export const SplashScreen: React.FC<EntryProps> = ({ lang, onNavigate }) => {
  const t = getCopy(lang);
  const ForwardIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="animate-settle">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-10 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-[#FCFBF8]/86 backdrop-blur-md border border-[#E2D7C3]/90">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#8C6521] mb-4">
                {t.splash.kicker}
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.3rem] font-semibold leading-[1.08] text-[#0E1F36]">
                {t.splash.headline}
              </h1>
              <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#334254] max-w-xl">
                {t.splash.sub}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('onboarding')}
                  className="min-h-[48px] px-7 py-3 rounded-lg bg-[#0E1F36] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#173050] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
                >
                  <span>{t.splash.ctaPrimary}</span>
                  <ForwardIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onNavigate('results')}
                  className="min-h-[48px] px-6 py-3 rounded-lg border border-[#CEBE9F] bg-white/80 text-[#0E1F36] text-sm font-medium hover:bg-[#EFE9DC]/80 transition-colors whitespace-nowrap shrink-0"
                >
                  {t.splash.ctaSecondary}
                </button>
                <PWAInstallButton lang={lang} prominent />
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#E2D7C3] flex items-center gap-2 text-xs text-[#5D6A7B]">
              <ShieldCheck className="h-4 w-4 text-[#B89352] shrink-0" />
              <span>{t.brandTag}</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative w-full h-[300px] sm:h-[400px] lg:h-full lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#CEBE9F] shadow-sm">
              <FallbackImage
                src={IMAGES.heroCairo}
                alt={lang === 'ar' ? 'إطلالة نيلية مصرية حضارية عند الغروب وأفق الأهرامات' : 'Modern Egyptian Nile terrace at sunset with distant Giza pyramids horizon'}
                objectPosition="object-center"
              />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#091526]/82 via-[#091526]/38 to-transparent flex items-end p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 w-full text-[#FCFBF8]">
                  <div>
                    <p className="text-xs text-[#CFAF72]">
                      {lang === 'ar' ? 'القاهرة · الجيزة · القاهرة الجديدة · الإسكندرية · الأقصر' : 'Cairo · Giza · New Cairo · Alexandria · Luxor'}
                    </p>
                    <p className="text-sm font-medium mt-0.5">
                      {lang === 'ar'
                        ? 'ملاذك الآمن في مصر — ضيافة حضارية وتنقل موثوق'
                        : 'Your safe harbor in Egypt — refined stays & trusted transit'}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#E2D7C3]">
                    {lang === 'ar' ? 'ضمان شبكة البدائل' : 'Backup Ready'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column commitment strip below hero split */}
        <div className="mt-8 p-6 sm:p-7 rounded-2xl bg-[#FCFBF8]/88 backdrop-blur-md border border-[#E2D7C3]/90 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {t.splash.metrics.map((m) => (
            <div key={m.label}>
              <p className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0E1F36] tabular-nums">
                {m.value}
              </p>
              <p className="text-xs sm:text-sm text-[#5D6A7B] mt-1">{m.label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const OnboardingScreen: React.FC<EntryProps> = ({ lang, onNavigate }) => {
  const t = getCopy(lang);
  const ForwardIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 animate-settle">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#8C6521] mb-3">
          {lang === 'ar' ? 'نموذج العمل' : 'Service Architecture'}
        </p>
        <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0E1F36] leading-tight">
          {t.onboarding.title}
        </h1>
        <p className="mt-4 text-base text-[#334254] leading-relaxed">{t.onboarding.subtitle}</p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
        {t.onboarding.pillars.map((pillar) => (
          <div key={pillar.index} className="pt-6 border-t border-[#B89352]/45 space-y-3">
            <span className="font-mono text-sm font-medium text-[#8C6521] tabular-nums">
              {pillar.index}
            </span>
            <h2 className="text-xl font-semibold text-[#0E1F36]">{pillar.title}</h2>
            <p className="text-sm text-[#334254] leading-relaxed">{pillar.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-4">
        <button
          onClick={() => onNavigate('visitor_type')}
          className="min-h-[48px] px-7 py-3 rounded-lg bg-[#0E1F36] text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-[#173050] transition-colors"
        >
          <span>{t.onboarding.continue}</span>
          <ForwardIcon className="h-4 w-4" />
        </button>
        <button
          onClick={() => onNavigate('search')}
          className="min-h-[48px] px-4 py-3 text-sm font-medium text-[#334254] hover:text-[#0E1F36] underline underline-offset-4 transition-colors"
        >
          {t.onboarding.skip}
        </button>
      </div>
    </div>
  );
};

export const VisitorTypeScreen: React.FC<EntryProps> = ({
  lang,
  visitorType,
  onSetVisitorType,
  onNavigate,
}) => {
  const t = getCopy(lang);
  const ForwardIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const choose = (type: VisitorType) => {
    onSetVisitorType(type);
    onNavigate('visit_purpose');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 animate-settle">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#8C6521] mb-3">
          {lang === 'ar' ? 'الخطوة ١ من ٣' : 'Step 1 of 3'}
        </p>
        <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0E1F36]">
          {t.visitorType.title}
        </h1>
        <p className="mt-3 text-base text-[#334254]">{t.visitorType.subtitle}</p>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Primary segment: International Visitor */}
        <button
          onClick={() => choose('international')}
          className={`md:col-span-7 text-start rounded-2xl p-7 sm:p-8 border transition-all flex flex-col justify-between min-h-[260px] ${
            visitorType === 'international'
              ? 'bg-[#0E1F36] text-[#FCFBF8] border-[#0E1F36]'
              : 'bg-white text-[#142233] border-[#CEBE9F] hover:border-[#0E1F36]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <Globe2
                className={`h-7 w-7 ${
                  visitorType === 'international' ? 'text-[#CFAF72]' : 'text-[#8C6521]'
                }`}
              />
              <span
                className={`text-xs font-medium ${
                  visitorType === 'international' ? 'text-[#CFAF72]' : 'text-[#8C6521]'
                }`}
              >
                {lang === 'ar' ? 'الشريحة الأساسية' : 'Primary Segment'}
              </span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold mt-5">
              {t.visitorType.intlTitle}
            </h2>
            <p
              className={`mt-3 text-sm leading-relaxed ${
                visitorType === 'international' ? 'text-[#E2D7C3]' : 'text-[#334254]'
              }`}
            >
              {t.visitorType.intlDesc}
            </p>
          </div>

          <div
            className={`mt-6 pt-4 border-t flex items-center justify-between text-xs ${
              visitorType === 'international'
                ? 'border-white/15 text-[#E2D7C3]'
                : 'border-[#EFE9DC] text-[#5D6A7B]'
            }`}
          >
            <span>{t.visitorType.intlMeta}</span>
            <ForwardIcon className="h-4 w-4 shrink-0" />
          </div>
        </button>

        {/* Secondary segment: Egyptian Visitor */}
        <button
          onClick={() => choose('egyptian')}
          className={`md:col-span-5 text-start rounded-2xl p-7 border transition-all flex flex-col justify-between min-h-[260px] ${
            visitorType === 'egyptian'
              ? 'bg-[#0E1F36] text-[#FCFBF8] border-[#0E1F36]'
              : 'bg-white text-[#142233] border-[#E2D7C3] hover:border-[#0E1F36]'
          }`}
        >
          <div>
            <MapPin
              className={`h-6 w-6 ${
                visitorType === 'egyptian' ? 'text-[#CFAF72]' : 'text-[#8C6521]'
              }`}
            />
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold mt-5">
              {t.visitorType.egyTitle}
            </h2>
            <p
              className={`mt-3 text-sm leading-relaxed ${
                visitorType === 'egyptian' ? 'text-[#E2D7C3]' : 'text-[#334254]'
              }`}
            >
              {t.visitorType.egyDesc}
            </p>
          </div>

          <div
            className={`mt-6 pt-4 border-t flex items-center justify-between text-xs ${
              visitorType === 'egyptian'
                ? 'border-white/15 text-[#E2D7C3]'
                : 'border-[#EFE9DC] text-[#5D6A7B]'
            }`}
          >
            <span>{t.visitorType.egyMeta}</span>
            <ForwardIcon className="h-4 w-4 shrink-0" />
          </div>
        </button>
      </div>
    </div>
  );
};

export const VisitPurposeScreen: React.FC<EntryProps> = ({
  lang,
  visitPurpose,
  onSetVisitPurpose,
  onNavigate,
}) => {
  const t = getCopy(lang);
  const ForwardIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const purposes: VisitPurpose[] = [
    'tourism',
    'medical',
    'education',
    'business',
    'government',
    'family',
    'other',
  ];

  const activePack = PURPOSE_PACKS[visitPurpose];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 animate-settle">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#8C6521] mb-3">
          {lang === 'ar' ? 'الخطوة ٢ من ٣' : 'Step 2 of 3'}
        </p>
        <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0E1F36] leading-tight">
          {t.visitPurpose.question}
        </h1>
        <p className="mt-3 text-base text-[#334254]">{t.visitPurpose.subtitle}</p>
      </div>

      <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {purposes.map((key) => {
          const Icon = PURPOSE_ICONS[key];
          const item = t.visitPurpose.purposes[key];
          const selected = visitPurpose === key;
          return (
            <button
              key={key}
              onClick={() => onSetVisitPurpose(key)}
              className={`min-h-[96px] text-start p-5 rounded-xl border transition-all flex items-start gap-4 ${
                selected
                  ? 'bg-[#0E1F36] text-[#FCFBF8] border-[#0E1F36]'
                  : 'bg-white text-[#142233] border-[#E2D7C3] hover:border-[#B89352]'
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 mt-0.5 ${
                  selected ? 'text-[#CFAF72]' : 'text-[#8C6521]'
                }`}
              />
              <div>
                <p className="font-semibold text-base">{item.label}</p>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    selected ? 'text-[#E2D7C3]' : 'text-[#5D6A7B]'
                  }`}
                >
                  {item.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Purpose Smart Pack preview */}
      <div className="mt-8 p-6 rounded-2xl bg-[#EFE9DC]/65 border border-[#E2D7C3] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#8C6521]">
            {lang === 'ar' ? 'الباقة الذكية المجهزة تلقائياً' : 'Pre-matched Smart Pack'}
          </p>
          <h3 className="text-lg font-semibold text-[#0E1F36]">
            {lang === 'ar' ? activePack.titleAr : activePack.titleEn}
          </h3>
          <p className="text-sm text-[#334254]">
            {lang === 'ar' ? activePack.guidanceAr : activePack.guidanceEn}
          </p>
        </div>

        <button
          onClick={() => onNavigate('search')}
          className="min-h-[48px] px-7 py-3 rounded-lg bg-[#0E1F36] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#173050] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{t.onboarding.continue}</span>
          <ForwardIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

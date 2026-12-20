import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { Language } from '../../types';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
  compact?: boolean;
  prominent?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  compact,
  prominent,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [openGuide, setOpenGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  const [inIframe, setInIframe] = useState(false);

  useEffect(() => {
    try {
      setInIframe(window.self !== window.top);
    } catch {
      setInIframe(true);
    }
  }, []);

  if (isInstalled) return null;

  const liveUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setOpenGuide(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const buttonClass = compact
    ? 'inline-flex items-center gap-1.5 font-medium text-[#0E1F36] hover:text-[#8C6521] whitespace-nowrap shrink-0'
    : prominent
      ? 'min-h-[48px] px-6 py-3 rounded-lg border border-[#B89352] bg-[#FCFBF8] text-[#0E1F36] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0'
      : 'min-h-[42px] px-4 py-2 rounded-lg bg-[#0E1F36] text-white text-xs font-medium inline-flex items-center gap-2 hover:bg-[#173050] transition-colors whitespace-nowrap shrink-0';

  return (
    <>
      <button onClick={() => void handleClick()} className={buttonClass}>
        <Download className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4 text-[#8C6521]'} />
        <span>
          {isInstallable
            ? lang === 'ar'
              ? 'تثبيت مرسي الآن'
              : 'Install Marsa Now'
            : lang === 'ar'
              ? 'تثبيت على الجهاز'
              : 'Install App'}
        </span>
      </button>

      {openGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091526]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#FCFBF8] border border-[#CEBE9F] overflow-hidden animate-settle">
            <div className="flex items-center justify-between px-6 py-4 bg-[#0E1F36] text-[#FCFBF8]">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-5 w-5 text-[#CFAF72]" />
                <h3 className="text-base font-semibold">
                  {lang === 'ar' ? 'تثبيت «مرسي» على جهازك' : 'Install Marsa on This Device'}
                </h3>
              </div>
              <button
                onClick={() => setOpenGuide(false)}
                aria-label="Close"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm text-[#142233]">
              {inIframe && (
                <div className="p-4 rounded-xl bg-[#EFE9DC]/85 border border-[#CEBE9F] space-y-3">
                  <p className="text-xs text-[#0E1F36] leading-relaxed font-medium">
                    {lang === 'ar'
                      ? 'المتصفح يمنع زر التثبيت التلقائي داخل نافذة المعاينة. افتح التطبيق في صفحة مستقلة ليظهر لك زر التثبيت المباشر فوراً:'
                      : 'Browsers pause one-click install inside a preview window. Open Marsa in its own tab to trigger instant installation:'}
                  </p>
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] px-4 rounded-lg bg-[#0E1F36] text-white text-xs font-medium inline-flex items-center justify-center gap-2 hover:bg-[#173050] transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>
                      {lang === 'ar'
                        ? 'فتح التطبيق في نافذة مستقلة للتثبيت'
                        : 'Open Full App to Install'}
                    </span>
                  </a>
                </div>
              )}

              {isIOS ? (
                <div className="space-y-2">
                  <p className="font-semibold text-[#0E1F36]">
                    {lang === 'ar'
                      ? 'خطوات التثبيت على iPhone / iPad (Safari):'
                      : 'iPhone / iPad (Safari):'}
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#334254] leading-relaxed">
                    <li>
                      {lang === 'ar' ? (
                        <>
                          اضغط على زر <Share2 className="inline h-3.5 w-3.5 mx-1" />{' '}
                          <strong>مشاركة (Share)</strong> في Safari.
                        </>
                      ) : (
                        <>
                          Tap the <Share2 className="inline h-3.5 w-3.5 mx-1" />{' '}
                          <strong>Share</strong> button in Safari.
                        </>
                      )}
                    </li>
                    <li>
                      {lang === 'ar'
                        ? 'اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).'
                        : 'Scroll down and tap "Add to Home Screen".'}
                    </li>
                    <li>
                      {lang === 'ar'
                        ? 'اضغط «إضافة» وسيظهر التطبيق بأيقونة مرسي مباشرة.'
                        : 'Tap "Add" — Marsa launches full-screen like a native app.'}
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#334254]">
                  <div className="p-3.5 rounded-xl bg-white border border-[#E2D7C3] space-y-1">
                    <p className="font-semibold text-[#0E1F36]">Android / Desktop Chrome</p>
                    <p className="leading-relaxed">
                      {lang === 'ar'
                        ? 'اضغط القائمة (⋮) أو أيقونة التثبيت بشريط العنوان ← تثبيت مرسي.'
                        : 'Click menu (⋮) or the install icon in the address bar → Install Marsa.'}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-[#E2D7C3] space-y-1">
                    <p className="font-semibold text-[#0E1F36]">iPhone (Safari)</p>
                    <p className="leading-relaxed">
                      {lang === 'ar'
                        ? 'افتح الرابط في Safari ← Share ← إضافة للشاشة الرئيسية.'
                        : 'Open link in Safari → Share → Add to Home Screen.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#E2D7C3] space-y-2">
                <p className="text-xs text-[#5D6A7B]">
                  {lang === 'ar' ? 'رابط التطبيق المباشر:' : 'Direct app link:'}
                </p>
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={liveUrl}
                    className="flex-1 min-h-[40px] px-3 rounded-lg border border-[#CEBE9F] bg-white font-mono text-xs text-[#334254] truncate"
                  />
                  <button
                    onClick={() => void handleCopyLink()}
                    className="min-h-[40px] px-4 rounded-lg bg-[#0E1F36] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>
                      {copied ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : lang === 'ar' ? 'نسخ' : 'Copy'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed top-20 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#8C6521] text-white text-xs font-medium shadow-md inline-flex items-center gap-2">
      <WifiOff className="h-3.5 w-3.5" />
      <span>
        {lang === 'ar'
          ? 'وضع عدم الاتصال — يتم عرض البيانات المحفوظة'
          : 'Offline mode — showing cached stay data'}
      </span>
    </div>
  );
};

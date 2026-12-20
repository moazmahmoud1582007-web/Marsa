import React from 'react';
import { ArrowUpRight, Building2, CarFront, ClipboardCheck, Globe2, Headset, HeartHandshake, Layers3, ShieldCheck, Sparkles } from 'lucide-react';

type Props = { lang: 'ar' | 'en'; onExplore: () => void; onTransport: () => void; onSupport: () => void };

const copy = {
  ar: {
    eyebrow: 'منظومة ضيافة متكاملة',
    title: 'رحلتك في مصر، من مكان واحد.',
    intro: 'مرسى تنسّق الإقامة والتنقل والمساندة الشخصية عبر نقطة تواصل واحدة وشبكة من مقدمي الخدمات.',
    stay: 'الإقامة', stayD: 'خيارات إقامة متعاقد عليها، قصيرة أو ممتدة، وفق احتياجك وميزانيتك.',
    move: 'التنقل', moveD: 'تنسيق الاستقبال والانتقالات مع شركاء النقل ومتابعة الطلب.',
    care: 'المساندة الشخصية', careD: 'فريق متابعة يساعدك في الطلبات والتعديلات والاستفسارات أثناء الرحلة.',
    id: 'ملف الرحلة الرقمي', idD: 'تفاصيل الحجز والتنقل والطلبات ومعلومات التواصل في مكان واحد.',
    control: 'إدارة موحدة', controlD: 'فريق مرسى ينسّق الخدمات ويتابع الشركاء وجودة التنفيذ.',
    journey: 'رحلتك مع مرسى',
    stages: [['قبل الوصول','تحديد الاحتياجات وتجهيز الإقامة والخدمات.'],['تجهيز الرحلة','تأكيد التفاصيل وتنسيق الشركاء.'],['الوصول','تنسيق الاستقبال والانتقال لمكان الإقامة.'],['أثناء الإقامة','متابعة الطلبات والتعديلات والدعم.'],['المغادرة','تنسيق رحلة المغادرة وإغلاق الطلبات.'],['بعد الرحلة','التقييم وملاحظات تحسين الخدمة.']],
    smart: 'خصائص نطوّرها حول احتياجك',
    smartItems: [['المطابقة الذكية','اقتراح خيارات مناسبة للميزانية والغرض وموقع الزيارة.'],['طلب واحد','إرسال طلبك إلى فريق مرسى ليتولى تنسيقه مع الشريك المناسب.'],['دائرة العائلة','مشاركة تفاصيل محددة من الرحلة مع المرافقين وفق صلاحيات.'],['شبكة الثقة','متابعة جودة الشركاء والالتزام والملاحظات.'],['استمرارية الخدمة','تنسيق البدائل عند تعطل خدمة، بعد الرجوع إليك.'],['وضوح المصروفات','عرض تكلفة كل خدمة والرسوم قبل تأكيد الطلب.']],
    who: 'خدمات للأفراد والجهات',
    whoD: 'نخدم الزائر الدولي، والعائلات القادمة من المحافظات، ومرافقي المرضى، وكذلك الشركات والمؤسسات التي تحتاج إلى تنسيق إقامة وتنقل للضيوف.',
    roadmap: 'كيف تتوسع المنظومة',
    phases: [['التأسيس','موقع متجاوب، طلبات الإقامة والنقل، فريق متابعة، وشركاء محدودون موثوقون.'],['الذكاء التشغيلي','ملف الرحلة الرقمي، تنبيهات التغييرات، مطابقة الاحتياجات، وقياس جودة الشركاء.'],['توسيع الشبكة','مدن وشركاء وخدمات أكثر، مع حلول مخصصة للشركات والمؤسسات.'],['التوسع الإقليمي','دخول أسواق جديدة بعد إثبات جودة التشغيل واستدامة النموذج.']],
    trust: 'التزام مرسى',
    trustD: 'نعرض الخدمات والتكاليف بوضوح، ونتعامل مع شركاء يتم التحقق منهم، ونوضح حدود مسؤولية كل خدمة. توافر الخدمات والأسعار يخضع للتأكيد الفعلي قبل الحجز.',
    ctaStay: 'استكشف الإقامة', ctaMove: 'اطلب تنقلاً', ctaHelp: 'تواصل مع الدعم',
    note: 'بعض الخصائص المعروضة ضمن خارطة التطوير المستقبلية، وليست كلها خدمات مفعّلة أو متاحة للحجز الآن.'
  },
  en: {
    eyebrow: 'An integrated hospitality ecosystem',
    title: 'Your Egypt journey, coordinated in one place.',
    intro: 'Marsa coordinates stays, mobility and personal assistance through one point of contact and a trusted provider network.',
    stay: 'Stay', stayD: 'Contracted short- and long-stay options shaped around your needs and budget.',
    move: 'Move', moveD: 'Coordinate airport pickup and rides with transport partners and track each request.',
    care: 'Personal care', careD: 'A support team for requests, changes and questions throughout your stay.',
    id: 'Digital journey file', idD: 'Booking, mobility, requests and contact details gathered in one place.',
    control: 'Coordinated operations', controlD: 'Marsa coordinates services and monitors partners and delivery quality.',
    journey: 'Your journey with Marsa',
    stages: [['Before arrival','Share your needs and prepare stay and service requests.'],['Trip preparation','Confirm details and coordinate providers.'],['Arrival','Coordinate pickup and transfer to your stay.'],['During the stay','Follow up on requests, changes and support.'],['Departure','Coordinate the departure journey and close requests.'],['After the trip','Collect feedback and improve service.']],
    smart: 'Capabilities designed around your needs',
    smartItems: [['Smart matching','Suggest options by budget, purpose and destination.'],['One request','Send a request to Marsa and let the team coordinate the right provider.'],['Family circle','Share selected trip details with companions using permissions.'],['Trust network','Monitor partner quality, reliability and feedback.'],['Service continuity','Coordinate alternatives when a service is disrupted, with your approval.'],['Clear costs','Show service-by-service pricing and fees before confirmation.']],
    who: 'For individuals and organizations',
    whoD: 'For international visitors, families travelling from other governorates, patient companions, and organizations coordinating stays and transport for guests.',
    roadmap: 'How the ecosystem grows',
    phases: [['Foundation','Responsive website, stay and ride requests, support team and a focused partner network.'],['Operational intelligence','Digital journey file, change alerts, needs matching and partner quality tracking.'],['Network expansion','More cities, providers and services, plus tailored business solutions.'],['Regional growth','Enter new markets after validating service quality and a sustainable model.']],
    trust: 'The Marsa commitment',
    trustD: 'Clear service descriptions and costs, verified providers and transparent service responsibilities. Availability and pricing are confirmed before a booking is finalized.',
    ctaStay: 'Explore stays', ctaMove: 'Request transport', ctaHelp: 'Contact support',
    note: 'Some capabilities are part of the future roadmap and are not yet active or bookable.'
  }
};

const icons = [Building2, CarFront, Headset, ClipboardCheck, Layers3];
const smartIcons = [Sparkles, ClipboardCheck, HeartHandshake, ShieldCheck, ArrowUpRight, Globe2];

export function MarsaEcosystem({ lang, onExplore, onTransport, onSupport }: Props) {
  const c = copy[lang];
  return <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14">
    <div className="max-w-3xl mx-auto text-center space-y-4">
      <p className="text-xs tracking-[.22em] uppercase font-semibold text-[#9A773B]">{c.eyebrow}</p>
      <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0E1F36]">{c.title}</h2>
      <p className="text-sm sm:text-base leading-8 text-[#5D6A7B]">{c.intro}</p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button onClick={onExplore} className="rounded-lg bg-[#0E1F36] text-white px-5 py-3 text-sm font-semibold hover:bg-[#173050]">{c.ctaStay}</button>
        <button onClick={onTransport} className="rounded-lg border border-[#CDBB9A] text-[#0E1F36] px-5 py-3 text-sm font-semibold hover:bg-white">{c.ctaMove}</button>
        <button onClick={onSupport} className="rounded-lg border border-[#CDBB9A] text-[#0E1F36] px-5 py-3 text-sm font-semibold hover:bg-white">{c.ctaHelp}</button>
      </div>
    </div>

    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {[c.stay,c.move,c.care,c.id,c.control].map((title,i) => { const Icon=icons[i]; const desc=[c.stayD,c.moveD,c.careD,c.idD,c.controlD][i]; return <article key={title} className="rounded-2xl border border-[#E2D7C3] bg-white/90 p-5 space-y-3 shadow-sm"><div className="h-10 w-10 rounded-xl bg-[#F8F5EE] flex items-center justify-center text-[#9A773B]"><Icon size={20}/></div><h3 className="font-semibold text-[#0E1F36]">{title}</h3><p className="text-xs leading-6 text-[#5D6A7B]">{desc}</p></article>; })}
    </div>

    <div className="rounded-3xl bg-[#0E1F36] text-[#FCFBF8] p-6 sm:p-10">
      <div className="max-w-2xl mb-8"><p className="text-xs tracking-widest text-[#D5B77E]">MARSA JOURNEY</p><h3 className="font-editorial text-3xl sm:text-4xl mt-2">{c.journey}</h3></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{c.stages.map(([title,desc],i)=><div key={title} className="border-s border-[#B89352]/60 ps-4"><span className="text-xs text-[#D5B77E]">0{i+1}</span><h4 className="font-semibold mt-1">{title}</h4><p className="text-xs leading-6 text-white/65 mt-2">{desc}</p></div>)}</div>
    </div>

    <div className="space-y-7">
      <div className="text-center"><p className="text-xs tracking-widest text-[#9A773B]">THE MARSA EXPERIENCE</p><h3 className="font-editorial text-3xl sm:text-4xl text-[#0E1F36] mt-2">{c.smart}</h3></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{c.smartItems.map(([title,desc],i)=>{const Icon=smartIcons[i];return <article key={title} className="rounded-2xl bg-white/85 border border-[#E2D7C3] p-5 flex gap-3"><Icon className="text-[#9A773B] shrink-0 mt-1" size={19}/><div><h4 className="font-semibold text-sm text-[#0E1F36]">{title}</h4><p className="text-xs leading-6 text-[#5D6A7B] mt-2">{desc}</p></div></article>;})}</div>
    </div>

    <div className="grid lg:grid-cols-2 gap-6">
      <article className="rounded-2xl bg-[#F1EBDD] p-7 sm:p-9"><p className="text-xs tracking-widest text-[#8C6521]">WHO WE SERVE</p><h3 className="font-editorial text-3xl text-[#0E1F36] mt-2">{c.who}</h3><p className="text-sm leading-7 text-[#465568] mt-4">{c.whoD}</p></article>
      <article className="rounded-2xl bg-white/90 border border-[#E2D7C3] p-7 sm:p-9"><div className="flex items-center gap-2 text-[#9A773B]"><ShieldCheck size={19}/><p className="text-xs tracking-widest">{c.trust}</p></div><p className="text-sm leading-7 text-[#465568] mt-4">{c.trustD}</p></article>
    </div>

    <div className="space-y-7">
      <div className="text-center"><p className="text-xs tracking-widest text-[#9A773B]">ROADMAP</p><h3 className="font-editorial text-3xl sm:text-4xl text-[#0E1F36] mt-2">{c.roadmap}</h3></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">{c.phases.map(([title,desc],i)=><article key={title} className="rounded-2xl border border-[#E2D7C3] bg-white/85 p-5"><span className="font-mono text-xs text-[#9A773B]">PHASE 0{i+1}</span><h4 className="font-semibold text-[#0E1F36] mt-3">{title}</h4><p className="text-xs leading-6 text-[#5D6A7B] mt-2">{desc}</p></article>)}</div>
    </div>
    <p className="text-center text-[11px] leading-6 text-[#7A8491] max-w-3xl mx-auto">{c.note}</p>
  </section>;
}

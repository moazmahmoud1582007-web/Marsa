import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Bell,
  Briefcase,
  Car,
  Compass,
  Globe,
  History,
  MessageSquare,
  User as UserIcon,
} from 'lucide-react';
import {
  AppRole,
  BookingRecord,
  BookingStatus,
  Currency,
  FeedbackRecord,
  IncidentCategory,
  IncidentRecord,
  Language,
  NotificationRecord,
  PartnerDispatchRecord,
  PartnerRecord,
  PropertyRecord,
  ScreenId,
  SearchCriteria,
  SupportMessageRecord,
  TransportRequestRecord,
  UserProfileData,
  VisitPurpose,
  VisitorType,
} from './types';
import {
  INITIAL_BOOKINGS,
  INITIAL_DISPATCHES,
  INITIAL_FEEDBACK,
  INITIAL_INCIDENTS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_PROPERTIES,
  INITIAL_TRANSPORT,
  PURPOSE_PACKS,
} from './data/catalog';
import { getCopy } from './data/translations';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import { calculateNights, generateCode, getInitials, getTodayPlus } from './lib/currency';
import { BrandMark, ErrorBoundary, StayPassModal } from './components/ui/Primitives';
import {
  OnboardingScreen,
  SplashScreen,
  VisitorTypeScreen,
  VisitPurposeScreen,
} from './components/screens/EntryScreens';
import {
  AccommodationDetailsScreen,
  AccommodationResultsScreen,
  SearchAccommodationScreen,
} from './components/screens/DiscoveryScreens';
import {
  BookingRequestScreen,
  ConfirmationScreen,
  PaymentScreen,
} from './components/screens/CheckoutScreens';
import {
  BookingHistoryScreen,
  MyJourneyScreen,
  NotificationsScreen,
  ProfileScreen,
  SupportScreen,
  TransportScreen,
} from './components/screens/JourneyScreens';
import {
  AdminDashboardScreen,
  IncidentBackupScreen,
  PartnerManagementScreen,
} from './components/screens/OperationsScreens';
import { MarsaEssentialsHub } from './components/MarsaEssentials';
import { MarsaEcosystem } from './components/MarsaEcosystem';
import { OfflineIndicator, PWAInstallButton } from './components/ui/PWAInstallButton';

const DEFAULT_PROFILE: UserProfileData = {
  uid: 'demo-visitor',
  displayName: 'Tariq El-Masry',
  email: 'visitor@example.com',
  phone: '+20 100 555 0194',
  nationality: 'United Kingdom',
  emergencyContactName: 'Layla El-Masry',
  emergencyContactPhone: '+44 7700 900123',
  visitorType: 'international',
  visitPurpose: 'business',
  preferredLanguage: 'en',
  preferredCurrency: 'USD',
  accessibilityNeeds: '',
  dietaryNotes: '',
  privacyShareMinimal: true,
};

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [lang, setLang] = useState<Language>(() => loadLocal('marsa_lang', 'en'));
  const [currency, setCurrency] = useState<Currency>(() => loadLocal('marsa_currency', 'USD'));
  const [role, setRole] = useState<AppRole>('customer');

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [profile, setProfile] = useState<UserProfileData>(() =>
    loadLocal('marsa_profile', DEFAULT_PROFILE)
  );
  const [visitorType, setVisitorType] = useState<VisitorType>('international');
  const [visitPurpose, setVisitPurpose] = useState<VisitPurpose>('tourism');

  const [criteria, setCriteria] = useState<SearchCriteria>({
    city: 'All',
    checkIn: getTodayPlus(3),
    checkOut: getTodayPlus(8),
    guests: 2,
    propertyType: 'all',
    maxBudgetUsd: 320,
    specialRequirements: '',
    accessibilityOnly: false,
  });

  const [properties, setProperties] = useState<PropertyRecord[]>(INITIAL_PROPERTIES);
  const [partners, setPartners] = useState<PartnerRecord[]>(INITIAL_PARTNERS);
  const [dispatches, setDispatches] = useState<PartnerDispatchRecord[]>(INITIAL_DISPATCHES);
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    loadLocal('marsa_bookings', INITIAL_BOOKINGS)
  );
  const [transports, setTransports] = useState<TransportRequestRecord[]>(() =>
    loadLocal('marsa_transports', INITIAL_TRANSPORT)
  );
  const [incidents, setIncidents] = useState<IncidentRecord[]>(() =>
    loadLocal('marsa_incidents', INITIAL_INCIDENTS)
  );
  const [messages, setMessages] = useState<SupportMessageRecord[]>(() =>
    loadLocal('marsa_messages', INITIAL_MESSAGES)
  );
  const [notifications, setNotifications] = useState<NotificationRecord[]>(() =>
    loadLocal('marsa_notifications', INITIAL_NOTIFICATIONS)
  );
  const [feedback, setFeedback] = useState<FeedbackRecord[]>(() =>
    loadLocal('marsa_feedback', INITIAL_FEEDBACK)
  );

  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(INITIAL_PROPERTIES[0].id);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [specialNotes, setSpecialNotes] = useState('');
  const [lastBooking, setLastBooking] = useState<BookingRecord | null>(null);
  const [passBooking, setPassBooking] = useState<BookingRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = getCopy(lang);
  const isAuthAdmin =
    !!authUser &&
    authUser.emailVerified &&
    authUser.email === BOOTSTRAPPED_ADMIN_EMAIL;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  // Sync RTL / LTR & language on <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('marsa_lang', JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('marsa_currency', JSON.stringify(currency));
  }, [currency]);

  // Persist local demo state for seamless refresh even when browsing unauthenticated
  useEffect(() => {
    localStorage.setItem('marsa_bookings', JSON.stringify(bookings));
    localStorage.setItem('marsa_transports', JSON.stringify(transports));
    localStorage.setItem('marsa_incidents', JSON.stringify(incidents));
    localStorage.setItem('marsa_messages', JSON.stringify(messages));
    localStorage.setItem('marsa_notifications', JSON.stringify(notifications));
    localStorage.setItem('marsa_feedback', JSON.stringify(feedback));
    localStorage.setItem('marsa_profile', JSON.stringify(profile));
  }, [bookings, transports, incidents, messages, notifications, feedback, profile]);

  // Startup Firebase connection check + auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        setProfile((prev) => ({
          ...prev,
          uid: user.uid,
          displayName: user.displayName || prev.displayName,
          email: user.email || prev.email,
        }));
        if (user.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
          setRole('admin');
        }
      }
    });
    return unsub;
  }, []);

  // Load user-scoped Firestore records once authenticated
  useEffect(() => {
    if (!authReady || !authUser) return;
    const uid = authUser.uid;
    const loadCloud = async () => {
      try {
        const bQuery = isAuthAdmin
          ? query(collection(db, 'bookings'), limit(50))
          : query(collection(db, 'bookings'), where('userId', '==', uid), limit(50));
        const bSnap = await getDocs(bQuery);
        if (!bSnap.empty) {
          const cloudBookings: BookingRecord[] = bSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId || uid),
              referenceCode: String(data.referenceCode || d.id),
              propertyId: String(data.propertyId || INITIAL_PROPERTIES[0].id),
              propertyNameEn: String(data.propertyNameEn || ''),
              propertyNameAr: String(data.propertyNameAr || data.propertyNameEn || ''),
              city: String(data.city || 'Cairo'),
              checkIn: String(data.checkIn || ''),
              checkOut: String(data.checkOut || ''),
              guests: Number(data.guests || 1),
              visitorType: (data.visitorType as VisitorType) || 'international',
              visitPurpose: (data.visitPurpose as VisitPurpose) || 'tourism',
              nights: Number(data.nights || 1),
              baseAmountUsd: Number(data.totalUsd || 0),
              serviceFeeUsd: 18,
              taxUsd: 0,
              addonsUsd: 0,
              selectedAddons: [],
              totalUsd: Number(data.totalUsd || 0),
              status: (data.status as BookingStatus) || 'pending_review',
              paymentMode: 'sandbox_authorized',
              specialRequests: String(data.specialRequests || ''),
              stayPassCode: String(data.stayPassCode || ''),
              createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
              updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
            };
          });
          setBookings(cloudBookings);
        }
      } catch (err) {
        console.warn('Cloud sync skipped (using local preview state):', err);
      }
    };
    void loadCloud();
  }, [authReady, authUser, isAuthAdmin]);

  const navigate = (next: ScreenId) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify(lang === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Signed in with Google');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Sign-in cancelled');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setRole('customer');
    notify(lang === 'ar' ? 'تم تسجيل الخروج' : 'Signed out');
  };

  const handleSaveProfile = async () => {
    if (!authUser) {
      notify(t.profile.saved);
      return;
    }
    try {
      await setDoc(doc(db, 'users', authUser.uid), {
        uid: authUser.uid,
        displayName: profile.displayName.slice(0, 120) || 'Visitor',
        visitorType: profile.visitorType,
        visitPurpose: profile.visitPurpose,
        preferredLanguage: lang,
        preferredCurrency: currency,
        accessibilityNeeds: profile.accessibilityNeeds.slice(0, 500),
        dietaryNotes: profile.dietaryNotes.slice(0, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'users', authUser.uid, 'private', 'info'), {
        uid: authUser.uid,
        email: (authUser.email || profile.email).slice(0, 200),
        phone: profile.phone.slice(0, 40),
        nationality: profile.nationality.slice(0, 80),
        emergencyContactName: profile.emergencyContactName.slice(0, 120),
        emergencyContactPhone: profile.emergencyContactPhone.slice(0, 40),
        privacyShareMinimal: profile.privacyShareMinimal,
        updatedAt: serverTimestamp(),
      });
      notify(t.profile.saved);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${authUser.uid}`);
    }
  };

  const handleSyncCloudSample = async () => {
    if (!authUser || !isAuthAdmin) {
      notify(
        lang === 'ar'
          ? 'تتطلب المزامنة تسجيل الدخول كمدير مخوّل'
          : 'Sign in with the authorized admin account to sync sample data.'
      );
      return;
    }
    try {
      const batch = writeBatch(db);
      INITIAL_PROPERTIES.forEach((p) => {
        batch.set(doc(db, 'properties', p.id), {
          id: p.id,
          nameEn: p.nameEn,
          nameAr: p.nameAr,
          city: p.city,
          districtEn: p.districtEn,
          districtAr: p.districtAr,
          type: p.type,
          nightlyRateUsd: p.nightlyRateUsd,
          serviceFeeUsd: p.serviceFeeUsd,
          available: p.available,
          backupPropertyId: p.backupPropertyId,
          backupDistanceKm: p.backupDistanceKm,
          rating: p.rating,
          updatedAt: serverTimestamp(),
        });
      });
      INITIAL_PARTNERS.slice(0, 4).forEach((pt) => {
        batch.set(doc(db, 'partners', pt.id), {
          id: pt.id,
          name: pt.name,
          category: pt.category,
          city: pt.city,
          status: pt.status,
          contractRateMarginPct: pt.contractRateMarginPct,
          backupTier: pt.backupTier,
          integrationMode: pt.integrationMode,
          slaMinutes: pt.slaMinutes,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      notify(lang === 'ar' ? 'تمت مزامنة الكتالوج والشركاء للسحابة' : 'Catalog & partners synced to Firestore');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'properties');
    }
  };

  const selectedProperty =
    properties.find((p) => p.id === selectedPropertyId) || properties[0];

  const computeCheckoutTotals = () => {
    const nights = calculateNights(criteria.checkIn, criteria.checkOut);
    const pack = PURPOSE_PACKS[visitPurpose];
    const addonsUsd = pack.addons
      .filter((a) => selectedAddons.includes(a.id))
      .reduce((sum, a) => sum + a.priceUsd, 0);
    const baseAmountUsd = selectedProperty.nightlyRateUsd * nights;
    const taxUsd = Math.round(
      (baseAmountUsd + selectedProperty.serviceFeeUsd + addonsUsd) *
        (selectedProperty.taxPct / 100)
    );
    const totalUsd = baseAmountUsd + selectedProperty.serviceFeeUsd + addonsUsd + taxUsd;
    return { nights, addonsUsd, baseAmountUsd, taxUsd, totalUsd };
  };

  const handleAuthorizeBooking = async () => {
    setSubmitting(true);
    const { nights, addonsUsd, baseAmountUsd, taxUsd, totalUsd } = computeCheckoutTotals();
    const id = `bk-${Date.now()}`;
    const referenceCode = generateCode('MRS');
    const stayPassCode = generateCode('PASS');
    const now = new Date().toISOString();

    const newBooking: BookingRecord = {
      id,
      userId: authUser?.uid || profile.uid,
      referenceCode,
      propertyId: selectedProperty.id,
      propertyNameEn: selectedProperty.nameEn,
      propertyNameAr: selectedProperty.nameAr,
      city: selectedProperty.city,
      checkIn: criteria.checkIn,
      checkOut: criteria.checkOut,
      guests: criteria.guests,
      visitorType,
      visitPurpose,
      nights,
      baseAmountUsd,
      serviceFeeUsd: selectedProperty.serviceFeeUsd,
      taxUsd,
      addonsUsd,
      selectedAddons: [...selectedAddons],
      totalUsd,
      status: 'pending_review',
      paymentMode: 'sandbox_authorized',
      specialRequests: specialNotes || criteria.specialRequirements,
      stayPassCode,
      createdAt: now,
      updatedAt: now,
    };

    try {
      if (authUser) {
        await setDoc(doc(db, 'bookings', id), {
          id,
          userId: authUser.uid,
          referenceCode,
          propertyId: selectedProperty.id,
          propertyNameEn: selectedProperty.nameEn.slice(0, 160),
          propertyNameAr: selectedProperty.nameAr.slice(0, 160),
          city: selectedProperty.city,
          checkIn: criteria.checkIn,
          checkOut: criteria.checkOut,
          guests: criteria.guests,
          visitorType,
          visitPurpose,
          nights,
          totalUsd,
          status: 'pending_review',
          paymentMode: 'sandbox_authorized',
          specialRequests: (specialNotes || criteria.specialRequirements).slice(0, 600),
          stayPassCode,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setBookings((prev) => [newBooking, ...prev]);
      setDispatches((prev) => [
        {
          id: `disp-${Date.now()}`,
          partnerId: selectedProperty.partnerId,
          bookingRef: referenceCode,
          guestInitials: getInitials(profile.displayName),
          checkIn: criteria.checkIn,
          checkOut: criteria.checkOut,
          guestCount: criteria.guests,
          serviceType: 'accommodation',
          roomOrVehicleTier: selectedProperty.type.replace('_', ' '),
          status: 'issued',
          contractPayoutUsd: selectedProperty.contractualCostUsd * nights,
          updatedAt: now,
        },
        ...prev,
      ]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          userId: newBooking.userId,
          titleEn: `Booking request ${referenceCode} received`,
          titleAr: `تم استلام طلب الحجز ${referenceCode}`,
          bodyEn: 'Marsa operations is reviewing contracted availability. No real card was charged.',
          bodyAr: 'فريق مرسي يراجع التوفر الفعلي مع الشريك المتعاقد. لم يتم خصم أي مبلغ حقيقي.',
          category: 'booking',
          read: false,
          createdAt: now,
        },
        ...prev,
      ]);
      setLastBooking(newBooking);
      setSelectedAddons([]);
      setSpecialNotes('');
      navigate('confirmation');
    } catch (err) {
      if (authUser) {
        console.warn('Firestore booking write failed, kept in local preview:', err);
      }
      setBookings((prev) => [newBooking, ...prev]);
      setLastBooking(newBooking);
      navigate('confirmation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestExtension = async (bookingId: string, newCheckOut: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, checkOut: newCheckOut, status: 'extension_requested' } : b
      )
    );
    if (authUser) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          checkOut: newCheckOut,
          status: 'extension_requested',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Extension sync note:', err);
      }
    }
    notify(lang === 'ar' ? 'تم إرسال طلب التمديد لمكتب العمليات' : 'Extension request submitted to Marsa operations');
  };

  const handleReportDisruption = async (
    booking: BookingRecord,
    category: IncidentCategory,
    summary: string
  ) => {
    const id = `inc-${Date.now()}`;
    const now = new Date().toISOString();
    const record: IncidentRecord = {
      id,
      userId: authUser?.uid || profile.uid,
      guestLabel: `Visitor · ${getInitials(profile.displayName)}`,
      bookingId: booking.id,
      bookingRef: booking.referenceCode,
      originalPropertyId: booking.propertyId,
      category,
      severity: 'high',
      summary,
      status: 'registered',
      createdAt: now,
      updatedAt: now,
    };

    if (authUser) {
      try {
        await setDoc(doc(db, 'incidents', id), {
          id,
          userId: authUser.uid,
          bookingId: booking.id,
          category,
          severity: 'high',
          summary: summary.slice(0, 500),
          status: 'registered',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Incident sync note:', err);
      }
    }

    setIncidents((prev) => [record, ...prev]);
    setBookings((prev) =>
      prev.map((b) => (b.id === booking.id ? { ...b, status: 'disrupted' } : b))
    );
    notify(
      lang === 'ar'
        ? 'تم تسجيل البلاغ وإشعار فريق البدائل'
        : 'Incident registered · Marsa operations team alerted'
    );
  };

  const handleCreateTransport = async (
    req: Omit<
      TransportRequestRecord,
      'id' | 'userId' | 'status' | 'meetupCode' | 'createdAt' | 'updatedAt'
    >
  ) => {
    const id = `tr-${Date.now()}`;
    const now = new Date().toISOString();
    const meetupCode = generateCode('MRS');
    const record: TransportRequestRecord = {
      ...req,
      id,
      userId: authUser?.uid || profile.uid,
      status: 'requested',
      meetupCode,
      createdAt: now,
      updatedAt: now,
    };
    if (authUser) {
      try {
        await setDoc(doc(db, 'transportRequests', id), {
          id,
          userId: authUser.uid,
          bookingId: req.bookingId || '',
          type: req.type,
          pickupLocation: req.pickupLocation.slice(0, 200),
          dropoffLocation: req.dropoffLocation.slice(0, 200),
          pickupDateTime: req.pickupDateTime,
          flightNumber: (req.flightNumber || '').slice(0, 24),
          passengers: req.passengers,
          vehicleTier: req.vehicleTier,
          providerAdapter: req.providerAdapter,
          fareUsd: req.fareUsd,
          status: 'requested',
          meetupCode,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Transport sync note:', err);
      }
    }
    setTransports((prev) => [record, ...prev]);
    notify(lang === 'ar' ? 'تم استلام طلب النقل بنجاح' : `Transfer requested · Code ${meetupCode}`);
  };

  const handleSendMessage = async (subject: string, body: string, isEmergency: boolean) => {
    const id = `msg-${Date.now()}`;
    const now = new Date().toISOString();
    const msg: SupportMessageRecord = {
      id,
      userId: authUser?.uid || profile.uid,
      senderRole: 'customer',
      senderName: profile.displayName,
      subject,
      body,
      isEmergency,
      bookingRef: bookings[0]?.referenceCode,
      createdAt: now,
    };
    if (authUser) {
      try {
        await setDoc(doc(db, 'supportMessages', id), {
          id,
          userId: authUser.uid,
          senderRole: 'customer',
          senderName: profile.displayName.slice(0, 100),
          subject: subject.slice(0, 120),
          body: body.slice(0, 1500),
          isEmergency,
          bookingRef: bookings[0]?.referenceCode || '',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Support message sync note:', err);
      }
    }
    setMessages((prev) => [...prev, msg]);
    notify(
      isEmergency
        ? lang === 'ar'
          ? 'تم تصعيد رسالتك للطوارئ فوراً'
          : 'Escalated immediately to Cairo 24/7 duty coordinator'
        : lang === 'ar'
          ? 'تم إرسال رسالتك لمكتب مرسي'
          : 'Message sent to Marsa Support Desk'
    );
  };

  const handleUpdateBookingStatus = (id: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    notify(`${t.status[status]}`);
  };

  const handleUpdatePropertyPricing = (id: string, nightlyRateUsd: number, available: boolean) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, nightlyRateUsd, available } : p))
    );
  };

  const handleTogglePartnerStatus = (id: string, status: PartnerRecord['status']) => {
    setPartners((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    notify(t.status[status]);
  };

  const handleAddPartner = (
    name: string,
    category: PartnerRecord['category'],
    city: string
  ) => {
    setPartners((prev) => [
      {
        id: `part-${Date.now()}`,
        name,
        category,
        city,
        status: 'pending',
        contractRateMarginPct: 18,
        backupTier: 'standard',
        integrationMode: 'contract_portal',
        slaMinutes: 30,
        activeUnits: 5,
        reliabilityPct: 95.0,
        updatedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    notify(lang === 'ar' ? 'تمت إضافة الشريك بانتظار الاعتماد' : 'Partner added pending approval');
  };

  const handleApproveReplacement = (incidentId: string, replacementPropertyId: string) => {
    const rep = properties.find((p) => p.id === replacementPropertyId);
    const inc = incidents.find((i) => i.id === incidentId);
    setIncidents((prev) =>
      prev.map((i) =>
        i.id === incidentId
          ? {
              ...i,
              status: 'guest_notified',
              proposedPropertyId: replacementPropertyId,
              approvedByUid: authUser?.uid || 'staff-authorized',
              approvedByName: profile.displayName,
              resolutionNote: `Approved replacement at ${rep?.nameEn || 'vetted partner'}. Guest notified via Marsa Desk.`,
              updatedAt: new Date().toISOString(),
            }
          : i
      )
    );
    if (inc && rep) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === inc.bookingId
            ? {
                ...b,
                status: 'reassigned',
                propertyId: rep.id,
                propertyNameEn: rep.nameEn,
                propertyNameAr: rep.nameAr,
              }
            : b
        )
      );
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          userId: inc.userId,
          titleEn: 'Approved backup accommodation ready',
          titleAr: 'تم اعتماد السكن البديل المضمون',
          bodyEn: `Authorized Marsa staff reassigned ${inc.bookingRef} to ${rep.nameEn}.`,
          bodyAr: `اعتمد فريق مرسي نقل الحجز ${inc.bookingRef} إلى ${rep.nameAr}.`,
          category: 'backup',
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
    notify(
      lang === 'ar'
        ? 'تم اعتماد البديل وإشعار العميل'
        : 'Replacement approved & guest notified'
    );
  };

  const handleResolveIncident = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === incidentId ? { ...i, status: 'resolved' } : i))
    );
    notify(t.status.resolved);
  };

  const handleSubmitFeedback = (bookingId: string, rating: number, comment: string) => {
    setFeedback((prev) => [
      {
        id: `fb-${Date.now()}`,
        userId: authUser?.uid || profile.uid,
        bookingId,
        guestLabel: `Visitor · ${getInitials(profile.displayName)}`,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen flex flex-col marsa-heritage-canvas text-[#142233]">
        <OfflineIndicator lang={lang} />
        {/* Persistent Visible Egyptian Civilizational Backdrop */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden no-print"
        >
          <img
            src="/src/assets/images/egypt_civilization_bg_1797759649776.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F8F5EE]/38 via-[#F8F5EE]/58 to-[#F8F5EE]/74" />
        </div>

        {/* Top Bar Contract: Exactly 3 zones — [Brand] — [5 single-line nav links] — [1 primary action] */}
        <header className="sticky top-0 z-40 h-16 bg-[#FCFBF8]/88 backdrop-blur-md border-b border-[#E2D7C3]/90 no-print">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
            {/* Zone 1: Brand wordmark only */}
            <button
              onClick={() => navigate('splash')}
              className="whitespace-nowrap shrink-0 focus:outline-none"
            >
              <BrandMark lang={lang} />
            </button>

            {/* Zone 2: 5 concise single-line nav links */}
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#334254]">
              <button
                onClick={() => navigate('results')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0E1F36] ${
                  screen === 'results' || screen === 'details' || screen === 'search'
                    ? 'text-[#0E1F36] underline underline-offset-8 decoration-[#B89352]'
                    : ''
                }`}
              >
                {t.navExplore}
              </button>
              <button
                onClick={() => navigate('journey')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0E1F36] ${
                  screen === 'journey'
                    ? 'text-[#0E1F36] underline underline-offset-8 decoration-[#B89352]'
                    : ''
                }`}
              >
                {t.navJourney}
              </button>
              <button
                onClick={() => navigate('transport')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0E1F36] ${
                  screen === 'transport'
                    ? 'text-[#0E1F36] underline underline-offset-8 decoration-[#B89352]'
                    : ''
                }`}
              >
                {t.navTransport}
              </button>
              <button
                onClick={() => navigate('support')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0E1F36] ${
                  screen === 'support'
                    ? 'text-[#0E1F36] underline underline-offset-8 decoration-[#B89352]'
                    : ''
                }`}
              >
                {t.navSupport}
              </button>
              <button
                onClick={() => navigate('admin')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0E1F36] ${
                  screen === 'admin' || screen === 'partners' || screen === 'incidents'
                    ? 'text-[#0E1F36] underline underline-offset-8 decoration-[#B89352]'
                    : ''
                }`}
              >
                {t.navAdmin}
              </button>
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => navigate('visit_purpose')}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0E1F36] text-white text-xs font-medium hover:bg-[#173050] transition-colors whitespace-nowrap shrink-0"
              >
                {t.ctaPlan}
              </button>
            </div>
          </div>
        </header>

        {/* Quiet Sub-Toolbar for Locale, Currency, Notifications, History & Profile */}
        <div className="relative z-10 border-b border-[#E2D7C3]/75 bg-[#FCFBF8]/65 backdrop-blur-sm no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-4 text-xs text-[#5D6A7B] overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-4 whitespace-nowrap shrink-0">
              <button
                onClick={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
                className="inline-flex items-center gap-1.5 font-medium text-[#0E1F36] hover:text-[#8C6521] whitespace-nowrap"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{lang === 'en' ? 'العربية' : 'English'}</span>
              </button>
              <span aria-hidden="true">·</span>
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="bg-transparent font-mono font-medium text-[#0E1F36] focus:outline-none cursor-pointer"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="EGP">EGP</option>
              </select>
            </div>

            <div className="flex items-center gap-4 whitespace-nowrap shrink-0">
              <PWAInstallButton lang={lang} compact />
              <span aria-hidden="true">·</span>
              <button
                onClick={() => navigate('history')}
                className="inline-flex items-center gap-1 hover:text-[#0E1F36]"
              >
                <History className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'السجل' : 'History'}</span>
              </button>
              <button
                onClick={() => navigate('notifications')}
                className="inline-flex items-center gap-1 hover:text-[#0E1F36]"
              >
                <Bell className="h-3.5 w-3.5" />
                <span>
                  {lang === 'ar' ? 'إشعارات' : 'Alerts'}
                  {unreadCount > 0 ? ` (${unreadCount})` : ''}
                </span>
              </button>
              <button
                onClick={() => navigate('profile')}
                className="inline-flex items-center gap-1 font-medium text-[#0E1F36] hover:text-[#8C6521]"
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span>{t.roles[role]}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Screen Viewport */}
        <main className="relative z-10 flex-1 pb-20 md:pb-12">
          {screen === 'splash' && (
            <>
              <SplashScreen
                lang={lang}
                currency={currency}
                visitorType={visitorType}
                visitPurpose={visitPurpose}
                onSetVisitorType={setVisitorType}
                onSetVisitPurpose={setVisitPurpose}
                onNavigate={navigate}
              />
              <MarsaEcosystem
                lang={lang}
                onExplore={() => navigate('search')}
                onTransport={() => navigate('transport')}
                onSupport={() => navigate('support')}
              />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                <MarsaEssentialsHub
                  lang={lang}
                  currency={currency}
                  visitorType={visitorType}
                  visitPurpose={visitPurpose}
                  activeBooking={bookings[0]}
                />
              </div>
            </>
          )}
          {screen === 'onboarding' && (
            <OnboardingScreen
              lang={lang}
              currency={currency}
              visitorType={visitorType}
              visitPurpose={visitPurpose}
              onSetVisitorType={setVisitorType}
              onSetVisitPurpose={setVisitPurpose}
              onNavigate={navigate}
            />
          )}
          {screen === 'visitor_type' && (
            <VisitorTypeScreen
              lang={lang}
              currency={currency}
              visitorType={visitorType}
              visitPurpose={visitPurpose}
              onSetVisitorType={(vt) => {
                setVisitorType(vt);
                setProfile((p) => ({ ...p, visitorType: vt }));
                if (vt === 'egyptian') setCurrency('EGP');
              }}
              onSetVisitPurpose={setVisitPurpose}
              onNavigate={navigate}
            />
          )}
          {screen === 'visit_purpose' && (
            <VisitPurposeScreen
              lang={lang}
              currency={currency}
              visitorType={visitorType}
              visitPurpose={visitPurpose}
              onSetVisitorType={setVisitorType}
              onSetVisitPurpose={(vp) => {
                setVisitPurpose(vp);
                setProfile((p) => ({ ...p, visitPurpose: vp }));
              }}
              onNavigate={navigate}
            />
          )}
          {screen === 'search' && (
            <SearchAccommodationScreen
              lang={lang}
              currency={currency}
              criteria={criteria}
              onChangeCriteria={setCriteria}
              onSearchSubmit={() => navigate('results')}
            />
          )}
          {screen === 'results' && (
            <AccommodationResultsScreen
              lang={lang}
              currency={currency}
              criteria={criteria}
              properties={properties}
              visitPurpose={visitPurpose}
              onChangeCriteria={setCriteria}
              onSelectProperty={(id) => {
                setSelectedPropertyId(id);
                navigate('details');
              }}
              onEditSearch={() => navigate('search')}
            />
          )}
          {screen === 'details' && (
            <AccommodationDetailsScreen
              lang={lang}
              currency={currency}
              property={selectedProperty}
              allProperties={properties}
              criteria={criteria}
              visitPurpose={visitPurpose}
              selectedAddons={selectedAddons}
              onToggleAddon={(id) =>
                setSelectedAddons((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
              onBack={() => navigate('results')}
              onRequestBooking={() => navigate('booking_request')}
            />
          )}
          {screen === 'booking_request' && (
            <BookingRequestScreen
              lang={lang}
              currency={currency}
              property={selectedProperty}
              criteria={criteria}
              visitPurpose={visitPurpose}
              selectedAddons={selectedAddons}
              profile={profile}
              onUpdateProfile={(u) => setProfile((p) => ({ ...p, ...u }))}
              specialNotes={specialNotes}
              onChangeNotes={setSpecialNotes}
              onBack={() => navigate('details')}
              onContinue={() => navigate('payment')}
            />
          )}
          {screen === 'payment' && (
            <PaymentScreen
              lang={lang}
              currency={currency}
              totalUsd={computeCheckoutTotals().totalUsd}
              guestName={profile.displayName}
              submitting={submitting}
              onBack={() => navigate('booking_request')}
              onAuthorize={() => void handleAuthorizeBooking()}
            />
          )}
          {screen === 'confirmation' && (
            <ConfirmationScreen
              lang={lang}
              booking={lastBooking || bookings[0] || null}
              onOpenPass={() => setPassBooking(lastBooking || bookings[0] || null)}
              onGoJourney={() => navigate('journey')}
              onGoTransport={() => navigate('transport')}
            />
          )}
          {screen === 'journey' && (
            <MyJourneyScreen
              lang={lang}
              currency={currency}
              visitorType={visitorType}
              visitPurpose={visitPurpose}
              bookings={bookings}
              properties={properties}
              transports={transports}
              messages={messages}
              onOpenPass={(b) => setPassBooking(b)}
              onRequestExtension={(id, dt) => void handleRequestExtension(id, dt)}
              onReportDisruption={(bk, cat, sum) => void handleReportDisruption(bk, cat, sum)}
              onGoSupport={() => navigate('support')}
              onGoTransport={() => navigate('transport')}
              onGoSearch={() => navigate('search')}
            />
          )}
          {screen === 'transport' && (
            <TransportScreen
              lang={lang}
              currency={currency}
              transports={transports}
              properties={properties}
              activeBookingId={bookings[0]?.id}
              onCreateTransport={(req) => void handleCreateTransport(req)}
            />
          )}
          {screen === 'support' && (
            <SupportScreen
              lang={lang}
              messages={messages}
              activeBookingRef={bookings[0]?.referenceCode}
              onSendMessage={(s, b, e) => void handleSendMessage(s, b, e)}
            />
          )}
          {screen === 'notifications' && (
            <NotificationsScreen
              lang={lang}
              notifications={notifications}
              onMarkAllRead={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
              }
            />
          )}
          {screen === 'profile' && (
            <ProfileScreen
              lang={lang}
              currency={currency}
              role={role}
              userSignedIn={!!authUser}
              authEmail={authUser?.email}
              profile={profile}
              onUpdateProfile={(u) => setProfile((p) => ({ ...p, ...u }))}
              onSaveProfile={() => void handleSaveProfile()}
              onSetLang={setLang}
              onSetCurrency={setCurrency}
              onSetRole={setRole}
              onSignIn={() => void handleSignIn()}
              onSignOut={() => void handleSignOut()}
            />
          )}
          {screen === 'history' && (
            <BookingHistoryScreen
              lang={lang}
              currency={currency}
              bookings={bookings}
              feedback={feedback}
              onSubmitFeedback={handleSubmitFeedback}
              onOpenPass={(b) => setPassBooking(b)}
            />
          )}
          {screen === 'admin' && (
            <AdminDashboardScreen
              lang={lang}
              currency={currency}
              role={role}
              bookings={bookings}
              properties={properties}
              incidents={incidents}
              feedback={feedback}
              canSyncCloud={isAuthAdmin}
              onSyncCloud={() => void handleSyncCloudSample()}
              onUpdateBookingStatus={handleUpdateBookingStatus}
              onUpdatePropertyPricing={handleUpdatePropertyPricing}
              onOpenIncidents={() => navigate('incidents')}
              onOpenPartners={() => navigate('partners')}
            />
          )}
          {screen === 'partners' && (
            <PartnerManagementScreen
              lang={lang}
              role={role}
              partners={partners}
              dispatches={dispatches}
              onTogglePartnerStatus={handleTogglePartnerStatus}
              onAddPartner={handleAddPartner}
            />
          )}
          {screen === 'incidents' && (
            <IncidentBackupScreen
              lang={lang}
              currency={currency}
              role={role}
              incidents={incidents}
              properties={properties}
              onApproveReplacement={handleApproveReplacement}
              onResolveIncident={handleResolveIncident}
            />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="relative z-10 hidden md:block border-t border-[#E2D7C3] bg-[#FCFBF8]/88 backdrop-blur-md no-print">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5D6A7B]">
            <span>
              © {new Date().getFullYear()} {t.brand} · {t.brandTag}
            </span>
            <div className="flex items-center gap-6">
              <button onClick={() => navigate('incidents')} className="hover:text-[#0E1F36]">
                {t.incidents.title}
              </button>
              <button onClick={() => navigate('partners')} className="hover:text-[#0E1F36]">
                {t.partners.title}
              </button>
              <button onClick={() => navigate('onboarding')} className="hover:text-[#0E1F36]">
                {lang === 'ar' ? 'كيف نعمل' : 'How it works'}
              </button>
            </div>
            <span>{t.demoNotice}</span>
          </div>
        </footer>

        {/* Mobile Bottom Tab Bar (4 tabs, ergonomic thumb zone, respecting 15% sticky height cap) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#FCFBF8]/95 backdrop-blur-md border-t border-[#E2D7C3] grid grid-cols-5 items-center no-print">
          {[
            { id: 'results' as ScreenId, icon: Compass, label: t.navExplore },
            { id: 'journey' as ScreenId, icon: Briefcase, label: t.navJourney },
            { id: 'transport' as ScreenId, icon: Car, label: t.navTransport },
            { id: 'support' as ScreenId, icon: MessageSquare, label: t.navSupport },
            { id: 'admin' as ScreenId, icon: UserIcon, label: t.navAdmin },
          ].map(({ id, icon: Icon, label }) => {
            const active = screen === id;
            return (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={`flex flex-col items-center justify-center h-full transition-colors ${
                  active ? 'text-[#0E1F36]' : 'text-[#5D6A7B]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.7} />
                <span className="text-[10px] font-medium mt-0.5 truncate max-w-[68px]">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Global Digital Stay Pass Modal */}
        <StayPassModal
          open={!!passBooking}
          onClose={() => setPassBooking(null)}
          booking={passBooking}
          property={properties.find((p) => p.id === passBooking?.propertyId)}
          lang={lang}
          guestName={profile.displayName}
        />

        {/* Subtle Transient Action Confirmation Toast */}
        {toast && (
          <div className="fixed bottom-18 md:bottom-6 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-50 px-5 py-2.5 rounded-lg bg-[#0E1F36] text-[#FCFBF8] text-xs font-medium shadow-lg animate-settle whitespace-nowrap">
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

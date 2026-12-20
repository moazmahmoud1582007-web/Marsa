export type Language = 'en' | 'ar';
export type Currency = 'USD' | 'EUR' | 'GBP' | 'EGP';
export type AppRole = 'customer' | 'employee' | 'admin' | 'partner';

export type VisitorType = 'international' | 'egyptian';
export type VisitPurpose =
  | 'tourism'
  | 'medical'
  | 'education'
  | 'business'
  | 'government'
  | 'family'
  | 'other';

export type CityName =
  | 'Cairo'
  | 'New Cairo'
  | 'Giza'
  | 'Alexandria'
  | 'Luxor'
  | 'Aswan'
  | 'Sharm El Sheikh';

export type PropertyType =
  | 'hotel'
  | 'serviced_apartment'
  | 'executive_residence'
  | 'medical_suite';

export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'visitor_type'
  | 'visit_purpose'
  | 'search'
  | 'results'
  | 'details'
  | 'booking_request'
  | 'payment'
  | 'confirmation'
  | 'journey'
  | 'transport'
  | 'support'
  | 'notifications'
  | 'profile'
  | 'history'
  | 'admin'
  | 'partners'
  | 'incidents';

export type BookingStatus =
  | 'pending_review'
  | 'confirmed'
  | 'checked_in'
  | 'extension_requested'
  | 'disrupted'
  | 'reassigned'
  | 'completed'
  | 'cancelled';

export type TransportType =
  | 'airport_pickup'
  | 'airport_to_stay'
  | 'scheduled_ride'
  | 'medical_shuttle';

export type VehicleTier =
  | 'executive_sedan'
  | 'family_van'
  | 'accessible_van'
  | 'business_suv';

export type ProviderAdapter =
  | 'qafila_fleet'
  | 'indrive_api_ready'
  | 'careem_partner_slot';

export type IncidentCategory =
  | 'accommodation_cancelled'
  | 'transport_delay'
  | 'room_unavailable'
  | 'provider_issue';

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export type IncidentStatus =
  | 'registered'
  | 'team_alerted'
  | 'evaluating_alternatives'
  | 'awaiting_approval'
  | 'approved_replacement'
  | 'guest_notified'
  | 'resolved';

export interface PropertyRecord {
  id: string;
  nameEn: string;
  nameAr: string;
  city: CityName;
  districtEn: string;
  districtAr: string;
  addressEn: string;
  addressAr: string;
  landmarkEn: string;
  landmarkAr: string;
  type: PropertyType;
  nightlyRateUsd: number;
  contractualCostUsd: number;
  serviceFeeUsd: number;
  taxPct: number;
  maxGuests: number;
  bedrooms: number;
  sizeSqm: number;
  rating: number;
  reviewsCount: number;
  available: boolean;
  imageUrl: string;
  secondaryImages: string[];
  descriptionEn: string;
  descriptionAr: string;
  amenitiesEn: string[];
  amenitiesAr: string[];
  bestForPurposes: VisitPurpose[];
  backupPropertyId: string;
  backupDistanceKm: number;
  backupReadinessMinutes: number;
  partnerId: string;
  proximityNoteEn: string;
  proximityNoteAr: string;
  accessibilityReady: boolean;
  fastTrackEligible: boolean;
}

export interface SearchCriteria {
  city: CityName | 'All';
  checkIn: string;
  checkOut: string;
  guests: number;
  propertyType: PropertyType | 'all';
  maxBudgetUsd: number;
  specialRequirements: string;
  accessibilityOnly: boolean;
}

export interface BookingRecord {
  id: string;
  userId: string;
  referenceCode: string;
  propertyId: string;
  propertyNameEn: string;
  propertyNameAr: string;
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  visitorType: VisitorType;
  visitPurpose: VisitPurpose;
  nights: number;
  baseAmountUsd: number;
  serviceFeeUsd: number;
  taxUsd: number;
  addonsUsd: number;
  selectedAddons: string[];
  totalUsd: number;
  status: BookingStatus;
  paymentMode: 'sandbox_authorized' | 'sandbox_pending';
  specialRequests: string;
  stayPassCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransportRequestRecord {
  id: string;
  userId: string;
  bookingId?: string;
  type: TransportType;
  pickupLocation: string;
  dropoffLocation: string;
  dropoffAddressAr?: string;
  pickupDateTime: string;
  flightNumber?: string;
  passengers: number;
  vehicleTier: VehicleTier;
  providerAdapter: ProviderAdapter;
  fareUsd: number;
  status: 'requested' | 'assigned' | 'en_route' | 'completed' | 'cancelled';
  meetupCode: string;
  driverAlias?: string;
  vehiclePlate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IncidentRecord {
  id: string;
  userId: string;
  guestLabel: string;
  bookingId: string;
  bookingRef: string;
  originalPropertyId: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  summary: string;
  status: IncidentStatus;
  proposedPropertyId?: string;
  proposedDeltaUsd?: number;
  approvedByUid?: string;
  approvedByName?: string;
  resolutionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportMessageRecord {
  id: string;
  userId: string;
  senderRole: 'customer' | 'employee' | 'admin';
  senderName: string;
  subject?: string;
  body: string;
  isEmergency: boolean;
  bookingRef?: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  category: 'booking' | 'transport' | 'backup' | 'support';
  read: boolean;
  createdAt: string;
}

export interface PartnerRecord {
  id: string;
  name: string;
  category: 'accommodation' | 'transportation' | 'medical_support' | 'concierge';
  city: string;
  status: 'approved' | 'pending' | 'suspended';
  contractRateMarginPct: number;
  backupTier: 'primary' | 'backup_ready' | 'standard';
  integrationMode: 'contract_portal' | 'api_ready_indrive' | 'manual_dispatch';
  slaMinutes: number;
  activeUnits: number;
  reliabilityPct: number;
  updatedAt: string;
}

export interface PartnerDispatchRecord {
  id: string;
  partnerId: string;
  bookingRef: string;
  guestInitials: string;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  serviceType: 'accommodation' | 'transfer';
  roomOrVehicleTier: string;
  status: 'issued' | 'acknowledged' | 'fulfilled' | 'flagged_issue';
  contractPayoutUsd: number;
  updatedAt: string;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  nationality: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  visitorType: VisitorType;
  visitPurpose: VisitPurpose;
  preferredLanguage: Language;
  preferredCurrency: Currency;
  accessibilityNeeds: string;
  dietaryNotes: string;
  privacyShareMinimal: boolean;
}

export interface FeedbackRecord {
  id: string;
  userId: string;
  bookingId?: string;
  guestLabel: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PurposePack {
  purpose: VisitPurpose;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  addons: {
    id: string;
    labelEn: string;
    labelAr: string;
    priceUsd: number;
    noteEn: string;
    noteAr: string;
  }[];
  guidanceEn: string;
  guidanceAr: string;
}

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profileCompleted: boolean;
  emailVerified: boolean;
  verificationRequired?: boolean;
  locationId?: string;
  area?: string;
  locationLabel?: string;
  locationLabelEn?: string;
  gender?: "undisclosed" | "male" | "female" | "other";
  roles: string[];
  volunteerPermissions?: string[];
  notificationConsent: boolean;
}
export interface SessionResponse {
  user: ApiUser;
  csrf: string;
}
export interface Acknowledgment {
  message: string;
}
export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
}
export interface Items<T> {
  items: T[];
  nextCursor?: string | null;
  total?: number;
}
export interface DonorCard {
  id: string;
  name: string;
  bloodGroup: string;
  area: string;
  locationLabel?: string;
  locationLabelEn?: string;
  available: boolean;
  availabilityConfirmedAt?: string;
  verified: boolean;
}
export interface DonorProfile {
  _id: string;
  user: string;
  displayName: string;
  bloodGroup: string;
  area: string;
  locationLabel?: string;
  locationLabelEn?: string;
  locationId?: string;
  available: boolean;
  availabilityConfirmedAt?: string;
  verified: boolean;
  directoryConsent: boolean;
  contactConsent: boolean;
  notificationConsent: boolean;
  lastDonation?: string;
}
export interface BloodRequest {
  patientReason?: string;
  patientAge?: number;
  hemoglobin?: number;
  publicDetailsConsent?: boolean;
  representativeRelationship?: string;
  familyFeedback?: import("@/features/coordination/api/volunteer.api").FamilyFeedback;
  coordinatorManaged?: boolean;
  canViewResponses?: boolean;
  submittedOnBehalf?: boolean;
  referral?: {
    source: string;
    sourceUrl?: string;
    verifiedByPhone: boolean;
    representativeConsent: boolean;
  };
  id: string;
  _id?: string;
  owner?: string;
  representative?: string;
  contact?: string;
  bloodGroup: string;
  component: string;
  units: number;
  hospital: string;
  area: string;
  locationLabel?: string;
  locationLabelEn?: string;
  locationId?: string;
  requiredAt: string;
  timing?: "asap" | "scheduled";
  expiresAt?: string;
  urgency: string;
  status: string;
  createdAt: string;
  instructions?: string;
  contactConsent?: boolean;
  shareContactWithMembers?: boolean;
}
export interface DonorResponse {
  id: string;
  response: string;
  name?: string;
  phone?: string;
}
export interface DonationRecord {
  _id: string;
  date: string;
  hospital: string;
  locationId: string;
  area?: string;
  locationLabel?: string;
  locationLabelEn?: string;
  request?: string;
  status: "pending" | "verified" | "rejected";
}
export interface InAppNotification {
  _id: string;
  text: string;
  read: boolean;
}
export interface ModerationQueue {
  requestsTotal?: number;
  donorsTotal?: number;
  requestsNextCursor?: string | null;
  donorsNextCursor?: string | null;
  requests: BloodRequest[];
  donors: DonorProfile[];
}
export interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  roles: string[];
  volunteerPermissions?: string[];
  areas: string[];
  profileCompleted: boolean;
}
export interface LocationRecord {
  _id: string;
  name: string;
  kind: string;
  parent?: string;
  sourceUrl: string;
  verifiedAt: string;
}
export interface AuditRecord {
  _id: string;
  action: string;
  createdAt: string;
  target: string;
}
export interface CaseRecord {
  reply?: string;
  repliedAt?: string;
  createdAt?: string;
  _id: string;
  status: string;
  reason?: string;
  message?: string;
}
export type OperationalMetrics = {
  donors: number;
  available: number;
  active: number;
  completed: number;
};

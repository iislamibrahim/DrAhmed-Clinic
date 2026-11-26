// ── Clinic ────────────────────────────────────────────────────────────
export interface Clinic {
  clinicId: number;
  name: string;
  slug: string;
  addressLine: string;
  city: string;
  governorate?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  whatsAppNumber?: string;
  email?: string;
  logoUrl?: string;
}

// ── Doctor ────────────────────────────────────────────────────────────
export interface DoctorList {
  doctorId: number;
  fullName: string;
  slug: string;
  photoUrl?: string;
  specialization: string;
  yearsOfExperience?: number;
  defaultConsultationFee?: number;
}

export interface DoctorDetail extends DoctorList {
  bio?: string;
  qualifications: Qualification[];
  certifications: Certification[];
  languages: string[];
  expertiseAreas: string[];
  socialMedia: SocialMedia[];
  clinics: DoctorClinicLink[];
}

export interface Qualification { title: string; institution?: string; yearObtained?: number; }
export interface Certification { name: string; issuedBy?: string; yearIssued?: number; certificateUrl?: string; }
export interface SocialMedia { platform: string; url: string; }
export interface DoctorClinicLink { clinicId: number; clinicName: string; address?: string; isPrimary: boolean; fee?: number; }

// ── Service ────────────────────────────────────────────────────────────
export interface ServiceList {
  serviceId: number;
  name: string;
  slug: string;
  description?: string;
  durationMinutes: number;
  basePrice: number;
  imageUrl?: string;
  categoryName?: string;
}

export interface ServiceDetail extends ServiceList {
  benefits: string[];
  preparationInstructions: string[];
  faqs: ServiceFaq[];
}

export interface ServiceFaq { question: string; answer: string; }

// ── Review & FAQ ────────────────────────────────────────────────────────
export interface Review {
  reviewId: number;
  patientName?: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
}

// ── Booking ─────────────────────────────────────────────────────────────
export interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface CreateAppointmentRequest {
  doctorId: number;
  clinicId: number;
  serviceId: number;
  appointmentDate: string;  // DateOnly as ISO string
  startTime: string;        // TimeOnly as "HH:mm:ss"
  patientFullName: string;
  patientPhone: string;
  patientEmail?: string;
  patientDateOfBirth?: string;
  patientGender?: number;
  notes?: string;
}

export interface AppointmentConfirmation {
  bookingReference: string;
  doctorName: string;
  clinicName: string;
  serviceName: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  patientName: string;
  status: string;
}

// ── Dashboard ───────────────────────────────────────────────────────────
export interface DashboardSummary {
  todayTotal: number;
  todayPending: number;
  todayConfirmed: number;
  todayCompleted: number;
  todayCancelled: number;
  upcomingAppointments: AppointmentListItem[];
}

export interface AppointmentListItem {
  appointmentId: number;
  bookingReference: string;
  patientName: string;
  patientPhone: string;
  serviceName: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  source: string;
}

// ── Patient ──────────────────────────────────────────────────────────────
export interface PatientList {
  patientId: number;
  fullName: string;
  phone: string;
  email?: string;
  appointmentCount: number;
}

export interface PatientDetail {
  patientId: number;
  fullName: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  gender?: string;
  notes?: string;
  appointments: AppointmentListItem[];
}

// ── Auth ─────────────────────────────────────────────────────────────────
export interface LoginRequest { email: string; password: string; }

export interface LoginResponse {
  accessToken: string;
  fullName: string;
  email: string;
  role: string;
  doctorId?: number;
  clinicId?: number;
}

// ── Booking Wizard State ──────────────────────────────────────────────────
export interface BookingState {
  clinic?: Clinic;
  doctor?: DoctorList;
  service?: ServiceList;
  date?: string;
  slot?: TimeSlot;
  patientInfo?: Partial<CreateAppointmentRequest>;
}

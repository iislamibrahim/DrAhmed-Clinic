import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, catchError, delay, throwError } from 'rxjs';
import {
  Clinic, DoctorList, DoctorDetail, ServiceList, ServiceDetail,
  Review, Faq, TimeSlot, CreateAppointmentRequest, AppointmentConfirmation,
  DashboardSummary, AppointmentListItem, PatientList, PatientDetail,
  LoginRequest, LoginResponse
} from '../models/models';
import { CLINIC_CONFIG } from '../config/clinic.config';
import { I18nService } from './i18n.service';
import { BookingStoreService } from './booking-store.service';

export const API_BASE = CLINIC_CONFIG.localApiBaseUrl;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  constructor(
    private http: HttpClient,
    private i18n: I18nService,
    private bookingStore: BookingStoreService
  ) {}

  private shouldCallBackend(): boolean {
    return this.isLocalHost && !CLINIC_CONFIG.isDemoMode && !!API_BASE;
  }

  // ── Public ──────────────────────────────────────────────────────────
  getClinics(): Observable<Clinic[]> {
    const fallback = [this.buildConfigClinic()];
    if (!this.shouldCallBackend()) return of(fallback);
    return this.http.get<Clinic[]>(`${API_BASE}/clinics`).pipe(catchError(() => of(fallback)));
  }

  getClinic(slug: string): Observable<Clinic> {
    const fallback = this.buildConfigClinic();
    if (!this.shouldCallBackend()) return of(fallback);
    return this.http.get<Clinic>(`${API_BASE}/clinics/${slug}`).pipe(catchError(() => of(fallback)));
  }

  getDoctors(clinicId?: number): Observable<DoctorList[]> {
    const fallback = [this.buildConfigDoctorSummary()];
    if (!this.shouldCallBackend()) return of(fallback);
    let params = new HttpParams();
    if (clinicId) params = params.set('clinicId', clinicId);
    return this.http.get<DoctorList[]>(`${API_BASE}/doctors`, { params }).pipe(catchError(() => of(fallback)));
  }

  getDoctor(slug: string): Observable<DoctorDetail> {
    const fallback = this.buildConfigDoctorDetail();
    if (!this.shouldCallBackend()) return of(fallback);
    return this.http.get<DoctorDetail>(`${API_BASE}/doctors/${slug}`).pipe(catchError(() => of(fallback)));
  }

  getServices(doctorId?: number): Observable<ServiceList[]> {
    const fallback = this.buildConfigServices();
    if (!this.shouldCallBackend()) return of(fallback);
    let params = new HttpParams();
    if (doctorId) params = params.set('doctorId', doctorId);
    return this.http.get<ServiceList[]>(`${API_BASE}/services`, { params }).pipe(catchError(() => of(fallback)));
  }

  getService(slug: string): Observable<ServiceDetail> {
    const fallback = this.buildConfigServiceDetail(slug);
    if (!this.shouldCallBackend()) return of(fallback);
    return this.http.get<ServiceDetail>(`${API_BASE}/services/${slug}`).pipe(catchError(() => of(fallback)));
  }

  getFeaturedReviews(): Observable<Review[]> {
    const fallback = this.buildConfigReviews();
    if (!this.shouldCallBackend()) return of(fallback);
    return this.http.get<Review[]>(`${API_BASE}/reviews/featured`).pipe(catchError(() => of(fallback)));
  }

  getFaqs(category?: string): Observable<Faq[]> {
    const fallback = this.buildConfigFaqs(category);
    if (!this.shouldCallBackend()) return of(fallback);
    let params = new HttpParams();
    if (category) params = params.set('category', category);
    return this.http.get<Faq[]>(`${API_BASE}/faqs`, { params }).pipe(catchError(() => of(fallback)));
  }

  // ── Availability & Booking ─────────────────────────────────────────
  getAvailableSlots(doctorId: number, clinicId: number, serviceId: number, date: string): Observable<TimeSlot[]> {
    const fallback = this.buildSimulatedSlots(date);
    if (!this.shouldCallBackend()) return of(fallback).pipe(delay(200));
    const params = new HttpParams()
      .set('doctorId', doctorId)
      .set('clinicId', clinicId)
      .set('serviceId', serviceId)
      .set('date', date);
    return this.http.get<TimeSlot[]>(`${API_BASE}/availability`, { params }).pipe(catchError(() => of(fallback)));
  }

  createAppointment(req: CreateAppointmentRequest): Observable<AppointmentConfirmation> {
    if (!this.shouldCallBackend()) {
      const conf = this.buildSimulatedConfirmation(req);
      this.bookingStore.setSimulatedConfirmation(conf);
      return of(conf).pipe(delay(280));
    }
    return this.http.post<AppointmentConfirmation>(`${API_BASE}/appointments`, req);
  }

  getAppointmentByReference(ref: string): Observable<AppointmentConfirmation> {
    if (!this.shouldCallBackend()) {
      const stored = this.bookingStore.lastSimulation();
      if (stored && stored.bookingReference === ref) {
        return of(stored);
      }
      return throwError(() => new Error('Simulation not found in current session'));
    }
    return this.http.get<AppointmentConfirmation>(`${API_BASE}/appointments/reference/${ref}`);
  }

  cancelAppointment(id: number, reason?: string): Observable<void> {
    return this.http.put<void>(`${API_BASE}/appointments/${id}/cancel`, { reason });
  }
  confirmAppointment(id: number): Observable<void> {
    return this.http.put<void>(`${API_BASE}/appointments/${id}/confirm`, {});
  }
  completeAppointment(id: number): Observable<void> {
    return this.http.put<void>(`${API_BASE}/appointments/${id}/complete`, {});
  }
  getAppointments(filters?: any): Observable<AppointmentListItem[]> {
    let params = new HttpParams();
    if (filters) Object.keys(filters).forEach(k => { if (filters[k] != null) params = params.set(k, filters[k]); });
    return this.http.get<AppointmentListItem[]>(`${API_BASE}/appointments`, { params });
  }

  // ── Dashboard ──────────────────────────────────────────────────────
  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${API_BASE}/dashboard/summary`);
  }

  // ── Patients ───────────────────────────────────────────────────────
  getPatients(page = 1, pageSize = 20): Observable<PatientList[]> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<PatientList[]>(`${API_BASE}/patients`, { params });
  }
  getPatient(id: number): Observable<PatientDetail> {
    return this.http.get<PatientDetail>(`${API_BASE}/patients/${id}`);
  }
  updatePatientNotes(id: number, notes: string | null): Observable<void> {
    return this.http.patch<void>(`${API_BASE}/patients/${id}/notes`, { notes });
  }

  // ── Auth ───────────────────────────────────────────────────────────
  login(req: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_BASE}/auth/login`, req);
  }

  // ── Centralized Config Builders (Bilingual + Demo Safe) ────────────
  private buildConfigClinic(): Clinic {
    const c = CLINIC_CONFIG.clinic;
    return {
      clinicId: c.clinicId,
      name: this.i18n.pick(c.name),
      slug: c.slug,
      addressLine: this.i18n.pick(c.address),
      city: this.i18n.pick(c.city),
      governorate: this.i18n.pick(c.city),
      phone: c.phoneDisplay,
      whatsAppNumber: c.whatsappNumber || undefined,
      email: c.email,
      logoUrl: c.logoUrl,
    };
  }

  private buildConfigDoctorSummary(): DoctorList {
    const d = CLINIC_CONFIG.doctor;
    return {
      doctorId: d.doctorId,
      fullName: this.i18n.pick(d.fullName),
      slug: d.slug,
      photoUrl: d.photoUrl,
      specialization: this.i18n.pick(d.specialization),
      yearsOfExperience: d.yearsOfExperience,
      defaultConsultationFee: d.consultationFee,
    };
  }

  private buildConfigDoctorDetail(): DoctorDetail {
    const d = CLINIC_CONFIG.doctor;
    return {
      doctorId: d.doctorId,
      fullName: this.i18n.pick(d.fullName),
      slug: d.slug,
      photoUrl: d.photoUrl,
      specialization: this.i18n.pick(d.specialization),
      yearsOfExperience: d.yearsOfExperience,
      defaultConsultationFee: d.consultationFee,
      bio: this.i18n.pick(d.bio),
      qualifications: d.qualifications.map(q => ({
        title: this.i18n.pick(q.title),
        institution: this.i18n.pick(q.institution),
        yearObtained: q.year,
      })),
      certifications: d.certifications.map(c => ({
        name: this.i18n.pick(c.name),
        issuedBy: this.i18n.pick(c.issuedBy),
        yearIssued: c.year,
      })),
      languages: d.languages.map(l => this.i18n.pick(l)),
      expertiseAreas: d.expertiseAreas.map(e => this.i18n.pick(e.label)),
      socialMedia: CLINIC_CONFIG.clinic.socialLinks.map(s => ({
        platform: this.i18n.pick(s.platform),
        url: s.url,
      })),
      clinics: d.locations.map(loc => ({
        clinicId: loc.clinicId,
        clinicName: this.i18n.pick(loc.name),
        address: this.i18n.pick(loc.address),
        isPrimary: loc.isPrimary,
        fee: loc.fee,
      })),
    };
  }

  private buildConfigServices(): ServiceList[] {
    return CLINIC_CONFIG.services.map(s => ({
      serviceId: s.serviceId,
      name: this.i18n.pick(s.name),
      slug: s.slug,
      description: this.i18n.pick(s.description),
      durationMinutes: s.durationMinutes,
      basePrice: s.basePrice,
      imageUrl: s.imageUrl,
      categoryName: this.i18n.pick(s.categoryName),
    }));
  }

  private buildConfigServiceDetail(slug: string): ServiceDetail {
    const found = CLINIC_CONFIG.services.find(s => s.slug === slug) ?? CLINIC_CONFIG.services[0];
    return {
      serviceId: found.serviceId,
      name: this.i18n.pick(found.name),
      slug: found.slug,
      description: this.i18n.pick(found.description),
      durationMinutes: found.durationMinutes,
      basePrice: found.basePrice,
      imageUrl: found.imageUrl,
      categoryName: this.i18n.pick(found.categoryName),
      benefits: found.benefits.map(b => this.i18n.pick(b)),
      preparationInstructions: found.preparationInstructions.map(p => this.i18n.pick(p)),
      faqs: found.faqs.map(f => ({
        question: this.i18n.pick(f.question),
        answer: this.i18n.pick(f.answer),
      })),
    };
  }

  private buildConfigReviews(): Review[] {
    return CLINIC_CONFIG.reviews.map(r => ({
      reviewId: r.reviewId,
      patientName: this.i18n.pick(r.patientName),
      rating: r.rating,
      comment: this.i18n.pick(r.comment),
      createdAt: r.createdAt,
    }));
  }

  private buildConfigFaqs(category?: string): Faq[] {
    return CLINIC_CONFIG.faqs
      .filter(f => !category || f.category === category)
      .map(f => ({
        id: f.id,
        category: f.category,
        question: this.i18n.pick(f.question),
        answer: this.i18n.pick(f.answer),
      }));
  }

  private buildSimulatedSlots(dateStr: string): TimeSlot[] {
    if (!dateStr) return [];
    const selected = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(selected.getTime())) return [];

    if (selected.getDay() === CLINIC_CONFIG.schedule.closedDayOfWeek) {
      return [];
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const slots: TimeSlot[] = [];
    const interval = CLINIC_CONFIG.schedule.slotIntervalMinutes;

    for (const shift of CLINIC_CONFIG.schedule.shifts) {
      for (let mins = shift.startHour * 60; mins < shift.endHour * 60; mins += interval) {
        const hh = String(Math.floor(mins / 60)).padStart(2, '0');
        const mm = String(mins % 60).padStart(2, '0');
        const endMins = mins + interval;
        const eh = String(Math.floor(endMins / 60)).padStart(2, '0');
        const em = String(endMins % 60).padStart(2, '0');

        const isSampleBooked = (mins / interval) % 5 === 2;
        const isPastToday = isToday && mins <= nowMinutes + 30;

        slots.push({
          startTime: `${hh}:${mm}:00`,
          endTime: `${eh}:${em}:00`,
          isAvailable: !isSampleBooked && !isPastToday,
        });
      }
    }
    return slots;
  }

  private buildSimulatedConfirmation(req: CreateAppointmentRequest): AppointmentConfirmation {
    const svc = CLINIC_CONFIG.services.find(s => s.serviceId === req.serviceId) ?? CLINIC_CONFIG.services[0];
    const [hStr, mStr] = req.startTime.split(':');
    const startMins = parseInt(hStr, 10) * 60 + parseInt(mStr, 10);
    const endMins = startMins + svc.durationMinutes;
    const endH = String(Math.floor(endMins / 60)).padStart(2, '0');
    const endM = String(endMins % 60).padStart(2, '0');
    const randomCode = String(Math.floor(100000 + Math.random() * 900000));

    return {
      bookingReference: `DEMO-2026-${randomCode}`,
      doctorName: this.i18n.pick(CLINIC_CONFIG.doctor.fullName),
      clinicName: this.i18n.pick(CLINIC_CONFIG.clinic.name),
      serviceName: this.i18n.pick(svc.name),
      appointmentDate: req.appointmentDate,
      startTime: req.startTime,
      endTime: `${endH}:${endM}:00`,
      patientName: req.patientFullName.trim(),
      status: 'Simulated',
    };
  }
}

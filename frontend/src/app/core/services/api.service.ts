import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Clinic, DoctorList, DoctorDetail, ServiceList, ServiceDetail,
  Review, Faq, TimeSlot, CreateAppointmentRequest, AppointmentConfirmation,
  DashboardSummary, AppointmentListItem, PatientList, PatientDetail,
  LoginRequest, LoginResponse
} from '../models/models';

export const API_BASE = 'http://localhost:5050/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // ── Public ──────────────────────────────────────────────────────────
  getClinics(): Observable<Clinic[]> {
    return this.http.get<Clinic[]>(`${API_BASE}/clinics`);
  }
  getClinic(slug: string): Observable<Clinic> {
    return this.http.get<Clinic>(`${API_BASE}/clinics/${slug}`);
  }

  getDoctors(clinicId?: number): Observable<DoctorList[]> {
    let params = new HttpParams();
    if (clinicId) params = params.set('clinicId', clinicId);
    return this.http.get<DoctorList[]>(`${API_BASE}/doctors`, { params });
  }
  getDoctor(slug: string): Observable<DoctorDetail> {
    return this.http.get<DoctorDetail>(`${API_BASE}/doctors/${slug}`);
  }

  getServices(doctorId?: number): Observable<ServiceList[]> {
    let params = new HttpParams();
    if (doctorId) params = params.set('doctorId', doctorId);
    return this.http.get<ServiceList[]>(`${API_BASE}/services`, { params });
  }
  getService(slug: string): Observable<ServiceDetail> {
    return this.http.get<ServiceDetail>(`${API_BASE}/services/${slug}`);
  }

  getFeaturedReviews(): Observable<Review[]> {
    return this.http.get<Review[]>(`${API_BASE}/reviews/featured`);
  }
  getFaqs(category?: string): Observable<Faq[]> {
    let params = new HttpParams();
    if (category) params = params.set('category', category);
    return this.http.get<Faq[]>(`${API_BASE}/faqs`, { params });
  }

  // ── Availability & Booking ─────────────────────────────────────────
  getAvailableSlots(doctorId: number, clinicId: number, serviceId: number, date: string): Observable<TimeSlot[]> {
    const params = new HttpParams()
      .set('doctorId', doctorId)
      .set('clinicId', clinicId)
      .set('serviceId', serviceId)
      .set('date', date);
    return this.http.get<TimeSlot[]>(`${API_BASE}/availability`, { params });
  }

  createAppointment(req: CreateAppointmentRequest): Observable<AppointmentConfirmation> {
    return this.http.post<AppointmentConfirmation>(`${API_BASE}/appointments`, req);
  }
  getAppointmentByReference(ref: string): Observable<AppointmentConfirmation> {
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
}

import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { BookingStoreService } from '../../../core/services/booking-store.service';
import { Clinic, DoctorList, ServiceList, TimeSlot, CreateAppointmentRequest } from '../../../core/models/models';

@Component({
  selector: 'app-booking-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="wizard-page">
      <div class="wizard-header">
        <div class="container">
          <h1>Book an Appointment</h1>
          <p>Complete the steps below to schedule your visit.</p>
          <div class="steps">
            @for(s of steps; track $index; let i = $index){
              <div class="step" [class.active]="step() === i" [class.done]="step() > i">
                <div class="step-num">{{ step() > i ? '✓' : i + 1 }}</div>
                <span>{{ s }}</span>
              </div>
              @if(i < steps.length - 1){ <div class="step-line" [class.done]="step() > i"></div> }
            }
          </div>
        </div>
      </div>

      <div class="container wizard-body">
        <!-- Step 0: Choose Service ──────────────────────────────────── -->
        @if(step() === 0){
          <div class="wizard-step fade-up">
            <h2>Choose a Service</h2>
            @if(loadingSvc()){ <div class="skeleton" style="height:200px"></div> }
            @else {
              <div class="svc-grid">
                @for(svc of services(); track svc.serviceId){
                  <button class="svc-option" [class.selected]="selectedService()?.serviceId === svc.serviceId" (click)="selectService(svc)">
                    <span class="svc-opt-icon">🩺</span>
                    <div class="svc-opt-info">
                      <strong>{{ svc.name }}</strong>
                      <span>{{ svc.durationMinutes }} min · EGP {{ svc.basePrice }}</span>
                    </div>
                    @if(selectedService()?.serviceId === svc.serviceId){
                      <span class="check">✓</span>
                    }
                  </button>
                }
              </div>
            }
            <div class="wizard-nav">
              <span></span>
              <button class="btn btn-primary" [disabled]="!selectedService()" (click)="goStep(1)">Continue →</button>
            </div>
          </div>
        }

        <!-- Step 1: Choose Date & Slot ───────────────────────────────── -->
        @if(step() === 1){
          <div class="wizard-step fade-up">
            <h2>Choose Date &amp; Time</h2>
            <div class="date-picker">
              <label>Appointment Date</label>
              <input type="date" class="form-control" [min]="minDate()" [(ngModel)]="selectedDate" (change)="loadSlots()" />
            </div>

            @if(loadingSlots()){
              <div class="skeleton" style="height:160px;margin-top:1.5rem"></div>
            } @else if(slots().length) {
              <div class="slots-grid">
                @for(slot of slots(); track slot.startTime){
                  <button class="slot-btn"
                    [class.selected]="selectedSlot()?.startTime === slot.startTime"
                    [class.unavailable]="!slot.isAvailable"
                    [disabled]="!slot.isAvailable"
                    (click)="selectSlot(slot)">
                    {{ formatTime(slot.startTime) }}
                  </button>
                }
              </div>
            } @else if(selectedDate) {
              <p class="no-slots">No available slots on this date. Please pick another day.</p>
            }

            <div class="wizard-nav">
              <button class="btn btn-outline" (click)="goStep(0)">← Back</button>
              <button class="btn btn-primary" [disabled]="!selectedSlot()" (click)="goStep(2)">Continue →</button>
            </div>
          </div>
        }

        <!-- Step 2: Patient Info ─────────────────────────────────────── -->
        @if(step() === 2){
          <div class="wizard-step fade-up">
            <h2>Your Information</h2>
            <div class="form-grid">
              <div class="form-group">
                <label>Full Name *</label>
                <input class="form-control" [(ngModel)]="patient.patientFullName" placeholder="Your full name" />
              </div>
              <div class="form-group">
                <label>Phone Number *</label>
                <input class="form-control" [(ngModel)]="patient.patientPhone" placeholder="+20 1XX XXX XXXX" />
              </div>
              <div class="form-group">
                <label>Email (optional)</label>
                <input class="form-control" [(ngModel)]="patient.patientEmail" placeholder="your@email.com" type="email" />
              </div>
              <div class="form-group">
                <label>Date of Birth (optional)</label>
                <input class="form-control" [(ngModel)]="patient.patientDateOfBirth" type="date" />
              </div>
              <div class="form-group" style="grid-column:1/-1">
                <label>Notes / Symptoms (optional)</label>
                <textarea class="form-control" rows="3" [(ngModel)]="patient.notes" placeholder="Describe your symptoms or reason for visit..."></textarea>
              </div>
            </div>
            @if(bookingError()){ <p class="form-error" style="font-size:0.9rem;margin-bottom:1rem">{{ bookingError() }}</p> }
            <div class="wizard-nav">
              <button class="btn btn-outline" (click)="goStep(1)">← Back</button>
              <button class="btn btn-primary" [disabled]="!canBook() || booking()" (click)="confirm()">
                {{ booking() ? 'Booking...' : 'Confirm Booking →' }}
              </button>
            </div>
          </div>
        }

        <!-- Summary sidebar ─────────────────────────────────────────── -->
        @if(step() < 3){
          <div class="booking-summary">
            <h3>Booking Summary</h3>
            <div class="summary-item">
              <span>Clinic</span><strong>Dr. Ahmed Kamel Clinic · Giza</strong>
            </div>
            @if(selectedService()){
              <div class="summary-item">
                <span>Service</span><strong>{{ selectedService()!.name }}</strong>
              </div>
              <div class="summary-item">
                <span>Duration</span><strong>{{ selectedService()!.durationMinutes }} min</strong>
              </div>
              <div class="summary-item">
                <span>Fee</span><strong class="price">EGP {{ selectedService()!.basePrice }}</strong>
              </div>
            }
            @if(selectedDate){
              <div class="summary-item">
                <span>Date</span><strong>{{ selectedDate | date:'fullDate' }}</strong>
              </div>
            }
            @if(selectedSlot()){
              <div class="summary-item">
                <span>Time</span><strong>{{ formatTime(selectedSlot()!.startTime) }}</strong>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './booking-wizard.component.css'
})
export class BookingWizardComponent implements OnInit {
  step = signal(0);
  steps = ['Service', 'Date & Time', 'Your Info'];

  services      = signal<ServiceList[]>([]);
  slots         = signal<TimeSlot[]>([]);
  loadingSvc    = signal(true);
  loadingSlots  = signal(false);
  booking       = signal(false);
  bookingError  = signal<string | null>(null);

  selectedService = signal<ServiceList | null>(null);
  selectedSlot    = signal<TimeSlot | null>(null);
  selectedDate    = '';

  patient: Partial<CreateAppointmentRequest> = {};

  // Hardcoded clinic/doctor IDs (from seed) — in multi-clinic scenarios these come from context
  private clinicId = 1;
  private doctorId = 1;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.api.getServices().subscribe({ next: d => { this.services.set(d); this.loadingSvc.set(false); } });
  }

  minDate() {
    return new Date().toISOString().split('T')[0];
  }

  selectService(svc: ServiceList) { this.selectedService.set(svc); }
  selectSlot(slot: TimeSlot) { this.selectedSlot.set(slot); }

  goStep(n: number) { this.step.set(n); window.scrollTo(0, 0); }

  loadSlots() {
    if (!this.selectedDate || !this.selectedService()) return;
    this.loadingSlots.set(true);
    this.selectedSlot.set(null);
    this.api.getAvailableSlots(this.doctorId, this.clinicId, this.selectedService()!.serviceId, this.selectedDate)
      .subscribe({ next: d => { this.slots.set(d); this.loadingSlots.set(false); } });
  }

  canBook() {
    return !!this.patient.patientFullName?.trim() && !!this.patient.patientPhone?.trim();
  }

  confirm() {
    if (!this.canBook()) return;
    this.booking.set(true);
    this.bookingError.set(null);

    const req: CreateAppointmentRequest = {
      doctorId: this.doctorId,
      clinicId: this.clinicId,
      serviceId: this.selectedService()!.serviceId,
      appointmentDate: this.selectedDate,
      startTime: this.selectedSlot()!.startTime,
      patientFullName: this.patient.patientFullName!,
      patientPhone: this.patient.patientPhone!,
      patientEmail: this.patient.patientEmail,
      patientDateOfBirth: this.patient.patientDateOfBirth,
      notes: this.patient.notes,
    };

    this.api.createAppointment(req).subscribe({
      next: conf => this.router.navigate(['/booking/confirmation', conf.bookingReference]),
      error: err => {
        this.bookingError.set(err?.error?.message ?? 'Booking failed. Please try again.');
        this.booking.set(false);
      }
    });
  }

  formatTime(t: string): string {
    const [h, m] = t.split(':');
    const hour = parseInt(h);
    return `${hour % 12 || 12}:${m} ${hour < 12 ? 'AM' : 'PM'}`;
  }
}

import { Component, signal, effect, computed, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { I18nService } from '../../../core/services/i18n.service';
import { CLINIC_CONFIG } from '../../../core/config/clinic.config';
import { ServiceList, TimeSlot, CreateAppointmentRequest } from '../../../core/models/models';

function notFutureDateValidator(ctrl: AbstractControl): ValidationErrors | null {
  if (!ctrl.value) return null;
  const chosen = new Date(`${ctrl.value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return chosen > today ? { futureDate: true } : null;
}

@Component({
  selector: 'app-booking-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="wizard-page">
      <div class="wizard-header">
        <div class="container">
          <a routerLink="/" class="wizard-back">
            <span class="rtl-flip">←</span> {{ i18n.t().backToHome }}
          </a>
          <h1>{{ i18n.t().bookingTitle }}</h1>
          <p>{{ i18n.t().bookingSub }}</p>

          @if (config.isDemoMode) {
            <div class="wizard-demo-banner">
              <span>🧪</span>
              <span>{{ i18n.t().demoSimulatedNotice }}</span>
            </div>
          }

          <div class="steps">
            @for(label of stepLabels(); track $index; let i = $index){
              <div class="step" [class.active]="step() === i" [class.done]="step() > i">
                <div class="step-num">{{ step() > i ? '✓' : i + 1 }}</div>
                <span>{{ label }}</span>
              </div>
              @if(i < stepLabels().length - 1){ <div class="step-line" [class.done]="step() > i"></div> }
            }
          </div>
        </div>
      </div>

      <div class="container wizard-body">
        <!-- Step 0: Choose Service ──────────────────────────────────── -->
        @if(step() === 0){
          <div class="wizard-step fade-up">
            <h2>{{ i18n.t().chooseService }}</h2>
            @if(loadingSvc()){ <div class="skeleton" style="height:200px"></div> }
            @else {
              <div class="svc-grid">
                @for(svc of services(); track svc.serviceId){
                  <button type="button" class="svc-option" [class.selected]="selectedService()?.serviceId === svc.serviceId" (click)="selectService(svc)">
                    <span class="svc-opt-icon">{{ getServiceIcon(svc.slug) }}</span>
                    <div class="svc-opt-info">
                      <strong>{{ svc.name }}</strong>
                      <span>{{ svc.durationMinutes }} {{ i18n.t().minUnit }} · {{ i18n.pick(config.doctor.currency) }} {{ svc.basePrice }}</span>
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
              <button type="button" class="btn btn-primary" [disabled]="!selectedService()" (click)="goStep(1)">
                <span>{{ i18n.t().continueBtn }}</span>
                <span class="rtl-flip">→</span>
              </button>
            </div>
          </div>
        }

        <!-- Step 1: Choose Date & Slot ───────────────────────────────── -->
        @if(step() === 1){
          <div class="wizard-step fade-up">
            <h2>{{ i18n.t().chooseDateTime }}</h2>
            <div class="date-picker">
              <label for="appt-date">{{ i18n.t().apptDateLabel }}</label>
              <input id="appt-date" type="date" class="form-control" [min]="minDate()" [(ngModel)]="selectedDate" (change)="loadSlots()" />
            </div>

            @if(isClosedDay()){
              <div class="demo-notice-box" style="margin-top:1rem">
                <span>🗓️</span>
                <span>{{ i18n.t().closedFridayHint }}</span>
              </div>
            } @else if(loadingSlots()){
              <div class="skeleton" style="height:160px;margin-top:1.5rem"></div>
            } @else if(slots().length) {
              <div class="slots-grid">
                @for(slot of slots(); track slot.startTime){
                  <button type="button" class="slot-btn"
                    [class.selected]="selectedSlot()?.startTime === slot.startTime"
                    [class.unavailable]="!slot.isAvailable"
                    [disabled]="!slot.isAvailable"
                    (click)="selectSlot(slot)">
                    {{ i18n.formatTime(slot.startTime) }}
                  </button>
                }
              </div>
            } @else if(selectedDate) {
              <p class="no-slots">{{ i18n.t().noSlots }}</p>
            }

            <div class="wizard-nav">
              <button type="button" class="btn btn-outline" (click)="goStep(0)">
                <span class="rtl-flip">←</span>
                <span>{{ i18n.t().backBtn }}</span>
              </button>
              <button type="button" class="btn btn-primary" [disabled]="!selectedSlot()" (click)="goStep(2)">
                <span>{{ i18n.t().continueBtn }}</span>
                <span class="rtl-flip">→</span>
              </button>
            </div>
          </div>
        }

        <!-- Step 2: Patient Info (Reactive Forms + Validation) ───────── -->
        @if(step() === 2){
          <div class="wizard-step fade-up">
            <h2>{{ i18n.t().yourInfoTitle }}</h2>

            <form [formGroup]="patientForm" (ngSubmit)="confirm()" novalidate>
              <div class="form-grid">
                <div class="form-group">
                  <label for="p-name">{{ i18n.t().fullNameLabel }}</label>
                  <input id="p-name" class="form-control" formControlName="patientFullName"
                    [class.invalid]="showError('patientFullName')"
                    [placeholder]="i18n.t().fullNamePlaceholder" />
                  @if (showError('patientFullName')) {
                    <p class="form-error">{{ i18n.t().errNameRequired }}</p>
                  }
                </div>

                <div class="form-group">
                  <label for="p-phone">{{ i18n.t().phoneLabel }}</label>
                  <input id="p-phone" class="form-control" formControlName="patientPhone" dir="ltr"
                    [class.invalid]="showError('patientPhone')"
                    [placeholder]="i18n.t().phonePlaceholder" />
                  @if (showError('patientPhone')) {
                    <p class="form-error">{{ i18n.t().errPhoneRequired }}</p>
                  }
                </div>

                <div class="form-group">
                  <label for="p-email">{{ i18n.t().emailLabel }}</label>
                  <input id="p-email" class="form-control" formControlName="patientEmail" type="email" dir="ltr"
                    [class.invalid]="showError('patientEmail')"
                    [placeholder]="i18n.t().emailPlaceholder" />
                  @if (showError('patientEmail')) {
                    <p class="form-error">{{ i18n.t().errEmailInvalid }}</p>
                  }
                </div>

                <div class="form-group">
                  <label for="p-dob">{{ i18n.t().dobLabel }}</label>
                  <input id="p-dob" class="form-control" formControlName="patientDateOfBirth" type="date"
                    [max]="minDate()"
                    [class.invalid]="showError('patientDateOfBirth')" />
                  @if (showError('patientDateOfBirth')) {
                    <p class="form-error">{{ i18n.t().errDobFuture }}</p>
                  }
                </div>

                <div class="form-group" style="grid-column:1/-1">
                  <label for="p-notes">{{ i18n.t().notesLabel }}</label>
                  <textarea id="p-notes" class="form-control" rows="3" formControlName="notes"
                    [placeholder]="i18n.t().notesPlaceholder"></textarea>
                </div>
              </div>

              @if(bookingError()){ <p class="form-error" style="font-size:0.9rem;margin-bottom:1rem">{{ bookingError() }}</p> }

              <div class="wizard-nav">
                <button type="button" class="btn btn-outline" (click)="goStep(1)">
                  <span class="rtl-flip">←</span>
                  <span>{{ i18n.t().backBtn }}</span>
                </button>
                <button type="submit" class="btn btn-primary" [disabled]="booking()">
                  <span>{{ booking() ? i18n.t().bookingLoading : i18n.t().confirmBookingBtn }}</span>
                  <span class="rtl-flip">→</span>
                </button>
              </div>
            </form>
          </div>
        }

        <!-- Summary sidebar ─────────────────────────────────────────── -->
        @if(step() < 3){
          <div class="booking-summary">
            <h3>{{ i18n.t().summaryTitle }}</h3>
            <div class="summary-item">
              <span>{{ i18n.t().summaryClinic }}</span>
              <strong>{{ i18n.pick(config.clinic.name) }}</strong>
            </div>
            @if(selectedService()){
              <div class="summary-item">
                <span>{{ i18n.t().summaryService }}</span><strong>{{ selectedService()!.name }}</strong>
              </div>
              <div class="summary-item">
                <span>{{ i18n.t().summaryDuration }}</span><strong>{{ selectedService()!.durationMinutes }} {{ i18n.t().minUnit }}</strong>
              </div>
              <div class="summary-item">
                <span>{{ i18n.t().summaryFee }}</span><strong class="price">{{ i18n.pick(config.doctor.currency) }} {{ selectedService()!.basePrice }}</strong>
              </div>
            }
            @if(selectedDate){
              <div class="summary-item">
                <span>{{ i18n.t().summaryDate }}</span><strong>{{ i18n.formatDate(selectedDate) }}</strong>
              </div>
            }
            @if(selectedSlot()){
              <div class="summary-item">
                <span>{{ i18n.t().summaryTime }}</span><strong>{{ i18n.formatTime(selectedSlot()!.startTime) }}</strong>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './booking-wizard.component.css'
})
export class BookingWizardComponent {
  readonly config = CLINIC_CONFIG;
  step = signal(0);
  stepLabels = computed(() => [
    this.i18n.t().stepService,
    this.i18n.t().stepDateTime,
    this.i18n.t().stepYourInfo,
  ]);

  services      = signal<ServiceList[]>([]);
  slots         = signal<TimeSlot[]>([]);
  loadingSvc    = signal(true);
  loadingSlots  = signal(false);
  booking       = signal(false);
  bookingError  = signal<string | null>(null);
  isClosedDay   = signal(false);

  selectedService = signal<ServiceList | null>(null);
  selectedSlot    = signal<TimeSlot | null>(null);
  selectedDate    = this.defaultNextOpenDate();

  patientForm;

  private clinicId = CLINIC_CONFIG.clinic.clinicId;
  private doctorId = CLINIC_CONFIG.doctor.doctorId;

  constructor(
    private api: ApiService,
    private router: Router,
    private fb: FormBuilder,
    public i18n: I18nService
  ) {
    this.patientForm = this.fb.group({
      patientFullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      patientPhone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s\-()]{8,18}$/)]],
      patientEmail: ['', [Validators.email]],
      patientDateOfBirth: ['', [notFutureDateValidator]],
      notes: ['', [Validators.maxLength(500)]],
    });

    effect(() => {
      this.i18n.lang();
      untracked(() => {
        this.i18n.updatePageTitle({ en: 'Book Appointment', ar: 'حجز موعد' });
        this.api.getServices().subscribe({
          next: d => {
            this.services.set(d);
            const current = this.selectedService();
            if (current) {
              const refreshed = d.find(s => s.serviceId === current.serviceId) ?? null;
              this.selectedService.set(refreshed);
            }
            this.loadingSvc.set(false);
          },
          error: () => this.loadingSvc.set(false)
        });
      });
    });
  }

  minDate(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  private defaultNextOpenDate(): string {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    if (d.getDay() === CLINIC_CONFIG.schedule.closedDayOfWeek) {
      d.setDate(d.getDate() + 1);
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  getServiceIcon(slug: string): string {
    return CLINIC_CONFIG.services.find(s => s.slug === slug)?.icon ?? '🩺';
  }

  selectService(svc: ServiceList) { this.selectedService.set(svc); }
  selectSlot(slot: TimeSlot) { this.selectedSlot.set(slot); }

  goStep(n: number) {
    this.step.set(n);
    if (n === 1 && this.selectedDate && this.selectedService()) {
      this.loadSlots();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  loadSlots() {
    if (!this.selectedDate || !this.selectedService()) return;
    const chosen = new Date(`${this.selectedDate}T00:00:00`);
    if (chosen.getDay() === CLINIC_CONFIG.schedule.closedDayOfWeek) {
      this.isClosedDay.set(true);
      this.slots.set([]);
      this.selectedSlot.set(null);
      return;
    }

    this.isClosedDay.set(false);
    this.loadingSlots.set(true);
    this.selectedSlot.set(null);
    this.api.getAvailableSlots(this.doctorId, this.clinicId, this.selectedService()!.serviceId, this.selectedDate)
      .subscribe({
        next: d => { this.slots.set(d); this.loadingSlots.set(false); },
        error: () => { this.slots.set([]); this.loadingSlots.set(false); }
      });
  }

  showError(field: string): boolean {
    const ctrl = this.patientForm.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  confirm() {
    this.patientForm.markAllAsTouched();
    if (this.patientForm.invalid || !this.selectedService() || !this.selectedSlot()) return;

    this.booking.set(true);
    this.bookingError.set(null);

    const val = this.patientForm.getRawValue();
    const req: CreateAppointmentRequest = {
      doctorId: this.doctorId,
      clinicId: this.clinicId,
      serviceId: this.selectedService()!.serviceId,
      appointmentDate: this.selectedDate,
      startTime: this.selectedSlot()!.startTime,
      patientFullName: (val.patientFullName ?? '').trim(),
      patientPhone: (val.patientPhone ?? '').trim(),
      patientEmail: val.patientEmail?.trim() || undefined,
      patientDateOfBirth: val.patientDateOfBirth || undefined,
      notes: val.notes?.trim() || undefined,
    };

    this.api.createAppointment(req).subscribe({
      next: conf => this.router.navigate(['/booking/confirmation', conf.bookingReference]),
      error: err => {
        this.bookingError.set(err?.error?.message ?? 'Unable to complete booking.');
        this.booking.set(false);
      }
    });
  }
}

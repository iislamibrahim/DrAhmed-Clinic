import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { I18nService } from '../../../core/services/i18n.service';
import { CLINIC_CONFIG } from '../../../core/config/clinic.config';
import { AppointmentConfirmation } from '../../../core/models/models';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="confirm-page">
      @if(loading()){
        <div class="loading-wrap">
          <div class="spinner"></div>
        </div>
      } @else if(appt()){
        <div class="confirm-card fade-up">
          <div class="check-circle">✓</div>
          @if (config.isDemoMode) {
            <span class="demo-pill" style="margin-bottom:0.9rem">{{ i18n.t().confirmBadgeDemo }}</span>
          }
          <h1>{{ i18n.t().confirmTitle }}</h1>
          <p class="sub">{{ i18n.t().confirmSub }}</p>

          <div class="ref-box">
            <span class="ref-label">{{ i18n.t().confirmRefLabel }}</span>
            <strong class="ref-num" dir="ltr">{{ appt()!.bookingReference }}</strong>
          </div>

          <div class="details-grid">
            <div class="detail"><span>{{ i18n.t().confirmDoctor }}</span><strong>{{ appt()!.doctorName }}</strong></div>
            <div class="detail"><span>{{ i18n.t().confirmClinic }}</span><strong>{{ appt()!.clinicName }}</strong></div>
            <div class="detail"><span>{{ i18n.t().confirmService }}</span><strong>{{ appt()!.serviceName }}</strong></div>
            <div class="detail"><span>{{ i18n.t().confirmDate }}</span><strong>{{ i18n.formatDate(appt()!.appointmentDate) }}</strong></div>
            <div class="detail"><span>{{ i18n.t().confirmTime }}</span><strong>{{ i18n.formatTime(appt()!.startTime) }}</strong></div>
            <div class="detail"><span>{{ i18n.t().confirmPatient }}</span><strong>{{ appt()!.patientName }}</strong></div>
            <div class="detail" style="grid-column:1/-1">
              <span>{{ i18n.t().confirmStatus }}</span>
              <span class="badge badge-pending">{{ i18n.t().confirmStatusValue }}</span>
            </div>
          </div>

          <div class="demo-notice-box" style="margin-bottom:2rem">
            <span>🔒</span>
            <span>{{ i18n.t().confirmPrivacyNote }}</span>
          </div>

          <div class="confirm-actions">
            <a routerLink="/" class="btn btn-outline">{{ i18n.t().backToHome }}</a>
            <a routerLink="/book" class="btn btn-primary">{{ i18n.t().confirmBookAnother }}</a>
          </div>
        </div>
      } @else {
        <div class="confirm-card">
          <h2>{{ i18n.t().confirmNotFound }}</h2>
          <p class="sub" style="margin-top:0.6rem">{{ i18n.t().confirmNotFoundSub }}</p>
          <div class="confirm-actions">
            <a routerLink="/book" class="btn btn-primary">{{ i18n.t().confirmBookAnother }}</a>
            <a routerLink="/" class="btn btn-outline">{{ i18n.t().backToHome }}</a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .confirm-page { min-height: 100vh; background: var(--stone); display: flex; align-items: center; justify-content: center; padding: 6.5rem 1.25rem 3rem; }
    .loading-wrap { display: flex; align-items: center; justify-content: center; height: 50vh; }
    .spinner { width: 44px; height: 44px; border: 4px solid var(--gray-200); border-top-color: var(--teal); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .confirm-card { background: var(--white); border-radius: var(--r-xl); padding: 2.75rem 2.25rem; max-width: 620px; width: 100%; box-shadow: var(--s-lg); border: 1px solid var(--divider); text-align: center; }
    .check-circle { width: 76px; height: 76px; border-radius: 50%; background: linear-gradient(135deg, var(--teal), var(--teal-mid)); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 2.2rem; margin: 0 auto 1.25rem; box-shadow: 0 8px 28px rgba(14,107,115,0.30); }
    h1 { font-size: clamp(1.6rem, 3vw, 2rem); margin-bottom: 0.5rem; }
    .sub { color: var(--ink-muted); margin-bottom: 1.75rem; font-size: var(--text-base); }
    .ref-box { background: var(--stone); border-radius: var(--r-md); padding: 1.2rem 1.5rem; margin-bottom: 1.75rem; border: 1px solid var(--divider); }
    .ref-label { display: block; font-size: var(--text-xs); text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-faint); margin-bottom: 0.35rem; }
    .ref-num { font-size: 1.5rem; font-family: var(--font-mono); color: var(--teal); letter-spacing: 0.04em; }
    .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; text-align: start; margin-bottom: 1.75rem; }
    .detail { background: var(--stone); border-radius: var(--r-md); padding: 0.85rem 1.05rem; }
    .detail span { display: block; font-size: var(--text-xs); color: var(--ink-faint); margin-bottom: 0.2rem; }
    .detail strong { font-size: var(--text-sm); color: var(--ink); }
    .confirm-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; justify-content: center; }
    @media (max-width: 520px) {
      .confirm-card { padding: 2rem 1.25rem; }
      .details-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class BookingConfirmationComponent implements OnInit {
  readonly config = CLINIC_CONFIG;
  appt    = signal<AppointmentConfirmation | null>(null);
  loading = signal(true);

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    public i18n: I18nService
  ) {}

  ngOnInit() {
    this.i18n.updatePageTitle({ en: 'Booking Preview', ar: 'معاينة الحجز' });
    const ref = this.route.snapshot.paramMap.get('reference')!;
    this.api.getAppointmentByReference(ref).subscribe({
      next: d => { this.appt.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}

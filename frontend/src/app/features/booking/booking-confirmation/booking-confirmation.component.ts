import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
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
          <h1>Booking Confirmed!</h1>
          <p class="sub">Your appointment has been successfully booked. Please save your reference number.</p>

          <div class="ref-box">
            <span class="ref-label">Booking Reference</span>
            <strong class="ref-num">{{ appt()!.bookingReference }}</strong>
          </div>

          <div class="details-grid">
            <div class="detail"><span>Doctor</span><strong>{{ appt()!.doctorName }}</strong></div>
            <div class="detail"><span>Clinic</span><strong>{{ appt()!.clinicName }}</strong></div>
            <div class="detail"><span>Service</span><strong>{{ appt()!.serviceName }}</strong></div>
            <div class="detail"><span>Date</span><strong>{{ appt()!.appointmentDate | date:'fullDate' }}</strong></div>
            <div class="detail"><span>Time</span><strong>{{ formatTime(appt()!.startTime) }}</strong></div>
            <div class="detail"><span>Patient</span><strong>{{ appt()!.patientName }}</strong></div>
            <div class="detail"><span>Status</span>
              <span class="badge badge-pending">{{ appt()!.status }}</span>
            </div>
          </div>

          <p class="note">📞 You may receive a confirmation call from our team. Please arrive 10 minutes before your scheduled time.</p>

          <div class="confirm-actions">
            <a routerLink="/" class="btn btn-outline">Back to Home</a>
            <a routerLink="/book" class="btn btn-primary">Book Another</a>
            <a href="https://wa.me/201001234567" target="_blank" class="btn btn-secondary">
              WhatsApp Us
            </a>
          </div>
        </div>
      } @else {
        <div class="confirm-card">
          <h2>Appointment not found.</h2>
          <a routerLink="/" class="btn btn-primary" style="margin-top:1.5rem">Go Home</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .confirm-page { min-height: 100vh; background: var(--cream); display: flex; align-items: center; justify-content: center; padding: 6rem 1.5rem 3rem; }
    .loading-wrap { display: flex; align-items: center; justify-content: center; height: 60vh; }
    .spinner { width: 48px; height: 48px; border: 4px solid var(--gray-200); border-top-color: var(--coral); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .confirm-card { background: #fff; border-radius: var(--radius-xl); padding: 3rem 2.5rem; max-width: 600px; width: 100%; box-shadow: var(--shadow-lg); text-align: center; }
    .check-circle { width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, #22c55e, #16a34a); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto 1.5rem; box-shadow: 0 8px 30px rgba(34,197,94,0.35); }
    h1 { font-size: 2rem; margin-bottom: 0.5rem; }
    .sub { opacity: 0.7; margin-bottom: 2rem; }
    .ref-box { background: var(--cream); border-radius: var(--radius-md); padding: 1.25rem 2rem; margin-bottom: 2rem; }
    .ref-label { display: block; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.5; margin-bottom: 0.4rem; }
    .ref-num { font-size: 1.6rem; font-family: var(--font-head); color: var(--coral); letter-spacing: 0.05em; }
    .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: left; margin-bottom: 2rem; }
    .detail { background: var(--cream); border-radius: var(--radius-md); padding: 0.9rem 1.1rem; }
    .detail span { display: block; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.07em; opacity: 0.5; margin-bottom: 0.2rem; }
    .detail strong { font-size: 0.92rem; }
    .note { background: #FEF3C7; color: #92400E; border-radius: var(--radius-md); padding: 1rem 1.25rem; font-size: 0.88rem; margin-bottom: 2rem; }
    .confirm-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; justify-content: center; }
    @media (max-width: 480px) { .details-grid { grid-template-columns: 1fr; } }
  `]
})
export class BookingConfirmationComponent implements OnInit {
  appt    = signal<AppointmentConfirmation | null>(null);
  loading = signal(true);

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    const ref = this.route.snapshot.paramMap.get('reference')!;
    this.api.getAppointmentByReference(ref).subscribe({
      next: d => { this.appt.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  formatTime(t: string): string {
    const [h, m] = t.split(':');
    const hour = parseInt(h);
    return `${hour % 12 || 12}:${m} ${hour < 12 ? 'AM' : 'PM'}`;
  }
}

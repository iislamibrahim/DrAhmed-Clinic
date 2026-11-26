import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { PatientDetail } from '../../../core/models/models';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="dash-layout">
      <aside class="sidebar">
        <div class="sidebar-brand">🏥 Dashboard</div>
        <nav class="sidebar-nav">
          <a routerLink="/dashboard">📊 Overview</a>
          <a routerLink="/dashboard/appointments">📅 Appointments</a>
          <a routerLink="/dashboard/patients" class="active">👥 Patients</a>
        </nav>
        <div class="sidebar-user">
          <div class="user-avatar">{{ auth.user()?.fullName?.charAt(0) }}</div>
          <div><strong>{{ auth.user()?.fullName }}</strong></div>
          <button class="logout-btn" (click)="auth.logout()">⏏</button>
        </div>
      </aside>

      <main class="dash-main">
        <div class="dash-header">
          <div>
            <a routerLink="/dashboard/patients" class="back-link">← All Patients</a>
            <h1>{{ patient()?.fullName ?? 'Patient Detail' }}</h1>
          </div>
        </div>

        @if(loading()){
          <div class="skeleton" style="height:300px;border-radius:var(--radius-lg)"></div>
        } @else if(patient()){
          <div class="patient-grid">
            <!-- Info card -->
            <div class="section-card patient-info-card">
              <div class="sc-head"><h2>Patient Info</h2></div>
              <div class="info-body">
                <div class="patient-avatar-big">{{ patient()!.fullName.charAt(0) }}</div>
                <div class="info-items">
                  <div class="info-item"><span>Full Name</span><strong>{{ patient()!.fullName }}</strong></div>
                  <div class="info-item"><span>Phone</span><strong>{{ patient()!.phone }}</strong></div>
                  <div class="info-item"><span>Email</span><strong>{{ patient()!.email ?? '—' }}</strong></div>
                  <div class="info-item"><span>Date of Birth</span><strong>{{ patient()!.dateOfBirth ? (patient()!.dateOfBirth | date:'mediumDate') : '—' }}</strong></div>
                  <div class="info-item"><span>Gender</span><strong>{{ patient()!.gender ?? '—' }}</strong></div>
                  <div class="info-item"><span>Total Visits</span><strong>{{ patient()!.appointments.length }}</strong></div>
                </div>
              </div>
              <!-- Notes -->
              <div class="notes-section">
                <label style="font-weight:600;font-size:0.88rem;margin-bottom:0.4rem;display:block">Clinical Notes</label>
                <textarea class="form-control" rows="4" [(ngModel)]="notes" placeholder="Add clinical notes..."></textarea>
                <button class="btn btn-secondary btn-sm" style="margin-top:0.75rem" (click)="saveNotes()">
                  {{ saved() ? '✓ Saved' : 'Save Notes' }}
                </button>
              </div>
            </div>

            <!-- Appointments card -->
            <div class="section-card">
              <div class="sc-head"><h2>Appointment History</h2></div>
              <div class="appt-table-wrap">
                <table class="appt-table">
                  <thead>
                    <tr><th>Reference</th><th>Service</th><th>Date</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    @for(a of patient()!.appointments; track a.appointmentId){
                      <tr>
                        <td><code>{{ a.bookingReference }}</code></td>
                        <td>{{ a.serviceName }}</td>
                        <td>{{ a.appointmentDate | date:'mediumDate' }}</td>
                        <td><span class="badge" [class]="'badge-' + a.status.toLowerCase()">{{ a.status }}</span></td>
                      </tr>
                    } @empty {
                      <tr><td colspan="4" style="text-align:center;padding:2rem;opacity:0.5">No appointments yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        }
      </main>
    </div>
  `,
  styleUrl: '../home/dashboard-home.component.css',
  styles: [`
    .back-link { font-size: 0.85rem; opacity: 0.6; display: block; margin-bottom: 0.25rem; }
    .patient-grid { display: grid; grid-template-columns: 360px 1fr; gap: 1.5rem; align-items: start; }
    .patient-info-card .info-body { padding: 1.5rem 2rem; }
    .patient-avatar-big {
      width: 80px; height: 80px; border-radius: 50%;
      background: var(--sage); color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-size: 2rem; font-weight: 700; margin: 0 auto 1.5rem;
    }
    .info-items { display: flex; flex-direction: column; gap: 0.75rem; }
    .info-item { display: flex; flex-direction: column; gap: 0.1rem; }
    .info-item span { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.45; }
    .notes-section { padding: 1.5rem 2rem; border-top: 1px solid var(--gray-100); }
    @media (max-width: 900px) { .patient-grid { grid-template-columns: 1fr; } }
  `]
})
export class PatientDetailComponent implements OnInit {
  patient = signal<PatientDetail | null>(null);
  loading = signal(true);
  saved   = signal(false);
  notes   = '';

  constructor(
    public auth: AuthService,
    private api: ApiService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.api.getPatient(id).subscribe({
      next: d => { this.patient.set(d); this.notes = d.notes ?? ''; this.loading.set(false); }
    });
  }

  saveNotes() {
    const id = this.patient()!.patientId;
    this.api.updatePatientNotes(id, this.notes).subscribe({
      next: () => { this.saved.set(true); setTimeout(() => this.saved.set(false), 2000); }
    });
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardSummary, AppointmentListItem } from '../../../core/models/models';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dash-layout">
      <aside class="sidebar">
        <div class="sidebar-brand">🏥 Dashboard</div>
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" class="active">📊 Overview</a>
          <a routerLink="/dashboard/appointments">📅 Appointments</a>
          <a routerLink="/dashboard/patients">👥 Patients</a>
        </nav>
        <div class="sidebar-user">
          <div class="user-avatar">{{ auth.user()?.fullName?.charAt(0) }}</div>
          <div>
            <strong>{{ auth.user()?.fullName }}</strong>
            <span class="badge badge-confirmed" style="font-size:0.7rem">{{ auth.user()?.role }}</span>
          </div>
          <button class="logout-btn" (click)="auth.logout()">⏏</button>
        </div>
      </aside>

      <main class="dash-main">
        <div class="dash-header">
          <div>
            <h1>Good {{ greeting() }}, {{ firstName() }}!</h1>
            <p>Here's today's overview for the clinic.</p>
          </div>
          <a routerLink="/book" target="_blank" class="btn btn-primary btn-sm">+ New Booking</a>
        </div>

        @if(loading()){
          <div class="stat-cards">
            @for(_ of [1,2,3,4,5]; track $index){ <div class="skeleton" style="height:110px;border-radius:var(--radius-lg)"></div> }
          </div>
        } @else if(summary()){
          <div class="stat-cards">
            <div class="stat-card" style="--accent:#3B82F6">
              <span class="sc-icon">📅</span>
              <strong>{{ summary()!.todayTotal }}</strong>
              <span>Today Total</span>
            </div>
            <div class="stat-card" style="--accent:#F59E0B">
              <span class="sc-icon">⏳</span>
              <strong>{{ summary()!.todayPending }}</strong>
              <span>Pending</span>
            </div>
            <div class="stat-card" style="--accent:#10B981">
              <span class="sc-icon">✅</span>
              <strong>{{ summary()!.todayConfirmed }}</strong>
              <span>Confirmed</span>
            </div>
            <div class="stat-card" style="--accent:#6366F1">
              <span class="sc-icon">🎯</span>
              <strong>{{ summary()!.todayCompleted }}</strong>
              <span>Completed</span>
            </div>
            <div class="stat-card" style="--accent:#EF4444">
              <span class="sc-icon">❌</span>
              <strong>{{ summary()!.todayCancelled }}</strong>
              <span>Cancelled</span>
            </div>
          </div>

          <div class="section-card">
            <div class="sc-head">
              <h2>Upcoming Appointments</h2>
              <a routerLink="/dashboard/appointments" class="btn btn-outline btn-sm">View All</a>
            </div>
            <div class="appt-table-wrap">
              <table class="appt-table">
                <thead>
                  <tr>
                    <th>Reference</th><th>Patient</th><th>Service</th>
                    <th>Date & Time</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for(a of summary()!.upcomingAppointments; track a.appointmentId){
                    <tr>
                      <td><code>{{ a.bookingReference }}</code></td>
                      <td>
                        <strong>{{ a.patientName }}</strong>
                        <span class="patient-phone">{{ a.patientPhone }}</span>
                      </td>
                      <td>{{ a.serviceName }}</td>
                      <td>
                        <span>{{ a.appointmentDate | date:'mediumDate' }}</span>
                        <span class="appt-time">{{ formatTime(a.startTime) }}</span>
                      </td>
                      <td><span class="badge" [class]="badgeClass(a.status)">{{ a.status }}</span></td>
                      <td class="actions-cell">
                        @if(a.status === 'Pending'){
                          <button class="icon-btn confirm" (click)="confirm(a)" title="Confirm">✓</button>
                        }
                        @if(a.status === 'Confirmed'){
                          <button class="icon-btn complete" (click)="complete(a)" title="Complete">🎯</button>
                        }
                        @if(a.status === 'Pending' || a.status === 'Confirmed'){
                          <button class="icon-btn cancel" (click)="cancel(a)" title="Cancel">✗</button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      </main>
    </div>
  `,
  styleUrl: './dashboard-home.component.css'
})
export class DashboardHomeComponent implements OnInit {
  summary = signal<DashboardSummary | null>(null);
  loading = signal(true);

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit() {
    this.api.getDashboardSummary().subscribe({ next: d => { this.summary.set(d); this.loading.set(false); } });
  }

  firstName(): string {
    return this.auth.user()?.fullName?.split(' ')[0] ?? 'Doctor';
  }

  greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  }

  formatTime(t: string): string {
    const [h, m] = t.split(':');
    const hour = parseInt(h);
    return `${hour % 12 || 12}:${m} ${hour < 12 ? 'AM' : 'PM'}`;
  }

  badgeClass(status: string) {
    return `badge-${status.toLowerCase()}`;
  }

  confirm(a: AppointmentListItem) {
    this.api.confirmAppointment(a.appointmentId).subscribe({ next: () => this.refresh() });
  }
  complete(a: AppointmentListItem) {
    this.api.completeAppointment(a.appointmentId).subscribe({ next: () => this.refresh() });
  }
  cancel(a: AppointmentListItem) {
    if (!confirm(`Cancel booking ${a.bookingReference}?`)) return;
    this.api.cancelAppointment(a.appointmentId, 'Cancelled by staff').subscribe({ next: () => this.refresh() });
  }

  refresh() {
    this.loading.set(true);
    this.api.getDashboardSummary().subscribe({ next: d => { this.summary.set(d); this.loading.set(false); } });
  }
}

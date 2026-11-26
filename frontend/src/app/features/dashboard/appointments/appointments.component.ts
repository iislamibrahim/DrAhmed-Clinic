import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { AppointmentListItem } from '../../../core/models/models';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="dash-layout">
      <aside class="sidebar">
        <div class="sidebar-brand">🏥 Dashboard</div>
        <nav class="sidebar-nav">
          <a routerLink="/dashboard">📊 Overview</a>
          <a routerLink="/dashboard/appointments" class="active">📅 Appointments</a>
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
            <h1>Appointments</h1>
            <p>Manage all bookings across the clinic.</p>
          </div>
          <a routerLink="/book" target="_blank" class="btn btn-primary btn-sm">+ New Booking</a>
        </div>

        <!-- Filters -->
        <div class="filters-bar">
          <input class="form-control" type="date" [(ngModel)]="filterDate" (change)="load()" placeholder="Filter by date" style="max-width:180px" />
          <select class="form-control" [(ngModel)]="filterStatus" (change)="load()" style="max-width:160px">
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <button class="btn btn-outline btn-sm" (click)="clearFilters()">Clear</button>
        </div>

        <div class="section-card">
          @if(loading()){
            <div class="skeleton" style="height:300px;border-radius:0"></div>
          } @else {
            <div class="appt-table-wrap">
              <table class="appt-table">
                <thead>
                  <tr>
                    <th>Reference</th><th>Patient</th><th>Service</th>
                    <th>Date & Time</th><th>Status</th><th>Source</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for(a of appointments(); track a.appointmentId){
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
                      <td><span class="badge" [class]="'badge-' + a.status.toLowerCase()">{{ a.status }}</span></td>
                      <td><span class="source-tag">{{ a.source }}</span></td>
                      <td class="actions-cell">
                        @if(a.status === 'Pending'){
                          <button class="icon-btn confirm" title="Confirm" (click)="confirm(a)">✓</button>
                        }
                        @if(a.status === 'Confirmed'){
                          <button class="icon-btn complete" title="Complete" (click)="complete(a)">🎯</button>
                        }
                        @if(a.status === 'Pending' || a.status === 'Confirmed'){
                          <button class="icon-btn cancel" title="Cancel" (click)="cancel(a)">✗</button>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="7" style="text-align:center;padding:3rem;opacity:0.5">No appointments found.</td></tr>
                  }
                </tbody>
              </table>
            </div>
            <!-- Pagination -->
            <div class="pagination">
              <button class="btn btn-outline btn-sm" [disabled]="page() <= 1" (click)="prevPage()">← Prev</button>
              <span>Page {{ page() }}</span>
              <button class="btn btn-outline btn-sm" [disabled]="appointments().length < pageSize" (click)="nextPage()">Next →</button>
            </div>
          }
        </div>
      </main>
    </div>
  `,
  styleUrl: '../home/dashboard-home.component.css',
  styles: [`
    .filters-bar { display: flex; gap: 0.75rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
    .source-tag { font-size: 0.78rem; background: var(--cream); padding: 0.2rem 0.6rem; border-radius: 4px; }
    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 1.25rem; border-top: 1px solid var(--gray-100); }
    .pagination span { font-size: 0.88rem; opacity: 0.65; }
  `]
})
export class AppointmentsComponent implements OnInit {
  appointments = signal<AppointmentListItem[]>([]);
  loading      = signal(true);
  page         = signal(1);
  pageSize     = 20;
  filterDate   = '';
  filterStatus = '';

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getAppointments({
      date: this.filterDate || null,
      status: this.filterStatus || null,
      page: this.page(),
      pageSize: this.pageSize
    }).subscribe({ next: d => { this.appointments.set(d); this.loading.set(false); } });
  }

  clearFilters() { this.filterDate = ''; this.filterStatus = ''; this.page.set(1); this.load(); }
  prevPage() { this.page.update(p => p - 1); this.load(); }
  nextPage() { this.page.update(p => p + 1); this.load(); }

  formatTime(t: string): string {
    const [h, m] = t.split(':');
    const hour = parseInt(h);
    return `${hour % 12 || 12}:${m} ${hour < 12 ? 'AM' : 'PM'}`;
  }

  confirm(a: AppointmentListItem) {
    this.api.confirmAppointment(a.appointmentId).subscribe({ next: () => this.load() });
  }
  complete(a: AppointmentListItem) {
    this.api.completeAppointment(a.appointmentId).subscribe({ next: () => this.load() });
  }
  cancel(a: AppointmentListItem) {
    if (!confirm(`Cancel ${a.bookingReference}?`)) return;
    this.api.cancelAppointment(a.appointmentId, 'Cancelled by staff').subscribe({ next: () => this.load() });
  }
}

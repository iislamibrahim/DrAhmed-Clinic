import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { PatientList } from '../../../core/models/models';

@Component({
  selector: 'app-patients',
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
            <h1>Patients</h1>
            <p>Browse and manage patient records.</p>
          </div>
        </div>

        <div class="section-card">
          @if(loading()){
            <div class="skeleton" style="height:300px;border-radius:0"></div>
          } @else {
            <div class="appt-table-wrap">
              <table class="appt-table">
                <thead>
                  <tr>
                    <th>#</th><th>Full Name</th><th>Phone</th><th>Email</th><th>Appointments</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for(p of patients(); track p.patientId){
                    <tr>
                      <td style="opacity:0.4;font-size:0.8rem">{{ p.patientId }}</td>
                      <td><strong>{{ p.fullName }}</strong></td>
                      <td>{{ p.phone }}</td>
                      <td>{{ p.email ?? '—' }}</td>
                      <td>
                        <span class="badge badge-confirmed">{{ p.appointmentCount }} visits</span>
                      </td>
                      <td>
                        <a [routerLink]="['/dashboard/patients', p.patientId]" class="btn btn-outline btn-sm">View →</a>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="6" style="text-align:center;padding:3rem;opacity:0.5">No patients found.</td></tr>
                  }
                </tbody>
              </table>
            </div>
            <div class="pagination">
              <button class="btn btn-outline btn-sm" [disabled]="page() <= 1" (click)="prevPage()">← Prev</button>
              <span>Page {{ page() }}</span>
              <button class="btn btn-outline btn-sm" [disabled]="patients().length < pageSize" (click)="nextPage()">Next →</button>
            </div>
          }
        </div>
      </main>
    </div>
  `,
  styleUrl: '../home/dashboard-home.component.css',
  styles: [`
    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 1.25rem; border-top: 1px solid var(--gray-100); }
    .pagination span { font-size: 0.88rem; opacity: 0.65; }
  `]
})
export class PatientsComponent implements OnInit {
  patients = signal<PatientList[]>([]);
  loading  = signal(true);
  page     = signal(1);
  pageSize = 20;

  constructor(public auth: AuthService, private api: ApiService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getPatients(this.page(), this.pageSize)
      .subscribe({ next: d => { this.patients.set(d); this.loading.set(false); } });
  }

  prevPage() { this.page.update(p => p - 1); this.load(); }
  nextPage() { this.page.update(p => p + 1); this.load(); }
}

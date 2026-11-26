import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public
  { path: '', loadComponent: () => import('./features/public/home/home.component').then(m => m.HomeComponent) },
  { path: 'doctors/:slug', loadComponent: () => import('./features/public/doctor-profile/doctor-profile.component').then(m => m.DoctorProfileComponent) },
  { path: 'services/:slug', loadComponent: () => import('./features/public/service-detail/service-detail.component').then(m => m.ServiceDetailComponent) },

  // Booking
  { path: 'book', loadComponent: () => import('./features/booking/booking-wizard/booking-wizard.component').then(m => m.BookingWizardComponent) },
  { path: 'booking/confirmation/:reference', loadComponent: () => import('./features/booking/booking-confirmation/booking-confirmation.component').then(m => m.BookingConfirmationComponent) },

  // Dashboard (protected)
  { path: 'dashboard/login', loadComponent: () => import('./features/dashboard/login/login.component').then(m => m.LoginComponent) },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./features/dashboard/home/dashboard-home.component').then(m => m.DashboardHomeComponent) },
      { path: 'appointments', loadComponent: () => import('./features/dashboard/appointments/appointments.component').then(m => m.AppointmentsComponent) },
      { path: 'patients', loadComponent: () => import('./features/dashboard/patients/patients.component').then(m => m.PatientsComponent) },
      { path: 'patients/:id', loadComponent: () => import('./features/dashboard/patient-detail/patient-detail.component').then(m => m.PatientDetailComponent) },
    ]
  },

  { path: '**', redirectTo: '' }
];

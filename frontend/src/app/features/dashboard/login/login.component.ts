import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="login-card fade-up">
        <div class="login-logo">🏥</div>
        <h1>Staff Login</h1>
        <p class="login-sub">Access the Dr. Ahmed Clinic dashboard</p>

        <form (ngSubmit)="login()" #loginForm="ngForm">
          <div class="form-group">
            <label>Email Address</label>
            <input class="form-control" type="email" [(ngModel)]="email" name="email" required placeholder="your@clinic.com" />
          </div>
          <div class="form-group">
            <label>Password</label>
            <div class="pass-wrap">
              <input class="form-control" [type]="showPass ? 'text' : 'password'" [(ngModel)]="password" name="password" required placeholder="••••••••" />
              <button type="button" class="pass-toggle" (click)="showPass = !showPass">
                {{ showPass ? '🙈' : '👁️' }}
              </button>
            </div>
          </div>

          @if(error){ <p class="form-error" style="font-size:0.9rem;margin-bottom:1rem">{{ error }}</p> }

          <button type="submit" class="btn btn-primary" style="width:100%" [disabled]="loading">
            {{ loading ? 'Signing in...' : 'Sign In →' }}
          </button>
        </form>

        <div class="demo-creds">
          <strong>Demo Credentials</strong>
          <div class="cred-item" (click)="fillCreds('owner@clinic.com','Admin@1234')">
            <span>Owner</span><code>owner@clinic.com / Admin&#64;1234</code>
          </div>
          <div class="cred-item" (click)="fillCreds('receptionist@clinic.com','Staff@1234')">
            <span>Receptionist</span><code>receptionist@clinic.com / Staff&#64;1234</code>
          </div>
          <div class="cred-item" (click)="fillCreds('doctor@clinic.com','Doctor@1234')">
            <span>Doctor</span><code>doctor@clinic.com / Doctor&#64;1234</code>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page { min-height: 100vh; background: linear-gradient(135deg, var(--navy) 0%, #2d5359 100%); display: flex; align-items: center; justify-content: center; padding: 2rem; }
    .login-card { background: #fff; border-radius: var(--radius-xl); padding: 3rem 2.5rem; max-width: 440px; width: 100%; box-shadow: var(--shadow-lg); text-align: center; }
    .login-logo { font-size: 3.5rem; margin-bottom: 1rem; }
    h1 { font-size: 2rem; margin-bottom: 0.4rem; }
    .login-sub { opacity: 0.6; margin-bottom: 2rem; }
    form { text-align: left; }
    .pass-wrap { position: relative; }
    .pass-toggle { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 1.1rem; }
    .demo-creds { margin-top: 2rem; background: var(--cream); border-radius: var(--radius-md); padding: 1.25rem; text-align: left; }
    .demo-creds strong { display: block; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.75rem; opacity: 0.6; }
    .cred-item { padding: 0.6rem 0.75rem; border-radius: var(--radius-sm); cursor: pointer; transition: var(--transition); margin-bottom: 0.4rem; }
    .cred-item:hover { background: rgba(107,143,113,0.12); }
    .cred-item span { display: block; font-size: 0.72rem; font-weight: 600; color: var(--sage); text-transform: uppercase; letter-spacing: 0.05em; }
    .cred-item code { font-size: 0.8rem; opacity: 0.7; }
  `]
})
export class LoginComponent {
  email = ''; password = ''; error = ''; loading = false; showPass = false;

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.loading = true; this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: res => { this.auth.setSession(res); this.router.navigate(['/dashboard']); },
      error: () => { this.error = 'Invalid email or password.'; this.loading = false; }
    });
  }

  fillCreds(email: string, password: string) {
    this.email = email; this.password = password;
  }
}

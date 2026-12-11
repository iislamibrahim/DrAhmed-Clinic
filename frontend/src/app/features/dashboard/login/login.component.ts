import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { I18nService } from '../../../core/services/i18n.service';
import { CLINIC_CONFIG } from '../../../core/config/clinic.config';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-page">
      <div class="login-card fade-up">
        <a routerLink="/" class="login-back">
          <span class="rtl-flip">←</span> {{ i18n.t().backToHome }}
        </a>
        <div class="login-logo">🏥</div>
        <h1>{{ i18n.isRtl() ? 'دخول طاقم العيادة' : 'Staff Login' }}</h1>
        <p class="login-sub">{{ i18n.pick(config.clinic.name) }}</p>

        @if (config.isDemoMode) {
          <div class="demo-notice-box" style="margin-bottom:1.25rem;text-align:start">
            <span>ℹ️</span>
            <span>
              {{ i18n.isRtl()
                ? 'لوحة التحكم تتطلب تشغيل خادم الـ ASP.NET Core API محلياً.'
                : 'Staff dashboard authentication requires the ASP.NET Core backend API running locally.' }}
            </span>
          </div>
        }

        <form (ngSubmit)="login()" #loginForm="ngForm">
          <div class="form-group">
            <label>{{ i18n.isRtl() ? 'البريد الإلكتروني' : 'Email Address' }}</label>
            <input class="form-control" type="email" dir="ltr" [(ngModel)]="email" name="email" required placeholder="owner@clinic.com" />
          </div>
          <div class="form-group">
            <label>{{ i18n.isRtl() ? 'كلمة المرور' : 'Password' }}</label>
            <div class="pass-wrap">
              <input class="form-control" [type]="showPass ? 'text' : 'password'" dir="ltr" [(ngModel)]="password" name="password" required placeholder="••••••••" />
              <button type="button" class="pass-toggle" (click)="showPass = !showPass">
                {{ showPass ? '🙈' : '👁️' }}
              </button>
            </div>
          </div>

          @if(error){ <p class="form-error" style="font-size:0.88rem;margin-bottom:1rem">{{ error }}</p> }

          <button type="submit" class="btn btn-primary" style="width:100%" [disabled]="loading">
            {{ loading ? (i18n.isRtl() ? 'جاري الدخول...' : 'Signing in...') : (i18n.isRtl() ? 'تسجيل الدخول' : 'Sign In') }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-page { min-height: 100vh; background: var(--hero-gradient); display: flex; align-items: center; justify-content: center; padding: 6rem 1.25rem 2rem; }
    .login-card { background: var(--white); border-radius: var(--r-xl); padding: 2.5rem 2rem; max-width: 440px; width: 100%; box-shadow: var(--s-xl); text-align: center; }
    .login-back { display: inline-flex; align-items: center; gap: 0.35rem; font-size: var(--text-xs); color: var(--ink-muted); margin-bottom: 1rem; }
    .login-back:hover { color: var(--teal); }
    .login-logo { font-size: 3rem; margin-bottom: 0.6rem; }
    h1 { font-size: var(--text-3xl); margin-bottom: 0.35rem; }
    .login-sub { color: var(--ink-muted); margin-bottom: 1.5rem; font-size: var(--text-sm); }
    form { text-align: start; }
    .pass-wrap { position: relative; }
    .pass-toggle { position: absolute; inset-inline-end: 0.75rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 1.1rem; }
  `]
})
export class LoginComponent {
  readonly config = CLINIC_CONFIG;
  email = ''; password = ''; error = ''; loading = false; showPass = false;

  constructor(private auth: AuthService, private router: Router, public i18n: I18nService) {}

  login() {
    if (CLINIC_CONFIG.isDemoMode) {
      this.error = this.i18n.isRtl()
        ? 'هذا العرض يعمل بوضع واجهة أمامية فقط. شغّل خادم .NET محلياً لتفعيل دخول الطاقم.'
        : 'Static portfolio demo mode: start the local .NET API to sign in to the staff dashboard.';
      return;
    }
    this.loading = true; this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: res => { this.auth.setSession(res); this.router.navigate(['/dashboard']); },
      error: () => {
        this.error = this.i18n.isRtl() ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Invalid email or password.';
        this.loading = false;
      }
    });
  }
}

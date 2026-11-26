import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { LoginResponse } from '../models/models';

const TOKEN_KEY = 'clinic_token';
const USER_KEY  = 'clinic_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<LoginResponse | null>(this.loadUser());

  readonly user    = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly role    = computed(() => this._user()?.role ?? null);
  readonly token   = computed(() => this._user()?.accessToken ?? null);

  constructor(private api: ApiService, private router: Router) {}

  login(email: string, password: string) {
    return this.api.login({ email, password });
  }

  setSession(response: LoginResponse) {
    localStorage.setItem(TOKEN_KEY, response.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(response));
    this._user.set(response);
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._user.set(null);
    this.router.navigate(['/dashboard/login']);
  }

  private loadUser(): LoginResponse | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
}

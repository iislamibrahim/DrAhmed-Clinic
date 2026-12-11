import { Component, signal, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { CLINIC_CONFIG } from '../../core/config/clinic.config';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <header class="navbar" [class.scrolled]="scrolled()" [class.on-hero]="!scrolled()">
      <div class="container nav-inner">

        <!-- Brand -->
        <a routerLink="/" class="brand" (click)="close()">
          <div class="brand-mark">
            @if (config.clinic.logoUrl) {
              <img [src]="config.clinic.logoUrl" [alt]="i18n.pick(config.clinic.name)" width="26" height="26" />
            } @else {
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
            }
          </div>
          <div class="brand-text">
            <div class="brand-name-row">
              <span class="brand-name">{{ i18n.pick(config.clinic.shortName) }}</span>
              @if (config.isDemoMode) {
                <span class="demo-chip">{{ i18n.t().demoTag }}</span>
              }
            </div>
            <span class="brand-sub">{{ i18n.pick(config.doctor.specialization) }}</span>
          </div>
        </a>

        <!-- Desktop Nav -->
        <nav class="desktop-nav" aria-label="Main navigation">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">{{ i18n.t().navHome }}</a>
          <a href="#services" (click)="navigateAndScroll($event, 'services')">{{ i18n.t().navServices }}</a>
          <a href="#about" (click)="navigateAndScroll($event, 'about')">{{ i18n.t().navAbout }}</a>
          <a href="#contact" (click)="navigateAndScroll($event, 'contact')">{{ i18n.t().navContact }}</a>
          @if(auth.isLoggedIn()){
            <a routerLink="/dashboard" routerLinkActive="active">{{ i18n.t().navDashboard }}</a>
          }
        </nav>

        <!-- Actions -->
        <div class="nav-actions">
          <button
            type="button"
            class="lang-btn"
            (click)="i18n.toggleLang()"
            [attr.aria-label]="i18n.t().langSwitchAria">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
            <span>{{ i18n.t().langSwitchLabel }}</span>
          </button>

          @if(auth.isLoggedIn()){
            <button type="button" class="btn btn-sm btn-outline hide-sm" (click)="auth.logout()">{{ i18n.t().navSignOut }}</button>
          } @else {
            <a routerLink="/dashboard/login" class="staff-link">{{ i18n.t().navStaffLogin }}</a>
          }

          <a routerLink="/book" class="btn btn-sm btn-primary nav-book-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span>{{ i18n.t().navBookNow }}</span>
          </a>

          <button type="button" class="hamburger" (click)="toggleMenu()" aria-label="Menu" [attr.aria-expanded]="menuOpen()">
            <span [class.open]="menuOpen()"></span>
            <span [class.open]="menuOpen()"></span>
            <span [class.open]="menuOpen()"></span>
          </button>
        </div>
      </div>

      <!-- Mobile drawer -->
      <div class="mobile-drawer" [class.open]="menuOpen()">
        <nav>
          <a routerLink="/" (click)="close()">{{ i18n.t().navHome }}</a>
          <a href="#services" (click)="navigateAndScroll($event, 'services')">{{ i18n.t().navServices }}</a>
          <a href="#about" (click)="navigateAndScroll($event, 'about')">{{ i18n.t().navAbout }}</a>
          <a href="#contact" (click)="navigateAndScroll($event, 'contact')">{{ i18n.t().navContact }}</a>
          <a routerLink="/doctors/dr-ahmed-kamel" (click)="close()">{{ i18n.t().footerDoctorProfile }}</a>
          @if(auth.isLoggedIn()){
            <a routerLink="/dashboard" (click)="close()">{{ i18n.t().navDashboard }}</a>
          } @else {
            <a routerLink="/dashboard/login" (click)="close()">{{ i18n.t().navStaffLogin }}</a>
          }
        </nav>
        <div class="drawer-footer">
          <a routerLink="/book" class="btn btn-primary" style="width:100%" (click)="close()">{{ i18n.t().navBookNow }}</a>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 200;
      padding: 0.95rem 0;
      background: rgba(245,242,238,0.88);
      backdrop-filter: blur(16px) saturate(1.5);
      -webkit-backdrop-filter: blur(16px) saturate(1.5);
      border-bottom: 1px solid rgba(13,27,42,0.06);
      transition: background 0.3s ease, box-shadow 0.3s ease, padding 0.25s ease;
    }
    .navbar.scrolled {
      background: rgba(255,255,255,0.96);
      box-shadow: 0 4px 24px rgba(13,27,42,0.08);
      padding: 0.72rem 0;
    }
    .nav-inner { display: flex; align-items: center; gap: 1.25rem; }

    /* Brand */
    .brand { display: flex; align-items: center; gap: 0.7rem; min-width: 0; }
    .brand-mark {
      width: 38px; height: 38px; border-radius: 10px;
      background: var(--teal); color: #fff;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; box-shadow: 0 4px 12px rgba(14,107,115,0.28);
    }
    .brand-text { display: flex; flex-direction: column; line-height: 1.2; min-width: 0; }
    .brand-name-row { display: flex; align-items: center; gap: 0.45rem; }
    .brand-name {
      font-family: var(--font-head); font-size: 1.02rem; font-weight: 600; color: var(--ink);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    :host-context(html[dir="rtl"]) .brand-name { font-family: var(--font-ar); }
    .brand-sub {
      font-size: 0.68rem; color: var(--ink-muted); font-weight: 500;
      letter-spacing: 0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .demo-chip {
      font-size: 0.62rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
      padding: 0.14rem 0.48rem; border-radius: 100px;
      background: var(--gold-light); color: var(--gold-dark);
      border: 1px solid rgba(201,147,58,0.25); flex-shrink: 0;
    }

    /* Desktop nav */
    .desktop-nav { display: flex; align-items: center; gap: 0.2rem; margin-inline-start: auto; }
    .desktop-nav a {
      padding: 0.45rem 0.85rem;
      font-size: 0.875rem; font-weight: 500;
      color: var(--ink-soft);
      border-radius: var(--r-sm);
      transition: var(--t-fast);
      white-space: nowrap;
    }
    .desktop-nav a:hover, .desktop-nav a.active { background: var(--teal-light); color: var(--teal); }

    /* Actions */
    .nav-actions { display: flex; align-items: center; gap: 0.55rem; flex-shrink: 0; margin-inline-start: auto; }
    @media (min-width: 961px) {
      .nav-actions { margin-inline-start: 0.5rem; }
    }
    .lang-btn {
      display: inline-flex; align-items: center; gap: 0.35rem;
      padding: 0.44rem 0.72rem;
      border-radius: var(--r-sm);
      border: 1px solid rgba(13,27,42,0.14);
      background: var(--white);
      color: var(--ink);
      font-size: 0.8rem; font-weight: 600;
      cursor: pointer; transition: var(--t-fast);
    }
    .lang-btn:hover { border-color: var(--teal); color: var(--teal); background: var(--teal-light); }

    .staff-link {
      font-size: 0.82rem; color: var(--ink-muted); font-weight: 500;
      padding: 0.4rem 0.55rem; transition: var(--t-fast); white-space: nowrap;
    }
    .staff-link:hover { color: var(--teal); }

    /* Hamburger */
    .hamburger {
      display: none; flex-direction: column; gap: 5px;
      background: none; border: none; cursor: pointer; padding: 6px; border-radius: 6px;
    }
    .hamburger:hover { background: var(--teal-light); }
    .hamburger span {
      display: block; width: 22px; height: 2px;
      background: var(--ink); border-radius: 2px;
      transition: var(--t-base); transform-origin: center;
    }
    .hamburger span.open:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
    .hamburger span.open:nth-child(2) { opacity: 0; transform: scaleX(0); }
    .hamburger span.open:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }

    /* Mobile drawer */
    .mobile-drawer {
      display: none; flex-direction: column;
      background: var(--white);
      border-top: 1px solid var(--divider);
      box-shadow: var(--s-lg);
      max-height: calc(100vh - 64px);
      overflow-y: auto;
    }
    .mobile-drawer nav { display: flex; flex-direction: column; padding: 0.25rem 0; }
    .mobile-drawer nav a {
      padding: 0.9rem 1.5rem; font-size: 0.96rem; font-weight: 500;
      color: var(--ink); border-bottom: 1px solid var(--divider);
      cursor: pointer; transition: var(--t-fast);
    }
    .mobile-drawer nav a:hover { background: var(--stone); color: var(--teal); }
    .drawer-footer { padding: 1rem 1.5rem 1.25rem; }

    @media (max-width: 960px) {
      .desktop-nav { display: none; }
      .hamburger { display: flex; }
      .staff-link, .hide-sm { display: none; }
      .mobile-drawer { display: flex; }
      .mobile-drawer:not(.open) { display: none; }
    }
    @media (max-width: 560px) {
      .nav-book-btn { display: none; }
      .brand-sub { display: none; }
      .demo-chip { display: none; }
    }
  `]
})
export class NavbarComponent {
  scrolled  = signal(false);
  menuOpen  = signal(false);
  readonly config = CLINIC_CONFIG;

  constructor(
    public auth: AuthService,
    public i18n: I18nService,
    private router: Router
  ) {}

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 30); }

  close()       { this.menuOpen.set(false); }
  toggleMenu()  { this.menuOpen.update(v => !v); }

  navigateAndScroll(event: Event, id: string) {
    event.preventDefault();
    this.close();
    const isHome = this.router.url === '/' || this.router.url.startsWith('/#');
    if (isHome) {
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    } else {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 180);
      });
    }
  }
}

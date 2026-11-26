import { Component, signal, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <header class="navbar" [class.scrolled]="scrolled()">
      <div class="container nav-inner">

        <!-- Brand -->
        <a routerLink="/" class="brand">
          <div class="brand-mark">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <div class="brand-text">
            <span class="brand-name">Dr. Ahmed Kamel</span>
            <span class="brand-sub">Internal Medicine</span>
          </div>
        </a>

        <!-- Desktop Nav -->
        <nav class="desktop-nav">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Home</a>
          <a (click)="scrollTo('services')" style="cursor:pointer">Services</a>
          <a (click)="scrollTo('about')" style="cursor:pointer">About</a>
          <a (click)="scrollTo('contact')" style="cursor:pointer">Contact</a>
          @if(auth.isLoggedIn()){
            <a routerLink="/dashboard">Dashboard</a>
          }
        </nav>

        <!-- Actions -->
        <div class="nav-actions">
          @if(auth.isLoggedIn()){
            <button class="btn btn-sm btn-outline" (click)="auth.logout()">Sign Out</button>
          } @else {
            <a routerLink="/dashboard/login" class="staff-link">Staff Login</a>
          }
          <a routerLink="/book" class="btn btn-sm btn-primary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            Book Appointment
          </a>
          <button class="hamburger" (click)="toggleMenu()" aria-label="Menu">
            <span [class.open]="menuOpen()"></span>
            <span [class.open]="menuOpen()"></span>
            <span [class.open]="menuOpen()"></span>
          </button>
        </div>
      </div>

      <!-- Mobile drawer -->
      <div class="mobile-drawer" [class.open]="menuOpen()">
        <nav>
          <a routerLink="/" (click)="close()">Home</a>
          <a (click)="scrollTo('services')">Services</a>
          <a (click)="scrollTo('about')">About</a>
          <a (click)="scrollTo('contact')">Contact</a>
          @if(auth.isLoggedIn()){
            <a routerLink="/dashboard" (click)="close()">Dashboard</a>
          }
        </nav>
        <a routerLink="/book" class="btn btn-primary" (click)="close()" style="margin:1rem 1.5rem">Book Appointment</a>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 100;
      padding: 1.1rem 0;
      transition: background 0.35s ease, box-shadow 0.35s ease, padding 0.3s ease;
    }
    .navbar.scrolled {
      background: rgba(245,242,238,0.94);
      backdrop-filter: blur(20px) saturate(1.8);
      -webkit-backdrop-filter: blur(20px) saturate(1.8);
      box-shadow: 0 1px 0 rgba(13,27,42,0.08), 0 4px 24px rgba(13,27,42,0.06);
      padding: 0.75rem 0;
    }
    .nav-inner { display: flex; align-items: center; gap: 2rem; }

    /* Brand */
    .brand { display: flex; align-items: center; gap: 0.75rem; }
    .brand-mark {
      width: 40px; height: 40px; border-radius: 10px;
      background: var(--teal); color: #fff;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; box-shadow: 0 4px 12px rgba(14,107,115,0.30);
    }
    .brand-text { display: flex; flex-direction: column; line-height: 1.2; }
    .brand-name { font-family: var(--font-head); font-size: 1.05rem; font-weight: 600; color: var(--ink); }
    .brand-sub  { font-size: 0.68rem; color: var(--muted); font-weight: 500; letter-spacing: 0.04em; text-transform: uppercase; }

    /* Desktop nav */
    .desktop-nav { display: flex; align-items: center; gap: 0.25rem; margin-left: auto; }
    .desktop-nav a {
      padding: 0.45rem 0.9rem;
      font-size: 0.875rem; font-weight: 500;
      color: var(--ink); opacity: 0.7;
      border-radius: var(--r-sm);
      transition: var(--t-base);
    }
    .desktop-nav a:hover, .desktop-nav a.active { opacity: 1; background: var(--teal-light); color: var(--teal); }

    /* Actions */
    .nav-actions { display: flex; align-items: center; gap: 0.6rem; flex-shrink: 0; }
    .staff-link { font-size: 0.82rem; color: var(--muted); font-weight: 500; transition: var(--t-base); }
    .staff-link:hover { color: var(--teal); }

    /* Hamburger */
    .hamburger {
      display: none; flex-direction: column; gap: 5px;
      background: none; border: none; cursor: pointer; padding: 4px; border-radius: 6px;
    }
    .hamburger:hover { background: var(--teal-light); }
    .hamburger span {
      display: block; width: 22px; height: 2px;
      background: var(--ink); border-radius: 2px;
      transition: var(--t-base); transform-origin: center;
    }
    .hamburger span.open:nth-child(1) { transform: rotate(45deg) translate(4.5px, 4.5px); }
    .hamburger span.open:nth-child(2) { opacity: 0; transform: scaleX(0); }
    .hamburger span.open:nth-child(3) { transform: rotate(-45deg) translate(4.5px, -4.5px); }

    /* Mobile drawer */
    .mobile-drawer {
      display: none; flex-direction: column;
      background: var(--white);
      border-top: 1px solid var(--divider);
      box-shadow: var(--s-lg);
    }
    .mobile-drawer nav { display: flex; flex-direction: column; padding: 0.5rem 0; }
    .mobile-drawer nav a {
      padding: 0.9rem 1.5rem; font-size: 1rem; font-weight: 500;
      color: var(--ink); opacity: 0.8;
      border-bottom: 1px solid var(--divider); cursor: pointer;
      transition: var(--t-fast);
    }
    .mobile-drawer nav a:hover { opacity: 1; background: var(--stone); }

    @media (max-width: 900px) {
      .desktop-nav { display: none; }
      .hamburger { display: flex; }
      .staff-link { display: none; }
      .mobile-drawer { display: flex; }
      .mobile-drawer:not(.open) { display: none; }
    }
  `]
})
export class NavbarComponent {
  scrolled  = signal(false);
  menuOpen  = signal(false);

  constructor(public auth: AuthService) {}

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 30); }

  close()       { this.menuOpen.set(false); }
  toggleMenu()  { this.menuOpen.update(v => !v); }

  scrollTo(id: string) {
    this.close();
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  }
}

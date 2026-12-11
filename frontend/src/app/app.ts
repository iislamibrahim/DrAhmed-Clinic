import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { I18nService } from './core/services/i18n.service';
import { CLINIC_CONFIG } from './core/config/clinic.config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `<app-navbar /><router-outlet />`,
  styles: [`:host { display: block; overflow-x: clip; }`]
})
export class App implements OnInit {
  // Inject I18nService at root so html[lang] & html[dir] synchronize immediately on bootstrap
  private i18n = inject(I18nService);

  ngOnInit() {
    const t = CLINIC_CONFIG.theme;
    const root = document.documentElement.style;
    root.setProperty('--teal', t.primaryTeal);
    root.setProperty('--teal-dark', t.primaryTealDark);
    root.setProperty('--teal-mid', t.primaryTealMid);
    root.setProperty('--gold', t.accentGold);
    root.setProperty('--gold-dark', t.accentGoldDark);
    root.setProperty('--ink', t.ink);
    root.setProperty('--stone', t.surfaceStone);
    root.setProperty('--stone-dark', t.surfaceStoneDark);
    root.setProperty('--hero-gradient', t.heroGradient);
    this.i18n.updatePageTitle();
  }
}
